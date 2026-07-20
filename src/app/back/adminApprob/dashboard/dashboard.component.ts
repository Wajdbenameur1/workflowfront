import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { DemandeService } from '../../../core/services/demande.service';
import { DemandeDto } from '../../../core/models/demande.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-adminapprob-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class AdminApprobDashboardComponent implements OnInit, OnDestroy {
  auth           = inject(AuthService);
  notifService   = inject(NotificationService);
  demandeService = inject(DemandeService);
  user           = this.auth.getCurrentUser();

  sidebarOpen  = true;
  isDarkTheme  = false;
  notifications: AppNotification[] = [];
  unreadCount  = 0;
  private sub  = new Subscription();

  @HostBinding('class.sidebar-collapsed') get collapsed() { return !this.sidebarOpen; }

  metrics = [
    { label: 'À approuver', value: '—', icon: 'bi-check2-square',  variant: 'primary', note: 'en attente' },
    { label: 'Approuvées',  value: '—', icon: 'bi-check-all',       variant: 'success', note: 'validées' },
    { label: 'En cours',    value: '—', icon: 'bi-hourglass-split', variant: 'warning', note: 'en traitement' },
    { label: 'En attente',  value: '—', icon: 'bi-clock',          variant: 'info',    note: 'nouvelles' },
    { label: 'Rejetées',    value: '—', icon: 'bi-x-octagon',       variant: 'danger',  note: 'rejetées' },
    { label: 'Taux approb', value: '—', icon: 'bi-percent',         variant: 'secondary', note: '%' },
  ];

  chartBars: { month: string; year: string; heightPercent: number; count: number }[] = [];
  chartTotal = 0;
  chartMax = 0;

  statusDistribution: { label: string; count: number; percent: number; barClass: string }[] = [];
  typeDistribution: { label: string; count: number; percent: number; barClass: string }[] = [];
  partieDistribution: { label: string; count: number; percent: number; barClass: string }[] = [];
  verifiedByValidateur: DemandeDto[] = [];
  verifiedByAdminVerif: DemandeDto[] = [];
  verifiedByApprob: DemandeDto[] = [];

  activity: { dotClass: string; title: string; description: string }[] = [];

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
    this.sub.add(
      this.demandeService.statsAdminApprob().subscribe(stats => {
        this.metrics[0].value = String(stats['aApprouver'] ?? 0);
        this.metrics[1].value = String(stats['approuvees'] ?? 0);
        this.metrics[2].value = String(stats['enCours'] ?? 0);
        this.metrics[3].value = String(stats['enAttente'] ?? 0);
        this.metrics[4].value = String(stats['rejetees'] ?? 0);
        this.metrics[5].value = String(stats['tauxApprobation'] ?? 0) + '%';
      })
    );
    
    this.sub.add(
      this.demandeService.statsByMonth().subscribe(monthlyStats => {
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
          month: e.month,
          year: e.year,
          count: e.count,
          heightPercent: this.calculateBarPercent(e.count, this.chartMax)
        }));
      })
    );
    this.sub.add(
      this.demandeService.findForValidateurStructure().subscribe(list => this.verifiedByValidateur = list)
    );
    this.sub.add(
      this.demandeService.findForAdminVerif().subscribe(list => this.verifiedByAdminVerif = list)
    );
    this.sub.add(
      this.demandeService.findForAdminApprob().subscribe(list => this.verifiedByApprob = list)
    );

    this.sub.add(
      this.demandeService.statsByStatus().subscribe(s =>
        this.statusDistribution = this.toDistribution(s, k => k, k => this.statusBarClass(k))
      )
    );
    this.sub.add(
      this.demandeService.statsByType().subscribe(t =>
        this.typeDistribution = this.toDistribution(t, k => this.typeLabel(k), k => this.typeBarClass(k))
      )
    );
    this.sub.add(
      this.demandeService.statsByPartie().subscribe(p =>
        this.partieDistribution = this.toDistribution(p, k => this.partieLabel(k), k => 'bar-primary')
      )
    );
  }

  private toDistribution(
    data: Record<string, number>,
    labelFn: (key: string) => string,
    barClassFn: (key: string) => string
  ) {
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

  private calculateBarPercent(count: number, maxCount: number): number {
    if (maxCount === 0 || count === 0) return 0;
    const percentage = Math.round((count / maxCount) * 100);
    return Math.min(Math.max(percentage, 10), 100);
  }

  private updateActivity(): void {
    this.activity = this.notifications.slice(0, 5).map(n => ({
      dotClass: n.read ? 'dot-muted' : 'dot-primary',
      title: n.title,
      description: n.message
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

  metrics = [
    { label: 'À approuver', value: '28',  icon: 'bi-check2-square',  variant: 'primary', change: '+4',  changeClass: 'text-danger',  note: 'ce jour' },
    { label: 'Approuvées',  value: '214', icon: 'bi-check-all',       variant: 'success', change: '+22', changeClass: 'text-success', note: 'ce mois' },
    { label: 'En cours',    value: '11',  icon: 'bi-hourglass-split', variant: 'warning', change: '-2',  changeClass: 'text-success', note: 'vs hier' },
    { label: 'Rejetées',    value: '9',   icon: 'bi-x-octagon',       variant: 'danger',  change: '3',   changeClass: 'text-danger',  note: 'urgentes' },
  ];

  chartBars = [
    { month: 'Jan', value: 51 }, { month: 'Fév', value: 66 },
    { month: 'Mar', value: 42 }, { month: 'Avr', value: 83 },
    { month: 'Mai', value: 72 }, { month: 'Jun', value: 58 },
  ];

  ringStats = [
    { label: 'Approuvées', progress: 88, color: '#10b981', detail: '214 décisions validées' },
    { label: 'À revoir', progress: 41, color: '#f59e0b', detail: '11 dossiers à compléter' },
    { label: 'Rejetées', progress: 28, color: '#d7263d', detail: '9 cas urgents' },
  ];

  progressItems = [
    { label: 'Cadence d’approbation', value: '1.8j', percent: 76, color: '#d7263d' },
    { label: 'Taux de satisfaction', value: '91%', percent: 91, color: '#10b981' },
    { label: 'Retour qualité', value: '7/10', percent: 70, color: '#f59e0b' },
  ];

  activity = [
    { dotClass: 'bg-success', title: 'Demande #D-2044 approuvée', description: 'Validée et transmise au validateur.' },
    { dotClass: 'bg-danger',  title: 'Demande #D-2040 rejetée',   description: 'Motif : documents insuffisants.' },
    { dotClass: 'bg-warning', title: '#D-2039 en attente retour', description: 'Informations complémentaires requises.' },
  ];
}
