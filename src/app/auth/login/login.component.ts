import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  submitted = false;
  isLoading = false;
  loginError = '';
  isDarkTheme = false;

  constructor(private fb: FormBuilder, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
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
    this.loginError = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.isLoading = true;

    // TODO: remplacez ce bloc par l'appel à votre service d'authentification, ex :
    // this.authService.login(this.loginForm.value).subscribe({
    //   next: () => this.router.navigate(['/dashboard']),
    //   error: (err) => {
    //     this.loginError = 'Email ou mot de passe incorrect.';
    //     this.isLoading = false;
    //   }
    // });

    setTimeout(() => {
      console.log('Login submitted:', this.loginForm.value);
      this.isLoading = false;
      this.router.navigate(['/dashboard']);
    }, 800);
  }
}