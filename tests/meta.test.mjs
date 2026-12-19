import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIST, htmlPages, listFiles } from './helpers.mjs';

const ORIGIN = 'https://alurquiza.github.io';
const pagesWithoutError = () => htmlPages().filter(({ path }) => path !== '404.html');
const meta = (root, property) => root.querySelector(`meta[property="${property}"]`)?.getAttribute('content');

test('404 page exists and links home', () => {
  const page = htmlPages().find(({ path }) => path === '404.html');
  assert.ok(page, 'dist/404.html is missing');
  assert.ok(page.root.querySelectorAll('a').some((a) => a.getAttribute('href') === '/'));
});

test('pages carry canonical and Open Graph tags', () => {
  for (const { path, root } of pagesWithoutError()) {
    const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute('href');
    assert.ok(canonical?.startsWith(`${ORIGIN}/`), `${path}: canonical is ${canonical}`);
    assert.ok(meta(root, 'og:title'), `${path}: og:title`);
    assert.ok(meta(root, 'og:description'), `${path}: og:description`);
    assert.equal(meta(root, 'og:image'), `${ORIGIN}/og.png`, path);
  }
});

test('page titles name the person consistently', () => {
  for (const { path, root } of pagesWithoutError()) {
    const title = root.querySelector('title').text.trim();
    assert.match(title, /Alben Luis Urquiza Rojas/, path);
    if (path !== 'index.html') assert.match(title, / \| Alben Luis Urquiza Rojas$/, path);
  }
  const home = pagesWithoutError().find(({ path }) => path === 'index.html');
  assert.match(home.root.querySelector('title').text, /Full-Stack Software Engineer/);
});

test('sitemap and robots are published', () => {
  assert.ok(existsSync(join(DIST, 'sitemap-index.xml')), 'sitemap-index.xml');
  assert.ok(readFileSync(join(DIST, 'robots.txt'), 'utf8').includes(`Sitemap: ${ORIGIN}/sitemap-index.xml`));
});

test('favicon and social image are published', () => {
  const files = listFiles(DIST);
  assert.ok(files.includes('favicon.svg'));
  assert.ok(files.includes('og.png'));
  for (const { path, root } of htmlPages()) {
    assert.ok(root.querySelector('link[rel="icon"]'), `${path}: icon link`);
  }
});

test('favicon does not depend on installed fonts', () => {
  const svg = readFileSync(join(DIST, 'favicon.svg'), 'utf8');
  assert.ok(!/<text[\s>]/.test(svg), 'favicon.svg contains a <text> element');
  assert.ok(svg.includes('<path'));
});

test('styles support dark scheme and print', () => {
  const css = [
    ...listFiles(DIST).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, f), 'utf8')),
    ...htmlPages().flatMap(({ root }) => root.querySelectorAll('style').map((s) => s.text)),
  ]
    .join('\n')
    .replace(/\s+/g, '');
  assert.ok(css.includes('prefers-color-scheme:dark'), 'dark scheme rule');
  assert.ok(css.includes('@mediaprint'), 'print rule');
});

test('diagrams scale', () => {
  const pages = htmlPages().filter(({ path }) => path.startsWith('projects/'));
  assert.ok(pages.length > 0);
  for (const { path, root } of pages) {
    for (const svg of root.querySelectorAll('svg')) {
      assert.ok(svg.getAttribute('viewBox'), `${path}: svg without viewBox`);
      assert.equal(svg.getAttribute('width'), undefined, `${path}: svg has a width attribute`);
    }
  }
});
