import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE_URL } from '../../../constants/config';
import { catchError, map, throwError, BehaviorSubject } from 'rxjs';
import { User } from '../../models/user.model';
import { TOKEN_URL } from '../../../constants/config';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  http = inject(HttpClient)

  private currentUserSubject = new BehaviorSubject<User | null>(this.readUserFromStorage());
  currentUser$ = this.currentUserSubject.asObservable();

  login(payload: { username: string; password: string }) {
    const body = { username: payload.username, password: payload.password };
    const headers = { 'Content-Type': 'application/json' };

    return this.http.post(API_BASE_URL + '/login/token', body, { headers }).pipe(
      catchError(err => {
        if (err?.status === 404) {
          const alt = TOKEN_URL;
          return this.http.post(alt, body, { headers }).pipe(
            catchError(() => {
              const usersUrl = `${API_BASE_URL}/users?username=${encodeURIComponent(payload.username)}&password=${encodeURIComponent(payload.password)}`;

              return this.http.get<User[]>(usersUrl).pipe(
                map(users => {
                  if (users && users.length > 0) {
                    return { token: 'dev-token', user: users[0] };
                  }
                  throw new Error('Invalid credentials');
                })
              );
            })
          );
        }
        return throwError(() => err);
      })
    );
  }

  setSession(auth: { token: string; user: User }) {
    if (auth && typeof auth.token === 'string') { 
      localStorage.setItem('auth_token', auth.token);
      localStorage.setItem('current_user', JSON.stringify(auth.user));
      this.currentUserSubject.next(auth.user);
    }
  }

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.getValue();
  }

  getCurrentUserId(): string | null {
    const id = this.currentUserSubject.value?.id;
    return id != null ? String(id) : null;
  }

  private readUserFromStorage(): User | null {
    try {
      const raw = localStorage.getItem('current_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
