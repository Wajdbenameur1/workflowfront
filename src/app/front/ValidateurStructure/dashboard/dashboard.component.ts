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
    const topics = ['/topic/demandes/admin-verif'];
    if (this.user?.id) topics.push(`/topic/demandes/user/${this.user.id}`);
    this.notifService.connect(topics);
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
    { label: 'À valider',     value: '19', icon: 'bi-clipboard2-check',    variant: 'primary', change: '+3',  changeClass: 'text-danger',  note: 'ce jour' },
    { label: 'Validées',      value: '87', icon: 'bi-check-all',            variant: 'success', change: '+11', changeClass: 'text-success', note: 'ce mois' },
    { label: 'En attente',    value: '8',  icon: 'bi-hourglass-split',      variant: 'warning', change: '-1',  changeClass: 'text-success', note: 'vs hier' },
    { label: 'Non conformes', value: '4',  icon: 'bi-exclamation-triangle', variant: 'danger',  change: '2',   changeClass: 'text-danger',  note: 'urgentes' },
  ];

  chartBars = [
    { month: 'Jan', heightClass: 'bar-58' }, { month: 'Fév', heightClass: 'bar-42' },
    { month: 'Mar', heightClass: 'bar-72' }, { month: 'Avr', heightClass: 'bar-66' },
    { month: 'Mai', heightClass: 'bar-51' }, { month: 'Jun', heightClass: 'bar-83' },
  ];

  activity = [
    { dotClass: 'bg-success', title: 'Structure #S-104 validée',      description: 'Conforme aux normes réglementaires.' },
    { dotClass: 'bg-danger',  title: 'Structure #S-101 non conforme', description: 'Retournée pour correction.' },
    { dotClass: 'bg-warning', title: 'Structure #S-099 en révision',  description: 'Vérification complémentaire requise.' },
  ];
}
