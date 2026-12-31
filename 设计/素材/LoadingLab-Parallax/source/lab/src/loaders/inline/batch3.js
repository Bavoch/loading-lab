// 随文字组第三批（3 款）：书写与排版，keyframes 统一 b3- 前缀。
const toChars = (s) => [...s].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('');
const reelDigits = [1, 2, 3, 4, 5, 1].map((d) => `<b>${d}</b>`).join('');

export const inlineLoadersBatch3 = [
  // G. 书写与排版
  { id: 'letter-drop', name: '逐字落位', html: '', text: `<span class="t-drop">${toChars('整理答案')}</span>` },
  { id: 'marker', name: '高亮标记', html: '', text: '<span class="t-mark">Refining</span>' },
  { id: 'digit-reel', name: '数字滚轮', text: '分步执行',
    html: `<span class="ld ld-reel mono"><span>${reelDigits}</span></span>` },
];
