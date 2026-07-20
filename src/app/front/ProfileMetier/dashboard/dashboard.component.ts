import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { DemandeService } from '../../../core/services/demande.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profilemetier-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class ProfileMetierDashboardComponent implements OnInit, OnDestroy {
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
    { label: 'Total',        value: '—', icon: 'bi-file-earmark-text', variant: 'primary', note: 'demandes' },
    { label: 'En cours',     value: '—', icon: 'bi-hourglass-split',   variant: 'warning', note: 'en traitement' },
    { label: 'Validées',     value: '—', icon: 'bi-check-circle',      variant: 'success', note: 'approuvées' },
    { label: 'Rejetées',     value: '—', icon: 'bi-x-circle',          variant: 'danger',  note: 'rejetées' },
    { label: 'Taux succès',  value: '—', icon: 'bi-percent',           variant: 'secondary', note: '%' },
  ];

  chartBars: { month: string; year: string; heightPercent: number; count: number }[] = [];
  chartTotal = 0;
  chartMax = 0;

  statusDistribution: { label: string; count: number; percent: number; barClass: string }[] = [];
  typeDistribution: { label: string; count: number; percent: number; barClass: string }[] = [];
  partieDistribution: { label: string; count: number; percent: number; barClass: string }[] = [];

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
    if (!this.user?.id) return;
    this.sub.add(
      this.demandeService.statsProfileMetier(this.user.id).subscribe(stats => {
        this.metrics[0].value = String(stats['total'] ?? 0);
        this.metrics[1].value = String(stats['enCours'] ?? 0);
        this.metrics[2].value = String(stats['validees'] ?? 0);
        this.metrics[3].value = String(stats['rejetees'] ?? 0);
        this.metrics[4].value = String(stats['tauxSucces'] ?? 0) + '%';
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
    { label: 'Mes demandes', value: '12', icon: 'bi-file-earmark-text', variant: 'primary', change: '+2', changeClass: 'text-success', note: 'ce mois' },
    { label: 'En cours',     value: '5',  icon: 'bi-hourglass-split',   variant: 'warning', change: '+1', changeClass: 'text-danger',  note: 'en attente' },
    { label: 'Validées',     value: '6',  icon: 'bi-check-circle',      variant: 'success', change: '+5', changeClass: 'text-success', note: 'approuvées' },
    { label: 'Rejetées',     value: '1',  icon: 'bi-x-circle',          variant: 'danger',  change: '0',  changeClass: 'text-muted',   note: 'ce mois' },
  ];

  chartBars = [
    { month: 'Jan', value: 42 }, { month: 'Fév', value: 51 },
    { month: 'Mar', value: 58 }, { month: 'Avr', value: 66 },
    { month: 'Mai', value: 72 }, { month: 'Jun', value: 83 },
  ];

  ringStats = [
    { label: 'En cours', progress: 58, color: '#f59e0b', detail: '5 dossiers actifs' },
    { label: 'Validées', progress: 84, color: '#10b981', detail: '6 dossiers clôturés' },
    { label: 'À compléter', progress: 33, color: '#d7263d', detail: '1 dossier incomplet' },
  ];

  progressItems = [
    { label: 'Complétude', value: '87%', percent: 87, color: '#10b981' },
    { label: 'Temps de réponse', value: '1.2j', percent: 72, color: '#d7263d' },
    { label: 'Qualité du dossier', value: '9/10', percent: 90, color: '#f59e0b' },
  ];

  activity = [
    { dotClass: 'bg-warning', title: 'Demande #D-2041 en attente', description: 'Soumise, en cours de vérification.' },
    { dotClass: 'bg-success', title: 'Demande #D-2038 approuvée',  description: 'Vous pouvez consulter le résultat.' },
    { dotClass: 'bg-danger',  title: 'Demande #D-2031 rejetée',    description: 'Contactez votre responsable.' },
  ];
}
