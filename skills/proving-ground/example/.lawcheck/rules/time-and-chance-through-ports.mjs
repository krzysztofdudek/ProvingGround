// A deadline of a request, AbortSignal.timeout, is no reading of the clock and stays allowed in an adapter.
import { child, sourcesOf, textIn, walk } from './lib/tree.mjs';

const NAMES = new Set(['setTimeout', 'setInterval', 'setImmediate', 'randomUUID', 'randomBytes', 'randomInt', 'getRandomValues', 'hrtime']);
const NAMED = new Set(['identifier', 'property_identifier', 'shorthand_property_identifier', 'shorthand_property_identifier_pattern']);

/** `Date` and `Math` are fine for reckoning. Reading the clock, rolling a die or passing them on under another name is not. */
function reads(node, parent, text) {
  if (parent?.type === 'member_expression' && node.field === 'object') return text(node) === 'Date' ? !['parse', 'UTC'].includes(text(child(parent, 'property'))) : text(child(parent, 'property')) === 'random';
  if (text(node) === 'Math') return true;
  if (parent?.type === 'new_expression') return !child(parent, 'arguments')?.children.some((one) => one.named);
  return parent?.type !== 'binary_expression';
}

export async function check({ files: [file] }) {
  const { root } = await file.tree();
  const text = textIn(file);
  const out = new Map();
  for (const { line, name } of await sourcesOf(file)) if (name && /^(node:)?timers(\/promises)?$/.test(name)) out.set(line, `imports ${name}`);
  for (const { node, parent } of walk(root)) {
    if (!NAMED.has(node.type)) continue;
    if (NAMES.has(text(node))) out.set(node.line, `uses ${text(node)}`);
    else if (node.type === 'identifier' && text(node) === 'performance' && parent?.type === 'member_expression') out.set(node.line, 'uses performance');
    else if (node.type === 'identifier' && ['Date', 'Math'].includes(text(node)) && reads(node, parent, text)) out.set(node.line, `reads ${text(parent).split('\n')[0].slice(0, 40)}`);
  }
  return [...out].map(([line, what]) => ({ line, message: `${what}; ask the clock, ids or random port` }));
}
