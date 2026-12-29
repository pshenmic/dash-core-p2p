export const COINJOIN_REBALANCE_VERSION = 70241;
export const COINJOIN_MAX_POOL_IO_COUNT = 20 * 9;
export const COINJOIN_QUEUE_TIMEOUT_SECS = 30;
export const COINJOIN_POOL_STATES_WIRE = [
    'idle',
    'queue',
    'accepting_entries',
    'signing',
    'error',
];
export const COINJOIN_POOL_MESSAGES_WIRE = [
    'already_have',
    'denom',
    'entries_full',
    'existing_tx',
    'fees',
    'invalid_collateral',
    'invalid_input',
    'invalid_script',
    'invalid_tx',
    'maximum',
    'mn_list',
    'mode',
    'non_standard_pubkey',
    'not_a_masternode',
    'queue_full',
    'recent',
    'session',
    'missing_tx',
    'version',
    'no_error',
    'success',
    'entries_added',
    'size_mismatch',
];
export const COINJOIN_DENOMINATIONS_DUFFS = [
    1000010000n,
    100001000n,
    10000100n,
    1000010n,
    100001n,
];
export function denominationBitToDuffs(bit) {
    return COINJOIN_DENOMINATIONS_DUFFS[Math.log2(bit)] ?? null;
}
//# sourceMappingURL=types.js.map