// src/app/app.component.ts

import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

// Importation de la navbar
import { NavbarComponent } from '@shared/components/layout/navbar/navbar.component';

/**
 * 🎯 COMPOSANT RACINE DE L'APPLICATION
 *
 * Structure :
 * - Navbar (navigation globale)
 * - Router Outlet (contenu des pages)
 * - Toast (notifications)
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    ToastModule,
    NavbarComponent
  ],
  providers: [MessageService],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Correction Automatique IA';

  constructor() {
    console.log('✅ App démarrée avec succès');
  }
}
