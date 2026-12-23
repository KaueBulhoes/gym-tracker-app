import { useCallback, useState } from 'react';
import { Platform, StatusBar, type LayoutChangeEvent } from 'react-native';
import type { Point } from '../utils/restDisplay';

/** Approximate half width of the minimized rest box. */
const BADGE_HALF_WIDTH = 41;
/** Must match REST_BADGE_GAP in ActiveWorkoutHeader.styles. */
const BADGE_GAP = 8;

interface RestMinimizeTarget {
  onLayout: (event: LayoutChangeEvent) => void;
  target: Point | null;
}

/**
 * Measures (from the workout clock layout), in window coordinates, where the
 * minimized rest box sits in the header so the rest modal can animate towards it (F2).
 */
export const useRestMinimizeTarget = (): RestMinimizeTarget => {
  const [target, setTarget] = useState<Point | null>(null);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    event.currentTarget?.measureInWindow((x, y, width, height) => {
      if (width <= 0 || height <= 0) {
        return;
      }
      // The rest modal is `statusBarTranslucent` (starts at y = 0), while
      // measureInWindow is relative to the area below the status bar on
      // Android (edge-to-edge disabled).
      const statusBarOffset =
        Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0;
      setTarget({
        // Measured on the workout clock: the box sits right after it.
        x: x + width + BADGE_GAP + BADGE_HALF_WIDTH,
        y: y + height / 2 + statusBarOffset,
      });
    });
  }, []);

  return { onLayout, target };
};
