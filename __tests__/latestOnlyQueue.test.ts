import { createLatestOnlyQueue } from '../src/utils/latestOnlyQueue';

const deferred = () => {
  let resolve: () => void = () => undefined;
  const promise = new Promise<void>(r => {
    resolve = r;
  });
  return { promise, resolve };
};

const flush = () => new Promise<void>(r => setTimeout(r, 0));

describe('createLatestOnlyQueue', () => {
  it('runs tasks one at a time, in order', async () => {
    const queue = createLatestOnlyQueue();
    const log: string[] = [];
    const gate = deferred();

    const first = queue.run(async () => {
      log.push('first:start');
      await gate.promise;
      log.push('first:end');
    });
    await flush();
    expect(log).toEqual(['first:start']);

    const second = queue.run(async () => {
      log.push('second');
    });
    await flush();
    expect(log).toEqual(['first:start']);
    gate.resolve();
    await Promise.all([first, second]);
    // `second` was queued while `first` ran, so `first` became stale but
    // still finished before `second` started.
    expect(log).toEqual(['first:start', 'first:end', 'second']);
  });

  it('lets a running task detect it was superseded (schedule then cancel)', async () => {
    const queue = createLatestOnlyQueue();
    const created: string[] = [];
    const permission = deferred();

    const schedule = queue.run(async isCurrent => {
      await permission.promise; // e.g. waiting for the permission dialog
      if (!isCurrent()) {
        return;
      }
      created.push('rest-end');
    });
    await flush();
    const cancel = queue.run(async () => {
      created.length = 0;
    });

    permission.resolve();
    await Promise.all([schedule, cancel]);
    expect(created).toEqual([]);
  });

  it('skips queued tasks that never started when a newer one arrives', async () => {
    const queue = createLatestOnlyQueue();
    const log: string[] = [];
    const gate = deferred();

    const blocking = queue.run(async () => {
      await gate.promise;
    });
    await flush();
    const stale = queue.run(async () => {
      log.push('stale');
    });
    const latest = queue.run(async () => {
      log.push('latest');
    });

    gate.resolve();
    await Promise.all([blocking, stale, latest]);
    expect(log).toEqual(['latest']);
  });

  it('keeps going after a task fails', async () => {
    const queue = createLatestOnlyQueue();
    const failing = queue.run(async () => {
      throw new Error('native error');
    });
    await expect(failing).rejects.toThrow('native error');

    const log: string[] = [];
    await queue.run(async () => {
      log.push('after');
    });
    expect(log).toEqual(['after']);
  });
});
