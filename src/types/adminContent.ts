export interface HeroSlideItem {
  id: number;
  created_at: string;
  title: string | null;
  subtitle: string | null;
  image_url: string;
  displsyorder: number;
  is_active: boolean;
}

export interface HeroSlideInputPayload {
  title?: string | null;
  subtitle?: string | null;
  image_url: string;
  displsyorder?: number;
  is_active?: boolean;
}

export interface HeroSlideReorderItem {
  id: number;
  displsyorder: number;
}

export interface ReviewItem {
  id: number;
  created_at: string;
  review_image: string;
  display_order: number;
  is_active: boolean;
}

export interface ReviewInputPayload {
  review_image: string;
  display_order?: number;
  is_active?: boolean;
}

export interface ReviewReorderItem {
  id: number;
  display_order: number;
}

export interface InstagramReelItem {
  id: number;
  created_at: string;
  reel_url: string;
  display_order: number;
  is_active: boolean;
}

export interface InstagramReelInputPayload {
  reel_url: string;
  display_order?: number;
  is_active?: boolean;
}

export interface InstagramReelReorderItem {
  id: number;
  display_order: number;
}

export interface ContentHubStats {
  heroSlides: {
    total: number;
    active: number;
  };
  reviews: {
    total: number;
    active: number;
  };
  reels: {
    total: number;
    active: number;
  };
}
