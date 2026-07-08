import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { DemandeService } from '../../../core/services/demande.service';
import { DemandeDto } from '../../../core/models/demande.model';

@Component({
  selector: 'app-validation-demandes',
  templateUrl: './validation-demandes.component.html',
  styleUrls: ['./validation-demandes.component.scss'],
})
export class ValidationDemandesComponent implements OnInit {
  auth   = inject(AuthService);
  private demSvc = inject(DemandeService);

  user        = this.auth.getCurrentUser();
  sidebarOpen = true;
  isDarkTheme = false;
  isLoading   = false;
  errorMsg    = '';

  demandes:    DemandeDto[] = [];
  searchTerm   = '';
  filterStatus = '';

  // Demande en cours de traitement
  processingId: number | null = null;
  actionMsg:    string        = '';

  ngOnInit(): void {
    if (!this.user) return;
    this.loadDemandes();
  }

  loadDemandes(): void {
    this.isLoading = true;
    this.demSvc.findByVerificateur(this.user!.id).subscribe({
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

  valider(id: number): void {
    this.processingId = id;
    this.actionMsg    = '';
    this.demSvc.validerParVerificateur(id).subscribe({
      next: (d) => {
        this.processingId = null;
        this.actionMsg = `Demande #D-${d.id} validée.`;
        this.loadDemandes();
      },
      error: () => { this.processingId = null; this.errorMsg = 'Erreur lors de la validation.'; }
    });
  }

  rejeter(id: number): void {
    this.processingId = id;
    this.actionMsg    = '';
    this.demSvc.rejeter(id).subscribe({
      next: (d) => {
        this.processingId = null;
        this.actionMsg = `Demande #D-${d.id} rejetée.`;
        this.loadDemandes();
      },
      error: () => { this.processingId = null; this.errorMsg = 'Erreur lors du rejet.'; }
    });
  }

  statusClass(s: string): string {
    const m: Record<string, string> = {
      ATTENTE: 'text-bg-warning', VALIDE_VERIFICATEUR: 'text-bg-info',
      VALIDE: 'text-bg-success',  REJETE: 'text-bg-danger'
    };
    return m[s] ?? 'text-bg-secondary';
  }

  statusLabel(s: string): string {
    const m: Record<string, string> = {
      ATTENTE: 'En attente', VALIDE_VERIFICATEUR: 'Validé (vérif.)',
      VALIDE: 'Validé',      REJETE: 'Rejeté'
    };
    return m[s] ?? s;
  }

  typeIcon(t: string): string {
    return { AJOUT: 'bi-plus-circle text-success', MODIFICATION: 'bi-pencil-square text-warning', SUPPRESSION: 'bi-trash text-danger' }[t] ?? 'bi-file';
  }

  partieIcon(p: string): string {
    const m: Record<string, string> = { agence: 'bi-building', table: 'bi-table', marche: 'bi-shop', operation: 'bi-gear', specialite: 'bi-star', produit: 'bi-box-seam', segment: 'bi-diagram-3' };
    return m[p] ?? 'bi-file-earmark';
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
