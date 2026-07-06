import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);

  forgotForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  submitted         = false;
  isLoading         = false;
  isDarkTheme       = false;
  forgotError       = '';
  successMessage    = '';
  temporaryPassword = '';

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }

  onSubmit(): void {
    this.submitted      = true;
    this.forgotError    = '';
    this.successMessage = '';
    this.temporaryPassword = '';

    if (this.forgotForm.invalid) return;

    this.isLoading = true;

    this.auth.forgotPassword(this.forgotForm.value.email).subscribe({
      next: (res) => {
        this.isLoading         = false;
        this.successMessage    = res.message;
        this.temporaryPassword = res.temporaryPassword;
        this.forgotForm.reset();
        this.submitted = false;
      },
      error: (err) => {
        this.isLoading   = false;
        this.forgotError = err.error ?? 'Erreur lors de la réinitialisation.';
      }
    });
  }
}
