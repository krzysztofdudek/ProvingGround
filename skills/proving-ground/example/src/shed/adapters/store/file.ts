import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { EMPTY, openLoan, type Shed } from '../../domain/shed.ts';
import type { Store } from '../../ports/store.ts';

export function fileStore(folder: string): Store {
  const path = join(folder, 'shed.json');
  let last: Promise<unknown> = Promise.resolve();
  const inTurn = <T>(work: () => Promise<T>): Promise<T> => {
    const mine = last.then(work, work);
    last = mine;
    return mine;
  };
  const load = async (): Promise<Shed> => {
    try { return JSON.parse(await readFile(path, 'utf8')); } catch (error) {
      if ((error as { code?: string }).code === 'ENOENT') return EMPTY;
      throw error;
    }
  };
  const save = async (shed: Shed) => {
    await mkdir(folder, { recursive: true });
    await writeFile(`${path}.new`, JSON.stringify(shed));
    await rename(`${path}.new`, path);
  };
  return {
    read: () => inTurn(load),
    addTool: (tool) => inTurn(async () => { const shed = await load(); await save({ ...shed, tools: [...shed.tools, tool] }); }),
    addLoan: (loan) => inTurn(async () => {
      const shed = await load();
      if (openLoan(shed, loan.tool)) return 'tool-is-out';
      await save({ ...shed, loans: [...shed.loans, loan] });
      return 'added';
    }),
    closeLoan: (tool, back) => inTurn(async () => { const shed = await load(); await save({ ...shed, loans: shed.loans.map((loan) => loan.tool === tool && !loan.back ? { ...loan, back } : loan) }); }),
  };
}
