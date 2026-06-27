export type AdminMetric = {
  label: string;
  value: string;
  trend: string;
};

export async function fetchAdminMetrics(): Promise<AdminMetric[]> {
  return [
    { label: 'Fee collection', value: '82.4%', trend: 'up' },
    { label: 'Transport alerts', value: '3', trend: 'down' },
    { label: 'HRMS requests', value: '11', trend: 'stable' },
    { label: 'Monthly tracker', value: '76%', trend: 'up' },
  ];
}
