import type { Clock } from './shared/ports/clock.ts';
import type { Refusal } from './shed/domain/shed.ts';
import type { Printer } from './shed/ports/printer.ts';
import type { Store } from './shed/ports/store.ts';
import { boardOf } from './shed/screens/board.state.ts';
import { addTool } from './shed/use-cases/add-tool.ts';
import { bringBackTool } from './shed/use-cases/bring-back-tool.ts';
import { lendTool, type LendAsk } from './shed/use-cases/lend-tool.ts';

export type Ports = { clock: Clock; store: Store; printer: Printer };
export type App = ReturnType<typeof makeApp>;
/** What a page may ask the application. */
export type Shown = Pick<App, 'lend' | 'bringBack' | 'board'>;

export const makeApp = (ports: Ports) => ({
  addTool: (tool: string) => addTool(ports, tool),
  lend: (ask: LendAsk) => lendTool(ports, ask),
  bringBack: (tool: string) => bringBackTool(ports, tool),
  board: async (refused?: Refusal) => boardOf(await ports.store.read(), ports.clock.now(), refused),
});
