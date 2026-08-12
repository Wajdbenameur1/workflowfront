import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface ChatbotResponse {
  session_id: string;
  reponse: string;
  reponse_html?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  private readonly baseUrl = 'http://localhost:8081/api/chat';
  private sessionId = '';

  constructor(private http: HttpClient) {
    this.sessionId = localStorage.getItem('workflow-chat-session') ?? '';
  }

  startConversation(sessionId?: string): Observable<ChatbotResponse> {
    const sid = sessionId || this.sessionId || null;
    const url = sid ? `${this.baseUrl}/start?sessionId=${sid}` : `${this.baseUrl}/start`;

    return this.http.post<any>(url, {}).pipe(
      map(res => {
        this.sessionId = res.sessionId;
        localStorage.setItem('workflow-chat-session', res.sessionId);
        return { session_id: res.sessionId, reponse: res.reponse, reponse_html: res.reponseHtml };
      }),
      catchError(() => {
        const fallback = 'Bonjour 👋 Je suis votre assistant Attijari Bank.';
        return of({ session_id: '', reponse: fallback, reponse_html: fallback });
      })
    );
  }

  sendMessage(message: string, sessionId?: string): Observable<ChatbotResponse> {
    const sid = sessionId || this.sessionId;
    const user = JSON.parse(sessionStorage.getItem('atj_user') || 'null');
    const userId = user?.id || null;
    const userRole = user?.role || null;

    return this.http.post<any>(this.baseUrl, { message, sessionId: sid, userId, userRole }).pipe(
      map(res => {
        this.sessionId = res.sessionId;
        localStorage.setItem('workflow-chat-session', res.sessionId);
        return { session_id: res.sessionId, reponse: res.reponse, reponse_html: res.reponseHtml };
      }),
      catchError(() => {
        const fallback = 'Je rencontre un problème. Vérifiez que le backend est démarré.';
        return of({ session_id: sid, reponse: fallback, reponse_html: fallback });
      })
    );
  }
}
