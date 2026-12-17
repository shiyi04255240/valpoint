/**
 * useAppController - 点位应用控制器
 *
 * 职责：
 * - 封装点位应用控制器相关的状态与副作用。
 * - 对外提供稳定的接口与回调。
 * - 处理订阅、清理或缓存等生命周期细节。
 */

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useEmailAuth } from '../../hooks/useEmailAuth';
import { useLineups } from '../../hooks/useLineups';
import { useLineupActions } from '../../hooks/useLineupActions';
import { useValorantData } from '../../hooks/useValorantData';
import { useLineupFiltering } from '../../hooks/useLineupFiltering';
import { useModalState } from '../../hooks/useModalState';
import { usePinnedLineups } from '../../hooks/usePinnedLineups';
import { useLineupDownload } from '../../hooks/useLineupDownload';
import { AgentOption, BaseLineup, LibraryMode, SharedLineup, MapOption, LineupPosition } from '../../types/lineup';
import { ImageBedConfig } from '../../types/imageBed';
import { createEmptyLineup, fillFormFromPoint } from './lineupHelpers';
import { useMapInfo } from './controllers/useMapInfo';
import { useActionMenu } from './controllers/useActionMenu';
import { useAppLifecycle } from './controllers/useAppLifecycle';
import { useEditorController } from './controllers/useEditorController';
import { useDeletionController } from './controllers/useDeletionController';
import { useShareController } from './controllers/useShareController';
import { useViewController } from './controllers/useViewController';
import { buildMainViewProps } from './controllers/useMainViewProps';
import { buildModalProps } from './controllers/useModalProps';
import { buildUiProps } from './controllers/useUiProps';
import { useAppState } from './controllers/useAppState';
import { usePointController } from './controllers/usePointController';
import { assignStandColors, selectPointsForCreate, selectPointsForView } from '../../utils/lineupGraph';
import { useUserProfile } from '../../hooks/useUserProfile';
import { supabase } from '../../supabaseClient';

const DEFAULT_PINNED_COUNT = 8;

export function useAppController() {
  const {
    activeTab,
    setActiveTab,
    selectedSide,
    setSelectedSide,
    selectedAbilityIndex,
    setSelectedAbilityIndex,
    searchQuery,
    setSearchQuery,
    selectedLineupId,
    setSelectedLineupId,
    viewingLineup,
    setViewingLineup,
    editingLineupId,
    setEditingLineupId,
    newLineupData,
    setNewLineupData,
    placingType,
    setPlacingType,
  } = useAppState();

  // 说明：移动端「按技能筛选」是多选（取消勾选即隐藏该技能的点位），这里集中保存，
  // 让地图点位与列表走同一份筛选条件；桌面端为单选 selectedAbilityIndex，此集合恒为空。
  const [hiddenAbilityIndices, setHiddenAbilityIndices] = useState<Set<number>>(() => new Set());

  const { maps, agents, selectedMap, setSelectedMap, selectedAgent, setSelectedAgent } = useValorantData();

  // 图片暂存上传（保存时统一传图床）需要读当前图床配置；useActionMenu 在本函数靠后声明，先用 ref 兜住
  const imageBedConfigRef = useRef<ImageBedConfig | null>(null);
  const modal = useModalState();
  const { mapNameZhToEn, getMapDisplayName, getMapEnglishName, getMapUrl, getMapCoverUrl } = useMapInfo({
    selectedMap,
    selectedSide,
  });

  // URL State Initialization & Sync
  const [hasInitializedMap, setHasInitializedMap] = useState(false);
  const [hasInitializedAgent, setHasInitializedAgent] = useState(false);

  // 1. Initialize Map from URL
  useEffect(() => {
    if (maps.length > 0 && !hasInitializedMap) {
      const params = new URLSearchParams(window.location.search);
      const mapName = params.get('map');
      if (mapName) {
        const targetMap = maps.find(m => m.displayName === mapName);
        if (targetMap) setSelectedMap(targetMap);
      } else {
        // Default to first map if not set? 
        // useValorantData might already default to first map.
        // If generic default is applied, we don't need to force it unless we want strict URL sync.
      }
      setHasInitializedMap(true);
    }
  }, [maps, hasInitializedMap, setSelectedMap]);

  // 2. Initialize Agent from URL
  useEffect(() => {
    if (agents.length > 0 && !hasInitializedAgent) {
      const params = new URLSearchParams(window.location.search);
      const agentName = params.get('agent');
      if (agentName) {
        const targetAgent = agents.find(a => a.displayName === agentName);
        if (targetAgent) setSelectedAgent(targetAgent);
      }
      setHasInitializedAgent(true);
    }
  }, [agents, hasInitializedAgent, setSelectedAgent]);

  // 3. Sync State to URL
  useEffect(() => {
    if (!hasInitializedMap || !hasInitializedAgent) return;

    const params = new URLSearchParams(window.location.search);
    let changed = false;

    if (selectedMap && params.get('map') !== selectedMap.displayName) {
      params.set('map', selectedMap.displayName);
      changed = true;
    }

    if (selectedAgent && params.get('agent') !== selectedAgent.displayName) {
      params.set('agent', selectedAgent.displayName);
      changed = true;
    }

    if (selectedLineupId && params.get('lineup') !== selectedLineupId) {
      params.set('lineup', selectedLineupId);
      changed = true;
    } else if (!selectedLineupId && params.has('lineup')) {
      params.delete('lineup');
      changed = true;
    }

    if (changed) {
      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, '', newUrl);
    }
  }, [selectedMap, selectedAgent, selectedLineupId, hasInitializedMap, hasInitializedAgent]);

  const { user, signOut } = useEmailAuth();
  const userId = user?.id || null;
  const { profile, isLoading: profileLoading } = useUserProfile();



  const [isProfileModalOpen, setIsProfileModalOpen] = React.useState(false);
  const userMode = 'login' as const;
  const isGuest = false;
  const isAuthModalOpen = false;
  const setIsAuthModalOpen = () => { };
  const pendingUserId = '';
  const setPendingUserId = () => { };
  const customUserIdInput = user?.user_metadata?.custom_id || '';
  const setCustomUserIdInput = () => { };
  const passwordInput = '';
  const setPasswordInput = () => { };
  const isAuthLoading = false;
  const targetUserId = userId || '';
  const handleApplyCustomUserId = () => { };
  const handleResetUserId = () => { };
  const handleConfirmUserAuth = async () => { };
  const { lineups, setLineups, fetchLineups, points, setPoints, pointsSupported, isLoading } = useLineups(mapNameZhToEn);

  // Restore Lineup from URL (Deep Link)
  const hasRestoredLineup = React.useRef(false);
  const initialLineupId = React.useRef<string | null>(new URLSearchParams(window.location.search).get('lineup'));

  useEffect(() => {
    if (lineups.length > 0 && initialLineupId.current && !hasRestoredLineup.current && !selectedLineupId) {
      const target = lineups.find(l => l.id === initialLineupId.current);
      if (target) {
        setSelectedLineupId(target.id);
        setViewingLineup(target);
        hasRestoredLineup.current = true;
      }
    }
  }, [lineups, selectedLineupId, setSelectedLineupId, setViewingLineup]);
  const { pinnedLineupIds, togglePinnedLineup, orderedLineups } = usePinnedLineups({
    userId,
    lineups,
  });
  const { handleDownload } = useLineupDownload({
    lineups: orderedLineups,
    setAlertMessage: modal.setAlertMessage,
  });
  const { saveNewLineup, updateLineup, deleteLineup, clearLineups, clearLineupsByAgent } = useLineupActions();
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [returnUrl, setReturnUrl] = useState<string | null>(null);

  const { agentCounts, filteredLineups, isFlipped, mapLineups, allMapLineups } = useLineupFiltering({
    lineups: orderedLineups,
    selectedMap,
    selectedAgent,
    selectedSide,
    selectedAbilityIndex,
    searchQuery,
  });

  const handleSelectAgent = useCallback((agent: AgentOption | null) => {
    setSelectedAgent(agent);
    setSelectedSide('all');
  }, [setSelectedAgent, setSelectedSide]);

  const handleSelectMap = useCallback((map: MapOption | null) => {
    setSelectedMap(map);
    setSelectedSide('attack'); // 切换地图时默认选择进攻
    if (map && agents.length > 0) {
      setSelectedAgent(agents[0]);
    } else {
      setSelectedAgent(null);
    }
  }, [agents, setSelectedMap, setSelectedAgent, setSelectedSide]);

  const handleReset = useCallback(() => {
    if (maps.length > 0) setSelectedMap(maps[0]);
    if (agents.length > 0) setSelectedAgent(agents[0]);
    else setSelectedAgent(null);
    setSelectedAbilityIndex(null);
    setSelectedSide('all');
    setSelectedLineupId(null);
    setViewingLineup(null);
    setSearchQuery('');
  }, [maps, agents, setSelectedMap, setSelectedAgent, setSelectedAbilityIndex, setSelectedSide, setSelectedLineupId, setViewingLineup, setSearchQuery]);

  useAppLifecycle({
    userId,
    activeTab,
    setActiveTab,
    fetchLineups,
    setLineups,
    setSelectedLineupId,
    setViewingLineup,
    setEditingLineupId,
    setIsEditorOpen: modal.setIsEditorOpen,
    setPlacingType,
    setNewLineupData,
    setAlertMessage: modal.setAlertMessage,
  });

  const { handleTabSwitch, handlePreviewSubmit } = useViewController({
    isGuest,
    activeTab,
    agents,
    selectedAgent,
    selectedSide,
    setActiveTab,
    setPlacingType,
    setSelectedLineupId,
    setViewingLineup,
    setEditingLineupId,
    setNewLineupData,
    setSelectedSide,
    setSelectedAbilityIndex,
    setSelectedAgent: handleSelectAgent, // 说明：视情使用包装函数，视图控制器通常处理 Tab。
    fetchLineups,
    userId,
    setAlertMessage: modal.setAlertMessage,
    setSelectedMap,
  });

  const { handleOpenEditor, handleEditorClose, handleEditStart, handleEditorSave } = useEditorController({
    isGuest,
    userId,
    userCustomId: profile?.custom_id || null,
    activeTab,
    selectedMap,
    selectedAgent,
    selectedSide,
    selectedAbilityIndex,
    newLineupData,
    setNewLineupData,
    setSelectedSide,
    setSelectedAbilityIndex,
    setActiveTab,
    setPlacingType,
    setIsEditorOpen: modal.setIsEditorOpen,
    setEditingLineupId,
    setSelectedLineupId,
    setViewingLineup,
    setSelectedMap,
    setSelectedAgent: handleSelectAgent,
    maps,
    agents,
    getMapDisplayName,
    setAlertMessage: modal.setAlertMessage,
    fetchLineups,
    saveNewLineup,
    updateLineup,
    editingLineupId,
    lineups,
    imageBedConfigRef,
  });

  // 新增/编辑时，地图上可点选复用的已有站位/落点（同地图、同特工、同攻防）
  const snapLineups = useMemo(() => {
    if (activeTab !== 'create' || !selectedAgent) return [];
    return allMapLineups.filter(
      (l) =>
        l.agentName === selectedAgent.displayName &&
        (selectedSide === 'all' || l.side === selectedSide) &&
        l.id !== editingLineupId,
    );
  }, [activeTab, selectedAgent, selectedSide, allMapLineups, editingLineupId]);

  // 从地图上聚焦的站位（或落点）出发新增点位：这一端直接定好，接着去标注另一端
  const handleCreateFromPoint = useCallback(
    (kind: 'stand' | 'land', pos: LineupPosition, lineupIds: string[]) => {
      const sources = lineupIds
        .map((id) => orderedLineups.find((l) => l.id === id))
        .filter((l): l is BaseLineup => Boolean(l));
      const anchor = sources[0];
      if (!anchor) return;
      handleTabSwitch('create');
      if (selectedAgent?.displayName !== anchor.agentName) {
        const agentObj = agents.find((a) => a.displayName === anchor.agentName);
        if (agentObj) setSelectedAgent(agentObj);
      }
      setSelectedSide(anchor.side);
      if (kind === 'land') setSelectedAbilityIndex(anchor.abilityIndex);
      const posField = kind === 'stand' ? 'agentPos' : 'skillPos';
      setNewLineupData(fillFormFromPoint({ ...createEmptyLineup(), [posField]: { ...pos } }, kind, sources));
      setPlacingType(kind === 'stand' ? 'skill' : 'agent');
    },
    [orderedLineups, handleTabSwitch, selectedAgent, agents, setSelectedAgent, setSelectedSide, setSelectedAbilityIndex, setNewLineupData, setPlacingType],
  );

  // 数据库已执行站位/落点升级脚本时，个人库使用“独立站位 / 落点 + 连线”的新方式
  const pointsReady = pointsSupported === true;
  const pointController = usePointController({
    isGuest,
    userId,
    userCustomId: profile?.custom_id || null,
    activeTab,
    selectedMap,
    selectedAgent,
    selectedSide,
    selectedAbilityIndex,
    agents,
    points,
    setPoints,
    lineups: orderedLineups,
    setLineups,
    mapNameZhToEn,
    fetchLineups,
    setAlertMessage: modal.setAlertMessage,
    handleTabSwitch,
    setSelectedSide,
    setSelectedAgent,
    setSelectedMap,
    setSelectedAbilityIndex,
  });

  const pointScope = useMemo(() => {
    const mapKey = selectedMap?.displayName || '';
    return {
      mapKeys: selectedMap ? [mapKey, mapNameZhToEn[mapKey] || mapKey] : [],
      agentName: selectedAgent?.displayName ?? null,
      side: selectedSide,
      abilityIndex: selectedAbilityIndex,
      hiddenAbilities: hiddenAbilityIndices,
    };
  }, [selectedMap, selectedAgent, selectedSide, selectedAbilityIndex, hiddenAbilityIndices, mapNameZhToEn]);

  // 说明：与技能取消勾选相关的连线也要一起隐藏，否则站位会因为「还有连线」而残留。
  const abilityVisibleLinks = useMemo(() => {
    if (hiddenAbilityIndices.size === 0) return mapLineups;
    return mapLineups.filter(
      (l) => l.abilityIndex === null || l.abilityIndex === undefined || !hiddenAbilityIndices.has(l.abilityIndex),
    );
  }, [mapLineups, hiddenAbilityIndices]);

  const mapPoints = useMemo(() => {
    if (!pointsReady) return undefined;
    return activeTab === 'create'
      ? selectPointsForCreate(points, pointScope)
      : selectPointsForView(points, orderedLineups, abilityVisibleLinks, pointScope);
  }, [pointsReady, activeTab, points, orderedLineups, abilityVisibleLinks, pointScope]);

  const standColors = useMemo(() => assignStandColors(points), [points]);

  const openLineupViewer = (id: string) => {
    setSelectedLineupId(id);
    const lineup = orderedLineups.find((l) => l.id === id);
    if (lineup) setViewingLineup(lineup);
  };

  // 查看详情里的“编辑”：连线走新的编辑方式（站位 / 落点图改动会同步到所有相关连线）
  const handleEditLineup = (lineup: BaseLineup) => {
    if (pointsReady && lineup.standId && lineup.landId) {
      setViewingLineup(null);
      pointController.editLink(lineup);
      return;
    }
    handleEditStart(lineup);
  };

  const canEditPoints = pointsReady && Boolean(userId) && !isGuest;
  const focusedPoint = pointController.focusedPoint;
  const pointPanel = pointsReady && focusedPoint
    ? {
      point: focusedPoint,
      items: pointController.focusedItems,
      canEdit: canEditPoints,
      onClose: () => pointController.setFocusedPointId(null),
      onOpenLink: openLineupViewer,
      onEditPoint: () => pointController.editPoint(focusedPoint),
      onDeletePoint: () => pointController.requestDeletePoint(focusedPoint),
      onLinkFrom: () => pointController.startLinkFrom(focusedPoint),
      onEditLink: (lineup: BaseLineup) => pointController.editLink(lineup),
      onDeleteLink: (lineup: BaseLineup) => pointController.requestDeleteLink(lineup),
      onViewImage: modal.setViewingImage,
      onFocusPoint: pointController.setFocusedPointId,
      standColors,
    }
    : null;

  const editorPoint = pointController.editor && pointController.editor.mode !== 'link' && pointController.editor.editingId
    ? points.find((p) => p.id === pointController.editor?.editingId) || null
    : null;
  const editorLink = pointController.editor?.mode === 'link'
    ? orderedLineups.find((l) => l.id === pointController.editor?.editingId) || null
    : null;
  const editorAgent = editorPoint ? agents.find((a) => a.displayName === editorPoint.agentName) || selectedAgent : selectedAgent;

  const { handleRequestDelete, performDelete, handleClearAll, performClearAll, performClearSelectedAgent } = useDeletionController({
    isGuest,
    userId,
    lineups,
    selectedAgent,
    deleteTargetId: modal.deleteTargetId,
    setDeleteTargetId: modal.setDeleteTargetId,
    setIsClearConfirmOpen: modal.setIsClearConfirmOpen,
    setAlertMessage: modal.setAlertMessage,
    deleteLineup,
    clearLineups,
    clearLineupsByAgent,
    setSelectedLineupId,
    setViewingLineup,
    fetchLineups,
  });

  const {
    isActionMenuOpen,
    setIsActionMenuOpen,
    isImageConfigOpen,
    setIsImageConfigOpen,
    imageBedConfig,
    isAdvancedSettingsOpen,
    setIsAdvancedSettingsOpen,
    isPngSettingsOpen,
    setIsPngSettingsOpen,
    imageProcessingSettings,
    handleImageBedConfig,
    handleOpenAdvancedSettings,
    handleOpenPngSettings,
    handleChangePassword,
    handleQuickClear,
    handleImageConfigSave,
    handleImageProcessingSave,
  } = useActionMenu({
    userId,
    setAlertMessage: (msg: string) => modal.setAlertMessage(msg),
    setIsAuthModalOpen,
    setPendingUserId,
    setCustomUserIdInput,
    setPasswordInput,
    handleClearAll,
    setIsChangePasswordOpen: modal.setIsChangePasswordOpen,
  });

  imageBedConfigRef.current = imageBedConfig;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('open') === 'image_config') {
      setIsImageConfigOpen(true);
      const ret = params.get('return_to');
      if (ret) setReturnUrl(decodeURIComponent(ret));
    }
  }, [setIsImageConfigOpen]);

  useEffect(() => {
    if (!isImageConfigOpen && returnUrl) {
      window.location.href = returnUrl;
    }
  }, [isImageConfigOpen, returnUrl]);

  const { onSaveShared, isSavingShared, pendingTransfers } = useShareController({
    lineups,
    userId,
    isGuest,
    getMapEnglishName,
    setAlertMessage: modal.setAlertMessage,
    handleTabSwitch,
    setAlertActionLabel: modal.setAlertActionLabel,
    setAlertAction: modal.setAlertAction,
    setAlertSecondaryLabel: modal.setAlertSecondaryLabel,
    setAlertSecondaryAction: modal.setAlertSecondaryAction,
    imageBedConfig,
    saveNewLineup,
    fetchLineups,
    updateLineup,
  });

  const handleBatchDownload = useCallback(async (scope: 'agent' | 'map') => {
    if (!selectedMap) return;

    let targets: BaseLineup[] = [];
    if (scope === 'map') {
      targets = allMapLineups;
    } else {
      if (!selectedAgent) {
        modal.setAlertMessage('请先选择一个特工');
        return;
      }
      targets = allMapLineups.filter(l => l.agentName === selectedAgent.displayName);
    }

    if (targets.length === 0) {
      modal.setAlertMessage('当前范围内没有可下载的点位');
      return;
    }

    for (const lineup of targets) {
      await handleDownload(lineup.id);
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }, [selectedMap, selectedAgent, allMapLineups, handleDownload, modal]);

  const handleChangePasswordSubmit = useCallback(
    async (oldPassword: string, newPassword: string, confirmPassword: string) => {
      if (!newPassword || !confirmPassword) {
        modal.setAlertMessage('请输入新密码');
        return;
      }

      if (newPassword !== confirmPassword) {
        modal.setAlertMessage('两次输入的密码不一致');
        return;
      }

      if (newPassword.length < 6) {
        modal.setAlertMessage('新密码长度不能少于 6 位');
        return;
      }

      setIsChangingPassword(true);

      try {
        if (!user?.email) throw new Error('用户未登录');

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: user.email,
          password: oldPassword,
        });

        if (signInError) {
          console.error('Verify old password failed:', signInError);
          modal.setAlertMessage('旧密码错误，请重新输入');
          setIsChangingPassword(false);
          return;
        }

        const { error: updateError } = await supabase.auth.updateUser({
          password: newPassword,
        });

        if (updateError) {
          throw updateError;
        }

        modal.setIsChangePasswordOpen(false);
        modal.setAlertMessage('密码修改成功！下次登录请使用新密码');

      } catch (err: any) {
        console.error('Change password failed:', err);
        modal.setAlertMessage(err.message || '修改密码失败，请稍后重试');
      } finally {
        setIsChangingPassword(false);
      }
    },
    [modal, user, setIsChangingPassword],
  );

  const togglePlacingType = (type: 'agent' | 'skill') => {
    if (isGuest) {
      modal.setAlertMessage('游客模式无法标注点位，请先输入密码进入登录模式');
      return;
    }
    setPlacingType((prev) => (prev === type ? null : type));
  };

  const mainViewProps = buildMainViewProps({
    activeTab,
    selectedMap,
    setSelectedMap: handleSelectMap, // 说明：用于移动端地图选择。
    maps, // 说明：移动端地图列表。
    setIsMapModalOpen: modal.setIsMapModalOpen,
    selectedSide,
    setSelectedSide,
    selectedAgent,
    setSelectedAgent: handleSelectAgent,
    agents,
    agentCounts,
    selectedAbilityIndex,
    setSelectedAbilityIndex,
    hiddenAbilityIndices,
    setHiddenAbilityIndices,
    setIsPreviewModalOpen: modal.setIsPreviewModalOpen,
    setIsImportModalOpen: modal.setIsImportModalOpen,
    getMapDisplayName,
    openChangelog: () => modal.setIsChangelogOpen(true),
    mapIcon: getMapUrl(),
    mapCover: getMapCoverUrl(),
    isLoading,
    lineups: activeTab === 'create' && pointsReady ? allMapLineups : mapLineups,
    selectedLineupId,
    onLineupSelect: setSelectedLineupId,
    newLineupData,
    setNewLineupData,
    placingType,
    setPlacingType,
    onViewLineup: (id: string) => {
      setSelectedLineupId(id);
      const lineup = orderedLineups.find((l) => l.id === id);
      if (lineup) setViewingLineup(lineup);
    },
    isFlipped,
    snapLineups: pointsReady ? [] : snapLineups,
    onCreateFromPoint: handleCreateFromPoint,
    pointMap: pointsReady
      ? {
        points: mapPoints,
        focusedPointId: pointController.focusedPointId,
        onFocusPoint: pointController.setFocusedPointId,
        pointTool: pointController.tool,
        linkSourceId: pointController.linkSource?.id ?? null,
        onMapPlace: pointController.handleMapPlace,
        onPointClick: pointController.handleCreatePointClick,
        onPointMove: pointController.handlePointMove,
        onRequestDeletePoint: (id: string) => {
          const target = (mapPoints || []).find((p) => p.id === id);
          if (target) pointController.requestDeletePoint(target);
        },
        standColors,
      }
      : {},
    pointTools: {
      enabled: pointsReady,
      needsUpgrade: pointsSupported === false,
      tool: pointController.tool,
      setTool: pointController.setTool,
      linkSource: pointController.linkSource,
      cancelLinkSource: pointController.cancelLinkSource,
      abilityReady: selectedAbilityIndex !== null,
    },
    pointPanel,
    isActionMenuOpen,
    onToggleActions: () => setIsActionMenuOpen((v) => !v),
    onImageBedConfig: handleImageBedConfig,
    onAdvancedSettings: handleOpenAdvancedSettings,
    onPngSettings: handleOpenPngSettings,
    onChangePassword: handleChangePassword,
    onClearLineups: handleQuickClear,
    pendingTransfers,
    handleTabSwitch,
    togglePlacingType,
    handleOpenEditor,
    searchQuery,
    setSearchQuery,
    filteredLineups,
    selectedLineupIdRight: selectedLineupId,
    handleViewLineup: (id: string) => {
      pointController.setFocusedPointId(null);
      openLineupViewer(id);
    },
    handleDownload,
    handleRequestDelete,
    handleClearAll,
    setSelectedLineupId,
    setViewingLineup,
    userId,
    pinnedLineupIds,
    onTogglePinLineup: togglePinnedLineup,
    pinnedLimit: DEFAULT_PINNED_COUNT,
    hideSharedButton: imageProcessingSettings.hideSharedButton,
    hideAuthorLinks: imageProcessingSettings.hideAuthorLinks,
    onBatchDownload: () => modal.setIsBatchDownloadModalOpen(true),
    user,
    onSignOut: signOut,
    onOpenProfile: () => setIsProfileModalOpen(true),
    canBatchDownload: profile?.role === 'admin' || profile?.role === 'super_admin' || profile?.can_batch_download,
    onReset: handleReset,
    userAvatarUrl: profile?.avatar,
  });

  const modalProps = buildModalProps({
    isAuthModalOpen,
    userId,
    targetUserId,
    passwordInput,
    isAuthLoading,
    setIsAuthModalOpen,
    setPendingUserId,
    setPasswordInput,
    setCustomUserIdInput,
    handleResetUserId,
    handleConfirmUserAuth,
    handleApplyCustomUserId,
    isMapModalOpen: modal.isMapModalOpen,
    maps,
    selectedMap,
    setSelectedMap: handleSelectMap,
    setIsMapModalOpen: modal.setIsMapModalOpen,
    getMapDisplayName,
    isPreviewModalOpen: modal.isPreviewModalOpen,
    previewInput: modal.previewInput,
    setPreviewInput: modal.setPreviewInput,
    onPreviewSubmit: handlePreviewSubmit,
    setIsPreviewModalOpen: modal.setIsPreviewModalOpen,
    alertMessage: modal.alertMessage,
    alertActionLabel: modal.alertActionLabel,
    alertAction: modal.alertAction,
    alertSecondaryLabel: modal.alertSecondaryLabel,
    alertSecondaryAction: modal.alertSecondaryAction,
    setAlertMessage: modal.setAlertMessage,
    setAlertActionLabel: modal.setAlertActionLabel,
    setAlertAction: modal.setAlertAction,
    setAlertSecondaryLabel: modal.setAlertSecondaryLabel,
    setAlertSecondaryAction: modal.setAlertSecondaryAction,
    deleteTargetId: modal.deleteTargetId,
    isClearConfirmOpen: modal.isClearConfirmOpen,
    performDelete,
    performClearAll,
    performClearSelectedAgent,
    setDeleteTargetId: modal.setDeleteTargetId,
    setIsClearConfirmOpen: modal.setIsClearConfirmOpen,
    selectedAgentName: selectedAgent?.displayName ?? null,
    selectedAgentIcon: selectedAgent?.displayIcon ?? null,
    isImageConfigOpen,
    imageBedConfig,
    onImageConfigSave: handleImageConfigSave,
    setIsImageConfigOpen,
    isAdvancedSettingsOpen,
    setIsAdvancedSettingsOpen,
    isPngSettingsOpen,
    setIsPngSettingsOpen,
    imageProcessingSettings,
    onImageProcessingSave: handleImageProcessingSave,
    isEditorOpen: modal.isEditorOpen,
    editingLineupId,
    newLineupData,
    setNewLineupData,
    handleEditorSave,
    handleEditorClose,
    selectedSide,
    setSelectedSide,
    viewingLineup,
    setViewingLineup,
    setSelectedLineupId,
    handleEditStart: handleEditLineup,
    setViewingImage: modal.setViewingImage,
    getMapEnglishName,
    isGuest,
    pointModals: {
      editor: pointController.editor,
      pointForm: pointController.pointForm,
      setPointForm: pointController.setPointForm,
      linkForm: pointController.linkForm,
      setLinkForm: pointController.setLinkForm,
      isSaving: pointController.isSaving,
      onSave: pointController.saveEditor,
      onClose: pointController.closeEditor,
      onDelete: editorPoint
        ? () => pointController.requestDeletePoint(editorPoint)
        : editorLink
          ? () => pointController.requestDeleteLink(editorLink)
          : null,
      editorAgent,
      confirm: pointController.confirm,
      onConfirmClose: pointController.closeConfirm,
    },
    isChangePasswordOpen: modal.isChangePasswordOpen,
    setIsChangePasswordOpen: modal.setIsChangePasswordOpen,
    isChangingPassword,
    onChangePasswordSubmit: handleChangePasswordSubmit,
    viewingImage: modal.viewingImage,
    isChangelogOpen: modal.isChangelogOpen,
    setIsChangelogOpen: modal.setIsChangelogOpen,
    isImportModalOpen: modal.isImportModalOpen,
    setIsImportModalOpen: modal.setIsImportModalOpen,
    saveNewLineup,
    fetchLineups,
    lineups,
    isBatchDownloadModalOpen: modal.isBatchDownloadModalOpen,
    onBatchDownloadClose: () => modal.setIsBatchDownloadModalOpen(false),
    handleBatchDownload,
    totalMapLineups: allMapLineups.length,
    totalAgentLineups: selectedAgent ? allMapLineups.filter(l => l.agentName === selectedAgent.displayName).length : 0,
  });

  const { alertProps, lightboxProps } = buildUiProps({
    alertMessage: modal.alertMessage,
    alertActionLabel: modal.alertActionLabel,
    alertAction: modal.alertAction,
    alertSecondaryLabel: modal.alertSecondaryLabel,
    alertSecondaryAction: modal.alertSecondaryAction,
    setAlertMessage: modal.setAlertMessage,
    setAlertActionLabel: modal.setAlertActionLabel,
    setAlertAction: modal.setAlertAction,
    setAlertSecondaryLabel: modal.setAlertSecondaryLabel,
    setAlertSecondaryAction: modal.setAlertSecondaryAction,
    viewingImage: modal.viewingImage,
    setViewingImage: modal.setViewingImage,
  });

  return {
    activeTab,
    mainViewProps,
    modalProps,
    isProfileModalOpen,
    setIsProfileModalOpen,
    orderedLineups, // 说明：暴露点位列表供 UserApp 直接投稿。
  };
}
