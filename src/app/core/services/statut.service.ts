import { Injectable } from '@angular/core';
import { RoleType } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class StatutService {

  label(status: string, role: RoleType | null): string {
    const map: Record<string, string> = {
      ATTENTE:                    'En attente',
      VALIDE_ADMIN_VERIFICATEUR:  'Validé par Validateur Structure',
      VALIDE_ADMIN_APPROBATEUR:   'Vérifié par Admin Vérificateur',
      VALIDE:                     'Approuvé par Admin Approbateur',
      REJETE:                     'Rejeté',
    };
    return map[status] ?? status;
  }

  badgeClass(status: string, role: RoleType | null): string {
    const map: Record<string, string> = {
      ATTENTE:                    'text-bg-warning',
      VALIDE_ADMIN_VERIFICATEUR:  'text-bg-info',
      VALIDE_ADMIN_APPROBATEUR:   'text-bg-primary',
      VALIDE:                     'text-bg-success',
      REJETE:                     'text-bg-danger',
    };
    return map[status] ?? 'text-bg-secondary';
  }
}
