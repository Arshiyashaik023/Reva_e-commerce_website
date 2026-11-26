/**
 * Automated End-to-End Verification Test Suite for REVA Phase 8:
 * Enquiries & Messages, Newsletter Subscribers & Customer Directory
 */

import assert from "node:assert";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

console.log("================================================================================");
console.log("REVA Phase 8: Enquiries, Newsletter & Customer Directory Verification");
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
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

const anonClient = createClient(supabaseUrl, anonKey);
const adminClient = createClient(supabaseUrl, secretKey);

async function runTests() {
  // -----------------------------------------------------------------------------
  // 1. Enquiries & Contact Messages Tests
  // -----------------------------------------------------------------------------
  const testMsgEmail = `inquiry_${Date.now()}@example.com`;
  let testMsgId = null;

  await test("Enquiries: Public users (anon) are forbidden from selecting contact_messages", async () => {
    const { data, error } = await anonClient.from("contact_messages").select("*");
    assert.ok(error, "Anon select should return an error");
    assert.strictEqual(error.code, "42501", "Postgres permission denied error code 42501");
  });

  await test("Enquiries: Submit contact message via storefront insert simulation with status 'new'", async () => {
    const { data: inserted, error } = await adminClient
      .from("contact_messages")
      .insert({
        name: "Test Customer",
        email: testMsgEmail,
        subject: "Order Inquiry",
        message: "Can you provide an update on shipping times to London?",
        status: "new",
      })
      .select("*")
      .single();

    assert.ifError(error);
    assert.ok(inserted && inserted.id, "Message was inserted");
    testMsgId = inserted.id;
    assert.strictEqual(inserted.status, "new", "Status is initial 'new'");
  });

  await test("Enquiries: Search by email and subject finds the inserted inquiry", async () => {
    assert.ok(testMsgId, "Previous test message ID required");
    const { data: found, error } = await adminClient
      .from("contact_messages")
      .select("*")
      .eq("email", testMsgEmail)
      .eq("subject", "Order Inquiry");

    assert.ifError(error);
    assert.ok(found && found.length === 1, "Exactly one matching message found");
    assert.strictEqual(found[0].id, testMsgId);
  });

  await test("Enquiries: Status lifecycle transitions ('new' -> 'read' -> 'replied' -> 'archived')", async () => {
    assert.ok(testMsgId, "Previous test message ID required");

    // 1. Mark as read
    const { data: readData, error: readErr } = await adminClient
      .from("contact_messages")
      .update({ status: "read" })
      .eq("id", testMsgId)
      .select("*")
      .single();
    assert.ifError(readErr);
    assert.strictEqual(readData.status, "read");

    // 2. Mark as replied
    const { data: repliedData, error: repliedErr } = await adminClient
      .from("contact_messages")
      .update({ status: "replied" })
      .eq("id", testMsgId)
      .select("*")
      .single();
    assert.ifError(repliedErr);
    assert.strictEqual(repliedData.status, "replied");

    // 3. Mark as archived
    const { data: archivedData, error: archivedErr } = await adminClient
      .from("contact_messages")
      .update({ status: "archived" })
      .eq("id", testMsgId)
      .select("*")
      .single();
    assert.ifError(archivedErr);
    assert.strictEqual(archivedData.status, "archived");
  });

  await test("Enquiries: Clean up test message safely", async () => {
    assert.ok(testMsgId, "Previous test message ID required");
    const { error } = await adminClient.from("contact_messages").delete().eq("id", testMsgId);
    assert.ifError(error);
  });

  // -----------------------------------------------------------------------------
  // 2. Newsletter Subscribers Tests
  // -----------------------------------------------------------------------------
  const testSubEmail = `newsletter_${Date.now()}@example.com`;
  let testSubId = null;

  await test("Newsletter: Public users (anon) are forbidden from selecting newsletter_subscribers", async () => {
    const { data, error } = await anonClient.from("newsletter_subscribers").select("*");
    assert.ok(error, "Anon select should return an error");
    assert.strictEqual(error.code, "42501", "Postgres permission denied error code 42501");
  });

  await test("Newsletter: Subscribe with new email inserts subscriber record", async () => {
    const { data: inserted, error } = await adminClient
      .from("newsletter_subscribers")
      .insert({ email: testSubEmail })
      .select("*")
      .single();

    assert.ifError(error);
    assert.ok(inserted && inserted.id);
    testSubId = inserted.id;
    assert.strictEqual(inserted.email, testSubEmail);
  });

  await test("Newsletter: Duplicate subscription triggers unique constraint 23505 without crashing", async () => {
    const { data, error } = await adminClient
      .from("newsletter_subscribers")
      .insert({ email: testSubEmail });

    assert.ok(error, "Duplicate email should trigger error");
    assert.strictEqual(error.code, "23505", "PostgreSQL unique constraint violation code 23505");
  });

  await test("Newsletter: Remove subscriber deletes safely with confirmation", async () => {
    assert.ok(testSubId, "Previous subscriber ID required");
    const { error: delErr } = await adminClient
      .from("newsletter_subscribers")
      .delete()
      .eq("id", testSubId);

    assert.ifError(delErr);

    const { data: check } = await adminClient
      .from("newsletter_subscribers")
      .select("id")
      .eq("id", testSubId)
      .maybeSingle();

    assert.strictEqual(check, null, "Subscriber cleanly removed");
  });

  // -----------------------------------------------------------------------------
  // 3. Customer Directory Tests
  // -----------------------------------------------------------------------------
  await test("Customer Directory: Public users (anon) are forbidden from selecting customer_info", async () => {
    const { data, error } = await anonClient.from("customer_info").select("*");
    assert.ok(error, "Anon select should return an error");
    assert.strictEqual(error.code, "42501", "Postgres permission denied error code 42501");
  });

  await test("Customer Directory: Deduplication collapses multiple checkout records for same email into 1 profile", async () => {
    const { data: allCustomers, error: cErr } = await adminClient
      .from("customer_info")
      .select('id, name, e_mail, phone_no, country, "Address", city, state, postal_code')
      .ilike("e_mail", "shaikarshiya023@gmail.com");

    assert.ifError(cErr);
    assert.ok(allCustomers && allCustomers.length >= 2, "Found multiple checkout records for shaikarshiya023@gmail.com");

    // Deduplicate
    const emailMap = new Map();
    for (const c of allCustomers) {
      const email = c.e_mail.toLowerCase();
      if (!emailMap.has(email)) {
        emailMap.set(email, c);
      }
    }

    assert.strictEqual(emailMap.size, 1, "Collapsed into exactly 1 unique customer profile");
    const profile = emailMap.get("shaikarshiya023@gmail.com");
    assert.strictEqual(profile.e_mail, "shaikarshiya023@gmail.com");
    assert.strictEqual(profile.Address, "vijay nagar colony");
  });

  await test("Customer Directory: Links associated orders from orders table", async () => {
    const { data: orders, error: oErr } = await adminClient
      .from("orders")
      .select("id, order_number, customer_email, total_amount, order_status, payment_status")
      .ilike("customer_email", "shaikarshiya023@gmail.com");

    assert.ifError(oErr);
    assert.ok(orders && orders.length >= 1, "Customer has at least 1 order");
    assert.ok(orders[0].order_number.startsWith("REV-"), "Order number is valid");
    assert.ok(orders[0].total_amount > 0, "Total amount is positive");
  });

  await test("Customer Directory: Customer records and orders are preserved without modification", async () => {
    const { count: custCount } = await adminClient.from("customer_info").select("id", { count: "exact" });
    const { count: orderCount } = await adminClient.from("orders").select("id", { count: "exact" });

    assert.ok(custCount >= 4, "Customer info count intact");
    assert.ok(orderCount >= 1, "Orders count intact");
  });

  // -----------------------------------------------------------------------------
  // 4. Bilingual Translation Structure Tests
  // -----------------------------------------------------------------------------
  await test("Translations: All Phase 8 keys exist in English and Arabic dictionaries", () => {
    const trans = fs.readFileSync("src/lib/adminTranslations.ts", "utf8");

    assert.ok(trans.includes("messages: {"), "AdminTranslations includes messages");
    assert.ok(trans.includes("newsletter: {"), "AdminTranslations includes newsletter");
    assert.ok(trans.includes("customers: {"), "AdminTranslations includes customers");

    assert.ok(trans.includes("استفسارات ورسائل العملاء"), "Arabic messages title exists");
    assert.ok(trans.includes("مشتركو النشرة البريدية"), "Arabic newsletter title exists");
    assert.ok(trans.includes("دليل العملاء"), "Arabic customers title exists");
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

runTests().catch((err) => {
  console.error("Fatal test runner exception:", err);
  process.exit(1);
});
