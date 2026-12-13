import { Component, OnInit, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Category, CategoryRequest } from '../models/category.model';
import { CategoryService } from '../services/category.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <section class="page-card">
      <h2>Category Management</h2>

      <form class="form-card" (submit)="saveCategory($event)">
        <h3>{{ editingCategoryId === null ? 'Add Category' : 'Edit Category' }}</h3>

        <div class="form-group">
          <label for="categoryName">Category Name *</label>
          <input
            id="categoryName"
            type="text"
            [value]="categoryName"
            (input)="onCategoryNameInput($event)"
            maxlength="100"
            placeholder="Enter category name"
          />
        </div>

        <div class="form-group">
          <label for="categoryDescription">Description</label>
          <textarea
            id="categoryDescription"
            rows="2"
            [value]="description"
            (input)="onDescriptionInput($event)"
            placeholder="Enter optional description"
          ></textarea>
        </div>

        <div class="checkbox-group">
          <input
            id="categoryActive"
            type="checkbox"
            [checked]="isActive"
            (change)="onIsActiveChange($event)"
          />
          <label for="categoryActive">Active</label>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-primary">
            {{ editingCategoryId === null ? 'Add Category' : 'Update Category' }}
          </button>
          <button
            *ngIf="editingCategoryId !== null"
            type="button"
            class="btn-secondary"
            (click)="resetForm()"
          >
            Cancel
          </button>
        </div>
      </form>

      <p *ngIf="errorMessage" class="alert error">{{ errorMessage }}</p>
      <p *ngIf="successMessage" class="alert success">{{ successMessage }}</p>
      <p *ngIf="loading">Loading categories...</p>

      <div class="table-container" *ngIf="!loading && categories.length > 0">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Category Name</th>
            <th>Description</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let category of categories">
            <td>{{ category.categoryId }}</td>
            <td>{{ category.categoryName }}</td>
            <td>{{ category.description || '-' }}</td>
            <td>
              <span class="badge" [class.inactive]="!category.isActive">
                {{ category.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="actions-cell">
              <button type="button" class="btn-edit" (click)="editCategory(category)">Edit</button>
              <button type="button" class="btn-delete" (click)="deleteCategory(category.categoryId)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      </div>

      <p *ngIf="!loading && categories.length === 0">No categories found. Add your first category above.</p>
    </section>
  `,
  styles: [`
    .page-card { background: white; padding: 24px; border-radius: 8px; }
    .form-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; margin-bottom: 20px; }
    .form-card h3 { margin-top: 0; }
    .form-group { display: flex; flex-direction: column; margin-bottom: 12px; }
    .form-group label { font-weight: 600; margin-bottom: 4px; }
    .form-group input, .form-group textarea { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 14px; }
    .checkbox-group { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
    .form-actions { display: flex; gap: 10px; }
    button { cursor: pointer; border: none; border-radius: 4px; padding: 8px 14px; font-size: 14px; }
    .btn-primary { background: #243b53; color: white; }
    .btn-secondary { background: #e2e8f0; color: #1e293b; }
    .btn-edit { background: #334e68; color: white; padding: 6px 10px; }
    .btn-delete { background: #b91c1c; color: white; padding: 6px 10px; }
    .alert { padding: 10px 12px; border-radius: 4px; margin-bottom: 14px; }
    .error { background: #fee2e2; color: #991b1b; }
    .success { background: #dcfce7; color: #166534; }
    .data-table { width: 100%; border-collapse: collapse; }
    .table-container { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
    .table-container table { min-width: 620px; }
    .data-table th, .data-table td { text-align: left; padding: 10px; border-bottom: 1px solid #e5e7eb; }
    .actions-cell { display: flex; gap: 8px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; background: #dcfce7; color: #166534; }
    .badge.inactive { background: #f1f5f9; color: #475569; }
    @media (max-width: 600px) {
      .page-card { padding: 12px; }
      .form-card { padding: 12px; }
      .form-actions { flex-wrap: wrap; }
      .form-actions button { min-height: 44px; }
      .actions-cell { min-width: 145px; }
    }
  `]
})
export class CategoriesComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);

  categories: Category[] = [];
  editingCategoryId: number | null = null;
  categoryName = '';
  description = '';
  isActive = true;

  loading = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.errorMessage = '';

    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load categories. Make sure the backend API is running.';
      }
    });
  }

  onCategoryNameInput(event: Event): void {
    this.categoryName = (event.target as HTMLInputElement).value;
  }

  onDescriptionInput(event: Event): void {
    this.description = (event.target as HTMLTextAreaElement).value;
  }

  onIsActiveChange(event: Event): void {
    this.isActive = (event.target as HTMLInputElement).checked;
  }

  saveCategory(event?: Event): void {
    event?.preventDefault();
    this.errorMessage = '';
    this.successMessage = '';

    const trimmedName = this.categoryName.trim();
    if (!trimmedName) {
      this.errorMessage = 'Category name is required.';
      return;
    }

    if (trimmedName.length > 100) {
      this.errorMessage = 'Category name cannot exceed 100 characters.';
      return;
    }

    const request: CategoryRequest = {
      categoryName: trimmedName,
      description: this.description.trim() || null,
      isActive: this.isActive
    };

    if (this.editingCategoryId === null) {
      this.categoryService.createCategory(request).subscribe({
        next: () => {
          this.successMessage = 'Category created successfully.';
          this.resetForm();
          this.loadCategories();
        },
        error: (err) => {
          this.errorMessage = err?.error?.message || 'Could not create category.';
        }
      });
    } else {
      this.categoryService.updateCategory(this.editingCategoryId, request).subscribe({
        next: () => {
          this.successMessage = 'Category updated successfully.';
          this.resetForm();
          this.loadCategories();
        },
        error: (err) => {
          this.errorMessage = err?.error?.message || 'Could not update category.';
        }
      });
    }
  }

  editCategory(category: Category): void {
    this.editingCategoryId = category.categoryId;
    this.categoryName = category.categoryName;
    this.description = category.description ?? '';
    this.isActive = category.isActive;
    this.errorMessage = '';
    this.successMessage = '';
  }

  deleteCategory(id: number): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.categoryService.deleteCategory(id).subscribe({
      next: () => {
        this.successMessage = 'Category deleted successfully.';
        if (this.editingCategoryId === id) {
          this.resetForm();
        }
        this.loadCategories();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not delete category.';
      }
    });
  }

  resetForm(): void {
    this.editingCategoryId = null;
    this.categoryName = '';
    this.description = '';
    this.isActive = true;
  }
}
