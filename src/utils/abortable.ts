/** Error thrown by `raceAbort` when the signal fires first. */
export class AbortedError extends Error {
  constructor() {
    super('Operation aborted');
    this.name = 'AbortedError';
  }
}

/**
 * Resolves with `promise`, or rejects with AbortedError as soon as `signal`
 * aborts. Used for steps that cannot take a signal themselves (e.g. the auth
 * session read, which may refresh the token over the network).
 */
export const raceAbort = <T>(promise: PromiseLike<T>, signal: AbortSignal): Promise<T> => {
  if (signal.aborted) {
    return Promise.reject(new AbortedError());
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new AbortedError());
    signal.addEventListener('abort', onAbort);
    promise.then(
      value => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      error => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      },
    );
  });
};

/** Resolves with `promise` or with `fallback` after `ms`, whichever comes first. */
export const settleWithin = <T>(promise: PromiseLike<T>, ms: number, fallback: T): Promise<T> =>
  new Promise<T>(resolve => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise.then(
      value => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      },
    );
  });

/**
 * Dev-only step timer: `mark('insert session')` logs the time since the
 * previous mark and the total. No-op in release builds.
 */
export const createStepTimer = (label: string, now: () => number = Date.now) => {
  const start = now();
  let last = start;
  return (step: string) => {
    if (!__DEV__) {
      return;
    }
    const t = now();
    console.log(`[${label}] ${step}: ${t - last}ms (total ${t - start}ms)`);
    last = t;
  };
};
