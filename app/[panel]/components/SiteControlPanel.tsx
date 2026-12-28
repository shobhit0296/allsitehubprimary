'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { Site } from '@/lib/data';
import type { HomepageConfig, HomepageSectionId, SiteSettings } from '@/lib/db';
import { normalizeDomain } from '@/lib/siteConfig';
import {
  IconAlert,
  IconCheck,
  IconDownload,
  IconEye,
  IconGlobe,
  IconPlus,
  IconRefresh,
  IconShield,
  IconSparkle,
} from './AdminIcons';

const DEFAULT_ORDER: HomepageSectionId[] = [
  'featured',
  'trending',
  'popular_categories',
  'latest',
  'directory',
];

const SECTION_LABELS: Record<HomepageSectionId, string> = {
  featured: 'Featured Websites Strip',
  trending: 'Trending Picks Strip',
  popular_categories: 'Popular Categories Chips',
  latest: 'Latest Additions Strip',
  directory: 'Main Category Directory Grid',
};

export default function SiteControlPanel({
  panel,
  mode,
  categories,
  sites,
  onSiteCreated,
  showToast,
  notifyLiveFrontend,
}: {
  panel: string;
  mode: 'site_control' | 'homepage' | 'ai_tools';
  categories: string[];
  sites: Site[];
  onSiteCreated: () => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  notifyLiveFrontend: () => void;
}) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [aiEnv, setAiEnv] = useState<{ geminiConfigured: boolean; openaiConfigured: boolean }>({
    geminiConfigured: false,
    openaiConfigured: false,
  });
  const [saving, setSaving] = useState(false);

  // AI Importer state
  const [importUrl, setImportUrl] = useState('');
  const [useAi, setUseAi] = useState(true);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{
    name: string;
    url: string;
    domain: string;
    description: string;
    seoTitle: string;
    faviconUrl: string;
    category: string;
    tags: string[];
    duplicate?: { id: string; name: string; category: string } | null;
    aiUsed: boolean;
    aiConfigured: boolean;
    aiProvider: string;
    envHint?: string;
    aiError?: string;
  } | null>(null);

  // Bulk import state
  const [bulkFormat, setBulkFormat] = useState<'csv' | 'json'>('csv');
  const [bulkContent, setBulkContent] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);

  // Link checker state
  const [checkingLinks, setCheckingLinks] = useState(false);
  const [linkResults, setLinkResults] = useState<
    Array<{ id: string; name: string; url: string; ok: boolean; status: number; latencyMs: number; error?: string }>
  >([]);

  useEffect(() => {
    fetch(`/api/${panel}/settings`, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!d) return;
        const { aiEnv: env, ...rest } = d;
        setSettings(rest);
        if (env) setAiEnv(env);
      })
      .catch(() => {});
  }, [panel]);

  const hp: HomepageConfig = useMemo(
    () => ({
      heroBadge: settings?.homepage?.heroBadge || 'Website Discovery Platform',
      heroTitleLine1: settings?.homepage?.heroTitleLine1 || 'Discover Websites.',
      heroTitleLine2: settings?.homepage?.heroTitleLine2 || 'Search Smarter.',
      heroSubtitle: settings?.homepage?.heroSubtitle || '',
      showHeroStats: settings?.homepage?.showHeroStats !== false,
      showFeaturedStrip: Boolean(settings?.homepage?.showFeaturedStrip),
      showTrendingStrip: Boolean(settings?.homepage?.showTrendingStrip),
      showLatestStrip: Boolean(settings?.homepage?.showLatestStrip),
      showPopularCategories: Boolean(settings?.homepage?.showPopularCategories),
      promoBannerEnabled: Boolean(settings?.homepage?.promoBannerEnabled),
      promoBannerText: settings?.homepage?.promoBannerText || '',
      promoBannerCta: settings?.homepage?.promoBannerCta || 'Explore',
      promoBannerUrl: settings?.homepage?.promoBannerUrl || '',
      showAdPlacements: settings?.homepage?.showAdPlacements !== false,
      sectionOrder: settings?.homepage?.sectionOrder?.length ? settings.homepage.sectionOrder : DEFAULT_ORDER,
    }),
    [settings]
  );

  const updateHp = (patch: Partial<HomepageConfig>) => {
    setSettings(prev => (prev ? { ...prev, homepage: { ...hp, ...patch } } : prev));
  };

  const saveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/${panel}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...settings, homepage: hp }),
      });
      if (!res.ok) throw new Error('Failed to persist settings.');
      const json = await res.json();
      if (json.settings) setSettings(json.settings);
      if (json.aiEnv) setAiEnv(json.aiEnv);
      showToast('Site settings saved & published live.');
      notifyLiveFrontend();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const order = [...(hp.sectionOrder || DEFAULT_ORDER)];
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    [order[idx], order[target]] = [order[target], order[idx]];
    updateHp({ sectionOrder: order });
  };

  const handleExtractUrl = async () => {
    if (!importUrl.trim()) return;
    setImporting(true);
    setImportResult(null);
    try {
      const res = await fetch(`/api/${panel}/ai-import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: importUrl.trim(), useAi }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Extraction failed.');
      setImportResult({
        ...json.extracted,
        duplicate: json.duplicate,
        aiUsed: json.aiUsed,
        aiConfigured: json.aiConfigured,
        aiProvider: json.aiProvider,
        envHint: json.envHint,
        aiError: json.aiError,
      });
      showToast(json.aiUsed ? `Extracted & enhanced via ${json.aiProvider}.` : 'Live metadata extracted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Import failed', 'error');
    } finally {
      setImporting(false);
    }
  };

  const publishImportedSite = async (asDraft: boolean) => {
    if (!importResult) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/${panel}/sites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: importResult.name,
          url: importResult.url,
          domain: importResult.domain,
          description: importResult.description,
          faviconUrl: importResult.faviconUrl || undefined,
          category: importResult.category,
          tags: importResult.tags,
          isNew: true,
          isHidden: asDraft,
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed to save listing');
      showToast(asDraft ? 'Saved as hidden draft.' : 'Website published live!');
      setImportResult(null);
      setImportUrl('');
      notifyLiveFrontend();
      await onSiteCreated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Publish failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkImport = async () => {
    if (!bulkContent.trim()) return;
    setBulkBusy(true);
    try {
      const res = await fetch(`/api/${panel}/sites/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format: bulkFormat, content: bulkContent }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Bulk import failed.');
      showToast(`Imported ${json.added} sites (${json.skippedDuplicates} duplicates skipped, ${json.skippedInvalid} invalid).`);
      setBulkContent('');
      notifyLiveFrontend();
      await onSiteCreated();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Import failed', 'error');
    } finally {
      setBulkBusy(false);
    }
  };

  const runLinkChecker = async () => {
    setCheckingLinks(true);
    try {
      const res = await fetch(`/api/${panel}/sites/check-links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ limit: 15 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Link check failed.');
      setLinkResults(json.results || []);
      showToast(`Checked ${json.checked} links: ${json.healthy} healthy, ${json.broken} broken.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Link check failed', 'error');
    } finally {
      setCheckingLinks(false);
    }
  };

  const duplicates = useMemo(() => {
    const map = new Map<string, Site[]>();
    for (const s of sites) {
      const d = normalizeDomain(s.domain || s.url);
      if (!d) continue;
      map.set(d, [...(map.get(d) || []), s]);
    }
    return Array.from(map.entries()).filter(([, list]) => list.length > 1);
  }, [sites]);

  if (!settings) {
    return (
      <div className="ash-card" style={{ padding: 40, textAlign: 'center', color: 'var(--ash-muted)', fontSize: 13 }}>
        Loading site configuration...
      </div>
    );
  }

  /* ═══════════════ SITE-WIDE CONTROL CENTER ═══════════════ */
  if (mode === 'site_control') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
              Site-Wide Control Center
            </h1>
            <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>
              Manage branding, global SEO, announcements, maintenance mode, and live directory behavior.
            </p>
          </div>
          <button type="button" disabled={saving} onClick={saveSettings} className="ash-btn ash-btn-primary">
            <IconCheck size={15} /> {saving ? 'Saving...' : 'Save Site Controls'}
          </button>
        </div>

        <div className="ash-grid-2">
          <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Branding &amp; Identity</h2>
            <input value={settings.siteName || ''} onChange={e => setSettings({ ...settings, siteName: e.target.value })} placeholder="Website Name" className="ash-input" />
            <input value={settings.siteTagline || ''} onChange={e => setSettings({ ...settings, siteTagline: e.target.value })} placeholder="Tagline" className="ash-input" />
            <input value={settings.logoUrl || ''} onChange={e => setSettings({ ...settings, logoUrl: e.target.value })} placeholder="Logo URL" className="ash-input" />
            <input value={settings.faviconUrl || ''} onChange={e => setSettings({ ...settings, faviconUrl: e.target.value })} placeholder="Favicon URL" className="ash-input" />
            <input value={settings.contactEmail || ''} onChange={e => setSettings({ ...settings, contactEmail: e.target.value })} placeholder="Contact Email" className="ash-input" />
            <textarea rows={2} value={settings.footerText || ''} onChange={e => setSettings({ ...settings, footerText: e.target.value })} placeholder="Footer Content" className="ash-textarea" />
          </div>

          <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Global &amp; Homepage SEO</h2>
            <input value={settings.homepageTitle || ''} onChange={e => setSettings({ ...settings, homepageTitle: e.target.value })} placeholder="Homepage Title" className="ash-input" />
            <textarea rows={2} value={settings.homepageDescription || ''} onChange={e => setSettings({ ...settings, homepageDescription: e.target.value })} placeholder="Homepage Meta Description" className="ash-textarea" />
            <input value={settings.seoTitle || ''} onChange={e => setSettings({ ...settings, seoTitle: e.target.value })} placeholder="Default SEO Title" className="ash-input" />
            <textarea rows={2} value={settings.seoDescription || ''} onChange={e => setSettings({ ...settings, seoDescription: e.target.value })} placeholder="Default SEO Description" className="ash-textarea" />
            <div className="ash-grid-2">
              <select value={settings.defaultListingStatus || 'live'} onChange={e => setSettings({ ...settings, defaultListingStatus: e.target.value as 'live' | 'hidden' })} className="ash-select">
                <option value="live">Default Status: Live</option>
                <option value="hidden">Default Status: Hidden Draft</option>
              </select>
              <select value={settings.defaultCategory || categories[0] || ''} onChange={e => setSettings({ ...settings, defaultCategory: e.target.value })} className="ash-select">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="ash-grid-2">
          <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Announcement Banner</h2>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontSize: 13 }}>
              <span style={{ color: 'var(--ash-text)' }}>Enable Top Announcement Bar</span>
              <input type="checkbox" checked={Boolean(settings.announcementEnabled)} onChange={e => setSettings({ ...settings, announcementEnabled: e.target.checked })} style={{ width: 17, height: 17, accentColor: '#7c3aed' }} />
            </label>
            <input value={settings.announcementText || ''} onChange={e => setSettings({ ...settings, announcementText: e.target.value })} placeholder="Announcement message..." className="ash-input" />
            <div className="ash-grid-2">
              <input value={settings.announcementUrl || ''} onChange={e => setSettings({ ...settings, announcementUrl: e.target.value })} placeholder="Optional link URL" className="ash-input" />
              <select value={settings.announcementTone || 'accent'} onChange={e => setSettings({ ...settings, announcementTone: e.target.value as SiteSettings['announcementTone'] })} className="ash-select">
                <option value="accent">Violet Accent</option>
                <option value="info">Blue Info</option>
                <option value="success">Emerald Success</option>
                <option value="warning">Amber Warning</option>
              </select>
            </div>
          </div>

          <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Feature &amp; Maintenance Toggles</h2>
            {(
              [
                ['maintenanceMode', 'Maintenance Mode Notice'],
                ['submissionsEnabled', 'Public Website Submissions'],
                ['favoritesEnabled', 'Public Favorites / Bookmarks'],
                ['publicDirectoryEnabled', 'Public Directory Visibility'],
                ['donationPageEnabled', 'Public /donate & /support Page'],
              ] as const
            ).map(([k, label]) => (
              <label key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', fontSize: 13 }}>
                <span style={{ color: 'var(--ash-text-2)' }}>{label}</span>
                <input
                  type="checkbox"
                  checked={k === 'maintenanceMode' ? Boolean(settings[k]) : settings[k] !== false}
                  onChange={e => setSettings({ ...settings, [k]: e.target.checked })}
                  style={{ width: 17, height: 17, accentColor: k === 'maintenanceMode' ? '#f59e0b' : '#10b981' }}
                />
              </label>
            ))}
            {settings.maintenanceMode && (
              <textarea rows={2} value={settings.maintenanceMessage || ''} onChange={e => setSettings({ ...settings, maintenanceMessage: e.target.value })} placeholder="Maintenance message..." className="ash-textarea" />
            )}
          </div>
        </div>

        <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong style={{ color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <IconSparkle size={15} style={{ color: 'var(--ash-accent-text)' }} /> AI Provider Configuration
            </strong>
            <div style={{ display: 'flex', gap: 6 }}>
              <span className={`ash-badge ${aiEnv.geminiConfigured ? 'ash-badge-emerald' : 'ash-badge-amber'}`}>
                GEMINI_API_KEY: {aiEnv.geminiConfigured ? 'Set' : 'Missing'}
              </span>
              <span className={`ash-badge ${aiEnv.openaiConfigured ? 'ash-badge-emerald' : 'ash-badge-amber'}`}>
                OPENAI_API_KEY: {aiEnv.openaiConfigured ? 'Set' : 'Missing'}
              </span>
            </div>
          </div>
          <div className="ash-grid-2">
            <select value={settings.aiProvider || 'none'} onChange={e => setSettings({ ...settings, aiProvider: e.target.value as SiteSettings['aiProvider'] })} className="ash-select">
              <option value="none">Auto / Disabled</option>
              <option value="gemini">Google Gemini (GEMINI_API_KEY)</option>
              <option value="openai">OpenAI (OPENAI_API_KEY)</option>
            </select>
            <input value={settings.aiModel || ''} onChange={e => setSettings({ ...settings, aiModel: e.target.value })} placeholder="Optional model override (e.g. gemini-2.0-flash)" className="ash-input" />
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>
            API keys are read strictly from server environment variables and are never exposed in client code.
            User registration, comments, and reviews are not backed by database tables in this repo yet, so no fake toggles are shown.
          </div>
        </div>
      </div>
    );
  }

  /* ═══════════════ HOMEPAGE BUILDER ═══════════════ */
  if (mode === 'homepage') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
              Homepage Builder
            </h1>
            <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>
              Customize hero messaging, promotional banners, section order, visibility, and ad placement toggle.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <a href="/" target="_blank" rel="noopener noreferrer" className="ash-btn">
              <IconEye size={14} /> View Live
            </a>
            <button type="button" disabled={saving} onClick={saveSettings} className="ash-btn ash-btn-primary">
              <IconCheck size={15} /> {saving ? 'Publishing...' : 'Publish Homepage'}
            </button>
          </div>
        </div>

        <div className="ash-grid-2">
          <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Hero Section</h2>
            <input value={hp.heroBadge || ''} onChange={e => updateHp({ heroBadge: e.target.value })} placeholder="Badge Text" className="ash-input" />
            <input value={hp.heroTitleLine1 || ''} onChange={e => updateHp({ heroTitleLine1: e.target.value })} placeholder="Headline Line 1" className="ash-input" />
            <input value={hp.heroTitleLine2 || ''} onChange={e => updateHp({ heroTitleLine2: e.target.value })} placeholder="Headline Line 2 (Gradient)" className="ash-input" />
            <textarea rows={3} value={hp.heroSubtitle || ''} onChange={e => updateHp({ heroSubtitle: e.target.value })} placeholder="Hero subtitle..." className="ash-textarea" />
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ash-text-2)', cursor: 'pointer' }}>
              <input type="checkbox" checked={hp.showHeroStats !== false} onChange={e => updateHp({ showHeroStats: e.target.checked })} style={{ accentColor: '#7c3aed' }} />
              Show floating hero stat cards
            </label>
          </div>

          <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Promo Banner &amp; Ads</h2>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
              <span>Show Promotional Banner</span>
              <input type="checkbox" checked={Boolean(hp.promoBannerEnabled)} onChange={e => updateHp({ promoBannerEnabled: e.target.checked })} style={{ accentColor: '#7c3aed' }} />
            </label>
            <input value={hp.promoBannerText || ''} onChange={e => updateHp({ promoBannerText: e.target.value })} placeholder="Promo message..." className="ash-input" />
            <div className="ash-grid-2">
              <input value={hp.promoBannerCta || ''} onChange={e => updateHp({ promoBannerCta: e.target.value })} placeholder="CTA Label" className="ash-input" />
              <input value={hp.promoBannerUrl || ''} onChange={e => updateHp({ promoBannerUrl: e.target.value })} placeholder="https://..." className="ash-input" />
            </div>
            <div className="ash-divider" />
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, cursor: 'pointer' }}>
              <span>Render Managed Ad Slots on Homepage</span>
              <input type="checkbox" checked={hp.showAdPlacements !== false} onChange={e => updateHp({ showAdPlacements: e.target.checked })} style={{ accentColor: '#10b981' }} />
            </label>
          </div>
        </div>

        <div className="ash-grid-2">
          <div className="ash-card" style={{ padding: 20 }}>
            <h2 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Section Visibility &amp; Order</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(hp.sectionOrder || DEFAULT_ORDER).map((sec, idx, arr) => {
                const visKey =
                  sec === 'featured' ? 'showFeaturedStrip' :
                  sec === 'trending' ? 'showTrendingStrip' :
                  sec === 'popular_categories' ? 'showPopularCategories' :
                  sec === 'latest' ? 'showLatestStrip' : null;
                return (
                  <div key={sec} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: 'var(--ash-text)', cursor: visKey ? 'pointer' : 'default' }}>
                      {visKey ? (
                        <input type="checkbox" checked={Boolean(hp[visKey])} onChange={e => updateHp({ [visKey]: e.target.checked })} style={{ accentColor: '#7c3aed' }} />
                      ) : (
                        <IconCheck size={14} style={{ color: 'var(--ash-emerald-text)' }} />
                      )}
                      {SECTION_LABELS[sec]}
                    </label>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button type="button" disabled={idx === 0} onClick={() => moveSection(idx, -1)} className="ash-btn" style={{ padding: '4px 8px', fontSize: 11 }}>↑</button>
                      <button type="button" disabled={idx === arr.length - 1} onClick={() => moveSection(idx, 1)} className="ash-btn" style={{ padding: '4px 8px', fontSize: 11 }}>↓</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Preview */}
          <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ash-muted)' }}>
              Hero Live Preview
            </div>
            <div style={{ borderRadius: 14, padding: 20, background: 'linear-gradient(135deg, #0b0e18 0%, #15192e 100%)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <span style={{ display: 'inline-block', fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 999, background: 'rgba(139,92,246,0.2)', color: '#c4b5fd', textTransform: 'uppercase', marginBottom: 10 }}>
                {hp.heroBadge}
              </span>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', lineHeight: 1.15 }}>{hp.heroTitleLine1}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: '#60a5fa', lineHeight: 1.15, marginBottom: 8 }}>{hp.heroTitleLine2}</div>
              <div style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.5 }}>{hp.heroSubtitle || 'Your hero subtitle preview.'}</div>
            </div>
            {hp.promoBannerEnabled && hp.promoBannerText && (
              <div style={{ borderRadius: 10, padding: '10px 14px', background: 'var(--ash-accent-soft)', border: '1px solid var(--ash-accent-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                <span style={{ color: 'var(--ash-text)' }}>{hp.promoBannerText}</span>
                <span className="ash-badge ash-badge-violet">{hp.promoBannerCta || 'Explore'} →</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ═══════════════ AI IMPORTER & DIRECTORY TOOLS ═══════════════ */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
          AI Website Importer &amp; Directory Tools
        </h1>
        <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>
          Extract live website metadata with optional real AI enrichment, bulk import CSV/JSON, scan duplicates, and run SSRF-safe broken link checks.
        </p>
      </div>

      {/* AI Importer */}
      <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 7 }}>
            <IconSparkle size={16} style={{ color: 'var(--ash-accent-text)' }} /> Smart URL Importer
          </h2>
          <span className={`ash-badge ${aiEnv.geminiConfigured || aiEnv.openaiConfigured ? 'ash-badge-emerald' : 'ash-badge-amber'}`}>
            AI Provider: {aiEnv.geminiConfigured ? 'Gemini Ready' : aiEnv.openaiConfigured ? 'OpenAI Ready' : 'Not Configured (Metadata Only)'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            value={importUrl}
            onChange={e => setImportUrl(e.target.value)}
            placeholder="https://example.com"
            className="ash-input"
            style={{ flex: '1 1 280px' }}
          />
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--ash-text-2)', cursor: 'pointer' }}>
            <input type="checkbox" checked={useAi} onChange={e => setUseAi(e.target.checked)} style={{ accentColor: '#7c3aed' }} />
            Use AI if configured
          </label>
          <button type="button" disabled={importing} onClick={handleExtractUrl} className="ash-btn ash-btn-primary">
            <IconGlobe size={14} className={importing ? 'ash-spin' : undefined} />
            {importing ? 'Extracting...' : 'Fetch & Analyze'}
          </button>
        </div>

        {importResult && (
          <div style={{ borderRadius: 12, padding: 16, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {importResult.duplicate && (
              <div className="ash-badge ash-badge-rose" style={{ alignSelf: 'flex-start' }}>
                <IconAlert size={12} /> Duplicate detected: already listed as &ldquo;{importResult.duplicate.name}&rdquo; ({importResult.duplicate.category})
              </div>
            )}
            {importResult.envHint && (
              <div style={{ fontSize: 11.5, color: 'var(--ash-amber-text)' }}>{importResult.envHint}</div>
            )}
            {importResult.aiError && (
              <div style={{ fontSize: 11.5, color: 'var(--ash-rose-text)' }}>AI error: {importResult.aiError}</div>
            )}
            <div className="ash-grid-2">
              <input value={importResult.name} onChange={e => setImportResult({ ...importResult, name: e.target.value })} placeholder="Site Name" className="ash-input" />
              <select value={importResult.category} onChange={e => setImportResult({ ...importResult, category: e.target.value })} className="ash-select">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <input value={importResult.faviconUrl} onChange={e => setImportResult({ ...importResult, faviconUrl: e.target.value })} placeholder="Detected Logo URL" className="ash-input" />
            <textarea rows={2} value={importResult.description} onChange={e => setImportResult({ ...importResult, description: e.target.value })} placeholder="Description" className="ash-textarea" />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" disabled={saving} onClick={() => publishImportedSite(true)} className="ash-btn">Save as Draft</button>
              <button type="button" disabled={saving} onClick={() => publishImportedSite(false)} className="ash-btn ash-btn-emerald">
                <IconPlus size={14} /> Publish Live
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Import & Duplicates */}
      <div className="ash-grid-2">
        <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Bulk Import (CSV / JSON)</h2>
            <select value={bulkFormat} onChange={e => setBulkFormat(e.target.value as 'csv' | 'json')} className="ash-select" style={{ width: 'auto' }}>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </div>
          <textarea
            rows={5}
            value={bulkContent}
            onChange={e => setBulkContent(e.target.value)}
            placeholder={bulkFormat === 'csv' ? 'name,url,category,description\nExample,https://example.com,Movies & Shows,Great streaming index' : '[{"name":"Example","url":"https://example.com","category":"Movies & Shows","description":"..."}]'}
            className="ash-textarea"
            style={{ fontFamily: 'var(--ash-mono)', fontSize: 11.5 }}
          />
          <button type="button" disabled={bulkBusy} onClick={handleBulkImport} className="ash-btn ash-btn-primary">
            <IconDownload size={14} /> {bulkBusy ? 'Importing...' : 'Import Listings (Skip Duplicates)'}
          </button>
        </div>

        <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Duplicate Domain Scanner</h2>
            <span className={`ash-badge ${duplicates.length > 0 ? 'ash-badge-amber' : 'ash-badge-emerald'}`}>
              {duplicates.length} groups
            </span>
          </div>
          {duplicates.length === 0 ? (
            <div style={{ padding: '30px 10px', textAlign: 'center', fontSize: 12.5, color: 'var(--ash-emerald-text)' }}>
              Zero duplicate domains detected across {sites.length} listings.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
              {duplicates.map(([domain, list]) => (
                <div key={domain} style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)', fontSize: 12 }}>
                  <strong style={{ color: 'var(--ash-text)' }}>{domain}</strong> — {list.map(s => `${s.name} (${s.category})`).join(', ')}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Safe Link Checker */}
      <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <IconShield size={16} style={{ color: 'var(--ash-cyan-text)' }} /> SSRF-Safe Broken Link Checker
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--ash-muted)' }}>
              Blocks localhost, private IPs, and non-HTTP protocols with strict timeouts and redirect validation. Checks up to 15 live sites per batch.
            </p>
          </div>
          <button type="button" disabled={checkingLinks} onClick={runLinkChecker} className="ash-btn ash-btn-primary">
            <IconRefresh size={14} className={checkingLinks ? 'ash-spin' : undefined} />
            {checkingLinks ? 'Checking...' : 'Run Health Check'}
          </button>
        </div>

        {linkResults.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="ash-table">
              <thead>
                <tr><th>Website</th><th>URL</th><th>Status</th><th>Latency</th></tr>
              </thead>
              <tbody>
                {linkResults.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600, color: 'var(--ash-text)' }}>{r.name}</td>
                    <td style={{ fontSize: 12, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.url}</td>
                    <td>
                      <span className={`ash-badge ${r.ok ? 'ash-badge-emerald' : 'ash-badge-rose'}`}>
                        {r.ok ? `OK (${r.status})` : r.error || `HTTP ${r.status}`}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--ash-mono)', fontSize: 12 }}>{r.latencyMs}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
