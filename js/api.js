import { APP_CONFIG } from './config.js';

const CACHE_KEYS = {
    MASTER_DATA: 'masterData',
    SESSION_SNAPSHOT: 'sessionSnapshot'
};

function openCacheDB() {
    return new Promise((resolve, reject) => {
        if (!window.indexedDB) {
            reject(new Error('IndexedDB не підтримується'));
            return;
        }
        const req = window.indexedDB.open(APP_CONFIG.idbName, 1);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(APP_CONFIG.idbStore)) {
                db.createObjectStore(APP_CONFIG.idbStore);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

export async function idbSet(key, value) {
    try {
        const db = await openCacheDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(APP_CONFIG.idbStore, 'readwrite');
            tx.objectStore(APP_CONFIG.idbStore).put(value, key);
            tx.oncomplete = () => { db.close(); resolve(true); };
            tx.onerror = () => { db.close(); reject(tx.error); };
        });
    } catch (err) {
        console.warn('IDB set warning:', err);
        return false;
    }
}

export async function idbGet(key) {
    try {
        const db = await openCacheDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(APP_CONFIG.idbStore, 'readonly');
            const req = tx.objectStore(APP_CONFIG.idbStore).get(key);
            req.onsuccess = () => { db.close(); resolve(req.result ?? null); };
            req.onerror = () => { db.close(); reject(req.error); };
        });
    } catch (err) {
        console.warn('IDB get warning:', err);
        return null;
    }
}

export const cacheMasterData = (rows) => idbSet(CACHE_KEYS.MASTER_DATA, { rows, savedAt: Date.now() });
export const getCachedMasterData = () => idbGet(CACHE_KEYS.MASTER_DATA);
export const cacheSessionSnapshot = (snap) => idbSet(CACHE_KEYS.SESSION_SNAPSHOT, { ...snap, savedAt: Date.now() });
export const getCachedSessionSnapshot = () => idbGet(CACHE_KEYS.SESSION_SNAPSHOT);

function ensureApiConfigured() {
    const url = String(APP_CONFIG.sheetsApiUrl || '').trim();
    if (!url || url.includes('ВАШ_ID_ДЕПЛОЮ')) {
        throw new Error('Не налаштовано sheetsApiUrl у файлі js/config.js');
    }
    return url;
}

export async function apiGet(params = {}) {
    const baseUrl = ensureApiConfigured();
    const url = new URL(baseUrl);
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });

    const res = await fetch(url.toString(), { method: 'GET' });
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} при GET-запиті до Google Sheets`);
    }
    const json = await res.json();
    if (!json.ok) {
        throw new Error(json.error || 'Помилка відповіді Google Sheets API');
    }
    return json;
}

export async function apiPost(payload) {
    const baseUrl = ensureApiConfigured();
    const res = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} при POST-запиті до Google Sheets`);
    }
    const json = await res.json();
    if (!json.ok) {
        throw new Error(json.error || 'Помилка запису в Google Sheets');
    }
    return json;
}

export const sheetsApi = {
    ping: () => apiGet({ action: 'ping' }),
    fetchMasterData: () => apiGet({ action: 'getMasterData' }),
    uploadMasterData: (data) => apiPost({ action: 'uploadMasterData', data }),
    getSessions: () => apiGet({ action: 'getSessions' }),
    getSessionData: (sessionId) => apiGet({ action: 'getSessionData', sessionId }),
    createOrUpdateSession: (session) => apiPost({ action: 'createOrUpdateSession', session }),
    saveTasks: (sessionId, tasks) => apiPost({ action: 'saveTasks', sessionId, tasks }),
    syncState: (sessionId, { hus, tasks, logEntry }) =>
        apiPost({ action: 'syncState', sessionId, hus, tasks, logEntry })
};
