import { EMPTY, isSame, openLoan, type Shed } from '../../../src/shed/domain/shed.ts';
import type { Store } from '../../../src/shed/ports/store.ts';

/** `writing` is the time a write takes; a world can hold it. */
export function memoryStore(saved: Shed = EMPTY, writing: () => Promise<unknown> = async () => {}): Store {
  let shed = structuredClone(saved);
  return {
    read: async () => structuredClone(shed),
    addTool: async (tool) => { await writing(); if (!shed.tools.includes(tool)) shed = { ...shed, tools: [...shed.tools, tool] }; },
    addLoan: async (loan) => {
      await writing();
      if (openLoan(shed, loan.tool)) return 'tool-is-out';
      shed = { ...shed, loans: [...shed.loans, structuredClone(loan)] };
      return 'added';
    },
    closeLoan: async (loan, back) => {
      await writing();
      if (!shed.loans.some((one) => isSame(one, loan) && !one.back)) return 'already-back';
      shed = { ...shed, loans: shed.loans.map((one) => isSame(one, loan) && !one.back ? { ...one, back } : one) };
      return 'closed';
    },
  };
}
