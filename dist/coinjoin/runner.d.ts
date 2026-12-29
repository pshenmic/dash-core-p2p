import { type SocketFactory } from '../Peer.js';
import { type Network } from '../Network.js';
import type { DSVinArgs } from '../messages/commands/DSVinMessage.js';
import { type CoinJoinPoolMessage } from './types.js';
export interface CoinJoinSessionOptions {
    network: Network | string;
    masternode: {
        host: string;
        port: number;
        proTxHash: string;
        operatorPublicKey: string | Uint8Array;
    };
    denom: number;
    collateralTx: Uint8Array;
    flags?: number;
    socketFactory?: SocketFactory;
    timeouts?: {
        handshake?: number;
        queue?: number;
        signing?: number;
    };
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
export declare class CoinJoinRunner {
    private status;
    private cancel?;
    getStatus(): CoinJoinSessionStatus;
    stop(): void;
    run(options: CoinJoinSessionOptions): Promise<CoinJoinSessionStatus>;
}
