import { computed, Injectable, signal } from "@angular/core";
import { CorrectionResult, Session, SessionStatus } from "../models/session.model";


//interface de l'etat global des sessions
export interface SessionState {
  sessions: Session[];
  currentSession: Session | null;
  loading: boolean;
  error: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class SessionStore {


  //state prive.
  //signal prive contenant tout l'etat
  private readonly state = signal<SessionState>({
    sessions: [],
    currentSession: null,
    loading: false,
    error: null
  });


  //selectors Computed
  readonly sessions = computed(() => this.state().sessions);

  //retourner la sesssion actuel
  readonly currentSession = computed(() => this.state().currentSession);

  //indique si une operation est en cout
  readonly loading = computed(() => this.state().loading);

  //retourner le message d'erreur
  readonly error = computed(() => this.state().error);

  //compte nombre total de sessions
  readonly sessionCount = computed(() => this.sessions().length);

  // Retourne uniquement les sessions actives (non terminées)
  readonly activeSessions = computed(() =>
    this.sessions().filter(s =>
      s.status !== 'corrected' && s.status !== 'error'
    )
  );

  //retourne uniquement les session termine
  readonly completedSessions = computed(() =>
    this.sessions().filter(s => s.status === 'corrected')
  );

  //Retourne uniquement les sessions en erreu
  readonly errorSessions = computed(() =>
    this.sessions().filter(s => s.status === 'error')
  );

  //indique sil ya des erreur
  readonly hasError = computed(() => this.error() !== null);

  //indique si la session est actuelement selectionnée
  readonly hasCurrentSession = computed(() => this.currentSession() !== null);



  // ACTIONS (Méthodes pour modifier le state)

  setSessions(sessions: Session[]): void {
    this.state.update(current => ({
      ...current,
      sessions: sessions,
      error: null
    }));
  }

  //ajouter une session
  addSession(session: Session): void {
    this.state.update(current => ({
      ...current,
      sessions: [...current.sessions, session],  // Immutabilité : on crée un nouveau tableau
      error: null
    }));
  }

  //defini la session actuellement active
  setCurrentSession(session: Session | null): void {
    this.state.update(current => ({
      ...current,
      currentSession: session
    }));
  }

  // ✅ NOUVELLE MÉTHODE : Désélectionner la session courante
  clearCurrentSession(): void {
    this.state.update(current => ({
      ...current,
      currentSession: null
    }));
  }

  //mettre a jour le statut d'une session spécifique
  //Utilisé pendant le workflow (upload épreuve, correction, etc.)
  updateSessionStatus(sessionId: string, status: SessionStatus): void {
    this.state.update(current => ({
      ...current,
      sessions: current.sessions.map(session =>
        session.id === sessionId
          ? { ...session, status }
          : session
      ),
      currentSession: current.currentSession?.id === sessionId
        ? { ...current.currentSession, status }
        : current.currentSession
    }));
  }

  // Met à jour les résultats de correction d'une session
updateSessionResults(sessionId: string, results: CorrectionResult[]): void {
    this.state.update(current => ({
      ...current,
      sessions: current.sessions.map(session =>
        session.id === sessionId
          ? { ...session, results, status: 'corrected' as SessionStatus }
          : session
      ),
      currentSession: current.currentSession?.id === sessionId
        ? { ...current.currentSession, results, status: 'corrected' as SessionStatus }
        : current.currentSession
    }));
  }

  //Met à jour le fichier épreuve d'une session
  updateSessionEpreuve(sessionId: string, filename: string, path: string): void {
    this.state.update(current => ({
      ...current,
      sessions: current.sessions.map(session =>
        session.id === sessionId
          ? {
              ...session,
              epreuve: { filename, path },
              status: 'epreuve_uploaded' as SessionStatus
            }
          : session
      ),
      currentSession: current.currentSession?.id === sessionId
        ? {
            ...current.currentSession,
            epreuve: { filename, path },
            status: 'epreuve_uploaded' as SessionStatus
          }
        : current.currentSession
    }));
  }


// Met à jour le fichier correction d'une session
updateSessionCorrection(sessionId: string, filename: string, path: string): void {
    this.state.update(current => ({
      ...current,
      sessions: current.sessions.map(session =>
        session.id === sessionId
          ? {
              ...session,
              correction: { filename, path },
              status: 'ready_to_correct' as SessionStatus
            }
          : session
      ),
      currentSession: current.currentSession?.id === sessionId
        ? {
            ...current.currentSession,
            correction: { filename, path },
            status: 'ready_to_correct' as SessionStatus
          }
        : current.currentSession
    }));
  }


  //Supprime une session
  removeSession(sessionId: string): void {
    this.state.update(current => ({
      ...current,
      sessions: current.sessions.filter(s => s.id !== sessionId),
      // Si on supprime la session courante, on la désélectionne
      currentSession: current.currentSession?.id === sessionId
        ? null
        : current.currentSession
    }));
  }

//Active/désactive le loading
  setLoading(loading: boolean): void {
    this.state.update(current => ({
      ...current,
      loading
    }));
  }

  //Définit un message d'erreur
  setError(error: string | null): void {
    this.state.update(current => ({
      ...current,
      error,
      loading: false  // On arrête le loading en cas d'erreur
    }));
  }

  //Réinitialise tout le store
reset(): void {
    this.state.set({
      sessions: [],
      currentSession: null,
      loading: false,
      error: null
    });
  }


  //MÉTHODES UTILITAIRES

  //Trouve une session par son ID
  getSessionById(sessionId: string): Session | undefined {
    return this.sessions().find(s => s.id === sessionId);
  }

  //Calcule les statistiques globales
  readonly stats = computed(() => {
    const allSessions = this.sessions();
    const completed = this.completedSessions();

    if (completed.length === 0) {
      return {
        total: allSessions.length,
        completed: 0,
        inProgress: this.activeSessions().length,
        averageScore: null,
        successRate: null
      };
    }

    // Calcul de la moyenne des notes
    const allResults = completed.flatMap(s => s.results || []);
    const totalScore = allResults.reduce((sum, r) => sum + r.note_finale, 0);
    const averageScore = allResults.length > 0 ? totalScore / allResults.length : null;

    // Taux de réussite (>= 10/20)
    const passed = allResults.filter(r => r.note_finale >= 10).length;
    const successRate = allResults.length > 0 ? (passed / allResults.length) * 100 : null;

    return {
      total: allSessions.length,
      completed: completed.length,
      inProgress: this.activeSessions().length,
      averageScore: averageScore ? Math.round(averageScore * 100) / 100 : null,
      successRate: successRate ? Math.round(successRate) : null
    };
  });

}
