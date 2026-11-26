export interface DashboardRecentOrder {
  id: number;
  order_number: string;
  customer_name: string;
  created_at: string;
  order_status: string;
  payment_status: string;
  total_amount: number;
  currency_code: string;
}

export interface DashboardInventoryAlert {
  id: string;
  product_id: number;
  product_name: string;
  product_active: boolean;
  size_name: string | null;
  color_name: string | null;
  color_hex: string | null;
  stock_quantity: number;
}

export interface DashboardMonthSales {
  label: string;
  startDate: string;
  endDate: string;
  paidOrdersCount: number;
  paidRevenueByCurrency: Record<string, number>;
}

export interface DashboardStatsResponse {
  overview: {
    totalOrders: number;
    paidOrders: number;
    pendingOrders: number;
    paidRevenueByCurrency: Record<string, number>;
    activeProducts: number;
    totalProducts: number;
    lowStockVariantsCount: number;
    outOfStockVariantsCount: number;
    inventoryThreshold: number;
  };
  salesSummary: {
    currentMonth: DashboardMonthSales;
    previousMonth: DashboardMonthSales;
  };
  recentOrders: DashboardRecentOrder[];
  inventoryAlerts: DashboardInventoryAlert[];
}
