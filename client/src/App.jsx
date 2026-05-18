import { useEffect, useState } from 'react';
import Onboarding from './components/Onboarding';
import TonightPanel from './components/TonightPanel';
import WeekPanel from './components/WeekPanel';
import PlanPanel from './components/PlanPanel';
import { api } from './lib/api';
import { PHASES } from './lib/constants';

const SESSION_KEY = 'jermy_family_os_session';

export default function App() {
  const [session, setSession] = useState(null);
  const [phase, setPhase] = useState(1);
  const [activeTab, setActiveTab] = useState('tonight');
  const [toast, setToast] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Load session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) {
      try {
        setSession(JSON.parse(stored));
      } catch {
        localStorage.removeItem(SESSION_KEY);
      }
    }
  }, []);

  // Load current phase when session exists
  useEffect(() => {
    if (!session) return;
    async function loadFamily() {
      try {
        const fam = await api.initFamily(session.familyCode);
        setPhase(fam.phase || 1);
      } catch (err) {
        console.error('Family load failed', err);
      }
    }
    loadFamily();
  }, [session]);

  function handleOnboardComplete(newSession) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(newSession));
    setSession(newSession);
  }

  function handleSignOut() {
    if (!confirm('Sign out of this device? You can sign back in with your family code.')) return;
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }

  async function changePhase(newPhase) {
    setPhase(newPhase);
    try {
      await api.updateFamily(session.familyCode, { phase: newPhase });
    } catch (err) {
      console.error('Phase save failed', err);
    }
  }

  function showToast(msg, isError = false) {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 2400);
  }

  function handleSaved(msg, isError) {
    showToast(msg, isError);
    setRefreshKey((k) => k + 1);
  }

  if (!session) {
    return <Onboarding onComplete={handleOnboardComplete} />;
  }

  const phaseInfo = PHASES[phase];
  const userLabel = session.user === 'ross' ? 'Ross' : 'Nadine';

  return (
    <div className="app">
      <header className="app-header">
        <div className="eyebrow">A Weekly Operating Rhythm</div>
        <h1 className="title">The Jermy <em>Family OS</em></h1>
        <button type="button" className="user-pill" onClick={handleSignOut}>
          <span className="pill-dot" />
          Signed in as {userLabel} · sign out
        </button>
      </header>

      <div className="phase-banner">
        <div className="phase-info">
          <div className="phase-label">Current Phase</div>
          <div className="phase-name">
            <span
              className="dot"
              style={{ background: phaseInfo.color === 'green' ? 'var(--green)' : 'var(--amber)' }}
            />
            {phaseInfo.name}
          </div>
          <div className="phase-focus">{phaseInfo.focus}</div>
        </div>
        <div className="phase-nav">
          {[1, 2, 3].map((p) => (
            <button
              key={p}
              className={phase === p ? 'active' : ''}
              onClick={() => changePhase(p)}
            >
              P{p}
            </button>
          ))}
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'tonight' ? 'active' : ''}`}
          onClick={() => setActiveTab('tonight')}
        >
          Tonight
        </button>
        <button
          className={`tab ${activeTab === 'week' ? 'active' : ''}`}
          onClick={() => setActiveTab('week')}
        >
          The Week
        </button>
        <button
          className={`tab ${activeTab === 'plan' ? 'active' : ''}`}
          onClick={() => setActiveTab('plan')}
        >
          The Plan
        </button>
      </div>

      {activeTab === 'tonight' && (
        <TonightPanel
          familyCode={session.familyCode}
          user={session.user}
          onSaved={handleSaved}
        />
      )}
      {activeTab === 'week' && (
        <WeekPanel
          familyCode={session.familyCode}
          user={session.user}
          refreshKey={refreshKey}
        />
      )}
      {activeTab === 'plan' && <PlanPanel />}

      <footer className="app-footer">
        The Jermy Family OS · v0.3
      </footer>

      {toast && (
        <div className={`toast show ${toast.isError ? 'error' : ''}`}>{toast.msg}</div>
      )}
    </div>
  );
}
