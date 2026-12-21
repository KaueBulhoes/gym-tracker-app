/** Tells a running task whether it is still the most recent one. */
export type IsCurrent = () => boolean;

export interface LatestOnlyQueue {
  /**
   * Runs `task` after every previously queued task settled. Each call starts a
   * new generation: a task that has not started yet is skipped when a newer one
   * was queued, and a running task should check `isCurrent()` after each await.
   */
  run: (task: (isCurrent: IsCurrent) => Promise<void>) => Promise<void>;
}

/**
 * Serializes async operations so a slow, older call (e.g. waiting for a
 * permission dialog) never lands after a newer one and overwrites it.
 */
export const createLatestOnlyQueue = (): LatestOnlyQueue => {
  let tail: Promise<void> = Promise.resolve();
  let generation = 0;

  return {
    run: task => {
      generation += 1;
      const mine = generation;
      const isCurrent: IsCurrent = () => mine === generation;
      const result = tail.then(() => (isCurrent() ? task(isCurrent) : undefined));
      tail = result.catch(() => undefined);
      return result;
    },
  };
};
