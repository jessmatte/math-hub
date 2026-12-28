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
    }
    return clean;
  }

  function clearEmail() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }

  function showStudentModal() {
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
            <strong>Tips (Chromebook):</strong> Klicka på din profilbild uppe till höger i Google → <em>Hantera ditt Google-konto</em> → <em>Personlig info</em> för att kunna markera och kopiera din mejladress.
          </p>
          <input id="pt-email-input" type="text" placeholder="fornamn.efternamn@skola.se
