import { Injectable } from '@angular/core';
import { RoleType } from '../models/user.model';

export interface StatutInfo {
  label: string;
  badgeClass: string;
  icon: string;
}

@Injectable({ providedIn: 'root' })
export class StatutService {

  getStatutInfo(status: string, role: RoleType | null): StatutInfo {
    switch (status) {

      case 'ATTENTE':
        return {
          label:      this.labelAttente(role),
          badgeClass: 'text-bg-warning',
          icon:       'bi-hourglass-split',
        };

      case 'VALIDE_VERIFICATEUR':
        return {
          label:      'Validé par Vérificateur Structure',
          badgeClass: 'text-bg-info',
          icon:       'bi-patch-check',
        };

      case 'VALIDE_ADMIN_VERIFICATEUR':
        return {
          label:      'Validé par Admin Vérificateur',
          badgeClass: 'text-bg-primary',
          icon:       'bi-check2-circle',
        };

      case 'VALIDE':
        return {
          label:      'Validé par Approbateur',
          badgeClass: 'text-bg-success',
          icon:       'bi-check-circle-fill',
        };

      case 'REJETE':
        return {
          label:      'Rejeté',
          badgeClass: 'text-bg-danger',
          icon:       'bi-x-circle-fill',
        };

      default:
        return { label: status, badgeClass: 'text-bg-secondary', icon: 'bi-question-circle' };
    }
  }

  label(status: string, role: RoleType | null): string {
    return this.getStatutInfo(status, role).label;
  }

  badgeClass(status: string, role: RoleType | null): string {
    return this.getStatutInfo(status, role).badgeClass;
  }

  private labelAttente(role: RoleType | null): string {
    switch (role) {
      case 'PROFIL_METIER':        return 'En attente de vérification';
      case 'VALIDATEUR_STRUCTURE': return 'En attente — à vérifier';
      case 'ADMIN_VERIFICATEUR':   return 'En attente';
      case 'ADMIN_APPROBATEUR':    return 'En attente d\'approbation';
      default:                     return 'En attente';
    }
  }
}
