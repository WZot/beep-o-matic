// Checks index.html without a browser: every inline script must parse, and the page must not load anything from another site.
// Usage: node tools/check.mjs
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const dir = mkdtempSync(join(tmpdir(), 'beep-check-'));
let failed = 0;

[...html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)].forEach((m, i) => {
  const isModule = /type\s*=\s*["']module["']/.test(m[1] || '');
  const file = join(dir, `script-${i + 1}.${isModule ? 'mjs' : 'js'}`);
  writeFileSync(file, m[2]);
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    console.log(`ok    script ${i + 1}${isModule ? ' (module)' : ''}`);
  } catch (e) {
    failed++;
    console.error(`FAIL  script ${i + 1}\n${e.stderr}`);
  }
});

// Resources the browser would fetch: <script src>, <link href>, <img src>, CSS url(). Links people click (<a href>) are fine.
const fetched = [
  ...html.matchAll(/<(?:script|link|img|iframe|audio|video|source)\b[^>]*\b(?:src|href)\s*=\s*["']((?:https?:)?\/\/[^"']+)/gi),
  ...html.matchAll(/url\(\s*["']?((?:https?:)?\/\/[^"')]+)/gi),
].map(m => m[1]);
if (fetched.length) {
  failed++;
  console.error('FAIL  the page loads resources from other sites:\n  ' + fetched.join('\n  '));
} else {
  console.log('ok    no external requests');
}

rmSync(dir, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
