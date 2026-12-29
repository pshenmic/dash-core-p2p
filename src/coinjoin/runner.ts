import { CoinJoinReader } from './wire.js';
import { Peer, type SocketFactory } from '../Peer.js';
import { Networks, type Network } from '../Network.js';
import { Messages } from '../messages/Messages.js';
import type { DSVinArgs } from '../messages/commands/DSVinMessage.js';
import type { DSStatusUpdateMessage } from '../messages/commands/DSStatusUpdateMessage.js';
import type { DSQueueMessage } from '../messages/commands/DSQueueMessage.js';
import type { DSCompleteMessage } from '../messages/commands/DSCompleteMessage.js';
import type { DSFinalTxMessage } from '../messages/commands/DSFinalTxMessage.js';
import { CoinJoinQueueTracker, requestCoinJoinInventory } from './tracker.js';
import { COINJOIN_REBALANCE_VERSION, denominationBitToDuffs, type CoinJoinPoolMessage } from './types.js';

export interface CoinJoinSessionOptions {
  network: Network | string;
  masternode: { host: string; port: number; proTxHash: string; operatorPublicKey: string | Uint8Array };
  denom: number;
  collateralTx: Uint8Array;
  flags?: number;
  socketFactory?: SocketFactory;
  timeouts?: { handshake?: number; queue?: number; signing?: number };
  createEntry(sessionId: number): Promise<Omit<DSVinArgs, 'collateralTx'>>;
  /** Validate the entire final transaction before signing the caller's inputs. */
  signFinalTx(txBytes: Uint8Array, sessionId: number): Promise<Uint8Array[]>;
  onStatus?(status: CoinJoinSessionStatus): void;
}

export interface CoinJoinSessionStatus {
  state: 'idle' | 'handshake' | 'queue' | 'preparing' | 'accepting_entries' | 'signing' | 'signed' | 'complete' | 'error';
  sessionId: number;
  message?: CoinJoinPoolMessage;
  error?: string;
}

/** One dedicated masternode connection per session. No private keys or persistence. */
export class CoinJoinRunner {
  private status: CoinJoinSessionStatus = { state: 'idle', sessionId: 0 };
  private cancel?: () => void;

  getStatus(): CoinJoinSessionStatus { return { ...this.status }; }
  stop(): void { this.cancel?.(); }

  async run(options: CoinJoinSessionOptions): Promise<CoinJoinSessionStatus> {
    if (this.cancel) throw new Error('CoinJoin session already active');
    const { masternode: mn, denom, collateralTx, flags = 0, timeouts } = options;
    const network = Networks.get(options.network);
    if (!network || !denominationBitToDuffs(denom)) throw new Error('Invalid network or denomination');
    if (!Number.isInteger(flags) || flags < 0 || flags > 255) throw new Error('Invalid CoinJoin flags');
    const collateral = new CoinJoinReader(collateralTx);
    collateral.transaction();
    collateral.done();
    const messages = new Messages({ network, protocolVersion: COINJOIN_REBALANCE_VERSION });
    const peer = new Peer({ network, host: mn.host, port: mn.port, relay: false,
      messages, socketFactory: options.socketFactory });
    const queues = new CoinJoinQueueTracker(hash =>
      hash === mn.proTxHash.toLowerCase() ? mn.operatorPublicKey : undefined);

    return new Promise(resolve => {
      let timer: ReturnType<typeof setTimeout>;
      let finished = false;
      let entries = 0;
      const publish = () => {
        try { options.onStatus?.(this.getStatus()); }
        catch (err) { if (!finished) fail(err); }
      };
      const finish = (error?: string) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        this.cancel = undefined;
        this.status = { ...this.status, state: error ? 'error' : 'complete', error };
        peer.disconnect();
        resolve(this.getStatus());
        publish();
      };
      const fail = (err: unknown) => finish(err instanceof Error ? err.message || 'Session failed' : String(err) || 'Session failed');
      const transition = (state: CoinJoinSessionStatus['state'], ms: number) => {
        clearTimeout(timer);
        timer = setTimeout(() => finish(state + ' timed out'), ms);
        this.status.state = state;
        publish();
      };
      const queueTimeout = timeouts?.queue ?? 40_000;
      const signingTimeout = timeouts?.signing ?? 25_000;
      this.cancel = () => finish('Session cancelled');
      this.status = { sessionId: 0, state: 'idle' };

      peer.on('error', fail);
      peer.on('disconnect', () => finish('Connection closed'));
      peer.once('ready', () => {
        if (finished) return;
        try {
          if (!peer.version) throw new Error('Missing version handshake');
          const protocolVersion = Math.min(peer.version, COINJOIN_REBALANCE_VERSION);
          if (flags && protocolVersion < COINJOIN_REBALANCE_VERSION) throw new Error('Unsupported CoinJoin flags');
          const negotiated = new Messages({ network, protocolVersion });
          peer.sendMessage(messages.SendDSQueue(true));
          peer.sendMessage(negotiated.DSAccept({ denom, collateralTx, flags }));
          transition('queue', queueTimeout);
        } catch (err) { fail(err); }
      });
      peer.on('inv', msg => {
        if (finished || this.status.state !== 'queue') return;
        try { requestCoinJoinInventory(peer, msg); } catch (err) { fail(err); }
      });
      peer.on('dssu', (msg: DSStatusUpdateMessage) => {
        if (finished || this.status.state === 'handshake') return;
        if (this.status.sessionId && msg.sessionId !== this.status.sessionId &&
            !(msg.sessionId === 0 && msg.kind === 'rejected')) return;
        this.status.message = msg.message;
        if (msg.kind === 'rejected' || msg.state === 'error') return finish(msg.message);
        if (!this.status.sessionId && msg.state === 'queue' && msg.sessionId > 0) {
          this.status.sessionId = msg.sessionId;
          transition('queue', queueTimeout);
        } else publish();
      });
      peer.on('dsq', async (msg: DSQueueMessage) => {
        if (finished || this.status.state !== 'queue' || !this.status.sessionId ||
            !msg.ready || msg.denom !== denom || !queues.accept(msg)) return;
        try {
          transition('preparing', queueTimeout);
          if (finished) return;
          const { inputs, outputs } = await options.createEntry(this.status.sessionId);
          if (finished) return;
          if (!inputs.length || !outputs.length) throw new Error('Empty CoinJoin entry');
          entries = inputs.length;
          peer.sendMessage(messages.DSVin({ inputs, outputs, collateralTx }));
          transition('accepting_entries', queueTimeout);
        } catch (err) { fail(err); }
      });
      peer.on('dsf', async (msg: DSFinalTxMessage) => {
        if (finished || this.status.state !== 'accepting_entries' || msg.sessionId !== this.status.sessionId) return;
        try {
          transition('signing', signingTimeout);
          if (finished) return;
          const signedInputs = await options.signFinalTx(msg.txBytes, msg.sessionId);
          if (finished) return;
          if (signedInputs.length !== entries) throw new Error('Signed input count mismatch');
          peer.sendMessage(messages.DSSignFinalTx({ signedInputs }));
          transition('signed', signingTimeout);
        } catch (err) { fail(err); }
      });
      peer.on('dsc', (msg: DSCompleteMessage) => {
        if (finished || !msg.sessionId || msg.sessionId !== this.status.sessionId) return;
        this.status.message = msg.message;
        if (msg.message !== 'success') return finish(msg.message);
        finish(this.status.state === 'signed' ? undefined : 'Premature completion');
      });

      transition('handshake', timeouts?.handshake ?? 15_000);
      if (!finished) void peer.connect().then(() => {
        if (finished) peer.disconnect();
      }).catch(fail);
    });
  }
}
