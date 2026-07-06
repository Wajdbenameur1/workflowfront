import { Component, HostBinding, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-adminapprob-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class AdminApprobDashboardComponent {
  auth = inject(AuthService);
  user = this.auth.getCurrentUser();

  sidebarOpen = true;
  isDarkTheme = false;

  @HostBinding('class.sidebar-collapsed') get collapsed() { return !this.sidebarOpen; }
  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }

  metrics = [
    { label: 'À approuver',    value: '28',  icon: 'bi-check2-square',  variant: 'primary', change: '+4',  changeClass: 'text-danger',  note: 'ce jour' },
    { label: 'Approuvées',     value: '214', icon: 'bi-check-all',       variant: 'success', change: '+22', changeClass: 'text-success', note: 'ce mois' },
    { label: 'En cours',       value: '11',  icon: 'bi-hourglass-split', variant: 'warning', change: '-2',  changeClass: 'text-success', note: 'vs hier' },
    { label: 'Rejetées',       value: '9',   icon: 'bi-x-octagon',       variant: 'danger',  change: '3',   changeClass: 'text-danger',  note: 'urgentes' },
  ];

  chartBars = [
    { month: 'Jan', heightClass: 'bar-51' }, { month: 'Fév', heightClass: 'bar-66' },
    { month: 'Mar', heightClass: 'bar-42' }, { month: 'Avr', heightClass: 'bar-83' },
    { month: 'Mai', heightClass: 'bar-72' }, { month: 'Jun', heightClass: 'bar-58' },
  ];

  activity = [
    { dotClass: 'bg-success', title: 'Demande #D-2044 approuvée',  description: 'Validée et transmise au validateur.' },
    { dotClass: 'bg-danger',  title: 'Demande #D-2040 rejetée',    description: 'Motif : documents insuffisants.' },
    { dotClass: 'bg-warning', title: '#D-2039 en attente retour',  description: 'Informations complémentaires requises.' },
  ];

  notifications = [
    { title: '4 demandes à approuver', time: 'il y a 10 min', link: '/adminApprob/dashboard' },
  ];
}
