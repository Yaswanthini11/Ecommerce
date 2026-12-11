
export interface Inventory {
  inventoryId: number;
  productId: number;
  productName: string;
  availableStock: number;
  reorderLevel: number;
  lastUpdated: string;
}

export interface StockAdjustment {
  quantityChange: number;
}

export interface StockAdjustmentResponse {
  message: string;
}
