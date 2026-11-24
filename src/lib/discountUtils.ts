export interface DiscountInfo {
  hasDiscount: boolean;
  originalPrice: number;
  discountPrice: number;
  effectivePrice: number;
  discountPercentage: number;
  discountLabel: string | null;
}

export interface DiscountProductInput {
  price: number | string;
  discount_price?: number | string | null;
  discount_active?: boolean | null;
  discount_label?: string | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
}

/**
 * Calculates authoritative product discount details based on REVA discount rules:
 * 1. Original price remains unchanged.
 * 2. Apply discount only when discount_active = true.
 * 3. discount_price must be > 0 and < original price.
 * 4. If discount_start_at exists, discount must not activate before it.
 * 5. If discount_end_at exists, discount must stop after it.
 * 6. Calculate discount percentage dynamically: Math.round(((originalPrice - discountPrice) / originalPrice) * 100).
 * 7. If discount is invalid or inactive, use original price.
 */
export function calculateProductDiscount(
  product: DiscountProductInput,
  now: Date = new Date()
): DiscountInfo {
  const originalPrice = Number(product.price);

  const fallback: DiscountInfo = {
    hasDiscount: false,
    originalPrice,
    discountPrice: originalPrice,
    effectivePrice: originalPrice,
    discountPercentage: 0,
    discountLabel: null,
  };

  if (isNaN(originalPrice) || originalPrice <= 0) {
    return fallback;
  }

  // Rule 2: discount_active must be true
  if (!product.discount_active) {
    return fallback;
  }

  // Rule 3: discount_price must be > 0 and < originalPrice
  if (product.discount_price == null) {
    return fallback;
  }
  const discountPrice = Number(product.discount_price);
  if (isNaN(discountPrice) || discountPrice <= 0 || discountPrice >= originalPrice) {
    return fallback;
  }

  // Rule 4: discount_start_at check
  if (product.discount_start_at) {
    const startDate = new Date(product.discount_start_at);
    if (!isNaN(startDate.getTime()) && now < startDate) {
      return fallback;
    }
  }

  // Rule 5: discount_end_at check
  if (product.discount_end_at) {
    const endDate = new Date(product.discount_end_at);
    if (!isNaN(endDate.getTime()) && now > endDate) {
      return fallback;
    }
  }

  // Rule 6: calculate percentage dynamically
  const discountPercentage = Math.round(((originalPrice - discountPrice) / originalPrice) * 100);

  return {
    hasDiscount: true,
    originalPrice,
    discountPrice,
    effectivePrice: discountPrice,
    discountPercentage,
    discountLabel: product.discount_label?.trim() || null,
  };
}
