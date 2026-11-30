import { lessons, sessions } from './course.mjs';
import { renderActivity, updateActivity } from './labs.mjs';
import { COLOUR_NAMES, PALETTE, colouringStatus } from './model.mjs';
import { installPack, loadPacks, readProgress, saveProgress } from './storage.mjs';

const main = document.querySelector('#main');
const warning = document.querySelector('#storage-warning');
const navigation = [
  ['home', 'Accueil', 'M3 11 12 3l9 8v9H3z M9 20v-6h6v6'],
  ['learn', 'Cours', 'M12 6v15 M3 4h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5v14h-5a4 4 0 0 0-4 3 4 4 0 0 0-4-3H3z'],
  ['tutorials', 'TD officiels', 'M8 5H4v16h16V5h-4 M8 3h8v4H8z M8 12h8 M8 16h6'],
  ['progress', 'Progression', 'M4 3v17h17 M8 15l4-4 3 2 5-6']
];

const icon = (path) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const arrow = icon('M4 12h15 M13 6l6 6-6 6');
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const openLesson = (id) => `data-action="lesson" data-value="${id}"`;
const openExercise = (pack, exercise) => `data-action="exercise" data-pack="${pack.id}" data-value="${exercise.id}"`;
const safe = (message) => `<p class="note">${escape(message)}</p>`;
let packs = [];
let message = '';
let offlineReady = false;
let scrollTimer;
let progress = { theme: 'dark', route: { view: 'home' }, last: null, lessons: {}, tutorials: {} };

function storageWarning(message) {
  warning.textContent = message;
  warning.hidden = false;
}

try { progress = readProgress(); } catch { storageWarning('La progression locale est inaccessible. Les changements peuvent être perdus à la fermeture.'); }

function persist() {
  try { saveProgress(progress); } catch { storageWarning('La progression ne peut pas être sauvegardée sur cet appareil. Tu peux encore exporter cette session.'); }
}

function savePosition() {
  const state = activityState();
  if (state) state.scroll = window.scrollY;
}

function restorePosition() {
  window.scrollTo(0, activityState()?.scroll || 0);
}

function go(route, resume = true) {
  clearTimeout(scrollTimer);
  if (resume) savePosition();
  progress.route = route;
  if (route.view === 'lesson' || route.view === 'exercise') progress.last = route;
  const state = activityState();
  if (!resume && state) state.scroll = 0;
  persist();
  render();
  main.focus({ preventScroll: true });
  restorePosition();
}

function findExercise(route) {
  const pack = packs.find(({ id }) => id === route?.pack);
  const exercise = pack?.exercises.find(({ id }) => id === route.id);
  return { pack, exercise };
}

const tutorialKey = (pack, exercise) => `${pack.id}/${exercise.id}`;
const lessonState = (id) => progress.lessons[id] ??= { step: 0, labs: {}, answers: {}, passed: false };
const tutorialState = (pack, exercise) => progress.tutorials[tutorialKey(pack, exercise)] ??= { questions: {}, selected: exercise.questions[0].id, mode: 'guided', colours: {}, palette: 0, colourCount: 3, node: null };
const questionState = (state, question) => state.questions[question.id] ??= { hints: 0, solution: false, paper: false, draft: '' };

function activityState() {
  const route = progress.route;
  if (route.view === 'lesson') return progress.lessons[route.id];
  if (route.view !== 'exercise') return null;
  const { pack, exercise } = findExercise(route);
  return exercise ? progress.tutorials[tutorialKey(pack, exercise)] : null;
}

function lessonList(items) {
  return `<div class="lesson-list">${items.map((lesson, i) => {
    const saved = progress.lessons[lesson.id];
    const label = saved?.passed ? 'Réussie' : saved ? 'Commencée' : `${lesson.minutes} min`;
    return `<button class="lesson-row" ${openLesson(lesson.id)}><span class="number">${String(i + 1).padStart(2, '0')}</span><span><strong>${lesson.title}</strong><small lang="en">${lesson.term}</small></span><span class="row-meta">${label} ${arrow}</span></button>`;
  }).join('')}</div>`;
}

function sessionList() {
  return sessions.map((session) => `<section class="pack"><div class="section-title"><div><p class="eyebrow">Session ${session.number}</p><h2 lang="en">${session.title}</h2></div><span class="muted">${session.lessons.filter(({ id }) => progress.lessons[id]?.passed).length} / ${session.lessons.length} réussies</span></div>${lessonList(session.lessons)}</section>`).join('');
}

const heroDiagram = `<svg class="hero-graph" viewBox="0 0 460 300" role="img" aria-label="Graphe de contraintes avec trois variables A, B et C">
  <defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="currentColor" opacity=".3"/></pattern></defs>
  <rect x="0" y="0" width="460" height="300" fill="url(#dots)"/>
  <path class="hero-lines" d="M127 183 225 68l104 131-202-16"/>
  <path class="hero-guides" d="M127 183H65m160-115h50m54 131h63"/>
  <circle cx="127" cy="183" r="28" class="hero-node hero-node-a"/><circle cx="225" cy="68" r="28" class="hero-node hero-node-b"/><circle cx="329" cy="199" r="28" class="hero-node hero-node-c"/>
  <g class="hero-values"><text x="127" y="184">A</text><text x="225" y="69">B</text><text x="329" y="200">C</text></g>
  <g class="hero-labels"><text x="71" y="224">D(A) = {1, 2}</text><text x="270" y="57">D(B) = {1, 2, 3}</text><text x="344" y="246">D(C) = {2, 3}</text><text x="123" y="105">A ≠ B</text><text x="300" y="109">B ≠ C</text><text x="207" y="222">A ≠ C</text></g>
</svg>`;

function home() {
  const lastLesson = progress.last?.view === 'lesson' && lessons.find(({ id }) => id === progress.last.id);
  const lastExercise = progress.last?.view === 'exercise' && findExercise(progress.last).exercise;
  const nextLesson = lessons.find(({ id }) => !progress.lessons[id]?.passed) || lessons[0];
  const sessionNumber = lastLesson?.session || (lastExercise && findExercise(progress.last).pack.session) || nextLesson.session;
  const session = sessions.find(({ number }) => number === sessionNumber) || sessions[0];
  const done = session.lessons.filter(({ id }) => progress.lessons[id]?.passed).length;
  const nextSession = sessions.find(({ number }) => number !== session.number);
  const nextLessonInSession = nextSession?.lessons.find(({ id }) => !progress.lessons[id]?.passed) || nextSession?.lessons[0];
  const action = lastLesson || lastExercise ? 'data-action="resume"' : openLesson(nextLesson.id);
  return `<section class="hero"><div class="hero-content"><p class="eyebrow">Session ${sessionNumber} <span>·</span> ${session.title}</p><h1>Tout commence<br>par une <em>contrainte.</em></h1><p>Apprends à transformer un problème concret en variables, domaines et règles. Avance une micro-leçon à la fois.</p><button class="button primary" ${action}>${lastLesson || lastExercise ? 'Reprendre mon activité' : 'Commencer le cours'} ${arrow}</button>${lastLesson || lastExercise ? `<small>${escape((lastLesson || lastExercise).title)}</small>` : ''}</div>${heroDiagram}</section>
    <div class="dashboard"><section aria-labelledby="home-course"><div class="section-title"><div><p class="eyebrow">Parcours</p><h2 id="home-course">${session.heading}</h2></div><span class="muted">${done} / ${session.lessons.length} réussies</span></div>${lessonList(session.lessons)}</section>
    <aside class="side-stack">${nextSession ? `<section class="side-card"><p class="eyebrow">Session ${nextSession.number}</p><h2>${nextSession.heading}</h2><p lang="en">${nextSession.title}</p><button class="button secondary" ${openLesson(nextLessonInSession.id)}>Ouvrir la Session ${nextSession.number} ${arrow}</button></section>` : ''}<section class="side-card"><p class="eyebrow">Mettre en pratique</p><h2>TD officiels</h2><p>Retrouve les exercices de coloration et de modélisation.</p><button class="button secondary" data-nav="tutorials">${packs.length ? 'Voir les exercices' : 'Importer un pack de TD'} ${arrow}</button></section></aside></div>`;
}

function learn() {
  return `<section class="page-head"><h1>Le cours</h1><p>Les micro-leçons suivent l’ordre des Course Notes.</p></section>${sessionList()}`;
}

function powerLab(lab) {
  const n = lab.n ?? 3;
  const d = lab.d ?? 3;
  return `<div class="lab"><div class="controls">${[['n', 'Décisions', n, 1, 10], ['d', 'Options par décision', d, 2, 6]].map(([key, label, value, min, max]) => `<div class="counter"><span>${label}</span><div><button class="stepper" data-action="power" data-value="${key},-1" aria-label="Diminuer · ${label}" ${value === min ? 'disabled' : ''}>−</button><output>${value}</output><button class="stepper" data-action="power" data-value="${key},1" aria-label="Augmenter · ${label}" ${value === max ? 'disabled' : ''}>+</button></div></div>`).join('')}</div><p class="lab-result" role="status"><strong>${d}<sup>${n}</sup> = ${new Intl.NumberFormat('fr-FR').format(d ** n)}</strong> affectations candidates</p></div>`;
}

function pairLab(lab) {
  const partial = lab.A == null || lab.B == null;
  const state = partial ? 'Affectation partielle. Il reste des choix.' : lab.A === lab.B ? 'Conflit. A et B ont la même valeur.' : 'Solution. A et B ont des valeurs différentes.';
  return `<div class="lab"><div class="controls">${['A', 'B'].map((key) => `<div class="counter"><span>Salle ${key}</span><div>${[1, 2, 3].map((value) => `<button class="stepper" data-action="pair" data-value="${key},${value}" aria-label="Salle ${key}, activité ${value}" aria-pressed="${lab[key] === value}">${value}</button>`).join('')}</div></div>`).join('')}</div><p class="lab-result" role="status">${state}</p></div>`;
}

function lessonView(lesson) {
  const state = lessonState(lesson.id);
  const step = lesson.steps[state.step];
  const savedAnswer = state.answers[state.step];
  const following = lessons[lessons.indexOf(lesson) + 1];
  const next = following?.session === lesson.session ? following : null;
  const lab = state.labs[state.step] || {};
  const exercise = typeof step.lab === 'object' ? renderActivity(step.lab, lab) : step.lab === 'power' ? powerLab(lab) : step.lab === 'pair' ? pairLab(lab) : '';
  return `<div class="activity"><button class="text-button" data-nav="learn">← Retour au cours</button><section class="page-head"><p class="eyebrow">Session ${lesson.session} · <span lang="en">${lesson.term}</span></p><h1>${lesson.title}</h1><p>${lesson.intro}</p></section>
  <div class="step-header"><span>Étape ${state.step + 1} / ${lesson.steps.length}</span><progress max="${lesson.steps.length}" value="${state.step + 1}" aria-label="Avancement de la leçon"></progress></div>
  <section class="lesson-step"><h2>${step.title}</h2><p>${step.text}</p>${step.detail ? `<p class="formula">${step.detail}</p>` : ''}${step.code ? `<pre class="code-block"><code>${escape(step.code)}</code></pre>` : ''}${exercise}
  ${step.question ? `<div class="quiz"><h3>${step.question}</h3>${step.options.map((option, i) => `<button class="answer" data-action="answer" data-value="${i}" aria-pressed="${savedAnswer === i}"><span>${String.fromCharCode(65 + i)}</span>${option}</button>`).join('')}<p class="feedback ${savedAnswer === step.answer ? 'correct' : ''}" role="status">${savedAnswer == null ? '' : step.feedback[savedAnswer]}</p></div>` : ''}</section>
  <div class="actions">${state.step ? '<button class="button secondary" data-action="step" data-value="-1">Précédent</button>' : ''}${state.step < lesson.steps.length - 1 ? `<button class="button primary" data-action="step" data-value="1">Continuer ${arrow}</button>` : state.passed ? `<button class="button primary" ${next ? openLesson(next.id) : 'data-nav="tutorials"'}>${next ? 'Leçon suivante' : 'Voir le TD officiel'} ${arrow}</button>` : ''}</div>
  <p class="source">${lesson.source}</p></div>`;
}

function packImport() {
  return '<label class="button secondary file-button"><input type="file" id="pack-file" accept=".json,application/json">Importer un pack JSON</label>';
}

function tutorials() {
  return `<section class="page-head"><p class="eyebrow">Travaux dirigés</p><h1>TD officiels</h1><p>Teste tes modèles, rédige sur papier et consulte la correction quand tu le souhaites.</p></section>
  ${packs.length ? packs.map((pack) => `<section class="pack"><p class="eyebrow">Session ${pack.session}</p><h2 lang="en">${escape(pack.title)}</h2>${pack.intro ? `<p class="pack-intro" lang="en">${escape(pack.intro)}</p>` : ''}${pack.toolbox ? `<details class="toolbox" lang="en"><summary>Modelling toolbox</summary><ol>${pack.toolbox.map((item) => `<li>${escape(item)}</li>`).join('')}</ol></details>` : ''}<div class="lesson-list">${pack.exercises.map((exercise) => {
    const tracked = progress.tutorials[tutorialKey(pack, exercise)]?.questions;
    const attempted = exercise.questions.filter(({ id }) => tracked?.[id]?.paper).length;
    return `<button class="lesson-row" ${openExercise(pack, exercise)}><span class="number">${exercise.kind === 'project' ? 'M2' : String(exercise.number).padStart(2, '0')}</span><span><strong lang="en">${escape(exercise.title)}</strong><small>${escape(exercise.source)}</small></span><span class="row-meta">${attempted}/${exercise.questions.length} sur papier ${arrow}</span></button>`;
  }).join('')}</div></section>`).join('') : '<div class="empty"><h2>Ajouter le TD à cet appareil</h2><p>Sélectionne le fichier JSON du TD depuis l’app Fichiers. Le pack est conservé sur cet appareil et disponible hors connexion.</p></div>'}
    <div class="actions import-actions">${packImport()}</div><div id="pack-message" role="status" class="feedback">${escape(message)}</div>`;
}

function exerciseTable(table) {
  return `<div class="exercise-table" lang="en"><table><caption>${escape(table.caption)}</caption>${table.headers ? `<thead><tr>${table.headers.map((cell) => `<th scope="col">${escape(cell)}</th>`).join('')}</tr></thead>` : ''}<tbody>${table.rows.map((row) => `<tr>${row.map((cell, index) => table.rowHeaders && index === 0 ? `<th scope="row">${escape(cell)}</th>` : `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function graphLab(graph, state) {
  const status = colouringStatus(graph, state.colours);
  const nodes = new Map(graph.nodes.map((node) => [node.id, node]));
  const conflicted = new Set(status.conflicts.flat());
  const selected = nodes.get(state.node);
  const adjacent = selected ? graph.edges.filter((edge) => edge.includes(selected.id)).map(([a, b]) => a === selected.id ? b : a).sort((a, b) => a - b) : [];
  return `<section class="lab graph-lab"><div class="graph-head"><h3>Graphe des frontières</h3><label>Couleurs <select id="colour-count"><option ${state.colourCount === 3 ? 'selected' : ''}>3</option><option ${state.colourCount === 4 ? 'selected' : ''}>4</option></select></label></div>
  <p class="muted">Choisis une couleur, puis touche une région pour l’appliquer. Touche-la à nouveau avec la même couleur pour l’effacer.</p>
  <div class="palette" aria-label="Palette">${PALETTE.slice(0, state.colourCount).map((colour, i) => `<button class="swatch" style="--swatch:${colour}" data-action="palette" data-value="${i}" aria-pressed="${state.palette === i}">${COLOUR_NAMES[i]}</button>`).join('')}</div>
  <div class="graph" aria-label="Variables du graphe"><svg viewBox="0 0 320 320" aria-hidden="true">${graph.edges.map(([a, b]) => `<line x1="${nodes.get(a).x}" y1="${nodes.get(a).y}" x2="${nodes.get(b).x}" y2="${nodes.get(b).y}" class="${state.colours[a] != null && state.colours[a] === state.colours[b] ? 'conflict' : ''}"/>`).join('')}</svg>
  ${graph.nodes.map(({ id, label, x, y }) => `<button class="graph-node ${conflicted.has(id) ? 'conflict' : ''} ${selected?.id === id ? 'selected' : ''}" style="--x:${x * 100 / 320}%;--y:${y * 100 / 320}%;${state.colours[id] == null ? '' : `--node:${PALETTE[state.colours[id]]}`}" data-action="colour" data-value="${id}" aria-label="${id}, ${escape(label)}, ${COLOUR_NAMES[state.colours[id]] ?? 'sans couleur'}">${id}</button>`).join('')}</div>
  <p role="status" class="lab-result">${status.complete ? 'Coloration valide. Toutes les frontières sont respectées.' : `${status.filled}/${graph.nodes.length} régions coloriées · ${status.conflicts.length} ${status.conflicts.length === 1 ? 'frontière en conflit' : 'frontières en conflit'}`}</p>
  ${selected ? `<p class="muted">${selected.id} · ${escape(selected.label)}. Voisins : ${adjacent.join(', ')}.</p>` : ''}
  <details ${state.legend ? 'open' : ''} data-toggle="legend"><summary>Afficher les régions et leurs frontières</summary><ul class="region-list">${graph.nodes.map(({ id, label }) => {
    const neighbours = graph.edges.filter((edge) => edge.includes(id)).map(([a, b]) => a === id ? b : a).sort((a, b) => a - b);
    return `<li><strong>${id} · ${escape(label)}</strong> <span>${neighbours.join(', ')}</span></li>`;
  }).join('')}</ul></details></section>`;
}

function exerciseView(pack, exercise) {
  const state = tutorialState(pack, exercise);
  const question = exercise.questions.find(({ id }) => id === state.selected) || exercise.questions[0];
  const saved = questionState(state, question);
  const guided = state.mode === 'guided';
  const revealed = saved.solution && (guided || saved.revealMode === 'independent');
  const next = exercise.questions[exercise.questions.indexOf(question) + 1];
  const title = exercise.kind === 'project' ? 'Consigne du projet' : `Question ${question.number}`;
  return `<div class="activity"><button class="text-button" data-nav="tutorials">← Retour aux TD</button><section class="page-head"><p class="eyebrow">Session ${pack.session} · ${exercise.kind === 'project' ? 'Projet M2' : `Exercice ${exercise.number}`}</p><h1 lang="en">${escape(exercise.title)}</h1><p lang="en">${escape(exercise.prompt)}</p>${exercise.table ? exerciseTable(exercise.table) : ''}${exercise.context ? `<p lang="en">${escape(exercise.context)}</p>` : ''}</section>
  <div class="segmented" aria-label="Mode de résolution"><button data-action="mode" data-value="guided" aria-pressed="${guided}">Guidée</button><button data-action="mode" data-value="independent" aria-pressed="${!guided}">Autonome</button></div>
  <section class="lesson-step">${exercise.questions.length > 1 ? `<div class="question-list" role="group" aria-label="Questions">${exercise.questions.map((item) => `<button class="button secondary" data-action="question" data-value="${item.id}" aria-pressed="${question.id === item.id}">Question ${item.number}${state.questions[item.id]?.paper ? ' ✓' : ''}</button>`).join('')}</div>` : ''}
  <h2 id="question-title" tabindex="-1">${title}</h2><p lang="en" class="prompt">${escape(question.prompt)}</p>${guided ? safe(question.help) : ''}
  ${exercise.graph ? graphLab(exercise.graph, state) : ''}
  ${exercise.lab ? renderActivity(exercise.lab, state.lab || {}) : ''}
  <div class="paper"><label for="draft">Note personnelle <span class="muted">(facultatif)</span></label><textarea id="draft" rows="2" placeholder="Note une idée à reprendre après ton brouillon papier.">${escape(saved.draft)}</textarea><label class="check"><input type="checkbox" id="paper" ${saved.paper ? 'checked' : ''}> J’ai rédigé ma réponse sur papier</label></div>
  ${guided ? `<div class="hints">${saved.hints && question.officialHint ? `<p><strong>Indice de l’énoncé</strong> <span lang="en">${escape(question.officialHint)}</span></p>` : ''}${question.hints.slice(0, saved.hints).map((hint, i) => `<p><strong>Indice ${i + 1}</strong> ${escape(hint)}</p>`).join('')}${saved.hints < question.hints.length ? '<button class="button secondary" data-action="hint">Afficher un indice</button>' : ''}</div>` : ''}
  <button class="button secondary" data-action="solution">${revealed ? 'Masquer' : 'Afficher'} la correction</button>
  ${revealed ? `<div class="solution"><h3>${question.correctionOrigin === 'official' ? 'Correction officielle' : 'Correction proposée par Codex'}</h3>${question.solution.map((line) => `<p>${escape(line)}</p>`).join('')}<h4>Vérifie ta réponse</h4><ul>${question.checklist.map((line) => `<li>${escape(line)}</li>`).join('')}</ul></div>` : ''}${next ? `<div class="actions"><button class="button primary" data-action="next-question" data-value="${next.id}">Question suivante ${arrow}</button></div>` : ''}</section>
  ${exercise.prerequisites.some((id) => lessons.some((lesson) => lesson.id === id)) ? `<section class="prerequisites"><h3>Revoir les prérequis</h3>${exercise.prerequisites.map((id) => lessons.find((lesson) => lesson.id === id)).filter(Boolean).map((lesson) => `<button class="text-button" ${openLesson(lesson.id)}>${lesson.title} ${arrow}</button>`).join('')}</section>` : ''}<p class="source">${escape(exercise.source)}</p></div>`;
}

function progressView() {
  const completed = lessons.filter(({ id }) => progress.lessons[id]?.passed).length;
  const questions = Object.values(progress.tutorials).flatMap(({ questions }) => Object.values(questions));
  return `<section class="page-head"><h1>Ta progression</h1><p>Retrouve tes réussites et le travail préparé sur papier.</p></section><div class="metrics"><article><strong>${completed} / ${lessons.length}</strong><span>Micro-leçons réussies</span></article><article><strong>${questions.filter(({ paper }) => paper).length}</strong><span>Réponses travaillées sur papier</span></article><article><strong>${questions.reduce((total, { hints }) => total + hints, 0)}</strong><span>Indices consultés dans les TD</span></article></div>
  ${sessionList()}
  <div class="actions"><button class="button secondary" data-action="export">Exporter le bilan JSON</button></div>`;
}

function render(retainFocus = false) {
  const active = document.activeElement?.dataset;
  const route = progress.route;
  const current = { lesson: 'learn', exercise: 'tutorials' }[route.view] || route.view;
  const nav = navigation.map(([view, label, path]) => `<button data-nav="${view}" ${view === current ? 'aria-current="page"' : ''}>${icon(path)}<span>${label}</span></button>`).join('');
  if (!retainFocus) {
    document.querySelector('#primary').innerHTML = nav;
    document.querySelector('#mobile-nav').innerHTML = `<nav aria-label="Navigation principale">${nav}</nav>`;
  }
  document.documentElement.dataset.theme = progress.theme;
  document.querySelector('meta[name="theme-color"]').content = progress.theme === 'dark' ? '#12131b' : '#f6f5fb';
  const theme = document.querySelector('#theme');
  const dark = progress.theme === 'dark';
  theme.setAttribute('aria-label', dark ? 'Activer le mode clair' : 'Activer le mode sombre');
  theme.innerHTML = dark ? icon('M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2 M12 8a4 4 0 1 0 .01 0') : icon('M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13z');
  const lesson = lessons.find(({ id }) => id === route.id);
  const { pack, exercise } = findExercise(route);
  const views = { home, learn, tutorials, progress: progressView, lesson: () => lesson ? lessonView(lesson) : learn(), exercise: () => exercise ? exerciseView(pack, exercise) : tutorials() };
  main.innerHTML = (Object.hasOwn(views, route.view) ? views[route.view] : home)();
  if (retainFocus && active?.action) {
    const replacement = [...main.querySelectorAll('[data-action]')].find((item) => item.dataset.action === active.action && item.dataset.value === active.value);
    if (replacement && !replacement.disabled) replacement.focus({ preventScroll: true });
  }
}

function refreshConnection() {
  document.querySelector('#connection').textContent = navigator.onLine ? (offlineReady ? 'Hors ligne disponible' : 'Connexion active') : 'Hors connexion';
}

function exportProgress() {
  const report = { schemaVersion: 1, exportedAt: new Date().toISOString(), lessons: lessons.map(({ id, title, term, session }) => ({ id, title, term, session, ...progress.lessons[id] })), tutorials: progress.tutorials };
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
  link.download = 'constraint-lab-bilan.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

document.addEventListener('click', ({ target }) => {
  const button = target.closest('button');
  if (!button) return;
  if (button.id === 'theme') {
    progress.theme = progress.theme === 'dark' ? 'light' : 'dark';
    persist();
    render(true);
    return;
  }
  const { action, value, nav, pack: packId } = button.dataset;
  if (nav) return go({ view: nav });
  if (action === 'resume' && progress.last) return go(progress.last);
  if (action === 'lesson') return go({ view: 'lesson', id: value });
  if (action === 'exercise') return go({ view: 'exercise', id: value, pack: packId });
  if (action === 'export') return exportProgress();
  if (!action) return;
  const route = progress.route;
  if (route.view === 'lesson') {
    const lesson = lessons.find(({ id }) => id === route.id);
    const state = lessonState(lesson.id);
    const step = lesson.steps[state.step];
    const [key, amount] = (value || '').split(',');
    const lab = state.labs[state.step] ??= {};
    if (action === 'step') {
      state.step = Math.min(lesson.steps.length - 1, Math.max(0, state.step + Number(value)));
      return go(route, false);
    }
    if (action === 'power') lab[key] = (lab[key] ?? 3) + Number(amount);
    if (action === 'pair') lab[key] = lab[key] === Number(amount) ? null : Number(amount);
    if (action === 'activity' && typeof step.lab === 'object') updateActivity(step.lab, lab, value);
    if (action === 'answer') {
      state.answers[state.step] = Number(value);
      state.attempts ??= [];
      state.attempts.push({ step: state.step, answer: Number(value), correct: Number(value) === step.answer, date: new Date().toISOString() });
      state.passed ||= Number(value) === step.answer;
    }
  }
  if (route.view === 'exercise') {
    const { pack, exercise } = findExercise(route);
    const state = tutorialState(pack, exercise);
    const question = exercise.questions.find(({ id }) => id === state.selected) || exercise.questions[0];
    const saved = questionState(state, question);
    if (action === 'mode') {
      state.mode = value;
      if (value === 'independent') for (const item of Object.values(state.questions)) item.revealMode = 'guided';
    }
    if (action === 'question' || action === 'next-question') state.selected = value;
    if (action === 'hint') saved.hints = Math.min(question.hints.length, saved.hints + 1);
    if (action === 'solution') {
      const visible = saved.solution && (state.mode === 'guided' || saved.revealMode === state.mode);
      saved.solution = !visible;
      saved.revealMode = state.mode;
      saved.consulted ||= !visible;
    }
    if (action === 'palette') state.palette = Number(value);
    if (action === 'activity' && exercise.lab) updateActivity(exercise.lab, state.lab ??= {}, value);
    if (action === 'colour') {
      state.colours[value] = state.colours[value] === state.palette ? null : state.palette;
      state.node = Number(value);
    }
  }
  persist();
  render(true);
  if (action === 'next-question') {
    document.querySelector('#question-title')?.focus();
    saveActivityPosition();
  }
});

main.addEventListener('toggle', ({ target }) => {
  if (target.dataset.toggle !== 'legend' || !target.isConnected) return;
  const { pack, exercise } = findExercise(progress.route);
  tutorialState(pack, exercise).legend = target.open;
  persist();
}, true);

main.addEventListener('input', ({ target }) => {
  if (target.id !== 'draft') return;
  const { pack, exercise } = findExercise(progress.route);
  const state = tutorialState(pack, exercise);
  const question = exercise.questions.find(({ id }) => id === state.selected) || exercise.questions[0];
  questionState(state, question).draft = target.value;
  persist();
});

main.addEventListener('change', async ({ target }) => {
  if (target.id === 'pack-file') {
    const file = target.files[0];
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('Le fichier dépasse la limite de 5 Mo.');
      const pack = await installPack(JSON.parse((await file.text()).replace(/^\uFEFF/, '')));
      packs = [...packs.filter(({ id }) => id !== pack.id), pack].sort((a, b) => a.session - b.session || a.id.localeCompare(b.id));
      message = `${pack.title} est installé sur cet appareil.`;
    } catch (error) {
      message = error instanceof SyntaxError ? 'Le fichier ne contient pas de JSON valide.' : `Import impossible. ${error?.message || 'Le stockage local est inaccessible.'}`;
    }
    if (progress.route.view === 'tutorials') render();
    return;
  }
  if (target.id !== 'paper' && target.id !== 'colour-count') return;
  const { pack, exercise } = findExercise(progress.route);
  const state = tutorialState(pack, exercise);
  if (target.id === 'paper') {
    const question = exercise.questions.find(({ id }) => id === state.selected) || exercise.questions[0];
    questionState(state, question).paper = target.checked;
  } else {
    state.colourCount = Number(target.value);
    if (state.palette >= state.colourCount) state.palette = 0;
    for (const [id, colour] of Object.entries(state.colours)) if (colour >= state.colourCount) delete state.colours[id];
  }
  persist();
  render(true);
  document.getElementById(target.id)?.focus({ preventScroll: true });
});

window.addEventListener('online', refreshConnection);
window.addEventListener('offline', refreshConnection);
function saveActivityPosition() {
  if (!activityState()) return;
  savePosition();
  persist();
}
window.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(saveActivityPosition, 150);
}, { passive: true });
window.addEventListener('pagehide', saveActivityPosition);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveActivityPosition();
});
refreshConnection();
try { packs = (await loadPacks()).sort((a, b) => a.session - b.session || a.id.localeCompare(b.id)); }
catch { message = 'Le stockage des packs est inaccessible. Ouvre l’application dans un navigateur qui autorise le stockage local.'; }
render();
restorePosition();

if ('serviceWorker' in navigator) {
  try {
    await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    await navigator.serviceWorker.ready;
    offlineReady = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => { offlineReady = true; refreshConnection(); });
    refreshConnection();
  } catch { document.querySelector('#connection').textContent = 'Cache hors ligne indisponible'; }
}
