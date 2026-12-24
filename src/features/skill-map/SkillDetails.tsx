import { useState } from 'react';
import type { BaseLineup, LineupPoint } from '../../types/lineup';

export function SkillDetails({
  routes,
  solo,
  close,
}: {
  routes: BaseLineup[];
  solo?: LineupPoint;
  close: () => void;
}) {
  const [id, setId] = useState('');
  const line = routes.find((r) => r.id === id) ?? routes[0];
  const item = solo ?? line;
  const frames = solo
    ? [['落点', solo.landImg, solo.landDesc]]
    : [
        ['站位', line?.standImg, line?.standDesc],
        ['第二站位', line?.stand2Img, line?.stand2Desc],
        ['瞄点', line?.aimImg, line?.aimDesc],
        ['第二瞄点', line?.aim2Img, line?.aim2Desc],
        ['落点', line?.landImg, line?.landDesc],
      ];
  return (
    <div className="sm-detail">
      <button className="sm-close" onClick={close} aria-label="关闭详情">
        ×
      </button>
      <h2>{item?.title || '落点详情'}</h2>
      {routes.length > 1 && (
        <select aria-label="选择路线" value={line.id} onChange={(e) => setId(e.target.value)}>
          {routes.map((r, i) => (
            <option key={r.id} value={r.id}>
              {i + 1} · {r.title}
            </option>
          ))}
        </select>
      )}
      {!frames.some(([, url]) => url) && <p>暂无图片资料</p>}
      {frames.map(([title, url, desc]) =>
        url || desc ? (
          <figure key={title}>
            <figcaption>{title}</figcaption>
            {url && <img loading="lazy" decoding="async" src={url} alt={title ?? ''} />}
            {desc && <p>{desc}</p>}
          </figure>
        ) : null,
      )}
    </div>
  );
}
