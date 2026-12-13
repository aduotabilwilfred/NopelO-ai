/** Below this many other learners, a "faster than" figure would be noise, so none is shown. */
export const MIN_PEERS = 5;

/** Percent of other learners whose best accepted runtime is slower than this one, or null with too few peers. */
export function fasterThan(runtimeMs: number, peerBest: number[]): number | null {
  if (peerBest.length < MIN_PEERS) return null;
  const slower = peerBest.filter((r) => r > runtimeMs).length;
  return Math.round((slower / peerBest.length) * 100);
}
