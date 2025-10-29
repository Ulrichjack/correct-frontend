import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { StepsModule } from 'primeng/steps';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService, MenuItem } from 'primeng/api';

import { FileUploaderComponent } from '@shared/components/ui/file-uploader/file-uploader.component';
import { SessionService } from '../../services/session.service';
import { SessionStore } from '../../store/session.store';
import { NotificationService } from '@core/services/notification.service';
import { Message, MessageModule } from "primeng/message";

/**
 * 🧙 SESSION WIZARD - Assistant de création de session
 *
 * FONCTIONNEMENT :
 * 1. Upload PDF groupé (copies) → Crée la session
 * 2. Upload Épreuve (sujet)
 * 3. Upload Correction (corrigé prof)
 * 4. Lance la correction IA
 * 5. Redirige vers les résultats
 *
 * UTILISE :
 * - Signals pour l'état réactif
 * - SessionService pour les appels API
 * - SessionStore pour stocker la session
 */
@Component({
  selector: 'app-session-wizard',
  standalone: true,
  imports: [
    CommonModule,
    StepsModule,
    CardModule,
    ButtonModule,
    FileUploaderComponent,
    ConfirmDialogModule,
    MessageModule,


],
  templateUrl: './session-wizard.component.html',
  styleUrl: './session-wizard.component.scss'
})
export class SessionWizardComponent implements OnInit {

  // ==================== INJECTION DE DÉPENDANCES ====================

  private readonly sessionService = inject(SessionService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  // ==================== SIGNALS (ÉTAT RÉACTIF) ====================

  /**
   * 📍 Étape active (0 = Copies, 1 = Épreuve, 2 = Correction, 3 = Lancer)
   */
  activeStep = signal<number>(0);

  /**
   * 📄 Fichiers sélectionnés
   */
  copiesFile = signal<File | null>(null);
  epreuveFile = signal<File | null>(null);
  correctionFile = signal<File | null>(null);
// Ajouter dans les signaux
uploadError = signal<string | null>(null);
  /**
   * 🔄 États de chargement par étape
   */
  uploadingCopies = signal<boolean>(false);
  uploadingEpreuve = signal<boolean>(false);
  uploadingCorrection = signal<boolean>(false);
  correcting = signal<boolean>(false);

  /**
   * 🆔 ID de la session créée (null si pas encore créée)
   */
  sessionId = signal<string | null>(null);

  /**
   * 👥 Nombre d'élèves détectés
   */
  studentsCount = signal<number>(0);

  // ==================== COMPUTED (VALEURS DÉRIVÉES) ====================

  /**
   * ✅ L'étape 1 est-elle complète ?
   */
  step1Complete = computed(() => this.sessionId() !== null);

  /**
   * ✅ L'étape 2 est-elle complète ?
   */
  step2Complete = computed(() => this.epreuveFile() !== null);

  /**
   * ✅ L'étape 3 est-elle complète ?
   */
  step3Complete = computed(() => this.correctionFile() !== null);

  /**
   * 🔓 Peut-on passer à l'étape suivante ?
   */
  canProceed = computed(() => {
    const step = this.activeStep();
    if (step === 0) return this.step1Complete();
    if (step === 1) return this.step2Complete();
    if (step === 2) return this.step3Complete();
    return false;
  });

  // ==================== DÉFINITION DES ÉTAPES ====================

  /**
   * 📊 Étapes du wizard (affichées en haut)
   */
  steps: MenuItem[] = [
    {
      label: 'Copies',
      icon: 'pi pi-upload',
      command: () => this.goToStep(0)
    },
    {
      label: 'Épreuve',
      icon: 'pi pi-file-pdf',
      command: () => this.goToStep(1)
    },
    {
      label: 'Correction',
      icon: 'pi pi-pencil',
      command: () => this.goToStep(2)
    },
    {
      label: 'Résultats',
      icon: 'pi pi-chart-bar',
      command: () => this.goToStep(3)
    }
  ];

  progress = computed(() => {
  const total = 4;
  const completed =
    (this.step1Complete() ? 1 : 0) +
    (this.step2Complete() ? 1 : 0) +
    (this.step3Complete() ? 1 : 0) ;
  return (completed / total) * 100;
});
  // ==================== MÉTHODES ====================

  ngOnInit(): void {
  const sessionId = this.route.snapshot.paramMap.get('id');
  if (sessionId) {
    // 🎯 RESUME MODE
    this.sessionService.loadSessionDetails(sessionId).subscribe(session => {
      this.sessionId.set(session.id);
      this.studentsCount.set(session.copies.length);

      // 🎯 SAUTE À L'ÉTAPE
      if (session.epreuve) {
        this.activeStep.set(1);  // Après épreuve
        if (session.correction) this.activeStep.set(2);
      }

      this.notification.info('Session reprise avec succès !');
    });
  }
}


  /**
   * 🎯 ÉTAPE 1 : Upload des copies groupées
   */
onCopiesSelected(file: File): void {
  this.uploadingCopies.set(true);
  this.uploadError.set(null); // Réinitialise l'erreur

  this.sessionService.uploadCopiesBundle(file).subscribe({
    next: (response) => {
      this.uploadingCopies.set(false);
      this.sessionId.set(response.session_id);
      this.studentsCount.set(response.eleves_detectes.length);

      this.notification.success(
        `${response.eleves_detectes.length} élève(s) détecté(s)`,
        'Upload réussi'
      );

      this.nextStep();
    },
    error: (err) => {
      this.uploadingCopies.set(false);

      // EXTRAIT LE MESSAGE EXACT DU BACKEND
      const errorMsg = err?.error?.detail
        ?? err?.message
        ?? 'Une erreur est survenue lors de l\'upload.';

      // Affiche sur la page
      this.uploadError.set(errorMsg);

      // Et aussi en toast (optionnel)
      this.notification.error(errorMsg, 'Échec de l\'upload');

      console.error('Erreur upload copies :', err);
    }
  });
}

/**
 * 🎯 ÉTAPE 2 : Upload de l'épreuve (avec notification)
 */
onEpreuveSelected(file: File): void {
  const sessionId = this.sessionId();
  if (!sessionId) {
    this.notification.error('Aucune session active');
    return;
  }

  this.epreuveFile.set(file);
  this.uploadingEpreuve.set(true);

  this.sessionService.uploadEpreuve(sessionId, file).subscribe({
    next: (response) => {
      this.uploadingEpreuve.set(false);

      // ✅ NOTIFICATION DE SUCCÈS
      this.notification.success(
        'Le sujet d\'examen a été téléchargé avec succès',
        'Étape 2 terminée'
      );

      setTimeout(() => this.nextStep(), 1500);
    },
    error: (error) => {
      this.uploadingEpreuve.set(false);
      this.epreuveFile.set(null);

      // ❌ NOTIFICATION D'ERREUR
      this.notification.error(
        'Impossible de télécharger l\'épreuve',
        'Erreur d\'upload'
      );

      console.error('❌ Erreur upload épreuve:', error);
    }
  });
}

  /**
   * 🎯 ÉTAPE 3 : Upload de la correction
   */
  onCorrectionSelected(file: File): void {
  const sessionId = this.sessionId();
  if (!sessionId) {
    this.notification.error('Aucune session active');
    return;
  }

  this.correctionFile.set(file);
  this.uploadingCorrection.set(true);

  this.sessionService.uploadCorrection(sessionId, file).subscribe({
    next: (response) => {
      this.uploadingCorrection.set(false);

      // ✅ NOTIFICATION DE SUCCÈS
      this.notification.success(
        'Le corrigé type a été téléchargé avec succès',
        'Étape 3 terminée'
      );

      setTimeout(() => this.nextStep(), 1500);
    },
    error: (error) => {
      this.uploadingCorrection.set(false);
      this.correctionFile.set(null);

      // ❌ NOTIFICATION D'ERREUR
      this.notification.error(
        'Impossible de télécharger la correction',
        'Erreur d\'upload'
      );

      console.error('❌ Erreur upload correction:', error);
    }
  });
}


  /**
   * 🚀 ÉTAPE 4 : Lancer la correction IA
   */
  startCorrection(): void {
    const sessionId = this.sessionId();
    if (!sessionId) {
      this.notification.error('Aucune session active');
      return;
    }

    this.correcting.set(true);
    console.log('🤖 Lancement de la correction IA...');

    this.sessionService.startCorrection(sessionId).subscribe({
      next: (response) => {
        // ✅ Succès
        this.correcting.set(false);
        console.log('✅ Correction terminée:', response);

        // Notification
        this.notification.success(
          `${response.resultats.length} copie(s) corrigée(s)`,
          'Correction terminée'
        );

        // Rediriger vers la page des résultats
        this.router.navigate(['/session', sessionId]);
      },
      error: (error) => {
        // ❌ Erreur
        this.correcting.set(false);
        console.error('❌ Erreur correction:', error);
      }
    });
  }

  /**
   * ➡️ Aller à l'étape suivante
   */
  nextStep(): void {
    const current = this.activeStep();
    if (current < 3) {
      this.activeStep.set(current + 1);
    }
  }

  /**
   * ⬅️ Revenir à l'étape précédente
   */
  previousStep(): void {
    const current = this.activeStep();
    if (current > 0) {
      this.activeStep.set(current - 1);
    }
  }

  /**
   * 🎯 Aller à une étape spécifique
   */
  goToStep(step: number): void {
    // On ne peut aller qu'aux étapes déjà complétées
    if (step === 0 ||
        (step === 1 && this.step1Complete()) ||
        (step === 2 && this.step2Complete()) ||
        (step === 3 && this.step3Complete())) {
      this.activeStep.set(step);
    }
  }

  /**
   * ❌ Annuler et retourner au dashboard
   */
  cancel(): void {
    this.confirmationService.confirm({
      message: 'Êtes-vous sûr de vouloir annuler ? Les fichiers uploadés seront perdus.',
      header: 'Confirmation d\'annulation',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Oui, annuler',
      rejectLabel: 'Non, continuer',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary',
      accept: () => {
        // L'utilisateur a confirmé
        this.notification.info('Session annulée', 'Information');
        this.router.navigate(['/dashboard']);
      },
      reject: () => {
        // L'utilisateur a refusé (optionnel)
        this.notification.info('Annulation abandonnée', 'Information');
      }
    });
  }


}
