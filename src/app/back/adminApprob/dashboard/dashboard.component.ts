import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-adminapprob-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class AdminApprobDashboardComponent implements OnInit, OnDestroy {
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
