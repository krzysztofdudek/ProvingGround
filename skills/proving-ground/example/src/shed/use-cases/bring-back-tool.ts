import type { Clock } from '../../shared/ports/clock.ts';
import type { Store } from '../ports/store.ts';
import { done, openLoan, refuse, type Loan, type Result } from '../domain/shed.ts';

export async function bringBackTool({ clock, store }: { clock: Clock; store: Store }, tool: string): Promise<Result<Loan>> {
  const shed = await store.read();
  if (!shed.tools.includes(tool)) return refuse('no-such-tool');
  const loan = openLoan(shed, tool);
  if (!loan) return refuse('tool-is-in');
  return await store.closeLoan(loan, clock.now()) === 'closed' ? done(loan) : refuse('tool-is-in');
}
