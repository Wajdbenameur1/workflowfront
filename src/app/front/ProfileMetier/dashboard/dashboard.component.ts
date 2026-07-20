import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profilemetier-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class ProfileMetierDashboardComponent implements OnInit, OnDestroy {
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
