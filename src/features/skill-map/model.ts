import { LOCAL_AGENTS } from '../../data/localAgents';
import { getAbilityIcon, getAbilityTitle } from '../../utils/abilityIcons';
import { CUSTOM_MAP_URLS, mapNameToEnglish } from '../../constants/maps';
import { buildLineupGraph, buildPointGraph } from '../../utils/lineupGraph';
import type { PointGroup } from '../../utils/lineupGraph';
import type { BaseLineup, LineupPoint, LineupPosition } from '../../types/lineup';
import catalog from '../../valoplant/catalog.json';
import alignment from '../../valoplant/alignment.json';

export type Scope = {
  map: string;
  agent?: string;
  side: 'attack' | 'defense' | 'all';
  author?: string | null;
};
export function scopedGraph(scope: Scope, links: BaseLineup[], points?: LineupPoint[]) {
  const map = mapNameToEnglish(scope.map);
  const visible = (item: BaseLineup | LineupPoint) =>
    mapNameToEnglish(item.mapName) === map &&
    (!scope.agent || item.agentName === scope.agent) &&
    (scope.side === 'all' || scope.side === item.side) &&
    (!scope.author || scope.author === item.userId);
  const routes = links.filter(visible);
  const lands = points?.filter(visible);
  return { graph: lands ? buildPointGraph(lands, routes) : buildLineupGraph(routes), routes, points: lands };
}
const agentsByName = new Map(LOCAL_AGENTS.map((agent) => [agent.displayName, agent]));
const skillsByAgent = new Map<string, typeof catalog.rows>();
for (const row of catalog.rows) {
  const entries = skillsByAgent.get(row.agent);
  if (entries) entries.push(row);
  else skillsByAgent.set(row.agent, [row]);
}

export function resolveSkill(group: PointGroup) {
  const agent = agentsByName.get(group.agentName);
  const entries = skillsByAgent.get(group.agentName);
  if (!entries) return;
  const url = group.icon?.split('?')[0];
  const direct = entries.find((r) => url && (r.local === url || r.button === url));
  if (direct || !agent || group.abilityIndex == null) return direct;
  const current = getAbilityIcon(agent, group.abilityIndex)?.split('?')[0];
  const button = entries.find((r) => current && r.button === current);
  if (button) return button;
  const ability = agent.abilities?.filter((a) => a.slot !== 'Passive')[group.abilityIndex];
  if (!ability) return;
  const title = getAbilityTitle(
    agent,
    ability.keypad || ['C', 'Q', 'E', 'X'][group.abilityIndex],
    ability.displayName,
  );
  const local = agent.abilities?.find((a) => a.displayName === title);
  return entries.find((r) => r.name === title || (local && r.local === local.displayIcon));
}
export function projection(scope: Scope) {
  const name = mapNameToEnglish(scope.map).toLowerCase();
  const source = catalog.maps.find((m) => m.name === name);
  if (!source) return;
  const fit = alignment[name as keyof typeof alignment];
  const background =
    CUSTOM_MAP_URLS[mapNameToEnglish(scope.map) as keyof typeof CUSTOM_MAP_URLS]?.[
      scope.side === 'defense' ? 'defense' : 'attack'
    ];
  // 点位地图本身使用 Leaflet CRS.Simple。配准比例仅用于范围和原有水墙偏移。
  const sign = scope.side === 'defense' ? -1 : 1;
  const screen = (pos: LineupPosition) => ({
    x: sign === 1 ? pos.lng : 1000 - pos.lng,
    y: sign === 1 ? 1000 - pos.lat : pos.lat,
  });
  const world = (x: number, y: number) => ({
    lng: sign === 1 ? x : 1000 - x,
    lat: sign === 1 ? 1000 - y : y,
  });
  return { screen, world, source, background, fit: fit.scale, rotation: sign === 1 ? 0 : 180 };
}
export type Mode = 'browse' | 'hide' | 'move';
type Detail = { lands: string[]; routes: string[] };
export type State = { active: string[]; expanded: string[]; hidden: string[]; mode: Mode; detail?: Detail };
export const initial: State = { active: [], expanded: [], hidden: [], mode: 'browse' };
type Action =
  | { type: 'land'; land: PointGroup }
  | { type: 'blank' }
  | { type: 'mode'; mode: Mode }
  | { type: 'detail'; detail?: Detail }
  | { type: 'focus'; id: string };
export function reduce(state: State, action: Action): State {
  if (action.type === 'mode') return { ...state, mode: state.mode === action.mode ? 'browse' : action.mode };
  if (action.type === 'detail') return { ...state, detail: action.detail };
  if (action.type === 'blank')
    return {
      ...state,
      expanded: [],
      detail: undefined,
      active: state.expanded.length || state.detail ? state.active : [],
    };
  const id = action.type === 'focus' ? action.id : action.land.key;
  const other = (key: string) => key !== id;
  if (state.hidden.includes(id))
    return state.mode === 'hide' ? state : { ...state, hidden: state.hidden.filter(other) };
  if (state.mode === 'hide')
    return {
      ...state,
      active: state.active.filter(other),
      expanded: state.expanded.filter(other),
      hidden: [...state.hidden, id],
      detail: state.detail?.lands.includes(id) ? undefined : state.detail,
    };
  const active = state.active.includes(id) ? state.active : [...state.active, id].slice(-5);
  const expanded = state.expanded.filter((key) => active.includes(key));
  const detail = state.detail?.lands.every((key) => active.includes(key)) ? state.detail : undefined;
  if (action.type === 'focus') return { ...state, active, expanded, detail };
  const solo = !action.land.linkedKeys.length;
  if ((solo || state.active.includes(id)) && !expanded.includes(id)) expanded.push(id);
  return { ...state, active, expanded, detail: solo ? { lands: [id], routes: [] } : undefined };
}
