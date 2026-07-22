import { Injectable } from '@angular/core';
import { RoleType } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class StatutService {

  label(status: string, role: RoleType | null): string {
    const map: Record<string, string> = {
      ATTENTE:                    'En attente',
      VALIDE_VERIFICATEUR_STRUCTURE: 'Validé par Validateur Structure',
      VALIDE_ADMIN_VERIFICATEUR:  'Vérifié par Admin Vérificateur',
      VALIDE_ADMIN_APPROBATEUR:   'Approuvé par Admin Approbateur',
      VALIDE:                     'Approuvé (ancien statut)',
      REJETE:                     'Rejeté',
    };
    return map[status] ?? status;
  }

  badgeClass(status: string, role: RoleType | null): string {
    const map: Record<string, string> = {
      ATTENTE:                    'text-bg-warning',
      VALIDE_VERIFICATEUR_STRUCTURE: 'text-bg-info',
      VALIDE_ADMIN_VERIFICATEUR:  'text-bg-primary',
      VALIDE_ADMIN_APPROBATEUR:   'text-bg-success',
      VALIDE:                     'text-bg-success',
      REJETE:                     'text-bg-danger',
    };
    return map[status] ?? 'text-bg-secondary';
  }
}
