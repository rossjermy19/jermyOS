const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  initFamily: (code) =>
    request('/api/family/init', { method: 'POST', body: JSON.stringify({ code }) }),

  updateFamily: (code, updates) =>
    request(`/api/family/${code}`, { method: 'PATCH', body: JSON.stringify(updates) }),

  saveEntry: (entry) =>
    request('/api/entries', { method: 'POST', body: JSON.stringify(entry) }),

  getEntries: (familyCode, from, to) => {
    const params = new URLSearchParams({ familyCode });
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    return request(`/api/entries?${params}`);
  },

  getEntry: (familyCode, user, date) =>
    request(`/api/entries/${user}/${date}?familyCode=${familyCode}`)
};
