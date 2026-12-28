const SITE_NAMES = { ko: '꽁보다 모터스포츠', en: 'Kongboda Motorsports' };

const PAGES = {
  '/': {
    ko: ['F1 · WEC 차 비교와 레이스 전략', 'F1·WEC 랩타임, 셋업, 하이퍼카 BoP를 실제 랩으로 보정한 물리 모델로 계산하고 FIA 문서와 공식 타이밍을 근거로 보여 줍니다.'],
    en: ['F1 & WEC car comparisons and race strategy', 'F1 and WEC lap times, set-ups and Hypercar BoP, calculated with a physics model calibrated on real laps and backed by FIA documents and official timing.'],
  },
  '/about': {
    ko: ['꽁보다 소개', '레이스 기록을 이해하는 수고를 덜어주는 꽁보다 모터스포츠를 소개합니다. 공식 주최 기관과 구분되는 독립 분석 서비스입니다.'],
    en: ['About Kongboda', 'Meet Kongboda, an independent service that helps explain race records and makes motorsport easier to understand.'],
  },
  '/guide': {
    ko: ['이용 방법', '꽁보다를 AI에 연결하고 첫 질문을 시작하세요. MCP 연결 순서, 분석 카드 읽는 법과 연결 오류 해결 방법을 안내합니다.'],
    en: ['How to use', 'Connect Kongboda to your AI and ask your first question. Follow setup steps, learn to read analysis cards and troubleshoot connection problems.'],
  },
  '/resources': {
    ko: ['유용한 사이트', 'FIA 문서와 공식 타이밍 기록, 모터스포츠 전문 매체와 공학 자료를 찾아보세요. 공식 기록과 보도를 구분해 안내합니다.'],
    en: ['Useful websites', 'Find official FIA documents, timing records, motorsport reporting and engineering resources, with official records distinguished from reporting.'],
  },
  '/garage': {ko:['차 설계와 고스트 레이스','직접 설계한 차로 세 서킷에서 경쟁합니다.'],en:['Garage','Design a car and race on three circuits.']},
  '/grand-prix': {ko:['나만의 가상 그랑프리','역대 F1 차와 WEC 하이퍼카를 골라 같은 조건에서 고스트 레이스를 펼쳐 보세요.'],en:['Your virtual Grand Prix','Race F1 generations and WEC Hypercars under identical conditions.']},
  '/strategy': {ko:['StrategySim','F1 서킷별 타이어 조합과 피트 정차 시점을 비교합니다.'],en:['StrategySim','Compare F1 tyres and pit windows']},
  '/racing': {ko:['Racing','대회별 경기 일정과 결과, 챔피언십 순위를 확인하세요.'],en:['Racing','Calendars, results and standings']},
  '/story': {ko:['꽁보다의 분석 방식','꽁보다 모터스포츠의 이름과 분석 방식, 데이터 출처를 소개합니다.'],en:['How Kongboda works','How Kongboda uses racing models and published sources.']},
  '/simulation': {
    ko: ['랩 시뮬레이터', '물리 모델로 F1 차의 한 바퀴를 계산합니다. 트랙별 속도, 섹터 시간과 무게·출력·그립이 랩타임에 주는 영향을 확인하세요.'],
    en: ['Lap simulator', 'A physics model simulates one F1 lap. See speed, sector times and how weight, power and grip change the lap time on each track.'],
  },
  '/setup': {
    ko: ['셋업 시뮬레이터', 'F1과 하이퍼카(LMH·LMDh)의 서킷별 셋업 방향을 물리 시뮬레이션, 규정, 피렐리 처방과 기술 보도로 보여 줍니다.'],
    en: ['Setup simulator', 'Set-up direction per circuit for F1 and Hypercar (LMH/LMDh) from the physics simulation, the rules, Pirelli prescriptions and technical reporting.'],
  },
  '/bop': {
    ko: ['하이퍼카 BoP 시뮬레이터', '2026 WEC 하이퍼카 BoP는 비공개입니다. 알카멜 공식 타이밍의 모든 랩과 2024~2025 공개 BoP로 대회별 무게·출력·에너지를 추정합니다.'],
    en: ['Hypercar BoP simulator', 'The 2026 WEC Hypercar BoP is not published. Every Al Kamel lap and the 2024–2025 tables estimate weight, power and energy per event.'],
  },
  '/ai': {
    ko: ['꽁보다 인텔리전스', '쓰던 Claude·ChatGPT에 꽁보다를 연결하면 FIA 문서, 공식 타이밍, 랩 시뮬레이터로 근거를 찾아 답합니다.'],
    en: ['Kongboda Intelligence', 'Connect Kongboda to the Claude or ChatGPT you use, and it answers from FIA documents, official timing and the lap simulator.'],
  },
  '/privacy': {
    ko: ['개인정보 처리방침', '꽁보다가 로그인 때 저장하는 정보와 쿠키, 삭제 방법을 안내합니다.'],
    en: ['Privacy notice', 'What Kongboda stores when you sign in, which cookies it uses, and how to delete your data.'],
  },
  '/account': {
    ko: ['계정', '꽁보다 계정에 로그인하고 연결 정보를 확인하세요.'],
    en: ['Account', 'Sign in to your Kongboda account and review your connections.'],
    private: true,
  },
};

const SERIES = {
  f1: ['Formula 1', 'live'],
  wec: ['FIA WEC', 'live'],
  imsa: ['IMSA', 'post'],
  'formula-e': ['Formula E', 'post'],
  nls: ['NLS', 'post'],
  lemanscup: ['Michelin Le Mans Cup', 'post'],
  elms: ['European Le Mans Series', 'post'],
  alms: ['Asian Le Mans Series', 'post'],
  'gtwc-europe': ['GT World Challenge Europe', 'reference'],
  'gtwc-asia': ['GT World Challenge Asia', 'reference'],
  'gtwc-america': ['GT World Challenge America', 'reference'],
  'gtwc-australia': ['GT World Challenge Australia', 'reference'],
};

export const publicSitePaths = Object.freeze([
  '/', '/guide', '/resources', '/simulation', '/garage', '/grand-prix', '/strategy', '/racing', '/story', '/setup', '/bop', '/ai', '/privacy',
  ...Object.keys(SERIES).map(slug => `/championships/${slug}`),
]);

function escapeMarkup(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function siteOrigin(origin) {
  const url = new URL(origin);
  if (!['https:', 'http:'].includes(url.protocol)) throw new TypeError('Site origin must use HTTP or HTTPS.');
  return url.origin;
}

function normalizePath(pathname = '/') {
  const path = new URL(pathname, 'https://site.invalid').pathname;
  return path.length > 1 ? path.replace(/\/+$/, '') : '/';
}

export function metadataForPath(pathname, language = 'ko') {
  const path = normalizePath(pathname);
  const lang = language === 'en' ? 'en' : 'ko';
  const page = PAGES[path];
  if (page) {
    const [title, description] = page[lang];
    return { title: `${title} · ${SITE_NAMES[lang]}`, description, indexable: !page.private, path, language: lang };
  }
  const series = SERIES[path.replace(/^\/championships\//, '')];
  if (path.startsWith('/championships/') && series) {
    const [name, mode] = series;
    const description = lang === 'en'
      ? mode === 'live'
        ? `${name} calendar, official records and analysis. Live analysis is available only when the session and current collection are verified.`
        : mode === 'post'
          ? `Explore ${name} calendars, official standings and published records. Post-race analysis is supported; live timing collection is not provided.`
          : `Find ${name} calendars, circuit information and official reference links.`
      : mode === 'live'
        ? `${name} 일정과 공식 기록을 확인하세요. 실시간 분석은 해당 세션의 연결과 최신 데이터 수신이 확인된 경우에 제공됩니다.`
        : mode === 'post'
          ? `${name} 일정, 공식 순위와 공개 기록을 확인하세요. 사후 분석을 지원하며 실시간 타이밍 수집은 제공하지 않습니다.`
          : `${name} 일정, 서킷 정보와 공식 참고 링크를 확인하세요.`;
    return { title: `${name} · ${SITE_NAMES[lang]}`, description, indexable: true, path, language: lang };
  }
  return { title: SITE_NAMES[lang], description: PAGES['/'][lang][1], indexable: false, path, language: lang };
}

/** Apply after localization so translated text cannot alter canonical URLs or meta values. */
export function applySiteMetadata(html, { origin, pathname = '/', language, share, invalid } = {}) {
  const lang = language || (/<html\b[^>]*\blang\s*=\s*["']en(?:-[^"']*)?["']/i.test(html) ? 'en' : 'ko');
  const metadata = metadataForPath(pathname, lang);
  const canonical = `${siteOrigin(origin)}${metadata.path}`;
  const meta = (name, value, property = false) => `<meta ${property ? 'property' : 'name'}="${name}" content="${escapeMarkup(value)}">`;
  const image=share?.image ? siteOrigin(origin)+'/race-card.png?'+share.image : siteOrigin(origin)+'/assets/og'+(lang==='en'?'-en':'')+'.png';
  if(share?.title)metadata.title=share.title;
  if(share?.description)metadata.description=share.description;
  if(invalid||share?.challenge)metadata.indexable=false;
  const tags = [
    metadata.indexable ? '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':pathname==='/'?'WebSite':'WebPage',url:canonical,name:metadata.title,inLanguage:lang}).replaceAll('<','\\u003c')+'</script>' : '',
    meta('twitter:image',image),
    `<title>${escapeMarkup(metadata.title)}</title>`,
    meta('description', metadata.description),
    meta('robots', metadata.indexable ? 'index,follow' : 'noindex,follow'),
    `<link rel="canonical" href="${escapeMarkup(canonical)}">`,
    meta('og:type', 'website', true),
    meta('og:site_name', SITE_NAMES[metadata.language], true),
    meta('og:title', metadata.title, true),
    meta('og:description', metadata.description, true),
    meta('og:url', canonical+(share?.query?'?'+share.query:''), true),
    meta('og:locale', metadata.language === 'en' ? 'en_US' : 'ko_KR', true),
    meta('og:image', image, true),
    meta('og:image:width', '1200', true),
    meta('og:image:height', '630', true),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', metadata.title),
    meta('twitter:description', metadata.description),
  ].join('\n');
  return String(html).replace(/<head\b([^>]*)>([\s\S]*?)<\/head\s*>/i, (_, attributes, head) => {
    const cleaned = head
      .replace(/<title\b[^>]*>[\s\S]*?<\/title\s*>/gi, '')
      .replace(/<meta\b(?=[^>]*\b(?:name|property)\s*=\s*["'](?:description|robots|og:[^"']+|twitter:[^"']+)["'])[^>]*>/gi, '')
      .replace(/<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>/gi, '');
    return `<head${attributes}><meta charset="utf-8">${tags}\n${cleaned.replace(/<meta\s+charset=[^>]*>/i,'')}\n</head>`;
  });
}

export function createRobotsTxt(origin) {
  const base = siteOrigin(origin);
  return ['User-agent: *', 'Allow: /', 'Disallow: /account', 'Disallow: /display', 'Disallow: /auth/', 'Disallow: /api/', 'Disallow: /mcp', 'Disallow: /signin-with-chatgpt', 'Disallow: /signout-with-chatgpt', 'Disallow: /callback', `Sitemap: ${base}/sitemap.xml`, ''].join('\n');
}

export function createSitemapXml(origin, fullSite=true) {
  const base = siteOrigin(origin);
  const urls = publicSitePaths.filter(path=>path!=="/about"&&(fullSite||!(path==="/guide"||path.startsWith("/championships/")))).map(path => `  <url><loc>${escapeMarkup(`${base}${path}`)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
