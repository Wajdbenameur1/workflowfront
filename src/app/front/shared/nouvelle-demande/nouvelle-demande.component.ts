import { Component, inject, Input } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DemandeService } from '../../../core/services/demande.service';
import { PartieDemande, ReferentielItem, TypeDemande } from '../../../core/models/demande.model';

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
  attributTypes: string[] = [];  // types chargés depuis la BDD

  readonly types: { label: string; value: TypeDemande; icon: string; description: string }[] = [
    { label: 'Ajout',        value: 'AJOUT',        icon: 'bi-plus-circle',   description: 'Créer un nouvel élément' },
    { label: 'Modification', value: 'MODIFICATION', icon: 'bi-pencil-square', description: 'Modifier un élément existant' },
    { label: 'Suppression',  value: 'SUPPRESSION',  icon: 'bi-trash',         description: 'Supprimer un élément existant' },
  ];

  readonly parties: { label: string; value: PartieDemande; icon: string }[] = [
    { label: 'Agence',     value: 'agence',     icon: 'bi-building'  },
    { label: 'Métier',     value: 'metier',     icon: 'bi-briefcase' },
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
  });
  metierForm: FormGroup = this.fb.group({
    objet: ['', Validators.required], description: ['', Validators.required], priorite: ['NORMALE'],
  });
  tableForm: FormGroup = this.fb.group({
    nomAncien: [''],                       // requis seulement en MODIFICATION
    nomNouvelle: ['', Validators.required], // toujours requis
    attributs: this.fb.array([]),
  });
  marcheForm: FormGroup = this.fb.group({
    libelle: ['', Validators.required],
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

  // ── Getters ────────────────────────────────────────────────────────
  get isAjout():       boolean { return this.selectedType === 'AJOUT'; }
  get isModif():       boolean { return this.selectedType === 'MODIFICATION'; }
  get isSuppr():       boolean { return this.selectedType === 'SUPPRESSION'; }

  get currentForm(): FormGroup {
    const map: Record<string, FormGroup> = {
      agence: this.agenceForm, metier: this.metierForm, table: this.tableForm,
      marche: this.marcheForm, operation: this.operationForm, specialite: this.specialiteForm,
      produit: this.produitForm, segment: this.segmentForm,
    };
    return map[this.selectedPartie ?? 'metier'] ?? this.metierForm;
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
    if (!this.isAjout && this.selectedPartie !== 'metier') {
      this.loadReferentiel();
    }
    // Charger les types d'attributs si table + ajout
    if (this.isAjout && this.selectedPartie === 'table') {
      this.loadAttributTypes();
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
    this.demSvc.getReferentiel(this.selectedPartie!).subscribe({
      next:  (items) => { this.referentielItems = items; this.isLoadingRef = false; },
      error: ()      => { this.isLoadingRef = false; this.errorMsg = 'Erreur chargement liste.'; }
    });
  }

  loadAttributTypes(): void {
    this.demSvc.getAttributTypes().subscribe({
      next:  (types) => { this.attributTypes = types; },
      error: ()      => { /* silencieux — le select reste avec saisie libre */ }
    });
  }

  /** Pré-remplit le formulaire avec les données de l'élément sélectionné */
  private prefillForm(data: any): void {
    switch (this.selectedPartie) {
      case 'agence':
        this.agenceForm.patchValue({
          codeAgence: data.codeAgence, nom: data.nom,
          direction: data.direction, groupe: data.groupe,
          address: data.address, telephone: data.telephone,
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
        this.tableForm.patchValue({ nomAncien: data.nomAncien, nomNouvelle: data.nomNouvelle }); break;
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

    // Extraire les attributs séparément du formData (table uniquement)
    let formData: Record<string, string> = { ...this.currentForm.value };
    let attributs: { nom: string; type: string }[] | null = null;

    if (this.selectedPartie === 'table') {
      const { attributs: rawAttrs, ...rest } = formData as any;
      formData = rest;
      attributs = this.attributsArray.value as { nom: string; type: string }[];
    }

    this.isLoading = true;
    this.demSvc.create({
      type:     this.selectedType!,
      partie:   this.selectedPartie!,
      partieId: (this.isModif || this.isSuppr) ? this.selectedItemId : null,
      userId:   user.id,
      formData,
      attributs,
    }).subscribe({
      next: (d) => {
        this.isLoading  = false;
        this.successMsg = `Demande #D-${d.id} créée — statut : ${d.status}`;
        this.currentForm.reset();
        // Vider le FormArray
        while (this.attributsArray.length) this.attributsArray.removeAt(0);
        this.submitted  = false;
        setTimeout(() => this.router.navigate([this.dashboardRoute]), 2000);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMsg  = err.error ?? 'Erreur lors de la création.';
      }
    });
  }

  /** Soumission directe SUPPRESSION (pas de formulaire) */
  onSubmitSuppr(): void {
    if (!this.selectedItemId && this.selectedPartie !== 'metier') {
      this.errorMsg = 'Veuillez sélectionner un élément.';
      return;
    }
    const user = this.auth.getCurrentUser();
    if (!user) { this.errorMsg = 'Session expirée.'; return; }

    this.isLoading = true;
    this.demSvc.create({
      type: 'SUPPRESSION', partie: this.selectedPartie!,
      partieId: this.selectedItemId, userId: user.id, formData: null, attributs: null,
    }).subscribe({
      next: (d) => {
        this.isLoading  = false;
        this.successMsg = `Demande de suppression #D-${d.id} créée.`;
        setTimeout(() => this.router.navigate([this.dashboardRoute]), 2000);
      },
      error: (err) => { this.isLoading = false; this.errorMsg = err.error ?? 'Erreur.'; }
    });
  }

  toggleSidebar() { this.sidebarOpen = !this.sidebarOpen; }
  closeSidebar()  { this.sidebarOpen = false; }
  toggleTheme()   {
    this.isDarkTheme = !this.isDarkTheme;
    document.documentElement.setAttribute('data-theme', this.isDarkTheme ? 'dark' : 'light');
  }
}
