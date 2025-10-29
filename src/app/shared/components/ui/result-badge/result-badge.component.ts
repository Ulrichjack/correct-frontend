// src/app/shared/ui/result-badge/result-badge.component.ts
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BadgeModule } from 'primeng/badge';
import { RESULT_COLORS } from '@core/config/app.constants';

@Component({
  selector: 'app-result-badge',
  standalone: true,
  imports: [CommonModule, BadgeModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './result-badge.component.html',
  styleUrl: './result-badge.component.scss'
})
export class ResultBadgeComponent {
  @Input({ required: true }) status!: keyof typeof RESULT_COLORS;

  // Couleurs définies dans app.constants.ts
  readonly colors = RESULT_COLORS;

  // Mappe les statuts à des libellés lisibles
  readonly statusLabels: Record<keyof typeof RESULT_COLORS, string> = {
    REUSSIE: 'Réussie',
    PARTIELLE: 'Partielle',
    RATEE: 'Ratée',
    ERREUR: 'Erreur'
  };
}
