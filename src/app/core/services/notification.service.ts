import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, forkJoin, tap } from 'rxjs';

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface CreateNotificationPayload {
  userId: number;
  title: string;
  message: string;
  link: string;
  read?: boolean;
  createdAt?: string;
  expiresAt?: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {

  private readonly api = 'http://localhost:8081/api/notifications';
  private http = inject(HttpClient);

  private notifications$ = new BehaviorSubject<AppNotification[]>([]);
  private unreadCount$   = new BehaviorSubject<number>(0);

  get notifications(): Observable<AppNotification[]> { return this.notifications$.asObservable(); }
  get unreadCount():   Observable<number>             { return this.unreadCount$.asObservable(); }

  // Charger les notifications depuis le backend
  loadForUser(userId: number): void {
    this.http.get<AppNotification[]>(`${this.api}?userId=${userId}`).subscribe(list => {
      this.notifications$.next(list);
      this.unreadCount$.next(list.filter(n => !n.read).length);
    });
  }

  create(payload: CreateNotificationPayload): Observable<AppNotification> {
    return this.http.post<AppNotification>(this.api, payload);
  }

  notifyUser(userId: number, title: string, message: string, link: string): Observable<AppNotification> {
    return this.create({
      userId,
      title,
      message,
      link,
      read: false,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    }).pipe(
      tap(notification => {
        const current = this.notifications$.value;
        this.notifications$.next([notification, ...current]);
        this.unreadCount$.next(this.notifications$.value.filter(n => !n.read).length);
      })
    );
  }

  notifyUsers(recipients: Array<{ userId: number; link?: string }>, title: string, message: string): Observable<AppNotification[]> {
    if (!recipients.length) return of([]);
    const requests = recipients.map(recipient => this.create({
      userId: recipient.userId,
      title,
      message,
      link: recipient.link ?? '/dashboard',
      read: false,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    }));

    return forkJoin(requests).pipe(
      tap(notifications => {
        const current = this.notifications$.value;
        this.notifications$.next([...notifications, ...current]);
        this.unreadCount$.next(this.notifications$.value.filter(n => !n.read).length);
      })
    );
  }

  // Marquer toutes comme lues
  markAllRead(userId: number): Observable<void> {
    return this.http.patch<void>(`${this.api}/read-all?userId=${userId}`, {}).pipe(
      tap(() => {
        const updated = this.notifications$.value.map(n => ({ ...n, read: true }));
        this.notifications$.next(updated);
        this.unreadCount$.next(0);
      })
    );
  }

  // Marquer une seule comme lue
  markRead(notifId: number): Observable<void> {
    return this.http.patch<void>(`${this.api}/${notifId}/read`, {}).pipe(
      tap(() => {
        const updated = this.notifications$.value.map(n =>
          n.id === notifId ? { ...n, read: true } : n
        );
        this.notifications$.next(updated);
        this.unreadCount$.next(updated.filter(n => !n.read).length);
      })
    );
  }

  // Supprimer une notification
  delete(notifId: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${notifId}`).pipe(
      tap(() => {
        const updated = this.notifications$.value.filter(n => n.id !== notifId);
        this.notifications$.next(updated);
        this.unreadCount$.next(updated.filter(n => !n.read).length);
      })
    );
  }
}
