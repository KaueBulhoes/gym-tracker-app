import {
  computeMinimizeOffset,
  formatRestClock,
} from '../src/utils/restDisplay';

describe('formatRestClock', () => {
  it('formats as mm:ss', () => {
    expect(formatRestClock(0)).toBe('00:00');
    expect(formatRestClock(58)).toBe('00:58');
    expect(formatRestClock(125)).toBe('02:05');
  });

  it('clamps negative values', () => {
    expect(formatRestClock(-3)).toBe('00:00');
  });
});

describe('computeMinimizeOffset', () => {
  const window = { width: 400, height: 800 };

  it('translates from the screen center to the measured header box', () => {
    expect(computeMinimizeOffset({ x: 350, y: 100 }, window)).toEqual({
      x: 150,
      y: -300,
    });
  });

  it('falls back to the top-right corner without a measurement', () => {
    const offset = computeMinimizeOffset(null, window);
    expect(offset.x).toBeGreaterThan(0);
    expect(offset.y).toBeLessThan(0);
  });
});
