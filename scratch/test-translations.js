const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split(/\r?\n/).forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) {
    env[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
  }
});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const ARABIC_SCRIPT_REGEX = /[\u0600-\u06FF]/;

function formatSlugToTitle(slug) {
  if (!slug) return "Category";
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function containsArabicScript(text) {
  if (!text) return false;
  return ARABIC_SCRIPT_REGEX.test(text);
}

function getCategoryDisplayName(category, languageCode = "en", fallbackSlug) {
  if (!category) {
    return formatSlugToTitle(fallbackSlug);
  }

  const rawEn = (category.name_en || "").trim();
  let rawTr = (category.name_tr || "").trim();
  let rawAr = (category.name_ar || "").trim();

  // Inversion guard
  if (containsArabicScript(rawTr) && !containsArabicScript(rawAr) && rawAr.length > 0) {
    const temp = rawTr;
    rawTr = rawAr;
    rawAr = temp;
  }

  const lang = (languageCode || "en").toLowerCase();

  if (lang === "tr") {
    if (rawTr) return rawTr;
    if (rawEn) return rawEn;
    if (rawAr) return rawAr;
  } else if (lang === "ar") {
    if (rawAr) return rawAr;
    if (rawEn) return rawEn;
    if (rawTr) return rawTr;
  } else {
    if (rawEn) return rawEn;
    if (rawTr) return rawTr;
    if (rawAr) return rawAr;
  }

  const slugFallback = category.slug || fallbackSlug;
  return formatSlugToTitle(slugFallback);
}

async function runTests() {
  console.log("=== 1. LIVE SUPABASE CATEGORY DATA VERIFICATION ===");
  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name_en, name_tr, name_ar, slug")
    .eq("is_active", true)
    .order("id", { ascending: true });

  if (error) {
    console.error("Fetch error:", error);
    process.exit(1);
  }

  const testSlugs = ["black-abayas", "bride-abayas", "colorful-abayas", "shoes", "bags"];

  console.log("\nTesting specific required categories across EN, TR, and AR:");
  for (const slug of testSlugs) {
    const cat = categories.find((c) => c.slug === slug);
    if (!cat) {
      console.error(`Category ${slug} not found!`);
      continue;
    }
    const en = getCategoryDisplayName(cat, "en", cat.slug);
    const tr = getCategoryDisplayName(cat, "tr", cat.slug);
    const ar = getCategoryDisplayName(cat, "ar", cat.slug);

    console.log(`\nCategory: [${cat.slug}]`);
    console.log(`  EN: "${en}" (Expected English)`);
    console.log(`  TR: "${tr}" (Expected Turkish)`);
    console.log(`  AR: "${ar}" (Expected Arabic)`);

    // Validations
    if (containsArabicScript(tr)) {
      throw new Error(`FAIL: Turkish display contains Arabic script for ${cat.slug}: ${tr}`);
    }
    if (!containsArabicScript(ar)) {
      throw new Error(`FAIL: Arabic display lacks Arabic script for ${cat.slug}: ${ar}`);
    }
  }

  console.log("\n=== 2. UNIT TESTS FOR FALLBACK HANDLING ===");

  // Test Case 1: Turkish missing -> fallback to English
  const tc1 = { name_en: "Black Abayas", name_tr: "", name_ar: "عبايات سوداء", slug: "black-abayas" };
  const resTc1 = getCategoryDisplayName(tc1, "tr", tc1.slug);
  console.log(`TC1 (TR missing): expected 'Black Abayas' -> got '${resTc1}'`);
  if (resTc1 !== "Black Abayas") throw new Error("TC1 failed");

  // Test Case 2: Arabic missing -> fallback to English
  const tc2 = { name_en: "Black Abayas", name_tr: "Siyah Abayalar", name_ar: "", slug: "black-abayas" };
  const resTc2 = getCategoryDisplayName(tc2, "ar", tc2.slug);
  console.log(`TC2 (AR missing): expected 'Black Abayas' -> got '${resTc2}'`);
  if (resTc2 !== "Black Abayas") throw new Error("TC2 failed");

  // Test Case 3: TR and EN missing -> fallback to AR (only available)
  const tc3 = { name_en: "", name_tr: "", name_ar: "عبايات سوداء", slug: "black-abayas" };
  const resTc3 = getCategoryDisplayName(tc3, "tr", tc3.slug);
  console.log(`TC3 (TR & EN missing): expected 'عبايات سوداء' -> got '${resTc3}'`);
  if (resTc3 !== "عبايات سوداء") throw new Error("TC3 failed");

  // Test Case 4: AR and EN missing -> fallback to TR (only available)
  const tc4 = { name_en: "", name_tr: "Siyah Abayalar", name_ar: "", slug: "black-abayas" };
  const resTc4 = getCategoryDisplayName(tc4, "ar", tc4.slug);
  console.log(`TC4 (AR & EN missing): expected 'Siyah Abayalar' -> got '${resTc4}'`);
  if (resTc4 !== "Siyah Abayalar") throw new Error("TC4 failed");

  // Test Case 5: All names missing -> fallback to formatted slug
  const tc5 = { name_en: "", name_tr: "", name_ar: "", slug: "black-abayas" };
  const resTc5 = getCategoryDisplayName(tc5, "tr", tc5.slug);
  console.log(`TC5 (All missing): expected 'Black Abayas' -> got '${resTc5}'`);
  if (resTc5 !== "Black Abayas") throw new Error("TC5 failed");

  // Test Case 6: Category null -> fallback to slug
  const resTc6 = getCategoryDisplayName(null, "tr", "summer-abayas");
  console.log(`TC6 (Null category): expected 'Summer Abayas' -> got '${resTc6}'`);
  if (resTc6 !== "Summer Abayas") throw new Error("TC6 failed");

  // Test Case 7: Dual-layer inversion guard test
  // If an uncorrected record has TR=Arabic and AR=Turkish:
  const tc7 = { name_en: "Black Abayas", name_tr: "عبايات سوداء", name_ar: "Siyah Abayalar", slug: "black-abayas" };
  const resTc7Tr = getCategoryDisplayName(tc7, "tr", tc7.slug);
  const resTc7Ar = getCategoryDisplayName(tc7, "ar", tc7.slug);
  console.log(`TC7 Inversion Guard (TR): expected 'Siyah Abayalar' -> got '${resTc7Tr}'`);
  console.log(`TC7 Inversion Guard (AR): expected 'عبايات سوداء' -> got '${resTc7Ar}'`);
  if (resTc7Tr !== "Siyah Abayalar" || resTc7Ar !== "عبايات سوداء") throw new Error("TC7 failed");

  console.log("\nALL TESTS PASSED SUCCESSFULLY!");
}

runTests();

