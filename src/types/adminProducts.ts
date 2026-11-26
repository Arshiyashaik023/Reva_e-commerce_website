export interface AdminProductListItem {
  id: number;
  created_at: string;
  category_id: number;
  name_en: string;
  name_ar: string | null;
  name_tr: string | null;
  slug: string;
  price: number;
  active: boolean;
  display_order: number;
  discount_price: number | null;
  discount_active: boolean;
  discount_label: string | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
  category_name_en?: string;
  primary_image_url?: string | null;
  total_stock?: number;
}

export interface AdminProductImage {
  id?: string;
  product_id?: number;
  image_url: string;
  display_order: number;
}

export interface AdminProductColor {
  id?: string;
  product_id?: number;
  name: string;
  hex_code: string;
  display_order: number;
}

export interface AdminProductSize {
  id?: string;
  product_id?: number;
  name: string;
  display_order: number;
}

export interface AdminProductVariant {
  id?: string;
  product_id?: number;
  color_id: string;
  size_id: string;
  stock_quantity: number;
}

export interface AdminProductDetail {
  id: number;
  created_at: string;
  category_id: number;
  name_en: string;
  slug: string;
  description_en: string | null;
  price: number;
  active: boolean;
  display_order: number;
  name_ar: string | null;
  name_tr: string | null;
  description_ar: string | null;
  description_tr: string | null;
  discount_price: number | null;
  discount_active: boolean;
  discount_label: string | null;
  discount_start_at: string | null;
  discount_end_at: string | null;
  images: AdminProductImage[];
  colors: AdminProductColor[];
  sizes: AdminProductSize[];
  variants: AdminProductVariant[];
}

export interface AdminCategoryOption {
  id: number;
  name_en: string;
  name_ar: string | null;
  name_tr: string | null;
  slug: string;
  is_active: boolean;
  display_order: number;
}
