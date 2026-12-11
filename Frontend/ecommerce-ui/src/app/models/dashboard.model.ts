
export interface DashboardSummary {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
}

export interface SalesStatistics {
  year: number;
  month: number;
  totalSales: number;
}

export interface OrderStatusSummary {
  orderStatus: string;
  orderCount: number;
}
