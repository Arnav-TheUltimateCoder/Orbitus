const feeSettings = [
  ['Tuition fee', 'Quarterly', 'Active'],
  ['Transport fee', 'Route based', 'Active'],
  ['Exam request', 'Parent approval', 'Draft'],
];

export function FeeSettingsPanel() {
  return (
    <section className="glass-card">
      <p className="eyebrow">Fee and convey settings</p>
      <h2>Configurable finance modules</h2>
      <div className="feature-list">
        {feeSettings.map(([name, type, status]) => (
          <div className="feature-row" key={name}>
            <span>{name}</span>
            <span>{type}</span>
            <strong>{status}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
