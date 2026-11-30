import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium, webkit } = require('playwright');
const serverFile = fileURLToPath(new URL('../serve.mjs', import.meta.url));
const packFile = new URL('../private/tdtp-s1-v1.json', import.meta.url);
const secondPackFile = new URL('../private/td-s2-v1.json', import.meta.url);
const scratch = await mkdtemp(join(tmpdir(), 'constraint-lab-'));
const server = spawn(process.execPath, [serverFile, '0', '/constraint-lab/'], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

try {
  const [line] = await once(server.stdout, 'data');
  const url = String(line).match(/http:\/\/\S+/)[0];
  assert.equal((await fetch(`${url}private/tdtp-s1-v1.json`)).status, 404);
  assert.equal((await fetch(`${url}private/td-s2-v1.json`)).status, 404);
  browser = process.env.CONSTRAINT_LAB_BROWSER === 'webkit' ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
  let page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await page.getByText('Hors ligne disponible', { exact: true }).waitFor();
  const screenshot = (page, name) => page.screenshot({ path: join(scratch, name), fullPage: true });
  await screenshot(page, 'mobile.png');
  for (const width of [320, 390, 430, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `Accueil à ${width} px`);
  }
  await screenshot(page, 'desktop.png');
  await page.setViewportSize({ width: 320, height: 780 });

  await page.getByRole('button', { name: 'Commencer le cours' }).click();
  await page.getByRole('button', { name: 'Augmenter · Décisions' }).click();
  await page.getByText('= 81', { exact: false }).waitFor();
  await page.reload();
  await page.getByText('= 81', { exact: false }).waitFor();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'A 20' }).click();
  await page.getByText('Il faut les combiner', { exact: false }).waitFor();
  await page.getByRole('button', { name: 'C 1 024' }).click();
  await page.getByRole('button', { name: 'Leçon suivante' }).waitFor();

  await page.getByRole('button', { name: 'TD officiels', exact: true }).click();
  const pack = JSON.parse(await readFile(packFile, 'utf8'));
  const importPack = (payload) => page.locator('#pack-file').setInputFiles({ name: 'pack.json', mimeType: 'application/json', buffer: Buffer.from(payload) });
  await importPack('invalid');
  await page.getByText('Le fichier ne contient pas de JSON valide.').waitFor();
  await importPack(JSON.stringify(pack));
  await page.getByText('est installé sur cet appareil.', { exact: false }).waitFor();
  await page.getByRole('button', { name: /Map colouring/ }).click();
  await page.getByRole('button', { name: /Question 2/ }).click();
  await page.getByRole('button', { name: /4, Île-de-France/ }).click();
  await page.getByRole('button', { name: /2, Normandie/ }).click();
  await page.getByText('2/13 régions coloriées · 1 frontière en conflit').waitFor();
  await page.getByRole('button', { name: 'Afficher un indice' }).click();
  await page.getByRole('button', { name: 'Afficher la correction' }).click();
  await page.getByRole('heading', { name: 'Correction proposée par Codex' }).waitFor();
  await page.getByRole('button', { name: 'Autonome' }).click();
  assert.equal(await page.getByText('Indice 1', { exact: true }).count(), 0);
  assert.equal(await page.getByRole('heading', { name: 'Correction proposée par Codex' }).count(), 0);
  await page.getByRole('button', { name: 'Guidée' }).click();
  await page.getByRole('button', { name: 'Masquer la correction' }).click();
  await page.getByLabel('Note personnelle').fill('Cycle à cinq sommets');
  await page.getByLabel('J’ai rédigé ma réponse sur papier').check();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await screenshot(page, 'td-mobile.png');
  await page.evaluate(() => window.scrollTo(0, 800));
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('constraint-lab-progress-v1')).tutorials['tdtp-s1/map-colouring'].scroll === 800);

  await context.setOffline(true);
  const reopened = await context.newPage();
  reopened.on('pageerror', (error) => errors.push(error.message));
  await page.close();
  page = reopened;
  await page.goto(url);
  await page.getByRole('heading', { name: 'Question 2', exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.scrollY), 800);
  await page.getByText('2/13 régions coloriées · 1 frontière en conflit').waitFor();
  assert.equal(await page.getByLabel('Note personnelle').inputValue(), 'Cycle à cinq sommets');
  assert.ok(await page.getByLabel('J’ai rédigé ma réponse sur papier').isChecked());
  assert.equal(await page.getByText('Indice 1', { exact: true }).count(), 1);
  await page.getByRole('button', { name: 'Progression', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter le bilan JSON' }).click();
  const report = JSON.parse(await readFile(await (await download).path(), 'utf8'));
  assert.equal(report.tutorials['tdtp-s1/map-colouring'].questions['three-colours'].hints, 1);

  await page.getByRole('button', { name: 'TD officiels', exact: true }).click();
  await importPack(JSON.stringify({ ...pack, version: 2 }));
  await page.getByText('est installé sur cet appareil.', { exact: false }).waitFor();
  await importPack(JSON.stringify(pack));
  await page.getByText('version ou une version plus récente', { exact: false }).waitFor();
  await page.getByRole('button', { name: /Map colouring/ }).click();
  assert.equal(await page.getByLabel('Note personnelle').inputValue(), 'Cycle à cinq sommets');
  await page.getByRole('button', { name: 'Activer le mode clair' }).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');

  await page.getByRole('button', { name: 'Cours', exact: true }).click();
  await page.getByRole('heading', { name: 'Modelling: Good Practices' }).waitFor();
  await page.getByRole('button', { name: /Filtrer avec une contrainte globale/ }).click();
  await page.getByRole('button', { name: 'AC sur ≠' }).click();
  await page.getByText('0 valeurs retirées.').waitFor();
  await page.getByRole('button', { name: 'GAC sur alldifferent' }).click();
  await page.getByText('5 valeurs retirées.').waitFor();
  await page.reload();
  await page.getByText('5 valeurs retirées.').waitFor();
  await screenshot(page, 's2-cours-mobile.png');

  await page.getByRole('button', { name: 'TD officiels', exact: true }).click();
  const secondPack = JSON.parse(await readFile(secondPackFile, 'utf8'));
  await importPack(JSON.stringify(secondPack));
  await page.getByText('est installé sur cet appareil.', { exact: false }).waitFor();
  await page.getByRole('button', { name: /Latin squares/ }).click();
  await page.getByRole('button', { name: 'Ligne 1, colonne 1, vide' }).click();
  await page.getByRole('button', { name: 'Ligne 1, colonne 2, vide' }).click();
  await page.getByText('2/16 cases remplies · 2 cases en conflit').waitFor();
  await page.getByRole('button', { name: 'Question suivante' }).click();
  await page.getByRole('button', { name: 'Afficher un indice' }).click();
  await page.getByText('Indice de l’énoncé', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Autonome', exact: true }).click();
  assert.equal(await page.getByText('Indice de l’énoncé', { exact: true }).count(), 0);
  await page.getByRole('button', { name: 'Afficher la correction' }).click();
  await page.getByRole('heading', { name: 'Correction proposée par Codex' }).waitFor();
  await page.reload();
  await page.getByRole('heading', { name: 'Question 2', exact: true }).waitFor();
  await page.getByText('2/16 cases remplies · 2 cases en conflit').waitFor();

  await page.getByRole('button', { name: 'Retour aux TD', exact: false }).click();
  await page.getByRole('button', { name: /Packing items/ }).click();
  const items = secondPack.exercises[1].lab.sizes;
  for (let i = 0; i < items.length; i += 1) await page.getByRole('button', { name: new RegExp(`^Objet ${i + 1},`) }).click();
  await page.getByText('Bac 1 · 20/10 · surcharge').waitFor();

  await page.getByRole('button', { name: 'Retour aux TD', exact: false }).click();
  await page.getByRole('button', { name: /Car sequencing/ }).click();
  await page.getByRole('button', { name: 'Classe 1', exact: true }).click();
  await page.getByRole('button', { name: 'Position 1, vide' }).click();
  await page.getByRole('button', { name: 'Classe 2', exact: true }).click();
  await page.getByRole('button', { name: 'Position 2, vide' }).click();
  await page.getByText('2/8 positions remplies · 1 fenêtre en conflit').waitFor();
  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `TD 2 à ${width} px`);
  }
  await screenshot(page, 's2-td-mobile.png');
  await page.getByRole('button', { name: 'Retour aux TD', exact: false }).click();
  await page.getByRole('button', { name: /League project/ }).click();
  await page.getByRole('heading', { name: 'Consigne du projet' }).waitFor();
  assert.deepEqual(errors, []);
  console.log(`Parcours des deux sessions, packs, reprise hors connexion et export validés. Captures : ${scratch}`);
} finally {
  await browser?.close();
  server.kill();
}
