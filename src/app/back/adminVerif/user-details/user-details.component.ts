import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

interface ActivityItem {
  label: string;
  time: string;
  dotClass: 'bg-primary' | 'bg-success' | 'bg-warning' | 'bg-danger';
}

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss'],
})
export class UserDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);

  userId: string | null = null;

  // TODO: remplacer par un appel à votre UserService.getById(userId)
  user = {
    fullName: 'Sarah Ahmed',
    title: 'Senior Administrator',
    status: 'Active Account',
    coverImage: 'assets/images/png/dasher-ui-bootstrap-5.jpg',
    avatar: 'assets/images/avatar/avatar-1.jpg',
    email: 'sarah@example.com',
    phone: '+1 555 0184',
    team: 'Operations',
    location: 'New York, USA',
    role: 'Admin',
    lastLogin: 'Today',
    activeProjects: 14,
  };

  activity: ActivityItem[] = [
    { label: 'Updated billing permissions', time: '2 hours ago', dotClass: 'bg-primary' },
    { label: 'Approved new teammate', time: 'Yesterday', dotClass: 'bg-success' },
    { label: 'Changed password', time: 'Apr 30, 2026', dotClass: 'bg-warning' },
  ];

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id');
    // TODO: si userId existe, charger le vrai utilisateur ici
  }

  onEditUser(): void {
    // TODO: naviguer vers la page d'édition ou ouvrir un modal
    console.log('Edit user', this.userId ?? this.user.email);
  }
}