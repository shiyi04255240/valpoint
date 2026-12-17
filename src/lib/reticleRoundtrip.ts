/**
 * 图片编辑器（/reticle）往返会话
 *
 * 编辑点位时点「编辑图片」：把草稿 + 待编辑图片写进 localStorage 后跳到 /reticle；
 * reticle 页读出来加载图片，点「保存并返回」把导出图写回 session.result 并跳回本页；
 * 本页挂载后恢复草稿并把对应图片替换成编辑后的图片（再回到「保存时才上传」的暂存流程）。
 */

export const RETICLE_SESSION_KEY = 'vp_reticle_session_v1';

/** 导出图超过 localStorage 配额时，改存到这里（IndexedDB，容量远大于 5MB） */
export const RETICLE_RESULT_DB = 'vp_reticle_roundtrip';
export const RETICLE_RESULT_STORE = 'kv';
export const RETICLE_RESULT_KEY = 'result';

/** 会话里的大块图片存进 IndexedDB 后，在 localStorage 里留下的占位前缀（后面跟 IndexedDB 的 key） */
export const RETICLE_IDB_PREFIX = '@@idb:';

export type ReticleContext = {
  selectedMap: { displayName: string; displayIcon?: string | null } | null;
  selectedAgent: unknown;
  selectedSide: 'all' | 'attack' | 'defense';
  selectedAbilityIndex: number | null;
  editingLineupId: string | null;
  activeTab?: 'view' | 'create' | 'shared';
};

let currentContext: ReticleContext | null = null;

/** 由 useEditorController 在状态变化时登记，供 EditorModal 发起往返时取快照 */
export function setReticleContext(ctx: ReticleContext | null): void {
  currentContext = ctx;
}

export function getReticleContext(): ReticleContext | null {
  return currentContext;
}

export type ReticleSession = {
  version: 1;
  field: string;
  returnUrl: string;
  imageDataUrl: string;
  draft: {
    form: Record<string, unknown>;
    /** 暂存区字段（stand/aim/land/…）→ dataURL */
    images: Record<string, string>;
    selectedMap: ReticleContext['selectedMap'];
    selectedAgent: unknown;
    selectedSide: string;
    selectedAbilityIndex: number | null;
    editingLineupId: string | null;
    /** 发起编辑的界面：缺省（旧会话）按 lineup 处理 */
    editorKind?: 'lineup' | 'point';
    /** editorKind === 'point' 时的编辑弹窗模式 */
    pointMode?: 'link' | 'stand' | 'land';
    /** editorKind === 'point' 时被编辑的站位/落点/连线 id */
    pointEditingId?: string | null;
    /** 发起编辑时所处的页签，回来时切回同一页签 */
    activeTab?: 'view' | 'create' | 'shared';
  };
  result?: { imageDataUrl: string; name: string; type: string; idb?: boolean } | null;
};

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(RETICLE_RESULT_DB, 1);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains(RETICLE_RESULT_STORE)) d.createObjectStore(RETICLE_RESULT_STORE);
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

export async function idbGetString(key: string): Promise<string | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const db = await openIdb();
    const value = await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(RETICLE_RESULT_STORE, 'readonly');
      const rq = tx.objectStore(RETICLE_RESULT_STORE).get(key);
      rq.onsuccess = () => resolve(typeof rq.result === 'string' ? rq.result : null);
      rq.onerror = () => reject(rq.error);
    });
    db.close();
    return value;
  } catch {
    return null;
  }
}

export async function idbPutString(key: string, value: string): Promise<void> {
  const db = await openIdb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(RETICLE_RESULT_STORE, 'readwrite');
    tx.objectStore(RETICLE_RESULT_STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export function isReticleIdbRef(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(RETICLE_IDB_PREFIX);
}

/** 把 dataURL 或 @@idb: 占位都还原成可用的 dataURL */
export async function resolveReticleImage(value: string): Promise<string> {
  if (!isReticleIdbRef(value)) return value;
  return (await idbGetString(value.slice(RETICLE_IDB_PREFIX.length))) || '';
}

/** 读取编辑器导出的图片：优先 localStorage，没有则回退到 IndexedDB（大图场景） */
export async function resolveReticleResultImage(session: ReticleSession): Promise<string | null> {
  const direct = session.result?.imageDataUrl;
  if (direct) return direct;
  return idbGetString(RETICLE_RESULT_KEY);
}

/** 编辑器地址：线上走 Pages 的 /reticle，本地/其它主机走静态 /reticle.html */
export function getReticleEditorUrl(): string {
  return window.location.hostname === 'valpoint.pages.dev' ? '/reticle' : '/reticle.html';
}

export function readReticleSession(): ReticleSession | null {
  try {
    const raw = localStorage.getItem(RETICLE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ReticleSession;
    return parsed && parsed.version === 1 && parsed.draft ? parsed : null;
  } catch {
    return null;
  }
}

export async function writeReticleSession(session: ReticleSession): Promise<void> {
  try {
    localStorage.setItem(RETICLE_SESSION_KEY, JSON.stringify(session));
    return;
  } catch {
    /* 会话太大（连续编辑多个字段时暂存图累积）→ 把大块图片搬进 IndexedDB，只留占位 */
  }
  const slim: ReticleSession = {
    ...session,
    draft: { ...session.draft, images: { ...session.draft.images } },
  };
  let seq = 0;
  const stash = async (v: string): Promise<string> => {
    if (typeof v !== 'string' || !v.startsWith('data:') || v.length < 200_000) return v;
    const key = `img:${Date.now()}:${seq++}`;
    await idbPutString(key, v);
    return RETICLE_IDB_PREFIX + key;
  };
  slim.imageDataUrl = await stash(slim.imageDataUrl);
  for (const k of Object.keys(slim.draft.images)) {
    slim.draft.images[k] = await stash(slim.draft.images[k]);
  }
  localStorage.setItem(RETICLE_SESSION_KEY, JSON.stringify(slim));
}

export function clearReticleSession(): void {
  try {
    localStorage.removeItem(RETICLE_SESSION_KEY);
  } catch {
    /* ignore */
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error('READ_FAILED'));
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToFile(dataUrl: string, name: string): File {
  const [head, body] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(head)?.[1] || 'image/png';
  const bin = atob(body || '');
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], name, { type: mime });
}
