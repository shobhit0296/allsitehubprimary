'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  IconAlert,
  IconEye,
  IconEyeOff,
  IconLock,
  IconMoon,
  IconShield,
  IconSun,
} from './AdminIcons';

export default function AdminLoginForm({ panel }: { panel: string }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const router = useRouter();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem('ash_admin_theme');
        if (saved === 'light' || saved === 'dark') setTheme(saved);
      } catch {}
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('ash_admin_theme', next);
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/${panel}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        try {
          localStorage.setItem('ash_is_admin', '1');
        } catch {}
        router.push(`/${panel}`);
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(
          res.status === 429
            ? 'Too many login attempts. Please wait 15 minutes and try again.'
            : (data.error ?? 'Invalid administrator password.')
        );
      }
    } catch {
      setError('Connection error. Please check your network and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-admin-shell="true"
      data-admin-theme={theme}
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle atmospheric radial accents */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '18%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 680,
          height: 460,
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse at center, rgba(124,58,237,0.16) 0%, rgba(6,182,212,0.06) 45%, transparent 72%)'
              : 'radial-gradient(ellipse at center, rgba(124,58,237,0.1) 0%, rgba(56,189,248,0.06) 45%, transparent 72%)',
          pointerEvents: 'none',
        }}
      />

      <button
        type="button"
        onClick={toggleTheme}
        className="ash-btn ash-btn-icon"
        aria-label="Toggle theme"
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        style={{ position: 'absolute', top: 20, right: 20, zIndex: 2 }}
      >
        {theme === 'dark' ? <IconSun size={16} /> : <IconMoon size={16} />}
      </button>

      <div
        className="ash-card ash-modal-panel"
        style={{
          width: '100%',
          maxWidth: 420,
          padding: '36px 32px',
          position: 'relative',
          zIndex: 1,
          boxShadow: 'var(--ash-shadow-lg)',
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(124, 58, 237, 0.35)',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icon.png?v=20261020"
              alt="AllSiteHub"
              width={26}
              height={26}
              style={{ width: 26, height: 26, objectFit: 'contain' }}
            />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.03em', color: 'var(--ash-text)' }}>
              AllSiteHub
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ash-accent-text)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Admin Console
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--ash-text)', letterSpacing: '-0.03em', margin: 0 }}>
          Sign in to your workspace
        </h1>
        <p style={{ color: 'var(--ash-muted)', fontSize: 13, marginTop: 6, marginBottom: 24, lineHeight: 1.5 }}>
          Protected directory control center. Enter your administrator password to continue.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label
              htmlFor="ash-admin-password"
              style={{
                display: 'block',
                fontSize: 11.5,
                fontWeight: 600,
                color: 'var(--ash-text-2)',
                marginBottom: 7,
              }}
            >
              Administrator Password
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span
                style={{
                  position: 'absolute',
                  left: 12,
                  color: 'var(--ash-muted)',
                  display: 'flex',
                  pointerEvents: 'none',
                }}
              >
                <IconLock size={15} />
              </span>
              <input
                id="ash-admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                autoFocus
                autoComplete="current-password"
                className="ash-input"
                style={{
                  paddingLeft: 38,
                  paddingRight: 42,
                  paddingTop: 11,
                  paddingBottom: 11,
                  letterSpacing: showPassword ? 'normal' : '0.08em',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: 10,
                  background: 'none',
                  border: 'none',
                  color: 'var(--ash-muted)',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                }}
              >
                {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                background: 'var(--ash-rose-soft)',
                border: '1px solid rgba(244,63,94,0.32)',
                borderRadius: 10,
                padding: '10px 12px',
                color: 'var(--ash-rose-text)',
                fontSize: 12.5,
                lineHeight: 1.45,
              }}
            >
              <IconAlert size={15} style={{ marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="ash-btn ash-btn-primary"
            style={{ width: '100%', padding: '11px 16px', fontSize: 13.5 }}
          >
            <IconShield size={16} />
            {loading ? 'Verifying session...' : 'Sign in to Control Panel'}
          </button>
        </form>

        <div
          style={{
            marginTop: 24,
            paddingTop: 16,
            borderTop: '1px solid var(--ash-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 12,
            color: 'var(--ash-muted)',
          }}
        >
          <span>Rate-limited &amp; encrypted session</span>
          <Link href="/" style={{ color: 'var(--ash-accent-text)', textDecoration: 'none', fontWeight: 600 }}>
            ← Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
