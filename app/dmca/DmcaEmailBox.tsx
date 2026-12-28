'use client';

import { useState } from 'react';

interface Props {
  email: string;
}

export default function DmcaEmailBox({ email }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for browsers with strict clipboard permissions
      const textArea = document.createElement('textarea');
      textArea.value = email;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3.5 max-w-lg mx-auto w-full">
      {/* Interactive Display Pill */}
      <div className="w-full flex items-center justify-between gap-3 p-2 pl-4 rounded-2xl bg-black/55 border border-white/15 shadow-[inset_0_2px_6px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="text-zinc-400 text-sm">✉️</span>
          <span className="font-mono text-xs sm:text-sm text-zinc-100 font-bold truncate select-all">
            {email}
          </span>
        </div>
        <button
          onClick={handleCopy}
          type="button"
          className="matte-btn-3d px-3.5 py-2 rounded-xl text-xs font-headline font-bold text-white shrink-0 flex items-center gap-1.5 border border-white/20 hover:border-white/40 cursor-pointer transition-all"
          title="Click to copy email address"
        >
          <span>{copied ? '✓' : '📋'}</span>
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>

      {/* 2 Dedicated Options: Direct Copy vs. Direct Redirect */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
        {/* OPTION 1: 1-Click Copy */}
        <button
          onClick={handleCopy}
          type="button"
          className={`matte-btn-3d py-3.5 px-4 rounded-xl font-headline font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-2 border transition-all cursor-pointer shadow-lg ${
            copied
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-white/20 hover:border-white/35'
          }`}
        >
          <span className="text-sm">{copied ? '✓' : '📋'}</span>
          <span>{copied ? 'Email Copied!' : 'Copy Email Address'}</span>
        </button>

        {/* OPTION 2: Redirect / Open in Default Email Client */}
        <a
          href={`mailto:${email}?subject=DMCA%20Takedown%20Request`}
          className="matte-btn-3d py-3.5 px-4 rounded-xl font-headline font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-2 border border-white/25 hover:border-white/45 transition-all cursor-pointer bg-white/[0.04] shadow-lg"
          title="Open default mail client (Gmail, Outlook, Mail app)"
        >
          <span className="text-sm">↗</span>
          <span>Redirect to Email App</span>
        </a>
      </div>

      {copied && (
        <div className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5 animate-fade-in">
          <span>✓</span>
          <span>Copied to clipboard: {email}</span>
        </div>
      )}
    </div>
  );
}
