export type ContactMessageStatus = "new" | "read" | "replied" | "archived";

export interface ContactMessage {
  id: number;
  created_at: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
}

export interface NewsletterSubscriber {
  id: number;
  created_at: string;
  email: string;
}

export interface AdminCustomerOrderSummary {
  id: number;
  order_number: string;
  created_at: string;
  order_status: string;
  payment_status: string;
  total_amount: number;
  currency_code: string;
}

export interface CustomerListItem {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  country: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  address: string | null;
  created_at: string;
  total_orders: number;
  total_spend: number;
  latest_order_date: string | null;
}

export interface CustomerDetail extends CustomerListItem {
  orders: AdminCustomerOrderSummary[];
  all_addresses: {
    id: number;
    created_at: string;
    address: string | null;
    city: string | null;
    state: string | null;
    postal_code: string | null;
    country: string | null;
    phone_no: string | null;
  }[];
}
