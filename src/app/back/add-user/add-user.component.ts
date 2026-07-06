import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { CreateUserRequest, RoleType } from '../../core/models/user.model';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
})
export class AddUserComponent {
  private fb      = inject(FormBuilder);
  private userSvc = inject(UserService);
  private router  = inject(Router);

  sidebarOpen    = true;
  submitted      = false;
  isLoading      = false;
  showPassword   = false;
  successMessage = '';
  errorMessage   = '';

  form: FormGroup = this.fb.group({
    prenom:   ['', Validators.required],
    nom:      ['', Validators.required],
    post:     ['', Validators.required],
    role:     ['', Validators.required],
    // champs UI seulement (non envoyés au back)
    phone:    ['', Validators.required],
    status:   ['Actif'],
    password: ['', [Validators.required, Validators.minLength(8)]],
    notes:    [''],
  });

  readonly roles: { label: string; value: RoleType }[] = [
    { label: 'Admin Vérificateur',  value: 'ADMIN_VERIFICATEUR' },
    { label: 'Admin Approbateur',   value: 'ADMIN_APPROBATEUR' },
    { label: 'Profil Métier',       value: 'PROFIL_METIER' },
    { label: 'Validateur Structure', value: 'VALIDATEUR_STRUCTURE' },
  ];

  readonly teams = [
    'Opérations', 'Crédit', 'Risk & Conformité',
    'Finance', 'Ressources Humaines', 'Informatique', 'Juridique',
  ];

  readonly roleDescriptions = [
    { name: 'Admin Vérificateur',   desc: 'Vérification des demandes' },
    { name: 'Admin Approbateur',    desc: 'Approbation finale' },
    { name: 'Profil Métier',        desc: 'Soumission de demandes' },
    { name: 'Validateur Structure', desc: 'Validation structurelle' },
  ];

  get f() { return this.form.controls; }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage   = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const payload: CreateUserRequest = {
      nom:    this.form.value.nom,
      prenom: this.form.value.prenom,
      post:   this.form.value.post,
      role:   this.form.value.role as RoleType,
    };

    this.userSvc.create(payload).subscribe({
      next: (user) => {
        this.isLoading     = false;
        this.submitted     = false;
        this.successMessage = `Utilisateur ${user.prenom} ${user.nom} créé avec succès (ID: ${user.id}).`;
        this.form.reset({ status: 'Actif' });
      },
      error: (err) => {
        this.isLoading    = false;
        this.errorMessage = `Erreur lors de la création : ${err.message}`;
        console.error(err);
      }
    });
  }
}
