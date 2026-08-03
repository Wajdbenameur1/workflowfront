import { Component, inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { CreateUserRequest, RoleType, User } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
})
export class AddUserComponent implements OnInit {
  @Input() adminRole: 'adminVerif' | 'adminApprob' = 'adminVerif';

  private fb      = inject(FormBuilder);
  private userSvc = inject(UserService);
  auth            = inject(AuthService);

  sidebarOpen       = true;
  submitted         = false;
  isLoading         = false;
  successMessage    = '';
  errorMessage      = '';
  generatedPassword = '';

  profilsMetierList:    User[]         = [];
  verificateursList:    User[]         = [];
  selectedPmIds:        Set<number>    = new Set();
  selectedVerifId:      number | null  = null;

  form: FormGroup = this.fb.group({
    prenom:   ['', Validators.required],
    nom:      ['', Validators.required],
    post:     ['', Validators.required],
    email:    ['', [Validators.required, Validators.email]],
    username: ['', Validators.required],
    password: [{ value: '', disabled: true }],
    role:     ['', Validators.required],
  });

  readonly roles: { label: string; value: RoleType }[] = [
    { label: 'Admin Vérificateur',   value: 'ADMIN_VERIFICATEUR' },
    { label: 'Admin Approbateur',    value: 'ADMIN_APPROBATEUR' },
    { label: 'Profil Métier',        value: 'PROFIL_METIER' },
    { label: 'Validateur Structure', value: 'VALIDATEUR_STRUCTURE' },
  ];

  get f() { return this.form.controls; }
  get isValidateurStructure(): boolean { return this.form.get('role')?.value === 'VALIDATEUR_STRUCTURE'; }
  get isProfilMetier():        boolean { return this.form.get('role')?.value === 'PROFIL_METIER'; }

  get dashboardRoute(): string { return `/${this.adminRole}/dashboard`; }
  get usersRoute():     string { return `/${this.adminRole}/users`; }
  get addUserRoute():   string { return `/${this.adminRole}/add-user`; }
  get profileRoute():   string { return `/${this.adminRole}/profile`; }
  get mesDemandesRoute(): string { return `/${this.adminRole}/mes-demandes`; }
  get validationDemandesRoute(): string { return `/${this.adminRole}/validation-demandes`; }
  get roleLabel():      string { return this.adminRole === 'adminVerif' ? 'Admin Vérificateur' : 'Admin Approbateur'; }

  ngOnInit(): void {
    this.userSvc.getAllProfilsMetier().subscribe({
      next: (users) => this.profilsMetierList = users,
      error: () => {}
    });
    this.userSvc.getAll().subscribe({
      next: (users) => this.verificateursList = users.filter(u => u.role === 'VALIDATEUR_STRUCTURE'),
      error: () => {}
    });
  }

  togglePm(id: number): void {
    if (this.selectedPmIds.has(id)) this.selectedPmIds.delete(id);
    else this.selectedPmIds.add(id);
  }

  isPmSelected(id: number): boolean { return this.selectedPmIds.has(id); }

  generatePassword(): void {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$!';
    let pwd = '';
    for (let i = 0; i < 12; i++) pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    this.generatedPassword = pwd;
    this.form.get('password')!.setValue(pwd);
  }

  generateEmail(): void {
    const prenom = this.form.get('prenom')?.value?.trim().toUpperCase().replace(/\s+/g, '.');
    const nom    = this.form.get('nom')?.value?.trim().toUpperCase().replace(/\s+/g, '.');
    if (prenom && nom) this.form.get('email')!.setValue(`${nom}.${prenom}@attijaribank.com.tn`);
  }

  onSubmit(): void {
    this.submitted    = true;
    this.successMessage = '';
    this.errorMessage   = '';

    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (this.isValidateurStructure && this.selectedPmIds.size === 0) {
      this.errorMessage = 'Veuillez sélectionner au moins un Profil Métier.';
      return;
    }

    // Générer un mot de passe automatiquement si l'admin n'en a pas saisi
    if (!this.generatedPassword && !this.form.getRawValue().password) {
      this.generatePassword();
    }

    this.isLoading = true;
    const payload: CreateUserRequest = {
      prenom:          this.form.value.prenom,
      nom:             this.form.value.nom,
      post:            this.form.value.post,
      email:           this.form.value.email,
      username:        this.form.value.username,
      password:        this.generatedPassword || this.form.getRawValue().password || undefined,
      role:            this.form.value.role as RoleType,
      profilsMetierIds: Array.from(this.selectedPmIds),
    };

    this.userSvc.create(payload).subscribe({
      next: (user) => {
        if (this.isProfilMetier && this.selectedVerifId) {
          const verif = this.verificateursList.find(v => v.id === this.selectedVerifId);
          if (verif) {
            const updatedPmIds = [...(verif.profilsMetierIds ?? []), user.id];
            this.userSvc.update(verif.id, {
              prenom: verif.prenom, nom: verif.nom, post: verif.post,
              email: verif.email, password: '', role: verif.role,
              profilsMetierIds: updatedPmIds,
            }).subscribe();
          }
        }
        this.isLoading    = false;
        this.submitted    = false;
        this.successMessage = `Utilisateur ${user.prenom} ${user.nom} créé (ID : ${user.id})`;
        this.generatedPassword = '';
        this.selectedPmIds.clear();
        this.selectedVerifId = null;
        this.form.reset();
      },
      error: (err) => { this.isLoading = false; this.errorMessage = `Erreur : ${err.message}`; }
    });
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
}
