import { InventoryType } from '../Inventory.js';
import type { Peer } from '../Peer.js';
import type { Pool } from '../Pool.js';
import type { InvMessage } from '../messages/commands/InvMessage.js';
import type { DSQueueMessage } from '../messages/commands/DSQueueMessage.js';
import { bytesToHex, hexToBytes, reverseBytes } from '../utils/binary.js';
import { verifyOperatorBasicSignature } from './bls.js';
import { COINJOIN_QUEUE_TIMEOUT_SECS, denominationBitToDuffs } from './types.js';

export interface CoinJoinQueueSnapshot {
  proTxHash: string;
  denom: number;
  denominationDuffs: bigint;
  ready: boolean;
  time: bigint;
}

export type OperatorKeyLookup = (displayProTxHash: string) => string | Uint8Array | undefined;

export function requestCoinJoinInventory(peer: Peer, message: InvMessage, includeTransactions = false): void {
  const wanted = message.inventory.filter(item => item.type === InventoryType.DSQ ||
    (includeTransactions && item.type === InventoryType.DSTX)).slice(0, 100);
  if (wanted.length) peer.sendMessage(peer.messages.GetData(wanted));
}

const ttl = BigInt(COINJOIN_QUEUE_TIMEOUT_SECS);
const nowSeconds = () => BigInt(Math.floor(Date.now() / 1000));

/** Resolves operator keys from the caller's current, validated masternode list. */
export class CoinJoinQueueTracker {
  private queues = new Map<string, CoinJoinQueueSnapshot>();

  constructor(private readonly lookup: OperatorKeyLookup, private readonly clock = nowSeconds) {}

  private prune(now: bigint): void {
    for (const [key, queue] of this.queues) {
      if (queue.time < now - ttl || queue.time > now + ttl) this.queues.delete(key);
    }
  }

  accept(message: DSQueueMessage): boolean {
    const now = this.clock();
    this.prune(now);
    const { denom, ready, time, signature } = message;
    const denominationDuffs = denominationBitToDuffs(denom);
    if (!denominationDuffs || time < 0n || time < now - ttl || time > now + ttl ||
        message.proTxHash.length !== 32 || signature.length !== 96) return false;
    const proTxHash = bytesToHex(reverseBytes(message.proTxHash));
    const key = proTxHash + ':' + denom;
    const previous = this.queues.get(key);
    // A ready announcement can follow an open queue in the same second.
    if (previous && (previous.time > time || previous.ready || !ready)) return false;
    const operator = this.lookup(proTxHash);
    if (!operator || (typeof operator === 'string' && !/^[a-f0-9]{96}$/i.test(operator))) return false;
    const bytes = typeof operator === 'string' ? hexToBytes(operator) : operator;
    if (!verifyOperatorBasicSignature(bytes, signature, message.signatureHash)) return false;
    this.queues.set(key, { proTxHash, denom, denominationDuffs, ready, time });
    return true;
  }

  snapshot(): CoinJoinQueueSnapshot[] {
    this.prune(this.clock());
    return Array.from(this.queues.values(), queue => ({ ...queue }));
  }

  clear(): void { this.queues.clear(); }

  /** Subscribe existing and future peers. Returns a listener cleanup function. */
  listen(pool: Pool, includeTransactions = false): () => void {
    const subscribe = (peer: Peer) => peer.sendMessage(peer.messages.SendDSQueue(true));
    const inventory = (peer: Peer, msg: InvMessage) => requestCoinJoinInventory(peer, msg, includeTransactions);
    const queue = (_peer: Peer, msg: DSQueueMessage) => this.accept(msg);
    pool.on('peerready', subscribe);
    pool.on('peerinv', inventory);
    pool.on('peerdsq', queue);
    for (const peer of Object.values(pool._connectedPeers)) {
      if (peer.status === 'ready') subscribe(peer);
    }
    return () => {
      pool.off('peerready', subscribe);
      pool.off('peerinv', inventory);
      pool.off('peerdsq', queue);
    };
  }
}
