import { PURE_PACKAGES, SCREEN_PACKAGES } from './lib/allowed.mjs';
import { TYPES } from './lib/project.mjs';
import { isOwn, outsideNamesOf, sourcesOf } from './lib/tree.mjs';

export async function check({ files: [file] }) {
  const screen = file.type === TYPES.screen;
  const allowed = screen ? [...PURE_PACKAGES, ...SCREEN_PACKAGES] : PURE_PACKAGES;
  const imports = (await sourcesOf(file)).filter(({ name }) => name === null || (!isOwn(name) && !allowed.includes(name)));
  return [
    ...imports.map(({ line, name }) => ({ line, message: name === null ? 'imports a module by a computed name; name it, so the law can see where it leads' : `imports ${name}; put it behind a port, and import it in the port's adapter` })),
    ...(await outsideNamesOf(file, { dom: !screen })).map(({ line, name }) => ({ line, message: `reaches ${name}; take what you need from a port or an argument` })),
  ];
}
