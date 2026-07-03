import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {
  sidebarOpen = true;
  submitted = false;

  admin = {
    name: 'Admin Hasan',
    role: 'Product Administrator',
    email: 'admin@example.com',
    department: 'Product Ops',
    timezone: 'Asia/Dhaka',
    avatar: 'assets/images/avatar/avatar.jpg'
  };

  notifications = [
    { title: 'New user registered', time: '4 minutes ago', link: '/dashboard' },
    { title: 'Revenue target reached', time: '32 minutes ago', link: '/dashboard' },
    { title: 'Security review completed', time: '1 hour ago', link: '/profile' }
  ];

  profileForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.profileForm = this.fb.group({
      name: [this.admin.name, Validators.required],
      email: [this.admin.email, [Validators.required, Validators.email]],
      bio: ['Focused on clean admin workflows, reusable UI systems, and reliable operations.']
    });
  }

  get f() {
    return this.profileForm.controls;
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onSubmit(): void {
    this.submitted = true;
    if (this.profileForm.invalid) {
      return;
    }
    // TODO: brancher sur ton service (ex: this.profileService.update(this.profileForm.value))
    console.log('Profil sauvegardé', this.profileForm.value);
  }
}