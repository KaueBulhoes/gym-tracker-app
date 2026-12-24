import type { WorkoutSession } from '../src/types/workout';
import {
  buildMonthGrid,
  compareMonths,
  countSessionsInMonth,
  formatDayA11y,
  formatMonthTitle,
  getCurrentMonth,
  groupSessionsByDay,
  shiftMonth,
} from '../src/utils/checkInCalendar';

const session = (dayName: string, finishedAt: Date | string): WorkoutSession => ({
  id: `${dayName}-${String(finishedAt)}`,
  planId: 'p1',
  dayName,
  startedAt: typeof finishedAt === 'string' ? finishedAt : finishedAt.toISOString(),
  finishedAt: typeof finishedAt === 'string' ? finishedAt : finishedAt.toISOString(),
  durationSeconds: 3600,
  exerciseWeights: [],
  feedback: null,
});

// Built with local-time constructors so the tests hold in any timezone.
const local = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m, d, h, min);

describe('buildMonthGrid', () => {
  it('builds December 2026 (starts on Tuesday, 31 days)', () => {
    const grid = buildMonthGrid(2026, 11);
    expect(grid[0]).toEqual([null, null, 1, 2, 3, 4, 5]);
    expect(grid).toHaveLength(5);
    expect(grid[4]).toEqual([27, 28, 29, 30, 31, null, null]);
  });

  it('handles a month starting on Sunday (February 2026, 4 full weeks)', () => {
    const grid = buildMonthGrid(2026, 1);
    expect(grid).toHaveLength(4);
    expect(grid[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(grid[3]).toEqual([22, 23, 24, 25, 26, 27, 28]);
  });

  it('handles a month starting on Saturday (August 2026, 6 weeks)', () => {
    const grid = buildMonthGrid(2026, 7);
    expect(grid[0]).toEqual([null, null, null, null, null, null, 1]);
    expect(grid).toHaveLength(6);
    expect(grid[5]).toEqual([30, 31, null, null, null, null, null]);
  });

  it('handles leap years', () => {
    const grid = buildMonthGrid(2028, 1);
    expect(grid.flat().filter(d => d !== null)).toHaveLength(29);
  });

  it('every week has 7 cells', () => {
    for (let m = 0; m < 12; m++) {
      buildMonthGrid(2027, m).forEach(week => expect(week).toHaveLength(7));
    }
  });
});

describe('groupSessionsByDay', () => {
  it('groups names per local day, in finish order', () => {
    const sessions = [
      session('Pull', local(2026, 11, 23, 19)),
      session('Push', local(2026, 11, 23, 7)),
      session('Treino A', local(2026, 11, 2)),
    ];
    expect(groupSessionsByDay(sessions, 2026, 11)).toEqual({
      2: ['Treino A'],
      23: ['Push', 'Pull'],
    });
  });

  it('shows each workout name once per day', () => {
    const sessions = [
      session('Pull', local(2026, 11, 23, 7)),
      session('Pull', local(2026, 11, 23, 12)),
      session('Push', local(2026, 11, 23, 15)),
      session('Pull', local(2026, 11, 23, 19)),
    ];
    expect(groupSessionsByDay(sessions, 2026, 11)).toEqual({ 23: ['Pull', 'Push'] });
  });

  it('uses the local day near midnight and at the month boundary', () => {
    const sessions = [
      session('Late', local(2026, 10, 30, 23, 59)),
      session('Early', local(2026, 11, 1, 0, 1)),
    ];
    expect(groupSessionsByDay(sessions, 2026, 11)).toEqual({ 1: ['Early'] });
    expect(groupSessionsByDay(sessions, 2026, 10)).toEqual({ 30: ['Late'] });
  });

  it('ignores other years and invalid dates', () => {
    const sessions = [
      session('Old', local(2025, 11, 23)),
      session('Broken', 'not a date'),
    ];
    expect(groupSessionsByDay(sessions, 2026, 11)).toEqual({});
  });
});

describe('countSessionsInMonth', () => {
  it('matches the number of days marked when there is at most one workout a day', () => {
    const sessions = [
      session('A', local(2026, 11, 1, 0, 5)),
      session('B', local(2026, 11, 15)),
      session('C', local(2026, 10, 30, 23, 55)),
    ];
    const byDay = groupSessionsByDay(sessions, 2026, 11);
    expect(countSessionsInMonth(sessions, 2026, 11)).toBe(2);
    expect(Object.keys(byDay)).toHaveLength(2);
  });
});

describe('month helpers', () => {
  it('shifts across years', () => {
    expect(shiftMonth({ year: 2026, month: 0 }, -1)).toEqual({ year: 2025, month: 11 });
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
  });

  it('compares months', () => {
    expect(compareMonths({ year: 2026, month: 11 }, { year: 2027, month: 0 })).toBe(-1);
    expect(compareMonths({ year: 2026, month: 11 }, { year: 2026, month: 11 })).toBe(0);
    expect(compareMonths({ year: 2027, month: 0 }, { year: 2026, month: 11 })).toBe(1);
  });

  it('reads the current month in local time', () => {
    expect(getCurrentMonth(local(2026, 11, 23))).toEqual({ year: 2026, month: 11 });
  });
});

describe('labels', () => {
  it('formats the month title', () => {
    expect(formatMonthTitle({ year: 2026, month: 11 })).toBe('Dezembro 2026');
    expect(formatMonthTitle({ year: 2026, month: 2 })).toBe('Março 2026');
  });

  it('formats the day accessibility label', () => {
    expect(formatDayA11y(23, 11, ['Push'])).toBe('23 de dezembro, treino Push');
    expect(formatDayA11y(23, 11, ['Push', 'Pull'])).toBe('23 de dezembro, treinos Push · Pull');
    expect(formatDayA11y(22, 11, [])).toBe('22 de dezembro, sem treino');
  });
});
