import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extractText, getDocumentProxy } from 'unpdf';
import { findPhoneNumbers, forbiddenTerms } from './helpers.mjs';

async function readPdf() {
  const pdf = await getDocumentProxy(new Uint8Array(readFileSync('public/Alben_Urquiza_CV.pdf')));
  const { text } = await extractText(pdf, { mergePages: true });
  const links = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    for (const a of await page.getAnnotations()) if (a.url) links.push(a.url);
  }
  return { text, links };
}

test('cv pdf has readable text and safe links', async () => {
  const { text, links } = await readPdf();
  assert.ok(text.includes('Alben Luis Urquiza Rojas'), 'the full name was not extracted from the PDF');
  assert.ok(links.length > 0, 'no links were extracted from the PDF');
  assert.deepEqual(links.filter((u) => /localhost|127\.0\.0\.1|^tel:/i.test(u)), []);
  assert.deepEqual(findPhoneNumbers(`${text}\n${links.join('\n')}`), []);
  const haystack = `${text}\n${links.join('\n')}`.toLowerCase().replace(/\s+/g, ' ');
  const hits = forbiddenTerms().flatMap((term, i) => (haystack.includes(term) ? [`term #${i + 1}`] : []));
  assert.deepEqual(hits, []);
});
