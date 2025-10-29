// src/app/app.routes.ts
import { Routes } from '@angular/router';

// Lazy-loaded components
const loadDashboard = () => import('./features/dashboard/pages/dashboard-page/dashboard-page.component')
  .then(m => m.DashboardPageComponent);

const loadSessionWizard = () => import('./features/session/components/session-wizard/session-wizard.component')
  .then(m => m.SessionWizardComponent);

const loadSessionDetails = () => import('./features/session/pages/session-details-page/session-details-page.component')
  .then(m => m.SessionDetailsPageComponent);

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  { path: 'dashboard', loadComponent: loadDashboard, title: 'Dashboard' },

  { path: 'session/new', loadComponent: loadSessionWizard, title: 'Nouvelle Session' },

  { path: 'session/:id/continue', loadComponent: loadSessionWizard },

  { path: 'session/:id', loadComponent: loadSessionDetails, title: 'Détails Session' },

  { path: '**', redirectTo: '/dashboard' }
];
