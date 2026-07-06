import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);

  loginForm: FormGroup = this.fb.group({
    email:      ['', [Validators.required, Validators.email]],
    password:   ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false]
  });

  submitted   = false;
  isLoading   = false;
  loginError  = '';
  isDarkTheme = false;

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }

  onSubmit(): void {
    this.submitted  = true;
    this.loginError = '';
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    this.auth.login({
      email:    this.loginForm.value.email,
      password: this.loginForm.value.password
    }).subscribe({
      next: () => {
        this.isLoading = false;
        this.auth.redirectByRole();   // redirige selon le rôle
      },
      error: () => {
        this.isLoading  = false;
        this.loginError = 'Email ou mot de passe incorrect.';
      }
    });
  }
}
