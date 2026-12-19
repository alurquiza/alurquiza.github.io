import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { projects } from '../src/data/projects.ts';
import { DIST, visibleText } from './helpers.mjs';

const SECTIONS = ['The problem', 'What I built', 'Architecture', 'Hard parts', 'Engineering practice'];

const textOf = (el) => visibleText(el).replace(/\s+/g, ' ').trim();

function checkCaseStudy(slug) {
  const project = projects.find((p) => p.slug === slug);
  const main = parse(readFileSync(join(DIST, 'projects', slug, 'index.html'), 'utf8')).querySelector('main');

  assert.equal(textOf(main.querySelector('h1')), project.title);
  assert.deepEqual(main.querySelectorAll('h2').map(textOf), SECTIONS);

  const words = textOf(main).split(' ').length;
  assert.ok(350 <= words && words <= 600, `${words} words`);

  const diagrams = main.querySelectorAll('svg');
  assert.equal(diagrams.length, 1);
  const [svg] = diagrams;
  assert.ok(svg.getAttribute('viewBox'), 'diagram needs a viewBox');
  assert.ok(svg.childNodes.some((n) => n.rawTagName === 'title' && textOf(n)), 'diagram needs a <title> child');
  assert.doesNotMatch(svg.outerHTML, /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/i);

  assert.deepEqual(main.querySelectorAll('.stack li').map(textOf), project.stack);
  return main;
}

test('compra-saldo case study', () => checkCaseStudy('compra-saldo'));
test('p2p-arbitrage-bot case study', () => checkCaseStudy('p2p-arbitrage-bot'));
test('cambiauno case study', () => {
  const main = checkCaseStudy('cambiauno');
  assert.ok(main.querySelector('a[href="https://cambiauno.tech"]'), 'links to the live site');
});
test('hermes-assistant case study', () => checkCaseStudy('hermes-assistant'));
test('a project can set its own role, others show the default', () => {
  const roleOf = (slug) => {
    const row = checkCaseStudy(slug).querySelectorAll('.facts .row').find((r) => textOf(r.querySelector('dt')) === 'Role');
    return textOf(row.querySelector('dd'));
  };
  assert.equal(roleOf('hermes-assistant'), 'Solo: deployment, ops bridge, report scripts and operation');
  assert.equal(roleOf('compra-saldo'), 'Solo: design, development, deployment and operation');
});
