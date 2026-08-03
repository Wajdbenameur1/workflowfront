import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { DemandeService } from '../../../core/services/demande.service';
import { StatutService } from '../../../core/services/statut.service';
import { DemandeDto } from '../../../core/models/demande.model';
import { RoleType } from '../../../core/models/user.model';

@Component({
  selector: 'app-mes-demandes-vs',
  templateUrl: './mes-demandes-vs.component.html',
  styleUrls: ['./mes-demandes-vs.component.scss'],
})
export class MesDemandesVsComponent implements OnInit {
  auth           = inject(AuthService);
  private demSvc = inject(DemandeService);
  statutSvc      = inject(StatutService);

  user        = this.auth.getCurrentUser();
  sidebarOpen = true;
  isDarkTheme = false;
  isLoading   = false;
  errorMsg    = '';

  demandes:       DemandeDto[] = [];
  validatedByMe:  DemandeDto[] = [];
  createdByMe:    DemandeDto[] = [];
  activeTab:      'validated' | 'created' = 'validated';
  searchTerm      = '';
  filterStatus: string | string[] = '';
  selectedDetail: any | null = null;
  isLoadingDetail = false;

  get role(): RoleType | null { return this.user?.role ?? null; }

  ngOnInit(): void {
    if (!this.user) return;
    this.isLoading = true;
    
    // Fetch demands validated by this validateurStructure
    this.demSvc.findValidatedByValidateurStructure(this.user.id).subscribe({
      next:  (d) => { this.validatedByMe = d; this.checkLoading(); },
      error: ()  => { this.errorMsg = 'Impossible de charger les demandes validées.'; this.checkLoading(); }
    });
    
    // Fetch demands created by this validateurStructure
    this.demSvc.createdByValidateurStructure(this.user.id).subscribe({
      next:  (d) => { this.createdByMe = d; this.checkLoading(); },
      error: ()  => { this.errorMsg = 'Impossible de charger les demandes créées.'; this.checkLoading(); }
    });
  }

  private checkLoading(): void {
    this.demandes = [...this.validatedByMe, ...this.createdByMe];
    this.isLoading = false;
  }

  get filtered(): DemandeDto[] {
    const sourceList = this.activeTab === 'validated' ? this.validatedByMe : this.createdByMe;
    return sourceList.filter(d => {
      const matchSearch = !this.searchTerm ||
        `#D-${d.id} ${d.type} ${d.partie} ${d.status}`.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchStatus = !this.filterStatus || 
        (Array.isArray(this.filterStatus) 
          ? this.filterStatus.includes(d.status) 
          : d.status === this.filterStatus);
      return matchSearch && matchStatus;
    });
  }

  setActiveTab(tab: 'validated' | 'created'): void {
    this.activeTab = tab;
  }

  openDetail(id: number): void {
    this.isLoadingDetail = true; this.selectedDetail = null;
    this.demSvc.getDetail(id).subscribe({
      next: (d) => { this.selectedDetail = d; this.isLoadingDetail = false; },
      error: () => { this.isLoadingDetail = false; }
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
      codeAgence:'Code agence', nom:'Nom', direction:'Direction', groupe:'Groupe', address:'Adresse',
      telephone:'Téléphone', libelle:'Libellé', categorie:'Catégorie', cannaux:'Canaux',
      codeSpecialite:'Code spécialité', requette:'Requête', sousCategorie:'Sous-catégorie',
      conditionDeVente:'Conditions de vente', nomAncien:'Nom actuel', nomNouvelle:'Nouveau nom',
    };
    return m[key] ?? key;
  }

  statusClass(s: string): string { return this.statutSvc.badgeClass(s, this.role); }
  statusLabel(s: string): string { return this.statutSvc.label(s, this.role); }
  typeIcon(t: string): string {
    return ({AJOUT:'bi-plus-circle text-success',MODIFICATION:'bi-pencil-square text-warning',SUPPRESSION:'bi-trash text-danger'} as Record<string,string>)[t]??'bi-file';
  }
  typeLabel(t: string): string {
    return ({AJOUT:'Ajout',MODIFICATION:'Modification',SUPPRESSION:'Suppression'} as Record<string,string>)[t]??t;
  }
  partieIcon(p: string): string {
    return ({agence:'bi-building',table:'bi-table',marche:'bi-shop',operation:'bi-gear',specialite:'bi-star',produit:'bi-box-seam',segment:'bi-diagram-3'} as Record<string,string>)[p]??'bi-file-earmark';
  }
  partieLabel(p: string): string {
    return ({agence:'Agence',table:'Table',marche:'Marché',operation:'Opération',specialite:'Spécialité',produit:'Produit',segment:'Segment'} as Record<string,string>)[p]??p;
  }
  onFilterChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const value = selectElement.value;
    if (value === 'validated_by_both') {
      this.filterStatus = ['VALIDE_ADMIN_VERIFICATEUR', 'VALIDE_ADMIN_APPROBATEUR', 'VALIDE'];
    } else {
      this.filterStatus = value;
    }
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   { this.isDarkTheme = !this.isDarkTheme; document.documentElement.setAttribute('data-theme', this.isDarkTheme?'dark':'light'); }
}
