import { Injectable } from '@angular/core';
import { ConfirmationService } from 'primeng/api';

/**
 * Service centralisé pour afficher des dialogues de confirmation
 * Utilise le ConfirmDialog de PrimeNG
 */
@Injectable({
  providedIn: 'root'
})
export class ConfirmService {

  constructor(private confirmationService: ConfirmationService) {}

  /**
   * Confirmation de suppression (rouge)
   */
  confirmDelete(
    message: string,
    onConfirm: () => void,
    title: string = 'Confirmer la suppression'
  ): void {
    this.confirmationService.confirm({
      message: message,
      header: title,
      icon: 'pi pi-trash',
      acceptLabel: 'Oui, supprimer',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      defaultFocus: 'reject',
      accept: onConfirm
    });
  }

  /**
   * Confirmation d'annulation (orange)
   */
  confirmCancel(
    message: string,
    onConfirm: () => void,
    title: string = 'Confirmer l\'annulation'
  ): void {
    this.confirmationService.confirm({
      message: message,
      header: title,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Oui, annuler',
      rejectLabel: 'Non, continuer',
      acceptButtonStyleClass: 'p-button-warning',
      rejectButtonStyleClass: 'p-button-text',
      defaultFocus: 'reject',
      accept: onConfirm
    });
  }

  /**
   * Confirmation générique (bleue)
   */
  confirm(
    message: string,
    onConfirm: () => void,
    title: string = 'Confirmation',
    options?: {
      acceptLabel?: string;
      rejectLabel?: string;
      icon?: string;
    }
  ): void {
    this.confirmationService.confirm({
      message: message,
      header: title,
      icon: options?.icon || 'pi pi-question-circle',
      acceptLabel: options?.acceptLabel || 'Oui',
      rejectLabel: options?.rejectLabel || 'Non',
      acceptButtonStyleClass: 'p-button-primary',
      rejectButtonStyleClass: 'p-button-text',
      accept: onConfirm
    });
  }

  /**
   * Confirmation avec callback de rejet
   */
  confirmWithReject(
    message: string,
    onConfirm: () => void,
    onReject: () => void,
    title: string = 'Confirmation'
  ): void {
    this.confirmationService.confirm({
      message: message,
      header: title,
      icon: 'pi pi-question-circle',
      acceptLabel: 'Oui',
      rejectLabel: 'Non',
      acceptButtonStyleClass: 'p-button-primary',
      rejectButtonStyleClass: 'p-button-text',
      accept: onConfirm,
      reject: onReject
    });
  }

  /**
   * Confirmation critique/dangereuse (rouge avec double validation)
   */
  confirmCritical(
    message: string,
    onConfirm: () => void,
    title: string = '⚠️ Action critique'
  ): void {
    this.confirmationService.confirm({
      message: `${message}\n\nCette action est irréversible !`,
      header: title,
      icon: 'pi pi-exclamation-circle',
      acceptLabel: 'Je confirme',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger p-button-lg',
      rejectButtonStyleClass: 'p-button-text p-button-lg',
      defaultFocus: 'reject',
      accept: onConfirm
    });
  }

  /**
   * Confirmation de sauvegarde
   */
  confirmSave(
    message: string,
    onConfirm: () => void,
    title: string = 'Sauvegarder les modifications'
  ): void {
    this.confirmationService.confirm({
      message: message,
      header: title,
      icon: 'pi pi-save',
      acceptLabel: 'Oui, sauvegarder',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-success',
      rejectButtonStyleClass: 'p-button-text',
      accept: onConfirm
    });
  }

  /**
   * Confirmation de navigation (quitter sans sauvegarder)
   */
  confirmLeave(
    message: string,
    onConfirm: () => void,
    title: string = 'Quitter sans sauvegarder ?'
  ): void {
    this.confirmationService.confirm({
      message: message,
      header: title,
      icon: 'pi pi-sign-out',
      acceptLabel: 'Oui, quitter',
      rejectLabel: 'Rester ici',
      acceptButtonStyleClass: 'p-button-warning',
      rejectButtonStyleClass: 'p-button-text',
      defaultFocus: 'reject',
      accept: onConfirm
    });
  }
}


// ============================================
// EXEMPLES D'UTILISATION DANS UN COMPOSANT
// ============================================

/*

import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmService } from '@core/services/confirm.service';
import { NotificationService } from '@core/services/notification.service';

@Component({
  selector: 'app-your-component',
  standalone: true,
  imports: [
    // ... autres imports
    ConfirmDialogModule
  ],
  templateUrl: './your-component.component.html',
  styleUrl: './your-component.component.scss'
})
export class YourComponent {

  private readonly router = inject(Router);
  private readonly confirmService = inject(ConfirmService);
  private readonly notificationService = inject(NotificationService);

  // ✅ Exemple 1 : Annuler avec perte de données
  cancel(): void {
    this.confirmService.confirmCancel(
      'Les fichiers uploadés seront perdus. Voulez-vous vraiment annuler ?',
      () => {
        this.notificationService.info('Session annulée', 'Information');
        this.router.navigate(['/dashboard']);
      },
      'Confirmer l\'annulation'
    );
  }

  // ✅ Exemple 2 : Supprimer une session
  deleteSession(sessionId: string): void {
    this.confirmService.confirmDelete(
      'Cette session sera définitivement supprimée.',
      () => {
        // Logique de suppression
        this.sessionService.delete(sessionId).subscribe({
          next: () => {
            this.notificationService.success('Session supprimée avec succès');
          },
          error: () => {
            this.notificationService.error('Erreur lors de la suppression');
          }
        });
      }
    );
  }

  // ✅ Exemple 3 : Quitter sans sauvegarder
  leaveWithoutSaving(): void {
    this.confirmService.confirmLeave(
      'Vous avez des modifications non sauvegardées. Voulez-vous vraiment quitter ?',
      () => {
        this.router.navigate(['/dashboard']);
      }
    );
  }

  // ✅ Exemple 4 : Action critique
  resetAllData(): void {
    this.confirmService.confirmCritical(
      'Toutes les données seront effacées et ne pourront pas être récupérées.',
      () => {
        // Logique de reset
        this.notificationService.warning('Données réinitialisées');
      },
      'Réinitialiser toutes les données'
    );
  }

  // ✅ Exemple 5 : Avec callback de rejet
  processData(): void {
    this.confirmService.confirmWithReject(
      'Voulez-vous traiter ces données maintenant ?',
      () => {
        this.notificationService.success('Traitement lancé');
        // Logique de traitement
      },
      () => {
        this.notificationService.info('Traitement annulé');
      }
    );
  }
}

*/


// ============================================
// N'OUBLIEZ PAS DANS VOTRE TEMPLATE HTML
// ============================================

/*
<div class="your-container">

  <!-- Votre contenu -->

  <!-- ⚠️ IMPORTANT : Ajoutez ce composant UNE SEULE FOIS -->
  <p-confirmDialog></p-confirmDialog>

</div>
*/
