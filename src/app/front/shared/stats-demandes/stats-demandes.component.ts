import { Component, OnInit } from '@angular/core';
import { DemandeService } from '../../../core/services/demande.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-stats-demandes',
  templateUrl: './stats-demandes.component.html',
  styleUrls: ['./stats-demandes.component.css']
})
export class StatsDemandesComponent implements OnInit {
  sidebarOpen = false;
  isDarkTheme = false;
  user: any = null;
  loading = false;

  stats: Record<string, number> = {};

  // KPI cards selon rôle
  kpis: { label: string; value: number; color: string; icon: string; desc: string }[] = [];
  progressItems: { label: string; value: number; percent: number; color: string }[] = [];

  readonly ROLE_LABELS: Record<string, string> = {
    PROFIL_METIER:        'Mes statistiques',
    VALIDATEUR_STRUCTURE: 'Statistiques de mes demandes',
    ADMIN_VERIFICATEUR:   'Statistiques de vérification',
    ADMIN_APPROBATEUR:    'Statistiques globales',
  };

  constructor(private demandeSvc: DemandeService, public auth: AuthService) {}

  ngOnInit(): void {
    this.user = this.auth.getCurrentUser();
    this.loadStats();
  }

  get pageTitle(): string {
    return this.ROLE_LABELS[this.user?.role] || 'Statistiques';
  }

  get isAdminRole(): boolean {
    return ['ADMIN_APPROBATEUR', 'ADMIN_VERIFICATEUR'].includes(this.user?.role);
  }

  loadStats(): void {
    if (!this.user) return;
    this.loading = true;
    this.demandeSvc.statsMe(this.user.id, this.user.role).subscribe({
      next: (s) => {
        this.stats = s;
        this.buildKpis(s);
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  private buildKpis(s: Record<string, number>): void {
    const role = this.user?.role;

    if (role === 'PROFIL_METIER') {
      this.kpis = [
        { label: 'Total', value: s['total'] ?? 0, color: '#1A1A1A', icon: 'bi-file-earmark-text', desc: 'demandes soumises' },
        { label: 'En cours', value: s['enCours'] ?? 0, color: '#F5A800', icon: 'bi-hourglass-split', desc: 'en traitement' },
        { label: 'Approuvées', value: s['validees'] ?? 0, color: '#22c55e', icon: 'bi-check-circle', desc: 'validées' },
        { label: 'Rejetées', value: s['rejetees'] ?? 0, color: '#E63020', icon: 'bi-x-circle', desc: 'rejetées' },
      ];
    } else if (role === 'VALIDATEUR_STRUCTURE') {
      this.kpis = [
        { label: 'Total', value: s['total'] ?? 0, color: '#1A1A1A', icon: 'bi-file-earmark-text', desc: 'demandes' },
        { label: 'À valider', value: s['aValider'] ?? 0, color: '#F5A800', icon: 'bi-clipboard-check', desc: 'en attente' },
        { label: 'Validées', value: s['validees'] ?? 0, color: '#22c55e', icon: 'bi-check-all', desc: 'approuvées' },
        { label: 'Rejetées', value: s['nonConformes'] ?? 0, color: '#E63020', icon: 'bi-x-octagon', desc: 'rejetées' },
      ];
    } else if (role === 'ADMIN_VERIFICATEUR') {
      this.kpis = [
        { label: 'Total', value: s['total'] ?? 0, color: '#1A1A1A', icon: 'bi-file-earmark-text', desc: 'demandes' },
        { label: 'À vérifier', value: s['aVerifier'] ?? 0, color: '#F5A800', icon: 'bi-search', desc: 'en attente' },
        { label: 'Vérifiées', value: s['verifiees'] ?? 0, color: '#22c55e', icon: 'bi-check-circle', desc: 'traitées' },
        { label: 'Rejetées', value: s['rejetees'] ?? 0, color: '#E63020', icon: 'bi-x-circle', desc: 'rejetées' },
      ];
    } else {
      this.kpis = [
        { label: 'Total', value: s['total'] ?? 0, color: '#1A1A1A', icon: 'bi-file-earmark-text', desc: 'demandes' },
        { label: 'À approuver', value: s['aApprouver'] ?? 0, color: '#F5A800', icon: 'bi-clipboard2-check', desc: 'en attente' },
        { label: 'Approuvées', value: s['approuvees'] ?? 0, color: '#22c55e', icon: 'bi-check-all', desc: 'validées' },
        { label: 'Rejetées', value: s['rejetees'] ?? 0, color: '#E63020', icon: 'bi-x-octagon', desc: 'rejetées' },
      ];
    }

    const total = s['total'] || 1;
    this.progressItems = this.kpis.slice(1).map(k => ({
      label: k.label,
      value: k.value,
      percent: Math.round((k.value / total) * 100),
      color: k.color
    }));
  }

  toggleSidebar(): void { this.sidebarOpen = !this.sidebarOpen; }
  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.body.classList.toggle('dark-theme', this.isDarkTheme);
  }
}
