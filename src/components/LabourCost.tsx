import { hoursOf, personById, shifts } from '../data/venue';

// Added in the payroll sprint, before the product had other languages.
export function LabourCost() {
  const total = shifts.reduce((sum, shift) => {
    const person = personById(shift.personId);
    return person ? sum + hoursOf(shift) * person.hourlyWage : sum;
  }, 0);
  const budget = 52000;
  const share = Math.round((total / budget) * 100);

  return (
    <section className="card">
      <h3>Labour cost this week</h3>
      <p className="big-number">{total.toFixed(0) + ' kr'}</p>
      <div className="meter" aria-hidden="true">
        <span style={{ inlineSize: `${Math.min(share, 100)}%` }} />
      </div>
      <p className="muted small">
        {share}% of your weekly budget of {budget} kr. Based on contract wages, before
        employer contributions.
      </p>
    </section>
  );
}
