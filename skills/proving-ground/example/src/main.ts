import { makeApp } from './app.ts';
import { openDoor } from './doors/http.ts';
import { systemClock } from './shared/adapters/clock/system.ts';
import { spoolPrinter } from './shed/adapters/printer/spool.ts';
import { fileStore } from './shed/adapters/store/file.ts';

const [data, spool, port = '4600'] = process.argv.slice(2);
if (!data || !spool) {
  console.error('usage: node src/main.ts <data folder> <spool folder> [port]');
  process.exit(2);
}
const { address } = await openDoor(makeApp({ clock: systemClock(), store: fileStore(data), printer: spoolPrinter(spool) }), Number(port));
console.log(`open at ${address}`);
