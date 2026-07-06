import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { RoleType } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const allowed: RoleType[] = route.data['roles'];
    const userRole = this.auth.getRole();

    if (userRole && allowed.includes(userRole)) return true;

    this.auth.redirectByRole();
    return false;
  }
}
