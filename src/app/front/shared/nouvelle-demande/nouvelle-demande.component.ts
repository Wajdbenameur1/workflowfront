import { Component, inject, Input } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DemandeService } from '../../../core/services/demande.service';
import { PartieDemande, ReferentielItem, TypeDemande } from '../../../core/models/demande.model';
import { UserService } from '../../../core/services/user.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-nouvelle-demande',
  templateUrl: './nouvelle-demande.component.html',
  styleUrls: ['./nouvelle-demande.component.scss'],
})
export class NouvelleDemandComponent {
  @Input() profil: 'profilMetier' | 'validateurStructure' = 'profilMetier';

  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private demSvc = inject(DemandeService);
  private router = inject(Router);
  private userSvc = inject(UserService);
  private notifService = inject(NotificationService);

  sidebarOpen  = true;
  isDarkTheme  = false;
  isLoading    = false;
  isLoadingRef = false;
  submitted    = false;
  successMsg   = '';
  errorMsg     = '';

  /**
   * step 1 = sélection type + partie
   * step 2 = liste de sélection (MODIFICATION / SUPPRESSION)  |  formulaire vide (AJOUT)
   * step 3 = formulaire pré-rempli (MODIFICATION uniquement)
   */
  step = 1;
  selectedType:   TypeDemande   | null = null;
  selectedPartie: PartieDemande | null = null;
  selectedItemId: number        | null = null;

  referentielItems: ReferentielItem[] = [];
  attributTypes:    string[]          = [];
  segmentsDisponibles: any[]          = [];
  tablesDisponibles:   any[]          = [];   // données brutes des tables pour affichage riche
  selectedSegmentIds: Set<number>     = new Set();

  readonly types: { label: string; value: TypeDemande; icon: string; description: string }[] = [
    { label: 'Ajout',        value: 'AJOUT',        icon: 'bi-plus-circle',   description: 'Créer un nouvel élément' },
    { label: 'Modification', value: 'MODIFICATION', icon: 'bi-pencil-square', description: 'Modifier un élément existant' },
    { label: 'Suppression',  value: 'SUPPRESSION',  icon: 'bi-trash',         description: 'Supprimer un élément existant' },
  ];

  readonly parties: { label: string; value: PartieDemande; icon: string }[] = [
    { label: 'Agence',     value: 'agence',     icon: 'bi-building'  },
    { label: 'Table',      value: 'table',      icon: 'bi-table'     },
    { label: 'Marché',     value: 'marche',     icon: 'bi-shop'      },
    { label: 'Opération',  value: 'operation',  icon: 'bi-gear'      },
    { label: 'Spécialité', value: 'specialite', icon: 'bi-star'      },
    { label: 'Produit',    value: 'produit',    icon: 'bi-box-seam'  },
    { label: 'Segment',    value: 'segment',    icon: 'bi-diagram-3' },
  ];

  // ── Formulaires ────────────────────────────────────────────────────
  agenceForm: FormGroup = this.fb.group({
    codeAgence: ['', Validators.required], nom: ['', Validators.required],
    direction: [''], groupe: [''], address: [''], telephone: [''],
    status: ['ACTIF'],
  });
  tableForm: FormGroup = this.fb.group({
    nomAncien: [''],                       // requis seulement en MODIFICATION
    nomNouvelle: ['', Validators.required], // toujours requis
    attributs: this.fb.array([]),
  });
  marcheForm: FormGroup = this.fb.group({
    libelle: ['', Validators.required],
    nouveauxSegments: this.fb.array([]),
  });
  operationForm: FormGroup = this.fb.group({
    categorie: ['', Validators.required], libelle: ['', Validators.required], cannaux: [''],
  });
  specialiteForm: FormGroup = this.fb.group({
    codeSpecialite: ['', Validators.required], libelle: ['', Validators.required], requette: [''],
  });
  produitForm: FormGroup = this.fb.group({
    libelle: ['', Validators.required], sousCategorie: [''], conditionDeVente: [''], commentaire: [''],
  });
  segmentForm: FormGroup = this.fb.group({
    code: ['', Validators.required], libelle: ['', Validators.required],
    sousSegments: this.fb.array([]),
  });

  // ── FormArray attributs ────────────────────────────────────────────
  get attributsArray(): FormArray {
    return this.tableForm.get('attributs') as FormArray;
  }

  addAttribut(): void {
    this.attributsArray.push(this.fb.group({
      nom:  ['', Validators.required],
      type: ['VARCHAR', Validators.required],
    }));
  }

  removeAttribut(i: number): void {
    this.attributsArray.removeAt(i);
  }

  get nouveauxSegmentsArray(): FormArray {
    return this.marcheForm.get('nouveauxSegments') as FormArray;
  }

  addNouveauSegment(): void {
    this.nouveauxSegmentsArray.push(this.fb.group({
      code:        ['', Validators.required],
      libelle:     ['', Validators.required],
      sousCode:    [''],
      sousLibelle: [''],
    }));
  }

  removeNouveauSegment(i: number): void {
    this.nouveauxSegmentsArray.removeAt(i);
  }

  get sousSegmentsArray(): FormArray {
    return this.segmentForm.get('sousSegments') as FormArray;
  }

  addSousSegment(): void {
    this.sousSegmentsArray.push(this.fb.group({
      code:    ['', Validators.required],
      libelle: ['', Validators.required],
    }));
  }

  removeSousSegment(i: number): void {
    this.sousSegmentsArray.removeAt(i);
  }

  // ── Getters ────────────────────────────────────────────────────────
  get isAjout():       boolean { return this.selectedType === 'AJOUT'; }
  get isModif():       boolean { return this.selectedType === 'MODIFICATION'; }
  get isSuppr():       boolean { return this.selectedType === 'SUPPRESSION'; }

  get currentForm(): FormGroup {
    const map: Record<string, FormGroup> = {
      agence: this.agenceForm, table: this.tableForm,
      marche: this.marcheForm, operation: this.operationForm, specialite: this.specialiteForm,
      produit: this.produitForm, segment: this.segmentForm,
    };
    return map[this.selectedPartie ?? 'agence'] ?? this.agenceForm;
  }

  getTableBrute(id: number): any {
    return this.tablesDisponibles.find(t => t.id === id);
  }

  get dashboardRoute(): string {
    return this.profil === 'validateurStructure'
      ? '/validateurStructure/dashboard' : '/profilMetier/dashboard';
  }

  canProceed(): boolean { return !!this.selectedType && !!this.selectedPartie; }

  // ── Navigation ─────────────────────────────────────────────────────
  selectType(t: TypeDemande)     { this.selectedType = t; this.resetListAndItem(); }
  selectPartie(p: PartieDemande) { this.selectedPartie = p; this.resetListAndItem(); }

  private resetListAndItem() {
    this.referentielItems = [];
    this.selectedItemId   = null;
  }

  /** Étape 1 → Étape 2 */
  goToStep2(): void {
    if (!this.canProceed()) return;
    this.errorMsg = this.successMsg = '';
    this.step = 2;
    if (!this.isAjout) {
      this.loadReferentiel();
    }
    if (this.isAjout && this.selectedPartie === 'table') {
      this.loadAttributTypes();
    }
    if (this.isAjout && this.selectedPartie === 'marche') {
      this.loadSegmentsDisponibles();
    }
  }

  /** Étape 2 (liste MODIF) → Étape 3 (formulaire pré-rempli) */
  goToStep3(): void {
    if (!this.selectedItemId) {
      this.errorMsg = 'Veuillez sélectionner un élément.';
      return;
    }
    this.errorMsg = '';
    this.isLoadingRef = true;

    // Charger types d'attributs si table
    if (this.selectedPartie === 'table') {
      this.loadAttributTypes();
    }

    this.demSvc.getById(this.selectedPartie!, this.selectedItemId).subscribe({
      next: (data) => {
        this.isLoadingRef = false;
        this.prefillForm(data);
        this.step = 3;
      },
      error: () => { this.isLoadingRef = false; this.errorMsg = 'Impossible de charger les données.'; }
    });
  }

  loadReferentiel(): void {
    this.isLoadingRef = true;
    this.errorMsg = '';
    this.demSvc.getReferentiel(this.selectedPartie!).subscribe({
      next:  (items) => { this.referentielItems = items; this.isLoadingRef = false; },
      error: ()      => { this.isLoadingRef = false; this.errorMsg = 'Erreur chargement liste.'; }
    });
    // Charger les données brutes des tables pour affichage riche
    if (this.selectedPartie === 'table') {
      this.demSvc.getSegmentsWithSousSegment(); // réutiliser l'http
      this.demSvc.getRawTables().subscribe({ next: (t) => this.tablesDisponibles = t, error: () => {} });
    }
  }

  loadAttributTypes(): void {
    this.demSvc.getAttributTypes().subscribe({
      next:  (types) => { this.attributTypes = types; },
      error: ()      => { /* silencieux — le select reste avec saisie libre */ }
    });
  }

  loadSegmentsDisponibles(): void {
    this.demSvc.getSegmentsWithSousSegment().subscribe({
      next:  (segs) => { this.segmentsDisponibles = segs; },
      error: ()     => { this.errorMsg = 'Erreur chargement des segments.'; }
    });
  }

  toggleSegment(id: number): void {
    if (this.selectedSegmentIds.has(id)) this.selectedSegmentIds.delete(id);
    else this.selectedSegmentIds.add(id);
  }

  isSegmentSelected(id: number): boolean {
    return this.selectedSegmentIds.has(id);
  }

  /** Pré-remplit le formulaire avec les données de l'élément sélectionné */
  private prefillForm(data: any): void {
    switch (this.selectedPartie) {
      case 'agence':
        this.agenceForm.patchValue({
          codeAgence: data.codeAgence, nom: data.nom,
          direction: data.direction, groupe: data.groupe,
          address: data.address, telephone: data.telephone,
          status: data.status || 'ACTIF',
        }); break;
      case 'marche':
        this.marcheForm.patchValue({ libelle: data.libelle }); break;
      case 'operation':
        this.operationForm.patchValue({ categorie: data.categorie, libelle: data.libelle, cannaux: data.cannaux }); break;
      case 'specialite':
        this.specialiteForm.patchValue({ codeSpecialite: data.codeSpecialite, libelle: data.libelle, requette: data.requette }); break;
      case 'produit':
        this.produitForm.patchValue({ libelle: data.libelle, sousCategorie: data.sousCategorie, conditionDeVente: data.conditionDeVente, commentaire: data.commentaire }); break;
      case 'segment':
        this.segmentForm.patchValue({ code: data.code, libelle: data.libelle }); break;
      case 'table':
        // nomAncien = nom actuel de la table (readonly), nomNouvelle = vide pour saisie
        this.tableForm.patchValue({
          nomAncien:   data.nomAncien || data.nomNouvelle,  // nom actuel affiché en lecture seule
          nomNouvelle: '',                                   // vide, l'utilisateur saisit le nouveau nom
        });
        // Pré-remplir les attributs
        if (data.attributs && Array.isArray(data.attributs)) {
          data.attributs.forEach((attr: any) => {
            this.attributsArray.push(this.fb.group({
              nom:  [attr.nom,  Validators.required],
              type: [attr.type, Validators.required],
            }));
          });
        }
        break;
    }
  }

  back(): void {
    if (this.step === 3) { this.step = 2; this.submitted = false; }
    else { this.step = 1; this.submitted = false; this.resetListAndItem(); }
    this.errorMsg = this.successMsg = '';
  }

  // ── Soumission ─────────────────────────────────────────────────────
  onSubmit(): void {
    this.submitted = true;
    this.errorMsg  = '';

    if (this.currentForm.invalid) { this.currentForm.markAllAsTouched(); return; }

    const user = this.auth.getCurrentUser();
    if (!user) { this.errorMsg = 'Session expirée.'; return; }

    // Extraire les tableaux imbriqués séparément du formData
    let formData: Record<string, string> = { ...this.currentForm.value };
    let attributs: { nom: string; type: string }[] | null = null;
    let sousSegments: { code: string; libelle: string }[] | null = null;

    if (this.selectedPartie === 'table') {
      const { attributs: rawAttrs, ...rest } = formData as any;
      formData = rest;
      attributs = this.attributsArray.value as { nom: string; type: string }[];
    }

    if (this.selectedPartie === 'segment') {
      const { sousSegments: rawSs, ...rest } = formData as any;
      formData = rest;
      sousSegments = this.sousSegmentsArray.value as { code: string; libelle: string }[];
    }

    if (this.selectedPartie === 'marche') {
      const { nouveauxSegments: rawNs, ...rest } = formData as any;
      formData = rest;
    }

    const segmentIds = (this.selectedPartie === 'marche' && this.isAjout)
      ? Array.from(this.selectedSegmentIds) : null;

    const nouveauxSegments = (this.selectedPartie === 'marche' && this.isAjout)
      ? this.nouveauxSegmentsArray.value as { code: string; libelle: string; sousCode: string; sousLibelle: string }[]
      : null;

    this.isLoading = true;
    this.demSvc.create({
      type:     this.selectedType!,
      partie:   this.selectedPartie!,
      partieId: (this.isModif || this.isSuppr) ? this.selectedItemId : null,
      userId:   user.id,
      formData,
      attributs,
      sousSegments,
      segmentIds,
      nouveauxSegments,
    }).subscribe({
      next: (d) => {
        this.isLoading  = false;
        this.successMsg = `Demande #D-${d.id} créée — statut : ${d.status}`;
        this.currentForm.reset();
        // Vider les FormArrays
        while (this.attributsArray.length)        this.attributsArray.removeAt(0);
        while (this.sousSegmentsArray.length)      this.sousSegmentsArray.removeAt(0);
        while (this.nouveauxSegmentsArray.length)  this.nouveauxSegmentsArray.removeAt(0);
        this.selectedSegmentIds.clear();
        this.submitted  = false;

        this.userSvc.getAll().subscribe({
          next: users => {
            const recipients = users
              .filter(u => u.id !== user.id && ['ADMIN_VERIFICATEUR', 'ADMIN_APPROBATEUR', 'VALIDATEUR_STRUCTURE'].includes(u.role))
              .map(u => ({ userId: u.id, link: this.getValidationLink(u.role) }));
            if (recipients.length) {
              this.notifService.notifyUsers(
                recipients,
                'Nouvelle demande à valider',
                `La demande #D-${d.id} a été soumise par ${user.prenom} ${user.nom}.`
              ).subscribe();
            }
          }
        });

        setTimeout(() => this.router.navigate([this.dashboardRoute]), 2000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg  = (typeof err.error === 'string' ? err.error : err.message) ?? 'Erreur lors de la création.';
      }
    });
  }

  private getValidationLink(role: string): string {
    switch (role) {
      case 'ADMIN_VERIFICATEUR': return '/adminVerif/validation-demandes';
      case 'ADMIN_APPROBATEUR': return '/adminApprob/validation-demandes';
      case 'VALIDATEUR_STRUCTURE': return '/validateurStructure/validation-demandes';
      default: return '/dashboard';
    }
  }

  /** Soumission directe SUPPRESSION (pas de formulaire) */
  onSubmitSuppr(): void {
    if (!this.selectedItemId) {
      this.errorMsg = 'Veuillez sélectionner un élément.';
      return;
    }
    const user = this.auth.getCurrentUser();
    if (!user) { this.errorMsg = 'Session expirée.'; return; }

    this.isLoading = true;
    this.demSvc.create({
      type: 'SUPPRESSION', partie: this.selectedPartie!,
      partieId: this.selectedItemId, userId: user.id,
      formData: null, attributs: null, sousSegments: null, segmentIds: null, nouveauxSegments: null,
    }).subscribe({
      next: (d) => {
        this.isLoading  = false;
        this.successMsg = `Demande de suppression #D-${d.id} créée.`;
        setTimeout(() => this.router.navigate([this.dashboardRoute]), 2000);
      },
      error: (err) => { this.isLoading = false; this.errorMsg = (typeof err.error === 'string' ? err.error : err.message) ?? 'Erreur.'; }
    });
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
