import { useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

const TICK_MS = 1000;

/**
 * Re-render clock: returns `Date.now()` refreshed every second while enabled,
 * and immediately when the app returns to the foreground. It does not count
 * time itself; timers derive their values from timestamps.
 */
export const useClockTick = (enabled: boolean): number => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled) {
      return;
    }

    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), TICK_MS);
    const subscription = AppState.addEventListener(
      'change',
      (status: AppStateStatus) => {
        if (status === 'active') {
          setNow(Date.now());
        }
      },
    );

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [enabled]);

  return now;
};
