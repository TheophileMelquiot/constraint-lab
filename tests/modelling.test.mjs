import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { lessons, sessions } from '../dist/course.mjs';
import { allDifferentSupports, binaryDifferentDomains, invertPermutation, latinStatus, packingStatus, queenStatus, rulerStatus, sequenceStatus } from '../dist/lab-models.mjs';
import { validatePack } from '../dist/model.mjs';

test('conserve la Session 1 et propose la Session 2 dans l’ordre des notes', () => {
  assert.deepEqual(sessions.map(({ number, lessons }) => [number, lessons.length]), [[1, 3], [2, 7]]);
  assert.equal(new Set(lessons.map(({ id }) => id)).size, lessons.length);
  for (const lesson of lessons) {
    const quiz = lesson.steps.at(-1);
    assert.ok(quiz.question && quiz.options[quiz.answer]);
    assert.equal(quiz.options.length, quiz.feedback.length);
  }
});

test('distingue les supports binaires, les supports globaux et les domaines impossibles', () => {
  const domains = [[1, 2], [2, 3], [1, 3], [1, 2, 3, 4]];
  assert.deepEqual(binaryDifferentDomains(domains), domains);
  assert.deepEqual(allDifferentSupports(domains), [[1, 2], [2, 3], [1, 3], [4]]);
  assert.deepEqual(allDifferentSupports([[1], [1]]), [[], []]);
  assert.deepEqual(binaryDifferentDomains([[1], [1,2], [1,2,3]]), [[1],[2],[3]]);
});

test('vérifie les modèles de reines, de règle et de permutation inverse', () => {
  const board = Array.from({ length: 16 }, (_, i) => [1, 7, 8, 14].includes(i));
  assert.ok(queenStatus(4, board).complete);
  const invalid = [...board];
  invalid[0] = true;
  assert.ok(queenStatus(4, invalid).conflicts.has(0));
  assert.deepEqual(invertPermutation([2, 3, 4, 1]), [4, 1, 2, 3]);
  assert.ok(rulerStatus([0, 1, 4, 6]).complete);
  assert.deepEqual(rulerStatus([0, 1, 4, 6]).distances, rulerStatus([0, 2, 5, 6]).distances);
  assert.equal(rulerStatus([0, 1, 2, 4]).complete, false);
});

function permutations(values) {
  if (values.length === 0) return [[]];
  return [...new Set(values)].flatMap((value) => {
    const rest = [...values];
    rest.splice(rest.indexOf(value), 1);
    return permutations(rest).map((tail) => [value, ...tail]);
  });
}

test('vérifie la réduction des carrés latins d’ordre 4 sous permutations des lignes et colonnes', () => {
  const candidates = permutations([1, 2, 3, 4]);
  const squares = [];
  function addRow(rows) {
    if (rows.length === 4) {
      squares.push(rows);
      return;
    }
    for (const row of candidates) {
      const next = [...rows, row];
      if (latinStatus(4, next.flat()).conflicts.size === 0) addRow(next);
    }
  }
  addRow([]);
  assert.equal(squares.length, 576);
  const reduce = (rows, first) => {
    const cols = [0, 1, 2, 3].sort((a, b) => rows[first][a] - rows[first][b]);
    return rows.map((row) => cols.map((col) => row[col]).join('')).sort().join('/');
  };
  for (const rows of squares) assert.equal(new Set(rows.map((_, i) => reduce(rows, i))).size, 1);
  assert.equal(new Set(squares.map((rows) => reduce(rows, 0))).size, 4);
});

test('vérifie les exercices du pack privé et leurs dénombrements lorsque le fichier est disponible', async (context) => {
  let pack;
  try {
    const raw = await readFile(new URL('../private/td-s2-v1.json', import.meta.url), 'utf8');
    pack = validatePack(JSON.parse(raw));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return context.skip('Pack privé absent');
  }
  const [latin, packing, cars, project] = pack.exercises;
  assert.deepEqual([latin, packing, cars].map(({ questions }) => questions.map(({ number }) => number)), Array(3).fill([1, 2, 3, 4]));
  assert.equal(project.kind, 'project');
  assert.equal(project.questions.length, 1);
  for (const exercise of pack.exercises) {
    assert.ok(exercise.prerequisites.every((id) => lessons.some((lesson) => lesson.id === id)));
    assert.ok(exercise.questions.every((question) => question.correctionOrigin === 'generated'));
  }
  assert.ok(latinStatus(latin.lab.order, latin.table.rows.flat().map(Number)).complete);
  const { sizes, capacity } = packing.lab;
  const assignments = Array.from({ length: 2 ** sizes.length }, (_, mask) => sizes.map((_, i) => 1 + ((mask >> i) & 1)));
  const feasible = assignments.filter((bins) => packingStatus(sizes, capacity, bins).complete);
  assert.equal(feasible.length, 4);
  assert.equal(feasible.filter((bins) => bins[0] === 1).length, 2);
  assert.equal(feasible.filter((bins) => bins[0] === 1 && bins[4] <= bins[5]).length, 1);

  const { classes, windows } = cars.lab;
  const values = classes.flatMap(({ count }, i) => Array(count).fill(i + 1));
  const sequences = permutations(values).filter((sequence) => sequenceStatus(classes, windows, sequence).complete);
  assert.equal(sequences.length, 102);
  for (const sequence of sequences) assert.ok(sequenceStatus(classes, windows, [...sequence].reverse()).complete);
  assert.equal(sequences.filter((sequence) => sequence.join('') <= [...sequence].reverse().join('')).length, 51);

  const invalid = structuredClone(pack);
  invalid.exercises[2].lab.windows[0].width = 30;
  assert.throws(() => validatePack(invalid), /activité/);
});
