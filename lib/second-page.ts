// Only a completed same-tab link navigation can consume this intent.
export function trackPageIntent() {
  let target = '';
  const click = (event: MouseEvent) => {
    target = '';
    if (!event.isTrusted || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download') ||
        (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (url.origin === location.origin && url.pathname !== location.pathname) target = url.pathname;
  };
  const reset = () => { target = ''; };
  document.addEventListener('click', click, true);
  window.addEventListener('popstate', reset);
  window.addEventListener('pagehide', reset);
  return {
    take(path: string) {
      const matched = target === path && document.visibilityState === 'visible';
      reset();
      if (!matched) return false;
      try {
        const key = 'ash_second_page_v1';
        if (sessionStorage.getItem(key)) return false;
        sessionStorage.setItem(key, '1');
        return true;
      } catch {
        return false;
      }
    },
    dispose() {
      document.removeEventListener('click', click, true);
      window.removeEventListener('popstate', reset);
      window.removeEventListener('pagehide', reset);
    },
  };
}
