export declare const COINJOIN_REBALANCE_VERSION = 70241;
export declare const COINJOIN_MAX_POOL_IO_COUNT: number;
export declare const COINJOIN_QUEUE_TIMEOUT_SECS = 30;
export declare const COINJOIN_POOL_STATES_WIRE: readonly ["idle", "queue", "accepting_entries", "signing", "error"];
export declare const COINJOIN_POOL_MESSAGES_WIRE: readonly ["already_have", "denom", "entries_full", "existing_tx", "fees", "invalid_collateral", "invalid_input", "invalid_script", "invalid_tx", "maximum", "mn_list", "mode", "non_standard_pubkey", "not_a_masternode", "queue_full", "recent", "session", "missing_tx", "version", "no_error", "success", "entries_added", "size_mismatch"];
export declare const COINJOIN_DENOMINATIONS_DUFFS: readonly bigint[];
export type CoinJoinPoolState = typeof COINJOIN_POOL_STATES_WIRE[number];
export type CoinJoinPoolMessage = typeof COINJOIN_POOL_MESSAGES_WIRE[number];
export declare function denominationBitToDuffs(bit: number): bigint | null;
