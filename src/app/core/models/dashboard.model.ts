export interface DashboardMetric {
  label: string;
  value: string;
  icon: string;
  variant: string;
  note: string;
}

export interface DashboardSummary {
  label: string;
  value: string;
  icon: string;
  variant: string;
}

export interface DashboardChartBar {
  label: string;
  month: string;
  year: string;
  count: number;
  heightPercent: number;
}

export interface DashboardDistribution {
  label: string;
  count: number;
  percent: number;
  barClass: string;
}

export interface DashboardActivity {
  dotClass: string;
  title: string;
  description: string;
  time?: string;
}

export interface DashboardAnalyticsData {
  metrics: DashboardMetric[];
  summaryCards: DashboardSummary[];
  chartBars: DashboardChartBar[];
  chartTotal: number;
  statusDistribution: DashboardDistribution[];
  typeDistribution: DashboardDistribution[];
  partieDistribution: DashboardDistribution[];
}
