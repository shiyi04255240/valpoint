/**
 * LibrarySwitchButton - Library切换按钮
 *
 * 职责：
 * - 渲染Library切换按钮相关的界面结构与样式。
 * - 处理用户交互与状态变更并触发回调。
 * - 组合子组件并提供可配置项。
 */

import React from 'react';

interface LibrarySwitchButtonProps {
    currentLibrary: 'personal' | 'shared';
    hideSharedButton?: boolean;
    onSharedClick?: () => void;
}
const LibrarySwitchButton: React.FC<LibrarySwitchButtonProps> = ({ currentLibrary, hideSharedButton = false, onSharedClick }) => {
    const env = (window as Window & { __ENV__?: Record<string,string> }).__ENV__;
    const personalUrl = env?.VITE_PERSONAL_LIBRARY_URL || import.meta.env.VITE_PERSONAL_LIBRARY_URL || '/user.html';
    const sharedUrl = env?.VITE_SHARED_LIBRARY_URL || import.meta.env.VITE_SHARED_LIBRARY_URL || '/';
    const isPersonalActive = currentLibrary === 'personal';

    const containerStyle: React.CSSProperties = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center', // 说明：确保居中。
        gap: 0, // 说明：间距为 0。
        padding: '8px',
        width: 'auto', flexWrap: 'wrap', minHeight: '54px',
        height: 'auto',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        backdropFilter: 'blur(4px)',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.15)',
        boxSizing: 'border-box', // 说明：尺寸包含内边距。
    };

    const buttonBaseStyle: React.CSSProperties = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '74px',
        height: '36px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 700,
        textDecoration: 'none',
        lineHeight: '1', // 说明：行高与字体一致。
        textAlign: 'center', // 说明：文字水平居中。
        padding: '0', // 说明：移除额外内边距。
        transition: 'all 0.2s ease',
    };

    if (hideSharedButton && currentLibrary === 'personal') {
        return <a href="/board.html" target="_blank" rel="noopener noreferrer" style={{ ...buttonBaseStyle, color: '#70ecd4', backgroundColor: '#172632' }}>战术板</a>;
    }

    return (
        <div style={containerStyle}>
            {isPersonalActive ? (
                <div
                    style={{
                        ...buttonBaseStyle,
                        backgroundColor: '#ff4655',
                        color: '#ffffff',
                        cursor: 'default',
                    }}
                >
                    个人库
                </div>
            ) : (
                <a
                    href={personalUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        ...buttonBaseStyle,
                        backgroundColor: 'transparent',
                        color: personalUrl ? 'rgba(255, 255, 255, 0.7)' : 'rgba(107, 114, 128, 0.5)',
                        cursor: personalUrl ? 'pointer' : 'not-allowed',
                    }}
                    title={personalUrl ? '跳转到个人库' : '请在后台配置个人库域名'}
                    onClick={e => { if (!personalUrl) e.preventDefault(); }}
                    onMouseEnter={e => {
                        if (personalUrl) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.color = '#ffffff';
                        }
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = personalUrl ? 'rgba(255, 255, 255, 0.7)' : 'rgba(107, 114, 128, 0.5)';
                    }}
                >
                    个人库
                </a>
            )}

            {!isPersonalActive ? (
                <button type="button" disabled={!onSharedClick} onClick={onSharedClick}
                    style={{
                        ...buttonBaseStyle,
                        backgroundColor: '#17b890',
                        color: '#ffffff',
                        cursor: onSharedClick ? 'pointer' : 'default',
                    }}
                    title={onSharedClick ? '点击切换订阅源' : undefined}
                >
                    共享库
                </button>
            ) : (
                <a
                    href={sharedUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                        ...buttonBaseStyle,
                        backgroundColor: 'transparent',
                        color: sharedUrl ? 'rgba(255, 255, 255, 0.7)' : 'rgba(107, 114, 128, 0.5)',
                        cursor: sharedUrl ? 'pointer' : 'not-allowed',
                    }}
                    title={sharedUrl ? '跳转到共享库' : '请在后台配置共享库域名'}
                    onClick={e => { if (!sharedUrl) e.preventDefault(); }}
                    onMouseEnter={e => {
                        if (sharedUrl) {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.color = '#ffffff';
                        }
                    }}
                    onMouseLeave={e => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = sharedUrl ? 'rgba(255, 255, 255, 0.7)' : 'rgba(107, 114, 128, 0.5)';
                    }}
                >
                    共享库
                </a>
            )}
            <a href="/board.html" target="_blank" rel="noopener noreferrer" style={{ ...buttonBaseStyle, color: "#70ecd4" }}>战术板</a>
        </div>
    );
};

export default LibrarySwitchButton;
