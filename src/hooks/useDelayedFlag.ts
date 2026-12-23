import { useEffect, useState } from 'react';

/**
 * True once `active` has stayed true for `delayMs`; resets as soon as it
 * turns false. Used to tell the user a slow save is still running (B4).
 */
export const useDelayedFlag = (active: boolean, delayMs: number): boolean => {
  const [flag, setFlag] = useState(false);

  useEffect(() => {
    if (!active) {
      setFlag(false);
      return;
    }
    const timer = setTimeout(() => setFlag(true), delayMs);
    return () => clearTimeout(timer);
  }, [active, delayMs]);

  return flag;
};
