import type { Store } from '../ports/store.ts';

export async function addTool({ store }: { store: Store }, tool: string): Promise<void> {
  const { tools } = await store.read();
  if (!tools.includes(tool)) await store.addTool(tool);
}
