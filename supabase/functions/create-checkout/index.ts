import { env, HttpError, must, serveStudent } from "../_shared/http.ts";
import { PRO_PLANS, type ProPlanId } from "../_shared/plans.ts";
import { getTreeId } from "../_shared/student.ts";

const HOUR = 3_600_000;

serveStudent(async ({ db, user, body }) => {
  if (body.plan !== "monthly" && body.plan !== "yearly") {
    throw new HttpError(400, "invalid_plan");
  }
  const planId: ProPlanId = body.plan;
  const plan = PRO_PLANS[planId];
  // Everything in Pro is built on the student's match, so don't sell it before they have one
  await getTreeId(db, user.id);

  // Reopen an unfinished payment instead of stacking up new ones
  const [open] = must(
    await db
      .from("pro_orders")
      .select("redirect_url")
      .eq("user_id", user.id)
      .eq("plan", planId)
      .eq("amount", plan.amount)
      .eq("status", "pending")
      .gt("created_at", new Date(Date.now() - 23 * HOUR).toISOString())
      .not("redirect_url", "is", null)
      .order("created_at", { ascending: false })
      .limit(1)
  ) ?? [];
  if (open) return { url: open.redirect_url };

  const serverKey = env("MIDTRANS_SERVER_KEY");
  const siteUrl = env("SITE_URL");
  const host =
    Deno.env.get("MIDTRANS_IS_PRODUCTION") === "true"
      ? "https://app.midtrans.com"
      : "https://app.sandbox.midtrans.com";

  const orderId = `legit-${crypto.randomUUID()}`;
  must(
    await db.from("pro_orders").insert({
      id: orderId,
      user_id: user.id,
      plan: planId,
      months: plan.months,
      amount: plan.amount,
    })
  );

  const res = await fetch(`${host}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${btoa(`${serverKey}:`)}`,
    },
    body: JSON.stringify({
      transaction_details: { order_id: orderId, gross_amount: plan.amount },
      item_details: [{ id: planId, price: plan.amount, quantity: 1, name: plan.name }],
      customer_details: { email: user.email },
      callbacks: { finish: `${siteUrl}/pro` },
      expiry: { duration: 24, unit: "hour" },
    }),
  });
  if (!res.ok) {
    console.error("Midtrans refused the transaction:", res.status, await res.text());
    must(await db.from("pro_orders").update({ status: "failed" }).eq("id", orderId));
    throw new HttpError(502, "payment_unavailable");
  }

  const { redirect_url } = await res.json();
  must(await db.from("pro_orders").update({ redirect_url }).eq("id", orderId));
  return { url: redirect_url };
});
