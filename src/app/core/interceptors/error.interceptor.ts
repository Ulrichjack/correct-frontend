// src/app/core/interceptors/error.interceptor.ts

import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '@core/services/notification.service';

/**
 * Intercepteur HTTP qui capture toutes les erreurs réseau
 * et affiche des notifications user-friendly.
 *
 * Utilisation : Automatique, enregistré dans app.config.ts
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Déterminer le message d'erreur selon le code HTTP
      let errorMessage = 'Une erreur est survenue';
      let errorTitle = 'Erreur';

      switch (error.status) {
        case 0:
          // Erreur réseau (serveur injoignable)
          errorTitle = 'Erreur Réseau';
          errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
          break;

        case 400:
          // Requête invalide
          errorTitle = 'Requête Invalide';
          errorMessage = error.error?.detail || 'Les données envoyées sont incorrectes.';
          break;

        case 404:
          // Ressource non trouvée
          errorTitle = 'Non Trouvé';
          errorMessage = error.error?.detail || 'La ressource demandée est introuvable.';
          break;

        case 500:
          // Erreur serveur
          errorTitle = 'Erreur Serveur';
          errorMessage = error.error?.detail || 'Une erreur est survenue sur le serveur.';
          break;

        case 503:
          // Service indisponible
          errorTitle = 'Service Indisponible';
          errorMessage = 'Le serveur est temporairement indisponible. Réessayez plus tard.';
          break;

        default:
          errorMessage = error.error?.detail || `Erreur ${error.status}`;
      }

      // Log pour le développement
      if (!navigator.onLine) {
        console.error('🔴 Pas de connexion Internet');
        errorMessage = 'Pas de connexion Internet';
      }

      console.error('🔴 Erreur HTTP:', {
        status: error.status,
        statusText: error.statusText,
        url: error.url,
        message: errorMessage,
        error: error.error
      });

      // Afficher la notification (sauf si c'est géré localement)
      // Les services peuvent gérer leurs propres erreurs avec catchError
      // Donc on ne notifie que si l'erreur n'est pas déjà gérée

      // Note : On laisse l'erreur se propager pour que les services
      // puissent aussi la gérer (pattern de double gestion)

      return throwError(() => error);
    })
  );
};
