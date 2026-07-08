import { Component, inject, Input, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { DemandeService } from '../../../core/services/demande.service';
import { DemandeDto } from '../../../core/models/demande.model';

@Component({
  selector: 'app-mes-demandes',
  templateUrl: './mes-demandes.component.html',
  styleUrls: ['./mes-demandes.component.scss'],
})
export class MesDemandesComponent implements OnInit {
  @Input() profil: 'profilMetier' | 'validateurStructure' = 'profilMetier';

  auth   = inject(AuthService);
  private demSvc = inject(DemandeService);

  user        = this.auth.getCurrentUser();
  sidebarOpen = true;
  isDarkTheme = false;
  isLoading   = false;
  errorMsg    = '';

  demandes: DemandeDto[] = [];
  searchTerm = '';
  filterStatus: string = '';

  ngOnInit(): void {
    if (!this.user) return;
    this.isLoading = true;
    this.demSvc.findByUser(this.user.id).subscribe({
      next:  (d) => { this.demandes = d; this.isLoading = false; },
      error: ()  => { this.errorMsg = 'Impossible de charger les demandes.'; this.isLoading = false; }
    });
  }

  get filtered(): DemandeDto[] {
    return this.demandes.filter(d => {
      const matchSearch = !this.searchTerm ||
        `#D-${d.id} ${d.type} ${d.partie} ${d.status}`.toLowerCase()
          .includes(this.searchTerm.toLowerCase());
      const matchStatus = !this.filterStatus || d.status === this.filterStatus;
      return matchSearch && matchStatus;
    });
  }

  get dashboardRoute(): string {
    return this.profil === 'validateurStructure'
      ? '/validateurStructure/dashboard' : '/profilMetier/dashboard';
  }

  get nouvelleDemandeRoute(): string {
    return this.profil === 'validateurStructure'
      ? '/validateurStructure/nouvelle-demande' : '/profilMetier/nouvelle-demande';
  }

  statusClass(status: string): string {
    switch (status) {
      case 'ATTENTE':             return 'text-bg-warning';
      case 'VALIDE_VERIFICATEUR': return 'text-bg-info';
      case 'VALIDE':              return 'text-bg-success';
      case 'REJETE':              return 'text-bg-danger';
      default:                    return 'text-bg-secondary';
    }
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'ATTENTE':             return 'En attente';
      case 'VALIDE_VERIFICATEUR': return 'Validé (vérificateur)';
      case 'VALIDE':              return 'Validée';
      case 'REJETE':              return 'Rejetée';
      default:                    return status;
    }
  }

  typeIcon(type: string): string {
    switch (type) {
      case 'AJOUT':        return 'bi-plus-circle text-success';
      case 'MODIFICATION': return 'bi-pencil-square text-warning';
      case 'SUPPRESSION':  return 'bi-trash text-danger';
      default:             return 'bi-file-earmark';
    }
  }

  partieIcon(partie: string): string {
    const map: Record<string, string> = {
      agence: 'bi-building', metier: 'bi-briefcase', table: 'bi-table',
      marche: 'bi-shop', operation: 'bi-gear', specialite: 'bi-star',
      produit: 'bi-box-seam', segment: 'bi-diagram-3',
    };
    return map[partie] ?? 'bi-file-earmark';
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
