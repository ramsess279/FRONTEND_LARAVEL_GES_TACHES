import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  navItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
    },
    {
      to: '/tasks',
      label: 'Tâches',
    },
    {
      to: '/categories',
      label: 'Catégories',
    },
    {
      to: '/profile',
      label: 'Profil',
    },
  ];

  constructor(private authService: AuthService) {}

  logout() {
    this.authService.logout();
  }
}
