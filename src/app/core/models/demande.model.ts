export type TypeDemande = 'MODIFICATION' | 'AJOUT' | 'SUPPRESSION';
export type DemandeStatus = 'ATTENTE' | 'VALIDE_VERIFICATEUR' | 'VALIDE_ADMIN_VERIFICATEUR' | 'VALIDE' | 'REJETE';
export type PartieDemande = 'agence' | 'metier' | 'table' | 'marche' | 'operation' | 'specialite' | 'produit' | 'segment';

export interface CreateDemandeRequest {
  type: TypeDemande;
  partie: PartieDemande;
  partieId: number | null;
  userId: number;
  formData: Record<string, string> | null;
  attributs: { nom: string; type: string }[] | null;
  sousSegments: { code: string; libelle: string }[] | null;
  segmentIds: number[] | null;
  nouveauxSegments: { code: string; libelle: string; sousCode: string; sousLibelle: string }[] | null;
}

export interface DemandeDto {
  id: number;
  type: TypeDemande;
  status: DemandeStatus;
  dateDemande: string;
  partie: string;
  partieId: number | null;
  userId: number;
}

// Représente un élément de la liste déroulante (modification/suppression)
export interface ReferentielItem {
  id: number;
  label: string;
}
