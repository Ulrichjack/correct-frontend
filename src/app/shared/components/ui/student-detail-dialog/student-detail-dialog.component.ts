// src/app/features/session/components/student-detail-dialog/student-detail-dialog.component.ts
import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { AccordionModule } from 'primeng/accordion';
import { CorrectionResult, QuestionDetail } from '@features/session/models/session.model';

@Component({
  selector: 'app-student-detail-dialog',
  standalone: true,
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    TagModule,
    DividerModule,
    AccordionModule
  ],
  templateUrl: './student-detail-dialog.component.html',
  styleUrl: './student-detail-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentDetailDialogComponent {
  @Input() visible = false;
  @Input() student: CorrectionResult | null = null;
  @Output() visibleChange = new EventEmitter<boolean>();

  // CORRIGÉ : cast via unknown + typage explicite
  get detailsEntries(): [string, QuestionDetail][] {
    if (!this.student?.details) return [];
    return Object.entries(this.student.details) as unknown as [string, QuestionDetail][];
  }

  activeIndexes = [0];

  getDialogTitle(): string {
    return this.student
      ? `Analyse de ${this.student.nom_eleve}`
      : 'Détails de la copie';
  }

  getScoreClass(note: number): string {
    if (note >= 16) return 'excellent';
    if (note >= 12) return 'good';
    if (note >= 10) return 'average';
    return 'poor';
  }

  getAccordionHeader(detail: QuestionDetail): string {
    return `${detail.annotation_courte} (${detail.points_obtenus} pts)`;
  }

  getPointsColor(detail: QuestionDetail): string {
    return detail.categorie === 'REUSSIE' ? '#22c55e' :
           detail.categorie === 'PARTIELLE' ? '#f59e0b' : '#ef4444';
  }

  getSeverity(categorie: string): 'success' | 'warning' | 'danger' {
    return categorie === 'REUSSIE' ? 'success' :
           categorie === 'PARTIELLE' ? 'warning' : 'danger';
  }

  onClose(): void {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  getQuestionKey(detailObj: any): string {
  return Object.keys(detailObj)[0];
}

getQuestionDetail(detailObj: any): QuestionDetail {
  const key = Object.keys(detailObj)[0];
  return detailObj[key];
}
}
