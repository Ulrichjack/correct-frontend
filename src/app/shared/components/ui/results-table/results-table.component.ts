// src/app/shared/components/ui/results-table/results-table.component.ts
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { StudentCardComponent } from '@shared/components/ui/student-card/student-card.component';
import { RESULT_COLORS } from '@core/config/app.constants';
import { ResultBadgeComponent } from "@shared/components/ui/result-badge/result-badge.component";

interface Student {
  name: string;
  score: number;
  status: keyof typeof RESULT_COLORS;
}

@Component({
  selector: 'app-results-table',
  standalone: true,
  imports: [CommonModule, TableModule, StudentCardComponent, ResultBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './results-table.component.html',
  styleUrl: './results-table.component.scss'
})
export class ResultsTableComponent {
  @Input({ required: true }) students: Student[] = [];
}
