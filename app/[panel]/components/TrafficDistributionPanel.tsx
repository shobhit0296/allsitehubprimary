'use client';

import React, { useMemo, useState } from 'react';
import {
  ALLOCATION_NETWORKS,
  DEFAULT_ALLOCATION_ENTRIES,
  computeNormalizedShares,
  type AllocationDevice,
  type AllocationNetworkId,
  type AllocationOverrideKey,
  type AllocationPageType,
  type NetworkAllocationEntry,
  type RoutingStrategy,
  type TrafficDistributionConfig,
} from '@/lib/traffic-allocator';
import { CategoryBarList } from './AdminCharts';
import { IconAlert, IconBarChart, IconCheck, IconRefresh, IconShield, IconSparkle, IconZap } from './AdminIcons';

export interface NetworkMetricsMap {
  [k: string]: {
    allocations: number;
    impressions: number;
    clicks: number;
    errors: number;
    fallbacks: number;
    ctr: number;
    actualSharePct: number;
    fillRatePct?: number;
    availabilityPct?: number;
    avgLatencyMs?: number;
    degraded?: boolean;
    cooldownUntil?: number | null;
  };
}

type ScopeTab = 'default' | AllocationOverrideKey;

const SCOPE_TABS: { id: ScopeTab; label: string }[] = [
  { id: 'default', label: 'Default (All)' },
  { id: 'homepage', label: 'Homepage' },
  { id: 'category', label: 'Category Pages' },
  { id: 'listing', label: 'Listing Pages' },
  { id: 'mobile', label: 'Mobile Devices' },
  { id: 'desktop', label: 'Desktop Devices' },
];

interface SimResult {
  pageType: string;
  device: string;
  scope: string;
  samples: number;
  fallbackHits: number;
  unassigned: number;
  sampleFallbackChain: AllocationNetworkId[];
  results: {
    networkId: AllocationNetworkId;
    label: string;
    expectedPct: number;
    simulatedCount: number;
    simulatedPct: number;
  }[];
}

export default function TrafficDistributionPanel({
  panel,
  initialConfig,
  networkMetrics,
  externalEnabledMap,
  onSaved,
  showToast,
  notifyLiveFrontend,
}: {
  panel: string;
  initialConfig: TrafficDistributionConfig;
  networkMetrics: NetworkMetricsMap;
  externalEnabledMap: Partial<Record<AllocationNetworkId, boolean>>;
  onSaved: () => Promise<void>;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  notifyLiveFrontend: () => void;
}) {
  const [draft, setDraft] = useState<TrafficDistributionConfig>(() => structuredClone(initialConfig));
  const [scope, setScope] = useState<ScopeTab>('default');
  const [saving, setSaving] = useState(false);

  // Simulator state
  const [simPage, setSimPage] = useState<AllocationPageType>('homepage');
  const [simDevice, setSimDevice] = useState<AllocationDevice>('desktop');
  const [simFailNet, setSimFailNet] = useState<AllocationNetworkId | ''>('');
  const [simBusy, setSimBusy] = useState(false);
  const [simResult, setSimResult] = useState<SimResult | null>(null);
  const [optBusy, setOptBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  const runOptimizationNow = async () => {
    setOptBusy(true);
    try {
      const res = await fetch(`/api/${panel}/ads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'run_optimization', data: { draftConfig: draft } }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Optimization failed');
      if (json.trafficDistribution) setDraft(structuredClone(json.trafficDistribution));
      showToast(json.result?.summaryReason || 'Optimization cycle complete.');
      notifyLiveFrontend();
      await onSaved();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Optimization failed', 'error');
    } finally {
      setOptBusy(false);
    }
  };

  const resetToDefault = async () => {
    setResetBusy(true);
    try {
      const res = await fetch(`/api/${panel}/ads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'reset_distribution' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Reset failed');
      if (json.trafficDistribution) setDraft(structuredClone(json.trafficDistribution));
      showToast('Traffic distribution reset to default baseline.');
      notifyLiveFrontend();
      await onSaved();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reset failed', 'error');
    } finally {
      setResetBusy(false);
    }
  };

  const activeOverride = scope === 'default' ? null : draft.overrides?.[scope];
  const entries: NetworkAllocationEntry[] =
    scope === 'default'
      ? draft.entries
      : activeOverride?.entries ?? DEFAULT_ALLOCATION_ENTRIES;

  const setScopeEntries = (next: NetworkAllocationEntry[]) => {
    if (scope === 'default') {
      setDraft(prev => ({ ...prev, entries: next }));
    } else {
      setDraft(prev => ({
        ...prev,
        overrides: {
          ...prev.overrides,
          [scope]: {
            enabled: prev.overrides?.[scope]?.enabled ?? true,
            fallbackNetwork: prev.overrides?.[scope]?.fallbackNetwork,
            entries: next,
          },
        },
      }));
    }
  };

  const updateEntry = (networkId: AllocationNetworkId, patch: Partial<NetworkAllocationEntry>) => {
    setScopeEntries(entries.map(e => (e.networkId === networkId ? { ...e, ...patch } : e)));
  };

  const normalizeTo100 = () => {
    const active = entries.filter(e => e.enabled && !e.paused && e.weight > 0);
    const total = active.reduce((s, e) => s + e.weight, 0);
    if (total <= 0) {
      showToast('Enable at least one network with weight > 0 first.', 'info');
      return;
    }
    let remaining = 100;
    const mapped = entries.map(e => {
      if (!e.enabled || e.paused || e.weight <= 0) return { ...e, weight: 0 };
      const isLast = e.networkId === active[active.length - 1].networkId;
      const w = isLast ? Math.max(0, Math.round(remaining)) : Math.round((e.weight / total) * 100);
      remaining -= w;
      return { ...e, weight: w };
    });
    setScopeEntries(mapped);
    showToast('Weights normalized to 100%.', 'info');
  };

  const rawWeightSum = useMemo(
    () => entries.reduce((sum, e) => (e.enabled && !e.paused ? sum + (Number(e.weight) || 0) : sum), 0),
    [entries]
  );

  const normalizedShares = useMemo(
    () => computeNormalizedShares(entries, draft.redistributeDisabled, externalEnabledMap),
    [entries, draft.redistributeDisabled, externalEnabledMap]
  );

  const saveConfig = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/${panel}/ads`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'traffic_distribution', data: draft }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed to save');
      showToast('Traffic distribution saved & applied live.');
      notifyLiveFrontend();
      await onSaved();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const runSimulation = async () => {
    setSimBusy(true);
    try {
      const res = await fetch(`/api/${panel}/ads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'simulate_allocation',
          data: {
            pageType: simPage,
            device: simDevice,
            samples: 1000,
            exclude: simFailNet ? [simFailNet] : [],
            draftConfig: draft,
          },
        }),
      });
      const json = (await res.json()) as SimResult & { error?: string };
      if (!res.ok) throw new Error(json.error || 'Simulation failed');
      setSimResult(json);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Simulation failed', 'error');
    } finally {
      setSimBusy(false);
    }
  };

  const totalImpressions = Object.values(networkMetrics || {}).reduce((s, m) => s + (m.impressions || 0), 0);
  const totalAllocations = Object.values(networkMetrics || {}).reduce((s, m) => s + (m.allocations || 0), 0);
  const totalRevenue = Object.values(draft.manualRevenueUsd || {}).reduce((s, v) => s + (Number(v) || 0), 0);
  const blendedRpm = totalImpressions > 0 && totalRevenue > 0 ? ((totalRevenue / totalImpressions) * 1000).toFixed(2) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header Control Bar */}
      <div className="ash-card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 15.5, color: 'var(--ash-text)' }}>Traffic Distribution Engine</strong>
            <span className={`ash-badge ${draft.mode === 'weighted_split' ? 'ash-badge-emerald' : 'ash-badge-blue'}`}>
              {draft.mode === 'weighted_split' ? 'Active Weighted Split' : 'Simultaneous Mode (Default)'}
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--ash-muted)' }}>
            Switch between running all enabled networks together (legacy default) or splitting eligible visitor sessions by exact percentage weights.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setDraft(p => ({ ...p, mode: 'simultaneous' }))}
            className={`ash-btn ${draft.mode === 'simultaneous' ? 'ash-btn-primary' : ''}`}
          >
            Simultaneous
          </button>
          <button
            type="button"
            onClick={() => setDraft(p => ({ ...p, mode: 'weighted_split' }))}
            className={`ash-btn ${draft.mode === 'weighted_split' ? 'ash-btn-emerald' : ''}`}
          >
            <IconZap size={14} /> Weighted Split
          </button>
          <button type="button" disabled={resetBusy} onClick={resetToDefault} className="ash-btn">
            {resetBusy ? 'Resetting...' : 'Reset Default'}
          </button>
          <button type="button" disabled={saving} onClick={saveConfig} className="ash-btn ash-btn-primary">
            <IconCheck size={14} /> {saving ? 'Saving...' : 'Save & Apply Live'}
          </button>
        </div>
      </div>

      {/* Smart Optimization Strategy Bar */}
      <div className="ash-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <IconSparkle size={16} style={{ color: 'var(--ash-accent-text)' }} /> Smart Optimization Strategy
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--ash-muted)', marginTop: 2 }}>
              Choose Manual (baseline only), Hybrid (blend baseline + performance score), or Automatic (score-driven within min/max bounds).
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['manual', 'hybrid', 'automatic'] as RoutingStrategy[]).map(st => (
              <button
                key={st}
                type="button"
                onClick={() =>
                  setDraft(p => ({
                    ...p,
                    routingStrategy: st,
                    optimization: {
                      ...p.optimization,
                      enabled: st !== 'manual' ? true : p.optimization.enabled,
                    },
                  }))
                }
                className={`ash-btn ${draft.routingStrategy === st ? 'ash-btn-primary' : ''}`}
                style={{ padding: '6px 12px', fontSize: 12, textTransform: 'capitalize' }}
              >
                {st}
              </button>
            ))}
            <button
              type="button"
              disabled={optBusy}
              onClick={runOptimizationNow}
              className="ash-btn ash-btn-emerald"
              style={{ padding: '6px 12px', fontSize: 12 }}
            >
              <IconRefresh size={13} className={optBusy ? 'ash-spin' : undefined} />
              {optBusy ? 'Optimizing...' : 'Run Optimization'}
            </button>
          </div>
        </div>

        <div className="ash-grid-kpi" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)', fontSize: 12.5, cursor: 'pointer' }}>
            <span style={{ fontWeight: 600, color: 'var(--ash-text)' }}>Auto Optimize</span>
            <input
              type="checkbox"
              checked={Boolean(draft.optimization?.enabled)}
              onChange={e => setDraft(p => ({ ...p, optimization: { ...p.optimization, enabled: e.target.checked } }))}
              style={{ accentColor: '#10b981', width: 16, height: 16 }}
            />
          </label>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: 10, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)', fontSize: 12.5, cursor: 'pointer' }}>
            <span style={{ fontWeight: 600, color: 'var(--ash-text)' }}>Pause Auto-Opt</span>
            <input
              type="checkbox"
              checked={Boolean(draft.optimization?.paused)}
              onChange={e => setDraft(p => ({ ...p, optimization: { ...p.optimization, paused: e.target.checked } }))}
              style={{ accentColor: '#f59e0b', width: 16, height: 16 }}
            />
          </label>
          <div style={{ padding: '8px 12px', borderRadius: 10, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)' }}>
            <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>Hybrid Auto Blend ({draft.optimization?.hybridBlendRatio ?? 50}%)</div>
            <input
              type="range"
              min={0}
              max={100}
              value={draft.optimization?.hybridBlendRatio ?? 50}
              onChange={e => setDraft(p => ({ ...p, optimization: { ...p.optimization, hybridBlendRatio: Number(e.target.value) } }))}
              style={{ width: '100%', accentColor: '#7c3aed' }}
            />
          </div>
          <div style={{ padding: '8px 12px', borderRadius: 10, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)' }}>
            <div style={{ fontSize: 11, color: 'var(--ash-muted)', marginBottom: 4 }}>Min Sample Size</div>
            <input
              type="number"
              min={5}
              max={10000}
              value={draft.optimization?.minSampleSize ?? 30}
              onChange={e => setDraft(p => ({ ...p, optimization: { ...p.optimization, minSampleSize: Math.max(5, Number(e.target.value) || 30) } }))}
              className="ash-input"
              style={{ padding: '4px 8px', fontSize: 12 }}
            />
          </div>
          <div style={{ padding: '8px 12px', borderRadius: 10, background: 'var(--ash-surface-2)', border: '1px solid var(--ash-border)' }}>
            <div style={{ fontSize: 11, color: 'var(--ash-muted)', marginBottom: 4 }}>Health Cooldown (sec)</div>
            <input
              type="number"
              min={30}
              max={3600}
              value={draft.optimization?.healthCooldownSeconds ?? 300}
              onChange={e => setDraft(p => ({ ...p, optimization: { ...p.optimization, healthCooldownSeconds: Math.max(30, Number(e.target.value) || 300) } }))}
              className="ash-input"
              style={{ padding: '4px 8px', fontSize: 12 }}
            />
          </div>
        </div>

        {draft.optimization?.lastOptimizedAt && (
          <div style={{ fontSize: 12, color: 'var(--ash-text-2)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span><strong>Last optimization:</strong> {draft.optimization.lastReason}</span>
            <span suppressHydrationWarning style={{ color: 'var(--ash-muted)', fontSize: 11 }}>
              {new Date(draft.optimization.lastOptimizedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })}
            </span>
          </div>
        )}
      </div>

      {/* Live Delivery KPIs */}
      <div className="ash-grid-kpi">
        <div className="ash-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Network Allocations</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--ash-text)', marginTop: 4 }}>{totalAllocations}</div>
          <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>Backend split decisions</div>
        </div>
        <div className="ash-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Verified Script Loads</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--ash-emerald-text)', marginTop: 4 }}>{totalImpressions}</div>
          <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>Real onload beacons</div>
        </div>
        <div className="ash-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Reported Revenue</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--ash-text)', marginTop: 4 }}>
            {totalRevenue > 0 ? `$${totalRevenue.toFixed(2)}` : '—'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>Entered below from network dashboards</div>
        </div>
        <div className="ash-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Calculated Blended RPM</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--ash-accent-text)', marginTop: 4 }}>
            {blendedRpm ? `$${blendedRpm}` : '—'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>Real revenue / impressions × 1,000</div>
        </div>
      </div>

      {/* Scope Tabs + Rule Editor */}
      <div className="ash-card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ash-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {SCOPE_TABS.map(t => {
              const hasOv = t.id !== 'default' && Boolean(draft.overrides?.[t.id]?.enabled);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setScope(t.id)}
                  className={`ash-btn ${scope === t.id ? 'ash-btn-primary' : ''}`}
                  style={{ padding: '6px 11px', fontSize: 12 }}
                >
                  {t.label}
                  {hasOv && <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={`ash-badge ${Math.abs(rawWeightSum - 100) < 0.01 ? 'ash-badge-emerald' : 'ash-badge-amber'}`}>
              Active sum: {Math.round(rawWeightSum * 100) / 100}%
            </span>
            <button type="button" onClick={normalizeTo100} className="ash-btn" style={{ padding: '5px 10px', fontSize: 11.5 }}>
              Normalize to 100%
            </button>
          </div>
        </div>

        {scope !== 'default' && (
          <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--ash-border)', background: 'var(--ash-surface-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 600, color: 'var(--ash-text)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={Boolean(activeOverride?.enabled)}
                onChange={e =>
                  setDraft(prev => ({
                    ...prev,
                    overrides: {
                      ...prev.overrides,
                      [scope]: {
                        enabled: e.target.checked,
                        entries: prev.overrides?.[scope]?.entries ?? structuredClone(prev.entries),
                        fallbackNetwork: prev.overrides?.[scope]?.fallbackNetwork ?? prev.fallbackNetwork,
                      },
                    },
                  }))
                }
                style={{ accentColor: '#10b981', width: 16, height: 16 }}
              />
              Enable custom override for {SCOPE_TABS.find(t => t.id === scope)?.label}
            </label>
            <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>
              {activeOverride?.enabled ? 'Override active (precedence: Page → Device → Default)' : 'Using Default rule'}
            </div>
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <table className="ash-table">
            <thead>
              <tr>
                <th>Network</th>
                <th>State</th>
                <th>Share %</th>
                <th>Min / Max %</th>
                <th>Override %</th>
                <th>Effective %</th>
                <th>Actual %</th>
                <th>Timeout (ms)</th>
                <th>Priority</th>
                <th>Fill / Speed / Err</th>
                <th>Reported Rev ($) / RPM</th>
              </tr>
            </thead>
            <tbody>
              {ALLOCATION_NETWORKS.map(meta => {
                const entry = entries.find(e => e.networkId === meta.id)!;
                const norm = normalizedShares.find(s => s.networkId === meta.id);
                const m = networkMetrics[meta.id] || { allocations: 0, impressions: 0, clicks: 0, errors: 0, fallbacks: 0, ctr: 0, actualSharePct: 0 };
                const extEnabled = externalEnabledMap[meta.id] !== false;
                const rev = Number(draft.manualRevenueUsd?.[meta.id] || 0);
                const rpm = m.impressions > 0 && rev > 0 ? `$${((rev / m.impressions) * 1000).toFixed(2)}` : '—';
                const disabledByOverride = scope !== 'default' && !activeOverride?.enabled;

                return (
                  <tr key={meta.id} style={{ opacity: disabledByOverride ? 0.55 : 1 }}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        {meta.label}
                        <span className={`ash-badge ${m.degraded ? 'ash-badge-rose' : 'ash-badge-emerald'}`} style={{ fontSize: 9.5, padding: '1px 6px' }}>
                          {m.degraded ? 'Cooldown' : 'Healthy'}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--ash-muted)' }}>{meta.kind}</div>
                      {draft.optimization?.networkReasons?.[meta.id] && (
                        <div style={{ fontSize: 10.5, color: 'var(--ash-accent-text)', marginTop: 2 }}>
                          {draft.optimization.networkReasons[meta.id]}
                        </div>
                      )}
                      {!extEnabled && (
                        <span className="ash-badge ash-badge-rose" style={{ marginTop: 4 }}>Off in External Networks</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          disabled={disabledByOverride}
                          onClick={() => updateEntry(meta.id, { enabled: !entry.enabled })}
                          className={`ash-btn ${entry.enabled ? 'ash-btn-emerald' : 'ash-btn-danger'}`}
                          style={{ padding: '4px 8px', fontSize: 11 }}
                        >
                          {entry.enabled ? 'On' : 'Off'}
                        </button>
                        <button
                          type="button"
                          disabled={disabledByOverride || !entry.enabled}
                          onClick={() => updateEntry(meta.id, { paused: !entry.paused })}
                          className={`ash-btn ${entry.paused ? 'ash-btn-amber' : ''}`}
                          style={{ padding: '4px 8px', fontSize: 11 }}
                        >
                          {entry.paused ? 'Resume' : 'Pause'}
                        </button>
                      </div>
                    </td>
                    <td style={{ minWidth: 165 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          disabled={disabledByOverride || !entry.enabled}
                          value={entry.weight}
                          onChange={e => updateEntry(meta.id, { weight: Number(e.target.value) })}
                          style={{ flex: 1, accentColor: '#7c3aed' }}
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          disabled={disabledByOverride || !entry.enabled}
                          value={entry.weight}
                          onChange={e => updateEntry(meta.id, { weight: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                          className="ash-input"
                          style={{ width: 58, padding: '4px 6px', fontSize: 12, textAlign: 'center' }}
                        />
                      </div>
                    </td>
                    <td style={{ minWidth: 112 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          disabled={disabledByOverride}
                          value={entry.minWeight ?? 0}
                          onChange={e => updateEntry(meta.id, { minWeight: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                          className="ash-input"
                          title="Minimum % floor"
                          style={{ width: 48, padding: '4px 5px', fontSize: 11, textAlign: 'center' }}
                        />
                        <input
                          type="number"
                          min={0}
                          max={100}
                          disabled={disabledByOverride}
                          value={entry.maxWeight ?? 100}
                          onChange={e => updateEntry(meta.id, { maxWeight: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                          className="ash-input"
                          title="Maximum % ceiling"
                          style={{ width: 48, padding: '4px 5px', fontSize: 11, textAlign: 'center' }}
                        />
                      </div>
                    </td>
                    <td>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        disabled={disabledByOverride}
                        placeholder="Auto"
                        value={entry.manualOverrideWeight ?? ''}
                        onChange={e =>
                          updateEntry(meta.id, {
                            manualOverrideWeight: e.target.value === '' ? null : Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                          })
                        }
                        className="ash-input"
                        title="Optional pinned share % during auto/hybrid optimization"
                        style={{ width: 58, padding: '4px 5px', fontSize: 11, textAlign: 'center' }}
                      />
                    </td>
                    <td style={{ fontFamily: 'var(--ash-mono)', fontWeight: 700, color: norm?.effectivePct ? 'var(--ash-accent-text)' : 'var(--ash-muted)' }}>
                      {norm?.effectivePct ?? 0}%
                    </td>
                    <td style={{ fontFamily: 'var(--ash-mono)', fontWeight: 700, color: m.actualSharePct > 0 ? 'var(--ash-emerald-text)' : 'var(--ash-muted)' }}>
                      {m.actualSharePct}%
                    </td>
                    <td>
                      <input
                        type="number"
                        min={1500}
                        max={15000}
                        step={500}
                        disabled={disabledByOverride}
                        value={entry.timeoutMs ?? 4500}
                        onChange={e => updateEntry(meta.id, { timeoutMs: Math.max(1500, Math.min(15000, Number(e.target.value) || 4500)) })}
                        className="ash-input"
                        title="Load timeout in ms before smart fallback triggers"
                        style={{ width: 68, padding: '4px 5px', fontSize: 11, textAlign: 'center' }}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        disabled={disabledByOverride}
                        value={entry.priority}
                        onChange={e => updateEntry(meta.id, { priority: Math.max(1, Math.min(100, Number(e.target.value) || 50)) })}
                        className="ash-input"
                        style={{ width: 54, padding: '4px 6px', fontSize: 12, textAlign: 'center' }}
                      />
                    </td>
                    <td style={{ fontFamily: 'var(--ash-mono)', fontSize: 11.5 }}>
                      <div>{m.fillRatePct ?? 0}% fill · {m.avgLatencyMs ? `${m.avgLatencyMs}ms` : '—'}</div>
                      <div style={{ color: 'var(--ash-muted)' }}>
                        {m.impressions}i / {m.clicks}c / <span style={{ color: m.errors > 0 ? 'var(--ash-rose-text)' : 'inherit' }}>{m.errors}e</span>
                        {m.fallbacks > 0 ? ` · ${m.fallbacks}fb` : ''}
                      </div>
                    </td>
                    <td style={{ minWidth: 140 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={draft.manualRevenueUsd?.[meta.id] ?? ''}
                          placeholder="0.00"
                          onChange={e => {
                            const val = e.target.value === '' ? undefined : Math.max(0, Number(e.target.value) || 0);
                            setDraft(p => ({
                              ...p,
                              manualRevenueUsd: { ...p.manualRevenueUsd, [meta.id]: val },
                            }));
                          }}
                          className="ash-input"
                          style={{ width: 72, padding: '4px 6px', fontSize: 11.5 }}
                        />
                        <span style={{ fontFamily: 'var(--ash-mono)', fontSize: 11.5, color: 'var(--ash-muted)' }}>{rpm}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Redistribution, Fallback & Sticky Session Settings + Chart */}
      <div className="ash-grid-2">
        <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)' }}>
            Fallback &amp; Redistribution Rules
          </h3>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, cursor: 'pointer', fontSize: 13 }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--ash-text)' }}>Redistribute disabled / paused shares</div>
              <div style={{ fontSize: 11.5, color: 'var(--ash-muted)' }}>Proportionally re-normalizes remaining eligible networks to 100%.</div>
            </div>
            <input
              type="checkbox"
              checked={draft.redistributeDisabled}
              onChange={e => setDraft(p => ({ ...p, redistributeDisabled: e.target.checked }))}
              style={{ width: 17, height: 17, accentColor: '#7c3aed' }}
            />
          </label>
          <div className="ash-grid-2">
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)', marginBottom: 5 }}>
                {scope === 'default' ? 'Global Fallback Network' : 'Scope Fallback Network'}
              </label>
              <select
                value={scope === 'default' ? draft.fallbackNetwork : (activeOverride?.fallbackNetwork ?? draft.fallbackNetwork)}
                onChange={e => {
                  const val = e.target.value as AllocationNetworkId | 'none';
                  if (scope === 'default') setDraft(p => ({ ...p, fallbackNetwork: val }));
                  else {
                    setDraft(p => ({
                      ...p,
                      overrides: {
                        ...p.overrides,
                        [scope]: {
                          enabled: p.overrides?.[scope]?.enabled ?? true,
                          entries: p.overrides?.[scope]?.entries ?? structuredClone(p.entries),
                          fallbackNetwork: val,
                        },
                      },
                    }));
                  }
                }}
                className="ash-select"
              >
                <option value="none">No Fallback</option>
                {ALLOCATION_NETWORKS.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--ash-muted)', marginBottom: 5 }}>
                Sticky Session (minutes, 0 = per load)
              </label>
              <input
                type="number"
                min={0}
                max={1440}
                value={draft.stickySessionMinutes}
                onChange={e => setDraft(p => ({ ...p, stickySessionMinutes: Math.max(0, Math.min(1440, Number(e.target.value) || 0)) }))}
                className="ash-input"
              />
            </div>
          </div>
          <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--ash-blue-soft)', border: '1px solid rgba(59,130,246,0.28)', fontSize: 11.5, color: 'var(--ash-blue-text)', display: 'flex', gap: 8 }}>
            <IconShield size={15} style={{ marginTop: 1 }} />
            <span>
              Policy compliance: Weighted Split assigns one primary network per sticky session instead of stacking competing popunders. AdSense requires valid `ads.txt` and never allows deceptive click prompts.
            </span>
          </div>
        </div>

        <div className="ash-card" style={{ padding: 20 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)', display: 'flex', alignItems: 'center', gap: 7 }}>
            <IconBarChart size={15} style={{ color: 'var(--ash-accent-text)' }} /> Effective Share vs Actual Delivery
          </h3>
          <CategoryBarList
            items={ALLOCATION_NETWORKS.map(n => ({
              label: n.shortLabel,
              value: networkMetrics[n.id]?.impressions || networkMetrics[n.id]?.allocations || 0,
              secondary: `Cfg ${normalizedShares.find(s => s.networkId === n.id)?.effectivePct ?? 0}% · Act ${networkMetrics[n.id]?.actualSharePct ?? 0}%`,
            }))}
            emptyMessage="No live delivery beacons yet."
          />
        </div>
      </div>

      {/* Backend Dry-Run Allocator Tester */}
      <div className="ash-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)' }}>
              Test Allocation Engine &amp; Fallback (Dry-Run)
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--ash-muted)' }}>
              Runs the real backend <code>allocateNetwork()</code> logic across 1,000 deterministic seeds using your current draft — does NOT modify live analytics.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <select value={simPage} onChange={e => setSimPage(e.target.value as AllocationPageType)} className="ash-select" style={{ width: 'auto' }}>
              <option value="homepage">Homepage</option>
              <option value="category">Category Page</option>
              <option value="listing">Listing Page</option>
            </select>
            <select value={simDevice} onChange={e => setSimDevice(e.target.value as AllocationDevice)} className="ash-select" style={{ width: 'auto' }}>
              <option value="desktop">Desktop</option>
              <option value="mobile">Mobile</option>
            </select>
            <select value={simFailNet} onChange={e => setSimFailNet(e.target.value as AllocationNetworkId | '')} className="ash-select" style={{ width: 'auto' }}>
              <option value="">No Failed Network</option>
              {ALLOCATION_NETWORKS.map(n => <option key={n.id} value={n.id}>Simulate {n.shortLabel} Down</option>)}
            </select>
            <button type="button" disabled={simBusy} onClick={runSimulation} className="ash-btn ash-btn-primary">
              <IconRefresh size={14} className={simBusy ? 'ash-spin' : undefined} /> Run 1,000-Req Test
            </button>
          </div>
        </div>

        {simResult && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 12 }}>
              <span className="ash-badge ash-badge-violet">Matched Scope: {simResult.scope}</span>
              <span className="ash-badge ash-badge-amber">Fallback Hits: {simResult.fallbackHits}</span>
              {simResult.unassigned > 0 && <span className="ash-badge ash-badge-rose">Unassigned: {simResult.unassigned}</span>}
              <span className="ash-badge">
                Fallback Chain: {simResult.sampleFallbackChain.length ? simResult.sampleFallbackChain.join(' → ') : 'None'}
              </span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="ash-table">
                <thead>
                  <tr><th>Network</th><th>Expected Effective %</th><th>Simulated Hits (of {simResult.samples})</th><th>Simulated %</th><th>Variance</th></tr>
                </thead>
                <tbody>
                  {simResult.results.map(r => {
                    const diff = Math.round((r.simulatedPct - r.expectedPct) * 100) / 100;
                    return (
                      <tr key={r.networkId}>
                        <td style={{ fontWeight: 600, color: 'var(--ash-text)' }}>{r.label}</td>
                        <td style={{ fontFamily: 'var(--ash-mono)' }}>{r.expectedPct}%</td>
                        <td style={{ fontFamily: 'var(--ash-mono)' }}>{r.simulatedCount}</td>
                        <td style={{ fontFamily: 'var(--ash-mono)', fontWeight: 700, color: 'var(--ash-emerald-text)' }}>{r.simulatedPct}%</td>
                        <td style={{ fontFamily: 'var(--ash-mono)', color: Math.abs(diff) <= 3.5 ? 'var(--ash-muted)' : 'var(--ash-amber-text)' }}>
                          {diff > 0 ? `+${diff}%` : `${diff}%`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {draft.mode === 'simultaneous' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: 'var(--ash-amber-text)' }}>
            <IconAlert size={14} /> Currently in <strong>Simultaneous</strong> mode — click <strong>Weighted Split</strong> and <strong>Save &amp; Apply Live</strong> to enforce percentage-based traffic splitting on the live site.
          </div>
        )}
      </div>

      {/* Optimization Change History */}
      {Array.isArray(draft.optimization?.history) && draft.optimization.history.length > 0 && (
        <div className="ash-card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--ash-border)' }}>
            <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: 'var(--ash-text)' }}>
              Recent Optimization History
            </h3>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="ash-table">
              <thead>
                <tr><th>Time</th><th>Strategy</th><th>Reason</th><th>Weights Snapshot</th></tr>
              </thead>
              <tbody>
                {draft.optimization.history.slice(0, 10).map((h, i) => (
                  <tr key={`${h.timestamp}-${i}`}>
                    <td suppressHydrationWarning style={{ fontSize: 11.5, whiteSpace: 'nowrap' }}>
                      {new Date(h.timestamp).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' })}
                    </td>
                    <td><span className="ash-badge ash-badge-violet">{h.strategy}</span></td>
                    <td style={{ fontSize: 12 }}>{h.reason}</td>
                    <td style={{ fontFamily: 'var(--ash-mono)', fontSize: 11 }}>
                      {Object.entries(h.weights || {})
                        .filter(([, v]) => Number(v) > 0)
                        .map(([k, v]) => `${k}:${v}%`)
                        .join(' · ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
