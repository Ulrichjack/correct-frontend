import { RESULT_COLORS } from "@core/config/app.constants";

// Interface pour un élève (dans copies)
export interface Copies {
  nom_eleve: string;
  classe: string;
  texte_complet: string;
  pages_sources: number[];
  note_finale?: number; // Ajout pour note après correction
  status?: keyof typeof RESULT_COLORS; // Ajout pour statut après correction
  details?: any[]; // Ajout pour détails de correction
}

// Interface pour fichier uploadé
export interface UploadedFile {
  filename: string;
  path: string;
}

// Interface pour détails d'une question corrigée par IA
export interface QuestionDetail {
  points_obtenus: number;
  categorie: 'REUSSIE' | 'PARTIELLE' | 'RATEE' | 'ERREUR';
  annotation_courte: string;
  feedback_detaille: string;
  conseil_revision: string;
  elements_corrects?: string[];       
  elements_manquants?: string[];      
  erreurs_detectees?: string[]; 
}

// Interface pour résultat d'une copie
export interface CorrectionResult {
  nom_eleve: string;
  classe: string;
  note_finale: number;
  details: { [question: string]: QuestionDetail }[];
  erreur?: string;
}

// Tous les états possibles d'une session
export type SessionStatus =
  | 'copies_uploaded'
  | 'epreuve_uploaded'
  | 'ready_to_correct'
  | 'correcting'
  | 'corrected'
  | 'error';

// Interface principale de session
export interface Session {
  id: string;
  status: SessionStatus;
  epreuve: UploadedFile | null;
  copies: Copies[];
  correction: UploadedFile | null;
  created_at: string;
  results: CorrectionResult[] | null;
  correction_time?: number;          
  correction_started_at?: string;    
}

// Pour upload de copies
export interface UploadCopiesResponse {
  message: string;
  session_id: string;
  eleves_detectes: Array<{
    nom: string;
    classe: string;
    pages: number[];
  }>;
}

// Interface upload épreuve/correction
export interface UploadFileResponse {
  message: string;
  session_id: string;
}

// Interface pour la réponse de /sessions
export interface SessionsListResponse {
  total_sessions: number;
  sessions: {
    [sessionId: string]: {
      status: string;
      has_epreuve: boolean;
      copies_count: number;
      has_correction: boolean;
    };
  };
}

// Interface pour la réponse export PDF
export interface ExportPdfResponse {
  pdf_consolidated_report: string;
}

// Interface pour les statistiques
export interface SessionStats {
  total: number;
  enCours: number;
  terminees: number;
  moyenneClasse: number | null;
  meilleureNote: number | null;
  notesPlusBasse: number | null;
  tauxReussite: number | null;
}

// Interface pour les données graphique
export interface ChartData {
  labels: string[];
  data: number[];
  backgroundColor?: string[];
  borderColor?: string[];
}
