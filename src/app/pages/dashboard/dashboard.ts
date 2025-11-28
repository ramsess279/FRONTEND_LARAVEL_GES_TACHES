import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../services/api.service';
import { Task, Category } from '../../../types';
import { Layout } from '../../components/layout/layout/layout';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, Layout],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  stats = {
    total: 0,
    todo: 0,
    in_progress: 0,
    done: 0,
    overdue: 0,
  };
  recentTasks: Task[] = [];
  categories: Category[] = [];
  loading = true;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  private async loadDashboardData() {
    try {
      // Charger les catégories
      const categoriesResponse = await this.apiService.getCategories().toPromise();
      this.categories = categoriesResponse || [];

      // Charger les tâches récentes
      const tasksResponse = await this.apiService.getTasks({
        sort_by: 'created_at',
        sort_order: 'desc',
      }).toPromise();

      if (tasksResponse) {
        this.recentTasks = tasksResponse.data.slice(0, 5);

        // Calculer les statistiques
        const allTasks = tasksResponse.data;
        const now = new Date();

        this.stats = {
          total: allTasks.length,
          todo: allTasks.filter(task => task.status === 'todo').length,
          in_progress: allTasks.filter(task => task.status === 'in_progress').length,
          done: allTasks.filter(task => task.status === 'done').length,
          overdue: allTasks.filter(task => {
            if (!task.due_date) return false;
            const dueDate = new Date(task.due_date);
            return dueDate < now && task.status !== 'done';
          }).length,
        };
      }
    } catch (error) {
      console.error('Erreur lors du chargement du dashboard:', error);
    } finally {
      this.loading = false;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'done': return 'Terminée';
      case 'in_progress': return 'En cours';
      default: return 'À faire';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'done': return 'bg-green-800/80 text-green-200';
      case 'in_progress': return 'bg-blue-800/80 text-blue-200';
      default: return 'bg-yellow-800/80 text-yellow-200';
    }
  }

  getPriorityLabel(priority: string): string {
    switch (priority) {
      case 'high': return 'Haute';
      case 'medium': return 'Moyenne';
      default: return 'Basse';
    }
  }

  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'high': return 'bg-red-800/80 text-red-200';
      case 'medium': return 'bg-orange-800/80 text-orange-200';
      default: return 'bg-gray-700/80 text-gray-200';
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }
}