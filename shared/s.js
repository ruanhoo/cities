// Sends one small, invisible ping per page view to the site's own log. No UI, no cookies, no console output.
(() => {
  try {
    const END = 'https://cities-log.ruanhoo.workers.dev';
    if (END.indexOf('https://') !== 0 || location.protocol !== 'https:' || window.top !== window) return;
    let v = '';
    try { v = localStorage.getItem('_v') || ''; if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('_v', v); } } catch (e) { /* ignore */ }
    const d = JSON.stringify({
      p: location.pathname, q: location.search, r: document.referrer, l: navigator.language,
      s: `${screen.width}x${screen.height}@${window.devicePixelRatio || 1}`,
      z: (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || '', v,
    });
    const b = new Blob([d], { type: 'text/plain' });
    if (!(navigator.sendBeacon && navigator.sendBeacon(END, b))) fetch(END, { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }).catch(() => {});
  } catch (e) { /* stay silent */ }
})();
