// 随文字组第四批（20 款）：印刷排版、标点框格、笔墨节律、字符编码与语境切换。
// 统一使用短英文单词（7–9 字符）；仅字符状态轮换用 JS，均通过 init(root, { slow }) 作用域化并返回清理函数。

const toChars = (s) =>
  [...s].map((c, i) => `<i style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</i>`).join('');

const toSlots = (s) =>
  [...s]
    .map((c, i) => `<span class="t4-slot" style="--i:${i}"><i>${c}</i><i>${c}</i></span>`)
    .join('');

const every = (fn, ms) => {
  const t = setInterval(fn, ms);
  return () => clearInterval(t);
};

export const typographyLoaders = [
  // 一、印刷与切分
  {
    id: 'typo-split-horizon',
    name: '中缝错位',
    html: '',
    text: '<span class="t4-split" data-text="Aligning">Aligning</span>',
  },
  {
    id: 'typo-aperture-wipe',
    name: '中轴展卷',
    html: '',
    text: '<span class="t4-aperture" data-text="Unfolding">Unfolding</span>',
  },
  {
    id: 'typo-baseline-lift',
    name: '基线涌墨',
    html: '',
    text: '<span class="t4-lift" data-text="Drafting">Drafting</span>',
  },
  {
    id: 'typo-venetian-scan',
    name: '百叶逐字',
    html: '',
    text: `<span class="t4-venetian">${toChars('Indexing')}</span>`,
  },

  // 二、标点与框格
  {
    id: 'typo-bracket-hug',
    name: '方括取词',
    html: '',
    text: '<span class="t4-bracket"><b aria-hidden="true">[</b><i>Parsing</i><b aria-hidden="true">]</b></span>',
  },
  {
    id: 'typo-caret-walk',
    name: '游标巡字',
    html: '',
    text: '<span class="t4-caret-walk">Editing<b aria-hidden="true"></b></span>',
  },
  {
    id: 'typo-margin-crop',
    name: '四角裁标',
    html: '',
    text: '<span class="t4-crop"><i aria-hidden="true"></i>Framing<b aria-hidden="true"></b></span>',
  },
  {
    id: 'typo-quote-frame',
    name: '双线夹注',
    html: '',
    text: '<span class="t4-frame">Checking</span>',
  },

  // 三、笔墨与节律
  {
    id: 'typo-ink-ripple',
    name: '逐字点墨',
    html: '',
    text: `<span class="t4-ripple">${toChars('Crafting')}</span>`,
  },
  {
    id: 'typo-serif-weight',
    name: '字重潮汐',
    html: '',
    text: `<span class="t4-tide">${toChars('Building')}</span>`,
  },
  {
    id: 'typo-overline-chase',
    name: '眉线巡行',
    html: '',
    text: '<span class="t4-overline">Auditing</span>',
  },
  {
    id: 'typo-strike-revise',
    name: '删改定稿',
    html: '',
    text: '<span class="t4-revise" data-text="Revising">Revising</span>',
  },

  // 四、字符与编码
  {
    id: 'typo-mono-slot',
    name: '字槽滚动',
    html: '',
    text: `<span class="t4-slots">${toSlots('Tokenize')}</span>`,
  },
  {
    id: 'typo-binary-wash',
    name: '比特洗字',
    html: '',
    text: '<span class="t4-binary" data-binary="Encoding">Encoding</span>',
    init(root, { slow }) {
      const el = root.querySelector('[data-binary]');
      const target = el.dataset.binary;
      const len = target.length;
      const span = 3;
      let step = -span;
      // 波峰扫过时将窗口内字符临时置为 0/1，其余位置保持原字符
      return every(() => {
        if (step > len + 6) step = -span;
        el.innerHTML = [...target]
          .map((ch, i) => {
            if (i >= step && i < step + span) {
              const bit = ((i + step + 9) & 1) === 0 ? '0' : '1';
              return `<b class="t4-bit">${bit}</b>`;
            }
            return ch;
          })
          .join('');
        step += 1;
      }, 110 * slow);
    },
  },
  {
    id: 'typo-ellipsis-rule',
    name: '方点递续',
    html: '',
    text: '<span class="t4-dots">Loading<span class="t4-sq" aria-hidden="true"><i></i><i></i><i></i></span></span>',
  },
  {
    id: 'typo-case-wave',
    name: '大小写浪',
    html: '',
    text: '<span class="t4-casewave" data-casewave="analyzing">analyzing</span>',
    init(root, { slow }) {
      const el = root.querySelector('[data-casewave]');
      const base = el.dataset.casewave;
      const len = base.length;
      let pos = -2;
      // 2 字符宽的大写窗口自左向右平滑滑过，等宽字体下无宽度抖动
      return every(() => {
        if (pos > len + 4) pos = -2;
        el.innerHTML = [...base]
          .map((ch, i) =>
            i >= pos && i < pos + 2 ? `<b class="t4-up">${ch.toUpperCase()}</b>` : ch
          )
          .join('');
        pos += 1;
      }, 130 * slow);
    },
  },

  // 五、词槽与语境
  {
    id: 'typo-verb-flip',
    name: '立方翻词',
    html: '',
    text: '<span class="t4-cube"><span class="t4-flip" style="--k:0"><i>Reading</i><i>Sorting</i></span><span class="t4-flip" style="--k:1"><i>Sorting</i><i>Merging</i></span><span class="t4-flip" style="--k:2"><i>Merging</i><i>Writing</i></span><span class="t4-flip" style="--k:3"><i>Writing</i><i>Reading</i></span></span>',
  },
  {
    id: 'typo-slash-divider',
    name: '斜杠双态',
    html: '',
    text: '<span class="t4-slash"><i>Read</i><b aria-hidden="true">/</b><i>Plan</i></span>',
  },
  {
    id: 'typo-focus-mask',
    name: '窄缝聚光',
    html: '',
    text: '<span class="t4-slit" data-text="Scanning">Scanning</span>',
  },
  {
    id: 'typo-step-counter',
    name: '步骤轮换',
    html: '',
    text: '<span class="t4-steps"><span class="t4-steps-track"><i>Plan</i><i>Test</i><i>Ship</i><i>Plan</i></span></span>',
  },
];
