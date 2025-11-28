import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../../services/api.service';
import { Category } from '../../../../types';
import { Layout } from '../../../components/layout/layout/layout';

@Component({
  selector: 'app-new-task',
  imports: [CommonModule, ReactiveFormsModule, Layout],
  templateUrl: './new-task.html',
  styleUrl: './new-task.css'
})
export class NewTask implements OnInit {
  taskForm: FormGroup;
  categories: Category[] = [];
  isLoading = false;
  errorMessage = '';

  statusOptions = [
    { value: 'todo', label: 'À faire' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'done', label: 'Terminée' }
  ];

  priorityOptions = [
    { value: 'low', label: 'Basse' },
    { value: 'medium', label: 'Moyenne' },
    { value: 'high', label: 'Haute' }
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router
  ) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      status: ['todo', Validators.required],
      priority: ['medium', Validators.required],
      category_id: [''],
      due_date: ['']
    });
  }

  ngOnInit() {
    this.loadCategories();
  }

  private async loadCategories() {
    try {
      const categories = await this.apiService.getCategories().toPromise();
      this.categories = categories || [];
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    }
  }

  get title() {
    return this.taskForm.get('title');
  }

  get description() {
    return this.taskForm.get('description');
  }

  get status() {
    return this.taskForm.get('status');
  }

  get priority() {
    return this.taskForm.get('priority');
  }

  get category_id() {
    return this.taskForm.get('category_id');
  }

  get due_date() {
    return this.taskForm.get('due_date');
  }

  async onSubmit() {
    if (this.taskForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    try {
      const formData = new FormData();
      const formValue = this.taskForm.value;

      formData.append('title', formValue.title);
      formData.append('description', formValue.description || '');
      formData.append('status', formValue.status);
      formData.append('priority', formValue.priority);

      if (formValue.category_id) {
        formData.append('category_id', formValue.category_id);
      }

      if (formValue.due_date) {
        formData.append('due_date', formValue.due_date);
      }

      await this.apiService.createTask(formData).toPromise();
      this.router.navigate(['/tasks']);
    } catch (error: any) {
      console.error('Erreur lors de la création de la tâche:', error);
      this.errorMessage = error.error?.message || 'Erreur lors de la création de la tâche';
    } finally {
      this.isLoading = false;
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.taskForm.controls).forEach(key => {
      const control = this.taskForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel() {
    this.router.navigate(['/tasks']);
  }
}