import { child, textIn, walk } from './tree.mjs';

/** The names a file imports from the files whose path fits. Lawcheck follows the import, so its ending does not matter. */
export async function takenFrom(file, fits) {
  const [{ root }, { uses }] = [await file.tree(), await file.uses()];
  const text = textIn(file);
  const lines = new Set((uses ?? []).filter((use) => use.kind === 'file' && fits(use.file)).map(({ line }) => line));
  return [...walk(root)].filter(({ node }) => node.type === 'import_statement' && [...walk(node)].some(({ node: one }) => lines.has(one.line)))
    .flatMap(({ node }) => [...walk(node)]).filter(({ node, parent }) => node.type === 'identifier' && (node.field === 'alias' || !child(parent, 'alias'))).map(({ node }) => text(node));
}
