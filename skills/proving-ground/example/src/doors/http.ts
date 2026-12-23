import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { App, Shown } from '../app.ts';
import { boardPage } from '../shed/screens/board.ts';

export type Around = {
  /** Changes every page on its way out. */
  page?: (html: string) => string;
  /** Answers an address the application does not have, and says whether it did. */
  other?: (path: string, form: URLSearchParams) => Promise<boolean>;
};

/** Listens on this machine only and resolves once it does. */
export async function openDoor(app: Shown, port: number, { page = (html) => html, other = async () => false }: Around = {}): Promise<{ address: string; server: Server }> {
  const answer = async (request: IncomingMessage, response: ServerResponse) => {
    const path = request.url ?? '/';
    let refused: Parameters<App['board']>[0];
    if (request.method === 'POST') {
      let body = '';
      for await (const part of request) body += part;
      const form = new URLSearchParams(body);
      const tool = form.get('tool') ?? '';
      const result = path === '/lend' ? await app.lend({ tool, person: form.get('person') ?? '', days: Number(form.get('days')) })
        : path === '/bring-back' ? await app.bringBack(tool)
          : await other(path, form) ? undefined : null;
      if (result === null) { response.writeHead(404).end(); return; }
      if (result && !result.ok) refused = result.refused;
      if (!refused) { response.writeHead(303, { location: '/' }).end(); return; }
    } else if (path !== '/') { response.writeHead(404).end(); return; }
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page(boardPage(await app.board(refused))));
  };
  const server = createServer((request, response) => {
    answer(request, response).catch((fault) => {
      console.error(fault);
      if (!response.headersSent) response.writeHead(500);
      response.end('Something broke in the shed.');
    });
  });
  await new Promise<void>((resolve, reject) => { server.once('error', reject).listen(port, '127.0.0.1', resolve); });
  const bound = server.address();
  return { address: typeof bound === 'object' && bound ? `http://${bound.address}:${bound.port}` : `${bound}`, server };
}
