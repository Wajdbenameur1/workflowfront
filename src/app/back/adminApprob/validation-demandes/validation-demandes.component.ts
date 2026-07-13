import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { DemandeService } from '../../../core/services/demande.service';
import { StatutService } from '../../../core/services/statut.service';
import { DemandeDto } from '../../../core/models/demande.model';
import { RoleType } from '../../../core/models/user.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-adminapprob-validation-demandes',
  templateUrl: './validation-demandes.component.html',
  styleUrls: ['./validation-demandes.component.scss'],
})
export class AdminApprobValidationDemandesComponent implements OnInit {
  auth            = inject(AuthService);
  private demSvc  = inject(DemandeService);
  statutSvc       = inject(StatutService);
  private notifService = inject(NotificationService);

  user        = this.auth.getCurrentUser();
  sidebarOpen = true;
  isDarkTheme = false;
  isLoading   = false;
  errorMsg    = '';
  actionMsg   = '';

  demandes:    DemandeDto[] = [];
  searchTerm   = '';
  filterStatus = '';
  processingId: number | null = null;

  selectedDetail: any | null = null;
  isLoadingDetail = false;

  get role(): RoleType | null { return this.user?.role ?? null; }

  ngOnInit(): void { this.loadDemandes(); }

  loadDemandes(): void {
    this.isLoading = true;
    this.demSvc.findForAdminApprob().subscribe({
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
    this.demSvc.validerParAdminApprob(id).subscribe({
      next: (d) => {
        this.processingId = null;
        this.actionMsg = `Demande #D-${d.id} approuvée.`;
        this.notifyOwner(d, 'approuvée', 'approuvée');
        this.loadDemandes();
      },
      error: () => { this.processingId = null; this.errorMsg = 'Erreur lors de l\'approbation.'; }
    });
  }

  rejeter(id: number): void {
    this.processingId = id;
    this.actionMsg    = '';
    this.demSvc.rejeter(id).subscribe({
      next: (d) => {
        this.processingId = null;
        this.actionMsg = `Demande #D-${d.id} rejetée.`;
        this.notifyOwner(d, 'rejetée', 'rejetée');
        this.loadDemandes();
      },
      error: () => { this.processingId = null; this.errorMsg = 'Erreur lors du rejet.'; }
    });
  }

  openDetail(id: number): void {
    this.isLoadingDetail = true;
    this.selectedDetail  = null;
    this.demSvc.getDetail(id).subscribe({
      next:  (d) => { this.selectedDetail = d; this.isLoadingDetail = false; },
      error: ()  => { this.isLoadingDetail = false; }
    });
  }

  closeDetail(): void { this.selectedDetail = null; }

  get detailEntries(): { key: string; value: string }[] {
    if (!this.selectedDetail?.entiteData) return [];
    return Object.entries(this.selectedDetail.entiteData)
      .filter(([, v]) => v !== '' && v != null)
      .map(([k, v]) => ({ key: this.fieldLabel(k), value: String(v) }));
  }

  private fieldLabel(key: string): string {
    const m: Record<string, string> = {
      codeAgence: 'Code agence', nom: 'Nom', direction: 'Direction', groupe: 'Groupe',
      address: 'Adresse', telephone: 'Téléphone', libelle: 'Libellé',
      categorie: 'Catégorie', cannaux: 'Canaux', codeSpecialite: 'Code spécialité',
      requette: 'Requête', sousCategorie: 'Sous-catégorie', conditionDeVente: 'Conditions de vente',
      commentaire: 'Commentaire', nomAncien: 'Nom actuel', nomNouvelle: 'Nouveau nom',
    };
    return m[key] ?? key;
  }

  private notifyOwner(demande: DemandeDto, actionLabel: string, detail: string): void {
    if (!demande?.userId) return;
    const statusLabel = this.statutSvc.label(demande.status, this.role);
    this.notifService.notifyUser(
      demande.userId,
      `Demande ${actionLabel}`,
      `La demande #D-${demande.id} a été ${detail} avec le statut ${statusLabel}.`,
      '/profilMetier/mes-demandes'
    ).subscribe();
  }

  statusClass(s: string): string { return this.statutSvc.badgeClass(s, this.role); }
  statusLabel(s: string): string { return this.statutSvc.label(s, this.role); }

  typeIcon(t: string): string {
    return ({ AJOUT: 'bi-plus-circle text-success', MODIFICATION: 'bi-pencil-square text-warning', SUPPRESSION: 'bi-trash text-danger' } as Record<string, string>)[t] ?? 'bi-file';
  }

  typeLabel(t: string): string {
    return ({ AJOUT: 'Ajout', MODIFICATION: 'Modification', SUPPRESSION: 'Suppression' } as Record<string, string>)[t] ?? t;
  }

  partieIcon(p: string): string {
    const m: Record<string, string> = { agence: 'bi-building', table: 'bi-table', marche: 'bi-shop', operation: 'bi-gear', specialite: 'bi-star', produit: 'bi-box-seam', segment: 'bi-diagram-3' };
    return m[p] ?? 'bi-file-earmark';
  }

  partieLabel(p: string): string {
    const m: Record<string, string> = { agence: 'Agence', table: 'Table', marche: 'Marché', operation: 'Opération', specialite: 'Spécialité', produit: 'Produit', segment: 'Segment' };
    return m[p] ?? p;
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
