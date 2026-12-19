import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { experience } from '../src/data/experience.ts';
import { projects } from '../src/data/projects.ts';
import { fileDigest, parseRecord, sourceDigest } from '../scripts/cv-digest.mjs';
import { DIST, visibleText } from './helpers.mjs';

const SITE = 'https://alurquiza.github.io';

const cvMain = () => parse(readFileSync(join(DIST, 'cv', 'index.html'), 'utf8')).querySelector('main');

test('cv page lists the full curriculum', () => {
  const main = cvMain();
  const text = visibleText(main).replace(/\s+/g, ' ');
  const expected = [
    'Alben Luis Urquiza Rojas',
    'Oct 2026 – present',
    ...experience.map((e) => e.org),
    ...projects.map((p) => p.title),
    'University of Havana',
    'albenurquiza@gmail.com',
  ];
  assert.deepEqual(expected.filter((s) => !text.includes(s)), []);
  assert.equal(main.querySelector('nav'), null);
});

// A relative link would be printed into the PDF as a localhost address.
test('cv links are absolute and its case-study links exist', () => {
  const hrefs = cvMain().querySelectorAll('a').map((a) => a.getAttribute('href'));
  // The one relative link is the PDF download, which is hidden in print.
  assert.deepEqual(hrefs.filter((h) => !/^(https:\/\/|mailto:)/.test(h)), ['/Alben_Urquiza_CV.pdf']);
  const caseStudies = hrefs.filter((h) => h.startsWith(`${SITE}/projects/`));
  assert.deepEqual(caseStudies, projects.map((p) => `${SITE}/projects/${p.slug}/`));
  for (const href of caseStudies) assert.ok(existsSync(join(DIST, new URL(href).pathname, 'index.html')), href);
});

test('cv pdf exists and is a PDF', () => {
  const file = join(DIST, 'Alben_Urquiza_CV.pdf');
  assert.equal(readFileSync(file).subarray(0, 4).toString('latin1'), '%PDF');
  assert.ok(statSync(file).size < 1024 * 1024);
});

test('cv pdf is not stale', () => {
  const record = parseRecord(readFileSync('public/cv-source.sha256', 'utf8'));
  assert.equal(record.sources, sourceDigest(), 'The CV sources changed: run npm run cv:pdf');
  assert.equal(record.pdf, fileDigest('public/Alben_Urquiza_CV.pdf'), 'The published PDF is not the one cv:pdf wrote: run npm run cv:pdf');
});
