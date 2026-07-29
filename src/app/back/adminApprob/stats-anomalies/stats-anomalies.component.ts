import { Component, OnInit } from '@angular/core';
import { AnomalyService, AnomalyAnalysisResponse, ClientAnomalyRecord } from '../../../core/services/anomaly.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-stats-anomalies',
  templateUrl: './stats-anomalies.component.html',
  styleUrls: ['./stats-anomalies.component.css']
})
export class StatsAnomaliesComponent implements OnInit {
  sidebarOpen = false;
  isDarkTheme = false;
  user: any = null;
  loading = false;

  data: AnomalyAnalysisResponse | null = null;
  clients: ClientAnomalyRecord[] = [];

  // Chart data
  colonnesData: { label: string; count: number; percent: number; color: string }[] = [];
  severityData: { label: string; count: number; percent: number; color: string; icon: string }[] = [];
  topClients: { nom: string; prenom: string; count: number; percent: number }[] = [];
  professionData: { label: string; count: number; percent: number }[] = [];

  readonly COLORS = ['#3b82f6','#ef4444','#f59e0b','#22c55e','#8b5cf6','#ec4899','#14b8a6','#f97316','#6366f1'];

  constructor(private anomalyService: AnomalyService, public auth: AuthService) {}

  ngOnInit(): void {
    this.user = this.auth.getCurrentUser();
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.anomalyService.getDbAnomalies().subscribe({
      next: (res) => {
        this.data = res;
        this.clients = res.clients || [];
        this.buildCharts();
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  buildCharts(): void {
    if (!this.data) return;
    const colonnes = this.data.anomalies_par_colonne || {};
    const total = Object.values(colonnes).reduce((a, b) => a + b, 0);

    // Bar chart par colonne
    this.colonnesData = Object.entries(colonnes)
      .sort((a, b) => b[1] - a[1])
      .map(([label, count], i) => ({
        label,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
        color: this.COLORS[i % this.COLORS.length]
      }));

    // Severity donut (HIGH=3+, MEDIUM=2, LOW=1)
    const high = this.clients.filter(c => c.nb_anomalies >= 3).length;
    const med  = this.clients.filter(c => c.nb_anomalies === 2).length;
    const low  = this.clients.filter(c => c.nb_anomalies === 1).length;
    const tot  = this.clients.length || 1;
    this.severityData = [
      { label: 'Critique (3+)', count: high, percent: Math.round((high/tot)*100), color: '#ef4444', icon: 'bi-exclamation-triangle-fill' },
      { label: 'Moyen (2)',     count: med,  percent: Math.round((med/tot)*100),  color: '#f59e0b', icon: 'bi-dash-circle-fill' },
      { label: 'Faible (1)',    count: low,  percent: Math.round((low/tot)*100),  color: '#22c55e', icon: 'bi-check-circle-fill' },
    ];

    // Top 10 clients avec plus d'anomalies
    const maxAnomaly = Math.max(...this.clients.map(c => c.nb_anomalies), 1);
    this.topClients = this.clients
      .slice(0, 10)
      .map(c => ({
        nom: c.Nom || '',
        prenom: c.Prénom || c.prenom || '',
        count: c.nb_anomalies,
        percent: Math.round((c.nb_anomalies / maxAnomaly) * 100)
      }));

    // Distribution par profession
    const profMap: Record<string, number> = {};
    for (const c of this.clients) {
      const prof = (c.Profession || 'Inconnue').trim();
      profMap[prof] = (profMap[prof] || 0) + 1;
    }
    const profTotal = Object.values(profMap).reduce((a, b) => a + b, 0) || 1;
    this.professionData = Object.entries(profMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([label, count]) => ({
        label,
        count,
        percent: Math.round((count / profTotal) * 100)
      }));
  }

  get tauxAnomalies(): number {
    if (!this.data || !this.data.nb_clients) return 0;
    return Math.round((this.data.nb_clients_avec_anomalie / this.data.nb_clients) * 100);
  }

  get avgAnomaliess(): string {
    if (!this.clients.length) return '0';
    const sum = this.clients.reduce((a, c) => a + c.nb_anomalies, 0);
    return (sum / this.clients.length).toFixed(1);
  }

  // SVG donut helpers
  donutCircumference = 251.2; // 2 * PI * 40
  donutOffset(percent: number, startPercent: number): { dash: string; offset: number } {
    const dash = (percent / 100) * this.donutCircumference;
    const offset = this.donutCircumference - (startPercent / 100) * this.donutCircumference;
    return { dash: `${dash} ${this.donutCircumference}`, offset };
  }

  get donutSegments(): { color: string; dashArray: string; dashOffset: number; label: string; count: number }[] {
    let cumulative = 0;
    return this.severityData.map(s => {
      const seg = this.donutOffset(s.percent, cumulative);
      cumulative += s.percent;
      return { color: s.color, dashArray: seg.dash, dashOffset: seg.offset, label: s.label, count: s.count };
    });
  }

  toggleSidebar(): void { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar(): void { this.sidebarOpen = false; }
  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.body.classList.toggle('dark-theme', this.isDarkTheme);
  }
}
