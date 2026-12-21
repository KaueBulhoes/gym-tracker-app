export type Point = { x: number; y: number };
export type Size = { width: number; height: number };

/** Formats rest seconds as `mm:ss`. Negative values are treated as 0. */
export const formatRestClock = (totalSeconds: number): string => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

/** Scale of the rest card when it reaches the header box. */
export const MINIMIZED_SCALE = 0.25;

/**
 * Translation from the centered rest card to the minimized box in the header.
 * Without a measured target, falls back to the top-right corner area, where
 * the header box lives.
 */
export const computeMinimizeOffset = (
  target: Point | null,
  window: Size,
): Point => {
  const center: Point = { x: window.width / 2, y: window.height / 2 };
  const destination: Point = target ?? {
    x: window.width - 60,
    y: 90,
  };
  return { x: destination.x - center.x, y: destination.y - center.y };
};
