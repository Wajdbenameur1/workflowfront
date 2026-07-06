import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-adminverif-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class AdminVerifProfileComponent {
  private fb = inject(FormBuilder);
  auth = inject(AuthService);
  user = this.auth.getCurrentUser();

  sidebarOpen = true;
  submitted   = false;

  profileForm: FormGroup = this.fb.group({
    nom:    [this.user?.nom    || '', Validators.required],
    prenom: [this.user?.prenom || '', Validators.required],
    email:  [this.user?.email  || '', [Validators.required, Validators.email]],
  });

  get f() { return this.profileForm.controls; }

  onSubmit() {
    this.submitted = true;
    if (this.profileForm.invalid) return;
    console.log('Profil mis à jour', this.profileForm.value);
  }

  notifications = [
    { title: 'Nouvelle demande soumise', time: 'il y a 5 min',  link: '/adminVerif/dashboard' },
  ];
}
