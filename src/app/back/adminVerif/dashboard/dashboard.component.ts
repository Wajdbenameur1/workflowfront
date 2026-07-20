import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { DemandeService } from '../../../core/services/demande.service';
import { DemandeDto } from '../../../core/models/demande.model';
import { Subscription } from 'rxjs';

interface MetricCard {
  label: string;
  value: string;
  icon: string;
  variant: string;
  note: string;
}

interface ChartBar {
  label: string;
  month: string;
  year: string;
  count: number;
  heightPercent: number;
}

interface DistributionItem {
  label: string;
  count: number;
  percent: number;
  barClass: string;
}

@Component({
  selector: 'app-adminverif-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class AdminVerifDashboardComponent implements OnInit, OnDestroy {
  auth         = inject(AuthService);
  notifService = inject(NotificationService);
  demandeService = inject(DemandeService);
  user         = this.auth.getCurrentUser();

  sidebarOpen  = true;
  isDarkTheme  = false;
  isLoading    = true;
  notifications: AppNotification[] = [];
  unreadCount  = 0;
  private sub  = new Subscription();

  @HostBinding('class.sidebar-collapsed') get collapsed() { return !this.sidebarOpen; }

  metrics: MetricCard[] = [
    { label: 'Total demandes',      value: '—', icon: 'bi-collection',      variant: 'primary',   note: 'toutes confondues' },
    { label: 'Ce mois-ci',          value: '—', icon: 'bi-calendar3',       variant: 'info',      note: 'soumises ce mois' },
    { label: 'À vérifier',          value: '—', icon: 'bi-clipboard-check', variant: 'warning',   note: 'en attente de vérif.' },
    { label: 'Vérifiées',           value: '—', icon: 'bi-check2-circle',   variant: 'success',   note: 'traitées par vous' },
    { label: 'En attente approb.',  value: '—', icon: 'bi-hourglass-split', variant: 'secondary', note: 'chez approbateur' },
    { label: 'Rejetées',            value: '—', icon: 'bi-x-circle',        variant: 'danger',    note: 'refusées' },
  ];

  summaryCards: { label: string; value: string; icon: string; variant: string }[] = [];

  chartBars: ChartBar[] = [];
  chartTotal = 0;
  chartMax = 0;

  activity: { dotClass: string; title: string; description: string; time?: string }[] = [];
  statusDistribution: DistributionItem[] = [];
  typeDistribution: DistributionItem[] = [];
  partieDistribution: DistributionItem[] = [];
  // Lists of demands verified by role
  verifiedByValidateur: DemandeDto[] = [];
  verifiedByAdminVerif: DemandeDto[] = [];
  verifiedByApprob: DemandeDto[] = [];
  
  ringStats: { label: string; progress: number; color: string; detail: string }[] = [];
  progressItems: { label: string; value: string; percent: number; color: string }[] = [];

  ngOnInit(): void {
    if (this.user?.id) this.notifService.loadForUser(this.user.id);
    this.sub.add(this.notifService.notifications.subscribe(n => {
      this.notifications = n;
      this.updateActivity();
    }));
    this.sub.add(this.notifService.unreadCount.subscribe(c => this.unreadCount = c));
    this.loadStats();
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }

  private loadStats(): void {
    this.isLoading = true;

    this.sub.add(
      this.demandeService.statsAdminVerif().subscribe({
        next: stats => {
          this.metrics[0].value = String(stats['total'] ?? 0);
          this.metrics[1].value = String(stats['ceMois'] ?? 0);
          this.metrics[2].value = String(stats['aVerifier'] ?? 0);
          this.metrics[3].value = String(stats['verifiees'] ?? 0);
          this.metrics[4].value = String(stats['enAttenteApprob'] ?? 0);
          this.metrics[5].value = String(stats['rejetees'] ?? 0);

          this.summaryCards = [
            { label: 'Validées (final)', value: String(stats['validees'] ?? 0), icon: 'bi-check-circle', variant: 'success' },
            { label: 'Taux validation', value: String(stats['tauxValidation'] ?? 0) + '%', icon: 'bi-percent', variant: 'primary' },
            { label: 'Taux rejet', value: String(stats['tauxRejet'] ?? 0) + '%', icon: 'bi-slash-circle', variant: 'danger' },
            { label: 'En attente structure', value: String(stats['enAttenteStructure'] ?? 0), icon: 'bi-building', variant: 'warning' },
          ];

          const total = stats['total'] ?? 0;
          const verifiees = stats['verifiees'] ?? 0;
          const rejetees = stats['rejetees'] ?? 0;
          const aVerifier = stats['aVerifier'] ?? 0;
          const enAttenteApprob = stats['enAttenteApprob'] ?? 0;

          this.ringStats = [
            { label: 'Vérifiées', progress: total > 0 ? Math.round((verifiees / total) * 100) : 0, color: '#22c55e', detail: `${verifiees} traitées` },
            { label: 'Rejetées',  progress: total > 0 ? Math.round((rejetees  / total) * 100) : 0, color: '#ef4444', detail: `${rejetees} refusées` },
            { label: 'En attente', progress: total > 0 ? Math.round((aVerifier / total) * 100) : 0, color: '#f59e0b', detail: `${aVerifier} à vérifier` },
          ];

          this.progressItems = [
            { label: 'À vérifier',       value: String(aVerifier),      percent: total > 0 ? Math.round((aVerifier      / total) * 100) : 0, color: '#f59e0b' },
            { label: 'Vérifiées',        value: String(verifiees),      percent: total > 0 ? Math.round((verifiees      / total) * 100) : 0, color: '#22c55e' },
            { label: 'Attente approb.',  value: String(enAttenteApprob), percent: total > 0 ? Math.round((enAttenteApprob / total) * 100) : 0, color: '#3b82f6' },
            { label: 'Rejetées',         value: String(rejetees),        percent: total > 0 ? Math.round((rejetees        / total) * 100) : 0, color: '#ef4444' },
          ];
        },
        error: () => { this.isLoading = false; }
      })
    );

    this.sub.add(
      this.demandeService.statsByMonth().subscribe({
        next: monthlyStats => {
          const entries = Object.entries(monthlyStats).map(([label, count]) => {
            const [month, yearShort] = label.split(' ');
            return {
              label,
              month: month ?? label,
              year: yearShort ? `20${yearShort}` : '',
              count: Number(count)
            };
          });

          this.chartTotal = entries.reduce((sum, e) => sum + e.count, 0);
          this.chartMax = Math.max(...entries.map(e => e.count), 0);
          this.chartBars = entries.map(e => ({
            ...e,
            heightPercent: this.calculateBarPercent(e.count, this.chartMax)
          }));
          this.isLoading = false;
        },
        error: () => { this.isLoading = false; }
      })
    );

    this.sub.add(
      this.demandeService.statsByStatus().subscribe(s =>
        this.statusDistribution = this.toDistribution(
          s,
          k => this.statusLabel(k),
          k => this.statusBarClass(k)
        )
      )
    );
    this.sub.add(
      this.demandeService.statsByType().subscribe(t =>
        this.typeDistribution = this.toDistribution(
          t,
          k => this.typeLabel(k),
          k => this.typeBarClass(k)
        )
      )
    );
    this.sub.add(
      this.demandeService.statsByPartie().subscribe(p =>
        this.partieDistribution = this.toDistribution(p, k => this.partieLabel(k), k => this.partieBarClass(k))
      )
    );

    // load lists of verified demands by role
    this.sub.add(
      this.demandeService.findForValidateurStructure().subscribe(list => this.verifiedByValidateur = list)
    );
    this.sub.add(
      this.demandeService.findForAdminVerif().subscribe(list => this.verifiedByAdminVerif = list)
    );
    this.sub.add(
      this.demandeService.findForAdminApprob().subscribe(list => this.verifiedByApprob = list)
    );
  }


  private toDistribution(
    data: Record<string, number>,
    labelFn: (key: string) => string,
    barClassFn: (key: string) => string
  ): DistributionItem[] {
    const total = Object.values(data).reduce((sum, v) => sum + v, 0);
    return Object.entries(data)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        label: labelFn(key),
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
        barClass: barClassFn(key)
      }));
  }

  private statusLabel(status: string): string {
    const map: Record<string, string> = {
      ATTENTE: 'En attente',
      VALIDE_ADMIN_VERIFICATEUR: 'Vérifiée',
      VALIDE_ADMIN_APPROBATEUR: 'En attente approbation',
      VALIDE: 'Validée',
      REJETE: 'Rejetée',
    };
    return map[status] ?? status;
  }

  private statusBarClass(status: string): string {
    const map: Record<string, string> = {
      ATTENTE: 'bar-warning',
      VALIDE_ADMIN_VERIFICATEUR: 'bar-info',
      VALIDE_ADMIN_APPROBATEUR: 'bar-primary',
      VALIDE: 'bar-success',
      REJETE: 'bar-danger',
    };
    return map[status] ?? 'bar-muted';
  }

  private typeBarClass(type: string): string {
    const map: Record<string, string> = {
      AJOUT: 'bar-success',
      MODIFICATION: 'bar-warning',
      SUPPRESSION: 'bar-danger',
    };
    return map[type] ?? 'bar-primary';
  }

  private typeLabel(type: string): string {
    const map: Record<string, string> = {
      AJOUT: 'Ajout',
      MODIFICATION: 'Modification',
      SUPPRESSION: 'Suppression',
    };
    return map[type] ?? type;
  }

  private partieLabel(partie: string): string {
    const map: Record<string, string> = {
      agence: 'Agence',
      table: 'Table',
      marche: 'Marché',
      operation: 'Opération',
      specialite: 'Spécialité',
      produit: 'Produit',
      segment: 'Segment',
      inconnu: 'Autre',
    };
    return map[partie] ?? partie;
  }

  private partieBarClass(partie: string): string {
    const map: Record<string, string> = {
      agence:     'bar-primary',
      table:      'bar-info',
      marche:     'bar-success',
      operation:  'bar-warning',
      specialite: 'bar-secondary',
      produit:    'bar-danger',
      segment:    'bar-muted',
      inconnu:    'bar-muted',
    };
    return map[partie] ?? 'bar-primary';
  }

  private calculateBarPercent(count: number, maxCount: number): number {
    if (maxCount === 0 || count === 0) return 4;
    const percentage = Math.round((count / maxCount) * 100);
    return Math.min(Math.max(percentage, 8), 100);
  }

  private updateActivity(): void {
    this.activity = this.notifications.slice(0, 6).map(n => ({
      dotClass: n.read ? 'dot-muted' : 'dot-primary',
      title: n.title,
      description: n.message,
      time: n.createdAt
    }));
  }

  markAllRead() {
    if (this.user?.id) this.notifService.markAllRead(this.user.id).subscribe();
  }
  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
