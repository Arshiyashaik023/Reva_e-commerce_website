export interface AdminCategoryListItem {
  id: number;
  created_at: string;
  name_en: string;
  name_ar: string | null;
  name_tr: string | null;
  slug: string;
  display_order: number;
  is_active: boolean;
  image_url?: string | null;
  product_count: number;
}

export interface AdminCategoryDetail {
  id: number;
  created_at: string;
  name_en: string;
  name_ar: string | null;
  name_tr: string | null;
  slug: string;
  display_order: number;
  is_active: boolean;
  image_url?: string | null;
  product_count: number;
}

export interface CategoryInputPayload {
  name_en: string;
  name_ar?: string | null;
  name_tr?: string | null;
  slug: string;
  display_order?: number;
  is_active?: boolean;
  image_url?: string | null;
}

export interface CategoryReorderItem {
  id: number;
  display_order: number;
}
