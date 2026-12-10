
export interface CheckoutRequest {
  deliveryAddress: string;
  paymentMethod: string;
}

export interface OrderResponse {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
}

export interface OrderHistory {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
}

export interface OrderItem {
  orderItemId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderDetails {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
  deliveryAddress: string;
  paymentMethod: string;
  paymentAmount: number;
  paymentStatus: string;
  items: OrderItem[];
}

export interface UpdateOrderStatusRequest {
  orderStatus: string;
}
