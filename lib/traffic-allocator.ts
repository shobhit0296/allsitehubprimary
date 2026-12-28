export type AllocationNetworkId =
  | 'monetag'
  | 'adsterraPopunder'
  | 'adsCoreTopScroll'
  | 'cleverCoreTopScroll'
  | 'adsense'
  | 'direct';

export type AllocationPageType = 'homepage' | 'category' | 'listing' | 'other';
export type AllocationDevice = 'desktop' | 'mobile';
export type AllocationOverrideKey = 'homepage' | 'category' | 'listing' | 'mobile' | 'desktop';
export type RoutingStrategy = 'manual' | 'automatic' | 'hybrid';

export const ALLOCATION_NETWORKS: {
  id: AllocationNetworkId;
  label: string;
  shortLabel: string;
  kind: string;
  policyNote: string;
}[] = [
  {
    id: 'monetag',
    label: 'Monetag Multitag',
    shortLabel: 'Monetag',
    kind: 'Multitag (OnClick / Push / Vignette)',
    policyNote: 'One script load per sticky session prevents duplicate popunder capping.',
  },
  {
    id: 'adsterraPopunder',
    label: 'Adsterra Popunder',
    shortLabel: 'Adsterra',
    kind: 'Popunder / OnClick',
    policyNote: 'Avoid stacking with other aggressive OnClick popunders on the same visitor.',
  },
  {
    id: 'adsCoreTopScroll',
    label: 'AdsCore Top-Scroll',
    shortLabel: 'AdsCore',
    kind: 'Top-Scroll Banner (IN/PK/BD)',
    policyNote: 'Regional demand network; configure a fallback for global traffic.',
  },
  {
    id: 'cleverCoreTopScroll',
    label: 'CleverCore Top-Scroll',
    shortLabel: 'CleverCore',
    kind: 'Top-Scroll Banner (ID & Global)',
    policyNote: 'Global top-scroll demand partner; pairs well as AdsCore fallback.',
  },
  {
    id: 'adsense',
    label: 'Google AdSense',
    shortLabel: 'AdSense',
    kind: 'Display / Auto Ads',
    policyNote: 'Must preserve public/ads.txt entry and never trigger forced clicks or popunders over AdSense.',
  },
  {
    id: 'direct',
    label: 'Direct / Managed House Ads',
    shortLabel: 'Direct',
    kind: 'ManagedAdSlot Inventory',
    policyNote: 'Full creative, placement, click, and impression control inside AllSiteHub.',
  },
];

export interface NetworkAllocationEntry {
  networkId: AllocationNetworkId;
  weight: number; // 0..100 baseline / current active share
  enabled: boolean;
  paused: boolean;
  priority: number; // 1..100 higher breaks ties & leads fallback chain
  minWeight?: number; // 0..100 floor for auto/hybrid optimization
  maxWeight?: number; // 0..100 ceiling for auto/hybrid optimization
  timeoutMs?: number; // 1500..15000 script load timeout for smart fallback
  manualOverrideWeight?: number | null; // explicit pin in auto/hybrid mode
}

export interface AllocationOverrideRule {
  enabled: boolean;
  entries: NetworkAllocationEntry[];
  fallbackNetwork?: AllocationNetworkId | 'none';
}

export interface OptimizationHistoryItem {
  timestamp: number;
  strategy: RoutingStrategy;
  weights: Partial<Record<AllocationNetworkId, number>>;
  reason: string;
}

export interface OptimizationConfig {
  enabled: boolean;
  paused: boolean;
  hybridBlendRatio: number; // 0..100 (% weight given to auto score vs manual baseline in hybrid mode)
  minSampleSize: number; // minimum real events before shifting away from baseline
  healthCooldownSeconds: number; // temporary bypass duration after repeated failures
  lastOptimizedAt?: number | null;
  lastReason?: string;
  networkReasons?: Partial<Record<AllocationNetworkId, string>>;
  lastOptimizedWeights?: Partial<Record<AllocationNetworkId, number>>;
  history?: OptimizationHistoryItem[];
}

export interface TrafficDistributionConfig {
  mode: 'simultaneous' | 'weighted_split';
  routingStrategy: RoutingStrategy;
  redistributeDisabled: boolean;
  fallbackNetwork: AllocationNetworkId | 'none';
  stickySessionMinutes: number; // 0 = per request, 1..1440 = sticky session
  entries: NetworkAllocationEntry[];
  overrides: Partial<Record<AllocationOverrideKey, AllocationOverrideRule>>;
  manualRevenueUsd: Partial<Record<AllocationNetworkId, number>>;
  optimization: OptimizationConfig;
}

export const DEFAULT_ALLOCATION_ENTRIES: NetworkAllocationEntry[] = [
  { networkId: 'monetag', weight: 40, enabled: true, paused: false, priority: 90, minWeight: 0, maxWeight: 100, timeoutMs: 4500, manualOverrideWeight: null },
  { networkId: 'adsterraPopunder', weight: 30, enabled: true, paused: false, priority: 80, minWeight: 0, maxWeight: 100, timeoutMs: 4500, manualOverrideWeight: null },
  { networkId: 'adsCoreTopScroll', weight: 15, enabled: true, paused: false, priority: 70, minWeight: 0, maxWeight: 100, timeoutMs: 4500, manualOverrideWeight: null },
  { networkId: 'cleverCoreTopScroll', weight: 15, enabled: true, paused: false, priority: 60, minWeight: 0, maxWeight: 100, timeoutMs: 4500, manualOverrideWeight: null },
  { networkId: 'adsense', weight: 0, enabled: false, paused: false, priority: 50, minWeight: 0, maxWeight: 100, timeoutMs: 5000, manualOverrideWeight: null },
  { networkId: 'direct', weight: 0, enabled: true, paused: false, priority: 40, minWeight: 0, maxWeight: 100, timeoutMs: 2500, manualOverrideWeight: null },
];

export const DEFAULT_OPTIMIZATION_CONFIG: OptimizationConfig = {
  enabled: false,
  paused: false,
  hybridBlendRatio: 50,
  minSampleSize: 30,
  healthCooldownSeconds: 300,
  lastOptimizedAt: null,
  lastReason: '',
  networkReasons: {},
  lastOptimizedWeights: {},
  history: [],
};

export const DEFAULT_TRAFFIC_DISTRIBUTION: TrafficDistributionConfig = {
  // Default stays 'simultaneous' until admin explicitly switches to 'weighted_split',
  // preserving 100% of current live ad revenue on initial deploy.
  mode: 'simultaneous',
  routingStrategy: 'manual',
  redistributeDisabled: true,
  fallbackNetwork: 'monetag',
  stickySessionMinutes: 30,
  entries: DEFAULT_ALLOCATION_ENTRIES,
  overrides: {},
  manualRevenueUsd: {},
  optimization: DEFAULT_OPTIMIZATION_CONFIG,
};

const VALID_NET_IDS = new Set<AllocationNetworkId>(ALLOCATION_NETWORKS.map(n => n.id));
export const VALID_OVERRIDE_KEYS: AllocationOverrideKey[] = [
  'homepage',
  'category',
  'listing',
  'mobile',
  'desktop',
];

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function normalizeAllocationEntries(
  raw?: Partial<NetworkAllocationEntry>[] | null,
  options?: { partialAsZero?: boolean }
): NetworkAllocationEntry[] {
  const byId = new Map<AllocationNetworkId, NetworkAllocationEntry>();
  const hasRaw = Array.isArray(raw) && raw.length > 0;
  for (const def of DEFAULT_ALLOCATION_ENTRIES) {
    byId.set(
      def.networkId,
      options?.partialAsZero && hasRaw
        ? { ...def, weight: 0, enabled: false }
        : { ...def }
    );
  }
  if (hasRaw) {
    for (const item of raw!) {
      if (!item || !VALID_NET_IDS.has(item.networkId as AllocationNetworkId)) continue;
      const id = item.networkId as AllocationNetworkId;
      const def = DEFAULT_ALLOCATION_ENTRIES.find(d => d.networkId === id)!;
      const w = Number(item.weight);
      const p = Number(item.priority);
      const minW = item.minWeight !== undefined ? Number(item.minWeight) : (def.minWeight ?? 0);
      const maxW = item.maxWeight !== undefined ? Number(item.maxWeight) : (def.maxWeight ?? 100);
      const timeout = item.timeoutMs !== undefined ? Number(item.timeoutMs) : (def.timeoutMs ?? 4500);
      const cleanMin = Number.isFinite(minW) ? clamp(Math.round(minW), 0, 100) : 0;
      const cleanMax = Number.isFinite(maxW) ? clamp(Math.round(maxW), cleanMin, 100) : 100;
      const ovVal = item.manualOverrideWeight;
      const manualOverrideWeight =
        ovVal === null || ovVal === undefined || String(ovVal) === ''
          ? null
          : Number.isFinite(Number(ovVal))
          ? clamp(Math.round(Number(ovVal)), 0, 100)
          : null;

      byId.set(id, {
        networkId: id,
        weight: Number.isFinite(w) ? clamp(Math.round(w * 100) / 100, 0, 100) : def.weight,
        enabled: typeof item.enabled === 'boolean' ? item.enabled : def.enabled,
        paused: typeof item.paused === 'boolean' ? item.paused : def.paused,
        priority: Number.isFinite(p) ? clamp(Math.round(p), 1, 100) : def.priority,
        minWeight: cleanMin,
        maxWeight: cleanMax,
        timeoutMs: Number.isFinite(timeout) ? clamp(Math.round(timeout), 1500, 15000) : 4500,
        manualOverrideWeight,
      });
    }
  }
  return ALLOCATION_NETWORKS.map(n => byId.get(n.id)!);
}

export function mergeTrafficDistribution(raw?: Partial<TrafficDistributionConfig> | null): TrafficDistributionConfig {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_TRAFFIC_DISTRIBUTION);

  const overrides: Partial<Record<AllocationOverrideKey, AllocationOverrideRule>> = {};
  if (raw.overrides && typeof raw.overrides === 'object') {
    for (const key of VALID_OVERRIDE_KEYS) {
      const ov = raw.overrides[key];
      if (!ov || typeof ov !== 'object') continue;
      overrides[key] = {
        enabled: Boolean(ov.enabled),
        entries: normalizeAllocationEntries(ov.entries, { partialAsZero: true }),
        fallbackNetwork:
          ov.fallbackNetwork === 'none' || VALID_NET_IDS.has(ov.fallbackNetwork as AllocationNetworkId)
            ? (ov.fallbackNetwork as AllocationNetworkId | 'none')
            : undefined,
      };
    }
  }

  const manualRevenueUsd: Partial<Record<AllocationNetworkId, number>> = {};
  if (raw.manualRevenueUsd && typeof raw.manualRevenueUsd === 'object') {
    for (const n of ALLOCATION_NETWORKS) {
      const v = Number(raw.manualRevenueUsd[n.id]);
      if (Number.isFinite(v) && v >= 0) {
        manualRevenueUsd[n.id] = Math.round(v * 100) / 100;
      }
    }
  }

  const opt = raw.optimization || ({} as Partial<OptimizationConfig>);
  const strategy: RoutingStrategy =
    raw.routingStrategy === 'automatic' || raw.routingStrategy === 'hybrid'
      ? raw.routingStrategy
      : 'manual';

  return {
    mode: raw.mode === 'weighted_split' ? 'weighted_split' : 'simultaneous',
    routingStrategy: strategy,
    redistributeDisabled: raw.redistributeDisabled !== false,
    fallbackNetwork:
      raw.fallbackNetwork === 'none' || VALID_NET_IDS.has(raw.fallbackNetwork as AllocationNetworkId)
        ? (raw.fallbackNetwork as AllocationNetworkId | 'none')
        : 'monetag',
    stickySessionMinutes:
      typeof raw.stickySessionMinutes === 'number' && Number.isFinite(raw.stickySessionMinutes)
        ? clamp(Math.round(raw.stickySessionMinutes), 0, 1440)
        : 30,
    entries: normalizeAllocationEntries(raw.entries),
    overrides,
    manualRevenueUsd,
    optimization: {
      enabled: Boolean(opt.enabled),
      paused: Boolean(opt.paused),
      hybridBlendRatio: Number.isFinite(Number(opt.hybridBlendRatio)) ? clamp(Math.round(Number(opt.hybridBlendRatio)), 0, 100) : 50,
      minSampleSize: Number.isFinite(Number(opt.minSampleSize)) ? clamp(Math.round(Number(opt.minSampleSize)), 5, 10000) : 30,
      healthCooldownSeconds: Number.isFinite(Number(opt.healthCooldownSeconds)) ? clamp(Math.round(Number(opt.healthCooldownSeconds)), 30, 3600) : 300,
      lastOptimizedAt: typeof opt.lastOptimizedAt === 'number' ? opt.lastOptimizedAt : null,
      lastReason: typeof opt.lastReason === 'string' ? opt.lastReason.slice(0, 300) : '',
      networkReasons: opt.networkReasons && typeof opt.networkReasons === 'object' ? opt.networkReasons : {},
      lastOptimizedWeights: opt.lastOptimizedWeights && typeof opt.lastOptimizedWeights === 'object' ? opt.lastOptimizedWeights : {},
      history: Array.isArray(opt.history) ? opt.history.slice(0, 20) : [],
    },
  };
}

export function classifyPageType(pathname: string): AllocationPageType {
  if (!pathname || pathname === '/') return 'homepage';
  if (pathname.startsWith('/category')) return 'category';
  if (pathname.startsWith('/site')) return 'listing';
  return 'other';
}

export function getEffectiveRule(
  config: TrafficDistributionConfig,
  context: { pageType: AllocationPageType; device: AllocationDevice }
): { scope: 'default' | AllocationOverrideKey; entries: NetworkAllocationEntry[]; fallbackNetwork: AllocationNetworkId | 'none' } {
  if (context.pageType !== 'other') {
    const pageOv = config.overrides?.[context.pageType];
    if (pageOv?.enabled) {
      return {
        scope: context.pageType,
        entries: normalizeAllocationEntries(pageOv.entries, { partialAsZero: true }),
        fallbackNetwork: pageOv.fallbackNetwork ?? config.fallbackNetwork,
      };
    }
  }

  const devOv = config.overrides?.[context.device];
  if (devOv?.enabled) {
    return {
      scope: context.device,
      entries: normalizeAllocationEntries(devOv.entries, { partialAsZero: true }),
      fallbackNetwork: devOv.fallbackNetwork ?? config.fallbackNetwork,
    };
  }

  return {
    scope: 'default',
    entries: normalizeAllocationEntries(config.entries, { partialAsZero: true }),
    fallbackNetwork: config.fallbackNetwork,
  };
}

export interface NormalizedShare {
  networkId: AllocationNetworkId;
  configuredWeight: number;
  effectivePct: number; // 0..100
  eligible: boolean;
  priority: number;
  enabled: boolean;
  paused: boolean;
}

export function computeNormalizedShares(
  entries: NetworkAllocationEntry[],
  redistributeDisabled: boolean,
  externalEnabledMap?: Partial<Record<AllocationNetworkId, boolean>>,
  excludeIds: AllocationNetworkId[] = []
): NormalizedShare[] {
  const excluded = new Set(excludeIds);
  const eligible = entries.map(e => {
    const extOk = externalEnabledMap ? externalEnabledMap[e.networkId] !== false : true;
    return e.enabled && !e.paused && extOk && !excluded.has(e.networkId);
  });

  const activeWeightSum = entries.reduce((sum, e, i) => (eligible[i] && e.weight > 0 ? sum + e.weight : sum), 0);

  return entries.map((e, i) => {
    if (!eligible[i] || e.weight <= 0 || activeWeightSum <= 0) {
      return {
        networkId: e.networkId,
        configuredWeight: e.weight,
        effectivePct: 0,
        eligible: eligible[i],
        priority: e.priority,
        enabled: e.enabled,
        paused: e.paused,
      };
    }
    const rawPct = redistributeDisabled ? (e.weight / activeWeightSum) * 100 : Math.min(100, e.weight);
    return {
      networkId: e.networkId,
      configuredWeight: e.weight,
      effectivePct: Math.round(rawPct * 100) / 100,
      eligible: true,
      priority: e.priority,
      enabled: e.enabled,
      paused: e.paused,
    };
  });
}

/** Deterministic FNV-1a hash returning integer in [0, 9999] */
export function hashToBucket(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 10000;
}

export interface NetworkPerformanceInput {
  allocations: number;
  impressions: number;
  clicks: number;
  errors: number;
  fallbacks: number;
  avgLatencyMs?: number;
  reportedRevenueUsd?: number;
  degraded?: boolean;
}

export interface OptimizationResult {
  weights: Partial<Record<AllocationNetworkId, number>>;
  scores: Partial<Record<AllocationNetworkId, number>>;
  reasons: Partial<Record<AllocationNetworkId, string>>;
  summaryReason: string;
  usedPerformanceData: boolean;
}

/**
 * Real performance-based optimizer respecting manual baselines, hybrid blend ratio,
 * per-network min/max bounds, and explicit manual overrides. Zero fake data: networks
 * below minSampleSize stay at baseline with a transparent explanation.
 */
export function computeOptimizedAllocation(
  config: TrafficDistributionConfig,
  metrics: Partial<Record<AllocationNetworkId, NetworkPerformanceInput>>,
  externalEnabledMap?: Partial<Record<AllocationNetworkId, boolean>>
): OptimizationResult {
  const entries = normalizeAllocationEntries(config.entries);
  const strategy = config.routingStrategy;
  const opt = config.optimization;
  const minSample = opt.minSampleSize || 30;
  const blend = clamp((opt.hybridBlendRatio ?? 50) / 100, 0, 1);

  const weights: Partial<Record<AllocationNetworkId, number>> = {};
  const scores: Partial<Record<AllocationNetworkId, number>> = {};
  const reasons: Partial<Record<AllocationNetworkId, string>> = {};

  const eligibleEntries = entries.filter(
    e => e.enabled && !e.paused && (externalEnabledMap ? externalEnabledMap[e.networkId] !== false : true)
  );

  if (strategy === 'manual' || !opt.enabled || opt.paused || eligibleEntries.length === 0) {
    for (const e of entries) {
      weights[e.networkId] = e.weight;
      reasons[e.networkId] =
        strategy === 'manual'
          ? 'Manual mode (using admin baseline).'
          : opt.paused
          ? 'Auto optimization paused.'
          : 'Auto optimization disabled.';
    }
    return {
      weights,
      scores,
      reasons,
      summaryReason:
        strategy === 'manual'
          ? 'Manual allocation active.'
          : opt.paused
          ? 'Auto optimization is paused — baseline preserved.'
          : 'Auto optimization is off — baseline preserved.',
      usedPerformanceData: false,
    };
  }

  // Separate pinned manual overrides vs optimizable networks
  let lockedSum = 0;
  const unlocked: NetworkAllocationEntry[] = [];
  for (const e of eligibleEntries) {
    if (typeof e.manualOverrideWeight === 'number') {
      weights[e.networkId] = clamp(e.manualOverrideWeight, 0, 100);
      lockedSum += weights[e.networkId]!;
      reasons[e.networkId] = `Pinned by manual override (${weights[e.networkId]}%).`;
    } else {
      unlocked.push(e);
    }
  }
  for (const e of entries) {
    if (!eligibleEntries.some(x => x.networkId === e.networkId)) {
      weights[e.networkId] = 0;
      reasons[e.networkId] = e.paused ? 'Paused.' : 'Disabled.';
    }
  }

  const budget = Math.max(0, 100 - lockedSum);
  const rawScoreMap = new Map<AllocationNetworkId, number>();
  let anyDataUsed = false;

  // Check if any unlocked network has real reported revenue for RPM scoring
  const maxRpm = Math.max(
    0,
    ...unlocked.map(e => {
      const m = metrics[e.networkId];
      const rev = config.manualRevenueUsd?.[e.networkId] ?? m?.reportedRevenueUsd ?? 0;
      return m && m.impressions > 0 && rev > 0 ? (rev / m.impressions) * 1000 : 0;
    })
  );

  for (const e of unlocked) {
    const m = metrics[e.networkId] || { allocations: 0, impressions: 0, clicks: 0, errors: 0, fallbacks: 0 };
    const sample = Math.max(m.allocations, m.impressions + m.errors);
    const rev = config.manualRevenueUsd?.[e.networkId] ?? m.reportedRevenueUsd ?? 0;

    if (m.degraded) {
      rawScoreMap.set(e.networkId, 0.05);
      scores[e.networkId] = 5;
      reasons[e.networkId] = 'Temporarily degraded (circuit breaker cooldown) — minimized.';
      anyDataUsed = true;
      continue;
    }

    if (sample < minSample) {
      // Insufficient real sample — hold proportional baseline
      rawScoreMap.set(e.networkId, Math.max(0.01, e.weight / 100));
      scores[e.networkId] = Math.round(e.weight);
      reasons[e.networkId] = `Held near baseline (sample ${sample} < min ${minSample}).`;
      continue;
    }

    anyDataUsed = true;
    const fillRate = m.impressions / Math.max(1, sample); // 0..1
    const availability = 1 - m.errors / Math.max(1, m.impressions + m.errors); // 0..1
    const ctr = m.impressions > 0 ? (m.clicks / m.impressions) * 100 : 0;
    const ctrNorm = clamp(ctr / 5, 0, 1);
    const speedNorm =
      m.avgLatencyMs && m.avgLatencyMs > 0
        ? clamp(1 - (m.avgLatencyMs - 250) / 3750, 0.15, 1)
        : 0.6;
    const rpm = m.impressions > 0 && rev > 0 ? (rev / m.impressions) * 1000 : 0;
    const rpmNorm = maxRpm > 0 ? rpm / maxRpm : null;

    // Composite performance score (0.05 .. 1.0)
    const composite =
      rpmNorm !== null
        ? 0.4 * rpmNorm + 0.25 * fillRate + 0.15 * availability + 0.1 * speedNorm + 0.1 * ctrNorm
        : 0.4 * fillRate + 0.25 * availability + 0.2 * speedNorm + 0.15 * ctrNorm;

    const finalScore = clamp(composite, 0.05, 1);
    rawScoreMap.set(e.networkId, finalScore);
    scores[e.networkId] = Math.round(finalScore * 100);

    const parts: string[] = [
      `fill ${Math.round(fillRate * 100)}%`,
      `avail ${Math.round(availability * 100)}%`,
    ];
    if (m.avgLatencyMs && m.avgLatencyMs > 0) parts.push(`${Math.round(m.avgLatencyMs)}ms`);
    if (rpm > 0) parts.push(`RPM $${rpm.toFixed(2)}`);
    else if (ctr > 0) parts.push(`CTR ${ctr.toFixed(2)}%`);
    reasons[e.networkId] = `Score ${Math.round(finalScore * 100)} (${parts.join(', ')})`;
  }

  // Convert scores to weights (Automatic vs Hybrid blend), then apply min/max water-fill
  if (unlocked.length > 0) {
    const scoreSum = unlocked.reduce((s, e) => s + (rawScoreMap.get(e.networkId) || 0.01), 0);
    const baseSum = unlocked.reduce((s, e) => s + Math.max(0, e.weight), 0) || unlocked.length;

    const desired = new Map<AllocationNetworkId, number>();
    for (const e of unlocked) {
      const autoPct = ((rawScoreMap.get(e.networkId) || 0.01) / scoreSum) * budget;
      const basePct = ((baseSum > 0 && e.weight > 0 ? e.weight : 1) / (baseSum > 0 ? baseSum : unlocked.length)) * budget;
      const blended = strategy === 'automatic' ? autoPct : basePct * (1 - blend) + autoPct * blend;
      desired.set(e.networkId, blended);
    }

    // Enforce minWeight / maxWeight bounds cleanly
    const assigned = new Map<AllocationNetworkId, number>();
    const activeSet = new Set(unlocked.map(e => e.networkId));
    let remainingBudget = budget;

    for (let iter = 0; iter < unlocked.length + 2; iter++) {
      if (activeSet.size === 0) break;
      const activeDesiredSum = Array.from(activeSet).reduce((s, id) => s + (desired.get(id) || 0), 0);
      let clampedAny = false;

      for (const e of unlocked) {
        if (!activeSet.has(e.networkId)) continue;
        const share =
          activeDesiredSum > 0
            ? ((desired.get(e.networkId) || 0) / activeDesiredSum) * remainingBudget
            : remainingBudget / activeSet.size;
        const minW = e.minWeight ?? 0;
        const maxW = e.maxWeight ?? 100;
        if (share < minW) {
          assigned.set(e.networkId, minW);
          remainingBudget = Math.max(0, remainingBudget - minW);
          activeSet.delete(e.networkId);
          clampedAny = true;
        } else if (share > maxW) {
          assigned.set(e.networkId, maxW);
          remainingBudget = Math.max(0, remainingBudget - maxW);
          activeSet.delete(e.networkId);
          clampedAny = true;
        }
      }

      if (!clampedAny) {
        let rem = remainingBudget;
        const arr = Array.from(activeSet);
        arr.forEach((id, idx) => {
          const share =
            activeDesiredSum > 0
              ? ((desired.get(id) || 0) / activeDesiredSum) * remainingBudget
              : remainingBudget / arr.length;
          const rounded = idx === arr.length - 1 ? Math.max(0, Math.round(rem * 100) / 100) : Math.round(share * 100) / 100;
          assigned.set(id, rounded);
          rem -= rounded;
        });
        break;
      }
    }

    for (const e of unlocked) {
      const w = assigned.get(e.networkId) ?? 0;
      const delta = Math.round((w - e.weight) * 10) / 10;
      weights[e.networkId] = Math.round(w * 100) / 100;
      if (delta !== 0 && reasons[e.networkId]) {
        reasons[e.networkId] = `${delta > 0 ? `+${delta}%` : `${delta}%`} · ${reasons[e.networkId]}`;
      }
    }
  }

  return {
    weights,
    scores,
    reasons,
    summaryReason: anyDataUsed
      ? `${strategy === 'automatic' ? 'Automatic' : `Hybrid (${opt.hybridBlendRatio}% auto)`} optimization updated shares from live performance metrics.`
      : `Not enough real impressions yet (min sample ${minSample}); baseline allocation maintained.`,
    usedPerformanceData: anyDataUsed,
  };
}

export interface AllocationDecision {
  scope: 'default' | AllocationOverrideKey;
  mode: 'simultaneous' | 'weighted_split';
  strategy: RoutingStrategy;
  selected: AllocationNetworkId | null;
  usedFallback: boolean;
  fallbackChain: AllocationNetworkId[];
  bucket: number;
  shares: NormalizedShare[];
  timeouts: Partial<Record<AllocationNetworkId, number>>;
}

export function allocateNetwork(
  config: TrafficDistributionConfig,
  context: {
    pageType: AllocationPageType;
    device: AllocationDevice;
    seed: string;
    externalEnabledMap?: Partial<Record<AllocationNetworkId, boolean>>;
    exclude?: AllocationNetworkId[];
    metrics?: Partial<Record<AllocationNetworkId, NetworkPerformanceInput>>;
  }
): AllocationDecision {
  const rule = getEffectiveRule(config, context);
  const excludeIds = context.exclude || [];
  const excludedSet = new Set(excludeIds);

  // Apply real-time optimization weights when strategy is automatic/hybrid and enabled & not paused
  let activeEntries = rule.entries;
  if (
    context.metrics &&
    config.routingStrategy !== 'manual' &&
    config.optimization.enabled &&
    !config.optimization.paused
  ) {
    const optRes = computeOptimizedAllocation(
      { ...config, entries: rule.entries },
      context.metrics,
      context.externalEnabledMap
    );
    activeEntries = rule.entries.map(e => ({
      ...e,
      weight: optRes.weights[e.networkId] ?? e.weight,
    }));
  }

  const shares = computeNormalizedShares(activeEntries, config.redistributeDisabled, context.externalEnabledMap, excludeIds);
  const bucket = hashToBucket(context.seed);
  const roll = (bucket / 10000) * 100;

  const eligibleShares = shares
    .filter(s => s.eligible && s.effectivePct > 0)
    .sort((a, b) => b.priority - a.priority);

  let selected: AllocationNetworkId | null = null;
  let usedFallback = false;

  if (eligibleShares.length > 0) {
    let cursor = 0;
    for (const s of eligibleShares) {
      cursor += s.effectivePct;
      if (roll < cursor) {
        selected = s.networkId;
        break;
      }
    }
    if (!selected && config.redistributeDisabled) {
      selected = eligibleShares[eligibleShares.length - 1].networkId;
    }
  }

  const isCandidateAllowed = (id: AllocationNetworkId | 'none' | undefined): id is AllocationNetworkId => {
    if (!id || id === 'none' || excludedSet.has(id)) return false;
    const entry = activeEntries.find(e => e.networkId === id);
    if (!entry || !entry.enabled || entry.paused) return false;
    if (context.externalEnabledMap && context.externalEnabledMap[id] === false) return false;
    return true;
  };

  if (!selected) {
    if (isCandidateAllowed(rule.fallbackNetwork)) {
      selected = rule.fallbackNetwork;
      usedFallback = true;
    } else if (isCandidateAllowed(config.fallbackNetwork)) {
      selected = config.fallbackNetwork;
      usedFallback = true;
    } else {
      const nextBest = activeEntries
        .filter(e => e.enabled && !e.paused && !excludedSet.has(e.networkId) && (context.externalEnabledMap ? context.externalEnabledMap[e.networkId] !== false : true))
        .sort((a, b) => b.priority - a.priority)[0];
      if (nextBest) {
        selected = nextBest.networkId;
        usedFallback = true;
      }
    }
  }

  const fallbackChain: AllocationNetworkId[] = [];
  if (isCandidateAllowed(rule.fallbackNetwork) && rule.fallbackNetwork !== selected) {
    fallbackChain.push(rule.fallbackNetwork);
  }
  if (isCandidateAllowed(config.fallbackNetwork) && config.fallbackNetwork !== selected && !fallbackChain.includes(config.fallbackNetwork)) {
    fallbackChain.push(config.fallbackNetwork);
  }
  for (const e of [...activeEntries].sort((a, b) => b.priority - a.priority)) {
    if (
      e.networkId !== selected &&
      !fallbackChain.includes(e.networkId) &&
      e.enabled &&
      !e.paused &&
      !excludedSet.has(e.networkId) &&
      (context.externalEnabledMap ? context.externalEnabledMap[e.networkId] !== false : true)
    ) {
      fallbackChain.push(e.networkId);
    }
  }

  const timeouts: Partial<Record<AllocationNetworkId, number>> = {};
  for (const e of activeEntries) {
    timeouts[e.networkId] = e.timeoutMs ?? 4500;
  }

  return {
    scope: rule.scope,
    mode: config.mode,
    strategy: config.routingStrategy,
    selected,
    usedFallback,
    fallbackChain,
    bucket,
    shares,
    timeouts,
  };
}
