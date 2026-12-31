// Google Calendar, using Google's browser sign-in. The token stays in memory only.
const API = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
let token = null;

export const connected = () => token !== null;

function loadGoogle() {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Could not load Google sign-in. Check your internet.'));
    document.head.append(s);
  });
}

export async function connect(clientId) {
  await loadGoogle();
  token = await new Promise((resolve, reject) => {
    google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/calendar.events',
      callback: (r) => (r.access_token ? resolve(r.access_token) : reject(new Error(r.error || 'Sign-in failed'))),
      error_callback: (e) => reject(new Error(e.message || 'Sign-in closed')),
    }).requestAccessToken();
  });
}

async function call(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
  if (res.status === 401) token = null;
  if (!res.ok) throw new Error(`Google Calendar error ${res.status}`);
  return res.json();
}

export async function listEvents(from, to) {
  const q = new URLSearchParams({ timeMin: from.toISOString(), timeMax: to.toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '250' });
  return (await call(`${API}?${q}`)).items ?? [];
}

export function addEvent({ title, description, start, end }) {
  return call(API, {
    method: 'POST',
    body: JSON.stringify({
      summary: title, description,
      start: { dateTime: start.toISOString() }, end: { dateTime: end.toISOString() },
      extendedProperties: { private: { healthPlanner: 'workout' } },
    }),
  });
}
