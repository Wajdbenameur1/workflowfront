import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CreateDemandeRequest, DemandeDto, PartieDemande, ReferentielItem } from '../models/demande.model';

@Injectable({ providedIn: 'root' })
export class DemandeService {
  private readonly apiUrl = 'http://localhost:8081/api/demandes';
  private readonly refUrl = 'http://localhost:8081/api/referentiel';

  constructor(private http: HttpClient) {}

  create(req: CreateDemandeRequest): Observable<DemandeDto> {
    return this.http.post<DemandeDto>(this.apiUrl, req);
  }

  getDetail(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  findByUser(userId: number): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.apiUrl}/user/${userId}`);
  }

  findByVerificateur(verificateurId: number): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.apiUrl}/verificateur/${verificateurId}`);
  }

  findForAdminVerif(): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.apiUrl}/admin-verif`);
  }

  findForAdminApprob(): Observable<DemandeDto[]> {
    return this.http.get<DemandeDto[]>(`${this.apiUrl}/admin-approb`);
  }

  validerParVerificateur(id: number): Observable<DemandeDto> {
    return this.http.put<DemandeDto>(`${this.apiUrl}/${id}/valider-verificateur`, {});
  }

  validerParAdminVerif(id: number): Observable<DemandeDto> {
    return this.http.put<DemandeDto>(`${this.apiUrl}/${id}/valider-admin-verif`, {});
  }

  validerParAdminApprob(id: number): Observable<DemandeDto> {
    return this.http.put<DemandeDto>(`${this.apiUrl}/${id}/valider-admin-approb`, {});
  }

  rejeter(id: number): Observable<DemandeDto> {
    return this.http.put<DemandeDto>(`${this.apiUrl}/${id}/rejeter`, {});
  }

  /** Charge les tables avec tous leurs champs (pour affichage riche dans la liste) */
  getRawTables(): Observable<any[]> {
    return this.http.get<any[]>(`${this.refUrl}/tables`);
  }

  /** Charge les segments avec leur sous-segment pour la sélection dans un marché */
  getSegmentsWithSousSegment(): Observable<any[]> {
    return this.http.get<any[]>(`${this.refUrl}/segments`);
  }

  /** Charge les types distincts d'attributs existants en base */
  getAttributTypes(): Observable<string[]> {
    return this.http.get<string[]>(`${this.refUrl}/attribut-types`);
  }

  /** Charge la liste des éléments existants pour une partie donnée */
  getReferentiel(partie: PartieDemande): Observable<ReferentielItem[]> {
    const endpoint = this.endpointFor(partie);
    return this.http.get<any[]>(`${this.refUrl}/${endpoint}`).pipe(
      map(items => items.map(i => ({ id: i.id, label: this.labelFor(partie, i) })))
    );
  }

  /** Charge les données complètes d'un élément pour pré-remplir le formulaire */
  getById(partie: PartieDemande, id: number): Observable<any> {
    return this.http.get<any>(`${this.refUrl}/${this.endpointFor(partie)}/${id}`);
  }

  private endpointFor(partie: PartieDemande): string {
    const map: Record<string, string> = {
      agence: 'agences', metier: 'agences', table: 'tables',
      marche: 'marches', operation: 'operations',
      specialite: 'specialites', produit: 'produits', segment: 'segments',
    };
    return map[partie] ?? partie + 's';
  }

  private labelFor(partie: PartieDemande, item: any): string {
    switch (partie) {
      case 'agence':    return `[${item.codeAgence}] ${item.nom}`;
      case 'marche':    return item.libelle;
      case 'operation': return `[${item.categorie}] ${item.libelle}`;
      case 'specialite':return `[${item.codeSpecialite}] ${item.libelle}`;
      case 'produit':   return item.libelle;
      case 'segment':   return `[${item.code}] ${item.libelle}`;
      case 'table':     return item.nomNouvelle || item.nomAncien || `Table #${item.id}`;
      default:          return item.libelle ?? item.nom ?? String(item.id);
    }
  }
}
