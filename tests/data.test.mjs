import test from 'node:test';
import assert from 'node:assert/strict';
import { profile } from '../src/data/profile.ts';
import { experience } from '../src/data/experience.ts';
import { projects } from '../src/data/projects.ts';
import { skillGroups } from '../src/data/skills.ts';
import { awards, boardRows, community } from '../src/data/achievements.ts';

test('projects are the four approved case studies, in order', () => {
  assert.deepEqual(projects.map((p) => p.slug),
    ['compra-saldo', 'p2p-arbitrage-bot', 'cambiauno', 'hermes-assistant']);
  assert.deepEqual(projects.filter((p) => p.link).map((p) => p.link), ['https://t.me/comprasaldo_bot', 'https://cambiauno.tech']);
});

test('experience starts with the current AOShield role', () => {
  assert.match(experience[0].org, /^AOShield Solutions Inc\./);
  assert.equal(experience[0].dates, 'Oct 2026 – present');
  assert.equal(experience.length, 6);
  assert.equal(experience.filter((e) => e.org.startsWith('AOShield')).length, 2);
});

test('profile exposes email, LinkedIn, GitHub and CV only', () => {
  assert.deepEqual(Object.keys(profile.links).sort(), ['cv', 'email', 'github', 'linkedin']);
  assert.ok(!JSON.stringify(profile).includes('phone'));
});

test('career board has six rows inside 2015-2026', () => {
  assert.equal(boardRows.length, 6);
  for (const { items } of boardRows)
    for (const i of items) assert.ok(2015 <= i.from && i.from <= i.to && i.to <= 2026, i.label);
  const medals = boardRows.flatMap((r) => r.items).filter((i) => ['gold', 'silver', 'bronze'].includes(i.kind));
  assert.equal(medals.length, 9);
});

test('skills, awards and community match the spec counts', () => {
  assert.equal(skillGroups.length, 6);
  assert.equal(awards.length, 3);
  assert.equal(community.length, 3);
});
