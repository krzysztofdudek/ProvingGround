// Reserved for examples: the names below, 192.0.2.*, 198.51.100.*, 203.0.113.* and +1 XXX 555 01XX. www.w3.org names a format, not a place.
const NAMES = /(^|\.)(example\.(com|net|org)|example|test|invalid|localhost)$|^www\.w3\.org$/i;
const NUMBERS = /^(127\.0\.0\.1|0\.0\.0\.0|\[::1\]|192\.0\.2\.\d+|198\.51\.100\.\d+|203\.0\.113\.\d+)$/;
const PICTURE = /\.(png|jpe?g|webp|gif|svg)$/i;
const PATTERNS = [
  /\b(?:https?|wss?|postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp):\/\/(?:[^\s'"`/@]*@)?(\[[^\]]+\]|[\w.-]+)/gi,
  /[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/g,
  /(?<![\d./])(\d{1,3}(?:\.\d{1,3}){3})(?![\d.])/g,
];
const PHONE = /\+\d[\d ()-]{7,}\d/g;

export function check({ files: [file] }) {
  const out = [];
  file.lines.forEach((text, index) => {
    const say = (what) => out.push({ line: index + 1, message: `${what} could be real; use this machine, or what is reserved for examples, such as example.com and +1 202 555 0143` });
    for (const pattern of PATTERNS) for (const [whole, place] of text.matchAll(pattern)) if (!NAMES.test(place) && !NUMBERS.test(place) && !PICTURE.test(whole)) say(whole);
    for (const [number] of text.matchAll(PHONE)) if (!/^\+1\d{3}55501\d\d$/.test(number.replace(/[ ()-]/g, ''))) say(number);
    if (file.path.startsWith('sim/') && /\bprocess\s*\.\s*env\b|\benv\b[^\n]*=\s*process\b/.test(text)) out.push({ line: index + 1, message: 'reads the environment of this machine, where the real keys and addresses are; take the value as an argument' });
  });
  return out;
}
