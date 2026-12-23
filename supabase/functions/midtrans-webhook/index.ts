import { adminClient, env, json, must } from "../_shared/http.ts";

async function sha512(text: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-512", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

function toOrderStatus(n: Record<string, string>): "paid" | "failed" | "refunded" | null {
  switch (n.transaction_status) {
    case "settlement":
    case "capture":
      return n.status_code === "200" && (n.fraud_status ?? "accept") === "accept" ? "paid" : null;
    case "deny":
    case "cancel":
    case "expire":
    case "failure":
      return "failed";
    case "refund":
    case "chargeback":
      return "refunded";
    default:
      return null; // pending, partial refunds and anything new: nothing to change
  }
}

Deno.serve(async (req) => {
  try {
    const n = await req.json().catch(() => null);
    if (!n?.order_id) return json({ code: "bad_request" }, 400);

    const expected = await sha512(
      `${n.order_id}${n.status_code}${n.gross_amount}${env("MIDTRANS_SERVER_KEY")}`
    );
    if (n.signature_key !== expected) return json({ code: "bad_signature" }, 403);

    const status = toOrderStatus(n);
    if (!status) return json({ result: "ignored" });

    const db = adminClient();
    const order = must(
      await db.from("pro_orders").select("amount").eq("id", n.order_id).maybeSingle()
    );
    // Midtrans' dashboard test button sends made-up orders; answer 200 so it passes
    if (!order) return json({ result: "unknown_order" });
    if (status === "paid" && Number(n.gross_amount) !== order.amount) {
      console.error("Amount mismatch for", n.order_id);
      return json({ code: "amount_mismatch" }, 400);
    }

    const result = must(
      await db.rpc("apply_pro_payment", {
        p_order_id: n.order_id,
        p_status: status,
        p_payment_type: n.payment_type ?? null,
      })
    );
    return json({ result });
  } catch (error) {
    // A non-2xx answer makes Midtrans try again later
    console.error(error);
    return json({ code: "server_error" }, 500);
  }
});
