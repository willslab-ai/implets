#!/usr/bin/env node
// Copy a playground build (built with `--base /implets/`) into a host site's
// /implets/ folder. The host keeps ownership of its own index.html: only the
// tags that load /implets/assets/ are swapped, so host chrome (header, fonts,
// analytics) survives every sync.
//
// Usage: node scripts/sync-site.mjs <playground-dist> <site-implets-dir> [commit]
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dist, target, commit = 'unknown'] = process.argv.slice(2);
if (!dist || !target) {
  console.error('Usage: node scripts/sync-site.mjs <playground-dist> <site-implets-dir> [commit]');
  process.exit(2);
}
const BASE = '/implets/assets/';
const fail = (message) => {
  console.error('sync-site: ' + message);
  process.exit(1);
};

const builtHtml = readFileSync(join(dist, 'index.html'), 'utf8');
const sitePath = join(target, 'index.html');
if (!existsSync(sitePath)) fail('target has no index.html to update');
const siteHtml = readFileSync(sitePath, 'utf8');

// <script ... src="/implets/assets/..."></script> and <link ... href="/implets/assets/...">
const assetTag = /[ \t]*<(?:script\b[^>]*\bsrc="\/implets\/assets\/[^"]+"[^>]*>\s*<\/script>|link\b[^>]*\bhref="\/implets\/assets\/[^"]+"[^>]*>)[ \t]*\r?\n?/g;
const newTags = builtHtml.match(assetTag);
if (!newTags?.length) fail('build index.html loads nothing from ' + BASE + ' (was it built with --base /implets/?)');

let inserted = false;
const eol = siteHtml.includes('\r\n') ? '\r\n' : '\n';
const replacement = newTags.map((tag) => '    ' + tag.trim() + eol).join('');
let nextHtml = siteHtml.replace(assetTag, () => {
  if (inserted) return '';
  inserted = true;
  return replacement;
});
if (!inserted) {
  if (!/<\/head>/i.test(nextHtml)) fail('target index.html has no </head>');
  nextHtml = nextHtml.replace(/<\/head>/i, replacement + '</head>');
}

// Every asset the page now references must ship with the build.
for (const [, file] of nextHtml.matchAll(/"\/implets\/assets\/([^"]+)"/g))
  if (!existsSync(join(dist, 'assets', file))) fail('missing built asset ' + file);

rmSync(join(target, 'assets'), { recursive: true, force: true });
cpSync(join(dist, 'assets'), join(target, 'assets'), { recursive: true });
for (const entry of readdirSync(dist, { withFileTypes: true }))
  if (entry.isFile() && entry.name !== 'index.html') cpSync(join(dist, entry.name), join(target, entry.name));
writeFileSync(sitePath, nextHtml);
writeFileSync(join(target, 'build.json'), JSON.stringify({ commit }, null, 2) + '\n');
console.log('sync-site: ' + newTags.length + ' asset tag(s) synced from ' + commit.slice(0, 7));
