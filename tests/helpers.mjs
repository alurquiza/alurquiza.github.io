import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { NodeType, parse } from 'node-html-parser';

export const DIST = 'dist';

export function listFiles(dir) {
  if (!existsSync(dir)) throw new Error(`No built output in ${dir}/: run npm run build first`);
  const out = [];
  const walk = (current) => {
    for (const name of readdirSync(current)) {
      const full = join(current, name);
      if (statSync(full).isDirectory()) walk(full);
      else out.push(full.slice(dir.length + 1));
    }
  };
  walk(dir);
  return out;
}

export function htmlPages() {
  const pages = listFiles(DIST)
    .filter((f) => f.endsWith('.html'))
    .map((path) => {
      const html = readFileSync(join(DIST, path), 'utf8');
      return { path, html, root: parse(html) };
    });
  if (pages.length === 0) throw new Error(`No built pages in ${DIST}/: run npm run build first`);
  return pages;
}

export function trackedFiles() {
  const out = execSync('git ls-files -z --cached --others --exclude-standard', { encoding: 'utf8' });
  return out.split('\0').filter((f) => f && existsSync(f));
}

export function isText(path) {
  return !/\.(png|jpe?g|webp|avif|ico|pdf)$/i.test(path) && !path.endsWith('package-lock.json');
}

export function forbiddenTerms() {
  const raw = process.env.FORBIDDEN_TERMS ?? (existsSync('.forbidden-terms') ? readFileSync('.forbidden-terms', 'utf8') : '');
  const terms = raw.split('\n').map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (terms.length === 0) throw new Error('No forbidden-terms list: set FORBIDDEN_TERMS or create .forbidden-terms');
  return terms;
}

const INLINE_TAGS = new Set(['a', 'abbr', 'b', 'code', 'em', 'i', 'mark', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'wbr']);

// Text as a reader sees it: inline elements join, every other element is set apart
// by a newline. Whitespace in the source becomes a space, so a newline always means a boundary.
export function visibleText(node) {
  if (node.nodeType === NodeType.TEXT_NODE) return node.text.replace(/\s+/g, ' ');
  if (node.nodeType !== NodeType.ELEMENT_NODE) return '';
  const inner = node.childNodes.map(visibleText).join('');
  return INLINE_TAGS.has(node.rawTagName?.toLowerCase()) ? inner : `\n${inner}\n`;
}

// Nine or more digits, with the separators people use inside a phone number.
export function findPhoneNumbers(text) {
  return text.match(/[+(]*\d(?:[ ()./‐‑–-]*\d){8,}/g) ?? [];
}

const EXTERNAL = /^\s*(https?:)?\/\//i;

export function thirdPartyInCss(css) {
  return css.match(/(?:url\(\s*|@import\s*)["']?\s*(?:https?:)?\/\/[^"')\s]+/gi) ?? [];
}

export function thirdPartyInHtml(root) {
  const urls = root.querySelectorAll('[src]').map((el) => el.getAttribute('src'));
  for (const el of root.querySelectorAll('[srcset]'))
    urls.push(...el.getAttribute('srcset').split(',').map((s) => s.trim().split(/\s+/)[0]));
  for (const el of root.querySelectorAll('link[href]'))
    if (/\b(stylesheet|preload|icon)\b/i.test(el.getAttribute('rel') ?? '')) urls.push(el.getAttribute('href'));
  const css = [
    ...root.querySelectorAll('style').map((el) => el.innerHTML),
    ...root.querySelectorAll('[style]').map((el) => el.getAttribute('style')),
  ];
  return [...urls.filter((url) => EXTERNAL.test(url)), ...css.flatMap(thirdPartyInCss)];
}
