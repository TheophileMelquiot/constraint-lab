export const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isId = (value) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && !['constructor', 'prototype'].includes(value);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const isTextList = (value, min = 0) => Array.isArray(value) && value.length >= min && value.every(isText);
const isUnique = (items) => new Set(items).size === items.length;
const between = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;

function validateGraph(graph) {
  if (!isRecord(graph) || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges) || graph.nodes.length < 2 || graph.nodes.length > 40) return false;
  if (!graph.nodes.every((node) => isRecord(node) && between(node.id, 1, 999) && isText(node.label) && between(node.x, 18, 302) && between(node.y, 18, 302))) return false;
  const ids = graph.nodes.map((node) => node.id);
  return isUnique(ids) && graph.edges.length > 0 && graph.edges.every((edge) => Array.isArray(edge) && edge.length === 2 && edge[0] !== edge[1] && edge.every((id) => ids.includes(id))) &&
    isUnique(graph.edges.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`));
}

function validateTable(table) {
  return isRecord(table) && isText(table.caption) && Array.isArray(table.rows) && table.rows.length >= 1 && table.rows.length <= 12 &&
    isTextList(table.rows[0], 1) && table.rows[0].length <= 8 && table.rows.every((row) => isTextList(row) && row.length === table.rows[0].length) &&
    (table.headers === undefined || (isTextList(table.headers) && table.headers.length === table.rows[0].length)) &&
    (table.rowHeaders === undefined || typeof table.rowHeaders === 'boolean');
}

function validateActivity(lab) {
  if (!isRecord(lab)) return false;
  if (lab.type === 'latin') return between(lab.order, 2, 6);
  if (lab.type === 'packing') return between(lab.capacity, 1, 100) && Array.isArray(lab.sizes) && between(lab.sizes.length, 1, 12) && lab.sizes.every((size) => between(size, 1, lab.capacity));
  if (lab.type !== 'sequence' || !Array.isArray(lab.classes) || !between(lab.classes.length, 2, 6) || !Array.isArray(lab.windows) || !between(lab.windows.length, 1, 8)) return false;
  if (!lab.classes.every((item) => isRecord(item) && between(item.count, 1, 12) && Array.isArray(item.options) && item.options.length === 2 && item.options.every((value) => value === 0 || value === 1))) return false;
  const length = lab.classes.reduce((sum, { count }) => sum + count, 0);
  return between(length, 2, 12) && lab.windows.every((rule) => isRecord(rule) && between(rule.option, 0, 1) && between(rule.width, 1, length) && between(rule.max, 0, rule.width));
}

export function validatePack(pack) {
  if (!isRecord(pack) || pack.schemaVersion !== 1 || !isId(pack.id) || !between(pack.version, 1, Number.MAX_SAFE_INTEGER) || !isText(pack.title) || !between(pack.session, 1, 999) || !Array.isArray(pack.exercises) || pack.exercises.length === 0) {
    throw new Error('Le pack doit déclarer un identifiant, une version, une session et au moins un exercice.');
  }
  if ((pack.intro !== undefined && !isText(pack.intro)) || (pack.toolbox !== undefined && !isTextList(pack.toolbox, 1))) throw new Error('La présentation du pack est invalide.');
  const exerciseIds = [];
  for (const exercise of pack.exercises) {
    const validNumber = exercise?.kind === 'project' ? exercise.number === undefined : exercise?.kind === undefined && between(exercise?.number, 1, 999);
    if (!isRecord(exercise) || !isId(exercise.id) || !validNumber || !isText(exercise.title) || !isText(exercise.prompt) || !isText(exercise.source) || !isTextList(exercise.prerequisites) || !Array.isArray(exercise.questions) || exercise.questions.length === 0) {
      throw new Error('Un exercice possède des champs manquants ou invalides.');
    }
    if (exercise.graph !== undefined && !validateGraph(exercise.graph)) throw new Error(`Le graphe de l’exercice ${exercise.number} est invalide.`);
    if (exercise.table !== undefined && !validateTable(exercise.table)) throw new Error(`Le tableau de l’exercice ${exercise.number} est invalide.`);
    if (exercise.lab !== undefined && !validateActivity(exercise.lab)) throw new Error(`L’activité de l’exercice ${exercise.number} est invalide.`);
    if (exercise.context !== undefined && !isText(exercise.context)) throw new Error('Le contexte de l’exercice est invalide.');
    exerciseIds.push(exercise.id);
    const questionIds = [];
    for (const question of exercise.questions) {
      if (!isRecord(question) || !isId(question.id) || !between(question.number, 1, 999) || !isText(question.prompt) || !isText(question.help) || !isTextList(question.hints, 1) || question.hints.length > 4 || !isTextList(question.solution, 1) || !isTextList(question.checklist, 1) || !['generated', 'official'].includes(question.correctionOrigin)) {
        throw new Error(`Une sous-question de l’exercice ${exercise.number} est invalide.`);
      }
      if (question.officialHint !== undefined && !isText(question.officialHint)) throw new Error('Un indice de l’énoncé est invalide.');
      questionIds.push(question.id);
    }
    if (!isUnique(questionIds)) throw new Error(`Les identifiants des questions de l’exercice ${exercise.number} doivent être uniques.`);
  }
  if (!isUnique(exerciseIds)) throw new Error('Les identifiants des exercices doivent être uniques dans le pack.');
  return pack;
}

export function colouringStatus(graph, colours) {
  const filled = graph.nodes.filter(({ id }) => colours[id] != null).length;
  const conflicts = graph.edges.filter(([a, b]) => colours[a] != null && colours[a] === colours[b]);
  return { filled, conflicts, complete: filled === graph.nodes.length && conflicts.length === 0 };
}

export const PALETTE = ['#b9a6ff', '#67d9b4', '#ffc47b', '#86bfff'];
export const COLOUR_NAMES = ['Violet', 'Menthe', 'Orange', 'Bleu'];
