import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Ports } from '../src/app.ts';
import { spoolPrinter } from '../src/shed/adapters/printer/spool.ts';
import { fileStore } from '../src/shed/adapters/store/file.ts';

/**
 * What may be real in the simulator, by resource and in named sets. This is the one file of the simulator that may
 * take a real adapter. `folder` is a throwaway one that the caller made.
 */
export const REAL_SETS = {
  nothing: async (_folder: string): Promise<Partial<Ports>> => ({}),
  disk: async (folder: string): Promise<Partial<Ports>> => {
    const spool = join(folder, 'spool');
    await mkdir(spool, { recursive: true });
    return { store: fileStore(join(folder, 'data')), printer: spoolPrinter(spool) };
  },
};
export type RealSet = keyof typeof REAL_SETS;
