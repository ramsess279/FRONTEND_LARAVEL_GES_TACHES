import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../services/api.service';
import { Category } from '../../../types';

@Component({
  selector: 'app-categories',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories implements OnInit {
  categories: Category[] = [];
  loading = true;
  showForm = false;
  editingCategory: Category | null = null;
  categoryForm: FormGroup;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService
  ) {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  ngOnInit() {
    this.loadCategories();
  }

  get name() {
    return this.categoryForm.get('name');
  }

  async loadCategories() {
    this.loading = true;
    try {
      const categories = await this.apiService.getCategories().toPromise();
      this.categories = categories || [];
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error);
    } finally {
      this.loading = false;
    }
  }

  openCreateForm() {
    this.showForm = true;
    this.editingCategory = null;
    this.categoryForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }

  openEditForm(category: Category) {
    this.showForm = true;
    this.editingCategory = category;
    this.categoryForm.patchValue({
      name: category.name
    });
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeForm() {
    this.showForm = false;
    this.editingCategory = null;
    this.categoryForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }

  async onSubmit() {
    if (this.categoryForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    try {
      const { name } = this.categoryForm.value;

      if (this.editingCategory) {
        // Update category
        await this.apiService.updateCategory(this.editingCategory.id, { name }).toPromise();
        this.successMessage = 'Catégorie mise à jour avec succès';
      } else {
        // Create category
        await this.apiService.createCategory({ name }).toPromise();
        this.successMessage = 'Catégorie créée avec succès';
      }

      this.loadCategories();
      this.closeForm();
    } catch (error: any) {
      console.error('Erreur lors de la sauvegarde:', error);
      this.errorMessage = error.error?.message || 'Erreur lors de la sauvegarde';
    }
  }

  async deleteCategory(category: Category) {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la catégorie "${category.name}" ?`)) {
      return;
    }

    try {
      await this.apiService.deleteCategory(category.id).toPromise();
      this.successMessage = 'Catégorie supprimée avec succès';
      this.loadCategories();
    } catch (error: any) {
      console.error('Erreur lors de la suppression:', error);
      this.errorMessage = error.error?.message || 'Erreur lors de la suppression';
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.categoryForm.controls).forEach(key => {
      const control = this.categoryForm.get(key);
      control?.markAsTouched();
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }
}