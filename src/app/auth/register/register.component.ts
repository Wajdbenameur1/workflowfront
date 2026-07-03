import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  submitted = false;
  isLoading = false;
  registerError = '';
  isDarkTheme = false;

  constructor(private fb: FormBuilder, private router: Router) {
    this.registerForm = this.fb.group({
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      terms: [false, [Validators.requiredTrue]]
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
    this.registerError = '';

    if (this.registerForm.invalid) {
      return;
    }

    this.isLoading = true;

    // TODO: remplacez ce bloc par l'appel à votre service d'authentification, ex :
    // this.authService.register(this.registerForm.value).subscribe({
    //   next: () => this.router.navigate(['/login']),
    //   error: (err) => {
    //     this.registerError = "Une erreur est survenue lors de l'inscription.";
    //     this.isLoading = false;
    //   }
    // });

    setTimeout(() => {
      console.log('Register submitted:', this.registerForm.value);
      this.isLoading = false;
      this.router.navigate(['/login']);
    }, 800);
  }
}