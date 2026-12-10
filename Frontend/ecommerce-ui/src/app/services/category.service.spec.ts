import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoryService } from './category.service';
import { Category, CategoryRequest } from '../models/category.model';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;
const apiUrl = 'http://localhost:5080/api/Categories';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CategoryService, provideHttpClient(), provideHttpClientTesting()]
    });

    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

 afterEach(() => {
  httpMock.verify();
  TestBed.resetTestingModule();
});

  it('retrieves all categories via GET', () => {
    const mockCategories: Category[] = [
      { categoryId: 1, categoryName: 'Books', description: 'Reading', isActive: true }
    ];

    let result: Category[] = [];
    service.getCategories().subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockCategories);

    expect(result).toEqual(mockCategories);
  });

  it('retrieves a category by id via GET', () => {
    const mockCategory: Category = {
      categoryId: 1,
      categoryName: 'Books',
      description: 'Reading',
      isActive: true
    };

    let result: Category | undefined;
    service.getCategoryById(1).subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCategory);

    expect(result).toEqual(mockCategory);
  });

  it('creates a category via POST', () => {
    const requestBody: CategoryRequest = {
      categoryName: 'Electronics',
      description: 'Gadgets',
      isActive: true
    };
    const responseBody: Category = {
      categoryId: 2,
      ...requestBody
    };

    let result: Category | undefined;
    service.createCategory(requestBody).subscribe((data) => {
      result = data;
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(requestBody);
    req.flush(responseBody);

    expect(result).toEqual(responseBody);
  });

  it('updates a category via PUT', () => {
    const requestBody: CategoryRequest = {
      categoryName: 'Updated Books',
      description: 'Updated',
      isActive: false
    };

    let completed = false;
    service.updateCategory(1, requestBody).subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(requestBody);
    req.flush(null);

    expect(completed).toBe(true);
  });

  it('deletes a category via DELETE', () => {
    let completed = false;
    service.deleteCategory(1).subscribe(() => {
      completed = true;
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completed).toBe(true);
  });
});
