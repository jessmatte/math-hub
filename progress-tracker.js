const ProgressTracker = (() => {
  const SCRIPT_URL = 'https://script.google.com/a/macros/educ.goteborg.se/s/AKfycbxLPKEP2G-6gdXhRB34oHdt402QJAdkE-v6zAaVXWamuqLZmjxHdU9bNpdpSr7bIUNgpQ/exec';
  const STORAGE_KEY = 'mathHubStudentEmail';

  function getEmail() {
    try {
      return (localStorage.getItem(STORAGE_KEY) || '').trim().toLowerCase();
    } catch {
      return '';
    }
  }

  function setEmail(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (clean) {
      localStorage.setItem(STORAGE_KEY, clean);
      renderEmailBadge();
    }
    return clean;
  }

  function clearEmail() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      renderEmailBadge();
    } catch {
      // ignore storage errors
    }
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function renderEmailBadge() {
    const email = getEmail();
    let badge = document.getElementById('pt-email-badge');

    if (!email) {
      if (badge) badge.remove();
      return;
    }

    if (!badge) {
      badge = document.createElement('button');
      badge.id = 'pt-email-badge';
      badge.type = 'button';
      badge.title = 'Klicka för att byta mejladress';
      badge.style.cssText = [
        'position:fixed', 'bottom:10px', 'left:10px', 'z-index:99990',
        'background:rgba(15,23,42,0.75)', 'color:#fff',
        'border:none', 'border-radius:999px', 'padding:5px 10px',
        'font-size:11px', 'font-family:system-ui,-apple-system,sans-serif',
        'cursor:pointer', 'opacity:0.75', 'transition:opacity 0.2s'
      ].join(';');
      badge.addEventListener('mouseenter', () => { badge.style.opacity = '1'; });
      badge.addEventListener('mouseleave', () => { badge.style.opacity = '0.75'; });
      badge.addEventListener('click', async () => {
        const updated = await showStudentModal(getEmail());
        if (updated) setEmail(updated);
      });
      document.body.appendChild(badge);
    }

    badge.textContent = `👤 ${email} · Byt`;
  }

  function showStudentModal(initialValue = '') {
    return new Promise((resolve) => {
      const existing = document.getElementById('pt-modal-overlay');
      if (existing) existing.remove();

      const overlay = document.createElement('div');
      overlay.id = 'pt-modal-overlay';
      overlay.style.cssText = [
        'position:fixed', 'inset:0', 'z-index:99999',
        'background:rgba(15,23,42,0.65)', 'backdrop-filter:blur(4px)',
        'display:flex', 'align-items:center', 'justify-content:center',
        'padding:16px', 'font-family:system-ui,-apple-system,sans-serif'
      ].join(';');

      overlay.innerHTML = `
        <div style="background:#fff;color:#0f172a;border-radius:16px;max-width:420px;width:100%;padding:24px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.2);">
          <h2 style="margin:0 0 8px;font-size:18px;font-weight:700;">Spara dina framsteg</h2>
          <p style="margin:0 0 12px;font-size:14px;color:#475569;line-height:1.45;">
            Skriv eller klistra in din skolmejladress.
          </p>
          <p style="margin:0 0 14px;font-size:12px;color:#64748b;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;line-height:1.45;">
            <strong>Tips (Chromebook):</strong> Klicka på din profilbild uppe till höger i Google → <em>Hantera ditt Google-konto</em> → <em>Personlig info</em> för att kopiera din mejladress. <em>(@ skrivs med Alt Gr + 2)</em>
          </p>
          <input id="pt-email-input" type="text" placeholder="fornamn.efternamn@skola.se" autocomplete="email"
            style="width:100%;box-sizing:border-box;padding:10px 12px;font-size:15px;border:2px solid #cbd5e1;border-radius:10px;outline:none;margin-bottom:6px;" />
          <p id="pt-email-error" style="display:none;margin:0 0 10px;font-size:12px;color:#dc2626;font-weight:600;"></p>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;">
            <button id="pt-cancel-btn" type="button"
              style="padding:9px 14px;font-size:14px;font-weight:600;border-radius:10px;border:1px solid #cbd5e1;background:#fff;color:#334155;cursor:pointer;">
              Avbryt
            </button>
            <button id="pt-save-btn" type="button"
              style="padding:9px 18px;font-size:14px;font-weight:600;border-radius:10px;border:none;background:#4f46e5;color:#fff;cursor:pointer;">
              Spara
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);
      const input = document.getElementById('pt-email-input');
      const errorEl = document.getElementById('pt-email-error');
      const saveBtn = document.getElementById('pt-save-btn');
      const cancelBtn = document.getElementById('pt-cancel-btn');

      if (initialValue) input.value = initialValue;

      function trySave() {
        const val = input.value.trim().toLowerCase();
        if (!isValidEmail(val)) {
          errorEl.textContent = 'Kontrollera mejladressen (t.ex. namn@educ.goteborg.se).';
          errorEl.style.display = 'block';
          input.style.borderColor = '#dc2626';
          input.focus();
          return;
        }
        overlay.remove();
        resolve(val);
      }

      input.addEventListener('input', () => {
        errorEl.style.display = 'none';
        input.style.borderColor = '#cbd5e1';
      });
      saveBtn.addEventListener('click', trySave);
      cancelBtn.addEventListener('click', () => {
        overlay.remove();
        resolve(null);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') trySave();
      });
      setTimeout(() => input.focus(), 50);
    });
  }

  async function ensureEmail() {
    let email = getEmail();
    if (!email) {
      const input = await showStudentModal();
      if (input) {
        email = setEmail(input);
      }
    }
    return email;
  }

  async function load(appId = '') {
    const email = getEmail();
    if (!email) return appId ? { phase: 0, attempts: 0, totalPhases: 0 } : {};

    const params = new URLSearchParams({ email });
    if (appId) params.set('app', appId);

    try {
      const res = await fetch(`${SCRIPT_URL}?${params.toString()}`);
      const data = await res.json();
      if (!data.ok) {
        console.warn('ProgressTracker.load error:', data.error);
        return appId ? { phase: 0, attempts: 0, totalPhases: 0 } : {};
      }
      return data.progress || (appId ? { phase: 0, attempts: 0, totalPhases: 0 } : {});
    } catch (err) {
      console.warn('ProgressTracker.load network error:', err);
      return appId ? { phase: 0, attempts: 0, totalPhases: 0 } : {};
    }
  }

  async function save(appId, phase, options = {}) {
    const email = await ensureEmail();
    if (!email || !appId) return null;

    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          email,
          app: appId,
          phase: Number(phase) || 0,
          totalPhases: Number(options.totalPhases) || 0,
          reset: Boolean(options.reset)
        })
      });
      return await res.json();
    } catch (err) {
      console.warn('ProgressTracker.save network error:', err);
      return null;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderEmailBadge);
  } else {
    renderEmailBadge();
  }

  return {
    getEmail,
    setEmail,
    clearEmail,
    ensureEmail,
    load,
    save
  };
})();
