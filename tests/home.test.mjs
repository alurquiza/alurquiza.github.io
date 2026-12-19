import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { projects } from '../src/data/projects.ts';
import { DIST, visibleText } from './helpers.mjs';

const homeMain = () => parse(readFileSync(join(DIST, 'index.html'), 'utf8')).querySelector('main');
const textOf = (el) => visibleText(el).replace(/\s+/g, ' ').trim();
const hrefsIn = (el) => el.querySelectorAll('a').map((a) => a.getAttribute('href'));

// What a screen reader gets: the text without the aria-hidden parts.
function accessibleText(el) {
  const copy = parse(el.outerHTML);
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return textOf(copy);
}

test('home has the seven sections in order', () => {
  const ids = homeMain().querySelectorAll('section[id]').map((s) => s.getAttribute('id'));
  assert.deepEqual(ids, ['about', 'projects', 'experience', 'achievements', 'skills', 'education', 'contact']);
});

test('hero shows name, tagline and the five links', () => {
  const hero = homeMain().querySelector('.hero');
  assert.equal(textOf(hero.querySelector('h1')), 'Alben Luis Urquiza Rojas');
  assert.match(textOf(hero), /I build AI-assisted products and operational systems end to end/);
  assert.deepEqual(hrefsIn(hero), [
    '#projects',
    '/Alben_Urquiza_CV.pdf',
    'https://github.com/alurquiza',
    'https://www.linkedin.com/in/alurquiza',
    'mailto:albenurquiza@gmail.com',
  ]);
});

test('career board shows every medal', () => {
  const rows = homeMain().querySelectorAll('.board-row').filter((r) => r.getAttribute('aria-hidden') !== 'true');
  assert.equal(rows.length, 6);
  const cells = rows.flatMap((r) => r.querySelectorAll('li').map(accessibleText));
  assert.deepEqual(cells, [
    ...['Gold 2015', 'Gold 2016', 'Gold 2017'],
    ...['Bronze 2015', 'Bronze 2016', 'Gold 2017'],
    ...['Entered 2018', 'Bronze 2019', 'Silver 2021', 'Silver 2022'],
    ...['2018–2022', '2022–2025', 'Since 2024'],
  ]);
});

// The short labels are what a narrow screen shows; the full ones stay for screen readers.
test('career board has short labels beside the full text', () => {
  const board = homeMain().querySelector('.board');
  const shorts = board.querySelectorAll('.board-track .short');
  for (const short of shorts) assert.equal(short.getAttribute('aria-hidden'), 'true');
  assert.deepEqual(shorts.map(textOf), ['G', 'G', 'G', 'B', 'B', 'G', 'E', 'B', 'S', 'S', '2018–22', '2022–25', '2024–']);
  const bars = board.querySelectorAll('.study, .work').map((bar) => textOf(bar.querySelector('.full')));
  assert.deepEqual(bars, ['2018–2022', '2022–2025', 'Since 2024']);
});

test('four project entries link to their case studies', () => {
  const section = homeMain().querySelector('#projects');
  const links = section.querySelectorAll('h3 a').map((a) => a.getAttribute('href'));
  assert.deepEqual(links, projects.map((p) => `/projects/${p.slug}/`));
  assert.equal(links.length, 4);
  const cambiauno = section.querySelectorAll('article').find((a) => textOf(a).includes('CambiaUno'));
  assert.ok(hrefsIn(cambiauno).includes('https://cambiauno.tech'));
});

test('experience shows both AOShield periods', () => {
  const text = textOf(homeMain().querySelector('#experience'));
  for (const period of ['Oct 2026 – present', 'Sep 2024 – Mar 2026']) assert.ok(text.includes(period), period);
});

test('other work links only to the two public repositories', () => {
  const main = homeMain();
  const github = new Set(hrefsIn(main).filter((h) => h.includes('github.com')));
  assert.deepEqual([...github].sort(), [
    'https://github.com/alurquiza',
    'https://github.com/alurquiza/SPOJ',
    'https://github.com/alurquiza/codes',
  ]);
  assert.match(textOf(main.querySelector('#projects')), /Competitive-programming solutions: codes repository and SPOJ repository\./);
});

test('photo is optimised', () => {
  const img = homeMain().querySelector('.hero img');
  assert.equal(img.getAttribute('alt'), 'Portrait of Alben Luis Urquiza Rojas');
  assert.ok(Number(img.getAttribute('width')) > 0);
  assert.ok(Number(img.getAttribute('height')) > 0);
  assert.ok(statSync(join(DIST, img.getAttribute('src'))).size < 100 * 1024);
});
