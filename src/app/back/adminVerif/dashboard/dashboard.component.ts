import { Component, HostBinding, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-adminverif-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class AdminVerifDashboardComponent {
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
    { label: 'Demandes à vérifier', value: '42',    icon: 'bi-clipboard-check', variant: 'primary', change: '+5',   changeClass: 'text-danger',  note: 'ce mois' },
    { label: 'Vérifiées',           value: '128',   icon: 'bi-check2-circle',   variant: 'success', change: '+18',  changeClass: 'text-success', note: 'total' },
    { label: 'En attente',          value: '17',    icon: 'bi-hourglass-split', variant: 'warning', change: '-3',   changeClass: 'text-success', note: 'vs hier' },
    { label: 'Rejetées',            value: '6',     icon: 'bi-x-circle',        variant: 'danger',  change: '2',    changeClass: 'text-danger',  note: 'urgentes' },
  ];

  chartBars = [
    { month: 'Jan', heightClass: 'bar-42' }, { month: 'Fév', heightClass: 'bar-58' },
    { month: 'Mar', heightClass: 'bar-51' }, { month: 'Avr', heightClass: 'bar-72' },
    { month: 'Mai', heightClass: 'bar-66' }, { month: 'Jun', heightClass: 'bar-83' },
  ];

  activity = [
    { dotClass: 'bg-danger',  title: 'Demande #D-2041 soumise',   description: 'En attente de vérification.' },
    { dotClass: 'bg-success', title: 'Demande #D-2038 vérifiée',  description: 'Transmise à l\'approbateur.' },
    { dotClass: 'bg-warning', title: 'Document manquant #D-2035', description: 'Relance client requise.' },
  ];

  notifications = [
    { title: 'Nouvelle demande soumise', time: 'il y a 5 min',  link: '/adminVerif/dashboard' },
    { title: '3 demandes en attente',    time: 'il y a 30 min', link: '/adminVerif/dashboard' },
  ];
}
