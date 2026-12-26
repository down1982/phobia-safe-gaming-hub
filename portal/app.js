import { matchLanguage, normalize, readPreference, prefer } from './i18n.js';

const $ = selector => document.querySelector(selector);
const repo = 'https://github.com/down1982/phobia-safe-gaming-hub';
const root = new URL(import.meta.url).pathname.endsWith('/portal/app.js') ? '../' : './';
const localeCache = new Map();
let catalog, engines, languages, categories, current, english, strings, releaseDate, revision = 0;
const expanded = new Map();

async function json(file) {
  const response = await fetch(new URL(root + file, import.meta.url), {cache: 'no-cache'});
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function dictionary(tag) {
  if (!localeCache.has(tag)) {
    const path = ['en-US','zh-CN'].includes(tag) ? 'locales/' : 'locales/portal/';
    const data = await json(path + tag + '.json');
    if (!data['portal.title']) throw new Error(tag);
    localeCache.set(tag, data);
  }
  return localeCache.get(tag);
}

function t(key) {
  return strings?.['portal.' + key] || english?.['portal.' + key] || '';
}

function translate(container) {
  container.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  container.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.label)));
  container.querySelectorAll('[data-placeholder]').forEach(el => { el.placeholder = t(el.dataset.placeholder); });
  container.querySelectorAll('svg').forEach(el => el.setAttribute('aria-hidden','true'));
}

function browserTags() {
  return navigator.languages?.length ? navigator.languages : [navigator.language];
}

async function switchLanguage(choice, remember = false) {
  const id = ++revision;
  const tags = languages.map(l => l.tag);
  const selected = matchLanguage([choice, ...browserTags()], tags);
  let actual = selected, dict;
  try { dict = await dictionary(selected); }
  catch {
    if (!english && strings) {
      $('#notice').textContent = t('error');
      $('#notice').hidden = false;
      return;
    }
    dict = english;
    actual = 'en-US';
  }
  if (id !== revision) return;
  if (!dict) throw new Error('locales');
  current = languages.find(l => l.tag === actual);
  releaseDate = new Intl.DateTimeFormat(actual, {dateStyle:'medium', timeZone:'UTC'});
  strings = dict;
  if (remember) prefer(choice && actual === selected ? selected : null);
  document.documentElement.lang = actual;
  document.documentElement.dir = current.dir || 'ltr';
  document.title = t('brand') + ' · ' + t('initiative');
  $('meta[name="description"]').content = t('mission');
  $('meta[property="og:title"]').content = document.title;
  $('meta[property="og:description"]').content = t('mission');
  $('#notice').hidden = actual === selected;
  $('#langName').textContent = current.name;
  $('#langButton').title = t('language') + ' · ' + current.name;
  for (const link of document.querySelectorAll('[data-doc]')) {
    const suffix = actual.startsWith('zh') ? '.zh-CN.md' : '.md';
    link.href = repo + '/blob/main/' + link.dataset.doc + suffix;
    link.hreflang = actual.startsWith('zh') ? 'zh-CN' : 'en';
  }
  translate(document);
  $('#langButton').setAttribute('aria-label', $('#langButton').title);
  $('#motion').title = t($('#motion').dataset.label);
  for (const button of document.querySelectorAll('[data-mode]')) button.title = t(button.dataset.mode);
  renderEngines();
  updateCategories();
  renderGames();
  if (!$('nav').hidden) fitNavigation();
}

function updateCategories() {
  for (const menu of [$('#categories'), $('#wishCategory')]) {
    const value = menu.value;
    menu.replaceChildren();
    if (menu.id === 'categories') menu.add(new Option(t('all'), 'all'));
    for (const item of categories) menu.add(new Option(item.shortCode, item.code));
    if (value) menu.value = value;
  }
}

function gameTitle(game) {
  return strings[game.titleKey] || (current.tag.startsWith('zh') && game.titleZh) || game.titleEn;
}

function renderEngines() {
  const list = $('#engineList');
  list.replaceChildren();
  for (const engine of engines) {
    const row = $('#engine').content.firstElementChild.cloneNode(true);
    row.href = repo + '/tree/main/adapters/' + encodeURIComponent(engine.path);
    row.querySelector('bdi').textContent = engine.name;
    row.querySelector('small').textContent = engine.adapter;
    row.querySelector('.status').textContent = t(engine.status);
    row.classList.toggle('ready', engine.status === 'available');
    translate(row);
    list.append(row);
  }
}

// Fit the actual translated labels, including the system font and zoom.
// Measure only at setup, on a language change, or when the header resizes.
function fitNavigation() {
  const nav = $('nav');
  const narrow = matchMedia('(max-width: 960px)').matches;
  if (!narrow) nav.classList.remove('compact');
  nav.classList.toggle('compact', narrow || nav.scrollWidth > nav.clientWidth + 1);
}

function wireNavigation() {
  const button = $('#navButton');
  const menu = $('#navigation');
  const docs = $('#docs');
  const links = Array.from(menu.querySelectorAll('.section-link'));
  const sections = links.map(link => $(link.hash));
  let currentLink = menu.querySelector('[aria-current]');
  function markSection() {
    // Use a single reading line so a short catalog still has an active link.
    const line = Math.min(innerHeight * .35, 300);
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    let active = links[0];
    for (const [i,section] of sections.entries()) {
      if (section.getBoundingClientRect().top <= line) active = links[i];
    }
    // On tall monitors both sections can fit at once. Preserve the section
    // the visitor chose when the browser cannot scroll it up to the header.
    if (atEnd && (location.hash === '#engines' || sections[1].getBoundingClientRect().top < 0)) {
      active = links[2];
    }
    if (currentLink !== active) {
      currentLink?.removeAttribute('aria-current');
      active.setAttribute('aria-current', 'location');
      currentLink = active;
    }
  }
  document.addEventListener('scroll', markSection, {passive:true});
  window.addEventListener('hashchange', markSection);
  new ResizeObserver(markSection).observe($('#content'));
  markSection();
  function openMenu(show, focus = false) {
    if (!show) docs.open = false;
    if (menu.classList.contains('open') === show) return;
    menu.classList.toggle('open', show);
    button.setAttribute('aria-expanded', String(show));
    button.querySelector('use').setAttribute('href', show ? '#close' : '#menu');
    if (focus) (show ? menu.querySelector('a') : button).focus({preventScroll:true});
  }
  button.onclick = () => openMenu(!menu.classList.contains('open'), true);
  // Return focus to the menu button when the dialog closes on narrow screens.
  $('#navRequest').addEventListener('click', () => openMenu(false, true));
  document.addEventListener('click', event => {
    if (button.contains(event.target) || docs.querySelector('summary').contains(event.target)) return;
    openMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!docs.contains(event.target)) docs.open = false;
    if (!menu.contains(event.target) && !button.contains(event.target)) openMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (docs.open) {
      docs.open = false;
      docs.querySelector('summary').focus();
    } else if (menu.classList.contains('open')) openMenu(false, true);
  });
  fitNavigation();
  new ResizeObserver(() => {
    fitNavigation();
    if (!button.offsetWidth && menu.classList.contains('open')) openMenu(false);
    markSection();
  }).observe($('.head'));
  $('#browse').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== '#mods') history.pushState(null, '', '#mods');
    // Touch navigation should reveal the directory without opening a keyboard.
    const touch = event.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches;
    const directory = $('#mods');
    (touch ? directory : $('#query')).focus({preventScroll:true});
    directory.scrollIntoView({block:'start'});
  };
  // A deep link may have been followed before the localized content was visible.
  if (['#mods', '#engines', '#request'].includes(location.hash)) {
    $(location.hash).scrollIntoView({behavior:'instant'});
  }
}

function wireThemes() {
  const root = document.documentElement;
  const buttons = document.querySelectorAll('[data-mode]');
  const reflect = mode => {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item.dataset.mode === mode));
  };
  reflect(root.dataset.theme);
  for (const item of buttons) {
    item.onclick = () => {
      const mode = item.dataset.mode;
      root.dataset.theme = mode;
      reflect(mode);
      try {
        localStorage.setItem('psgh-theme',mode);
      } catch { /* Keep the selection in memory for the current page. */ }
    };
  }
}

function releaseUrl(game, version) {
  if (!game.repoUrl?.startsWith('https://github.com/') || !version) return '';
  return game.repoUrl + '/releases/tag/v' + encodeURIComponent(version);
}

function renderHistory(card, game) {
  const history = card.querySelector('.releases');
  const updated = card.querySelector('.updated');
  const latest = game.releases?.find(entry => entry.version === game.version);
  const setDate = (target, date) => {
    target.dateTime = date;
    target.textContent = releaseDate.format(new Date(date));
  };
  updated.closest('div').hidden = !latest;
  if (latest) setDate(updated, latest.date);
  for (const release of game.releases || []) {
    const href = releaseUrl(game, release.version);
    if (!href) continue;
    const item = $('#releaseRow').content.firstElementChild.cloneNode(true);
    item.querySelector('a').href = href;
    item.querySelector('bdi').textContent = 'v' + release.version;
    setDate(item.querySelector('time'), release.date);
    item.querySelector('span').textContent = strings[release.noteKey] || english?.[release.noteKey] || t('release');
    history.append(item);
  }
  card.querySelector('.history').hidden = !history.childElementCount;
}

function wirePanels(card, id) {
  const panels = [
    [card.querySelector('.guide'), card.querySelector('.instructions'), 'guide'],
    [card.querySelector('.history'), card.querySelector('.releases'), 'history']
  ];
  function reflect() {
    for (const [button, panel, name] of panels) {
      panel.hidden = expanded.get(id) !== name;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    }
  }
  for (const [button, panel, name] of panels) {
    panel.id = name + '-' + id;
    button.setAttribute('aria-controls', panel.id);
    button.onclick = () => {
      if (panel.hidden) expanded.set(id, name);
      else expanded.delete(id);
      reflect();
    };
  }
  reflect();
}

function renderGames() {
  const query = normalize($('#query').value);
  const category = $('#categories').value;
  $('.categories').classList.toggle('filtered', category !== 'all');
  const list = $('#results');
  list.replaceChildren();
  for (const game of catalog) {
    if (category !== 'all' && !game.categories.includes(category)) continue;
    const names = [gameTitle(game),game.id,game.titleEn,game.titleZh,game.engineShort,game.loader,
      game.version,...(game.aliases || []),...game.categories];
    if (query && !names.some(name => normalize(name).includes(query))) continue;
    const card = $('#game').content.firstElementChild.cloneNode(true);
    translate(card);
    const el = key => card.querySelector(key);
    el('h3').id = 'game-' + game.id;
    card.setAttribute('aria-labelledby', el('h3').id);
    el('h3 bdi').textContent = gameTitle(game);
    el('.version bdi').textContent = 'v' + game.version;
    el('.version').setAttribute('aria-label', t('release') + ' · v' + game.version);
    el('.verified').hidden = game.status !== 'verified';
    el('.summary').textContent = strings[game.summaryKey] || english?.[game.summaryKey] || '';
    for (const [key, value] of [['platform',game.platform], ['loader-name',game.loader]]) {
      el('.' + key).hidden = !value;
      el('.' + key).textContent = value || '';
    }
    el('.code').textContent = game.categories.map(id => categories.find(c => c.code === id)?.shortCode || id).join(' · ');
    for (const [key, href] of Object.entries({zip:game.standaloneUrl, fomod:game.fomodUrl,
      source:game.repoUrl, release:releaseUrl(game, game.version)})) {
      const link = el('.' + key);
      if (!href || !href.startsWith('https://github.com/')) { link.hidden = true; continue; }
      link.href = href;
    }
    el('.release').title = t('release');
    renderHistory(card, game);
    for (const step of card.querySelectorAll('[data-step]')) {
      const key = game.guideKeys?.[step.dataset.step];
      step.textContent = strings[key] || english?.[key] || '';
      step.hidden = !step.textContent;
    }
    for (const method of card.querySelectorAll('.methods > div')) {
      method.hidden = method.querySelector('p').hidden;
    }
    el('.methods').hidden = !el('.methods > div:not([hidden])');
    el('.summary').hidden = !el('.summary').textContent;
    el('.guide').hidden = !el('[data-step]:not([hidden])');
    el('.zip').title = t('manual');
    el('.fomod').title = t('manager');
    wirePanels(card, game.id);
    list.append(card);
  }
  $('#empty').hidden = list.childElementCount > 0;
}

function showLanguages() {
  const dialog = $('#languages');
  $('#find').value = '';
  let localNames;
  try { localNames = new Intl.DisplayNames(current.tag, {type:'language'}); } catch {}
  const rows = languages.map(l => ({...l, local: localNames?.of(l.tag) || l.english}));
  const collator = new Intl.Collator(current.tag);
  rows.sort((a,b) => Number(b.tag === current.tag) - Number(a.tag === current.tag) ||
    collator.compare(a.local, b.local));
  function filter() {
    const query = normalize($('#find').value);
    const choices = $('#choices');
    choices.replaceChildren();
    for (const info of rows) {
      if (query && ![info.tag,info.name,info.local,info.english].some(v => normalize(v).includes(query))) continue;
      const button = document.createElement('button'), names = document.createElement('span');
      button.lang = info.tag;
      button.title = info.english;
      button.dataset.lang = info.tag;
      button.setAttribute('aria-pressed', String(info.tag === current.tag));
      const native = document.createElement('bdi');
      native.textContent = info.name;
      names.append(native);
      if (info.local !== info.name) {
        const other = document.createElement('small');
        other.textContent = info.local;
        other.lang = current.tag;
        names.append(other);
      }
      button.append(names);
      if (info.tag === current.tag) {
        const mark = document.createElement('span');
        mark.textContent = '✓';
        mark.setAttribute('aria-hidden','true');
        button.append(mark);
      }
      button.onclick = () => { dialog.close(); switchLanguage(info.tag, true); };
      choices.append(button);
    }
    choices.scrollTop = 0;
    $('#none').hidden = choices.childElementCount > 0;
  }
  $('#find').oninput = filter;
  $('#find').onkeydown = event => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      dialog.close();
    }
  };
  filter();
  dialog.showModal();
  $('#find').focus();
}

function showRequest() {
  const game = $('#wishGame');
  if (!game.value.trim() || game.value === game.dataset.prefill) {
    game.value = $('#query').value.trim().slice(0,100);
    game.dataset.prefill = game.value;
  }
  if ($('#categories').value !== 'all') $('#wishCategory').value = $('#categories').value;
  $('#validation').hidden = true;
  game.removeAttribute('aria-invalid');
  $('#wish').showModal();
  game.focus();
}

function submit(event) {
  event.preventDefault();
  const input = $('#wishGame'), game = input.value.trim();
  if (!game) {
    input.setAttribute('aria-invalid','true');
    $('#validation').hidden = false;
    input.focus();
    return;
  }
  const category = $('#wishCategory').value;
  const params = new URLSearchParams({
    template:'game_wish.yml', title: t('request') + ' · ' + game + ' (' + category + ')',
    game, category, notes:$('#wishNotes').value.trim()
  });
  window.open(repo + '/issues/new?' + params, '_blank', 'noopener,noreferrer');
  $('#wish').close();
}

function wire() {
  wireNavigation();
  wireThemes();
  $('#query').oninput = renderGames;
  $('#categories').onchange = renderGames;
  $('#clear').onclick = () => {
    $('#categories').value = 'all';
    $('#query').value = '';
    renderGames();
    $('#query').focus();
  };
  $('#langButton').onclick = showLanguages;
  $('#auto').onclick = () => { $('#languages').close(); switchLanguage(null,true); };
  document.querySelectorAll('.request').forEach(button => { button.onclick = showRequest; });
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelectorAll('.close').forEach(button => { button.onclick = () => dialog.close(); });
    dialog.onclick = e => {
      const rect = dialog.getBoundingClientRect();
      if (e.target === dialog && (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom)) dialog.close();
    };
  });
  $('#wishForm').onsubmit = submit;
  $('#wishGame').oninput = () => { $('#validation').hidden = true; $('#wishGame').removeAttribute('aria-invalid'); };
}

async function init() {
  $('#retry').onclick = () => location.reload();
  $('nav').hidden = true;
  try {
    const [fallback, available, cats, games] = await Promise.allSettled([
      dictionary('en-US'), json('catalog/languages.json'), json('catalog/categories.json'), json('catalog/games.json')
    ]);
    english = fallback.value;
    if (!available.value) throw new Error('catalog/languages.json');
    languages = available.value;
    categories = cats.value?.categories || [];
    catalog = games.value?.games || [];
    engines = games.value?.engines || [];
    const requested = new URLSearchParams(location.search).get('lang');
    await switchLanguage(requested || readPreference());
    if (!categories.length || !games.value) throw new Error('catalog');
    $('nav').hidden = false;
    $('#content').hidden = false;
    $('#loading').hidden = true;
    wire();
    import('./optics.js?v=20261226g').then(({drawOptics}) => drawOptics($('#optics'), $('#motion'), t))
      .catch(() => { /* The navigation and downloads work without the illustration. */ });
  } catch (error) {
    console.error(error);
    $('#fault').hidden = false;
  } finally { $('#loading').hidden = true; }
}

init();
