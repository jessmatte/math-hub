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

  function ensureEmail() {
    let email = getEmail();
    if (!email) {
      const input = window.prompt('Skriv eller klistra in din skolmejladress för att spara dina framsteg.\n\n' +
  'Tips (Chromebook): Klicka på din profilbild uppe till höger i Chrome (eller på klockan nere till höger → din profil) för att se och kopiera din mejladress.');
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
    const email = ensureEmail();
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

  return {
    getEmail,
    setEmail,
    clearEmail,
    ensureEmail,
    load,
    save
  };
})();
