import { child, textIn, walk } from './lib/tree.mjs';

/** No hole is a catch that throws again, one that says in a comment what it expects, and one that hands the fault to a function with a name. */
const isOpen = (node) => [...walk(node)].some(({ node: one }) => one.type === 'throw_statement' || one.type === 'comment')
  || ['identifier', 'member_expression'].includes(child(node, 'arguments')?.children.find(({ named }) => named)?.type);

export async function check({ files: [file] }) {
  const { root } = await file.tree();
  const text = textIn(file);
  return [...walk(root)]
    .filter(({ node }) => node.type === 'catch_clause' || (node.type === 'call_expression' && /\.catch$/.test(text(child(node, 'function')))))
    .filter(({ node }) => !isOpen(node))
    .map(({ node }) => ({ line: node.line, message: 'swallows everything, a fault and a damaged file too; throw what you do not expect, or say in a comment inside why any failure is fine here' }));
}
