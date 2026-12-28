'use client';

import React, { useId, useState } from 'react';

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export function TrendAreaChart({
  data,
  primaryLabel,
  secondaryLabel,
  primaryColor = '#8b5cf6',
  secondaryColor = '#06b6d4',
  height = 220,
  emptyMessage = 'No data available for this period yet.',
}: {
  data: ChartPoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
  emptyMessage?: string;
}) {
  const gradId = useId();
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const hasValues = data.some(d => d.value > 0 || (d.secondary ?? 0) > 0);
  if (data.length === 0 || !hasValues) {
    return (
      <div
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 12,
          border: '1px dashed var(--ash-border)',
          background: 'var(--ash-surface-2)',
          color: 'var(--ash-muted)',
          fontSize: 12.5,
          textAlign: 'center',
          padding: 20,
        }}
      >
        {emptyMessage}
      </div>
    );
  }

  const width = 680;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const maxVal = Math.max(1, ...data.map(d => Math.max(d.value, d.secondary ?? 0)));

  const toX = (i: number) =>
    data.length <= 1 ? padL + innerW / 2 : padL + (i / (data.length - 1)) * innerW;
  const toY = (v: number) => padT + innerH - (v / maxVal) * innerH;

  const line = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(d.value).toFixed(1)}`)
    .join(' ');
  const area = `${line} L ${toX(data.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${toX(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

  const secLine = secondaryLabel
    ? data
        .map(
          (d, i) =>
            `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(d.secondary ?? 0).toFixed(1)}`
        )
        .join(' ')
    : null;

  const active = hoverIdx !== null ? data[hoverIdx] : null;
  const step = Math.max(1, Math.ceil(data.length / 6));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          fontSize: 11.5,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ash-text-2)' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: primaryColor }} />
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ash-text-2)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: secondaryColor }} />
              {secondaryLabel}
            </span>
          )}
        </div>
        {active ? (
          <span
            style={{
              fontFamily: 'var(--ash-mono)',
              fontSize: 11,
              padding: '2px 8px',
              borderRadius: 6,
              background: 'var(--ash-surface-2)',
              border: '1px solid var(--ash-border-strong)',
              color: 'var(--ash-text)',
            }}
          >
            {active.label} · {primaryLabel}: {active.value}
            {secondaryLabel ? ` · ${secondaryLabel}: ${active.secondary ?? 0}` : ''}
          </span>
        ) : (
          <span style={{ fontSize: 11, color: 'var(--ash-muted)' }}>Hover chart to inspect</span>
        )}
      </div>

      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', minWidth: 320, height: 'auto', display: 'block' }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={primaryColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={primaryColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map(t => {
            const y = padT + innerH - t * innerH;
            return (
              <g key={t}>
                <line
                  x1={padL}
                  x2={width - padR}
                  y1={y}
                  y2={y}
                  stroke="var(--ash-border)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="var(--ash-muted)"
                  fontSize="10"
                >
                  {Math.round(maxVal * t)}
                </text>
              </g>
            );
          })}

          <path d={area} fill={`url(#${gradId})`} />
          <path
            d={line}
            fill="none"
            stroke={primaryColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {secLine && (
            <path
              d={secLine}
              fill="none"
              stroke={secondaryColor}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {data.map((d, i) => {
            const x = toX(i);
            const hitW = Math.max(16, innerW / Math.max(data.length, 1));
            const isActive = hoverIdx === i;
            return (
              <g
                key={`${d.label}-${i}`}
                onMouseEnter={() => setHoverIdx(i)}
                onMouseLeave={() => setHoverIdx(null)}
              >
                <rect x={x - hitW / 2} y={0} width={hitW} height={height} fill="transparent" />
                {isActive && (
                  <>
                    <line
                      x1={x}
                      x2={x}
                      y1={padT}
                      y2={padT + innerH}
                      stroke="var(--ash-border-strong)"
                    />
                    <circle cx={x} cy={toY(d.value)} r="4.2" fill={primaryColor} stroke="var(--ash-surface)" strokeWidth="2" />
                    {secondaryLabel && (
                      <circle cx={x} cy={toY(d.secondary ?? 0)} r="3.8" fill={secondaryColor} stroke="var(--ash-surface)" strokeWidth="2" />
                    )}
                  </>
                )}
                {i % step === 0 && (
                  <text
                    x={x}
                    y={height - 6}
                    textAnchor="middle"
                    fill="var(--ash-muted)"
                    fontSize="10"
                  >
                    {d.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export function CategoryBarList({
  items,
  onSelect,
  emptyMessage = 'No category data available yet.',
}: {
  items: { label: string; value: number; secondary?: string; color?: string }[];
  onSelect?: (label: string) => void;
  emptyMessage?: string;
}) {
  if (items.length === 0) {
    return (
      <div style={{ padding: '28px 12px', textAlign: 'center', fontSize: 12.5, color: 'var(--ash-muted)' }}>
        {emptyMessage}
      </div>
    );
  }
  const max = Math.max(1, ...items.map(i => i.value));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {items.map(item => (
        <div
          key={item.label}
          onClick={() => onSelect?.(item.label)}
          style={{
            cursor: onSelect ? 'pointer' : 'default',
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: 12.5 }}>
            <span style={{ fontWeight: 600, color: 'var(--ash-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.label}
            </span>
            <span style={{ fontFamily: 'var(--ash-mono)', fontSize: 11.5, color: 'var(--ash-muted)', flexShrink: 0 }}>
              {item.value}
              {item.secondary ? ` · ${item.secondary}` : ''}
            </span>
          </div>
          <div
            style={{
              height: 6,
              width: '100%',
              borderRadius: 999,
              background: 'var(--ash-surface-2)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.max(4, (item.value / max) * 100)}%`,
                borderRadius: 999,
                background: item.color || 'linear-gradient(90deg, #7c3aed, #38bdf8)',
                transition: 'width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MiniSparkline({
  values,
  color = '#8b5cf6',
}: {
  values: number[];
  color?: string;
}) {
  if (values.length < 2 || values.every(v => v === 0)) return null;
  const w = 72;
  const h = 24;
  const max = Math.max(1, ...values);
  const path = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - 3 - (v / max) * (h - 6);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ overflow: 'visible' }}>
      <path d={path} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
    </svg>
  );
}
