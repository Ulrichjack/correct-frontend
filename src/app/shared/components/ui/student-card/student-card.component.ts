// src/app/shared/components/ui/student-card/student-card.component.ts
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ResultBadgeComponent } from '@shared/components/ui/result-badge/result-badge.component';
import { RESULT_COLORS } from '@core/config/app.constants';

@Component({
  selector: 'app-student-card',
  standalone: true,
  imports: [CommonModule, CardModule, ResultBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './student-card.component.html',
  styleUrl: './student-card.component.scss'
})
export class StudentCardComponent {
  @Input({ required: true }) name!: string;
  @Input({ required: true }) score!: number; // Note de 0 à 20
  @Input({ required: true }) status!: keyof typeof RESULT_COLORS; // Statut (REUSSIE, PARTIELLE, RATEE, ERREUR)
}
