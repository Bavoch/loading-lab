// 保留用户附件的几何构造与连续时间公式，实例由宿主挂载和调度。
const INK = 'currentColor';
const INK_35 = 'var(--geo-mid)';
const INK_14 = 'var(--geo-track)';
const TAU = Math.PI * 2;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeInOutQuart(t) {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}
function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}
function describeArc(cx, cy, r, startRad, endRad) {
  const x1 = cx + Math.cos(startRad) * r;
  const y1 = cy + Math.sin(startRad) * r;
  const x2 = cx + Math.cos(endRad) * r;
  const y2 = cy + Math.sin(endRad) * r;
  const large = endRad - startRad > Math.PI ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}


export const geometricShapes = [
  // 001 · 3x3 Harmonic Wave Grid
  (svg, updaters, el) => {
    
    const coords = [3, 12, 21];
    const items = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const rect = el('rect', {
          x: -2, y: -2, width: 4, height: 4, rx: 1, fill: INK
        });
        svg.appendChild(rect);
        items.push({ el: rect, cx: coords[c], cy: coords[r], diag: r + c });
      }
    }
    updaters.push((t) => {
      const phase = t * 3.4;
      for (const d of items) {
        const w = (Math.sin(phase - d.diag * 0.72) + 1) * 0.5;
        const s = 0.52 + w * 0.56;
        d.el.setAttribute('transform', `translate(${d.cx} ${d.cy}) scale(${s.toFixed(3)})`);
        d.el.setAttribute('opacity', (0.16 + w * 0.84).toFixed(3));
      }
    });
          
  },
  // 002 · 2x2 Cyclic Slide Swap
  (svg, updaters, el) => {
    
    const corners = [
      { x: 13.5, y: 13.5 },
      { x: 25.5, y: 13.5 },
      { x: 25.5, y: 25.5 },
      { x: 13.5, y: 25.5 }
    ];
    const ops = [1, 0.35, 1, 0.35];
    const rects = corners.map((c, i) => {
      const r = el('rect', {
        x: c.x, y: c.y, width: 9, height: 9, rx: 2.2, fill: INK, opacity: ops[i]
      });
      svg.appendChild(r);
      return r;
    });
    updaters.push((t) => {
      const period = 0.72;
      const step = Math.floor(t / period);
      const e = easeInOutQuart((t % period) / period);
      for (let i = 0; i < 4; i++) {
        const from = corners[(i + step) % 4];
        const to = corners[(i + step + 1) % 4];
        rects[i].setAttribute('x', (from.x + (to.x - from.x) * e).toFixed(2));
        rects[i].setAttribute('y', (from.y + (to.y - from.y) * e).toFixed(2));
      }
    });
          
  },
  // 003 · 4-Dot Breathing Orbit
  (svg, updaters, el) => {
    
    const dots = [0, 1, 2, 3].map(() => {
      const c = el('circle', { cx: 12, cy: 12, r: 2, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const rot = t * 2.1;
      const breath = (Math.sin(t * 3.15) + 1) * 0.5;
      const dist = 5 + easeInOutSine(breath) * 5;
      const r = 2 + easeInOutSine(breath) * 0.3;
      for (let i = 0; i < 4; i++) {
        const a = rot + i * (Math.PI / 2);
        dots[i].setAttribute('cx', (12 + Math.cos(a) * dist).toFixed(2));
        dots[i].setAttribute('cy', (12 + Math.sin(a) * dist).toFixed(2));
        dots[i].setAttribute('r', r.toFixed(2));
      }
    });
          
  },
  // 004 · 3x3 Perimeter Chase
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', { cx: 12, cy: 12, r: 2, fill: INK_14 }));
    const ring = [
      { x: 3, y: 3 }, { x: 12, y: 3 }, { x: 21, y: 3 },
      { x: 21, y: 12 }, { x: 21, y: 21 }, { x: 12, y: 21 },
      { x: 3, y: 21 }, { x: 3, y: 12 }
    ];
    const squares = ring.map((p) => {
      const r = el('rect', {
        x: -2, y: -2, width: 4, height: 4, rx: 1, fill: INK
      });
      svg.appendChild(r);
      return { el: r, x: p.x, y: p.y };
    });
    updaters.push((t) => {
      const head = t * 5.2;
      for (let i = 0; i < 8; i++) {
        const w = (Math.sin(head - i * (TAU / 8)) + 1) * 0.5;
        const s = 0.55 + Math.pow(w, 1.4) * 0.55;
        squares[i].el.setAttribute('transform', `translate(${squares[i].x} ${squares[i].y}) scale(${s.toFixed(3)})`);
        squares[i].el.setAttribute('opacity', (0.14 + Math.pow(w, 1.5) * 0.86).toFixed(3));
      }
    });
          
  },
  // 005 · 2x2 Shape Morph Matrix
  (svg, updaters, el) => {
    
    const centers = [
      { x: 17.5, y: 17.5, phase: 0 },
      { x: 30.5, y: 17.5, phase: 0.9 },
      { x: 30.5, y: 30.5, phase: 1.8 },
      { x: 17.5, y: 30.5, phase: 2.7 }
    ];
    const rects = centers.map((c) => {
      const r = el('rect', {
        x: -4.5, y: -4.5, width: 9, height: 9, rx: 1, fill: INK
      });
      svg.appendChild(r);
      return { el: r, ...c };
    });
    updaters.push((t) => {
      const base = t * 2.8;
      for (const item of rects) {
        const w = (Math.sin(base - item.phase) + 1) * 0.5;
        const rx = 0.8 + w * 3.7;
        const s = 0.86 + w * 0.16;
        item.el.setAttribute('rx', rx.toFixed(2));
        item.el.setAttribute('transform', `translate(${item.x} ${item.y}) scale(${s.toFixed(3)})`);
        item.el.setAttribute('opacity', (0.45 + w * 0.55).toFixed(3));
      }
    });
          
  },
  // 006 · 5-Bar Sinusoidal Equalizer
  (svg, updaters, el) => {
    
    const xs = [2, 7, 12, 17, 22];
    const bars = xs.map((x) => {
      const l = el('line', {
        x1: x, x2: x, y1: 8, y2: 16,
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const phase = t * 4.2;
      for (let i = 0; i < 5; i++) {
        const w = (Math.sin(phase - i * 0.68) + 1) * 0.5;
        const halfH = 3 + w * 7;
        bars[i].setAttribute('y1', (12 - halfH).toFixed(2));
        bars[i].setAttribute('y2', (12 + halfH).toFixed(2));
        bars[i].setAttribute('opacity', (0.32 + w * 0.68).toFixed(3));
      }
    });
          
  },
  // 007 · 8-Dot Comet Ring
  (svg, updaters, el) => {
    
    const dots = [];
    for (let i = 0; i < 8; i++) {
      const c = el('circle', { cx: 24, cy: 24, r: 2, fill: INK });
      svg.appendChild(c);
      dots.push({ el: c, idx: i });
    }
    updaters.push((t) => {
      const rot = t * 2.8;
      for (const d of dots) {
        const a = rot - d.idx * (TAU / 8);
        const frac = 1 - d.idx / 8;
        const rad = 0.75 + Math.pow(frac, 1.5) * 2.35;
        d.el.setAttribute('cx', (24 + Math.cos(a) * 12).toFixed(2));
        d.el.setAttribute('cy', (24 + Math.sin(a) * 12).toFixed(2));
        d.el.setAttribute('r', rad.toFixed(2));
        d.el.setAttribute('opacity', (0.14 + Math.pow(frac, 1.4) * 0.86).toFixed(3));
      }
    });
          
  },
  // 008 · 12-Tick Precision Dial
  (svg, updaters, el) => {
    
    const ticks = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI / 2;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const line = el('line', {
        x1: Math.round(12 + cos * 7),
        y1: Math.round(12 + sin * 7),
        x2: Math.round(12 + cos * 10),
        y2: Math.round(12 + sin * 10),
        stroke: INK,
        'stroke-width': 2,
        'stroke-linecap': 'round'
      });
      svg.appendChild(line);
      ticks.push({ el: line, idx: i });
    }
    updaters.push((t) => {
      const sweep = t * 5.6;
      for (const tk of ticks) {
        const w = (Math.sin(sweep - tk.idx * (TAU / 12)) + 1) * 0.5;
        tk.el.setAttribute('opacity', (0.12 + Math.pow(w, 1.8) * 0.88).toFixed(3));
      }
    });
          
  },
  // 009 · Dual Counter-Orbit on Track
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', {
      cx: 24, cy: 24, r: 13.5, stroke: INK_14, 'stroke-width': 1.6
    }));
    const d1 = el('circle', { cx: 24, cy: 10.5, r: 2.7, fill: INK });
    const d2 = el('circle', { cx: 24, cy: 37.5, r: 2.7, fill: INK_35 });
    svg.appendChild(d2);
    svg.appendChild(d1);
    updaters.push((t) => {
    
      const base = t * 2.2;
      const a1 = base - 0.32 * Math.sin(2 * base) - Math.PI / 2;
      const a2 = -base + 0.32 * Math.sin(2 * base) - Math.PI / 2;
      d1.setAttribute('cx', (24 + Math.cos(a1) * 13.5).toFixed(2));
      d1.setAttribute('cy', (24 + Math.sin(a1) * 13.5).toFixed(2));
      d2.setAttribute('cx', (24 + Math.cos(a2) * 13.5).toFixed(2));
      d2.setAttribute('cy', (24 + Math.sin(a2) * 13.5).toFixed(2));
    });
          
  },
  // 010 · Tri-Node Convergence
  (svg, updaters, el) => {
    
    const dots = [0, 1, 2].map(() => {
      const c = el('circle', { cx: 24, cy: 24, r: 2.8, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const period = 1.6;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const rot = step * (Math.PI / 3) + easeInOutCubic(p) * (Math.PI / 3);
      const dist = 13 - Math.sin(p * Math.PI) * 8.6;
      for (let i = 0; i < 3; i++) {
        const a = rot + i * (TAU / 3) - Math.PI / 2;
        dots[i].setAttribute('cx', (24 + Math.cos(a) * dist).toFixed(2));
        dots[i].setAttribute('cy', (24 + Math.sin(a) * dist).toFixed(2));
      }
    });
          
  },
  // 011 · 6-Petal Radial Clone
  (svg, updaters, el) => {
    
    const petals = [0, 1, 2, 3, 4, 5].map(() => {
      const l = el('line', {
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const period = 1.8;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const rot = step * (Math.PI / 3) + easeInOutCubic(p) * (Math.PI / 3);
      const expand = Math.sin(p * Math.PI);
      const r1 = 3 + expand * 4;
      const r2 = 7 + expand * 4;
      for (let i = 0; i < 6; i++) {
        const a = rot + i * (TAU / 6);
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        petals[i].setAttribute('x1', (12 + cos * r1).toFixed(2));
        petals[i].setAttribute('y1', (12 + sin * r1).toFixed(2));
        petals[i].setAttribute('x2', (12 + cos * r2).toFixed(2));
        petals[i].setAttribute('y2', (12 + sin * r2).toFixed(2));
      }
    });
          
  },
  // 012 · Planetary Rolling Circle
  (svg, updaters, el) => {
    
    const R = 14.5;
    const r = R / 2;
    svg.appendChild(el('circle', {
      cx: 24, cy: 24, r: R, stroke: INK_14, 'stroke-width': 1.6
    }));
    const inner = el('circle', {
      cx: 24, cy: 24, r: r, stroke: INK_35, 'stroke-width': 1.5
    });
    const dot = el('circle', { cx: 24, cy: 24, r: 2.4, fill: INK });
    svg.appendChild(inner);
    svg.appendChild(dot);
    updaters.push((t) => {
      const theta = t * 2.4;
      const cx = 24 + Math.cos(theta) * r;
      const cy = 24 + Math.sin(theta) * r;
      inner.setAttribute('cx', cx.toFixed(2));
      inner.setAttribute('cy', cy.toFixed(2));
    
      const dx = cx + Math.cos(-theta) * r;
      const dy = cy + Math.sin(-theta) * r;
      dot.setAttribute('cx', dx.toFixed(2));
      dot.setAttribute('cy', dy.toFixed(2));
    });
          
  },
  // 013 · Variable-Arc Precision Spinner
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', {
      cx: 12, cy: 12, r: 10, stroke: INK_14, 'stroke-width': 2
    }));
    const g = el('g', { class: 'ld-geo-l13-spin' });
    g.appendChild(el('circle', {
      cx: 12, cy: 12, r: 10, pathLength: 100,
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round',
      class: 'ld-geo-l13-arc'
    }));
    svg.appendChild(g);
          
  },
  // 014 · Dual Nested Counter-Arcs
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', {
      cx: 24, cy: 24, r: 14, stroke: INK_14, 'stroke-width': 1.9
    }));
    svg.appendChild(el('circle', {
      cx: 24, cy: 24, r: 14, stroke: INK, 'stroke-width': 1.9,
      'stroke-linecap': 'round', 'stroke-dasharray': '30 58', class: 'ld-geo-l14-outer'
    }));
    svg.appendChild(el('circle', {
      cx: 24, cy: 24, r: 9, stroke: INK_35, 'stroke-width': 1.9,
      'stroke-linecap': 'round', 'stroke-dasharray': '22 35', class: 'ld-geo-l14-inner'
    }));
          
  },
  // 015 · Triple Concentric Ripple
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', { cx: 12, cy: 12, r: 2.2, fill: INK }));
    [0, -0.8, -1.6].forEach((delay) => {
      const c = el('circle', {
        cx: 12, cy: 12, r: 2, stroke: INK, 'stroke-width': 2, class: 'ld-geo-l15-ring'
      });
      c.style.animationDelay = `${delay}s`;
      svg.appendChild(c);
    });
          
  },
  // 016 · Quartet Segmented Ring
  (svg, updaters, el) => {
    
    const arcs = [0, 1, 2, 3].map(() => {
      const p = el('path', {
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const period = 1.8;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const rot = step * (Math.PI / 2) + easeInOutCubic(p) * (Math.PI / 2);
      const r = 8 + Math.sin(p * Math.PI) * 3;
      const span = Math.PI / 3;
      for (let i = 0; i < 4; i++) {
        const centerA = rot + i * (Math.PI / 2);
        arcs[i].setAttribute('d', describeArc(12, 12, r, centerA - span / 2, centerA + span / 2));
      }
    });
          
  },
  // 017 · 3D Precessing Gyroscope
  (svg, updaters, el) => {
    
    const e1 = el('ellipse', {
      cx: 12, cy: 12, rx: 10, ry: 4, stroke: INK, 'stroke-width': 2
    });
    const e2 = el('ellipse', {
      cx: 12, cy: 12, rx: 10, ry: 4, stroke: INK_35, 'stroke-width': 2
    });
    const core = el('circle', { cx: 12, cy: 12, r: 2, fill: INK });
    svg.appendChild(e2);
    svg.appendChild(e1);
    svg.appendChild(core);
    updaters.push((t) => {
      const rot1 = (t * 68) % 360;
      const rot2 = (-t * 52 + 60) % 360;
      const tilt1 = Math.abs(Math.sin(t * 1.9));
      const tilt2 = Math.abs(Math.cos(t * 1.9));
      const ry1 = 2 + tilt1 * 8;
      const ry2 = 2 + tilt2 * 8;
      e1.setAttribute('ry', ry1.toFixed(2));
      e1.setAttribute('transform', `rotate(${rot1.toFixed(1)} 12 12)`);
      e1.setAttribute('opacity', (0.55 + tilt1 * 0.45).toFixed(3));
      e2.setAttribute('ry', ry2.toFixed(2));
      e2.setAttribute('transform', `rotate(${rot2.toFixed(1)} 12 12)`);
      e2.setAttribute('opacity', (0.28 + tilt2 * 0.42).toFixed(3));
    });
          
  },
  // 018 · Geometric Eclipse Orbit
  (svg, updaters, el) => {
    
    const solid = el('circle', { cx: 24, cy: 24, r: 9.2, fill: INK });
    const ring = el('circle', { cx: 24, cy: 24, r: 9.2, stroke: INK, 'stroke-width': 1.8, fill: 'var(--card)', 'fill-opacity': 0.72 });
    svg.appendChild(solid);
    svg.appendChild(ring);
    updaters.push((t) => {
      const a = t * 2.4;
      const r = 4.8;
      solid.setAttribute('cx', (24 + Math.cos(a) * r).toFixed(2));
      solid.setAttribute('cy', (24 + Math.sin(a) * r).toFixed(2));
      ring.setAttribute('cx', (24 - Math.cos(a) * r).toFixed(2));
      ring.setAttribute('cy', (24 - Math.sin(a) * r).toFixed(2));
    });
          
  },
  // 019 · Triple Nested Twisting Squares
  (svg, updaters, el) => {
    
    const specs = [
      { s: 28, stroke: INK, lag: 0 },
      { s: 20, stroke: INK_35, lag: 0.38 },
      { s: 12, stroke: INK, lag: 0.76 }
    ];
    const rects = specs.map((sp) => {
      const p = 24 - sp.s / 2;
      const r = el('rect', {
        x: p, y: p, width: sp.s, height: sp.s, rx: 2.2,
        stroke: sp.stroke, 'stroke-width': 1.75
      });
      svg.appendChild(r);
      return { el: r, lag: sp.lag };
    });
    updaters.push((t) => {
      for (const item of rects) {
        const deg = Math.sin(t * 2.1 - item.lag) * 45;
        item.el.setAttribute('transform', `rotate(${deg.toFixed(2)} 24 24)`);
      }
    });
          
  },
  // 020 · Diamond-Square Counterbeat
  (svg, updaters, el) => {
    
    const outer = el('rect', {
      x: 13, y: 13, width: 22, height: 22, rx: 2.4,
      stroke: INK, 'stroke-width': 1.85
    });
    const inner = el('rect', {
      x: 17.5, y: 17.5, width: 13, height: 13, rx: 1.8,
      fill: INK
    });
    svg.appendChild(outer);
    svg.appendChild(inner);
    updaters.push((t) => {
      const period = 1.4;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const e = easeInOutQuart(p);
      const degOut = (step + e) * 90;
      const degIn = 45 - (step + e) * 90;
      const breath = Math.sin(p * Math.PI);
      const sOut = 1 - breath * 0.08;
      const sIn = 1 + breath * 0.1;
      outer.setAttribute('transform', `translate(24 24) rotate(${degOut.toFixed(2)}) scale(${sOut.toFixed(3)}) translate(-24 -24)`);
      inner.setAttribute('transform', `translate(24 24) rotate(${degIn.toFixed(2)}) scale(${sIn.toFixed(3)}) translate(-24 -24)`);
    });
          
  },
  // 021 · Isometric Cube Contour Trace
  (svg, updaters, el) => {
    
    const hex = 'M24 9 L37 16.5 L37 31.5 L24 39 L11 31.5 L11 16.5 Z';
    svg.appendChild(el('path', {
      d: hex, stroke: INK_14, 'stroke-width': 1.8, 'stroke-linejoin': 'round'
    }));
    svg.appendChild(el('path', {
      d: 'M24 24 L24 39 M24 24 L37 16.5 M24 24 L11 16.5',
      stroke: INK_14, 'stroke-width': 1.5, 'stroke-linecap': 'round'
    }));
    svg.appendChild(el('path', {
      d: hex, stroke: INK, 'stroke-width': 2,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'ld-geo-l21-trace'
    }));
          
  },
  // 022 · Dual Opposing Pill Sliders
  (svg, updaters, el) => {
    
    svg.appendChild(el('line', {
      x1: 2, y1: 7, x2: 22, y2: 7,
      stroke: INK_14, 'stroke-width': 2, 'stroke-linecap': 'round'
    }));
    svg.appendChild(el('line', {
      x1: 2, y1: 17, x2: 22, y2: 17,
      stroke: INK_14, 'stroke-width': 2, 'stroke-linecap': 'round'
    }));
    const p1 = el('line', {
      x1: 3, y1: 7, x2: 11, y2: 7,
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
    });
    const p2 = el('line', {
      x1: 13, y1: 17, x2: 21, y2: 17,
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
    });
    svg.appendChild(p1);
    svg.appendChild(p2);
    updaters.push((t) => {
      const s = Math.sin(t * 2.8);
      const halfLen = 4 + (1 - Math.abs(s)) * 2;
      const cx1 = 12 + s * 6;
      const cx2 = 12 - s * 6;
      p1.setAttribute('x1', (cx1 - halfLen).toFixed(2));
      p1.setAttribute('x2', (cx1 + halfLen).toFixed(2));
      p2.setAttribute('x1', (cx2 - halfLen).toFixed(2));
      p2.setAttribute('x2', (cx2 + halfLen).toFixed(2));
    });
          
  },
  // 023 · 4-Quadrant Sequential Fold
  (svg, updaters, el) => {
    
    const quads = [
      { x: 13, y: 13, delay: '0s' },
      { x: 25, y: 13, delay: '0.22s' },
      { x: 25, y: 25, delay: '0.44s' },
      { x: 13, y: 25, delay: '0.66s' }
    ];
    quads.forEach((q) => {
      const r = el('rect', {
        x: q.x, y: q.y, width: 10, height: 10, rx: 2,
        fill: INK, class: 'ld-geo-l23-q'
      });
      r.style.transformOrigin = `${q.x + 5}px ${q.y + 5}px`;
      r.style.animationDelay = q.delay;
      svg.appendChild(r);
    });
          
  },
  // 024 · Equilateral Triangle Vertex Orbit
  (svg, updaters, el) => {
    
    const poly = el('polygon', {
      stroke: INK_14, 'stroke-width': 1.6, 'stroke-linejoin': 'round'
    });
    svg.appendChild(poly);
    const dots = [0, 1, 2].map(() => {
      const c = el('circle', { cx: 24, cy: 24, r: 2.7, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const period = 1.35;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const rot = (step + easeInOutCubic(p)) * (TAU / 3) - Math.PI / 2;
      const r = 11.5 + Math.sin(p * Math.PI) * 3.2;
      const pts = [];
      for (let i = 0; i < 3; i++) {
        const a = rot + i * (TAU / 3);
        const x = 24 + Math.cos(a) * r;
        const y = 24 + Math.sin(a) * r;
        dots[i].setAttribute('cx', x.toFixed(2));
        dots[i].setAttribute('cy', y.toFixed(2));
        pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
      }
      poly.setAttribute('points', pts.join(' '));
    });
          
  },
  // 025 · Infinity / Lissajous Track
  (svg, updaters, el) => {
    const N = 80;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const x = 24 + Math.sin(a) * 14.5;
      const y = 24 + Math.sin(2 * a) * 7.5;
      d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    d += 'Z';
    svg.appendChild(el('path', {
      d, stroke: INK_14, 'stroke-width': 2, 'stroke-linejoin': 'round'
    }));
    const active = el('path', {
      d, stroke: INK, 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    svg.appendChild(active);
    const totalLen = active.getTotalLength();
    const segLen = totalLen * 0.28;
    active.setAttribute('stroke-dasharray', `${segLen.toFixed(2)} ${(totalLen - segLen).toFixed(2)}`);
    updaters.push((t) => {
      const offset = -(t * totalLen * 0.55) % totalLen;
      active.setAttribute('stroke-dashoffset', offset.toFixed(2));
    });
          
  },
  // 026 · 4-Dot Traveling Wave
  (svg, updaters, el) => {
    
    const xs = [3, 9, 15, 21];
    const dots = xs.map((x) => {
      const c = el('circle', { cx: x, cy: 12, r: 2, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const phase = t * 4.4;
      for (let i = 0; i < 4; i++) {
        const s = Math.sin(phase - i * 0.8);
        dots[i].setAttribute('cy', (12 - s * 6).toFixed(2));
        dots[i].setAttribute('opacity', (0.35 + ((s + 1) * 0.5) * 0.65).toFixed(3));
      }
    });
          
  },
  // 027 · Minimalist Geometric Cradle
  (svg, updaters, el) => {
    
    const baseX = [16.5, 21.5, 26.5, 31.5];
    const dots = baseX.map((x) => {
      const c = el('circle', { cx: x, cy: 24, r: 2.4, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const s = Math.sin(t * 3.8);
      const leftSwing = Math.max(0, -s);
      const rightSwing = Math.max(0, s);
      const lx = baseX[0] - leftSwing * 7.8;
      const ly = 24 - Math.pow(leftSwing, 1.5) * 4.2;
      const rx = baseX[3] + rightSwing * 7.8;
      const ry = 24 - Math.pow(rightSwing, 1.5) * 4.2;
      dots[0].setAttribute('cx', lx.toFixed(2));
      dots[0].setAttribute('cy', ly.toFixed(2));
      dots[3].setAttribute('cx', rx.toFixed(2));
      dots[3].setAttribute('cy', ry.toFixed(2));
    });
          
  },
  // 028 · AI 4-Point Astroid Sparkle
  (svg, updaters, el) => {
    
    const outerPath = 'M24 9 Q24 24 39 24 Q24 24 24 39 Q24 24 9 24 Q24 24 24 9 Z';
    const innerPath = 'M24 14 Q24 24 34 24 Q24 24 24 34 Q24 24 14 24 Q24 24 24 14 Z';
    svg.appendChild(el('path', {
      d: outerPath, stroke: INK, 'stroke-width': 1.5, class: 'ld-geo-l28-outer'
    }));
    svg.appendChild(el('path', {
      d: innerPath, fill: INK, class: 'ld-geo-l28-inner'
    }));
          
  },
  // 029 · Viewfinder Framing Brackets
  (svg, updaters, el) => {
    
    const centerSq = el('rect', {
      x: -2, y: -2, width: 4, height: 4, rx: 1, fill: INK
    });
    svg.appendChild(centerSq);
    const dirs = [
      { sx: -1, sy: -1 },
      { sx:  1, sy: -1 },
      { sx:  1, sy:  1 },
      { sx: -1, sy:  1 }
    ];
    const brackets = dirs.map(() => {
      const p = el('path', {
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const w = (Math.sin(t * 2.8) + 1) * 0.5;
      const e = easeInOutSine(w);
      const offset = 7 + e * 4;
      const arm = 4;
      const sqScale = 1.25 - e * 0.55;
      centerSq.setAttribute('transform', `translate(12 12) scale(${sqScale.toFixed(3)})`);
      centerSq.setAttribute('opacity', (1 - e * 0.55).toFixed(3));
      dirs.forEach((d, i) => {
        const cx = 12 + d.sx * offset;
        const cy = 12 + d.sy * offset;
        const p1x = cx - d.sx * arm;
        const p2y = cy - d.sy * arm;
        brackets[i].setAttribute(
          'd',
          `M ${p1x.toFixed(2)} ${cy.toFixed(2)} L ${cx.toFixed(2)} ${cy.toFixed(2)} L ${cx.toFixed(2)} ${p2y.toFixed(2)}`
        );
      });
    });
          
  },
  // 030 · 6-Node Harmonic Rosette
  (svg, updaters, el) => {
    
    const rings = [0, 1, 2, 3, 4, 5].map(() => {
      const c = el('circle', {
        cx: 24, cy: 24, r: 4.5, stroke: INK, 'stroke-width': 1.75
      });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const period = 2.0;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const rot = step * (Math.PI / 3) + easeInOutCubic(p) * (Math.PI / 3);
      const expand = Math.sin(p * Math.PI);
      const dist = 4.6 + expand * 5.8;
      const rad = 4.0 + expand * 1.4;
      for (let i = 0; i < 6; i++) {
        const a = rot + i * (TAU / 6);
        rings[i].setAttribute('cx', (24 + Math.cos(a) * dist).toFixed(2));
        rings[i].setAttribute('cy', (24 + Math.sin(a) * dist).toFixed(2));
        rings[i].setAttribute('r', rad.toFixed(2));
      }
    });
          
  },
  // 031 · Isometric Wireframe Cube
  (svg, updaters, el) => {
    
    const verts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1,  1], [1, -1,  1], [1, 1,  1], [-1, 1,  1]
    ];
    const edgePairs = [
      [0,1],[1,2],[2,3],[3,0],
      [4,5],[5,6],[6,7],[7,4],
      [0,4],[1,5],[2,6],[3,7]
    ];
    const lines = edgePairs.map(() => {
      const l = el('line', {
        stroke: INK, 'stroke-width': 1.6, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    const pitch = Math.atan(1 / Math.SQRT2);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    updaters.push((t) => {
      const yaw = t * 0.95;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const scale = 8.8 + Math.sin(t * 2.2) * 0.7;
      const proj = verts.map(([vx, vy, vz]) => {
        const x1 = vx * cy - vz * sy;
        const z1 = vx * sy + vz * cy;
        const y2 = vy * cp - z1 * sp;
        const z2 = vy * sp + z1 * cp;
        return { x: 24 + x1 * scale, y: 24 + y2 * scale, z: z2 };
      });
      edgePairs.forEach(([a, b], i) => {
        const pa = proj[a], pb = proj[b];
        const avgZ = (pa.z + pb.z) * 0.5;
        const op = 0.24 + ((avgZ + 1.5) / 3) * 0.76;
        lines[i].setAttribute('x1', pa.x.toFixed(2));
        lines[i].setAttribute('y1', pa.y.toFixed(2));
        lines[i].setAttribute('x2', pb.x.toFixed(2));
        lines[i].setAttribute('y2', pb.y.toFixed(2));
        lines[i].setAttribute('opacity', Math.max(0.18, Math.min(1, op)).toFixed(3));
      });
    });
          
  },
  // 032 · Parametric Lissajous Loop
  (svg, updaters, el) => {
    
    const N = 120;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const x = 24 + Math.sin(2 * a) * 14.2;
      const y = 24 + Math.sin(3 * a) * 12.2;
      d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    d += 'Z';
    svg.appendChild(el('path', {
      d, stroke: INK_14, 'stroke-width': 1.5, 'stroke-linejoin': 'round'
    }));
    const seg = el('path', {
      d, stroke: INK, 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    svg.appendChild(seg);
    const dot = el('circle', { cx: 24, cy: 24, r: 2.2, fill: INK });
    svg.appendChild(dot);
    const totalLen = seg.getTotalLength();
    const segLen = totalLen * 0.22;
    seg.setAttribute('stroke-dasharray', `${segLen.toFixed(2)} ${(totalLen - segLen).toFixed(2)}`);
    updaters.push((t) => {
      const frac = (t * 0.28) % 1;
      const dist = frac * totalLen;
      seg.setAttribute('stroke-dashoffset', (-(dist - segLen)).toFixed(2));
      const pt = seg.getPointAtLength(dist);
      dot.setAttribute('cx', pt.x.toFixed(2));
      dot.setAttribute('cy', pt.y.toFixed(2));
    });
          
  },
  // 033 · Concentric Vernier Rings
  (svg, updaters, el) => {
    
    const specs = [
      // 间距按圆周长整除，避免接缝处两根刻度并成长条
      { r: 10, dash: '2.5 3.783', op: 1, speed: 34 },
      { r: 7, dash: '2.5 3.783', op: 0.52, speed: -51 },
      { r: 4,  dash: '1.5 4.783', op: 0.28, speed: 68 }
    ];
    const rings = specs.map((s) => {
      const c = el('circle', {
        cx: 12, cy: 12, r: s.r, stroke: INK, 'stroke-width': 1.5,
        'stroke-linecap': 'butt', 'stroke-dasharray': s.dash, opacity: s.op
      });
      svg.appendChild(c);
      return { el: c, speed: s.speed };
    });
    updaters.push((t) => {
      for (const r of rings) {
        r.el.setAttribute('transform', `rotate(${((t * r.speed) % 360).toFixed(2)} 12 12)`);
      }
    });
          
  },
  // 034 · AI Astroid Sparkle Morph
  (svg, updaters, el) => {
    
    const star = el('path', {
      stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', fill: INK, 'fill-opacity': 0.08
    });
    svg.appendChild(star);
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.5) + 1) * 0.5);
      const R = 11 - w * 0.4;
      const c = w * 6.4;
      const d = [
        `M 12 ${(12 - R).toFixed(2)}`,
        `Q ${(12 + c).toFixed(2)} ${(12 - c).toFixed(2)} ${(12 + R).toFixed(2)} 12`,
        `Q ${(12 + c).toFixed(2)} ${(12 + c).toFixed(2)} 12 ${(12 + R).toFixed(2)}`,
        `Q ${(12 - c).toFixed(2)} ${(12 + c).toFixed(2)} ${(12 - R).toFixed(2)} 12`,
        `Q ${(12 - c).toFixed(2)} ${(12 - c).toFixed(2)} 12 ${(12 - R).toFixed(2)} Z`
      ].join(' ');
      star.setAttribute('d', d);
      const rot = w * 45;
      star.setAttribute('transform', `rotate(${rot.toFixed(2)} 12 12)`);
    });
          
  },
  // 035 · Infinite Square Tunnel
  (svg, updaters, el) => {
    
    const squares = [0, 1, 2, 3, 4].map(() => {
      const r = el('rect', {
        x: 24, y: 24, width: 0, height: 0, rx: 1.8,
        stroke: INK, 'stroke-width': 1.6
      });
      svg.appendChild(r);
      return r;
    });
    updaters.push((t) => {
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.42 + i / 5) % 1;
        const s = 2 + Math.pow(p, 1.55) * 30;
        const op = Math.sin(p * Math.PI);
        const pos = 24 - s / 2;
        squares[i].setAttribute('x', pos.toFixed(2));
        squares[i].setAttribute('y', pos.toFixed(2));
        squares[i].setAttribute('width', s.toFixed(2));
        squares[i].setAttribute('height', s.toFixed(2));
        squares[i].setAttribute('rx', (0.6 + p * 2.6).toFixed(2));
        squares[i].setAttribute('opacity', op.toFixed(3));
      }
    });
          
  },
  // 036 · Tri-Bar Aperture Lock
  (svg, updaters, el) => {
    
    const bars = [0, 1, 2].map(() => {
      const l = el('line', {
        stroke: INK, 'stroke-width': 2.2, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const rot = t * 1.1;
      const w = easeInOutSine((Math.sin(t * 2.8) + 1) * 0.5);
      const dist = 4.6 + w * 4.6;
      const slide = (w - 0.5) * 4.5;
      const halfLen = 7.2;
      for (let i = 0; i < 3; i++) {
        const a = rot + i * (TAU / 3);
        const nx = Math.cos(a), ny = Math.sin(a);
        const tx = -ny, ty = nx;
        const cx = 24 + nx * dist + tx * slide;
        const cy = 24 + ny * dist + ty * slide;
        bars[i].setAttribute('x1', (cx - tx * halfLen).toFixed(2));
        bars[i].setAttribute('y1', (cy - ty * halfLen).toFixed(2));
        bars[i].setAttribute('x2', (cx + tx * halfLen).toFixed(2));
        bars[i].setAttribute('y2', (cy + ty * halfLen).toFixed(2));
      }
    });
          
  },
  // 037 · Harmonic 7-Bar Wave
  (svg, updaters, el) => {
    
    const bars = [];
    for (let i = 0; i < 7; i++) {
      const x = 3 + i * 3;
      const l = el('line', {
        x1: x, x2: x, y1: 9, y2: 15,
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      bars.push(l);
    }
    updaters.push((t) => {
      const phase = t * 4.4;
      for (let i = 0; i < 7; i++) {
        const w = (Math.sin(phase - i * 0.58) + 1) * 0.5;
        const env = 0.65 + 0.35 * Math.sin((i / 6) * Math.PI);
        const h = (2 + w * 9) * env;
        bars[i].setAttribute('y1', (12 - h).toFixed(2));
        bars[i].setAttribute('y2', (12 + h).toFixed(2));
        bars[i].setAttribute('opacity', (0.28 + w * 0.72).toFixed(3));
      }
    });
          
  },
  // 038 · Double-Helix Bead Strand
  (svg, updaters, el) => {
    
    const rungs = [];
    const strandA = [];
    const strandB = [];
    for (let i = 0; i < 6; i++) {
      const y = 2 + i * 4;
      const rung = el('line', { y1: y, y2: y, stroke: INK_14, 'stroke-width': 2 });
      svg.appendChild(rung);
      rungs.push(rung);
      const a = el('circle', { cy: y, r: 2, fill: INK });
      const b = el('circle', { cy: y, r: 2, fill: INK });
      svg.appendChild(a);
      svg.appendChild(b);
      strandA.push(a);
      strandB.push(b);
    }
    updaters.push((t) => {
      const base = t * 3.1;
      for (let i = 0; i < 6; i++) {
        const ph = base + i * 0.55;
        const s = Math.sin(ph);
        const c = Math.cos(ph);
        const xa = 12 + s * 7;
        const xb = 12 - s * 7;
        rungs[i].setAttribute('x1', xa.toFixed(2));
        rungs[i].setAttribute('x2', xb.toFixed(2));
        strandA[i].setAttribute('cx', xa.toFixed(2));
        strandA[i].setAttribute('r', (1.5 + c * 0.5).toFixed(2));
        strandA[i].setAttribute('opacity', (0.58 + c * 0.42).toFixed(3));
        strandB[i].setAttribute('cx', xb.toFixed(2));
        strandB[i].setAttribute('r', (1.5 - c * 0.5).toFixed(2));
        strandB[i].setAttribute('opacity', (0.58 - c * 0.42).toFixed(3));
      }
    });
          
  },
  // 039 · Boolean Venn Merge
  (svg, updaters, el) => {
    const r = 7;
    const defs = el('defs');
    const makeMask = (id) => {
      const m = el('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 24, height: 24 });
      m.appendChild(el('rect', { x: 0, y: 0, width: 24, height: 24, fill: '#fff' }));
      const hole = el('circle', { cx: 12, cy: 12, r: 0, fill: '#000' });
      m.appendChild(hole);
      defs.appendChild(m);
      return hole;
    };
    // 上下两个交点分别在左圆与右圆上留出透明穿插缺口，合并时缺口收缩归零
    const hole1 = makeMask('ld-geo-l39-m1');
    const hole2 = makeMask('ld-geo-l39-m2');
    svg.appendChild(defs);

    const g = el('g');
    const c1 = el('circle', { cx: 12, cy: 12, r, stroke: INK, 'stroke-width': 2, mask: 'url(#ld-geo-l39-m1)' });
    const c2 = el('circle', { cx: 12, cy: 12, r, stroke: INK, 'stroke-width': 2, mask: 'url(#ld-geo-l39-m2)' });
    g.appendChild(c1);
    g.appendChild(c2);
    svg.appendChild(g);

    updaters.push((t) => {
      const period = 2.2;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const rot = step * 90 + (p > 0.72 ? easeInOutCubic((p - 0.72) / 0.28) * 90 : 0);
      let k;
      if (p < 0.3) k = 1 - easeInOutCubic(p / 0.3);
      else if (p < 0.42) k = 0;
      else if (p < 0.72) k = easeInOutCubic((p - 0.42) / 0.3);
      else k = 1;
      const d = 3.5 * k;
      const yOff = Math.sqrt(Math.max(0, r * r - d * d));
      const gapR = d < 0.05 ? 0 : 2.5 * Math.min(1, d / 1.4);

      c1.setAttribute('cx', (12 - d).toFixed(2));
      c2.setAttribute('cx', (12 + d).toFixed(2));
      hole1.setAttribute('cy', (12 + yOff).toFixed(2));
      hole1.setAttribute('r', gapR.toFixed(2));
      hole2.setAttribute('cy', (12 - yOff).toFixed(2));
      hole2.setAttribute('r', gapR.toFixed(2));
      g.setAttribute('transform', `rotate(${rot.toFixed(2)} 12 12)`);
    });
  },
  // 040 · 12-Spoke Shutter Ticks
  (svg, updaters, el) => {
    
    const spokes = [];
    for (let i = 0; i < 12; i++) {
      const l = el('line', {
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      spokes.push({ el: l, a: (i / 12) * TAU - Math.PI / 2, i });
    }
    updaters.push((t) => {
      const phase = t * 5.0;
      for (const s of spokes) {
        const w = (Math.sin(phase - s.i * (TAU / 12)) + 1) * 0.5;
        const r1 = 6 - w * 2;
        const r2 = 8 + w * 3;
        const cos = Math.cos(s.a), sin = Math.sin(s.a);
        s.el.setAttribute('x1', (12 + cos * r1).toFixed(2));
        s.el.setAttribute('y1', (12 + sin * r1).toFixed(2));
        s.el.setAttribute('x2', (12 + cos * r2).toFixed(2));
        s.el.setAttribute('y2', (12 + sin * r2).toFixed(2));
        s.el.setAttribute('opacity', (0.18 + w * 0.82).toFixed(3));
      }
    });
          
  },
  // 041 · Phyllotaxis Golden Bloom
  (svg, updaters, el) => {
    
    const GOLDEN = Math.PI * (3 - Math.sqrt(5));
    const dots = [];
    for (let i = 0; i < 13; i++) {
      const c = el('circle', { cx: 12, cy: 12, r: 2, fill: INK });
      svg.appendChild(c);
      dots.push({ el: c, i });
    }
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.1) + 1) * 0.5);
      const rot = t * 0.65;
      const spread = 1 + w * 1.6;
      for (const d of dots) {
        const a = d.i * GOLDEN + rot;
        const r = Math.sqrt(d.i) * spread;
        d.el.setAttribute('cx', (12 + Math.cos(a) * r).toFixed(2));
        d.el.setAttribute('cy', (12 + Math.sin(a) * r).toFixed(2));
        d.el.setAttribute('r', (1 + (1 - d.i / 18) * (0.4 + w * 0.6)).toFixed(2));
        d.el.setAttribute('opacity', (0.25 + (1 - d.i / 14) * 0.75).toFixed(3));
      }
    });
          
  },
  // 042 · Origami Quadrant Fold
  (svg, updaters, el) => {
    
    const tris = [
      { pts: '11,11 24,11 24,24', cx: 24, cy: 24, phase: 0 },
      { pts: '37,11 37,24 24,24', cx: 24, cy: 24, phase: 0.25 },
      { pts: '37,37 24,37 24,24', cx: 24, cy: 24, phase: 0.5 },
      { pts: '11,37 11,24 24,24', cx: 24, cy: 24, phase: 0.75 }
    ];
    const polys = tris.map((tr) => {
      const p = el('polygon', { points: tr.pts, fill: INK });
      svg.appendChild(p);
      return { el: p, phase: tr.phase };
    });
    updaters.push((t) => {
      const period = 2.0;
      for (const item of polys) {
        const local = ((t / period - item.phase) % 1 + 1) % 1;
        let fold = 1;
        if (local < 0.35) {
          fold = Math.cos(easeInOutSine(local / 0.35) * Math.PI);
        } else if (local < 0.7) {
          fold = -Math.cos(easeInOutSine((local - 0.35) / 0.35) * Math.PI);
        }
        const sy = Math.max(0.08, Math.abs(fold));
        item.el.setAttribute('transform', `translate(24 24) scale(1 ${sy.toFixed(3)}) translate(-24 -24)`);
        item.el.setAttribute('opacity', (0.16 + sy * 0.84).toFixed(3));
      }
    });
          
  },
  // 043 · Bezier Handle Flex
  (svg, updaters, el) => {
    
    const h1 = el('line', { x1: 10, y1: 24, stroke: INK_35, 'stroke-width': 1.2 });
    const h2 = el('line', { x1: 38, y1: 24, stroke: INK_35, 'stroke-width': 1.2 });
    const curve = el('path', { stroke: INK, 'stroke-width': 1.8, 'stroke-linecap': 'round' });
    const a1 = el('circle', { cx: 10, cy: 24, r: 2.0, fill: INK });
    const a2 = el('circle', { cx: 38, cy: 24, r: 2.0, fill: INK });
    const c1 = el('circle', { r: 1.9, stroke: INK, 'stroke-width': 1.4, fill: 'var(--card)' });
    const c2 = el('circle', { r: 1.9, stroke: INK, 'stroke-width': 1.4, fill: 'var(--card)' });
    svg.append(h1, h2, curve, a1, a2, c1, c2);
    updaters.push((t) => {
      const dy = Math.sin(t * 2.6) * 13.5;
      const x1 = 17, y1 = 24 - dy;
      const x2 = 31, y2 = 24 + dy;
      curve.setAttribute('d', `M 10 24 C ${x1} ${y1.toFixed(2)}, ${x2} ${y2.toFixed(2)}, 38 24`);
      h1.setAttribute('x2', x1); h1.setAttribute('y2', y1.toFixed(2));
      h2.setAttribute('x2', x2); h2.setAttribute('y2', y2.toFixed(2));
      c1.setAttribute('cx', x1); c1.setAttribute('cy', y1.toFixed(2));
      c2.setAttribute('cx', x2); c2.setAttribute('cy', y2.toFixed(2));
    });
          
  },
  // 044 · Twin Tilted Elliptical Orbits
  (svg, updaters, el) => {
    
    const rx = 15, ry = 6.2;
    svg.appendChild(el('ellipse', {
      cx: 24, cy: 24, rx, ry, stroke: INK_14, 'stroke-width': 1.5, transform: 'rotate(45 24 24)'
    }));
    svg.appendChild(el('ellipse', {
      cx: 24, cy: 24, rx, ry, stroke: INK_14, 'stroke-width': 1.5, transform: 'rotate(-45 24 24)'
    }));
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 2.3, fill: INK }));
    const d1 = el('circle', { r: 2.1, fill: INK });
    const d2 = el('circle', { r: 2.1, fill: INK });
    svg.append(d1, d2);
    const c45 = Math.SQRT1_2;
    updaters.push((t) => {
      const a1 = t * 2.2;
      const x1 = Math.cos(a1) * rx, y1 = Math.sin(a1) * ry;
      d1.setAttribute('cx', (24 + (x1 - y1) * c45).toFixed(2));
      d1.setAttribute('cy', (24 + (x1 + y1) * c45).toFixed(2));
      const a2 = -t * 4.4;
      const x2 = Math.cos(a2) * rx, y2 = Math.sin(a2) * ry;
      d2.setAttribute('cx', (24 + (x2 + y2) * c45).toFixed(2));
      d2.setAttribute('cy', (24 + (-x2 + y2) * c45).toFixed(2));
    });
          
  },
  // 045 · 3x3 Sliding Tile Matrix
  (svg, updaters, el) => {
    const slots = [
      [11.5, 11.5], [20.5, 11.5], [29.5, 11.5],
      [29.5, 20.5], [29.5, 29.5], [20.5, 29.5],
      [11.5, 29.5], [11.5, 20.5]
    ];
    
    svg.appendChild(el('rect', {
      x: 20.5, y: 20.5, width: 7, height: 7, rx: 1.5, fill: INK, opacity: 0.22
    }));
    const tiles = [];
    for (let i = 0; i < 7; i++) {
      const r = el('rect', { width: 7, height: 7, rx: 1.5, fill: INK });
      svg.appendChild(r);
      tiles.push(r);
    }
    updaters.push((t) => {
      const period = 0.34;
      const step = Math.floor(t / period);
      const e = easeInOutQuart((t % period) / period);
    
      for (let i = 0; i < 7; i++) {
        const slotIdx = (i + Math.floor((step + (i === 0 ? 0 : 0)) / 1)) % 8;
        const movingTile = ((7 - (step % 7)) % 7);
        const curPos = (i + Math.floor((step + i) / 7)) % 8;
    
        const emptySlot = (8 - (step % 8)) % 8;
        const targetSlot = (emptySlot + 1 + i) % 8;
        if (i === 0) {
          const from = slots[targetSlot];
          const to = slots[emptySlot];
          tiles[i].setAttribute('x', (from[0] + (to[0] - from[0]) * e).toFixed(2));
          tiles[i].setAttribute('y', (from[1] + (to[1] - from[1]) * e).toFixed(2));
        } else {
          const pos = slots[targetSlot];
          tiles[i].setAttribute('x', pos[0].toFixed(2));
          tiles[i].setAttribute('y', pos[1].toFixed(2));
        }
      }
    });
          
  },
  // 046 · Counter-Rotating Half-Arcs
  (svg, updaters, el) => {
    
    const specs = [
      { r: 14.5, speed: 90,   op: 1.0 },
      { r: 10.5, speed: -135, op: 0.55 },
      { r: 6.5,  speed: 180,  op: 0.32 }
    ];
    const arcs = specs.map((s) => {
      const p = el('path', {
        d: describeArc(24, 24, s.r, -Math.PI / 2, Math.PI / 2),
        stroke: INK, 'stroke-width': 1.75, 'stroke-linecap': 'round', opacity: s.op
      });
      svg.appendChild(p);
      return { el: p, speed: s.speed };
    });
    updaters.push((t) => {
      for (const a of arcs) {
        a.el.setAttribute('transform', `rotate(${((t * a.speed) % 360).toFixed(2)} 24 24)`);
      }
    });
          
  },
  // 047 · Continuous Polygon Morph
  (svg, updaters, el) => {
    
    const path = el('path', {
      stroke: INK, 'stroke-width': 1.75, 'stroke-linejoin': 'round'
    });
    svg.appendChild(path);
    const N = 60;
    const sides = [3, 4, 5, 6, 36];
    function polyRadius(theta, n) {
      if (n >= 30) return 14;
      const sector = TAU / n;
      const rel = ((theta % sector) + sector) % sector - sector / 2;
      return (14 * Math.cos(sector / 2)) / Math.cos(rel);
    }
    updaters.push((t) => {
      const period = 1.25;
      const idx = Math.floor(t / period) % sides.length;
      const next = (idx + 1) % sides.length;
      const e = easeInOutCubic((t % period) / period);
      const n1 = sides[idx], n2 = sides[next];
      const rot = t * 0.45 - Math.PI / 2;
      let d = '';
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU;
        const r = polyRadius(a, n1) * (1 - e) + polyRadius(a, n2) * e;
        const x = 24 + Math.cos(a + rot) * r;
        const y = 24 + Math.sin(a + rot) * r;
        d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
      }
      path.setAttribute('d', d + 'Z');
    });
          
  },
  // 048 · Crosshair Calibration Brackets
  (svg, updaters, el) => {
    
    const plus = el('g');
    plus.appendChild(el('line', {
      x1: 20, y1: 24, x2: 28, y2: 24, stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round'
    }));
    plus.appendChild(el('line', {
      x1: 24, y1: 20, x2: 24, y2: 28, stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round'
    }));
    svg.appendChild(plus);
    const dirs = [[-1,-1],[1,-1],[1,1],[-1,1]];
    const brackets = dirs.map(() => {
      const p = el('path', {
        stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const e = easeInOutSine((Math.sin(t * 2.6) + 1) * 0.5);
      const off = 10.5 + e * 4.5;
      const arm = 4.6;
      plus.setAttribute('transform', `rotate(${((t * 48) % 360).toFixed(2)} 24 24)`);
      dirs.forEach(([sx, sy], i) => {
        const cx = 24 + sx * off, cy = 24 + sy * off;
        brackets[i].setAttribute(
          'd',
          `M ${(cx - sx * arm).toFixed(2)} ${cy.toFixed(2)} L ${cx.toFixed(2)} ${cy.toFixed(2)} L ${cx.toFixed(2)} ${(cy - sy * arm).toFixed(2)}`
        );
      });
    });
          
  },
  // 049 · Diagonal Isometric Slats
  (svg, updaters, el) => {
    
    const g = el('g', { transform: 'rotate(-45 24 24)' });
    const slats = [];
    for (let i = 0; i < 5; i++) {
      const y = 14 + i * 5;
      const l = el('line', {
        y1: y, y2: y, stroke: INK, 'stroke-width': 2.1, 'stroke-linecap': 'round'
      });
      g.appendChild(l);
      slats.push(l);
    }
    svg.appendChild(g);
    updaters.push((t) => {
      const phase = t * 3.2;
      for (let i = 0; i < 5; i++) {
        const s = Math.sin(phase - i * 0.55);
        const cx = 24 + s * 5.2;
        const half = 6.8 + (1 - Math.abs(s)) * 2.2;
        slats[i].setAttribute('x1', (cx - half).toFixed(2));
        slats[i].setAttribute('x2', (cx + half).toFixed(2));
        slats[i].setAttribute('opacity', (0.35 + ((s + 1) * 0.5) * 0.65).toFixed(3));
      }
    });
          
  },
  // 050 · Concentric Ripple Echoes
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 1.6, fill: INK }));
    const rings = [0, 1, 2].map(() => {
      const c = el('circle', { cx: 24, cy: 24, r: 1.6, stroke: INK, 'stroke-width': 1.6 });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.48 + i / 3) % 1;
        const ease = 1 - Math.pow(1 - p, 2.2);
        const r = 1.6 + ease * 14.2;
        const op = (1 - p) * Math.min(1, p * 6);
        rings[i].setAttribute('r', r.toFixed(2));
        rings[i].setAttribute('opacity', op.toFixed(3));
      }
    });
          
  },
  // 051 · Interlocking Escapement Gears
  (svg, updaters, el) => {
    
    const r = 8.2;
    const g1 = el('circle', {
      cx: 15.8, cy: 24, r, stroke: INK, 'stroke-width': 1.75,
      'stroke-linecap': 'round', 'stroke-dasharray': '3.4 3.04'
    });
    const g2 = el('circle', {
      cx: 32.2, cy: 24, r, stroke: INK, 'stroke-width': 1.75,
      'stroke-linecap': 'round', 'stroke-dasharray': '3.4 3.04', opacity: 0.55
    });
    svg.append(
      g1, g2,
      el('circle', { cx: 15.8, cy: 24, r: 1.5, fill: INK }),
      el('circle', { cx: 32.2, cy: 24, r: 1.5, fill: INK, opacity: 0.55 })
    );
    updaters.push((t) => {
      const deg = (t * 58) % 360;
      g1.setAttribute('transform', `rotate(${deg.toFixed(2)} 15.8 24)`);
      g2.setAttribute('transform', `rotate(${(-deg + 22.5).toFixed(2)} 32.2 24)`);
    });
          
  },
  // 052 · Moire Offset Dot Lattice
  (svg, updaters, el) => {
    
    const coords = [14.5, 24, 33.5];
    const baseG = el('g', { opacity: 0.24 });
    const topG = el('g');
    for (const y of coords) {
      for (const x of coords) {
        baseG.appendChild(el('circle', { cx: x, cy: y, r: 1.85, fill: INK }));
        topG.appendChild(el('circle', { cx: x, cy: y, r: 1.85, fill: INK }));
      }
    }
    svg.append(baseG, topG);
    updaters.push((t) => {
      const a = t * 2.6;
      const dx = Math.cos(a) * 2.6;
      const dy = Math.sin(a) * 2.6;
      topG.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    });
          
  },
  // 053 · Spirograph 5-Petal Trace
  (svg, updaters, el) => {
    
    const N = 150;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const r = 10.6 + 4.4 * Math.cos(5 * a);
      const x = 24 + Math.cos(a) * r;
      const y = 24 + Math.sin(a) * r;
      d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    d += 'Z';
    svg.appendChild(el('path', { d, stroke: INK_14, 'stroke-width': 1.4 }));
    const active = el('path', { d, stroke: INK, 'stroke-width': 1.75, 'stroke-linecap': 'round' });
    const dot = el('circle', { r: 2.0, fill: INK });
    svg.append(active, dot);
    const total = active.getTotalLength();
    const seg = total * 0.2;
    active.setAttribute('stroke-dasharray', `${seg.toFixed(2)} ${(total - seg).toFixed(2)}`);
    updaters.push((t) => {
      const dist = ((t * 0.24) % 1) * total;
      active.setAttribute('stroke-dashoffset', (-(dist - seg)).toFixed(2));
      const pt = active.getPointAtLength(dist);
      dot.setAttribute('cx', pt.x.toFixed(2));
      dot.setAttribute('cy', pt.y.toFixed(2));
    });
          
  },
  // 054 · Accordion Horizontal Slats
  (svg, updaters, el) => {
    
    const slats = [];
    for (let i = 0; i < 6; i++) {
      const l = el('line', {
        x1: 11, x2: 37, y1: 24, y2: 24,
        stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      slats.push(l);
    }
    updaters.push((t) => {
      const e = easeInOutSine((Math.sin(t * 2.8) + 1) * 0.5);
      const spacing = 1.8 + e * 3.6;
      for (let i = 0; i < 6; i++) {
        const idx = i - 2.5;
        const y = 24 + idx * spacing;
        const trim = Math.abs(idx) * (1 - e) * 1.6;
        slats[i].setAttribute('y1', y.toFixed(2));
        slats[i].setAttribute('y2', y.toFixed(2));
        slats[i].setAttribute('x1', (11 + trim).toFixed(2));
        slats[i].setAttribute('x2', (37 - trim).toFixed(2));
        slats[i].setAttribute('opacity', (1 - Math.abs(idx) * 0.18).toFixed(3));
      }
    });
          
  },
  // 055 · Perimeter Chasing Beads
  (svg, updaters, el) => {
    
    const track = el('rect', {
      x: 3, y: 3, width: 18, height: 18, rx: 3,
      stroke: INK_14, 'stroke-width': 2
    });
    svg.appendChild(track);
    const total = track.getTotalLength();
    const dots = [0, 1, 2, 3].map(() => {
      const c = el('circle', { r: 2, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const base = (t * 0.36) % 1;
      for (let i = 0; i < 4; i++) {
        const p = (base + i * 0.25) % 1;
    
        const seg = Math.floor(p * 4);
        const local = easeInOutSine((p * 4) % 1);
        const dist = ((seg + local) / 4) * total;
        const pt = track.getPointAtLength(dist);
        dots[i].setAttribute('cx', pt.x.toFixed(2));
        dots[i].setAttribute('cy', pt.y.toFixed(2));
      }
    });
          
  },
  // 056 · Radial 6-Chevron Iris
  (svg, updaters, el) => {
    
    const chevs = [0, 1, 2, 3, 4, 5].map(() => {
      const p = el('path', {
        d: 'M -3.2 2.4 L 0 -2.4 L 3.2 2.4',
        stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const e = easeInOutSine((Math.sin(t * 2.6) + 1) * 0.5);
      const dist = 7.2 + e * 5.6;
      const rot = t * 28;
      for (let i = 0; i < 6; i++) {
        const deg = rot + i * 60;
        chevs[i].setAttribute(
          'transform',
          `translate(24 24) rotate(${deg.toFixed(2)}) translate(0 ${(-dist).toFixed(2)})`
        );
        chevs[i].setAttribute('opacity', (0.35 + e * 0.65).toFixed(3));
      }
    });
          
  },
  // 057 · Floating Drafting Disc Stack
  (svg, updaters, el) => {
    
    const discs = [0, 1, 2, 3].map((i) => {
      const e = el('ellipse', {
        cx: 24, cy: 24, rx: 13.5, ry: 4.0,
        stroke: INK, 'stroke-width': 1.55,
        fill: 'var(--card)', 'fill-opacity': 0.75,
        opacity: (0.28 + (3 - i) * 0.24).toFixed(2)
      });
      svg.appendChild(e);
      return e;
    });
    updaters.push((t) => {
      const phase = t * 3.0;
      for (let i = 0; i < 4; i++) {
        const base = 31.5 - i * 5.0;
        const dy = Math.sin(phase - i * 0.65) * 2.8;
        discs[i].setAttribute('cy', (base + dy).toFixed(2));
      }
    });
          
  },
  // 058 · Elastic Quad Node Mesh
  (svg, updaters, el) => {
    
    const diag1 = el('line', { stroke: INK_14, 'stroke-width': 1.2 });
    const diag2 = el('line', { stroke: INK_14, 'stroke-width': 1.2 });
    const poly = el('polygon', { stroke: INK_35, 'stroke-width': 1.5, 'stroke-linejoin': 'round' });
    svg.append(diag1, diag2, poly);
    const base = [[14, 14], [34, 14], [34, 34], [14, 34]];
    const nodes = base.map(() => {
      const c = el('circle', { r: 2.3, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const pts = base.map(([bx, by], i) => {
        const x = bx + Math.cos(t * (1.9 + i * 0.23) + i * 1.4) * 3.4;
        const y = by + Math.sin(t * (2.2 - i * 0.17) + i * 1.1) * 3.4;
        nodes[i].setAttribute('cx', x.toFixed(2));
        nodes[i].setAttribute('cy', y.toFixed(2));
        return [x, y];
      });
      poly.setAttribute('points', pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' '));
      diag1.setAttribute('x1', pts[0][0].toFixed(2)); diag1.setAttribute('y1', pts[0][1].toFixed(2));
      diag1.setAttribute('x2', pts[2][0].toFixed(2)); diag1.setAttribute('y2', pts[2][1].toFixed(2));
      diag2.setAttribute('x1', pts[1][0].toFixed(2)); diag2.setAttribute('y1', pts[1][1].toFixed(2));
      diag2.setAttribute('x2', pts[3][0].toFixed(2)); diag2.setAttribute('y2', pts[3][1].toFixed(2));
    });
          
  },
  // 059 · Detached Hexagonal Halo
  (svg, updaters, el) => {
    
    const segs = [0, 1, 2, 3, 4, 5].map(() => {
      const l = el('line', {
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const period = 1.9;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const rot = (step + easeInOutCubic(p)) * (Math.PI / 3);
      const breath = Math.sin(p * Math.PI);
      const r = 10.5 - breath * 2.5;
      const halfSpan = 4.4 - breath * 0.8;
      for (let i = 0; i < 6; i++) {
        const a = rot + i * (TAU / 6);
        const nx = Math.cos(a), ny = Math.sin(a);
        const tx = -ny, ty = nx;
        const cx = 12 + nx * r, cy = 12 + ny * r;
        segs[i].setAttribute('x1', (cx - tx * halfSpan).toFixed(2));
        segs[i].setAttribute('y1', (cy - ty * halfSpan).toFixed(2));
        segs[i].setAttribute('x2', (cx + tx * halfSpan).toFixed(2));
        segs[i].setAttribute('y2', (cy + ty * halfSpan).toFixed(2));
      }
    });
          
  },
  // 060 · Geometric Momentum Cradle
  (svg, updaters, el) => {
    
    const xs = [14.8, 19.4, 24, 28.6, 33.2];
    const dots = xs.map((x) => {
      const c = el('circle', { cx: x, cy: 24, r: 2.1, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const s = Math.sin(t * 3.6);
      const left = Math.max(0, -s);
      const right = Math.max(0, s);
      dots[0].setAttribute('cx', (xs[0] - left * 7.2).toFixed(2));
      dots[0].setAttribute('cy', (24 - Math.pow(left, 1.6) * 4.5).toFixed(2));
      dots[4].setAttribute('cx', (xs[4] + right * 7.2).toFixed(2));
      dots[4].setAttribute('cy', (24 - Math.pow(right, 1.6) * 4.5).toFixed(2));
    
      const shift = s * 0.6;
      dots[1].setAttribute('cx', (xs[1] + shift * 0.4).toFixed(2));
      dots[2].setAttribute('cx', (xs[2] + shift * 0.6).toFixed(2));
      dots[3].setAttribute('cx', (xs[3] + shift * 0.4).toFixed(2));
    });
          
  },
  // 061 · Elastic Typing Trio
  (svg, updaters, el) => {
    
    const xs = [15, 24, 33];
    const dots = xs.map((x) => {
      const e = el('ellipse', { cx: x, cy: 24, rx: 2.5, ry: 2.5, fill: INK });
      svg.appendChild(e);
      return e;
    });
    updaters.push((t) => {
      const period = 1.25;
      for (let i = 0; i < 3; i++) {
        const local = ((t / period - i * 0.16) % 1 + 1) % 1;
        let dy = 0, sx = 1, sy = 1;
        if (local < 0.55) {
          const p = local / 0.55;
          const lift = Math.sin(p * Math.PI);
          dy = -Math.pow(lift, 0.85) * 7.2;
          sy = 1 + Math.sin(p * TAU) * 0.16;
          sx = 1 / sy;
        } else if (local < 0.72) {
          const p = (local - 0.55) / 0.17;
          const squash = Math.sin(p * Math.PI) * 0.18;
          sx = 1 + squash;
          sy = 1 - squash * 0.85;
          dy = squash * 2.2;
        }
        dots[i].setAttribute('cy', (26 + dy).toFixed(2));
        dots[i].setAttribute('rx', (2.45 * sx).toFixed(2));
        dots[i].setAttribute('ry', (2.45 * sy).toFixed(2));
      }
    });
          
  },
  // 062 · Streaming Token Bars
  (svg, updaters, el) => {
    
    const ys = [16.5, 24, 31.5];
    const maxW = [26, 20, 23];
    const bars = ys.map((y) => {
      const l = el('line', {
        x1: 11, y1: y, x2: 11, y2: y,
        stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const period = 2.2;
      for (let i = 0; i < 3; i++) {
        const p = ((t / period - i * 0.14) % 1 + 1) % 1;
        let frac = 0;
        if (p < 0.38) frac = easeInOutCubic(p / 0.38);
        else if (p < 0.58) frac = 1;
        else if (p < 0.92) frac = 1 - easeInOutCubic((p - 0.58) / 0.34);
        const x2 = 11 + 2.5 + frac * (maxW[i] - 2.5);
        bars[i].setAttribute('x2', x2.toFixed(2));
        bars[i].setAttribute('opacity', (0.24 + frac * 0.76).toFixed(3));
      }
    });
          
  },
  // 063 · Voice Equalizer 5-Bar
  (svg, updaters, el) => {
    
    const xs = [2, 7, 12, 17, 22];
    const bars = xs.map((x) => {
      const l = el('line', {
        x1: x, x2: x, y1: 8, y2: 16,
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      for (let i = 0; i < 5; i++) {
        const env = 0.65 + 0.35 * Math.sin((i / 4) * Math.PI);
        const h1 = Math.sin(t * 4.2 + i * 0.9);
        const h2 = Math.sin(t * 2.7 - i * 1.3) * 0.5;
        const w = (h1 + h2 + 1.5) / 3;
        const half = (2 + w * 9) * env;
        bars[i].setAttribute('y1', (12 - half).toFixed(2));
        bars[i].setAttribute('y2', (12 + half).toFixed(2));
        bars[i].setAttribute('opacity', (0.34 + w * 0.66).toFixed(3));
      }
    });
          
  },
  // 064 · Neural Sparkle Breathe
  (svg, updaters, el) => {
    
    const star = el('path', { fill: INK });
    const s1 = el('circle', { r: 1.55, fill: INK, opacity: 0.55 });
    const s2 = el('circle', { r: 1.55, fill: INK, opacity: 0.55 });
    svg.append(star, s1, s2);
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.6) + 1) * 0.5);
      const R = 9.5 + w * 2.8;
      const c = 1.4 + (1 - w) * 2.2;
      const d = [
        `M 24 ${(24 - R).toFixed(2)}`,
        `Q ${(24 + c).toFixed(2)} ${(24 - c).toFixed(2)} ${(24 + R).toFixed(2)} 24`,
        `Q ${(24 + c).toFixed(2)} ${(24 + c).toFixed(2)} 24 ${(24 + R).toFixed(2)}`,
        `Q ${(24 - c).toFixed(2)} ${(24 + c).toFixed(2)} ${(24 - R).toFixed(2)} 24`,
        `Q ${(24 - c).toFixed(2)} ${(24 - c).toFixed(2)} 24 ${(24 - R).toFixed(2)} Z`
      ].join(' ');
      star.setAttribute('d', d);
      const a = t * 1.9;
      const r = 14.5;
      s1.setAttribute('cx', (24 + Math.cos(a) * r).toFixed(2));
      s1.setAttribute('cy', (24 + Math.sin(a) * r).toFixed(2));
      s2.setAttribute('cx', (24 - Math.cos(a) * r).toFixed(2));
      s2.setAttribute('cy', (24 - Math.sin(a) * r).toFixed(2));
    });
          
  },
  // 065 · Dialogue Ping-Pong
  (svg, updaters, el) => {
    
    const leftArc = el('path', {
      d: describeArc(12, 12, 9, Math.PI * 0.72, Math.PI * 1.28),
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
    });
    const rightArc = el('path', {
      d: describeArc(12, 12, 9, -Math.PI * 0.28, Math.PI * 0.28),
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
    });
    const dot = el('circle', { cx: 12, cy: 12, r: 2, fill: INK });
    svg.append(leftArc, rightArc, dot);
    updaters.push((t) => {
      const s = Math.sin(t * 3.0);
      const x = 12 + s * 6;
      dot.setAttribute('cx', x.toFixed(2));
      const leftHit = Math.max(0, -s);
      const rightHit = Math.max(0, s);
      leftArc.setAttribute('opacity', (0.28 + Math.pow(leftHit, 2) * 0.72).toFixed(3));
      rightArc.setAttribute('opacity', (0.28 + Math.pow(rightHit, 2) * 0.72).toFixed(3));
      leftArc.setAttribute('transform', `translate(${(-Math.pow(leftHit, 3) * 1.6).toFixed(2)} 0)`);
      rightArc.setAttribute('transform', `translate(${(Math.pow(rightHit, 3) * 1.6).toFixed(2)} 0)`);
    });
          
  },
  // 066 · Thought Bubble Morph
  (svg, updaters, el) => {
    
    svg.appendChild(el('rect', {
      x: 2, y: 2, width: 20, height: 17, rx: 0,
      stroke: INK, 'stroke-width': 1.3
    }));
    const dots = [7, 12, 17].map((x) => {
      const c = el('circle', { cx: x, cy: 10, r: 1.7, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const phase = t * 4.4;
      for (let i = 0; i < 3; i++) {
        const w = (Math.sin(phase - i * 0.85) + 1) * 0.5;
        dots[i].setAttribute('opacity', (0.24 + w * 0.76).toFixed(3));
      }
    });
          
  },
  // 067 · Audio Waveform Ribbon
  (svg, updaters, el) => {
    
    const defs = el('defs');
    const clip = el('clipPath', { id: 'ld-geo-l67-clip' });
    clip.appendChild(el('circle', { cx: 12, cy: 12, r: 10.5 }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    svg.appendChild(el('circle', {
      cx: 12, cy: 12, r: 10.5, stroke: INK_35, 'stroke-width': 2
    }));
    const wave = el('path', {
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round', 'clip-path': 'url(#ld-geo-l67-clip)'
    });
    svg.appendChild(wave);
    updaters.push((t) => {
      const amp = 4.5 + Math.sin(t * 2.2) * 2.5;
      const phase = t * 4.8;
      let d = '';
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = 1 + u * 22;
        const env = Math.pow(Math.sin(u * Math.PI), 0.65);
        const y = 12 + Math.sin(u * TAU * 2.2 - phase) * amp * env;
        d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
      }
      wave.setAttribute('d', d);
    });
          
  },
  // 068 · Context Concentric Sonar
  (svg, updaters, el) => {
    
    const core = el('circle', { cx: 12, cy: 12, r: 2, fill: INK });
    const rings = [0, 1, 2].map(() => {
      const c = el('circle', { cx: 12, cy: 12, r: 2, stroke: INK, 'stroke-width': 2 });
      svg.appendChild(c);
      return c;
    });
    svg.appendChild(core);
    updaters.push((t) => {
      const pulse = (Math.sin(t * 3.8) + 1) * 0.5;
      core.setAttribute('r', (2.0 + pulse * 0.85).toFixed(2));
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.46 + i / 3) % 1;
        const r = 2 + p * 9;
        const op = Math.pow(1 - p, 1.8) * Math.min(1, p * 7);
        rings[i].setAttribute('r', r.toFixed(2));
        rings[i].setAttribute('opacity', op.toFixed(3));
      }
    });
          
  },
  // 069 · Token Matrix Cascade
  (svg, updaters, el) => {
    
    const coords = [3, 12, 21];
    const cells = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const sq = el('rect', {
          x: -2, y: -2, width: 4, height: 4, rx: 1, fill: INK
        });
        svg.appendChild(sq);
        cells.push({ el: sq, x: coords[c], y: coords[r], idx: r + c });
      }
    }
    updaters.push((t) => {
      const phase = t * 4.0;
      for (const item of cells) {
        const w = (Math.sin(phase - item.idx * 0.85) + 1) * 0.5;
        const s = 0.58 + w * 0.48;
        item.el.setAttribute('transform', `translate(${item.x} ${item.y}) scale(${s.toFixed(3)})`);
        item.el.setAttribute('opacity', (0.16 + Math.pow(w, 1.3) * 0.84).toFixed(3));
      }
    });
          
  },
  // 070 · Orbiting Thought Satellites
  (svg, updaters, el) => {
    
    const rx = 14.5, ry = 5.6;
    const deg = 35 * (Math.PI / 180);
    const cd = Math.cos(deg), sd = Math.sin(deg);
    svg.appendChild(el('ellipse', {
      cx: 24, cy: 24, rx, ry, stroke: INK_14, 'stroke-width': 1.4, transform: 'rotate(35 24 24)'
    }));
    svg.appendChild(el('ellipse', {
      cx: 24, cy: 24, rx, ry, stroke: INK_14, 'stroke-width': 1.4, transform: 'rotate(-35 24 24)'
    }));
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 2.6, fill: INK }));
    const d1 = el('circle', { r: 1.9, fill: INK });
    const d2 = el('circle', { r: 1.9, fill: INK });
    svg.append(d1, d2);
    updaters.push((t) => {
      const a1 = t * 2.5;
      const x1 = Math.cos(a1) * rx, y1 = Math.sin(a1) * ry;
      d1.setAttribute('cx', (24 + x1 * cd - y1 * sd).toFixed(2));
      d1.setAttribute('cy', (24 + x1 * sd + y1 * cd).toFixed(2));
      const a2 = -t * 2.5 + Math.PI;
      const x2 = Math.cos(a2) * rx, y2 = Math.sin(a2) * ry;
      d2.setAttribute('cx', (24 + x2 * cd + y2 * sd).toFixed(2));
      d2.setAttribute('cy', (24 - x2 * sd + y2 * cd).toFixed(2));
    });
          
  },
  // 071 · Linear Token Stream
  (svg, updaters, el) => {
    
    const xs = [10, 17, 24, 31, 38];
    const pills = xs.map(() => {
      const r = el('rect', { y: 22.1, height: 3.8, rx: 1.9, fill: INK });
      svg.appendChild(r);
      return r;
    });
    updaters.push((t) => {
      const head = (t * 2.8) % 5;
      for (let i = 0; i < 5; i++) {
        let dist = Math.abs(head - i);
        dist = Math.min(dist, 5 - dist);
        const w = Math.max(0, 1 - dist * 0.95);
        const e = easeInOutSine(w);
        const width = 3.8 + e * 5.2;
        pills[i].setAttribute('x', (xs[i] - width / 2).toFixed(2));
        pills[i].setAttribute('width', width.toFixed(2));
        pills[i].setAttribute('opacity', (0.3 + e * 0.7).toFixed(3));
      }
    });
          
  },
  // 072 · Voice Orb Ripple
  (svg, updaters, el) => {
    
    const orb = el('path', {
      stroke: INK, 'stroke-width': 2, fill: INK, 'fill-opacity': 0.06
    });
    svg.appendChild(orb);
    const N = 64;
    updaters.push((t) => {
      let d = '';
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU;
        const r = 9 + Math.sin(3 * a + t * 2.4) + Math.cos(5 * a - t * 3.1);
        const x = 12 + Math.cos(a) * r;
        const y = 12 + Math.sin(a) * r;
        d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
      }
      orb.setAttribute('d', d + 'Z');
    });
          
  },
  // 073 · Semantic Dual-Helix Dots
  (svg, updaters, el) => {
    
    const xs = [2, 6, 10, 14, 18, 22];
    const aDots = [], bDots = [];
    for (const x of xs) {
      const a = el('circle', { cx: x, r: 2, fill: INK });
      const b = el('circle', { cx: x, r: 2, fill: INK });
      svg.append(a, b);
      aDots.push(a);
      bDots.push(b);
    }
    updaters.push((t) => {
      const base = t * 3.2;
      for (let i = 0; i < 6; i++) {
        const ph = base - i * 0.58;
        const s = Math.sin(ph), c = Math.cos(ph);
        aDots[i].setAttribute('cy', (12 + s * 7).toFixed(2));
        aDots[i].setAttribute('r', (1.35 + c * 0.45).toFixed(2));
        aDots[i].setAttribute('opacity', (0.55 + c * 0.45).toFixed(3));
        bDots[i].setAttribute('cy', (12 - s * 7).toFixed(2));
        bDots[i].setAttribute('r', (1.35 - c * 0.45).toFixed(2));
        bDots[i].setAttribute('opacity', (0.55 - c * 0.45).toFixed(3));
      }
    });
          
  },
  // 074 · Streaming Cursor & Line
  (svg, updaters, el) => {
    
    const bar = el('line', {
      x1: 2, y1: 12, x2: 8, y2: 12,
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
    });
    const cursor = el('line', {
      x1: 10, y1: 5, x2: 10, y2: 19,
      stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
    });
    svg.append(bar, cursor);
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.4) + 1) * 0.5);
      const x2 = 4 + w * 14;
      bar.setAttribute('x2', x2.toFixed(2));
      const cx = x2 + 3;
      cursor.setAttribute('x1', cx.toFixed(2));
      cursor.setAttribute('x2', cx.toFixed(2));
      const blink = 0.25 + ((Math.sin(t * 5.2) + 1) * 0.5) * 0.75;
      cursor.setAttribute('opacity', blink.toFixed(3));
    });
          
  },
  // 075 · Reasoning Prism Rotation
  (svg, updaters, el) => {
    
    const specs = [
      { s: 22, speed: 28, op: 1.0 },
      { s: 15, speed: -42, op: 0.52 },
      { s: 8.5, speed: 56, op: 0.28 }
    ];
    const rects = specs.map((sp) => {
      const p = 24 - sp.s / 2;
      const r = el('rect', {
        x: p, y: p, width: sp.s, height: sp.s, rx: 2.4,
        stroke: INK, 'stroke-width': 1.55, opacity: sp.op
      });
      svg.appendChild(r);
      return { el: r, speed: sp.speed };
    });
    updaters.push((t) => {
      for (const item of rects) {
        const deg = (45 + t * item.speed) % 360;
        item.el.setAttribute('transform', `rotate(${deg.toFixed(2)} 24 24)`);
      }
    });
          
  },
  // 076 · Listening Arc Brackets
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', { cx: 12, cy: 12, r: 2, fill: INK }));
    const pairs = [0, 1].map(() => {
      const l = el('path', { stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' });
      const r = el('path', { stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' });
      svg.append(l, r);
      return { l, r };
    });
    updaters.push((t) => {
      for (let i = 0; i < 2; i++) {
        const p = (t * 0.65 + i * 0.5) % 1;
        const r = 4 + p * 7;
        const span = 0.55 + p * 0.35;
        const op = Math.sin(p * Math.PI);
        pairs[i].l.setAttribute('d', describeArc(12, 12, r, Math.PI - span, Math.PI + span));
        pairs[i].r.setAttribute('d', describeArc(12, 12, r, -span, span));
        pairs[i].l.setAttribute('opacity', op.toFixed(3));
        pairs[i].r.setAttribute('opacity', op.toFixed(3));
      }
    });
          
  },
  // 077 · Memory Recall Stack
  (svg, updaters, el) => {
    
    const baseYs = [16, 24, 32];
    const ops = [1.0, 0.55, 0.28];
    const pills = baseYs.map((y, i) => {
      const r = el('rect', {
        x: 12, y: y - 2, width: 24, height: 4, rx: 2,
        stroke: INK, 'stroke-width': 1.55, fill: 'var(--card)', opacity: ops[i]
      });
      svg.appendChild(r);
      return r;
    });
    updaters.push((t) => {
      const phase = t * 3.0;
      for (let i = 0; i < 3; i++) {
        const dy = Math.sin(phase - i * 0.8) * 3.0;
        pills[i].setAttribute('y', (baseYs[i] - 2 + dy).toFixed(2));
      }
    });
          
  },
  // 078 · Chat Contour Trace
  (svg, updaters, el) => {
    
    const d = 'M 15 12 H 33 A 4 4 0 0 1 37 16 V 28 A 4 4 0 0 1 33 32 H 19 L 13 36.5 V 32 H 15 A 4 4 0 0 1 11 28 V 16 A 4 4 0 0 1 15 12 Z';
    svg.appendChild(el('path', {
      d, stroke: INK_14, 'stroke-width': 1.7, 'stroke-linejoin': 'round'
    }));
    const trace = el('path', {
      d, stroke: INK, 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    svg.appendChild(trace);
    const total = trace.getTotalLength();
    const seg = total * 0.34;
    trace.setAttribute('stroke-dasharray', `${seg.toFixed(2)} ${(total - seg).toFixed(2)}`);
    updaters.push((t) => {
      const off = -(t * total * 0.45) % total;
      trace.setAttribute('stroke-dashoffset', off.toFixed(2));
    });
          
  },
  // 079 · Attention Weight Bars
  (svg, updaters, el) => {
    
    const ys = [3, 9, 15, 21];
    const bars = ys.map((y) => {
      const l = el('line', {
        y1: y, y2: y, stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const phase = t * 2.8;
      for (let i = 0; i < 4; i++) {
        const s = Math.sin(phase - i * 0.75);
        const w = 4 + ((s + 1) * 0.5) * 14;
        const cx = 12 + Math.cos(phase - i * 0.75) * 2;
        bars[i].setAttribute('x1', (cx - w / 2).toFixed(2));
        bars[i].setAttribute('x2', (cx + w / 2).toFixed(2));
        bars[i].setAttribute('opacity', (0.34 + ((s + 1) * 0.5) * 0.66).toFixed(3));
      }
    });
          
  },
  // 080 · Synapse Node Bridge
  (svg, updaters, el) => {
    
    const pts = [[24, 12], [35, 32], [13, 32]];
    const edges = [[0, 1], [1, 2], [2, 0]];
    const lines = edges.map(([a, b]) => {
      const l = el('line', {
        x1: pts[a][0], y1: pts[a][1], x2: pts[b][0], y2: pts[b][1],
        stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return { el: l, len: Math.hypot(pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]) };
    });
    pts.forEach(([x, y]) => {
      svg.appendChild(el('circle', { cx: x, cy: y, r: 2.5, fill: INK }));
    });
    updaters.push((t) => {
      const period = 1.8;
      for (let i = 0; i < 3; i++) {
        const p = ((t / period - i * 0.25) % 1 + 1) % 1;
        const len = lines[i].len;
        const seg = Math.sin(p * Math.PI) * len * 0.85;
        const off = -p * len;
        lines[i].el.setAttribute('stroke-dasharray', `${seg.toFixed(2)} ${(len * 2).toFixed(2)}`);
        lines[i].el.setAttribute('stroke-dashoffset', off.toFixed(2));
        lines[i].el.setAttribute('opacity', (0.25 + Math.sin(p * Math.PI) * 0.75).toFixed(3));
      }
    });
          
  },
  // 081 · Calm Breath Aperture
  (svg, updaters, el) => {
    
    const caps = [0, 1, 2, 3, 4, 5].map(() => {
      const l = el('line', {
        stroke: INK, 'stroke-width': 2.0, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.2) + 1) * 0.5);
      const r1 = 4.5 + w * 4.8;
      const r2 = 8.8 + w * 6.2;
      for (let i = 0; i < 6; i++) {
        const a = i * (TAU / 6) - Math.PI / 2;
        const c = Math.cos(a), s = Math.sin(a);
        caps[i].setAttribute('x1', (24 + c * r1).toFixed(2));
        caps[i].setAttribute('y1', (24 + s * r1).toFixed(2));
        caps[i].setAttribute('x2', (24 + c * r2).toFixed(2));
        caps[i].setAttribute('y2', (24 + s * r2).toFixed(2));
        caps[i].setAttribute('opacity', (0.35 + w * 0.65).toFixed(3));
      }
    });
          
  },
  // 082 · Syllable Wave Dots
  (svg, updaters, el) => {
    
    const xs = [11, 17.5, 24, 30.5, 37];
    const dots = xs.map((x) => {
      const c = el('circle', { cx: x, cy: 24, r: 2.0, fill: INK });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const phase = t * 4.2;
      for (let i = 0; i < 5; i++) {
        const s = Math.sin(phase - i * 0.72);
        const w = (s + 1) * 0.5;
        dots[i].setAttribute('cy', (24 - s * 6.2).toFixed(2));
        dots[i].setAttribute('r', (1.55 + w * 0.95).toFixed(2));
        dots[i].setAttribute('opacity', (0.32 + w * 0.68).toFixed(3));
      }
    });
          
  },
  // 083 · Dialogue Venn Merge
  (svg, updaters, el) => {
    
    const c1 = el('circle', { cx: 24, cy: 24, r: 8.8, fill: INK, opacity: 0.45 });
    const c2 = el('circle', { cx: 24, cy: 24, r: 8.8, fill: INK, opacity: 0.45 });
    svg.append(c1, c2);
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.4) + 1) * 0.5);
      const off = w * 6.6;
      c1.setAttribute('cx', (24 - off).toFixed(2));
      c2.setAttribute('cx', (24 + off).toFixed(2));
    });
          
  },
  // 084 · Paragraph Shimmer Lines
  (svg, updaters, el) => {
    
    const widths = [28, 21.8, 25.2, 14.6];
    const ys = [14.5, 20.8, 27.2, 33.5];
    const bars = ys.map((y, i) => {
      const l = el('line', {
        x1: 10, y1: y, x2: (10 + widths[i]).toFixed(1), y2: y,
        stroke: INK, 'stroke-width': 2.4, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const phase = t * 3.8;
      for (let i = 0; i < 4; i++) {
        const w = (Math.sin(phase - i * 0.72) + 1) * 0.5;
        bars[i].setAttribute('opacity', (0.16 + Math.pow(w, 1.4) * 0.84).toFixed(3));
      }
    });
          
  },
  // 085 · Infinity Reasoning Comet
  (svg, updaters, el) => {
    
    const COUNT = 12;
    const dots = [];
    for (let i = 0; i < COUNT; i++) {
      const frac = 1 - i / COUNT;
      const c = el('circle', {
        r: (0.7 + Math.pow(frac, 1.4) * 1.8).toFixed(2),
        fill: INK,
        opacity: (0.08 + Math.pow(frac, 1.7) * 0.92).toFixed(3)
      });
      svg.appendChild(c);
      dots.push(c);
    }
    updaters.push((t) => {
      const base = t * 2.5;
      for (let i = 0; i < COUNT; i++) {
        const a = base - i * 0.16;
        dots[i].setAttribute('cx', (24 + Math.sin(a) * 14).toFixed(2));
        dots[i].setAttribute('cy', (24 + Math.sin(2 * a) * 7.2).toFixed(2));
      }
    });
          
  },
  // 086 · Acoustic Dot Ring
  (svg, updaters, el) => {
    
    const dots = [];
    for (let i = 0; i < 10; i++) {
      const c = el('circle', { r: 1.45, fill: INK });
      svg.appendChild(c);
      dots.push({ el: c, a: (i / 10) * TAU - Math.PI / 2, i });
    }
    updaters.push((t) => {
      const phase = t * 4.5;
      for (const d of dots) {
        const w = (Math.sin(phase - d.i * (TAU / 10)) + 1) * 0.5;
        const r = 7.5 + w * 2.5;
        d.el.setAttribute('cx', (12 + Math.cos(d.a) * r).toFixed(2));
        d.el.setAttribute('cy', (12 + Math.sin(d.a) * r).toFixed(2));
        d.el.setAttribute('opacity', (0.34 + w * 0.66).toFixed(3));
      }
    });
          
  },
  // 087 · Intent Focus Reticle
  (svg, updaters, el) => {
    
    const diamond = el('rect', {
      x: 21.5, y: 21.5, width: 5, height: 5, rx: 0.9, fill: INK
    });
    svg.appendChild(diamond);
    const dirs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const brackets = dirs.map(() => {
      const p = el('path', {
        stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const e = easeInOutSine((Math.sin(t * 2.5) + 1) * 0.5);
      const off = 10.2 + e * 4.2;
      const arm = 4.4;
      diamond.setAttribute('transform', `rotate(${(45 + t * 65).toFixed(2)} 24 24)`);
      dirs.forEach(([sx, sy], i) => {
        const cx = 24 + sx * off, cy = 24 + sy * off;
        brackets[i].setAttribute(
          'd',
          `M ${(cx - sx * arm).toFixed(2)} ${cy.toFixed(2)} L ${cx.toFixed(2)} ${cy.toFixed(2)} L ${cx.toFixed(2)} ${(cy - sy * arm).toFixed(2)}`
        );
      });
    });
          
  },
  // 088 · Inference Diamond Swap
  (svg, updaters, el) => {
    
    const dots = [0, 1, 2, 3].map((i) => {
      const c = el('circle', { r: 2.4, fill: INK, opacity: i % 2 === 0 ? 1 : 0.42 });
      svg.appendChild(c);
      return c;
    });
    updaters.push((t) => {
      const period = 0.85;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const e = easeInOutCubic(p);
      const baseRot = (step + e) * (Math.PI / 2) - Math.PI / 2;
      const r = 11.2 + Math.sin(p * Math.PI) * 2.4;
      for (let i = 0; i < 4; i++) {
        const a = baseRot + i * (Math.PI / 2);
        dots[i].setAttribute('cx', (24 + Math.cos(a) * r).toFixed(2));
        dots[i].setAttribute('cy', (24 + Math.sin(a) * r).toFixed(2));
      }
    });
          
  },
  // 089 · Acoustic Pendulum Trio
  (svg, updaters, el) => {
    
    const xs = [16, 24, 32];
    const bars = xs.map((x) => {
      const l = el('line', {
        x1: x, x2: x, y1: 18, y2: 30,
        stroke: INK, 'stroke-width': 2.6, 'stroke-linecap': 'round'
      });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      for (let i = 0; i < 3; i++) {
        const w = (Math.sin(t * 3.6 - i * 1.05) + 1) * 0.5;
        const half = 3.5 + w * 9.5;
        bars[i].setAttribute('y1', (24 - half).toFixed(2));
        bars[i].setAttribute('y2', (24 + half).toFixed(2));
        bars[i].setAttribute('opacity', (0.32 + w * 0.68).toFixed(3));
      }
    });
          
  },
  // 090 · Genesis Spark Ring
  (svg, updaters, el) => {
    
    const spark = el('path', { fill: INK });
    svg.appendChild(spark);
    const arcs = [0, 1, 2].map(() => {
      const p = el('path', {
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round'
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.6) + 1) * 0.5);
      const R = 4 + w * 2;
      const d = `M 12 ${(12 - R).toFixed(2)} Q 12 12 ${(12 + R).toFixed(2)} 12 Q 12 12 12 ${(12 + R).toFixed(2)} Q 12 12 ${(12 - R).toFixed(2)} 12 Q 12 12 12 ${(12 - R).toFixed(2)} Z`;
      spark.setAttribute('d', d);
      const rot = t * 1.4;
      const span = 0.65 + w * 0.55;
      for (let i = 0; i < 3; i++) {
        const c = rot + i * (TAU / 3);
        arcs[i].setAttribute('d', describeArc(12, 12, 10, c - span / 2, c + span / 2));
      }
    });
          
  },
  // 091 · Folding Rhombus Accordion
  (svg, updaters, el) => {
    
    const polys = [0, 1, 2, 3].map((i) => {
      const p = el('polygon', {
        stroke: INK, 'stroke-width': 1.55, 'stroke-linejoin': 'round',
        fill: INK, 'fill-opacity': i % 2 === 0 ? 0.08 : 0.02
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.4) + 1) * 0.5);
      const halfW = 2.0 + w * 2.2;
      const halfH = 12.0 - w * 5.2;
      const totalW = halfW * 8;
      const startX = 24 - totalW / 2;
      for (let i = 0; i < 4; i++) {
        const cx = startX + halfW * (2 * i + 1);
        const pts = [
          `${(cx - halfW).toFixed(2)},24`,
          `${cx.toFixed(2)},${(24 - halfH).toFixed(2)}`,
          `${(cx + halfW).toFixed(2)},24`,
          `${cx.toFixed(2)},${(24 + halfH).toFixed(2)}`
        ].join(' ');
        polys[i].setAttribute('points', pts);
      }
    });
          
  },
  // 092 · Isometric Cube Unfold
  (svg, updaters, el) => {
    
    const r = 11.2;
    const c30 = Math.cos(Math.PI / 6), s30 = 0.5;
    
    const facets = [
      {
        pts: `0,0 ${(-r * c30).toFixed(2)},${(-r * s30).toFixed(2)} 0,${(-r).toFixed(2)} ${(r * c30).toFixed(2)},${(-r * s30).toFixed(2)}`,
        dx: 0, dy: -1, op: 0.12
      },
      {
        pts: `0,0 ${(r * c30).toFixed(2)},${(-r * s30).toFixed(2)} ${(r * c30).toFixed(2)},${(r * s30).toFixed(2)} 0,${r.toFixed(2)}`,
        dx: c30, dy: s30, op: 0.28
      },
      {
        pts: `0,0 0,${r.toFixed(2)} ${(-r * c30).toFixed(2)},${(r * s30).toFixed(2)} ${(-r * c30).toFixed(2)},${(-r * s30).toFixed(2)}`,
        dx: -c30, dy: s30, op: 0.04
      }
    ];
    const nodes = facets.map((f) => {
      const p = el('polygon', {
        points: f.pts, stroke: INK, 'stroke-width': 1.55, 'stroke-linejoin': 'round',
        fill: INK, 'fill-opacity': f.op
      });
      svg.appendChild(p);
      return { el: p, dx: f.dx, dy: f.dy };
    });
    updaters.push((t) => {
      const p = (t * 0.52) % 1;
      const pull = Math.pow(Math.sin(p * Math.PI), 1.6) * 4.8;
      const rot = Math.sin(p * Math.PI) * 10;
      nodes.forEach((n, i) => {
        const tx = 24 + n.dx * pull;
        const ty = 24 + n.dy * pull;
        n.el.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${(rot * (i === 0 ? 0 : i === 1 ? 1 : -1)).toFixed(2)})`);
      });
    });
          
  },
  // 093 · Origami Pinwheel Closure
  (svg, updaters, el) => {
    
    const tris = [0, 1, 2, 3].map((i) => {
      const p = el('polygon', {
        points: '0,0 10.5,0 0,-10.5',
        stroke: INK, 'stroke-width': 1.45, 'stroke-linejoin': 'round',
        fill: INK, 'fill-opacity': i % 2 === 0 ? 0.14 : 0.04
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.3) + 1) * 0.5);
      const offset = w * 4.4;
      const rot = t * 24;
      for (let i = 0; i < 4; i++) {
        const deg = rot + i * 90;
        tris[i].setAttribute(
          'transform',
          `translate(24 24) rotate(${deg.toFixed(2)}) translate(${offset.toFixed(2)} ${(-offset).toFixed(2)})`
        );
      }
    });
          
  },
  // 094 · Hinged L-Bracket Flip
  (svg, updaters, el) => {
    
    const l1 = el('path', {
      d: 'M -8 -8 H 8 V -3 H -3 V 8 H -8 Z',
      stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round', fill: INK, 'fill-opacity': 0.12
    });
    const l2 = el('path', {
      d: 'M -8 -8 H 8 V -3 H -3 V 8 H -8 Z',
      stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round', fill: INK, 'fill-opacity': 0.85
    });
    svg.append(l1, l2);
    updaters.push((t) => {
      const period = 1.6;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const e = easeInOutCubic(p);
      const sep = Math.sin(p * Math.PI) * 3.8;
      const deg1 = (step % 2 === 0 ? e : 1) * 90 + Math.floor(step / 2) * 90;
      const deg2 = 180 + (step % 2 === 1 ? e : 0) * 90 + Math.floor(step / 2) * 90;
      l1.setAttribute('transform', `translate(${(24 - sep).toFixed(2)} ${(24 - sep).toFixed(2)}) rotate(${deg1.toFixed(2)})`);
      l2.setAttribute('transform', `translate(${(24 + sep).toFixed(2)} ${(24 + sep).toFixed(2)}) rotate(${deg2.toFixed(2)})`);
    });
          
  },
  // 095 · Accordion Pleat Fan
  (svg, updaters, el) => {
    
    const pleats = [0, 1, 2, 3, 4, 5].map((i) => {
      const p = el('polygon', {
        stroke: INK, 'stroke-width': 1.35, 'stroke-linejoin': 'round',
        fill: INK, 'fill-opacity': i % 2 === 0 ? 0.14 : 0.03
      });
      svg.appendChild(p);
      return p;
    });
    updaters.push((t) => {
      const sway = Math.sin(t * 2.2) * 0.55;
      const widths = [];
      let total = 0;
      for (let i = 0; i < 6; i++) {
        const fold = (i % 2 === 0 ? 1 : -1) * sway;
        const w = Math.max(1.4, 4.4 * Math.cos(0.42 + fold));
        widths.push(w);
        total += w;
      }
      let x = 24 - total / 2;
      for (let i = 0; i < 6; i++) {
        const xNext = x + widths[i];
        const yTopA = i % 2 === 0 ? 12.5 : 15.0;
        const yTopB = i % 2 === 0 ? 15.0 : 12.5;
        const yBotA = 48 - yTopA;
        const yBotB = 48 - yTopB;
        pleats[i].setAttribute(
          'points',
          `${x.toFixed(2)},${yTopA} ${xNext.toFixed(2)},${yTopB} ${xNext.toFixed(2)},${yBotB} ${x.toFixed(2)},${yBotA}`
        );
        x = xNext;
      }
    });
          
  },
  // 096 · Split-Flap Disc
  (svg, updaters, el) => {
    
    const r = 13.2;
    const topD = `M ${24 - r} 24 A ${r} ${r} 0 0 1 ${24 + r} 24 Z`;
    const botD = `M ${24 - r} 24 A ${r} ${r} 0 0 0 ${24 + r} 24 Z`;
    const topBase = el('path', { d: topD, stroke: INK, 'stroke-width': 1.65 });
    const botBase = el('path', { d: botD, stroke: INK, 'stroke-width': 1.65 });
    const flap = el('path', { d: topD, stroke: INK, 'stroke-width': 1.65 });
    const hinge = el('line', { x1: 24 - r - 1.5, y1: 24, x2: 24 + r + 1.5, y2: 24, stroke: 'var(--card)', 'stroke-width': 1.4 });
    svg.append(topBase, botBase, flap, hinge);
    updaters.push((t) => {
      const period = 1.25;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const sy = Math.cos(easeInOutCubic(p) * Math.PI);
      const solidToStroke = step % 2 === 0;
      topBase.setAttribute('fill', solidToStroke ? 'var(--card)' : INK);
      botBase.setAttribute('fill', solidToStroke ? INK : 'var(--card)');
      const flapSolid = sy >= 0 ? solidToStroke : !solidToStroke;
      flap.setAttribute('fill', flapSolid ? INK : 'var(--card)');
      flap.setAttribute('transform', `translate(0 24) scale(1 ${sy.toFixed(4)}) translate(0 -24)`);
    });
          
  },
  // 097 · Triangular Prism Tumble
  (svg, updaters, el) => {
    
    const L = 1.15;
    const R = 0.85;
    const baseVerts = [];
    for (let s = -1; s <= 1; s += 2) {
      for (let i = 0; i < 3; i++) {
        const a = i * (TAU / 3);
        baseVerts.push([s * L, Math.cos(a) * R, Math.sin(a) * R]);
      }
    }
    const edges = [
      [0, 1], [1, 2], [2, 0],
      [3, 4], [4, 5], [5, 3],
      [0, 3], [1, 4], [2, 5]
    ];
    const lines = edges.map(() => {
      const l = el('line', { stroke: INK, 'stroke-width': 1.55, 'stroke-linecap': 'round' });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const rx = t * 1.9;
      const ry = 0.55 + Math.sin(t * 0.95) * 0.35;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const scale = 11.2;
      const proj = baseVerts.map(([x, y, z]) => {
        const y1 = y * cx - z * sx;
        const z1 = y * sx + z * cx;
        const x2 = x * cy + z1 * sy;
        const z2 = -x * sy + z1 * cy;
        return { x: 24 + x2 * scale, y: 24 + y1 * scale, z: z2 };
      });
      edges.forEach(([a, b], i) => {
        const pa = proj[a], pb = proj[b];
        const op = 0.25 + (((pa.z + pb.z) * 0.5 + 1.2) / 2.4) * 0.75;
        lines[i].setAttribute('x1', pa.x.toFixed(2));
        lines[i].setAttribute('y1', pa.y.toFixed(2));
        lines[i].setAttribute('x2', pb.x.toFixed(2));
        lines[i].setAttribute('y2', pb.y.toFixed(2));
        lines[i].setAttribute('opacity', Math.max(0.18, Math.min(1, op)).toFixed(3));
      });
    });
          
  },
  // 098 · Corner-Shear Quadrants
  (svg, updaters, el) => {
    
    const quads = [
      { x: 13.5, y: 13.5, sx: -1, sy: -1 },
      { x: 24.5, y: 13.5, sx:  1, sy: -1 },
      { x: 24.5, y: 24.5, sx:  1, sy:  1 },
      { x: 13.5, y: 24.5, sx: -1, sy:  1 }
    ];
    const rects = quads.map((q) => {
      const r = el('rect', {
        x: q.x, y: q.y, width: 10, height: 10, rx: 1.6, fill: INK
      });
      svg.appendChild(r);
      return { el: r, ...q };
    });
    updaters.push((t) => {
      const period = 1.8;
      const p = (t % period) / period;
      const pulse = Math.pow(Math.sin(p * Math.PI), 1.7);
      const shift = pulse * 3.2;
      const skew = pulse * 14;
      rects.forEach((q, i) => {
        const tx = q.sx * shift;
        const ty = q.sy * shift;
        const sk = (i % 2 === 0 ? 1 : -1) * skew;
        q.el.setAttribute(
          'transform',
          `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) translate(24 24) skewX(${sk.toFixed(2)}) translate(-24 -24)`
        );
        q.el.setAttribute('opacity', (1 - pulse * 0.35 * (i % 2)).toFixed(3));
      });
    });
          
  },
  // 099 · Pentagonal Star Inversion
  (svg, updaters, el) => {
    
    const poly = el('polygon', {
      stroke: INK, 'stroke-width': 1.65, 'stroke-linejoin': 'round',
      fill: INK, 'fill-opacity': 0.08
    });
    svg.appendChild(poly);
    updaters.push((t) => {
      const s = Math.sin(t * 2.2);
      const rOuter = 10.4 + s * 5.2;
      const rInner = 10.4 - s * 5.2;
      const rot = t * 0.45 - Math.PI / 2;
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = rot + i * (TAU / 10);
        const r = i % 2 === 0 ? rOuter : rInner;
        pts.push(`${(24 + Math.cos(a) * r).toFixed(2)},${(24 + Math.sin(a) * r).toFixed(2)}`);
      }
      poly.setAttribute('points', pts.join(' '));
    });
          
  },
  // 100 · Sliding Shutter Aperture
  (svg, updaters, el) => {
    
    const defs = el('defs');
    const clip = el('clipPath', { id: 'ld-geo-l100-clip' });
    clip.appendChild(el('circle', { cx: 24, cy: 24, r: 14.5 }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 14.8, stroke: INK_14, 'stroke-width': 1.4 }));
    const g = el('g', { 'clip-path': 'url(#ld-geo-l100-clip)' });
    const blades = [0, 1, 2, 3, 4, 5].map(() => {
      const l = el('line', { stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round' });
      g.appendChild(l);
      return l;
    });
    svg.appendChild(g);
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.4) + 1) * 0.5);
      const dist = 2.6 + w * 9.2;
      const rot = t * 0.6;
      for (let i = 0; i < 6; i++) {
        const a = rot + i * (TAU / 6);
        const nx = Math.cos(a), ny = Math.sin(a);
        const tx = -ny, ty = nx;
        const cx = 24 + nx * dist, cy = 24 + ny * dist;
        blades[i].setAttribute('x1', (cx - tx * 16).toFixed(2));
        blades[i].setAttribute('y1', (cy - ty * 16).toFixed(2));
        blades[i].setAttribute('x2', (cx + tx * 16).toFixed(2));
        blades[i].setAttribute('y2', (cy + ty * 16).toFixed(2));
      }
    });
          
  },
  // 101 · Concentric Moire Offset
  (svg, updaters, el) => {
    
    const radii = [3.2, 6.0, 8.8, 11.6, 14.4];
    const g1 = el('g');
    const g2 = el('g', { opacity: 0.72 });
    radii.forEach((r) => {
      g1.appendChild(el('circle', { cx: 24, cy: 24, r, stroke: INK, 'stroke-width': 1.05 }));
      g2.appendChild(el('circle', { cx: 24, cy: 24, r, stroke: INK, 'stroke-width': 1.05 }));
    });
    svg.append(g1, g2);
    updaters.push((t) => {
      const a = t * 2.2;
      const r = 2.4;
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      g1.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
      g2.setAttribute('transform', `translate(${(-dx).toFixed(2)} ${(-dy).toFixed(2)})`);
    });
          
  },
  // 102 · Parallel Line Moire Twist
  (svg, updaters, el) => {
    
    const defs = el('defs');
    const clip = el('clipPath', { id: 'ld-geo-l102-clip' });
    clip.appendChild(el('circle', { cx: 24, cy: 24, r: 14.2 }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 14.4, stroke: INK_14, 'stroke-width': 1.4 }));
    const wrap = el('g', { 'clip-path': 'url(#ld-geo-l102-clip)' });
    const g1 = el('g');
    const g2 = el('g', { opacity: 0.65 });
    for (let i = -3; i <= 3; i++) {
      const y = 24 + i * 4.1;
      g1.appendChild(el('line', { x1: 6, y1: y, x2: 42, y2: y, stroke: INK, 'stroke-width': 1.25 }));
      g2.appendChild(el('line', { x1: 6, y1: y, x2: 42, y2: y, stroke: INK, 'stroke-width': 1.25 }));
    }
    wrap.append(g1, g2);
    svg.appendChild(wrap);
    updaters.push((t) => {
      const deg = Math.sin(t * 2.1) * 22;
      g1.setAttribute('transform', `rotate(${deg.toFixed(2)} 24 24)`);
      g2.setAttribute('transform', `rotate(${(-deg).toFixed(2)} 24 24)`);
    });
          
  },
  // 103 · Mobius Ribbon Twist
  (svg, updaters, el) => {
    
    const N = 28;
    const bars = [];
    for (let i = 0; i < N; i++) {
      const l = el('line', { stroke: INK, 'stroke-width': 1.2, 'stroke-linecap': 'round' });
      svg.appendChild(l);
      bars.push(l);
    }
    const tilt = 0.72;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    updaters.push((t) => {
      const R = 11.2, W = 3.8;
      const phase = t * 1.4;
      for (let i = 0; i < N; i++) {
        const u = (i / N) * TAU + phase;
        const half = u * 0.5;
        const cu = Math.cos(u), su = Math.sin(u);
        const ch = Math.cos(half), sh = Math.sin(half);
        const pA = [ (R + W * ch) * cu, (R + W * ch) * su, W * sh ];
        const pB = [ (R - W * ch) * cu, (R - W * ch) * su, -W * sh ];
        const x1 = 24 + pA[0];
        const y1 = 24 + pA[1] * ct - pA[2] * st;
        const x2 = 24 + pB[0];
        const y2 = 24 + pB[1] * ct - pB[2] * st;
        const zAvg = ((pA[1] + pB[1]) * 0.5) * st + ((pA[2] + pB[2]) * 0.5) * ct;
        const op = 0.25 + ((zAvg + 12) / 24) * 0.75;
        bars[i].setAttribute('x1', x1.toFixed(2));
        bars[i].setAttribute('y1', y1.toFixed(2));
        bars[i].setAttribute('x2', x2.toFixed(2));
        bars[i].setAttribute('y2', y2.toFixed(2));
        bars[i].setAttribute('opacity', Math.max(0.18, Math.min(1, op)).toFixed(3));
      }
    });
          
  },
  // 104 · Trefoil Knot Orbit
  (svg, updaters, el) => {
    
    const N = 120;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const x = 24 + (Math.sin(a) + 2 * Math.sin(2 * a)) * 4.55;
      const y = 24 + (Math.cos(a) - 2 * Math.cos(2 * a)) * 4.55;
      d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    d += 'Z';
    svg.appendChild(el('path', { d, stroke: INK_14, 'stroke-width': 1.55, 'stroke-linejoin': 'round' }));
    const seg = el('path', { d, stroke: INK, 'stroke-width': 1.75, 'stroke-linecap': 'round' });
    const bead = el('circle', { r: 2.3, fill: INK });
    svg.append(seg, bead);
    const total = seg.getTotalLength();
    const segLen = total * 0.22;
    seg.setAttribute('stroke-dasharray', `${segLen.toFixed(2)} ${(total - segLen).toFixed(2)}`);
    updaters.push((t) => {
      const frac = (t * 0.25) % 1;
      const dist = frac * total;
      seg.setAttribute('stroke-dashoffset', (-(dist - segLen)).toFixed(2));
      const pt = seg.getPointAtLength(dist);
      const a = frac * TAU;
      const z = -Math.sin(3 * a);
      bead.setAttribute('cx', pt.x.toFixed(2));
      bead.setAttribute('cy', pt.y.toFixed(2));
      bead.setAttribute('r', (2.1 + z * 0.45).toFixed(2));
    });
          
  },
  // 105 · Hyperbolic Ruled Envelope
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 14.5, stroke: INK_14, 'stroke-width': 1.2 }));
    const chords = [];
    for (let i = 0; i < 14; i++) {
      const l = el('line', { stroke: INK, 'stroke-width': 1.1, opacity: i < 7 ? 0.72 : 0.36 });
      svg.appendChild(l);
      chords.push(l);
    }
    updaters.push((t) => {
      const r = 14.5;
      const span = 1.65 + Math.sin(t * 2.0) * 0.75;
      const rot = t * 0.55;
      for (let i = 0; i < 7; i++) {
        const a1 = rot + (i / 7) * TAU;
        const a2 = a1 + span;
        chords[i].setAttribute('x1', (24 + Math.cos(a1) * r).toFixed(2));
        chords[i].setAttribute('y1', (24 + Math.sin(a1) * r).toFixed(2));
        chords[i].setAttribute('x2', (24 + Math.cos(a2) * r).toFixed(2));
        chords[i].setAttribute('y2', (24 + Math.sin(a2) * r).toFixed(2));
    
        const b1 = -rot + (i / 7) * TAU + Math.PI / 7;
        const b2 = b1 - span;
        chords[i + 7].setAttribute('x1', (24 + Math.cos(b1) * r).toFixed(2));
        chords[i + 7].setAttribute('y1', (24 + Math.sin(b1) * r).toFixed(2));
        chords[i + 7].setAttribute('x2', (24 + Math.cos(b2) * r).toFixed(2));
        chords[i + 7].setAttribute('y2', (24 + Math.sin(b2) * r).toFixed(2));
      }
    });
          
  },
  // 106 · Vortex Tunnel Squares
  (svg, updaters, el) => {
    
    const squares = [0, 1, 2, 3, 4, 5, 6].map(() => {
      const r = el('rect', { rx: 1.4, stroke: INK, 'stroke-width': 1.35 });
      svg.appendChild(r);
      return r;
    });
    updaters.push((t) => {
      for (let i = 0; i < 7; i++) {
        const p = (t * 0.36 + i / 7) % 1;
        const size = 2.5 + Math.pow(p, 1.55) * 26.5;
        const deg = p * 90;
        const op = Math.sin(p * Math.PI);
        const pos = 24 - size / 2;
        squares[i].setAttribute('x', pos.toFixed(2));
        squares[i].setAttribute('y', pos.toFixed(2));
        squares[i].setAttribute('width', size.toFixed(2));
        squares[i].setAttribute('height', size.toFixed(2));
        squares[i].setAttribute('transform', `rotate(${deg.toFixed(2)} 24 24)`);
        squares[i].setAttribute('opacity', op.toFixed(3));
      }
    });
          
  },
  // 107 · Checkered Optical Wave
  (svg, updaters, el) => {
    
    const coords = [3, 9, 15, 21];
    const items = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if ((r + c) % 2 === 0) {
          const sq = el('rect', { x: -2, y: -2, width: 4, height: 4, rx: 1, fill: INK });
          svg.appendChild(sq);
          items.push({ el: sq, x: coords[c], y: coords[r], diag: r + c });
        }
      }
    }
    updaters.push((t) => {
      const phase = t * 3.2;
      for (const it of items) {
        const w = (Math.sin(phase - it.diag * 0.65) + 1) * 0.5;
        const deg = w * 45;
        const sc = 0.68 + w * 0.42;
        it.el.setAttribute('transform', `translate(${it.x} ${it.y}) rotate(${deg.toFixed(2)}) scale(${sc.toFixed(3)})`);
        it.el.setAttribute('opacity', (0.3 + w * 0.7).toFixed(3));
      }
    });
          
  },
  // 108 · Prime-Ratio Concentric Arcs
  (svg, updaters, el) => {
    
    const specs = [
      { r: 15.2, mult: 1.0,  op: 1.0 },
      { r: 11.8, mult: -1.5, op: 0.68 },
      { r: 8.4,  mult: 2.0,  op: 0.45 },
      { r: 5.0,  mult: -2.5, op: 0.28 }
    ];
    const rings = specs.map((s) => {
      const circ = TAU * s.r;
      const dash = circ / 4 * 0.62;
      const gap = circ / 4 * 0.38;
      const c = el('circle', {
        cx: 24, cy: 24, r: s.r, stroke: INK, 'stroke-width': 1.5,
        'stroke-linecap': 'round', 'stroke-dasharray': `${dash.toFixed(2)} ${gap.toFixed(2)}`,
        opacity: s.op
      });
      svg.appendChild(c);
      return { el: c, mult: s.mult };
    });
    updaters.push((t) => {
      const base = t * 48;
      for (const r of rings) {
        r.el.setAttribute('transform', `rotate(${((base * r.mult) % 360).toFixed(2)} 24 24)`);
      }
    });
          
  },
  // 109 · Penrose Tribar Trace
  (svg, updaters, el) => {
    const barD = 'M 24 9 L 36.5 31 L 15 31 L 17.5 26.5 L 29.5 26.5 L 21.5 13 Z';
    const traces = [0, 120, 240].map((deg) => {
      const g = el('g', { transform: `rotate(${deg} 24 24)` });
      g.appendChild(el('path', { d: barD, stroke: INK_14, 'stroke-width': 1.35, 'stroke-linejoin': 'round' }));
      const tr = el('path', { d: barD, stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      g.appendChild(tr);
      svg.appendChild(g);
      const len = tr.getTotalLength();
      const seg = len * 0.28;
      tr.setAttribute('stroke-dasharray', `${seg.toFixed(2)} ${(len - seg).toFixed(2)}`);
      return { el: tr, len };
    });
    updaters.push((t) => {
      for (const tr of traces) {
        const off = -(t * tr.len * 0.42) % tr.len;
        tr.el.setAttribute('stroke-dashoffset', off.toFixed(2));
      }
    });
          
  },
  // 110 · Escher Staircase Pulse
  (svg, updaters, el) => {
    
    const steps = [0, 1, 2, 3, 4].map((i) => {
      const p = el('path', {
        d: 'M -3 1 L 0 -1 L 3 1',
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      svg.appendChild(p);
      return { el: p, deg: i * 72, i };
    });
    updaters.push((t) => {
      const phase = t * 4.2;
      for (const s of steps) {
        const w = (Math.sin(phase - s.i * (TAU / 5)) + 1) * 0.5;
        const r = 7 + w * 3;
        s.el.setAttribute('transform', `translate(12 12) rotate(${s.deg}) translate(0 ${(-r).toFixed(2)})`);
        s.el.setAttribute('stroke-width', (1 + w).toFixed(2));
        s.el.setAttribute('opacity', (0.22 + w * 0.78).toFixed(3));
      }
    });
          
  },
  // 111 · Horological Escapement
  (svg, updaters, el) => {
    
    const wheel = el('g');
    wheel.appendChild(el('circle', { cx: 24, cy: 27.5, r: 7.5, stroke: INK, 'stroke-width': 1.45 }));
    wheel.appendChild(el('circle', { cx: 24, cy: 27.5, r: 1.8, fill: INK }));
    for (let i = 0; i < 8; i++) {
      const a = i * (TAU / 8);
      wheel.appendChild(el('line', {
        x1: (24 + Math.cos(a) * 7.5).toFixed(2),
        y1: (27.5 + Math.sin(a) * 7.5).toFixed(2),
        x2: (24 + Math.cos(a + 0.14) * 10.8).toFixed(2),
        y2: (27.5 + Math.sin(a + 0.14) * 10.8).toFixed(2),
        stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round'
      }));
    }
    const pallet = el('path', {
      d: 'M 15.5 16.5 L 24 12 L 32.5 16.5',
      stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    svg.append(wheel, pallet, el('circle', { cx: 24, cy: 12, r: 1.6, fill: INK }));
    updaters.push((t) => {
      const period = 0.55;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const advance = p < 0.45 ? easeInOutCubic(p / 0.45) : 1;
      const deg = (step + advance) * 45;
      wheel.setAttribute('transform', `rotate(${deg.toFixed(2)} 24 27.5)`);
      const rock = Math.sin((step + easeInOutSine(p)) * Math.PI) * 14;
      pallet.setAttribute('transform', `rotate(${rock.toFixed(2)} 24 12)`);
    });
          
  },
  // 112 · Vernier Caliper Scale
  (svg, updaters, el) => {
    
    const defs = el('defs');
    const clip = el('clipPath', { id: 'ld-geo-l112-clip' });
    clip.appendChild(el('rect', { x: 0, y: 3, width: 24, height: 18, rx: 2 }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    const wrap = el('g', { 'clip-path': 'url(#ld-geo-l112-clip)' });
    const topTicks = [], botTicks = [];
    // 上下两排刻度同间距同数量，只让位移相位相反，保证观感一致
    for (let i = 0; i < 4; i++) {
      const base = 12 + (i - 1.5) * 5.2;
      const tl = el('line', { y1: 5, y2: 10, stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' });
      const bl = el('line', { y1: 14, y2: 19, stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' });
      wrap.append(tl, bl);
      topTicks.push({ el: tl, base });
      botTicks.push({ el: bl, base });
    }
    svg.appendChild(wrap);
    updaters.push((t) => {
      const shift = Math.sin(t * 2.2) * 2.6;
      const place = (tk, x) => {
        const center = Math.max(0, 1 - Math.abs(x - 12) / 3);
        tk.el.setAttribute('x1', x.toFixed(2));
        tk.el.setAttribute('x2', x.toFixed(2));
        tk.el.setAttribute('opacity', (0.35 + center * 0.65).toFixed(3));
      };
      topTicks.forEach((tk) => place(tk, tk.base + shift));
      botTicks.forEach((tk) => place(tk, tk.base - shift));
    });
          
  },
  // 113 · Planetary Epicyclic Rings
  (svg, updaters, el) => {
    
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 15.2, stroke: INK_14, 'stroke-width': 1.4 }));
    const sun = el('circle', { cx: 24, cy: 24, r: 4.8, stroke: INK, 'stroke-width': 1.5 });
    svg.appendChild(sun);
    const planets = [0, 1, 2].map(() => {
      const g = el('g');
      g.appendChild(el('circle', { cx: 0, cy: 0, r: 5.0, stroke: INK, 'stroke-width': 1.45 }));
      g.appendChild(el('circle', { cx: 0, cy: -2.4, r: 1.1, fill: INK }));
      svg.appendChild(g);
      return g;
    });
    updaters.push((t) => {
      const orbit = t * 1.5;
      const spin = -orbit * 3.0;
      const R = 10.0;
      for (let i = 0; i < 3; i++) {
        const a = orbit + i * (TAU / 3);
        const x = 24 + Math.cos(a) * R;
        const y = 24 + Math.sin(a) * R;
        planets[i].setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((spin * 180 / Math.PI) % 360).toFixed(2)})`);
      }
    });
          
  },
  // 114 · Camshaft Follower Rods
  (svg, updaters, el) => {
    
    const cam = el('ellipse', { cx: 24, cy: 31, rx: 11.5, ry: 4.8, stroke: INK_35, 'stroke-width': 1.5 });
    svg.appendChild(cam);
    const xs = [15, 21, 27, 33];
    const rods = xs.map((x) => {
      const l = el('line', { x1: x, x2: x, stroke: INK, 'stroke-width': 2.0, 'stroke-linecap': 'round' });
      const cap = el('circle', { cx: x, r: 1.5, fill: INK });
      svg.append(l, cap);
      return { l, cap };
    });
    updaters.push((t) => {
      const phase = t * 3.4;
      const camTilt = Math.sin(phase) * 14;
      cam.setAttribute('transform', `rotate(${camTilt.toFixed(2)} 24 31)`);
      for (let i = 0; i < 4; i++) {
        const lift = (Math.sin(phase - i * 0.72) + 1) * 0.5;
        const yBot = 28.5 - lift * 6.5;
        const yTop = yBot - 11.0;
        rods[i].l.setAttribute('y1', yTop.toFixed(2));
        rods[i].l.setAttribute('y2', yBot.toFixed(2));
        rods[i].cap.setAttribute('cy', yTop.toFixed(2));
      }
    });
          
  },
  // 115 · Articulated Pantograph Linkage
  (svg, updaters, el) => {
    
    const armL = el('path', { stroke: INK_35, 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const armR = el('path', { stroke: INK_35, 'stroke-width': 1.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const apex = el('circle', { r: 2.3, fill: INK });
    const jL = el('circle', { r: 1.5, fill: INK_35 });
    const jR = el('circle', { r: 1.5, fill: INK_35 });
    svg.append(
      armL, armR, jL, jR, apex,
      el('circle', { cx: 14, cy: 36, r: 1.8, fill: INK }),
      el('circle', { cx: 34, cy: 36, r: 1.8, fill: INK })
    );
    updaters.push((t) => {
      const a = t * 2.4;
      const ax = 24 + Math.sin(a) * 9.5;
      const ay = 16 + Math.sin(2 * a) * 3.8;
    
      const lx = (14 + ax) * 0.5 - 3.6;
      const ly = (36 + ay) * 0.5 - 1.5;
      const rx = (34 + ax) * 0.5 + 3.6;
      const ry = (36 + ay) * 0.5 - 1.5;
      armL.setAttribute('d', `M 14 36 L ${lx.toFixed(2)} ${ly.toFixed(2)} L ${ax.toFixed(2)} ${ay.toFixed(2)}`);
      armR.setAttribute('d', `M 34 36 L ${rx.toFixed(2)} ${ry.toFixed(2)} L ${ax.toFixed(2)} ${ay.toFixed(2)}`);
      jL.setAttribute('cx', lx.toFixed(2)); jL.setAttribute('cy', ly.toFixed(2));
      jR.setAttribute('cx', rx.toFixed(2)); jR.setAttribute('cy', ry.toFixed(2));
      apex.setAttribute('cx', ax.toFixed(2)); apex.setAttribute('cy', ay.toFixed(2));
    });
          
  },
  // 116 · Seismograph Reticle Pulse
  (svg, updaters, el) => {
    
    const defs = el('defs');
    const clip = el('clipPath', { id: 'ld-geo-l116-clip' });
    clip.appendChild(el('circle', { cx: 24, cy: 24, r: 14.2 }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 14.5, stroke: INK_14, 'stroke-width': 1.5 }));
    const poly = el('polyline', {
      stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      'clip-path': 'url(#ld-geo-l116-clip)'
    });
    svg.appendChild(poly);
    updaters.push((t) => {
      const head = ((t * 0.65) % 1) * 44 + 2;
      const pts = [];
      for (let i = 0; i <= 34; i++) {
        const x = 9 + (i / 34) * 30;
        const d = x - head;
        const env = Math.exp(-(d * d) / 14);
        const y = 24 - Math.sin(d * 1.45) * 9.5 * env;
        pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
      }
      poly.setAttribute('points', pts.join(' '));
    });
          
  },
  // 117 · Gyroscope Gimbal Rings
  (svg, updaters, el) => {
    
    const r1 = el('ellipse', { cx: 12, cy: 12, rx: 9.5, ry: 9.5, stroke: INK, 'stroke-width': 2 });
    const r2 = el('ellipse', { cx: 12, cy: 12, rx: 6.5, ry: 6.5, stroke: INK_35, 'stroke-width': 2 });
    const r3 = el('ellipse', { cx: 12, cy: 12, rx: 3.8, ry: 3.8, stroke: INK_35, 'stroke-width': 2 });
    svg.append(r1, r2, r3, el('circle', { cx: 12, cy: 12, r: 1.2, fill: INK }));
    updaters.push((t) => {
      r1.setAttribute('ry', (2 + Math.abs(Math.cos(t * 1.3)) * 7.5).toFixed(2));
      r1.setAttribute('transform', `rotate(${((t * 28) % 360).toFixed(2)} 12 12)`);
      r2.setAttribute('rx', (1.2 + Math.abs(Math.sin(t * 1.8)) * 5.3).toFixed(2));
      r2.setAttribute('transform', `rotate(${((-t * 42) % 360).toFixed(2)} 12 12)`);
      r3.setAttribute('ry', (1 + Math.abs(Math.cos(t * 2.4)) * 2.8).toFixed(2));
      r3.setAttribute('transform', `rotate(${((t * 64) % 360).toFixed(2)} 12 12)`);
    });
          
  },
  // 118 · Dual Anti-Phase Metronome
  (svg, updaters, el) => {
    
    svg.appendChild(el('path', {
      d: describeArc(24, 36, 22, -Math.PI * 0.72, -Math.PI * 0.28),
      stroke: INK_14, 'stroke-width': 1.3, 'stroke-dasharray': '2 3.5'
    }));
    const g1 = el('g');
    g1.appendChild(el('line', { x1: 24, y1: 36, x2: 24, y2: 12, stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round' }));
    g1.appendChild(el('circle', { cx: 24, cy: 17, r: 2.2, fill: INK }));
    const g2 = el('g', { opacity: 0.42 });
    g2.appendChild(el('line', { x1: 24, y1: 36, x2: 24, y2: 12, stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round' }));
    g2.appendChild(el('circle', { cx: 24, cy: 21, r: 2.0, fill: INK }));
    svg.append(g2, g1, el('circle', { cx: 24, cy: 36, r: 2.0, fill: INK }));
    updaters.push((t) => {
      const deg = Math.sin(t * 2.8) * 32;
      g1.setAttribute('transform', `rotate(${deg.toFixed(2)} 24 36)`);
      g2.setAttribute('transform', `rotate(${(-deg).toFixed(2)} 24 36)`);
    });
          
  },
  // 119 · Geneva Drive Cross
  (svg, updaters, el) => {
    
    const cross = el('g');
    cross.appendChild(el('circle', { cx: 24, cy: 24, r: 10.5, stroke: INK, 'stroke-width': 1.55 }));
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2);
      cross.appendChild(el('line', {
        x1: (24 + Math.cos(a) * 3.5).toFixed(2),
        y1: (24 + Math.sin(a) * 3.5).toFixed(2),
        x2: (24 + Math.cos(a) * 10.5).toFixed(2),
        y2: (24 + Math.sin(a) * 10.5).toFixed(2),
        stroke: INK, 'stroke-width': 1.7, 'stroke-linecap': 'round'
      }));
    }
    const pin = el('circle', { r: 2.1, fill: INK });
    svg.append(cross, el('circle', { cx: 24, cy: 24, r: 1.8, fill: INK }), pin);
    updaters.push((t) => {
      const period = 1.2;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const adv = p < 0.45 ? easeInOutCubic(p / 0.45) : 1;
      const deg = (step + adv) * 90;
      cross.setAttribute('transform', `rotate(${deg.toFixed(2)} 24 24)`);
      const pinA = p * TAU - Math.PI / 2;
      pin.setAttribute('cx', (24 + Math.cos(pinA) * 14.5).toFixed(2));
      pin.setAttribute('cy', (24 + Math.sin(pinA) * 14.5).toFixed(2));
    });
          
  },
  // 120 · Damped Compass Needle
  (svg, updaters, el) => {
    
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2);
      svg.appendChild(el('line', {
        x1: (24 + Math.cos(a) * 12.5).toFixed(2),
        y1: (24 + Math.sin(a) * 12.5).toFixed(2),
        x2: (24 + Math.cos(a) * 15.2).toFixed(2),
        y2: (24 + Math.sin(a) * 15.2).toFixed(2),
        stroke: INK_35, 'stroke-width': 1.5, 'stroke-linecap': 'round'
      }));
    }
    const needle = el('g');
    needle.appendChild(el('polygon', { points: '24,11.5 26.8,24 21.2,24', fill: INK }));
    needle.appendChild(el('polygon', { points: '24,36.5 26.8,24 21.2,24', stroke: INK, 'stroke-width': 1.4, fill: 'var(--card)' }));
    svg.append(needle, el('circle', { cx: 24, cy: 24, r: 1.6, fill: 'var(--card)', stroke: INK, 'stroke-width': 1.2 }));
    updaters.push((t) => {
      const period = 1.3;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
    
      const spring = 1 - Math.exp(-6.5 * p) * Math.cos(p * Math.PI * 3.5);
      const deg = (step + spring) * 90;
      needle.setAttribute('transform', `rotate(${deg.toFixed(2)} 24 24)`);
    });
          
  },
  // 121 · Honeycomb Hex Ripple
  (svg, updaters, el) => {
    
    const hexPts = (r) => {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = i * (TAU / 6) - Math.PI / 6;
        pts.push(`${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`);
      }
      return pts.join(' ');
    };
    const centers = [[24, 24]];
    for (let i = 0; i < 6; i++) {
      const a = i * (TAU / 6);
      centers.push([24 + Math.cos(a) * 10.4, 24 + Math.sin(a) * 10.4]);
    }
    const cells = centers.map(([cx, cy], idx) => {
      const p = el('polygon', {
        points: hexPts(5.2), stroke: INK, 'stroke-width': 1.35, 'stroke-linejoin': 'round'
      });
      svg.appendChild(p);
      return { el: p, cx, cy, ring: idx === 0 ? 0 : 1, idx };
    });
    updaters.push((t) => {
      const phase = t * 3.0;
      for (const c of cells) {
        const w = (Math.sin(phase - c.ring * 1.1) + 1) * 0.5;
        const s = 0.55 + w * 0.45;
        const deg = w * 60;
        c.el.setAttribute('transform', `translate(${c.cx.toFixed(2)} ${c.cy.toFixed(2)}) rotate(${deg.toFixed(2)}) scale(${s.toFixed(3)})`);
        c.el.setAttribute('opacity', (0.28 + w * 0.72).toFixed(3));
      }
    });
          
  },
  // 122 · Delaunay Shifting Core
  (svg, updaters, el) => {
    
    const R = 14.6;
    const outer = [];
    for (let i = 0; i < 6; i++) {
      const a = i * (TAU / 6) - Math.PI / 2;
      outer.push([24 + Math.cos(a) * R, 24 + Math.sin(a) * R]);
    }
    svg.appendChild(el('polygon', {
      points: outer.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' '),
      stroke: INK, 'stroke-width': 1.55, 'stroke-linejoin': 'round'
    }));
    const spokes = outer.map(([x, y]) => {
      const l = el('line', { x1: x.toFixed(2), y1: y.toFixed(2), stroke: INK_35, 'stroke-width': 1.35 });
      svg.appendChild(l);
      return l;
    });
    const core = el('circle', { r: 2.2, fill: INK });
    svg.appendChild(core);
    updaters.push((t) => {
      const cx = 24 + Math.cos(t * 2.2) * 5.2;
      const cy = 24 + Math.sin(t * 2.2) * 5.2;
      core.setAttribute('cx', cx.toFixed(2));
      core.setAttribute('cy', cy.toFixed(2));
      for (const l of spokes) {
        l.setAttribute('x2', cx.toFixed(2));
        l.setAttribute('y2', cy.toFixed(2));
      }
    });
          
  },
  // 123 · Staggered Brick Conveyor
  (svg, updaters, el) => {
    
    const defs = el('defs');
    const clip = el('clipPath', { id: 'ld-geo-l123-clip' });
    clip.appendChild(el('rect', { x: 2, y: 2, width: 20, height: 20, rx: 3 }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    const wrap = el('g', { 'clip-path': 'url(#ld-geo-l123-clip)' });
    const rows = [];
    const bricks = [];
    for (let r = 0; r < 4; r++) {
      const g = el('g');
      const y = 3 + r * 5;
      for (let c = -1; c <= 3; c++) {
        const rect = el('rect', {
          x: c * 10, y, width: 8, height: 3, rx: 1,
          fill: INK, opacity: r % 2 === 0 ? 0.88 : 0.42
        });
        g.appendChild(rect);
        bricks.push({ rect, base: c * 10, op: r % 2 === 0 ? 0.88 : 0.42, even: r % 2 === 0 });
      }
      wrap.appendChild(g);
      rows.push(g);
    }
    svg.appendChild(wrap);
    updaters.push((t) => {
      const slide = (t * 50 / 7) % 10;
      for (let r = 0; r < 4; r++) {
        const dx = r % 2 === 0 ? slide : 10 - slide;
        rows[r].setAttribute('transform', `translate(${dx.toFixed(2)} 0)`);
      }
      // 裁切边缘的细碎片看起来像杂点，几乎不可见时直接隐藏
      for (const b of bricks) {
        const left = b.base + (b.even ? slide : 10 - slide);
        const vis = Math.min(left + 8, 22) - Math.max(left, 2);
        b.rect.setAttribute('opacity', vis < 3 ? 0 : b.op);
      }
    });
          
  },
  // 124 · Crosshatch Weaving Loom
  (svg, updaters, el) => {
    
    const pos = [15, 21, 27, 33];
    const hBars = pos.map((y) => {
      const l = el('line', { x1: 10, y1: y, x2: 38, y2: y, stroke: INK, 'stroke-linecap': 'round' });
      svg.appendChild(l);
      return l;
    });
    const vBars = pos.map((x) => {
      const l = el('line', { x1: x, y1: 10, x2: x, y2: 38, stroke: INK, 'stroke-linecap': 'round' });
      svg.appendChild(l);
      return l;
    });
    updaters.push((t) => {
      const phase = t * 3.4;
      for (let i = 0; i < 4; i++) {
        const wh = (Math.sin(phase - i * 0.7) + 1) * 0.5;
        const wv = (Math.sin(phase + Math.PI - i * 0.7) + 1) * 0.5;
        hBars[i].setAttribute('stroke-width', (1.0 + wh * 1.5).toFixed(2));
        hBars[i].setAttribute('opacity', (0.25 + wh * 0.75).toFixed(3));
        vBars[i].setAttribute('stroke-width', (1.0 + wv * 1.5).toFixed(2));
        vBars[i].setAttribute('opacity', (0.25 + wv * 0.75).toFixed(3));
      }
    });
          
  },
  // 125 · Octagon Corner Morph
  (svg, updaters, el) => {
    
    const radii = [4.5, 7.2, 9.9, 12.6, 15.2];
    const paths = radii.map((r, i) => {
      const p = el('path', { stroke: INK, 'stroke-width': 1.35, opacity: (1 - i * 0.14).toFixed(2) });
      svg.appendChild(p);
      return { el: p, r, i };
    });
    const N = 48;
    const sector = TAU / 8;
    updaters.push((t) => {
      const phase = t * 3.0;
      for (const item of paths) {
        const w = (Math.sin(phase - item.i * 0.65) + 1) * 0.5;
        let d = '';
        for (let k = 0; k < N; k++) {
          const a = (k / N) * TAU;
          const rel = ((a % sector) + sector) % sector - sector / 2;
          const rOct = (item.r * Math.cos(sector / 2)) / Math.cos(rel);
          const r = rOct * (1 - w) + item.r * w;
          const x = 24 + Math.cos(a) * r;
          const y = 24 + Math.sin(a) * r;
          d += (k === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
        }
        item.el.setAttribute('d', d + 'Z');
      }
    });
          
  },
  // 126 · Circular Domino Cascade
  (svg, updaters, el) => {
    
    const slabs = [];
    for (let i = 0; i < 10; i++) {
      const r = el('rect', { x: -1, y: -4, width: 2, height: 4, rx: 1, fill: INK });
      svg.appendChild(r);
      slabs.push({ el: r, deg: i * 36, i });
    }
    updaters.push((t) => {
      const phase = t * 4.5;
      for (const s of slabs) {
        const w = (Math.sin(phase - s.i * (TAU / 10)) + 1) * 0.5;
        const tilt = w * 46;
        s.el.setAttribute(
          'transform',
          `translate(12 12) rotate(${s.deg}) translate(0 -7) rotate(${tilt.toFixed(2)})`
        );
        s.el.setAttribute('opacity', (0.28 + w * 0.72).toFixed(3));
      }
    });
          
  },
  // 127 · Sliding Split-Frame Grid
  (svg, updaters, el) => {
    
    svg.appendChild(el('rect', { x: 10, y: 10, width: 28, height: 28, rx: 3, stroke: INK, 'stroke-width': 1.65 }));
    const vLine = el('line', { y1: 10, y2: 38, stroke: INK, 'stroke-width': 1.5 });
    const hLine = el('line', { x1: 10, x2: 38, stroke: INK, 'stroke-width': 1.5 });
    const dot = el('circle', { r: 2.1, fill: INK });
    svg.append(vLine, hLine, dot);
    updaters.push((t) => {
      const x = 24 + Math.sin(t * 2.1) * 8.2;
      const y = 24 + Math.cos(t * 1.4) * 8.2;
      vLine.setAttribute('x1', x.toFixed(2)); vLine.setAttribute('x2', x.toFixed(2));
      hLine.setAttribute('y1', y.toFixed(2)); hLine.setAttribute('y2', y.toFixed(2));
      dot.setAttribute('cx', x.toFixed(2)); dot.setAttribute('cy', y.toFixed(2));
    });
          
  },
  // 128 · Staggered Chevron Stream
  (svg, updaters, el) => {
    
    const defs = el('defs');
    const clip = el('clipPath', { id: 'ld-geo-l128-clip' });
    clip.appendChild(el('circle', { cx: 24, cy: 24, r: 14.2 }));
    defs.appendChild(clip);
    svg.appendChild(defs);
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: 14.5, stroke: INK_14, 'stroke-width': 1.4 }));
    const wrap = el('g', { 'clip-path': 'url(#ld-geo-l128-clip)' });
    const chevs = [0, 1, 2, 3].map(() => {
      const p = el('path', {
        d: 'M -4 -7.5 L 3.5 0 L -4 7.5',
        stroke: INK, 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      wrap.appendChild(p);
      return p;
    });
    svg.appendChild(wrap);
    updaters.push((t) => {
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.55 + i / 4) % 1;
        const x = 8 + p * 32;
        const env = Math.sin(p * Math.PI);
        chevs[i].setAttribute('transform', `translate(${x.toFixed(2)} 24)`);
        chevs[i].setAttribute('stroke-width', (0.8 + env * 1.3).toFixed(2));
        chevs[i].setAttribute('opacity', env.toFixed(3));
      }
    });
          
  },
  // 129 · Rotating Plus-Cross Matrix
  (svg, updaters, el) => {
    
    const coords = [3, 12, 21];
    const crosses = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const g = el('g');
        g.appendChild(el('line', { x1: -2, y1: 0, x2: 2, y2: 0, stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' }));
        g.appendChild(el('line', { x1: 0, y1: -2, x2: 0, y2: 2, stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round' }));
        svg.appendChild(g);
        crosses.push({ el: g, x: coords[c], y: coords[r], diag: r + c });
      }
    }
    updaters.push((t) => {
      const phase = t * 3.0;
      for (const cr of crosses) {
        const w = easeInOutSine((Math.sin(phase - cr.diag * 0.72) + 1) * 0.5);
        const deg = w * 45;
        cr.el.setAttribute('transform', `translate(${cr.x} ${cr.y}) rotate(${deg.toFixed(2)})`);
        cr.el.setAttribute('opacity', (0.35 + w * 0.65).toFixed(3));
      }
    });
          
  },
  // 130 · Viewfinder Corner Twist
  (svg, updaters, el) => {
    
    const g = el('g');
    const dirs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const brackets = dirs.map(() => {
      const p = el('path', {
        stroke: INK, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
      });
      g.appendChild(p);
      return p;
    });
    svg.appendChild(g);
    updaters.push((t) => {
      const period = 1.6;
      const step = Math.floor(t / period);
      const p = (t % period) / period;
      const rot = (step + easeInOutCubic(p)) * 90;
      const off = 6 + Math.sin(p * Math.PI) * 2;
      const arm = 3;
      g.setAttribute('transform', `rotate(${rot.toFixed(2)} 12 12)`);
      dirs.forEach(([sx, sy], i) => {
        const cx = 12 + sx * off, cy = 12 + sy * off;
        brackets[i].setAttribute(
          'd',
          `M ${(cx - sx * arm).toFixed(2)} ${cy.toFixed(2)} L ${cx.toFixed(2)} ${cy.toFixed(2)} L ${cx.toFixed(2)} ${(cy - sy * arm).toFixed(2)}`
        );
      });
    });
          
  },
  // 131 · Vector Metaball Cohesion
  (svg, updaters, el) => {
    
    const bridge = el('path', { fill: INK });
    const c1 = el('circle', { cy: 24, r: 6.2, fill: INK });
    const c2 = el('circle', { cy: 24, r: 6.2, fill: INK });
    svg.append(bridge, c1, c2);
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.4) + 1) * 0.5);
      const d = 2.0 + w * 7.8;
      const r = 6.2;
      const x1 = 24 - d, x2 = 24 + d;
      c1.setAttribute('cx', x1.toFixed(2));
      c2.setAttribute('cx', x2.toFixed(2));
      if (d < r * 1.48) {
        const tension = Math.max(0, 1 - (d - 2) / (r * 1.48 - 2));
        const pinch = r * (0.12 + tension * 0.82);
        const pathD = [
          `M ${x1.toFixed(2)} ${(24 - r).toFixed(2)}`,
          `Q 24 ${(24 - pinch).toFixed(2)} ${x2.toFixed(2)} ${(24 - r).toFixed(2)}`,
          `L ${x2.toFixed(2)} ${(24 + r).toFixed(2)}`,
          `Q 24 ${(24 + pinch).toFixed(2)} ${x1.toFixed(2)} ${(24 + r).toFixed(2)} Z`
        ].join(' ');
        bridge.setAttribute('d', pathD);
        bridge.setAttribute('opacity', Math.min(1, tension * 2.2).toFixed(3));
      } else {
        bridge.setAttribute('opacity', '0');
      }
    });
          
  },
  // 132 · Magnetic Dipole Flux
  (svg, updaters, el) => {
    
    const heights = [-13, -8, -3.5, 3.5, 8, 13];
    const arcs = heights.map((h) => {
      const d = `M 12 24 Q 24 ${(24 + h * 1.55).toFixed(2)} 36 24`;
      svg.appendChild(el('path', { d, stroke: INK_14, 'stroke-width': 1.15 }));
      const p = el('path', { d, stroke: INK, 'stroke-width': 1.35, 'stroke-linecap': 'round' });
      svg.appendChild(p);
      const len = p.getTotalLength();
      const seg = len * 0.35;
      p.setAttribute('stroke-dasharray', `${seg.toFixed(2)} ${(len - seg).toFixed(2)}`);
      return { el: p, len };
    });
    svg.append(
      el('circle', { cx: 12, cy: 24, r: 2.3, fill: INK }),
      el('circle', { cx: 36, cy: 24, r: 2.3, fill: INK })
    );
    updaters.push((t) => {
      for (const a of arcs) {
        const off = -(t * a.len * 0.85) % a.len;
        a.el.setAttribute('stroke-dashoffset', off.toFixed(2));
      }
    });
          
  },
  // 133 · Hypotrochoid Spirograph Trace
  (svg, updaters, el) => {
    
    const N = 160;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const x = 24 + 9.2 * Math.cos(a) + 5.2 * Math.cos(4 * a);
      const y = 24 + 9.2 * Math.sin(a) - 5.2 * Math.sin(4 * a);
      d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    d += 'Z';
    svg.appendChild(el('path', { d, stroke: INK_14, 'stroke-width': 1.25 }));
    const seg = el('path', { d, stroke: INK, 'stroke-width': 1.65, 'stroke-linecap': 'round' });
    const pen = el('circle', { r: 2.0, fill: INK });
    svg.append(seg, pen);
    const total = seg.getTotalLength();
    const segLen = total * 0.32;
    seg.setAttribute('stroke-dasharray', `${segLen.toFixed(2)} ${(total - segLen).toFixed(2)}`);
    updaters.push((t) => {
      const dist = ((t * 0.22) % 1) * total;
      seg.setAttribute('stroke-dashoffset', (-(dist - segLen)).toFixed(2));
      const pt = seg.getPointAtLength(dist);
      pen.setAttribute('cx', pt.x.toFixed(2));
      pen.setAttribute('cy', pt.y.toFixed(2));
    });
          
  },
  // 134 · Fourier Epicycle Deltoid
  (svg, updaters, el) => {
    
    const R1 = 9.6, R2 = 4.8;
    const N = 120;
    let d = '';
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const x = 24 + R1 * Math.cos(a) + R2 * Math.cos(-2 * a);
      const y = 24 + R1 * Math.sin(a) + R2 * Math.sin(-2 * a);
      d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
    }
    d += 'Z';
    svg.appendChild(el('path', { d, stroke: INK_14, 'stroke-width': 1.3 }));
    const arm1 = el('line', { x1: 24, y1: 24, stroke: INK_35, 'stroke-width': 1.35, 'stroke-linecap': 'round' });
    const arm2 = el('line', { stroke: INK, 'stroke-width': 1.45, 'stroke-linecap': 'round' });
    const tip = el('circle', { r: 2.1, fill: INK });
    svg.append(arm1, arm2, el('circle', { cx: 24, cy: 24, r: 1.5, fill: INK_35 }), tip);
    updaters.push((t) => {
      const a = t * 1.8;
      const x1 = 24 + Math.cos(a) * R1;
      const y1 = 24 + Math.sin(a) * R1;
      const x2 = x1 + Math.cos(-2 * a) * R2;
      const y2 = y1 + Math.sin(-2 * a) * R2;
      arm1.setAttribute('x2', x1.toFixed(2)); arm1.setAttribute('y2', y1.toFixed(2));
      arm2.setAttribute('x1', x1.toFixed(2)); arm2.setAttribute('y1', y1.toFixed(2));
      arm2.setAttribute('x2', x2.toFixed(2)); arm2.setAttribute('y2', y2.toFixed(2));
      tip.setAttribute('cx', x2.toFixed(2)); tip.setAttribute('cy', y2.toFixed(2));
    });
          
  },
  // 135 · Phyllotaxis Golden Spiral
  (svg, updaters, el) => {
    
    const GA = 137.508 * (Math.PI / 180);
    const dots = [];
    for (let i = 0; i < 10; i++) {
      const c = el('circle', { fill: INK });
      svg.appendChild(c);
      dots.push({ el: c, ang: i * GA, rad: Math.sqrt(i) });
    }
    updaters.push((t) => {
      // 点数减少后拉开呼吸幅度，占据与原先相近的面积
      const breath = 3.2 + Math.sin(t * 2) * 0.25;
      const rot = t * 0.55;
      dots.forEach((d, i) => {
        const wave = 0.5 + 0.5 * Math.sin(t * 2.4 - i * 0.9);
        const a = d.ang + rot;
        const r = d.rad * breath;
        d.el.setAttribute('cx', (12 + Math.cos(a) * r).toFixed(2));
        d.el.setAttribute('cy', (12 + Math.sin(a) * r).toFixed(2));
        d.el.setAttribute('r', (0.85 + wave * 0.55).toFixed(2));
        d.el.setAttribute('opacity', (0.24 + wave * 0.76).toFixed(3));
      });
    });
          
  },
  // 136 · Gravity Well Dot Mesh
  (svg, updaters, el) => {
    
    const coords = [11, 17.5, 24, 30.5, 37];
    const dots = [];
    for (const y of coords) {
      for (const x of coords) {
        const c = el('circle', { cx: x, cy: y, r: 1.4, fill: INK });
        svg.appendChild(c);
        dots.push({ el: c, bx: x, by: y });
      }
    }
    updaters.push((t) => {
      const ax = 24 + Math.cos(t * 1.9) * 8.5;
      const ay = 24 + Math.sin(t * 1.9) * 8.5;
      for (const d of dots) {
        const dx = ax - d.bx;
        const dy = ay - d.by;
        const dist = Math.hypot(dx, dy) + 0.001;
        const pull = Math.exp(-(dist * dist) / 95) * 4.4;
        d.el.setAttribute('cx', (d.bx + (dx / dist) * pull).toFixed(2));
        d.el.setAttribute('cy', (d.by + (dy / dist) * pull).toFixed(2));
        d.el.setAttribute('r', (1.15 + pull * 0.24).toFixed(2));
        d.el.setAttribute('opacity', (0.28 + Math.min(0.72, pull * 0.2)).toFixed(3));
      }
    });
          
  },
  // 137 · Harmonic Pendulum Wave
  (svg, updaters, el) => {
    
    const dots = [];
    for (let i = 0; i < 7; i++) {
      const y = [3, 6, 9, 12, 15, 18, 21][i];
      const c = el('circle', { cx: 12, cy: y, r: 1.5, fill: INK });
      svg.appendChild(c);
      dots.push({ el: c, i });
    }
    updaters.push((t) => {
      for (const d of dots) {
        const freq = 2.0 + d.i * 0.28;
        const phase = t * freq + d.i * 0.45;
        const x = 12 + Math.sin(phase) * 9.5;
        d.el.setAttribute('cx', x.toFixed(2));
        d.el.setAttribute('opacity', (0.4 + ((Math.cos(phase) + 1) * 0.5) * 0.6).toFixed(3));
      }
    });
          
  },
  // 138 · Chladni Standing-Wave Loop
  (svg, updaters, el) => {
    
    const path = el('path', {
      stroke: INK, 'stroke-width': 1.65, fill: INK, 'fill-opacity': 0.06
    });
    svg.appendChild(path);
    const N = 84;
    updaters.push((t) => {
      const mix = easeInOutSine((Math.sin(t * 1.6) + 1) * 0.5);
      const rot = t * 0.5;
      let d = '';
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU;
        const r3 = 11.4 + 3.4 * Math.cos(3 * a);
        const r5 = 11.4 + 2.8 * Math.cos(5 * a);
        const r = r3 * (1 - mix) + r5 * mix;
        const x = 24 + Math.cos(a + rot) * r;
        const y = 24 + Math.sin(a + rot) * r;
        d += (i === 0 ? 'M ' : 'L ') + `${x.toFixed(2)} ${y.toFixed(2)} `;
      }
      path.setAttribute('d', d + 'Z');
    });
          
  },
  // 139 · Inscribed Billiard Star
  (svg, updaters, el) => {
    
    const R = 14.2;
    svg.appendChild(el('circle', { cx: 24, cy: 24, r: R, stroke: INK_14, 'stroke-width': 1.4 }));
    const order = [0, 2, 4, 1, 3];
    const verts = order.map((idx) => {
      const a = idx * (TAU / 5) - Math.PI / 2;
      return [24 + Math.cos(a) * R, 24 + Math.sin(a) * R];
    });
    const chords = verts.map((v, i) => {
      const next = verts[(i + 1) % 5];
      const l = el('line', {
        x1: v[0].toFixed(2), y1: v[1].toFixed(2),
        x2: next[0].toFixed(2), y2: next[1].toFixed(2),
        stroke: INK, 'stroke-width': 1.45, opacity: 0.14
      });
      svg.appendChild(l);
      return l;
    });
    const dot = el('circle', { r: 2.3, fill: INK });
    svg.appendChild(dot);
    updaters.push((t) => {
      const period = 0.52;
      const idx = Math.floor(t / period) % 5;
      const p = (t % period) / period;
      const v1 = verts[idx], v2 = verts[(idx + 1) % 5];
      const x = v1[0] + (v2[0] - v1[0]) * p;
      const y = v1[1] + (v2[1] - v1[1]) * p;
      dot.setAttribute('cx', x.toFixed(2));
      dot.setAttribute('cy', y.toFixed(2));
      for (let i = 0; i < 5; i++) {
        const dist = (idx - i + 5) % 5;
        const op = dist === 0 ? 0.92 : dist === 1 ? 0.42 : 0.12;
        chords[i].setAttribute('opacity', op.toFixed(2));
      }
    });
          
  },
  // 140 · Crystalline Dendrite Growth
  (svg, updaters, el) => {
    
    const axes = [0, 1, 2, 3, 4, 5].map((i) => {
      const a = i * (TAU / 6) - Math.PI / 2;
      const main = el('line', { x1: 24, y1: 24, stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round' });
      const bL = el('line', { stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round' });
      const bR = el('line', { stroke: INK, 'stroke-width': 1.3, 'stroke-linecap': 'round' });
      svg.append(main, bL, bR);
      return { main, bL, bR, a };
    });
    updaters.push((t) => {
      const w = easeInOutSine((Math.sin(t * 2.2) + 1) * 0.5);
      const len = 4.2 + w * 11.0;
      const bStart = len * 0.56;
      const bLen = Math.max(0, (w - 0.15) / 0.85) * 5.2;
      for (const ax of axes) {
        const c = Math.cos(ax.a), s = Math.sin(ax.a);
        ax.main.setAttribute('x2', (24 + c * len).toFixed(2));
        ax.main.setAttribute('y2', (24 + s * len).toFixed(2));
        const bx = 24 + c * bStart, by = 24 + s * bStart;
        const aL = ax.a - Math.PI / 3, aR = ax.a + Math.PI / 3;
        ax.bL.setAttribute('x1', bx.toFixed(2)); ax.bL.setAttribute('y1', by.toFixed(2));
        ax.bL.setAttribute('x2', (bx + Math.cos(aL) * bLen).toFixed(2));
        ax.bL.setAttribute('y2', (by + Math.sin(aL) * bLen).toFixed(2));
        ax.bL.setAttribute('opacity', (bLen > 0.2 ? 0.85 : 0).toFixed(2));
        ax.bR.setAttribute('x1', bx.toFixed(2)); ax.bR.setAttribute('y1', by.toFixed(2));
        ax.bR.setAttribute('x2', (bx + Math.cos(aR) * bLen).toFixed(2));
        ax.bR.setAttribute('y2', (by + Math.sin(aR) * bLen).toFixed(2));
        ax.bR.setAttribute('opacity', (bLen > 0.2 ? 0.85 : 0).toFixed(2));
      }
    });
          
  },
];
