export const COINJOIN_REBALANCE_VERSION = 70241;
export const COINJOIN_MAX_POOL_IO_COUNT = 20 * 9;
export const COINJOIN_QUEUE_TIMEOUT_SECS = 30;
export const COINJOIN_POOL_STATES_WIRE = [
  'idle',
  'queue',
  'accepting_entries',
  'signing',
  'error',
] as const;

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
] as const;

export const COINJOIN_DENOMINATIONS_DUFFS: readonly bigint[] = [
  1_000_010_000n,
  100_001_000n,
  10_000_100n,
  1_000_010n,
  100_001n,
] as const;

export type CoinJoinPoolState = typeof COINJOIN_POOL_STATES_WIRE[number];
export type CoinJoinPoolMessage = typeof COINJOIN_POOL_MESSAGES_WIRE[number];

export function denominationBitToDuffs(bit: number): bigint | null {
  return COINJOIN_DENOMINATIONS_DUFFS[Math.log2(bit)] ?? null;
}
