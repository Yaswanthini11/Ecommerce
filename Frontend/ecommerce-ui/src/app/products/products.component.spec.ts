import { describe, it, expect, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProductsComponent } from './products.component';
import { ProductService } from '../services/product.service';
import { CategoryService } from '../services/category.service';
import { Category } from '../models/category.model';
import { Product } from '../models/product.model';

describe('ProductsComponent', () => {
  const sampleCategories: Category[] = [
    { categoryId: 1, categoryName: 'Electronics', description: 'Gadgets', isActive: true }
  ];

  const sampleProducts: Product[] = [
    {
      productId: 10,
      categoryId: 1,
      categoryName: 'Electronics',
      productName: 'Mechanical Keyboard',
      description: 'RGB keyboard',
      price: 75,
      stockQuantity: 8,
      isActive: true
    }
  ];

  it('creates the component and displays products with category names', async () => {
    const productService = {
      getProducts: vi.fn(() => of(sampleProducts)),
      createProduct: vi.fn(),
      updateProduct: vi.fn(),
      deleteProduct: vi.fn()
    };
    const categoryService = {
      getCategories: vi.fn(() => of(sampleCategories))
    };

    await TestBed.configureTestingModule({
      imports: [ProductsComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: CategoryService, useValue: categoryService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProductsComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(categoryService.getCategories).toHaveBeenCalledOnce();
    expect(productService.getProducts).toHaveBeenCalledOnce();
    expect(fixture.nativeElement.textContent).toContain('Mechanical Keyboard');
    expect(fixture.nativeElement.textContent).toContain('Electronics');
    expect(fixture.nativeElement.textContent).toContain('Active');
  });

  it('calls createProduct when saving a new product', async () => {
    const productService = {
      getProducts: vi.fn(() => of([])),
      createProduct: vi.fn(() => of(sampleProducts[0])),
      updateProduct: vi.fn(),
      deleteProduct: vi.fn()
    };
    const categoryService = {
      getCategories: vi.fn(() => of(sampleCategories))
    };

    await TestBed.configureTestingModule({
      imports: [ProductsComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: CategoryService, useValue: categoryService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProductsComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.categoryId = 1;
    component.productName = 'Wireless Mouse';
    component.description = 'Ergonomic';
    component.price = 30;
    component.stockQuantity = 15;
    component.isActive = true;
    component.saveProduct();

    expect(productService.createProduct).toHaveBeenCalledWith({
      categoryId: 1,
      productName: 'Wireless Mouse',
      description: 'Ergonomic',
      price: 30,
      stockQuantity: 15,
      isActive: true
    });
    expect(productService.getProducts).toHaveBeenCalledTimes(2);
  });

  it('calls updateProduct when editing an existing product', async () => {
    const productService = {
      getProducts: vi.fn(() => of(sampleProducts)),
      createProduct: vi.fn(),
      updateProduct: vi.fn(() => of(void 0)),
      deleteProduct: vi.fn()
    };
    const categoryService = {
      getCategories: vi.fn(() => of(sampleCategories))
    };

    await TestBed.configureTestingModule({
      imports: [ProductsComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: CategoryService, useValue: categoryService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProductsComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.editProduct(sampleProducts[0]);
    component.productName = 'Keyboard Pro';
    component.price = 99;
    component.saveProduct();

    expect(productService.updateProduct).toHaveBeenCalledWith(10, {
      categoryId: 1,
      productName: 'Keyboard Pro',
      description: 'RGB keyboard',
      price: 99,
      stockQuantity: 8,
      isActive: true
    });
  });

  it('calls deleteProduct when deleting a product', async () => {
    const productService = {
      getProducts: vi.fn(() => of([])),
      createProduct: vi.fn(),
      updateProduct: vi.fn(),
      deleteProduct: vi.fn(() => of(void 0))
    };
    const categoryService = {
      getCategories: vi.fn(() => of(sampleCategories))
    };

    await TestBed.configureTestingModule({
      imports: [ProductsComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: CategoryService, useValue: categoryService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProductsComponent);
    fixture.detectChanges();

    fixture.componentInstance.deleteProduct(10);

    expect(productService.deleteProduct).toHaveBeenCalledWith(10);
    expect(productService.getProducts).toHaveBeenCalledTimes(2);
  });
});
