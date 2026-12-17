/**
 * useEditorController - 点位编辑器控制器
 *
 * 职责：
 * - 封装点位编辑器控制器相关的状态与副作用。
 * - 对外提供稳定的接口与回调。
 * - 处理订阅、清理或缓存等生命周期细节。
 */

import { useCallback, useEffect } from 'react';
import { getAbilityIcon } from '../../../utils/abilityIcons';
import { ActiveTab } from '../../../types/app';
import { AgentOption, BaseLineup, LibraryMode, NewLineupForm, SharedLineup, LineupDbPayload } from '../../../types/lineup';
import { ImageBedConfig } from '../../../types/imageBed';
import { uploadImage, deleteUploadedImage } from '../../../lib/imageBed';
import type { UploadResult } from '../../../lib/imageBed/types';
import {
  stageImageFile,
  getStagedImage,
  listStagedImageFields,
  clearStagedImage,
  clearAllStagedImages,
  notifyStagedUploadFailed,
} from '../../../lib/stagedImages';
import {
  readReticleSession,
  clearReticleSession,
  dataUrlToFile,
  setReticleContext,
  resolveReticleResultImage,
  resolveReticleImage,
} from '../../../lib/reticleRoundtrip';
import { createEmptyLineup, toDbPayload, checkTitleExists } from '../lineupHelpers';

type EditorParams = {
  isGuest: boolean;
  userId: string | null;
  userCustomId: string | null; // 当前用户的 custom_id
  activeTab: ActiveTab;
  selectedMap: { displayName: string; displayIcon?: string | null } | null;
  selectedAgent: AgentOption | null;
  selectedSide: 'all' | 'attack' | 'defense';
  selectedAbilityIndex: number | null;
  newLineupData: NewLineupForm;
  setNewLineupData: React.Dispatch<React.SetStateAction<NewLineupForm>>;
  setSelectedSide: React.Dispatch<React.SetStateAction<'all' | 'attack' | 'defense'>>;
  setSelectedAbilityIndex: React.Dispatch<React.SetStateAction<number | null>>;
  setActiveTab: (tab: ActiveTab) => void;
  setPlacingType: React.Dispatch<React.SetStateAction<'agent' | 'skill' | null>>;
  setIsEditorOpen: (val: boolean) => void;
  setEditingLineupId: React.Dispatch<React.SetStateAction<string | null>>;
  setSelectedLineupId: React.Dispatch<React.SetStateAction<string | null>>;
  setViewingLineup: React.Dispatch<React.SetStateAction<BaseLineup | null>>;
  setSelectedMap: React.Dispatch<React.SetStateAction<{ displayName: string; displayIcon?: string | null } | null>>;
  setSelectedAgent: React.Dispatch<React.SetStateAction<AgentOption | null>> | ((agent: AgentOption | null) => void);
  maps: { displayName: string; displayIcon?: string | null }[];
  agents: AgentOption[];
  getMapDisplayName: (name: string) => string;
  setAlertMessage: (msg: string) => void;
  fetchLineups: (userId: string) => void;
  saveNewLineup: (payload: LineupDbPayload) => Promise<BaseLineup>;
  updateLineup: (id: string, payload: Partial<LineupDbPayload>) => Promise<void>;
  editingLineupId: string | null;
  lineups: BaseLineup[];
  imageBedConfigRef: React.MutableRefObject<ImageBedConfig | null>;
};

const STAGED_FIELD_LABELS: Record<string, string> = {
  stand: '站位图',
  stand2: '站位图2',
  aim: '瞄点图',
  aim2: '瞄点图2',
  land: '落点图',
};

export function useEditorController({
  isGuest,
  userId,
  userCustomId,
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
  setIsEditorOpen,
  setEditingLineupId,
  setSelectedLineupId,
  setViewingLineup,
  setSelectedMap,
  setSelectedAgent,
  maps,
  agents,
  getMapDisplayName,
  setAlertMessage,
  fetchLineups,
  saveNewLineup,
  updateLineup,
  editingLineupId,
  lineups,
  imageBedConfigRef,
}: EditorParams) {
  // 图片编辑器（/reticle）往返：登记当前草稿上下文，供 EditorModal 发起跳转时取快照
  useEffect(() => {
    setReticleContext({
      selectedMap,
      selectedAgent,
      selectedSide,
      selectedAbilityIndex,
      editingLineupId,
      activeTab,
    });
  }, [selectedMap, selectedAgent, selectedSide, selectedAbilityIndex, editingLineupId, activeTab]);

  // 从 /reticle 返回后：恢复草稿，并把被编辑的那张图替换成编辑器导出的图
  useEffect(() => {
    if (!userId) return;
    const session = readReticleSession();
    if (!session || !session.result) return;
    // 点位（站位/落点/连线）编辑器发起的往返由 usePointController 负责恢复
    if (session.draft.editorKind === 'point') return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        // 导出图可能在 IndexedDB 里（localStorage 配额不够时）
        const editedDataUrl = await resolveReticleResultImage(session);
        if (cancelled || !editedDataUrl) return;
        const restored: Record<string, unknown> = { ...session.draft.form };
        for (const field of Object.keys(session.draft.images)) {
          const dataUrl =
            field === session.field
              ? editedDataUrl
              : await resolveReticleImage(session.draft.images[field]);
          if (!dataUrl) continue;
          const mime = session.result?.type || 'image/png';
          const ext = mime.split('/')[1] || 'png';
          const file = dataUrlToFile(dataUrl, `${field}-edited-${Date.now()}.${ext}`);
          restored[`${field}Img`] = stageImageFile(field, file);
        }
        clearReticleSession();
        setNewLineupData(restored as unknown as NewLineupForm);
        setSelectedMap(session.draft.selectedMap as typeof selectedMap);
        setSelectedAgent(session.draft.selectedAgent as AgentOption);
        setSelectedSide(session.draft.selectedSide as typeof selectedSide);
        setSelectedAbilityIndex(session.draft.selectedAbilityIndex);
        setEditingLineupId(session.draft.editingLineupId);
        setSelectedLineupId(null);
        setViewingLineup(null);
        setPlacingType(null);
        setActiveTab('create');
        setIsEditorOpen(true);
        setAlertMessage('已从图片编辑器返回，编辑后的图片已替换');
      } catch (e) {
        console.error('[useEditorController] restore reticle session failed:', e);
        clearReticleSession();
        setAlertMessage('返回编辑失败，请重新选择图片');
      }
    }, 800);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // 只在用户态就绪时尝试恢复一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleOpenEditor = () => {
    if (isGuest) {
      setAlertMessage('游客模式仅支持查看，填写密码进入登录模式后才能新增或编辑点位');
      return;
    }
    if (!selectedMap) return setAlertMessage('请先选择地图');
    if (!newLineupData.agentPos || !newLineupData.skillPos) return setAlertMessage('请先在地图上完成标注');
    if (!selectedAgent) return setAlertMessage('请先选择一名特工');
    setIsEditorOpen(true);
  };

  const handleEditorClose = () => {
    clearAllStagedImages();
    setIsEditorOpen(false);
    setEditingLineupId(null);
    setNewLineupData(createEmptyLineup());
    setPlacingType(null);
    setActiveTab('view');
    setSelectedAbilityIndex(null);
    setSelectedLineupId(null);
    setViewingLineup(null);
  };

  const handleEditStart = (lineup: BaseLineup) => {
    if (isGuest) {
      setAlertMessage('游客模式无法编辑点位，请先输入密码切换到登录模式');
      return;
    }
    const mapObj = maps.find(
      (m) => getMapDisplayName(m.displayName) === lineup.mapName || m.displayName === lineup.mapName,
    );
    if (mapObj) setSelectedMap(mapObj);
    const agentObj = agents.find((a) => a.displayName === lineup.agentName);
    if (agentObj) setSelectedAgent(agentObj);
    setSelectedSide(lineup.side as 'attack' | 'defense');
    setSelectedAbilityIndex(lineup.abilityIndex);
    setNewLineupData({
      title: lineup.title,
      agentPos: lineup.agentPos,
      skillPos: lineup.skillPos,
      standImg: lineup.standImg || '',
      standDesc: lineup.standDesc || '',
      stand2Img: lineup.stand2Img || '',
      stand2Desc: lineup.stand2Desc || '',
      aimImg: lineup.aimImg || '',
      aimDesc: lineup.aimDesc || '',
      aim2Img: lineup.aim2Img || '',
      aim2Desc: lineup.aim2Desc || '',
      landImg: lineup.landImg || '',
      landDesc: lineup.landDesc || '',
      sourceLink: lineup.sourceLink || '',
      authorName: lineup.authorName || '',
      authorAvatar: lineup.authorAvatar || '',
      authorUid: lineup.authorUid || '',
      enableStand2: !!(lineup.stand2Img || lineup.stand2Desc),
      enableAim2: !!(lineup.aim2Img || lineup.aim2Desc),
    });
    setEditingLineupId(lineup.id);
    setViewingLineup(null);
    setActiveTab('create');
    setPlacingType(null);
    setIsEditorOpen(true);
  };

  const handleEditorSave = useCallback(async () => {
    if (isGuest) {
      setAlertMessage('游客模式无法保存点位，请先输入密码切换到登录模式');
      return;
    }
    if (!userId) {
      setAlertMessage('请先登录再保存点位');
      return;
    }
    if (!selectedMap || !selectedAgent) {
      setAlertMessage('请先选择地图和特工');
      return;
    }
    if (selectedAbilityIndex === null) {
      setAlertMessage('请先选择技能');
      return;
    }
    if (!newLineupData.title.trim()) return setAlertMessage('标题不能为空');

    if (checkTitleExists(newLineupData.title, lineups, selectedAgent.displayName, editingLineupId)) {
      return setAlertMessage('该特工下已有同名标题，请使用其他标题');
    }

    // 保存时才把本地暂存的图片统一上传；中途失败回滚已上传的，草稿保留
    const stagedFields = listStagedImageFields().filter((field) =>
      Boolean((newLineupData as unknown as Record<string, unknown>)[`${field}Img`]),
    );
    const imageBedConfig = imageBedConfigRef.current;
    const uploaded: Array<{ field: string; result: UploadResult }> = [];
    const rollbackUploads = async () => {
      for (const item of uploaded) {
        try {
          await deleteUploadedImage(item.result, imageBedConfig as ImageBedConfig);
        } catch (rollbackError) {
          console.error('[useEditorController] rollback uploaded image failed:', rollbackError);
        }
      }
    };
    if (stagedFields.length > 0) {
      if (!imageBedConfig?.provider) {
        setAlertMessage('请先配置图床再保存');
        return;
      }
      setAlertMessage(`正在上传 ${stagedFields.length} 张图片…`);
      for (const field of stagedFields) {
        const item = getStagedImage(field);
        if (!item) continue;
        try {
          const result = await uploadImage(item.file, imageBedConfig);
          uploaded.push({ field, result });
        } catch (uploadError) {
          console.error('[useEditorController] staged upload failed:', field, uploadError);
          await rollbackUploads();
          notifyStagedUploadFailed([field]);
          setAlertMessage(
            `图片上传失败：${STAGED_FIELD_LABELS[field] || field} 上传失败，已回滚已上传的图片；草稿已保留，请重试保存`,
          );
          return;
        }
      }
    }
    const formWithUploaded: Record<string, unknown> = { ...newLineupData };
    for (const item of uploaded) {
      formWithUploaded[`${item.field}Img`] = item.result.url;
    }

    const mergedForm = formWithUploaded as NewLineupForm;
    const cleaned = {
      ...mergedForm,
      stand2Img: mergedForm.enableStand2 ? mergedForm.stand2Img : '',
      stand2Desc: mergedForm.enableStand2 ? mergedForm.stand2Desc : '',
      aim2Img: mergedForm.enableAim2 ? mergedForm.aim2Img : '',
      aim2Desc: mergedForm.enableAim2 ? mergedForm.aim2Desc : '',
    };
    const cleanedWithSource = cleaned.sourceLink.trim()
      ? { ...cleaned, sourceLink: cleaned.sourceLink.trim() }
      : { ...cleaned, sourceLink: '', authorName: '', authorAvatar: '', authorUid: '' };
    const sideForSave = selectedSide === 'all' ? 'attack' : selectedSide;
    const commonData = {
      title: cleanedWithSource.title,
      mapName: selectedMap.displayName,
      agentName: selectedAgent.displayName,
      agentIcon: selectedAgent.displayIcon || null,
      skillIcon: getAbilityIcon(selectedAgent, selectedAbilityIndex),
      side: sideForSave,
      abilityIndex: selectedAbilityIndex,
      agentPos: cleanedWithSource.agentPos,
      skillPos: cleanedWithSource.skillPos,
      standImg: cleanedWithSource.standImg,
      standDesc: cleanedWithSource.standDesc,
      stand2Img: cleanedWithSource.stand2Img,
      stand2Desc: cleanedWithSource.stand2Desc,
      aimImg: cleanedWithSource.aimImg,
      aimDesc: cleanedWithSource.aimDesc,
      aim2Img: cleanedWithSource.aim2Img,
      aim2Desc: cleanedWithSource.aim2Desc,
      landImg: cleanedWithSource.landImg,
      landDesc: cleanedWithSource.landDesc,
      sourceLink: cleanedWithSource.sourceLink,
      authorName: cleanedWithSource.authorName,
      authorAvatar: cleanedWithSource.authorAvatar,
      authorUid: cleanedWithSource.authorUid,
      clonedFrom: null,
      creatorId: userCustomId || null, // 当前用户的 custom_id
    };
    try {
      if (editingLineupId) {
        await updateLineup(editingLineupId, {
          ...toDbPayload(commonData, userId),
          updated_at: new Date().toISOString(),
        });
        setAlertMessage('更新成功，如已分享，请重新分享以同步共享库');
      } else {
        await saveNewLineup({ ...toDbPayload(commonData, userId), created_at: new Date().toISOString() });
        setAlertMessage('保存成功');
      }
      for (const field of stagedFields) clearStagedImage(field);
      setIsEditorOpen(false);
      setEditingLineupId(null);
      setNewLineupData(createEmptyLineup());
      setSelectedAbilityIndex(null);
      setSelectedLineupId(null);
      setViewingLineup(null);
      setPlacingType(null);
      setActiveTab('view');
      fetchLineups(userId);
    } catch (e) {
      console.error(e);
      if (uploaded.length > 0) await rollbackUploads();
      setAlertMessage(uploaded.length > 0 ? '保存失败，已回滚本次上传的图片；草稿已保留' : '保存失败');
    }
  }, [
    isGuest,
    userId,
    selectedMap,
    selectedAgent,
    selectedAbilityIndex,
    newLineupData,
    selectedSide,
    editingLineupId,
    saveNewLineup,
    updateLineup,
    setAlertMessage,
    setIsEditorOpen,
    setEditingLineupId,
    setNewLineupData,
    setSelectedSide,
    setSelectedAbilityIndex,
    setSelectedLineupId,
    setViewingLineup,
    setPlacingType,
    setActiveTab,
    fetchLineups,
  ]);

  return {
    handleOpenEditor,
    handleEditorClose,
    handleEditStart,
    handleEditorSave,
  };
}
