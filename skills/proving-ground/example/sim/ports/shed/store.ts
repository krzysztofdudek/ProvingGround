import { EMPTY, openLoan, type Shed } from '../../../src/shed/domain/shed.ts';
import type { Store } from '../../../src/shed/ports/store.ts';

/** `writing` is the time a write takes; a world can hold it. */
export function memoryStore(saved: Shed = EMPTY, writing: () => Promise<unknown> = async () => {}): Store {
  let shed = structuredClone(saved);
  return {
    read: async () => structuredClone(shed),
    addTool: async (tool) => { await writing(); shed = { ...shed, tools: [...shed.tools, tool] }; },
    addLoan: async (loan) => {
      await writing();
      if (openLoan(shed, loan.tool)) return 'tool-is-out';
      shed = { ...shed, loans: [...shed.loans, structuredClone(loan)] };
      return 'added';
    },
    closeLoan: async (tool, back) => { await writing(); shed = { ...shed, loans: shed.loans.map((loan) => loan.tool === tool && !loan.back ? { ...loan, back } : loan) }; },
  };
}
