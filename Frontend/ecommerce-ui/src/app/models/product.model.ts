
export interface Product {
  productId: number;
  productName: string;
  description: string;
  price: number;
  stockQuantity: number;
  categoryId: number;
  categoryName?: string;
  isActive: boolean;
}

export interface ProductRequest {
  productName: string;
  description: string | null;
  price: number;
  stockQuantity: number;
  categoryId: number;
  isActive: boolean;
}
