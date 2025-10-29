// src/app/shared/components/ui/stats-card/stats-card.component.ts
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule, CardModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stats-card.component.html',
  styleUrl: './stats-card.component.scss'
})
export class StatsCardComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) value!: number | string;
  @Input() icon?: string; // Optionnel : icône PrimeIcons (ex. : 'pi pi-chart-bar')
  @Input() color?: string; // Optionnel : couleur de fond (ex. : '#22c55e' pour RÉUSSIE)
}
