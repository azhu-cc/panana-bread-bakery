// pencil.js: colored pencil drawings. Each thing is drawn once from layered strokes, then reused.
(function (root) {
  'use strict';
  const kept = {};
  function dice(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function sheet(w, h) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const x = c.getContext('2d'); x.scale(2, 2); x.lineCap = x.lineJoin = 'round'; return [c, x]; }
  let grain;
  function tooth(x, w, h, k) { // paper showing through the pigment
    if (!grain) { grain = document.createElement('canvas'); grain.width = grain.height = 220; const g = grain.getContext('2d'), d = g.createImageData(220, 220), r = dice(7); for (let i = 0; i < d.data.length; i += 4) { const v = r(); d.data[i] = 255; d.data[i + 1] = 247; d.data[i + 2] = 234; d.data[i + 3] = v > 0.5 ? (v - 0.5) * 230 : 0; } g.putImageData(d, 0, 0); }
    x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = k || 1; x.fillStyle = x.createPattern(grain, 'repeat'); x.fillRect(0, 0, w, h); x.restore();
  }
  function blob(cx, cy, rx, ry, wob, r) { const p = new Path2D(), n = 28, a = r() * 6; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, k = 1 + wob * Math.sin(t * 3 + a) + wob * 0.6 * Math.sin(t * 5 + a * 2), X = cx + Math.cos(t) * rx * k, Y = cy + Math.sin(t) * ry * k; i ? p.lineTo(X, Y) : p.moveTo(X, Y); } p.closePath(); return p; }
  function box(x0, y0, w, h, rad) { const p = new Path2D(); p.roundRect(x0, y0, w, h, rad); return p; }
  // strokes laid down inside a shape: straight at an angle, or curving around a point
  function color(x, path, b, o, r) {
    x.save(); if (!o.loose) x.clip(path);
    if (o.base) { x.fillStyle = o.base; x.fillRect(b[0], b[1], b[2], b[3]); }
    x.globalCompositeOperation = o.over ? 'source-over' : 'multiply';
    for (let i = 0; i < o.n; i++) {
      x.strokeStyle = o.c[Math.floor(r() * o.c.length)]; x.globalAlpha = (o.a || 0.4) * (0.6 + r() * 0.6); x.lineWidth = (o.w || 1.6) * (0.6 + r() * 0.8);
      const X = b[0] + r() * b[2], Y = b[1] + r() * b[3], L = (o.l || 26) * (0.5 + r());
      x.beginPath();
      if (o.round) { const [cx, cy] = o.round, d = Math.hypot(X - cx, Y - cy), t = Math.atan2(Y - cy, X - cx); if (o.from && d < o.from) continue; x.arc(cx, cy, d, t, t + L / Math.max(d, 8)); }
      else { const g = (o.g ?? -0.9) + (r() - 0.5) * 0.22, dx = Math.cos(g) * L, dy = Math.sin(g) * L; x.moveTo(X - dx / 2, Y - dy / 2); x.quadraticCurveTo(X + (r() - 0.5) * 3, Y + (r() - 0.5) * 3, X + dx / 2, Y + dy / 2); }
      x.stroke();
    }
    x.restore();
  }
  function edge(x, path, c, w, r) { x.save(); x.strokeStyle = c; for (let i = 0; i < 3; i++) { x.globalAlpha = 0.55; x.lineWidth = w * (0.6 + r() * 0.5); x.setTransform(2, 0, 0, 2, (r() - 0.5) * 2.4, (r() - 0.5) * 2.4); x.stroke(path); } x.restore(); }

  const DRAW = {
    roll(v) {
      const [c, x] = sheet(200, 200), r = dice(11 + v * 97), P = blob(100, 100, 92, 92, 0.012, r), b = [4, 4, 192, 192];
      color(x, P, b, { base: '#ffdc8c', c: ['#f7b545', '#f0a03a', '#ffc65a'], n: 420, round: [100, 100], l: 34, w: 2.2, a: 0.42 }, r);
      const at = t => { const d = 9 + t * 78, g = t * Math.PI * 5.1 + v; return [100 + Math.cos(g) * d, 100 + Math.sin(g) * d]; };
      const spiral = new Path2D(); for (let i = 0; i <= 150; i++) { const [X, Y] = at(i / 150); i ? spiral.lineTo(X, Y) : spiral.moveTo(X, Y); }
      x.strokeStyle = '#fff1bd'; x.globalAlpha = 0.95; x.lineWidth = 13; x.stroke(spiral);
      for (const [q, w, a] of [['#d9661f', 6.5, 0.55], ['#b9380f', 3.4, 0.6], ['#8d2408', 1.5, 0.55]]) { x.strokeStyle = q; x.lineWidth = w; x.globalAlpha = a; x.stroke(spiral); }
      x.globalAlpha = 1;
      color(x, P, b, { c: ['#dd7a28', '#c7551b', '#ee9a35'], n: 300, round: [100, 100], from: 72, l: 40, w: 2, a: 0.42 }, r);
      color(x, P, [110, 110, 90, 90], { c: ['#a63e12', '#c4561c'], n: 170, round: [100, 100], from: 60, l: 30, w: 1.7, a: 0.36 }, r);
      x.save(); x.clip(P);
      for (let i = 0; i < 58; i++) { const [X, Y] = at(0.06 + r() * 0.94), g = r() * 6; x.strokeStyle = ['#2f7a2a', '#4f9a35', '#1f5c22'][i % 3]; x.globalAlpha = 0.9; x.lineWidth = 1.6 + r() * 2.2; x.beginPath(); x.moveTo(X + (r() - 0.5) * 12, Y + (r() - 0.5) * 12); x.lineTo(X + Math.cos(g) * 6 + (r() - 0.5) * 6, Y + Math.sin(g) * 6 + (r() - 0.5) * 6); x.stroke(); }
      for (let i = 0; i < 9; i++) { x.fillStyle = '#e0221e'; x.globalAlpha = 0.8; const [X, Y] = at(r()); x.beginPath(); x.arc(X + r() * 8, Y + r() * 8, 1.2 + r(), 0, 7); x.fill(); }
      x.strokeStyle = '#fffbe8'; x.lineWidth = 5; x.globalAlpha = 0.6; for (const [d, s] of [[84, 3.5], [58, 3.7], [33, 3.6]]) { x.beginPath(); x.arc(100, 100, d, s, s + 0.75); x.stroke(); }
      x.restore(); tooth(x, 200, 200); edge(x, P, '#7c2a0d', 2.1, r); return c;
    },
    cookie(v) {
      const [c, x] = sheet(200, 200), r = dice(31 + v * 61), P = blob(100, 100, 88, 86, 0.03, r);
      color(x, P, [8, 8, 184, 184], { base: '#eebc77', c: ['#d9934a', '#c97a35', '#e5a75c'], n: 520, round: [100, 100], l: 28, w: 2, a: 0.4 }, r);
      color(x, P, [8, 8, 184, 184], { c: ['#a8551e'], n: 160, round: [100, 100], from: 70, l: 30, a: 0.4 }, r);
      for (let i = 0; i < 9; i++) { const g = i * 2.4 + v, d = 18 + (i * 37 % 56), q = blob(100 + Math.cos(g) * d, 100 + Math.sin(g) * d, 9 + r() * 5, 8 + r() * 4, 0.08, r); color(x, q, [0, 0, 200, 200], { base: '#5b2a17', c: ['#2f120a'], n: 260, l: 14, a: 0.5 }, r); edge(x, q, '#30120a', 1.2, r); }
      tooth(x, 200, 200); edge(x, P, '#7a3a14', 2, r); return c;
    },
    square(v) {
      const [c, x] = sheet(200, 200), r = dice(51 + v * 71), P = box(12, 12, 176, 176, 12);
      color(x, P, [8, 8, 184, 184], { base: '#8a4a2a', c: ['#5f2a14', '#74381d', '#4a1d0e'], n: 520, l: 34, w: 2.1, a: 0.45 }, r);
      x.save(); x.clip(P); for (let i = 0; i < 11; i++) { let X = r() * 200, Y = r() * 200; x.strokeStyle = i % 2 ? '#d49a72' : '#31110a'; x.globalAlpha = 0.6; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 4; k++) x.lineTo(X += (r() - 0.4) * 34, Y += (r() - 0.5) * 34); x.stroke(); } x.restore();
      tooth(x, 200, 200); edge(x, P, '#36130a', 2.2, r); return c;
    },
    loaf(v) {
      const [c, x] = sheet(200, 200), r = dice(71 + v), P = new Path2D('M22 150C6 104 20 60 60 54C90 36 118 40 142 54C184 58 196 104 178 150C176 160 26 160 22 150Z');
      color(x, P, [8, 30, 184, 130], { base: '#f2b45c', c: ['#dd8a34', '#c96a24', '#efa345'], n: 460, g: -0.2, l: 34, w: 2.1, a: 0.42 }, r);
      color(x, P, [8, 120, 184, 40], { c: ['#9b4316'], n: 120, g: 0, l: 40, a: 0.4 }, r);
      for (const X of [62, 100, 138]) { const q = new Path2D(`M${X - 10} 62Q${X + 14} 78 ${X + 6} 104Q${X - 12} 88 ${X - 10} 62Z`); color(x, q, [0, 40, 200, 80], { base: '#ffe6b0', c: ['#f2c67a'], n: 120, a: 0.4 }, r); edge(x, q, '#a4511b', 1.3, r); }
      tooth(x, 200, 200); edge(x, P, '#7c3410', 2.2, r); return c;
    },
    plate(v) {
      const [c, x] = sheet(200, 200), r = dice(91 + v * 13), P = blob(100, 100, 92, 92, 0.004, r), Q = blob(100, 100, 66, 66, 0.01, r);
      color(x, P, [4, 4, 192, 192], { base: '#fffaf1', c: ['#e8d6c4', '#f1e3d4'], n: 200, round: [100, 100], l: 40, a: 0.5 }, r);
      x.strokeStyle = '#d3201f'; for (let i = 0; i < 26; i++) { const t = r() * 6.3; x.globalAlpha = 0.7; x.lineWidth = 5; x.beginPath(); x.arc(100, 100, 85, t, t + 0.5); x.stroke(); } x.globalAlpha = 1;
      color(x, Q, [30, 30, 140, 140], { base: '#ffb65a', c: ['#ee7d2c', '#e2571e', '#f79b3e'], n: 330, round: [100, 100], l: 26, w: 2, a: 0.42 }, r);
      for (let i = 0; i < 26; i++) { const g = r() * 6.3, d = r() * 50; x.strokeStyle = i % 2 ? '#2f7a2a' : '#5da23c'; x.lineWidth = 2.6; x.globalAlpha = 0.9; x.beginPath(); x.moveTo(100 + Math.cos(g) * d, 100 + Math.sin(g) * d); x.lineTo(104 + Math.cos(g) * d + r() * 6, 97 + Math.sin(g) * d + r() * 6); x.stroke(); }
      tooth(x, 200, 200); edge(x, Q, '#a63c14', 1.6, r); edge(x, P, '#7a1416', 1.8, r); return c;
    },
    garlic() {
      const [c, x] = sheet(180, 200), r = dice(5), P = new Path2D('M84 12C82 40 84 52 66 66C30 84 10 108 14 142C18 176 50 188 90 188C130 188 162 176 166 142C170 108 146 82 112 66C98 54 100 38 104 14Z');
      color(x, P, [6, 6, 168, 188], { base: '#fff8ef', c: ['#ecd3cf', '#e3b9bd', '#f5e6da', '#d99aa6'], n: 330, g: 1.5, l: 40, w: 1.8, a: 0.36 }, r);
      color(x, P, [110, 80, 60, 110], { c: ['#c77d8d', '#d99aa6'], n: 110, g: 1.75, l: 40, a: 0.34 }, r); tooth(x, 180, 200);
      for (const d of ['M88 64C60 96 50 140 66 186', 'M94 64C94 100 94 150 92 188', 'M102 64C128 96 134 142 118 186', 'M78 60C46 86 26 120 34 170', 'M110 64C142 90 156 124 148 168']) edge(x, new Path2D(d), '#a85567', 1.2, r);
      for (let i = 0; i < 16; i++) { x.strokeStyle = '#8a5a3a'; x.globalAlpha = 0.6; x.lineWidth = 1.1; x.beginPath(); x.moveTo(72 + i * 2.4, 187); x.lineTo(68 + i * 3 + r() * 3, 195 + r() * 4); x.stroke(); }
      edge(x, P, '#8d3c4c', 1.9, r); return c;
    },
    sprig() {
      const [c, x] = sheet(130, 260), r = dice(23); const at = t => [66 + Math.sin(t * 2.6) * 14, 250 - t * 236];
      x.lineWidth = 4; x.strokeStyle = '#7a5a34'; x.beginPath(); for (let t = 0; t <= 1; t += 0.05) { const [X, Y] = at(t); t ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke();
      for (let i = 0; i < 96; i++) { const t = 0.12 + i / 96 * 0.88, [X, Y] = at(t), s = i % 2 ? 1 : -1, L = 40 * (1.1 - t * 0.6), g = -1.57 + s * (0.55 + r() * 0.55); x.strokeStyle = ['#2f6d33', '#4a8f3f', '#1f5229', '#6fae55'][i % 4]; x.globalAlpha = 0.88; x.lineWidth = 3 + r() * 2.2; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(g) * L * 0.6, Y + Math.sin(g) * L * 0.4, X + Math.cos(g) * L, Y + Math.sin(g) * L); x.stroke(); }
      tooth(x, 130, 260); return c;
    },
    cheese() {
      const [c, x] = sheet(220, 160), r = dice(77), T = new Path2D('M10 74L132 12L208 60L208 74Z'), F = new Path2D('M10 74L208 74L208 144L10 144Z');
      color(x, T, [0, 0, 220, 90], { base: '#ffe07a', c: ['#ffc93c', '#f7b52b'], n: 170, g: -0.45, a: 0.42, w: 2 }, r);
      color(x, F, [0, 70, 220, 80], { base: '#ffcf4d', c: ['#f3a72a', '#ec8f22', '#ffbe35'], n: 290, g: -0.1, l: 32, a: 0.42, w: 2 }, r); tooth(x, 220, 160);
      for (const [X, Y, R] of [[56, 112, 13], [112, 96, 8], [150, 122, 15], [186, 92, 7]]) { const q = blob(X, Y, R, R * 0.9, 0.03, r); color(x, q, [0, 60, 220, 100], { base: '#e0861d', c: ['#b95d12'], n: 230, a: 0.4 }, r); edge(x, q, '#a04d10', 1.2, r); }
      edge(x, T, '#a2530f', 1.9, r); edge(x, F, '#a2530f', 1.9, r); return c;
    },
    pin() {
      const [c, x] = sheet(420, 96), r = dice(41), B = box(78, 14, 264, 68, 16), L = box(8, 32, 74, 32, 16), Q = box(338, 32, 74, 32, 16);
      for (const h of [L, Q]) color(x, h, [0, 20, 420, 60], { base: '#ea3a31', c: ['#c0151a', '#d3201f', '#f0584a'], n: 560, g: 0, l: 30, a: 0.45, w: 2 }, r);
      color(x, B, [70, 10, 280, 76], { base: '#f4cc94', c: ['#dda05a', '#e8b373', '#c98743'], n: 330, g: 0.02, l: 70, a: 0.4, w: 2 }, r);
      color(x, B, [70, 58, 280, 28], { c: ['#a9622a'], n: 100, g: 0, l: 70, a: 0.36 }, r); tooth(x, 420, 96);
      edge(x, L, '#6e0b10', 1.9, r); edge(x, Q, '#6e0b10', 1.9, r); edge(x, B, '#7c4318', 2, r); return c;
    },
  };
  function pan(w, h) { // red enamel, sized in inches
    const u = 34, m = 30, W = w * u + m * 2, H = h * u + m * 2, [c, x] = sheet(W + 14, H + 16), r = dice(w * 31 + h);
    const O = box(m - 16, m - 16, w * u + 32, h * u + 32, 34), I = box(m, m, w * u, h * u, 22), A = box(1, H / 2 - 48, 40, 96, 18), B = box(W - 41, H / 2 - 48, 40, 96, 18);
    color(x, null, [40, 40, W - 40, H - 42], { c: ['#7b3b28', '#a15a40'], n: W * H / 300, g: -0.7, l: 26, a: 0.34, w: 2, loose: 1 }, r);
    for (const q of [A, B, O]) {
      color(x, q, [0, 0, W, H], { base: '#e5322b', c: ['#b80f16', '#d3201f', '#f0564a', '#c5161b'], n: W * H / 150, g: -0.8, l: 40, a: 0.45, w: 2.4 }, r);
      if (q !== O) edge(x, q, '#690a10', 2.2, r);
    }
    color(x, I, [m, m, w * u, h * u], { base: '#fbeedd', c: ['#dfbd9c', '#ecd3b8', '#d2a682'], n: W * H / 230, g: -0.8, l: 40, a: 0.42, w: 2.2 }, r);
    tooth(x, W + 14, H + 16); edge(x, O, '#690a10', 2.6, r); edge(x, I, '#690a10', 2, r);
    return Object.assign(c, { m, u, W: W + 14, H: H + 16 });
  }
  const get = (k, make) => kept[k] || (kept[k] = make());
  const draw = (k, v) => get(k + (v || 0), () => DRAW[k](v || 0));

  // The picture above each recipe: the right number of pans with the right number of things in them
  function stage(cv, o) {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const d = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.imageSmoothingQuality = 'high';
    const bare = o.shape === 'plate' || o.shape === 'loaf', side = bare ? 0.3 : 2.2, tins = o.tins;
    let best = { u: 0 };
    for (let c = 1; c <= tins.length; c++) { // try every number of pans per row, keep the biggest drawing
      const rows = []; for (let i = 0; i < tins.length; i += c) rows.push(tins.slice(i, i + c));
      const W = Math.max(...rows.map(q => q.reduce((a, t) => a + t.w + side, 0))), H = rows.reduce((a, q) => a + Math.max(...q.map(t => t.h)) + side, 0), u = Math.min(w / W, h / H);
      if (u > best.u * 1.001) best = { u, rows, H };
    }
    const u = best.u, spots = []; let y = (h - best.H * u) / 2, k = 0;
    for (const q of best.rows) { const tall = (Math.max(...q.map(t => t.h)) + side) * u; let at = (w - q.reduce((a, t) => a + t.w + side, 0) * u) / 2; for (const t of q) { spots.push([t, at + (t.w + side) * u / 2, y + tall / 2]); at += (t.w + side) * u; } y += tall; }
    for (const [t, cx, cy] of spots) {
      const pw = t.w, ph = t.h, count = t.n ? Math.min(Math.max(1, Math.round(o.n < 4 ? Math.ceil(t.n) : t.n)), 80) : 0;
      if (!bare) { const p = get('pan' + pw + 'x' + ph, () => pan(pw, ph)), z = u / p.u; x.drawImage(p, cx - (p.m + pw * p.u / 2) * z, cy - (p.m + ph * p.u / 2) * z, p.W * z, p.H * z); }
      let g = null; for (let c = 1; c <= count; c++) { const rr = Math.ceil(count / c), s = Math.min(pw / c, ph / rr); if (!g || s > g.s + 1e-6) g = { s, c, r: rr }; }
      if (!g) continue;
      const size = g.s * u;
      for (let j = 0; j < count; j++, k++) {
        const rr = Math.floor(j / g.c), n = Math.min(g.c, count - rr * g.c), X = cx + (j % g.c - (n - 1) / 2) * size * (bare ? 1 : Math.min(1.12, pw * u / g.c / size)), Y = cy + (rr - (g.r - 1) / 2) * size * Math.min(1.12, ph * u / g.r / size), z = size * (o.shape === 'roll' ? 1.05 : 0.96);
        x.save(); x.translate(X, Y); if (o.shape !== 'loaf') x.rotate(o.shape === 'square' ? (k % 4) * 1.5708 : k * 2.1); x.drawImage(draw(o.shape, k % 3), -z / 2, -z / 2, z, z); x.restore();
      }
    }
  }
  root.Pencil = { stage, put(cv, k, v) { const s = draw(k, v); cv.width = s.width; cv.height = s.height; cv.getContext('2d').drawImage(s, 0, 0); } };
})(self);
