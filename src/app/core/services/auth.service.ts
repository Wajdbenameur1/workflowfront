import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/auth.model';
import { RoleType } from '../models/user.model';

const SESSION_KEY = 'atj_user';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly apiUrl = 'http://localhost:8081/api/auth';

  constructor(private http: HttpClient, private router: Router) {}

  login(req: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, req).pipe(
      tap(user => sessionStorage.setItem(SESSION_KEY, JSON.stringify(user)))
    );
  }

  loginWithUsername(username?: string): Observable<LoginResponse> {
    const options = username ? { params: { username }, withCredentials: true } : { withCredentials: true };
    return this.http.post<LoginResponse>(`${this.apiUrl}/login-username`, null, options).pipe(
      tap(user => sessionStorage.setItem(SESSION_KEY, JSON.stringify(user)))
    );
  }

  forgotPassword(email: string): Observable<{ message: string; temporaryPassword: string }> {
    return this.http.post<{ message: string; temporaryPassword: string }>(
      `${this.apiUrl}/forgot-password`,
      null,
      { params: { email } }
    );
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.router.navigate(['/login']);
  }

  getCurrentUser(): LoginResponse | null {
    const data = sessionStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getCurrentUser();
  }

  getRole(): RoleType | null {
    return this.getCurrentUser()?.role ?? null;
  }

  /** Redirige vers le dashboard correspondant au rôle */
  redirectByRole(): void {
    const role = this.getRole();
    switch (role) {
      case 'ADMIN_VERIFICATEUR':   this.router.navigate(['/adminVerif/dashboard']);          break;
      case 'ADMIN_APPROBATEUR':    this.router.navigate(['/adminApprob/dashboard']);         break;
      case 'PROFIL_METIER':        this.router.navigate(['/profilMetier/dashboard']);        break;
      case 'VALIDATEUR_STRUCTURE': this.router.navigate(['/validateurStructure/dashboard']); break;
      default: this.router.navigate(['/login']);
    }
  }
}
