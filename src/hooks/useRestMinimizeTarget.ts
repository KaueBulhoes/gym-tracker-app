import { useCallback, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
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
      setTarget({ x: x + width - BADGE_HALF_WIDTH, y: y + height / 2 });
    });
  }, []);

  return { onLayout, target };
};
