import { Component, inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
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

  sidebarOpen = true;
  isDarkTheme = false;
  isLoading   = false;
  errorMsg    = '';
  successMsg  = '';

  users:             User[]   = [];
  profilsMetierList: User[]   = [];
  verificateursList: User[]   = [];
  searchTerm         = '';
  filterRole         = '';

  // ── Modal édition ──────────────────────────────────────────────
  editingUser:       User | null = null;
  editSubmitted      = false;
  isUpdating         = false;
  selectedEditPmIds  = new Set<number>();
  selectedEditVerifId: number | null = null;  // vérificateur sélectionné pour un PROFIL_METIER

  editForm: FormGroup = this.fb.group({
    prenom: ['', Validators.required],
    nom:    ['', Validators.required],
    post:   ['', Validators.required],
    email:  ['', [Validators.required, Validators.email]],
    role:   ['', Validators.required],
  });

  // ── Modal suppression ──────────────────────────────────────────
  deletingUser: User | null = null;
  isDeleting    = false;

  readonly roles: { label: string; value: RoleType }[] = [
    { label: 'Admin Vérificateur',   value: 'ADMIN_VERIFICATEUR' },
    { label: 'Admin Approbateur',    value: 'ADMIN_APPROBATEUR' },
    { label: 'Profil Métier',        value: 'PROFIL_METIER' },
    { label: 'Validateur Structure', value: 'VALIDATEUR_STRUCTURE' },
  ];

  readonly roleLabel: Record<RoleType, string> = {
    ADMIN_VERIFICATEUR:   'Admin Vérificateur',
    ADMIN_APPROBATEUR:    'Admin Approbateur',
    PROFIL_METIER:        'Profil Métier',
    VALIDATEUR_STRUCTURE: 'Validateur Structure',
  };

  get dashboardRoute(): string {
    return `/${this.adminRole}/dashboard`;
  }

  get addUserRoute(): string {
    return this.adminRole === 'adminVerif' ? '/adminVerif/add-user' : '/adminApprob/add-user';
  }

  get validationDemandesRoute(): string {
    return `/${this.adminRole}/validation-demandes`;
  }

  get mesDemandesRoute(): string {
    return `/${this.adminRole}/mes-demandes`;
  }

  get isEditValidateurStructure(): boolean {
    return this.editForm.get('role')?.value === 'VALIDATEUR_STRUCTURE';
  }

  get isEditProfilMetier(): boolean {
    return this.editForm.get('role')?.value === 'PROFIL_METIER';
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

  ngOnInit(): void {
    this.loadUsers();
    this.userSvc.getAllProfilsMetier().subscribe({
      next: (u) => this.profilsMetierList = u, error: () => {}
    });
    this.userSvc.getAll().subscribe({
      next: (u) => this.verificateursList = u.filter(x => x.role === 'VALIDATEUR_STRUCTURE'),
      error: () => {}
    });
  }

  loadUsers(): void {
    this.isLoading = true;
    this.userSvc.getAll().subscribe({
      next:  (u) => { this.users = u; this.isLoading = false; },
      error: ()  => { this.errorMsg = 'Impossible de charger les utilisateurs.'; this.isLoading = false; }
    });
  }

  // ── Édition ────────────────────────────────────────────────────
  openEdit(user: User): void {
    this.editingUser        = user;
    this.editSubmitted      = false;
    this.errorMsg           = '';
    this.selectedEditPmIds  = new Set(user.profilsMetierIds ?? []);
    // Trouver le vérificateur actuel du profil métier
    this.selectedEditVerifId = this.verificateursList
      .find(v => v.profilsMetierIds?.includes(user.id))?.id ?? null;
    this.editForm.patchValue({
      prenom: user.prenom, nom: user.nom,
      post:   user.post,   email: user.email,
      role:   user.role,
    });
  }

  closeEdit(): void { this.editingUser = null; }

  toggleEditPm(id: number): void {
    if (this.selectedEditPmIds.has(id)) this.selectedEditPmIds.delete(id);
    else this.selectedEditPmIds.add(id);
  }

  isEditPmSelected(id: number): boolean { return this.selectedEditPmIds.has(id); }

  saveEdit(): void {
    this.editSubmitted = true;
    if (this.editForm.invalid || !this.editingUser) return;

    this.isUpdating = true;
    const payload = {
      prenom: this.editForm.value.prenom,
      nom:    this.editForm.value.nom,
      post:   this.editForm.value.post,
      email:  this.editForm.value.email,
      role:   this.editForm.value.role as RoleType,
      password: '',
      profilsMetierIds: this.isEditValidateurStructure
        ? Array.from(this.selectedEditPmIds)
        : (this.editingUser.profilsMetierIds ?? []),
    };

    this.userSvc.update(this.editingUser.id, payload).subscribe({
      next: () => {
        // Si PROFIL_METIER : mettre à jour l'affectation au vérificateur
        if (this.isEditProfilMetier && this.editingUser) {
          const pmId = this.editingUser.id;
          const oldVerif = this.verificateursList.find(v => v.profilsMetierIds?.includes(pmId));
          const newVerifId = this.selectedEditVerifId;

          // Retirer du vérificateur précédent si différent
          if (oldVerif && oldVerif.id !== newVerifId) {
            const updatedIds = (oldVerif.profilsMetierIds ?? []).filter(id => id !== pmId);
            this.userSvc.update(oldVerif.id, {
              prenom: oldVerif.prenom, nom: oldVerif.nom, post: oldVerif.post,
              email: oldVerif.email, password: '', role: oldVerif.role,
              profilsMetierIds: updatedIds,
            }).subscribe();
          }

          // Ajouter au nouveau vérificateur
          if (newVerifId) {
            const newVerif = this.verificateursList.find(v => v.id === newVerifId);
            if (newVerif && !newVerif.profilsMetierIds?.includes(pmId)) {
              const updatedIds = [...(newVerif.profilsMetierIds ?? []), pmId];
              this.userSvc.update(newVerif.id, {
                prenom: newVerif.prenom, nom: newVerif.nom, post: newVerif.post,
                email: newVerif.email, password: '', role: newVerif.role,
                profilsMetierIds: updatedIds,
              }).subscribe();
            }
          }
        }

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
        this.isDeleting   = false;
        this.deletingUser = null;
        this.successMsg   = 'Utilisateur supprimé.';
        this.loadUsers();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: () => { this.isDeleting = false; this.errorMsg = 'Erreur lors de la suppression.'; }
    });
  }

  roleBadgeClass(role: RoleType): string {
    const map: Record<RoleType, string> = {
      ADMIN_VERIFICATEUR:   'text-bg-primary',
      ADMIN_APPROBATEUR:    'text-bg-info',
      PROFIL_METIER:        'text-bg-success',
      VALIDATEUR_STRUCTURE: 'text-bg-warning',
    };
    return map[role] ?? 'text-bg-secondary';
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
