import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { colouringStatus, validatePack } from '../dist/model.mjs';

const graph = { nodes: [{ id: 1, label: 'A', x: 40, y: 40 }, { id: 2, label: 'B', x: 120, y: 80 }], edges: [[1, 2]] };
const question = { id: 'first', number: 1, prompt: 'Question', help: 'Aide', hints: ['Indice'], solution: ['Réponse'], checklist: ['Vérifier'], correctionOrigin: 'generated' };
const exercise = { id: 'colouring', number: 1, title: 'Colouring', source: 'Support p. 1', prompt: 'Prompt', prerequisites: [], graph, questions: [question] };
const pack = { id: 'sample', schemaVersion: 1, version: 1, session: 1, title: 'Pack', exercises: [exercise] };

test('contrôle les affectations partielles, les conflits et les solutions', () => {
  assert.deepEqual(colouringStatus(graph, { 1: 0 }), { filled: 1, conflicts: [], complete: false });
  assert.deepEqual(colouringStatus(graph, { 1: 0, 2: 0 }), { filled: 2, conflicts: [[1, 2]], complete: false });
  assert.deepEqual(colouringStatus(graph, { 1: 0, 2: 1 }), { filled: 2, conflicts: [], complete: true });
});

test('valide les packs et refuse les références ambiguës ou invalides', () => {
  assert.equal(validatePack(pack), pack);
  assert.throws(() => validatePack({ ...pack, id: 'constructor' }));
  assert.throws(() => validatePack({ ...pack, exercises: [exercise, exercise] }));
  for (const edges of [[[1, 5]], [[1, 1]], [[1, 2], [2, 1]]]) {
    assert.throws(() => validatePack({ ...pack, exercises: [{ ...exercise, graph: { ...graph, edges } }] }));
  }
  assert.throws(() => validatePack({ ...pack, exercises: [{ ...exercise, questions: [{ ...question, correctionOrigin: 'unknown' }] }] }));
});

test('vérifie les propriétés de la coloration du pack privé lorsqu’il est présent', async (context) => {
  let privatePack;
  try {
    const raw = await readFile(new URL('../private/tdtp-s1-v1.json', import.meta.url), 'utf8');
    privatePack = validatePack(JSON.parse(raw));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return context.skip('Pack privé absent');
  }
  const [map] = privatePack.exercises;
  assert.equal(map.graph.nodes.length, 13);
  assert.deepEqual(map.graph.edges.filter((edge) => edge.includes(13)), [[12, 13]]);
  assert.equal(map.questions.length, 2);
  const countSolutions = (limit, assigned = {}, index = 0) => {
    const node = map.graph.nodes[index];
    if (!node) return 1;
    let solutions = 0;
    for (let colour = 0; colour < limit; colour += 1) {
      assigned[node.id] = colour;
      if (colouringStatus(map.graph, assigned).conflicts.length === 0) solutions += countSolutions(limit, assigned, index + 1);
    }
    delete assigned[node.id];
    return solutions;
  };
  assert.equal(countSolutions(3), 0);
  assert.ok(countSolutions(4) > 0);
});
