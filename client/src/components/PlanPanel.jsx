export default function PlanPanel() {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">The plan, in one page</div>
      </div>

      <div className="plan-section">
        <h3>Three anchor points each week</h3>
        <div className="anchor">
          <div className="anchor-when">Sunday · 7pm</div>
          <div className="anchor-what">Weekly Sync</div>
          <div className="anchor-why">30 min. Kitchen table. Plan the week, score last week, pick the 3 protected evenings.</div>
        </div>
        <div className="anchor">
          <div className="anchor-when">3× per week</div>
          <div className="anchor-what">Lights Down by 10:30</div>
          <div className="anchor-why">Phones out of the bedroom. No work talk after 9pm. The slot where the rest of life happens.</div>
        </div>
        <div className="anchor">
          <div className="anchor-when">1× per week</div>
          <div className="anchor-what">Family Hour</div>
          <div className="anchor-why">Your daughter picks the activity. 14-year-olds engage when they choose.</div>
        </div>
      </div>

      <div className="plan-section">
        <h3>The three food rules</h3>
        <ul className="rules-list">
          <li><span className="num">01</span><span className="text"><strong>No food after 8:30pm.</strong> Single highest-leverage rule. Improves sleep, weight and digestion in one move.</span></li>
          <li><span className="num">02</span><span className="text"><strong>Two home-cooked nights minimum.</strong> Picked at Sunday Sync. Simple food counts. Takeaways become the exception.</span></li>
          <li><span className="num">03</span><span className="text"><strong>Real lunch.</strong> Protein and veg in the day, not snacks until you're starving by 8pm.</span></li>
        </ul>
      </div>

      <div className="plan-section">
        <h3>How scoring works</h3>
        <p>Each of you logs your own day on your own phone. When you're together, toggle "with [partner] tonight" — one save logs for both.</p>
        <p>Couple score is the average of both of your daily scores. Food is double-weighted because it's your number-one lever right now.</p>
        <p><strong>Monthly reward</strong> — agree at the start of each month. Hit the target, claim it. Miss it, the target rolls over.</p>
      </div>

      <div className="plan-section">
        <h3>The three phases</h3>
        <p><strong>Phase 1 · Exam Crunch (now → end of June).</strong> Protect study. Build food habits. Movement light.</p>
        <p><strong>Phase 2 · Holiday Reset (early July).</strong> Plan pauses. Holiday is the reward for Phase 1.</p>
        <p><strong>Phase 3 · Sustainable Build (mid-July onwards).</strong> Business starts at a deliberate pace. Movement ratchets up. Family time expands.</p>
      </div>

      <div className="mvw-callout">
        <h4>The Minimum Viable Week</h4>
        <p>On the worst weeks, everything else can go red. The Sunday Sync is the only non-negotiable. That's the meeting where you course-correct — losing it is how couples drift.</p>
      </div>
    </div>
  );
}
