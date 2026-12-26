const aliases = { en: 'en-US', no: 'nb', tl: 'fil', iw: 'he', in: 'id', ji: 'yi' };

// Only resolve tags from the published manifest. Never turn a URL parameter into a path.
export function matchLanguage(requested, supported) {
  const known = new Map(supported.map(tag => [tag.toLowerCase(), tag]));
  for (const value of requested) {
    if (!value) continue;
    let locale;
    try { locale = new Intl.Locale(value.replaceAll('_', '-')); } catch { continue; }
    const exact = known.get(locale.baseName.toLowerCase());
    if (exact) return exact;
    const {language: code, region, script} = locale;
    let tag = aliases[code] || code;
    if (code === 'zh') {
      tag = script === 'Hant' || (!script && ['TW', 'HK', 'MO'].includes(region)) ? 'zh-TW' : 'zh-CN';
    } else if (code === 'pt') {
      tag = !region || region === 'BR' ? 'pt-BR' : 'pt-PT';
    } else if (code === 'es' && region && !['ES', 'GQ'].includes(region)) {
      tag = 'es-419';
    }
    const match = known.get(tag.toLowerCase()) || known.get(code);
    if (match) return match;
  }
  return 'en-US';
}

export function normalize(value) {
  return String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[\s_\-().（）]/g, '');
}

export function readPreference() {
  try { return localStorage.getItem('psgh-lang'); } catch { return null; }
}

export function prefer(tag) {
  try {
    if (tag) localStorage.setItem('psgh-lang', tag);
    else localStorage.removeItem('psgh-lang');
  } catch { /* Storage may be disabled. The language URL still works. */ }
  const url = new URL(location.href);
  if (tag) url.searchParams.set('lang', tag);
  else url.searchParams.delete('lang');
  history.replaceState(null, '', url);
}
