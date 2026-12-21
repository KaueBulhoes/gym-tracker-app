import { useCallback, useState } from 'react';
import { Platform, StatusBar, type LayoutChangeEvent } from 'react-native';
import type { Point } from '../utils/restDisplay';

/** Approximate half width of the minimized rest box (right-aligned). */
const BADGE_HALF_WIDTH = 40;

interface RestMinimizeTarget {
  onLayout: (event: LayoutChangeEvent) => void;
  target: Point | null;
}

/**
 * Measures, in window coordinates, where the minimized rest box sits inside
 * the header so the rest modal can animate towards it (F2).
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
        x: x + width - BADGE_HALF_WIDTH,
        y: y + height / 2 + statusBarOffset,
      });
    });
  }, []);

  return { onLayout, target };
};
