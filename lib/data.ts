export interface Site {
  id: string;
  name: string;
  url: string;
  domain: string;
  category: string;
  regions: string[];
  tags: string[];
  isTrusted: boolean;
  isNew: boolean;
  isFeatured: boolean;
  isDownload?: boolean;
  isAdsFree?: boolean;
  description: string;
  faviconUrl?: string;   // auto-resolved at runtime by SiteIcon — no need to hardcode
  customLogo?: boolean;  // whether a custom wide logo was uploaded or flagged
  manualLogo?: boolean;  // true when admin manually uploaded/set logo (protected from auto-overwrite)
  iconStatus?: 'fetched' | 'missing' | 'failed' | 'default';
  iconSource?: string;   // e.g. 'manual', 'favicon-ico', 'html-meta', 'google', 'duckduckgo', 'icon-horse', 'default'
  iconUpdatedAt?: number;
  addedAt: number;
  order: number;         // manual ranking — lower shows first, scoped within its category
  isHidden?: boolean;    // hidden from public website while remaining manageable in admin panel
}

export interface Category {
  name: string;
  icon: string;
  description: string;
}

export const CATEGORIES: Category[] = [
  { name: 'Movies & Shows', icon: '🎬', description: 'Streaming sites for movies and TV.' },
  { name: 'Anime',          icon: '⛩️', description: 'Watch anime online legally and for free.' },
  { name: 'Manga',          icon: '📚', description: 'Read manga and comics online.' },
  { name: 'Live TV & Sports', icon: '📺', description: 'Live TV channels and sports streaming.' },
  { name: 'Paid',           icon: '💳', description: 'Premium paid streaming services.' },
  { name: 'Apps',           icon: '📱', description: 'Media players and streaming apps.' },
  { name: 'Games',          icon: '🎮', description: 'Free-to-play, indie, and PC/console gaming hubs.' },
];

export const REGIONS = [
  'Global', 'US', 'UK', 'CA', 'AU', 'IN',
  'DE', 'FR', 'JP', 'KR', 'MX', 'BR', 'IT', 'ES', 'NL', 'PL',
];

/** Simulated base online users per region — used for live fluctuation UI */
export const ONLINE_BASE: Record<string, number> = {
  US: 1847, IN: 1203, UK: 634, CA: 312, AU: 287,
  DE: 198,  BR: 176,  FR: 154, JP: 143, MX: 132,
  KR: 98,   IT: 87,   ES: 92,  NL: 71,  PL: 58,
};

export const REGION_FLAGS: Record<string, string> = {
  Global: '🌍', US: '🇺🇸', UK: '🇬🇧', CA: '🇨🇦', AU: '🇦🇺',
  IN: '🇮🇳', DE: '🇩🇪', FR: '🇫🇷', JP: '🇯🇵', KR: '🇰🇷',
  MX: '🇲🇽', BR: '🇧🇷', IT: '🇮🇹', ES: '🇪🇸', NL: '🇳🇱', PL: '🇵🇱',
};

export const SITES: Site[] = [
  {
    "id": "ms2vbpfemdoqp",
    "name": "MANGABALL",
    "url": "https://mangaball.net/",
    "domain": "mangaball.net",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Online manga reader offering organized chapter browsing, clean reading layouts, and regularly updated series.",
    "addedAt": 1785135062138,
    "order": 0,
    "faviconUrl": "/logos/mangaball_net.webp?v=opt1"
  },
  {
    "id": "ms2vfe5q5kuvu",
    "name": "Netflix",
    "url": "https://www.netflix.com/in/",
    "domain": "netflix.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Official global subscription streaming service featuring original series, blockbuster movies, documentaries, and anime in HD and 4K.",
    "addedAt": 1785135234158,
    "order": 0,
    "faviconUrl": "/logos/netflix_com.png?v=2"
  },
  {
    "id": "ms3befx4o6ahl",
    "name": "NET MIRROR",
    "url": "https://netmirror.gg/10/en-in",
    "domain": "netmirror.gg",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Cross-platform streaming app mirror providing quick access to movies, web series, and entertainment catalogs on mobile and TV.",
    "addedAt": 1785162063640,
    "order": 0,
    "faviconUrl": "/logos/netmirror_gg.png?v=nm_hd"
  },
  {
    "id": "mugrrf4v3f0o5",
    "name": "CINEVID",
    "url": "https://cinevid.st/",
    "domain": "cinevid.st",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured",
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": true,
    "description": "Featured live TV and sports streaming hub delivering quick access to channels, match schedules, and on-demand streams.",
    "faviconUrl": "/logos/cinevid_st.png?v=cv_2026_red",
    "addedAt": 1790329167967,
    "order": 0
  },
  {
    "id": "ms2twlltw6obx",
    "name": "YENIME",
    "url": "https://yenime.net/",
    "domain": "yenime.net",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Trusted anime streaming platform featuring fast episode playback, subbed and dubbed catalogs, and clean episode navigation.",
    "addedAt": 1785132677729,
    "order": 0,
    "faviconUrl": "/logos/yenime_net.png"
  },
  {
    "id": "myafdd9qovksy",
    "name": "RacoonTV",
    "url": "https://racoontv.amplify.app/",
    "domain": "racoontv.amplify.app",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured",
      "ads-free"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": true,
    "isDownload": false,
    "isAdsFree": true,
    "description": "",
    "faviconUrl": "/api/site-logo/1d53febacaa7fc87aa76368d04930027fda85c35d651bc6da2d44348c22ba5bd.webp",
    "customLogo": true,
    "manualLogo": true,
    "iconStatus": "fetched",
    "iconSource": "manual",
    "iconUpdatedAt": 1798652880334,
    "addedAt": 1798652689262,
    "order": 0
  },
  {
    "id": "ms2tiauj2jn35",
    "name": "CINEZO",
    "url": "https://cinezo.net/",
    "domain": "cinezo.net",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": true,
    "description": "Featured movie and TV show streaming platform with clean catalog browsing, trending picks, and quick episode switching.",
    "addedAt": 1785132010603,
    "order": 1,
    "faviconUrl": "/logos/cinezo_net.png",
    "customLogo": true,
    "isHidden": true
  },
  {
    "id": "ms2tg2e2jw8vg",
    "name": "ENMA",
    "url": "https://www.enma.lol/home",
    "domain": "enma.lol",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted",
      "featured"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": true,
    "description": "Featured anime streaming hub with sleek dark UI, trending seasonal simulcasts, sub/dub toggles, and quick episode switching.",
    "addedAt": 1785131906330,
    "order": 1,
    "faviconUrl": "/logos/enma_lol.png"
  },
  {
    "id": "ms2vc7tt9v0wk",
    "name": "COMICK",
    "url": "https://comick.dev/",
    "domain": "comick.dev",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Fast manga discovery and reading hub featuring multi-language chapters, series tracking, and genre-based browsing.",
    "addedAt": 1785135085985,
    "order": 1,
    "faviconUrl": "/logos/comick_dev.png?v=c1"
  },
  {
    "id": "ms2vg859bnjw5",
    "name": "Disney+ Hotstar",
    "url": "https://www.hotstar.com/in/home",
    "domain": "hotstar.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Official streaming platform for live cricket, sports, Indian entertainment, movies, originals, and Disney+ titles in one place.",
    "addedAt": 1785135273021,
    "order": 1,
    "faviconUrl": "/logos/hotstar_com.png?v=2"
  },
  {
    "id": "ms3bftq5u05bp",
    "name": "MOVIES BOX",
    "url": "https://www.moviesbox.com.co/home/",
    "domain": "moviesbox.com.co",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Entertainment streaming app offering organized movie and TV show libraries with playback support for mobile devices.",
    "addedAt": 1785162128189,
    "order": 1,
    "faviconUrl": "/logos/moviesbox_com_co.png?v=mb_hd"
  },
  {
    "id": "mu241sbzauh9x",
    "name": "fancode",
    "url": "https://www.fancode.com/",
    "domain": "fancode.com",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Watch on fancode.",
    "addedAt": 1789442814383,
    "order": 1,
    "faviconUrl": "/logos/fancode_com.png?v=fc1"
  },
  {
    "id": "muwsgwbjah7p8",
    "name": "ARROW TV",
    "url": "https://arrowtv.net/",
    "domain": "arrowtv.net",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": true,
    "description": "Featured movies and series discovery site featuring a fast dark interface, search filters, and curated watch categories.",
    "addedAt": 1791297815455,
    "order": 2,
    "faviconUrl": "/logos/arrowtv_net.png?v=bright_v2",
    "customLogo": true,
    "isHidden": true
  },
  {
    "id": "ms2v90v83veec",
    "name": "ONDEMAND",
    "url": "https://ondemand.st/",
    "domain": "ondemand.st",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Live TV and sports directory providing fast navigation to active broadcasts, replays, and on-demand entertainment channels.",
    "addedAt": 1785134936996,
    "order": 2,
    "faviconUrl": "/logos/ondemand_st.png?v=od_simple_v3"
  },
  {
    "id": "ms2vckb0mbtit",
    "name": "Q TOON",
    "url": "https://qtoon.org/",
    "domain": "qtoon.org",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Digital comics and webtoon reading platform with vertical-scroll chapters across romance, action, and fantasy titles.",
    "addedAt": 1785135102156,
    "order": 2,
    "faviconUrl": "/logos/qtoon_org.png?v=q1"
  },
  {
    "id": "ms2vhiq3gb07g",
    "name": "Max",
    "url": "https://www.hbomax.com/geo-availability/india?utm_source=facebook&utm_medium=paid-social&utm_id=fb%7C120250190127540496%7C120250961158360496%7C120251616249190496&utm_content=120251616249190496&utm_term=120250961158360496&utm_campaign=120250190127540496&fbclid=PAZXh0bgNhZW0BMABhZGlkAas4e85sqIBzcnRjBmFwcF9pZA81NjcwNjczNDMzNTI0MjcAAafsfXCkyEl4FcZycGyBUnkFVj7iXciZ-B1yo4FfRdEWnfWpnKmcOpoY9UUcBg_aem_ll-4T2SohfzfkzGgGmV3ow%3Futm_campaign%3D120219700185430167&fbclid=PAcGRvZgJmZGlkFlCiQzGaqdjXf9Y1lyO7NwATd9GNHjVleHRuA2FlbQEwAGFkaWQBqzR0uZ50F3NydGMGYXBwX2lkDzEyNDAyNDU3NDI4NzQxNAABpyPYH6sylBRTI-W_mlr7SRYcVjWB41loEbSmtMTPlW2EeRiM8blm9N6aUD7g_aem_MU58id_RK_BLwagzXcqPJQ&utm_id=fb%7C120219700185430167%7C120219700190500167%7C120247472418060167&utm_medium=paid-social&utm_content=120247472418060167&utm_source=facebook&utm_term=120219700190500167",
    "domain": "hbomax.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": true,
    "description": "Official Warner Bros. Discovery streaming service featuring HBO originals, blockbuster films, DC titles, and curated TV series.",
    "addedAt": 1785135333387,
    "order": 2,
    "faviconUrl": "/logos/hbomax_com.png?v=2"
  },
  {
    "id": "ms3bgpagkryc3",
    "name": "PIKASHOWS",
    "url": "https://pikashowtv.in/",
    "domain": "pikashowtv.in",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Mobile entertainment app listing movies, series, and live TV categories with lightweight browsing and quick links.",
    "addedAt": 1785162169096,
    "order": 2,
    "faviconUrl": "/logos/pikashowtv_in.png?v=bright_v2"
  },
  {
    "id": "game-crazygames",
    "name": "CRAZYGAMES",
    "url": "https://www.crazygames.com/",
    "domain": "crazygames.com",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": true,
    "isFeatured": false,
    "description": "Instant-play browser games with thousands of free online single and multiplayer games.",
    "addedAt": 1789446376408,
    "order": 2,
    "faviconUrl": "https://www.google.com/s2/favicons?domain=crazygames.com&sz=128"
  },
  {
    "id": "mubg753c8ybm0",
    "name": "Animetsu",
    "url": "https://animetsu.site/",
    "domain": "animetsu.site",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Best ui fast site large library",
    "addedAt": 1790007415176,
    "order": 2,
    "faviconUrl": "/logos/animetsu_site.png?v=2"
  },
  {
    "id": "mxvya1b2gxu6d",
    "name": "MKVBase",
    "url": "https://mkvbase.site/",
    "domain": "mkvbase.site",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "download"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "isDownload": true,
    "isAdsFree": false,
    "description": "Movies and series download index organizing releases in multiple resolutions and file sizes for offline viewing.",
    "faviconUrl": "/logos/mkvbase-mxvya1.webp",
    "customLogo": true,
    "addedAt": 1797777453854,
    "order": 3,
    "iconStatus": "fetched",
    "iconSource": "local",
    "iconUpdatedAt": 1798218028881
  },
  {
    "id": "ms2v9t0be7pvn",
    "name": "TheStreamEast",
    "url": "https://thestreameast.top/",
    "domain": "thestreameast.top",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Popular live sports streaming index organizing football, basketball, UFC, and major match links in one simple schedule.",
    "addedAt": 1785134973467,
    "order": 3,
    "faviconUrl": "/logos/thestreameast_top.webp?v=se_cdn"
  },
  {
    "id": "ms2vd2dtgayp4",
    "name": "WEEB CENTRAL",
    "url": "https://weebcentral.com/",
    "domain": "weebcentral.com",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Modern manga reading site offering crisp high-resolution scans, quick chapter navigation, and updated series catalogs.",
    "addedAt": 1785135125585,
    "order": 3,
    "faviconUrl": "/logos/weebcentral_com.png?v=w1"
  },
  {
    "id": "ms2vhwcjijewa",
    "name": "Apple TV+",
    "url": "https://tv.apple.com/",
    "domain": "tv.apple.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": true,
    "description": "Official Apple subscription streaming service showcasing original dramas, comedies, documentaries, and films in 4K HDR.",
    "addedAt": 1785135351043,
    "order": 3,
    "faviconUrl": "/logos/tv_apple_com.png?v=2"
  },
  {
    "id": "ms3bhjd2e2rhk",
    "name": "PLAY TORRIO",
    "url": "https://playtorrio.pages.dev/",
    "domain": "playtorrio.pages.dev",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Unified desktop and web media app designed for browsing, organizing, and playing movies and series cleanly.",
    "addedAt": 1785162208070,
    "order": 3,
    "faviconUrl": "/logos/playtorrio_pages_dev.png?v=app_v1"
  },
  {
    "id": "mu27sdpt6xev3",
    "name": "ANKER GAMES",
    "url": "https://ankergames.net/",
    "domain": "ankergames.net",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Trusted PC games directory featuring organized indie and popular game listings, release details, and fast download links.",
    "addedAt": 1789449094001,
    "order": 3
  },
  {
    "id": "ms2uego1lxbmv",
    "name": "Anishows",
    "url": "https://anishows.org/",
    "domain": "anishows.org",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Clean anime discovery and streaming site organized by seasonal releases, genres, and trending series.",
    "addedAt": 1785133511137,
    "order": 3,
    "faviconUrl": "/logos/anishows_org.png"
  },
  {
    "id": "mwmarwx7r696r",
    "name": "VUMETO",
    "url": "https://vumeto.live/",
    "domain": "vumeto.live",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": true,
    "isFeatured": true,
    "description": "Stream movies, TV shows & anime in 4K with dual audio and clean experience.",
    "addedAt": 1795504000000,
    "order": 4,
    "faviconUrl": "/logos/vumeto_live.webp?v=4",
    "customLogo": true,
    "isHidden": true
  },
  {
    "id": "dl-fitgirl",
    "name": "FITGIRL REPACKS",
    "url": "https://fitgirl-repacks.site/",
    "domain": "fitgirl-repacks.site",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "The official, highly trusted source for ultra-compressed PC repack downloads and software.",
    "addedAt": 1789446376408,
    "order": 4,
    "faviconUrl": "/logos/fitgirl_repacks_site.png?v=2",
    "customLogo": true
  },
  {
    "id": "ms2vdkyd46dy0",
    "name": "KING OF SHOJO",
    "url": "https://kingofshojo.com/",
    "domain": "kingofshojo.com",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Curated manga reader specializing in shojo, josei, and romance titles with easy chapter discovery and browsing.",
    "addedAt": 1785135149653,
    "order": 4,
    "faviconUrl": "/logos/kingofshojo_com.png?v=k1"
  },
  {
    "id": "ms2vismwnjk7z",
    "name": "Prime Video",
    "url": "https://www.primevideo.com/",
    "domain": "primevideo.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": true,
    "description": "Official Amazon subscription streaming platform offering movies, Amazon Originals, TV series, and regional entertainment.",
    "addedAt": 1785135392888,
    "order": 4,
    "faviconUrl": "/logos/primevideo_com.png?v=2"
  },
  {
    "id": "ms3bi5mak9klp",
    "name": "YOU CINE",
    "url": "https://youcineapkpro.com/",
    "domain": "youcineapkpro.com",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Mobile streaming application featuring movies, series, and live channels with a clean interface for phones and TV boxes.",
    "addedAt": 1785162236914,
    "order": 4,
    "faviconUrl": "/logos/youcineapkpro_com.png?v=app_v1"
  },
  {
    "id": "ms2v4fhvkrqz1",
    "name": "KAA",
    "url": "https://kaa.lt/",
    "domain": "kaa.lt",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Minimal anime streaming interface focused on fast loading, subbed and dubbed episodes, and straightforward search.",
    "addedAt": 1785134722675,
    "order": 4,
    "faviconUrl": "/logos/kaa_lt.png"
  },
  {
    "id": "mw4y2ns07d3a6",
    "name": "BHOOM TV",
    "url": "https://bhoomtv.net/",
    "domain": "bhoomtv.me",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Bhoom TV offers smooth, high-quality live sports and TV streaming with fast loading speeds, minimal buffering, and reliable mirror links. It features a clean, user-friendly interface with no aggressive popups or misleading redirects, providing visitors with a seamless viewing experience.",
    "faviconUrl": "/logos/bhoom-tv-mw4y2n.webp?v=opt1",
    "customLogo": true,
    "addedAt": 1793967740640,
    "order": 4,
    "iconStatus": "fetched",
    "iconSource": "local",
    "iconUpdatedAt": 1798218028881
  },
  {
    "id": "mu5damms1vagj",
    "name": "THUGTV",
    "url": "https://thugtv.online/",
    "domain": "thugtv.online",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Online movie and TV series portal offering quick search, genre categories, and simple episode playback.",
    "addedAt": 1789639741972,
    "order": 5,
    "faviconUrl": "/logos/thugtv_online.png",
    "isHidden": true,
    "customLogo": true
  },
  {
    "id": "ms2va88dhq2dv",
    "name": "STMIFY",
    "url": "https://stmify.com/",
    "domain": "stmify.com",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Minimal live TV and sports streaming portal offering quick channel browsing and lightweight match access.",
    "addedAt": 1785134993197,
    "order": 5,
    "faviconUrl": "/logos/stmify_com.png?v=stm1"
  },
  {
    "id": "ms2vjb6mljbxo",
    "name": "Crunchyroll",
    "url": "https://sso.crunchyroll.com/login?return_url=%2Fauthorize%3Fclient_id%3Dnoaihdevm_6iyg0a8l0q%26redirect_uri%3Dhttps%253A%252F%252Fwww.crunchyroll.com%252Fcallback%26response_type%3Dcookie%26state%3D%252F",
    "domain": "sso.crunchyroll.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Official anime streaming platform offering simulcasts, classic series, movies, and subtitled or dubbed anime catalogs.",
    "addedAt": 1785135416926,
    "order": 5,
    "faviconUrl": "/logos/crunchyroll_com.png?v=cr_bold_hd"
  },
  {
    "id": "ms3b79g4er7kt",
    "name": "WEBTOON",
    "url": "https://www.webtoons.com/en/",
    "domain": "webtoons.com",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": true,
    "description": "Official digital comics and webtoon platform hosting thousands of creator-owned stories, manhwa, and serialized chapters.",
    "addedAt": 1785161728660,
    "order": 5,
    "faviconUrl": "/logos/webtoons_com.svg?v=wt1"
  },
  {
    "id": "ms3e0mfmzfjuo",
    "name": "ONSTREAM",
    "url": "https://onstreamapks.app/",
    "domain": "onstreamapks.app",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Lightweight Android and TV streaming app focused on fast browsing of movies and TV series with subtitle support.",
    "addedAt": 1785166457747,
    "order": 5,
    "faviconUrl": "/logos/onstreamapks_app.png?v=app_v1"
  },
  {
    "id": "ms2v1qsbnjn4f",
    "name": "ANIME TV",
    "url": "https://animetvplus.xyz/",
    "domain": "animetvplus.xyz",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Online anime streaming site featuring ongoing seasonal episodes, classic series, and genre-based discovery.",
    "addedAt": 1785134597340,
    "order": 5,
    "faviconUrl": "/logos/animetvplus_xyz.webp?v=hd4k"
  },
  {
    "id": "gmmwyt89t8yn2",
    "name": "GameBounty",
    "url": "https://gamebounty.st/",
    "domain": "gamebounty.st",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": true,
    "description": "Free pre-installed PC games with fast direct downloads and clean interface.",
    "addedAt": 1795773589676,
    "order": 5,
    "customLogo": false
  },
  {
    "id": "ms2tgj8utkoue",
    "name": "1TUBE",
    "url": "https://1tube.org/",
    "domain": "1tube.org",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Trusted movie and series streaming platform with clean browsing, trending rows, and responsive playback layouts.",
    "addedAt": 1785131928174,
    "order": 6,
    "faviconUrl": "/logos/1tube_org.webp?v=official_v1",
    "customLogo": true,
    "isHidden": true
  },
  {
    "id": "ms2vaqvfr5810",
    "name": "FAMELACK",
    "url": "https://famelack.com/",
    "domain": "famelack.com",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Global live TV discovery platform letting visitors browse international television channels sorted by country and category.",
    "addedAt": 1785135017355,
    "order": 6,
    "faviconUrl": "/logos/famelack_com.png?v=fl1"
  },
  {
    "id": "ms2vjqvwdhbhh",
    "name": "Peacock",
    "url": "https://www.peacocktv.com/unavailable",
    "domain": "peacocktv.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Official NBCUniversal streaming platform for hit TV series, movies, news, comedy specials, and live sports coverage.",
    "addedAt": 1785135437276,
    "order": 6,
    "faviconUrl": "/logos/peacocktv_com.png?v=pk_fit"
  },
  {
    "id": "mt1lk076av0z8",
    "name": "Manga reader",
    "url": "https://anireads.cc/",
    "domain": "anireads.cc",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Best ui least adds with a great reader experience and live tracking of manga",
    "addedAt": 1787234969346,
    "order": 6,
    "faviconUrl": "/logos/anireads_cc.svg?v=ar1"
  },
  {
    "id": "msia0q2cjtntr",
    "name": "ANIKOTO TV",
    "url": "https://anikototv.to/",
    "domain": "anikototv.to",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Anime viewing portal providing quick access to seasonal releases, movie specials, and subbed/dubbed episode lists.",
    "addedAt": 1786066736628,
    "order": 6,
    "faviconUrl": "/logos/anikototv_to.png?v=2"
  },
  {
    "id": "amwymwjhpq4mq",
    "name": "VyseTV",
    "url": "https://vysetv.cc/",
    "domain": "vysetv.cc",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": true,
    "description": "All-in-one Android & TV streaming app with crisp HD playback.",
    "addedAt": 1795762964653,
    "order": 6,
    "faviconUrl": "/logos/vysetv_cc.webp?v=1",
    "customLogo": true
  },
  {
    "id": "gmmwyt89t99oe",
    "name": "Kryo",
    "url": "https://kryo.to/",
    "domain": "kryo.to",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": true,
    "isNew": true,
    "isFeatured": false,
    "description": "Modern PC & indie games library with fast mirrors and desktop client.",
    "addedAt": 1795773589677,
    "order": 6,
    "customLogo": true,
    "faviconUrl": "/logos/kryo_to.webp?v=2"
  },
  {
    "id": "ms2tfcv4txa6u",
    "name": "1 Show",
    "url": "https://www.1shows.org/",
    "domain": "1shows.org",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Trusted movies and TV shows hub providing fast navigation, curated collections, and smooth episode switching.",
    "addedAt": 1785131873248,
    "faviconUrl": "/logos/1shows_org.webp?v=5",
    "order": 7,
    "customLogo": true
  },
  {
    "id": "ms3e21a50cr4d",
    "name": "PUBLIC IPTV",
    "url": "https://publiciptv.com/",
    "domain": "publiciptv.com",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Public IPTV channel directory aggregating free-to-air live TV streams from around the world by region and genre.",
    "addedAt": 1785166523645,
    "order": 7,
    "faviconUrl": "/logos/publiciptv_com.svg?v=pi_v2"
  },
  {
    "id": "ms3dpquywg3xx",
    "name": "Shudder",
    "url": "https://www.shudder.com/",
    "domain": "shudder.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Official subscription streaming service dedicated to horror, thriller, and supernatural movies, originals, and curated series.",
    "addedAt": 1785165950267,
    "order": 7,
    "faviconUrl": "/logos/shudder_com.png?v=2"
  },
  {
    "id": "ms2v4s9su1jh2",
    "name": "JustAnime",
    "url": "https://justanime.to/",
    "domain": "justanime.to",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "User-friendly anime streaming platform with trending charts, episode tracking layout, and quick catalog filters.",
    "addedAt": 1785134739232,
    "order": 7,
    "faviconUrl": "/logos/justanime_to.png?v=2"
  },
  {
    "id": "mmwylrbf8u6tu",
    "name": "MangaFire",
    "url": "https://mangafire.to/home",
    "domain": "mangafire.to",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": true,
    "description": "Read manga online for free with high quality images and daily updates.",
    "addedAt": 1795761041300,
    "order": 7,
    "faviconUrl": "/logos/mangafire_to.webp?v=1",
    "customLogo": true
  },
  {
    "id": "amwymwjhqbp5n",
    "name": "BeeTV",
    "url": "https://beetvs.com.co/",
    "domain": "beetvs.com.co",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Classic free movies & TV shows APK with fast link aggregation.",
    "addedAt": 1795762964654,
    "order": 7,
    "customLogo": true,
    "faviconUrl": "/logos/beetvs_com_co.webp?v=2"
  },
  {
    "id": "gmmwyt89ta474",
    "name": "ZeiGames",
    "url": "https://zeigames.com/",
    "domain": "zeigames.com",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Pre-installed PC games community with frequent updates and direct links.",
    "addedAt": 1795773589678,
    "order": 7,
    "faviconUrl": "/logos/zeigames_com.webp?v=2",
    "customLogo": true
  },
  {
    "id": "mxuiijyxs5kh5",
    "name": "reeflix",
    "url": "https://reeflix.st/",
    "domain": "reeflix.st",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new",
      "trusted"
    ],
    "isTrusted": true,
    "isNew": true,
    "isFeatured": false,
    "description": "Trusted modern streaming interface for discovering trending movies and TV series with clean filters and quick links.",
    "faviconUrl": "/logos/reeflix_st_icon.png?v=1",
    "customLogo": true,
    "addedAt": 1797690511257,
    "order": 8,
    "isDownload": false
  },
  {
    "id": "ms3e2mf403jea",
    "name": "SPORTPLUS",
    "url": "https://en97.sportplus.watch/",
    "domain": "en97.sportplus.watch",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Live sports hub featuring daily match schedules and direct viewing links across football, cricket, tennis, and more.",
    "addedAt": 1785166551040,
    "order": 8,
    "faviconUrl": "/logos/en97_sportplus_watch.png?v=sp1"
  },
  {
    "id": "ms3dvbko7co78",
    "name": "Hulu",
    "url": "https://auth.hulu.com/web/login/",
    "domain": "auth.hulu.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Official streaming service combining current-season TV shows, original series, classic movies, and optional live TV bundles.",
    "addedAt": 1785166210392,
    "order": 8,
    "faviconUrl": "/logos/auth_hulu_com.png?v=2"
  },
  {
    "id": "mu25rlfec9p45",
    "name": "HiAnime",
    "url": "https://hianime.at/home",
    "domain": "hianime.at",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Watch on HiAnime.",
    "addedAt": 1789445698106,
    "order": 8,
    "faviconUrl": "/logos/hianime_at.png?v=2"
  },
  {
    "id": "mmwylrbf92283",
    "name": "Asura Comic",
    "url": "https://asurascans.com/",
    "domain": "asurascans.com",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": true,
    "description": "Premier scanlation team delivering high-quality Manhwa & Webtoons.",
    "addedAt": 1795761041301,
    "order": 8,
    "faviconUrl": "/logos/asurascans_com.webp?v=2",
    "customLogo": true
  },
  {
    "id": "amwymwjhryegc",
    "name": "HDO Box",
    "url": "https://hdobox.net/",
    "domain": "hdobox.net",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Sleek, modern streaming app for Android, iOS, and Smart TVs.",
    "addedAt": 1795762964655,
    "order": 8,
    "customLogo": true,
    "faviconUrl": "/logos/hdobox_net.webp?v=2"
  },
  {
    "id": "gmmwyt89tbr1n",
    "name": "GLoad",
    "url": "https://gload.to/",
    "domain": "gload.to",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Download cracked PC games, repacks, and updates via fast hosters.",
    "addedAt": 1795773589679,
    "order": 8,
    "faviconUrl": "/logos/gload_to.webp?v=2",
    "customLogo": true
  },
  {
    "id": "ms2tl1qb47f6k",
    "name": "1FLEX",
    "url": "https://www.1flex.org/",
    "domain": "1flex.org",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Trusted movie and series platform offering minimalist browsing, fast search results, and organized episode lists.",
    "addedAt": 1785132138755,
    "order": 9,
    "faviconUrl": "/logos/1flex_org.webp?v=4",
    "customLogo": true
  },
  {
    "id": "ms3e3lwsl5u80",
    "name": "STREAM KING",
    "url": "https://streameastnow.net/",
    "domain": "streameastnow.net",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Sports streaming portal organizing daily live matches, major leagues, and quick backup links for viewers.",
    "addedAt": 1785166597036,
    "order": 9,
    "faviconUrl": "/logos/streameastnow_net.png?v=sk_v2"
  },
  {
    "id": "mubgaml3k7frc",
    "name": "FLIXANI",
    "url": "https://flixani.studio/",
    "domain": "flixani.studio",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Modern anime streaming studio interface featuring clean visual browsing, latest episodes, and multi-genre filtering.",
    "addedAt": 1790007577815,
    "order": 9,
    "customLogo": false
  },
  {
    "id": "mmwylrbfaxuc6",
    "name": "MangaKakalot",
    "url": "https://www.mangagoku.com/",
    "domain": "mangagoku.com",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Read manga online for free with fastest updates and vast collection.",
    "addedAt": 1795761041302,
    "order": 9,
    "customLogo": false
  },
  {
    "id": "amwymwjhs2nzs",
    "name": "MobiFlix",
    "url": "https://mobiflix.net/",
    "domain": "mobiflix.net",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Lightweight mobile entertainment APK for movies, web series & live TV.",
    "addedAt": 1795762964656,
    "order": 9,
    "faviconUrl": "/logos/mobiflix_net.webp?v=1",
    "customLogo": true
  },
  {
    "id": "gmmwyt89tcoum",
    "name": "The Dark Games",
    "url": "https://the-dark-games.com/",
    "domain": "the-dark-games.com",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Free pre-installed Steam games, direct downloads, and multi-mirror access.",
    "addedAt": 1795773589680,
    "order": 9,
    "faviconUrl": "/logos/the_dark_games_com.webp?v=2",
    "customLogo": true
  },
  {
    "id": "mvsbdrqv2lx1g",
    "name": "GAIAFLIX",
    "url": "https://gaiaflix.xyz/",
    "domain": "gaiaflix.xyz",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Clean movies and web series streaming site focused on fast discovery, trending titles, and simple playback navigation.",
    "faviconUrl": "https://gaiaflix.xyz/assets/gaiaflix-wordmark.png",
    "customLogo": true,
    "addedAt": 1793204033719,
    "order": 10,
    "isHidden": true
  },
  {
    "id": "ms2v5hpg7we7t",
    "name": "AnimeSalt",
    "url": "https://animesalt.link/",
    "domain": "animesalt.link",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Anime streaming directory featuring popular series, regional dubs, movies, and fast episode search.",
    "addedAt": 1785134772196,
    "order": 10,
    "faviconUrl": "/logos/animesalt_link.png?v=2"
  },
  {
    "id": "ms3dxpw7it3tw",
    "name": "Paramount+",
    "url": "https://www.paramountplus.com/intl/",
    "domain": "paramountplus.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Official Paramount streaming platform featuring originals, CBS shows, Paramount movies, kids content, and live sports.",
    "addedAt": 1785166322263,
    "order": 10,
    "faviconUrl": "/logos/paramountplus_com.png?v=2"
  },
  {
    "id": "mmwylrbfbl1rk",
    "name": "MangaBuddy",
    "url": "https://mangabuddy1.co.uk/",
    "domain": "mangabuddy1.co.uk",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Fast and responsive online manga and manhwa reading platform.",
    "addedAt": 1795761041303,
    "order": 10,
    "faviconUrl": "/logos/mangabuddy1_co_uk.webp?v=1",
    "customLogo": true
  },
  {
    "id": "lmwymimyrdhbb",
    "name": "DaddyLive",
    "url": "https://thedaddy.li/",
    "domain": "thedaddy.li",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": true,
    "description": "Watch live TV channels, sports events, and international broadcasts.",
    "addedAt": 1795762315971,
    "order": 10,
    "faviconUrl": "/logos/thedaddy_li.webp?v=1",
    "customLogo": true
  },
  {
    "id": "amwymwjhtcqgb",
    "name": "PlayFy",
    "url": "https://playfy.live/",
    "domain": "playfy.live",
    "category": "Apps",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Fast, clean media player & streaming app with subtitles support.",
    "addedAt": 1795762964657,
    "order": 10,
    "customLogo": true,
    "faviconUrl": "/logos/playfy_live.webp?v=2"
  },
  {
    "id": "gmmwyt89tdjjj",
    "name": "KaOs Krew",
    "url": "https://kaoskrew.org/",
    "domain": "kaoskrew.org",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Legendary scene repack group offering verified compressed PC game releases.",
    "addedAt": 1795773589681,
    "order": 10,
    "faviconUrl": "/logos/kaoskrew_org.webp?v=2",
    "customLogo": true
  },
  {
    "id": "ms2udhv2f75gm",
    "name": "YOUSHOWS",
    "url": "https://youshows.org/",
    "domain": "youshows.org",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Newly listed movies and TV series streaming hub with modern dark UI, genre filters, and updated catalogs.",
    "addedAt": 1785133466031,
    "order": 11,
    "faviconUrl": "/logos/youshows_org.webp?v=opt1",
    "isHidden": true,
    "customLogo": true
  },
  {
    "id": "mse7lfl71u1ak",
    "name": "SenpaiFlix",
    "url": "https://senpaiflix.fun/",
    "domain": "senpaiflix.fun",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Anime streaming hub offering organized seasonal libraries, movie collections, and simple mobile-friendly navigation.",
    "addedAt": 1785820799275,
    "order": 11,
    "faviconUrl": "/logos/senpaiflix_fun.webp?v=opt1"
  },
  {
    "id": "ms3dyh5ufxj32",
    "name": "MGM+",
    "url": "https://www.mgmplus.com/",
    "domain": "mgmplus.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Official MGM+ subscription service delivering original drama series, classic cinema, and blockbuster movies on demand.",
    "addedAt": 1785166357602,
    "order": 11,
    "faviconUrl": "/logos/mgmplus_com.png?v=mgm_fit"
  },
  {
    "id": "mmwylrbfcpvpu",
    "name": "ReadComicOnline",
    "url": "https://readcomicsonline.ru/",
    "domain": "readcomicsonline.ru",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Read comics, graphic novels & manga online in high quality.",
    "addedAt": 1795761041304,
    "order": 11,
    "faviconUrl": "/logos/readcomicsonline_ru.webp?v=2",
    "customLogo": true
  },
  {
    "id": "lmwymimysyhtx",
    "name": "Streamed.PK",
    "url": "https://streamed.pk/",
    "domain": "streamed.pk",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": true,
    "description": "High-definition live sports streams with zero clutter and fast servers.",
    "addedAt": 1795762315972,
    "order": 11,
    "faviconUrl": "/logos/streamed_pk.webp?v=1",
    "customLogo": true
  },
  {
    "id": "amwyn80y4uvo1",
    "name": "UVOtv",
    "url": "https://uvotv.com/",
    "domain": "uvotv.com",
    "category": "Apps",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Stream live TV channels, sports, and on-demand movies free.",
    "addedAt": 1795763500492,
    "order": 11,
    "faviconUrl": "/logos/uvotv_com.webp?v=1",
    "customLogo": true
  },
  {
    "id": "gmmwyt89teqqq",
    "name": "M4CKD0GE Repacks",
    "url": "https://m4ckd0ge-repacks.site/",
    "domain": "m4ckd0ge-repacks.site",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Trusted indie & AAA game repacks with clean installers and fast mirrors.",
    "addedAt": 1795773589682,
    "order": 11,
    "faviconUrl": "/logos/m4ckd0ge_repacks_site.webp?v=2",
    "customLogo": true
  },
  {
    "id": "msuj9c8k8b6mg",
    "name": "7reels",
    "url": "https://7reels.cc/",
    "domain": "7reels.cc",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Watch on 7reels.",
    "addedAt": 1786807849268,
    "order": 12,
    "faviconUrl": "/logos/7reels_cc.svg?v=1",
    "isHidden": true,
    "customLogo": true
  },
  {
    "id": "ms3dz7jebbvpj",
    "name": "AMC+",
    "url": "https://www.amcplus.com/login",
    "domain": "amcplus.com",
    "category": "Paid",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Official AMC+ streaming bundle with acclaimed AMC originals, indie films, thrillers, and partner channel libraries.",
    "addedAt": 1785166391786,
    "order": 12,
    "faviconUrl": "/logos/amcplus_com.png?v=amc_fit"
  },
  {
    "id": "mmwylrbfdkfv4",
    "name": "MangaHub",
    "url": "https://mangahub.io/",
    "domain": "mangahub.io",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Explore thousands of curated manga series, webtoons, and scanlations.",
    "addedAt": 1795761041305,
    "order": 12,
    "faviconUrl": "/logos/mangahub_io.webp?v=1",
    "customLogo": true
  },
  {
    "id": "lmwymimyt24fi",
    "name": "TheTVApp",
    "url": "https://thetvapp.plus/",
    "domain": "thetvapp.plus",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Stream popular live cable TV networks and sports channels free.",
    "addedAt": 1795762315973,
    "order": 12,
    "faviconUrl": "/logos/thetvapp_plus.webp?v=1",
    "customLogo": true
  },
  {
    "id": "amwyn80y5av02",
    "name": "AniVortex",
    "url": "https://anivortex.in/",
    "domain": "anivortex.in",
    "category": "Apps",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Dedicated anime & entertainment streaming app with Hindi & English audio.",
    "addedAt": 1795763500493,
    "order": 12,
    "customLogo": true,
    "faviconUrl": "/logos/anivortex_in.webp?v=2"
  },
  {
    "id": "gmmwyt89tfuwm",
    "name": "Klisza",
    "url": "https://klisza.uk/",
    "domain": "klisza.uk",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Curated modern PC game archive with clean dark UI and fast direct links.",
    "addedAt": 1795773589683,
    "order": 12,
    "customLogo": true,
    "faviconUrl": "/logos/klisza_uk.webp?v=2"
  },
  {
    "id": "ms2um0ncjossc",
    "name": "PrimeShows",
    "url": "https://primeshows.org/",
    "domain": "primeshows.org",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Movies and series catalog site providing quick access to trending releases, seasonal shows, and search browsing.",
    "addedAt": 1785133863624,
    "order": 13,
    "faviconUrl": "/logos/primeshows_org.png",
    "isHidden": true,
    "customLogo": true
  },
  {
    "id": "mslv1yszv725f",
    "name": "WatchAnimeX",
    "url": "https://watchanimez.me/",
    "domain": "watchanimez.me",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Fast-loading anime portal listing trending shows, subbed and dubbed series, and updated weekly episode releases.",
    "addedAt": 1786283465075,
    "order": 13,
    "faviconUrl": "/logos/watchanimez_me.png?v=3"
  },
  {
    "id": "mmwylrbfel6ra",
    "name": "AllManga",
    "url": "https://allmanga.to/",
    "domain": "allmanga.to",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Read latest manga releases online with clean reader experience.",
    "addedAt": 1795761041306,
    "order": 13,
    "faviconUrl": "/logos/allmanga_to.webp?v=2",
    "customLogo": true
  },
  {
    "id": "lmwymimyusc61",
    "name": "NTVStream",
    "url": "https://ntv.cx/",
    "domain": "ntv.cx",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Reliable live football, basketball, motorsports, and TV streams.",
    "addedAt": 1795762315974,
    "order": 13,
    "faviconUrl": "/logos/ntv_cx.webp?v=1",
    "customLogo": true
  },
  {
    "id": "gmmwyt89tgs2w",
    "name": "The Gaming Emporium",
    "url": "https://thegamingemporium.com/categories/open-source/",
    "domain": "thegamingemporium.com",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Curated directory of open-source, free, and indie PC gaming projects.",
    "addedAt": 1795773589684,
    "order": 13,
    "customLogo": true,
    "faviconUrl": "/logos/thegamingemporium_com.webp?v=2"
  },
  {
    "id": "msuj7f7yxawwt",
    "name": "Vuflix",
    "url": "https://vuflix.co/",
    "domain": "vuflix.co",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "So basically anywhere, trying to make my site more popular, any help is welcome.",
    "addedAt": 1786807759822,
    "order": 14,
    "faviconUrl": "https://vuflix.co/assets/img/logo-vuflix.webp?v=20260803-vuflix1",
    "customLogo": true,
    "isHidden": true
  },
  {
    "id": "mu27tdq0zmrln",
    "name": "FILE CR",
    "url": "https://filecr.com/home/",
    "domain": "filecr.com",
    "category": "Games",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "download anything",
    "addedAt": 1789449140664,
    "order": 14,
    "faviconUrl": "/logos/filecr_com.png?v=2"
  },
  {
    "id": "mt1lfg9hm25kc",
    "name": "AniWaves",
    "url": "https://aniwaves.ru/home",
    "domain": "aniwaves.ru",
    "category": "Anime",
    "regions": [
      "IN"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "its one of the best anime website , you should  list it",
    "addedAt": 1787234756885,
    "order": 14,
    "faviconUrl": "/logos/aniwaves_ru.png?v=2"
  },
  {
    "id": "mmwylrbff9q0z",
    "name": "MangaKatana",
    "url": "https://mangakatana.com/",
    "domain": "mangakatana.com",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Daily updated manga catalog with smooth reader and multiple servers.",
    "addedAt": 1795761041307,
    "order": 14,
    "faviconUrl": "/logos/mangakatana_com.webp?v=1",
    "customLogo": true
  },
  {
    "id": "lmwymimyvvcsm",
    "name": "SportSurge",
    "url": "https://v2.sportsurge.net/",
    "domain": "v2.sportsurge.net",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Curated multi-source aggregator for NFL, NBA, UFC, F1, and soccer.",
    "addedAt": 1795762315975,
    "order": 14,
    "faviconUrl": "/logos/v2_sportsurge_net.webp?v=1",
    "customLogo": true
  },
  {
    "id": "mt1lk9re60o47",
    "name": "FlixHub Stream",
    "url": "https://flixhub.aniflix.uno/",
    "domain": "flixhub.aniflix.uno",
    "category": "Movies & Shows",
    "regions": [
      "IN"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "The best ui and the largest library",
    "addedAt": 1787234981738,
    "order": 15,
    "faviconUrl": "/logos/flixhub_aniflix_uno.png",
    "isHidden": true,
    "customLogo": true
  },
  {
    "id": "mtbo1c3t14d8c",
    "name": "AnimeRulz",
    "url": "https://animerulz.co.in/",
    "domain": "animerulz.co.in",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Watch on animerulz.",
    "addedAt": 1787843798921,
    "order": 15,
    "faviconUrl": "/logos/animerulz_co_in.webp?v=opt1"
  },
  {
    "id": "mmwylrbfgxdq8",
    "name": "Atsu",
    "url": "https://atsu.moe/",
    "domain": "atsu.moe",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Modern and clean community-driven manga reading and tracking platform.",
    "addedAt": 1795761041308,
    "order": 15,
    "faviconUrl": "/logos/atsu_moe.webp?v=2",
    "customLogo": true
  },
  {
    "id": "lmwymimyw3eut",
    "name": "PPV.TO",
    "url": "https://ppv.st/",
    "domain": "ppv.st",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Live pay-per-view events, UFC, boxing, and major sports broadcasts.",
    "addedAt": 1795762315976,
    "order": 15,
    "faviconUrl": "/logos/ppv_st.webp?v=1",
    "customLogo": true
  },
  {
    "id": "mtbo3zw6xgpx0",
    "name": "cinehd",
    "url": "https://cinehd.vc/",
    "domain": "cinehd.vc",
    "category": "Movies & Shows",
    "regions": [
      "US"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "it contains movies from almost all paid sites around the world and contains al types of movies,anime,manga,songs all in one place plus we have a choice to switch over a wide range of servers if a current server doent work we can watch the particular movie in almost all available language using this site",
    "addedAt": 1787843923062,
    "order": 16,
    "faviconUrl": "/logos/cinehd_vc.png"
  },
  {
    "id": "mtbo4ywp7dhp1",
    "name": "Anime Play",
    "url": "https://dub.animeplay.icu/",
    "domain": "dub.animeplay.icu",
    "category": "Anime",
    "regions": [
      "IN"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Modern interface, reliable server\nRich subtitle , Actively updated\nMedium library, Low Ads , Old site .",
    "addedAt": 1787843968441,
    "order": 16,
    "faviconUrl": "/logos/dub_animeplay_icu.png?v=2"
  },
  {
    "id": "mmwylrbfhbw52",
    "name": "Comix",
    "url": "https://comix.to/",
    "domain": "comix.to",
    "category": "Manga",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Minimalist, fast webtoon and manga reader with zero clutter.",
    "addedAt": 1795761041309,
    "order": 16,
    "faviconUrl": "/logos/comix_to.webp?v=1",
    "customLogo": true
  },
  {
    "id": "lmwymimyxh9dq",
    "name": "Sportsbite",
    "url": "https://sportsbite.org/",
    "domain": "sportsbite.org",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "HD live sports streaming covering major leagues and global tournaments.",
    "addedAt": 1795762315977,
    "order": 16,
    "faviconUrl": "/logos/sportsbite_org.webp?v=1",
    "customLogo": true
  },
  {
    "id": "mw56guhskow9z",
    "name": "ZORYVA",
    "url": "https://zoryva.me/",
    "domain": "zoryva.me",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": true,
    "isNew": true,
    "isFeatured": false,
    "description": "Watch movies & TV shows in HD on Zoryva.",
    "addedAt": 1793981839456,
    "order": 17,
    "faviconUrl": "/logos/zoryva_me.webp?v=7",
    "customLogo": true,
    "isHidden": true
  },
  {
    "id": "lmwymimyyma51",
    "name": "iStreamEast",
    "url": "https://streameast.cool/",
    "domain": "streameast.cool",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Fast live sports coverage for NBA, NFL, MLB, NHL, and soccer.",
    "addedAt": 1795762315978,
    "order": 17,
    "faviconUrl": "/logos/streameast_cool.webp?v=1",
    "customLogo": true
  },
  {
    "id": "inmwynfnl9u9h",
    "name": "DesiCinemas",
    "url": "https://desicinemas.pk/",
    "domain": "desicinemas.pk",
    "category": "Movies & Shows",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Watch Bollywood, Hindi dubbed, Punjabi & South Indian movies online free.",
    "addedAt": 1795763856429,
    "order": 18,
    "faviconUrl": "/logos/desicinemas_pk.webp?v=1",
    "customLogo": true
  },
  {
    "id": "lmwymimyzigne",
    "name": "FreeTVGarden",
    "url": "https://freetvgarden.com/",
    "domain": "freetvgarden.com",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Explore live worldwide television channels from any country.",
    "addedAt": 1795762315979,
    "order": 18,
    "faviconUrl": "/logos/freetvgarden_com.webp?v=1",
    "customLogo": true
  },
  {
    "id": "inmwynfnlapuy",
    "name": "BollyFlix",
    "url": "https://new1.bollyflix.tours/",
    "domain": "new1.bollyflix.tours",
    "category": "Movies & Shows",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Trending Bollywood, Dual-Audio Hollywood movies & Indian web series in HD.",
    "addedAt": 1795763856430,
    "order": 19,
    "faviconUrl": "/logos/new1_bollyflix_tours.webp?v=2",
    "customLogo": true
  },
  {
    "id": "lmwymimz0509n",
    "name": "GoalZen",
    "url": "https://www.goalzen.site/",
    "domain": "goalzen.site",
    "category": "Live TV & Sports",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Dedicated live football and international sports streaming hub.",
    "addedAt": 1795762315980,
    "order": 19,
    "faviconUrl": "/logos/goalzen_site.webp?v=1",
    "customLogo": true
  },
  {
    "id": "inmwynfnlb6sw",
    "name": "Vegamovies",
    "url": "https://vegamovies.market/",
    "domain": "vegamovies.market",
    "category": "Movies & Shows",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Popular Hindi, Dual Audio, South dubbed movies & OTT web series hub.",
    "addedAt": 1795763856431,
    "order": 20,
    "faviconUrl": "/logos/vegamovies_market.webp?v=1",
    "customLogo": true
  },
  {
    "id": "mwm7bakee88oy",
    "name": "ANITAKU",
    "url": "https://anitaku.io/browse/",
    "domain": "anitaku.io",
    "category": "Anime",
    "regions": [
      "Global"
    ],
    "tags": [],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Watch high quality anime series and movies online.",
    "addedAt": 1795011184958,
    "order": 20,
    "faviconUrl": "/logos/anitaku_io.webp?v=1",
    "customLogo": true
  },
  {
    "id": "inmwynfnlculv",
    "name": "MoviesMod",
    "url": "https://moviesmod.free/",
    "domain": "moviesmod.free",
    "category": "Movies & Shows",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Fast HD Dual-Audio Hollywood, Hindi & anime series streaming & links.",
    "addedAt": 1795763856432,
    "order": 21,
    "faviconUrl": "/logos/moviesmod_free.webp?v=1",
    "customLogo": true
  },
  {
    "id": "animwyohhz9lvx",
    "name": "WatchAnimeWorld",
    "url": "https://watchanimeworld.one/",
    "domain": "watchanimeworld.one",
    "category": "Anime",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Watch anime in Hindi, Tamil, Telugu & English dubs with fast HD servers.",
    "addedAt": 1795765622085,
    "order": 21,
    "faviconUrl": "/logos/watchanimeworld_one.webp?v=1",
    "customLogo": true
  },
  {
    "id": "inmwynfnldolb",
    "name": "Movies4U",
    "url": "https://movies4u.kg/",
    "domain": "movies4u.kg",
    "category": "Movies & Shows",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Latest Bollywood, South Hindi dubbed & multi-audio movies in crisp HD.",
    "addedAt": 1795763856433,
    "order": 22,
    "faviconUrl": "/logos/movies4u_kg.webp?v=1",
    "customLogo": true
  },
  {
    "id": "animwyohhza46h",
    "name": "ToonWorld4All",
    "url": "https://toonworld4all.me/",
    "domain": "toonworld4all.me",
    "category": "Anime",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Trusted Hindi dubbed anime, animated series & cartoon archive in HD.",
    "addedAt": 1795765622086,
    "order": 22,
    "faviconUrl": "/logos/toonworld4all_me.webp?v=1",
    "customLogo": true
  },
  {
    "id": "inmwynfnlekja",
    "name": "MoviesBazar",
    "url": "https://www.moviesbazar.su/",
    "domain": "moviesbazar.su",
    "category": "Movies & Shows",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Stream Bollywood, Tollywood & Hindi dubbed blockbusters online fast.",
    "addedAt": 1795763856434,
    "order": 23,
    "faviconUrl": "/logos/moviesbazar_su.webp?v=1",
    "customLogo": true
  },
  {
    "id": "animwyohhzbjdk",
    "name": "DesiDubAnime",
    "url": "https://www.desidubanime.me/",
    "domain": "desidubanime.me",
    "category": "Anime",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Stream trending anime series and movies in Hindi & regional Indian dubs.",
    "addedAt": 1795765622087,
    "order": 23,
    "faviconUrl": "/logos/desidubanime_me.webp?v=1",
    "customLogo": true
  },
  {
    "id": "mxm0d5ug7gxsu",
    "name": "DEKHO",
    "url": "http://Dekho.fun",
    "domain": "dekho.fun",
    "category": "Movies & Shows",
    "regions": [
      "IN"
    ],
    "tags": [
      "featured"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": true,
    "description": "Featured Indian movies and web series streaming hub offering Hindi and regional entertainment with fast browsing.",
    "faviconUrl": "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhovaiaBGiOaXDLrJntdaF5i9YZhLG21cuIGJOGWLnwQHZZdnLG7TD6au3yAyv_xkNTjfJi1aet_mJA4wZGVxBN44TP_Qh6Ntrn_uyQnQ9DO7vUkAiM9GzI9UJ1Q-RdNPt3S5D2V66DxJYSxWuXyU9OMHK9ffU0wuaiZZyNp4Mt8-KRAvU8XaYPwDYcQsQ/s2170/6ae9ae1d-08db-46c8-a6d4-b185799c9a6b%20(1).png",
    "customLogo": true,
    "addedAt": 1797176297176,
    "order": 24
  },
  {
    "id": "animwyohhzc9ak",
    "name": "Anime Lok",
    "url": "https://animelok.cc/",
    "domain": "animelok.cc",
    "category": "Anime",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Clean Indian anime streaming platform with Hindi, English & Japanese audio.",
    "addedAt": 1795765622088,
    "order": 24,
    "faviconUrl": "/logos/animelok_cc.webp?v=1",
    "customLogo": true
  },
  {
    "id": "mu27eluoage5p",
    "name": "HDHub4U",
    "url": "https://hdhub4u.bi/",
    "domain": "hdhub4u.bi",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "download",
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "HDHub4U streaming platform.",
    "addedAt": 1789448451360,
    "order": 25,
    "faviconUrl": "/logos/hdhub4u_bi.png?v=2",
    "isDownload": true,
    "customLogo": true
  },
  {
    "id": "animwyohhzdv8z",
    "name": "RareToons India",
    "url": "https://www.rareanimes.foo/",
    "domain": "rareanimes.foo",
    "category": "Anime",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Classic & rare anime, Hindi dubbed cartoons, and nostalgic shows.",
    "addedAt": 1795765622089,
    "order": 25,
    "faviconUrl": "/logos/rareanimes_foo.webp?v=2",
    "customLogo": true
  },
  {
    "id": "mu27u3ffmd0yz",
    "name": "FILMYFLY",
    "url": "https://filmyfly.bingo/",
    "domain": "filmyfly.bingo",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted",
      "download"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Trusted movie and series download portal offering organized Bollywood, Hollywood, and regional releases.",
    "addedAt": 1789449173979,
    "order": 26,
    "faviconUrl": "/logos/filmyfly_bingo.png?v=2",
    "isDownload": true,
    "customLogo": true
  },
  {
    "id": "animwyohhzevhf",
    "name": "Kartoons",
    "url": "https://kartoons.to/",
    "domain": "kartoons.to",
    "category": "Anime",
    "regions": [
      "Global",
      "IN"
    ],
    "tags": [
      "in"
    ],
    "isTrusted": false,
    "isNew": false,
    "isFeatured": false,
    "description": "Ad-light HD streaming for Hindi dubbed anime and animated classics.",
    "addedAt": 1795765622090,
    "order": 26,
    "faviconUrl": "/logos/kartoons_to.webp?v=1",
    "customLogo": true
  },
  {
    "id": "mxez4r8837ibg",
    "name": "1Flow",
    "url": "https://www.1flow.st/",
    "domain": "1flow.st",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Stream free HD movies, TV shows, live TV & sports with multiple fast servers.",
    "faviconUrl": "/logos/1flow_st.webp?v=1",
    "customLogo": true,
    "addedAt": 1796750962136,
    "order": 27,
    "isHidden": true
  },
  {
    "id": "mxez4s2kslki3",
    "name": "CineLite",
    "url": "https://cinelite.st/",
    "domain": "cinelite.st",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "trusted"
    ],
    "isTrusted": true,
    "isNew": false,
    "isFeatured": false,
    "description": "Watch free HD movies and TV series online with clean UI and multi-server playback.",
    "faviconUrl": "/logos/cinelite_st.webp?v=1",
    "customLogo": true,
    "addedAt": 1796750963228,
    "order": 28
  },
  {
    "id": "mxez4snfez0pu",
    "name": "PrimeFlix",
    "url": "https://primeflix.to/",
    "domain": "primeflix.to",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Stream trending movies and TV shows online in crisp HD with fast loading.",
    "faviconUrl": "/logos/primeflix_to.webp?v=1",
    "customLogo": true,
    "addedAt": 1796750963979,
    "order": 29
  },
  {
    "id": "mxez4taouw3ab",
    "name": "OnlyFlix",
    "url": "https://onlyflix.to/",
    "domain": "onlyflix.to",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Watch free HD movies and TV series with smooth playback and subtitles.",
    "faviconUrl": "/logos/onlyflix_to.webp?v=1",
    "customLogo": true,
    "addedAt": 1796750964816,
    "order": 30
  },
  {
    "id": "mxez4tw35b8l7",
    "name": "LeMovie",
    "url": "https://lemovie.site/",
    "domain": "lemovie.site",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Free movies and TV streaming hub featuring new releases and classic titles.",
    "faviconUrl": "/logos/lemovie_site.webp?v=1",
    "customLogo": true,
    "addedAt": 1796750965587,
    "order": 31
  },
  {
    "id": "mxez4uiadyae8",
    "name": "Bingr",
    "url": "https://bingr.st/",
    "domain": "bingr.st",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Stream movies, TV shows, anime and live sports on a fast modern interface.",
    "faviconUrl": "/logos/bingr_st.webp?v=1",
    "customLogo": true,
    "addedAt": 1796750966386,
    "order": 32
  },
  {
    "id": "mxez4v14p27qg",
    "name": "Atlantic",
    "url": "https://atlantic.bz/",
    "domain": "atlantic.bz",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Watch movies and TV shows free online with high-speed streaming mirrors.",
    "faviconUrl": "/logos/atlantic_bz.webp?v=1",
    "customLogo": true,
    "addedAt": 1796750967064,
    "order": 33
  },
  {
    "id": "mxez4vmkpuwdz",
    "name": "Cinejoy",
    "url": "https://cinejoy.pk/",
    "domain": "cinejoy.pk",
    "category": "Movies & Shows",
    "regions": [
      "Global"
    ],
    "tags": [
      "new"
    ],
    "isTrusted": false,
    "isNew": true,
    "isFeatured": false,
    "description": "Free movie and series streaming platform with clean navigation and HD streams.",
    "faviconUrl": "/logos/cinejoy_pk.webp?v=1",
    "customLogo": true,
    "addedAt": 1796750967836,
    "order": 34
  }
];

export function filterSites(
  sites: Site[],
  search: string,
  region: string,
  category: string,
): Site[] {
  const q = search.trim().toLowerCase();
  return sites
    .filter(site => {
      if (site.isHidden) return false;

      // Category filter
      if (category !== 'all' && site.category !== category) return false;

      // Region filter
      if (region !== 'Global' && !site.regions.includes('Global') && !site.regions.includes(region)) return false;

      // Search query filter
      if (q) {
        const matchesName = site.name.toLowerCase().includes(q);
        const matchesDomain = site.domain.toLowerCase().includes(q);
        const matchesCat = site.category.toLowerCase().includes(q);
        const matchesDesc = site.description.toLowerCase().includes(q);
        const matchesTags = site.tags.some(t => t.toLowerCase().includes(q));
        if (!matchesName && !matchesDomain && !matchesCat && !matchesDesc && !matchesTags) return false;
      }

      return true;
    })
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function getSitesByCategory(sites: Site[], ignoreCase = false): Record<string, Site[]> {
  return sites.reduce((acc, site) => {
    const key = ignoreCase ? site.category.toLowerCase() : site.category;
    (acc[key] ??= []).push(site);
    return acc;
  }, Object.create(null) as Record<string, Site[]>);
}
