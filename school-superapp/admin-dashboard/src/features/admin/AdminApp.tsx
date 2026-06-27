import { useEffect, useState } from 'react';
import { fetchAdminMetrics, type AdminMetric } from '../../api/adminClient';
import { MetricCard } from '../../components/MetricCard';
import { FeeSettingsPanel } from '../fees/FeeSettingsPanel';
import { MonthlyTrackerTable } from '../analytics/MonthlyTrackerTable';

export function AdminApp() {
  const [metrics, setMetrics] = useState<AdminMetric[]>([]);

  useEffect(() => {
    fetchAdminMetrics().then(setMetrics);
  }, []);

  return (
    <main className="admin-shell">
      <header className="topline">
        <div>
          <p className="eyebrow">Admin command center</p>
          <h1>Greenfield Public School</h1>
        </div>
        <strong>Management view</strong>
      </header>

      <section className="grid metrics">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="grid split">
        <FeeSettingsPanel />
        <MonthlyTrackerTable />
      </section>
    </main>
  );
}
