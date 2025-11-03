// src/app/features/session/pages/session-details-page/session-details-page.component.ts

import { Component, inject, OnInit, computed, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';

import { SessionService } from '../../services/session.service';
import { SessionStore } from '../../store/session.store';
import { Session, CorrectionResult } from '../../models/session.model';
import { StudentDetailDialogComponent } from '@shared/components/ui/student-detail-dialog/student-detail-dialog.component';
import { RESULT_COLORS } from '@core/config/app.constants';
import { ResultBadgeComponent } from "@shared/components/ui/result-badge/result-badge.component";

/**
 * 📄 PAGE DÉTAILS SESSION
 *
 * Affiche :
 * - Informations de la session
 * - Tableau des résultats élèves
 * - Statistiques de la session
 * - Bouton télécharger PDF
 *
 * Route : /session/:id
 */
@Component({
  selector: 'app-session-details-page',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    CardModule,
    TableModule,
    TagModule,
    MessageModule,
    SkeletonModule,
    StudentDetailDialogComponent // ✅ AJOUT DU DIALOG
    ,
    ResultBadgeComponent
],
  templateUrl: './session-details-page.component.html',
  styleUrl: './session-details-page.component.scss'
})
export class SessionDetailsPageComponent implements OnInit {

  @ViewChild(StudentDetailDialogComponent) studentDialog!: StudentDetailDialogComponent;

  // Injection des dépendances
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sessionService = inject(SessionService);
  private readonly store = inject(SessionStore);

  // Signaux
  readonly loading = this.store.loading;
  readonly session = this.store.currentSession;

  // ✅ AJOUT : État du dialog
  showStudentDialog = false;
  selectedStudent: CorrectionResult | null = null;

  // Statistiques de la session
  readonly sessionStats = computed(() => {
    const results = this.session()?.results;
    if (!results || results.length === 0) {
      return { moyenne: 0, meilleure: 0, pire: 0, taux: 0 };
    }

    const notes = results.map(r => r.note_finale);
    const moyenne = notes.reduce((a, b) => a + b, 0) / notes.length;
    const meilleure = Math.max(...notes);
    const pire = Math.min(...notes);
    const reussis = notes.filter(n => n >= 10).length;
    const taux = (reussis / notes.length) * 100;

    return {
      moyenne: moyenne.toFixed(1),
      meilleure: meilleure.toFixed(1),
      pire: pire.toFixed(1),
      taux: taux.toFixed(0)
    };
  });

  ngOnInit(): void {
    // Récupérer l'ID depuis l'URL
    const sessionId = this.route.snapshot.paramMap.get('id');

    if (sessionId) {
      this.loadSession(sessionId);
    }
  }

  /**
   * 🔄 Charge la session depuis le store ou l'API
   */
  loadSession(sessionId: string): void {
    // ✅ UTILISER LE NOUVEL ENDPOINT
    this.sessionService.loadSessionDetails(sessionId).subscribe({
      error: (err) => {
        console.error('Erreur chargement session:', err);
        // Fallback : essayer de charger depuis la liste
        this.sessionService.loadAllSessions().subscribe({
          next: () => {
            const session = this.store.getSessionById(sessionId);
            if (session) {
              this.store.setCurrentSession(session);
            }
          }
        });
      }
    });
  }

  /**
   * 🔙 Retour au dashboard
   */
  goBack(): void {
    this.store.clearCurrentSession();
    this.router.navigate(['/dashboard']);
  }

  /**
   * 🔄 Actualiser la session
   */
  refresh(): void {
    const sessionId = this.session()?.id;
    if (sessionId) {
      this.loadSession(sessionId);
    }
  }

  /**
   * 📥 Télécharger le PDF
   */
  downloadPdf(): void {
    const sessionId = this.session()?.id;
    if (sessionId) {
      this.sessionService.downloadPDF(sessionId).subscribe();
    }
  }

  /**
   * 👁️ Voir les détails d'un élève
   * ✅ MISE À JOUR : Ouvre le dialog
   */
  viewStudentDetails(result: CorrectionResult): void {
    this.selectedStudent = result;
    this.showStudentDialog = true;
  }

  /**
   * 🎨 Couleur selon la note
   */
  getNoteColor(note: number): string {
    if (note >= 15) return '#22c55e'; // Vert
    if (note >= 10) return '#f59e0b'; // Orange
    return '#ef4444'; // Rouge
  }

  /**
   * 📊 Label du statut
   */
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'copies_uploaded': 'Copies uploadées',
      'epreuve_uploaded': 'Épreuve uploadée',
      'ready_to_correct': 'Prêt à corriger',
      'correcting': 'Correction en cours',
      'corrected': 'Terminé',
      'error': 'Erreur'
    };
    return labels[status] || status;
  }

  /**
   * 🎨 Severity du statut
   */
  getStatusSeverity(status: string): 'success' | 'info' | 'warning' | 'danger' {
    if (status === 'corrected') return 'success';
    if (status === 'correcting') return 'info';
    if (status === 'error') return 'danger';
    return 'warning';
  }

  /**
   * 📅 Formate une date
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getResultStatus(note: number): keyof typeof RESULT_COLORS {
  if (note >= 15) return 'REUSSIE';
  if (note >= 10) return 'PARTIELLE';
  if (note < 10) return 'RATEE';
  return 'ERREUR'; // Fallback si erreur dans les résultats
}



}
