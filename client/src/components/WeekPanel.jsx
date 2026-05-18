import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { getWeekDates, dateKey, dayRating } from '../lib/constants';

export default function WeekPanel({ familyCode, user, refreshKey }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const dates = getWeekDates();
        const from = dateKey(dates[0]);
        const to = dateKey(dates[6]);
        const data = await api.getEntries(familyCode, from, to);
        setEntries(data);
      } catch (err) {
        console.error('Load week failed', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [familyCode, refreshKey]);

  const dates = getWeekDates();
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayK = dateKey(new Date());

  // Index entries by date -> { ross, nadine }
  const byDate = {};
  entries.forEach((e) => {
    if (!byDate[e.date]) byDate[e.date] = {};
    byDate[e.date][e.user] = e;
  });

  let weekTotalCouple = 0;
  let weekTotalRoss = 0;
  let weekTotalNadine = 0;
  let greenDays = 0;

  const cells = dates.map((d) => {
    const key = dateKey(d);
    const dayEntries = byDate[key] || {};
    const rossScore = dayEntries.ross?.score ?? null;
    const nadineScore = dayEntries.nadine?.score ?? null;
    if (rossScore !== null) weekTotalRoss += rossScore;
    if (nadineScore !== null) weekTotalNadine += nadineScore;

    // Couple score for the day = average (since both should be similar most days)
    let dayCouple = null;
    if (rossScore !== null && nadineScore !== null) dayCouple = Math.round((rossScore + nadineScore) / 2);
    else if (rossScore !== null) dayCouple = rossScore;
    else if (nadineScore !== null) dayCouple = nadineScore;

    if (dayCouple !== null) weekTotalCouple += dayCouple;
    if (dayCouple !== null && dayCouple >= 11) greenDays++;

    return { date: d, key, rossScore, nadineScore, dayCouple };
  });

  // Food streak for the current user
  let foodStreak = 0;
  const userEntriesSorted = entries
    .filter((e) => e.user === user)
    .sort((a, b) => a.date.localeCompare(b.date));
  for (let i = userEntriesSorted.length - 1; i >= 0; i--) {
    if (userEntriesSorted[i].food === 'green') foodStreak++;
    else break;
  }

  let verdict;
  if (weekTotalCouple >= 80) verdict = 'Excellent week.';
  else if (weekTotalCouple >= 50) verdict = 'Solid. Keep building.';
  else if (weekTotalCouple > 0) verdict = 'Aim for 50 to start.';
  else verdict = 'Log a night to begin.';

  const range = `${dates[0].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${dates[6].toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;

  if (loading) return <div className="card"><div className="loading">Loading the week…</div></div>;

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">This week</div>
        <div className="card-date">{range}</div>
      </div>

      <div className="week-grid">
        {cells.map((c, i) => {
          const rating = dayRating(c.dayCouple);
          const isToday = c.key === todayK;
          const fillPct = c.dayCouple !== null ? Math.round((c.dayCouple / 15) * 100) : 0;
          const fillColor =
            rating === 'green' ? 'var(--green)' :
            rating === 'amber' ? 'var(--amber)' :
            rating === 'red' ? 'var(--red)' : 'var(--line)';

          // Sub-label: show which of you logged
          let sub = '';
          if (c.rossScore !== null && c.nadineScore !== null) sub = 'both';
          else if (c.rossScore !== null) sub = 'R';
          else if (c.nadineScore !== null) sub = 'D';

          return (
            <div className={`day-cell ${isToday ? 'today' : ''}`} key={c.key}>
              <div>
                <div className="day-name">{dayNames[i]}</div>
                <div className={`day-score ${rating}`}>{c.dayCouple !== null ? c.dayCouple : '–'}</div>
                {sub && <div className="day-sub">{sub}</div>}
              </div>
              <div className="day-bar">
                <div className="day-bar-fill" style={{ width: `${fillPct}%`, background: fillColor }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="week-summary">
        <div className="metric full">
          <div className="metric-label">Week total (avg)</div>
          <div className="metric-value">
            {weekTotalCouple}<em> / 105</em>
          </div>
          <div className="metric-detail">{verdict}</div>
        </div>

        <div className="metric">
          <div className="metric-label">Green days</div>
          <div className="metric-value">{greenDays}<em> / 7</em></div>
          <div className="metric-detail">Days scoring 11+</div>
        </div>

        <div className="metric">
          <div className="metric-label">Your food streak</div>
          <div className="metric-value">{foodStreak}</div>
          <div className="metric-detail">Consecutive green-food days</div>
        </div>

        <div className="metric full">
          <div className="metric-label">Individual totals</div>
          <div className="split-row"><span>Ross</span><span>{weekTotalRoss}</span></div>
          <div className="split-row"><span>Nadine</span><span>{weekTotalNadine}</span></div>
        </div>
      </div>
    </div>
  );
}
