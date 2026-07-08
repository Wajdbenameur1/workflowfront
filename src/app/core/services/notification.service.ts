import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';

export interface DemandeNotification {
  demandeId: number;
  type: string;
  status: string;
  partie: string;
  userId: number;
  timestamp: string;
}

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
  link: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {

  private client!: Client;
  private notifications$ = new BehaviorSubject<AppNotification[]>([]);
  private unreadCount$   = new BehaviorSubject<number>(0);
  private idCounter = 0;

  get notifications(): Observable<AppNotification[]> { return this.notifications$.asObservable(); }
  get unreadCount():   Observable<number>             { return this.unreadCount$.asObservable(); }

  connect(roleTopics: string[]): void {
    if (this.client?.active) return;

    this.client = new Client({
      brokerURL: 'ws://localhost:8081/ws/websocket',
      reconnectDelay: 5000,
      onConnect: () => {
        roleTopics.forEach(topic => {
          this.client.subscribe(topic, (msg: IMessage) => {
            const notif: DemandeNotification = JSON.parse(msg.body);
            this.push(notif);
          });
        });
      }
    });

    this.client.activate();
  }

  disconnect(): void {
    this.client?.deactivate();
  }

  markAllRead(): void {
    const updated = this.notifications$.value.map(n => ({ ...n, read: true }));
    this.notifications$.next(updated);
    this.unreadCount$.next(0);
  }

  private push(notif: DemandeNotification): void {
    const label = this.statusLabel(notif.status);
    const appNotif: AppNotification = {
      id: ++this.idCounter,
      title: `Demande #${notif.demandeId} — ${label}`,
      message: `Type: ${notif.type} | Partie: ${notif.partie}`,
      time: 'à l\'instant',
      read: false,
      link: '/demandes'
    };

    const current = [appNotif, ...this.notifications$.value].slice(0, 20);
    this.notifications$.next(current);
    this.unreadCount$.next(current.filter(n => !n.read).length);
  }

  private statusLabel(status: string): string {
    const map: Record<string, string> = {
      ATTENTE:                   'En attente',
      VALIDE_VERIFICATEUR:       'Validée par vérificateur',
      VALIDE_ADMIN_VERIFICATEUR: 'Validée par admin vérif.',
      VALIDE:                    'Approuvée',
      REJETE:                    'Rejetée',
    };
    return map[status] ?? status;
  }

  ngOnDestroy(): void { this.disconnect(); }
}
