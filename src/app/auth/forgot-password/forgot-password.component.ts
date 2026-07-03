import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  submitted = false;
  isLoading = false;
  linkSent = false;
  forgotError = '';

  isDarkTheme = false;

  constructor(private fb: FormBuilder) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute(
      'data-bs-theme',
      this.isDarkTheme ? 'dark' : 'light'
    );
  }

  onSubmit(): void {
    this.submitted = true;
    this.forgotError = '';
    this.linkSent = false;

    if (this.forgotForm.invalid) {
      return;
    }

    this.isLoading = true;

    // TODO: remplacez ce bloc par l'appel à votre service d'authentification, ex :
    // this.authService.sendResetLink(this.forgotForm.value.email).subscribe({
    //   next: () => {
    //     this.linkSent = true;
    //     this.isLoading = false;
    //   },
    //   error: () => {
    //     this.forgotError = "Impossible d'envoyer le lien. Réessayez.";
    //     this.isLoading = false;
    //   }
    // });

    setTimeout(() => {
      console.log('Reset link requested for:', this.forgotForm.value.email);
      this.linkSent = true;
      this.isLoading = false;
    }, 800);
  }
}