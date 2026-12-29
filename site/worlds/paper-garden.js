// paper-garden.js: the world behind the cheesy garlic rolls. Panana's own page design,
// drawn from the saved recipe so the dial, the list, every step and the notes share one set of numbers.
(function () {
  'use strict';
  const FONTS = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,800&family=Caveat:wght@500;600&family=IBM+Plex+Mono:wght@400;500;600&family=Karla:wght@400;500;600&display=swap';
  const CSS = `
  :host {
    --paper:    #FBF8F0;   /* off white */
    --paper-2:  #F4EDDD;   /* pressed paper */
    --orange:   #F6D3B0;   /* super light orange */
    --orange-d: #E0A878;   /* its outline */
    --yellow:   #D7B558;   /* muted yellow */
    --green:    #7E9268;   /* muted green */
    --green-d:  #5E7150;
    --ink:      #3B372E;
    --ink-soft: #857D6C;
    --rule:     #DED4BE;

    --display: "Bricolage Grotesque", "Arial Black", sans-serif;
    --hand:    "Caveat", "Comic Sans MS", cursive;
    --body:    "Karla", system-ui, sans-serif;
    --mono:    "IBM Plex Mono", ui-monospace, monospace;
  }

  * { box-sizing: border-box; }

  .page {
    margin: 0;
    min-height: 100vh;
    position: relative;
    overflow-x: clip;
    padding: 0 0 5rem;
    color: var(--ink);
    font-family: var(--body);
    font-size: 16px;
    line-height: 1.58;
    -webkit-text-size-adjust: 100%;
    background-color: var(--paper);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150' viewBox='0 0 150 150'%3E%3Cg fill='none' stroke='%237E9268' stroke-opacity='0.17' stroke-width='1.15' stroke-linecap='round'%3E%3Cpath d='M16 34c9-12 26-14 35-7-8 12-26 14-35 7z'/%3E%3Cpath d='M16 34c10-2 23-5 35-7'/%3E%3Cpath d='M99 108c9-12 26-14 35-7-8 12-26 14-35 7z'/%3E%3Cpath d='M99 108c10-2 23-5 35-7'/%3E%3Cpath d='M112 30c-3-5-1-11 3-13 3 4 2 11-3 13z'/%3E%3Cpath d='M38 116c-3-5-1-11 3-13 3 4 2 11-3 13z'/%3E%3C/g%3E%3C/svg%3E");
  }

  .wrap { max-width: 1120px; margin: 0 auto; padding: 0 1.25rem; position: relative; }

  /* ---------- line art ---------- */

  .art { display: block; overflow: visible; }
  .art .stroke { fill: none; stroke: var(--ink); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
  .art .thin   { fill: none; stroke: var(--ink); stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; }
  .art .leafy  { fill: none; stroke: var(--green-d); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .art .bulb   { fill: var(--orange); }
  .art .flesh  { fill: var(--paper-2); }
  .art .warm   { fill: var(--yellow); }
  .art .frond  { fill: var(--green); opacity: .32; }

  .deco { position: absolute; pointer-events: none; z-index: 0; }

  /* ---------- masthead ---------- */

  header { padding: 3rem 0 1.25rem; position: relative; z-index: 1; }

  .head-grid {
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: 1.25rem;
    align-items: end;
  }
  @media (min-width: 720px) {
    .head-grid { grid-template-columns: minmax(0,1fr) 190px; gap: 2rem; }
  }

  .kicker {
    font-family: var(--mono);
    font-size: .7rem;
    letter-spacing: .18em;
    text-transform: uppercase;
    color: var(--ink-soft);
    margin: 0 0 .8rem;
    display: flex;
    align-items: center;
    gap: .55rem;
  }
  .kicker svg { flex: none; }

  h1 {
    font-family: var(--display);
    font-weight: 800;
    font-size: clamp(2.5rem, 8vw, 4.6rem);
    line-height: .9;
    letter-spacing: -.035em;
    margin: 0;
  }
  h1 .l2 { color: var(--green-d); }

  .sub {
    font-family: var(--hand);
    font-size: 1.4rem;
    color: var(--ink-soft);
    margin: .7rem 0 0;
  }

  .source {
    display: flex;
    align-items: center;
    gap: .55rem;
    margin: 1rem 0 0;
    padding: .55rem .8rem .55rem .6rem;
    background: var(--paper-2);
    border-left: 3px solid var(--green);
    border-radius: 3px 12px 12px 3px;
    font-size: .85rem;
    color: var(--ink-soft);
    max-width: 30rem;
  }
  .source svg { flex: none; }
  .source a { color: var(--green-d); text-decoration-thickness: 1px; text-underline-offset: 2px; }
  .source a:hover { color: var(--ink); }

  .head-art { justify-self: center; }
  @media (min-width: 720px) { .head-art { justify-self: end; } }

  /* ---------- dial ---------- */

  .dial {
    margin: 2.25rem 0 0;
    position: relative;
    z-index: 1;
    border: 2px solid var(--ink);
    border-radius: 14px 4px 14px 4px;
    background: var(--paper);
    box-shadow: 5px 5px 0 var(--orange);
    padding: 1.25rem 1.35rem 1.4rem;
  }

  .dial-grid {
    display: grid;
    grid-template-columns: minmax(0,1fr);
    gap: 1.25rem;
  }
  @media (min-width: 820px) {
    .dial-grid { grid-template-columns: minmax(0,1fr) 300px; gap: 2rem; align-items: start; }
  }

  .dial-top { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }

  .count { display: flex; align-items: baseline; gap: .5rem; }

  .count-num {
    font-family: var(--display);
    font-weight: 800;
    font-size: 3.2rem;
    line-height: 1;
    letter-spacing: -.045em;
    min-width: 2.4ch;
    text-align: right;
    font-variant-numeric: tabular-nums;
    transition: color .25s ease;
  }
  .count-num.flash { color: var(--yellow); }

  .count-label {
    font-family: var(--mono);
    font-size: .74rem;
    letter-spacing: .13em;
    text-transform: uppercase;
    color: var(--ink-soft);
  }

  .step-btn {
    font-family: var(--display);
    font-size: 1.45rem;
    line-height: 1;
    width: 2.35rem; height: 2.35rem;
    border: 2px solid var(--ink);
    border-radius: 50%;
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
    padding: 0;
  }
  .step-btn:hover { background: var(--orange); }
  .step-btn:active { transform: translateY(1px); }

  input[type=range] {
    flex: 1 1 220px;
    min-width: 170px;
    accent-color: var(--green);
    height: 2rem;
  }

  .chips { display: flex; flex-wrap: wrap; gap: .4rem; margin-top: 1rem; }

  .chip {
    font-family: var(--mono);
    font-size: .72rem;
    letter-spacing: .03em;
    padding: .42rem .68rem;
    border: 1.5px solid var(--rule);
    border-radius: 20px;
    background: transparent;
    color: var(--ink-soft);
    cursor: pointer;
    white-space: nowrap;
  }
  .chip:hover { border-color: var(--ink); color: var(--ink); }
  .chip[aria-pressed="true"] {
    border-color: var(--green-d);
    background: var(--green);
    color: var(--paper);
  }

  .pan-box { text-align: center; }
  .pan-note {
    font-family: var(--hand);
    font-size: 1.2rem;
    color: var(--green-d);
    margin: .5rem 0 0;
    line-height: 1.3;
  }

  /* ---------- columns ---------- */

  .cols {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2.5rem;
    margin-top: 3rem;
    position: relative;
    z-index: 1;
  }
  @media (min-width: 900px) {
    .cols { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 3.5rem; }
  }

  .col-head {
    display: flex;
    align-items: center;
    gap: .6rem;
    margin-bottom: 1rem;
  }
  .col-head h2 {
    font-family: var(--display);
    font-weight: 800;
    font-size: 1.15rem;
    letter-spacing: -.01em;
    text-transform: uppercase;
    margin: 0;
  }
  .col-head .line { flex: 1; height: 2px; background: var(--ink); }

  .group { margin-bottom: 2rem; }

  .group-head {
    display: flex;
    align-items: center;
    gap: .55rem;
    border-bottom: 2px solid var(--ink);
    padding-bottom: .35rem;
    margin-bottom: .5rem;
  }

  .group-head h3 {
    font-family: var(--display);
    font-weight: 500;
    font-size: .93rem;
    letter-spacing: .05em;
    text-transform: uppercase;
    margin: 0;
    flex: 1;
  }
  .group-head svg { flex: none; }

  .group-sum { font-family: var(--mono); font-size: .69rem; color: var(--ink-soft); }
  .group-sum.swap {
    font-family: var(--hand);
    font-size: 1.05rem;
    color: var(--green-d);
    letter-spacing: 0;
  }

  ul.ing { list-style: none; margin: 0; padding: 0; }

  li.row {
    display: grid;
    grid-template-columns: 1.15rem minmax(0, 1fr) auto;
    align-items: baseline;
    gap: .55rem;
    padding: .36rem 0;
    border-bottom: 1px dotted var(--rule);
  }

  li.row input[type=checkbox] {
    accent-color: var(--green-d);
    width: 1rem; height: 1rem;
    margin: 0;
    cursor: pointer;
    justify-self: start;
    position: relative;
    top: .2rem;
  }

  .nm { font-size: .93rem; }
  .nm small { display: block; color: var(--ink-soft); font-size: .77rem; }

  .tag {
    font-family: var(--mono);
    font-size: .58rem;
    letter-spacing: .1em;
    text-transform: uppercase;
    color: var(--green-d);
    border: 1px solid var(--green);
    border-radius: 20px;
    padding: .04rem .38rem;
    margin-left: .4rem;
    vertical-align: 1px;
    white-space: nowrap;
  }

  .amt {
    font-family: var(--mono);
    font-size: .84rem;
    font-weight: 500;
    text-align: right;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .amt .g { color: var(--green-d); }
  .amt .v { color: var(--ink-soft); }
  .amt .sep { color: var(--rule); padding: 0 .3rem; }

  li.row.done .nm, li.row.done .amt { opacity: .35; text-decoration: line-through; }

  /* ---------- method ---------- */

  ol.method { list-style: none; margin: 0; padding: 0; counter-reset: s; }

  ol.method li {
    counter-increment: s;
    display: grid;
    grid-template-columns: 2.2rem minmax(0, 1fr);
    gap: .8rem;
    padding: .85rem 0;
    border-bottom: 1px solid var(--rule);
  }

  ol.method li::before {
    content: counter(s, decimal-leading-zero);
    font-family: var(--mono);
    font-size: .76rem;
    font-weight: 600;
    color: var(--paper);
    background: var(--yellow);
    width: 1.75rem; height: 1.75rem;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: .1rem;
  }

  .st { font-family: var(--display); font-weight: 500; font-size: .97rem; letter-spacing: .01em; margin: 0 0 .22rem; }
  .sc { margin: 0; font-size: .9rem; }
  .sc b { font-family: var(--mono); font-weight: 600; font-size: .83rem; color: var(--green-d); }

  .time {
    font-family: var(--mono);
    font-size: .68rem;
    letter-spacing: .09em;
    text-transform: uppercase;
    color: var(--ink-soft);
    display: inline-block;
    margin-top: .4rem;
    background: var(--paper-2);
    padding: .12rem .5rem;
    border-radius: 20px;
  }

  /* ---------- notes ---------- */

  .notes {
    margin-top: 3rem;
    position: relative;
    z-index: 1;
    border-top: 2px solid var(--ink);
    padding-top: 1.2rem;
  }
  .notes-head {
    display: flex; align-items: center; gap: .5rem;
    font-family: var(--display); font-weight: 800;
    text-transform: uppercase; font-size: .95rem;
    margin-bottom: .9rem;
  }
  .notes p { font-size: .87rem; color: var(--ink-soft); margin: 0 0 .75rem; }
  .notes b { color: var(--ink); }

  .signoff {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: .75rem;
    margin-top: 2.5rem;
    font-family: var(--hand);
    font-size: 1.25rem;
    color: var(--green-d);
  }

  @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
  :focus-visible { outline: 2.5px solid var(--green-d); outline-offset: 2px; }

  /* added: the way back, wrapping amounts on phones, per-log lines, the shopping list */
  :host { display: block; color-scheme: light; }
  .art .bulb, .art .flesh, .art .warm, .art .frond { stroke: none; }
  .nav { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .5rem 1rem; padding-top: 1.1rem; position: relative; z-index: 2; }
  .nav a { font-family: var(--hand); font-size: 1.35rem; color: var(--green-d); text-decoration: none; display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; }
  .nav a:hover { color: var(--ink); }
  .nav .chips { margin: 0; }
  .nav .chip { background: var(--paper); min-height: 36px; }
  header { padding-top: 1.4rem; }
  .chip { min-height: 36px; }
  .kicker { flex-wrap: wrap; }
  .kicker span { flex: 1 1 0; min-width: 0; }
  li.row { grid-template-columns: 1.15rem minmax(0, 1fr) minmax(0, auto); }
  .amt { white-space: normal; }
  .amt span:not(.sep) { white-space: nowrap; }
  label.nm { cursor: pointer; }
  .group-head { flex-wrap: wrap; }
  .group-head h3 { flex: 1 1 9rem; }
  .group-end { text-align: right; line-height: 1.2; }
  .group-end span { display: block; }
  .logs { list-style: none; margin: .5rem 0 .1rem; padding: 0; }
  .logs li { display: block !important; padding: .3rem 0 .3rem .7rem !important; border: 0 !important; border-left: 3px solid var(--orange) !important; font-size: .87rem; counter-increment: none !important; }
  .logs li::before { content: none !important; }
  .logs li + li { margin-top: .35rem; }
  .logs b { font-family: var(--mono); font-weight: 600; font-size: .81rem; color: var(--green-d); }
  .sc b, .logs b { overflow-wrap: anywhere; }
  .time { display: block; width: fit-content; }
  dialog { width: min(30rem, calc(100vw - 2rem)); max-height: min(84vh, 44rem); padding: 1.3rem 1.4rem; border: 2px solid var(--ink); border-radius: 14px 4px 14px 4px; background: var(--paper); color: var(--ink); box-shadow: 5px 5px 0 var(--orange); }
  dialog[open] { display: flex; flex-direction: column; }
  dialog::backdrop { background: rgba(59, 55, 46, .45); }
  dialog h2 { font-family: var(--display); font-weight: 800; font-size: 1.25rem; letter-spacing: -.01em; margin: 0 0 .6rem; }
  dialog ul { list-style: none; margin: 0 0 1rem; padding: 0; overflow-y: auto; }
  dialog li { display: flex; justify-content: space-between; gap: 1rem; padding: .36rem 0; border-bottom: 1px dotted var(--rule); font-size: .93rem; }
  dialog li b { font-family: var(--mono); font-weight: 500; font-size: .84rem; color: var(--green-d); white-space: nowrap; }
  @media (max-width: 719px) { .deco { display: none; } }

  /* added: every box follows the window */
  .wrap { max-width: 94rem; padding: 0 clamp(1.1rem, 4vw, 4rem); }
  .head-grid { grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: auto auto 1fr auto; gap: 0 clamp(.75rem, 3vw, 2rem); align-items: start; }
  .head-grid > div { display: contents; }
  .kicker, .head-grid h1, .sub { grid-column: 1; }
  .head-art { grid-column: 2; grid-row: 1 / 4; justify-self: end; align-self: end; width: clamp(76px, 14vw, 170px); height: auto; }
  .source { grid-column: 1 / -1; width: fit-content; max-width: 100%; }
  .bit { display: inline-block; text-wrap: balance; }
  .source.stack .bit { display: block; } /* when it can't fit on one line, it breaks between the two phrases */
  .source.stack a { display: inline-block; }
  .kicker span, .sub { text-wrap: balance; }
  .dial { padding: clamp(1rem, 2.2vw, 1.9rem); }
  .pan-box svg { height: auto; max-width: 25rem; margin-inline: auto; }
  @media (min-width: 720px) { .dial-grid { grid-template-columns: minmax(0, 1fr) clamp(250px, 30%, 400px); gap: clamp(1.5rem, 3vw, 3.5rem); align-items: center; } }
  @media (min-width: 900px) { .cols { gap: clamp(2rem, 4.5vw, 5rem); } }
  .notes #tips { columns: 25rem; column-gap: clamp(2rem, 4.5vw, 5rem); }
  .notes p { break-inside: avoid; }
  .notes p, .sc, .nm small, .logs li, .pan-note { text-wrap: pretty; }
  .group-end { margin-left: auto; }
  @media (max-width: 1199px) { .deco ~ .deco { display: none; } } /* these need the wider margins */
  @media (max-width: 719px) { .kicker { grid-column: 1 / -1; } .head-art { grid-row: 2 / 4; } }
  @media (max-width: 479px) {
    .group-end:has(span + span) { display: flex; flex-basis: 100%; align-items: baseline; justify-content: space-between; gap: .75rem; }
  }
  `;
  const ART = `<svg class="art" width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>

    <symbol class="art" id="i-garlic" viewBox="0 0 80 108">
      <path class="bulb" d="M47 27C64 36 71 57 63 74 55 90 25 90 17 74 9 57 17 36 34 27Z"/>
      <path class="stroke" d="M47 27C64 36 71 57 63 74 55 90 25 90 17 74 9 57 17 36 34 27"/>
      <path class="thin" d="M34 27c-1-4 0-7 6-8 6 1 8 4 7 8"/>
      <path class="leafy" d="M40 19c-3-9-9-14-17-15 1 9 7 15 17 15z"/>
      <path class="leafy" d="M40 19c3-8 8-12 15-13-1 8-6 13-15 13z"/>
      <path class="thin" d="M40 27c1 20 1 42 0 61M33 28c-6 19-8 41-5 59M47 28c6 19 8 41 5 59"/>
      <path class="thin" d="M28 88c-2 5-4 8-7 10M40 89v11M52 88c2 5 4 8 7 10"/>
    </symbol>

    <symbol class="art" id="i-clove" viewBox="0 0 44 56">
      <path class="bulb" d="M22 6c10 6 16 22 12 34-3 10-18 12-24 4C4 35 10 14 22 6Z"/>
      <path class="stroke" d="M22 6c10 6 16 22 12 34-3 10-18 12-24 4C4 35 10 14 22 6Z"/>
      <path class="thin" d="M22 12c4 9 6 24 3 33"/>
    </symbol>

    <symbol class="art" id="i-swirl" viewBox="0 0 80 80">
      <circle class="flesh" cx="40" cy="42" r="33"/>
      <circle class="stroke" cx="40" cy="42" r="33" fill="none"/>
      <path class="thin" d="M40 12c16 0 28 13 28 29 0 14-11 25-25 25-12 0-22-9-22-21 0-10 8-18 18-18 9 0 15 6 15 14 0 7-5 12-11 12-5 0-9-4-9-9 0-4 3-7 7-7"/>
      <circle class="warm" cx="52" cy="30" r="2.6"/>
      <circle class="warm" cx="28" cy="53" r="2.2"/>
    </symbol>

    <symbol class="art" id="i-bread" viewBox="0 0 96 62">
      <path class="bulb" d="M8 52C8 26 26 10 48 10s40 16 40 42Z"/>
      <path class="stroke" d="M8 52C8 26 26 10 48 10s40 16 40 42"/>
      <path class="stroke" d="M4 52h88"/>
      <path class="thin" d="M26 40c4-8 8-13 13-16M44 38c4-8 8-13 13-16M62 40c4-8 7-12 11-14"/>
    </symbol>

    <symbol class="art" id="i-leaf" viewBox="0 0 62 34">
      <path class="frond" d="M3 22C14 3 42-2 59 9 46 28 17 33 3 22Z"/>
      <path class="leafy" d="M3 22C14 3 42-2 59 9 46 28 17 33 3 22Z"/>
      <path class="leafy" d="M3 22C20 17 41 13 59 9"/>
      <path class="leafy" d="M17 20c1-4 3-7 6-9M31 16c1-4 3-7 6-9M44 13c1-3 3-6 5-8"/>
    </symbol>

    <symbol class="art" id="i-sprig" viewBox="0 0 76 46">
      <path class="leafy" d="M4 42C22 37 48 25 72 5"/>
      <path class="leafy" d="M12 38c-3-5-4-9-3-13M20 34c-3-5-4-9-3-13M29 29c-3-5-4-9-3-13M38 24c-3-5-4-9-3-13M47 19c-3-5-4-9-3-13M56 13c-3-5-4-8-3-12"/>
      <path class="leafy" d="M14 41c4 3 8 4 12 4M23 37c4 3 8 4 12 4M32 32c4 3 8 4 12 4M41 27c4 3 8 4 12 4M50 21c4 3 8 4 12 4"/>
    </symbol>

    <symbol class="art" id="i-wheat" viewBox="0 0 24 60">
      <path class="leafy" d="M12 58V16"/>
      <path class="frond" d="M12 16c-6 2-9 7-9 13 6 0 9-5 9-13ZM12 16c6 2 9 7 9 13-6 0-9-5-9-13ZM12 30c-6 2-9 7-9 13 6 0 9-5 9-13ZM12 30c6 2 9 7 9 13-6 0-9-5-9-13Z"/>
      <path class="leafy" d="M12 16c-6 2-9 7-9 13 6 0 9-5 9-13ZM12 16c6 2 9 7 9 13-6 0-9-5-9-13ZM12 30c-6 2-9 7-9 13 6 0 9-5 9-13ZM12 30c6 2 9 7 9 13-6 0-9-5-9-13Z"/>
      <path class="leafy" d="M12 16V4"/>
    </symbol>

  </defs>
</svg>`;
  const use = (id, w, h, more) => `<svg class="art" width="${w}" height="${h}" aria-hidden="true"${more || ''}><use href="#i-${id}" width="${w}" height="${h}"/></svg>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const PAGE = `<div class="page">${ART}<div class="wrap">
  <svg class="deco art" style="top:4.6rem;right:-.4rem;opacity:.5" width="70" height="42" aria-hidden="true"><use href="#i-leaf" width="70" height="42"/></svg>
  <svg class="deco art" style="top:37rem;left:-1.9rem;opacity:.45;transform:rotate(-18deg)" width="86" height="52" aria-hidden="true"><use href="#i-sprig" width="86" height="52"/></svg>
  <svg class="deco art" style="top:65rem;right:-1.1rem;opacity:.4;transform:scaleX(-1)" width="64" height="39" aria-hidden="true"><use href="#i-leaf" width="64" height="39"/></svg>
  <nav class="nav"><a href="#">${use('leaf', 30, 17, ' style="transform:scaleX(-1)"')} back to the bakery</a><div class="chips"><button class="chip" id="shop" type="button">shopping list</button></div></nav>
  <header>
    <div class="head-grid">
      <div>
        <p class="kicker">${use('wheat', 14, 35)}<span id="kicker"></span></p>
        <h1 id="title"></h1>
        <p class="sub">Drag the dial. Every number follows.</p>
        <p class="source" id="source">${use('leaf', 30, 18)}<span></span></p>
      </div>
      <svg class="art head-art" width="150" height="200" viewBox="0 0 150 200" aria-hidden="true"><use href="#i-garlic" x="34" y="8" width="80" height="108"/><use href="#i-clove" x="6" y="86" width="40" height="51"/><use href="#i-bread" x="52" y="126" width="92" height="59"/><use href="#i-leaf" x="0" y="30" width="46" height="25"/></svg>
    </div>
    <div class="dial"><div class="dial-grid">
      <div>
        <div class="dial-top">
          <button class="step-btn" id="minus" type="button" aria-label="One fewer">–</button>
          <div class="count"><span class="count-num" id="count"></span><span class="count-label" id="unit"></span></div>
          <button class="step-btn" id="plus" type="button" aria-label="One more">+</button>
          <input type="range" id="slider" aria-label="How many to make">
        </div>
        <div class="chips" role="group" aria-label="Batch presets" id="presets"></div>
        <div class="chips" role="group" aria-label="Units shown"><button class="chip" type="button" data-u="both">grams + cups</button><button class="chip" type="button" data-u="g">grams only</button><button class="chip" type="button" data-u="cup">cups only</button></div>
      </div>
      <div class="pan-box"><svg class="art" id="panArt" viewBox="0 0 300 150" width="100%" height="150" role="img" aria-labelledby="panNote"></svg><p class="pan-note" id="panNote" aria-live="polite"></p></div>
    </div></div>
  </header>
  <div class="cols">
    <section><div class="col-head">${use('leaf', 30, 19)}<h2>Ingredients</h2><span class="line"></span></div><div id="groups"></div></section>
    <section><div class="col-head">${use('swirl', 19, 19)}<h2>Method</h2><span class="line"></span></div><ol class="method" id="method"></ol></section>
  </div>
  <div class="notes" id="notes"><div class="notes-head">${use('leaf', 34, 21)} Notes</div><div id="tips"></div></div>
  <div class="signoff">${use('leaf', 44, 27, ' style="transform:scaleX(-1)"')} eat them warm ${use('leaf', 44, 27)}</div>
  </div>
  <dialog id="list" aria-labelledby="listHead"><h2 id="listHead"></h2><ul id="listRows"></ul><div class="chips" style="margin:0"><button class="chip" id="copy" type="button">copy</button><button class="chip" id="shut" type="button">close</button></div></dialog>
  </div>`;

  // live amounts in bold, with the ingredient's name when it comes straight after, as on the original page
  function bold(parts) {
    let out = '';
    for (let i = 0; i < parts.length; i++) {
      if (!parts[i].q) { out += esc(parts[i].s); continue; }
      const num = parts[i].s.replace(/ /g, '\u00a0'); // 125 g stays on one line
      const name = parts[i + 1] && parts[i + 1].k ? parts[++i].s : '';
      out += '<b>' + esc(num + name) + '</b>';
    }
    return out;
  }
  function spiral(cx, cy, r) {
    let d = '';
    for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * 2.6 * Math.PI * 2 - Math.PI / 2, rr = r * (1 - t * 0.88); d += (i ? ' L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1); }
    return d;
  }
  function pans(tins) { // drawn to scale, in inches, on a 300 by 150 canvas
    const gap = 1.2, total = tins.reduce((s, t) => s + t.w, 0) + gap * (tins.length - 1), k = Math.min(288 / total, 132 / Math.max(...tins.map(t => t.h)));
    let x = (300 - total * k) / 2, out = '';
    for (const t of tins) {
      const w = t.w * k, h = t.h * k, y = (150 - h) / 2, box = `x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="7"`;
      out += `<rect class="flesh" ${box}/><rect class="stroke" ${box}/>`;
      const cols = Math.max(1, Math.round(Math.sqrt(t.n * w / h))), rows = Math.ceil(t.n / cols), cw = w / cols, ch = h / rows, r = Math.min(cw, ch) * 0.36;
      for (let i = 0; i < t.n; i++) {
        const row = Math.floor(i / cols), inRow = Math.min(cols, t.n - row * cols), cx = x + (cols - inRow) * cw / 2 + (i % cols + 0.5) * cw, cy = y + (row + 0.5) * ch, at = `cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"`;
        out += `<circle ${at} fill="var(--orange)"/><circle class="thin" ${at}/>` + (r > 7 ? `<path d="${spiral(cx, cy, r * 0.78)}" fill="none" stroke="var(--ink)" stroke-width="0.9" stroke-linecap="round" opacity=".55"/>` : '');
      }
      x += w + gap * k;
    }
    return out;
  }

  function open(host, api) {
    const root = host.attachShadow({ mode: 'open' }), $ = id => root.getElementById(id);
    root.innerHTML = `<style>${CSS}</style>${PAGE}`;
    let r, flash;
    function draw() {
      const n = api.n(), c = R.scale(r, n, api.mode()), done = api.ticks();
      if ($('count').textContent !== String(n)) { $('count').textContent = n; $('count').classList.add('flash'); clearTimeout(flash); flash = setTimeout(() => $('count').classList.remove('flash'), 260); }
      $('unit').textContent = n === 1 ? r.yield.one : r.yield.many; $('slider').value = n; $('slider').setAttribute('aria-valuetext', n + ' ' + r.yield.many);
      for (const b of $('presets').children) b.setAttribute('aria-pressed', String(+b.dataset.n === n));
      for (const b of root.querySelectorAll('[data-u]')) b.setAttribute('aria-pressed', String(b.dataset.u === c.mode));
      $('kicker').textContent = R.join(R.text(r.kicker || '', c));
      $('panArt').innerHTML = pans(c.tins); $('panNote').textContent = 'fits ' + R.panText(c);
      $('groups').innerHTML = c.groups.map(({ g, items, total }) => `<div class="group"><div class="group-head">${g.icon ? use(g.icon, 22, 22) : ''}<h3>${esc(g.name)}</h3><div class="group-end">${g.hint ? `<span class="group-sum swap">${esc(g.hint)}</span>` : ''}${total ? `<span class="group-sum">${esc(total)} total</span>` : ''}</div></div><ul class="ing">${items.map(o => {
        const g1 = o.heavy, v = o.vol, both = !o.it.gPer && (g1 || v), gs = both && c.mode !== 'cup' || !v ? g1 : '', vs = both && c.mode !== 'g' || !g1 ? v : '';
        const amt = !both ? esc(o.a) : (gs ? `<span class="g">${esc(gs)}</span>` : '') + (gs && vs ? '<span class="sep">/</span>' : '') + (vs ? `<span class="v">${esc(vs)}</span>` : '');
        return `<li class="row${done[o.it.id] ? ' done' : ''}"><input type="checkbox" id="c-${esc(o.it.id)}" data-id="${esc(o.it.id)}"${done[o.it.id] ? ' checked' : ''}><label class="nm" for="c-${esc(o.it.id)}">${esc(o.it.name)}${o.it.opt ? '<span class="tag">optional</span>' : ''}${o.note ? `<small>${esc(o.note)}</small>` : ''}</label><div class="amt">${amt}</div></li>`;
      }).join('')}</ul></div>`).join('');
      $('method').innerHTML = r.steps.map(s => {
        const lines = [[]];
        for (const p of R.text(s.text, c)) p.s.split('\n').forEach((bit, i) => { if (i) lines.push([]); if (bit) lines[lines.length - 1].push({ ...p, s: bit }); });
        return `<li><div><p class="st">${esc(s.title)}</p><p class="sc">${bold(lines[0])}</p>${lines.length > 1 ? `<ul class="logs">${lines.slice(1).map(l => `<li>${bold(l)}</li>`).join('')}</ul>` : ''}${s.time ? `<span class="time">${esc(R.join(R.text(s.time, c)))}</span>` : ''}</div></li>`;
      }).join('');
      $('notes').hidden = !(r.tips || []).length;
      $('tips').innerHTML = (r.tips || []).map(t => `<p>${t.split('**').map((bit, i) => i % 2 ? `<b>${esc(bit)}</b>` : bold(R.text(bit, c))).join('')}</p>`).join('');
    }
    function update(next) {
      r = next; const s = R.span(r), [first, ...rest] = r.title.split(' ');
      $('title').innerHTML = rest.length ? `${esc(first)}<br><span class="l2">${esc(rest.join(' '))}</span>` : esc(first);
      const src = $('source'); src.hidden = !r.source; if (r.source) src.lastElementChild.innerHTML = '<span class="bit">Adapted from ' + (r.source.url ? `<a href="${esc(r.source.url)}" target="_blank" rel="noopener">${esc(r.source.name)}</a>` : esc(r.source.name)) + (r.source.after ? `,</span> <span class="bit">${esc(r.source.after)}.</span>` : '.</span>');
      Object.assign($('slider'), { min: s.min, max: s.max, step: s.step });
      $('presets').innerHTML = (r.presets || []).map(v => `<button class="chip" type="button" data-n="${v}">${v}</button>`).join('');
      draw();
    }
    const set = n => { api.setN(n); draw(); };
    $('slider').oninput = e => set(+e.target.value); $('minus').onclick = () => set(api.n() - 1); $('plus').onclick = () => set(api.n() + 1);
    $('presets').onclick = e => { if (e.target.dataset.n) set(+e.target.dataset.n); };
    for (const b of root.querySelectorAll('[data-u]')) b.onclick = () => { api.setMode(b.dataset.u); draw(); };
    $('groups').onchange = e => { api.tick(e.target.dataset.id, e.target.checked); e.target.closest('.row').classList.toggle('done', e.target.checked); };
    $('shop').onclick = () => { const l = api.shop(); $('listHead').textContent = l.head; $('listRows').innerHTML = l.rows.map(x => `<li><span>${esc(x.name)}</span><b>${esc(x.amount)}</b></li>`).join(''); $('list').showModal(); $('copy').onclick = async () => { $('copy').textContent = await api.copy(l.text) ? 'copied' : 'select the list to copy it'; setTimeout(() => $('copy').textContent = 'copy', 2000); }; };
    $('shut').onclick = () => $('list').close(); $('list').onclick = e => { if (e.target === $('list')) $('list').close(); };
    new ResizeObserver(() => { // one line if the window has room for it, otherwise one phrase per line
      const src = $('source'), [a, b] = src.querySelectorAll('.bit'); src.classList.remove('stack'); if (b) src.classList.toggle('stack', b.offsetTop > a.offsetTop + 4);
    }).observe(root.querySelector('.head-grid'));
    return { update };
  }
  (self.Worlds = self.Worlds || {})['paper-garden'] = { fonts: FONTS, ground: '#FBF8F0', open };
})();
