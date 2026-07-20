import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import { ChartConfiguration, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

export interface ChartMonthlyPoint {
  month: string;
  year: string;
  count: number;
}

export interface ChartDistributionItem {
  label: string;
  count: number;
  barClass: string;
}

const BAR_CLASS_COLORS: Record<string, string> = {
  'bar-success': '#2e9e5b',
  'bar-warning': '#e0a800',
  'bar-danger': '#d64545',
  'bar-info': '#2c9faf',
  'bar-primary': '#2f5fd0',
  'bar-muted': '#9aa4b2',
};

const FALLBACK_PALETTE = ['#c1272d', '#2f5fd0', '#2e9e5b', '#e0a800', '#2c9faf', '#9b59b6', '#9aa4b2'];

@Component({
  selector: 'app-dashboard-charts',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard-charts.component.html',
  styleUrls: ['./dashboard-charts.component.css'],
})
export class DashboardChartsComponent implements OnChanges {
  @Input() monthly: ChartMonthlyPoint[] = [];
  @Input() statusDistribution: ChartDistributionItem[] = [];
  @Input() typeDistribution: ChartDistributionItem[] = [];
  @Input() partieDistribution: ChartDistributionItem[] = [];

  monthlyData: ChartData<'bar'> = { labels: [], datasets: [] };
  statusData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  typeData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  partieData: ChartData<'doughnut'> = { labels: [], datasets: [] };

  get hasMonthly(): boolean { return this.monthly.some(m => m.count > 0); }
  get hasStatus(): boolean { return this.statusDistribution.length > 0; }
  get hasType(): boolean { return this.typeDistribution.length > 0; }
  get hasPartie(): boolean { return this.partieDistribution.length > 0; }

  readonly barOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: 'rgba(0,0,0,0.06)' } },
    },
  };

  readonly doughnutOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12, font: { size: 11 } } },
    },
  };

  ngOnChanges(): void {
    this.monthlyData = {
      labels: this.monthly.map(m => `${m.month} ${m.year}`.trim()),
      datasets: [
        {
          data: this.monthly.map(m => m.count),
          label: 'Demandes',
          backgroundColor: '#c1272d',
          hoverBackgroundColor: '#a51f24',
          borderRadius: 6,
          maxBarThickness: 34,
        },
      ],
    };

    this.statusData = this.toDoughnut(this.statusDistribution);
    this.typeData = this.toDoughnut(this.typeDistribution);
    this.partieData = this.toDoughnut(this.partieDistribution);
  }

  private toDoughnut(items: ChartDistributionItem[]): ChartData<'doughnut'> {
    return {
      labels: items.map(i => i.label),
      datasets: [
        {
          data: items.map(i => i.count),
          backgroundColor: items.map((i, idx) =>
            BAR_CLASS_COLORS[i.barClass] ?? FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length]
          ),
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    };
  }
}
