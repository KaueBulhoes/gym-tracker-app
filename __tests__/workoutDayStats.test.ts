import type { WorkoutSession } from '../src/types/workout';
import {
  buildWorkoutDayStats,
  formatAverageDuration,
  formatLastWorkout,
} from '../src/utils/workoutDayStats';

const session = (id: string, dayName: string, finishedAt: string, durationSeconds: number): WorkoutSession => ({
  id,
  planId: 'p1',
  dayName,
  startedAt: finishedAt,
  finishedAt,
  durationSeconds,
  exerciseWeights: [],
  feedback: null,
});

describe('buildWorkoutDayStats', () => {
  const sessions = [
    session('a', 'Push', '2026-12-20T20:00:00.000Z', 3600),
    session('b', 'Pull', '2026-12-26T20:00:00.000Z', 1200),
    session('c', 'Push', '2026-12-24T20:00:00.000Z', 2400),
  ];

  it('counts, averages and finds the last session of the day only', () => {
    expect(buildWorkoutDayStats(sessions, 'p1', 'Push')).toEqual({
      completedCount: 2,
      averageSeconds: 3000,
      lastFinishedAt: '2026-12-24T20:00:00.000Z',
    });
  });

  it('ignores other plans and returns empty stats', () => {
    expect(buildWorkoutDayStats(sessions, 'p2', 'Push')).toEqual({
      completedCount: 0,
      averageSeconds: null,
      lastFinishedAt: null,
    });
  });
});

describe('formatAverageDuration', () => {
  it('formats minutes and hours', () => {
    expect(formatAverageDuration(null)).toBe('-');
    expect(formatAverageDuration(2700)).toBe('45 min');
    expect(formatAverageDuration(3900)).toBe('1h 05min');
  });
});

describe('formatLastWorkout', () => {
  const now = new Date(2026, 11, 29, 18, 0);

  it('uses relative days for the last week', () => {
    expect(formatLastWorkout(null, now)).toBe('-');
    expect(formatLastWorkout(new Date(2026, 11, 29, 7, 0).toISOString(), now)).toBe('hoje');
    expect(formatLastWorkout(new Date(2026, 11, 28, 23, 0).toISOString(), now)).toBe('ontem');
    expect(formatLastWorkout(new Date(2026, 11, 24, 10, 0).toISOString(), now)).toBe('há 5d');
  });

  it('uses the date after a week', () => {
    expect(formatLastWorkout(new Date(2026, 10, 9, 10, 0).toISOString(), now)).toBe('09/11');
    expect(formatLastWorkout(new Date(2025, 10, 9, 10, 0).toISOString(), now)).toBe('09/11/25');
  });
});
