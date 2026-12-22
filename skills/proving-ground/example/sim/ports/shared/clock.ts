import type { Clock } from '../../../src/shared/ports/clock.ts';

/** A clock that stands still until somebody moves it. */
export type HeldClock = Clock & { to(moment: string): void };

export function heldClock(start: string): HeldClock {
  let now = start;
  return { now: () => now, to: (moment) => { now = moment; } };
}
