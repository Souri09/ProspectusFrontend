import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject, of } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Prospectservice } from '../prospectservice';

@Injectable({
  providedIn: 'root',
})
export class JwtInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  constructor(private prospectservice: Prospectservice, private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');

    let authReq = req;

    // URLs publiques
    const publicUrls = ['/authenticate', '/addClient', '/refresh'];
    const isPublicUrl = publicUrls.some(url => req.url.toLowerCase().includes(url.toLowerCase()));

    // Ajouter le token uniquement si ce n'est pas un endpoint public
    if (accessToken && !isPublicUrl) {
      if (this.isTokenExpiringSoon(accessToken, 120) && refreshToken) {
        // Token presque expiré, on rafraîchit
        return this.refreshAccessToken().pipe(
          switchMap(newToken => next.handle(this.addToken(req, newToken))),
          catchError(err => throwError(() => err))
        );
      } else {
        // Token valide, on l'ajoute
        authReq = this.addToken(req, accessToken);
        console.log('Intercepted request', req.url, 'Token:', accessToken);

      }
    }

    return next.handle(authReq).pipe(
      catchError((error) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          // 401 sur refresh_token ou autre, déconnexion
          if (req.url.toLowerCase().includes('/refresh') || !refreshToken) {
            this.prospectservice.logout();
            this.router.navigate(['/login']);
            return throwError(() => error);
          }
          // Sinon, essayer de rafraîchir le token
          return this.handle401Error(authReq, next);
        }
        return throwError(() => error);
      })
    );
  }

  private refreshAccessToken(): Observable<string> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      this.prospectservice.logout();
      this.router.navigate(['/login']);
      return throwError(() => 'Refresh token not found');
    }

    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      return this.prospectservice.refreshToken(refreshToken).pipe(
        switchMap(tokens => {
          this.isRefreshing = false;
          this.prospectservice.saveTokens(tokens.accessToken, tokens.refreshToken);
          this.refreshTokenSubject.next(tokens.accessToken);
          return of(tokens.accessToken);
        }),
        catchError(err => {
          this.isRefreshing = false;
          this.prospectservice.logout();
          this.router.navigate(['/login']);
          return throwError(() => err);
        })
      );
    } else {
      // Attendre le token si déjà en train de rafraîchir
      return this.refreshTokenSubject.pipe(
        filter(token => token != null),
        take(1)
      );
    }
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return this.refreshAccessToken().pipe(
      switchMap(newToken => next.handle(this.addToken(request, newToken))),
      catchError(err => throwError(() => err))
    );
  }

  private addToken(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  private isTokenExpiringSoon(token: string, thresholdSeconds: number = 60): boolean {
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp; // timestamp en secondes
      const now = Math.floor(Date.now() / 1000);
      return (exp - now) < thresholdSeconds;
    } catch {
      return false; // token malformé
    }
  }
}
