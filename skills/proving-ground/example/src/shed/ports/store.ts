import type { Loan, Shed } from '../domain/shed.ts';

export type Store = {
  read(): Promise<Shed>;
  /** Adds a tool, once, also when it is asked for twice at the same moment. */
  addTool(tool: string): Promise<void>;
  /** Refuses when the tool already has an open loan, also when two loans arrive together. */
  addLoan(loan: Loan): Promise<'added' | 'tool-is-out'>;
  /** Ends this loan and no other, and refuses when it has ended since the caller read it. */
  closeLoan(loan: Loan, back: string): Promise<'closed' | 'already-back'>;
};
