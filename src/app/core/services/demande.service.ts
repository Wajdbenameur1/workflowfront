import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { DemandeDto, DemandeDetailDto, PartieDemande, TypeDemande } from '../models/demande.model';

export interface CreateDemandePayload {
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

@Injectable({ providedIn: 'root' })
export class DemandeService {

  private readonly api = 'http://localhost:8081/api/demandes';
  private readonly refApi = 'http://localhost:8081/api';
  private http = inject(HttpClient);

  // ── Listes par rôle ──────────────────────────────────────────────
  findForAdminVerif(): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/admin-verif`);
  }
  findForAdminApprob(): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/admin-approb`);
  }
  findForValidateurStructure(): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/validateur-structure`);
  }
  findByUser(userId: number): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/user/${userId}`);
  }
  findByVerificateur(userId: number): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/verificateur/${userId}`);
  }
  findValidateurMesDemandes(userId: number): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/validateur-structure/${userId}/mes-demandes`);
  }
  findValidatedByValidateurStructure(userId: number): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/validateur-structure/${userId}/validated`);
  }
  createdByValidateurStructure(userId: number): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/validateur-structure/${userId}/created`);
  }
  findAdminApprobMesDemandes(): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/admin-approb/mes-demandes`);
  }

  findAdminVerifMesDemandes(): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.api}/admin-verif/mes-demandes`);
  }

  // ── Détail ───────────────────────────────────────────────────────
  getDetail(id: number): Observable<DemandeDetailDto> {
    return this.http.get<DemandeDetailDto>(`${this.api}/${id}/detail`);
  }

  // ── Actions ──────────────────────────────────────────────────────
  validerParAdminVerif(id: number): Observable<DemandeDto> {
    const user = JSON.parse(sessionStorage.getItem('atj_user') || 'null');
    const verificateurId = user?.id || null;
    return this.http.patch<DemandeDto>(`${this.api}/${id}/valider-verif`, { verificateurId });
  }
  validerParAdminApprob(id: number): Observable<DemandeDto> {
    const user = JSON.parse(sessionStorage.getItem('atj_user') || 'null');
    const approbateurId = user?.id || null;
    return this.http.patch<DemandeDto>(`${this.api}/${id}/valider-approb`, { approbateurId });
  }
  validerParValidateurStructure(id: number, validateurId: number): Observable<DemandeDto> {
    return this.http.patch<DemandeDto>(`${this.api}/${id}/valider-structure`, { validateurId });
  }
  validerParVerificateur(id: number): Observable<DemandeDto> {
    return this.http.patch<DemandeDto>(`${this.api}/${id}/valider-verificateur`, {});
  }
  rejeter(id: number): Observable<DemandeDto> {
    return this.http.patch<DemandeDto>(`${this.api}/${id}/rejeter`, {});
  }

  // ── Création ─────────────────────────────────────────────────────
  create(payload: CreateDemandePayload): Observable<DemandeDto> {
    return this.http.post<DemandeDto>(this.api, payload);
  }

  // ── Statistiques ─────────────────────────────────────────────────
  statsAdminVerif(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/admin-verif`);
  }
  statsAdminApprob(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/admin-approb`);
  }
  statsValidateurStructure(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/validateur-structure/${userId}`);
  }
  statsProfileMetier(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/profil-metier/${userId}`);
  }
  statsByMonth(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/monthly`);
  }
  statsByStatus(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/status`);
  }
  statsByType(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/types`);
  }
  statsByPartie(): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/parties`);
  }

  // ── Stats filtrées par userId (PROFIL_METIER) ─────────────────────
  statsByMonthForUser(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/monthly/user/${userId}`);
  }
  statsByStatusForUser(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/status/user/${userId}`);
  }
  statsByTypeForUser(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/types/user/${userId}`);
  }
  statsByPartieForUser(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/parties/user/${userId}`);
  }

  // ── Stats filtrées par userId (VALIDATEUR_STRUCTURE) ──────────────
  statsByMonthForValidateur(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/monthly/validateur/${userId}`);
  }
  statsByStatusForValidateur(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/status/validateur/${userId}`);
  }
  statsByTypeForValidateur(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/types/validateur/${userId}`);
  }
  statsByPartieForValidateur(userId: number): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/parties/validateur/${userId}`);
  }

  // ── Référentiel ──────────────────────────────────────────────────
  getReferentiel(partie: PartieDemande): Observable<{ id: number; label: string; disabled?: boolean }[]> {
    return this.http.get<any[]>(`${this.refApi}/referentiel/${partie}s`).pipe(
      map((items) =>
        (items || []).map((item) => {
          let label = '';
          let disabled = false;
          if (partie === 'agence') {
            label = item.nom ? (item.codeAgence ? `${item.nom} (${item.codeAgence})` : item.nom) : `Agence #${item.id}`;
            // Agences FERME non modifiables
            disabled = item.status === 'FERME';
            if (disabled) label += ' — FERMÉE';
          }
          else if (partie === 'table') label = item.nomNouvelle || item.nomAncien || `Table #${item.id}`;
          else if (partie === 'specialite') label = item.libelle || item.codeSpecialite || `Spécialité #${item.id}`;
          else if (partie === 'segment') label = item.libelle ? (item.code ? `${item.code} - ${item.libelle}` : item.libelle) : `Segment #${item.id}`;
          else label = item.libelle || item.nom || `#${item.id}`;

          return { id: item.id, label, disabled };
        })
      )
    );
  }

  getById(partie: PartieDemande, id: number): Observable<any> {
    return this.http.get<any>(`${this.refApi}/referentiel/${partie}s/${id}`);
  }

  getAttributTypes(): Observable<string[]> {
    return this.http.get<string[]>(`${this.refApi}/referentiel/attribut-types`);
  }

  getSegmentsWithSousSegment(): Observable<any[]> {
    return this.http.get<any[]>(`${this.refApi}/referentiel/segments`);
  }

  getRawTables(): Observable<any[]> {
    return this.http.get<any[]>(`${this.refApi}/referentiel/tables`);
  }

  statsMe(userId: number, role: string): Observable<Record<string, number>> {
    return this.http.get<Record<string, number>>(`${this.api}/stats/me?userId=${userId}&role=${role}`);
  }
}
