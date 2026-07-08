import { Component, inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { User, RoleType } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-gestion-users',
  templateUrl: './gestion-users.component.html',
  styleUrls: ['./gestion-users.component.scss'],
})
export class GestionUsersComponent implements OnInit {
  @Input() adminRole: 'adminVerif' | 'adminApprob' = 'adminVerif';

  private userSvc = inject(UserService);
  private fb      = inject(FormBuilder);
  auth            = inject(AuthService);
  private router  = inject(Router);

  sidebarOpen = true;
  isDarkTheme = false;
  isLoading   = false;
  errorMsg    = '';
  successMsg  = '';

  users:      User[]  = [];
  searchTerm  = '';
  filterRole  = '';

  // Modal édition
  editingUser: User | null = null;
  editForm: FormGroup = this.fb.group({
    prenom: ['', Validators.required],
    nom:    ['', Validators.required],
    post:   ['', Validators.required],
    email:  ['', [Validators.required, Validators.email]],
    role:   ['', Validators.required],
  });
  isUpdating  = false;
  editSubmitted = false;

  // Confirmation suppression
  deletingUser: User | null = null;
  isDeleting   = false;

  readonly roles: { label: string; value: RoleType }[] = [
    { label: 'Admin Vérificateur',   value: 'ADMIN_VERIFICATEUR' },
    { label: 'Admin Approbateur',    value: 'ADMIN_APPROBATEUR' },
    { label: 'Profil Métier',        value: 'PROFIL_METIER' },
    { label: 'Validateur Structure', value: 'VALIDATEUR_STRUCTURE' },
  ];

  get roleLabel(): Record<RoleType, string> {
    return {
      ADMIN_VERIFICATEUR:   'Admin Vérificateur',
      ADMIN_APPROBATEUR:    'Admin Approbateur',
      PROFIL_METIER:        'Profil Métier',
      VALIDATEUR_STRUCTURE: 'Validateur Structure',
    };
  }

  get dashboardRoute(): string {
    return `/${this.adminRole}/dashboard`;
  }

  get addUserRoute(): string {
    return this.adminRole === 'adminVerif' ? '/adminVerif/add-user' : '/adminApprob/add-user';
  }

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.isLoading = true;
    this.userSvc.getAll().subscribe({
      next:  (u) => { this.users = u; this.isLoading = false; },
      error: ()  => { this.errorMsg = 'Impossible de charger les utilisateurs.'; this.isLoading = false; }
    });
  }

  get filtered(): User[] {
    return this.users.filter(u => {
      const matchSearch = !this.searchTerm ||
        `${u.prenom} ${u.nom} ${u.email} ${u.post}`.toLowerCase()
          .includes(this.searchTerm.toLowerCase());
      const matchRole = !this.filterRole || u.role === this.filterRole;
      return matchSearch && matchRole;
    });
  }

  // ── Édition ────────────────────────────────────────────────────
  openEdit(user: User): void {
    this.editingUser  = user;
    this.editSubmitted = false;
    this.errorMsg     = '';
    this.editForm.patchValue({
      prenom: user.prenom, nom: user.nom,
      post:   user.post,   email: user.email,
      role:   user.role,
    });
  }

  closeEdit(): void { this.editingUser = null; }

  saveEdit(): void {
    this.editSubmitted = true;
    if (this.editForm.invalid || !this.editingUser) return;
    this.isUpdating = true;
    const payload = {
      ...this.editForm.value,
      password:        '',
      profilsMetierIds: this.editingUser.profilsMetierIds ?? [],
    };
    this.userSvc.update(this.editingUser.id, payload).subscribe({
      next: () => {
        this.isUpdating  = false;
        this.editingUser = null;
        this.successMsg  = 'Utilisateur mis à jour.';
        this.loadUsers();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: () => { this.isUpdating = false; this.errorMsg = 'Erreur lors de la mise à jour.'; }
    });
  }

  // ── Suppression ────────────────────────────────────────────────
  confirmDelete(user: User): void { this.deletingUser = user; }
  cancelDelete():             void { this.deletingUser = null; }

  doDelete(): void {
    if (!this.deletingUser) return;
    this.isDeleting = true;
    this.userSvc.delete(this.deletingUser.id).subscribe({
      next: () => {
        this.isDeleting  = false;
        this.deletingUser = null;
        this.successMsg  = 'Utilisateur supprimé.';
        this.loadUsers();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: () => { this.isDeleting = false; this.errorMsg = 'Erreur lors de la suppression.'; }
    });
  }

  roleBadgeClass(role: RoleType): string {
    const m: Record<RoleType, string> = {
      ADMIN_VERIFICATEUR:   'text-bg-primary',
      ADMIN_APPROBATEUR:    'text-bg-info',
      PROFIL_METIER:        'text-bg-success',
      VALIDATEUR_STRUCTURE: 'text-bg-warning',
    };
    return m[role] ?? 'text-bg-secondary';
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
