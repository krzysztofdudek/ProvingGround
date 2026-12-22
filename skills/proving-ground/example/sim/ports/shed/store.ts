import { EMPTY, openLoan, type Shed } from '../../../src/shed/domain/shed.ts';
import type { Store } from '../../../src/shed/ports/store.ts';

export function memoryStore(saved: Shed = EMPTY): Store {
  let shed = structuredClone(saved);
  return {
    read: async () => structuredClone(shed),
    addTool: async (tool) => { shed = { ...shed, tools: [...shed.tools, tool] }; },
    addLoan: async (loan) => {
      if (openLoan(shed, loan.tool)) return 'tool-is-out';
      shed = { ...shed, loans: [...shed.loans, structuredClone(loan)] };
      return 'added';
    },
    closeLoan: async (tool, back) => { shed = { ...shed, loans: shed.loans.map((loan) => loan.tool === tool && !loan.back ? { ...loan, back } : loan) }; },
  };
}
