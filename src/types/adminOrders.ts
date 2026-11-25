export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface AdminOrderRecord {
  id: number;
  created_at: string;
  updated_at: string;
  order_number: string;
  customer_info_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_country: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string | null;
  shipping_postal_code: string;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string | null;
  currency_code: string;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  total_amount: number;
  admin_notes: string | null;
}

export interface AdminOrderItemRecord {
  id: number;
  order_id: number;
  product_id: number | null;
  variant_id: string | null;
  product_name_en: string;
  product_name_tr: string | null;
  product_name_ar: string | null;
  product_image_url: string | null;
  original_unit_price: number;
  unit_price: number;
  discount_amount: number;
  discount_label: string | null;
  quantity: number;
  size_name: string | null;
  color_name: string | null;
  color_hex: string | null;
  line_total: number;
}

export interface AdminCustomerInfoRecord {
  id: number;
  created_at: string;
  name: string;
  e_mail: string;
  phone_no: string;
  country: string;
  Address: string;
  city: string;
  state: string | null;
  postal_code: string;
}
