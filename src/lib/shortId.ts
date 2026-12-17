/**
 * shortId - shortId
 *
 * 职责：
 * - 承载shortId相关的模块实现。
 * - 组织内部依赖与导出接口。
 * - 为上层功能提供支撑。
 */


const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DEFAULT_LENGTH = 8;

export function generateShortId(length = DEFAULT_LENGTH): string {
    let result = '';
    const arr = crypto.getRandomValues(new Uint32Array(length));
    for (let i = 0; i < length; i++) {
        result += CHARS[arr[i] % CHARS.length];
    }
    return result;
}

