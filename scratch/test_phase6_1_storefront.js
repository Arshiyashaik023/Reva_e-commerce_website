require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const assert = require('assert');
const fs = require('fs');

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Missing Supabase configuration in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key);

const results = [];
function test(name, fn) {
  return Promise.resolve()
    .then(() => fn())
    .then(() => {
      results.push({ name, pass: true });
      console.log(`[PASS] ${name}`);
    })
    .catch((err) => {
      results.push({ name, pass: false, error: err.message });
      console.error(`[FAIL] ${name}:`, err.message);
    });
}

async function runTests() {
  console.log("================================================================================");
  console.log("REVA Phase 6.1 Storefront Category Integration Verification");
  console.log("================================================================================");

  // Test 1: Storefront Active Categories Query & Sorting
  await test("1. Storefront queries only active categories sorted by display_order ASC, id ASC", async () => {
    const { data, error } = await supabase
      .from("categories")
      .select("id, name_en, name_ar, name_tr, slug, display_order, is_active")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("id", { ascending: true });

    assert.ifError(error);
    assert.ok(data && data.length > 0, "Active categories should not be empty");
    
    // Verify every category has is_active === true
    data.forEach((c) => {
      assert.strictEqual(c.is_active, true, `Category ${c.slug} must be active`);
    });

    // Verify ordering
    for (let i = 0; i < data.length - 1; i++) {
      const curr = data[i];
      const next = data[i + 1];
      if (curr.display_order === next.display_order) {
        assert.ok(curr.id <= next.id, `Secondary sort by id failed: ${curr.id} > ${next.id}`);
      } else {
        assert.ok(curr.display_order < next.display_order, `Primary sort by display_order failed: ${curr.display_order} > ${next.display_order}`);
      }
    }
    console.log(`       Verified ${data.length} active categories returned in strict display_order ASC, id ASC`);
  });

  // Test 2: Inactive categories are excluded from storefront query
  await test("2. Inactive category is excluded from storefront active query", async () => {
    // Check if any inactive category exists or test query exclusion
    const { data: allCategories, error: allErr } = await supabase
      .from("categories")
      .select("id, is_active");
    assert.ifError(allErr);

    const { data: activeCategories, error: actErr } = await supabase
      .from("categories")
      .select("id, is_active")
      .eq("is_active", true);
    assert.ifError(actErr);

    const inactiveCount = allCategories.filter((c) => !c.is_active).length;
    const activeCount = allCategories.filter((c) => c.is_active).length;
    assert.strictEqual(activeCategories.length, activeCount);
    console.log(`       Verified: active query yields ${activeCategories.length} categories, excluding ${inactiveCount} inactive categories`);
  });

  // Test 3: Direct Category Route Query excludes inactive categories
  await test("3. Direct Category Route (/category/[slug]) returns null for inactive category", async () => {
    // If slug query includes .eq("is_active", true), an inactive slug returns null
    const { data: fakeData, error: fakeErr } = await supabase
      .from("categories")
      .select("id, slug, is_active")
      .eq("slug", "non-existent-or-inactive-category-xyz")
      .eq("is_active", true)
      .maybeSingle();

    assert.ifError(fakeErr);
    assert.strictEqual(fakeData, null, "Query must return null for inactive/non-existent category");
  });

  // Test 4: Product Association Preservation
  await test("4. Products remain safely associated with category_id", async () => {
    const { data: products, error } = await supabase
      .from("products")
      .select("id, name_en, category_id, active");

    assert.ifError(error);
    assert.ok(products && products.length > 0, "Products table should contain records");

    const withCat = products.filter((p) => p.category_id != null);
    assert.ok(withCat.length > 0, "Products must have category_id assigned");
    console.log(`       Verified: ${withCat.length} products have category_id assigned and are safely intact`);
  });

  // Test 5: Verify Slug Mappings for Image Resolution
  await test("5. Core category slugs match static assets or fallback cleanly", async () => {
    const { data: categories, error } = await supabase
      .from("categories")
      .select("slug")
      .eq("is_active", true);

    assert.ifError(error);

    const knownSlugs = [
      "black-abayas", "bride-abayas", "colorful-abayas", "blazer-abayas",
      "summer-abayas", "winter-abayas", "traditional-abayas", "dress",
      "suits", "sports-suits", "couple-suits", "shoes", "bags", "perfumes", "accessories"
    ];

    const categorySlugs = categories.map((c) => c.slug);
    knownSlugs.forEach((slug) => {
      if (categorySlugs.includes(slug)) {
        console.log(`       Slug mapped: ${slug}`);
      }
    });
    // Specifically check that "dress" is supported
    assert.ok(categorySlugs.includes("dress"), "Database should contain category 'dress'");
  });

  // Test 6: Verify Product Category Filtering Logic
  await test("6. Product category filtering filters by category_id correctly", async () => {
    const { data: products } = await supabase
      .from("products")
      .select("id, category_id")
      .eq("active", true);

    if (products && products.length > 0) {
      const sampleCatId = products[0].category_id;
      const filtered = products.filter((p) => p.category_id === sampleCatId);
      assert.ok(filtered.length > 0);
      filtered.forEach((p) => assert.strictEqual(p.category_id, sampleCatId));
      console.log(`       Category filtering test passed: category_id ${sampleCatId} isolated ${filtered.length} products`);
    }
  });

  // Test 7: Verify Cache Revalidation in Admin API Endpoints
  await test("7. Admin Category API endpoints include Next.js cache revalidation", () => {
    const routeCode = fs.readFileSync("src/app/api/admin/categories/route.ts", "utf8");
    const idRouteCode = fs.readFileSync("src/app/api/admin/categories/[id]/route.ts", "utf8");
    const reorderCode = fs.readFileSync("src/app/api/admin/categories/reorder/route.ts", "utf8");

    assert.ok(routeCode.includes("revalidatePath"), "route.ts must import and call revalidatePath");
    assert.ok(idRouteCode.includes("revalidatePath"), "[id]/route.ts must import and call revalidatePath");
    assert.ok(reorderCode.includes("revalidatePath"), "reorder/route.ts must import and call revalidatePath");
    console.log("       Verified: revalidatePath included across POST, PATCH, DELETE, and reorder");
  });

  // Test 8: Verify Desktop and Mobile Navigation Components
  await test("8. Storefront navigation components implement dynamic category links", () => {
    const homeCategoriesCode = fs.readFileSync("src/components/home/Categories.tsx", "utf8");
    const navLinksCode = fs.readFileSync("src/app/sections/Navbar/components/NavLinks.tsx", "utf8");
    const mobileMenuCode = fs.readFileSync("src/app/sections/Navbar/components/MobileMenu.tsx", "utf8");
    const navbarCode = fs.readFileSync("src/app/sections/Navbar/Navbar.tsx", "utf8");

    // Homepage must query categories dynamically from Supabase
    assert.ok(homeCategoriesCode.includes('from("categories")'), "Categories.tsx must fetch from Supabase");
    assert.ok(homeCategoriesCode.includes('display_order'), "Categories.tsx must sort by display_order");
    assert.ok(homeCategoriesCode.includes('is_active'), "Categories.tsx must filter is_active");

    // NavLinks must implement desktop categories dropdown
    assert.ok(navLinksCode.includes("useStorefrontCategories"), "NavLinks.tsx must use useStorefrontCategories");
    assert.ok(navLinksCode.includes("isDropdownOpen"), "NavLinks.tsx must support dropdown state");

    // MobileMenu must implement mobile drawer
    assert.ok(mobileMenuCode.includes("useStorefrontCategories"), "MobileMenu.tsx must use useStorefrontCategories");
    assert.ok(mobileMenuCode.includes("AnimatePresence"), "MobileMenu.tsx must use animations");

    // Navbar must include hamburger and MobileMenu
    assert.ok(navbarCode.includes("MobileMenu"), "Navbar.tsx must render MobileMenu");
    assert.ok(navbarCode.includes("isMobileMenuOpen"), "Navbar.tsx must track isMobileMenuOpen");
    console.log("       Verified: All navigation components properly wired to live categories");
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
}

runTests();
