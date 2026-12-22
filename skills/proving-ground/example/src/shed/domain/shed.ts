export type Loan = { tool: string; person: string; from: string; due: string; back?: string };
export type Shed = { tools: readonly string[]; loans: readonly Loan[] };

export const EMPTY: Shed = { tools: [], loans: [] };

export const openLoan = (shed: Shed, tool: string) => shed.loans.find((loan) => loan.tool === tool && !loan.back);

/** A tool is late from the day after its last one. */
export const isLate = (loan: Loan, now: string) => !loan.back && loan.due.slice(0, 10) < now.slice(0, 10);

export const LONGEST_LOAN = 90;

export const daysAfter = (moment: string, days: number) => new Date(Date.parse(moment) + days * 86_400_000).toISOString();

export type Refusal = 'no-such-tool' | 'tool-is-out' | 'tool-is-in' | 'printer-away' | 'wrong-days';
export type Result<T> = { ok: true; value: T } | { ok: false; refused: Refusal };

export const done = <T>(value: T): Result<T> => ({ ok: true, value });
export const refuse = (refused: Refusal): Result<never> => ({ ok: false, refused });
