/**
 * check-map-names - 地图名互转与角标配置的最小断言
 *
 * 运行：node scripts/check-map-names.ts
 */

import assert from 'node:assert/strict';
import {
  mapNameToEnglish,
  translateMapName,
  POOL_STATUS_CONFIG,
} from '../src/constants/maps.ts';

// 英文 -> 中文
assert.equal(translateMapName('Ascent'), '亚海悬城');
assert.equal(translateMapName('Corrode'), '盐海矿镇');
// 未收录原样返回
assert.equal(translateMapName('Unknown'), 'Unknown');
assert.equal(translateMapName(''), '');

// 中文 -> 英文（验收要求的最小断言）
assert.equal(mapNameToEnglish('亚海悬城'), 'Ascent');
assert.equal(mapNameToEnglish('盐海矿镇'), 'Corrode');
// 未收录原样返回
assert.equal(mapNameToEnglish('不存在的地图'), '不存在的地图');
// 往返一致
for (const [en, zh] of [
  ['Ascent', '亚海悬城'],
  ['Bind', '源工重镇'],
  ['Summit', '天枢云阙'],
] as const) {
  assert.equal(mapNameToEnglish(translateMapName(en)), en, `roundtrip ${en}`);
  assert.equal(translateMapName(mapNameToEnglish(zh)), zh, `roundtrip ${zh}`);
}

// 角标配置：四种状态齐全，且都有文案与配色
assert.deepEqual(Object.keys(POOL_STATUS_CONFIG).sort(), [
  'in-pool',
  'new',
  'returning',
  'rotated-out',
]);
assert.equal(POOL_STATUS_CONFIG['in-pool'].label, '在池');
assert.equal(POOL_STATUS_CONFIG['returning'].label, '回归');
assert.equal(POOL_STATUS_CONFIG['rotated-out'].label, '轮出');
assert.equal(POOL_STATUS_CONFIG['new'].label, '新增');
for (const [status, cfg] of Object.entries(POOL_STATUS_CONFIG)) {
  assert.ok(cfg.className.startsWith('bg-'), `${status} 缺少配色类`);
}

console.log('ok：地图名互转与角标配置断言全部通过');
