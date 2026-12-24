import { lazy, Suspense, useState } from 'react';
import type { ComponentProps } from 'react';
import type { SkillMap } from './SkillMap';
import './skillMap.css';

type MapProps = ComponentProps<typeof SkillMap>;
type Props = Omit<MapProps, 'children'> & {
  mobile: boolean;
  mapLabel: string;
  pickMap: () => void;
  pickAgent: () => void;
  changeSide: (side: MapProps['scope']['side']) => void;
};

function loadMap() {
  return lazy(() =>
    import('./SkillMap').then(
      ({ SkillMap }) => ({ default: SkillMap }),
      () => ({
        default: ({ exit }: MapProps) => (
          <div className="sm-root">
            <div className="sm-bar" role="alert">
              技能地图加载失败，请检查网络或刷新页面。
              <button onClick={exit}>返回点位地图</button>
            </div>
          </div>
        ),
      }),
    ),
  );
}

export function SkillMapPanel({ mobile, mapLabel, pickMap, pickAgent, changeSide, ...props }: Props) {
  const [MapView] = useState(loadMap);
  const { scope, exit } = props;
  return (
    <Suspense
      fallback={
        <div className="sm-root">
          <div className="sm-bar" role="status">
            正在加载技能地图…
            <button onClick={exit}>返回点位地图</button>
          </div>
        </div>
      }
    >
      <MapView key={JSON.stringify(scope)} {...props}>
        <a
          href="/board.html"
          target="_blank"
          rel="noopener noreferrer"
          className="px-2 text-sm text-teal-300"
        >
          战术板 ↗
        </a>
        {mobile && (
          <>
            <button onClick={pickMap}>{mapLabel || '地图'}</button>
            <button onClick={pickAgent}>{scope.agent || '全部英雄'}</button>
          </>
        )}
        <select
          aria-label="攻防"
          value={scope.side}
          onChange={(e) => changeSide(e.target.value as Props['scope']['side'])}
        >
          <option value="all">全部攻防</option>
          <option value="attack">进攻</option>
          <option value="defense">防守</option>
        </select>
      </MapView>
    </Suspense>
  );
}
