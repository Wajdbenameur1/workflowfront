import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-validateur-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class ValidateurStructureDashboardComponent implements OnInit, OnDestroy {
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
