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
for (const match of html.matchAll(/data-(?:t|label|placeholder)="([^"]+)"/g)) {
  assert.ok(strings['portal.' + match[1]], match[1]);
}
for (const match of read('portal/app.js').matchAll(/\bt\('([^']+)'\)/g)) {
  assert.ok(strings['portal.' + match[1]], match[1]);
}
const codes = new Set(JSON.parse(read('catalog/categories.json')).categories.map(c => c.code));
for (const game of JSON.parse(read('catalog/games.json')).games) {
  if (game.titleKey) assert.ok(strings[game.titleKey]);
  if (game.summaryKey) assert.ok(strings[game.summaryKey]);
  for (const code of game.categories) assert.ok(codes.has(code));
}
console.log('Language negotiation, search and portal key checks passed.');
