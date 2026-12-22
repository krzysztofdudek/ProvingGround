import type { Board, Row } from './board.state.ts';

const plain = (text: string) => text.replace(/[&<>"]/g, (sign) => `&#${sign.charCodeAt(0)};`);

const row = ({ tool, says, late, can }: Row) => `<li${late ? ' class="late"' : ''}><b>${plain(tool)}</b> ${plain(says)}
<form method="post" action="${can === 'lend' ? '/lend' : '/bring-back'}"><input type="hidden" name="tool" value="${plain(tool)}">${can === 'lend' ? '<input name="person" placeholder="who" required> <input name="days" value="7" size="2">' : ''}<button>${can}</button></form></li>`;

export const boardPage = ({ today, rows, late, message }: Board) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Tool shed</title>
<body><h1>Tool shed, ${today}</h1><p>${late ? `${late} late` : 'Nothing is late'}</p>${message ? `<p role="alert">${plain(message)}</p>` : ''}
<ul>${rows.map(row).join('\n')}</ul></body></html>`;
