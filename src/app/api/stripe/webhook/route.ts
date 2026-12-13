import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Webhook verification required." }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const email = session.customer_email || session.customer_details?.email;
      if (email && typeof session.subscription === "string" && typeof session.customer === "string") {
        await db().query(
          `INSERT INTO subscriptions (user_id, stripe_customer_id, stripe_subscription_id, plan_tier, status)
           SELECT id, $2, $3, 'pro_monthly', 'active' FROM profiles WHERE email = lower($1)
           ON CONFLICT (stripe_subscription_id) DO NOTHING`,
          [email, session.customer, session.subscription]
        );
      }
    }
    if (event.type === "customer.subscription.deleted") {
      await db().query("UPDATE subscriptions SET status = 'canceled' WHERE stripe_subscription_id = $1",
        [event.data.object.id]);
    }
  } catch (cause) {
    console.error("Stripe event processing failed", cause);
    return NextResponse.json({ error: "Could not process event." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
