import { Injectable } from '@angular/core';
import { MessageService } from 'primeng/api';

//Service centralisé pour afficher des notifications toast à l'utilisateur
@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(private messageService: MessageService) {}

  //Affiche un message de succès (vert)
  success(message: string, title: string = 'Succès', duration: number = 3000): void {
    this.messageService.add({
      severity: 'success',
      summary: title,
      detail: message,
      life: duration
    });
  }


  // Affiche un message d'erreur (rouge)
  error(message: string, title: string = 'Erreur', duration: number = 5000): void {
    this.messageService.add({
      severity: 'error',
      summary: title,
      detail: message,
      life: duration
    });
  }

  //Affiche un message d'avertissement (orange)
  warning(message: string, title: string = 'Attention', duration: number = 4000): void {
    this.messageService.add({
      severity: 'warn',
      summary: title,
      detail: message,
      life: duration
    });
  }

  // Affiche un message d'information (bleu)
  info(message: string, title: string = 'Information', duration: number = 3000): void {
    this.messageService.add({
      severity: 'info',
      summary: title,
      detail: message,
      life: duration
    });
  }

  //Efface toutes les notifications affichées
  clear(): void {
    this.messageService.clear();
  }

  // Affiche un message de chargement persistant (ne disparaît pas automatiquement
  // Retourne une clé pour pouvoir l'effacer plus tard

  loading(message: string): string {
    const key = `loading-${Date.now()}`;
    this.messageService.add({
      severity: 'info',
      summary: 'Chargement...',
      detail: message,
      sticky: true,  // Ne disparaît pas automatiquement
      key: key
    });
    return key;
  }

  //Efface un message de chargement spécifique
  clearLoading(key: string): void {
    this.messageService.clear(key);
  }
}
