// 按视觉形态归类，避免同类图形或文字卡片在网格中左右、上下相邻。
const GROUP_MEMBERS = {
  matrix: [
    'kinetic-torsion', 'kinetic-vacancy',
    'quad', 'ripple', 'matrix-snake', 'matrix-diag', 'matrix-corners',
    'coding-vector-matrix', 'coding-matrix-sweep', 'geometric-003',
    'geometric-004', 'geometric-069', 'geometric-107', 'geometric-129',
    'atelier-hex-pulse', 'index', 'pixel-glyph', 'kinetic-origami-tile',
  ],
  ring: [
    'kinetic-delta', 'kinetic-clover',
    'clock-hands', 'coding-reasoning-orbit', 'coding-ring-buffer', 'coding-checksum',
    'geometric-008', 'geometric-011', 'geometric-013', 'geometric-015',
    'geometric-016', 'geometric-017', 'geometric-033', 'geometric-040',
    'geometric-059', 'geometric-086', 'geometric-090', 'geometric-117',
    'geometric-126', 'geometric-135', 'atelier-ring-wedges',
  ],
  bar: [
    'kinetic-switchback', 'kinetic-ruled', 'kinetic-selvedge',
    'stripe', 'bar-scan', 'coding-token-stream', 'coding-syntax-scan',
    'coding-parallel-tracks', 'coding-synthesis-wave', 'geometric-022',
    'geometric-067', 'geometric-073', 'geometric-079', 'geometric-110',
    'geometric-123', 'atelier-elevator-shaft', 'atelier-step-bars',
  ],
  disc: [
    'kinetic-rill',
    'moon', 'eclipse', 'iris-wipe', 'geometric-039',
    'geometric-065', 'geometric-066', 'geometric-072', 'atelier-tide-cup',
    'geo-cycle', 'tangram-cut',
  ],
  dots: [
    'kinetic-mitosis', 'kinetic-exchange',
    'braille-fine', 'geometric-026', 'geometric-055', 'geometric-137',
    'atelier-arc-toss', 'atelier-ping-pong', 'atelier-zipper-weave', 'atelier-compass-field',
  ],
  frame: [
    'kinetic-elbows', 'kinetic-facet',
    'square-dash', 'cube-spin', 'coding-scope-brackets', 'geometric-029',
    'geometric-074', 'geometric-076', 'geometric-112', 'geometric-130',
    'atelier-page-turn', 'brace', 'line-morph',
  ],
  glyph: [
    'kinetic-quill', 'kinetic-coil', 'kinetic-plait',
    'spark', 'glyph', 'infinity', 'geometric-034',
    'atelier-chevron-flow', 'atelier-leaf-drift', 'terminal', 'create', 'firecracker',
  ],
};

const ID_TO_GROUP = new Map();
for (const [group, ids] of Object.entries(GROUP_MEMBERS)) {
  for (const id of ids) ID_TO_GROUP.set(id, group);
}

export function isTextLoader(item) {
  return !item.html.trim() || ['stream', 'commit'].includes(item.id);
}

function getGroup(item) {
  if (isTextLoader(item)) return 'text';
  return ID_TO_GROUP.get(item.id) || 'other';
}

// 确定性交错排布：综合避开左右相邻、5 列桌面与 2 列手机的上下相邻。
export function spreadGalleryOrder(items) {
  const buckets = new Map();
  for (const item of items) {
    const g = getGroup(item);
    if (!buckets.has(g)) buckets.set(g, []);
    buckets.get(g).push(item);
  }

  const total = items.length;
  const result = [];
  const placedGroups = [];
  const lastIndex = new Map();

  for (let i = 0; i < total; i++) {
    const remaining = total - i;
    let bestGroup = null;
    let bestScore = -Infinity;

    for (const [group, list] of buckets.entries()) {
      if (!list.length) continue;

      let penalty = 0;
      const isText = group === 'text';

      // 左右相邻（当前行非首列）
      if (i > 0 && placedGroups[i - 1] === group) penalty += isText ? 10000 : 5000;
      // 桌面 5 列正上方
      if (i >= 5 && placedGroups[i - 5] === group) penalty += isText ? 8000 : 3000;
      // 手机 2 列正上方
      if (i >= 2 && placedGroups[i - 2] === group) penalty += isText ? 6000 : 800;
      // 3 列 / 4 列正上方，尽量错开
      if (i >= 3 && placedGroups[i - 3] === group) penalty += isText ? 1200 : 120;
      if (i >= 4 && placedGroups[i - 4] === group) penalty += isText ? 1200 : 120;
      // 桌面 5 列对角相邻
      if (i >= 6 && i % 5 !== 0 && placedGroups[i - 6] === group) penalty += isText ? 1500 : 180;
      if (i >= 4 && i % 5 !== 4 && placedGroups[i - 4] === group) penalty += isText ? 1500 : 180;

      // 优先消化剩余占比更高的桶，同时奖励距离上次出现更远的桶
      const ratio = list.length / remaining;
      const prev = lastIndex.has(group) ? lastIndex.get(group) : -99;
      const gap = Math.min(i - prev, 12);
      // 文字卡片按均匀步长分布，避免集中在前后两头
      const textPace = isText && prev >= 0 ? Math.min(i - prev, 7) * 6 : 0;

      const score = ratio * 120 + gap * 4 + textPace - penalty;
      if (score > bestScore) {
        bestScore = score;
        bestGroup = group;
      }
    }

    const chosen = buckets.get(bestGroup).shift();
    result.push(chosen);
    placedGroups.push(bestGroup);
    lastIndex.set(bestGroup, i);
  }

  return result;
}
