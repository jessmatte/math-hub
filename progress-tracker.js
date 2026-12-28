window.ProgressTracker = (function () {
  const SCRIPT_URL = 'https://script.google.com/a/macros/educ.goteborg.se/s/AKfycbxLPKEP2G-6gdXhRB34oHdt402QJAdkE-v6zAaVXWamuqLZmjxHdU9bNpdpSr7bIUNgpQ/exec';
  const EMAIL_KEY = 'math_hub_student_email';

  function getEmail() {
    return (localStorage.getItem(EMAIL_KEY) || '').trim().toLowerCase();
  }

  function setEmail(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (clean) localStorage.setItem(EMAIL_KEY, clean);
    return clean;
  }

  function clearEmail() {
    localStorage.removeItem(EMAIL_KEY);
  }

  function ensureEmail() {
    let email = getEmail();
    if (email) return email;
    const input = window.prompt('Enter your school Google email to save your progress:');
    if (input && input.includes('@')) {
      return setEmail(input);
    }
    return '';
  }

  async function load(appId) {
    const email = getEmail();
    if (!email) return appId ? { phase: 0, attempts: 0 } : {};

    const params = new URLSearchParams({ email });
    if (appId) params.set('app', appId);

    try {
      const res = await fetch(`${SCRIPT_URL}?${params.toString()}`);
      const data = await res.json();
      return data.ok ? data.progress : (appId ? { phase: 0, attempts: 0 } : {});
    } catch (err) {
      console.warn('ProgressTracker.load failed:', err);
      return appId ? { phase: 0, attempts: 0 } : {};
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
          reset: Boolean(options.reset)
        })
      });
      return await res.json();
    } catch (err) {
      console.warn('ProgressTracker.save failed:', err);
      return null;
    }
  }

  return { getEmail, setEmail, clearEmail, ensureEmail, load, save };
})();
