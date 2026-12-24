import { useLayoutEffect, useRef, useState } from 'react';
import './localBoard.css';

const views = ['工具', '地图', '技能', '侧栏', '全览'] as const;
type View = (typeof views)[number];

export function LocalBoard() {
  const stage = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>('地图');
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const compact = width > 0 && (width < 1024 || height < 700);
  // Flutter reserves two 300px panels. Keep one live canvas across all views.
  const boardWidth = Math.max(1080, Math.min(1600, Math.floor((width * 850) / Math.max(height, 1))));
  const boardHeight = Math.min(970, Math.max(850, Math.round((height * 480) / Math.max(width, 1))));
  const visibleWidth = view === '全览' ? boardWidth : view === '技能' ? 800 : 480;
  const scale = compact ? Math.min(width / visibleWidth, height / boardHeight) : 1;
  const fits = width * boardHeight >= height * boardWidth;
  const overflow = Math.max(0, boardWidth * scale - width);
  const offset = view === '工具' ? 0 : view === '侧栏' ? overflow : overflow / 2;

  return (
    <main className="local-board">
      <div ref={stage} className="board-stage">
        {width > 0 && (
          <iframe
            title="战术板"
            src="/board-local/index.html"
            allow="fullscreen; clipboard-write"
            style={
              compact
                ? {
                    width: boardWidth,
                    height: boardHeight,
                    left: Math.max(0, (width - boardWidth * scale) / 2) - offset,
                    top: (height - boardHeight * scale) / 2,
                    transform: 'scale(' + scale + ')',
                  }
                : undefined
            }
          />
        )}
      </div>
      <nav hidden={fits} aria-label="战术板视图">
        {views.map((item) => (
          <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>
            {item}
          </button>
        ))}
      </nav>
    </main>
  );
}
