import { isLate, LONGEST_LOAN, openLoan, type Refusal, type Shed } from '../domain/shed.ts';

export type Row = { tool: string; says: string; late: boolean; can: 'lend' | 'bring back' };
export type Board = { today: string; rows: Row[]; late: number; message: string };

const MESSAGES: Record<Refusal, string> = {
  'no-such-tool': 'The shed has no such tool.',
  'tool-is-out': 'Somebody else has this tool.',
  'tool-is-in': 'This tool is already in the shed.',
  'printer-away': 'The label printer does not answer. Nothing was lent.',
  'wrong-days': `Lend a tool for 1 to ${LONGEST_LOAN} days.`,
};

export function boardOf(shed: Shed, now: string, refused?: Refusal): Board {
  const rows = shed.tools.map((tool): Row => {
    const loan = openLoan(shed, tool);
    if (!loan) return { tool, says: 'in the shed', late: false, can: 'lend' };
    const late = isLate(loan, now);
    return { tool, says: `${loan.person} has it, ${late ? 'late since' : 'back by'} ${loan.due.slice(0, 10)}`, late, can: 'bring back' };
  });
  return { today: now.slice(0, 10), rows, late: rows.filter((row) => row.late).length, message: refused ? MESSAGES[refused] : '' };
}
