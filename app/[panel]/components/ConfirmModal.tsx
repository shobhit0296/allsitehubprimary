'use client';

import React, { useEffect } from 'react';
import { IconAlert, IconX } from './AdminIcons';

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  busy = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 400,
        background: 'var(--ash-overlay)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={e => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div
        className="ash-modal-panel ash-card"
        style={{
          width: '100%',
          maxWidth: 420,
          boxShadow: 'var(--ash-shadow-lg)',
          overflow: 'hidden',
        }}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="ash-confirm-title"
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid var(--ash-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: tone === 'danger' ? 'var(--ash-rose-soft)' : 'var(--ash-accent-soft)',
                color: tone === 'danger' ? 'var(--ash-rose-text)' : 'var(--ash-accent-text)',
              }}
            >
              <IconAlert size={16} />
            </div>
            <h3 id="ash-confirm-title" style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--ash-text)' }}>
              {title}
            </h3>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="ash-btn ash-btn-icon"
            aria-label="Close dialog"
            style={{ border: 'none', background: 'transparent' }}
          >
            <IconX size={16} />
          </button>
        </div>

        <div style={{ padding: '18px 20px', fontSize: 13, lineHeight: 1.55, color: 'var(--ash-text-2)' }}>
          {message}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            padding: '14px 20px',
            borderTop: '1px solid var(--ash-border)',
            background: 'var(--ash-surface-2)',
          }}
        >
          <button type="button" disabled={busy} onClick={onClose} className="ash-btn">
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`ash-btn ${tone === 'danger' ? 'ash-btn-danger' : 'ash-btn-primary'}`}
            style={
              tone === 'danger'
                ? { background: '#e11d48', borderColor: '#f43f5e', color: '#fff' }
                : undefined
            }
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
