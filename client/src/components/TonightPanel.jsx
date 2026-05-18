import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { SIGNALS, calculateScore, todayKey, formatDate } from '../lib/constants';

export default function TonightPanel({ familyCode, user, onSaved }) {
  const [current, setCurrent] = useState({ food: null, movement: null, connection: null, sleep: null });
  const [together, setTogether] = useState(false);
  const [savedScore, setSavedScore] = useState(null);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const partner = user === 'ross' ? 'Nadine' : 'Ross';

  useEffect(() => {
    async function load() {
      try {
        const entry = await api.getEntry(familyCode, user, todayKey());
        if (entry) {
          setCurrent({
            food: entry.food,
            movement: entry.movement,
            connection: entry.connection,
            sleep: entry.sleep
          });
          setTogether(!!entry.together);
          setSavedScore(entry.score);
          setLastSaved(entry.updatedAt);
        }
      } catch (err) {
        console.error('Load entry failed', err);
      }
    }
    load();
  }, [familyCode, user]);

  function select(signalKey, rating) {
    setCurrent((prev) => ({ ...prev, [signalKey]: rating }));
    setLastSaved(null);
  }

  const score = calculateScore(current);
  const allFilled = Object.values(current).every((v) => v !== null);

  async function save() {
    if (!allFilled) return;
    setSaving(true);
    try {
      await api.saveEntry({
        familyCode,
        user,
        date: todayKey(),
        ...current,
        together
      });
      setSavedScore(score);
      setLastSaved(new Date().toISOString());
      onSaved && onSaved(together ? `Saved · also logged for ${partner}` : 'Saved · well done');
    } catch (err) {
      onSaved && onSaved('Save failed: ' + err.message, true);
    } finally {
      setSaving(false);
    }
  }

  const isSaved = lastSaved && savedScore === score;

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">Tonight</div>
        <div className="card-date">{formatDate(new Date())}</div>
      </div>

      <button
        type="button"
        className="together-toggle"
        onClick={() => setTogether((t) => !t)}
      >
        <div className="label-block">
          <div className="label-title">With {partner} tonight?</div>
          <div className="label-sub">
            {together
              ? `One save logs this for both of you.`
              : `Logging just for yourself. Toggle on if you're together.`}
          </div>
        </div>
        <span className={`switch ${together ? 'on' : ''}`} />
      </button>

      {SIGNALS.map((sig) => (
        <div className="signal" key={sig.key}>
          <div className="signal-name">
            {sig.name}
            {sig.weight && <span className="weight">{sig.weight}</span>}
          </div>
          <div className="signal-desc">{sig.desc}</div>
          <div className="signal-options">
            {sig.options.map((opt) => (
              <button
                type="button"
                key={opt.rating}
                className={`signal-option ${current[sig.key] === opt.rating ? 'selected' : ''}`}
                data-rating={opt.rating}
                onClick={() => select(sig.key, opt.rating)}
              >
                <span>{opt.label}</span>
                <span className="pts">{opt.pts}</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="tonight-footer">
        <div className="tonight-total">
          <span className="label">{user === 'ross' ? "Ross's score" : "Nadine's score"}</span>
          <span className="value">
            {score}<em> / 15</em>
          </span>
        </div>
        <button
          className={`save-btn ${isSaved ? 'saved' : ''}`}
          onClick={save}
          disabled={!allFilled || saving}
        >
          {saving ? 'Saving…' : isSaved ? 'Saved ✓' : 'Save tonight'}
        </button>
      </div>
    </div>
  );
}
