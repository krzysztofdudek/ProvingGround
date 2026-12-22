// A port at src/<area>/ports/<port>.ts has
//   src/<area>/adapters/<port>/            its real side
//   sim/ports/<area>/<port>.ts             its simulated side
//   test/contracts/<area>/<port>.test.ts   one suite, run as contract('simulated', …) and contract('real', …)
// The rule judges a port, an adapter and a contract, each by what the others must hold.
import { REAL_ONLY } from './lib/allowed.mjs';
import { child, sourcesOf, textIn, walk } from './lib/tree.mjs';

function ofPort(area, name, repo) {
  const id = `${area}/${name}`;
  const out = [];
  if (![...repo.filesOf('adapter'), ...repo.filesOf('adapter-of-time-and-chance')].some((path) => path.startsWith(`src/${area}/adapters/${name}/`))) out.push(`has no real side in src/${area}/adapters/${name}/`);
  if (Object.hasOwn(REAL_ONLY, id)) return REAL_ONLY[id]?.trim() ? out : [...out, 'is on the real-only list without a reason'];
  if (!repo.filesOf('simulated-side').includes(`sim/ports/${id}.ts`)) out.push(`has no simulated side sim/ports/${id}.ts`);
  if (!repo.filesOf('contract').includes(`test/contracts/${id}.test.ts`)) out.push(`has no contract test/contracts/${id}.test.ts`);
  return out;
}

async function ofContract(file, area, name) {
  const { root } = await file.tree();
  const text = textIn(file);
  const calls = [...walk(root)].filter(({ node }) => node.type === 'call_expression').map(({ node }) => `${text(child(node, 'function'))}(${text(child(node, 'arguments')?.children.find((one) => one.named))}`);
  const sources = (await sourcesOf(file)).map((one) => one.name ?? '');
  const out = [];
  if (!calls.some((call) => /^(test|it)\(/.test(call))) out.push('has a contract with no test in it');
  for (const [side, path] of [['simulated', `sim/ports/${area}/${name}.ts`], ['real', `src/${area}/adapters/${name}/`]]) {
    if (!sources.some((source) => source.includes(path)) || !calls.some((call) => /^contract\(['"]/.test(call) && call.slice(10, -1) === side)) out.push(`has a contract that does not run contract('${side}', …) on ${path}`);
  }
  return out;
}

export async function check({ files: [file], repo }) {
  const parts = file.path.split('/');
  const contract = file.type === 'contract';
  const [area, name] = contract ? [parts[2], parts[3].replace('.test.ts', '')] : [parts[1], parts[3].replace(/\.ts$/, '')];
  const found = contract ? await ofContract(file, area, name)
    : file.type === 'port' ? ofPort(area, name, repo)
      : repo.filesOf('port').includes(`src/${area}/ports/${name}.ts`) ? [] : [`does not exist; an adapter's folder is named after its port`];
  return found.map((message) => ({ message: `the port ${area}/${name} ${message}` }));
}
