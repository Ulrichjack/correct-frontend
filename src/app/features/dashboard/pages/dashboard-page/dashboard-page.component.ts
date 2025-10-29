
import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageModule } from 'primeng/message';
import { SessionCardComponent } from '@features/session/components/session-card/session-card.component';
import { SessionService } from '@features/session/services/session.service';
import { SessionStore } from '@features/session/store/session.store';
import { Toast } from "primeng/toast";



/**
 *  PAGE DASHBOARD
 *
 * Affiche :
 * - Liste de toutes les sessions (avec session-card)
 * - Statistiques globales
 * - Bouton "+ Nouvelle Session"
 *
 * Route : /dashboard
 */
@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    CardModule,
    SkeletonModule,
    MessageModule,
    SessionCardComponent,
   
],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.scss'
})
export class DashboardPageComponent implements OnInit {

  // Injection des dépendances
  private readonly sessionService = inject(SessionService);
  private readonly store = inject(SessionStore);
  private readonly router = inject(Router);

  // Signaux du store
  readonly sessions = this.store.sessions;
  readonly loading = this.store.loading;
  readonly error = this.store.error;
  readonly stats = this.store.stats;

  ngOnInit(): void {
    // Charger toutes les sessions au démarrage
    this.loadSessions();
  }

  /**
   * 🔄 Charge toutes les sessions depuis l'API
   */
  loadSessions(): void {
    this.sessionService.loadAllSessions().subscribe();
  }

  /**
   * ➕ Créer une nouvelle session
   */
  createNewSession(): void {
    this.router.navigate(['/session/new']);
  }

  /**
   * 👁️ Voir les détails d'une session
   */
  viewSession(sessionId: string): void {
    this.router.navigate(['/session', sessionId]);
  }

  /**
   * 📥 Télécharger le PDF d'une session
   */
  downloadPdf(sessionId: string): void {
    this.sessionService.downloadPDF(sessionId).subscribe();
  }
}
