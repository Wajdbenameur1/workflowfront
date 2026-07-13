import { Component, inject, Input, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { DemandeService } from '../../../core/services/demande.service';
import { StatutService } from '../../../core/services/statut.service';
import { DemandeDto } from '../../../core/models/demande.model';
import { RoleType } from '../../../core/models/user.model';

@Component({
  selector: 'app-mes-demandes',
  templateUrl: './mes-demandes.component.html',
  styleUrls: ['./mes-demandes.component.scss'],
})
export class MesDemandesComponent implements OnInit {
  @Input() profil: 'profilMetier' | 'validateurStructure' | 'adminApprob' = 'profilMetier';

  auth           = inject(AuthService);
  private demSvc = inject(DemandeService);
  statutSvc      = inject(StatutService);

  user        = this.auth.getCurrentUser();
  sidebarOpen = true;
  isDarkTheme = false;
  isLoading   = false;
  errorMsg    = '';

  demandes:       DemandeDto[] = [];
  searchTerm      = '';
  filterStatus    = '';
  selectedDetail: any | null = null;
  isLoadingDetail = false;

  get role(): RoleType | null { return this.user?.role ?? null; }

  ngOnInit(): void {
    if (!this.user) return;
    this.isLoading = true;

    const load$ = this.profil === 'validateurStructure'
      ? this.demSvc.findValidateurMesDemandes(this.user.id)
      : this.profil === 'adminApprob'
      ? this.demSvc.findAdminApprobMesDemandes()
      : this.demSvc.findByUser(this.user.id);

    load$.subscribe({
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
    if (this.profil === 'validateurStructure') return '/validateurStructure/dashboard';
    if (this.profil === 'adminApprob') return '/adminApprob/dashboard';
    return '/profilMetier/dashboard';
  }

  get nouvelleDemandeRoute(): string {
    return this.profil === 'validateurStructure'
      ? '/validateurStructure/nouvelle-demande' : '/profilMetier/nouvelle-demande';
  }

  get profilLabel(): string {
    if (this.profil === 'validateurStructure') return 'Validateur Structure';
    if (this.profil === 'adminApprob') return 'Admin Approbateur';
    return 'Profil Métier';
  }

  get pageTitle(): string {
    if (this.profil === 'validateurStructure') return 'Demandes supervisées';
    if (this.profil === 'adminApprob') return 'Demandes à approuver';
    return 'Mes demandes';
  }

  get pendingStatus(): string {
    if (this.profil === 'validateurStructure') return 'ATTENTE';
    if (this.profil === 'adminApprob') return 'VALIDE_ADMIN_APPROBATEUR';
    return 'ATTENTE';
  }

  get doneStatus(): string {
    if (this.profil === 'validateurStructure') return 'VALIDE_ADMIN_VERIFICATEUR';
    if (this.profil === 'adminApprob') return 'VALIDE';
    return 'VALIDE';
  }

  statusClass(status: string): string { return this.statutSvc.badgeClass(status, this.role); }
  statusLabel(status: string): string { return this.statutSvc.label(status, this.role); }

  typeIcon(type: string): string {
    const m: Record<string, string> = {
      AJOUT: 'bi-plus-circle text-success',
      MODIFICATION: 'bi-pencil-square text-warning',
      SUPPRESSION: 'bi-trash text-danger',
    };
    return m[type] ?? 'bi-file-earmark';
  }

  partieIcon(partie: string): string {
    const m: Record<string, string> = {
      agence: 'bi-building', table: 'bi-table', marche: 'bi-shop',
      operation: 'bi-gear', specialite: 'bi-star',
      produit: 'bi-box-seam', segment: 'bi-diagram-3',
    };
    return m[partie] ?? 'bi-file-earmark';
  }

  typeLabel(type: string): string {
    return ({ AJOUT: 'Ajout', MODIFICATION: 'Modification', SUPPRESSION: 'Suppression' } as Record<string, string>)[type] ?? type;
  }

  partieLabel(partie: string): string {
    const m: Record<string, string> = {
      agence: 'Agence', table: 'Table', marche: 'Marché',
      operation: 'Opération', specialite: 'Spécialité',
      produit: 'Produit', segment: 'Segment',
    };
    return m[partie] ?? partie;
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
      requette: 'Requête', sousCategorie: 'Sous-catégorie',
      conditionDeVente: 'Conditions de vente', commentaire: 'Commentaire',
      nomAncien: 'Nom actuel', nomNouvelle: 'Nouveau nom',
      code: 'Code', sousCode: 'Code sous-segment', sousLibelle: 'Libellé sous-segment',
    };
    return m[key] ?? key;
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
