import type { Store } from '../ports/store.ts';

export async function addTool({ store }: { store: Store }, tool: string): Promise<void> {
  await store.addTool(tool);
}
