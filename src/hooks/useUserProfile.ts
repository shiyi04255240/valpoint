/**
 * useUserProfile - 用户资料
 *
 * 职责：
 * - 封装用户资料相关的状态与副作用。
 * - 对外提供稳定的接口与回调。
 * - 处理订阅、清理或缓存等生命周期细节。
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { useEmailAuth } from './useEmailAuth';

export interface UserProfile {
    id: string;
    email: string | null;
    nickname: string | null;
    avatar: string | null;
    custom_id: string | null;
    role: 'user' | 'admin' | 'super_admin';
    is_banned: boolean;
    ban_reason: string | null;
    download_count: number;
    can_batch_download?: boolean; // 说明：是否允许批量下载。
    pinned_lineup_ids: string[]; // 说明：置顶点位 ID 列表。
    created_at: string;
    updated_at: string;
}

interface UseUserProfileResult {
    profile: UserProfile | null;
    isLoading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
    updateProfile: (data: Partial<Pick<UserProfile, 'nickname' | 'avatar' | 'custom_id'>>) => Promise<{ success: boolean; error?: string }>;
}

/**
 * 全局单飞 + 短缓存：页面里多个组件都会调用 useUserProfile，
 * 之前每个实例各发一次 `select=*`，慢网下 12 个并发请求会互相排队（实测每个 17–22 s）。
 * 这里按 userId 合并：同一时刻只发一个请求，30 s 内直接复用结果。
 */
let profileCache: { userId: string; profile: UserProfile; at: number } | null = null;
let profileInflight: Promise<UserProfile> | null = null;
let profileInflightUserId: string | null = null;
const PROFILE_CACHE_TTL_MS = 30_000;

const loadProfile = (userId: string, force = false): Promise<UserProfile> => {
    if (!force && profileCache && profileCache.userId === userId && Date.now() - profileCache.at < PROFILE_CACHE_TTL_MS) {
        return Promise.resolve(profileCache.profile);
    }
    if (profileInflight && profileInflightUserId === userId) {
        return profileInflight;
    }

    profileInflightUserId = userId;
    profileInflight = (async () => {
        const { data, error } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', userId)
            .single();
        if (error) throw error;
        profileCache = { userId, profile: data as UserProfile, at: Date.now() };
        return data as UserProfile;
    })();
    profileInflight = profileInflight.finally(() => {
        profileInflight = null;
        profileInflightUserId = null;
    });
    return profileInflight;
};

/** 更新资料后让缓存失效，避免其它组件继续用旧值 */
const invalidateProfileCache = (): void => {
    profileCache = null;
};

export function useUserProfile(): UseUserProfileResult {
    const { user } = useEmailAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProfile = useCallback(async (force = false) => {
        if (!user) {
            setProfile(null);
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await loadProfile(user.id, force);
            if (data) setProfile(data);
        } catch (err: any) {
            if (err?.code === 'PGRST116') {
                console.warn('用户配置尚未同步，2秒后重试...');
                setTimeout(() => void fetchProfile(true), 2000);
                return;
            }
            console.error('获取用户配置失败:', err);
            setError(err.message || '获取用户信息失败');
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const updateProfile = useCallback(async (
        data: Partial<Pick<UserProfile, 'nickname' | 'avatar' | 'custom_id'>>
    ): Promise<{ success: boolean; error?: string }> => {
        if (!user) {
            return { success: false, error: '未登录' };
        }

        try {
            const { error: updateError } = await supabase
                .from('user_profiles')
                .update({
                    ...data,
                    updated_at: new Date().toISOString()
                })
                .eq('id', user.id);

            if (updateError) throw updateError;

            invalidateProfileCache();
            await fetchProfile(true);

            return { success: true };
        } catch (err: any) {
            console.error('更新用户配置失败:', err);
            return { success: false, error: err.message || '更新失败' };
        }
    }, [user, fetchProfile]);

    return {
        profile,
        isLoading,
        error,
        refetch: fetchProfile,
        updateProfile,
    };
}
