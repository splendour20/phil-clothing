import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const initSchema = z.object({
  customer: z.object({
    name: z.string().min(1).max(120),
    email: z.string().email().max(160),
    phone: z.string().min(5).max(40),
    address: z.string().min(3).max(400),
    city: z.string().max(120).default(""),
    state: z.string().max(120).default(""),
  }),
  items: z.array(z.object({
    productId: z.string().uuid(),
    slug: z.string(),
    name: z.string(),
    price_kobo: z.number().int().min(1),
    size: z.string(),
    image: z.string(),
    quantity: z.number().int().min(1).max(50),
  })).min(1).max(50),
  shipping_kobo: z.number().int().min(0).default(0),
  callback_url: z.string().url(),
});

export const initPaystack = createServerFn({ method: "POST" })
  .inputValidator((input) => initSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env.PAYSTACK_SECRET_KEY;
    if (!key) return { error: "Payment provider not configured." };

    // Re-verify prices from DB
    const ids = data.items.map(i => i.productId);
    const { data: dbProducts, error: dbErr } = await supabaseAdmin
      .from("products").select("id,price_kobo,name,stock").in("id", ids);
    if (dbErr || !dbProducts) return { error: "Could not validate cart." };
    const priceMap = new Map(dbProducts.map(p => [p.id, p.price_kobo]));
    let subtotal = 0;
    for (const it of data.items) {
      const p = priceMap.get(it.productId);
      if (!p) return { error: `Item unavailable: ${it.name}` };
      subtotal += p * it.quantity;
    }
    const total = subtotal + data.shipping_kobo;

    const { data: order, error: ordErr } = await supabaseAdmin.from("orders").insert({
      customer_name: data.customer.name,
      customer_email: data.customer.email,
      customer_phone: data.customer.phone,
      shipping_address: data.customer.address,
      city: data.customer.city,
      state: data.customer.state,
      items: data.items,
      subtotal_kobo: subtotal,
      shipping_kobo: data.shipping_kobo,
      total_kobo: total,
      payment_status: "pending",
      delivery_status: "processing",
    }).select("id").single();
    if (ordErr || !order) return { error: "Could not create order." };

    const reference = `phil_${order.id.replace(/-/g, "").slice(0, 12)}_${Date.now()}`;

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.customer.email,
        amount: total, // kobo
        currency: "NGN",
        reference,
        callback_url: `${data.callback_url}?order_id=${order.id}`,
        metadata: { order_id: order.id, customer_name: data.customer.name },
      }),
    });
    const body = await res.json();
    if (!res.ok || !body.status) {
      await supabaseAdmin.from("orders").delete().eq("id", order.id);
      return { error: body.message || "Failed to initialize payment." };
    }

    await supabaseAdmin.from("orders").update({ paystack_reference: reference }).eq("id", order.id);

    return { authorization_url: body.data.authorization_url as string, reference, order_id: order.id };
  });

const verifySchema = z.object({ reference: z.string().min(3).max(120) });

export const verifyPaystack = createServerFn({ method: "POST" })
  .inputValidator((input) => verifySchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env.PAYSTACK_SECRET_KEY;
    if (!key) return { ok: false, error: "Payment provider not configured." };

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    const body = await res.json();
    if (!res.ok || !body.status) return { ok: false, error: body.message || "Verify failed" };

    const status = body.data?.status;
    const paid = status === "success";
    const { data: order } = await supabaseAdmin
      .from("orders").select("id,total_kobo,payment_status")
      .eq("paystack_reference", data.reference).maybeSingle();
    if (!order) return { ok: false, error: "Order not found" };

    if (paid && body.data.amount !== order.total_kobo) {
      return { ok: false, error: "Amount mismatch" };
    }

    await supabaseAdmin.from("orders").update({
      payment_status: paid ? "paid" : "failed",
    }).eq("id", order.id);

    return { ok: paid, order_id: order.id, status };
  });
