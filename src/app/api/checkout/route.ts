import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { calculateProductDiscount } from "@/lib/discountUtils";

export const dynamic = "force-dynamic";

const MAX_PAYLOAD_BYTES = 25 * 1024; // 25 KB limit (accommodates customer info + up to 50 cart items)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(\+?[0-9\s\-().]{7,25})$/;
const POSTAL_REGEX = /^[a-zA-Z0-9\s\-]{2,20}$/;

export async function POST(request: Request) {
  try {
    // 1. Enforce payload size limit
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Payload too large. Request body must be under 25 KB." },
        { status: 413 }
      );
    }

    // 2. Parse and validate JSON safely
    const rawText = await request.text();
    if (rawText.length > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        { error: "Payload too large. Request body must be under 25 KB." },
        { status: 413 }
      );
    }

    let body: any;
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON format in request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a valid JSON object." },
        { status: 400 }
      );
    }

    // 3. Extract and sanitize customer fields
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const country = typeof body.country === "string" ? body.country.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const state = typeof body.state === "string" && body.state.trim().length > 0 ? body.state.trim() : null;
    const postalCode = typeof body.postalCode === "string" ? body.postalCode.trim() : "";

    // 4. Validate customer fields
    if (!name || name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Full name is required and must be between 2 and 100 characters." },
        { status: 400 }
      );
    }

    if (!email || email.length > 255 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    if (!phone || !PHONE_REGEX.test(phone)) {
      return NextResponse.json(
        { error: "A valid phone number (7-25 digits, optional + country code) is required." },
        { status: 400 }
      );
    }

    if (!country || country.length < 2 || country.length > 100) {
      return NextResponse.json(
        { error: "A valid destination country is required." },
        { status: 400 }
      );
    }

    if (!address || address.length < 5 || address.length > 255) {
      return NextResponse.json(
        { error: "Shipping address is required and must be between 5 and 255 characters." },
        { status: 400 }
      );
    }

    if (!city || city.length < 2 || city.length > 100) {
      return NextResponse.json(
        { error: "City is required and must be between 2 and 100 characters." },
        { status: 400 }
      );
    }

    if (state && state.length > 100) {
      return NextResponse.json(
        { error: "State/province cannot exceed 100 characters." },
        { status: 400 }
      );
    }

    if (!postalCode || !POSTAL_REGEX.test(postalCode)) {
      return NextResponse.json(
        { error: "A valid postal code (2-20 alphanumeric characters) is required." },
        { status: 400 }
      );
    }

    // 5. Validate cart items array
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 50) {
      return NextResponse.json(
        { error: "Cart must contain between 1 and 50 items to checkout." },
        { status: 400 }
      );
    }

    interface SanitizedItemInput {
      productId: number;
      variantId: string;
      quantity: number;
    }

    const itemsInput: SanitizedItemInput[] = [];
    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== "object") {
        return NextResponse.json(
          { error: "Invalid item format in request." },
          { status: 400 }
        );
      }

      const productId = Number(rawItem.productId);
      const variantId = typeof rawItem.variantId === "string" ? rawItem.variantId.trim() : "";
      const quantity = Number(rawItem.quantity);

      if (!productId || !Number.isInteger(productId) || productId <= 0) {
        return NextResponse.json(
          { error: "Invalid product ID in checkout." },
          { status: 400 }
        );
      }

      if (!variantId) {
        return NextResponse.json(
          { error: "Invalid product variant ID in checkout." },
          { status: 400 }
        );
      }

      if (!quantity || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return NextResponse.json(
          { error: "Item quantity must be a whole number between 1 and 99." },
          { status: 400 }
        );
      }

      itemsInput.push({ productId, variantId, quantity });
    }

    const supabase = getSupabaseServerClient();

    // 6. Verify country and fetch active shipping rates
    const { data: matchedCountry, error: countryError } = await supabase
      .from("countries")
      .select("id, name, currency_code, active")
      .eq("name", country)
      .eq("active", true)
      .maybeSingle();

    if (countryError || !matchedCountry) {
      return NextResponse.json(
        { error: "The selected shipping destination is invalid or currently inactive." },
        { status: 400 }
      );
    }

    // 7. Authoritative Shipping Rate calculation on server
    const { data: shippingRateData, error: shippingRateError } = await supabase
      .from("shipping_rates")
      .select("shipping_price, currency_code, active")
      .eq("country_id", matchedCountry.id)
      .eq("active", true)
      .maybeSingle();

    if (shippingRateError) {
      console.error("Error fetching shipping rate:", shippingRateError);
    }

    if (!shippingRateData || !shippingRateData.active) {
      return NextResponse.json(
        { error: `Shipping is currently unavailable for ${matchedCountry.name}. Please select an alternate destination or contact support.` },
        { status: 400 }
      );
    }

    let shippingAmountTry = 0;
    const rawShipPrice = Number(shippingRateData.shipping_price) || 0;
    const shipCurrency = shippingRateData.currency_code || "USD";

    if (shipCurrency === "TRY") {
      shippingAmountTry = rawShipPrice;
    } else {
      // Fetch exchange rates from DB to convert shipping fee accurately to base TRY
      const { data: exRateData } = await supabase
        .from("exchange_rates")
        .select("currency_code, rate")
        .eq("currency_code", shipCurrency)
        .eq("active", true)
        .maybeSingle();

      const rate = exRateData?.rate ? Number(exRateData.rate) : null;
      if (rate && rate > 0) {
        shippingAmountTry = Math.round((rawShipPrice / rate) * 100) / 100;
      } else {
        shippingAmountTry = rawShipPrice;
      }
    }

    // 8. Fetch authoritative products, variants, colors, sizes and images from database
    const productIds = Array.from(new Set(itemsInput.map((i) => i.productId)));
    const variantIds = Array.from(new Set(itemsInput.map((i) => i.variantId)));

    const [productsRes, variantsRes, imagesRes] = await Promise.all([
      supabase
        .from("products")
        .select("id, name_en, name_tr, name_ar, price, active, discount_price, discount_active, discount_label, discount_start_at, discount_end_at")
        .in("id", productIds),
      supabase
        .from("product_variants")
        .select("id, product_id, color_id, size_id, stock_quantity")
        .in("id", variantIds),
      supabase
        .from("product_images")
        .select("product_id, image_url, display_order")
        .in("product_id", productIds)
        .order("display_order", { ascending: true }),
    ]);

    if (productsRes.error || !productsRes.data) {
      console.error("Error fetching products during checkout:", productsRes.error);
      return NextResponse.json(
        { error: "Unable to verify products. Please try again." },
        { status: 500 }
      );
    }

    if (variantsRes.error || !variantsRes.data) {
      console.error("Error fetching variants during checkout:", variantsRes.error);
      return NextResponse.json(
        { error: "Unable to verify product variants. Please try again." },
        { status: 500 }
      );
    }

    const productsMap = new Map(productsRes.data.map((p) => [p.id, p]));
    const variantsMap = new Map(variantsRes.data.map((v) => [v.id, v]));

    // Fetch colors and sizes for the referenced variants
    const colorIds = Array.from(new Set(variantsRes.data.map((v) => v.color_id).filter(Boolean)));
    const sizeIds = Array.from(new Set(variantsRes.data.map((v) => v.size_id).filter(Boolean)));

    const [colorsRes, sizesRes] = await Promise.all([
      colorIds.length > 0
        ? supabase.from("product_colors").select("id, name, hex_code").in("id", colorIds)
        : Promise.resolve({ data: [] }),
      sizeIds.length > 0
        ? supabase.from("product_sizes").select("id, name").in("id", sizeIds)
        : Promise.resolve({ data: [] }),
    ]);

    const colorsMap = new Map((colorsRes.data || []).map((c: any) => [c.id, c]));
    const sizesMap = new Map((sizesRes.data || []).map((s: any) => [s.id, s]));

    // Primary images map
    const primaryImagesMap = new Map<number, string>();
    (imagesRes.data || []).forEach((img: any) => {
      if (!primaryImagesMap.has(img.product_id)) {
        primaryImagesMap.set(img.product_id, img.image_url);
      }
    });

    // 9. Authoritative validation and calculation for each item
    interface PreparedOrderItem {
      product_id: number;
      variant_id: string;
      product_name_en: string;
      product_name_tr: string;
      product_name_ar: string;
      product_image_url: string | null;
      original_unit_price: number;
      unit_price: number;
      discount_amount: number;
      discount_label: string | null;
      quantity: number;
      size_name: string;
      color_name: string;
      color_hex: string | null;
      line_total: number;
    }

    const orderItems: PreparedOrderItem[] = [];

    for (const input of itemsInput) {
      const dbProduct = productsMap.get(input.productId);
      if (!dbProduct || !dbProduct.active) {
        return NextResponse.json(
          { error: `One or more products in your cart are no longer available.` },
          { status: 400 }
        );
      }

      const dbVariant = variantsMap.get(input.variantId);
      if (!dbVariant) {
        return NextResponse.json(
          { error: `Selected variant for "${dbProduct.name_en}" does not exist.` },
          { status: 400 }
        );
      }

      // Verify variant belongs to requested product
      if (dbVariant.product_id !== dbProduct.id) {
        return NextResponse.json(
          { error: `Invalid product variant mismatch detected.` },
          { status: 400 }
        );
      }

      // Stock availability check using existing stock model
      if (input.quantity > dbVariant.stock_quantity) {
        return NextResponse.json(
          {
            error: `Requested quantity for "${dbProduct.name_en}" exceeds available stock (Stock: ${dbVariant.stock_quantity}).`,
          },
          { status: 400 }
        );
      }

      // Server calculates authoritative price and discounts
      const discount = calculateProductDiscount(dbProduct);
      const originalUnitPrice = discount.originalPrice;
      const effectiveUnitPrice = discount.effectivePrice;
      const itemDiscountAmount = Math.max(0, originalUnitPrice - effectiveUnitPrice);
      const lineTotal = Math.round(effectiveUnitPrice * input.quantity * 100) / 100;

      const color = dbVariant.color_id ? colorsMap.get(dbVariant.color_id) : null;
      const size = dbVariant.size_id ? sizesMap.get(dbVariant.size_id) : null;

      orderItems.push({
        product_id: dbProduct.id,
        variant_id: dbVariant.id,
        product_name_en: dbProduct.name_en,
        product_name_tr: dbProduct.name_tr || dbProduct.name_en,
        product_name_ar: dbProduct.name_ar || dbProduct.name_en,
        product_image_url: primaryImagesMap.get(dbProduct.id) || null,
        original_unit_price: originalUnitPrice,
        unit_price: effectiveUnitPrice,
        discount_amount: itemDiscountAmount,
        discount_label: discount.discountLabel,
        quantity: input.quantity,
        size_name: size?.name || "Standard",
        color_name: color?.name || "Standard",
        color_hex: color?.hex_code || null,
        line_total: lineTotal,
      });
    }

    // 10. Compute authoritative order-level totals
    const subtotal = Math.round(
      orderItems.reduce((acc, item) => acc + item.original_unit_price * item.quantity, 0) * 100
    ) / 100;

    const totalDiscountAmount = Math.round(
      orderItems.reduce((acc, item) => acc + item.discount_amount * item.quantity, 0) * 100
    ) / 100;

    const shippingAmount = Math.round(shippingAmountTry * 100) / 100;

    const totalAmount = Math.round(
      (subtotal - totalDiscountAmount + shippingAmount) * 100
    ) / 100;

    // 11. Generate unique order number
    const dateSegment = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomSegment = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderNumber = `REV-${dateSegment}-${randomSegment}`;

    // 12. Atomic Persistence
    const customerPayload = {
      name,
      e_mail: email,
      phone_no: phone,
      country: matchedCountry.name,
      Address: address,
      city,
      state,
      postal_code: postalCode,
    };

    const orderPayload = {
      order_number: orderNumber,
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      shipping_country: matchedCountry.name,
      shipping_address: address,
      shipping_city: city,
      shipping_state: state,
      shipping_postal_code: postalCode,
      order_status: "pending",
      payment_status: "pending",
      payment_method: "cod",
      currency_code: "TRY",
      subtotal,
      discount_amount: totalDiscountAmount,
      shipping_amount: shippingAmount,
      total_amount: totalAmount,
      admin_notes: null,
    };

    // Primary: Call the atomic PostgreSQL RPC function
    const { data: rpcData, error: rpcError } = await supabase.rpc(
      "create_order_atomic",
      {
        p_customer: customerPayload,
        p_order: orderPayload,
        p_order_items: orderItems,
      }
    );

    let createdOrderId: string | number | null = null;
    let createdOrderNumber = orderNumber;

    if (!rpcError && rpcData) {
      createdOrderId = rpcData.order_id || rpcData.id;
      createdOrderNumber = rpcData.order_number || orderNumber;
    } else {
      // Fallback: If RPC migration has not been applied yet in database, perform sequenced insert
      console.warn("create_order_atomic RPC unavailable or returned error, executing fallback:", rpcError?.message);

      // Step A: Insert customer_info
      const { data: customerRow, error: custError } = await supabase
        .from("customer_info")
        .insert(customerPayload)
        .select("id")
        .single();

      if (custError || !customerRow) {
        console.error("Error saving customer_info in fallback:", custError);
        return NextResponse.json(
          { error: "Unable to process order information. Please try again." },
          { status: 500 }
        );
      }

      // Step B: Insert orders
      const { data: orderRow, error: ordError } = await supabase
        .from("orders")
        .insert({
          ...orderPayload,
          customer_info_id: customerRow.id,
        })
        .select("id, order_number")
        .single();

      if (ordError || !orderRow) {
        console.error("Error saving orders in fallback:", ordError);
        // Attempt rollback of customer_info
        await supabase.from("customer_info").delete().eq("id", customerRow.id);
        return NextResponse.json(
          { error: "Unable to record order. Please try again." },
          { status: 500 }
        );
      }

      createdOrderId = orderRow.id;
      createdOrderNumber = orderRow.order_number || orderNumber;

      // Step C: Insert order_items
      const orderItemsToInsert = orderItems.map((item) => ({
        ...item,
        order_id: orderRow.id,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItemsToInsert);

      if (itemsError) {
        console.error("Error saving order_items in fallback:", itemsError);
        // Attempt rollback of order and customer_info
        await supabase.from("orders").delete().eq("id", orderRow.id);
        await supabase.from("customer_info").delete().eq("id", customerRow.id);
        return NextResponse.json(
          { error: "Unable to complete order items. Please try again." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        orderNumber: createdOrderNumber,
        orderId: createdOrderId,
        totalAmount,
        currency: "TRY",
        message: "Order placed successfully.",
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Unhandled error in checkout API route:", err?.message || err);
    return NextResponse.json(
      { error: "Internal server error. Please try again later." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed. Use POST." },
    { status: 405, headers: { Allow: "POST" } }
  );
}
