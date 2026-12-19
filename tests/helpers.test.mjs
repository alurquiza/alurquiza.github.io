import test from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'node-html-parser';
import { findPhoneNumbers, thirdPartyInCss, thirdPartyInHtml, visibleText } from './helpers.mjs';

const phones = (html) => findPhoneNumbers(visibleText(parse(html)));

test('phone numbers are caught across separators and inline tags', () => {
  for (const html of [
    '<p>+34 600 000 000</p>',
    '<p>+53 5555-5555</p>',
    '<p>(600) 000-000</p>',
    '<p>600.000.000</p>',
    '<p>+34&nbsp;600&nbsp;000&nbsp;000</p>',
    '<p>+34\n  600 000\n  000</p>',
    '<p>+34 <span>600</span> 000 000</p>',
    '<p>+34 <a href="/"><strong>600</strong></a><em>000</em><b>0</b><i>00</i></p>',
  ])
    assert.equal(phones(html).length, 1, html);
});

test('the career board is not a phone number', () => {
  const years = Array.from({ length: 12 }, (_, i) => `<li><span class="century">20</span>${15 + i}</li>`).join('');
  const board = `<section class="board"><div class="board-row" aria-hidden="true"><span class="board-key"></span><ol class="board-years">${years}</ol></div>
<div class="board-row"><p class="board-key">ICPC Caribbean Regional</p><ul class="board-track"><li class="entered" style="--from:4"><span class="full">Entered</span><span class="short" aria-hidden="true">E</span><span class="visually-hidden"> 2018</span></li><li class="bronze" style="--from:5"><span class="full">Bronze</span><span class="short" aria-hidden="true">B</span><span class="visually-hidden"> 2019</span></li></ul></div>
<div class="board-row"><p class="board-key">BSc Computer Science</p><ul class="board-track"><li class="span" style="--from:4;--span:5">2018–2022</li></ul></div></section>`;
  assert.deepEqual(phones(board), []);
});

test('years and dates in the copy are not phone numbers', () => {
  for (const html of [
    '<dl><dt>2018–2022</dt><dd>BSc Computer Science, University of Havana, Cuba</dd></dl>',
    '<p>Gold medal 2015, 2016, 2017</p>',
    '<p>Four participations (2018, 2019, 2021, 2022) and three medals: bronze 2019, silver 2021, silver 2022</p>',
    '<p>Sep 2024 – Mar 2026</p><p>Oct 2026 – present</p>',
    '<p>2018–2022<br>2023–2025</p>',
  ])
    assert.deepEqual(phones(html), [], html);
});

test('third-party resources are found, ordinary links are not', () => {
  for (const html of [
    '<img src="https://example.com/a.png">',
    '<img src="//example.com/a.png">',
    '<img src="/a.png" srcset="/a.png 1x, https://example.com/b.png 2x">',
    '<link rel="stylesheet" href="https://example.com/a.css">',
    '<link rel="preload" as="font" href="https://example.com/a.woff2">',
    '<link rel="shortcut icon" href="https://example.com/a.ico">',
    '<style>@import "https://example.com/a.css";</style>',
    '<p style="background: url(https://example.com/a.png)">x</p>',
  ])
    assert.equal(thirdPartyInHtml(parse(html)).length, 1, html);
  for (const html of [
    '<a href="https://example.com/">x</a>',
    '<link rel="canonical" href="https://example.com/">',
    '<link rel="stylesheet" href="/a.css"><img src="/a.png" srcset="/a.png 1x, /b.png 2x">',
  ])
    assert.deepEqual(thirdPartyInHtml(parse(html)), [], html);
});

test('third-party urls in CSS are found, local and data urls are not', () => {
  for (const css of [
    'a{background:url(https://example.com/a.png)}',
    'a{background:url( "//example.com/a.png" )}',
    "@import 'http://example.com/a.css';",
    '@import"https://example.com/a.css";',
    '@import url("https://example.com/a.css");',
  ])
    assert.equal(thirdPartyInCss(css).length, 1, css);
  const local = `@import "/b.css"; a{background:url(/_astro/a.woff2)} b{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E")}`;
  assert.deepEqual(thirdPartyInCss(local), []);
});
