-- Migration: 20261124_create_order_atomic.sql
-- Description: Secure PostgreSQL RPC function for atomic order creation in REVA e-commerce.
-- Guarantees that customer_info, orders, and order_items are committed in a single transaction.

CREATE OR REPLACE FUNCTION create_order_atomic(
    p_customer JSONB,
    p_order JSONB,
    p_order_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_customer_id customer_info.id%TYPE;
    v_order_id orders.id%TYPE;
    v_order_number TEXT;
    v_item JSONB;
    v_result JSONB;
BEGIN
    -- 1. Insert customer_info record
    INSERT INTO customer_info (
        name,
        e_mail,
        phone_no,
        country,
        "Address",
        city,
        state,
        postal_code
    ) VALUES (
        p_customer->>'name',
        p_customer->>'e_mail',
        p_customer->>'phone_no',
        p_customer->>'country',
        p_customer->>'Address',
        p_customer->>'city',
        p_customer->>'state',
        p_customer->>'postal_code'
    )
    RETURNING id INTO v_customer_id;

    -- 2. Insert order record
    v_order_number := p_order->>'order_number';

    INSERT INTO orders (
        order_number,
        customer_info_id,
        customer_name,
        customer_email,
        customer_phone,
        shipping_country,
        shipping_address,
        shipping_city,
        shipping_state,
        shipping_postal_code,
        order_status,
        payment_status,
        payment_method,
        currency_code,
        subtotal,
        discount_amount,
        shipping_amount,
        total_amount,
        admin_notes
    ) VALUES (
        v_order_number,
        v_customer_id,
        p_order->>'customer_name',
        p_order->>'customer_email',
        p_order->>'customer_phone',
        p_order->>'shipping_country',
        p_order->>'shipping_address',
        p_order->>'shipping_city',
        p_order->>'shipping_state',
        p_order->>'shipping_postal_code',
        COALESCE(p_order->>'order_status', 'pending'),
        COALESCE(p_order->>'payment_status', 'pending'),
        COALESCE(p_order->>'payment_method', 'cod'),
        COALESCE(p_order->>'currency_code', 'TRY'),
        (p_order->>'subtotal')::NUMERIC,
        COALESCE((p_order->>'discount_amount')::NUMERIC, 0),
        COALESCE((p_order->>'shipping_amount')::NUMERIC, 0),
        (p_order->>'total_amount')::NUMERIC,
        p_order->>'admin_notes'
    )
    RETURNING id INTO v_order_id;

    -- 3. Insert each order item
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_order_items)
    LOOP
        INSERT INTO order_items (
            order_id,
            product_id,
            variant_id,
            product_name_en,
            product_name_tr,
            product_name_ar,
            product_image_url,
            original_unit_price,
            unit_price,
            discount_amount,
            discount_label,
            quantity,
            size_name,
            color_name,
            color_hex,
            line_total
        ) VALUES (
            v_order_id,
            (v_item->>'product_id')::BIGINT,
            (v_item->>'variant_id')::UUID,
            v_item->>'product_name_en',
            v_item->>'product_name_tr',
            v_item->>'product_name_ar',
            v_item->>'product_image_url',
            (v_item->>'original_unit_price')::NUMERIC,
            (v_item->>'unit_price')::NUMERIC,
            COALESCE((v_item->>'discount_amount')::NUMERIC, 0),
            v_item->>'discount_label',
            (v_item->>'quantity')::INTEGER,
            v_item->>'size_name',
            v_item->>'color_name',
            v_item->>'color_hex',
            (v_item->>'line_total')::NUMERIC
        );
    END LOOP;

    -- 4. Construct return payload
    v_result := jsonb_build_object(
        'success', true,
        'order_id', v_order_id,
        'order_number', v_order_number,
        'customer_info_id', v_customer_id,
        'total_amount', (p_order->>'total_amount')::NUMERIC
    );

    RETURN v_result;
END;
$$;

-- Security: Prevent anonymous direct execution
REVOKE ALL ON FUNCTION create_order_atomic(JSONB, JSONB, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION create_order_atomic(JSONB, JSONB, JSONB) TO service_role;
