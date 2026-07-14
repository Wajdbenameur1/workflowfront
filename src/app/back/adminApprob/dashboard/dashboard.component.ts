import { Component, HostBinding, inject, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, AppNotification } from '../../../core/services/notification.service';
import { DemandeService } from '../../../core/services/demande.service';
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
    { label: 'Rejetées',    value: '—', icon: 'bi-x-octagon',       variant: 'danger',  note: 'rejetées' },
  ];

  chartBars = [
    { month: 'Jan', heightClass: 'bar-51' }, { month: 'Fév', heightClass: 'bar-66' },
    { month: 'Mar', heightClass: 'bar-42' }, { month: 'Avr', heightClass: 'bar-83' },
    { month: 'Mai', heightClass: 'bar-72' }, { month: 'Jun', heightClass: 'bar-58' },
  ];

  activity: { dotClass: string; title: string; description: string }[] = [];

  ngOnInit(): void {
    if (this.user?.id) this.notifService.loadForUser(this.user.id);
    this.sub.add(this.notifService.notifications.subscribe(n => this.notifications = n));
    this.sub.add(this.notifService.unreadCount.subscribe(c => this.unreadCount = c));
    this.loadStats();
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }

  private loadStats(): void {
    this.sub.add(
      this.demandeService.statsAdminApprob().subscribe(stats => {
        this.metrics[0].value = String(stats['aApprouver'] ?? 0);
        this.metrics[1].value = String(stats['approuvees'] ?? 0);
        this.metrics[2].value = String(stats['enCours']    ?? 0);
        this.metrics[3].value = String(stats['rejetees']   ?? 0);
      })
    );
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
