// Optional and off by default: remembering opened files on this computer, so that loading a configuration can open
// them again without choosing each one. Only where the browser has the File System Access API's file picker
// (showOpenFilePicker: Chrome and Edge); hidden elsewhere. What is stored, only once the visitor has ticked "Remember
// files on this computer" and opened a file through it: for each file a file handle (the browser's own reference to
// the file, which this page cannot turn into a path), its name, size and SHA-256, in this site's IndexedDB on this
// computer. Not the file's content. Nothing is sent anywhere. "Forget" deletes the whole database (AGENTS.md
// principle 4: local storage only on opt-in, cleared in one click). Using a remembered handle again needs the
// visitor's permission, which the browser asks for. Browser only.

const DB_NAME = "can-data-analysis-remembered-files";
const STORE = "files";

/** The parts of a file handle this page uses (permission calls are not yet in TypeScript's DOM types). */
export interface Handle {
  kind: "file";
  name: string;
  getFile(): Promise<File>;
  queryPermission?(o: { mode: "read" }): Promise<PermissionState>;
  requestPermission?(o: { mode: "read" }): Promise<PermissionState>;
}

export interface Remembered { sha256: string; name: string; size: number; handle: Handle; saved: string }

type Picker = (o: { multiple: boolean }) => Promise<Handle[]>;
const picker = (): Picker | undefined => (window as unknown as { showOpenFilePicker?: Picker }).showOpenFilePicker;

/** Whether this browser can remember files (a file picker that gives handles, and IndexedDB that can be listed). */
export function rememberSupported(): boolean {
  return typeof picker() === "function" && typeof indexedDB !== "undefined" && typeof indexedDB.databases === "function";
}

/** Whether anything is stored, found without creating any storage. */
export async function hasRemembered(): Promise<boolean> {
  try { return (await indexedDB.databases()).some((d) => d.name === DB_NAME); } catch { return false; }
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(STORE, { keyPath: "sha256" }); };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then((db) => new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  }));
}

/** Stores one file's handle (replacing one with the same SHA-256). */
export async function remember(r: Remembered): Promise<void> { await run("readwrite", (s) => s.put(r)); }

/** Everything stored; nothing (and no storage made) when nothing has been stored. */
export async function rememberedAll(): Promise<Remembered[]> {
  if (!(await hasRemembered())) return [];
  return run<Remembered[]>("readonly", (s) => s.getAll() as IDBRequest<Remembered[]>);
}

/** Deletes everything stored. */
export function forgetAll(): Promise<void> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.deleteDatabase(DB_NAME);
    r.onsuccess = () => resolve();
    r.onerror = () => reject(r.error);
    r.onblocked = () => resolve();
  });
}

/** The browser's file picker, giving each chosen file with its handle; [] when the visitor cancels. */
export async function pickWithHandles(): Promise<{ file: File; handle: Handle }[]> {
  const p = picker();
  if (!p) return [];
  let hs: Handle[];
  try { hs = await p({ multiple: true }); } catch (e) { if ((e as DOMException).name === "AbortError") return []; throw e; }
  return Promise.all(hs.map(async (handle) => ({ file: await handle.getFile(), handle })));
}

/**
 * Reads a remembered file, asking the browser for permission when it is not already given. The browser asks only
 * after a click or key press of the visitor's, so this is called from one.
 */
export async function fileOf(h: Handle): Promise<File | { why: string }> {
  try {
    const o = { mode: "read" as const };
    let p = h.queryPermission ? await h.queryPermission(o) : "granted";
    if (p !== "granted" && h.requestPermission) p = await h.requestPermission(o);
    if (p !== "granted") return { why: "permission was not given" };
    return await h.getFile();
  } catch (e) {
    const name = (e as DOMException).name;
    if (name === "NotFoundError") return { why: "it is no longer where it was (moved, renamed or deleted)" };
    if (name === "SecurityError" || name === "NotAllowedError") return { why: "the browser needs another click to ask for permission: press the button again" };
    return { why: `it could not be read: ${(e as Error).message || name}` };
  }
}
