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

