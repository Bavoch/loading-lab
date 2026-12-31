// 场景化 loading。init 可选，接收卡片根节点，返回清理函数。
const star = 'M12 2C12.5 8 16 11.5 22 12C16 12.5 12.5 16 12 22C11.5 16 8 12.5 2 12C8 11.5 11.5 8 12 2Z';

const every = (fn, ms) => { const t = setInterval(fn, ms); return () => clearInterval(t); };

export const sceneLoaders = [
  { id: 'stream', name: '流式输出', scene: '逐 token 生成回答',
    html: '<div class="mono" style="width:10.5ch"><span data-stream></span><span class="caret"></span></div>',
    init(root, { slow }) {
      const el = root.querySelector('[data-stream]');
      const texts = ['Thinking', 'Drafting', 'Streaming'];
      let t = 0;
      let i = 0;
      let timer;
      const tick = () => {
        const s = texts[t];
        if (i <= s.length) { el.textContent = s.slice(0, i++); timer = setTimeout(tick, 90 * slow); }
        else timer = setTimeout(() => { i = 0; t = (t + 1) % texts.length; tick(); }, 1200);
      };
      tick();
      return () => clearTimeout(timer);
    } },
  { id: 'terminal', name: '终端待命', scene: '等待命令输出', nativeGeometry: true,
    html: '<div class="mono hstack" style="font-size:16px;gap:4px"><span class="muted">~/app</span><span class="ac">❯</span><span class="caret block"></span></div>' },
  { id: 'brace', name: '解析结构', scene: '分析 AST / JSON', nativeGeometry: true,
    html: '<div class="l-brace mono ac"><span>{</span><span class="mid"><i></i><i></i><i></i></span><span>}</span></div>' },
  { id: 'arc', name: '通用加载', scene: '默认的等待指示', nativeGeometry: true,
    html: '<svg class="l-arc" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke-width="2" stroke-linecap="round"><circle class="t" cx="12" cy="12" r="10"/><circle class="h" cx="12" cy="12" r="10"/></svg>' },
  { id: 'index', name: '建立索引', scene: '扫描仓库文件', nativeGeometry: true,
    html: `<div class="l-grid">${Array.from({ length: 16 }, (_, k) => `<i style="--i:${(k >> 2) + (k & 3)}"></i>`).join('')}</div>` },
  { id: 'braille', name: 'CLI 思考', scene: '命令行里的 AI',
    html: '<div class="mono" style="font-size:13px"><span class="ac" data-braille>⠋</span> <span class="muted">Thinking…</span></div>',
    init(root, { slow }) {
      const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
      const el = root.querySelector('[data-braille]');
      let i = 0;
      return every(() => { el.textContent = frames[i++ % frames.length]; }, 80 * slow);
    } },
  { id: 'commit', name: '生成提交', scene: '计算 commit 哈希',
    html: '<div class="mono" style="font-size:13px"><span class="muted">commit </span><span class="ac" data-hash>0000000</span></div>',
    init(root, { slow }) {
      // 随机字符逐位定格
      const el = root.querySelector('[data-hash]');
      const hex = '0123456789abcdef';
      const r = () => hex[(Math.random() * 16) | 0];
      let target = '';
      let fixed = 0;
      let frame = 0;
      return every(() => {
        if (fixed === 0 && frame === 0) target = Array.from({ length: 7 }, r).join('');
        frame++;
        if (frame % 3 === 0) fixed++;
        if (fixed > 7 + 8) { fixed = 0; frame = 0; return; }
        el.textContent = Array.from({ length: 7 }, (_, i) => (i < fixed ? target[i] : r())).join('');
      }, 60 * slow);
    } },
  { id: 'create', name: 'AI 创作', scene: '生成图像 / 设计稿', nativeGeometry: true,
    html: '<svg class="l-spark" viewBox="0 0 24 24"><path class="b" d="M10 5C11 10 14 13 19 14C14 15 11 18 10 23C9 18 6 15 1 14C6 13 9 10 10 5Z"/><path class="s" d="M20 1C20 3 22 5 24 5C22 6 20 8 20 10C19 8 17 6 15 5C17 5 19 3 20 1Z"/></svg>' },
];
