import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, NgFor, NgIf } from '@angular/common';
import { Category } from '../models/category.model';
import { Product, ProductRequest } from '../models/product.model';
import { CategoryService } from '../services/category.service';
import { ProductService } from '../services/product.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [NgFor, NgIf, CurrencyPipe],
  template: `
    <section class="page-card">
      <h2>Product Management</h2>

      <form class="form-card" (submit)="saveProduct($event)">
        <h3>{{ editingProductId === null ? 'Add Product' : 'Edit Product' }}</h3>

        <div class="form-row">
          <div class="form-group">
            <label for="productName">Product Name *</label>
            <input
              id="productName"
              type="text"
              [value]="productName"
              (input)="onProductNameInput($event)"
              maxlength="150"
              placeholder="Enter product name"
            />
          </div>

          <div class="form-group">
            <label for="productCategory">Category *</label>
            <select id="productCategory" [value]="categoryId" (change)="onCategoryChange($event)">
              <option [value]="0">-- Select Category --</option>
              <option *ngFor="let category of categories" [value]="category.categoryId">
                {{ category.categoryName }}
              </option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="productPrice">Price *</label>
            <input
              id="productPrice"
              type="number"
              min="0"
              step="0.01"
              [value]="price"
              (input)="onPriceInput($event)"
            />
          </div>

          <div class="form-group">
            <label for="productStock">Stock Quantity *</label>
            <input
              id="productStock"
              type="number"
              min="0"
              step="1"
              [value]="stockQuantity"
              (input)="onStockQuantityInput($event)"
            />
          </div>
        </div>

        <div class="form-group">
          <label for="productDescription">Description</label>
          <textarea
            id="productDescription"
            rows="2"
            [value]="description"
            (input)="onDescriptionInput($event)"
            placeholder="Enter optional product description"
          ></textarea>
        </div>

        <div class="checkbox-group">
          <input
            id="productActive"
            type="checkbox"
            [checked]="isActive"
            (change)="onIsActiveChange($event)"
          />
          <label for="productActive">Active</label>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-primary">
            {{ editingProductId === null ? 'Add Product' : 'Update Product' }}
          </button>
          <button
            *ngIf="editingProductId !== null"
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
      <p *ngIf="loading">Loading products...</p>

      <div class="table-container" *ngIf="!loading && products.length > 0">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Product Name</th>
            <th>Category</th>
            <th>Description</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let product of products">
            <td>{{ product.productId }}</td>
            <td>{{ product.productName }}</td>
            <td>{{ product.categoryName }}</td>
            <td>{{ product.description || '-' }}</td>
            <td>{{ product.price | currency }}</td>
            <td>{{ product.stockQuantity }}</td>
            <td>
              <span class="badge" [class.inactive]="!product.isActive">
                {{ product.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="actions-cell">
              <button type="button" class="btn-edit" (click)="editProduct(product)">Edit</button>
              <button type="button" class="btn-delete" (click)="deleteProduct(product.productId)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      </div>

      <p *ngIf="!loading && products.length === 0">No products found. Add your first product above.</p>
    </section>
  `,
  styles: [`
    .page-card { background: white; padding: 24px; border-radius: 8px; }
    .form-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; margin-bottom: 20px; }
    .form-card h3 { margin-top: 0; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .form-group { display: flex; flex-direction: column; margin-bottom: 12px; }
    .form-group label { font-weight: 600; margin-bottom: 4px; }
    .form-group input, .form-group select, .form-group textarea { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 14px; }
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
    .table-container table { min-width: 760px; }
    .data-table th, .data-table td { text-align: left; padding: 10px; border-bottom: 1px solid #e5e7eb; }
    .actions-cell { display: flex; gap: 8px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 12px; font-size: 12px; background: #dcfce7; color: #166534; }
    .badge.inactive { background: #f1f5f9; color: #475569; }
    @media (max-width: 600px) {
      .page-card { padding: 12px; }
      .form-card { padding: 12px; }
      .form-row { grid-template-columns: 1fr; }
      .form-actions { flex-wrap: wrap; }
      .form-actions button { min-height: 44px; }
      .actions-cell { min-width: 145px; }
    }
  `]
})
export class ProductsComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);

  products: Product[] = [];
  categories: Category[] = [];

  editingProductId: number | null = null;
  categoryId = 0;
  productName = '';
  description = '';
  price = 0;
  stockQuantity = 0;
  isActive = true;

  loading = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: () => {
        this.errorMessage = 'Could not load categories.';
      }
    });
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products = products;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Could not load products. Make sure the backend API is running.';
      }
    });
  }

  onCategoryChange(event: Event): void {
    this.categoryId = Number((event.target as HTMLSelectElement).value);
  }

  onProductNameInput(event: Event): void {
    this.productName = (event.target as HTMLInputElement).value;
  }

  onDescriptionInput(event: Event): void {
    this.description = (event.target as HTMLTextAreaElement).value;
  }

  onPriceInput(event: Event): void {
    this.price = Number((event.target as HTMLInputElement).value);
  }

  onStockQuantityInput(event: Event): void {
    this.stockQuantity = Number((event.target as HTMLInputElement).value);
  }

  onIsActiveChange(event: Event): void {
    this.isActive = (event.target as HTMLInputElement).checked;
  }

  saveProduct(event?: Event): void {
    event?.preventDefault();
    this.errorMessage = '';
    this.successMessage = '';

    const trimmedName = this.productName.trim();
    if (!trimmedName) {
      this.errorMessage = 'Product name is required.';
      return;
    }

    if (trimmedName.length > 150) {
      this.errorMessage = 'Product name cannot exceed 150 characters.';
      return;
    }

    if (this.categoryId <= 0) {
      this.errorMessage = 'Please select a category.';
      return;
    }

    if (Number.isNaN(this.price) || this.price < 0) {
      this.errorMessage = 'Price cannot be negative.';
      return;
    }

    if (Number.isNaN(this.stockQuantity) || this.stockQuantity < 0) {
      this.errorMessage = 'Stock quantity cannot be negative.';
      return;
    }

    const request: ProductRequest = {
      categoryId: this.categoryId,
      productName: trimmedName,
      description: this.description.trim() || null,
      price: this.price,
      stockQuantity: this.stockQuantity,
      isActive: this.isActive
    };

    if (this.editingProductId === null) {
      this.productService.createProduct(request).subscribe({
        next: () => {
          this.successMessage = 'Product created successfully.';
          this.resetForm();
          this.loadProducts();
        },
        error: (err) => {
          this.errorMessage = err?.error?.message || 'Could not create product.';
        }
      });
    } else {
      this.productService.updateProduct(this.editingProductId, request).subscribe({
        next: () => {
          this.successMessage = 'Product updated successfully.';
          this.resetForm();
          this.loadProducts();
        },
        error: (err) => {
          this.errorMessage = err?.error?.message || 'Could not update product.';
        }
      });
    }
  }

  editProduct(product: Product): void {
    this.editingProductId = product.productId;
    this.categoryId = product.categoryId;
    this.productName = product.productName;
    this.description = product.description ?? '';
    this.price = product.price;
    this.stockQuantity = product.stockQuantity;
    this.isActive = product.isActive;
    this.errorMessage = '';
    this.successMessage = '';
  }

  deleteProduct(id: number): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.successMessage = 'Product deleted successfully.';
        if (this.editingProductId === id) {
          this.resetForm();
        }
        this.loadProducts();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Could not delete product.';
      }
    });
  }

  resetForm(): void {
    this.editingProductId = null;
    this.categoryId = 0;
    this.productName = '';
    this.description = '';
    this.price = 0;
    this.stockQuantity = 0;
    this.isActive = true;
  }
}
