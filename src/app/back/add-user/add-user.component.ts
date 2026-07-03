import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss'],
})
export class AddUserComponent {
  private fb = inject(FormBuilder);

  submitted = false;

  form: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    role: ['', Validators.required],
    team: ['', Validators.required],
    notes: [''],
  });

  readonly roles = ['Admin', 'Manager', 'Editor', 'Viewer'];
  readonly teams = ['Operations', 'Sales', 'Content', 'Finance'];

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // TODO: brancher sur votre service (UserService.create(this.form.value))
    console.log('New user payload:', this.form.value);
  }
}