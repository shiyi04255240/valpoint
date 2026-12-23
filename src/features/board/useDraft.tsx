import { useState } from 'react';
import type { Point } from '../../valoplant/SkillArea';
export type Mark = Point & { end: Point; tool: string; icon: string; angle?: number; path?: Point[] };
type History = { past: Mark[][]; now: Mark[]; future: Mark[][] };
export function useDraft() {
  const [pages, setPages] = useState<History[]>(() =>
    Array.from({ length: 10 }, () => ({ past: [], now: [], future: [] })),
  );
  return { pages, setPages };
}
