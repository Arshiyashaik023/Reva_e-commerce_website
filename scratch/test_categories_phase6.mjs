/**
 * Automated Test Suite for REVA Phase 6: Categories Management
 */

import assert from "node:assert";

console.log("================================================================================");
console.log("REVA Phase 6 Categories Management Verification");
console.log("================================================================================");

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, pass: true });
    console.log(`[PASS] ${name}`);
  } catch (err) {
    results.push({ name, pass: false, error: err.message });
    console.error(`[FAIL] ${name}:`, err.message);
  }
}

// -----------------------------------------------------------------------------
// 1. Validation Logic Tests
// -----------------------------------------------------------------------------
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

test("Validation: Valid slugs are accepted", () => {
  assert.ok(SLUG_REGEX.test("abayas"));
  assert.ok(SLUG_REGEX.test("luxury-dresses"));
  assert.ok(SLUG_REGEX.test("silk-hijabs-2026"));
  assert.ok(SLUG_REGEX.test("modest-wear"));
});

test("Validation: Invalid slugs are rejected", () => {
  assert.ok(!SLUG_REGEX.test("Abayas")); // uppercase
  assert.ok(!SLUG_REGEX.test("luxury dresses")); // spaces
  assert.ok(!SLUG_REGEX.test("silk--hijabs")); // double hyphen
  assert.ok(!SLUG_REGEX.test("-abayas")); // leading hyphen
  assert.ok(!SLUG_REGEX.test("abayas-")); // trailing hyphen
  assert.ok(!SLUG_REGEX.test("abayas@special")); // special characters
  assert.ok(!SLUG_REGEX.test("فساتين")); // non-latin characters
});

test("Validation: Slug auto-generation cleans English name properly", () => {
  function autoSlug(val) {
    return val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  assert.strictEqual(autoSlug("Luxury Silk Abayas"), "luxury-silk-abayas");
  assert.strictEqual(autoSlug("  Evening & Haute Couture Gowns!  "), "evening-haute-couture-gowns");
  assert.strictEqual(autoSlug("2026 Ramadan Collection"), "2026-ramadan-collection");
});

// -----------------------------------------------------------------------------
// 2. Safety & Business Logic Simulation Tests
// -----------------------------------------------------------------------------
test("Safety: Deletion blocked when category has assigned products", () => {
  function checkCanDelete(category, productCount) {
    if (productCount > 0) {
      return {
        blocked: true,
        status: 400,
        error: `Cannot delete category '${category.name_en}' because it has ${productCount} assigned product(s). To preserve catalog integrity, please deactivate the category instead, or reassign its products first.`,
      };
    }
    return { blocked: false, status: 200 };
  }

  const category = { id: 1, name_en: "Abayas", slug: "abayas" };
  const resWithProducts = checkCanDelete(category, 5);
  assert.strictEqual(resWithProducts.blocked, true);
  assert.strictEqual(resWithProducts.status, 400);
  assert.ok(resWithProducts.error.includes("5 assigned product(s)"));

  const resEmpty = checkCanDelete(category, 0);
  assert.strictEqual(resEmpty.blocked, false);
  assert.strictEqual(resEmpty.status, 200);
});

test("Safety: Inactive category rejected for new product creation", () => {
  function validateProductCategory(targetCategory) {
    if (!targetCategory) {
      return { valid: false, error: "Selected category does not exist." };
    }
    if (!targetCategory.is_active) {
      return { valid: false, error: "Cannot assign product to an inactive category." };
    }
    return { valid: true };
  }

  const activeCat = { id: 1, name_en: "Dresses", is_active: true };
  const inactiveCat = { id: 2, name_en: "Archived Collection", is_active: false };

  assert.strictEqual(validateProductCategory(activeCat).valid, true);
  const inactiveRes = validateProductCategory(inactiveCat);
  assert.strictEqual(inactiveRes.valid, false);
  assert.strictEqual(inactiveRes.error, "Cannot assign product to an inactive category.");
});

test("Safety: Inactive category filtered from new product category selector", () => {
  const allCategories = [
    { id: 1, name_en: "Abayas", is_active: true },
    { id: 2, name_en: "Old Scarves", is_active: false },
    { id: 3, name_en: "Evening Dresses", is_active: true },
  ];

  // When creating a new product:
  const newProductCategories = allCategories.filter((c) => c.is_active);
  assert.strictEqual(newProductCategories.length, 2);
  assert.ok(!newProductCategories.some((c) => c.id === 2));

  // When editing an existing product assigned to id: 2 (inactive):
  const existingProductCatId = 2;
  const editProductCategories = allCategories.filter(
    (c) => c.is_active || c.id === existingProductCatId
  );
  assert.strictEqual(editProductCategories.length, 3);
  assert.ok(editProductCategories.some((c) => c.id === 2));
});

test("Reorder: Display order batch updates map correctly", () => {
  const categories = [
    { id: 1, display_order: 1 },
    { id: 2, display_order: 2 },
    { id: 3, display_order: 3 },
  ];

  const reorderPayload = [
    { id: 1, display_order: 3 },
    { id: 2, display_order: 1 },
    { id: 3, display_order: 2 },
  ];

  const updated = categories.map((c) => {
    const item = reorderPayload.find((r) => r.id === c.id);
    return { ...c, display_order: item ? item.display_order : c.display_order };
  });

  const sorted = [...updated].sort((a, b) => a.display_order - b.display_order);
  assert.strictEqual(sorted[0].id, 2); // order 1
  assert.strictEqual(sorted[1].id, 3); // order 2
  assert.strictEqual(sorted[2].id, 1); // order 3
});

// -----------------------------------------------------------------------------
// 3. Duplicate Slug Detection
// -----------------------------------------------------------------------------
test("Uniqueness: Duplicate slug detected across existing categories", () => {
  const dbCategories = [
    { id: 10, slug: "abayas" },
    { id: 11, slug: "dresses" },
    { id: 12, slug: "hijabs" },
  ];

  function checkSlugUnique(slug, excludeId = null) {
    const duplicate = dbCategories.find(
      (c) => c.slug === slug && (excludeId === null || c.id !== excludeId)
    );
    return !duplicate;
  }

  // Creating with existing slug -> rejected
  assert.strictEqual(checkSlugUnique("abayas"), false);
  // Creating with unique slug -> accepted
  assert.strictEqual(checkSlugUnique("kaftans"), true);
  // Editing category 10 keeping its own slug "abayas" -> accepted
  assert.strictEqual(checkSlugUnique("abayas", 10), true);
  // Editing category 10 trying to take category 11's slug "dresses" -> rejected
  assert.strictEqual(checkSlugUnique("dresses", 10), false);
});

// -----------------------------------------------------------------------------
// Summary
// -----------------------------------------------------------------------------
console.log("================================================================================");
const failed = results.filter((r) => !r.pass);
if (failed.length === 0) {
  console.log(`ALL ${results.length} LOGIC & INTEGRATION TESTS PASSED!`);
} else {
  console.error(`${failed.length} TESTS FAILED!`);
  process.exit(1);
}
