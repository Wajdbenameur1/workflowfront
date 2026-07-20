import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { DemandeService } from '../../../core/services/demande.service';
import { DemandeDto } from '../../../core/models/demande.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-validateur-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class ValidateurStructureDashboardComponent implements OnInit, OnDestroy {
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
    { label: 'À valider',        value: '—', icon: 'bi-clipboard2-check',    variant: 'primary', note: 'en attente' },
    { label: 'Validées',         value: '—', icon: 'bi-check-all',            variant: 'success', note: 'traitées' },
    { label: 'Attente vérif',   value: '—', icon: 'bi-hourglass-split',      variant: 'warning', note: 'en cours' },
    { label: 'Attente approb',  value: '—', icon: 'bi-clock',               variant: 'info',    note: 'pour approbation' },
    { label: 'Non conformes',   value: '—', icon: 'bi-exclamation-triangle', variant: 'danger',  note: 'rejetées' },
    { label: 'Taux validation',  value: '—', icon: 'bi-percent',              variant: 'secondary', note: '%' },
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
    if (!this.user?.id) return;
    this.sub.add(
      this.demandeService.statsValidateurStructure(this.user.id).subscribe(stats => {
        this.metrics[0].value = String(stats['aValider'] ?? 0);
        this.metrics[1].value = String(stats['validees'] ?? 0);
        this.metrics[2].value = String(stats['enAttenteVerif'] ?? 0);
        this.metrics[3].value = String(stats['enAttenteApprob'] ?? 0);
        this.metrics[4].value = String(stats['nonConformes'] ?? 0);
        this.metrics[5].value = String(stats['tauxValidation'] ?? 0) + '%';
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
      this.demandeService.findValidateurMesDemandes(this.user?.id ?? 0).subscribe(list => this.verifiedByValidateur = list)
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
    { label: 'À valider',     value: '19', icon: 'bi-clipboard2-check',    variant: 'primary', change: '+3',  changeClass: 'text-danger',  note: 'ce jour' },
    { label: 'Validées',      value: '87', icon: 'bi-check-all',            variant: 'success', change: '+11', changeClass: 'text-success', note: 'ce mois' },
    { label: 'En attente',    value: '8',  icon: 'bi-hourglass-split',      variant: 'warning', change: '-1',  changeClass: 'text-success', note: 'vs hier' },
    { label: 'Non conformes', value: '4',  icon: 'bi-exclamation-triangle', variant: 'danger',  change: '2',   changeClass: 'text-danger',  note: 'urgentes' },
  ];

  chartBars = [
    { month: 'Jan', value: 58 }, { month: 'Fév', value: 42 },
    { month: 'Mar', value: 72 }, { month: 'Avr', value: 66 },
    { month: 'Mai', value: 51 }, { month: 'Jun', value: 83 },
  ];

  ringStats = [
    { label: 'Conformes', progress: 76, color: '#10b981', detail: '87 structures validées' },
    { label: 'À corriger', progress: 41, color: '#f59e0b', detail: '4 dossiers à revoir' },
    { label: 'Non conformes', progress: 22, color: '#d7263d', detail: '2 cas critiques' },
  ];

  progressItems = [
    { label: 'Niveau de conformité', value: '92%', percent: 92, color: '#10b981' },
    { label: 'Vérifications complètes', value: '84%', percent: 84, color: '#d7263d' },
    { label: 'Dossiers urgents', value: '2', percent: 56, color: '#f59e0b' },
  ];

  activity = [
    { dotClass: 'bg-success', title: 'Structure #S-104 validée',      description: 'Conforme aux normes réglementaires.' },
    { dotClass: 'bg-danger',  title: 'Structure #S-101 non conforme', description: 'Retournée pour correction.' },
    { dotClass: 'bg-warning', title: 'Structure #S-099 en révision',  description: 'Vérification complémentaire requise.' },
  ];
}
