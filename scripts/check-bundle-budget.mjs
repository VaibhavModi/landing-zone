import { gzipSync } from 'node:zlib';
import { readdirSync, readFileSync, statSync } from 'node:fs';

// Caps are ceilings, not exact sizes. Vite inlines VITE_* values, and the
// Vercel preview build sets VITE_WEB3FORMS_KEY (and sometimes
// VITE_STEAM_PROXY_URL). That keeps the recruiter contact-form branch and
// grows those chunks by about 1 KB versus a CI build with the vars unset.
// Headroom covers that and small copy changes.
const BASELINE_MAIN = 160599;
const MAIN_BUDGET = 168000;
const RECRUITER_BUDGET = 24000;
const FRIEND_BUDGET = 8000;

const BANNED = [
  'captcha-hell',
  'captcha-hell-game-chunk',
  'GROQ_API_KEY',
  'gsk_',
  'api.groq.com',
  '@upstash/',
];

const html = readFileSync('dist/index.html', 'utf8');
const entryMatch = html.match(/src="(\/assets\/[^"]+\.js)"/);
if (!entryMatch) {
  console.error('Could not find the main entry script in dist/index.html');
  process.exit(1);
}

const entryPath = `dist${entryMatch[1]}`;
const entryBytes = statSync(entryPath).size;
const entryGzip = gzipSync(readFileSync(entryPath)).length;

const assetNames = readdirSync('dist/assets').filter((name) => name.endsWith('.js') || name.endsWith('.css'));
const sources = new Map(assetNames.map((name) => [name, readFileSync(`dist/assets/${name}`, 'utf8')]));

const recruiterJs = [...sources.entries()]
  .filter(([name, source]) => name.endsWith('.js') && source.includes('On AWS - ATX Refactor'))
  .map(([name]) => name);
const friendJs = [...sources.entries()]
  .filter(([name, source]) => name.endsWith('.js') && source.includes("Games I'm currently playing"))
  .map(([name]) => name);

let failed = false;
const complain = (message) => {
  failed = true;
  console.error(message);
};

console.log(`main ${entryBytes} bytes, gzip ${entryGzip} (baseline ${BASELINE_MAIN}, delta ${entryBytes - BASELINE_MAIN}, budget ${MAIN_BUDGET})`);

if (entryBytes > MAIN_BUDGET) {
  complain(`Main chunk grew past the budget (${entryBytes} > ${MAIN_BUDGET}).`);
}

if (recruiterJs.length !== 1) {
  complain(`Expected one recruiter chunk, found ${recruiterJs.length}.`);
} else {
  const size = statSync(`dist/assets/${recruiterJs[0]}`).size;
  console.log(`recruiter ${size} bytes (budget ${RECRUITER_BUDGET})`);
  if (size > RECRUITER_BUDGET) complain(`Recruiter chunk grew (${size} > ${RECRUITER_BUDGET}).`);
}

if (friendJs.length !== 1) {
  complain(`Expected one friend chunk, found ${friendJs.length}.`);
} else {
  const size = statSync(`dist/assets/${friendJs[0]}`).size;
  console.log(`friend ${size} bytes (budget ${FRIEND_BUDGET})`);
  if (size > FRIEND_BUDGET) complain(`Friend chunk grew (${size} > ${FRIEND_BUDGET}).`);
}

for (const [name, source] of sources) {
  for (const marker of BANNED) {
    if (source.includes(marker)) complain(`${name} contains ${marker}`);
  }
}
for (const marker of BANNED) {
  if (html.includes(marker)) complain(`index.html contains ${marker}`);
}

if (failed) process.exit(1);
console.log('bundle budget ok');
