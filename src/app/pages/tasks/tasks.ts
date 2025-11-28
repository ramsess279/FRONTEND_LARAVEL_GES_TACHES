import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { Task, Category, TaskFilters, PaginatedResponse } from '../../../types';
import { Layout } from '../../components/layout/layout/layout';

@Component({
  selector: 'app-tasks',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, Layout],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css'
})
export class Tasks implements OnInit {
  tasks: Task[] = [];
  categories: Category[] = [];
  loading = true;
  currentPage = 1;
  totalPages = 1;
  totalTasks = 0;

  filterForm: FormGroup;

  statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'todo', label: 'À faire' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'done', label: 'Terminée' }
  ];

  priorityOptions = [
    { value: '', label: 'Toutes les priorités' },
    { value: 'low', label: 'Basse' },
    { value: 'medium', label: 'Moyenne' },
    { value: 'high', label: 'Haute' }
  ];

  sortOptions = [
    { value: 'created_at', label: 'Date de création' },
    { value: 'due_date', label: 'Date d\'échéance' },
    { value: 'priority', label: 'Priorité' },
    { value: 'title', label: 'Titre' }
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      status: [''],
      priority: [''],
      category_id: [''],
      sort_by: ['created_at'],
      sort_order: ['desc']
    });
  }

  ngOnInit() {
    this.loadCategories();
    this.loadTasks();
    this.filterForm.valueChanges.subscribe(() => {
      this.currentPage = 1;
      this.loadTasks();
    });
  }

  private async loadCategories() {
    try {
      const categories = await this.apiService.getCategories().toPromise();
      this.categories = categories || [];
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    }
  }

  async loadTasks() {
    this.loading = true;
    try {
      const filters: TaskFilters = {
        page: this.currentPage,
        ...this.filterForm.value
      };

      const response: PaginatedResponse<Task> | undefined = await this.apiService.getTasks(filters).toPromise();

      if (response) {
        this.tasks = response.data;
        this.totalPages = response.last_page;
        this.totalTasks = response.total;
      }
    } catch (error) {
      console.error('Erreur lors du chargement des tâches:', error);
    } finally {
      this.loading = false;
    }
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadTasks();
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

  isOverdue(task: Task): boolean {
    if (!task.due_date || task.status === 'done') return false;
    return new Date(task.due_date) < new Date();
  }

  async deleteTask(task: Task) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) return;

    try {
      await this.apiService.deleteTask(task.id).toPromise();
      this.loadTasks();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  }

  getCategoryName(categoryId: number | undefined): string {
    if (!categoryId) return 'Sans catégorie';
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : 'Sans catégorie';
  }

  getMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  getPages(): number[] {
    const pages = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }
}