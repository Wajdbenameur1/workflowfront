export type DemandeStatus =
  | 'ATTENTE'
  | 'VALIDE_VERIFICATEUR_STRUCTURE'
  | 'VALIDE_ADMIN_VERIFICATEUR'
  | 'VALIDE_ADMIN_APPROBATEUR'
  | 'VALIDE'
  | 'REJETE';

export type TypeDemande = 'AJOUT' | 'MODIFICATION' | 'SUPPRESSION';

export type PartieDemande =
  | 'agence'
  | 'table'
  | 'marche'
  | 'operation'
  | 'specialite'
  | 'produit'
  | 'segment';

export interface ReferentielItem {
  id: number;
  label: string;
  disabled?: boolean;
}

export interface DemandeDto {
  id: number;
  type: TypeDemande;
  status: DemandeStatus;
  partie: PartieDemande;
  partieId?: number;
  partieNom?: string;
  dateDemande: string;
  dateApprobation?: string;
  userId: number;
  userNom: string;
  userPrenom: string;
}

export interface DemandeDetailDto extends DemandeDto {
  userNomPrenom: string;
  entiteData: Record<string, string | number | boolean | null>;
}
