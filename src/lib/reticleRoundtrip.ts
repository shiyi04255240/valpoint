/**
 * 图片编辑器（/reticle）往返会话
 *
 * 编辑点位时点「编辑图片」：把草稿 + 待编辑图片写进 localStorage 后跳到 /reticle；
 * reticle 页读出来加载图片，点「保存并返回」把导出图写回 session.result 并跳回本页；
 * 本页挂载后恢复草稿并把对应图片替换成编辑后的图片（再回到「保存时才上传」的暂存流程）。
 */

export const RETICLE_SESSION_KEY = 'vp_reticle_session_v1';

export type ReticleContext = {
  selectedMap: { displayName: string; displayIcon?: string | null } | null;
  selectedAgent: unknown;
  selectedSide: 'all' | 'attack' | 'defense';
  selectedAbilityIndex: number | null;
  editingLineupId: string | null;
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
  };
  result?: { imageDataUrl: string; name: string; type: string } | null;
};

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

export function writeReticleSession(session: ReticleSession): void {
  localStorage.setItem(RETICLE_SESSION_KEY, JSON.stringify(session));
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
