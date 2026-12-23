/**
 * MainView - 点位主视图
 *
 * 职责：
 * - 组织点位主视图的整体布局与关键区域。
 * - 协调路由、筛选或 Tab 等顶层状态。
 * - 整合数据来源与子组件的交互。
 */

import React, { useState, useMemo, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { SkillMap } from '../skill-map/SkillMap';
import LeafletMap from '../../components/LeafletMap';
import QuickActions from '../../components/QuickActions';
import LibrarySwitchButton from '../../components/LibrarySwitchButton';
import CompactUserCard from '../../components/CompactUserCard';
import UserAvatar from '../../components/UserAvatar';
import AuthorLinksBar from '../../components/AuthorLinksBar';
import Icon from '../../components/Icon';
import PadPortraitSidebar from '../../components/PadPortraitSidebar';
import { useDeviceMode } from '../../hooks/useDeviceMode';
import MobileAgentPicker from '../../components/MobileAgentPicker';
import MobileMapPicker from '../../components/MobileMapPicker';
import MobileLineupList from '../../components/MobileLineupList';
import { getAbilityList, getAbilityIcon } from '../../utils/abilityIcons';

import LeftPanel from '../../components/LeftPanel';
import RightPanel from '../../components/RightPanel';
import PointDetailPanel from '../../components/PointDetailPanel';
import ICPFooter from '../../components/ICPFooter';
import { BaseLineup, AgentOption, MapOption, NewLineupForm, LineupPoint, LineupPosition } from '../../types/lineup';
import { ActiveTab } from '../../types/app';
import type { LightboxImage } from '../../types/ui';
import type { LinkedItem, PointTool } from './controllers/usePointController';

/** 个人库地图：独立的站位 / 落点与新增页工具（数据库未升级时为空对象） */
export type PointMapProps = {
  skillLinks?: BaseLineup[];
  skillPoints?: LineupPoint[];
  points?: LineupPoint[];
  focusedPointId?: string | null;
  onFocusPoint?: (id: string | null) => void;
  pointTool?: PointTool | null;
  linkSourceId?: string | null;
  onMapPlace?: (pos: LineupPosition) => void;
  onPointClick?: (id: string) => void;
  onPointMove?: (id: string, pos: LineupPosition) => void;
  /** 新增页：在站位/落点标记上右键「删除该点位」 */
  onRequestDeletePoint?: (id: string) => void;
  standColors?: Record<string, string>;
};

/** 新增页的“放站位 / 放落点 / 连线”工具 */
export type PointToolProps = {
  enabled: boolean;
  /** 数据库还没有执行站位/落点升级脚本 */
  needsUpgrade: boolean;
  tool: PointTool | null;
  setTool: (tool: PointTool | null) => void;
  linkSource: LineupPoint | null;
  cancelLinkSource: () => void;
  /** 左侧已选好技能（放落点需要） */
  abilityReady: boolean;
};

/** 地图上点中站位 / 落点后显示的详情面板 */
export type PointPanelProps = {
  point: LineupPoint;
  items: LinkedItem[];
  canEdit: boolean;
  onClose: () => void;
  onOpenLink: (lineupId: string) => void;
  onEditPoint: () => void;
  onDeletePoint: () => void;
  onLinkFrom: () => void;
  onEditLink: (lineup: BaseLineup) => void;
  onDeleteLink: (lineup: BaseLineup) => void;
  onViewImage: (img: LightboxImage) => void;
  onFocusPoint: (id: string) => void;
  standColors: Record<string, string>;
};

type LeftProps = {
  activeTab: ActiveTab;
  selectedMap: MapOption | null;
  setSelectedMap: (map: MapOption | null) => void; // 说明：用于移动端地图选择。
  maps: MapOption[]; // 说明：移动端地图列表。
  setIsMapModalOpen: (v: boolean) => void;
  selectedSide: 'all' | 'attack' | 'defense';
  setSelectedSide: React.Dispatch<React.SetStateAction<'all' | 'attack' | 'defense'>>;
  selectedAgent: AgentOption | null;
  setSelectedAgent: (v: AgentOption | null) => void;
  agents: AgentOption[];
  agentCounts: Record<string, number>;
  selectedAbilityIndex: number | null;
  setSelectedAbilityIndex: (v: number | null) => void;
  setIsPreviewModalOpen: (v: boolean) => void;
  getMapDisplayName: (name: string) => string;
  openChangelog: () => void;
  onReset?: () => void;
};

type MapProps = {
  activeTab: ActiveTab;
  mapIcon: string | null;
  mapCover: string | null;
  lineups: BaseLineup[];
  selectedLineupId: string | null;
  onLineupSelect: (id: string | null) => void;
  newLineupData: NewLineupForm;
  setNewLineupData: (fn: (prev: NewLineupForm) => NewLineupForm) => void;
  placingType: 'agent' | 'skill' | null;
  setPlacingType: React.Dispatch<React.SetStateAction<'agent' | 'skill' | null>>;
  selectedAgent: AgentOption | null;
  selectedAbilityIndex: number | null;
  /** 移动端「按技能筛选」中未勾选的技能下标（由控制器统一持有，地图与列表共用） */
  hiddenAbilityIndices: Set<number>;
  setHiddenAbilityIndices: React.Dispatch<React.SetStateAction<Set<number>>>;
  onViewLineup: (id: string) => void;
  isFlipped: boolean;
  snapLineups: BaseLineup[];
  onCreateFromPoint: (kind: 'stand' | 'land', pos: { lat: number; lng: number }, lineupIds: string[]) => void;
  pointMap: PointMapProps;
  /** 首屏数据还没到位时显示骨架屏（布局与真实卡片同尺寸，避免跳动） */
  isLoading: boolean;
};

type QuickActionsProps = {
  isOpen: boolean;
  onToggle: () => void;
  onImageBedConfig: () => void;
  onAdvancedSettings: () => void;
  onPngSettings?: () => void;
  onChangePassword: () => void;
  onClearLineups: () => void;
  onSyncToShared?: () => void;
  onPendingSubmissions?: () => void;
  onBatchDownload?: () => void;
  onProfile?: () => void;
  isAdmin?: boolean;
  pendingTransfers: number;
  canBatchDownload?: boolean;
};

type RightProps = {
  activeTab: ActiveTab;
  handleTabSwitch: (tab: ActiveTab) => void;
  selectedSide: 'all' | 'attack' | 'defense';
  setSelectedSide: React.Dispatch<React.SetStateAction<'all' | 'attack' | 'defense'>>;
  placingType: 'agent' | 'skill' | null;
  togglePlacingType: (type: 'agent' | 'skill') => void;
  newLineupData: NewLineupForm;
  handleOpenEditor: () => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  filteredLineups: BaseLineup[];
  selectedLineupId: string | null;
  handleViewLineup: (id: string) => void;
  handleDownload: (id: string, e?: React.MouseEvent) => void;
  handleRequestDelete: (id: string, e?: React.MouseEvent) => void;
  handleClearAll: () => void;
  getMapDisplayName: (name: string) => string;
  onOpenImportModal: () => void;
  userId: string | null;
  pinnedLineupIds: string[];
  onTogglePinLineup: (id: string) => void;
  pinnedLimit: number;
  onSubmitLineup?: (lineupId: string) => void;
  isAdmin?: boolean;
  pointTools: PointToolProps;
};

type Props = {
  activeTab: ActiveTab;
  clearSelection: () => void;
  pointPanel: PointPanelProps | null;
  left: LeftProps;
  map: MapProps;
  quickActions: QuickActionsProps;
  right: RightProps;
  hideSharedButton?: boolean;
  hideAuthorLinks?: boolean;
  user: User | null;
  onSignOut: () => void;
  onOpenProfile: () => void;
  userAvatarUrl?: string | null;
};

const MainView: React.FC<Props> = ({ activeTab, clearSelection, pointPanel, left, map, quickActions, right, hideSharedButton, hideAuthorLinks, user, onSignOut, onOpenProfile, userAvatarUrl }) => {
  const { isMobile, isTabletLandscape, isIPad, isPortrait } = useDeviceMode();
  const isPadPortrait = isMobile && isIPad && isPortrait;
  const isTabletHybrid = isTabletLandscape || isPadPortrait;
  const isAndroidMobile = isMobile && !isPadPortrait;
  const isDesktop = !isMobile && !isTabletLandscape;
  const [skillsOpen, setSkillsOpen] = useState(false);
  useEffect(() => { if (activeTab !== 'view') setSkillsOpen(false); }, [activeTab]);
  const [isMobileAgentPickerOpen, setIsMobileAgentPickerOpen] = useState(false);
  const [isMobileMapPickerOpen, setIsMobileMapPickerOpen] = useState(false);
  const [isMobileLineupListOpen, setIsMobileLineupListOpen] = useState(false);
  const [isTabletRightPanelOpen, setIsTabletRightPanelOpen] = useState(false);

  // 说明：移动端「按技能筛选」的取消勾选状态由控制器持有（地图点位与列表共用同一份），
  // 原来放在组件内会导致只过滤列表、地图上的落点/连线纹丝不动。
  const disabledAbilities = map.hiddenAbilityIndices;
  const setDisabledAbilities = map.setHiddenAbilityIndices;

  useEffect(() => {
    if (!isTabletHybrid) {
      setIsTabletRightPanelOpen(false);
    }
  }, [isTabletHybrid]);

  useEffect(() => {
    if (isTabletHybrid && activeTab === 'create') {
      right.handleTabSwitch('view');
    }
  }, [isTabletHybrid, activeTab, right.handleTabSwitch]);

  // 移动端：根据 disabledAbilities 过滤点位
  const filteredMapLineups = useMemo(() => {
    if (!isMobile || disabledAbilities.size === 0) {
      return map.lineups;
    }
    return map.lineups.filter(
      l => l.abilityIndex === null || l.abilityIndex === undefined || !disabledAbilities.has(l.abilityIndex)
    );
  }, [isMobile, disabledAbilities, map.lineups]);

  const sharedLibraryUrl = (window as any).__ENV__?.VITE_SHARED_LIBRARY_URL
    || import.meta.env.VITE_SHARED_LIBRARY_URL
    || '/';

  const deployPlatform = (window as any).__ENV__?.VITE_DEPLOY_PLATFORM
    || import.meta.env.VITE_DEPLOY_PLATFORM;
  const sideSwitchContainerClass = 'flex items-center justify-center gap-0 p-2 w-[166px] h-[54px] bg-black/70 backdrop-blur-[4px] rounded-[12px] border border-white/15 box-border';
  const sideSwitchButtonBaseClass = 'flex items-center justify-center w-[74px] h-[36px] rounded-[8px] text-[14px] font-bold leading-none text-center px-0 transition-all duration-200';

  return (
    <div className="flex h-screen w-screen bg-[#0f1923] text-white overflow-hidden">
      {!isMobile && (
        <LeftPanel
          activeTab={left.activeTab}
          selectedMap={left.selectedMap}
          setIsMapModalOpen={left.setIsMapModalOpen}
          selectedSide={left.selectedSide}
          setSelectedSide={(val) => left.setSelectedSide(val as 'all' | 'attack' | 'defense')}
          selectedAgent={left.selectedAgent}
          setSelectedAgent={left.setSelectedAgent}
          agents={left.agents}
          agentCounts={left.agentCounts}
          selectedAbilityIndex={left.selectedAbilityIndex}
          setSelectedAbilityIndex={left.setSelectedAbilityIndex}
          setIsPreviewModalOpen={left.setIsPreviewModalOpen}
          getMapDisplayName={left.getMapDisplayName}
          openChangelog={left.openChangelog}
          onReset={left.onReset}
          layoutMode={isTabletLandscape ? 'tablet-compact' : 'desktop'}
        />
      )}

      {skillsOpen && activeTab === 'view' ? (
        <SkillMap
          key={JSON.stringify({map: left.selectedMap?.displayName ?? '', agent: left.selectedAgent?.displayName, side: left.selectedSide})}
          scope={{map: left.selectedMap?.displayName ?? '', agent: left.selectedAgent?.displayName, side: left.selectedSide}}
          links={map.pointMap.skillLinks ?? map.lineups}
          points={map.pointMap.skillPoints}
          move={map.pointMap.onPointMove}
          exit={() => setSkillsOpen(false)}
        >
          <a href="/board.html" target="_blank" rel="noopener noreferrer" className="px-2 text-sm text-teal-300">战术板 ↗</a>
          {isMobile && <>
            <button onClick={() => setIsMobileMapPickerOpen(true)}>{left.getMapDisplayName(left.selectedMap?.displayName || '') || '地图'}</button>
            <button onClick={() => setIsMobileAgentPickerOpen(true)}>{left.selectedAgent?.displayName || '全部英雄'}</button>
          </>}
          <select aria-label="攻防" value={left.selectedSide} onChange={e => left.setSelectedSide(e.target.value as 'all' | 'attack' | 'defense')}>
            <option value="all">全部攻防</option><option value="attack">进攻</option><option value="defense">防守</option>
          </select>
        </SkillMap>
      ) : (<>
      <div className="flex-1 relative bg-[#0f1923] z-0 border-l border-r border-white/10">
        {activeTab === 'view' && left.selectedMap && (
          <div className="sm-entry">
            <button type="button" aria-pressed="true">点位地图</button>
            <button type="button" onClick={() => {
              clearSelection();
              setIsTabletRightPanelOpen(false);
              setSkillsOpen(true);
            }}>技能地图</button>
          </div>
        )}
        <LeafletMap
          mapIcon={map.mapIcon}
          mapCover={map.mapCover}
          disableFitBoundsAnimation={true}
          activeTab={map.activeTab}
          lineups={filteredMapLineups}
          selectedLineupId={map.selectedLineupId}
          onLineupSelect={(id) => {
            map.onLineupSelect(id);
            if (isTabletHybrid && id === null) {
              setIsTabletRightPanelOpen(false);
            }
          }}
          newLineupData={map.newLineupData}
          setNewLineupData={map.setNewLineupData}
          placingType={map.placingType}
          setPlacingType={(val) => map.setPlacingType(val as 'agent' | 'skill' | null)}
          selectedAgent={map.selectedAgent}
          selectedAbilityIndex={map.selectedAbilityIndex}
          onViewLineup={(id) => {
            map.onViewLineup(id);
            if (isTabletHybrid) {
              setIsTabletRightPanelOpen(false);
            }
          }}
          isFlipped={map.isFlipped}
          showErrorMarking={true}
          snapLineups={map.snapLineups}
          onCreateFromPoint={isDesktop && right.userId ? map.onCreateFromPoint : undefined}
          {...map.pointMap}
          focusBottomInset={pointPanel && !isDesktop ? Math.round(window.innerHeight * 0.46) : 0}
        />

        {map.isLoading && (
          <div className="absolute inset-0 z-20 pointer-events-none" aria-busy="true" aria-label="正在加载点位">
            <div className="absolute right-0 top-0 bottom-0 w-[360px] max-w-[42%] border-l border-white/10 bg-[#151a20] p-3 space-y-3">
              <div className="h-9 rounded-lg bg-white/10 animate-pulse" />
              <div className="h-9 rounded-lg bg-white/5 animate-pulse" />
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg bg-white/5 p-2 animate-pulse">
                  <div className="h-14 w-14 rounded-md bg-white/10 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-2/3 rounded bg-white/10" />
                    <div className="h-3 w-1/3 rounded bg-white/5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 手机 / 平板：点中站位或落点后，详情从底部弹出（只看不改，编辑请用电脑） */}
        {pointPanel && !isDesktop && activeTab === 'view' && (
          <div className="absolute inset-x-0 bottom-0 z-30 rounded-t-2xl bg-[#1f2326]/95 backdrop-blur-md border-t border-white/10 shadow-2xl">
            <PointDetailPanel variant="sheet" {...pointPanel} canEdit={false} />
          </div>
        )}

        {!isAndroidMobile && (
          <QuickActions
            isOpen={quickActions.isOpen}
            onToggle={quickActions.onToggle}
            onImageBedConfig={quickActions.onImageBedConfig}
            onAdvancedSettings={quickActions.onAdvancedSettings}
            onPngSettings={quickActions.onPngSettings}
            onChangePassword={quickActions.onChangePassword}
            onClearLineups={quickActions.onClearLineups}
            onSyncToShared={quickActions.onSyncToShared}
            onPendingSubmissions={quickActions.onPendingSubmissions}
            onBatchDownload={quickActions.onBatchDownload}
            onProfile={quickActions.onProfile}
            isAdmin={quickActions.isAdmin}
            pendingTransfers={quickActions.pendingTransfers}
            canBatchDownload={quickActions.canBatchDownload}
            mode={isTabletHybrid ? 'pad' : 'default'}
            sizeMode={isPadPortrait ? 'pad' : 'default'}
          />
        )}

        {!isMobile && (
          <>
            <div className={`absolute z-10 flex items-center ${isTabletLandscape ? 'top-2 left-2 gap-2 origin-top-left scale-[0.86]' : 'top-3 left-3 gap-3'}`}>
              <LibrarySwitchButton currentLibrary="personal" hideSharedButton={hideSharedButton} />
              <CompactUserCard
                user={user}
                onSignOut={onSignOut}
                onRequestLogin={onOpenProfile}
              />
            </div>
            {!hideAuthorLinks && !isTabletLandscape && (
              <div className={`absolute z-10 ${isTabletLandscape ? 'top-2 right-2 origin-top-right scale-[0.86]' : 'top-3 right-3'}`}>
                <AuthorLinksBar />
              </div>
            )}
            {isTabletLandscape && (
              <div className="absolute top-2 right-2 z-20 origin-top-right scale-[0.86] flex items-center gap-2">
                <div className={sideSwitchContainerClass}>
                  <button
                    onClick={() => left.setSelectedSide('attack')}
                    className={`${sideSwitchButtonBaseClass} ${left.selectedSide === 'attack'
                      ? 'bg-[#ff4655] text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    进攻
                  </button>
                  <button
                    onClick={() => left.setSelectedSide('defense')}
                    className={`${sideSwitchButtonBaseClass} ${left.selectedSide === 'defense'
                      ? 'bg-emerald-500 text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    防守
                  </button>
                </div>
                <div className="flex bg-black/60 backdrop-blur-sm rounded-xl border border-white/10 p-2.5">
                  <button
                    onClick={() => setIsTabletRightPanelOpen((v) => !v)}
                    className="w-9 h-9 rounded-lg transition-all text-gray-200 hover:text-white hover:bg-white/10 flex items-center justify-center"
                    title="点位列表"
                  >
                    <Icon name="List" size={22} className="text-white" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {isAndroidMobile && (
          <>
            {/* 第一行：顶部 Tab 栏 */}
            <div className="absolute top-0 left-0 right-0 z-20 h-14 bg-[#1a1a1a]/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-4">
              {/* 左侧：Logo */}
              <a href="/" className="flex items-center gap-2">
                <img src="/logo.svg" alt="ValPoint" className="w-6 h-6" />
                <span className="text-white font-bold">ValPoint <small className="text-xs text-teal-300">v2.0</small></span>
              </a>
              {/* 右侧：GitHub & Wiki */}
              <div className="flex items-center gap-4">
                {deployPlatform && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-gray-400 border border-white/5">
                    {deployPlatform}
                  </span>
                )}
                <a
                  href="https://github.com/xiongaox/ValPoint"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                  title="GitHub"
                >
                  <Icon name="Github" size={20} />
                </a>
                <a
                  href="/wiki/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors"
                  title="Wiki 文档"
                >
                  <Icon name="BookOpen" size={20} />
                </a>
              </div>
            </div>

            {/* 第二行：个人库/共享库 + 用户信息（原有内容下移） */}
            <div className="absolute top-16 left-3 z-10">
              <div className="flex bg-black/60 backdrop-blur-sm rounded-xl border border-white/10 p-1.5">
                <div className="px-2 h-[32px] flex items-center justify-center rounded-lg text-sm font-medium bg-[#ff4655] text-white">
                  个人库
                </div>
                <a
                  href={sharedLibraryUrl || '#'}
                  className="px-2 h-[32px] flex items-center justify-center rounded-lg text-sm font-medium transition-all text-gray-400 hover:text-white"
                >
                  共享库
                </a>
                  <a href="/board.html" target="_blank" rel="noopener noreferrer" className="px-2 h-[32px] flex items-center text-sm text-teal-300">战术板</a>
              </div>
            </div>

            <div className="absolute top-16 right-3 z-10 flex items-center gap-2">
              {/* 用户信息 */}
              <div className="flex bg-black/60 backdrop-blur-sm rounded-xl border border-white/10 p-1.5 items-center gap-2">
                <button
                  onClick={onOpenProfile}
                  className="w-[32px] h-[32px] flex items-center justify-center rounded-lg overflow-hidden hover:bg-white/10 transition-colors"
                  title="个人中心"
                >
                  <UserAvatar email={user?.email || ''} size={32} bordered={false} avatarUrl={userAvatarUrl} />
                </button>
                <button
                  onClick={onSignOut}
                  className="px-5 h-[32px] bg-[#ff4655] rounded-lg text-white text-sm font-medium hover:bg-[#ff5b6b] transition-colors"
                  title="退出登录"
                >
                  退出
                </button>
              </div>
              {/* 点位列表 */}
              <button
                onClick={() => setIsMobileLineupListOpen(true)}
                className="w-[46px] h-[46px] flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl border border-white/10"
                title="点位列表"
              >
                <Icon name="List" size={20} className="text-white" />
              </button>
            </div>

            <div className="absolute bottom-8 left-3 right-3 z-10 flex items-center justify-between gap-2">
              <button
                onClick={() => setIsMobileMapPickerOpen(true)}
                className="flex items-center gap-2 px-3 h-[46px] bg-black/60 backdrop-blur-sm rounded-xl border border-white/10"
              >
                <Icon name="Map" size={18} className="text-[#ff4655]" />
                <span className="text-white text-sm font-medium max-w-[70px] truncate">{left.getMapDisplayName(left.selectedMap?.displayName || '') || '地图'}</span>
              </button>

              <div className="flex bg-black/60 backdrop-blur-sm rounded-xl border border-white/10 p-1.5">
                <button
                  onClick={() => left.setSelectedSide('attack')}
                  className={`px-3 h-[32px] rounded-lg text-sm font-medium whitespace-nowrap transition-all ${left.selectedSide === 'attack'
                    ? 'bg-[#ff4655] text-white'
                    : 'text-gray-400'
                    }`}
                >
                  进攻
                </button>
                <button
                  onClick={() => left.setSelectedSide('defense')}
                  className={`px-4 h-[32px] rounded-lg text-sm font-medium whitespace-nowrap transition-all ${left.selectedSide === 'defense'
                    ? 'bg-emerald-500 text-white'
                    : 'text-gray-400'
                    }`}
                >
                  防守
                </button>
              </div>

              <div className="flex bg-black/60 backdrop-blur-sm rounded-xl border border-white/10 p-1.5">
                <button
                  onClick={() => setIsMobileAgentPickerOpen(true)}
                  className="flex items-center gap-2 px-1 h-[32px] rounded-lg"
                >
                  <img
                    src={left.selectedAgent?.displayIcon || `/agents/${left.selectedAgent?.displayName || 'default'}.webp`}
                    alt=""
                    className="w-7 h-7 rounded-lg object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/agents/default.webp';
                    }}
                  />
                  <span className="text-white text-sm font-medium max-w-[60px] truncate">{left.selectedAgent?.displayName || '角色'}</span>
                </button>
              </div>
            </div>

            {left.selectedAgent && (
              <div className="absolute top-32 right-3.5 z-10 flex flex-col gap-4">
                {getAbilityList(left.selectedAgent).map((ability: any, idx: number) => {
                  const iconUrl = getAbilityIcon(left.selectedAgent!, idx);
                  const isDisabled = disabledAbilities.has(idx);
                  const isSelected = !isDisabled; // 说明：选中表示未禁用。
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setDisabledAbilities(prev => {
                          const next = new Set(prev);
                          if (next.has(idx)) {
                            next.delete(idx);
                          } else {
                            next.add(idx);
                          }
                          return next;
                        });
                      }}
                      className={`w-10 h-10 rounded-xl border-2 backdrop-blur-sm transition-all flex items-center justify-center ${isSelected
                        ? 'bg-[#ff4655] border-[#ff4655] shadow-lg shadow-red-500/30'
                        : 'bg-black/40 border-white/10 opacity-50'
                        }`}
                      title={ability.displayName || `技能${idx + 1}`}
                    >
                      {iconUrl ? (
                        <img
                          src={iconUrl}
                          alt=""
                          className={`w-6 h-6 object-contain ${isSelected ? 'brightness-0 invert' : ''}`}
                        />
                      ) : (
                        <span className="text-white text-sm font-bold">{idx + 1}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {isPadPortrait && (
          <>
            <PadPortraitSidebar
              selectedMap={left.selectedMap}
              selectedAgent={left.selectedAgent}
              agents={left.agents}
              agentCounts={left.agentCounts}
              getMapDisplayName={left.getMapDisplayName}
              onMapClick={() => left.setIsMapModalOpen(true)}
              onSelectAgent={(agent) => {
                left.setSelectedAgent(agent);
                left.setSelectedSide('attack');
              }}
            />

            <div className="absolute top-2 left-[74px] z-20 origin-top-left scale-[0.9] flex items-center gap-2">
              <LibrarySwitchButton currentLibrary="personal" hideSharedButton={hideSharedButton} />
              <CompactUserCard
                user={user}
                onSignOut={onSignOut}
                onRequestLogin={onOpenProfile}
              />
            </div>
            <div className="absolute top-2 right-2 z-20 origin-top-right scale-[0.9]">
              <div className="flex items-start gap-2">
                <div className={sideSwitchContainerClass}>
                  <button
                    onClick={() => left.setSelectedSide('attack')}
                    className={`${sideSwitchButtonBaseClass} ${left.selectedSide === 'attack'
                      ? 'bg-[#ff4655] text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    进攻
                  </button>
                  <button
                    onClick={() => left.setSelectedSide('defense')}
                    className={`${sideSwitchButtonBaseClass} ${left.selectedSide === 'defense'
                      ? 'bg-emerald-500 text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                  >
                    防守
                  </button>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="flex bg-black/60 backdrop-blur-sm rounded-xl border border-white/10 p-2.5">
                    <button
                      onClick={() => setIsTabletRightPanelOpen((v) => !v)}
                      className="w-9 h-9 rounded-lg transition-all text-gray-200 hover:text-white hover:bg-white/10 flex items-center justify-center"
                      title="点位列表"
                    >
                    <Icon name="List" size={22} className="text-white" />
                  </button>
                </div>

                  {left.selectedAgent && (
                    <div className="flex flex-col gap-4">
                      {getAbilityList(left.selectedAgent).map((ability: any, idx: number) => {
                        const iconUrl = getAbilityIcon(left.selectedAgent!, idx);
                        const isDisabled = disabledAbilities.has(idx);
                        const isSelected = !isDisabled;
                        return (
                          <button
                            key={idx}
                            onClick={() => {
                              setDisabledAbilities(prev => {
                                const next = new Set(prev);
                                if (next.has(idx)) {
                                  next.delete(idx);
                                } else {
                                  next.add(idx);
                                }
                                return next;
                              });
                            }}
                            className={`w-[56px] h-[56px] rounded-xl border transition-all flex items-center justify-center ${isSelected
                              ? 'bg-[#ff4655] border-[#ff4655] shadow-lg shadow-red-500/30'
                              : 'bg-black/40 border-white/10 opacity-50'
                              }`}
                            title={ability.displayName || `技能${idx + 1}`}
                          >
                            {iconUrl ? (
                              <img
                                src={iconUrl}
                                alt=""
                                className={`w-8 h-8 object-contain ${isSelected ? 'brightness-0 invert' : ''}`}
                              />
                            ) : (
                              <span className="text-white text-sm font-bold">{idx + 1}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ICP 备案信息（桌面端与 iPad 竖屏，通过环境变量配置） */}
        {(!isMobile || isPadPortrait) && <ICPFooter />}

        {isTabletHybrid && (
          <>
            {isTabletRightPanelOpen && (
              <button
                onClick={() => setIsTabletRightPanelOpen(false)}
                className="absolute inset-0 z-30 bg-black/35"
                aria-label="关闭点位抽屉"
              />
            )}
            <div className={`tablet-drawer-panel absolute top-0 right-0 bottom-0 z-40 transition-transform duration-300 ease-out ${isTabletRightPanelOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'}`}>
              <RightPanel
                activeTab={right.activeTab}
                handleTabSwitch={(tab) => right.handleTabSwitch(tab as ActiveTab)}
                selectedSide={right.selectedSide}
                setSelectedSide={(val) => right.setSelectedSide(val as 'all' | 'attack' | 'defense')}
                placingType={right.placingType}
                togglePlacingType={(type) => right.togglePlacingType(type as 'agent' | 'skill')}
                newLineupData={right.newLineupData}
                handleOpenEditor={right.handleOpenEditor}
                searchQuery={right.searchQuery}
                setSearchQuery={right.setSearchQuery}
                filteredLineups={right.filteredLineups}
                selectedLineupId={right.selectedLineupId}
                handleViewLineup={(id) => {
                  right.handleViewLineup(id);
                  setIsTabletRightPanelOpen(false);
                }}
                handleDownload={right.handleDownload}
                handleRequestDelete={right.handleRequestDelete}
                handleClearAll={right.handleClearAll}
                getMapDisplayName={right.getMapDisplayName}
                onOpenImportModal={right.onOpenImportModal}
                userId={right.userId}
                pinnedLineupIds={right.pinnedLineupIds}
                onTogglePinLineup={right.onTogglePinLineup}
                pinnedLimit={right.pinnedLimit}
                onSubmitLineup={right.onSubmitLineup}
                isAdmin={right.isAdmin}
                layoutMode="tablet-drawer"
              />
            </div>
          </>
        )}
      </div>

      {isDesktop && (
        <RightPanel
          detailPanel={pointPanel && activeTab === 'view' ? <PointDetailPanel variant="panel" {...pointPanel} /> : null}
          pointTools={right.pointTools}
          activeTab={right.activeTab}
          handleTabSwitch={(tab) => right.handleTabSwitch(tab as ActiveTab)}
          selectedSide={right.selectedSide}
          setSelectedSide={(val) => right.setSelectedSide(val as 'all' | 'attack' | 'defense')}
          placingType={right.placingType}
          togglePlacingType={(type) => right.togglePlacingType(type as 'agent' | 'skill')}
          newLineupData={right.newLineupData}
          handleOpenEditor={right.handleOpenEditor}
          searchQuery={right.searchQuery}
          setSearchQuery={right.setSearchQuery}
          filteredLineups={right.filteredLineups}
          selectedLineupId={right.selectedLineupId}
          handleViewLineup={right.handleViewLineup}
          handleDownload={right.handleDownload}
          handleRequestDelete={right.handleRequestDelete}
          handleClearAll={right.handleClearAll}
          getMapDisplayName={right.getMapDisplayName}
          onOpenImportModal={right.onOpenImportModal}
          userId={right.userId}
          pinnedLineupIds={right.pinnedLineupIds}
          onTogglePinLineup={right.onTogglePinLineup}
          pinnedLimit={right.pinnedLimit}
          onSubmitLineup={right.onSubmitLineup}
          isAdmin={right.isAdmin}
        />
      )}

      </>)}
      <MobileAgentPicker
        isOpen={isMobileAgentPickerOpen}
        onClose={() => setIsMobileAgentPickerOpen(false)}
        agents={left.agents}
        selectedAgent={left.selectedAgent}
        onSelect={(agent) => {
          left.setSelectedAgent(agent);
          if (agent) {
            left.setSelectedSide('attack');
          }
        }}
        agentCounts={left.agentCounts}
      />

      <MobileMapPicker
        isOpen={isMobileMapPickerOpen}
        onClose={() => setIsMobileMapPickerOpen(false)}
        maps={left.maps}
        selectedMap={left.selectedMap}
        onSelect={left.setSelectedMap}
      />

      <MobileLineupList
        isOpen={isMobileLineupListOpen}
        onClose={() => setIsMobileLineupListOpen(false)}
        lineups={right.filteredLineups}
        selectedLineupId={right.selectedLineupId}
        onSelectLineup={(id) => right.handleViewLineup(id)}
        pinnedLineupIds={right.pinnedLineupIds}
        onTogglePin={right.onTogglePinLineup}
      />
    </div>
  );
};

export default MainView;
