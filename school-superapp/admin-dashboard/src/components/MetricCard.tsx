import type { AdminMetric } from '../api/adminClient';

type Props = {
  metric: AdminMetric;
};

export function MetricCard({ metric }: Props) {
  return (
    <article className="metric-card">
      <span>{metric.label}</span>
      <strong>{metric.value}</strong>
      <p className="status">{metric.trend}</p>
    </article>
  );
}
