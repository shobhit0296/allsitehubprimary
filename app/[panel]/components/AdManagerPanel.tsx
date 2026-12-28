'use client';

import React, { useCallback, useEffect, useState } from 'react';
import type {
  AdCampaign,
  AdDeviceTarget,
  AdLifecycleStatus,
  AdPosition,
  AdRotationMode,
  AdType,
  AdsConfig,
  Advertisement,
} from '@/lib/ads';
import { ManagedAdSlot, type PublicAdItem } from '@/app/components/ManagedAdSlot';
import { CategoryBarList, TrendAreaChart } from './AdminCharts';
import { ConfirmModal } from './ConfirmModal';
import TrafficDistributionPanel, { type NetworkMetricsMap } from './TrafficDistributionPanel';
import {
  IconAlert,
  IconBarChart,
  IconCheck,
  IconCopy,
  IconEdit,
  IconEye,
  IconGlobe,
  IconPlus,
  IconRefresh,
  IconShield,
  IconTrash,
  IconX,
  IconZap,
} from './AdminIcons';

const POSITIONS: { id: AdPosition; label: string; hint: string }[] = [
  { id: 'header_banner', label: 'Header Banner', hint: 'Slim strip below navbar' },
  { id: 'homepage_banner', label: 'Homepage Banner', hint: 'Between Hero and Directory' },
  { id: 'sidebar', label: 'Sidebar Ad', hint: 'Under desktop category sidebar' },
  { id: 'in_content', label: 'In-Content Ad', hint: 'Between category sections' },
  { id: 'category_banner', label: 'Category Page Banner', hint: 'On /category/[slug] pages' },
  { id: 'listing_banner', label: 'Listing Page Banner', hint: 'On /site/[id] detail pages' },
  { id: 'footer_banner', label: 'Footer Banner', hint: 'Above site footer' },
  { id: 'sponsored_listing', label: 'Sponsored Listing Card', hint: 'Native sponsored directory slot' },
];

const PAGE_TARGETS = [
  { id: 'all', label: 'All Public Pages' },
  { id: '/', label: 'Homepage (/)' },
  { id: '/category', label: 'Category Pages' },
  { id: '/site', label: 'Listing Pages' },
  { id: '/recent', label: 'Recently Added' },
  { id: '/collections', label: 'Collections' },
];

interface AdWithMetrics extends Advertisement {
  lifecycle: AdLifecycleStatus;
  impressions: number;
  clicks: number;
  ctr: number;
}

interface CampaignWithMetrics extends AdCampaign {
  lifecycle: string;
  linkedAds: number;
  impressions: number;
  clicks: number;
  ctr: number;
}

interface AdsApiResponse {
  config: AdsConfig;
  ads: AdWithMetrics[];
  campaigns: CampaignWithMetrics[];
  summary: {
    total: number;
    active: number;
    paused: number;
    scheduled: number;
    expired: number;
    capped: number;
    displayedNow: number;
  };
  analytics: {
    range: string;
    dates: string[];
    totals: { impressions: number; clicks: number; ctr: number };
    series: { label: string; value: number; secondary: number }[];
    byAd: Record<string, { impressions: number; clicks: number; ctr: number }>;
    byPosition: Record<string, { impressions: number; clicks: number; ctr: number }>;
    byDevice: Record<string, { impressions: number; clicks: number; ctr: number }>;
    byPage: Record<string, { impressions: number; clicks: number; ctr: number }>;
    byCampaign: Record<string, { impressions: number; clicks: number; ctr: number }>;
    byNetwork?: NetworkMetricsMap;
  };
}

type SubTab = 'overview' | 'distribution' | 'ads' | 'controls' | 'campaigns' | 'analytics' | 'networks';

const EMPTY_AD_FORM = {
  id: '',
  name: '',
  advertiser: '',
  campaignId: '',
  type: 'image' as AdType,
  position: 'homepage_banner' as AdPosition,
  imageUrl: '',
  destinationUrl: '',
  title: '',
  description: '',
  ctaText: 'Learn More',
  customHtml: '',
  startDate: '',
  expiryDate: '',
  status: 'active' as 'active' | 'paused',
  priority: 50,
  targetPages: ['all'] as string[],
  targetCategories: [] as string[],
  deviceTarget: 'all' as AdDeviceTarget,
  maxImpressions: '',
};

const EMPTY_CAMP_FORM = {
  id: '',
  name: '',
  advertiser: '',
  startDate: '',
  endDate: '',
  status: 'active' as 'active' | 'paused' | 'archived',
  priority: 50,
  notes: '',
};

function badgeForLifecycle(state: string) {
  if (state === 'active') return 'ash-badge-emerald';
  if (state === 'paused') return 'ash-badge-amber';
  if (state === 'scheduled') return 'ash-badge-blue';
  if (state === 'expired' || state === 'capped' || state === 'archived') return 'ash-badge-rose';
  return '';
}

export default function AdManagerPanel({
  panel,
  categories,
  showToast,
  notifyLiveFrontend,
}: {
  panel: string;
  categories: string[];
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  notifyLiveFrontend: () => void;
}) {
  const [subTab, setSubTab] = useState<SubTab>('overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState<AdsApiResponse | null>(null);
  const [range, setRange] = useState<'today' | '7d' | '30d' | 'custom'>('7d');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  // Ad CRUD Modal
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [adForm, setAdForm] = useState(EMPTY_AD_FORM);
  const [previewAd, setPreviewAd] = useState<PublicAdItem | null>(null);

  // Campaign Modal
  const [campModalOpen, setCampModalOpen] = useState(false);
  const [campForm, setCampForm] = useState(EMPTY_CAMP_FORM);

  // Local editable controls, networks, ads.txt
  const [controlsDraft, setControlsDraft] = useState<Partial<AdsConfig>>({});
  const [excludedPageInput, setExcludedPageInput] = useState('');
  const [networksDraft, setNetworksDraft] = useState<AdsConfig['networks'] | null>(null);
  const [adsTxtDraft, setAdsTxtDraft] = useState('');

  const [confirmState, setConfirmState] = useState<{ title: string; message: string; onConfirm: () => Promise<void> } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ range });
      if (range === 'custom' && customFrom && customTo) {
        qs.set('from', customFrom);
        qs.set('to', customTo);
      }
      const res = await fetch(`/api/${panel}/ads?${qs.toString()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load ads configuration');
      const json = (await res.json()) as AdsApiResponse;
      setData(json);
      setControlsDraft({
        globalEnabled: json.config.globalEnabled,
        globalPaused: json.config.globalPaused,
        desktopEnabled: json.config.desktopEnabled,
        mobileEnabled: json.config.mobileEnabled,
        maxAdsPerPage: json.config.maxAdsPerPage,
        rotationMode: json.config.rotationMode,
        disabledPositions: json.config.disabledPositions,
        excludedPages: json.config.excludedPages,
        excludedCategories: json.config.excludedCategories,
        consentRequired: json.config.consentRequired,
      });
      setNetworksDraft(json.config.networks);
      setAdsTxtDraft(json.config.adsTxtContent || '');
    } catch {
      showToast('Failed to load Advertisement Manager.', 'error');
    } finally {
      setLoading(false);
    }
  }, [panel, range, customFrom, customTo, showToast]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(frame);
  }, [load]);

  const mutateControls = async (patch: Record<string, unknown>, msg: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/${panel}/ads`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'controls', data: patch }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed');
      showToast(msg);
      notifyLiveFrontend();
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const openCreateAd = () => {
    setAdForm(EMPTY_AD_FORM);
    setAdModalOpen(true);
  };

  const openEditAd = (ad: AdWithMetrics) => {
    setAdForm({
      id: ad.id,
      name: ad.name,
      advertiser: ad.advertiser || '',
      campaignId: ad.campaignId || '',
      type: ad.type,
      position: ad.position,
      imageUrl: ad.imageUrl || '',
      destinationUrl: ad.destinationUrl || '',
      title: ad.title || '',
      description: ad.description || '',
      ctaText: ad.ctaText || 'Learn More',
      customHtml: ad.customHtml || '',
      startDate: ad.startDate || '',
      expiryDate: ad.expiryDate || '',
      status: ad.status,
      priority: ad.priority ?? 50,
      targetPages: ad.targetPages?.length ? ad.targetPages : ['all'],
      targetCategories: ad.targetCategories || [],
      deviceTarget: ad.deviceTarget || 'all',
      maxImpressions: ad.maxImpressions ? String(ad.maxImpressions) : '',
    });
    setAdModalOpen(true);
  };

  const saveAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(adForm.id);
      const res = await fetch(`/api/${panel}/ads`, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'ad',
          id: adForm.id || undefined,
          data: {
            ...adForm,
            priority: Number(adForm.priority) || 50,
            maxImpressions: adForm.maxImpressions ? Number(adForm.maxImpressions) : null,
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Could not save advertisement.');
      setAdModalOpen(false);
      showToast(isEdit ? 'Advertisement updated live.' : 'Advertisement created.');
      notifyLiveFrontend();
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleAdStatus = async (ad: AdWithMetrics) => {
    const next = ad.status === 'active' ? 'paused' : 'active';
    const res = await fetch(`/api/${panel}/ads`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity: 'ad', id: ad.id, data: { status: next } }),
    });
    if (res.ok) {
      showToast(`"${ad.name}" ${next === 'active' ? 'activated' : 'paused'}.`);
      notifyLiveFrontend();
      await load();
    } else {
      showToast('Could not update ad status.', 'error');
    }
  };

  const duplicateAd = async (id: string) => {
    const res = await fetch(`/api/${panel}/ads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity: 'duplicate_ad', id }),
    });
    if (res.ok) {
      showToast('Advertisement duplicated as paused draft.');
      await load();
    }
  };

  const deleteAd = (ad: AdWithMetrics) => {
    setConfirmState({
      title: 'Delete Advertisement?',
      message: `Remove "${ad.name}" permanently from the ad manager and public site?`,
      onConfirm: async () => {
        const res = await fetch(`/api/${panel}/ads?entity=ad&id=${encodeURIComponent(ad.id)}`, { method: 'DELETE' });
        if (res.ok) {
          showToast('Advertisement deleted.');
          notifyLiveFrontend();
          await load();
        }
        setConfirmState(null);
      },
    });
  };

  const saveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(campForm.id);
      const res = await fetch(`/api/${panel}/ads`, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'campaign',
          id: campForm.id || undefined,
          data: campForm,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Could not save campaign.');
      setCampModalOpen(false);
      showToast(isEdit ? 'Campaign updated.' : 'Campaign created.');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveNetworks = async () => {
    if (!networksDraft) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/${panel}/ads`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'networks', data: networksDraft }),
      });
      if (!res.ok) throw new Error('Failed to save network integrations.');
      showToast('External ad network settings saved.');
      notifyLiveFrontend();
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveAdsTxt = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/${panel}/ads`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'ads_txt', data: { content: adsTxtDraft } }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed');
      showToast('ads.txt updated in Redis (and public/ads.txt if filesystem is writable).');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const cfg = data?.config;
  const globalOn = cfg ? cfg.globalEnabled && !cfg.globalPaused : true;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', margin: 0, color: 'var(--ash-text)' }}>
            Advertisement Manager
          </h1>
          <p style={{ fontSize: 13, color: 'var(--ash-muted)', marginTop: 4 }}>
            Manual ad slots, global switches, scheduling, campaigns, real tracking, and preserved third-party networks.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {cfg && (
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                mutateControls(
                  { globalEnabled: !cfg.globalEnabled },
                  !cfg.globalEnabled ? 'All ads enabled globally.' : 'All ads disabled globally.'
                )
              }
              className={`ash-btn ${cfg.globalEnabled ? 'ash-btn-emerald' : 'ash-btn-danger'}`}
            >
              <IconZap size={14} />
              Global Ads: {cfg.globalEnabled ? 'ON' : 'OFF'}
            </button>
          )}
          <button type="button" onClick={load} disabled={loading} className="ash-btn">
            <IconRefresh size={14} className={loading ? 'ash-spin' : undefined} /> Refresh
          </button>
          <button type="button" onClick={openCreateAd} className="ash-btn ash-btn-primary">
            <IconPlus size={15} /> Create Ad
          </button>
        </div>
      </div>

      {/* Global Status Banner */}
      {cfg && !globalOn && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            background: 'var(--ash-amber-soft)',
            border: '1px solid rgba(245,158,11,0.35)',
            color: 'var(--ash-amber-text)',
            fontSize: 12.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <IconAlert size={15} />
            {!cfg.globalEnabled
              ? 'All ads are GLOBALLY DISABLED — managed ads and third-party ad scripts will not render on the public site.'
              : 'All ads are PAUSED globally.'}
          </span>
          <button
            type="button"
            onClick={() => mutateControls({ globalEnabled: true, globalPaused: false }, 'All ads resumed globally.')}
            className="ash-btn ash-btn-emerald"
          >
            Resume All Ads
          </button>
        </div>
      )}

      {/* Sub-navigation */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', borderBottom: '1px solid var(--ash-border)', paddingBottom: 10 }}>
        {(
          [
            ['overview', 'Dashboard'],
            ['distribution', 'Traffic Distribution'],
            ['ads', `Advertisements (${data?.summary.total ?? 0})`],
            ['controls', 'Global Controls'],
            ['campaigns', `Campaigns (${data?.campaigns.length ?? 0})`],
            ['analytics', 'Tracking & Analytics'],
            ['networks', 'External Networks & ads.txt'],
          ] as [SubTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`ash-btn ${subTab === id ? 'ash-btn-primary' : ''}`}
            style={{ padding: '7px 12px', fontSize: 12 }}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="ash-card" style={{ padding: 40, textAlign: 'center', color: 'var(--ash-muted)', fontSize: 13 }}>
          Loading live advertising data...
        </div>
      ) : data && (
        <>
          {/* ─── OVERVIEW ─── */}
          {subTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="ash-grid-kpi">
                {[
                  { label: 'Total Ads', value: data.summary.total, sub: `${data.summary.displayedNow} displayed now` },
                  { label: 'Active', value: data.summary.active, sub: 'Currently eligible', cls: 'var(--ash-emerald-text)' },
                  { label: 'Paused', value: data.summary.paused, sub: 'Manually paused', cls: 'var(--ash-amber-text)' },
                  { label: 'Scheduled', value: data.summary.scheduled, sub: 'Future start date', cls: 'var(--ash-blue-text)' },
                  { label: 'Expired / Capped', value: data.summary.expired + data.summary.capped, sub: `${data.summary.expired} expired · ${data.summary.capped} capped`, cls: 'var(--ash-rose-text)' },
                  { label: `Impressions (${range})`, value: data.analytics.totals.impressions, sub: 'Real tracked views' },
                  { label: `Clicks (${range})`, value: data.analytics.totals.clicks, sub: 'Deduplicated clicks' },
                  { label: `CTR (${range})`, value: `${data.analytics.totals.ctr}%`, sub: 'Click-through rate', cls: 'var(--ash-accent-text)' },
                ].map(k => (
                  <div key={k.label} className="ash-card" style={{ padding: 16 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>{k.label}</div>
                    <div style={{ fontSize: 26, fontWeight: 800, marginTop: 6, color: k.cls || 'var(--ash-text)' }}>{k.value}</div>
                    <div style={{ fontSize: 11, color: 'var(--ash-muted)', marginTop: 2 }}>{k.sub}</div>
                  </div>
                ))}
              </div>

              <div className="ash-grid-asym">
                <div className="ash-card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                    <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 7 }}>
                      <IconBarChart size={16} style={{ color: 'var(--ash-accent-text)' }} /> Impressions vs Clicks
                    </h2>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {(['today', '7d', '30d'] as const).map(r => (
                        <button key={r} type="button" onClick={() => setRange(r)} className={`ash-btn ${range === r ? 'ash-btn-primary' : ''}`} style={{ padding: '4px 9px', fontSize: 11 }}>
                          {r === 'today' ? 'Today' : r === '7d' ? '7d' : '30d'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <TrendAreaChart
                    data={data.analytics.series}
                    primaryLabel="Impressions"
                    secondaryLabel="Clicks"
                    emptyMessage="No tracked ad impressions or clicks recorded yet for this range. Once managed ads are live and viewed, real data appears here."
                  />
                </div>

                <div className="ash-card" style={{ padding: 20 }}>
                  <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>
                    Placement Performance
                  </h2>
                  <CategoryBarList
                    items={Object.entries(data.analytics.byPosition).map(([pos, st]) => ({
                      label: POSITIONS.find(p => p.id === pos)?.label || pos,
                      value: st.impressions,
                      secondary: `${st.clicks} clk · ${st.ctr}%`,
                    }))}
                    emptyMessage="No placement impressions recorded yet."
                  />
                </div>
              </div>
            </div>
          )}

          {/* ─── TRAFFIC DISTRIBUTION ─── */}
          {subTab === 'distribution' && data.config.trafficDistribution && (
            <TrafficDistributionPanel
              panel={panel}
              initialConfig={data.config.trafficDistribution}
              networkMetrics={data.analytics.byNetwork || {}}
              externalEnabledMap={{
                monetag: data.config.networks.monetag.enabled,
                adsterraPopunder: data.config.networks.adsterraPopunder.enabled,
                adsCoreTopScroll: data.config.networks.adsCoreTopScroll.enabled,
                cleverCoreTopScroll: data.config.networks.cleverCoreTopScroll.enabled,
                adsense: data.config.networks.adsense.enabled && Boolean(data.config.networks.adsense.publisherId),
                direct: true,
              }}
              onSaved={load}
              showToast={showToast}
              notifyLiveFrontend={notifyLiveFrontend}
            />
          )}

          {/* ─── ADS LIST ─── */}
          {subTab === 'ads' && (
            <div className="ash-card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ash-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)' }}>Managed Advertisements</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={() => mutateControls({ globalPaused: true }, 'All ads paused.')} className="ash-btn ash-btn-amber" style={{ padding: '6px 10px', fontSize: 11.5 }}>
                    Pause All
                  </button>
                  <button type="button" onClick={() => mutateControls({ globalPaused: false, globalEnabled: true }, 'All ads resumed.')} className="ash-btn ash-btn-emerald" style={{ padding: '6px 10px', fontSize: 11.5 }}>
                    Resume All
                  </button>
                </div>
              </div>

              {data.ads.length === 0 ? (
                <div style={{ padding: '44px 20px', textAlign: 'center', color: 'var(--ash-muted)', fontSize: 13 }}>
                  No manual advertisements yet. Click <strong>Create Ad</strong> to add a banner, text ad, custom HTML slot, or sponsored card.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="ash-table">
                    <thead>
                      <tr>
                        <th>Ad / Advertiser</th>
                        <th>Placement</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Priority</th>
                        <th>Device</th>
                        <th>Impr / Clicks / CTR</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.ads.map(ad => (
                        <tr key={ad.id}>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--ash-text)' }}>{ad.name}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>
                              {ad.advertiser || 'Direct'} {ad.startDate || ad.expiryDate ? `· ${ad.startDate || 'Now'} → ${ad.expiryDate || '∞'}` : ''}
                            </div>
                          </td>
                          <td>{POSITIONS.find(p => p.id === ad.position)?.label || ad.position}</td>
                          <td><span className="ash-badge ash-badge-violet">{ad.type}</span></td>
                          <td><span className={`ash-badge ${badgeForLifecycle(ad.lifecycle)}`}>{ad.lifecycle}</span></td>
                          <td style={{ fontFamily: 'var(--ash-mono)' }}>{ad.priority}</td>
                          <td style={{ textTransform: 'capitalize' }}>{ad.deviceTarget}</td>
                          <td style={{ fontFamily: 'var(--ash-mono)', fontSize: 12 }}>
                            {ad.impressions} / {ad.clicks} / {ad.ctr}%
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 5 }}>
                              <button type="button" onClick={() => setPreviewAd(ad)} className="ash-btn ash-btn-icon" title="Preview">
                                <IconEye size={14} />
                              </button>
                              <button type="button" onClick={() => toggleAdStatus(ad)} className={`ash-btn ${ad.status === 'active' ? 'ash-btn-amber' : 'ash-btn-emerald'}`} style={{ padding: '5px 9px', fontSize: 11 }}>
                                {ad.status === 'active' ? 'Pause' : 'Enable'}
                              </button>
                              <button type="button" onClick={() => duplicateAd(ad.id)} className="ash-btn ash-btn-icon" title="Duplicate">
                                <IconCopy size={13} />
                              </button>
                              <button type="button" onClick={() => openEditAd(ad)} className="ash-btn ash-btn-icon" title="Edit">
                                <IconEdit size={13} />
                              </button>
                              <button type="button" onClick={() => deleteAd(ad)} className="ash-btn ash-btn-icon ash-btn-danger" title="Delete">
                                <IconTrash size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ─── GLOBAL CONTROLS ─── */}
          {subTab === 'controls' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="ash-grid-2">
                <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Master Switches</h2>
                  {(
                    [
                      ['globalEnabled', 'Global Ads Master Switch', 'When OFF, all managed ads and external ad scripts stop rendering publicly.'],
                      ['globalPaused', 'Pause All Ads Temporarily', 'Keeps configuration intact while pausing delivery.'],
                      ['desktopEnabled', 'Show Ads on Desktop', 'Viewports >= 768px'],
                      ['mobileEnabled', 'Show Ads on Mobile', 'Viewports < 768px'],
                      ['consentRequired', 'Require User Consent Banner', 'Shows consent bar before loading third-party ad network scripts.'],
                    ] as const
                  ).map(([key, label, desc]) => (
                    <label key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ash-text)' }}>{label}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>{desc}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(controlsDraft[key])}
                        onChange={e => setControlsDraft(p => ({ ...p, [key]: e.target.checked }))}
                        style={{ width: 18, height: 18, accentColor: '#7c3aed', flexShrink: 0 }}
                      />
                    </label>
                  ))}
                </div>

                <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Delivery &amp; Rotation Rules</h2>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ash-text-2)', marginBottom: 6 }}>
                      Maximum Managed Ads Per Page ({controlsDraft.maxAdsPerPage ?? 4})
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={12}
                      value={controlsDraft.maxAdsPerPage ?? 4}
                      onChange={e => setControlsDraft(p => ({ ...p, maxAdsPerPage: Number(e.target.value) }))}
                      className="ash-input"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ash-text-2)', marginBottom: 6 }}>
                      Rotation Mode
                    </label>
                    <select
                      value={controlsDraft.rotationMode || 'priority'}
                      onChange={e => setControlsDraft(p => ({ ...p, rotationMode: e.target.value as AdRotationMode }))}
                      className="ash-select"
                    >
                      <option value="priority">Highest Priority First</option>
                      <option value="round_robin">Round Robin</option>
                      <option value="random">Random Rotation</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--ash-text-2)', marginBottom: 6 }}>
                      Excluded Page Paths (comma or Enter to add)
                    </label>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                      <input
                        value={excludedPageInput}
                        onChange={e => setExcludedPageInput(e.target.value)}
                        placeholder="/privacy or /about"
                        className="ash-input"
                      />
                      <button
                        type="button"
                        className="ash-btn"
                        onClick={() => {
                          const v = excludedPageInput.trim();
                          if (!v) return;
                          const norm = v.startsWith('/') ? v : `/${v}`;
                          setControlsDraft(p => ({ ...p, excludedPages: Array.from(new Set([...(p.excludedPages || []), norm])) }));
                          setExcludedPageInput('');
                        }}
                      >
                        Add
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {(controlsDraft.excludedPages || []).map(p => (
                        <span key={p} className="ash-badge">
                          {p}
                          {p !== '/donate' && p !== '/support' && (
                            <button
                              type="button"
                              onClick={() => setControlsDraft(prev => ({ ...prev, excludedPages: (prev.excludedPages || []).filter(x => x !== p) }))}
                              style={{ background: 'none', border: 'none', color: 'var(--ash-rose-text)', cursor: 'pointer', marginLeft: 4 }}
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--ash-muted)', marginTop: 6 }}>
                      /donate and /support are permanently excluded to protect supporter checkout.
                    </div>
                  </div>
                </div>
              </div>

              <div className="ash-grid-2">
                <div className="ash-card" style={{ padding: 20 }}>
                  <h2 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Placement Positions</h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {POSITIONS.map(pos => {
                      const disabled = (controlsDraft.disabledPositions || []).includes(pos.id);
                      return (
                        <label key={pos.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 9, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)', cursor: 'pointer' }}>
                          <div>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ash-text)' }}>{pos.label}</div>
                            <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>{pos.hint}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={!disabled}
                            onChange={e => {
                              const prev = controlsDraft.disabledPositions || [];
                              setControlsDraft(d => ({
                                ...d,
                                disabledPositions: e.target.checked ? prev.filter(x => x !== pos.id) : Array.from(new Set([...prev, pos.id])),
                              }));
                            }}
                            style={{ width: 16, height: 16, accentColor: '#10b981' }}
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="ash-card" style={{ padding: 20 }}>
                  <h2 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>Excluded Categories</h2>
                  <p style={{ fontSize: 12, color: 'var(--ash-muted)', marginTop: 0 }}>Checked categories will hide managed ad slots.</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 }}>
                    {categories.map(cat => {
                      const checked = (controlsDraft.excludedCategories || []).includes(cat);
                      return (
                        <label key={cat} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', borderRadius: 8, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)', fontSize: 12, color: 'var(--ash-text-2)', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={e => {
                              const prev = controlsDraft.excludedCategories || [];
                              setControlsDraft(d => ({
                                ...d,
                                excludedCategories: e.target.checked ? Array.from(new Set([...prev, cat])) : prev.filter(x => x !== cat),
                              }));
                            }}
                            style={{ accentColor: '#f43f5e' }}
                          />
                          {cat}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" disabled={saving} onClick={() => mutateControls(controlsDraft, 'Global ad controls saved live.')} className="ash-btn ash-btn-primary">
                  <IconCheck size={15} /> {saving ? 'Saving...' : 'Save Global Controls'}
                </button>
              </div>
            </div>
          )}

          {/* ─── CAMPAIGNS ─── */}
          {subTab === 'campaigns' && (
            <div className="ash-card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ash-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)' }}>Campaigns &amp; Scheduling</h2>
                <button type="button" onClick={() => { setCampForm(EMPTY_CAMP_FORM); setCampModalOpen(true); }} className="ash-btn ash-btn-primary">
                  <IconPlus size={14} /> New Campaign
                </button>
              </div>
              {data.campaigns.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--ash-muted)', fontSize: 13 }}>
                  No campaigns yet. Campaigns automatically activate and expire linked ads based on start/end dates.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="ash-table">
                    <thead>
                      <tr>
                        <th>Campaign</th>
                        <th>Schedule</th>
                        <th>Status</th>
                        <th>Linked Ads</th>
                        <th>Impr / Clicks / CTR</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.campaigns.map(c => (
                        <tr key={c.id}>
                          <td>
                            <div style={{ fontWeight: 700, color: 'var(--ash-text)' }}>{c.name}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>{c.advertiser || 'Internal'} · Priority {c.priority}</div>
                          </td>
                          <td style={{ fontSize: 12 }}>{c.startDate || 'Now'} → {c.endDate || 'Open-ended'}</td>
                          <td><span className={`ash-badge ${badgeForLifecycle(c.lifecycle)}`}>{c.lifecycle}</span></td>
                          <td>{c.linkedAds}</td>
                          <td style={{ fontFamily: 'var(--ash-mono)', fontSize: 12 }}>{c.impressions} / {c.clicks} / {c.ctr}%</td>
                          <td style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: 6 }}>
                              <button
                                type="button"
                                className="ash-btn ash-btn-icon"
                                onClick={() => {
                                  setCampForm({
                                    id: c.id,
                                    name: c.name,
                                    advertiser: c.advertiser || '',
                                    startDate: c.startDate || '',
                                    endDate: c.endDate || '',
                                    status: c.status,
                                    priority: c.priority,
                                    notes: c.notes || '',
                                  });
                                  setCampModalOpen(true);
                                }}
                              >
                                <IconEdit size={13} />
                              </button>
                              <button
                                type="button"
                                className="ash-btn ash-btn-icon ash-btn-danger"
                                onClick={() =>
                                  setConfirmState({
                                    title: 'Delete Campaign?',
                                    message: `Delete campaign "${c.name}"? Linked ads will remain unlinked.`,
                                    onConfirm: async () => {
                                      await fetch(`/api/${panel}/ads?entity=campaign&id=${encodeURIComponent(c.id)}`, { method: 'DELETE' });
                                      showToast('Campaign deleted.');
                                      setConfirmState(null);
                                      await load();
                                    },
                                  })
                                }
                              >
                                <IconTrash size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ─── ANALYTICS ─── */}
          {subTab === 'analytics' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="ash-card" style={{ padding: 14, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                {(['today', '7d', '30d', 'custom'] as const).map(r => (
                  <button key={r} type="button" onClick={() => setRange(r)} className={`ash-btn ${range === r ? 'ash-btn-primary' : ''}`} style={{ padding: '6px 12px', fontSize: 12 }}>
                    {r === 'today' ? 'Today' : r === '7d' ? 'Last 7 Days' : r === '30d' ? 'Last 30 Days' : 'Custom Range'}
                  </button>
                ))}
                {range === 'custom' && (
                  <>
                    <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} className="ash-input" style={{ width: 'auto' }} />
                    <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)} className="ash-input" style={{ width: 'auto' }} />
                  </>
                )}
              </div>

              <div className="ash-grid-kpi">
                <div className="ash-card" style={{ padding: 16 }}><div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Impressions</div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ash-text)', marginTop: 4 }}>{data.analytics.totals.impressions}</div></div>
                <div className="ash-card" style={{ padding: 16 }}><div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Clicks (deduped)</div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ash-emerald-text)', marginTop: 4 }}>{data.analytics.totals.clicks}</div></div>
                <div className="ash-card" style={{ padding: 16 }}><div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>CTR</div><div style={{ fontSize: 28, fontWeight: 800, color: 'var(--ash-accent-text)', marginTop: 4 }}>{data.analytics.totals.ctr}%</div></div>
              </div>

              <div className="ash-card" style={{ padding: 20 }}>
                <TrendAreaChart data={data.analytics.series} primaryLabel="Impressions" secondaryLabel="Clicks" emptyMessage="No tracked events for the selected period." />
              </div>

              <div className="ash-grid-3">
                <div className="ash-card" style={{ padding: 18 }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: 'var(--ash-text)' }}>By Device</h3>
                  <CategoryBarList items={Object.entries(data.analytics.byDevice).map(([k, v]) => ({ label: k, value: v.impressions, secondary: `${v.clicks} clk · ${v.ctr}%` }))} emptyMessage="No device stats yet." />
                </div>
                <div className="ash-card" style={{ padding: 18 }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: 'var(--ash-text)' }}>By Page Group</h3>
                  <CategoryBarList items={Object.entries(data.analytics.byPage).map(([k, v]) => ({ label: k, value: v.impressions, secondary: `${v.clicks} clk · ${v.ctr}%` }))} emptyMessage="No page stats yet." />
                </div>
                <div className="ash-card" style={{ padding: 18 }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 700, color: 'var(--ash-text)' }}>By Placement</h3>
                  <CategoryBarList items={Object.entries(data.analytics.byPosition).map(([k, v]) => ({ label: POSITIONS.find(p => p.id === k)?.label || k, value: v.impressions, secondary: `${v.clicks} clk · ${v.ctr}%` }))} emptyMessage="No placement stats yet." />
                </div>
              </div>
            </div>
          )}

          {/* ─── EXTERNAL AD NETWORKS & ADS.TXT ─── */}
          {subTab === 'networks' && networksDraft && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="ash-card" style={{ padding: 14, borderColor: 'rgba(59,130,246,0.3)', background: 'var(--ash-blue-soft)', fontSize: 12.5, color: 'var(--ash-blue-text)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <IconShield size={16} style={{ marginTop: 2 }} />
                <div>
                  <strong>Transparency Notice:</strong> AllSiteHub controls whether each third-party network script is loaded on your pages, which pages/devices are eligible, and optional consent gating. Actual creative inventory, CPM rates, and delivery inside Monetag, Adsterra, AdsCore, CleverCore, or Google AdSense are controlled solely by those ad networks. None of your existing revenue-generating scripts were removed.
                </div>
              </div>

              <div className="ash-grid-2">
                {/* Monetag */}
                <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: 'var(--ash-text)' }}>Monetag Multitag</strong>
                    <input type="checkbox" checked={networksDraft.monetag.enabled} onChange={e => setNetworksDraft(p => p ? { ...p, monetag: { ...p.monetag, enabled: e.target.checked } } : p)} style={{ width: 17, height: 17, accentColor: '#10b981' }} />
                  </div>
                  <input value={networksDraft.monetag.zoneId} onChange={e => setNetworksDraft(p => p ? { ...p, monetag: { ...p.monetag, zoneId: e.target.value } } : p)} placeholder="Zone ID" className="ash-input" />
                  <input value={networksDraft.monetag.scriptUrl} onChange={e => setNetworksDraft(p => p ? { ...p, monetag: { ...p.monetag, scriptUrl: e.target.value } } : p)} placeholder="Script URL" className="ash-input" />
                </div>

                {/* Adsterra Popunder */}
                <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: 'var(--ash-text)' }}>Adsterra Popunder</strong>
                    <input type="checkbox" checked={networksDraft.adsterraPopunder.enabled} onChange={e => setNetworksDraft(p => p ? { ...p, adsterraPopunder: { ...p.adsterraPopunder, enabled: e.target.checked } } : p)} style={{ width: 17, height: 17, accentColor: '#10b981' }} />
                  </div>
                  <input value={networksDraft.adsterraPopunder.scriptUrl} onChange={e => setNetworksDraft(p => p ? { ...p, adsterraPopunder: { ...p.adsterraPopunder, scriptUrl: e.target.value } } : p)} placeholder="Script URL" className="ash-input" />
                </div>

                {/* AdsCore */}
                <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: 'var(--ash-text)' }}>AdsCore Top-Scroll (IN/PK/BD)</strong>
                    <input type="checkbox" checked={networksDraft.adsCoreTopScroll.enabled} onChange={e => setNetworksDraft(p => p ? { ...p, adsCoreTopScroll: { ...p.adsCoreTopScroll, enabled: e.target.checked } } : p)} style={{ width: 17, height: 17, accentColor: '#10b981' }} />
                  </div>
                  <input value={networksDraft.adsCoreTopScroll.loaderId} onChange={e => setNetworksDraft(p => p ? { ...p, adsCoreTopScroll: { ...p.adsCoreTopScroll, loaderId: e.target.value } } : p)} placeholder="Loader ID" className="ash-input" />
                  <input value={networksDraft.adsCoreTopScroll.scriptUrl} onChange={e => setNetworksDraft(p => p ? { ...p, adsCoreTopScroll: { ...p.adsCoreTopScroll, scriptUrl: e.target.value } } : p)} placeholder="Script URL" className="ash-input" />
                </div>

                {/* CleverCore */}
                <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: 'var(--ash-text)' }}>CleverCore Top-Scroll (ID &amp; Global)</strong>
                    <input type="checkbox" checked={networksDraft.cleverCoreTopScroll.enabled} onChange={e => setNetworksDraft(p => p ? { ...p, cleverCoreTopScroll: { ...p.cleverCoreTopScroll, enabled: e.target.checked } } : p)} style={{ width: 17, height: 17, accentColor: '#10b981' }} />
                  </div>
                  <input value={networksDraft.cleverCoreTopScroll.loaderId} onChange={e => setNetworksDraft(p => p ? { ...p, cleverCoreTopScroll: { ...p.cleverCoreTopScroll, loaderId: e.target.value } } : p)} placeholder="Loader ID" className="ash-input" />
                  <input value={networksDraft.cleverCoreTopScroll.scriptUrl} onChange={e => setNetworksDraft(p => p ? { ...p, cleverCoreTopScroll: { ...p.cleverCoreTopScroll, scriptUrl: e.target.value } } : p)} placeholder="Script URL" className="ash-input" />
                </div>

                {/* VPN Affiliate */}
                <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: 'var(--ash-text)' }}>VPN Affiliate Callout (Category &amp; Site Pages)</strong>
                    <input type="checkbox" checked={networksDraft.vpnAffiliate.enabled} onChange={e => setNetworksDraft(p => p ? { ...p, vpnAffiliate: { ...p.vpnAffiliate, enabled: e.target.checked } } : p)} style={{ width: 17, height: 17, accentColor: '#10b981' }} />
                  </div>
                  <div className="ash-grid-2">
                    <input value={networksDraft.vpnAffiliate.label} onChange={e => setNetworksDraft(p => p ? { ...p, vpnAffiliate: { ...p.vpnAffiliate, label: e.target.value } } : p)} placeholder="Brand name" className="ash-input" />
                    <input value={networksDraft.vpnAffiliate.badge} onChange={e => setNetworksDraft(p => p ? { ...p, vpnAffiliate: { ...p.vpnAffiliate, badge: e.target.value } } : p)} placeholder="73% OFF" className="ash-input" />
                  </div>
                  <input value={networksDraft.vpnAffiliate.affiliateUrl} onChange={e => setNetworksDraft(p => p ? { ...p, vpnAffiliate: { ...p.vpnAffiliate, affiliateUrl: e.target.value } } : p)} placeholder="https://nordvpn.com/?..." className="ash-input" />
                  <input value={networksDraft.vpnAffiliate.headline} onChange={e => setNetworksDraft(p => p ? { ...p, vpnAffiliate: { ...p.vpnAffiliate, headline: e.target.value } } : p)} placeholder="Headline" className="ash-input" />
                </div>

                {/* Custom CloudFront Tag */}
                {networksDraft.customTag && (
                  <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: 'var(--ash-text)' }}>{networksDraft.customTag.label || 'Custom Tag (CloudFront)'}</strong>
                      <input type="checkbox" checked={networksDraft.customTag.enabled} onChange={e => setNetworksDraft(p => p && p.customTag ? { ...p, customTag: { ...p.customTag, enabled: e.target.checked } } : p)} style={{ width: 17, height: 17, accentColor: '#10b981' }} />
                    </div>
                    <input value={networksDraft.customTag.label} onChange={e => setNetworksDraft(p => p && p.customTag ? { ...p, customTag: { ...p.customTag, label: e.target.value } } : p)} placeholder="Label" className="ash-input" />
                    <input value={networksDraft.customTag.scriptUrl} onChange={e => setNetworksDraft(p => p && p.customTag ? { ...p, customTag: { ...p.customTag, scriptUrl: e.target.value } } : p)} placeholder="https://..." className="ash-input" />
                    <div className="ash-grid-3">
                      <div>
                        <label style={{ fontSize: 10.5, color: 'var(--ash-muted)' }}>Delay (ms)</label>
                        <input type="number" min={0} max={15000} step={250} value={networksDraft.customTag.delayMs ?? 1500} onChange={e => setNetworksDraft(p => p && p.customTag ? { ...p, customTag: { ...p.customTag, delayMs: Math.max(0, Number(e.target.value) || 0) } } : p)} className="ash-input" />
                      </div>
                      <div>
                        <label style={{ fontSize: 10.5, color: 'var(--ash-muted)' }}>Cooldown (min)</label>
                        <input type="number" min={0} max={1440} value={networksDraft.customTag.cooldownMinutes ?? 8} onChange={e => setNetworksDraft(p => p && p.customTag ? { ...p, customTag: { ...p.customTag, cooldownMinutes: Math.max(0, Number(e.target.value) || 0) } } : p)} className="ash-input" />
                      </div>
                      <div>
                        <label style={{ fontSize: 10.5, color: 'var(--ash-muted)' }}>Max / Session</label>
                        <input type="number" min={0} max={50} value={networksDraft.customTag.maxLoadsPerSession ?? 2} onChange={e => setNetworksDraft(p => p && p.customTag ? { ...p, customTag: { ...p.customTag, maxLoadsPerSession: Math.max(0, Number(e.target.value) || 0) } } : p)} className="ash-input" />
                      </div>
                    </div>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12, color: 'var(--ash-text-2)', cursor: 'pointer' }}>
                      <input type="checkbox" checked={Boolean(networksDraft.customTag.requireInteraction)} onChange={e => setNetworksDraft(p => p && p.customTag ? { ...p, customTag: { ...p.customTag, requireInteraction: e.target.checked } } : p)} style={{ accentColor: '#7c3aed' }} />
                      Wait for first scroll / click before loading
                    </label>
                  </div>
                )}

                {/* Google AdSense */}
                <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ color: 'var(--ash-text)' }}>Google AdSense (Metadata / ads.txt)</strong>
                    <span className="ash-badge">Preserved</span>
                  </div>
                  <input value={networksDraft.adsense.publisherId} onChange={e => setNetworksDraft(p => p ? { ...p, adsense: { ...p.adsense, publisherId: e.target.value } } : p)} placeholder="pub-..." className="ash-input" />
                  <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>
                    Note: Existing AdSense banner component was previously neutralized in source. Your `ads.txt` publisher entry is preserved below.
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" disabled={saving} onClick={saveNetworks} className="ash-btn ash-btn-primary">
                  <IconCheck size={15} /> {saving ? 'Saving...' : 'Save Network Integrations'}
                </button>
              </div>

              <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <strong style={{ color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 7 }}><IconGlobe size={15} /> ads.txt Manager</strong>
                  <a href="/ads.txt" target="_blank" rel="noopener noreferrer" className="ash-btn" style={{ padding: '4px 10px', fontSize: 11.5 }}>View /ads.txt</a>
                </div>
                <textarea rows={4} value={adsTxtDraft} onChange={e => setAdsTxtDraft(e.target.value)} className="ash-textarea" style={{ fontFamily: 'var(--ash-mono)', fontSize: 12 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Saves to Redis &amp; updates local public/ads.txt (serverless deploys require committing static public/ads.txt).</span>
                  <button type="button" disabled={saving} onClick={saveAdsTxt} className="ash-btn">Save ads.txt</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ─── CREATE / EDIT AD MODAL ─── */}
      {adModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 320, background: 'var(--ash-overlay)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={e => { if (e.target === e.currentTarget) setAdModalOpen(false); }}>
          <div className="ash-card ash-modal-panel" style={{ width: '100%', maxWidth: 680, maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--ash-shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--ash-border)' }}>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ash-text)' }}>{adForm.id ? 'Edit Advertisement' : 'Create Advertisement'}</h2>
              <button type="button" onClick={() => setAdModalOpen(false)} className="ash-btn ash-btn-icon" style={{ border: 'none' }}><IconX size={16} /></button>
            </div>
            <form onSubmit={saveAd} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="ash-grid-2">
                <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Ad Name *</label><input required value={adForm.name} onChange={e => setAdForm(p => ({ ...p, name: e.target.value }))} className="ash-input" /></div>
                <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Advertiser Name</label><input value={adForm.advertiser} onChange={e => setAdForm(p => ({ ...p, advertiser: e.target.value }))} className="ash-input" /></div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Ad Type</label>
                  <select value={adForm.type} onChange={e => setAdForm(p => ({ ...p, type: e.target.value as AdType }))} className="ash-select">
                    <option value="image">Image Banner</option>
                    <option value="text">Text Bar</option>
                    <option value="sponsored">Sponsored Listing Card</option>
                    <option value="html">Custom HTML (Sandboxed iframe)</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Placement Position</label>
                  <select value={adForm.position} onChange={e => setAdForm(p => ({ ...p, position: e.target.value as AdPosition }))} className="ash-select">
                    {POSITIONS.map(pos => <option key={pos.id} value={pos.id}>{pos.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Campaign</label>
                  <select value={adForm.campaignId} onChange={e => setAdForm(p => ({ ...p, campaignId: e.target.value }))} className="ash-select">
                    <option value="">No Campaign</option>
                    {(data?.campaigns || []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Device Targeting</label>
                  <select value={adForm.deviceTarget} onChange={e => setAdForm(p => ({ ...p, deviceTarget: e.target.value as AdDeviceTarget }))} className="ash-select">
                    <option value="all">All Devices</option>
                    <option value="desktop">Desktop Only</option>
                    <option value="mobile">Mobile Only</option>
                  </select>
                </div>
              </div>

              {adForm.type !== 'html' ? (
                <>
                  <div className="ash-grid-2">
                    <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Title *</label><input required value={adForm.title} onChange={e => setAdForm(p => ({ ...p, title: e.target.value }))} className="ash-input" /></div>
                    <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>CTA Text</label><input value={adForm.ctaText} onChange={e => setAdForm(p => ({ ...p, ctaText: e.target.value }))} className="ash-input" /></div>
                  </div>
                  <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Destination URL *</label><input required value={adForm.destinationUrl} onChange={e => setAdForm(p => ({ ...p, destinationUrl: e.target.value }))} placeholder="https://..." className="ash-input" /></div>
                  <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Image / Banner URL</label><input value={adForm.imageUrl} onChange={e => setAdForm(p => ({ ...p, imageUrl: e.target.value }))} placeholder="https://.../banner.png" className="ash-input" /></div>
                  <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Description</label><textarea rows={2} value={adForm.description} onChange={e => setAdForm(p => ({ ...p, description: e.target.value }))} className="ash-textarea" /></div>
                </>
              ) : (
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Custom HTML (renders inside sandboxed iframe)</label>
                  <textarea rows={4} value={adForm.customHtml} onChange={e => setAdForm(p => ({ ...p, customHtml: e.target.value }))} placeholder="<a href='...'>...</a>" className="ash-textarea" style={{ fontFamily: 'var(--ash-mono)', fontSize: 12 }} />
                </div>
              )}

              <div className="ash-grid-3">
                <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Start Date</label><input type="date" value={adForm.startDate} onChange={e => setAdForm(p => ({ ...p, startDate: e.target.value }))} className="ash-input" /></div>
                <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Expiry Date</label><input type="date" value={adForm.expiryDate} onChange={e => setAdForm(p => ({ ...p, expiryDate: e.target.value }))} className="ash-input" /></div>
                <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Priority (1–100)</label><input type="number" min={1} max={100} value={adForm.priority} onChange={e => setAdForm(p => ({ ...p, priority: Number(e.target.value) }))} className="ash-input" /></div>
              </div>

              <div className="ash-grid-2">
                <div><label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Max Impressions (optional)</label><input type="number" min={0} value={adForm.maxImpressions} onChange={e => setAdForm(p => ({ ...p, maxImpressions: e.target.value }))} placeholder="Unlimited" className="ash-input" /></div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)' }}>Status</label>
                  <select value={adForm.status} onChange={e => setAdForm(p => ({ ...p, status: e.target.value as 'active' | 'paused' }))} className="ash-select">
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)', marginBottom: 6 }}>Target Pages</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {PAGE_TARGETS.map(pt => {
                    const checked = adForm.targetPages.includes(pt.id);
                    return (
                      <label key={pt.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, padding: '5px 9px', borderRadius: 8, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={e => {
                            if (pt.id === 'all') {
                              setAdForm(p => ({ ...p, targetPages: e.target.checked ? ['all'] : ['/'] }));
                            } else {
                              const base = adForm.targetPages.filter(x => x !== 'all');
                              const next = e.target.checked ? Array.from(new Set([...base, pt.id])) : base.filter(x => x !== pt.id);
                              setAdForm(p => ({ ...p, targetPages: next.length ? next : ['all'] }));
                            }
                          }}
                        />
                        {pt.label}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, paddingTop: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="ash-btn"
                  onClick={() =>
                    setPreviewAd({
                      id: adForm.id || 'preview',
                      name: adForm.name || 'Preview Ad',
                      type: adForm.type,
                      position: adForm.position,
                      imageUrl: adForm.imageUrl || undefined,
                      destinationUrl: adForm.destinationUrl || 'https://allsitehub.site',
                      title: adForm.title || adForm.name || 'Preview Title',
                      description: adForm.description || undefined,
                      ctaText: adForm.ctaText || 'Visit',
                      customHtml: adForm.customHtml || undefined,
                      priority: adForm.priority,
                      targetPages: adForm.targetPages,
                      targetCategories: adForm.targetCategories,
                      deviceTarget: adForm.deviceTarget,
                    })
                  }
                >
                  <IconEye size={14} /> Preview Placement
                </button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" onClick={() => setAdModalOpen(false)} className="ash-btn">Cancel</button>
                  <button type="submit" disabled={saving} className="ash-btn ash-btn-primary">{saving ? 'Saving...' : adForm.id ? 'Save Ad' : 'Publish Ad'}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── CAMPAIGN MODAL ─── */}
      {campModalOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 320, background: 'var(--ash-overlay)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={e => { if (e.target === e.currentTarget) setCampModalOpen(false); }}>
          <div className="ash-card ash-modal-panel" style={{ width: '100%', maxWidth: 480, boxShadow: 'var(--ash-shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--ash-border)' }}>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--ash-text)' }}>{campForm.id ? 'Edit Campaign' : 'New Campaign'}</h2>
              <button type="button" onClick={() => setCampModalOpen(false)} className="ash-btn ash-btn-icon" style={{ border: 'none' }}><IconX size={16} /></button>
            </div>
            <form onSubmit={saveCampaign} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input required value={campForm.name} onChange={e => setCampForm(p => ({ ...p, name: e.target.value }))} placeholder="Campaign Name" className="ash-input" />
              <input value={campForm.advertiser} onChange={e => setCampForm(p => ({ ...p, advertiser: e.target.value }))} placeholder="Advertiser" className="ash-input" />
              <div className="ash-grid-2">
                <div><label style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Start Date</label><input type="date" value={campForm.startDate} onChange={e => setCampForm(p => ({ ...p, startDate: e.target.value }))} className="ash-input" /></div>
                <div><label style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>End Date</label><input type="date" value={campForm.endDate} onChange={e => setCampForm(p => ({ ...p, endDate: e.target.value }))} className="ash-input" /></div>
              </div>
              <div className="ash-grid-2">
                <select value={campForm.status} onChange={e => setCampForm(p => ({ ...p, status: e.target.value as 'active' | 'paused' | 'archived' }))} className="ash-select">
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="archived">Archived</option>
                </select>
                <input type="number" min={1} max={100} value={campForm.priority} onChange={e => setCampForm(p => ({ ...p, priority: Number(e.target.value) }))} className="ash-input" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 6 }}>
                <button type="button" onClick={() => setCampModalOpen(false)} className="ash-btn">Cancel</button>
                <button type="submit" disabled={saving} className="ash-btn ash-btn-primary">{saving ? 'Saving...' : 'Save Campaign'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── LIVE PREVIEW MODAL ─── */}
      {previewAd && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 360, background: 'var(--ash-overlay)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={() => setPreviewAd(null)}>
          <div className="ash-card ash-modal-panel" style={{ width: '100%', maxWidth: 720, padding: 20 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <strong style={{ color: 'var(--ash-text)' }}>Live Placement Preview — {POSITIONS.find(p => p.id === previewAd.position)?.label}</strong>
              <button type="button" onClick={() => setPreviewAd(null)} className="ash-btn ash-btn-icon" style={{ border: 'none' }}><IconX size={16} /></button>
            </div>
            <div style={{ background: '#07090f', padding: 18, borderRadius: 14, border: '1px solid rgba(255,255,255,0.08)' }}>
              <ManagedAdSlot position={previewAd.position} previewAd={previewAd} />
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel="Delete"
        onConfirm={() => { confirmState?.onConfirm(); }}
        onClose={() => setConfirmState(null)}
      />
    </div>
  );
}
