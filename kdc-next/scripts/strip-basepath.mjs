#!/usr/bin/env node
// Strips the GitHub Pages basePath out of a static export so it can be served
// from a Capacitor WebView at the origin root.
//
// Usage: node strip-basepath.mjs <out-dir>
//
// Every occurrence of "/KingDesignCollectiveinc/" -> "/" is rewritten in .html
// and .js. This must run after the build and BEFORE capacitor sync, because
// Capacitor copies the directory verbatim into android/app/src/main/assets/public.
//
// NOTE: this file is ESM (.mjs) and must use node: builtins — it used to call
// require(), which throws "require is not defined in ES module scope".
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
if (!root) {
  console.error('usage: node strip-basepath.mjs <out-dir>');
  process.exit(1);
}

// Prefixed with "./" intentionally: the file is ESM and must not use require().
const BASE = '/KingDesignCollectiveinc/';
let files = 0;
let replaced = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '_next' || entry.name === '.next') continue;
      walk(p);
      continue;
    }
    if (!/\.(html?|js|json|mjs|css)$/.test(entry.name)) continue;
    const src = fs.readFileSync(p, 'utf8');
    if (!src.includes(BASE)) continue;
    const out = src.split(BASE).join('/');
    if (out !== src) {
      fs.writeFileSync(p, out);
      replaced += 1;
      files += 1;
    }
  }
}

walk(root);
console.log(`stripped basePath from ${files} files (${replaced} replacements)`);
if (replaced === 0) {
  console.error('ERROR: no basePath occurrences found — wrong out-dir or build config?');
  process.exit(1);
}
