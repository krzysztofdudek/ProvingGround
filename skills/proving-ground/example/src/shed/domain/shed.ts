import { fault } from './fault.ts';

export type Loan = { tool: string; person: string; from: string; due: string; back?: string };
export type Shed = { tools: readonly string[]; loans: readonly Loan[] };

export const EMPTY: Shed = { tools: [], loans: [] };

export function openLoan(shed: Shed, tool: string): Loan | undefined {
  const [loan, another] = shed.loans.filter((one) => one.tool === tool && !one.back);
  if (another) throw fault(`${tool} is lent to ${loan?.person} and to ${another.person} at once`);
  return loan;
}

/** The same loan, whatever has become of it since. A tool can have come back and gone out again. */
export const isSame = (one: Loan, other: Loan) => one.tool === other.tool && one.person === other.person && one.from === other.from;

/** A tool is late from the day after its last one. */
export const isLate = (loan: Loan, now: string) => !loan.back && loan.due.slice(0, 10) < now.slice(0, 10);

export const LONGEST_LOAN = 90;

export const daysAfter = (moment: string, days: number) => new Date(Date.parse(moment) + days * 86_400_000).toISOString();

export type Refusal = 'no-such-tool' | 'tool-is-out' | 'tool-is-in' | 'printer-away' | 'wrong-days';
export type Result<T> = { ok: true; value: T } | { ok: false; refused: Refusal };

export const done = <T>(value: T): Result<T> => ({ ok: true, value });
export const refuse = (refused: Refusal): Result<never> => ({ ok: false, refused });
