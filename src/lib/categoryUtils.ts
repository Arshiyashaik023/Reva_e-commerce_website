export interface CategoryLike {
  id?: number | string;
  name_en?: string | null;
  name_tr?: string | null;
  name_ar?: string | null;
  slug?: string | null;
}

const ARABIC_SCRIPT_REGEX = /[\u0600-\u06FF]/;

/**
 * Returns a formatted fallback name from a slug (e.g. "black-abayas" -> "Black Abayas").
 */
export function formatSlugToTitle(slug?: string | null): string {
  if (!slug) return "Category";
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Determines whether a string contains Arabic script characters.
 */
export function containsArabicScript(text?: string | null): boolean {
  if (!text) return false;
  return ARABIC_SCRIPT_REGEX.test(text);
}

/**
 * Resolves the localized display name for a category following strict requirements:
 *
 * 1. DYNAMIC MAPPING:
 *    - English ('en') -> category.name_en
 *    - Turkish ('tr') -> category.name_tr
 *    - Arabic ('ar')  -> category.name_ar
 *
 * 2. RESILIENT DATA-INVERSION GUARD:
 *    - If data has Arabic characters in name_tr and Turkish/Latin in name_ar (or vice versa),
 *      it intelligently normalizes the languages to prevent swapped headings.
 *
 * 3. FALLBACK HANDLING:
 *    - If the translation for the selected language is missing or empty, fall back to English (name_en).
 *    - If name_en is also missing, fall back to any available non-empty category name:
 *        * When Turkish is selected: Never display Arabic unless Arabic is the only non-empty name.
 *        * When Arabic is selected: Never display Turkish unless Turkish is the only non-empty name.
 *    - If no DB translation exists, falls back to formatted slug or "Category".
 *    - Never returns empty string, null, or undefined.
 */
export function getCategoryDisplayName(
  category: CategoryLike | null | undefined,
  languageCode: string = "en",
  fallbackSlug?: string | null
): string {
  if (!category) {
    return formatSlugToTitle(fallbackSlug);
  }

  const rawEn = (category.name_en || "").trim();
  let rawTr = (category.name_tr || "").trim();
  let rawAr = (category.name_ar || "").trim();

  // Dual-layer guard: if name_tr contains Arabic script while name_ar contains Latin script,
  // normalize the swapped values safely.
  if (containsArabicScript(rawTr) && !containsArabicScript(rawAr) && rawAr.length > 0) {
    const temp = rawTr;
    rawTr = rawAr;
    rawAr = temp;
  }

  const lang = (languageCode || "en").toLowerCase();

  if (lang === "tr") {
    // 1. Primary: Turkish
    if (rawTr) return rawTr;
    // 2. Fallback: English
    if (rawEn) return rawEn;
    // 3. Fallback: Arabic only if it's the only available non-empty name
    if (rawAr) return rawAr;
  } else if (lang === "ar") {
    // 1. Primary: Arabic
    if (rawAr) return rawAr;
    // 2. Fallback: English
    if (rawEn) return rawEn;
    // 3. Fallback: Turkish only if it's the only available non-empty name
    if (rawTr) return rawTr;
  } else {
    // English or other default
    // 1. Primary: English
    if (rawEn) return rawEn;
    // 2. Fallback: Turkish
    if (rawTr) return rawTr;
    // 3. Fallback: Arabic
    if (rawAr) return rawAr;
  }

  // 4. If all database columns are empty, fall back to formatted slug or "Category"
  const slugFallback = category.slug || fallbackSlug;
  return formatSlugToTitle(slugFallback);
}

/**
 * Curated static images for original legacy seed categories.
 */
export const LEGACY_CATEGORY_IMAGES: Record<string, string> = {
  "black-abayas": "/images/collection1/black abayas.png",
  "bride-abayas": "/images/collection1/Bridal abayas.png",
  "colorful-abayas": "/images/collection1/colourful abayas.png",
  "blazer-abayas": "/images/collection1/Blazer abayas.jpg",
  "summer-abayas": "/images/collection1/Summer abayas.jpg",
  "winter-abayas": "/images/collection1/winter abayas.jpg",
  "traditional-abayas": "/images/collection1/Traditional abayas.jpg",
  "dress": "/images/collection1/Dresses.jpg",
  "dresses": "/images/collection1/Dresses.jpg",
  "suits": "/images/collection1/Suits.png",
  "sports-suits": "/images/collection1/sports suits.jpg",
  "couple-suits": "/images/collection1/couple suits.jpg",
  "shoes": "/images/collection2/shoes.jpg",
  "bags": "/images/collection2/Bags.jpg",
  "perfumes": "/images/collection2/perfumes.jpg",
  "accessories": "/images/collection2/Acsessories.jpg",
};

export const NEUTRAL_CATEGORY_PLACEHOLDER = "/images/category-placeholder.svg";

/**
 * Resolves the display image URL for a category following strict Phase 6.2 priority:
 * 1. categories.image_url when a valid URL exists.
 * 2. Existing curated static image mapping for legacy categories without an uploaded image.
 * 3. Neutral, generic category placeholder if neither is available.
 *
 * Never uses Black Abayas as universal fallback for newly created categories.
 * Never uses unrelated product images.
 */
export function resolveCategoryImage(category?: {
  slug?: string | null;
  image_url?: string | null;
} | null): string {
  if (!category) return NEUTRAL_CATEGORY_PLACEHOLDER;

  // 1. Highest Priority: Database image_url
  if (
    category.image_url &&
    typeof category.image_url === "string" &&
    category.image_url.trim().length > 0
  ) {
    return category.image_url.trim();
  }

  // 2. Secondary Priority: Curated static editorial photo for legacy seed categories
  if (category.slug && LEGACY_CATEGORY_IMAGES[category.slug]) {
    return LEGACY_CATEGORY_IMAGES[category.slug];
  }

  // 3. Fallback: Neutral, generic luxury category placeholder
  return NEUTRAL_CATEGORY_PLACEHOLDER;
}


