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
    { label: 'Mes demandes', value: '—', icon: 'bi-file-earmark-text', variant: 'primary', note: 'total' },
    { label: 'En cours',     value: '—', icon: 'bi-hourglass-split',   variant: 'warning', note: 'en traitement' },
    { label: 'Validées',     value: '—', icon: 'bi-check-circle',      variant: 'success', note: 'approuvées' },
    { label: 'Rejetées',     value: '—', icon: 'bi-x-circle',          variant: 'danger',  note: 'rejetées' },
  ];

  chartBars = [
    { month: 'Jan', heightClass: 'bar-42' }, { month: 'Fév', heightClass: 'bar-51' },
    { month: 'Mar', heightClass: 'bar-58' }, { month: 'Avr', heightClass: 'bar-66' },
    { month: 'Mai', heightClass: 'bar-72' }, { month: 'Jun', heightClass: 'bar-83' },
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
    if (!this.user?.id) return;
    this.sub.add(
      this.demandeService.statsProfileMetier(this.user.id).subscribe(stats => {
        this.metrics[0].value = String(stats['total']    ?? 0);
        this.metrics[1].value = String(stats['enCours']  ?? 0);
        this.metrics[2].value = String(stats['validees'] ?? 0);
        this.metrics[3].value = String(stats['rejetees'] ?? 0);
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
