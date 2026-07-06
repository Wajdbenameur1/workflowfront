import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-validateur-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ValidateurStructureProfileComponent {
  private fb = inject(FormBuilder);
  auth = inject(AuthService);
  user = this.auth.getCurrentUser();
  submitted = false;

  profileForm: FormGroup = this.fb.group({
    nom:    [this.user?.nom    || '', Validators.required],
    prenom: [this.user?.prenom || '', Validators.required],
    email:  [this.user?.email  || '', [Validators.required, Validators.email]],
  });

  get f() { return this.profileForm.controls; }
  onSubmit() { this.submitted = true; }
}
