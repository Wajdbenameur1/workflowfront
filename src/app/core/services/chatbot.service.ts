import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatbotResponse {
  session_id: string;
  reponse: string;
  reponse_html?: string | null;
  table?: string | null;
  matched?: number | null;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private readonly baseUrl = 'http://localhost:8001';

  constructor(private http: HttpClient) {}

  startConversation(sessionId?: string): Observable<ChatbotResponse> {
    return this.http.post<ChatbotResponse>(`${this.baseUrl}/chat/start`, {
      session_id: sessionId || null
    });
  }

  sendMessage(message: string, sessionId?: string): Observable<ChatbotResponse> {
    return this.http.post<ChatbotResponse>(`${this.baseUrl}/chat`, {
      message,
      session_id: sessionId || null
    });
  }
}
