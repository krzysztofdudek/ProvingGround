import type { Move, WorldDescription } from './world.ts';
import { chanceOf } from './chance.ts';

/** A few days nobody thought of, from a seed: people ask at the same moment, bring back what they do not have and find no printer. */
export function madeUpDays({ people, tools }: WorldDescription, seed: number, length = 30): Move[] {
  const chance = chanceOf(seed);
  const one = <T>(from: readonly T[]): T => from[chance(from.length)] as T;
  const lend = (tool = one(tools)): Move => ({ as: one(people), lend: tool, days: chance(10) });
  const kinds: (() => Move[])[] = [
    () => [lend()],
    () => [{ bringBack: one(tools) }],
    () => [{ time: 1 + chance(4) }],
    () => [{ printer: 'away' }, lend(), { printer: 'back' }],
    () => { const tool = one(tools); return [{ hold: 'printer' }, lend(tool), lend(tool), { release: 'printer' }]; },
  ];
  return Array.from({ length }, () => one(kinds)()).flat();
}
