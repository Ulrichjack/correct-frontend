// src/app/core/services/api.service.ts

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout, retry } from 'rxjs/operators';
import { HTTP_TIMEOUTS } from '@core/config/app.constants';
import { environment } from 'app/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  // GET request L'endpoint de l'API (ex: 'sessions')
  get<T>(endpoint: string, options?: { timeout?: number }): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`;
    const timeoutMs = options?.timeout || HTTP_TIMEOUTS.DEFAULT;

    return this.http.get<T>(url).pipe(
      timeout(timeoutMs),
      retry(1), // Réessaie 1 fois en cas d'échec
      catchError(error => this.handleError(error))
    );
  }


  // POST request (pour JSON)
  post<T>(endpoint: string, data: any, options?: { timeout?: number }): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`;
    const timeoutMs = options?.timeout || HTTP_TIMEOUTS.DEFAULT;

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<T>(url, data, { headers }).pipe(
      timeout(timeoutMs),
      catchError(error => this.handleError(error))
    );
  }

  //POST request pour upload de fichiers (FormData)
  postFile<T>(endpoint: string, formData: FormData, options?: { timeout?: number }): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`;
    const timeoutMs = options?.timeout || HTTP_TIMEOUTS.FILE_UPLOAD;

    // Ne pas définir Content-Type pour FormData (le navigateur le fait automatiquement)
    return this.http.post<T>(url, formData).pipe(
      timeout(timeoutMs),
      catchError(error => this.handleError(error))
    );
  }

  // PUT request

  put<T>(endpoint: string, data: any, options?: { timeout?: number }): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`;
    const timeoutMs = options?.timeout || HTTP_TIMEOUTS.DEFAULT;

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.put<T>(url, data, { headers }).pipe(
      timeout(timeoutMs),
      catchError(error => this.handleError(error))
    );
  }

  //DELETE request

  delete<T>(endpoint: string, options?: { timeout?: number }): Observable<T> {
    const url = `${this.baseUrl}/${endpoint}`;
    const timeoutMs = options?.timeout || HTTP_TIMEOUTS.DEFAULT;

    return this.http.delete<T>(url).pipe(
      timeout(timeoutMs),
      catchError(error => this.handleError(error))
    );
  }

  // Téléchargement de fichier (retourne un Blob)

  downloadFile(endpoint: string): Observable<Blob> {
    const url = `${this.baseUrl}/${endpoint}`;

    return this.http.get(url, {
      responseType: 'blob',
      observe: 'body'
    }).pipe(
      timeout(HTTP_TIMEOUTS.FILE_UPLOAD), // 60 secondes pour les téléchargements
      catchError(error => this.handleError(error))
    );
  }

  //Gestion centralisée des erreurs HTTP
  private handleError(error: HttpErrorResponse | TimeoutError): Observable<never> {
    let errorMessage = 'Une erreur est survenue';

    if (error instanceof TimeoutError) {
      errorMessage = 'Le serveur met trop de temps à répondre';
      console.error('❌ Timeout:', errorMessage);
    } else if (error instanceof HttpErrorResponse) {
      // Erreurs côté client
      if (error.error instanceof ErrorEvent) {
        errorMessage = `Erreur client: ${error.error.message}`;
        console.error('❌ Erreur client:', error.error.message);
      }
      // Erreurs côté serveur
      else {
        errorMessage = this.getServerErrorMessage(error);
        console.error('❌ Erreur serveur:', {
          status: error.status,
          message: errorMessage,
          body: error.error
        });
      }
    }

    return throwError(() => new Error(errorMessage));
  }

  
  //Extraction du message d'erreur selon le code HTTP
  private getServerErrorMessage(error: HttpErrorResponse): string {
    switch (error.status) {
      case 400:
        return error.error?.detail || 'Requête invalide';
      case 401:
        return 'Non autorisé - Veuillez vous connecter';
      case 403:
        return 'Accès interdit';
      case 404:
        return 'Ressource non trouvée';
      case 500:
        return error.error?.detail || 'Erreur interne du serveur';
      case 503:
        return 'Service temporairement indisponible';
      default:
        return error.error?.detail || `Erreur ${error.status}`;
    }
  }
}
