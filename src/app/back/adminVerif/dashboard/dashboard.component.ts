import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-adminverif-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class AdminVerifDashboardComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  notifService = inject(NotificationService);
  user = this.auth.getCurrentUser();

  sidebarOpen = true;
  isDarkTheme = false;
  notifications: AppNotification[] = [];
  unreadCount = 0;
  private sub = new Subscription();

  @HostBinding('class.sidebar-collapsed') get collapsed() { return !this.sidebarOpen; }

  ngOnInit(): void {
    if (this.user?.id) this.notifService.loadForUser(this.user.id);
    this.sub.add(this.notifService.notifications.subscribe(n => this.notifications = n));
    this.sub.add(this.notifService.unreadCount.subscribe(c => this.unreadCount = c));
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }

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
    { label: 'Demandes à vérifier', value: '42',  icon: 'bi-clipboard-check', variant: 'primary', change: '+5',  changeClass: 'text-danger',  note: 'ce mois' },
    { label: 'Vérifiées',           value: '128', icon: 'bi-check2-circle',   variant: 'success', change: '+18', changeClass: 'text-success', note: 'total' },
    { label: 'En attente',          value: '17',  icon: 'bi-hourglass-split', variant: 'warning', change: '-3',  changeClass: 'text-success', note: 'vs hier' },
    { label: 'Rejetées',            value: '6',   icon: 'bi-x-circle',        variant: 'danger',  change: '2',   changeClass: 'text-danger',  note: 'urgentes' },
  ];

  chartBars = [
    { month: 'Jan', value: 42 }, { month: 'Fév', value: 58 },
    { month: 'Mar', value: 51 }, { month: 'Avr', value: 72 },
    { month: 'Mai', value: 66 }, { month: 'Jun', value: 83 },
  ];

  ringStats = [
    { label: 'À vérifier', progress: 72, color: '#d7263d', detail: '18 dossiers urgents' },
    { label: 'Vérifiées', progress: 86, color: '#10b981', detail: '128 traitements clôturés' },
    { label: 'En attente', progress: 54, color: '#f59e0b', detail: '17 dossiers retenus' },
  ];

  progressItems = [
    { label: 'Temps moyen de traitement', value: '2.4j', percent: 82, color: '#d7263d' },
    { label: 'Taux de conformité', value: '94%', percent: 94, color: '#10b981' },
    { label: 'Dossiers prioritaires', value: '18', percent: 68, color: '#f59e0b' },
  ];

  activity = [
    { dotClass: 'bg-danger',  title: 'Demande #D-2041 soumise',   description: 'En attente de vérification.' },
    { dotClass: 'bg-success', title: 'Demande #D-2038 vérifiée',  description: 'Transmise à l\'approbateur.' },
    { dotClass: 'bg-warning', title: 'Document manquant #D-2035', description: 'Relance client requise.' },
  ];
}
