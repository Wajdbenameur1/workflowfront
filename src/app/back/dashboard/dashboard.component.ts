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
      'data-bs-theme',
      this.isDarkTheme ? 'dark' : 'light'
    );
  }

  // --- Données dynamiques (à remplacer plus tard par un appel API/service) ---

  metrics: Metric[] = [
    {
      label: 'Revenue',
      value: '$48,240',
      icon: 'bi-currency-dollar',
      variant: 'primary',
      change: '+12.5%',
      changeClass: 'text-success',
      note: 'from last month'
    },
    {
      label: 'Orders',
      value: '1,284',
      icon: 'bi-bag-check',
      variant: 'success',
      change: '+8.2%',
      changeClass: 'text-success',
      note: 'new orders'
    },
    {
      label: 'Customers',
      value: '8,742',
      icon: 'bi-people',
      variant: 'warning',
      change: '+5.1%',
      changeClass: 'text-success',
      note: 'active users'
    },
    {
      label: 'Tickets',
      value: '36',
      icon: 'bi-life-preserver',
      variant: 'danger',
      change: '3 urgent',
      changeClass: 'text-danger',
      note: 'need review'
    }
  ];

  chartBars: ChartBar[] = [
    { month: 'Jan', heightClass: 'bar-42' },
    { month: 'Feb', heightClass: 'bar-58' },
    { month: 'Mar', heightClass: 'bar-51' },
    { month: 'Apr', heightClass: 'bar-72' },
    { month: 'May', heightClass: 'bar-66' },
    { month: 'Jun', heightClass: 'bar-83' }
  ];

  activity: ActivityItem[] = [
    {
      dotClass: 'bg-primary',
      title: 'New campaign launched',
      description: 'Marketing team published the May offer.'
    },
    {
      dotClass: 'bg-success',
      title: 'Payment batch cleared',
      description: '246 invoices were processed successfully.'
    },
    {
      dotClass: 'bg-warning',
      title: 'Support queue rising',
      description: 'Average first response time is 18 minutes.'
    }
  ];

  notifications = [
    { title: 'New user registered', time: '4 minutes ago', link: '/users' },
    { title: 'Revenue target reached', time: '32 minutes ago', link: '/charts' },
    { title: 'Security review completed', time: '1 hour ago', link: '/settings' }
  ];

  recentUsers: RecentUser[] = [
    {
      name: 'Sarah Ahmed',
      email: 'sarah@example.com',
      avatar: 'assets/images/avatar/avatar-1.jpg',
      role: 'Admin',
      team: 'Operations',
      status: 'Active',
      statusBadgeClass: 'text-bg-success',
      joined: 'Jan 12, 2026'
    },
    {
      name: 'Rafi Khan',
      email: 'rafi@example.com',
      avatar: 'assets/images/avatar/avatar-2.jpg',
      role: 'Manager',
      team: 'Sales',
      status: 'Active',
      statusBadgeClass: 'text-bg-success',
      joined: 'Feb 03, 2026'
    },
    {
      name: 'Nadia Islam',
      email: 'nadia@example.com',
      avatar: 'assets/images/avatar/avatar-3.jpg',
      role: 'Editor',
      team: 'Content',
      status: 'Pending',
      statusBadgeClass: 'text-bg-warning',
      joined: 'Mar 18, 2026'
    },
    {
      name: 'Mina Torres',
      email: 'mina@example.com',
      avatar: 'assets/images/avatar/avatar-4.jpg',
      role: 'Viewer',
      team: 'Finance',
      status: 'Suspended',
      statusBadgeClass: 'text-bg-secondary',
      joined: 'Apr 07, 2026'
    },
    {
      name: 'Jon Oliver',
      email: 'jon@example.com',
      avatar: 'assets/images/avatar/avatar-5.jpg',
      role: 'Analyst',
      team: 'Data',
      status: 'Active',
      statusBadgeClass: 'text-bg-success',
      joined: 'Apr 22, 2026'
    }
  ];

  onExport(): void {
    console.log('Export clicked — brancher ici votre logique / service export.');
  }

  onCreateReport(): void {
    console.log('Create Report clicked — brancher ici votre logique métier.');
  }
}