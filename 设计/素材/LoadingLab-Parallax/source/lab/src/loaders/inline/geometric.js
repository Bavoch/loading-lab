import { geometricShapes } from './geometric-shapes.js';

const clocks = new WeakMap();
let instance = 0;

// 整批共用一只时钟；离屏、后台和减少动态时不再逐帧改写 SVG。
export function clockFor(doc) {
  if (clocks.has(doc)) return clocks.get(doc);
  const win = doc.defaultView;
  const media = win.matchMedia('(prefers-reduced-motion: reduce)');
  // Chromium 可能在 change 派发前因逐帧读取 matches 而跳过通知，导致停在任意一帧。
  let reduced = media.matches;
  const entries = new Map();
  let frame = 0;
  let last = null;
  const active = () => !doc.hidden && !reduced && [...entries.values()].some(e => e.visible && e.update);
  const tick = now => {
    frame = 0;
    if (!active()) { last = null; return; }
    const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.1);
    last = now;
    for (const entry of entries.values()) {
      if (entry.visible && entry.update) {
        entry.time += dt / entry.slow;
        entry.update(entry.time, now);
      }
    }
    frame = win.requestAnimationFrame(tick);
  };
  const sync = () => {
    if (active()) {
      if (!frame) frame = win.requestAnimationFrame(tick);
    } else {
      win.cancelAnimationFrame(frame);
      frame = 0;
      last = null;
    }
  };
  const observer = win.IntersectionObserver ? new win.IntersectionObserver(changes => {
    for (const change of changes) {
      const entry = entries.get(change.target);
      if (!entry) continue;
      entry.visible = change.isIntersecting;
      change.target.style.setProperty('--geo-play', entry.visible && !doc.hidden ? 'running' : 'paused');
    }
    sync();
  }) : null;
  const visibility = () => {
    for (const [svg, entry] of entries) svg.style.setProperty('--geo-play', entry.visible && !doc.hidden ? 'running' : 'paused');
    sync();
  };
  const motion = () => {
    reduced = media.matches;
    if (reduced) {
      for (const entry of entries.values()) {
        entry.time = 0.6;
        entry.update?.(entry.time);
      }
    }
    sync();
  };
  doc.addEventListener('visibilitychange', visibility);
  media.addEventListener('change', motion);
  const clock = {
    add(svg, update, slow) {
      const entry = { update, slow: Math.max(1, slow || 1), visible: !observer, time: 0.6 };
      entries.set(svg, entry);
      svg.style.setProperty('--geo-play', entry.visible && !doc.hidden ? 'running' : 'paused');
      observer?.observe(svg);
      sync();
      let disposed = false;
      return () => {
        if (disposed) return;
        disposed = true;
        observer?.unobserve(svg);
        entries.delete(svg);
        svg.style.setProperty('--geo-play', 'paused');
        if (!entries.size) {
          observer?.disconnect();
          doc.removeEventListener('visibilitychange', visibility);
          media.removeEventListener('change', motion);
          clocks.delete(doc);
        }
        sync();
      };
    },
  };
  clocks.set(doc, clock);
  return clock;
}

const labels = [
  ['九格谐振', '组织信息'], ['四方滑换', '排列任务'], ['四点吐纳', '发散思考'], ['边格追逐', '遍历节点'],
  ['方格呼吸', '转换结构'], ['五线正弦', '分析音频'], ['八点彗环', '追踪进度'], ['十二刻游光', '等待响应'],
  ['同轨逆行', '比对答案'], ['三点会聚', '汇总线索'], ['六瓣展收', '展开思路'], ['行星滚圆', '推演模型'],
  ['变弧精旋', '请求模型'], ['双弧对转', '同步状态'], ['三重扩环', '检索资料'], ['四弧呼吸', '协调任务'],
  ['进动双椭', '关联概念'], ['几何掩食', '融合结果'], ['三方错扭', '调整结构'], ['方菱对拍', '切换视角'],
  ['立方巡边', '建立索引'], ['游墨', '传送数据'], ['四象限递折', '处理分片'], ['三角顶点环行', '规划路径'],
  ['双叶寻迹', '持续推理'], ['三点行波', '生成音节'], ['四点摆床', '调度任务'], ['星芒双层', '生成灵感'],
  ['取景四角', '定位画面'], ['六环花结', '组合概念'], ['线框立方', '构建场景'], ['李萨如巡线', '拟合曲线'],
  ['同心游标', '校准参数'], ['星菱形变', '优化轮廓'], ['方隧扩散', '扩展上下文'], ['三叶锁口', '聚合结果'],
  ['七线谐波', '解析声纹'], ['纵向双螺旋', '关联语义'], ['交集合圆', '比对内容'], ['辐条快门', '捕捉帧'],
  ['黄金叶序', '生成变体'], ['象限纸折', '分解问题'], ['贝塞尔手柄', '调整曲线'], ['交叉椭轨', '连接线索'],
  ['九宫滑片', '重排片段'], ['三层半弧', '协调推理'], ['多边轮廓流变', '简化模型'], ['十字校准框', '校准画面'],
  ['斜向等距栅', '提取纹理'], ['同心回声', '查询知识'], ['双轮擒纵', '同步模块'], ['点栅叠影', '对齐向量'],
  ['五瓣巡花', '描绘路径'], ['横栅手风琴', '压缩结构'], ['方轨逐珠', '追踪引用'], ['六角折锋', '细化特征'],
  ['悬浮圆面', '检索记忆'], ['弹性四点网', '分析关系'], ['五点穿梭', '汇集线索'], ['五珠传摆', '分配算力'],
  ['弹性三点', '正在输入'], ['词元层递', '生成文本'], ['语音五线', '处理语音'], ['神经星息', '酝酿回答'],
  ['对话往返', '等待回复'], ['思绪气泡', '构思内容'], ['声纹丝带', '分析声波'], ['上下文声呐', '检索上下文'],
  ['词元九格', '编码词元'], ['思维卫星', '探索关联'], ['线性词元', '接收片段'], ['语音形球', '合成声音'],
  ['横向语义链', '连接语义'], ['像素换印', '排列片段'], ['推理棱镜', '比较方案'], ['聆听弧括', '识别语音'],
  ['回忆浮栈', '读取记忆'], ['对话描边', '准备回答'], ['注意力条', '分配权重'], ['突触连桥', '建立关联'],
  ['安静光阑', '梳理思路'], ['音节点波', '拆分音节'], ['对话融圆', '整合观点'], ['段落递亮', '整理段落'],
  ['推理彗迹', '反复推敲'], ['声学点环', '提取音色'], ['意图准框', '识别意图'], ['推断菱换', '更新假设'],
  ['声学三摆', '捕捉节奏'], ['初生星环', '生成结果'], ['菱形风箱', '展开结构'], ['立方解面', '拆解模型'],
  ['折纸风车', '重构形态'], ['铰接角片', '转换布局'], ['褶面摇扇', '展开细节'], ['半圆翻片', '刷新内容'],
  ['三棱滚转', '推演空间'], ['四角错切', '调整边界'], ['五星内外换', '变换特征'], ['滑叶光阑', '调整视域'],
  ['同心摩尔纹', '分析频段'], ['平行线叠扭', '检测纹理'], ['莫比乌斯带', '推导拓扑'], ['三叶结巡珠', '追溯关系'],
  ['双族弦包络', '拟合边界'], ['涡旋方隧', '深入上下文'], ['棋格光学波', '提取图案'], ['异速同心弧', '协调分支'],
  ['潘洛斯三杆', '重建几何'], ['阶梯回响', '逐层分析'], ['钟表擒纵', '推进步骤'], ['游标尺交错', '校验精度'],
  ['周转轮环', '编排任务'], ['凸轮从动杆', '同步执行'], ['铰臂描迹', '描绘草图'], ['震波准线', '监测信号'],
  ['三轴万向环', '调整姿态'], ['反相双摆', '平衡方案'], ['日内瓦步轮', '分步求解'], ['阻尼指南针', '确认方向'],
  ['蜂巢六角波', '聚类数据'], ['三角网游心', '更新关系'], ['错层砖流', '流送数据'], ['交叉织线', '编织结构'],
  ['八角柔变', '平滑边缘'], ['环形骨牌', '传递状态'], ['分框游线', '划分区域'], ['错拍折锋流', '分发任务'],
  ['十字矩阵转', '转换坐标'], ['取景角扭转', '聚焦目标'], ['向量融球', '融合语义'], ['磁偶极流线', '关联向量'],
  ['内旋五叶迹', '绘制图形'], ['傅里叶轮臂', '分解频率'], ['黄金螺线', '扩展样本'], ['引力点网', '聚合信息'],
  ['谐摆点列', '分析周期'], ['克拉尼波环', '推演形态'], ['内接星弹道', '搜索路径'], ['晶枝生长', '扩展知识'],
];

export const geometricLoaders = labels.map(([name, text], index) => {
  const number = String(index + 1).padStart(3, '0');
  const nativeGeometry = new Set(['001', '003', '004', '006', '008', '011', '013', '015', '016', '017', '022', '026', '029', '033', '034', '037', '038', '039', '040', '041', '045', '055', '059', '063', '065', '066', '067', '068', '069', '072', '073', '074', '076', '079', '086', '090', '107', '110', '112', '117', '123', '126', '129', '130', '135', '137']).has(number);
  return {
    id: `geometric-${number}`, name, text, nativeGeometry,
    html: `<svg class="ld ld-geometric" data-geometric="${number}" viewBox="0 0 ${nativeGeometry ? 24 : 48} ${nativeGeometry ? 24 : 48}" fill="none" aria-hidden="true" focusable="false"></svg>`,
    init(root, { slow }) {
      const svg = root.querySelector('[data-geometric]');
      const doc = svg.ownerDocument;
      const prefix = `ld-geo-${++instance}-`;
      const updaters = [];
      const el = (tag, attrs = {}) => {
        const node = doc.createElementNS('http://www.w3.org/2000/svg', tag);
        for (let [key, value] of Object.entries(attrs)) {
          if (key === 'id') value = prefix + value;
          if (typeof value === 'string') value = value.replace(/url\(#([^)]*)\)/g, (_, id) => `url(#${prefix}${id})`);
          node.setAttribute(key, String(value));
        }
        return node;
      };
      svg.replaceChildren();
      geometricShapes[index](svg, updaters, el);
      const update = updaters.length ? t => updaters.forEach(fn => fn(t)) : null;
      update?.(0.6);
      return clockFor(doc).add(svg, update, slow);
    },
  };
});
