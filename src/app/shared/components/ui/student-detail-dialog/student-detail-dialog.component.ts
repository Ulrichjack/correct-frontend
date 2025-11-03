import { Component, input, model, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { CardModule } from 'primeng/card';
import { ChipModule } from 'primeng/chip';
import { CorrectionResult, QuestionDetail } from '@features/session/models/session.model';

/**
 * 🎯 DIALOG DÉTAILS ÉLÈVE
 * 
 * Affiche tous les détails de correction d'un élève
 */
@Component({
  selector: 'app-student-detail-dialog',
  standalone: true,
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    TagModule,
    DividerModule,
    CardModule,
    ChipModule
  ],
  templateUrl: './student-detail-dialog.component.html',
  styleUrl: './student-detail-dialog.component.scss'
})
export class StudentDetailDialogComponent {
  
  // ✅ Signaux
  visible = model<boolean>(false);
  student = input<CorrectionResult | null>(null);

  /**
   * 📝 Extrait les détails des questions
   */
  questionDetails = computed(() => {
    if (!this.student()?.details) return [];
    
    return this.student()!.details.map(d => {
      const [question, detail] = Object.entries(d)[0];
      return { question, detail: detail as QuestionDetail };
    });
  });

  /**
   * 📊 Compte les questions réussies
   */
  reussiesCount = computed(() => 
    this.questionDetails().filter(q => q.detail.categorie === 'REUSSIE').length
  );

  /**
   * 📊 Compte les questions partielles
   */
  partiellesCount = computed(() => 
    this.questionDetails().filter(q => q.detail.categorie === 'PARTIELLE').length
  );

  /**
   * 📊 Compte les questions ratées
   */
  rateesCount = computed(() => 
    this.questionDetails().filter(q => q.detail.categorie === 'RATEE').length
  );

  /**
   * 🎨 Retourne la severity PrimeNG selon la catégorie
   */
  getCategorySeverity(category: string): 'success' | 'warning' | 'danger' | 'info' {
    const severities: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
      'REUSSIE': 'success',
      'PARTIELLE': 'warning',
      'RATEE': 'danger',
      'ERREUR': 'info'
    };
    return severities[category] || 'info';
  }

  /**
   * 🎨 Retourne l'icône selon la catégorie
   */
  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      'REUSSIE': 'pi-check-circle',
      'PARTIELLE': 'pi-exclamation-triangle',
      'RATEE': 'pi-times-circle',
      'ERREUR': 'pi-info-circle'
    };
    return icons[category] || 'pi-info-circle';
  }

  /**
   * 📊 Calcule le pourcentage de la note
   */
  getPercentage(note: number): number {
    return Math.round((note / 20) * 100);
  }

  /**
   * 🎨 Retourne la couleur de la note (0-20)
   */
  getNoteColor(note: number): string {
    if (note >= 15) return '#22c55e';
    if (note >= 10) return '#3b82f6';
    if (note >= 5) return '#f59e0b';
    return '#ef4444';
  }

  /**
   * 🔢 Estime les points maximum d'une question
   */
  getMaxPoints(detail: QuestionDetail): number {
    if (detail.points_obtenus === 0) return 5;
    
    if (detail.categorie === 'REUSSIE' && detail.points_obtenus >= 4) {
      return 5;
    }
    if (detail.categorie === 'REUSSIE' && detail.points_obtenus >= 7) {
      return 8;
    }
    
    return Math.ceil(detail.points_obtenus * 2);
  }

  /**
   * ❌ Ferme le dialog
   */
  closeDialog(): void {
    this.visible.set(false);
  }
}