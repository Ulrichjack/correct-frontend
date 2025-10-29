// src/app/features/session/components/session-card/session-card.component.ts

import { Component, Input, Output, EventEmitter, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { BadgeModule } from 'primeng/badge';
import { TagModule } from 'primeng/tag';
import { Session } from '../../models/session.model';

/**
 * 🎴 SESSION CARD - Carte d'affichage d'une session
 *
 * UTILISATION :
 * <app-session-card
 *   [session]="session"
 *   (onView)="viewSession($event)"
 *   (onDownloadPdf)="downloadPdf($event)">
 * </app-session-card>
 *
 * CE QU'ELLE AFFICHE :
 * - ID de la session
 * - Statut (badge coloré)
 * - Nombre d'élèves
 * - Date de création
 * - Boutons d'action (Voir / Télécharger PDF)
 */
@Component({
  selector: 'app-session-card',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    BadgeModule,
    TagModule
  ],
  templateUrl: './session-card.component.html',
  styleUrl: './session-card.component.scss'
})
export class SessionCardComponent {

  // ==================== INPUT ====================

  /**
   * 📋 La session à afficher
   */
  @Input({ required: true }) session!: Session;

  // ==================== OUTPUTS ====================

  /**
   * 👁️ Événement : Voir les détails de la session
   */
  @Output() onView = new EventEmitter<string>();

  /**
   * 📥 Événement : Télécharger le PDF
   */
  @Output() onDownloadPdf = new EventEmitter<string>();

  // ==================== COMPUTED ====================

  /**
   * 🎨 Couleur du badge selon le statut
   */
  statusSeverity = computed(() => {
    const status = this.session.status;
    if (status === 'corrected') return 'success';
    if (status === 'correcting') return 'info';
    if (status === 'error') return 'danger';
    return 'warning'; // copies_uploaded, epreuve_uploaded, ready_to_correct
  });

  /**
   * 📝 Libellé du statut en français
   */
  statusLabel = computed(() => {
    const labels: Record<string, string> = {
      'copies_uploaded': 'Copies uploadées',
      'epreuve_uploaded': 'Épreuve uploadée',
      'ready_to_correct': 'Prêt à corriger',
      'correcting': 'Correction en cours',
      'corrected': 'Terminé',
      'error': 'Erreur'
    };
    return labels[this.session.status] || this.session.status;
  });

  /**
   * 📅 Date formatée
   */
  formattedDate = computed(() => {
    const date = new Date(this.session.created_at);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  });

  /**
   * ✅ La session est-elle terminée ?
   */
  isCompleted = computed(() => this.session.status === 'corrected');

  /**
   * 👥 Nombre d'élèves
   */
  studentCount = computed(() => this.session.copies.length);

  // ==================== MÉTHODES ====================

  /**
   * 👁️ Voir les détails
   */
  viewDetails(): void {
    this.onView.emit(this.session.id);
  }

  /**
   * 📥 Télécharger le PDF
   */
  downloadPdf(): void {
    this.onDownloadPdf.emit(this.session.id);
  }

  calculateAverage(): string {
  if (!this.session.results || this.session.results.length === 0) {
    return '0.0';
  }

  const total = this.session.results.reduce(
    (sum, result) => sum + result.note_finale,
    0
  );
  const average = total / this.session.results.length;

  return average.toFixed(1);
}
}
