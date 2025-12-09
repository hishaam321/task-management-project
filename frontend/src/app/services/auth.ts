import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

interface AuthRequest {
  username: string;
  password: string;
}

interface RegisterRequest {
  username: string;
  password: string;
  fullName: string;
}

interface AuthResponse {
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private baseUrl = 'http://localhost:9092/api/auth';
  private loggedIn$ = new BehaviorSubject<boolean>(false);
  private isBrowser = false;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);

    // Only run localStorage when in browser (not SSR)
    if (this.isBrowser) {
      const stored = localStorage.getItem('loggedIn');
      this.loggedIn$.next(stored === 'true');
    }
  }

  get isLoggedIn$() {
    return this.loggedIn$.asObservable();
  }

  isLoggedIn(): boolean {
    return this.loggedIn$.value;
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, data, {
      withCredentials: true   // 🔥 send cookies
    });
  }

  login(data: AuthRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, data, {
      withCredentials: true   // 🔥 send cookies (creates JSESSIONID)
    }).pipe(
      tap(() => {
        this.loggedIn$.next(true);

        if (this.isBrowser) {
          localStorage.setItem('loggedIn', 'true');
        }
      })
    );
  }

  logout(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/logout`, {}, {
      withCredentials: true   // 🔥 send cookie so server can invalidate session
    }).pipe(
      tap(() => {
        this.loggedIn$.next(false);

        if (this.isBrowser) {
          localStorage.removeItem('loggedIn');
        }
      })
    );
  }

  logoutLocalOnly() {
    this.loggedIn$.next(false);
    if (this.isBrowser) {
      localStorage.removeItem('loggedIn');
    }
  }
}
