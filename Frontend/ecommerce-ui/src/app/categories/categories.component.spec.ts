import { describe, it, expect, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CategoriesComponent } from './categories.component';
import { CategoryService } from '../services/category.service';
import { Category } from '../models/category.model';

describe('CategoriesComponent', () => {
  it('creates the component and displays loaded categories', async () => {
    const categories: Category[] = [
      { categoryId: 1, categoryName: 'Books', description: 'Reading', isActive: true },
      { categoryId: 2, categoryName: 'Clothing', description: 'Apparel', isActive: false }
    ];

    const categoryService = {
      getCategories: vi.fn(() => of(categories)),
      createCategory: vi.fn(),
      updateCategory: vi.fn(),
      deleteCategory: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [CategoriesComponent],
      providers: [{ provide: CategoryService, useValue: categoryService }]
    }).compileComponents();

    const fixture = TestBed.createComponent(CategoriesComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(categoryService.getCategories).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Books');
    expect(fixture.nativeElement.textContent).toContain('Active');
    expect(fixture.nativeElement.textContent).toContain('Inactive');
  });

  it('calls createCategory when saving a new category', async () => {
    const categoryService = {
      getCategories: vi.fn(() => of([])),
      createCategory: vi.fn(() =>
        of({ categoryId: 1, categoryName: 'Electronics', description: 'Tech', isActive: true })
      ),
      updateCategory: vi.fn(),
      deleteCategory: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [CategoriesComponent],
      providers: [{ provide: CategoryService, useValue: categoryService }]
    }).compileComponents();

    const fixture = TestBed.createComponent(CategoriesComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.categoryName = 'Electronics';
    component.description = 'Tech';
    component.isActive = true;
    component.saveCategory();

    expect(categoryService.createCategory).toHaveBeenCalledWith({
      categoryName: 'Electronics',
      description: 'Tech',
      isActive: true
    });
    expect(categoryService.getCategories).toHaveBeenCalledTimes(2);
  });

  it('calls updateCategory when editing an existing category', async () => {
    const existing: Category = {
      categoryId: 5,
      categoryName: 'Books',
      description: 'Old',
      isActive: true
    };

    const categoryService = {
      getCategories: vi.fn(() => of([existing])),
      createCategory: vi.fn(),
      updateCategory: vi.fn(() => of(void 0)),
      deleteCategory: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [CategoriesComponent],
      providers: [{ provide: CategoryService, useValue: categoryService }]
    }).compileComponents();

    const fixture = TestBed.createComponent(CategoriesComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.editCategory(existing);
    component.categoryName = 'Novels';
    component.isActive = false;
    component.saveCategory();

    expect(categoryService.updateCategory).toHaveBeenCalledWith(5, {
      categoryName: 'Novels',
      description: 'Old',
      isActive: false
    });
  });

  it('calls deleteCategory when deleting a category', async () => {
    const categoryService = {
      getCategories: vi.fn(() => of([])),
      createCategory: vi.fn(),
      updateCategory: vi.fn(),
      deleteCategory: vi.fn(() => of(void 0))
    };

    await TestBed.configureTestingModule({
      imports: [CategoriesComponent],
      providers: [{ provide: CategoryService, useValue: categoryService }]
    }).compileComponents();

    const fixture = TestBed.createComponent(CategoriesComponent);
    fixture.detectChanges();

    fixture.componentInstance.deleteCategory(3);

    expect(categoryService.deleteCategory).toHaveBeenCalledWith(3);
    expect(categoryService.getCategories).toHaveBeenCalledTimes(2);
  });
});
