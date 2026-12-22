import type { Loan, Shed } from '../domain/shed.ts';

export type Store = {
  read(): Promise<Shed>;
  addTool(tool: string): Promise<void>;
  /** Refuses when the tool already has an open loan, also when two loans arrive together. */
  addLoan(loan: Loan): Promise<'added' | 'tool-is-out'>;
  /** Closes the open loan of a tool. */
  closeLoan(tool: string, back: string): Promise<void>;
};
