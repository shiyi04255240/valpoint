/**
 * 图片本地暂存（先不传图床）
 *
 * 编辑点位时选/贴的图片先只在内存里留 File + 本地预览 URL（blob:），
 * 点「保存」时才统一 uploadImage（见 useEditorController.handleEditorSave）。
 * 页面刷新后内存清空（图片编辑器往返时会另存到 localStorage，见 reticleRoundtrip）。
 */

export type StagedImage = { file: File; objectUrl: string };

const staged = new Map<string, StagedImage>();

/** 把一张图放进暂存区，返回可直接放进表单的本地预览 URL */
export function stageImageFile(fieldKey: string, file: File): string {
  clearStagedImage(fieldKey);
  const objectUrl = URL.createObjectURL(file);
  staged.set(fieldKey, { file, objectUrl });
  return objectUrl;
}

export function getStagedImage(fieldKey: string): StagedImage | null {
  return staged.get(fieldKey) || null;
}

export function listStagedImageFields(): string[] {
  return Array.from(staged.keys());
}

export function clearStagedImage(fieldKey: string): void {
  const item = staged.get(fieldKey);
  if (!item) return;
  staged.delete(fieldKey);
  try {
    URL.revokeObjectURL(item.objectUrl);
  } catch {
    /* revoke 失败不影响流程 */
  }
}

export function clearAllStagedImages(): void {
  for (const key of Array.from(staged.keys())) clearStagedImage(key);
}

/** 保存时上传失败：通知编辑弹窗标出失败项（草稿保留） */
export const STAGED_FAILED_EVENT = 'vp:staged-upload-failed';

export function notifyStagedUploadFailed(fields: string[]): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<string[]>(STAGED_FAILED_EVENT, { detail: fields }));
}
