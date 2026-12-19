// What the published CV PDF was printed from, shared by the script that prints it and the test that checks it.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

const DIRECTORIES = ['src/data', 'src/components', 'src/layouts', 'src/styles'];
const FILES = ['src/pages/cv.astro'];

function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

// Paths are sorted by code unit, not by locale, so the order is the same on every system.
export function sourceDigest(root = '.') {
  const files = [...DIRECTORIES.flatMap((dir) => filesIn(`${root}/${dir}`).map((f) => f.slice(root.length + 1))), ...FILES].sort();
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(`${file}\0`);
    hash.update(createHash('sha256').update(readFileSync(`${root}/${file}`)).digest());
  }
  return hash.digest('hex');
}

export function fileDigest(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

// public/cv-source.sha256 holds two lines: "sources <digest>" and "pdf <digest>".
export function parseRecord(text) {
  return Object.fromEntries(text.trim().split('\n').map((line) => line.split(' ')));
}
