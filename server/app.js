import express from "express";
import cors from "cors";
import Stripe from "stripe";

const app = express();
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || "";
const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

function toCents(amount) {
  return Math.round(Number(amount || 0) * 100);
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, mode: stripe ? "live" : "demo" });
});

app.post("/api/create-payment-intent", async (req, res) => {
  const { orderId = "", email = "", amount = 0, currency = "usd", shipping = {} } = req.body ?? {};

  if (!stripe) {
    return res.json({
      demo: true,
      paymentIntentId: `pi_demo_${orderId || Date.now()}`,
      clientSecret: null,
      customerId: null,
    });
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: toCents(amount),
      currency,
      receipt_email: email || undefined,
      automatic_payment_methods: { enabled: true },
      setup_future_usage: "off_session",
      metadata: {
        order_id: orderId,
        funnel: "vsl-demo",
      },
      shipping: shipping.address1
        ? {
            name: shipping.name || email || "Customer",
            address: {
              line1: shipping.address1,
              line2: shipping.address2 || undefined,
              city: shipping.city || undefined,
              state: shipping.state || undefined,
              postal_code: shipping.postalCode || undefined,
              country: shipping.country || "US",
            },
          }
        : undefined,
    });

    res.json({
      demo: false,
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      customerId: typeof paymentIntent.customer === "string" ? paymentIntent.customer : null,
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to create payment intent",
    });
  }
});

app.post("/api/upsell-charge", async (req, res) => {
  const { orderId = "", email = "", paymentMethodId = "", amount = 0, currency = "usd" } = req.body ?? {};

  if (!stripe) {
    return res.json({
      demo: true,
      paymentIntentId: `pi_upsell_demo_${orderId || Date.now()}`,
      status: "succeeded",
    });
  }

  if (!paymentMethodId) {
    return res.status(400).json({ error: "paymentMethodId is required for a live upsell charge" });
  }

  try {
    // One-click upsell flow: the saved payment method from the original checkout is reused here.
    // Stripe confirms a brand-new PaymentIntent off-session, so the customer does not re-enter card details.
    const paymentIntent = await stripe.paymentIntents.create({
      amount: toCents(amount),
      currency,
      payment_method: paymentMethodId,
      confirm: true,
      off_session: true,
      receipt_email: email || undefined,
      metadata: {
        order_id: orderId,
        funnel: "vsl-demo-upsell",
      },
    });

    res.json({
      demo: false,
      paymentIntentId: paymentIntent.id,
      status: paymentIntent.status,
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to charge upsell",
    });
  }
});

export { app };
