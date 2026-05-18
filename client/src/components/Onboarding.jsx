import { useState } from 'react';
import { api } from '../lib/api';

export default function Onboarding({ onComplete }) {
  const [code, setCode] = useState('');
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    setError('');
    if (!code || code.length < 3) {
      setError('Family code must be at least 3 characters');
      return;
    }
    if (!user) {
      setError('Pick who you are');
      return;
    }
    setBusy(true);
    try {
      await api.initFamily(code);
      onComplete({ familyCode: code.toLowerCase().trim(), user });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="onboard">
      <div className="onboard-card">
        <h1>Family <em>OS</em></h1>
        <p className="subtitle">Run your home like the business you're good at running.</p>

        {error && <div className="error-msg">{error}</div>}

        <div className="field">
          <label>Family code</label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. jermy-2026"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />
        </div>

        <div className="field">
          <label>I am</label>
          <div className="user-toggle">
            <button
              type="button"
              className={user === 'ross' ? 'active' : ''}
              onClick={() => setUser('ross')}
            >
              Ross
            </button>
            <button
              type="button"
              className={user === 'nadine' ? 'active' : ''}
              onClick={() => setUser('nadine')}
            >
              Nadine
            </button>
          </div>
        </div>

        <button className="btn-primary" onClick={handleSubmit} disabled={busy}>
          {busy ? 'Connecting…' : 'Begin'}
        </button>

        <p className="onboard-help">
          Both phones use the same family code. Each of you logs your own day; toggle "with [partner] tonight" when you're together to log once and count for both.
        </p>
      </div>
    </div>
  );
}
