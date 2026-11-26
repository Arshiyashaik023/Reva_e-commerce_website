/**
 * Comprehensive Test Suite for REVA Phase 5.1 Promotional Pricing Date Fix
 */

const { calculateProductDiscount, parseCampaignBoundary, isDiscountCurrentlyActive } = require('../src/lib/discountUtils');

// Fix simulated reference time "now" to 2026-11-26T12:00:00Z (midday on Nov 26, 2026)
const simulatedNow = new Date("2026-11-26T12:00:00Z");

const BASE_PRICE = 2000;
const DISCOUNT_PRICE = 1500; // 25% OFF

const results = [];

function assert(caseNum, description, condition, details) {
  results.push({
    caseNum,
    description,
    pass: Boolean(condition),
    details: details || "",
  });
}

// ------------------------------------------------------------------------
// CASE 1: discount_active = true, end date yesterday -> regular price (hasDiscount: false)
// ------------------------------------------------------------------------
{
  const productDateOnly = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_end_at: "2026-11-25", // Yesterday
  };
  const res1 = calculateProductDiscount(productDateOnly, simulatedNow);
  assert(
    "Case 1a",
    "discount_active=true, end date yesterday (date-only '2026-11-25') -> regular price",
    res1.hasDiscount === false && res1.effectivePrice === BASE_PRICE && res1.discountPercentage === 0,
    `effectivePrice: ${res1.effectivePrice}, hasDiscount: ${res1.hasDiscount}`
  );

  const productIsoMidnight = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_end_at: "2026-11-25T00:00:00.000Z", // Yesterday midnight ISO
  };
  const res1b = calculateProductDiscount(productIsoMidnight, simulatedNow);
  assert(
    "Case 1b",
    "discount_active=true, end date yesterday (ISO midnight '2026-11-25T00:00:00.000Z') -> regular price",
    res1b.hasDiscount === false && res1b.effectivePrice === BASE_PRICE && res1b.discountPercentage === 0,
    `effectivePrice: ${res1b.effectivePrice}, hasDiscount: ${res1b.hasDiscount}`
  );

  const productExplicitYesterday = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_end_at: "2026-11-25T23:59:59.999Z", // Yesterday end of day
  };
  const res1c = calculateProductDiscount(productExplicitYesterday, simulatedNow);
  assert(
    "Case 1c",
    "discount_active=true, end date yesterday (end-of-day '2026-11-25T23:59:59.999Z') -> regular price",
    res1c.hasDiscount === false && res1c.effectivePrice === BASE_PRICE && res1c.discountPercentage === 0,
    `effectivePrice: ${res1c.effectivePrice}, hasDiscount: ${res1c.hasDiscount}`
  );
}

// ------------------------------------------------------------------------
// CASE 2: discount_active = true, end date tomorrow -> discounted price (hasDiscount: true)
// ------------------------------------------------------------------------
{
  const productTomorrow = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_end_at: "2026-11-27", // Tomorrow
  };
  const res2 = calculateProductDiscount(productTomorrow, simulatedNow);
  assert(
    "Case 2a",
    "discount_active=true, end date tomorrow (date-only '2026-11-27') -> discounted price",
    res2.hasDiscount === true && res2.effectivePrice === DISCOUNT_PRICE && res2.discountPercentage === 25,
    `effectivePrice: ${res2.effectivePrice}, hasDiscount: ${res2.hasDiscount}, %: ${res2.discountPercentage}`
  );

  const productTomorrowIso = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_end_at: "2026-11-27T00:00:00.000Z", // Tomorrow ISO
  };
  const res2b = calculateProductDiscount(productTomorrowIso, simulatedNow);
  assert(
    "Case 2b",
    "discount_active=true, end date tomorrow (ISO midnight) -> discounted price",
    res2b.hasDiscount === true && res2b.effectivePrice === DISCOUNT_PRICE && res2b.discountPercentage === 25,
    `effectivePrice: ${res2b.effectivePrice}, hasDiscount: ${res2b.hasDiscount}`
  );
}

// ------------------------------------------------------------------------
// CASE 3: discount_active = true, start date tomorrow -> regular price (hasDiscount: false)
// ------------------------------------------------------------------------
{
  const productStartTomorrow = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_start_at: "2026-11-27", // Tomorrow
    discount_end_at: "2026-11-30",
  };
  const res3 = calculateProductDiscount(productStartTomorrow, simulatedNow);
  assert(
    "Case 3a",
    "discount_active=true, start date tomorrow ('2026-11-27') -> regular price",
    res3.hasDiscount === false && res3.effectivePrice === BASE_PRICE && res3.discountPercentage === 0,
    `effectivePrice: ${res3.effectivePrice}, hasDiscount: ${res3.hasDiscount}`
  );

  const productStartTomorrowIso = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_start_at: "2026-11-27T00:00:00.000Z",
    discount_end_at: "2026-11-30T00:00:00.000Z",
  };
  const res3b = calculateProductDiscount(productStartTomorrowIso, simulatedNow);
  assert(
    "Case 3b",
    "discount_active=true, start date tomorrow (ISO midnight) -> regular price",
    res3b.hasDiscount === false && res3b.effectivePrice === BASE_PRICE && res3b.discountPercentage === 0,
    `effectivePrice: ${res3b.effectivePrice}, hasDiscount: ${res3b.hasDiscount}`
  );
}

// ------------------------------------------------------------------------
// CASE 4: discount_active = true, no dates -> discounted price (hasDiscount: true)
// ------------------------------------------------------------------------
{
  const productNoDates = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_start_at: null,
    discount_end_at: null,
  };
  const res4 = calculateProductDiscount(productNoDates, simulatedNow);
  assert(
    "Case 4",
    "discount_active=true, no start/end dates -> discounted price remains valid indefinitely",
    res4.hasDiscount === true && res4.effectivePrice === DISCOUNT_PRICE && res4.discountPercentage === 25,
    `effectivePrice: ${res4.effectivePrice}, hasDiscount: ${res4.hasDiscount}, %: ${res4.discountPercentage}`
  );
}

// ------------------------------------------------------------------------
// CASE 5: discount_active = false, dates still valid -> regular price (hasDiscount: false)
// ------------------------------------------------------------------------
{
  const productInactive = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: false,
    discount_start_at: "2026-11-20",
    discount_end_at: "2026-11-30",
  };
  const res5 = calculateProductDiscount(productInactive, simulatedNow);
  assert(
    "Case 5",
    "discount_active=false, dates valid -> regular price (discount_active toggle takes absolute precedence)",
    res5.hasDiscount === false && res5.effectivePrice === BASE_PRICE && res5.discountPercentage === 0,
    `effectivePrice: ${res5.effectivePrice}, hasDiscount: ${res5.hasDiscount}`
  );
}

// ------------------------------------------------------------------------
// CASE 6: discount_active = true, end date is today -> remains valid through entire day
// ------------------------------------------------------------------------
{
  // Date-only today: "2026-11-26"
  const productTodayDateOnly = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_end_at: "2026-11-26",
  };
  const res6a = calculateProductDiscount(productTodayDateOnly, simulatedNow);
  assert(
    "Case 6a",
    "discount_active=true, end date today (date-only '2026-11-26') at 12:00 -> remains valid (hasDiscount: true)",
    res6a.hasDiscount === true && res6a.effectivePrice === DISCOUNT_PRICE && res6a.discountPercentage === 25,
    `effectivePrice: ${res6a.effectivePrice}, hasDiscount: ${res6a.hasDiscount}`
  );

  // Midnight ISO today: "2026-11-26T00:00:00.000Z"
  const productTodayIsoMidnight = {
    price: BASE_PRICE,
    discount_price: DISCOUNT_PRICE,
    discount_active: true,
    discount_end_at: "2026-11-26T00:00:00.000Z",
  };
  const res6b = calculateProductDiscount(productTodayIsoMidnight, simulatedNow);
  assert(
    "Case 6b",
    "discount_active=true, end date today (ISO midnight '2026-11-26T00:00:00.000Z') at 12:00 -> remains valid (hasDiscount: true)",
    res6b.hasDiscount === true && res6b.effectivePrice === DISCOUNT_PRICE && res6b.discountPercentage === 25,
    `effectivePrice: ${res6b.effectivePrice}, hasDiscount: ${res6b.hasDiscount}`
  );

  // Near end of day: 23:58:00 on Nov 26
  const lateTonight = new Date("2026-11-26T23:58:00Z");
  const res6c = calculateProductDiscount(productTodayDateOnly, lateTonight);
  assert(
    "Case 6c",
    "discount_active=true, end date today ('2026-11-26') at 23:58:00 -> remains valid",
    res6c.hasDiscount === true && res6c.effectivePrice === DISCOUNT_PRICE,
    `effectivePrice: ${res6c.effectivePrice}, hasDiscount: ${res6c.hasDiscount}`
  );

  // Just after midnight next day: 00:00:01 on Nov 27
  const afterMidnight = new Date("2026-11-27T00:00:01Z");
  const res6d = calculateProductDiscount(productTodayDateOnly, afterMidnight);
  assert(
    "Case 6d",
    "discount_active=true, end date was Nov 26, evaluated on Nov 27 at 00:00:01 -> EXPIRED",
    res6d.hasDiscount === false && res6d.effectivePrice === BASE_PRICE,
    `effectivePrice: ${res6d.effectivePrice}, hasDiscount: ${res6d.hasDiscount}`
  );
}

// ------------------------------------------------------------------------
// CASE 7: Admin preview, admin table, and storefront consistency
// ------------------------------------------------------------------------
{
  const expiredProduct = {
    id: 101,
    name_en: "Classic Abaya",
    price: 3000,
    discount_price: 2400,
    discount_active: true,
    discount_label: "Weekend Flash Sale",
    discount_start_at: "2026-11-20",
    discount_end_at: "2026-11-25", // Yesterday
  };

  // Both Storefront and Admin now evaluate calculateProductDiscount:
  const storefrontDiscount = calculateProductDiscount(expiredProduct, simulatedNow);
  const adminTableDiscount = calculateProductDiscount(expiredProduct, simulatedNow);

  assert(
    "Case 7a",
    "Storefront and Admin table are 100% consistent on expired product (both show regular price)",
    storefrontDiscount.hasDiscount === false &&
    adminTableDiscount.hasDiscount === false &&
    storefrontDiscount.effectivePrice === 3000 &&
    adminTableDiscount.effectivePrice === 3000,
    `Storefront: ${storefrontDiscount.effectivePrice}, Admin: ${adminTableDiscount.effectivePrice}`
  );

  const activeProduct = {
    id: 102,
    name_en: "Silk Evening Dress",
    price: 4000,
    discount_price: 2800,
    discount_active: true,
    discount_label: "Special Offer",
    discount_start_at: "2026-11-26",
    discount_end_at: "2026-11-30",
  };

  const storefrontActive = calculateProductDiscount(activeProduct, simulatedNow);
  const adminTableActive = calculateProductDiscount(activeProduct, simulatedNow);

  assert(
    "Case 7b",
    "Storefront and Admin table are 100% consistent on active product (both show 2800 & 30% OFF)",
    storefrontActive.hasDiscount === true &&
    adminTableActive.hasDiscount === true &&
    storefrontActive.effectivePrice === 2800 &&
    adminTableActive.effectivePrice === 2800 &&
    storefrontActive.discountPercentage === 30 &&
    adminTableActive.discountPercentage === 30,
    `Storefront: ${storefrontActive.effectivePrice} (${storefrontActive.discountPercentage}%), Admin: ${adminTableActive.effectivePrice} (${adminTableActive.discountPercentage}%)`
  );
}

// ------------------------------------------------------------------------
// Output Results
// ------------------------------------------------------------------------
console.log("================================================================================");
console.log("REVA Phase 5.1 Promotional Pricing Date Verification Results");
console.log("================================================================================");
let allPassed = true;
results.forEach((r) => {
  const status = r.pass ? "PASS" : "FAIL";
  if (!r.pass) allPassed = false;
  console.log(`[${status}] [${r.caseNum}] ${r.description}`);
  if (r.details) {
    console.log(`       Details: ${r.details}`);
  }
});
console.log("================================================================================");

if (allPassed) {
  console.log(`ALL ${results.length} TEST CASES PASSED SUCCESSFULLY!`);
  process.exit(0);
} else {
  console.error("SOME TEST CASES FAILED!");
  process.exit(1);
}
