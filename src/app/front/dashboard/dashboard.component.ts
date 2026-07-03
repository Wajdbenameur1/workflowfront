import { Component, HostBinding } from '@angular/core';

interface Metric {
  label: string;
  value: string;
  icon: string;
  variant: 'primary' | 'success' | 'warning' | 'danger';
  change: string;
  changeClass: string;
  note: string;
}

interface ActivityItem {
  dotClass: string;
  title: string;
  description: string;
}

interface RecentUser {
  name: string;
  email: string;
  avatar: string;
  role: string;
  team: string;
  status: 'Active' | 'Pending' | 'Suspended';
  statusBadgeClass: string;
  joined: string;
}

interface ChartBar {
  month: string;
  heightClass: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  // --- Etat de la sidebar (remplace data-sidebar-toggle / data-sidebar-close de main.js) ---
  sidebarOpen = true;

  // --- Etat du thème clair/sombre (remplace data-theme-toggle de main.js) ---
  isDarkTheme = false;

  @HostBinding('class.sidebar-collapsed')
  get sidebarCollapsedClass(): boolean {
    return !this.sidebarOpen;
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute(
      'data-theme',
      this.isDarkTheme ? 'dark' : 'light'
    );
  }

  // --- Données dynamiques (contexte bancaire Attijari) ---

  metrics: Metric[] = [
    {
      label: 'Transactions',
      value: '124 580',
      icon: 'bi-arrow-left-right',
      variant: 'primary',
      change: '+14.3%',
      changeClass: 'text-success',
      note: 'ce mois-ci'
    },
    {
      label: 'Demandes traitées',
      value: '3 240',
      icon: 'bi-file-check',
      variant: 'success',
      change: '+9.7%',
      changeClass: 'text-success',
      note: 'dossiers validés'
    },
    {
      label: 'Clients actifs',
      value: '52 100',
      icon: 'bi-people',
      variant: 'warning',
      change: '+3.2%',
      changeClass: 'text-success',
      note: 'comptes actifs'
    },
    {
      label: 'Alertes',
      value: '18',
      icon: 'bi-exclamation-triangle',
      variant: 'danger',
      change: '4 urgentes',
      changeClass: 'text-danger',
      note: 'à traiter'
    }
  ];

  chartBars: ChartBar[] = [
    { month: 'Jan', heightClass: 'bar-42' },
    { month: 'Fév', heightClass: 'bar-58' },
    { month: 'Mar', heightClass: 'bar-51' },
    { month: 'Avr', heightClass: 'bar-72' },
    { month: 'Mai', heightClass: 'bar-66' },
    { month: 'Jun', heightClass: 'bar-83' }
  ];

  activity: ActivityItem[] = [
    {
      dotClass: 'bg-danger',
      title: 'Virement international validé',
      description: 'Dossier #VIR-20240703 approuvé par le responsable compliance.'
    },
    {
      dotClass: 'bg-success',
      title: 'Lot de virements traité',
      description: '346 ordres de virement exécutés avec succès.'
    },
    {
      dotClass: 'bg-warning',
      title: 'Mise à jour KYC requise',
      description: '23 clients nécessitent une vérification de documents.'
    }
  ];

  notifications = [
    { title: 'Nouvel utilisateur enregistré', time: 'il y a 4 minutes', link: '/users' },
    { title: 'Objectif mensuel atteint', time: 'il y a 32 minutes', link: '/charts' },
    { title: 'Revue de sécurité complétée', time: 'il y a 1 heure', link: '/settings' }
  ];

  recentUsers: RecentUser[] = [
    {
      name: 'Sarah El Amrani',
      email: 'sarah.elamrani@attijari.ma',
      avatar: 'images/avatar/avatar-1.jpg',
      role: 'Administrateur',
      team: 'Opérations',
      status: 'Active',
      statusBadgeClass: 'text-bg-success',
      joined: '12 Jan 2026'
    },
    {
      name: 'Rachid Benali',
      email: 'r.benali@attijari.ma',
      avatar: 'images/avatar/avatar-2.jpg',
      role: 'Responsable',
      team: 'Crédit',
      status: 'Active',
      statusBadgeClass: 'text-bg-success',
      joined: '03 Fév 2026'
    },
    {
      name: 'Nadia Filali',
      email: 'n.filali@attijari.ma',
      avatar: 'images/avatar/avatar-3.jpg',
      role: 'Analyste',
      team: 'Risk',
      status: 'Pending',
      statusBadgeClass: 'text-bg-warning',
      joined: '18 Mar 2026'
    },
    {
      name: 'Karim Tazi',
      email: 'k.tazi@attijari.ma',
      avatar: 'images/avatar/avatar-4.jpg',
      role: 'Consultant',
      team: 'Finance',
      status: 'Suspended',
      statusBadgeClass: 'text-bg-secondary',
      joined: '07 Avr 2026'
    },
    {
      name: 'Imane Berrada',
      email: 'i.berrada@attijari.ma',
      avatar: 'images/avatar/avatar-5.jpg',
      role: 'Auditeur',
      team: 'Conformité',
      status: 'Active',
      statusBadgeClass: 'text-bg-success',
      joined: '22 Avr 2026'
    }
  ];

  onExport(): void {
    console.log('Export clicked — brancher ici votre logique / service export.');
  }

  onCreateReport(): void {
    console.log('Create Report clicked — brancher ici votre logique métier.');
  }
}