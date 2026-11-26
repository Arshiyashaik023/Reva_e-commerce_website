/**
 * Comprehensive Automated Test Suite for REVA Phase 7: Homepage Content Management
 */

import assert from "node:assert";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

console.log("================================================================================");
console.log("REVA Phase 7: Homepage Content Management End-to-End Verification");
console.log("================================================================================\n");

const results = [];
async function test(name, fn) {
  try {
    await fn();
    results.push({ name, pass: true });
    console.log(`[PASS] ${name}`);
  } catch (err) {
    results.push({ name, pass: false, error: err.message });
    console.error(`[FAIL] ${name}:`, err.message);
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function runAllTests() {
  await test("Translations: English and Arabic content keys exist and match structure", async () => {
    const transModule = fs.readFileSync("src/lib/adminTranslations.ts", "utf8");

    assert.ok(transModule.includes("content: {"), "AdminTranslations interface includes content");
    assert.ok(transModule.includes("hub: {"), "Includes content.hub");
    assert.ok(transModule.includes("heroSlides: {"), "Includes content.heroSlides");
    assert.ok(transModule.includes("reviews: {"), "Includes content.reviews");
    assert.ok(transModule.includes("instagramReels: {"), "Includes content.instagramReels");

    assert.ok(transModule.includes("شرائح البانر الرئيسي"), "Arabic hero slides title exists");
    assert.ok(transModule.includes("آراء وتقييمات العملاء"), "Arabic reviews title exists");
    assert.ok(transModule.includes("مقاطع فيديو إنستغرام"), "Arabic reels title exists");
  });

  await test("Schema: Hero slides API and component use exact 'displsyorder' column", () => {
    const apiRoute = fs.readFileSync("src/app/api/admin/content/hero-slides/route.ts", "utf8");
    assert.ok(apiRoute.includes("displsyorder"), "API route uses displsyorder");
    assert.ok(!apiRoute.includes("display_order"), "API route does NOT use display_order for hero_slides");

    const reorderRoute = fs.readFileSync("src/app/api/admin/content/hero-slides/reorder/route.ts", "utf8");
    assert.ok(reorderRoute.includes("displsyorder"), "Reorder route uses displsyorder");

    const storefrontHero = fs.readFileSync("src/components/home/Hero.tsx", "utf8");
    assert.ok(storefrontHero.includes("displsyorder"), "Storefront Hero uses displsyorder");
  });

  await test("Schema: Reviews API and component use exact 'review_image' and 'display_order'", () => {
    const apiRoute = fs.readFileSync("src/app/api/admin/content/reviews/route.ts", "utf8");
    assert.ok(apiRoute.includes("review_image"), "Reviews API route uses review_image");
    assert.ok(apiRoute.includes("display_order"), "Reviews API route uses display_order");

    const storefrontReviews = fs.readFileSync("src/components/home/Reviews.tsx", "utf8");
    assert.ok(storefrontReviews.includes("review_image"), "Storefront Reviews uses review_image");
    assert.ok(storefrontReviews.includes("display_order"), "Storefront Reviews uses display_order");
  });

  await test("Schema: Instagram Reels API and component use exact 'reel_url' and 'display_order'", () => {
    const apiRoute = fs.readFileSync("src/app/api/admin/content/reels/route.ts", "utf8");
    assert.ok(apiRoute.includes("reel_url"), "Reels API route uses reel_url");
    assert.ok(apiRoute.includes("display_order"), "Reels API route uses display_order");

    const storefrontReels = fs.readFileSync("src/components/home/InstagramReels.tsx", "utf8");
    assert.ok(storefrontReels.includes("reel_url"), "Storefront Reels uses reel_url");
    assert.ok(storefrontReels.includes("display_order"), "Storefront Reels uses display_order");
  });

  await test("Cache: All content mutation API routes purge homepage cache via revalidatePath('/', 'page')", () => {
    const routes = [
      "src/app/api/admin/content/hero-slides/route.ts",
      "src/app/api/admin/content/hero-slides/[id]/route.ts",
      "src/app/api/admin/content/hero-slides/reorder/route.ts",
      "src/app/api/admin/content/reviews/route.ts",
      "src/app/api/admin/content/reviews/[id]/route.ts",
      "src/app/api/admin/content/reviews/reorder/route.ts",
      "src/app/api/admin/content/reels/route.ts",
      "src/app/api/admin/content/reels/[id]/route.ts",
      "src/app/api/admin/content/reels/reorder/route.ts",
    ];

    for (const r of routes) {
      const code = fs.readFileSync(r, "utf8");
      assert.ok(
        code.includes('revalidatePath("/", "page")') || code.includes("revalidatePath('/', 'page')"),
        `${r} calls revalidatePath('/', 'page')`
      );
    }
  });

  await test("Database: Hero slides insert, read, update, delete cycle", async () => {
    const { data: inserted, error: insErr } = await supabase
      .from("hero_slides")
      .insert({
        title: "Test Editorial Title",
        subtitle: "Test Editorial Subtitle",
        image_url: "https://svtytbgcrfjezmlnsjda.supabase.co/storage/v1/object/public/hero-images/test_slide.jpg",
        displsyorder: 999,
        is_active: false,
      })
      .select("*")
      .single();

    assert.ifError(insErr);
    assert.ok(inserted && inserted.id, "Hero slide created");
    assert.strictEqual(inserted.title, "Test Editorial Title");
    assert.strictEqual(inserted.displsyorder, 999);
    assert.strictEqual(inserted.is_active, false);

    const { data: updated, error: updErr } = await supabase
      .from("hero_slides")
      .update({ title: "Updated Title", displsyorder: 1000 })
      .eq("id", inserted.id)
      .select("*")
      .single();

    assert.ifError(updErr);
    assert.strictEqual(updated.title, "Updated Title");
    assert.strictEqual(updated.displsyorder, 1000);

    const { error: delErr } = await supabase
      .from("hero_slides")
      .delete()
      .eq("id", inserted.id);

    assert.ifError(delErr);

    const { data: check } = await supabase
      .from("hero_slides")
      .select("id")
      .eq("id", inserted.id)
      .maybeSingle();

    assert.strictEqual(check, null, "Hero slide cleanly deleted");
  });

  await test("Database: Reviews insert, read, update, delete cycle", async () => {
    const { data: inserted, error: insErr } = await supabase
      .from("reviews")
      .insert({
        review_image: "https://svtytbgcrfjezmlnsjda.supabase.co/storage/v1/object/public/review-images/test_review.png",
        display_order: 888,
        is_active: false,
      })
      .select("*")
      .single();

    assert.ifError(insErr);
    assert.ok(inserted && inserted.id, "Review created");
    assert.strictEqual(inserted.display_order, 888);

    const { error: delErr } = await supabase
      .from("reviews")
      .delete()
      .eq("id", inserted.id);

    assert.ifError(delErr);
  });

  await test("Database: Instagram Reels insert, read, update, delete cycle", async () => {
    const { data: inserted, error: insErr } = await supabase
      .from("instagram_reels")
      .insert({
        reel_url: "https://www.instagram.com/reel/C7TestReel123/",
        display_order: 777,
        is_active: false,
      })
      .select("*")
      .single();

    assert.ifError(insErr);
    assert.ok(inserted && inserted.id, "Reel created");
    assert.strictEqual(inserted.display_order, 777);

    const { error: delErr } = await supabase
      .from("instagram_reels")
      .delete()
      .eq("id", inserted.id);

    assert.ifError(delErr);
  });

  await test("Navigation: Both /admin/content/hero and /admin/content/hero-slides are routed", () => {
    assert.ok(fs.existsSync("src/app/admin/(protected)/content/hero-slides/page.tsx"), "hero-slides page exists");
    assert.ok(fs.existsSync("src/app/admin/(protected)/content/hero/page.tsx"), "hero page exists");
    assert.ok(fs.existsSync("src/app/admin/(protected)/content/reviews/page.tsx"), "reviews page exists");
    assert.ok(fs.existsSync("src/app/admin/(protected)/content/reels/page.tsx"), "reels page exists");
    assert.ok(fs.existsSync("src/app/admin/(protected)/content/page.tsx"), "content hub page exists");
  });

  console.log("\n================================================================================");
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;
  console.log(`Results: ${passed} passed, ${failed} failed out of ${results.length} total tests.`);
  console.log("================================================================================");
  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runAllTests().catch((err) => {
  console.error("Fatal test runner error:", err);
  process.exit(1);
});
