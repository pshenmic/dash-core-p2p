import type { Peer } from '../Peer.js';
import type { Pool } from '../Pool.js';
import type { InvMessage } from '../messages/commands/InvMessage.js';
import type { DSQueueMessage } from '../messages/commands/DSQueueMessage.js';
export interface CoinJoinQueueSnapshot {
    proTxHash: string;
    denom: number;
    denominationDuffs: bigint;
    ready: boolean;
    time: bigint;
}
export type OperatorKeyLookup = (displayProTxHash: string) => string | Uint8Array | undefined;
export declare function requestCoinJoinInventory(peer: Peer, message: InvMessage, includeTransactions?: boolean): void;
/** Resolves operator keys from the caller's current, validated masternode list. */
export declare class CoinJoinQueueTracker {
    private readonly lookup;
    private readonly clock;
    private queues;
    constructor(lookup: OperatorKeyLookup, clock?: () => bigint);
    private prune;
    accept(message: DSQueueMessage): boolean;
    snapshot(): CoinJoinQueueSnapshot[];
    clear(): void;
    /** Subscribe existing and future peers. Returns a listener cleanup function. */
    listen(pool: Pool, includeTransactions?: boolean): () => void;
}
