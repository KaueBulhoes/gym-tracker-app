import type { WorkoutSession } from '../types/workout';

/** A calendar month; `month` is 0-based, like `Date#getMonth`. */
export type CalendarMonth = { year: number; month: number };

/** Weeks × 7 days (Sunday first). `null` = day outside the month. */
export type MonthGrid = (number | null)[][];

const MONTH_NAMES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

export const WEEKDAY_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export const getCurrentMonth = (now: Date = new Date()): CalendarMonth => ({
  year: now.getFullYear(),
  month: now.getMonth(),
});

export const shiftMonth = ({ year, month }: CalendarMonth, delta: number): CalendarMonth => {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
};

/** -1, 0 or 1, comparing two months chronologically. */
export const compareMonths = (a: CalendarMonth, b: CalendarMonth): number =>
  Math.sign(a.year * 12 + a.month - (b.year * 12 + b.month));

export const buildMonthGrid = (year: number, month: number): MonthGrid => {
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  const weeks: MonthGrid = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
};

/** Local-timezone check: did the session finish inside this month? */
const finishedIn = (session: WorkoutSession, year: number, month: number): Date | null => {
  const date = new Date(session.finishedAt);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.getFullYear() === year && date.getMonth() === month ? date : null;
};

/**
 * Workout names per day of the month (local timezone, by `finishedAt`),
 * in the order they were finished.
 */
export const groupSessionsByDay = (
  sessions: WorkoutSession[],
  year: number,
  month: number,
): Record<number, string[]> => {
  const inMonth = sessions
    .map(session => ({ session, date: finishedIn(session, year, month) }))
    .filter((item): item is { session: WorkoutSession; date: Date } => item.date !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const byDay: Record<number, string[]> = {};
  inMonth.forEach(({ session, date }) => {
    const day = date.getDate();
    const names = byDay[day] ?? [];
    // The same workout done twice on one day shows its name once.
    byDay[day] = names.includes(session.dayName) ? names : [...names, session.dayName];
  });
  return byDay;
};

/** Same rule as the calendar, used by the "Treinos no mês" card. */
export const countSessionsInMonth = (
  sessions: WorkoutSession[],
  year: number,
  month: number,
): number => sessions.filter(s => finishedIn(s, year, month) !== null).length;

/** "Dezembro 2026" */
export const formatMonthTitle = ({ year, month }: CalendarMonth): string => {
  const name = MONTH_NAMES[month];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
};

/** "Push · Pull" */
export const formatWorkoutNames = (names: string[]): string => names.join(' · ');

/** "23 de dezembro, treino Push" / "22 de dezembro, sem treino" */
export const formatDayA11y = (day: number, month: number, names: string[]): string => {
  const date = `${day} de ${MONTH_NAMES[month]}`;
  if (names.length === 0) {
    return `${date}, sem treino`;
  }
  const label = names.length > 1 ? 'treinos' : 'treino';
  return `${date}, ${label} ${formatWorkoutNames(names)}`;
};
