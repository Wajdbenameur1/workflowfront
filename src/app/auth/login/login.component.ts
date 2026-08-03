import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  private fb   = inject(FormBuilder);
  private auth = inject(AuthService);

  loginMethod: 'password' = 'password';

  passwordForm: FormGroup = this.fb.group({
    email:      ['', [Validators.required, Validators.email]],
    password:   ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false]
  });

  submitted   = false;
  isLoading   = false;
  loginError  = '';
  isDarkTheme = false;

  ngOnInit(): void {
    this.isLoading = false;
  }

  toggleTheme(): void {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }

  onPasswordLogin(): void {
    this.submitted  = true;
    this.loginError = '';
    if (this.passwordForm.invalid) return;

    this.isLoading = true;
    this.auth.login({
      email:    this.passwordForm.value.email,
      password: this.passwordForm.value.password
    }).subscribe({
      next: () => {
        this.isLoading = false;
        this.auth.redirectByRole();
      },
      error: () => {
        this.isLoading  = false;
        this.loginError = 'Email ou mot de passe incorrect.';
      }
    });
  }

  onSessionLogin(): void {}
}
