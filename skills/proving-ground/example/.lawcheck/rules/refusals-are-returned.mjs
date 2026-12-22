import { child, textIn, walk } from './lib/tree.mjs';

export async function check({ files: [file] }) {
  const { root } = await file.tree();
  const text = textIn(file);
  return [...walk(root)]
    .filter(({ node }) => node.type === 'throw_statement' || (node.type === 'call_expression' && text(child(node, 'function')) === 'Promise.reject'))
    .map(({ node }) => ({ line: node.line, message: 'throws; return a named refusal, and let only a fault be an exception' }));
}
