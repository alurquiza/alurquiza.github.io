import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  DIST,
  findPhoneNumbers,
  forbiddenTerms,
  htmlPages,
  isText,
  listFiles,
  thirdPartyInCss,
  thirdPartyInHtml,
  trackedFiles,
  visibleText,
} from './helpers.mjs';

const SITE = 'https://alurquiza.github.io';

test('forbidden terms are absent from built output and tracked source', () => {
  const terms = forbiddenTerms();
  assert.ok(terms.length >= 10, 'forbidden-terms list looks incomplete');
  const files = [...listFiles(DIST).map((f) => join('dist', f)), ...trackedFiles()];
  const hits = [];
  for (const file of files) {
    const haystacks = [file.toLowerCase()];
    if (isText(file)) haystacks.push(readFileSync(file, 'utf8').toLowerCase());
    terms.forEach((term, i) => {
      if (haystacks.some((h) => h.includes(term))) hits.push(`${file}: term #${i + 1}`);
    });
  }
  assert.deepEqual(hits, []);
});

test('every internal href and src resolves to a built file', () => {
  const built = new Set(listFiles(DIST));
  const broken = [];
  for (const { path, root } of htmlPages()) {
    for (const el of root.querySelectorAll('[href], [src]')) {
      const url = el.getAttribute('href') ?? el.getAttribute('src');
      if (!url.startsWith('/')) continue;
      const clean = url.split('#')[0].replace(/^\//, '');
      const target = clean === '' || clean.endsWith('/') ? `${clean}index.html` : clean;
      if (!built.has(target)) broken.push(`${path} -> ${url}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('every internal fragment points at an existing id', () => {
  const pages = new Map(htmlPages().map(({ path, root }) => [`/${path}`, root]));
  const broken = [];
  for (const [path, root] of pages) {
    for (const link of root.querySelectorAll('a[href*="#"]')) {
      const url = new URL(link.getAttribute('href'), `${SITE}${path}`);
      if (url.origin !== SITE) continue;
      const target = pages.get(url.pathname.replace(/\/$/, '/index.html'));
      if (!target?.getElementById(decodeURIComponent(url.hash.slice(1)))) broken.push(`${path} -> ${link.getAttribute('href')}`);
    }
  }
  assert.deepEqual(broken, []);
});

test('no page ships client JavaScript', () => {
  for (const { path, html } of htmlPages()) assert.ok(!/<script/i.test(html), path);
});

test('every page has lang=en, one h1, a title and a meta description', () => {
  for (const { path, root } of htmlPages()) {
    assert.equal(root.querySelector('html').getAttribute('lang'), 'en', path);
    assert.equal(root.querySelectorAll('h1').length, 1, path);
    assert.ok(root.querySelector('title').text.trim().length > 0, path);
    assert.ok(root.querySelector('meta[name="description"]').getAttribute('content').length >= 50, path);
  }
});

test('every image has alt text', () => {
  for (const { path, root } of htmlPages())
    for (const img of root.querySelectorAll('img')) assert.ok(img.getAttribute('alt')?.trim(), path);
});

test('no phone number is published', () => {
  for (const { path, html, root } of htmlPages()) {
    assert.ok(!/href="tel:/i.test(html), path);
    assert.deepEqual(findPhoneNumbers(visibleText(root.querySelector('body'))), [], path);
    const hidden = [
      root.querySelector('title')?.text ?? '',
      ...root.querySelectorAll('meta[content]').map((el) => el.getAttribute('content')),
      ...['alt', 'title', 'aria-label'].flatMap((name) => root.querySelectorAll(`[${name}]`).map((el) => el.getAttribute(name))),
    ].join('\n');
    assert.deepEqual(findPhoneNumbers(hidden), [], `${path}: title, meta or attribute text`);
  }
});

test('no page or stylesheet loads a third-party resource', () => {
  const hits = htmlPages().flatMap(({ path, root }) => thirdPartyInHtml(root).map((url) => `${path} -> ${url}`));
  for (const path of listFiles(DIST).filter((f) => f.endsWith('.css')))
    hits.push(...thirdPartyInCss(readFileSync(join(DIST, path), 'utf8')).map((url) => `${path} -> ${url}`));
  assert.deepEqual(hits, []);
});
