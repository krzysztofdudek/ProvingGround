import { textIn, walk } from './lib/tree.mjs';

const NAME = /^((is|in|use|for|as) )?(simulated|simulation|simulator|demo|mock|mocked|fake)( mode)?$|^(is|in) test( mode)?$|^(test mode|node env)$/;
const STRING = /(^|[./])sim\/|(^|\s)--?(demo|mock|fake|simulat)/;
const spaced = (name) => name.replace(/([a-z])([A-Z])/g, '$1 $2').replaceAll('_', ' ').trim().toLowerCase();

export async function check({ files: [file] }) {
  const { root } = await file.tree();
  const text = textIn(file);
  const names = (node) => node.type === 'string_fragment' ? STRING.test(text(node)) : /identifier/.test(node.type) && NAME.test(spaced(text(node)));
  return [...walk(root)].filter(({ node }) => names(node)).map(({ node }) => ({ line: node.line, message: `names "${text(node)}"; what differs in a simulator is handed in from sim/, never asked about here` }));
}
