// Prints /cv/ to public/Alben_Urquiza_CV.pdf and records which sources it was printed from.
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileDigest, sourceDigest } from './cv-digest.mjs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 4329;
const CV_URL = `http://localhost:${PORT}/cv/`;
const PDF = 'public/Alben_Urquiza_CV.pdf';
const DIGEST = 'public/cv-source.sha256';

process.chdir(join(import.meta.dirname, '..'));

// Both addresses localhost can mean. Astro would silently move to another port.
async function portIsTaken() {
  const answers = ['127.0.0.1', '::1'].map(
    (host) =>
      new Promise((resolve) => {
        const socket = connect(PORT, host);
        socket.once('error', () => resolve(false));
        socket.once('connect', () => {
          socket.destroy();
          resolve(true);
        });
      }),
  );
  return (await Promise.all(answers)).includes(true);
}

async function waitForPage(preview) {
  const deadline = Date.now() + 20_000;
  let last = 'no answer';
  while (Date.now() < deadline) {
    if (preview.exitCode !== null) throw new Error(`The preview server stopped with exit code ${preview.exitCode}.`);
    try {
      const response = await fetch(CV_URL, { signal: AbortSignal.timeout(2_000) });
      if (response.ok) return;
      last = `status ${response.status}`;
    } catch {
      // Not listening yet.
    }
    await sleep(200);
  }
  throw new Error(`The preview server did not serve ${CV_URL} within 20 seconds (${last}).`);
}

// True when the given process is the one listening on the port, not some other server that took it over.
function isListening(pid) {
  try {
    const out = execFileSync('lsof', ['-nP', `-iTCP:${PORT}`, '-sTCP:LISTEN', '-t'], { encoding: 'utf8' });
    return out.split('\n').includes(String(pid));
  } catch {
    return false;
  }
}

async function main() {
  if (!existsSync(CHROME)) throw new Error(`Google Chrome is required and was not found at ${CHROME}.`);
  if (await portIsTaken()) throw new Error(`Port ${PORT} is already in use. Stop the process using it and try again.`);

  const digest = sourceDigest();
  execFileSync('npm', ['run', 'build'], { stdio: 'inherit' });

  // --ignore-lock keeps the server in this child process, so it can always be stopped.
  const preview = spawn(
    process.execPath,
    ['node_modules/astro/bin/astro.mjs', 'preview', '--port', String(PORT), '--ignore-lock'],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  );
  const work = mkdtempSync(join(tmpdir(), 'cv-pdf-'));
  const cleanUp = () => {
    preview.kill();
    rmSync(work, { recursive: true, force: true, maxRetries: 5 });
  };
  process.once('exit', cleanUp);
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => process.exit(1));

  await waitForPage(preview);
  if (preview.exitCode !== null || !isListening(preview.pid))
    throw new Error(`The page on port ${PORT} was not served by the preview server this script started.`);

  // Printed to a temporary file first, so a failure leaves the committed PDF alone.
  const printed = join(work, 'cv.pdf');
  execFileSync(
    CHROME,
    ['--headless', '--no-pdf-header-footer', `--user-data-dir=${join(work, 'profile')}`, `--print-to-pdf=${printed}`, CV_URL],
    { stdio: ['ignore', 'ignore', 'pipe'], timeout: 60_000 },
  );
  if (!existsSync(printed) || readFileSync(printed).subarray(0, 4).toString('latin1') !== '%PDF')
    throw new Error('Chrome finished without writing a PDF.');

  if (sourceDigest() !== digest) throw new Error('The CV sources changed while the PDF was being made. Run it again.');

  copyFileSync(printed, PDF);
  writeFileSync(DIGEST, `sources ${digest}\npdf ${fileDigest(PDF)}\n`);
  console.log(`Wrote ${PDF}`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(`cv:pdf failed: ${error.message}`);
    process.exit(1);
  },
);
