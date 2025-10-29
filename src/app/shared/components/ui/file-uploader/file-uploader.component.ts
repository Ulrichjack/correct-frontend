import { Component, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TooltipModule } from 'primeng/tooltip';


@Component({
  selector: 'app-file-uploader',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    MessageModule,
    TooltipModule
  ],
  templateUrl: './file-uploader.component.html',
  styleUrl: './file-uploader.component.scss'
})
export class FileUploaderComponent {

  // Référence à l'input file caché
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  // ==================== INPUTS ====================

  @Input() label: string = 'Sélectionner un fichier';
  @Input() accept: string = '.pdf,.jpg,.jpeg,.png';
  @Input() maxFileSize: number = 20000000; // 20 MB
  @Input() multiple: boolean = false;
  @Input() helpText?: string;

  // ==================== OUTPUTS ====================

  @Output() onFileSelect = new EventEmitter<File>();
  @Output() onError = new EventEmitter<string>();

  // ==================== ÉTAT ====================

  selectedFile: File | null = null;
  errorMessage: string | null = null;
  isDragging: boolean = false;

  // ==================== MÉTHODES ====================

  /**
   * 📂 Gère le changement de fichier via l'input
   */
  onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  /**
   * 🎯 Gère le drag over (survol)
   */
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  /**
   * 🎯 Gère le drag leave (sortie)
   */
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  /**
   * 📥 Gère le drop (déposer le fichier)
   */
  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  /**
   * 🔍 Traite le fichier sélectionné
   */
  private handleFile(file: File): void {
    console.log('📂 Fichier reçu:', file);

    // Réinitialiser les erreurs
    this.errorMessage = null;

    // Valider le fichier
    const validation = this.validateFile(file);

    if (validation.valid) {
      // ✅ FICHIER VALIDE
      this.selectedFile = file;
      this.errorMessage = null;

      // Émettre au parent
      this.onFileSelect.emit(file);

      console.log('✅ Fichier valide et émis au parent');
    } else {
      // ❌ FICHIER INVALIDE
      this.errorMessage = validation.error || 'Fichier invalide';
      this.selectedFile = null;

      // Émettre l'erreur au parent
      this.onError.emit(this.errorMessage);

      console.error('❌ Validation échouée:', this.errorMessage);
    }
  }

  /**
   * 🔍 Valide un fichier
   */
 private validateFile(file: File): { valid: boolean; error?: string } {
    // 1. Vérifier la taille
    if (file.size > this.maxFileSize) {
      const maxMB = (this.maxFileSize / (1024 * 1024)).toFixed(1);
      return {
        valid: false,
        error: `❌ Le fichier dépasse ${maxMB} MB (taille actuelle: ${this.formatFileSize(file.size)})`
      };
    }

    // 2. Vérifier si le fichier est vide
    if (file.size === 0) {
      return {
        valid: false,
        error: '❌ Le fichier est vide'
      };
    }

    // 3. Vérifier le format
    const fileName = file.name.toLowerCase();
    const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png'];
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));

    if (!hasValidExtension) {
      return {
        valid: false,
        error: '❌ Format invalide. Veuillez envoyer un fichier PDF ou image (JPG, PNG).'
      };
    }

    // ✅ Tout est bon
    return { valid: true };
  }

  /**
   * 🗑️ Supprimer le fichier sélectionné
   */
  clearFile(event?: Event): void {
    if (event) {
      event.stopPropagation(); // Empêcher de rouvrir le sélecteur
    }

    this.selectedFile = null;
    this.errorMessage = null;

    // Réinitialiser l'input file
    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }

    console.log('🗑️ Fichier supprimé');
  }

  /**
   * 📏 Formate la taille du fichier
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}
