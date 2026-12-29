// app.js: the page. Recipes are files in /recipes, listed in recipes/index.json.
{
  // Where recipes people send you go. Kept in two halves so spam bots reading the code don't see an address.
  const EMAIL = ['az565', 'cornell.edu'];
  // Your other sites, linked at the bottom of the shelf. Paste an address in once it's live. Empty = hidden.
  const SITES = { portfolio: '', photobooth: '' };
  // The "Coming soon" tile at the end of the shelf. next = what you're working on, draw = roll, cookie, square, loaf or plate.
  // Make next '' for an empty pan, or put null in place of the whole { } to take the tile away.
  const SOON = { next: 'Chocolate chip cookies are in the works.', draw: 'cookie', more: 'More recipes are on the way.' };
  const LETTER = { subject: 'A recipe for Panana Bread Bakery', body: 'Hi Panana,\r\n\r\nYou should bake this:\r\n\r\n\r\nThe recipe, or a link to it:\r\n\r\n' };

  const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem('pbb.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('pbb.' + k, JSON.stringify(v)); } catch (e) {} } };
  // each visitor's own batch size, units and ticks stay in their browser
  const S = { recipes: [], failed: false, n: mem.get('n', {}), mode: mem.get('mode', 'both'), ticks: mem.get('ticks', {}) };
  const byId = id => S.recipes.find(r => r.id === id), here = () => decodeURIComponent(location.hash.slice(1));

  async function loadRecipes() {
    const get = async f => { const a = await fetch('recipes/' + f); if (!a.ok) throw new Error(f + ' ' + a.status); return a.json(); };
    try {
      const ids = await get('index.json');
      const all = await Promise.all(ids.map(id => get(id + '.json').then(x => R.tidy({ ...x, id }), e => { console.error(e); return null; })));
      S.recipes = all.filter(Boolean); S.failed = !S.recipes.length;
      await Promise.all(S.recipes.map(r => r.world && loadWorld(r.world)));
    } catch (e) { console.error(e); S.failed = true; }
    render();
  }

  /* ---------- small helpers ---------- */
  const word = (r, n) => n === 1 ? r.yield.one : r.yield.many;
  const nice = n => R.write(n, '');
  function sizeOf(r) { const s = R.span(r), n = S.n[r.id] ?? r.start ?? r.yield.n; return Math.min(s.max, Math.max(s.min, n)); }
  const live = p => p.map(x => x.q ? `<span class="q">${esc(x.s)}</span>` : esc(x.s)).join('');
  function paintStage(cv, r, n) { const c = R.scale(r, n); Pencil.stage(cv, { shape: R.shapeOf(r), n: n < 4 && r.yield.n < 4 ? Math.max(1, Math.ceil(n)) : Math.round(n), tins: c.tins.slice(0, 40) }); }

  /* ---------- shelf ---------- */
  function drawCover() {
    const h = $('siteTitle'), cs = getComputedStyle(h.parentElement), w = h.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    h.innerHTML = Stitch.title('Panana Bread Bakery', w, 6.2, 2);
    if ($('motifs').childElementCount) return;
    $('motifs').innerHTML = ['heart', 'garlic', 'roll', 'flower', 'roll', 'sprig', 'heart'].map(k => Stitch.art(k, 7)).join('');
    Pencil.put($('pGarlic'), 'garlic'); Pencil.put($('pSprig'), 'sprig'); Pencil.put($('pRoll'), 'roll', 1); Pencil.put($('pCheese'), 'cheese');
  }
  function drawShelf() {
    const q = $('find').value.trim().toLowerCase(), all = S.recipes, g = $('grid'), names = [...new Set(all.flatMap(r => r.tags || []))];
    if (!names.includes(S.tag)) S.tag = '';
    const set = all.filter(r => (!S.tag || (r.tags || []).includes(S.tag)) && (!q || [r.title, ...(r.tags || []), ...r.groups.flatMap(g => g.items.map(i => i.name))].join(' ').toLowerCase().includes(q)));
    $('find').hidden = all.length < 3; $('shelfHead').textContent = S.tag || 'Recipes'; $('showAll').hidden = !S.tag;
    const tabs = r => (r.tags || []).length ? `<div class="tags">${r.tags.map(t => `<button type="button" class="tag c${names.indexOf(t) % 3}" data-tag="${esc(t)}" aria-pressed="${t === S.tag}">${esc(t)}</button>`).join('')}</div>` : '';
    g.innerHTML = !all.length ? `<li class="blank"><b>${S.failed ? "The recipes didn't load" : 'Opening the cookbook'}</b><p class="hand">${S.failed ? 'Check your connection and refresh the page.' : ''}</p></li>`
      : !set.length ? `<li class="blank"><b>Nothing matches that</b></li>`
      : set.map(r => `<li><a class="card" href="#${esc(r.id)}"><canvas data-r="${esc(r.id)}" aria-hidden="true"></canvas><span><b>${esc(r.title)}</b>${r.note ? `<span>${esc(r.note)}</span>` : ''}<span class="hand" style="display:block;margin-top:6px">Makes ${esc(nice(r.start || r.yield.n))} ${esc(word(r, r.start || r.yield.n))}</span></span></a>${tabs(r)}</li>`).join('') + (SOON && !q && !S.tag ? `<li><div class="soon"><canvas id="emptyPan" aria-hidden="true"></canvas><div><h3 aria-label="Coming soon">${g.clientWidth > 640 ? Stitch.title('Coming soon', 380, 2.4, 1) : Stitch.title('Coming soon', 230, 2.4, 2)}</h3>${SOON.next ? `<p class="next">${esc(SOON.next)}</p>` : ''}<p>${esc(SOON.more)}</p></div></div></li>` : '');
    if ($('emptyPan')) { const n = SOON.next ? 6 : 0; Pencil.stage($('emptyPan'), { shape: SOON.draw, n, tins: [{ w: 12, h: 8, n }] }); }
    for (const cv of g.querySelectorAll('canvas[data-r]')) { const r = byId(cv.dataset.r); paintStage(cv, r, r.start || r.yield.n); loadFonts(worldOf(r)); }
  }
  /* ---------- recipes with a world of their own ---------- */
  const worldOf = r => r && r.world && self.Worlds && Worlds[r.world] || null;
  function loadFonts(w) { if (!w || !w.fonts || document.querySelector(`link[data-world="${w.fonts}"]`)) return; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = l.dataset.world = w.fonts; document.head.append(l); }
  const fetched = {};
  function loadWorld(name) { // worlds/<name>.js, only when a recipe asks for it
    if (!/^[a-z0-9-]+$/.test(name || '')) return Promise.resolve();
    return fetched[name] || (fetched[name] = new Promise(done => { const s = document.createElement('script'); s.src = `worlds/${name}.js`; s.onload = s.onerror = done; document.head.append(s); }));
  }
  let world = null;
  function drawWorld(r) {
    const w = worldOf(r), now = () => byId(r.id) || r;
    if (!world || world.id !== r.id || world.w !== w) {
      loadFonts(w); const box = document.createElement('div'); $('world').replaceChildren(box);
      world = { id: r.id, w, view: w.open(box, {
        n: () => sizeOf(now()), setN: n => { const s = R.span(now()); S.n[r.id] = Math.min(s.max, Math.max(s.min, n)); mem.set('n', S.n); },
        mode: () => S.mode, setMode: m => { S.mode = m; mem.set('mode', m); },
        ticks: () => S.ticks[r.id] || {}, tick: (id, on) => { (S.ticks[r.id] = S.ticks[r.id] || {})[id] = on; mem.set('ticks', S.ticks); },
        shop: () => shopOf(now()), copy: copyText,
      }) };
      scrollTo(0, 0);
    }
    world.view.update(r);
  }

  /* ---------- one recipe ---------- */
  let shown = '';
  function drawRecipe(r) {
    const s = R.span(r), a = $('amount');
    a.min = s.min; a.max = s.max; a.step = s.step; a.value = sizeOf(r);
    $('rNote').textContent = r.note || ''; $('rTitle').setAttribute('aria-label', r.title); titleOf(r);
    $('rSource').innerHTML = r.source ? r.source.url ? `<a href="${esc(r.source.url)}" target="_blank" rel="noopener">${esc(r.source.name)}</a>` : esc(r.source.name) : '';
    $(S.mode === 'g' ? 'uG' : S.mode === 'cup' ? 'uCup' : 'uBoth').checked = true;
    if (shown !== r.id) { shown = r.id; scrollTo(0, 0); }
    drawAmounts(r);
  }
  function titleOf(r) { const h = $('rTitle'); h.innerHTML = Stitch.title(r.title, h.clientWidth || 340, 4.4, r.title.length > 26 ? 3 : 2); }
  function drawAmounts(r) {
    const n = +$('amount').value, c = R.scale(r, n, S.mode), s = R.span(r), tick = S.ticks[r.id] || {};
    $('rail').style.setProperty('--p', (n - s.min) / (s.max - s.min) * 100 + '%');
    $('made').innerHTML = `${esc(nice(n))} ${esc(word(r, n))}<small>${r.pans || r.sets ? esc(R.panText(c)) : n === r.yield.n ? 'as written' : '×' + +(c.s).toFixed(2)}</small>`;
    $('amount').setAttribute('aria-valuetext', nice(n) + ' ' + word(r, n));
    $('ings').innerHTML = c.groups.map(g => `<div class="grp">${g.g.name || g.total ? `<h3>${esc(g.g.name || 'Everything')}<span>${g.total ? esc(g.total) + ' total' : ''}</span></h3>` : ''}${g.items.map(o => `<label class="ing"><input type="checkbox" id="t-${esc(o.it.id)}" data-tick="${esc(o.it.id)}"${tick[o.it.id] ? ' checked' : ''}><span>${esc(o.it.name)}${o.it.opt ? ' (optional)' : ''}${o.note ? `<span class="hand">${esc(o.note)}</span>` : ''}</span><span class="amt">${esc(o.show[0])}${o.show[1] ? `<small>${esc(o.show[1])}</small>` : ''}</span></label>`).join('')}</div>`).join('');
    $('steps').innerHTML = r.steps.map((p, i) => `<li class="step"><span class="no">${Stitch.number(i + 1, 2.3)}</span><div>${p.title ? `<h3>${esc(p.title)}</h3>` : ''}${p.time ? `<span class="hand">${esc(R.join(R.text(p.time, c)))}</span>` : ''}<p>${live(R.text(p.text, c))}</p></div></li>`).join('');
    $('tipBox').hidden = !(r.tips || []).length; $('tips').innerHTML = (r.tips || []).map(t => `<p>${t.split('**').map((b, i) => i % 2 ? `<b>${esc(b)}</b>` : live(R.text(b, c))).join('')}</p>`).join('');
    paintStage($('stage'), r, n); $('stage').setAttribute('aria-label', `Colored pencil drawing: ${nice(n)} ${word(r, n)}${r.pans || r.sets ? ' in ' + R.panText(c) : ''}`);
  }
  function resize(v) { const r = byId(here()); if (!r) return; $('amount').value = v; S.n[r.id] = +$('amount').value; mem.set('n', S.n); drawAmounts(r); }

  function shopOf(r) {
    const n = sizeOf(r), rows = R.shopping(r, n).map(x => ({ name: x.name.charAt(0).toUpperCase() + x.name.slice(1), amount: x.amount }));
    return { head: `Shopping for ${nice(n)} ${word(r, n)}`, rows, text: `${r.title}, ${nice(n)} ${word(r, n)}\n` + rows.map(x => `- ${x.name}${x.amount ? ': ' + x.amount : ''}`).join('\n') };
  }
  const copyText = t => navigator.clipboard ? navigator.clipboard.writeText(t).then(() => true, () => false) : Promise.resolve(false);

  /* ---------- which page is showing ---------- */
  const showing = () => { const r = byId(here()); return [worldOf(r) ? 'world' : r ? 'recipe' : 'home', r]; };
  let view = '';
  function render() {
    const [next, r] = showing(); view = next;
    for (const v of ['home', 'recipe', 'world']) $(v).hidden = v !== view;
    document.title = r ? r.title + ' · Panana Bread Bakery' : 'Panana Bread Bakery';
    document.body.style.background = view === 'world' ? worldOf(r).ground : '';
    if (view !== 'world') { world = null; $('world').replaceChildren(); }
    if (view === 'home') { shown = ''; drawCover(); drawShelf(); } else if (view === 'recipe') drawRecipe(r); else drawWorld(r);
  }
  function travel() { // stepping into or out of a world opens it like a hole in the cloth
    const [next] = showing();
    if (next === view || (next !== 'world' && view !== 'world') || !document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return render();
    const t = document.startViewTransition(() => render()); for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {});
  }
  const button = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" fill="#fff3da" stroke="#e3b98a" stroke-width="2"/><circle cx="22" cy="22" r="14.5" fill="#ffe9c0" stroke="#d9a566" stroke-width="1.5"/><path d="M8 17a15.5 15.5 0 0 1 11-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g fill="#8a4a24"><circle cx="17.5" cy="17.5" r="2.5"/><circle cx="26.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="26.5" r="2.5"/><circle cx="26.5" cy="26.5" r="2.5"/></g><path d="M17.5 17.5l9 9M26.5 17.5l-9 9" stroke="#c5161b" stroke-width="2.6" stroke-linecap="round"/></svg>')}") center/100% no-repeat`;

  Stitch.paint(); document.documentElement.style.setProperty('--button', button);
  for (const a of document.querySelectorAll('[data-write]')) { a.href = `mailto:${EMAIL.join('@')}?subject=${encodeURIComponent(LETTER.subject)}&body=${encodeURIComponent(LETTER.body)}`; if ('show' in a.dataset) a.textContent = EMAIL.join('@'); }
  for (const a of document.querySelectorAll('[data-site]')) { const u = SITES[a.dataset.site]; if (u) a.href = u; a.hidden = !u; }
  $('more-me').hidden = !Object.values(SITES).some(Boolean);
  render(); loadRecipes();
  addEventListener('hashchange', () => { travel(); if (!here()) scrollTo(0, 0); });
  addEventListener('pointerdown', e => { const s = document.documentElement.style; s.setProperty('--tx', e.clientX + 'px'); s.setProperty('--ty', e.clientY + 'px'); }, true);
  let wide = innerWidth, t; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; clearTimeout(t); t = setTimeout(render, 120); });
  const step = d => resize(+$('amount').value + d * +$('amount').step);
  $('amount').oninput = e => resize(+e.target.value); $('less').onclick = () => step(-1); $('more').onclick = () => step(1);
  for (const id of ['uBoth', 'uG', 'uCup']) $(id).onchange = e => { S.mode = e.target.value; mem.set('mode', S.mode); drawAmounts(byId(here())); };
  $('ings').onchange = e => { const id = here(), k = e.target.dataset.tick; if (!k) return; (S.ticks[id] = S.ticks[id] || {})[k] = e.target.checked; mem.set('ticks', S.ticks); };
  $('find').oninput = drawShelf;
  $('grid').onclick = e => { const b = e.target.closest('.tag'); if (!b) return; const t = b.dataset.tag, id = b.closest('li').querySelector('canvas').dataset.r; S.tag = S.tag === t ? '' : t; drawShelf(); const li = $('grid').querySelector(`canvas[data-r="${id}"]`); [...li.closest('li').querySelectorAll('.tag')].find(x => x.dataset.tag === t).focus(); };
  $('showAll').onclick = () => { S.tag = ''; drawShelf(); $('grid').querySelector('.card').focus(); };
  $('shop').onclick = () => { const l = shopOf(byId(here())); $('listHead').textContent = l.head; $('listRows').innerHTML = l.rows.map(x => `<li><span>${esc(x.name)}</span><b>${esc(x.amount)}</b></li>`).join(''); $('list').showModal(); $('copy').onclick = async () => { $('copy').textContent = await copyText(l.text) ? 'Copied' : 'Select the list to copy it'; setTimeout(() => $('copy').textContent = 'Copy', 2000); }; };
  $('shut').onclick = () => $('list').close(); $('list').onclick = e => { if (e.target === $('list')) $('list').close(); };
}
