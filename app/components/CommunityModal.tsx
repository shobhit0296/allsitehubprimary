'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { usePublicConfig } from './PublicConfigProvider';

const DEFAULT_DISCORD = 'https://discord.gg/XCdUpWyxG';
const DEFAULT_TELEGRAM = 'https://t.me/+gWOCVAqtcXxkZDk9';
const DEFAULT_REDDIT =
  'https://www.reddit.com/user/allsitehub/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button';
const DEFAULT_DISCORD_HELP = 'https://discord.com/users/1489691541126774857';

const STORAGE_KEY = 'ash_community_popup_closed';

/**
 * Programmatic helper to trigger the Community Modal from anywhere
 */
export function openCommunityModal() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('open-community-modal'));
  }
}

export default function CommunityModal() {
  const [isOpen, setIsOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [surface, setSurface] = useState<HTMLElement | null>(null);
  const pathname = usePathname();
  const isDonationRoute =
    pathname === '/donate' ||
    pathname?.startsWith('/donate') ||
    pathname === '/support' ||
    pathname?.startsWith('/support');
  const { socialLinks: ctxSocial } = usePublicConfig();
  const socialLinks = {
    discord: ctxSocial.discord || DEFAULT_DISCORD,
    telegram: ctxSocial.telegram || DEFAULT_TELEGRAM,
    reddit: ctxSocial.reddit || DEFAULT_REDDIT,
    discordHelp: ctxSocial.discordHelp || DEFAULT_DISCORD_HELP,
  };

  useEffect(() => {
    // 1. Auto-show popup 5s after mount in production if not previously dismissed in this session
    // Never auto-open on /donate or /support routes so payment buttons are never interrupted.
    if (isDonationRoute) return;
    try {
      if (process.env.NODE_ENV === 'development') return; // Don't interrupt local development
      const isDismissed = sessionStorage.getItem(STORAGE_KEY);
      if (!isDismissed) {
        const timer = setTimeout(() => {
          // Do not interrupt typing or reopen after an early manual dismissal.
          if (document.activeElement?.matches('input, textarea, select, [contenteditable]')) return;
          try {
            if (!sessionStorage.getItem(STORAGE_KEY)) setIsOpen(true);
          } catch { /* Private mode can deny storage access. */ }
        }, 5000);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [isDonationRoute]);

  useEffect(() => {
    // 2. Global event listener so buttons across the site can open the modal anytime
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-community-modal', handleOpen);
    return () => window.removeEventListener('open-community-modal', handleOpen);
  }, []);

  useEffect(() => {
    const modal = dialog.current;
    // Keep the page usable if a browser cannot load the embedded document.
    if (!modal || !isOpen || !surface) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    modal.showModal();
    surface.querySelector('button')?.focus({ preventScroll: true });
    return () => {
      modal.close();
      root.style.overflow = previous;
    };
  }, [isOpen, surface]);

  const handleClose = () => {
    setSurface(null);
    setIsOpen(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  if (!isOpen) return null;

  const links = [
    { name: 'Discord Server', detail: 'Chat, requests & updates', icon: <DiscordIcon />, href: socialLinks.discord, color: '#a5adff' },
    { name: 'Telegram Channel', detail: 'Fast domain notifications', icon: <TelegramIcon />, href: socialLinks.telegram, color: '#6fcaff' },
    { name: 'Reddit Community', detail: 'Discussions & feedback', icon: <RedditIcon />, href: socialLinks.reddit, color: '#ff956d' },
    { name: 'Discord Help Desk', detail: 'Payments & verification', icon: '?', href: socialLinks.discordHelp, color: '#62e3bc' },
  ];

  // A separate document keeps native taps inside the popup, including its
  // backdrop. Only the four explicit links should open a new tab.
  return (
    <dialog
      ref={dialog}
      className="community-dialog"
      aria-label="Join Our Community"
      data-no-ad="true"
      onCancel={handleClose}
    >
      <iframe
        title="AllSiteHub community"
        srcDoc={communityDocument}
        onError={handleClose}
        onLoad={event => {
          const doc = event.currentTarget.contentDocument;
          if (doc?.getElementById('community')) setSurface(doc.body);
        }}
      />
      {surface && createPortal(
        <div className="backdrop"
          onKeyDown={event => { if (event.key === 'Escape') handleClose(); }}
          onClick={event => {
            event.stopPropagation();
            if (event.currentTarget === event.target) handleClose();
          }}
        >
          <section aria-labelledby="community-title">
            <header>
              <h2 id="community-title">Join Our Community</h2>
              <button type="button" aria-label="Close modal" onClick={handleClose}>&times;</button>
            </header>
            <p>Get updates, request websites and chat with other members.</p>
            <nav aria-label="Community links">
              {links.map(link => (
                <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer"
                  onClick={() => {
                    // Let the browser follow the link before removing its document.
                    window.setTimeout(handleClose, 0);
                  }}
                >
                  <span aria-hidden="true" style={{ color: link.color }}>{link.icon}</span>
                  <div>{link.name}<small>{link.detail}</small></div>
                  <b aria-hidden="true">&#8599;</b>
                </a>
              ))}
            </nav>
            <button className="later" type="button" onClick={handleClose}>Maybe later</button>
          </section>
        </div>, surface)}
    </dialog>
  );
}

// Static markup only. Configured URLs and labels are rendered by React above.
const communityDocument = `<!doctype html><html lang="en" id="community"><head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}
body{margin:0;font:15px/1.35 system-ui,sans-serif;color:#f5f6ff}
.backdrop{height:100vh;display:grid;grid-template-rows:minmax(0,1fr);place-items:center;overscroll-behavior:contain;
  padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
section{width:min(100%,396px);max-height:100%;overflow:auto;overscroll-behavior:contain;
  padding:12px 16px;border:1px solid #ffffff26;border-radius:22px;background:#11131df5;box-shadow:0 18px 60px #0005}
header,a{display:flex;align-items:center;gap:10px}
header{justify-content:space-between;position:sticky;top:-12px;background:#12141e}
h2{font-size:clamp(17px,5vw,21px);margin:0;letter-spacing:-.5px}
p{font-size:14px;margin:6px 0 16px;color:#bdc3d6}
button,a{color:inherit;cursor:pointer;touch-action:manipulation}
button{border:none;background:#ffffff0c;font:inherit;min-height:44px;border-radius:12px}
header button{flex:none;width:44px;font-size:26px}
nav{border-radius:14px;background:#ffffff06;border:1px solid #ffffff12}
a{padding:10px;text-decoration:none;font-weight:650;font-size:14px}
a+a{border-top:1px solid #ffffff12}
span{display:grid;place-items:center;flex:none;background:#ffffff0a;border-radius:10px;width:34px;height:34px;font-size:20px}
small{display:block;color:#b5bcd0;font-size:12px;font-weight:400;margin-top:2px}
b{margin-left:auto;color:#bcc6de;font-size:17px}
.later{width:100%;margin-top:12px;font-weight:600}
:is(button,a):hover{background:#ffffff10}
:focus-visible{outline:2px solid #b6bcff;outline-offset:-2px}
@media(max-height:440px) and (min-width:560px){
  section{width:min(100%,680px)}nav{display:grid;grid-template-columns:1fr 1fr}
  p{display:none}header{margin-bottom:8px}a+a{border:0}
}
</style></head><body></body></html>`;

function DiscordIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M20.317 4.369a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.249a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.249.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.076.076 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.078.078 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.419 0 1.333-.955 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.419 0 1.333-.946 2.419-2.157 2.419z" />
    </svg>
  );
}

function TelegramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161c-.18.894-1.232 5.344-1.782 7.74-.233 1.014-.607 1.353-.969 1.386-.787.072-1.385-.52-2.148-1.02-.194-.128-1.89-1.225-2.073-1.378-.507-.423-.083-.655.124-.87.054-.057 2.47-2.395 2.518-2.6.006-.026.012-.123-.047-.176s-.138-.035-.198-.021c-.084.02-1.428.908-4.032 2.668-.381.263-.727.391-1.036.384-.34-.007-.996-.192-1.484-.351-.598-.194-1.074-.297-1.033-.626.022-.172.26-.348.716-.53 2.798-1.218 4.664-2.022 5.597-2.411 2.662-1.109 3.216-1.301 3.577-1.307.079-.001.257.018.372.112.097.079.124.186.134.263.01.078.02.257.01.37z" />
    </svg>
  );
}

function RedditIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="shrink-0">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.82 14.15c.036.244.055.492.055.744 0 3.019-3.517 5.47-7.856 5.47-4.34 0-7.857-2.451-7.857-5.47 0-.252.02-.5.055-.744-.542-.246-.92-.79-.92-1.424 0-.86.698-1.558 1.558-1.558.42 0 .8.166 1.08.437 1.062-.766 2.53-1.253 4.16-1.31l.848-3.99a.32.32 0 0 1 .38-.246l2.813.598a1.076 1.076 0 1 1-.086.512l-2.518-.535-.756 3.556c1.61.065 3.056.552 4.11 1.31.28-.27.66-.437 1.08-.437.86 0 1.558.698 1.558 1.558 0 .636-.38 1.183-.926 1.428zM8.16 14.06c-.68 0-1.24-.55-1.24-1.235 0-.686.56-1.246 1.24-1.246.686 0 1.245.56 1.245 1.246 0 .686-.56 1.235-1.245 1.235zm7.68 0c-.68 0-1.24-.55-1.24-1.235 0-.686.56-1.246 1.24-1.246.686 0 1.245.56 1.245 1.246 0 .686-.56 1.235-1.245 1.235zm-6.1 2.02c-.15-.15-.15-.393 0-.543a.386.386 0 0 1 .543 0c.686.686 2.033.75 2.42.75.386 0 1.75-.064 2.42-.75a.386.386 0 0 1 .543 0c.15.15.15.393 0 .543-.75.75-2.11.943-2.963.943-.85 0-2.21-.193-2.963-.943z" />
    </svg>
  );
}
