'use client';

import LogoPreview from 'next/image';
import React, { useState, useMemo, useCallback, useEffect, useRef, useId } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Site } from '@/lib/data';
import type { SiteRequest, Donation, SiteSettings } from '@/lib/db';
import type { SocialLinks } from '@/lib/siteConfig';
import { slugify, DEFAULT_SOCIAL_LINKS, classifySiteIcon } from '@/lib/siteConfig';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  IconAlert,
  IconBarChart,
  IconBell,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCopy,
  IconDashboard,
  IconDownload,
  IconEdit,
  IconExternal,
  IconEye,
  IconEyeOff,
  IconFolder,
  IconGlobe,
  IconGrip,
  IconHeart,
  IconInbox,
  IconLogout,
  IconMenu,
  IconMoon,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconSearchCheck,
  IconSettings,
  IconShare,
  IconShield,
  IconSparkle,
  IconStar,
  IconSun,
  IconTrash,
  IconX,
  IconZap,
} from './AdminIcons';
import { CategoryBarList, MiniSparkline, TrendAreaChart } from './AdminCharts';
import { ConfirmModal } from './ConfirmModal';
import AdManagerPanel from './AdManagerPanel';
import SiteControlPanel from './SiteControlPanel';

interface Props {
  panel: string;
  initialSites: Site[];
  initialRequests: SiteRequest[];
  initialDonations?: Donation[];
  initialSocialLinks?: SocialLinks;
  initialSettings?: SiteSettings;
  categories: string[];
  regions: string[];
}

type AdminSection =
  | 'overview'
  | 'sites'
  | 'featured'
  | 'categories'
  | 'requests'
  | 'donations'
  | 'social'
  | 'seo'
  | 'ads'
  | 'homepage'
  | 'ai_tools'
  | 'site_control'
  | 'settings';

type SiteTagKey = 'isTrusted' | 'isNew' | 'isFeatured' | 'isDownload' | 'isAdsFree';

const EMPTY_FORM = {
  name: '',
  url: '',
  description: '',
  domain: '',
  faviconUrl: '',
  category: 'Movies & Shows',
  regions: ['Global'],
  isTrusted: false,
  isNew: false,
  isFeatured: false,
  isDownload: false,
  isAdsFree: false,
};

const TAG_SLUG_MAP: Record<SiteTagKey, string> = {
  isTrusted: 'trusted',
  isNew: 'new',
  isFeatured: 'featured',
  isDownload: 'download',
  isAdsFree: 'ads-free',
};

const SECTION_META: Record<AdminSection, { title: string; subtitle: string; group: string }> = {
  overview: {
    title: 'Dashboard',
    subtitle: 'Real-time overview of your directory, submissions, donations, and SEO health.',
    group: 'Overview',
  },
  sites: {
    title: 'All Websites',
    subtitle: 'Manage listings, drag-and-drop rankings, quick badges, logos, and live visibility.',
    group: 'Content',
  },
  featured: {
    title: 'Featured Websites',
    subtitle: 'Curate and review highlighted websites featured across AllSiteHub.',
    group: 'Content',
  },
  categories: {
    title: 'Categories',
    subtitle: 'Browse real category distribution, live counts, and add listings directly.',
    group: 'Content',
  },
  requests: {
    title: 'Submissions',
    subtitle: 'Review incoming requests with automated adult, spam, and duplicate filtering.',
    group: 'Content',
  },
  donations: {
    title: 'Donations & Wall',
    subtitle: 'Verify supporter payments, pin featured donors, and control the /donate page.',
    group: 'Community',
  },
  social: {
    title: 'Social & Links',
    subtitle: 'Manage official Discord, Help Desk, Telegram, and Reddit links globally.',
    group: 'Community',
  },
  seo: {
    title: 'SEO & Audit',
    subtitle: 'Audit listing metadata quality, custom logos, sitemap, and robots.txt.',
    group: 'Growth & SEO',
  },
  ads: {
    title: 'Advertisement Manager',
    subtitle: 'Manual ad slots, global switches, scheduling, campaigns, tracking, and external networks.',
    group: 'Growth & SEO',
  },
  ai_tools: {
    title: 'AI Importer & Tools',
    subtitle: 'Smart URL importer, bulk CSV/JSON import, duplicate scanner, and safe link checker.',
    group: 'Growth & SEO',
  },
  homepage: {
    title: 'Homepage Builder',
    subtitle: 'Control hero copy, promo banner, section visibility, order, and ad placements.',
    group: 'System',
  },
  site_control: {
    title: 'Site Control Center',
    subtitle: 'Branding, global SEO, announcements, maintenance mode, and live directory switches.',
    group: 'System',
  },
  settings: {
    title: 'Cache & Settings',
    subtitle: 'Purge CDN edge cache, bulk-refresh logos, configure visibility, and appearance.',
    group: 'System',
  },
};

const ADULT_KEYWORDS = [
  'porn', 'xxx', 'xvideo', 'xvideos', 'xnxx', 'pornhub', 'xhamster', 'hentai', 'erotic', 'erotica',
  'nsfw', 'nude', 'nudity', 'stripchat', 'onlyfans', 'fansly', 'redtube', 'youporn',
  'brazzers', 'chaturbate', 'eporner', 'spankbang', 'beeg', 'rule34', 'fetish',
  'hardcore', 'bhabhi', 'jav', 'tubegalore', 'fap', 'sex', 'sexy', 'cams', 'camwhores',
  'shemale', 'incest', 'masturbat', 'boobs', 'pussy', 'dick', 'cock', 'slut', 'threesome',
];

const UNNECESSARY_DOMAINS = new Set([
  'google.com', 'google.co.in', 'bing.com', 'yahoo.com', 'duckduckgo.com', 'baidu.com', 'yandex.com',
  'facebook.com', 'instagram.com', 'twitter.com', 'x.com', 'tiktok.com', 'reddit.com',
  'discord.com', 'discord.gg', 'telegram.org', 't.me', 'whatsapp.com', 'youtube.com', 'youtu.be',
  'wikipedia.org', 'bit.ly', 'tinyurl.com', 't.co', 'cutt.ly', 'is.gd',
]);

function cleanDomain(input: string): string {
  if (!input) return '';
  let str = input.trim().toLowerCase();
  str = str.replace(/^(?:https?:\/\/)?(?:www\.)?/i, '');
  str = str.split('/')[0].split('?')[0].split('#')[0];
  return str.trim();
}

function findMatchingSite(req: SiteRequest, siteList: Site[]): Site | undefined {
  const reqDom = cleanDomain(req.siteUrl);
  const reqName = req.siteName.trim().toLowerCase();
  const reqUrlClean = req.siteUrl.trim().toLowerCase().replace(/\/+$/, '');

  return siteList.find(s => {
    const sDom = cleanDomain(s.domain || s.url);
    const sUrlClean = s.url.trim().toLowerCase().replace(/\/+$/, '');
    const sName = s.name.trim().toLowerCase();
    if (reqDom && sDom && (reqDom === sDom || reqDom.endsWith('.' + sDom) || sDom.endsWith('.' + reqDom))) return true;
    if (reqUrlClean && sUrlClean && reqUrlClean === sUrlClean) return true;
    if (reqName && sName && reqName === sName) return true;
    return false;
  });
}

function checkAdultRequest(req: SiteRequest): { isAdult: boolean; reason?: string } {
  const text = `${req.siteName || ''} ${req.siteUrl || ''} ${req.reason || ''}`.toLowerCase();
  const domain = cleanDomain(req.siteUrl);
  const domainParts = domain.split(/[.-]/);
  for (const kw of ADULT_KEYWORDS) {
    if (domainParts.includes(kw)) return { isAdult: true, reason: `Adult keyword "${kw}" in domain` };
    const regex = new RegExp(`(?:^|[^a-z0-9])${kw}(?:$|[^a-z0-9])`, 'i');
    if (regex.test(text)) return { isAdult: true, reason: `Adult keyword "${kw}"` };
  }
  for (const target of req.targets || []) {
    const cat = (target.category || '').toLowerCase();
    if (cat.includes('adult') || cat.includes('nsfw') || cat.includes('18+') || cat.includes('porn')) {
      return { isAdult: true, reason: `18+ Category "${target.category}"` };
    }
  }
  return { isAdult: false };
}

function checkImproperOrUnnecessary(req: SiteRequest): { isImproper: boolean; reason?: string } {
  const raw = (req.siteUrl || '').trim();
  if (!raw) return { isImproper: true, reason: 'Empty or missing URL' };
  let urlToParse = raw;
  if (!/^https?:\/\//i.test(urlToParse)) urlToParse = 'https://' + urlToParse;
  try {
    const parsed = new URL(urlToParse);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (UNNECESSARY_DOMAINS.has(host)) return { isImproper: true, reason: `General platform: ${host}` };
    if (!host.includes('.')) return { isImproper: true, reason: `Missing extension: ${host}` };
    const parts = host.split('.');
    const tld = parts[parts.length - 1];
    if (!tld || tld.length < 2 || !/^[a-z]{2,24}$/i.test(tld)) return { isImproper: true, reason: `Invalid TLD: .${tld}` };
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return { isImproper: true, reason: `Raw IP: ${host}` };
  } catch {
    return { isImproper: true, reason: 'Malformed URL' };
  }
  return { isImproper: false };
}

function checkDuplicateRequest(req: SiteRequest, allRequests: SiteRequest[], siteList: Site[]): { isDuplicate: boolean; reason?: string } {
  const matched = findMatchingSite(req, siteList);
  if (matched) return { isDuplicate: true, reason: `Listed in "${matched.category}"` };
  const reqDom = cleanDomain(req.siteUrl);
  const reqUrl = (req.siteUrl || '').toLowerCase().trim().replace(/\/+$/, '');
  const sameReqs = allRequests.filter(r => {
    const otherDom = cleanDomain(r.siteUrl);
    const otherUrl = (r.siteUrl || '').toLowerCase().trim().replace(/\/+$/, '');
    return (reqDom && otherDom && reqDom === otherDom) || (reqUrl && otherUrl && reqUrl === otherUrl);
  });
  if (sameReqs.length > 1 && req.id !== sameReqs[0].id) {
    return { isDuplicate: true, reason: `Duplicate (${sameReqs.length} entries)` };
  }
  return { isDuplicate: false };
}

function notifyLiveFrontend() {
  try {
    if (typeof window !== 'undefined') {
      if ('BroadcastChannel' in window) {
        const bc = new BroadcastChannel('ash_live_sync');
        bc.postMessage({ type: 'DATA_CHANGED', timestamp: Date.now() });
        bc.close();
      }
      localStorage.setItem('ash_last_update_ts', String(Date.now()));
    }
  } catch {}
}

function csvCell(v: unknown): string {
  const s = String(v ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export default function AdminDashboard({
  panel,
  initialSites,
  initialRequests,
  initialDonations = [],
  initialSocialLinks = DEFAULT_SOCIAL_LINKS,
  initialSettings = { donationPageEnabled: true },
  categories: initialCategories,
  regions,
}: Props) {
  const router = useRouter();
  const apiSites = `/api/${panel}/sites`;
  const apiRequests = `/api/${panel}/requests`;
  const apiDonations = `/api/${panel}/donations`;
  const apiSocial = `/api/${panel}/social`;
  const apiSettings = `/api/${panel}/settings`;
  const apiAuth = `/api/${panel}/auth`;

  /* ── Shell & Theme State ── */
  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [chartGranularity, setChartGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [todayLabel, setTodayLabel] = useState('');

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    tone?: 'danger' | 'primary';
    action: () => Promise<void>;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const globalInputRef = useRef<HTMLInputElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const savedTheme = localStorage.getItem('ash_admin_theme');
        if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);
        const savedCol = localStorage.getItem('ash_admin_sidebar_collapsed');
        if (savedCol === '1') setSidebarCollapsed(true);
      } catch {}
      setTodayLabel(
        new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      );
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        globalInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [notifOpen]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('ash_admin_theme', next);
    } catch {}
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('ash_admin_sidebar_collapsed', next ? '1' : '0');
      } catch {}
      return next;
    });
  };

  const askConfirm = useCallback(
    (opts: {
      title: string;
      message: string;
      confirmLabel?: string;
      tone?: 'danger' | 'primary';
      action: () => Promise<void>;
    }) => {
      setConfirmState({ open: true, ...opts });
    },
    []
  );

  const runConfirm = async () => {
    if (!confirmState) return;
    setConfirmBusy(true);
    try {
      await confirmState.action();
    } finally {
      setConfirmBusy(false);
      setConfirmState(null);
    }
  };

  /* ── Data State (100% real backend connections preserved) ── */
  const [socialForm, setSocialForm] = useState<SocialLinks>(initialSocialLinks || DEFAULT_SOCIAL_LINKS);
  const [savingSocial, setSavingSocial] = useState(false);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(initialSettings || { donationPageEnabled: true });
  const [savingSettings, setSavingSettings] = useState(false);

  const [sites, setSites] = useState<Site[]>(initialSites);
  const [categoriesList, setCategoriesList] = useState<string[]>(initialCategories);
  const [siteSearch, setSiteSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'live' | 'hidden'>('all');
  const [syncingLive, setSyncingLive] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editSite, setEditSite] = useState<Site | null>(null);
  const [approvingRequestId, setApprovingRequestId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingHideId, setTogglingHideId] = useState<string | null>(null);
  const [refreshingLogoId, setRefreshingLogoId] = useState<string | null>(null);
  const [isFetchingDirect, setIsFetchingDirect] = useState(false);
  const [refreshAllBusy, setRefreshAllBusy] = useState(false);
  const [refreshAllResult, setRefreshAllResult] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [detected, setDetected] = useState<{ host: string; url: string; status: string } | null>(null);
  const logoHost = (() => {
    if (modalMode !== 'add' || form.faviconUrl.trim() || !form.url.trim()) return '';
    try {
      const raw = form.domain.trim() || form.url.trim();
      const host = new URL(raw.includes('://') ? raw : 'https://' + raw).hostname.replace(/^www\./, '');
      return host.includes('.') && !host.endsWith('.') ? host : '';
    } catch { return ''; }
  })();
  const preview = logoHost && detected?.host === logoHost ? detected : null;
  useEffect(() => {
    if (!logoHost || preview || submitting) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/' + panel + '/sites/logo-refresh', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain: logoHost }), signal: controller.signal,
        });
        const data = await res.json();
        if (!controller.signal.aborted) setDetected({
          host: logoHost, url: res.ok ? data.faviconUrl || '' : '', status: data.iconStatus,
        });
      } catch {
        if (!controller.signal.aborted) setDetected({ host: logoHost, url: '', status: 'failed' });
      }
    }, 700);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [logoHost, panel, preview, submitting]);

  const logoFileInputRef = useRef<HTMLInputElement | null>(null);

  const [donationsList, setDonationsList] = useState<Donation[]>(initialDonations);
  const [donationsLoading, setDonationsLoading] = useState(false);
  const [donationSearch, setDonationSearch] = useState('');
  const [donationStatusFilter, setDonationStatusFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [donationModal, setDonationModal] = useState<'add' | 'edit' | null>(null);
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);
  const [donationBusy, setDonationBusy] = useState(false);
  const [previewDonationScreenshot, setPreviewDonationScreenshot] = useState<{ src: string; donor: string } | null>(null);
  const [donationForm, setDonationForm] = useState({
    name: '',
    amount: 5,
    currency: '$',
    platform: 'Buy Me a Coffee',
    message: '',
    date: '',
    isFeatured: false,
    status: 'approved',
  });

  const [requests, setRequests] = useState<SiteRequest[]>(initialRequests);
  const [reqCategory, setReqCategory] = useState<'clean' | 'adult' | 'duplicates' | 'invalid' | 'all'>('clean');
  const [reqSearch, setReqSearch] = useState('');
  const [reqFilter, setReqFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [reqListingFilter, setReqListingFilter] = useState<'all' | 'listed' | 'not-listed'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => {
      setToastMsg(prev => (prev?.text === text ? null : prev));
    }, 4200);
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      showToast('Copied URL to clipboard', 'info');
      setTimeout(() => setCopiedId(prev => (prev === id ? null : prev)), 1800);
    }
  };

  /* ── API Refresh Helpers ── */
  const refreshSites = useCallback(async () => {
    try {
      const res = await fetch(apiSites);
      if (res.ok) {
        const data: Site[] = await res.json();
        setSites(data);
        const discovered = Array.from(new Set([...initialCategories, ...data.map(s => s.category).filter(Boolean)]));
        setCategoriesList(discovered);
      }
    } catch {}
  }, [apiSites, initialCategories]);

  const refreshRequests = useCallback(async () => {
    try {
      const res = await fetch(apiRequests);
      if (res.ok) setRequests(await res.json());
    } catch {}
  }, [apiRequests]);

  const refreshDonations = useCallback(async () => {
    try {
      setDonationsLoading(true);
      const res = await fetch(apiDonations);
      if (!res.ok) throw new Error('Failed to load donations');
      const data = await res.json();
      setDonationsList(data.donations || []);
    } catch {
      showToast('Failed to refresh supporters list', 'error');
    } finally {
      setDonationsLoading(false);
    }
  }, [apiDonations, showToast]);

  /* ── Settings & Social Handlers ── */
  const handleToggleDonationPage = async () => {
    const nextVal = siteSettings.donationPageEnabled === false;
    setSavingSettings(true);
    setSiteSettings(prev => ({ ...prev, donationPageEnabled: nextVal }));
    try {
      const res = await fetch(apiSettings, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ donationPageEnabled: nextVal }),
      });
      if (res.ok) {
        notifyLiveFrontend();
        showToast(
          nextVal
            ? 'Public donation page is now live.'
            : 'Public donation page is now hidden.'
        );
      } else {
        showToast('Failed to update donation page visibility', 'error');
        setSiteSettings(prev => ({ ...prev, donationPageEnabled: !nextVal }));
      }
    } catch {
      showToast('Error updating donation page visibility', 'error');
      setSiteSettings(prev => ({ ...prev, donationPageEnabled: !nextVal }));
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSocial(true);
    try {
      const res = await fetch(apiSocial, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(socialForm),
      });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.socialLinks) setSocialForm(data.socialLinks);
        notifyLiveFrontend();
        showToast('Community links saved and live.');
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(`Failed to save: ${err.error || 'Server error'}`, 'error');
      }
    } catch {
      showToast('Network error while saving social links.', 'error');
    } finally {
      setSavingSocial(false);
    }
  };

  const handleForceSync = async () => {
    setSyncingLive(true);
    try {
      const res = await fetch(`/api/${panel}/sync`, { method: 'POST' });
      if (res.ok) {
        notifyLiveFrontend();
        const data = await res.json();
        const cfStatus = data.cloudflare?.success ? 'Edge cache purged' : 'Server revalidated';
        showToast(`Live sync complete. ${cfStatus} (${data.sitesCount} sites).`);
        await Promise.all([refreshSites(), refreshRequests()]);
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(`Sync error: ${err.error || 'Check server logs'}`, 'error');
      }
    } catch {
      showToast('Network error during live cache purge.', 'error');
    } finally {
      setSyncingLive(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['id', 'name', 'url', 'domain', 'category', 'regions', 'description', 'isTrusted', 'isNew', 'isFeatured', 'isDownload', 'isAdsFree', 'isHidden', 'order'];
    const lines = [headers.join(',')];
    for (const s of sites) {
      lines.push(
        [
          s.id, s.name, s.url, s.domain, s.category,
          (s.regions || []).join('|'),
          s.description ?? '',
          s.isTrusted ? 1 : 0,
          s.isNew ? 1 : 0,
          s.isFeatured ? 1 : 0,
          s.isDownload ? 1 : 0,
          s.isAdsFree ? 1 : 0,
          s.isHidden ? 1 : 0,
          s.order ?? 0,
        ].map(csvCell).join(',')
      );
    }
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'allsitehub-websites.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${sites.length} websites to CSV`, 'info');
  };

  const logout = async () => {
    try {
      localStorage.removeItem('ash_is_admin');
    } catch {}
    await fetch(apiAuth, { method: 'DELETE' });
    router.push(`/${panel}/login`);
    router.refresh();
  };

  /* ── Site CRUD Handlers ── */
  const handleToggleTag = async (site: Site, tagKey: SiteTagKey) => {
    const tagSlug = TAG_SLUG_MAP[tagKey];
    const currentVal = Boolean(site[tagKey] || site.tags?.includes(tagSlug));
    const updatedVal = !currentVal;
    const tags = new Set(site.tags || []);
    if (updatedVal) tags.add(tagSlug);
    else tags.delete(tagSlug);

    setSites(prev => prev.map(s => (s.id === site.id ? { ...s, [tagKey]: updatedVal, tags: Array.from(tags) } : s)));
    try {
      const res = await fetch(apiSites, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: site.id, [tagKey]: updatedVal, tags: Array.from(tags) }),
      });
      if (res.ok) {
        notifyLiveFrontend();
        showToast(`${site.name}: ${tagSlug} ${updatedVal ? 'enabled' : 'disabled'}`);
      } else {
        await refreshSites();
        showToast('Failed to update badge on server.', 'error');
      }
    } catch {
      await refreshSites();
      showToast('Network error updating badge.', 'error');
    }
  };

  const handleToggleHide = async (site: Site) => {
    if (togglingHideId === site.id) return;
    const nextHidden = !site.isHidden;
    setTogglingHideId(site.id);
    setSites(prev => prev.map(s => (s.id === site.id ? { ...s, isHidden: nextHidden } : s)));
    try {
      const res = await fetch(apiSites, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: site.id, isHidden: nextHidden }),
      });
      if (res.ok) {
        notifyLiveFrontend();
        showToast(nextHidden ? `"${site.name}" hidden from public site.` : `"${site.name}" is now live.`);
      } else {
        await refreshSites();
        showToast('Failed to update visibility.', 'error');
      }
    } catch {
      await refreshSites();
      showToast('Network error updating visibility.', 'error');
    } finally {
      setTogglingHideId(prev => (prev === site.id ? null : prev));
    }
  };

  const openAdd = (presetCategory?: string) => {
    const defaultCat = presetCategory || (selectedCategory !== 'all' ? selectedCategory : (categoriesList[0] ?? 'Movies & Shows'));
    setForm({ ...EMPTY_FORM, category: defaultCat });
    setIsCustomCategory(false);
    setCustomCategoryInput('');
    setEditSite(null);
    setApprovingRequestId(null);
    setFormError('');
    setModalMode('add');
  };

  const openEdit = (site: Site) => {
    setForm({
      name: site.name,
      url: site.url,
      description: site.description ?? '',
      domain: site.domain,
      faviconUrl: site.faviconUrl ?? '',
      category: site.category,
      regions: site.regions,
      isTrusted: site.isTrusted,
      isNew: site.isNew,
      isFeatured: site.isFeatured,
      isDownload: Boolean(site.isDownload || site.tags?.includes('download')),
      isAdsFree: Boolean(site.isAdsFree || site.tags?.includes('ads-free')),
    });
    setIsCustomCategory(!categoriesList.includes(site.category));
    setCustomCategoryInput(!categoriesList.includes(site.category) ? site.category : '');
    setEditSite(site);
    setApprovingRequestId(null);
    setFormError('');
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditSite(null);
    setApprovingRequestId(null);
    setFormError('');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalMode) closeModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.url.trim()) {
      setFormError('Name and URL are required.');
      return;
    }
    setSubmitting(true);
    try {
      let cleanUrl = form.url.trim();
      if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
        cleanUrl = `https://${cleanUrl}`;
      }
      let domain = form.domain.trim();
      if (!domain) {
        try {
          domain = new URL(cleanUrl).hostname.replace(/^www\./, '');
        } catch {
          domain = cleanUrl.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
        }
      }
      const finalCategory = isCustomCategory && customCategoryInput.trim() ? customCategoryInput.trim() : form.category;
      const tags: string[] = [];
      if (form.isTrusted) tags.push('trusted');
      if (form.isNew) tags.push('new');
      if (form.isFeatured) tags.push('featured');
      if (form.isDownload) tags.push('download');
      if (form.isAdsFree) tags.push('ads-free');
      if (editSite?.tags?.includes('in')) tags.push('in');

      const trimmedFavicon = form.faviconUrl?.trim();
      const payload = {
        ...form,
        url: cleanUrl,
        domain,
        category: finalCategory,
        tags,
        faviconUrl: trimmedFavicon || preview?.url || '',
        ...(preview?.url ? { manualLogo: false, iconStatus: preview.status } : {}),
        customLogo: Boolean(trimmedFavicon && !trimmedFavicon.includes('google.com/s2/favicons')),
      };

      const res = await fetch(
        apiSites,
        modalMode === 'edit'
          ? { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, id: editSite!.id }) }
          : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
      );

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setFormError(err.error ?? 'Failed to save site');
        return;
      }

      if (approvingRequestId) {
        try {
          await fetch(apiRequests, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: approvingRequestId, status: 'approved' }),
          });
          await refreshRequests();
        } catch {}
      }

      notifyLiveFrontend();
      await refreshSites();
      closeModal();
      showToast(modalMode === 'edit' ? `"${payload.name}" updated live.` : `"${payload.name}" published live.`);
    } catch {
      setFormError('Network error while saving site.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFetchDirectLogo = async (directUrlInput?: string) => {
    const rawUrl = (directUrlInput || form.faviconUrl || '').trim();
    if (!rawUrl) {
      setFormError('Please paste an image URL first.');
      return;
    }
    const siteId = editSite?.id;
    let domain = form.domain.trim();
    if (!domain && form.url.trim()) {
      try {
        const u = form.url.trim().startsWith('http') ? form.url.trim() : `https://${form.url.trim()}`;
        domain = new URL(u).hostname.replace(/^www\./, '');
      } catch {}
    }
    setIsFetchingDirect(true);
    setFormError('');
    try {
      const res = await fetch(`/api/${panel}/sites/logo-refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId, domain: domain || undefined, directUrl: rawUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.faviconUrl) {
        setField('faviconUrl', data.faviconUrl);
        showToast('Logo fetched successfully.');
        if (siteId) {
          notifyLiveFrontend();
          await refreshSites();
        }
      } else {
        const msg = data.error || 'Failed to fetch logo from direct link.';
        setFormError(msg);
        showToast(msg, 'error');
      }
    } catch {
      setFormError('Network error while fetching logo.');
      showToast('Network error while fetching logo.', 'error');
    } finally {
      setIsFetchingDirect(false);
    }
  };

  const handleRefreshLogo = async () => {
    const siteId = editSite?.id;
    let cleanUrl = form.url.trim();
    if (cleanUrl && !cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
      cleanUrl = `https://${cleanUrl}`;
    }
    let domain = form.domain.trim();
    if (!domain && cleanUrl) {
      try {
        domain = new URL(cleanUrl).hostname.replace(/^www\./, '');
      } catch {
        domain = cleanUrl.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
      }
    }
    if (!domain) {
      setFormError('Enter a URL or domain first to detect logo.');
      return;
    }
    setRefreshingLogoId(siteId ?? domain);
    setFormError('');
    try {
      const res = await fetch(`/api/${panel}/sites/logo-refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteId ? { siteId, domain } : { domain }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.faviconUrl) {
          setField('faviconUrl', data.faviconUrl);
          showToast(`Logo detected for ${domain}`);
          if (siteId) {
            notifyLiveFrontend();
            await refreshSites();
          }
        }
      } else {
        const data = await res.json().catch(() => ({}));
        setFormError(data.error || 'Logo auto-fetch failed.');
      }
    } catch {
      setFormError('Network error during logo refresh.');
    } finally {
      setRefreshingLogoId(null);
    }
  };

  const handleRefreshAllLogos = (mode: 'missing' | 'failed' | 'all' = 'missing') => {
    const isAll = mode === 'all';
    askConfirm({
      title: isAll ? 'Force Refresh All Auto Icons' : 'Retry Missing / Failed Icons',
      message: isAll
        ? 'Re-fetches icons for all non-manual websites. Manually uploaded logos remain protected.'
        : 'Scans missing, failed, or fallback CDN icons and attempts to fetch sharper local logos. Manual uploads stay protected.',
      confirmLabel: isAll ? 'Refresh All Icons' : 'Retry Missing / Failed',
      tone: 'primary',
      action: async () => {
        setRefreshAllBusy(true);
        setRefreshAllResult(null);
        try {
          const res = await fetch(`/api/${panel}/sites/auto-fetch-logos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mode }),
          });
          if (res.ok) {
            const data = await res.json();
            const summary = `Updated ${data.updatedCount} (${data.fetchedCount ?? 0} fetched, ${data.defaultCount ?? 0} default, ${data.failedCount ?? 0} failed, ${data.skippedManual ?? 0} manual skipped)`;
            setRefreshAllResult(summary);
            showToast(summary);
            await refreshSites();
          } else {
            setRefreshAllResult('Refresh failed — check server logs');
            showToast('Bulk logo refresh failed.', 'error');
          }
        } catch {
          setRefreshAllResult('Network error');
          showToast('Network error during bulk logo refresh.', 'error');
        } finally {
          setRefreshAllBusy(false);
        }
      },
    });
  };

  const handleDeleteSite = (id: string, name: string) => {
    askConfirm({
      title: 'Delete Website',
      message: `Permanently delete "${name}" from AllSiteHub? This action cannot be undone.`,
      confirmLabel: 'Delete Site',
      action: async () => {
        setDeletingId(id);
        try {
          const res = await fetch(`${apiSites}?id=${id}`, { method: 'DELETE' });
          if (res.ok) {
            notifyLiveFrontend();
            setSites(prev => prev.filter(s => s.id !== id));
            showToast(`"${name}" deleted and cache purged.`);
          } else {
            showToast(`Failed to delete "${name}".`, 'error');
          }
        } catch {
          showToast('Network error while deleting.', 'error');
        } finally {
          setDeletingId(null);
        }
      },
    });
  };

  /* ── Donation Handlers ── */
  const openAddDonation = () => {
    setEditingDonation(null);
    setDonationForm({
      name: '',
      amount: 5,
      currency: '$',
      platform: 'Buy Me a Coffee',
      message: '',
      date: new Date().toISOString().split('T')[0],
      isFeatured: false,
      status: 'approved',
    });
    setDonationModal('add');
  };

  const openEditDonation = (d: Donation) => {
    setEditingDonation(d);
    setDonationForm({
      name: d.name,
      amount: d.amount,
      currency: d.currency || '$',
      platform: d.platform || 'Buy Me a Coffee',
      message: d.message || '',
      date: d.date || new Date().toISOString().split('T')[0],
      isFeatured: !!d.isFeatured,
      status: d.status || 'approved',
    });
    setDonationModal('edit');
  };

  const handleSaveDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donationForm.name.trim() || donationForm.amount <= 0) {
      showToast('Name and amount greater than 0 are required', 'error');
      return;
    }
    try {
      setDonationBusy(true);
      if (donationModal === 'add') {
        const res = await fetch(apiDonations, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(donationForm),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add supporter');
        setDonationsList(prev => [data.donation, ...prev]);
        notifyLiveFrontend();
        showToast(`Added supporter "${data.donation.name}".`);
      } else if (donationModal === 'edit' && editingDonation) {
        const res = await fetch(apiDonations, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingDonation.id, ...donationForm }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update supporter');
        if (donationForm.status === 'declined' || donationForm.status === 'rejected') {
          setDonationsList(prev => prev.filter(d => d.id !== editingDonation.id));
          notifyLiveFrontend();
          showToast(`Supporter "${donationForm.name}" declined & removed.`, 'info');
        } else {
          setDonationsList(prev => prev.map(d => (d.id === editingDonation.id ? data.donation : d)));
          notifyLiveFrontend();
          showToast(`Updated supporter "${data.donation.name}".`);
        }
      }
      setDonationModal(null);
      setEditingDonation(null);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setDonationBusy(false);
    }
  };

  const handleDeleteDonation = (id: string, name: string) => {
    askConfirm({
      title: 'Delete Supporter Record',
      message: `Permanently delete the record for "${name}"?`,
      confirmLabel: 'Delete Record',
      action: async () => {
        try {
          const res = await fetch(`${apiDonations}?id=${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Failed to delete');
          setDonationsList(prev => prev.filter(d => d.id !== id));
          notifyLiveFrontend();
          showToast(`Deleted "${name}"`, 'info');
        } catch (err: unknown) {
          showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
        }
      },
    });
  };

  const handleToggleFeaturedDonation = async (d: Donation) => {
    const updatedVal = !d.isFeatured;
    setDonationsList(prev => prev.map(item => (item.id === d.id ? { ...item, isFeatured: updatedVal } : item)));
    try {
      const res = await fetch(apiDonations, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: d.id, isFeatured: updatedVal }),
      });
      if (!res.ok) throw new Error('Failed');
      notifyLiveFrontend();
      showToast(`${d.name} ${updatedVal ? 'pinned as featured' : 'unpinned'}`);
    } catch {
      await refreshDonations();
      showToast('Error updating featured status', 'error');
    }
  };

  const handleToggleVerifyDonation = async (d: Donation) => {
    const isApproved = d.status === 'approved' || d.status === 'verified';
    const nextStatus = isApproved ? 'pending_verification' : 'approved';
    setDonationsList(prev => prev.map(item => (item.id === d.id ? { ...item, status: nextStatus } : item)));
    try {
      const res = await fetch(apiDonations, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: d.id, status: nextStatus }),
      });
      if (!res.ok) throw new Error('Failed');
      notifyLiveFrontend();
      showToast(nextStatus === 'approved' ? `${d.name} approved live.` : `${d.name} moved to pending.`);
    } catch {
      await refreshDonations();
      showToast('Error updating status', 'error');
    }
  };

  /* ── Request Handlers ── */
  const updateReqStatus = async (id: string, status: 'approved' | 'rejected') => {
    setUpdatingId(id);
    try {
      const res = await fetch(apiRequests, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        notifyLiveFrontend();
        if (status === 'rejected') {
          setRequests(prev => prev.filter(r => r.id !== id));
          showToast('Request rejected and removed.', 'info');
        } else {
          const data = await res.json();
          const updatedReq = data.request || data;
          setRequests(prev => prev.map(r => (r.id === id ? updatedReq : r)));
          await refreshSites();
          showToast('Request approved and published live.');
        }
      } else {
        showToast('Failed to update request status.', 'error');
      }
    } catch {
      showToast('Network error updating request.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const approveAndEdit = (req: SiteRequest) => {
    let domain = req.siteUrl;
    try {
      domain = new URL(req.siteUrl).hostname.replace(/^www\./, '');
    } catch {}
    const targetCat = (req.targets && req.targets[0]?.category) || categoriesList[0] || 'Movies & Shows';
    const targetRegions = req.targets && req.targets.length > 0
      ? Array.from(new Set(req.targets.map(t => t.region).filter(Boolean)))
      : ['Global'];
    setForm({
      name: req.siteName,
      url: req.siteUrl,
      description: req.reason ? req.reason.trim() : `Visit ${req.siteName}.`,
      domain,
      faviconUrl: '',
      category: targetCat,
      regions: targetRegions.length > 0 ? targetRegions : ['Global'],
      isTrusted: false,
      isNew: true,
      isFeatured: false,
      isDownload: false,
      isAdsFree: false,
    });
    setIsCustomCategory(!categoriesList.includes(targetCat));
    setCustomCategoryInput(!categoriesList.includes(targetCat) ? targetCat : '');
    setEditSite(null);
    setApprovingRequestId(req.id);
    setFormError('');
    setModalMode('add');
  };

  const deleteRequest = (id: string) => {
    askConfirm({
      title: 'Delete Submission',
      message: 'Permanently remove this user request from the database?',
      confirmLabel: 'Delete Request',
      action: async () => {
        try {
          const res = await fetch(`${apiRequests}?id=${id}`, { method: 'DELETE' });
          if (res.ok) {
            setRequests(prev => prev.filter(r => r.id !== id));
            showToast('Request deleted.', 'info');
          } else {
            showToast('Failed to delete request.', 'error');
          }
        } catch {
          showToast('Network error deleting request.', 'error');
        }
      },
    });
  };

  const deleteMultipleRequests = (ids: string[], label: string) => {
    if (ids.length === 0) return;
    askConfirm({
      title: `Delete ${ids.length} ${label}?`,
      message: 'This permanently deletes all matching requests from the database and cannot be undone.',
      confirmLabel: `Delete All (${ids.length})`,
      action: async () => {
        setBatchBusy(true);
        try {
          const res = await fetch(`${apiRequests}?ids=${ids.join(',')}`, { method: 'DELETE' });
          if (res.ok) {
            const setIds = new Set(ids);
            setRequests(prev => prev.filter(r => !setIds.has(r.id)));
            showToast(`Deleted ${ids.length} ${label}.`, 'info');
          } else {
            showToast('Batch deletion failed.', 'error');
          }
        } catch {
          showToast('Network error during batch delete.', 'error');
        } finally {
          setBatchBusy(false);
        }
      },
    });
  };

  const handleAcceptAllShowing = () => {
    if (filteredReqs.length === 0) return;
    const count = filteredReqs.length;
    askConfirm({
      title: `Approve ${count} Submissions?`,
      message: `All ${count} currently shown websites will be published live to the directory immediately.`,
      confirmLabel: `Approve All (${count})`,
      tone: 'primary',
      action: async () => {
        setBatchBusy(true);
        try {
          const ids = filteredReqs.map(c => c.req.id);
          const res = await fetch(apiRequests, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids, status: 'approved' }),
          });
          if (res.ok) {
            notifyLiveFrontend();
            await Promise.all([refreshSites(), refreshRequests()]);
            showToast(`Published ${count} websites live.`);
          } else {
            showToast('Batch approval failed.', 'error');
          }
        } catch {
          showToast('Network error during batch approval.', 'error');
        } finally {
          setBatchBusy(false);
        }
      },
    });
  };

  /* ── Derived Analytics & Real Metrics (ZERO fake data) ── */
  const classifiedRequests = useMemo(
    () =>
      requests.map(req => {
        const adult = checkAdultRequest(req);
        const improper = checkImproperOrUnnecessary(req);
        const duplicate = checkDuplicateRequest(req, requests, sites);
        return { req, adult, improper, duplicate, isClean: !adult.isAdult && !improper.isImproper && !duplicate.isDuplicate };
      }),
    [requests, sites]
  );

  const requestCounts = useMemo(() => {
    let clean = 0;
    let adult = 0;
    let duplicates = 0;
    let invalid = 0;
    for (const c of classifiedRequests) {
      if (c.adult.isAdult) adult++;
      else if (c.improper.isImproper) invalid++;
      else if (c.duplicate.isDuplicate) duplicates++;
      if (c.isClean) clean++;
    }
    return { clean, adult, duplicates, invalid, total: requests.length };
  }, [classifiedRequests, requests.length]);

  const stats = useMemo(
    () => ({
      total: sites.length,
      live: sites.filter(s => !s.isHidden).length,
      hidden: sites.filter(s => Boolean(s.isHidden)).length,
      trusted: sites.filter(s => s.isTrusted).length,
      newSites: sites.filter(s => s.isNew).length,
      featured: sites.filter(s => s.isFeatured).length,
      withDescription: sites.filter(s => (s.description ?? '').trim().length >= 15).length,
      withCustomLogo: sites.filter(s => Boolean(s.faviconUrl && !s.faviconUrl.includes('google.com/s2/favicons'))).length,
    }),
    [sites]
  );

  const pendingCleanCount = useMemo(
    () => classifiedRequests.filter(c => c.isClean && c.req.status === 'pending').length,
    [classifiedRequests]
  );

  const pendingDonationsCount = useMemo(
    () => donationsList.filter(d => d.status !== 'approved' && d.status !== 'verified' && d.status !== 'declined' && d.status !== 'rejected').length,
    [donationsList]
  );

  const approvedDonationsCount = useMemo(
    () => donationsList.filter(d => d.status === 'approved' || d.status === 'verified').length,
    [donationsList]
  );

  const totalDonationsAmount = useMemo(
    () =>
      donationsList
        .filter(d => d.status === 'approved' || d.status === 'verified')
        .reduce((acc, d) => acc + (Number(d.amount) || 0), 0),
    [donationsList]
  );

  const requestListingStats = useMemo(() => {
    let listed = 0;
    for (const r of requests) if (findMatchingSite(r, sites)) listed++;
    return { listed, notListed: requests.length - listed, total: requests.length };
  }, [requests, sites]);

  const categoryBreakdown = useMemo(
    () =>
      categoriesList
        .map(name => {
          const list = sites.filter(s => s.category?.toLowerCase() === name.toLowerCase());
          return {
            name,
            total: list.length,
            live: list.filter(s => !s.isHidden).length,
            hidden: list.filter(s => Boolean(s.isHidden)).length,
            trusted: list.filter(s => s.isTrusted).length,
            featured: list.filter(s => s.isFeatured).length,
          };
        })
        .sort((a, b) => b.total - a.total),
    [categoriesList, sites]
  );

  // Real time-series derived strictly from actual request submittedAt timestamps & donation dates
  const activitySeries = useMemo(() => {
    const reqBuckets = new Map<string, number>();
    const donBuckets = new Map<string, number>();

    const formatKey = (ts: number) => {
      const d = new Date(ts);
      if (Number.isNaN(d.getTime())) return null;
      if (chartGranularity === 'monthly') return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      if (chartGranularity === 'weekly') {
        const copy = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
        const day = copy.getUTCDay();
        copy.setUTCDate(copy.getUTCDate() - day);
        return copy.toISOString().slice(5, 10);
      }
      return d.toISOString().slice(5, 10);
    };

    for (const r of requests) {
      const k = formatKey(r.submittedAt);
      if (k) reqBuckets.set(k, (reqBuckets.get(k) ?? 0) + 1);
    }
    for (const d of donationsList) {
      const ts = d.createdAt ?? Date.parse(d.date || '');
      const k = formatKey(ts);
      if (k) donBuckets.set(k, (donBuckets.get(k) ?? 0) + 1);
    }

    const keys = Array.from(new Set([...reqBuckets.keys(), ...donBuckets.keys()])).sort().slice(-14);
    return keys.map(label => ({
      label,
      value: reqBuckets.get(label) ?? 0,
      secondary: donBuckets.get(label) ?? 0,
    }));
  }, [requests, donationsList, chartGranularity]);

  const seoHealth = useMemo(() => {
    const total = Math.max(1, stats.total);
    const descPct = Math.round((stats.withDescription / total) * 100);
    const logoPct = Math.round((stats.withCustomLogo / total) * 100);
    const livePct = Math.round((stats.live / total) * 100);
    const score = stats.total === 0 ? 0 : Math.round(descPct * 0.45 + logoPct * 0.25 + livePct * 0.3);
    return { descPct, logoPct, livePct, score };
  }, [stats]);

  /* ── Filtering ── */
  const effectiveSiteQuery = (siteSearch || globalSearch).trim().toLowerCase();

  const filteredSites = useMemo(() => {
    let list = sites;
    if (section === 'featured') list = list.filter(s => s.isFeatured);
    if (selectedCategory !== 'all' && section === 'sites') {
      list = list.filter(s => s.category?.toLowerCase() === selectedCategory.toLowerCase());
    }
    if (visibilityFilter === 'live') list = list.filter(s => !s.isHidden);
    else if (visibilityFilter === 'hidden') list = list.filter(s => Boolean(s.isHidden));
    if (effectiveSiteQuery) {
      list = list.filter(
        s =>
          s.name.toLowerCase().includes(effectiveSiteQuery) ||
          s.domain.toLowerCase().includes(effectiveSiteQuery) ||
          s.category.toLowerCase().includes(effectiveSiteQuery)
      );
    }
    return list;
  }, [sites, section, selectedCategory, visibilityFilter, effectiveSiteQuery]);

  const filteredReqs = (() => {
    let list = [...classifiedRequests];
    if (reqCategory === 'clean') list = list.filter(c => c.isClean);
    else if (reqCategory === 'adult') list = list.filter(c => c.adult.isAdult);
    else if (reqCategory === 'duplicates') list = list.filter(c => c.duplicate.isDuplicate);
    else if (reqCategory === 'invalid') list = list.filter(c => c.improper.isImproper);
    if (reqFilter !== 'all') list = list.filter(c => c.req.status === reqFilter);
    if (reqListingFilter === 'listed') list = list.filter(c => Boolean(findMatchingSite(c.req, sites)));
    else if (reqListingFilter === 'not-listed') list = list.filter(c => !findMatchingSite(c.req, sites));
    const q = (reqSearch || globalSearch).trim().toLowerCase();
    if (q) {
      list = list.filter(
        c =>
          c.req.siteName.toLowerCase().includes(q) ||
          c.req.siteUrl.toLowerCase().includes(q) ||
          (c.req.reason && c.req.reason.toLowerCase().includes(q))
      );
    }
    return list;
  })();

  const filteredDonations = useMemo(() => {
    let list = donationsList;
    if (donationStatusFilter === 'pending') {
      list = list.filter(d => d.status !== 'approved' && d.status !== 'verified' && d.status !== 'declined' && d.status !== 'rejected');
    } else if (donationStatusFilter === 'approved') {
      list = list.filter(d => d.status === 'approved' || d.status === 'verified');
    }
    const q = (donationSearch || globalSearch).trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      d =>
        d.name.toLowerCase().includes(q) ||
        (d.message && d.message.toLowerCase().includes(q)) ||
        (d.platform && d.platform.toLowerCase().includes(q)) ||
        (d.whatsapp && d.whatsapp.toLowerCase().includes(q)) ||
        (d.email && d.email.toLowerCase().includes(q))
    );
  }, [donationsList, donationSearch, donationStatusFilter, globalSearch]);

  const setField = (k: keyof typeof EMPTY_FORM, v: unknown) => setForm(prev => ({ ...prev, [k]: v }));

  const navGroups: {
    label: string;
    items: {
      id: AdminSection;
      label: string;
      icon: React.ReactNode;
      badge?: number;
      alert?: boolean;
    }[];
  }[] = [
    {
      label: 'Overview',
      items: [{ id: 'overview', label: 'Dashboard', icon: <IconDashboard size={17} /> }],
    },
    {
      label: 'Content',
      items: [
        { id: 'sites', label: 'All Websites', icon: <IconGlobe size={17} />, badge: stats.total },
        { id: 'featured', label: 'Featured', icon: <IconStar size={17} />, badge: stats.featured },
        { id: 'categories', label: 'Categories', icon: <IconFolder size={17} />, badge: categoriesList.length },
        {
          id: 'requests',
          label: 'Submissions',
          icon: <IconInbox size={17} />,
          badge: pendingCleanCount > 0 ? pendingCleanCount : undefined,
          alert: pendingCleanCount > 0,
        },
      ],
    },
    {
      label: 'Community',
      items: [
        {
          id: 'donations',
          label: 'Donations & Wall',
          icon: <IconHeart size={17} />,
          badge: pendingDonationsCount > 0 ? pendingDonationsCount : undefined,
          alert: pendingDonationsCount > 0,
        },
        { id: 'social', label: 'Social & Links', icon: <IconShare size={17} /> },
      ],
    },
    {
      label: 'Growth & SEO',
      items: [
        { id: 'ads', label: 'Advertisement Manager', icon: <IconZap size={17} /> },
        { id: 'seo', label: 'SEO & Audit', icon: <IconSearchCheck size={17} /> },
        { id: 'ai_tools', label: 'AI Importer & Tools', icon: <IconSparkle size={17} /> },
      ],
    },
    {
      label: 'System',
      items: [
        { id: 'homepage', label: 'Homepage Builder', icon: <IconDashboard size={17} /> },
        { id: 'site_control', label: 'Site Control Center', icon: <IconShield size={17} /> },
        { id: 'settings', label: 'Cache & Settings', icon: <IconSettings size={17} /> },
      ],
    },
  ];

  const notificationCount = pendingCleanCount + pendingDonationsCount;
  const activeMeta = SECTION_META[section];

  const goSection = (id: AdminSection) => {
    setSection(id);
    setMobileMenuOpen(false);
    setNotifOpen(false);
  };

  /* ══════════════════ RENDER ══════════════════ */
  return (
    <div data-admin-shell="true" data-admin-theme={theme}>
      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: 22,
            right: 22,
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '11px 16px',
            borderRadius: 12,
            background: 'var(--ash-surface)',
            border: `1px solid ${
              toastMsg.type === 'error'
                ? 'rgba(244,63,94,0.45)'
                : toastMsg.type === 'info'
                ? 'rgba(59,130,246,0.45)'
                : 'rgba(16,185,129,0.45)'
            }`,
            color: 'var(--ash-text)',
            fontSize: 12.5,
            fontWeight: 600,
            boxShadow: 'var(--ash-shadow-lg)',
            maxWidth: 380,
          }}
          className="ash-modal-panel"
        >
          <span
            style={{
              color:
                toastMsg.type === 'error'
                  ? 'var(--ash-rose-text)'
                  : toastMsg.type === 'info'
                  ? 'var(--ash-blue-text)'
                  : 'var(--ash-emerald-text)',
              display: 'flex',
            }}
          >
            {toastMsg.type === 'error' ? <IconAlert size={16} /> : <IconCheck size={16} />}
          </span>
          <span style={{ flex: 1 }}>{toastMsg.text}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            aria-label="Dismiss notification"
            style={{ background: 'none', border: 'none', color: 'var(--ash-muted)', cursor: 'pointer', padding: 2, display: 'flex' }}
          >
            <IconX size={14} />
          </button>
        </div>
      )}

      <div className="ash-layout">
        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <div className="ash-backdrop" onClick={() => setMobileMenuOpen(false)} />
        )}

        {/* ── Collapsible Left Sidebar ── */}
        <aside
          className={`ash-sidebar ${sidebarCollapsed ? 'is-collapsed' : ''} ${mobileMenuOpen ? 'is-mobile-open' : ''}`}
          aria-label="Admin navigation"
        >
          {/* Brand Header */}
          <div
            style={{
              height: 'var(--ash-topbar-h)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: sidebarCollapsed ? 'center' : 'space-between',
              padding: sidebarCollapsed ? '0 12px' : '0 16px',
              borderBottom: '1px solid var(--ash-border)',
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() => goSection('overview')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                minWidth: 0,
              }}
              title="AllSiteHub Admin"
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 14px rgba(124,58,237,0.32)',
                  flexShrink: 0,
                  overflow: 'hidden',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icon.png?v=20261020"
                  alt="AllSiteHub"
                  width={22}
                  height={22}
                  style={{ width: 22, height: 22, objectFit: 'contain' }}
                />
              </div>
              {!sidebarCollapsed && (
                <div style={{ textAlign: 'left', minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ash-text)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                    AllSiteHub
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--ash-accent-text)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
                    Admin Console
                  </div>
                </div>
              )}
            </button>

            {mobileMenuOpen && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="ash-btn ash-btn-icon"
                aria-label="Close sidebar"
                style={{ border: 'none', background: 'transparent' }}
              >
                <IconX size={16} />
              </button>
            )}
          </div>

          {/* Nav Groups */}
          <nav style={{ flex: 1, overflowY: 'auto', padding: '16px 10px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            {navGroups.map(group => (
              <div key={group.label}>
                {!sidebarCollapsed && <div className="ash-nav-group-label">{group.label}</div>}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {group.items.map(item => {
                    const active = section === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goSection(item.id)}
                        title={sidebarCollapsed ? item.label : undefined}
                        className={`ash-nav-item ${active ? 'is-active' : ''} ${sidebarCollapsed ? 'is-collapsed' : ''}`}
                      >
                        <span className="ash-nav-icon" style={{ display: 'flex' }}>
                          {item.icon}
                        </span>
                        {!sidebarCollapsed && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
                        {!sidebarCollapsed && item.badge !== undefined && (
                          <span className={`ash-nav-badge ${item.alert ? 'is-alert' : ''}`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Bottom Admin Profile & Logout */}
          <div style={{ borderTop: '1px solid var(--ash-border)', padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: sidebarCollapsed ? '6px 0' : '8px 10px',
                justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                borderRadius: 10,
                background: sidebarCollapsed ? 'transparent' : 'var(--ash-surface-2)',
                border: sidebarCollapsed ? 'none' : '1px solid var(--ash-border)',
              }}
              title="Administrator"
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: 'var(--ash-accent-soft)',
                  border: '1px solid var(--ash-accent-border)',
                  color: 'var(--ash-accent-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IconShield size={14} />
              </div>
              {!sidebarCollapsed && (
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ash-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Administrator
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--ash-emerald-text)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
                    Live Sync Ready
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={logout}
              title={sidebarCollapsed ? 'Sign out' : undefined}
              className={`ash-nav-item ${sidebarCollapsed ? 'is-collapsed' : ''}`}
              style={{ color: 'var(--ash-rose-text)' }}
            >
              <IconLogout size={16} />
              {!sidebarCollapsed && <span>Sign out</span>}
            </button>
          </div>
        </aside>

        {/* ── Main Content Area ── */}
        <div className={`ash-main-wrap ${sidebarCollapsed ? 'is-collapsed' : ''}`}>
          {/* Sticky Top Command Bar */}
          <header className="ash-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <button
                type="button"
                className="ash-btn ash-btn-icon ash-mobile-menu-btn"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
              >
                <IconMenu size={17} />
              </button>
              <button
                type="button"
                className="ash-btn ash-btn-icon ash-collapse-btn"
                onClick={toggleSidebar}
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? <IconChevronRight size={16} /> : <IconChevronLeft size={16} />}
              </button>

              <div className="ash-hide-sm" style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, minWidth: 0 }}>
                <span style={{ color: 'var(--ash-muted)' }}>{activeMeta.group}</span>
                <span style={{ color: 'var(--ash-muted)' }}>/</span>
                <span style={{ color: 'var(--ash-text)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {activeMeta.title}
                </span>
              </div>
            </div>

            {/* Global Search */}
            <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 380 }}>
              <span
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--ash-muted)',
                  display: 'flex',
                  pointerEvents: 'none',
                }}
              >
                <IconSearch size={14} />
              </span>
              <input
                ref={globalInputRef}
                type="search"
                value={globalSearch}
                onChange={e => {
                  setGlobalSearch(e.target.value);
                  if (section === 'overview' && e.target.value.trim()) setSection('sites');
                }}
                placeholder="Search sites, submissions, donors... (Ctrl+K)"
                className="ash-input"
                style={{ paddingLeft: 34, paddingRight: globalSearch ? 30 : 12, paddingTop: 7, paddingBottom: 7, fontSize: 12.5 }}
              />
              {globalSearch && (
                <button
                  type="button"
                  onClick={() => setGlobalSearch('')}
                  aria-label="Clear global search"
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--ash-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                >
                  <IconX size={13} />
                </button>
              )}
            </div>

            {/* Topbar Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              {/* Notifications */}
              <div ref={notifRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setNotifOpen(v => !v)}
                  className="ash-btn ash-btn-icon"
                  aria-label="Notifications"
                  title="Notifications"
                  style={{ position: 'relative' }}
                >
                  <IconBell size={16} />
                  {notificationCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 5,
                        right: 5,
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: '#f59e0b',
                        border: '2px solid var(--ash-surface)',
                      }}
                    />
                  )}
                </button>

                {notifOpen && (
                  <div
                    className="ash-dropdown"
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: 310,
                      padding: 12,
                      zIndex: 120,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 6px 10px', borderBottom: '1px solid var(--ash-border)' }}>
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ash-text)' }}>Action Center</span>
                      <span className="ash-badge">{notificationCount} pending</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                      {pendingCleanCount > 0 && (
                        <button
                          type="button"
                          onClick={() => { goSection('requests'); setReqCategory('clean'); setReqFilter('pending'); }}
                          className="ash-btn"
                          style={{ justifyContent: 'space-between', width: '100%' }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                            <IconInbox size={14} style={{ color: 'var(--ash-amber-text)' }} />
                            Clean submissions
                          </span>
                          <span className="ash-badge ash-badge-amber">{pendingCleanCount}</span>
                        </button>
                      )}
                      {pendingDonationsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => { goSection('donations'); setDonationStatusFilter('pending'); }}
                          className="ash-btn"
                          style={{ justifyContent: 'space-between', width: '100%' }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                            <IconHeart size={14} style={{ color: 'var(--ash-rose-text)' }} />
                            Donations to verify
                          </span>
                          <span className="ash-badge ash-badge-amber">{pendingDonationsCount}</span>
                        </button>
                      )}
                      {stats.total - stats.withDescription > 0 && (
                        <button
                          type="button"
                          onClick={() => goSection('seo')}
                          className="ash-btn"
                          style={{ justifyContent: 'space-between', width: '100%' }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                            <IconSearchCheck size={14} style={{ color: 'var(--ash-cyan-text)' }} />
                            Short/missing descriptions
                          </span>
                          <span className="ash-badge ash-badge-cyan">{stats.total - stats.withDescription}</span>
                        </button>
                      )}
                      {notificationCount === 0 && stats.total === stats.withDescription && (
                        <p style={{ padding: '14px 8px', textAlign: 'center', fontSize: 12, color: 'var(--ash-muted)' }}>
                          All caught up. No pending moderation tasks.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Theme Switcher */}
              <button
                type="button"
                onClick={toggleTheme}
                className="ash-btn ash-btn-icon"
                aria-label="Toggle color theme"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? <IconSun size={16} /> : <IconMoon size={16} />}
              </button>

              {/* Sync Live */}
              <button
                type="button"
                onClick={handleForceSync}
                disabled={syncingLive}
                className="ash-btn ash-btn-emerald ash-hide-sm"
                title="Purge Cloudflare CDN cache and revalidate public pages"
              >
                <IconZap size={14} className={syncingLive ? 'ash-spin' : undefined} />
                {syncingLive ? 'Syncing...' : 'Sync Live'}
              </button>

              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="ash-btn ash-hide-sm"
              >
                <IconExternal size={14} />
                Live Site
              </Link>
            </div>
          </header>

          {/* Page Content */}
          <main className="ash-content ash-fade-in">
            {/* ═══════════════ OVERVIEW DASHBOARD ═══════════════ */}
            {section === 'overview' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Welcome Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--ash-muted)', marginBottom: 4 }} suppressHydrationWarning>
                      {todayLabel || 'AllSiteHub Control Center'}
                    </div>
                    <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--ash-text)', margin: 0 }}>
                      Welcome back, Admin
                    </h1>
                    <p style={{ fontSize: 13.5, color: 'var(--ash-muted)', marginTop: 4 }}>
                      {activeMeta.subtitle}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" onClick={handleExportCsv} className="ash-btn">
                      <IconDownload size={14} /> Export CSV
                    </button>
                    <button type="button" onClick={() => openAdd()} className="ash-btn ash-btn-primary">
                      <IconPlus size={15} /> Add Website
                    </button>
                  </div>
                </div>

                {/* KPI Grid */}
                <div className="ash-grid-kpi">
                  {[
                    {
                      label: 'Total Websites',
                      value: stats.total,
                      sub: `${stats.live} live · ${stats.hidden} hidden`,
                      icon: <IconGlobe size={16} />,
                      color: '#8b5cf6',
                      soft: 'var(--ash-accent-soft)',
                      target: 'sites' as AdminSection,
                    },
                    {
                      label: 'Active Listings',
                      value: stats.live,
                      sub: `${stats.trusted} trusted verified`,
                      icon: <IconShield size={16} />,
                      color: '#10b981',
                      soft: 'var(--ash-emerald-soft)',
                      target: 'sites' as AdminSection,
                    },
                    {
                      label: 'Categories',
                      value: categoriesList.length,
                      sub: 'Active directory groups',
                      icon: <IconFolder size={16} />,
                      color: '#06b6d4',
                      soft: 'var(--ash-cyan-soft)',
                      target: 'categories' as AdminSection,
                    },
                    {
                      label: 'Pending Submissions',
                      value: pendingCleanCount,
                      sub: `${requestCounts.total} total submissions`,
                      icon: <IconInbox size={16} />,
                      color: '#f59e0b',
                      soft: 'var(--ash-amber-soft)',
                      target: 'requests' as AdminSection,
                      spark: activitySeries.map(p => p.value),
                    },
                    {
                      label: 'Featured Sites',
                      value: stats.featured,
                      sub: `${stats.newSites} marked new`,
                      icon: <IconStar size={16} />,
                      color: '#3b82f6',
                      soft: 'var(--ash-blue-soft)',
                      target: 'featured' as AdminSection,
                    },
                    {
                      label: 'Verified Donations',
                      value: `$${totalDonationsAmount.toLocaleString('en-US')}`,
                      sub: `${approvedDonationsCount} approved · ${pendingDonationsCount} pending`,
                      icon: <IconHeart size={16} />,
                      color: '#f43f5e',
                      soft: 'var(--ash-rose-soft)',
                      target: 'donations' as AdminSection,
                      spark: activitySeries.map(p => p.secondary ?? 0),
                    },
                  ].map(kpi => (
                    <button
                      key={kpi.label}
                      type="button"
                      onClick={() => goSection(kpi.target)}
                      className="ash-card ash-card-interactive"
                      style={{
                        padding: 18,
                        textAlign: 'left',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            background: kpi.soft,
                            color: kpi.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {kpi.icon}
                        </div>
                        {kpi.spark && <MiniSparkline values={kpi.spark} color={kpi.color} />}
                      </div>
                      <div>
                        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--ash-text)', lineHeight: 1.05 }}>
                          {kpi.value}
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ash-text-2)', marginTop: 6 }}>
                          {kpi.label}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--ash-muted)', marginTop: 2 }}>
                          {kpi.sub}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Analytics Charts */}
                <div className="ash-grid-asym">
                  <div className="ash-card" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                      <div>
                        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--ash-text)', margin: 0, display: 'flex', alignItems: 'center', gap: 7 }}>
                          <IconBarChart size={16} style={{ color: 'var(--ash-accent-text)' }} />
                          Activity Timeline
                        </h2>
                        <p style={{ fontSize: 12, color: 'var(--ash-muted)', marginTop: 3 }}>
                          Actual submissions &amp; supporter entries from database timestamps
                        </p>
                      </div>
                      <div style={{ display: 'inline-flex', gap: 4, background: 'var(--ash-surface-2)', padding: 3, borderRadius: 9, border: '1px solid var(--ash-border)' }}>
                        {(['daily', 'weekly', 'monthly'] as const).map(g => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setChartGranularity(g)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: 6,
                              border: 'none',
                              fontSize: 11.5,
                              fontWeight: 600,
                              textTransform: 'capitalize',
                              cursor: 'pointer',
                              background: chartGranularity === g ? 'var(--ash-accent-soft)' : 'transparent',
                              color: chartGranularity === g ? 'var(--ash-accent-text)' : 'var(--ash-muted)',
                            }}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>
                    <TrendAreaChart
                      data={activitySeries}
                      primaryLabel="Submissions"
                      secondaryLabel="Donations"
                      emptyMessage="No timestamped submissions or donations yet. Real activity will plot here automatically."
                    />
                  </div>

                  <div className="ash-card" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <div>
                        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--ash-text)', margin: 0 }}>
                          Category Popularity
                        </h2>
                        <p style={{ fontSize: 12, color: 'var(--ash-muted)', marginTop: 3 }}>
                          Live listings per category
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => goSection('categories')}
                        className="ash-btn"
                        style={{ padding: '4px 10px', fontSize: 11.5 }}
                      >
                        View all
                      </button>
                    </div>
                    <CategoryBarList
                      items={categoryBreakdown.slice(0, 7).map(c => ({
                        label: c.name,
                        value: c.live,
                        secondary: c.hidden > 0 ? `${c.hidden} hidden` : undefined,
                      }))}
                      onSelect={cat => {
                        setSelectedCategory(cat);
                        goSection('sites');
                      }}
                    />
                  </div>
                </div>

                {/* Quick Actions + Recent Submissions + SEO Snapshot */}
                <div className="ash-grid-3">
                  {/* Quick Actions */}
                  <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--ash-text)', margin: '0 0 4px' }}>
                      Quick Actions
                    </h2>
                    {[
                      { label: 'Add New Website', icon: <IconPlus size={15} />, onClick: () => openAdd() },
                      { label: 'Manage Advertisements', icon: <IconZap size={15} />, onClick: () => goSection('ads') },
                      { label: 'AI Importer & Link Check', icon: <IconSparkle size={15} />, onClick: () => goSection('ai_tools') },
                      { label: `Review Submissions (${pendingCleanCount})`, icon: <IconInbox size={15} />, onClick: () => { goSection('requests'); setReqCategory('clean'); } },
                      { label: 'Homepage Builder', icon: <IconDashboard size={15} />, onClick: () => goSection('homepage') },
                      { label: 'Site Control Center', icon: <IconShield size={15} />, onClick: () => goSection('site_control') },
                    ].map(qa => (
                      <button
                        key={qa.label}
                        type="button"
                        onClick={qa.onClick}
                        className="ash-btn"
                        style={{ justifyContent: 'flex-start', width: '100%', padding: '9px 12px' }}
                      >
                        <span style={{ color: 'var(--ash-accent-text)', display: 'flex' }}>{qa.icon}</span>
                        {qa.label}
                      </button>
                    ))}
                  </div>

                  {/* Recent Submissions */}
                  <div className="ash-card" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--ash-text)', margin: 0 }}>
                        Recent Submissions
                      </h2>
                      <button
                        type="button"
                        onClick={() => goSection('requests')}
                        className="ash-btn"
                        style={{ padding: '4px 10px', fontSize: 11.5 }}
                      >
                        Queue
                      </button>
                    </div>
                    {requests.length === 0 ? (
                      <p style={{ padding: '26px 0', textAlign: 'center', fontSize: 12.5, color: 'var(--ash-muted)' }}>
                        No user submissions yet.
                      </p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {requests.slice(0, 6).map(r => (
                          <div
                            key={r.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 10,
                              paddingBottom: 10,
                              borderBottom: '1px solid var(--ash-border)',
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ash-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {r.siteName}
                              </div>
                              <div style={{ fontSize: 11, color: 'var(--ash-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {cleanDomain(r.siteUrl)}
                              </div>
                            </div>
                            <span
                              className={`ash-badge ${
                                r.status === 'approved'
                                  ? 'ash-badge-emerald'
                                  : r.status === 'rejected'
                                  ? 'ash-badge-rose'
                                  : 'ash-badge-amber'
                              }`}
                            >
                              {r.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Directory Health Snapshot */}
                  <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--ash-text)', margin: 0 }}>
                        Directory Health
                      </h2>
                      <span className="ash-badge ash-badge-violet">{seoHealth.score}%</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {[
                        { label: 'Live Visibility', pct: seoHealth.livePct, color: '#10b981', detail: `${stats.live}/${stats.total}` },
                        { label: 'Quality Descriptions', pct: seoHealth.descPct, color: '#8b5cf6', detail: `${stats.withDescription}/${stats.total}` },
                        { label: 'Custom Brand Logos', pct: seoHealth.logoPct, color: '#06b6d4', detail: `${stats.withCustomLogo}/${stats.total}` },
                      ].map(m => (
                        <div key={m.label} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                            <span style={{ color: 'var(--ash-text-2)', fontWeight: 500 }}>{m.label}</span>
                            <span style={{ color: 'var(--ash-muted)', fontFamily: 'var(--ash-mono)', fontSize: 11 }}>{m.detail} ({m.pct}%)</span>
                          </div>
                          <div style={{ height: 6, borderRadius: 999, background: 'var(--ash-surface-2)', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${m.pct}%`, background: m.color, borderRadius: 999 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div
                      style={{
                        marginTop: 'auto',
                        padding: '10px 12px',
                        borderRadius: 10,
                        background: siteSettings.donationPageEnabled !== false ? 'var(--ash-emerald-soft)' : 'var(--ash-amber-soft)',
                        border: `1px solid ${siteSettings.donationPageEnabled !== false ? 'rgba(16,185,129,0.28)' : 'rgba(245,158,11,0.3)'}`,
                        fontSize: 12,
                        color: siteSettings.donationPageEnabled !== false ? 'var(--ash-emerald-text)' : 'var(--ash-amber-text)',
                        fontWeight: 600,
                      }}
                    >
                      Donation Page: {siteSettings.donationPageEnabled !== false ? 'LIVE & Accepting' : 'Paused / Hidden'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════════ SITES & FEATURED ═══════════════ */}
            {(section === 'sites' || section === 'featured') && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
                      {activeMeta.title}
                    </h1>
                    <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>{activeMeta.subtitle}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => handleRefreshAllLogos('missing')} disabled={refreshAllBusy} className="ash-btn" title="Retry missing, broken, failed, or fallback CDN icons (keeps manual uploads)">
                      <IconRefresh size={14} className={refreshAllBusy ? 'ash-spin' : undefined} />
                      {refreshAllBusy ? 'Refreshing...' : 'Retry Missing / Failed'}
                    </button>
                    <button type="button" onClick={() => handleRefreshAllLogos('all')} disabled={refreshAllBusy} className="ash-btn" title="Force refresh all non-manual site icons">
                      <IconRefresh size={14} /> Refresh All Icons
                    </button>
                    <button type="button" onClick={handleExportCsv} className="ash-btn">
                      <IconDownload size={14} /> Export CSV
                    </button>
                    <button type="button" onClick={() => openAdd()} className="ash-btn ash-btn-primary">
                      <IconPlus size={15} /> Add Website
                    </button>
                  </div>
                </div>

                {refreshAllResult && (
                  <div className="ash-badge ash-badge-emerald" style={{ width: 'fit-content' }}>
                    {refreshAllResult}
                  </div>
                )}

                {/* Filter Toolbar */}
                <div className="ash-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 400 }}>
                      <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--ash-muted)', display: 'flex' }}>
                        <IconSearch size={14} />
                      </span>
                      <input
                        type="text"
                        placeholder="Filter by name, domain, or category..."
                        value={siteSearch}
                        onChange={e => setSiteSearch(e.target.value)}
                        className="ash-input"
                        style={{ paddingLeft: 34, paddingTop: 7, paddingBottom: 7, fontSize: 12.5 }}
                      />
                    </div>

                    <div style={{ display: 'inline-flex', gap: 4, background: 'var(--ash-surface-2)', padding: 3, borderRadius: 9, border: '1px solid var(--ash-border)' }}>
                      {([
                        { key: 'all', label: `All (${sites.length})` },
                        { key: 'live', label: `Live (${stats.live})` },
                        { key: 'hidden', label: `Hidden (${stats.hidden})` },
                      ] as const).map(opt => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setVisibilityFilter(opt.key)}
                          style={{
                            padding: '5px 11px',
                            borderRadius: 6,
                            border: 'none',
                            fontSize: 11.5,
                            fontWeight: 600,
                            cursor: 'pointer',
                            background: visibilityFilter === opt.key ? 'var(--ash-accent-soft)' : 'transparent',
                            color: visibilityFilter === opt.key ? 'var(--ash-accent-text)' : 'var(--ash-muted)',
                          }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {section === 'sites' && (
                    <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }} className="no-scrollbar">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('all')}
                        className={`ash-btn ${selectedCategory === 'all' ? 'ash-btn-primary' : ''}`}
                        style={{ padding: '5px 12px', fontSize: 11.5 }}
                      >
                        All ({sites.length})
                      </button>
                      {categoriesList.map(cat => {
                        const count = sites.filter(s => s.category?.toLowerCase() === cat.toLowerCase()).length;
                        const active = selectedCategory.toLowerCase() === cat.toLowerCase();
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`ash-btn ${active ? 'ash-btn-primary' : ''}`}
                            style={{ padding: '5px 12px', fontSize: 11.5 }}
                          >
                            {cat} ({count})
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--ash-muted)', flexWrap: 'wrap', gap: 8 }}>
                  <span>
                    Showing <strong style={{ color: 'var(--ash-text)' }}>{filteredSites.length}</strong> website{filteredSites.length === 1 ? '' : 's'}
                  </span>
                  <span>Drag handle or type rank # to reorder live rankings</span>
                </div>

                <SitesTable
                  sites={filteredSites}
                  categories={categoriesList}
                  selectedCategory={section === 'featured' ? 'all' : selectedCategory}
                  searchActive={Boolean(effectiveSiteQuery) || visibilityFilter !== 'all' || section === 'featured'}
                  apiReorder={`/api/${panel}/sites/reorder`}
                  onEdit={openEdit}
                  onDelete={handleDeleteSite}
                  onToggleTag={handleToggleTag}
                  onToggleHide={handleToggleHide}
                  deletingId={deletingId}
                  togglingHideId={togglingHideId}
                  onReorder={refreshSites}
                  showToast={showToast}
                  onCopy={copyToClipboard}
                  copiedId={copiedId}
                />
              </div>
            )}

            {/* ═══════════════ CATEGORIES ═══════════════ */}
            {section === 'categories' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
                      Categories
                    </h1>
                    <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>{activeMeta.subtitle}</p>
                  </div>
                  <button type="button" onClick={() => openAdd()} className="ash-btn ash-btn-primary">
                    <IconPlus size={15} /> Add Website
                  </button>
                </div>

                <div className="ash-grid-3">
                  {categoryBreakdown.map(c => (
                    <div key={c.name} className="ash-card ash-card-interactive" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--ash-accent-soft)', color: 'var(--ash-accent-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <IconFolder size={18} />
                          </div>
                          <div>
                            <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)' }}>{c.name}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>/category/{slugify(c.name)}</div>
                          </div>
                        </div>
                        <span className="ash-badge ash-badge-violet">{c.total}</span>
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <span className="ash-badge ash-badge-emerald">{c.live} Live</span>
                        {c.hidden > 0 && <span className="ash-badge ash-badge-amber">{c.hidden} Hidden</span>}
                        {c.trusted > 0 && <span className="ash-badge ash-badge-blue">{c.trusted} Trusted</span>}
                        {c.featured > 0 && <span className="ash-badge ash-badge-cyan">{c.featured} Featured</span>}
                      </div>

                      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory(c.name);
                            goSection('sites');
                          }}
                          className="ash-btn"
                          style={{ flex: 1 }}
                        >
                          Manage Sites
                        </button>
                        <button
                          type="button"
                          onClick={() => openAdd(c.name)}
                          className="ash-btn ash-btn-primary"
                          title={`Add site to ${c.name}`}
                        >
                          <IconPlus size={14} /> Add
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ═══════════════ SUBMISSIONS / REQUESTS ═══════════════ */}
            {section === 'requests' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
                      Submissions Queue
                    </h1>
                    <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>{activeMeta.subtitle}</p>
                  </div>
                  <button type="button" onClick={refreshRequests} className="ash-btn">
                    <IconRefresh size={14} /> Refresh
                  </button>
                </div>

                {/* Segmentation Pills */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[
                    { id: 'clean' as const, label: 'Clean Queue', count: requestCounts.clean, cls: 'ash-badge-cyan' },
                    { id: 'adult' as const, label: '18+ Adult Filter', count: requestCounts.adult, cls: 'ash-badge-rose' },
                    { id: 'duplicates' as const, label: 'Duplicates & Listed', count: requestCounts.duplicates, cls: 'ash-badge-violet' },
                    { id: 'invalid' as const, label: 'Invalid / Spam', count: requestCounts.invalid, cls: 'ash-badge-amber' },
                    { id: 'all' as const, label: 'All Submissions', count: requestCounts.total, cls: '' },
                  ].map(seg => {
                    const active = reqCategory === seg.id;
                    return (
                      <button
                        key={seg.id}
                        type="button"
                        onClick={() => setReqCategory(seg.id)}
                        className={`ash-btn ${active ? 'ash-btn-primary' : ''}`}
                      >
                        {seg.label}
                        <span className={`ash-badge ${active ? '' : seg.cls}`} style={active ? { background: 'rgba(255,255,255,0.2)', borderColor: 'transparent', color: '#fff' } : undefined}>
                          {seg.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Filters Toolbar */}
                <div className="ash-card" style={{ padding: 14, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', flex: '1 1 280px' }}>
                    <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
                      <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--ash-muted)', display: 'flex' }}>
                        <IconSearch size={14} />
                      </span>
                      <input
                        type="text"
                        placeholder="Search submissions..."
                        value={reqSearch}
                        onChange={e => setReqSearch(e.target.value)}
                        className="ash-input"
                        style={{ paddingLeft: 34, paddingTop: 7, paddingBottom: 7, fontSize: 12.5 }}
                      />
                    </div>

                    <div style={{ display: 'inline-flex', gap: 3, background: 'var(--ash-surface-2)', padding: 3, borderRadius: 9, border: '1px solid var(--ash-border)' }}>
                      {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setReqFilter(f)}
                          style={{
                            padding: '4px 10px', borderRadius: 6, border: 'none', fontSize: 11.5, fontWeight: 600,
                            textTransform: 'capitalize', cursor: 'pointer',
                            background: reqFilter === f ? 'var(--ash-accent-soft)' : 'transparent',
                            color: reqFilter === f ? 'var(--ash-accent-text)' : 'var(--ash-muted)',
                          }}
                        >
                          {f}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'inline-flex', gap: 3, background: 'var(--ash-surface-2)', padding: 3, borderRadius: 9, border: '1px solid var(--ash-border)' }}>
                      {[
                        { id: 'all' as const, label: `All (${requestListingStats.total})` },
                        { id: 'listed' as const, label: `Listed (${requestListingStats.listed})` },
                        { id: 'not-listed' as const, label: `New (${requestListingStats.notListed})` },
                      ].map(f => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setReqListingFilter(f.id)}
                          style={{
                            padding: '4px 10px', borderRadius: 6, border: 'none', fontSize: 11.5, fontWeight: 600, cursor: 'pointer',
                            background: reqListingFilter === f.id ? 'var(--ash-accent-soft)' : 'transparent',
                            color: reqListingFilter === f.id ? 'var(--ash-accent-text)' : 'var(--ash-muted)',
                          }}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredReqs.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" disabled={batchBusy} onClick={handleAcceptAllShowing} className="ash-btn ash-btn-emerald">
                        <IconCheck size={14} /> Accept All ({filteredReqs.length})
                      </button>
                      <button
                        type="button"
                        disabled={batchBusy}
                        onClick={() => deleteMultipleRequests(filteredReqs.map(c => c.req.id), `${reqCategory} requests`)}
                        className="ash-btn ash-btn-danger"
                      >
                        <IconTrash size={14} /> Delete All ({filteredReqs.length})
                      </button>
                    </div>
                  )}
                </div>

                {/* Submission Cards */}
                {filteredReqs.length === 0 ? (
                  <div className="ash-card" style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--ash-muted)' }}>
                    <IconInbox size={30} style={{ margin: '0 auto 10px', opacity: 0.45 }} />
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ash-text)' }}>No submissions in this view</div>
                    <p style={{ fontSize: 12, marginTop: 4 }}>Switch filters or check back when new requests arrive.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {filteredReqs.map(({ req, adult, improper, duplicate, isClean }) => {
                      const busy = updatingId === req.id;
                      const matchingSite = findMatchingSite(req, sites);
                      const isListed = Boolean(matchingSite);
                      return (
                        <div key={req.id} className="ash-card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                          <div style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                              <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>{req.siteName}</span>
                              <span className={`ash-badge ${req.status === 'approved' ? 'ash-badge-emerald' : req.status === 'rejected' ? 'ash-badge-rose' : 'ash-badge-amber'}`}>
                                {req.status}
                              </span>
                              {adult.isAdult && <span className="ash-badge ash-badge-rose">{adult.reason}</span>}
                              {improper.isImproper && <span className="ash-badge ash-badge-amber">{improper.reason}</span>}
                              {duplicate.isDuplicate && <span className="ash-badge ash-badge-violet">{duplicate.reason}</span>}
                              {isClean && <span className="ash-badge ash-badge-cyan">Clean</span>}
                              {isListed ? (
                                <span className="ash-badge ash-badge-emerald">Listed in {matchingSite?.category}</span>
                              ) : (
                                <span className="ash-badge ash-badge-rose">Not listed</span>
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                              <a
                                href={req.siteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ fontSize: 12.5, color: 'var(--ash-accent-text)', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                              >
                                {req.siteUrl} <IconExternal size={12} />
                              </a>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(req.siteUrl, req.id)}
                                className="ash-btn"
                                style={{ padding: '2px 7px', fontSize: 11 }}
                              >
                                {copiedId === req.id ? <IconCheck size={12} /> : <IconCopy size={12} />}
                              </button>
                            </div>

                            {(req.targets || []).length > 0 && (
                              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                                {req.targets.map((t, i) => (
                                  <span key={i} className="ash-badge">{t.region} · {t.category}</span>
                                ))}
                              </div>
                            )}

                            {req.reason && (
                              <p style={{ fontSize: 12.5, color: 'var(--ash-text-2)', margin: 0, padding: '8px 12px', borderRadius: 9, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)' }}>
                                &ldquo;{req.reason}&rdquo;
                              </p>
                            )}

                            <span suppressHydrationWarning style={{ fontSize: 11, color: 'var(--ash-muted)' }}>
                              Submitted: {new Date(req.submittedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })}
                            </span>
                          </div>

                          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                            {isListed && matchingSite && (
                              <button type="button" onClick={() => openEdit(matchingSite)} className="ash-btn">
                                <IconEdit size={13} /> Edit Listed
                              </button>
                            )}
                            {!isListed && req.status !== 'approved' && (
                              <button type="button" disabled={busy} onClick={() => updateReqStatus(req.id, 'approved')} className="ash-btn ash-btn-emerald">
                                <IconCheck size={13} /> Approve
                              </button>
                            )}
                            {!isListed && (
                              <button type="button" disabled={busy} onClick={() => approveAndEdit(req)} className="ash-btn">
                                <IconEdit size={13} /> Edit &amp; Publish
                              </button>
                            )}
                            <button type="button" disabled={busy} onClick={() => updateReqStatus(req.id, 'rejected')} className="ash-btn ash-btn-danger">
                              <IconX size={13} /> Reject
                            </button>
                            <button type="button" onClick={() => deleteRequest(req.id)} className="ash-btn ash-btn-icon" aria-label="Delete request">
                              <IconTrash size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ DONATIONS & WALL ═══════════════ */}
            {section === 'donations' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
                      Donations &amp; Supporters
                    </h1>
                    <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>
                      ${totalDonationsAmount.toLocaleString('en-US')} verified across {donationsList.length} donor records.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" onClick={refreshDonations} disabled={donationsLoading} className="ash-btn">
                      <IconRefresh size={14} className={donationsLoading ? 'ash-spin' : undefined} /> Refresh
                    </button>
                    <Link href="/donate" target="_blank" className="ash-btn">
                      <IconExternal size={14} /> View /donate
                    </Link>
                    <button type="button" onClick={openAddDonation} className="ash-btn ash-btn-primary">
                      <IconPlus size={15} /> Add Supporter
                    </button>
                  </div>
                </div>

                {/* Payment Page Visibility Banner */}
                <div
                  className="ash-card"
                  style={{
                    padding: '14px 18px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 12,
                    borderColor: siteSettings.donationPageEnabled !== false ? 'rgba(16,185,129,0.35)' : 'rgba(244,63,94,0.35)',
                    background: siteSettings.donationPageEnabled !== false ? 'var(--ash-emerald-soft)' : 'var(--ash-rose-soft)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ash-text)' }}>
                      Public Payment Page: {siteSettings.donationPageEnabled !== false ? 'Live & Visible' : 'Hidden / Paused'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ash-text-2)', marginTop: 2 }}>
                      {siteSettings.donationPageEnabled !== false
                        ? 'Visitors can open /donate and /support and submit voluntary donations.'
                        : 'Payment forms are hidden behind a temporary pause message.'}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={savingSettings}
                    onClick={handleToggleDonationPage}
                    className={`ash-btn ${siteSettings.donationPageEnabled !== false ? 'ash-btn-danger' : 'ash-btn-emerald'}`}
                  >
                    {siteSettings.donationPageEnabled !== false ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                    {siteSettings.donationPageEnabled !== false ? 'Hide Page' : 'Make Live'}
                  </button>
                </div>

                {/* Filter bar */}
                <div className="ash-card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ display: 'inline-flex', gap: 4, background: 'var(--ash-surface-2)', padding: 3, borderRadius: 9, border: '1px solid var(--ash-border)' }}>
                    {[
                      { key: 'all' as const, label: `All (${donationsList.length})` },
                      { key: 'pending' as const, label: `Pending (${pendingDonationsCount})` },
                      { key: 'approved' as const, label: `Approved (${approvedDonationsCount})` },
                    ].map(f => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setDonationStatusFilter(f.key)}
                        style={{
                          padding: '5px 12px', borderRadius: 6, border: 'none', fontSize: 11.5, fontWeight: 600, cursor: 'pointer',
                          background: donationStatusFilter === f.key ? 'var(--ash-accent-soft)' : 'transparent',
                          color: donationStatusFilter === f.key ? 'var(--ash-accent-text)' : 'var(--ash-muted)',
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div style={{ position: 'relative', width: 240 }}>
                    <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--ash-muted)', display: 'flex' }}>
                      <IconSearch size={13} />
                    </span>
                    <input
                      type="text"
                      value={donationSearch}
                      onChange={e => setDonationSearch(e.target.value)}
                      placeholder="Search donor or platform..."
                      className="ash-input"
                      style={{ paddingLeft: 32, paddingTop: 6, paddingBottom: 6, fontSize: 12 }}
                    />
                  </div>
                </div>

                {filteredDonations.length === 0 ? (
                  <div className="ash-card" style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--ash-muted)' }}>
                    <IconHeart size={28} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ash-text)' }}>No supporter records found</div>
                  </div>
                ) : (
                  <div className="ash-card" style={{ overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="ash-table">
                        <thead>
                          <tr>
                            <th>Supporter</th>
                            <th>Amount</th>
                            <th>Platform</th>
                            <th>Contact</th>
                            <th>Proof</th>
                            <th>Date</th>
                            <th style={{ textAlign: 'center' }}>Featured</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredDonations.map(d => {
                            const approved = d.status === 'approved' || d.status === 'verified';
                            return (
                              <tr key={d.id}>
                                <td>
                                  <div style={{ fontWeight: 700, color: 'var(--ash-text)' }}>{d.name}</div>
                                  <span className={`ash-badge ${approved ? 'ash-badge-emerald' : 'ash-badge-amber'}`} style={{ marginTop: 4 }}>
                                    {approved ? 'Approved' : 'Pending'}
                                  </span>
                                  {d.message && (
                                    <div style={{ fontSize: 11.5, color: 'var(--ash-muted)', marginTop: 4, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      &ldquo;{d.message}&rdquo;
                                    </div>
                                  )}
                                </td>
                                <td style={{ fontFamily: 'var(--ash-mono)', fontWeight: 700, color: 'var(--ash-emerald-text)' }}>
                                  {d.currency === 'USD' ? '$' : d.currency || '$'}{d.amount}
                                </td>
                                <td>
                                  <span className="ash-badge">{d.platform}</span>
                                </td>
                                <td style={{ fontSize: 12, color: 'var(--ash-text-2)' }}>
                                  {d.whatsapp || d.email || '—'}
                                </td>
                                <td>
                                  {d.screenshot ? (
                                    <button
                                      type="button"
                                      onClick={() => setPreviewDonationScreenshot({ src: d.screenshot!, donor: d.name })}
                                      className="ash-btn"
                                      style={{ padding: 3 }}
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img src={d.screenshot} alt="Slip" width={30} height={30} style={{ width: 30, height: 30, objectFit: 'cover', borderRadius: 6 }} />
                                    </button>
                                  ) : (
                                    <span style={{ fontSize: 11, color: 'var(--ash-muted)' }}>None</span>
                                  )}
                                </td>
                                <td style={{ fontSize: 12, color: 'var(--ash-muted)' }}>{d.date || '—'}</td>
                                <td style={{ textAlign: 'center' }}>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleFeaturedDonation(d)}
                                    className={`ash-btn ${d.isFeatured ? 'ash-btn-amber' : ''}`}
                                    style={{ padding: '4px 9px', fontSize: 11 }}
                                  >
                                    <IconStar size={12} /> {d.isFeatured ? 'Pinned' : 'Pin'}
                                  </button>
                                </td>
                                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                  <div style={{ display: 'inline-flex', gap: 6 }}>
                                    <button
                                      type="button"
                                      onClick={() => handleToggleVerifyDonation(d)}
                                      className={`ash-btn ${approved ? 'ash-btn-emerald' : 'ash-btn-primary'}`}
                                      style={{ padding: '5px 10px', fontSize: 11.5 }}
                                    >
                                      {approved ? 'Approved' : 'Approve'}
                                    </button>
                                    <button type="button" onClick={() => openEditDonation(d)} className="ash-btn ash-btn-icon" aria-label="Edit donor">
                                      <IconEdit size={13} />
                                    </button>
                                    <button type="button" onClick={() => handleDeleteDonation(d.id, d.name)} className="ash-btn ash-btn-icon ash-btn-danger" aria-label="Delete donor">
                                      <IconTrash size={13} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ═══════════════ SOCIAL & LINKS ═══════════════ */}
            {section === 'social' && (
              <div style={{ maxWidth: 740, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
                    Social &amp; Community Links
                  </h1>
                  <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>{activeMeta.subtitle}</p>
                </div>

                <form onSubmit={handleSaveSocial} className="ash-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {[
                    { key: 'discord' as const, label: 'Discord Server Invite URL', placeholder: 'https://discord.gg/...', hint: 'Used across Community buttons and Request page fast-track.' },
                    { key: 'discordHelp' as const, label: 'Discord Help Desk / Support URL', placeholder: 'https://discord.com/users/...', hint: 'Direct 1-on-1 support URL for verification help and footer.' },
                    { key: 'telegram' as const, label: 'Telegram Channel / Group URL', placeholder: 'https://t.me/...', hint: 'Official Telegram community link.' },
                    { key: 'reddit' as const, label: 'Reddit Community URL', placeholder: 'https://www.reddit.com/user/...', hint: 'Community discussions and announcements hub.' },
                  ].map(field => (
                    <div key={field.key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <label htmlFor={`social-${field.key}`} style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ash-text)' }}>
                          {field.label}
                        </label>
                        {socialForm[field.key] && (
                          <a href={socialForm[field.key]} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11.5, color: 'var(--ash-accent-text)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            Test link <IconExternal size={11} />
                          </a>
                        )}
                      </div>
                      <input
                        id={`social-${field.key}`}
                        type="url"
                        required
                        value={socialForm[field.key] || ''}
                        onChange={e => setSocialForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="ash-input"
                      />
                      <span style={{ fontSize: 11, color: 'var(--ash-muted)', display: 'block', marginTop: 4 }}>{field.hint}</span>
                    </div>
                  ))}

                  <div style={{ display: 'flex', gap: 10, paddingTop: 6 }}>
                    <button type="submit" disabled={savingSocial} className="ash-btn ash-btn-primary">
                      <IconCheck size={14} />
                      {savingSocial ? 'Saving...' : 'Save Links Live'}
                    </button>
                    <button type="button" onClick={() => setSocialForm(initialSocialLinks || DEFAULT_SOCIAL_LINKS)} className="ash-btn">
                      Reset
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ═══════════════ SEO & AUDIT ═══════════════ */}
            {section === 'seo' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
                      SEO &amp; Metadata Audit
                    </h1>
                    <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>{activeMeta.subtitle}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="ash-btn">
                      sitemap.xml <IconExternal size={13} />
                    </a>
                    <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="ash-btn">
                      robots.txt <IconExternal size={13} />
                    </a>
                  </div>
                </div>

                <div className="ash-grid-kpi">
                  <div className="ash-card" style={{ padding: 18 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Overall Health Score</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ash-accent-text)', marginTop: 6 }}>{seoHealth.score}%</div>
                  </div>
                  <div className="ash-card" style={{ padding: 18 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Rich Descriptions</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ash-text)', marginTop: 6 }}>{seoHealth.descPct}%</div>
                    <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>{stats.total - stats.withDescription} need longer descriptions</div>
                  </div>
                  <div className="ash-card" style={{ padding: 18 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Custom Brand Logos</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ash-text)', marginTop: 6 }}>{seoHealth.logoPct}%</div>
                    <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>{stats.total - stats.withCustomLogo} using fallback favicons</div>
                  </div>
                  <div className="ash-card" style={{ padding: 18 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Indexable Live Sites</div>
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ash-emerald-text)', marginTop: 6 }}>{stats.live}</div>
                    <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>{stats.hidden} currently hidden</div>
                  </div>
                </div>

                <div className="ash-card" style={{ overflow: 'hidden' }}>
                  <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ash-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--ash-text)' }}>
                      Listings Needing SEO Attention
                    </h2>
                    <span className="ash-badge ash-badge-amber">
                      {sites.filter(s => (s.description ?? '').trim().length < 15).length} items
                    </span>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="ash-table">
                      <thead>
                        <tr>
                          <th>Website</th>
                          <th>Category</th>
                          <th>Description</th>
                          <th>Logo</th>
                          <th style={{ textAlign: 'right' }}>Fix</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sites.filter(s => (s.description ?? '').trim().length < 15).map(s => (
                          <tr key={s.id}>
                            <td style={{ fontWeight: 600, color: 'var(--ash-text)' }}>{s.name}</td>
                            <td>{s.category}</td>
                            <td><span className="ash-badge ash-badge-amber">Short/Missing</span></td>
                            <td>
                              {s.faviconUrl && !s.faviconUrl.includes('google.com/s2/favicons')
                                ? <span className="ash-badge ash-badge-emerald">Custom</span>
                                : <span className="ash-badge">Fallback</span>}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button type="button" onClick={() => openEdit(s)} className="ash-btn" style={{ padding: '5px 10px', fontSize: 11.5 }}>
                                <IconEdit size={12} /> Edit SEO
                              </button>
                            </td>
                          </tr>
                        ))}
                        {sites.every(s => (s.description ?? '').trim().length >= 15) && (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--ash-emerald-text)', fontWeight: 600 }}>
                              Every listing has a valid description.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════════ ADVERTISEMENT MANAGER ═══════════════ */}
            {section === 'ads' && (
              <AdManagerPanel
                panel={panel}
                categories={categoriesList}
                showToast={showToast}
                notifyLiveFrontend={notifyLiveFrontend}
              />
            )}

            {/* ═══════════════ HOMEPAGE / SITE CONTROL / AI TOOLS ═══════════════ */}
            {(section === 'site_control' || section === 'homepage' || section === 'ai_tools') && (
              <SiteControlPanel
                panel={panel}
                mode={section}
                categories={categoriesList}
                sites={sites}
                onSiteCreated={async () => { await refreshSites(); }}
                showToast={showToast}
                notifyLiveFrontend={notifyLiveFrontend}
              />
            )}

            {/* ═══════════════ CACHE & SETTINGS ═══════════════ */}
            {section === 'settings' && (
              <div style={{ maxWidth: 860, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
                    Cache &amp; System Settings
                  </h1>
                  <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>{activeMeta.subtitle}</p>
                </div>

                <div className="ash-grid-2">
                  {/* Appearance */}
                  <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <IconSparkle size={16} style={{ color: 'var(--ash-accent-text)' }} /> Appearance
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ash-muted)', margin: 0 }}>
                      Choose your preferred admin console theme. Saved automatically in this browser.
                    </p>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" onClick={() => { setTheme('dark'); try { localStorage.setItem('ash_admin_theme', 'dark'); } catch {} }} className={`ash-btn ${theme === 'dark' ? 'ash-btn-primary' : ''}`} style={{ flex: 1 }}>
                        <IconMoon size={14} /> Dark Slate
                      </button>
                      <button type="button" onClick={() => { setTheme('light'); try { localStorage.setItem('ash_admin_theme', 'light'); } catch {} }} className={`ash-btn ${theme === 'light' ? 'ash-btn-primary' : ''}`} style={{ flex: 1 }}>
                        <IconSun size={14} /> Clean Light
                      </button>
                    </div>
                  </div>

                  {/* Cache Sync */}
                  <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <IconZap size={16} style={{ color: 'var(--ash-emerald-text)' }} /> CDN &amp; Cache Purge
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ash-muted)', margin: 0 }}>
                      Force instant revalidation across all public pages and Cloudflare edge cache.
                    </p>
                    <button type="button" disabled={syncingLive} onClick={handleForceSync} className="ash-btn ash-btn-emerald">
                      <IconZap size={14} className={syncingLive ? 'ash-spin' : undefined} />
                      {syncingLive ? 'Purging cache...' : 'Purge Cache & Sync Live'}
                    </button>
                  </div>

                  {/* Public Donation Page Switch */}
                  <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <IconHeart size={16} style={{ color: 'var(--ash-rose-text)' }} /> Public Payment Page
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ash-muted)', margin: 0 }}>
                      Currently: <strong>{siteSettings.donationPageEnabled !== false ? 'Live & Accepting Donations' : 'Hidden / Paused'}</strong>
                    </p>
                    <button type="button" disabled={savingSettings} onClick={handleToggleDonationPage} className={`ash-btn ${siteSettings.donationPageEnabled !== false ? 'ash-btn-danger' : 'ash-btn-emerald'}`}>
                      {siteSettings.donationPageEnabled !== false ? 'Hide Payment Page' : 'Make Payment Page Live'}
                    </button>
                  </div>

                  {/* Maintenance Utilities */}
                  <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <IconRefresh size={16} style={{ color: 'var(--ash-cyan-text)' }} /> Data &amp; Asset Utilities
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ash-muted)', margin: 0 }}>
                      Re-fetch logos in bulk or export a full CSV backup of all {sites.length} directory listings.
                    </p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" disabled={refreshAllBusy} onClick={() => handleRefreshAllLogos('missing')} className="ash-btn" style={{ flex: 1 }}>
                        <IconRefresh size={13} className={refreshAllBusy ? 'ash-spin' : undefined} /> Refresh Logos
                      </button>
                      <button type="button" onClick={handleExportCsv} className="ash-btn" style={{ flex: 1 }}>
                        <IconDownload size={13} /> Export CSV
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* ═══════════════ ADD / EDIT WEBSITE MODAL ═══════════════ */}
      {modalMode && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 250, background: 'var(--ash-overlay)',
            backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}
          onClick={e => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="ash-card ash-modal-panel" style={{ width: '100%', maxWidth: 580, maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--ash-shadow-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 22px', borderBottom: '1px solid var(--ash-border)' }}>
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 700, color: 'var(--ash-text)', margin: 0 }}>
                  {modalMode === 'add' ? (approvingRequestId ? 'Approve & Publish Website' : 'Add New Website') : 'Edit Website'}
                </h2>
                <p style={{ fontSize: 11.5, color: 'var(--ash-muted)', margin: '2px 0 0' }}>Changes sync live to AllSiteHub upon saving.</p>
              </div>
              <button type="button" onClick={closeModal} className="ash-btn ash-btn-icon" aria-label="Close modal" style={{ border: 'none', background: 'transparent' }}>
                <IconX size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 15 }}>
              <div className="ash-grid-2">
                <Field label="Website Name *">
                  <input required value={form.name} onChange={e => setField('name', e.target.value)} placeholder="e.g. Example Site" className="ash-input" />
                </Field>
                <Field label="Website URL *">
                  <input required value={form.url} onChange={e => {
                    const url = e.target.value;
                    setForm(prev => {
                      let domain = prev.domain;
                      try {
                        const oldHost = new URL(prev.url.includes('://') ? prev.url : 'https://' + prev.url).hostname.replace(/^www\./, '');
                        if (domain === oldHost) domain = '';
                      } catch { /* Keep explicit domain overrides. */ }
                      return { ...prev, url, domain };
                    });
                  }} placeholder="https://example.com" className="ash-input" />
                </Field>
              </div>

              <Field label="Custom Domain (optional)">
                <input value={form.domain} onChange={e => setField('domain', e.target.value)} placeholder="example.com (auto-extracted if empty)" className="ash-input" />
              </Field>

              <Field label="Logo URL & Asset">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input
                    ref={logoFileInputRef}
                    type="file"
                    accept="image/png,image/svg+xml,image/webp,image/jpeg"
                    style={{ display: 'none' }}
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 5 * 1024 * 1024) {
                        showToast('Logo file should be under 5MB', 'error');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = ev => {
                        const dataUrl = ev.target?.result as string;
                        if (dataUrl) {
                          setField('faviconUrl', dataUrl);
                          showToast('Logo attached. Save changes to publish.');
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <input value={form.faviconUrl} onChange={e => setField('faviconUrl', e.target.value)} placeholder="https://.../logo.png or leave blank for auto" className="ash-input" style={{ flex: '1 1 220px' }} />
                    <button type="button" onClick={() => handleFetchDirectLogo()} disabled={isFetchingDirect || !form.faviconUrl?.trim()} className="ash-btn ash-btn-emerald">
                      {isFetchingDirect ? 'Fetching...' : 'Fetch URL'}
                    </button>
                    <button type="button" onClick={() => logoFileInputRef.current?.click()} className="ash-btn">
                      Upload
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" onClick={handleRefreshLogo} disabled={!!refreshingLogoId} className="ash-btn" style={{ padding: '5px 10px', fontSize: 11.5 }}>
                      <IconRefresh size={12} className={refreshingLogoId ? 'ash-spin' : undefined} />
                      {refreshingLogoId ? 'Detecting...' : 'Auto-Detect Logo'}
                    </button>
                    {logoHost && <span role="status" className="flex items-center gap-2 text-xs">
                      {preview?.url ? <>
                        <LogoPreview unoptimized src={preview.url} alt="Detected logo" width={40} height={32} className="object-contain" />
                        Logo detected
                      </> : preview ? 'No logo found. Upload one or retry.' : 'Detecting logo…'}
                    </span>}
                    {form.faviconUrl && (
                      <button type="button" onClick={() => setField('faviconUrl', '')} className="ash-btn ash-btn-danger" style={{ padding: '5px 10px', fontSize: 11.5 }}>
                        Clear Logo
                      </button>
                    )}
                  </div>
                </div>
              </Field>

              <Field label={`Description (${form.description.trim().length} chars)`}>
                <textarea rows={2} value={form.description} onChange={e => setField('description', e.target.value)} placeholder="Concise description of this website..." className="ash-textarea" />
                <div
                  style={{
                    marginTop: 6,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--ash-surface-2)',
                    border: '1px solid var(--ash-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10.5 }}>
                    <span style={{ color: 'var(--ash-muted)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                      Search Snippet Preview
                    </span>
                    <span
                      className={`ash-badge ${
                        form.description.trim().length >= 50 && form.description.trim().length <= 165
                          ? 'ash-badge-emerald'
                          : form.description.trim().length >= 15
                          ? 'ash-badge-cyan'
                          : 'ash-badge-amber'
                      }`}
                    >
                      {form.description.trim().length >= 50 && form.description.trim().length <= 165
                        ? 'Optimal'
                        : form.description.trim().length >= 15
                        ? form.description.trim().length > 165
                          ? 'Long'
                          : 'Valid'
                        : 'Short / Missing'}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ash-emerald-text)' }}>
                    allsitehub.site › site › {(form.name || 'website').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ash-blue-text)' }}>
                    {(form.name || 'Website Name')} — {form.category || 'Directory'} | AllSiteHub
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ash-muted)', lineHeight: 1.45 }}>
                    {form.description.trim() || 'Add a concise, accurate description (50–160 chars recommended) for better search visibility.'}
                  </div>
                </div>
              </Field>

              <div className="ash-grid-2">
                <Field label="Category">
                  {!isCustomCategory ? (
                    <select
                      value={form.category}
                      onChange={e => {
                        if (e.target.value === '__custom__') {
                          setIsCustomCategory(true);
                          setCustomCategoryInput('');
                        } else setField('category', e.target.value);
                      }}
                      className="ash-select"
                    >
                      {categoriesList.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option value="__custom__">+ Custom Category...</option>
                    </select>
                  ) : (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input value={customCategoryInput} onChange={e => setCustomCategoryInput(e.target.value)} placeholder="New category name" className="ash-input" />
                      <button type="button" onClick={() => setIsCustomCategory(false)} className="ash-btn">List</button>
                    </div>
                  )}
                </Field>
                <Field label="Primary Region">
                  <select value={form.regions[0] || 'Global'} onChange={e => setField('regions', [e.target.value])} className="ash-select">
                    {regions.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Badges">
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', padding: '4px 0', fontSize: 12.5 }}>
                  {([
                    ['isTrusted', 'Trusted'],
                    ['isNew', 'New'],
                    ['isFeatured', 'Featured'],
                    ['isDownload', 'Download'],
                    ['isAdsFree', 'Ads Free'],
                  ] as const).map(([key, label]) => (
                    <label key={key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: 'var(--ash-text-2)' }}>
                      <input type="checkbox" checked={Boolean(form[key])} onChange={e => setField(key, e.target.checked)} style={{ accentColor: '#7c3aed' }} />
                      {label}
                    </label>
                  ))}
                </div>
              </Field>

              {formError && (
                <div style={{ background: 'var(--ash-rose-soft)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 9, padding: '10px 12px', color: 'var(--ash-rose-text)', fontSize: 12.5 }}>
                  {formError}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 6 }}>
                <button type="button" onClick={closeModal} className="ash-btn">Cancel</button>
                <button type="submit" disabled={submitting} className="ash-btn ash-btn-primary">
                  {submitting ? 'Saving...' : modalMode === 'add' ? (approvingRequestId ? 'Approve & Publish' : 'Add Website') : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════ ADD / EDIT DONATION MODAL ═══════════════ */}
      {donationModal && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 250, background: 'var(--ash-overlay)',
            backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}
          onClick={e => { if (e.target === e.currentTarget && !donationBusy) setDonationModal(null); }}
        >
          <div className="ash-card ash-modal-panel" style={{ width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--ash-shadow-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 22px', borderBottom: '1px solid var(--ash-border)' }}>
              <h2 style={{ fontSize: 16.5, fontWeight: 700, color: 'var(--ash-text)', margin: 0 }}>
                {donationModal === 'add' ? 'Add Supporter' : 'Edit Supporter'}
              </h2>
              <button type="button" onClick={() => setDonationModal(null)} className="ash-btn ash-btn-icon" style={{ border: 'none', background: 'transparent' }}>
                <IconX size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveDonation} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Field label="Supporter Name *">
                <input required value={donationForm.name} onChange={e => setDonationForm(p => ({ ...p, name: e.target.value }))} className="ash-input" />
              </Field>
              <div className="ash-grid-2">
                <Field label="Amount *">
                  <input required type="number" min="1" step="any" value={donationForm.amount} onChange={e => setDonationForm(p => ({ ...p, amount: parseFloat(e.target.value) || 0 }))} className="ash-input" />
                </Field>
                <Field label="Currency">
                  <select value={donationForm.currency} onChange={e => setDonationForm(p => ({ ...p, currency: e.target.value }))} className="ash-select">
                    <option value="$">$ (USD)</option>
                    <option value="₹">₹ (INR)</option>
                    <option value="€">€ (EUR)</option>
                    <option value="£">£ (GBP)</option>
                    <option value="₿">₿ (Crypto)</option>
                  </select>
                </Field>
              </div>
              <div className="ash-grid-2">
                <Field label="Platform">
                  <select value={donationForm.platform} onChange={e => setDonationForm(p => ({ ...p, platform: e.target.value }))} className="ash-select">
                    <option value="Buy Me a Coffee">Buy Me a Coffee</option>
                    <option value="Ko-fi">Ko-fi</option>
                    <option value="Crypto (USDT/BTC)">Crypto (USDT/BTC)</option>
                    <option value="UPI / Direct Transfer">UPI / Direct Transfer</option>
                    <option value="Other">Other</option>
                  </select>
                </Field>
                <Field label="Date">
                  <input type="date" value={donationForm.date} onChange={e => setDonationForm(p => ({ ...p, date: e.target.value }))} className="ash-input" />
                </Field>
              </div>
              <Field label="Message (Optional)">
                <textarea rows={2} value={donationForm.message} onChange={e => setDonationForm(p => ({ ...p, message: e.target.value }))} className="ash-textarea" />
              </Field>
              <Field label="Approval Status">
                <select value={donationForm.status} onChange={e => setDonationForm(p => ({ ...p, status: e.target.value }))} className="ash-select">
                  <option value="approved">Approved (Live on Wall)</option>
                  <option value="pending_verification">Pending Approval</option>
                  <option value="details_submitted">Details Submitted</option>
                  <option value="declined">Declined (Remove)</option>
                </select>
              </Field>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--ash-text-2)', cursor: 'pointer' }}>
                <input type="checkbox" checked={donationForm.isFeatured} onChange={e => setDonationForm(p => ({ ...p, isFeatured: e.target.checked }))} style={{ accentColor: '#f59e0b' }} />
                Pin as Featured Supporter
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 8 }}>
                <button type="button" onClick={() => setDonationModal(null)} className="ash-btn">Cancel</button>
                <button type="submit" disabled={donationBusy} className="ash-btn ash-btn-primary">
                  {donationBusy ? 'Saving...' : donationModal === 'add' ? 'Add Supporter' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Slip Lightbox */}
      {previewDonationScreenshot && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 350, background: 'var(--ash-overlay)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
          onClick={() => setPreviewDonationScreenshot(null)}
        >
          <div className="ash-card ash-modal-panel" style={{ maxWidth: 520, width: '100%', padding: 18 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ fontSize: 13.5, color: 'var(--ash-text)' }}>Payment Slip: {previewDonationScreenshot.donor}</strong>
              <button type="button" onClick={() => setPreviewDonationScreenshot(null)} className="ash-btn ash-btn-icon" style={{ border: 'none', background: 'transparent' }}>
                <IconX size={16} />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewDonationScreenshot.src} alt="Payment Slip" style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: 10, objectFit: 'contain', display: 'block', margin: '0 auto' }} />
          </div>
        </div>
      )}

      {/* Accessible Confirmation Dialog */}
      <ConfirmModal
        open={Boolean(confirmState?.open)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        tone={confirmState?.tone}
        busy={confirmBusy}
        onConfirm={runConfirm}
        onClose={() => !confirmBusy && setConfirmState(null)}
      />
    </div>
  );
}

/* ════════════════ SITES TABLE & DRAG-DROP RANKING ════════════════ */
function SitesTable({
  sites,
  categories,
  selectedCategory,
  searchActive,
  apiReorder,
  onEdit,
  onDelete,
  onToggleTag,
  onToggleHide,
  deletingId,
  togglingHideId,
  onReorder,
  showToast,
  onCopy,
  copiedId,
}: {
  sites: Site[];
  categories: string[];
  selectedCategory: string;
  searchActive: boolean;
  apiReorder: string;
  onEdit: (s: Site) => void;
  onDelete: (id: string, name: string) => void;
  onToggleTag: (site: Site, tagKey: SiteTagKey) => void;
  onToggleHide: (site: Site) => void;
  deletingId: string | null;
  togglingHideId: string | null;
  onReorder: () => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
}) {
  if (sites.length === 0) {
    return (
      <div className="ash-card" style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--ash-muted)' }}>
        <IconGlobe size={28} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ash-text)' }}>No websites match your filter</div>
        <p style={{ fontSize: 12, marginTop: 4 }}>Clear the search or select another category.</p>
      </div>
    );
  }

  if (searchActive) {
    return (
      <div className="ash-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="ash-table">
            <thead>
              <tr>
                <th>Website</th>
                <th>Category</th>
                <th>Region</th>
                <th>Badges</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sites.map(site => (
                <tr key={site.id} style={{ opacity: site.isHidden ? 0.6 : 1 }}>
                  <SiteIdentityCell site={site} onCopy={onCopy} copiedId={copiedId} />
                  <td><span className="ash-badge">{site.category}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {(site.regions || []).slice(0, 2).map(r => (
                        <span key={r} className="ash-badge">{r}</span>
                      ))}
                    </div>
                  </td>
                  <td><BadgeTogglesCell site={site} onToggleTag={onToggleTag} /></td>
                  <td><RowActionsCell site={site} onEdit={onEdit} onDelete={onDelete} onToggleHide={onToggleHide} deletingId={deletingId} togglingHideId={togglingHideId} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const activeCategories = selectedCategory !== 'all'
    ? categories.filter(c => c.toLowerCase() === selectedCategory.toLowerCase())
    : categories;

  const groups = activeCategories
    .map(category => ({
      category,
      items: sites.filter(s => s.category?.toLowerCase() === category?.toLowerCase()).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    }))
    .filter(g => g.items.length > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {groups.map(g => (
        <CategoryRankTable
          key={g.category}
          category={g.category}
          items={g.items}
          apiReorder={apiReorder}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleTag={onToggleTag}
          onToggleHide={onToggleHide}
          deletingId={deletingId}
          togglingHideId={togglingHideId}
          onReorder={onReorder}
          showToast={showToast}
          onCopy={onCopy}
          copiedId={copiedId}
        />
      ))}
    </div>
  );
}

function CategoryRankTable({
  category,
  items,
  apiReorder,
  onEdit,
  onDelete,
  onToggleTag,
  onToggleHide,
  deletingId,
  togglingHideId,
  onReorder,
  showToast,
  onCopy,
  copiedId,
}: {
  category: string;
  items: Site[];
  apiReorder: string;
  onEdit: (s: Site) => void;
  onDelete: (id: string, name: string) => void;
  onToggleTag: (site: Site, tagKey: SiteTagKey) => void;
  onToggleHide: (site: Site) => void;
  deletingId: string | null;
  togglingHideId: string | null;
  onReorder: () => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
}) {
  const [rows, setRows] = useState(items);
  const [isSaving, setIsSaving] = useState(false);
  const dndId = useId(); // Guarantees identical SSR & client @dnd-kit IDs

  const [previousItems, setPreviousItems] = useState(items);
  if (items !== previousItems) {
    setPreviousItems(items);
    setRows(items);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const persist = async (ordered: Site[]) => {
    setIsSaving(true);
    try {
      const res = await fetch(apiReorder, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, orderedIds: ordered.map(s => s.id) }),
      });
      if (res.ok) {
        notifyLiveFrontend();
        showToast(`"${category}" ranking saved live.`);
        onReorder();
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(`Rank update failed: ${err.error || 'Server error'}`, 'error');
        setRows(items);
      }
    } catch {
      showToast('Network error while saving rank.', 'error');
      setRows(items);
    } finally {
      setIsSaving(false);
    }
  };

  const liveTotal = rows.filter(r => !r.isHidden).length;
  let runningLiveRank = 0;
  const liveRankById = new Map<string, number>();
  for (const r of rows) {
    if (!r.isHidden) {
      runningLiveRank++;
      liveRankById.set(r.id, runningLiveRank);
    }
  }

  const moveTo = (fromIndex: number, toIndex: number) => {
    const reordered = arrayMove(rows, fromIndex, toIndex);
    setRows(reordered);
    persist(reordered);
  };

  const moveToLiveRank = (fromIndex: number, targetLiveRankOneBased: number) => {
    const movingSite = rows[fromIndex];
    if (!movingSite) return;
    const clampedLiveRank = Math.max(1, Math.min(liveTotal, targetLiveRankOneBased));
    const remaining = rows.filter((_, i) => i !== fromIndex);
    let liveSeen = 0;
    let insertAt = remaining.length;
    for (let i = 0; i < remaining.length; i++) {
      if (!remaining[i].isHidden) {
        liveSeen++;
        if (liveSeen === clampedLiveRank) {
          insertAt = i;
          break;
        }
      }
    }
    const reordered = [...remaining.slice(0, insertAt), movingSite, ...remaining.slice(insertAt)];
    setRows(reordered);
    persist(reordered);
  };

  const handleDragEnd = (event: { active: { id: string | number }; over: { id: string | number } | null }) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = rows.findIndex(s => s.id === active.id);
    const toIndex = rows.findIndex(s => s.id === over.id);
    if (fromIndex === -1 || toIndex === -1) return;
    moveTo(fromIndex, toIndex);
  };

  return (
    <div className="ash-card" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 18px', borderBottom: '1px solid var(--ash-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)' }}>{category}</span>
          <span className="ash-badge ash-badge-violet">
            {liveTotal} live{rows.some(r => r.isHidden) ? ` · ${rows.length - liveTotal} hidden` : ''}
          </span>
        </div>
        <span style={{ fontSize: 11.5, fontWeight: 600, color: isSaving ? 'var(--ash-accent-text)' : 'var(--ash-muted)' }}>
          {isSaving ? 'Saving order...' : 'Drag to reorder'}
        </span>
      </div>

      <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div style={{ overflowX: 'auto' }}>
          <table className="ash-table">
            <thead>
              <tr>
                <th style={{ width: 34 }} />
                <th style={{ width: 78 }}>Rank</th>
                <th>Website</th>
                <th>Region</th>
                <th>Badges</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              <SortableContext items={rows.map(s => s.id)} strategy={verticalListSortingStrategy}>
                {rows.map((site, index) => (
                  <SortableSiteRow
                    key={site.id}
                    site={site}
                    index={index}
                    liveRank={site.isHidden ? null : (liveRankById.get(site.id) ?? null)}
                    liveTotal={liveTotal}
                    onMoveLiveRank={moveToLiveRank}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onToggleTag={onToggleTag}
                    onToggleHide={onToggleHide}
                    deletingId={deletingId}
                    togglingHideId={togglingHideId}
                    onCopy={onCopy}
                    copiedId={copiedId}
                  />
                ))}
              </SortableContext>
            </tbody>
          </table>
        </div>
      </DndContext>
    </div>
  );
}

function SortableSiteRow({
  site,
  index,
  liveRank,
  liveTotal,
  onMoveLiveRank,
  onEdit,
  onDelete,
  onToggleTag,
  onToggleHide,
  deletingId,
  togglingHideId,
  onCopy,
  copiedId,
}: {
  site: Site;
  index: number;
  liveRank: number | null;
  liveTotal: number;
  onMoveLiveRank: (from: number, toLiveRank: number) => void;
  onEdit: (s: Site) => void;
  onDelete: (id: string, name: string) => void;
  onToggleTag: (site: Site, tagKey: SiteTagKey) => void;
  onToggleHide: (site: Site) => void;
  deletingId: string | null;
  togglingHideId: string | null;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: site.id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? undefined,
    opacity: isDragging ? 0.45 : site.isHidden ? 0.6 : 1,
    background: isDragging ? 'var(--ash-accent-soft)' : undefined,
  };

  return (
    <tr ref={setNodeRef} style={style}>
      <td style={{ padding: '10px 6px 10px 14px', width: 34 }}>
        <button
          {...attributes}
          {...listeners}
          style={{ background: 'none', border: 'none', color: 'var(--ash-muted)', cursor: 'grab', padding: 4, display: 'flex', touchAction: 'none' }}
          aria-label={`Drag to reorder ${site.name}`}
          title="Drag to reorder"
        >
          <IconGrip size={15} />
        </button>
      </td>
      <td style={{ width: 78 }}>
        {site.isHidden || liveRank === null ? (
          <span className="ash-badge" title="Hidden from live ranking">—</span>
        ) : (
          <RankInput index={liveRank - 1} total={liveTotal} onMove={(_, toZeroBased) => onMoveLiveRank(index, toZeroBased + 1)} />
        )}
      </td>
      <SiteIdentityCell site={site} onCopy={onCopy} copiedId={copiedId} />
      <td>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {(site.regions || []).slice(0, 2).map(r => (
            <span key={r} className="ash-badge">{r}</span>
          ))}
        </div>
      </td>
      <td><BadgeTogglesCell site={site} onToggleTag={onToggleTag} /></td>
      <td><RowActionsCell site={site} onEdit={onEdit} onDelete={onDelete} onToggleHide={onToggleHide} deletingId={deletingId} togglingHideId={togglingHideId} /></td>
    </tr>
  );
}

function SiteIdentityCell({
  site,
  onCopy,
  copiedId,
}: {
  site: Site;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
}) {
  const iconMeta = classifySiteIcon(site);
  const iconBadgeCls =
    iconMeta.status === 'manual'
      ? 'ash-badge-violet'
      : iconMeta.status === 'fetched'
      ? 'ash-badge-emerald'
      : iconMeta.status === 'default'
      ? 'ash-badge-cyan'
      : iconMeta.status === 'failed'
      ? 'ash-badge-rose'
      : 'ash-badge-amber';

  return (
    <td style={{ minWidth: 230 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            padding: 4,
            borderRadius: 9,
            background: 'rgba(148,163,184,0.12)',
            border: '1px solid var(--ash-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={site.faviconUrl || `https://www.google.com/s2/favicons?domain=${site.domain}&sz=128`}
            alt={site.name}
            width={28}
            height={28}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center' }}
            onError={e => {
              const el = e.currentTarget as HTMLImageElement;
              const ddg = `https://icons.duckduckgo.com/ip3/${site.domain}.ico`;
              if (!el.src.includes('duckduckgo.com')) el.src = ddg;
              else el.style.display = 'none';
            }}
          />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: 'var(--ash-text)', fontSize: 13 }}>{site.name}</span>
            {site.isHidden && <span className="ash-badge ash-badge-amber">Hidden</span>}
            <span className={`ash-badge ${iconBadgeCls}`} title={`Icon source: ${iconMeta.source}`} style={{ fontSize: 9.5, padding: '1px 6px' }}>
              {iconMeta.label}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 1 }}>
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: 11.5, color: 'var(--ash-muted)', textDecoration: 'none', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {site.domain}
            </a>
            <button
              type="button"
              onClick={() => onCopy(site.url, site.id)}
              aria-label="Copy URL"
              style={{ background: 'none', border: 'none', color: 'var(--ash-muted)', cursor: 'pointer', padding: 0, display: 'flex' }}
            >
              {copiedId === site.id ? <IconCheck size={11} style={{ color: 'var(--ash-emerald-text)' }} /> : <IconCopy size={11} />}
            </button>
          </div>
        </div>
      </div>
    </td>
  );
}

function BadgeTogglesCell({
  site,
  onToggleTag,
}: {
  site: Site;
  onToggleTag: (site: Site, tagKey: SiteTagKey) => void;
}) {
  const badges: { key: SiteTagKey; label: string; activeClass: string }[] = [
    { key: 'isTrusted', label: 'Trusted', activeClass: 'ash-badge-emerald' },
    { key: 'isNew', label: 'New', activeClass: 'ash-badge-blue' },
    { key: 'isFeatured', label: 'Featured', activeClass: 'ash-badge-amber' },
    { key: 'isDownload', label: 'Download', activeClass: 'ash-badge-cyan' },
    { key: 'isAdsFree', label: 'Ad-Free', activeClass: 'ash-badge-violet' },
  ];
  return (
    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
      {badges.map(b => {
        const active = Boolean(site[b.key] || site.tags?.includes(TAG_SLUG_MAP[b.key]));
        return (
          <button
            key={b.key}
            type="button"
            onClick={() => onToggleTag(site, b.key)}
            className={`ash-badge ${active ? b.activeClass : ''}`}
            style={{ cursor: 'pointer', opacity: active ? 1 : 0.55 }}
          >
            {active ? b.label : `+ ${b.label}`}
          </button>
        );
      })}
    </div>
  );
}

function RowActionsCell({
  site,
  onEdit,
  onDelete,
  onToggleHide,
  deletingId,
  togglingHideId,
}: {
  site: Site;
  onEdit: (s: Site) => void;
  onDelete: (id: string, name: string) => void;
  onToggleHide: (site: Site) => void;
  deletingId: string | null;
  togglingHideId: string | null;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, whiteSpace: 'nowrap' }}>
      <a href={`/site/${slugify(site.name)}`} target="_blank" rel="noopener noreferrer" className="ash-btn ash-btn-icon" title="Open detail page" aria-label="Open detail page">
        <IconExternal size={13} />
      </a>
      <button
        type="button"
        disabled={togglingHideId === site.id}
        onClick={() => onToggleHide(site)}
        className={`ash-btn ash-btn-icon ${site.isHidden ? 'ash-btn-emerald' : 'ash-btn-amber'}`}
        title={site.isHidden ? 'Publish live' : 'Hide from live website'}
        aria-label={site.isHidden ? 'Unhide' : 'Hide'}
      >
        {site.isHidden ? <IconEye size={13} /> : <IconEyeOff size={13} />}
      </button>
      <button type="button" onClick={() => onEdit(site)} className="ash-btn ash-btn-icon" title="Edit site" aria-label="Edit site">
        <IconEdit size={13} />
      </button>
      <button
        type="button"
        disabled={deletingId === site.id}
        onClick={() => onDelete(site.id, site.name)}
        className="ash-btn ash-btn-icon ash-btn-danger"
        title="Delete site"
        aria-label="Delete site"
      >
        <IconTrash size={13} />
      </button>
    </div>
  );
}

function RankInput({ index, total, onMove }: { index: number; total: number; onMove: (from: number, to: number) => void }) {
  const [value, setValue] = useState(String(index + 1));
  const [previousIndex, setPreviousIndex] = useState(index);
  if (previousIndex !== index) {
    setPreviousIndex(index);
    setValue(String(index + 1));
  }
  const commit = () => {
    const n = parseInt(value, 10);
    if (Number.isFinite(n)) {
      const clamped = Math.min(Math.max(n, 1), total);
      if (clamped !== index + 1) {
        onMove(index, clamped - 1);
        return;
      }
    }
    setValue(String(index + 1));
  };
  return (
    <input
      type="number"
      min={1}
      max={total}
      value={value}
      onChange={e => setValue(e.target.value)}
      onBlur={commit}
      onKeyDown={e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
        }
      }}
      aria-label="Rank position"
      className="ash-input"
      style={{ width: 52, padding: '4px 6px', textAlign: 'center', fontWeight: 700, fontFamily: 'var(--ash-mono)', fontSize: 12 }}
    />
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--ash-text-2)', marginBottom: 6 }}>
        {label}
      </label>
      {children}
    </div>
  );
}
