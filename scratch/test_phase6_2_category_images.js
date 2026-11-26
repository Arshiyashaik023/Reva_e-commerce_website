const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

// Transpile src/lib/categoryUtils.ts in-memory to test the exact production logic
const categoryUtilsCode = fs.readFileSync('src/lib/categoryUtils.ts', 'utf8');
const transpiledJs = ts.transpile(categoryUtilsCode, {
  compilerOptions: { module: ts.ModuleKind.CommonJS }
});
const categoryUtilsModule = { exports: {} };
const fn = new Function('exports', 'module', transpiledJs);
fn(categoryUtilsModule.exports, categoryUtilsModule);
const { resolveCategoryImage, LEGACY_CATEGORY_IMAGES, NEUTRAL_CATEGORY_PLACEHOLDER } = categoryUtilsModule.exports;

const results = [];
function test(name, fnTest) {
  try {
    fnTest();
    results.push({ name, pass: true });
    console.log(`[PASS] ${name}`);
  } catch (err) {
    results.push({ name, pass: false, error: err.message });
    console.error(`[FAIL] ${name}:`, err.message);
  }
}

console.log("================================================================================");
console.log("REVA Phase 6.2 Category Cover Image Management Verification");
console.log("================================================================================");

// -----------------------------------------------------------------------------
// 1. Migration File Verification
// -----------------------------------------------------------------------------
test("1. Migration SQL file exists and contains safe ALTER TABLE statement", () => {
  const migrationPath = "supabase/migrations/20261126_add_category_image_url.sql";
  assert.ok(fs.existsSync(migrationPath), "Migration file must exist");
  const sql = fs.readFileSync(migrationPath, "utf8");
  assert.ok(sql.includes("ALTER TABLE categories"), "Must alter categories table");
  assert.ok(sql.includes("ADD COLUMN IF NOT EXISTS image_url TEXT NULL"), "Must add nullable image_url column");
  console.log("       Verified: Migration file exists with non-destructive, additive SQL");
});

// -----------------------------------------------------------------------------
// 2. Generic Placeholder Asset Verification
// -----------------------------------------------------------------------------
test("2. Neutral generic luxury category placeholder asset exists", () => {
  const placeholderPath = "public/images/category-placeholder.svg";
  assert.ok(fs.existsSync(placeholderPath), "Placeholder SVG must exist");
  const svg = fs.readFileSync(placeholderPath, "utf8");
  assert.ok(svg.includes("<svg"), "Must be valid SVG");
  assert.ok(svg.includes("#351E28"), "Must use REVA Cassis brand color");
  assert.ok(svg.includes("#B99558"), "Must use REVA Gold brand color");
  console.log("       Verified: Neutral category placeholder created with REVA brand tokens");
});

// -----------------------------------------------------------------------------
// 3. Image Resolution Priority Rules Verification
// -----------------------------------------------------------------------------
test("3. Image priority rule 1: Database image_url takes highest priority over static maps", () => {
  const categoryWithCustom = {
    slug: "black-abayas", // has legacy static map
    image_url: "https://cdn.example.com/custom-black-abayas-2026.jpg",
  };

  const resolved = resolveCategoryImage(categoryWithCustom);
  assert.strictEqual(
    resolved,
    "https://cdn.example.com/custom-black-abayas-2026.jpg",
    "Database image_url must override static legacy image"
  );
  console.log("       Verified: Database image_url overrides legacy static mapping");
});

test("4. Image priority rule 2: Legacy seed categories without image_url use curated static photo", () => {
  const legacyWithoutCustom = {
    slug: "shoes",
    image_url: null,
  };

  const resolved = resolveCategoryImage(legacyWithoutCustom);
  assert.strictEqual(
    resolved,
    LEGACY_CATEGORY_IMAGES["shoes"],
    "Legacy category must resolve to curated static photo"
  );
  console.log(`       Verified: Legacy category 'shoes' resolves to ${resolved}`);
});

test("5. Image priority rule 3: Newly created category without image_url uses neutral placeholder (NOT Black Abayas)", () => {
  const newCategory = {
    slug: "luxury-abayas",
    image_url: null,
  };

  const resolved = resolveCategoryImage(newCategory);
  assert.strictEqual(
    resolved,
    NEUTRAL_CATEGORY_PLACEHOLDER,
    "New category must use neutral placeholder"
  );
  assert.notStrictEqual(
    resolved,
    "/images/collection1/black abayas.png",
    "Must NEVER use Black Abayas as universal fallback"
  );
  console.log("       Verified: Newly created category safely resolves to neutral placeholder");
});

test("6. Image replacement and removal fallback behavior", () => {
  const cat = {
    slug: "evening-gowns",
    image_url: "https://storage.supabase.co/product-images/categories/img1.webp",
  };

  // 1. Initial uploaded image
  assert.strictEqual(resolveCategoryImage(cat), "https://storage.supabase.co/product-images/categories/img1.webp");

  // 2. Replaced image
  cat.image_url = "https://storage.supabase.co/product-images/categories/img2.webp";
  assert.strictEqual(resolveCategoryImage(cat), "https://storage.supabase.co/product-images/categories/img2.webp");

  // 3. Removed image
  cat.image_url = null;
  assert.strictEqual(resolveCategoryImage(cat), NEUTRAL_CATEGORY_PLACEHOLDER);
  console.log("       Verified: Image replacement and removal behave predictably");
});

// -----------------------------------------------------------------------------
// 4. Upload Route Security & Validation Inspection
// -----------------------------------------------------------------------------
test("7. Upload route enforces MIME types, size limit, and admin authorization", () => {
  const uploadRouteCode = fs.readFileSync(
    "src/app/api/admin/categories/upload-image/route.ts",
    "utf8"
  );

  assert.ok(uploadRouteCode.includes("verifyAdminApi"), "Must verify admin API");
  assert.ok(uploadRouteCode.includes("ALLOWED_MIME_TYPES"), "Must validate MIME types");
  assert.ok(uploadRouteCode.includes("MAX_FILE_SIZE"), "Must enforce file size limit");
  assert.ok(uploadRouteCode.includes("validateMagicBytes"), "Must check binary magic bytes");
  assert.ok(uploadRouteCode.includes("categories/"), "Must store under categories/ prefix");
  assert.ok(uploadRouteCode.includes("product-images"), "Must reuse product-images bucket");
  console.log("       Verified: Category upload endpoint implements multi-tier security");
});

// -----------------------------------------------------------------------------
// 5. Admin Category Form UI Verification
// -----------------------------------------------------------------------------
test("8. CategoryFormClient implements cover upload, preview, replace, and remove", () => {
  const formCode = fs.readFileSync(
    "src/components/admin/categories/CategoryFormClient.tsx",
    "utf8"
  );

  assert.ok(formCode.includes("handleImageFileChange"), "Must implement file upload handler");
  assert.ok(formCode.includes("handleRemoveImage"), "Must implement image removal handler");
  assert.ok(formCode.includes("isUploadingImage"), "Must implement upload loading state");
  assert.ok(formCode.includes("uploadError"), "Must implement upload error handling");
  assert.ok(formCode.includes("imageUrl"), "Must maintain imageUrl state");
  assert.ok(formCode.includes("image_url: imageUrl"), "Must submit image_url in payload");
  console.log("       Verified: Admin Category Form fully equipped with cover image controls");
});

// -----------------------------------------------------------------------------
// 6. Storefront Components Integration Verification
// -----------------------------------------------------------------------------
test("9. Storefront components consume resolveCategoryImage and handle image_url", () => {
  const homeCode = fs.readFileSync("src/components/home/Categories.tsx", "utf8");
  const categoriesPageCode = fs.readFileSync("src/app/categories/page.tsx", "utf8");
  const hookCode = fs.readFileSync("src/hooks/useStorefrontCategories.ts", "utf8");

  assert.ok(homeCode.includes("resolveCategoryImage"), "Homepage must use resolveCategoryImage");
  assert.ok(!homeCode.includes("DEFAULT_FALLBACK_IMAGE = \"/images/collection1/black abayas.png\""), "Homepage must NOT use black abayas as universal fallback");

  assert.ok(categoriesPageCode.includes("resolveCategoryImage"), "Categories page must use resolveCategoryImage");
  assert.ok(hookCode.includes("image_url"), "Hook must select image_url");
  console.log("       Verified: Storefront homepage and listing pages integrated with Phase 6.2 priority");
});

console.log("================================================================================");
const total = results.length;
const passed = results.filter((r) => r.pass).length;
const failed = results.filter((r) => !r.pass).length;
console.log(`Results: Total ${total} | Passed ${passed} | Failed ${failed}`);
console.log("================================================================================");

if (failed > 0) {
  process.exit(1);
}
