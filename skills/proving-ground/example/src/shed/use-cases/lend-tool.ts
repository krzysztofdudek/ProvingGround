import type { Clock } from '../../shared/ports/clock.ts';
import type { Printer } from '../ports/printer.ts';
import type { Store } from '../ports/store.ts';
import { daysAfter, done, LONGEST_LOAN, openLoan, refuse, type Loan, type Result } from '../domain/shed.ts';

export type LendPorts = { clock: Clock; store: Store; printer: Printer };
export type LendAsk = { tool: string; person: string; days: number };

export async function lendTool({ clock, store, printer }: LendPorts, { tool, person, days }: LendAsk): Promise<Result<Loan>> {
  if (!Number.isInteger(days) || days < 1 || days > LONGEST_LOAN) return refuse('wrong-days');
  const shed = await store.read();
  if (!shed.tools.includes(tool)) return refuse('no-such-tool');
  if (openLoan(shed, tool)) return refuse('tool-is-out');
  const from = clock.now();
  const loan: Loan = { tool, person, from, due: daysAfter(from, days) };
  if (await printer.print(`${tool}: ${person}, back by ${loan.due.slice(0, 10)}`) === 'away') return refuse('printer-away');
  return await store.addLoan(loan) === 'added' ? done(loan) : refuse('tool-is-out');
}
