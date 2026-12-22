import type { Printer } from '../../../src/shed/ports/printer.ts';

export type PaperPrinter = Printer & { labels: string[]; away: boolean };

/** `printing` is the time a label takes. */
export const paperPrinter = (printing: (label: string) => Promise<void> = async () => {}): PaperPrinter => ({
  labels: [],
  away: false,
  async print(label) {
    await printing(label);
    if (this.away) return 'away';
    this.labels.push(label);
    return 'printed';
  },
});
