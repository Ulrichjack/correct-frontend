// src/app/features/session/services/session.service.ts

import { Injectable, inject } from '@angular/core';
import { Observable, tap, catchError, throwError, map } from 'rxjs';
import { ApiService } from '@core/services/api.service';
import { NotificationService } from '@core/services/notification.service';
import { SessionStore } from '../store/session.store';
import {
  Session,
  UploadCopiesResponse,
  UploadFileResponse,
  SessionsListResponse,
  ExportPdfResponse,
  CorrectionResult
} from '../models/session.model';
import {
  API_ENDPOINTS,
  UI_MESSAGES,
  HTTP_TIMEOUTS,
  FILE_CONFIG,
  SessionStatus
} from '@core/config/app.constants';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private readonly api = inject(ApiService);
  private readonly store = inject(SessionStore);
  private readonly notification = inject(NotificationService);

  /**
   * Récupère toutes les sessions depuis l'API
   */
  loadAllSessions(): Observable<Session[]> {
    this.store.setLoading(true);
    this.store.setError(null);

    return this.api.get<SessionsListResponse>(API_ENDPOINTS.SESSIONS).pipe(
      map(response => this.transformSessionsResponse(response)),
      tap(sessions => {
        this.store.setSessions(sessions);
        this.store.setLoading(false);
      }),
      catchError(error => {
        this.store.setError(error.message);
        this.store.setLoading(false);
        this.notification.error(
          error.message,
          UI_MESSAGES.ERROR.NETWORK_ERROR
        );
        return throwError(() => error);
      })
    );
  }

  /**
   * ✅ NOUVEAU : Charge les détails complets d'une session
   */
  loadSessionDetails(sessionId: string): Observable<Session> {
    this.store.setLoading(true);

    return this.api.get<Session>(`sessions/${sessionId}`).pipe(
      tap(session => {
        this.store.setCurrentSession(session);
        this.store.setLoading(false);
      }),
      catchError(error => {
        this.store.setLoading(false);
        this.notification.error(
          'Impossible de charger les détails de la session',
          UI_MESSAGES.ERROR.SESSION_NOT_FOUND
        );
        return throwError(() => error);
      })
    );
  }

  /**
   * Upload un fichier PDF contenant plusieurs copies d'élèves
   */
  uploadCopiesBundle(file: File): Observable<UploadCopiesResponse> {
    const validation = this.validateFile(file, FILE_CONFIG.SUPPORTED_FORMATS.COPIES);
    if (!validation.valid) {
      this.notification.error(validation.error!);
      return throwError(() => new Error(validation.error!));
    }

    const formData = new FormData();
    formData.append('file', file);

    this.store.setLoading(true);
    this.store.setError(null);

    const loadingKey = this.notification.loading(UI_MESSAGES.LOADING.UPLOADING_COPIES);

    return this.api.postFile<UploadCopiesResponse>(
      API_ENDPOINTS.UPLOAD_COPIES_BUNDLE,
      formData,
      { timeout: HTTP_TIMEOUTS.FILE_UPLOAD }
    ).pipe(
      tap(response => {
        const newSession: Session = {
          id: response.session_id,
          status: 'copies_uploaded',
          epreuve: null,
          copies: response.eleves_detectes.map(e => ({
            nom_eleve: e.nom,
            classe: e.classe,
            texte_complet: '',
            pages_sources: e.pages
          })),
          correction: null,
          created_at: new Date().toISOString(),
          results: null
        };

        this.store.addSession(newSession);
        this.store.setCurrentSession(newSession);
        this.store.setLoading(false);

        this.notification.clearLoading(loadingKey);
        this.notification.success(
          `${response.eleves_detectes.length} élève(s) détecté(s)`,
          UI_MESSAGES.SUCCESS.COPIES_UPLOADED
        );
      }),
      catchError(error => {
        this.store.setLoading(false);
        this.notification.clearLoading(loadingKey);
        this.handleUploadError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Upload le fichier de l'épreuve
   */
  uploadEpreuve(sessionId: string, file: File): Observable<UploadFileResponse> {
    const validation = this.validateFile(file, FILE_CONFIG.SUPPORTED_FORMATS.EPREUVE);
    if (!validation.valid) {
      this.notification.error(validation.error!);
      return throwError(() => new Error(validation.error!));
    }

    const formData = new FormData();
    formData.append('file', file);

    this.store.setLoading(true);
    const loadingKey = this.notification.loading(UI_MESSAGES.LOADING.UPLOADING_EPREUVE);

    return this.api.postFile<UploadFileResponse>(
      API_ENDPOINTS.UPLOAD_EPREUVE(sessionId),
      formData,
      { timeout: HTTP_TIMEOUTS.FILE_UPLOAD }
    ).pipe(
      tap(response => {
        this.store.updateSessionEpreuve(sessionId, file.name, '');
        this.store.setLoading(false);
        this.notification.clearLoading(loadingKey);
        this.notification.success(UI_MESSAGES.SUCCESS.EPREUVE_UPLOADED);
      }),
      catchError(error => {
        this.store.setLoading(false);
        this.notification.clearLoading(loadingKey);
        this.handleUploadError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Upload le fichier de correction
   */
  uploadCorrection(sessionId: string, file: File): Observable<UploadFileResponse> {
    const validation = this.validateFile(file, FILE_CONFIG.SUPPORTED_FORMATS.CORRECTION);
    if (!validation.valid) {
      this.notification.error(validation.error!);
      return throwError(() => new Error(validation.error!));
    }

    const formData = new FormData();
    formData.append('file', file);

    this.store.setLoading(true);
    const loadingKey = this.notification.loading(UI_MESSAGES.LOADING.UPLOADING_CORRECTION);

    return this.api.postFile<UploadFileResponse>(
      API_ENDPOINTS.UPLOAD_CORRECTION(sessionId),
      formData,
      { timeout: HTTP_TIMEOUTS.FILE_UPLOAD }
    ).pipe(
      tap(response => {
        this.store.updateSessionCorrection(sessionId, file.name, '');
        this.store.setLoading(false);
        this.notification.clearLoading(loadingKey);
        this.notification.success(UI_MESSAGES.SUCCESS.CORRECTION_UPLOADED);
      }),
      catchError(error => {
        this.store.setLoading(false);
        this.notification.clearLoading(loadingKey);
        this.handleUploadError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Lance la correction automatique
   */
  startCorrection(sessionId: string): Observable<{ resultats: CorrectionResult[] }> {
    this.store.updateSessionStatus(sessionId, 'correcting');
    const loadingKey = this.notification.loading(UI_MESSAGES.LOADING.CORRECTING);

    return this.api.post<{ resultats: CorrectionResult[] }>(
      API_ENDPOINTS.CORRIGER(sessionId),
      {},
      { timeout: HTTP_TIMEOUTS.CORRECTION }
    ).pipe(
      tap(response => {
        this.store.updateSessionResults(sessionId, response.resultats);
        this.notification.clearLoading(loadingKey);
        this.notification.success(
          `${response.resultats.length} copie(s) corrigée(s)`,
          UI_MESSAGES.SUCCESS.CORRECTION_COMPLETED
        );
      }),
      catchError(error => {
        this.store.updateSessionStatus(sessionId, 'error');
        this.notification.clearLoading(loadingKey);
        this.notification.error(
          error.message,
          UI_MESSAGES.ERROR.CORRECTION_FAILED
        );
        return throwError(() => error);
      })
    );
  }

  /**
   * ✅ CORRECTION : Génère et télécharge le PDF
   */
  downloadPDF(sessionId: string): Observable<void> {
    const loadingKey = this.notification.loading(UI_MESSAGES.LOADING.GENERATING_PDF);

    return this.api.get<ExportPdfResponse>(API_ENDPOINTS.EXPORT_PDF(sessionId)).pipe(
      map(response => {
        // ✅ FIX : Extraire juste le nom du fichier
        // Avant : "exports/rapport_consolide_xxx.pdf"
        // Après : "rapport_consolide_xxx.pdf"
        const fullPath = response.pdf_consolidated_report;
        const filename = fullPath.includes('/')
          ? fullPath.split('/').pop()!
          : fullPath;

        console.log('📄 Chemin complet:', fullPath);
        console.log('📄 Nom du fichier:', filename);

        return filename;
      }),
      tap(filename => {
        // Télécharger le fichier
        this.api.downloadFile(API_ENDPOINTS.DOWNLOAD_PDF(filename)).subscribe({
          next: (blob) => {
            this.saveFile(blob, filename);
            this.notification.clearLoading(loadingKey);
            this.notification.success(UI_MESSAGES.SUCCESS.PDF_GENERATED);
          },
          error: (error) => {
            this.notification.clearLoading(loadingKey);
            this.notification.error('Erreur lors du téléchargement du PDF');
          }
        });
      }),
      map(() => void 0),
      catchError(error => {
        this.notification.clearLoading(loadingKey);
        this.notification.error('Erreur lors de la génération du PDF');
        return throwError(() => error);
      })
    );
  }

  /**
   * Sélectionne une session
   */
  setCurrentSession(session: Session): void {
    this.store.setCurrentSession(session);
  }

  /**
   * Désélectionne la session
   */
  clearCurrentSession(): void {
    this.store.clearCurrentSession();
  }

  // ==================== MÉTHODES UTILITAIRES ====================

  /**
   * Valide un fichier
   */
  private validateFile(file: File, allowedFormats: readonly string[]): { valid: boolean; error?: string } {
    if (!file) {
      return { valid: false, error: FILE_CONFIG.ERROR_MESSAGES.EMPTY_FILE };
    }

    if (file.size > FILE_CONFIG.MAX_SIZE) {
      const maxMB = FILE_CONFIG.MAX_SIZE / (1024 * 1024);
      return { valid: false, error: FILE_CONFIG.ERROR_MESSAGES.TOO_LARGE(maxMB) };
    }

    const extension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedFormats.includes(extension)) {
      return { valid: false, error: FILE_CONFIG.ERROR_MESSAGES.INVALID_FORMAT(allowedFormats) };
    }

    return { valid: true };
  }

  /**
   * Gère les erreurs d'upload
   */
  private handleUploadError(error: any): void {
    let message = UI_MESSAGES.ERROR.UPLOAD_FAILED;

    if (error.message) {
      message = error.message;
    }

    this.store.setError(message);
    this.notification.error(message);
  }

  /**
   * Transforme la réponse /sessions
   */
  private transformSessionsResponse(response: SessionsListResponse): Session[] {
  return Object.entries(response.sessions).map(([sessionId, data]) => {
    const hasEpreuve = data.has_epreuve;
    const hasCorrection = data.has_correction;

    return {
      id: sessionId,
      status: data.status as SessionStatus,
      epreuve: hasEpreuve
        ? { filename: `Épreuve - ${sessionId}.pdf`, path: '' } // Nom générique
        : null,
      correction: hasCorrection
        ? { filename: `Correction - ${sessionId}.pdf`, path: '' }
        : null,
      copies: Array.from({ length: data.copies_count }, (_, i) => ({
        nom_eleve: `Élève ${i + 1}`,
        classe: 'Inconnue',
        texte_complet: '',
        pages_sources: []
      })),
      created_at: new Date().toISOString(), // Si pas fourni par l'API → garder, sinon ajouter champ
      results: data.status === 'corrected'
        ? [] // On chargera les résultats via loadSessionDetails
        : null
    } as Session;
  });
}

  /**
   * Sauvegarde un blob en fichier
   */
  private saveFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }


  // ✅ AJOUTE
deleteSession(sessionId: string): Observable<void> {
  return this.api.delete<void>(`sessions/${sessionId}`).pipe(
    tap(() => {
      this.store.removeSession(sessionId);
      this.notification.success('Session supprimée');
    }),
    catchError(err => {
      this.notification.error('Erreur suppression');
      return throwError(() => err);
    })
  );
}



}

