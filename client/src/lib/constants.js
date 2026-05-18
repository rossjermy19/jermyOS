export const POINTS = {
  food:       { red: 0, amber: 2, green: 6 },
  movement:   { red: 0, amber: 1, green: 3 },
  connection: { red: 0, amber: 1, green: 3 },
  sleep:      { red: 0, amber: 1, green: 3 }
};

export const MAX_DAILY = 15;
export const MAX_WEEKLY_INDIVIDUAL = 105;
export const MAX_WEEKLY_COUPLE = 210;

export const SIGNALS = [
  {
    key: 'food',
    name: 'Food',
    weight: '×2 weight',
    desc: 'No eating after 8:30pm · Home-cooked · Real lunch, not snacks',
    options: [
      { rating: 'red', label: 'Takeaway / late eating', pts: 0 },
      { rating: 'amber', label: '2 of 3 rules', pts: 2 },
      { rating: 'green', label: 'All 3 rules', pts: 6 }
    ]
  },
  {
    key: 'movement',
    name: 'Movement',
    desc: 'Steps or 30 min of anything that gets the heart up',
    options: [
      { rating: 'red', label: 'Under 4,000 steps', pts: 0 },
      { rating: 'amber', label: '4,000–8,000', pts: 1 },
      { rating: 'green', label: '8,000+ or 30 min', pts: 3 }
    ]
  },
  {
    key: 'connection',
    name: 'Connection',
    desc: 'Real conversation. Phones away. Not ships passing in the night.',
    options: [
      { rating: 'red', label: 'Barely spoke', pts: 0 },
      { rating: 'amber', label: 'Brief check-in', pts: 1 },
      { rating: 'green', label: 'Proper time', pts: 3 }
    ]
  },
  {
    key: 'sleep',
    name: 'Lights out',
    desc: 'Earlier nights are how the rest of this works',
    options: [
      { rating: 'red', label: 'After 11:30pm', pts: 0 },
      { rating: 'amber', label: 'By 11:30pm', pts: 1 },
      { rating: 'green', label: 'By 10:30pm', pts: 3 }
    ]
  }
];

export const PHASES = {
  1: {
    name: 'Exam Crunch',
    color: 'amber',
    focus: 'Protect study time. Build food habits. Movement stays light.',
    range: 'now → end of June'
  },
  2: {
    name: 'Holiday Reset',
    color: 'green',
    focus: 'The plan pauses. Holiday is the reward. Come back refreshed.',
    range: 'early July'
  },
  3: {
    name: 'Sustainable Build',
    color: 'green',
    focus: 'Business starts slowly. Movement ratchets up. Family time expands.',
    range: 'mid-July onwards'
  }
};

export function calculateScore(entry) {
  let total = 0;
  for (const key of Object.keys(POINTS)) {
    if (entry[key]) total += POINTS[key][entry[key]] || 0;
  }
  return total;
}

export function dayRating(score) {
  if (score === null || score === undefined) return 'empty';
  if (score >= 11) return 'green';
  if (score >= 6) return 'amber';
  return 'red';
}

export function todayKey() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function getWeekDates(reference = new Date()) {
  const today = new Date(reference);
  const day = today.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diff);
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function formatDate(d) {
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function dateKey(d) {
  return d.toISOString().slice(0, 10);
}
