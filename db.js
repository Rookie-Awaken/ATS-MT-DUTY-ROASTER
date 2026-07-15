// db.js
// Lightweight promise-based IndexedDB wrapper for the MT Duty Roster app.
// No external dependency (idb, dexie, etc.) is used deliberately: the
// native IndexedDB API is small enough here that a thin wrapper keeps
// the bundle smaller and removes one more thing that could fail to
// install in a low-connectivity environment.
//
// Object stores:
//   roster    - keyPath 'date' (YYYY-MM-DD)   -> { date, names: string[5] }
//   history   - keyPath 'date' (YYYY-MM-DD)   -> full generated duty record
//   settings  - keyPath 'key'                 -> { key, value }
//
// 'date' is used as the primary key for both roster and history because
// there is exactly one roster row and one generated duty per calendar
// day - this also makes "regenerate today" a natural overwrite (put)
// rather than requiring delete-then-insert logic.

const DB_NAME = 'mt-duty-roster-db';
const DB_VERSION = 1;

const STORE_ROSTER = 'roster';
const STORE_HISTORY = 'history';
const STORE_SETTINGS = 'settings';

let dbPromise = null;

function openDB() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(STORE_ROSTER)) {
        db.createObjectStore(STORE_ROSTER, { keyPath: 'date' });
      }
      if (!db.objectStoreNames.contains(STORE_HISTORY)) {
        const historyStore = db.createObjectStore(STORE_HISTORY, { keyPath: 'date' });
        historyStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

  return dbPromise;
}

function tx(storeName, mode) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, mode);
        const store = transaction.objectStore(storeName);
        resolve({ transaction, store });
        transaction.onerror = () => reject(transaction.error);
      })
  );
}

function reqToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/* ---------------------------- Roster ---------------------------- */

/** Save (overwrite) the whole roster. entries: [{date:'YYYY-MM-DD', names:[...]}] */
export async function saveRosterEntries(entries) {
  const { store, transaction } = await tx(STORE_ROSTER, 'readwrite');
  entries.forEach((entry) => store.put(entry));
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
  });
}

/** Replace the entire roster (used when the IC pastes a brand new roster). */
export async function replaceRoster(entries) {
  const { store, transaction } = await tx(STORE_ROSTER, 'readwrite');
  store.clear();
  entries.forEach((entry) => store.put(entry));
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function getRosterForDate(date) {
  const { store } = await tx(STORE_ROSTER, 'readonly');
  return reqToPromise(store.get(date));
}

export async function getAllRoster() {
  const { store } = await tx(STORE_ROSTER, 'readonly');
  const all = await reqToPromise(store.getAll());
  return all.sort((a, b) => (a.date < b.date ? -1 : 1));
}

export async function deleteRosterForDate(date) {
  const { store, transaction } = await tx(STORE_ROSTER, 'readwrite');
  store.delete(date);
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
  });
}

/* ---------------------------- History ---------------------------- */

export async function saveHistoryEntry(entry) {
  const { store, transaction } = await tx(STORE_HISTORY, 'readwrite');
  store.put(entry);
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function getHistoryForDate(date) {
  const { store } = await tx(STORE_HISTORY, 'readonly');
  return reqToPromise(store.get(date));
}

export async function getAllHistory() {
  const { store } = await tx(STORE_HISTORY, 'readonly');
  const all = await reqToPromise(store.getAll());
  return all.sort((a, b) => (a.date < b.date ? 1 : -1)); // newest first
}

/* ---------------------------- Settings ---------------------------- */

const DEFAULT_SETTINGS = {
  unitName: '34 WG AF',
  section: 'MT Fleet - ATS',
  shift: 'Morning + Night Shift',
  lastOff: '',
  lastMtDetail: '',
  rosterLegend: '' // free-text legend, e.g. "MNJ = JWO MANOJ" for reference
};

export async function getSetting(key) {
  const { store } = await tx(STORE_SETTINGS, 'readonly');
  const result = await reqToPromise(store.get(key));
  return result ? result.value : DEFAULT_SETTINGS[key];
}

export async function getAllSettings() {
  const { store } = await tx(STORE_SETTINGS, 'readonly');
  const all = await reqToPromise(store.getAll());
  const map = { ...DEFAULT_SETTINGS };
  all.forEach((row) => {
    map[row.key] = row.value;
  });
  return map;
}

export async function setSetting(key, value) {
  const { store, transaction } = await tx(STORE_SETTINGS, 'readwrite');
  store.put({ key, value });
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function setSettings(obj) {
  const { store, transaction } = await tx(STORE_SETTINGS, 'readwrite');
  Object.entries(obj).forEach(([key, value]) => store.put({ key, value }));
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error);
  });
}
