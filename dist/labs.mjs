import { allDifferentSupports, binaryDifferentDomains, invertPermutation, latinStatus, packingStatus, queenStatus, rulerStatus, sequenceStatus } from './lab-models.mjs';

const range = (length) => Array.from({ length }, (_, index) => index);
const action = (name, value) => `data-action="activity" data-value="${name},${value}"`;
const selected = (value) => `aria-pressed="${Boolean(value)}"`;
const empty = '<span aria-hidden="true">·</span>';

function frame(title, body, status = '') {
  return `<section class="lab activity-lab"><h3>${title}</h3>${body}${status ? `<p class="lab-result" role="status">${status}</p>` : ''}</section>`;
}

function palette(labels, state) {
  return `<div class="palette" role="group" aria-label="Valeur à placer">${labels.map((label, index) => `<button class="stepper lab-tool" ${action('tool', index + 1)} ${selected((state.tool ?? 1) === index + 1)}>${label}</button>`).join('')}<button class="stepper lab-tool" ${action('tool', 0)} ${selected(state.tool === 0)}>Effacer</button></div>`;
}

function latinLab({ order }, state) {
  const values = state.values || [];
  const { filled, conflicts, complete } = latinStatus(order, values);
  const status = complete ? 'Carré latin complet. Chaque ligne et colonne contient toutes les valeurs.' : `${filled}/${order * order} cases remplies · ${conflicts.size} ${conflicts.size === 1 ? 'case en conflit' : 'cases en conflit'}`;
  return frame('Construire un carré latin', `<p class="muted">Choisis une valeur, puis place-la dans une case. Les répétitions dans une ligne ou une colonne sont signalées.</p>
    ${palette(range(order).map((index) => index + 1), state)}
    <div class="slot-grid square-grid" style="--columns:${order}" role="group" aria-label="Grille du carré latin">${range(order * order).map((slot) => `<button class="slot ${conflicts.has(slot) ? 'conflict' : ''}" ${action('place', slot)} aria-label="Ligne ${Math.floor(slot / order) + 1}, colonne ${slot % order + 1}, ${values[slot] || 'vide'}${conflicts.has(slot) ? ', en conflit' : ''}">${values[slot] || empty}</button>`).join('')}</div>`, status);
}

function packingLab({ sizes, capacity }, state) {
  const values = state.values || [];
  const { filled, loads, complete } = packingStatus(sizes, capacity, values);
  return frame('Affecter les objets aux bacs', `<p class="muted">Choisis un bac, puis touche les objets à y placer. Chaque bac a une capacité de ${capacity}.</p>
    ${palette(['Bac 1', 'Bac 2'], state)}
    <div class="slot-grid linear-grid" role="group" aria-label="Objets à affecter">${sizes.map((size, index) => `<button class="slot" ${action('place', index)} aria-label="Objet ${index + 1}, taille ${size}, ${values[index] ? `bac ${values[index]}` : 'non affecté'}"><small>Objet ${index + 1}</small><strong>${size}</strong><small>${values[index] ? `Bac ${values[index]}` : 'Libre'}</small></button>`).join('')}</div>
    <div class="lab-stats">${loads.map((load, i) => `<span class="${load > capacity ? 'invalid' : ''}">Bac ${i + 1} · ${load}/${capacity}${load > capacity ? ' · surcharge' : ''}</span>`).join('')}</div>`,
  complete ? 'Affectation complète. Les deux capacités sont respectées.' : `${filled}/${sizes.length} objets affectés`);
}

function sequenceLab({ classes, windows }, state) {
  const values = state.values || [];
  const length = classes.reduce((sum, { count }) => sum + count, 0);
  const { filled, counts, conflicts, violated, complete } = sequenceStatus(classes, windows, values);
  return frame('Composer la séquence', `<p class="muted">Choisis une classe et place-la dans une case. Vérifie les quotas et les fenêtres de capacité au fur et à mesure.</p>
    ${palette(classes.map((_, i) => `Classe ${i + 1}`), state)}
    <div class="slot-grid linear-grid" role="group" aria-label="Positions sur la chaîne">${range(length).map((slot) => {
      const item = classes[values[slot] - 1];
      const options = item?.options.map((enabled, index) => enabled ? 'AB'[index] : '').filter(Boolean).join('+');
      const invalid = conflicts.has(slot);
      return `<button class="slot ${invalid ? 'conflict' : ''}" ${action('place', slot)} aria-label="Position ${slot + 1}, ${item ? `classe ${values[slot]}` : 'vide'}${options ? `, option ${options}` : ''}${invalid ? ', en conflit' : ''}"><small>Pos. ${slot + 1}</small><strong>${values[slot] || empty}</strong><small>${item ? options || 'Aucune' : 'Libre'}</small></button>`;
    }).join('')}</div>
    <div class="lab-stats">${counts.map((count, i) => `<span class="${count > classes[i].count ? 'invalid' : ''}">Classe ${i + 1} · ${count}/${classes[i].count}</span>`).join('')}</div>`,
  complete ? 'Séquence valide. Les quotas et les capacités sont respectés.' : `${filled}/${length} positions remplies · ${violated.length} ${violated.length === 1 ? 'fenêtre en conflit' : 'fenêtres en conflit'}`);
}

function queensLab({ order }, state) {
  const values = state.values || [];
  const { columns, conflicts, complete } = queenStatus(order, values);
  const byRow = state.view === 1;
  return frame('Deux points de vue sur les reines', `<div class="palette" role="group" aria-label="Point de vue"><button class="stepper lab-tool" ${action('view', 0)} ${selected(!byRow)}>Grille 0/1</button><button class="stepper lab-tool" ${action('view', 1)} ${selected(byRow)}>Une variable par ligne</button></div>
    <div class="slot-grid square-grid" style="--columns:${order}" role="group" aria-label="Échiquier">${range(order * order).map((slot) => `<button class="slot ${conflicts.has(slot) ? 'conflict' : ''}" ${action('toggle', slot)} ${selected(values[slot])} aria-label="Reine, ligne ${Math.floor(slot / order) + 1}, colonne ${slot % order + 1}">${byRow ? (values[slot] ? '<span aria-hidden="true">♛</span>' : empty) : Number(Boolean(values[slot]))}</button>`).join('')}</div>
    ${byRow ? `<div class="lab-stats">${columns.map((column, i) => `<span class="${column.length > 1 ? 'invalid' : ''}">q<sub>${i + 1}</sub> = ${column.length === 1 ? column[0] : column.length > 1 ? 'plusieurs reines' : '·'}</span>`).join('')}</div>` : ''}`,
  complete ? 'Solution du problème des 4 reines.' : conflicts.size ? `${conflicts.size} reines en conflit. Deux reines partagent une ligne, colonne ou diagonale.` : 'Place exactement quatre reines sans conflit.');
}

const hallDomains = [[1, 2], [1, 2], [1, 2, 3], [1, 2, 3, 4]];

function hallLab(_activity, state) {
  const view = state.view ?? 0;
  const domains = view === 1 ? binaryDifferentDomains(hallDomains) : view === 2 ? allDifferentSupports(hallDomains) : hallDomains;
  const total = hallDomains.reduce((sum, domain, i) => sum + domain.length - domains[i].length, 0);
  return frame('Comparer les domaines', `<div class="palette" role="group" aria-label="Type de filtrage">${['Départ', 'AC sur ≠', 'GAC sur alldifferent'].map((label, i) => `<button class="stepper lab-tool" ${action('view', i)} ${selected(view === i)}>${label}</button>`).join('')}</div>
    <div class="domain-grid">${hallDomains.map((domain, i) => `<div><strong>D(x<sub>${i + 1}</sub>)</strong>${domain.map((value) => domains[i].includes(value) ? `<span>${value}</span>` : `<s aria-label="${value} retiré">${value}</s>`).join('')}</div>`).join('')}</div>`,
  view === 0 ? 'Domaines de départ.' : `${total} ${total === 1 ? 'valeur retirée' : 'valeurs retirées'}.`);
}

function inverseLab(_activity, state) {
  const forward = state.values || [1, 2, 3, 4];
  const inverse = invertPermutation(forward);
  const person = state.person ?? 0;
  return frame('Personnes et postes', `<p class="muted">Sélectionne une personne, puis attribue-lui un poste.</p>
    <div class="palette" role="group" aria-label="Personne">${range(4).map((i) => `<button class="stepper lab-tool" ${action('person', i)} ${selected(person === i)}>Personne ${i + 1}</button>`).join('')}</div>
    <div class="palette" role="group" aria-label="Poste">${range(4).map((i) => `<button class="stepper lab-tool" ${action('post', i + 1)} ${selected(forward[person] === i + 1)}>Poste ${i + 1}</button>`).join('')}</div>
    <dl class="inverse-values"><div><dt>q · poste de chaque personne</dt><dd>[${forward.join(', ')}]</dd></div><div><dt>r · personne à chaque poste</dt><dd>[${inverse.join(', ')}]</dd></div></dl>`,
  `La personne ${person + 1} occupe le poste ${forward[person]}.`);
}

function rulerLab({ reflect }, state) {
  const { marks, distances, length, unique, complete } = rulerStatus(state.values || []);
  return frame('Règle de Golomb', `<div class="slot-grid ruler-grid" role="group" aria-label="Positions de la règle">${range(10).map((i) => `<button class="stepper" ${action('mark', i)} ${selected(marks.includes(i))} aria-label="Marque en position ${i}" ${marks.length === 4 && !marks.includes(i) ? 'disabled' : ''}>${i}</button>`).join('')}</div>
    <div class="lab-stats"><span>${marks.length}/4 marques</span><span>Longueur · ${length}</span><span>Distances · ${distances.join(', ') || '—'}</span></div>
    ${reflect ? `<button class="button secondary" ${action('reflect', 0)} ${marks.length < 2 ? 'disabled' : ''}>Refléter</button>` : ''}`,
  complete ? 'Règle valide. Les six distances sont distinctes.' : unique ? 'Les distances affichées sont distinctes.' : 'Au moins une distance se répète.');
}

const renderers = { latin: latinLab, packing: packingLab, sequence: sequenceLab, queens: queensLab, hall: hallLab, inverse: inverseLab, ruler: rulerLab };

export function renderActivity(activity, state) {
  return renderers[activity.type](activity, state);
}

export function updateActivity(activity, state, value) {
  const [operation, raw] = value.split(',');
  const index = Number(raw);
  switch (operation) {
    case 'tool': state.tool = index; break;
    case 'view': state.view = index; break;
    case 'person': state.person = index; break;
    case 'place': (state.values ??= [])[index] = state.tool ?? 1; break;
    case 'toggle': {
      const values = state.values ??= [];
      values[index] = !values[index];
      break;
    }
    case 'post': {
      const values = state.values ??= [1, 2, 3, 4];
      const person = state.person ?? 0;
      values[values.indexOf(index)] = values[person];
      values[person] = index;
      break;
    }
    case 'mark': {
      const values = state.values ??= [];
      if (values.includes(index)) state.values = values.filter((mark) => mark !== index);
      else if (values.length < 4) values.push(index);
      break;
    }
    case 'reflect': {
      if (!activity.reflect) break;
      const { marks } = rulerStatus(state.values || []);
      if (marks.length > 1) state.values = marks.map((mark) => marks[0] + marks.at(-1) - mark);
      break;
    }
  }
}
