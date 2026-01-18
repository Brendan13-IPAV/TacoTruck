// tt-logger.js
(() => {
  const KEY = 'tt_logs';
  const META_KEY = 'tt_meta';

// // Use the global config if it exists, otherwise fallback to empty
// const SHEET_URL = (typeof TACO_CONFIG !== 'undefined') ? TACO_CONFIG.SCRIPT_URL : '';

  function postToSheet(ev) {
    // FIX: Look up the URL right NOW, instead of at the top of the file.
    // This ensures config.js has time to load.
    const url = (typeof TACO_CONFIG !== 'undefined') ? (TACO_CONFIG.LOG_URL || TACO_CONFIG.SCRIPT_URL) : '';

    // If no URL found, stop.
    if (!url || /REPLACE_WITH_YOURS/.test(url)) return;

    try {
      const payload = JSON.stringify(ev);

      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'text/plain' });
        navigator.sendBeacon(url, blob); // Use local 'url' variable
        return;
      }

      fetch(url, { // Use local 'url' variable
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' }, 
        body: payload,
        mode: 'no-cors',
        keepalive: true
      });
    } catch (_) {
      // swallow errors
    }
  }

  // --- (Rest of your original code remains unchanged below) ---
  function get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } }
  function set(v) { localStorage.setItem(KEY, JSON.stringify(v)); }
  function now() { return new Date().toISOString(); }
  function getMeta() { try { return JSON.parse(localStorage.getItem(META_KEY) || '{}'); } catch { return {}; } }

  const state = get();
  if (!state.session_id) state.session_id = 'tt_' + Math.random().toString(36).slice(2,10);
  if (!state.started_at) state.started_at = now();
  if (!Array.isArray(state.events)) state.events = [];
  set(state);

  window.TTLOG = {
    push(type, data = {}) {
      const s = get();
      const meta = getMeta();
      const ev = {
        type, 
        ts: now(),
        ...meta,
        ...data,
        session_id: s.session_id
      };

      s.events.push(ev);
      set(s);

      // Send to Google Sheets
      postToSheet(ev);
    },

    exportCSV() {
      const s = get();
      const header = 'session_id,ts,type,disc,detail';
      const body = s.events.map(e => {
        const detail = JSON.stringify(e).replace(/"/g,'""');
        return [e.session_id, e.ts, e.type, (e.disc ?? ''), detail].join(',');
      }).join('\n');
      const csv = header + '\n' + body;
      const blob = new Blob([csv], { type: 'text/csv' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `tt_logs_${new Date().toISOString().replace(/[:.]/g,'-')}.csv`;
      a.click();
    }
  };

  window.addEventListener('message', (e) => {
    if (!e?.data || typeof e.data !== 'object') return;
    if (e.data.type) window.TTLOG.push(e.data.type, e.data);
  });

  const params = new URLSearchParams(location.search);
  if (params.get('export') === 'csv') window.TTLOG.exportCSV();

  window.TTLOG.push('page_view', { path: location.pathname + location.search });
  window.TTLOG.push('env', { ua: navigator.userAgent });

})();
