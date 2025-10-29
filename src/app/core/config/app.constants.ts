//Définit combien de temps on attend avant de considérer qu'une requête a échoué
export const HTTP_TIMEOUTS = {
  DEFAULT: 30000,      // 30 secondes = 30000 millisecondes
  FILE_UPLOAD: 60000,  // 1 minute = 60000 millisecondes
  CORRECTION: 180000   // 3 minutes = 180000 millisecondes
} as const;

//CONFIGURATION DES FICHIERS Taille maximale : 20 MB
export const FILE_CONFIG = {
  MAX_SIZE: 20 * 1024 * 1024,
  // Formats acceptés par type d'upload
  SUPPORTED_FORMATS: {
    COPIES: ['.pdf', '.jpg', '.jpeg', '.png'],
    EPREUVE: ['.pdf', '.jpg', '.jpeg', '.png'],
    CORRECTION: ['.pdf', '.jpg', '.jpeg', '.png']
  },
  // Messages d'erreur pré-formatés
  ERROR_MESSAGES: {
    TOO_LARGE: (maxMB: number) => `Le fichier dépasse ${maxMB} MB`,

    // Fonction qui liste les formats acceptés - Accepte readonly string[]
    INVALID_FORMAT: (formats: readonly string[]) => `Formats acceptés : ${formats.join(', ')}`,

    // Messages simples
    EMPTY_FILE: 'Le fichier est vide',
    UPLOAD_FAILED: 'Échec de l\'upload'
  }
} as const;

// CONFIGURATION DU SYSTÈME DE NOTATION
export const GRADING = {
  MIN_SCORE: 0,
  MAX_SCORE: 20,
  PASSING_SCORE: 10
} as const;

 //🎨 COULEURS POUR LES CATÉGORIES DE RÉSULTATS
 //Utilisé pour afficher visuellement les résultats de correction

export const RESULT_COLORS = {
  REUSSIE: '#22c55e',    // Vert (code hexadécimal)
  PARTIELLE: '#f59e0b',  // Orange
  RATEE: '#ef4444',      // Rouge
  ERREUR: '#6b7280'      // Gris
} as const;


// Tous les chemins vers ton backend FastAPI
export const API_ENDPOINTS = {
  // Liste des sessions
  SESSIONS: 'sessions',

  // Upload de fichiers
  UPLOAD_COPIES_BUNDLE: 'upload-copies-bundle',

  // Fonctions qui génèrent des URLs avec l'ID
  UPLOAD_EPREUVE: (sessionId: string) => `upload-epreuve/${sessionId}`,
  UPLOAD_CORRECTION: (sessionId: string) => `upload-correction/${sessionId}`,

  // Correction
  CORRIGER: (sessionId: string) => `corriger/${sessionId}`,

  // Export PDF
  EXPORT_PDF: (sessionId: string) => `export-pdf/${sessionId}`,
  DOWNLOAD_PDF: (filename: string) => `download-pdf/${filename}`
} as const;


// MESSAGES DE L'INTERFACE UTILISATEUR
export const UI_MESSAGES = {
  SUCCESS: {
    COPIES_UPLOADED: 'Copies uploadées avec succès',
    EPREUVE_UPLOADED: 'Épreuve uploadée avec succès',
    CORRECTION_UPLOADED: 'Corrigé uploadé avec succès',
    CORRECTION_COMPLETED: 'Correction terminée',
    PDF_GENERATED: 'Rapport PDF généré'
  },
  ERROR: {
    UPLOAD_FAILED: 'Échec de l\'upload',
    CORRECTION_FAILED: 'Échec de la correction',
    NO_STUDENTS_DETECTED: 'Aucun élève détecté',
    SESSION_NOT_FOUND: 'Session introuvable',
    NETWORK_ERROR: 'Erreur réseau',
    TIMEOUT: 'Le serveur ne répond pas',
    UNKNOWN: 'Erreur inconnue'
  },
  LOADING: {
    UPLOADING_COPIES: 'Upload des copies...',
    UPLOADING_EPREUVE: 'Upload de l\'épreuve...',
    UPLOADING_CORRECTION: 'Upload du corrigé...',
    CORRECTING: 'Correction en cours (peut prendre plusieurs minutes)...',
    GENERATING_PDF: 'Génération du PDF...',
    LOADING_SESSIONS: 'Chargement des sessions...'
  }
} as const;

 // STATUTS DE SESSION
 //Correspond exactement aux statuts de ton backend Python
export const SESSION_STATUS = {
  COPIES_UPLOADED: 'copies_uploaded',
  EPREUVE_UPLOADED: 'epreuve_uploaded',
  READY_TO_CORRECT: 'ready_to_correct',
  CORRECTING: 'correcting',
  CORRECTED: 'corrected',
  ERROR: 'error'
} as const;

// Permettent d'avoir l'autocomplétion et la vérification de types
export type HttpTimeout = typeof HTTP_TIMEOUTS[keyof typeof HTTP_TIMEOUTS];
// HttpTimeout = 30000 | 60000 | 180000

export type FileFormat = typeof FILE_CONFIG.SUPPORTED_FORMATS[keyof typeof FILE_CONFIG.SUPPORTED_FORMATS][number];
// FileFormat = '.pdf' | '.zip' | '.jpg' | '.jpeg' | '.png'

export type ResultCategory = keyof typeof RESULT_COLORS;
// ResultCategory = 'REUSSIE' | 'PARTIELLE' | 'RATEE' | 'ERREUR'

export type SessionStatus = typeof SESSION_STATUS[keyof typeof SESSION_STATUS];
// SessionStatus = 'copies_uploaded' | 'epreuve_uploaded' | ...
