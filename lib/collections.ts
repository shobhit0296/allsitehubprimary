export interface Collection {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  longDescription: string;
  icon: string;
  badge?: string;
  category?: string;
  categories?: string[];
  filterType?: 'category' | 'categories' | 'trusted' | 'all';
  highlights: string[];
  curatorTips: string;
  accentColor?: string;
  faq: { q: string; a: string }[];
}

export const COLLECTIONS: Collection[] = [
  {
    slug: 'free-movie-tv-streaming',
    title: 'Best Free Movie & TV Streaming Sites',
    tagline: 'Stream HD movies, web series, and trending television with zero subscriptions.',
    description: 'Hand-picked, high-definition streaming hubs featuring vast film libraries, multi-language subtitles, fast servers, and minimal popups.',
    longDescription: 'Finding safe, buffer-free movie and TV streaming sites without being bombarded by deceptive popups or broken player links is difficult. Our editorial team regularly tests video player responsiveness, mirror availability, subtitle sync, and library depth across hundreds of platforms. This collection brings together the highest-rated free streaming sites that consistently deliver high performance and clean navigation.',
    icon: '🎬',
    badge: 'Most Popular',
    category: 'Movies & Shows',
    filterType: 'category',
    highlights: [
      'High-Definition 1080p & 4K Video Streams',
      'Multi-Server Fallback Video Players',
      'Subtitles in 20+ Languages',
      'Daily Updated Episodes & New Releases',
      'Mobile, Tablet & PC Browser Friendly',
    ],
    curatorTips: 'For the smoothest streaming experience, use a browser equipped with a reputable ad-blocker (like uBlock Origin). If a particular server buffers during peak hours, switch to alternative mirror servers (e.g. Vidcloud, UpCloud, or Streamlare) usually found underneath the video player.',
    accentColor: 'from-blue-500/20 to-indigo-500/10',
    faq: [
      {
        q: 'Do I need to create an account or provide payment details?',
        a: 'No. None of the sites listed in this free collection require registration, subscription fees, or credit card verification. If a site suddenly prompts you to enter card details to watch, it is an ad redirect and you should close that tab.'
      },
      {
        q: 'What should I do if a stream buffers or won\'t load?',
        a: 'Most streaming platforms host multiple source mirrors (Server 1, Server 2, FServer, etc.). Click the server switcher below the player. Alternatively, clear your browser cache or switch DNS providers (like Cloudflare 1.1.1.1 or Google DNS 8.8.8.8).'
      },
      {
        q: 'Can I watch these on my Smart TV or Chromecast?',
        a: 'Yes. Most video players support native fullscreen casting via Google Cast / AirPlay, or can be opened directly within Smart TV web browsers (like Silk Browser or Samsung Internet).'
      }
    ]
  },
  {
    slug: 'top-anime-manga-hubs',
    title: 'Ultimate Anime & Manga Hubs',
    tagline: 'Stream the latest anime simulcasts and read high-resolution manga scans.',
    description: 'Curated platforms offering subbed & dubbed anime episodes, OVAs, ongoing seasonal series, and complete manga chapters with rapid chapter releases.',
    longDescription: 'The anime and manga community demands fast simulcast turnaround, high-quality audio mixing, accurate scanlations, and easy progress tracking. This collection highlights the gold-standard destinations for otaku culture, covering everything from ongoing Shonen hits to rare vintage series and scanlated manga volumes.',
    icon: '⛩️',
    badge: 'Trending Hub',
    categories: ['Anime', 'Manga'],
    filterType: 'categories',
    highlights: [
      'Subtitled & English Dubbed Audio Options',
      '1080p Crisp Video & Lossless Manga Scans',
      'MyAnimeList & AniList Sync Capabilities',
      'Active Episode Comment Sections & Communities',
      'Schedule Calendars for New Episode Air Dates',
    ],
    curatorTips: 'Many anime hubs allow you to customize subtitle styling (font size, background opacity, color). Enable autoplay and autoskip intro/outro settings inside player preferences for the ultimate binge-watching setup.',
    accentColor: 'from-purple-500/20 to-pink-500/10',
    faq: [
      {
        q: 'How fast are new anime episodes added after airing in Japan?',
        a: 'Leading anime streaming hubs generally publish subtitled episodes within 30 to 60 minutes after the official Japanese broadcast.'
      },
      {
        q: 'Are both Japanese audio with subtitles and English dubs available?',
        a: 'Yes. Most platforms provide an instant toggle between "SUB" and "DUB" right beside the episode selector.'
      },
      {
        q: 'Can I read manga chapters offline?',
        a: 'Several manga readers offer single-page vs. continuous vertical strip reading modes, and allow chapter archiving via companion apps like Tachiyomi/Mihon.'
      }
    ]
  },
  {
    slug: 'live-sports-tv-streaming',
    title: 'Live Sports & Worldwide TV Channels',
    tagline: 'Catch live football, cricket, basketball, UFC, F1, and worldwide 24/7 cable TV.',
    description: 'Low-latency live stream aggregators covering international sports leagues, Premier League, IPL, NBA, Formula 1, and 24/7 news broadcasts.',
    longDescription: 'Missing a pivotal football derby or championship fight due to regional geo-restrictions is frustrating. This collection curates verified sports and live television platforms that aggregate direct broadcast feeds from across the globe with low latency and multiple commentary language options.',
    icon: '📺',
    badge: 'Live Match Feeds',
    category: 'Live TV & Sports',
    filterType: 'category',
    highlights: [
      'Zero-Delay Real-Time Match Streaming',
      'Covers Premier League, UEFA, IPL, NBA, UFC, F1 & NFL',
      'Adaptive Bitrate Video (720p to 1080p 60fps)',
      'Global 24/7 News & Cable Television Channels',
      'Schedule Listings with Kickoff Times & Timezone Conversion',
    ],
    curatorTips: 'Live sports match streams receive sudden traffic surges 5 minutes before kickoff. Tune in 10 minutes early to secure an active video connection. If an error occurs, simply select another stream mirror (Stream 1 / Stream 2).',
    accentColor: 'from-emerald-500/20 to-teal-500/10',
    faq: [
      {
        q: 'Are schedules updated for upcoming matches?',
        a: 'Yes. Each sports hub displays a countdown timetable with localized kick-off times for all scheduled events across soccer, cricket, tennis, combat sports, and motorsport.'
      },
      {
        q: 'Do these feeds work on mobile devices?',
        a: 'Yes. Modern live stream players utilize HLS (HTTP Live Streaming) which is natively supported across iOS Safari, Android Chrome, and desktop browsers.'
      }
    ]
  },
  {
    slug: 'best-pc-console-games',
    title: 'Top PC & Console Games Portals',
    tagline: 'Verified game archives, safe repacks, updates, and digital preservation.',
    description: 'The safest, verified video game repositories for PC repacks, portable releases, retro ROM emulation libraries, and game modifications.',
    longDescription: 'Navigating gaming websites can be dangerous due to malware, misleading setup executables, and fake survey locks. Our team enforces rigorous security checks on gaming entries, listing only trusted scene repacks and clean archival projects renowned within the gaming community.',
    icon: '🎮',
    badge: 'Gamer Choice',
    category: 'Games',
    filterType: 'category',
    highlights: [
      'Verified Clean Repacks with Cryptographic Checksums',
      'Massive Compression Saving Hundreds of Gigabytes',
      'Includes Latest Patches, DLC Bundles & Updates',
      'No Hidden Adware, Cryptominers or Password Surveys',
      'Comprehensive Installation Guides & Troubleshooting Tips',
    ],
    curatorTips: 'Before running any installer, make sure to temporarily whitelist the installation folder in Windows Defender to avoid false positive antivirus quarantines. Always install runtime essentials (DirectX, Visual C++ All-in-One).',
    accentColor: 'from-rose-500/20 to-red-500/10',
    faq: [
      {
        q: 'What is a "repack" and how does it work?',
        a: 'A repack is a heavily compressed version of an official game where unnecessary localization files or voice packs are stripped or made optional, shrinking download sizes by 50% to 70% without sacrificing game fidelity.'
      },
      {
        q: 'Are the game files checked for viruses?',
        a: 'Yes. We only index repositories with longstanding reputations for clean releases and zero history of bundling unwanted adware.'
      }
    ]
  },
  {
    slug: 'essential-media-apps-apks',
    title: 'Essential Streaming Apps & Media Players',
    tagline: 'Supercharge your TV, phone, and PC with open-source streaming software.',
    description: 'Top cross-platform media players, Android TV APKs, scraper interfaces, and open-source applications built for cord-cutters.',
    longDescription: 'Browsers are great, but dedicated applications offer hardware hardware acceleration, seamless remote control navigation, Debrid API integration, and offline caching. Here are the finest client apps for building your personalized entertainment hub.',
    icon: '📱',
    badge: 'Android & TV',
    category: 'Apps',
    filterType: 'category',
    highlights: [
      'Optimized for Android TV, Fire TV Stick & Mobile',
      'Real-Debrid, Premiumize & Torbox Cloud Sync',
      'Open-Source, Transparent & Community-Audited',
      'No Popups, Native Hardware Video Decoding',
      'Trakt.tv Scrobbling & Watchlist Syncing',
    ],
    curatorTips: 'For an unbeatable smart TV setup, install Stremio or Kodi and link your free Trakt.tv account to seamlessly continue watching where you left off across every device.',
    accentColor: 'from-cyan-500/20 to-blue-500/10',
    faq: [
      {
        q: 'Can I install these apps on an Amazon Fire TV Stick?',
        a: 'Yes. Android-based APK applications can be easily sideloaded onto Fire TV devices via the free "Downloader" app.'
      },
      {
        q: 'Are these applications free and open-source?',
        a: 'Most apps featured here are 100% open-source and free, relying on community developer contributions.'
      }
    ]
  },
  {
    slug: 'premium-official-platforms',
    title: 'Premium & Official Streaming Services',
    tagline: 'Licensed streaming leaders, 4K Dolby Vision, and master quality entertainment.',
    description: 'Official global streaming services providing original cinema, studio master audio, offline device downloads, and synchronized family accounts.',
    longDescription: 'When you want guaranteed 4K HDR quality, zero buffering, Dolby Atmos sound, and instant access to premier original content, official licensed networks deliver the gold standard. Explore and compare the most prominent worldwide streaming subscriptions.',
    icon: '💳',
    badge: 'Official & 4K',
    category: 'Paid',
    filterType: 'category',
    highlights: [
      'Official 4K Ultra HD, Dolby Vision & Atmos Audio',
      'Exclusive Big-Budget Original Series & Cinema',
      'Offline Download Capabilities on Phones & Tablets',
      'Multi-Profile Family Sharing & Parental Controls',
      '100% Legitimate & Licensed Global Content',
    ],
    curatorTips: 'Take advantage of annual subscription billing or bundle offers (e.g. Disney+ with Hulu, or Prime Video with Prime Shipping) to save up to 25% compared to monthly subscriptions.',
    accentColor: 'from-amber-400/20 to-orange-500/10',
    faq: [
      {
        q: 'Can I watch offline when traveling?',
        a: 'Yes. All official premium mobile applications permit downloading movies and television episodes for offline playback on airplanes or road trips.'
      },
      {
        q: 'Which platforms offer the highest bitrate video?',
        a: 'Apple TV+, Netflix Premium, and Disney+ currently provide the highest peak 4K HDR video bitrates among mainstream subscription services.'
      }
    ]
  },
  {
    slug: 'useful-websites',
    title: 'Useful Websites Everyone Should Know',
    tagline: 'Hidden gems, essential daily utilities, privacy tools, and web essentials.',
    description: 'A hand-picked editorial compilation of standout web utilities, privacy enhancements, conversion hubs, and must-bookmark everyday destinations.',
    longDescription: 'Beyond entertainment, the web contains extraordinary utility tools created by passionate developers that save hours of effort every single week. From instant file converters to disposable email generators and privacy shields, this collection showcases the most valuable free resources on the modern internet.',
    icon: '💎',
    badge: "Editor's Pick",
    filterType: 'trusted',
    highlights: [
      'Hand-Selected by AllSiteHub Senior Curators',
      'No Forced Account Registration Required',
      'Clean Interfaces with Minimal Ad Footprint',
      'Saves Hours of Manual Effort Every Week',
      'High Utility Across Work, Study & Leisure',
    ],
    curatorTips: 'Bookmark this collection in your browser toolbar. We regularly update this list as our community discovers new lightweight, high-utility web tools.',
    accentColor: 'from-emerald-400/20 to-sky-500/10',
    faq: [
      {
        q: 'How are websites selected for this collection?',
        a: 'We evaluate sites based on immediate utility, lack of paywalls or aggressive marketing, speed, user interface design, and positive community feedback.'
      },
      {
        q: 'Can I submit a website to be featured here?',
        a: 'Yes! Navigate to our Request page and submit your recommendation. Our curation team will review it within 48 hours.'
      }
    ]
  },
  // Backwards compatibility legacy slugs
  {
    slug: 'best-ai-websites',
    title: 'Best AI Websites & Productivity Tools',
    tagline: 'Top artificial intelligence platforms for creation, research, and workflows.',
    description: 'Hand-picked AI utilities, research platforms, and creative assistants hand-vetted by AllSiteHub.',
    longDescription: 'Explore the leading free and freemium AI platforms designed to accelerate your research, automate repetitive tasks, and assist in creative workflows.',
    icon: '🤖',
    badge: 'AI Curated',
    filterType: 'trusted',
    highlights: [
      'Next-Gen Generative AI Assistants',
      'Free Tiers with High Daily Utility',
      'Tested for Practical Everyday Workflows',
    ],
    curatorTips: 'Bookmark key AI prompt templates to maximize output quality across these platforms.',
    accentColor: 'from-blue-500/20 to-teal-500/10',
    faq: [
      {
        q: 'Are these AI tools free to use?',
        a: 'Yes, each featured service provides a generous free tier or open community tier without mandatory paid subscriptions.'
      }
    ]
  },
  {
    slug: 'best-developer-websites',
    title: 'Best Websites for Developers & Power Users',
    tagline: 'Essential developer repositories, documentation centers, and web utilities.',
    description: 'Curated developer tools, code archives, APIs, and web resources for programmers and engineers.',
    longDescription: 'Essential online destinations and references for modern developers, programmers, and technical power users looking for reliable web tools.',
    icon: '💻',
    badge: 'Dev Toolkit',
    filterType: 'trusted',
    highlights: [
      'Tested Developer Utilities & Code Archives',
      'Clean Documentation & High Uptime',
      'Community Endorsed Power Tools',
    ],
    curatorTips: 'Explore the keyboard shortcuts available on these tools to speed up your development iteration cycles.',
    accentColor: 'from-indigo-500/20 to-violet-500/10',
    faq: [
      {
        q: 'Are these tools compatible with modern frameworks?',
        a: 'Yes, these tools are selected to support modern web workflows and multi-platform development.'
      }
    ]
  },
  {
    slug: 'best-productivity-websites',
    title: 'Best Productivity Websites & Online Utilities',
    tagline: 'Top workflow enhancers, cloud tools, and daily productivity boosters.',
    description: 'Boost your personal workflow with top-tier note apps, converters, whiteboards, and digital utilities.',
    longDescription: 'A streamlined collection of websites and web-based applications engineered to streamline tasks, manage digital clutter, and maximize everyday output.',
    icon: '⚡',
    badge: 'Productivity',
    filterType: 'trusted',
    highlights: [
      'Minimalist Distraction-Free Interfaces',
      'Fast Cloud Sync & In-Browser Processing',
      'No Clutter or Invasive Tracking',
    ],
    curatorTips: 'Combine keyboard shortcut workflows to shave off hours from repetitive daily digital tasks.',
    accentColor: 'from-amber-500/20 to-emerald-500/10',
    faq: [
      {
        q: 'Do I need to install any desktop software?',
        a: 'No. All utilities run directly within modern web browsers with zero installation needed.'
      }
    ]
  }
];
