// Runs before every deploy, and by hand with: node build.js
// Stops the deploy if a recipe file is broken, so a typo never reaches the live site.
const fs = require('fs'), path = require('path'), site = path.join(__dirname, 'site');
const R = (() => { const box = {}; new Function('self', fs.readFileSync(path.join(site, 'js/recipe.js'), 'utf8'))(box); return box.R; })();
const bad = [], read = f => JSON.parse(fs.readFileSync(path.join(site, 'recipes', f), 'utf8'));

let ids = [];
try { ids = read('index.json'); } catch (e) { bad.push(`recipes/index.json: ${e.message}`); }
for (const f of fs.readdirSync(path.join(site, 'recipes'))) if (f !== 'index.json' && !ids.includes(f.replace(/\.json$/, ''))) console.log(`note: recipes/${f} isn't in index.json, so it won't show on the site`);

for (const id of ids) {
  const say = m => bad.push(`recipes/${id}.json: ${m}`); let r;
  if (!/^[a-z0-9-]+$/.test(id)) { say('use lowercase letters, numbers and dashes in the file name'); continue; }
  try { r = R.tidy({ ...read(id + '.json'), id }); } catch (e) { say(e.message); continue; }
  if (!r) { say('needs a title, and ingredients or steps'); continue; }
  if (r.world && !fs.existsSync(path.join(site, 'worlds', r.world + '.js'))) say(`there is no worlds/${r.world}.js`);
  const s = R.span(r), seen = new Set();
  for (const n of [s.min, r.yield.n, r.start || r.yield.n, s.max]) for (const mode of ['both', 'g', 'cup']) {
    const c = R.scale(r, n, mode), all = [['kicker', r.kicker || ''], ...r.steps.flatMap((p, i) => [[`step ${i + 1}`, p.text], [`step ${i + 1} time`, p.time]]), ...(r.tips || []).map((t, i) => [`note ${i + 1}`, t]), ...r.groups.flatMap(g => g.items.map(x => [x.name, x.note || '']))];
    for (const [where, src] of all) { const m = R.join(R.text(src, c)).match(/\{[^}]*\}?|NaN|undefined/); if (m && !seen.has(where)) { seen.add(where); say(`${where} has something that doesn't match an ingredient: ${m[0]}`); } }
  }
}
const mail = fs.readFileSync(path.join(site, 'js/app.js'), 'utf8').match(/const EMAIL = \['([^']*)', '([^']*)'\]/);
if (!mail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail[1] + '@' + mail[2])) bad.push('js/app.js: EMAIL at the top needs both halves of your address');
if (bad.length) { console.error('\nNot ready to deploy:\n- ' + bad.join('\n- ')); process.exit(1); }

// Link previews need the picture's full address. It comes from the domain in wrangler.jsonc, or from SITE_URL until there is one.
// This only runs on Cloudflare or when SITE_URL is set, so building on your own computer never changes index.html.
if (process.env.WORKERS_CI || process.env.SITE_URL) {
  const settings = fs.readFileSync(path.join(__dirname, 'wrangler.jsonc'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  const domain = (settings.match(/"pattern"\s*:\s*"([^"]+)"/) || [])[1];
  const live = (domain || process.env.SITE_URL || '').trim().replace(/^https?:\/\//, '').replace(/[/*]+$/, '');
  if (live) {
    const f = path.join(site, 'index.html');
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(property="og:image" content=")[^"]*/, `$1https://${live}/img/share.png`));
    console.log(`link previews use https://${live}/`);
  } else console.log("note: shared links won't show a picture yet. Add the SITE_URL build variable. CLOUDFLARE.md has the steps.");
}
console.log(`${ids.length} recipe${ids.length === 1 ? '' : 's'} checked, ready to deploy`);
