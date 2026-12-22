// The runner holds the one deadline: it cuts whatever hangs.
import { child, sourcesOf, textIn, walk } from './lib/tree.mjs';

const NAMES = /^(setTimeout|setInterval|setImmediate|Atomics)$/;
const CALLS = /(^|\.)(sleep|usleep|delay|waitForTimeout|AbortSignal\.timeout)$/;

export async function check({ files: [file] }) {
  const { root } = await file.tree();
  const text = textIn(file);
  const out = new Map();
  for (const { line, name } of await sourcesOf(file)) if (name && /^(node:)?timers(\/promises)?$/.test(name)) out.set(line, name);
  for (const { node } of walk(root)) {
    if (/identifier/.test(node.type) && NAMES.test(text(node))) out.set(node.line, text(node));
    if (node.type === 'call_expression' && CALLS.test(text(child(node, 'function')))) out.set(node.line, text(child(node, 'function')));
    if (node.type === 'string_fragment' && /(^|[;&|]\s*)sleep\s+[\d.]/.test(text(node))) out.set(node.line, text(node));
  }
  return [...out].map(([line, what]) => ({ line, message: `${what} waits for time; wait for an event, move the world's clock, or hold the operation and release it` }));
}
