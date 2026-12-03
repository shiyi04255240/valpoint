/**
 * perf - 轻量分段计时
 *
 * 只在 `localStorage.setItem('valpoint:perf', '1')` 后输出到 console；
 * 生产环境默认静默，避免刷屏。用于定位「点击 → 首帧」各段耗时。
 */

type Mark = { name: string; at: number };

const marks = new Map<string, Mark>();
const starts = new Map<string, number>();

export const perfEnabled = (): boolean => {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem('valpoint:perf') === '1';
  } catch {
    return false;
  }
};

export const perfStart = (name: string): void => {
  if (!perfEnabled()) return;
  starts.set(name, performance.now());
};

export const perfEnd = (name: string, extra?: Record<string, unknown>): number | null => {
  if (!perfEnabled()) return null;
  const started = starts.get(name);
  if (started === undefined) return null;
  const ms = performance.now() - started;
  starts.delete(name);
  marks.set(name, { name, at: ms });
  // eslint-disable-next-line no-console
  console.log(`[perf] ${name}: ${ms.toFixed(1)} ms`, extra ?? '');
  return ms;
};

/** 取某段最近一次耗时（毫秒），没有返回 null */
export const perfLast = (name: string): number | null => marks.get(name)?.at ?? null;
