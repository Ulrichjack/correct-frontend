import { ChangeDetectorRef, inject } from '@angular/core';
// src/app/shared/components/ui/progress-stepper/progress-stepper.component.ts
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StepsModule } from 'primeng/steps';
import { MenuItem } from 'primeng/api';
import { SESSION_STATUS } from '@core/config/app.constants';

@Component({
  selector: 'app-progress-stepper',
  standalone: true,
  imports: [CommonModule, StepsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './progress-stepper.component.html',
  styleUrl: './progress-stepper.component.scss'
})
export class ProgressStepperComponent {
  @Input({ required: true }) steps: MenuItem[] = [];
  @Input() activeStep: number = 0;
  @Input() completedSteps: number[] = []; // Nouveauté : étapes terminées

  private cdr = inject (ChangeDetectorRef)
  // Définir les étapes en fonction des statuts possibles
  readonly defaultSteps: MenuItem[] = [
    { label: 'Upload Copies', icon: 'pi pi-upload' },
    { label: 'Upload Épreuve', icon: 'pi pi-file-pdf' },
    { label: 'Corriger', icon: 'pi pi-pencil' },
    { label: 'Voir Résultats', icon: 'pi pi-chart-bar' }
  ];

  // Mapper les statuts aux indices des étapes
  readonly statusToStep: Record<keyof typeof SESSION_STATUS, number> = {
    COPIES_UPLOADED: 0,
    EPREUVE_UPLOADED: 1,
    READY_TO_CORRECT: 2,
    CORRECTING: 2,
    CORRECTED: 3,
    ERROR: 3
  };
  ngOnChanges(): void {
    // Met à jour la progression
    const progress = this.activeStep >= 0
      ? ((this.activeStep + 1) / (this.steps.length || this.defaultSteps.length)) * 100
      : 0;

    document.documentElement.style.setProperty('--progress', progress.toString());
    this.cdr.detectChanges();
  }
}
