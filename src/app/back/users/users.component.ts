import { Component } from '@angular/core';

type UserStatus = 'Active' | 'Pending' | 'Suspended';

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  avatar: string;
  role: string;
  team: string;
  status: UserStatus;
  joined: string;
}

interface MetricCard {
  label: string;
  value: string;
  icon: string;
  variant: 'primary' | 'success' | 'warning' | 'danger';
  metaValue: string;
  metaValueClass: string;
  metaLabel: string;
}

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss'],
})
export class UsersComponent {
  searchTerm = '';

  metrics: MetricCard[] = [
    {
      label: 'Total Users',
      value: '8,742',
      icon: 'bi-people',
      variant: 'primary',
      metaValue: '+5.1%',
      metaValueClass: 'text-success',
      metaLabel: 'this month',
    },
    {
      label: 'Active',
      value: '7,980',
      icon: 'bi-check2-circle',
      variant: 'success',
      metaValue: '91%',
      metaValueClass: 'text-success',
      metaLabel: 'healthy accounts',
    },
    {
      label: 'Pending',
      value: '184',
      icon: 'bi-hourglass-split',
      variant: 'warning',
      metaValue: '12',
      metaValueClass: 'text-warning',
      metaLabel: 'need approval',
    },
    {
      label: 'Suspended',
      value: '38',
      icon: 'bi-slash-circle',
      variant: 'danger',
      metaValue: '4',
      metaValueClass: 'text-danger',
      metaLabel: 'flagged today',
    },
  ];

  // TODO: remplacer par un appel à votre UserService.getAll() (idéalement paginé côté serveur)
  users: UserRow[] = [
    {
      id: '1',
      fullName: 'Sarah Ahmed',
      email: 'sarah@example.com',
      avatar: 'assets/images/avatar/avatar-1.jpg',
      role: 'Admin',
      team: 'Operations',
      status: 'Active',
      joined: 'Jan 12, 2026',
    },
    {
      id: '2',
      fullName: 'Rafi Khan',
      email: 'rafi@example.com',
      avatar: 'assets/images/avatar/avatar-2.jpg',
      role: 'Manager',
      team: 'Sales',
      status: 'Active',
      joined: 'Feb 03, 2026',
    },
    {
      id: '3',
      fullName: 'Nadia Islam',
      email: 'nadia@example.com',
      avatar: 'assets/images/avatar/avatar-3.jpg',
      role: 'Editor',
      team: 'Content',
      status: 'Pending',
      joined: 'Mar 18, 2026',
    },
    {
      id: '4',
      fullName: 'Mina Torres',
      email: 'mina@example.com',
      avatar: 'assets/images/avatar/avatar-4.jpg',
      role: 'Viewer',
      team: 'Finance',
      status: 'Suspended',
      joined: 'Apr 07, 2026',
    },
    {
      id: '5',
      fullName: 'Jon Oliver',
      email: 'jon@example.com',
      avatar: 'assets/images/avatar/avatar-5.jpg',
      role: 'Analyst',
      team: 'Data',
      status: 'Active',
      joined: 'Apr 22, 2026',
    },
  ];

  get filteredUsers(): UserRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      return this.users;
    }
    return this.users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.role.toLowerCase().includes(term) ||
        u.team.toLowerCase().includes(term)
    );
  }

  statusBadgeClass(status: UserStatus): string {
    switch (status) {
      case 'Active':
        return 'text-bg-success';
      case 'Pending':
        return 'text-bg-warning';
      case 'Suspended':
        return 'text-bg-secondary';
      default:
        return 'text-bg-secondary';
    }
  }
}