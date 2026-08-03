import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';

export interface AnomalyDetail {
  Colonne: string;
  Valeur: any;
  Raison: string;
}

export interface ClientAnomalyRecord {
  ID: number;
  Nom?: string;
  Prénom?: string;
  prenom?: string;
  Email?: string;
  Téléphone?: string;
  telephone?: string;
  CIN?: number;
  Adresse?: string;
  Genre?: string;
  'Date de naissance'?: string;
  dateNaissance?: string;
  Profession?: string;
  anomalies_liste?: string[];
  nb_anomalies: number;
  anomalies_detail?: AnomalyDetail[];
  isFavorite?: boolean;
}

export interface AnomalyAnalysisResponse {
  nb_clients: number;
  nb_clients_avec_anomalie: number;
  nb_anomalies_total: number;
  anomalies_par_colonne: { [key: string]: number };
  clients: ClientAnomalyRecord[];
}

export interface RendezVousRequest {
  id?: number;
  clientId: number;
  clientNom: string;
  clientPrenom: string;
  clientEmail?: string;
  clientPhone?: string;
  dateRendezVous: string;
  heureRendezVous: string;
  motif: string;
  typeRendezVous: string;
  notes?: string;
  status?: string;
  createdBy?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AnomalyService {
  private readonly fastapiUrl = 'http://localhost:8000';
  private readonly springbootUrl = 'http://localhost:8081/api';

  constructor(private http: HttpClient) {}

  /** Récupère l'analyse d'anomalies directement des clients de la base de données PostgreSQL */
  getDbAnomalies(contamination: number = 0.05): Observable<AnomalyAnalysisResponse> {
    const params = new HttpParams().set('contamination', contamination.toString());
    return this.http.get<AnomalyAnalysisResponse>(`${this.springbootUrl}/clients/anomalies`, { params });
  }

  /** Récupère le jeu de données démo d'anomalies depuis l'API FastAPI */
  getDemoAnomalies(): Observable<AnomalyAnalysisResponse> {
    return this.http.get<AnomalyAnalysisResponse>(`${this.fastapiUrl}/demo`);
  }

  /** Analyse un fichier Excel téléversé via FastAPI */
  analyserFichier(file: File, contamination: number = 0.05): Observable<AnomalyAnalysisResponse> {
    const formData = new FormData();
    formData.append('fichier', file);
    const params = new HttpParams().set('contamination', contamination.toString());
    return this.http.post<AnomalyAnalysisResponse>(`${this.fastapiUrl}/analyser`, formData, { params });
  }

  /** Enregistre un rendez-vous dans le backend Spring Boot */
  creerRendezVous(rdv: RendezVousRequest): Observable<RendezVousRequest> {
    return this.http.post<RendezVousRequest>(`${this.springbootUrl}/rendez-vous`, rdv);
  }

  /** Liste tous les rendez-vous */
  tousLesRendezVous(): Observable<RendezVousRequest[]> {
    return this.http.get<RendezVousRequest[]>(`${this.springbootUrl}/rendez-vous`).pipe(
      catchError(() => of([]))
    );
  }

  /** Bascule l'état favori d'un client */
  toggleFavori(userId: number, clientId: number): Observable<{ isFavorite: boolean }> {
    return this.http.post<{ isFavorite: boolean }>(
      `${this.springbootUrl}/favoris/toggle/${userId}/${clientId}`, {}
    ).pipe(
      catchError(() => of({ isFavorite: false }))
    );
  }

  /** Obtenir la liste des IDs favoris de l'utilisateur */
  getFavorisUtilisateur(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.springbootUrl}/favoris/user/${userId}`).pipe(
      catchError(() => of([]))
    );
  }

  /** Envoyer un email automatiquement via le backend */
  sendEmail(to: string, subject: string, body: string): Observable<any> {
    return this.http.post(`${this.springbootUrl}/email/send`, { to, subject, body });
  }

  /** Annuler un rendez-vous */
  annulerRendezVous(id: number): Observable<any> {
    return this.http.put(`${this.springbootUrl}/rendez-vous/${id}/annuler`, {});
  }
}
