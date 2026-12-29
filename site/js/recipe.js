// recipe.js: amounts and scaling. No page code in here, so build.js can test every recipe with it.
(function (root) {
  'use strict';

  /* ---------- numbers and units ---------- */
  const GLYPH = { '⅛': 1 / 8, '¼': 1 / 4, '⅓': 1 / 3, '⅜': 3 / 8, '½': 1 / 2, '⅝': 5 / 8, '⅔': 2 / 3, '¾': 3 / 4, '⅞': 7 / 8 };
  const NUM = '(?:\\d+\\s+\\d+\\s*[\\/⁄]\\s*\\d+|\\d+\\s*[\\/⁄]\\s*\\d+|\\d+\\s*[⅛¼⅓⅜½⅝⅔¾⅞]|[⅛¼⅓⅜½⅝⅔¾⅞]|\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)';
  // kind, size in that kind's base unit (grams, millilitres, teaspoons)
  const UNITS = {
    g: ['mass', 1], kg: ['mass', 1000], oz: ['mass', 28.35], lb: ['mass', 453.6],
    ml: ['ml', 1], l: ['ml', 1000],
    tsp: ['vol', 1], tbsp: ['vol', 3], 'fl oz': ['vol', 6], cup: ['vol', 48], pint: ['vol', 96], quart: ['vol', 192],
  };
  const ALIAS = {
    gram: 'g', grams: 'g', gr: 'g', kilogram: 'kg', kilograms: 'kg', kilo: 'kg', kilos: 'kg', kgs: 'kg',
    ounce: 'oz', ounces: 'oz', pound: 'lb', pounds: 'lb', lbs: 'lb',
    milliliter: 'ml', milliliters: 'ml', millilitre: 'ml', millilitres: 'ml', mls: 'ml',
    liter: 'l', liters: 'l', litre: 'l', litres: 'l',
    teaspoon: 'tsp', teaspoons: 'tsp', tsps: 'tsp', tablespoon: 'tbsp', tablespoons: 'tbsp', tbsps: 'tbsp', tbs: 'tbsp',
    cups: 'cup', 'fluid ounce': 'fl oz', 'fluid ounces': 'fl oz', pints: 'pint', quarts: 'quart',
  };
  const COUNTS = ['egg', 'yolk', 'egg yolk', 'egg white', 'clove', 'sprig', 'stick', 'pinch', 'dash', 'can', 'packet', 'package', 'sheet', 'slice', 'bunch', 'handful', 'head', 'stalk', 'leaf', 'piece', 'knob'];
  const many = w => w === 'leaf' ? 'leaves' : /(ch|sh|s|x)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
  const ONE = {};
  for (const w of COUNTS) { ONE[w] = w; ONE[many(w)] = w; }

  function unitOf(word) {
    const w = String(word || '').trim().toLowerCase().replace(/\.$/, '');
    if (!w) return '';
    if (UNITS[w]) return w;
    return ALIAS[w] || ONE[w] || w;
  }
  const WORDS = [...Object.keys(UNITS), ...Object.keys(ALIAS), ...Object.keys(ONE)].sort((a, b) => b.length - a.length).map(w => w.replace(' ', '\\s+')).join('|');

  function toNum(s) {
    s = String(s).trim().replace(/,(?=\d{3})/g, '').replace('⁄', '/');
    let t = 0;
    const g = s.match(/[⅛¼⅓⅜½⅝⅔¾⅞]/);
    if (g) { t += GLYPH[g[0]]; s = s.replace(g[0], '').trim(); return t + (s ? parseFloat(s) : 0); }
    const f = s.match(/(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)/);
    if (f) return (+f[1] || 0) + f[2] / f[3];
    return parseFloat(s);
  }

  /* ---------- writing amounts ---------- */
  const near = (v, step) => Math.round(v / step) * step;
  const comma = v => String(+v.toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, ',');
  function frac(v) { // 2.5 -> 2½, 0.667 -> ⅔, anything else as a decimal
    const w = Math.floor(v + 1e-6), r = v - w;
    if (r < 0.02) return comma(w);
    for (const k in GLYPH) if (Math.abs(GLYPH[k] - r) < 0.02) return (w ? comma(w) : '') + k;
    return String(+v.toFixed(2));
  }
  function grams(v) { return (v < 4 ? +Math.max(0.1, near(v, 0.1)).toFixed(1) : v < 20 ? near(v, 0.5) : comma(Math.round(v))) + ' g'; }

  // t is in teaspoons; base is the unit the recipe was written in, so butter stays in tablespoons and flour in cups
  function spoons(t, base) {
    const cupAt = base === 'cup' || base === 'pint' || base === 'quart' ? 12 : 48;
    if (t >= cupAt - 0.05) {
      let best = null;
      for (let c = Math.floor(t / 48); c <= Math.floor(t / 48) + 1; c++) for (const f of [0, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4]) {
        const left = t - (c + f) * 48;
        if (c + f === 0 || left < -1.5) continue;
        const tb = Math.max(0, Math.round(left / 3)), score = Math.abs(left - tb * 3) + tb * 0.3 + (tb ? 0.5 : 0);
        if (!best || score < best.score) best = { score, cup: c + f, tb };
      }
      return frac(best.cup) + (best.cup > 1 ? ' cups' : ' cup') + (best.tb ? ' + ' + best.tb + ' tbsp' : '');
    }
    if (t >= 2.9) {
      const q = near(t, t >= 18 ? 1.5 : 0.25), tb = Math.floor(q / 3 + 1e-6), r = q - tb * 3;
      if (Math.abs(r - 1.5) < 0.01) return frac(tb + 0.5) + ' tbsp';
      return tb + ' tbsp' + (r > 0.01 ? ' + ' + frac(r) + ' tsp' : '');
    }
    return frac(t < 0.45 ? Math.max(1 / 8, near(t, 1 / 8)) : near(t, 0.25)) + ' tsp';
  }

  function write(qty, unit) {
    if (qty == null || !isFinite(qty)) return '';
    const u = UNITS[unit];
    if (unit === 'pinch' && Math.abs(qty - 1) < 0.02) return 'a pinch';
    if (!u) { // things you count
      const v = qty >= 20 ? Math.round(qty) : Math.max(0.25, near(qty, 0.25));
      return frac(v) + (unit ? ' ' + (v > 1 ? many(unit) : unit) : '');
    }
    const b = qty * u[1];
    if (u[0] === 'vol') return spoons(b, unit);
    if (u[0] === 'ml') return b >= 1000 && unit === 'l' ? frac(near(b / 1000, 0.05)) + ' l' : (b < 10 ? near(b, 0.5) : comma(Math.round(b))) + ' ml';
    if (unit === 'g' || unit === 'kg') return unit === 'kg' && b >= 1000 ? +(b / 1000).toFixed(2) + ' kg' : grams(b);
    const oz = near(b / 28.35, 0.25);
    if (oz >= 16) { const lb = Math.floor(oz / 16), r = Math.round(oz - lb * 16); return r === 16 ? lb + 1 + ' lb' : lb + ' lb' + (r ? ' ' + r + ' oz' : ''); }
    return frac(Math.max(0.25, oz)) + ' oz';
  }
  const AMOUNT = new RegExp('^\\s*(' + NUM + ')(?:\\s*(?:-|–|to)\\s*' + NUM + ')?\\s*(.*)$', 'i');
  function parseAmount(s) {
    const m = String(s || '').match(AMOUNT);
    if (!m) return /^\s*(a|an)\s+\w/i.test(s || '') ? { qty: 1, unit: unitOf(s.trim().replace(/^an?\s+/i, '')) } : null;
    return { qty: toNum(m[1]), unit: unitOf(m[2]) };
  }

  /* ---------- small sums inside { } ---------- */
  function calc(src, vars) {
    const tk = src.match(/\d+\.?\d*|[a-z_]\w*|[<>=!]=|[-+*/()<>,]/gi) || [];
    let i = 0;
    const FN = { ceil: Math.ceil, floor: Math.floor, round: Math.round, min: Math.min, max: Math.max };
    const cmp = () => {
      let a = sum();
      while (/^([<>]=?|[=!]=)$/.test(tk[i] || '')) {
        const o = tk[i++], b = sum();
        a = +(o === '>' ? a > b + 1e-9 : o === '<' ? a < b - 1e-9 : o === '>=' ? a >= b - 1e-9 : o === '<=' ? a <= b + 1e-9 : o === '==' ? Math.abs(a - b) < 1e-9 : Math.abs(a - b) >= 1e-9);
      }
      return a;
    };
    const sum = () => { let a = mul(); while (tk[i] === '+' || tk[i] === '-') a = tk[i++] === '+' ? a + mul() : a - mul(); return a; };
    const mul = () => { let a = atom(); while (tk[i] === '*' || tk[i] === '/') a = tk[i++] === '*' ? a * atom() : a / atom(); return a; };
    const atom = () => {
      const t = tk[i++];
      if (t === '-') return -atom();
      if (t === '(') { const v = cmp(); i++; return v; }
      if (/^\d/.test(t || '')) return parseFloat(t);
      if (FN[t] && tk[i] === '(') { i++; const a = [cmp()]; while (tk[i] === ',') { i++; a.push(cmp()); } i++; return FN[t](...a); }
      if (t in vars) return vars[t];
      throw new Error('unknown: ' + t);
    };
    const v = cmp();
    if (i < tk.length || !isFinite(v)) throw new Error('bad sum');
    return v;
  }

  /* ---------- scaling ---------- */
  const massOf = a => a && UNITS[a.unit] && UNITS[a.unit][0] === 'mass' ? a.qty * UNITS[a.unit][1] : null;
  const isVol = a => !!(a && UNITS[a.unit] && UNITS[a.unit][0] === 'vol');

  const inches = nm => { const m = String(nm).match(/(\d+(?:\.\d+)?)\s*[×x]\s*(\d+(?:\.\d+)?)/); return m ? { w: Math.max(+m[1], +m[2]), h: Math.min(+m[1], +m[2]) } : { w: 13, h: 9 }; };
  function panPlan(r, n, base) { // which pans, and how many go in each
    if (r.sets && r.sets.length) {
      const set = r.sets.find(x => n <= x.holds) || r.sets[r.sets.length - 1], tins = set.pans.map(nm => ({ name: nm, ...inches(nm) }));
      const area = tins.reduce((a, t) => a + t.w * t.h, 0); let left = n;
      for (const t of tins) { t.n = Math.floor(n * t.w * t.h / area); left -= t.n; }
      for (let i = 0; left > 0; i = (i + 1) % tins.length, left--) tins[i].n++;
      return { tins, label: set.label };
    }
    const list = (r.pans || []).slice().sort((a, b) => a.holds - b.holds), k = Math.ceil(n / (list.length ? list[list.length - 1].holds : base) - 1e-9) || 1;
    const big = Math.ceil(n / k - 1e-9), pan = list.find(p => p.holds >= big), nm = pan ? pan.name : '', tins = []; let left = n;
    for (let i = 0; i < k; i++) { const c = n < 4 ? left / (k - i) : Math.ceil(left / (k - i) - 1e-9); tins.push({ name: nm, ...inches(nm), n: c }); left -= c; }
    const w = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][k] || k;
    return { tins, label: w + (nm ? ' ' + nm : '') + (k === 1 ? ' pan' : ' pans') };
  }

  function scale(r, n, mode) {
    const base = r.yield.n, s = n / base;
    const { tins, label } = panPlan(r, n, base), counts = tins.map(t => t.n);
    const pans = tins.length, hi = Math.max(...counts), lo = Math.min(...counts), plan = [];
    for (const t of tins) { const was = plan.find(x => x.name === t.name && x.n === t.n); was ? was.m++ : plan.push({ ...t, m: 1 }); }
    const vars = { s, n, pans, hi, lo, loads: Math.ceil(pans / 2), same: plan.length === 1 ? 1 : 0 };
    const ctx = { r, n, s, base, pans, hi, lo, tins, plan, label, vars, mode: mode || 'both', items: {}, groups: [] };

    for (const g of r.groups) {
      let gs = s;
      if (g.whole) { const q = g.items[0].qty; gs = Math.max(1, Math.round(n / (g.items[0].every || base / q))) / q; } // egg wash moves one egg at a time
      let total = 0, weighed = 0, blind = 0;
      const items = g.items.map(it => {
        let k = gs;
        if (it.whole && it.qty && !g.whole) k = Math.max(1, Math.round(it.every ? n / it.every : it.qty * s)) / it.qty;
        if (it.fill) { const e = g.items.find(x => x.id === it.fill); if (e && e.gPer && massOf(it)) k += (e.qty * s - Math.max(1, Math.round(e.qty * s))) * e.gPer / massOf(it); } // eggs round, this covers the gap
        const main = it.qty == null ? null : { qty: it.qty * k, unit: it.unit };
        const alt = it.alt && it.alt.qty != null ? { qty: it.alt.qty * k, unit: it.alt.unit } : null;
        const mass = main && it.gPer ? main.qty * it.gPer : massOf(main) ?? massOf(alt);
        const part = main && it.gPer && Math.abs(main.qty - Math.round(main.qty)) > 0.02;
        const a = main ? write(main.qty, main.unit) : '';
        const b = it.gPer && main ? grams(mass) + (part ? ' beaten' : '') : alt ? write(alt.qty, alt.unit) : '';
        const vol = isVol(main) ? a : isVol(alt) ? b : '';
        const heavy = massOf(main) != null ? a : massOf(alt) != null || it.gPer ? b : '';
        const o = { it, main, alt, mass, a, b, vol, heavy };
        // what the list shows, and what the steps say
        o.show = ctx.mode === 'g' ? [it.gPer ? a : heavy || a, it.gPer ? b : ''] : ctx.mode === 'cup' ? [vol || a, part ? b : ''] : [a, b];
        o.said = (ctx.mode === 'cup' && vol ? vol : ctx.mode === 'g' && heavy && !it.gPer ? heavy : a) + (part ? ' (' + b + ')' : '');
        if (it.opt) { /* optional things stay out of the total */ } else if (mass != null) { total += mass; weighed++; } else if (main && (UNITS[main.unit] || !main.unit)) blind++;
        ctx.items[it.id] = o;
        vars[it.id] = mass != null ? mass : main ? main.qty : 0;
        return o;
      });
      if (g.id) vars['g_' + g.id] = total;
      ctx.groups.push({ g, items, total: weighed > 1 && !blind ? grams(total) : '' });
    }
    for (const it of Object.values(ctx.items)) it.note = join(text(it.it.note || '', ctx));
    return ctx;
  }
  const join = p => p.map(x => x.s).join('');

  const panText = ctx => ctx.label;

  // Turns a step into plain and live pieces: [{s:'Mix '},{s:'230 g',q:1},...]
  function text(src, ctx) {
    const out = [];
    let i = 0, plain = '';
    const flush = () => { if (plain) out.push(...auto(plain, ctx)); plain = ''; };
    while (i < src.length) {
      if (src[i] === '[') { const e = src.indexOf(']', i); const inner = src.slice(i + 1, e); if (e > 0 && /\d/.test(inner)) { flush(); out.push({ s: inner }); i = e + 1; continue; } }
      if (src[i] !== '{') { plain += src[i++]; continue; }
      let d = 0, e = i;
      for (; e < src.length; e++) { if (src[e] === '{') d++; if (src[e] === '}' && !--d) break; }
      if (e >= src.length) { plain += src.slice(i); break; }
      const body = src.slice(i + 1, e), raw = src.slice(i, e + 1);
      i = e + 1;
      try {
        if (body[0] === '?') {
          const p = body.indexOf('|'), yes = calc(body.slice(1, p), ctx.vars);
          flush(); if (yes) out.push(...text(body.slice(p + 1), ctx));
        } else if (body[0] === '=') {
          const [ex, one, more] = body.slice(1).split('|'), v = calc(ex, ctx.vars);
          flush(); out.push({ q: 1, s: one === 'g' ? grams(v) : comma(near(v, 0.5)) + (one ? ' ' + (v > 1 && more ? more : one) : '') });
        } else if (body[0] === '@') {
          const lines = body[1] === '\n', many = lines ? '' : ', ';
          flush();
          ctx.plan.forEach((t, k) => { if (k && !lines) out.push({ s: k < ctx.plan.length - 1 ? many : ' and ' }); out.push(...text(body.slice(1), { ...ctx, tin: t.name, vars: { ...ctx.vars, p: t.n / ctx.n, p_n: t.n, m: t.m } })); });
        } else if (body === 'tin') { flush(); out.push({ s: ctx.tin || ctx.plan[0].name || 'pan' });
        } else if (body === 'pan') { flush(); out.push({ q: 1, s: panText(ctx) }); }
        else {
          const o = ctx.items[body];
          if (!o) throw new Error('no item');
          flush(); if (o.said) out.push({ q: 1, s: o.said });
          const say = o.it.say == null ? shortName(o.it.name) : o.it.say;
          if (say) out.push({ k: 1, s: (o.said ? ' ' : '') + say });
        }
      } catch (err) { plain += raw; }
    }
    flush();
    return out;
  }
  const shortName = nm => { const a = nm.split(/,|\(/)[0].trim(); return a.charAt(0).toLowerCase() + a.slice(1); };

  // Plain amounts typed into a step scale too, unless they are "each" or "per" amounts
  const LIVE = new RegExp('(^|[^\\w.\\/])(' + NUM + ')(\\s*(?:-|–|to)\\s*)?(' + NUM + ')?(\\s*)(' + WORDS + ')(?![\\w])(?!\\s*(?:\\/|each|per|apiece|a piece|at a time|measure|measuring))', 'gi');
  const YIELDY = new RegExp('(^|[^\\w.\\/×x])(\\d+)(\\s+(?:\\w+\\s+)?(?:pieces|balls|portions|rolls|buns|slices|squares|cookies|muffins|cupcakes|servings|rounds|logs|strips))\\b(?!\\s*(?:each|per))', 'gi');
  function auto(str, ctx) {
    if (Math.abs(ctx.s - 1) < 1e-9) return marks(str, LIVE, (m, p, a, dash, b, sp, u) => (dash && !b) ? null : [p, m.slice(p.length)]);
    const first = marks(str, LIVE, (m, p, a, dash, b, sp, u) => {
      if (dash && !b) return null;
      const un = unitOf(u.replace(/\s+/g, ' ')), x = write(toNum(a) * ctx.s, un);
      if (!b) return [p, x];
      const y = write(toNum(b) * ctx.s, un), tail = / [a-z]+$/;
      return [p, x.match(tail)?.[0] === y.match(tail)?.[0] ? x.replace(tail, '') + '–' + y : x + ' to ' + y];
    });
    return first.flatMap(x => x.q ? [x] : marks(x.s, YIELDY, (m, p, a, w) => +a === ctx.base && ctx.base > 1 ? [p, comma(ctx.n) + w] : null));
  }
  function marks(str, re, fn) {
    const out = []; let at = 0; re.lastIndex = 0;
    for (const m of str.matchAll(re)) {
      const got = fn(...m);
      if (!got) continue;
      out.push({ s: str.slice(at, m.index) + got[0] }, { q: 1, s: got[1] });
      at = m.index + m[0].length;
    }
    out.push({ s: str.slice(at) });
    return out.filter(x => x.s);
  }

  /* ---------- shopping list ---------- */
  function shopping(r, n) {
    const ctx = scale(r, n), sum = new Map();
    for (const g of ctx.groups) for (const o of g.items) {
      const key = (o.it.buy || shortName(o.it.name)).toLowerCase(), e = sum.get(key) || { mass: 0, rest: [] };
      if (o.it.opt) e.opt = true;
      if (o.it.gPer) e.rest.push(o.main); else if (o.mass != null) e.mass += o.mass; else if (o.main) e.rest.push(o.main);
      sum.set(key, e);
    }
    return [...sum].map(([k, e]) => {
      const by = {};
      for (const a of e.rest) {
        const u = UNITS[a.unit], key = u ? u[0] : a.unit;
        by[key] = by[key] || { qty: 0, unit: u && u[0] === 'vol' ? 'tsp' : a.unit, big: a.unit };
        by[key].qty += u && u[0] === 'vol' ? a.qty * u[1] : u ? a.qty * u[1] / UNITS[by[key].unit][1] : a.qty;
      }
      const parts = Object.values(by).map(b => b.unit === 'tsp' ? spoons(b.qty, b.big) : write(UNITS[b.unit] ? b.qty : Math.ceil(b.qty - 0.02), b.unit));
      if (e.mass) parts.unshift(grams(e.mass));
      return { name: k + (e.opt ? ' (optional)' : ''), amount: parts.join(' + ') };
    });
  }

  /* ---------- tidy a recipe file ---------- */
  const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : typeof v === 'number' ? String(v) : '';
  const slug = (s, sep) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, sep).replace(new RegExp('^\\' + sep + '+|\\' + sep + '+$', 'g'), '').slice(0, 48);
  function tidyAmount(q, u) {
    if (typeof q === 'string' && !/^\s*[\d.]+\s*$/.test(q)) { const p = parseAmount(q + ' ' + (u || '')); return p && p.qty > 0 ? p : null; }
    q = parseFloat(q); return q > 0 && isFinite(q) ? { qty: q, unit: unitOf(u) } : null;
  }
  function tidy(x) {
    if (!x || typeof x !== 'object') return null;
    const title = str(x.title || x.name, 120), used = new Set();
    const groups = (Array.isArray(x.groups) ? x.groups : []).slice(0, 20).map((g, gi) => {
      const items = (Array.isArray(g.items) ? g.items : []).slice(0, 80).map(it => {
        if (typeof it === 'string') it = parseItem(it) || {}; // "230 g / 1 cup Lukewarm milk, warmed"
        const name = str(it.name, 160); if (!name) return null;
        let id = slug(str(it.id, 40) || shortName(name), '_') || 'item'; if (/^\d/.test(id)) id = 'i' + id;
        if (/^(s|n|p|m|p_n|pans|hi|lo|loads|same|pan|tin)$/.test(id)) id += '_';
        let k = id, c = 2; while (used.has(k)) k = id + '_' + c++; used.add(k);
        const o = { id: k, name }, a = tidyAmount(it.qty, it.unit), b = it.alt && tidyAmount(it.alt.qty, it.alt.unit);
        if (a) { o.qty = a.qty; o.unit = a.unit; }
        if (a && b) o.alt = b;
        if (it.note) o.note = str(it.note, 200);
        if (typeof it.say === 'string') o.say = str(it.say, 120);
        if (it.buy) o.buy = str(it.buy, 80);
        if (it.whole) o.whole = true;
        if (it.opt) o.opt = true;
        if (it.every > 0) o.every = +it.every;
        if (it.fill) o.fill = str(it.fill, 40);
        if (it.gPer > 0) o.gPer = +it.gPer; else if (a && a.unit === 'egg') o.gPer = 50;
        return o;
      }).filter(Boolean);
      return { id: slug(str(g.id, 24) || 'group ' + (gi + 1), '_'), name: str(g.name, 80), ...(g.whole ? { whole: true } : {}), ...(g.icon ? { icon: str(g.icon, 20).replace(/[^a-z]/g, '') } : {}), ...(g.hint ? { hint: str(g.hint, 80) } : {}), items };
    }).filter(g => g.items.length);
    const steps = (Array.isArray(x.steps) ? x.steps : []).slice(0, 60).map(s => typeof s === 'string' ? { title: '', text: str(s, 4000), time: '' } : { title: str(s && s.title, 100), text: str(s && s.text, 4000), time: str(s && s.time, 200) }).filter(s => s.text || s.title);
    if (!title || (!groups.length && !steps.length)) return null;
    if (groups.some(g => g.whole && !g.items[0].qty)) for (const g of groups) delete g.whole;
    const y = (typeof x.yield === 'string' ? parseYield(x.yield) : x.yield) || {}, n = Math.min(1000, Math.max(0.25, parseFloat(y.n) || 1)), w = str(y.many, 30) || (n === 1 ? 'batches' : 'servings');
    const out = { id: str(x.id, 60) || slug(title, '-') || 'recipe', title, note: str(x.note, 400), yield: { n, one: str(y.one, 30) || w.replace(/ches$/, 'ch').replace(/s$/, ''), many: w }, groups, steps };
    const src = x.source || {}; if (str(src.name, 120)) out.source = { name: str(src.name, 120), url: /^https:\/\//.test(src.url || '') ? str(src.url, 500) : '', ...(src.after ? { after: str(src.after, 160) } : {}) };
    const pans = (Array.isArray(x.pans) ? x.pans : []).map(p => ({ name: str(p && p.name, 40), holds: Math.round(p && p.holds) })).filter(p => p.name && p.holds > 0).slice(0, 6);
    if (pans.length) out.pans = pans;
    const sets = (Array.isArray(x.sets) ? x.sets : []).map(q => ({ holds: Math.round(q && q.holds), pans: (Array.isArray(q && q.pans) ? q.pans : []).map(v => str(v, 40)).filter(Boolean).slice(0, 8), label: str(q && q.label, 80) })).filter(q => q.holds > 0 && q.pans.length).slice(0, 20);
    if (sets.length) out.sets = sets;
    const tips = (Array.isArray(x.tips) ? x.tips : []).map(v => str(v, 1500)).filter(Boolean).slice(0, 30); if (tips.length) out.tips = tips;
    const tags = [...new Set((Array.isArray(x.tags) ? x.tags : []).map(v => str(v, 24).toLowerCase()).filter(Boolean))].slice(0, 5).map(v => v[0].toUpperCase() + v.slice(1)); if (tags.length) out.tags = tags;
    if (x.world) out.world = str(x.world, 40);
    if (x.kicker) out.kicker = str(x.kicker, 200);
    if (x.start > 0) out.start = +x.start;
    if (x.span && x.span.max > x.span.min && x.span.min > 0) out.span = { min: +x.span.min, max: +x.span.max, step: +x.span.step || 1 };
    if (Array.isArray(x.presets)) out.presets = x.presets.map(Number).filter(v => v > 0).slice(0, 10);
    if (/^(roll|cookie|square|loaf|plate)$/.test(x.shape || '')) out.shape = x.shape;
    out.added = +x.added || Date.now();
    return out;
  }
  function shapeOf(r) {
    const t = (r.yield.many + ' ' + r.title).toLowerCase();
    return r.shape || (/roll|bun|knot/.test(t) ? 'roll' : /brownie|blondie|bar\b|bars|square|brookie|fudge/.test(t) ? 'square' : /cookie|biscuit|scone|muffin|cupcake|pancake|macaron|cracker/.test(t) ? 'cookie' : /loaf|loaves|bread|cake/.test(t) ? 'loaf' : 'plate');
  }
  function span(r) { // slider range
    if (r.span) return r.span;
    const n = r.yield.n;
    if (n < 4) return { min: n / 2, max: n * 6, step: n / 2 };
    return { min: Math.max(1, Math.round(n / 3)), max: Math.round(n * 5), step: n >= 60 ? 5 : 1 };
  }

  /* ---------- short ways to write a recipe file ---------- */
  const LINE = new RegExp('^(' + NUM + ')(?:\\s*(?:-|–|to)\\s*' + NUM + ')?\\s*(?:(' + WORDS + ')\\b\\.?)?\\s*(?:[\\/|]\\s*(' + NUM + ')\\s*(' + WORDS + ')\\b|\\(\\s*(' + NUM + ')\\s*(' + WORDS + ')\\b[^)]*\\))?\\s*(?:of\\s+)?(.*)$', 'i');
  function parseItem(line) {
    const s = line.replace(/^[\s\-–•*▢☐□·]+/, '').trim(); if (!s) return null;
    const m = s.match(LINE);
    if (!m) { const a = s.match(/^(?:an?\s+)?(pinch|handful|dash|sprig|bunch|knob)\s+(?:of\s+)?(.+)$/i); return a ? { qty: 1, unit: a[1].toLowerCase(), name: cap(a[2]) } : { name: cap(s) }; }
    let unit = unitOf(m[2]), nm = m[7].trim();
    if (!nm && ONE[(m[2] || '').toLowerCase()]) nm = m[2];
    const egg = !unit && /^(?:large |medium |small )?eggs?\b/i.test(nm); if (egg) unit = 'egg';
    const [name, ...rest] = nm.split(/,\s*/);
    const o = { qty: toNum(m[1]), unit, name: cap(name || s) };
    if (unit === 'egg') { o.name = 'Eggs' + (/large|medium|small/i.test(nm) ? ', ' + nm.match(/large|medium|small/i)[0].toLowerCase() : ''); o.say = ''; }
    if (rest.length) o.note = rest.join(', ');
    const q2 = m[3] || m[5]; if (q2) o.alt = { qty: toNum(q2), unit: unitOf(m[4] || m[6]) };
    return o;
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function parseYield(s) {
    const m = String(s || '').match(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*([a-z][a-z ]*)?/i); if (!m) return null;
    const n = +(m[2] || m[1]), w = (m[3] || 'servings').trim().split(/\s+/).slice(-1)[0].toLowerCase();
    return { n, many: n === 1 ? many(w.replace(/s$/, '')) : w, one: w.replace(/s$/, '') };
  }
  root.R = { scale, text, join, write, tidy, shapeOf, span, shopping, panText };
  if (typeof module !== 'undefined') module.exports = root.R;
})(typeof self !== 'undefined' ? self : globalThis);
