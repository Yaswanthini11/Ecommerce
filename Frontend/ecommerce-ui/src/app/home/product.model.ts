
export interface Product {
  productId: number;
  productName: string;
  description?: string | null;
  price: number;
  stockQuantity: number;
  categoryId: number;
  categoryName?: string;
  isActive?: boolean;
}

export interface ProductSearchRequest {
  keyword?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: string;
  pageNumber: number;
  pageSize: number;
}

export interface PagedProductResponse {
  products: Product[];
  totalRecords: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}
