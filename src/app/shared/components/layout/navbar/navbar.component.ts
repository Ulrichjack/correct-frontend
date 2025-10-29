// src/app/shared/components/layout/navbar/navbar.component.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MenubarModule } from 'primeng/menubar';
import { MenuItem } from 'primeng/api';

/**
 * 🧭 NAVBAR - Barre de navigation globale
 *
 * Affiche :
 * - Logo de l'application
 * - Liens de navigation (Dashboard, Nouvelle Session)
 * - Highlight du lien actif
 *
 * À placer dans app.component.html
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    MenubarModule
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  constructor(private router: Router) {}
}
