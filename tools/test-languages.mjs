import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchLanguage,normalize} from '../portal/i18n.js';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const locales = JSON.parse(read('catalog/languages.json'));
const tags = locales.map(l => l.tag);

for (const tag of tags) {
  assert.equal(Intl.getCanonicalLocales(tag)[0], tag);
  assert.equal(matchLanguage([tag], tags), tag);
}
for (const [requested, tag] of [
  ['zh-Hans-US','zh-CN'], ['zh_HK','zh-TW'], ['zh-Hant','zh-TW'], ['zh-MO','zh-TW'],
  ['es-MX','es-419'], ['es-ES','es'], ['pt','pt-BR'], ['pt-AO','pt-PT'],
  ['he-IL','he'], ['ja-JP','ja'], ['en-AU','en-US'], ['no-NO','nb'], ['tl-PH','fil']
]) assert.equal(matchLanguage([requested],tags),tag);
assert.equal(matchLanguage(['../invalid','xx','ko-KR'],tags),'ko');
assert.equal(matchLanguage(['../../other'],tags),'en-US');
assert.equal(normalize('For The King'),'fortheking');
assert.equal(normalize('français'),'francais');

const strings = JSON.parse(read('locales/en-US.json'));
const html = read('portal/index.html');
const assets = [...html.matchAll(/(?:src|href)="\.\/(?:app\.js|optics\.js|styles\.css)\?v=([^"]+)"/g)];
assert.equal(assets.length,3);
assert.equal(new Set(assets.map(asset => asset[1])).size,1);
assert.ok(read('portal/app.js').includes("import('./optics.js?v=" + assets[0][1] + "')"));
assert.match(html, /id="optics" class="visual"/);
assert.match(read('portal/optics.js'), /prefers-reduced-motion/);
assert.match(html,/<html [^>]*data-theme="dark"/);
assert.ok(html.includes('<title>' + strings['portal.brand'] + ' · ' + strings['portal.initiative'] + '</title>'));
assert.ok(html.includes('name="description" content="' + strings['portal.mission'] + '"'));
assert.ok(html.includes('property="og:description" content="' + strings['portal.mission'] + '"'));
assert.ok(html.includes('<h1>' + strings['portal.headline'] + '</h1>'));
assert.ok(html.includes('<p>' + strings['portal.mission'] + '</p>'));
for (const match of html.matchAll(/data-(?:t|label|placeholder)="([^"]+)"/g)) {
  assert.ok(strings['portal.' + match[1]], match[1]);
}
for (const match of read('portal/app.js').matchAll(/\bt\('([^']+)'\)/g)) {
  assert.ok(strings['portal.' + match[1]], match[1]);
}
const codes = new Set(JSON.parse(read('catalog/categories.json')).categories.map(c => c.code));
const {games, engines} = JSON.parse(read('catalog/games.json'));
const steps = new Set(Array.from(html.matchAll(/data-step="([^"]+)"/g), match => match[1]));
const hero = html.match(/<section class="hero"[^>]*>([\s\S]*?)<\/section>/)?.[1];
assert.ok(hero, 'The homepage needs a project introduction');
assert.ok(hero.includes('data-t="mission"') && hero.includes('data-t="browse"'));
assert.match(hero, /<a id="browse" href="#mods">/);
assert.ok(html.indexOf('id="mods"') > html.indexOf('id="scene"'));
assert.match(html, /<button id="navRequest"[^>]*aria-haspopup="dialog"[^>]*data-t="request"/);
assert.doesNotMatch(hero, /data-t="request"/);
assert.match(html, /id="footerContribute"[^>]*data-t="volunteer"/);
assert.match(hero,/<button id="motion"[^>]*aria-controls="scene"/);
for (const [,name] of html.matchAll(/data-doc="([A-Z]+)"/g)) {
  for (const suffix of ['.md','.zh-CN.md']) assert.ok(read(name + suffix).trim());
}
const navigation = html.match(/<nav [^>]*>([\s\S]*?)<\/nav>/)?.[1];
for (const key of ['overview','games','developers','docs']) {
  assert.ok(navigation.includes('data-t="' + key + '"'), key);
}
for (const tag of tags) {
  const dir = ['en-US', 'zh-CN'].includes(tag) ? 'locales/' : 'locales/portal/';
  const dict = JSON.parse(read(dir + tag + '.json'));
  assert.ok(dict['portal.pauseMotion'] && dict['portal.playMotion'], tag);
  assert.notEqual(dict['portal.pauseMotion'], dict['portal.playMotion'], tag);
}
assert.doesNotMatch(hero, /data-t="game"|class="download|id="results"|<article/);
for (const id of ['mods','engines']) {
  assert.ok(html.includes('href="#' + id + '"'));
  assert.match(html, new RegExp('<section [^>]*id="' + id + '"[^>]*aria-labelledby='));
}
for (const id of ['system','light','dark']) {
  assert.ok(html.includes('data-mode="' + id + '" data-label="' + id + '"'));
}
for (const target of html.matchAll(/(?:href="#|aria-controls="|aria-labelledby=")([\w-]+)"/g)) {
  assert.ok(html.includes('id="' + target[1] + '"'), target[1]);
}
assert.equal(new Set(games.map(game => game.id)).size, games.length);
for (const game of games) {
  assert.ok(!hero.includes(game.titleEn), 'Keep individual titles in the directory');
  if (game.releases?.length) {
    assert.equal(game.releases[0].version, game.version, game.id);
    assert.equal(new Set(game.releases.map(entry => entry.version)).size, game.releases.length);
    let previous;
    for (const {version,date,noteKey} of game.releases) {
      assert.match(version, /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/);
      assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(new Date(date).toISOString().slice(0,10), date);
      assert.ok(!previous || previous >= date, 'Order releases newest first');
      assert.ok(noteKey.startsWith('portal.') && strings[noteKey], noteKey);
      previous = date;
    }
  }
  for (const [step,key] of Object.entries(game.guideKeys ?? {})) {
    assert.ok(steps.has(step), step);
    assert.ok(strings[key], key);
  }
  if (game.titleKey) assert.ok(strings[game.titleKey]);
  if (game.summaryKey) assert.ok(strings[game.summaryKey]);
  for (const code of game.categories) assert.ok(codes.has(code));
}
assert.equal(new Set(engines.map(engine => engine.path)).size, engines.length);
for (const engine of engines) {
  assert.match(engine.path, /^[a-z0-9-]+$/);
  assert.ok(read('adapters/' + engine.path + '/README.md').trim());
  assert.ok(['available', 'planned'].includes(engine.status));
  assert.ok(strings['portal.' + engine.status]);
}
console.log('Language, navigation, search, release history, game guide and engine roadmap checks passed.');
