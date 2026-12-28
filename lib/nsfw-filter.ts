/**
 * lib/nsfw-filter.ts
 * High-precision 18+ / Adult / Pornographic Content Detection Engine
 */

export const ADULT_DOMAINS_AND_TLDS = new Set([
  'pornhub.com', 'xvideos.com', 'xnxx.com', 'xhamster.com', 'chaturbate.com',
  'stripchat.com', 'onlyfans.com', 'fansly.com', 'redtube.com', 'youporn.com',
  'brazzers.com', 'eporner.com', 'spankbang.com', 'beeg.com', 'rule34.xxx',
  'rule34.paheal.net', 'hentaihaven.xxx', 'nhentai.net', 'hanime.tv',
  'tubegalore.com', 'livejasmin.com', 'cam4.com', 'bongacams.com',
  'camsoda.com', 'fapello.com', 'faphero.com', 'coomer.party', 'kemono.party'
]);

export const ADULT_SUBSTRINGS = [
  'pornhub', 'xvideo', 'xvideos', 'xnxx', 'xhamster', 'stripchat',
  'chaturbate', 'eporner', 'spankbang', 'youporn', 'redtube',
  'brazzers', 'tubegalore', 'livejasmin', 'fapello', 'faphero',
  'hentai', 'nhentai', 'hanime', 'erotica', 'camwhores',
  'rule34', 'onlyfans', 'fansly'
];

export const ADULT_TOKEN_KEYWORDS = [
  'porn', 'porno', 'xxx', 'sexxx', 'hentai', 'erotic', 'erotica',
  'nsfw', 'nude', 'nudes', 'nudity', 'sex', 'sexy', 'sexo',
  'hardcore', 'jav', 'fap', 'fapping', 'cams', 'camgirl', 'camgirls',
  'masturbat', 'masturbation', 'boobs', 'pussy', 'dick', 'cock',
  'slut', 'sluts', 'threesome', 'gangbang', 'shemale', 'tranny',
  'blowjob', 'handjob', 'milf', 'creampie', 'cumshot', 'anal',
  'fetish', 'incest', 'bhabhi', 'bhabhiji', 'adult18', '18plus', '18+'
];

export interface NsfwCheckResult {
  isNsfw: boolean;
  matchedTerm?: string;
  reason?: string;
}

/**
 * Checks site URL, name, reason, and tags for adult / 18+ content
 */
export function checkNsfwContent(input: {
  url?: string;
  name?: string;
  reason?: string;
  tags?: string[];
}): NsfwCheckResult {
  const { url = '', name = '', reason = '', tags = [] } = input;

  // 1. Check URL Domain & Hostname
  if (url) {
    let hostname = '';
    let pathname = '';
    try {
      const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
      hostname = parsed.hostname.toLowerCase().replace(/^www\./, '');
      pathname = parsed.pathname.toLowerCase();
    } catch {
      hostname = url.toLowerCase();
    }

    // Direct domain match
    if (ADULT_DOMAINS_AND_TLDS.has(hostname)) {
      return {
        isNsfw: true,
        matchedTerm: hostname,
        reason: 'Known adult platform domain match.',
      };
    }

    // Adult TLD check
    if (/\.(xxx|porn|adult|sex|cam)$/i.test(hostname)) {
      return {
        isNsfw: true,
        matchedTerm: hostname.split('.').pop() || 'adult-tld',
        reason: 'Adult TLD (.xxx, .porn, .adult, .sex, .cam) detected.',
      };
    }

    // Substring match in domain or path
    for (const sub of ADULT_SUBSTRINGS) {
      if (hostname.includes(sub) || pathname.includes(`/${sub}`) || pathname.includes(`${sub}/`)) {
        return {
          isNsfw: true,
          matchedTerm: sub,
          reason: `Adult keyword "${sub}" identified in URL.`,
        };
      }
    }
  }

  // 2. Tokenized search in Site Name, Reason, and Tags
  const combinedText = `${name} ${reason} ${tags.join(' ')}`.toLowerCase();

  // Quick direct substring checks for explicit terms
  for (const sub of ADULT_SUBSTRINGS) {
    if (combinedText.includes(sub)) {
      return {
        isNsfw: true,
        matchedTerm: sub,
        reason: `Adult identifier "${sub}" found in submission details.`,
      };
    }
  }

  // Word-boundary token check
  // E.g., Matches "porn", "xxx", "sex", "hentai", but NOT "essex", "section", "sussex"
  const tokens = combinedText.split(/[\s,\-_./\\|!?:;()[\]{}'"`+]+/);
  const tokenSet = new Set(tokens.filter(Boolean));

  for (const kw of ADULT_TOKEN_KEYWORDS) {
    if (tokenSet.has(kw)) {
      return {
        isNsfw: true,
        matchedTerm: kw,
        reason: `Explicit 18+ keyword "${kw}" detected.`,
      };
    }

    // Also check for "18+" or "+18" or "adult"
    if (combinedText.includes('18+') || combinedText.includes('+18') || tokenSet.has('adult')) {
      return {
        isNsfw: true,
        matchedTerm: '18+',
        reason: '18+ Adult media indicator detected.',
      };
    }
  }

  return { isNsfw: false };
}
