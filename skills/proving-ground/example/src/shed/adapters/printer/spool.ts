import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Printer } from '../../ports/printer.ts';

const codeOf = (error: unknown) => (error as { code?: string }).code;

/** The printer of the system takes every file that lands in its spool folder. A missing folder means it is not there. */
export const spoolPrinter = (folder: string): Printer => ({
  async print(label) {
    for (let number = 1; ; number += 1) {
      try { await writeFile(join(folder, `label ${number}.txt`), label, { flag: 'wx' }); return 'printed'; } catch (error) {
        if (codeOf(error) === 'ENOENT') return 'away';
        if (codeOf(error) !== 'EEXIST') throw error;
      }
    }
  },
});
