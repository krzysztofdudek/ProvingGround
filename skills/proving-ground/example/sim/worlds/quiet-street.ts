import type { WorldDescription } from '../world.ts';

export const quietStreet: WorldDescription = {
  name: 'quiet-street',
  people: ['Iga', 'Olek', 'Mira'],
  tools: ['Ladder', 'Drill', 'Wheelbarrow', 'Saw'],
  before: [
    { daysAgo: 20, as: 'Iga', lend: 'Ladder', days: 14 },
    { daysAgo: 2, as: 'Mira', lend: 'Saw', days: 7 },
  ],
  madeUpLoans: 6,
  planted: [
    { fact: 'The ladder should have come back six days ago', board: /Iga has it, late since/ },
    { fact: 'The saw is out and not late', board: /Mira has it, back by/ },
  ],
};
