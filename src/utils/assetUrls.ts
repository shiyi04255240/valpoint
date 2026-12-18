/**
 * 旧数据兼容：把已保存的腾讯技能图标热链映射到站内同名文件。
 * 不匹配的字符串（R2、dataURL、空值等）原样返回。
 */
const LEGACY_SKILL_ICON_URL_RE =
  /^https?:\/\/game\.gtimg\.cn\/images\/val\/agamezlk\/agentskill\/(\d{2}_[cqex])\.png(?:\?.*)?$/;

export function localizeLegacySkillIconUrl<T>(url: T): T {
  if (typeof url !== 'string') return url;
  const match = LEGACY_SKILL_ICON_URL_RE.exec(url);
  return (match ? `/abilities/skills/${match[1]}.png` : url) as T;
}
