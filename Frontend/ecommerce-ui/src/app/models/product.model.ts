export interface Product {
  productId: number;
  categoryId: number;
  categoryName: string;
  productName: string;
  description?: string | null;
  price: number;
  stockQuantity: number;
  isActive: boolean;
  createdAt?: string;
}

export interface ProductRequest {
  categoryId: number;
  productName: string;
  description?: string | null;
  price: number;
  stockQuantity: number;
  isActive: boolean;
}
