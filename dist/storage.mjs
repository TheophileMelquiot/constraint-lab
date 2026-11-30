import { isRecord, validatePack } from './model.mjs';

const progressKey = 'constraint-lab-progress-v1';

export function readProgress() {
  const saved = JSON.parse(localStorage.getItem(progressKey) || '{}');
  return {
    theme: saved?.theme === 'light' ? 'light' : 'dark',
    route: isRecord(saved?.route) ? saved.route : { view: 'home' },
    last: isRecord(saved?.last) ? saved.last : null,
    lessons: isRecord(saved?.lessons) ? saved.lessons : {},
    tutorials: isRecord(saved?.tutorials) ? saved.tutorials : {}
  };
}

export function saveProgress(progress) {
  localStorage.setItem(progressKey, JSON.stringify(progress));
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('constraint-lab-private', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('packs', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Ferme les autres onglets de Constraint Lab, puis réessaie.'));
  });
}

export async function loadPacks() {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = database.transaction('packs').objectStore('packs').getAll();
      request.onsuccess = () => {
        try { resolve(request.result.map(validatePack)); }
        catch (error) { reject(error); }
      };
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
}

export async function installPack(pack) {
  validatePack(pack);
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction('packs', 'readwrite');
      const packs = transaction.objectStore('packs');
      const request = packs.get(pack.id);
      let message;
      request.onsuccess = () => {
        if (request.result?.version >= pack.version) {
          message = new Error('Ce pack est déjà installé dans cette version ou une version plus récente.');
          transaction.abort();
          return;
        }
        packs.put(pack);
      };
      transaction.oncomplete = () => resolve(pack);
      transaction.onabort = () => reject(message || transaction.error);
    });
  } finally {
    database.close();
  }
}
