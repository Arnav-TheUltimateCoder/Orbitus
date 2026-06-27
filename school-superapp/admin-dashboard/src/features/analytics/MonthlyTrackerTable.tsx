const rows = [
  ['Grade 10A', '94.6%', '82.4%', 'Low'],
  ['Grade 9B', '88.2%', '79.1%', 'Medium'],
  ['Grade 8C', '96.1%', '91.8%', 'Low'],
];

export function MonthlyTrackerTable() {
  return (
    <section className="table-panel">
      <p className="eyebrow">Monthly trackers</p>
      <h2>Institution pulse</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Class</th>
            <th>Attendance</th>
            <th>Fees</th>
            <th>Risk</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([className, attendance, fees, risk]) => (
            <tr key={className}>
              <td>{className}</td>
              <td>{attendance}</td>
              <td>{fees}</td>
              <td>{risk}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
