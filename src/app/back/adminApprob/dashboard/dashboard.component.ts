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
    this.notifService.connect(['/topic/demandes/admin-approb', '/topic/demandes/rejete']);
    this.sub.add(this.notifService.notifications.subscribe(n => this.notifications = n));
    this.sub.add(this.notifService.unreadCount.subscribe(c => this.unreadCount = c));
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
    this.notifService.disconnect();
  }

  markAllRead(): void { this.notifService.markAllRead(); }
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
    { month: 'Jan', heightClass: 'bar-51' }, { month: 'Fév', heightClass: 'bar-66' },
    { month: 'Mar', heightClass: 'bar-42' }, { month: 'Avr', heightClass: 'bar-83' },
    { month: 'Mai', heightClass: 'bar-72' }, { month: 'Jun', heightClass: 'bar-58' },
  ];

  activity = [
    { dotClass: 'bg-success', title: 'Demande #D-2044 approuvée', description: 'Validée et transmise au validateur.' },
    { dotClass: 'bg-danger',  title: 'Demande #D-2040 rejetée',   description: 'Motif : documents insuffisants.' },
    { dotClass: 'bg-warning', title: '#D-2039 en attente retour', description: 'Informations complémentaires requises.' },
  ];
}
