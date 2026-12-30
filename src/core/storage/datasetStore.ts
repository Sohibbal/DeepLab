import type { Dataset } from '../data/types';

const DB_NAME = 'deeplab_datasets_db';
const STORE_NAME = 'datasets';
const DB_VERSION = 1;

const memoryFallback = new Map<string, Dataset>();

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadSavedDatasets(): Promise<Dataset[]> {
  if (!hasIndexedDb()) {
    return Array.from(memoryFallback.values());
  }
  try {
    const db = await openDb();
    return await new Promise<Dataset[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as Dataset[]) ?? []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return Array.from(memoryFallback.values());
  }
}

export async function saveDataset(dataset: Dataset): Promise<void> {
  memoryFallback.set(dataset.id, dataset);
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataset);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // fallback in-memory tetap aktif
  }
}

export async function deleteDataset(id: string): Promise<void> {
  memoryFallback.delete(id);
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // abaikan
  }
}
