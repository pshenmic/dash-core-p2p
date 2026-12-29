import {
  CoinJoinQueueTracker, CoinJoinRunner,
  type CoinJoinSessionOptions, type Pool, type SimplifiedMNListEntry,
} from '../dist/index.js';

// Supply a live lookup into the validated masternode list, keyed by display hex.
export function listenForQueues(pool: Pool, lookup: (hash: string) => SimplifiedMNListEntry | undefined) {
  const tracker = new CoinJoinQueueTracker(hash => {
    const mn = lookup(hash);
    return mn?.isValid ? mn.pubKeyOperator : undefined;
  });
  const detach = tracker.listen(pool);
  return {
    snapshot: () => tracker.snapshot(),
    stop: () => { detach(); tracker.clear(); },
  };
}

// Use a separate runner for each concurrent session. The caller supplies
// serialized CTxIn/CTxOut entries and verifies the final transaction before
// returning its own signed CTxIns. Throw from either callback to abort.
export function startSession(options: CoinJoinSessionOptions) {
  const runner = new CoinJoinRunner();
  const result = runner.run(options);
  return { result, status: () => runner.getStatus(), stop: () => runner.stop() };
}
