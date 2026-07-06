import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { CreateUserRequest, RoleType } from '../../../core/models/user.model';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
})
export class AddUserComponent {
  private fb      = inject(FormBuilder);
  private userSvc = inject(UserService);

  sidebarOpen     = true;
  submitted       = false;
  isLoading       = false;
  successMessage  = '';
  errorMessage    = '';
  generatedPassword = '';

  form: FormGroup = this.fb.group({
    prenom: ['', Validators.required],
    nom:    ['', Validators.required],
    post:   ['', Validators.required],
    email:  ['', [Validators.required, Validators.email]],
    password: [{ value: '', disabled: true }, Validators.required],
    role:   ['', Validators.required],
  });

  readonly roles: { label: string; value: RoleType }[] = [
    { label: 'Admin Vérificateur',   value: 'ADMIN_VERIFICATEUR' },
    { label: 'Admin Approbateur',    value: 'ADMIN_APPROBATEUR' },
    { label: 'Profil Métier',        value: 'PROFIL_METIER' },
    { label: 'Validateur Structure', value: 'VALIDATEUR_STRUCTURE' },
  ];

  get f() { return this.form.controls; }

  /** Génère un mot de passe fort aléatoire et le place dans le champ */
  generatePassword(): void {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$!';
    let pwd = '';
    for (let i = 0; i < 12; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.generatedPassword = pwd;
    this.form.get('password')!.setValue(pwd);
  }

  /** Génère l'email au format NOM.PRENOM@attijaribank.com.tn */
  generateEmail(): void {
    const prenom = this.form.get('prenom')?.value?.trim().toUpperCase().replace(/\s+/g, '.');
    const nom    = this.form.get('nom')?.value?.trim().toUpperCase().replace(/\s+/g, '.');
    if (prenom && nom) {
      this.form.get('email')!.setValue(`${nom}.${prenom}@attijaribank.com.tn`);
    }
  }

  onSubmit(): void {
    this.submitted      = true;
    this.successMessage = '';
    this.errorMessage   = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const payload: CreateUserRequest = {
      prenom:   this.form.value.prenom,
      nom:      this.form.value.nom,
      post:     this.form.value.post,
      email:    this.form.value.email,
      password: this.generatedPassword || this.form.getRawValue().password,
      role:     this.form.value.role as RoleType,
    };

    this.userSvc.create(payload).subscribe({
      next: (user) => {
        this.isLoading      = false;
        this.submitted      = false;
        this.successMessage = `Utilisateur ${user.prenom} ${user.nom} créé (ID : ${user.id}) — Email : ${user.email}`;
        this.generatedPassword = '';
        this.form.reset();
      },
      error: (err) => {
        this.isLoading    = false;
        this.errorMessage = `Erreur : ${err.message}`;
      }
    });
  }
}
