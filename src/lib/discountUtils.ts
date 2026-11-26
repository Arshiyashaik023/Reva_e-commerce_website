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
 * Reliably parses a campaign date boundary (start or end) from various possible formats:
 * - ISO string: "2026-11-25T14:30:00Z", "2026-11-25T00:00:00.000Z"
 * - Date-only string: "2026-11-25"
 * - Datetime-local string: "2026-11-25T00:00", "2026-11-25T18:30"
 * - Space-separated SQL timestamp: "2026-11-25 00:00:00", "2026-11-25 14:30:00+00"
 * - Date object
 *
 * Date and timezone rules:
 * - For calendar dates (where time is omitted, or is midnight 00:00:00):
 *   - If isEnd is true: extends boundary to 23:59:59.999 of that calendar day so the campaign
 *     remains valid through the entire selected end date.
 *   - If isEnd is false (start): starts at 00:00:00.000 of that calendar day.
 * - For explicit non-midnight timestamps (e.g. 14:30:00):
 *   - Compares the exact timestamp.
 * - Never compares date strings lexicographically.
 */
export function parseCampaignBoundary(
  dateInput: string | Date | null | undefined,
  isEnd: boolean
): Date | null {
  if (!dateInput) return null;

  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime()) ? null : dateInput;
  }

  if (typeof dateInput !== "string") return null;
  const str = dateInput.trim();
  if (!str) return null;

  // Normalize Postgres timestamp format 'YYYY-MM-DD HH:mm:ss...' to 'YYYY-MM-DDTHH:mm:ss...'
  const normalized = str.replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/, "$1T$2");

  // 1. Date-only format: YYYY-MM-DD
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);
  if (dateOnlyMatch) {
    const year = parseInt(dateOnlyMatch[1], 10);
    const month = parseInt(dateOnlyMatch[2], 10) - 1;
    const day = parseInt(dateOnlyMatch[3], 10);

    if (isEnd) {
      const utcMs = Date.UTC(year, month, day, 23, 59, 59, 999);
      const localMs = new Date(year, month, day, 23, 59, 59, 999).getTime();
      return new Date(Math.max(utcMs, localMs));
    } else {
      const utcMs = Date.UTC(year, month, day, 0, 0, 0, 0);
      const localMs = new Date(year, month, day, 0, 0, 0, 0).getTime();
      return new Date(Math.min(utcMs, localMs));
    }
  }

  // 2. Midnight format: represents a calendar date with midnight timestamp
  // e.g. YYYY-MM-DDT00:00 or YYYY-MM-DDT00:00:00(.000)?(Z|[+-]HH:?mm)?
  const midnightMatch = /^(\d{4})-(\d{2})-(\d{2})T00:00(:00(\.000)?)?(Z|[+-]\d{2}(:?\d{2})?)?$/i.exec(normalized);
  if (midnightMatch && isEnd) {
    const year = parseInt(midnightMatch[1], 10);
    const month = parseInt(midnightMatch[2], 10) - 1;
    const day = parseInt(midnightMatch[3], 10);
    const tz = midnightMatch[6];

    if (!tz || tz.toUpperCase() === "Z" || tz === "+00:00" || tz === "+00") {
      const utcMs = Date.UTC(year, month, day, 23, 59, 59, 999);
      const localMs = new Date(year, month, day, 23, 59, 59, 999).getTime();
      return new Date(Math.max(utcMs, localMs));
    } else {
      const parsed = new Date(normalized);
      if (!isNaN(parsed.getTime())) {
        return new Date(parsed.getTime() + (24 * 60 * 60 * 1000 - 1));
      }
    }
  }

  // 3. Explicit timestamp
  const parsed = new Date(normalized);
  if (isNaN(parsed.getTime())) return null;
  return parsed;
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

  const nowMs = now.getTime();

  // Rule 4: discount_start_at check
  if (product.discount_start_at) {
    const startBoundary = parseCampaignBoundary(product.discount_start_at, false);
    if (startBoundary && nowMs < startBoundary.getTime()) {
      return fallback;
    }
  }

  // Rule 5: discount_end_at check
  if (product.discount_end_at) {
    const endBoundary = parseCampaignBoundary(product.discount_end_at, true);
    if (endBoundary && nowMs > endBoundary.getTime()) {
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

export function isDiscountCurrentlyActive(
  product: DiscountProductInput,
  now: Date = new Date()
): boolean {
  return calculateProductDiscount(product, now).hasDiscount;
}
