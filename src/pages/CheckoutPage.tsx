import { FormEvent, useEffect, useMemo, useState } from "react";
import { Elements, CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import type { StripeCardElement } from "@stripe/stripe-js";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useOrder } from "../context/OrderContext";
import { hasStripeKeys, stripePromise } from "../lib/stripe";
import { trackInitiateCheckout } from "../services/TrackingService";

const cardOptions = {
  style: {
    base: {
      color: "#E2E8F0",
      fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
      fontSmoothing: "antialiased",
      fontSize: "16px",
      "::placeholder": {
        color: "#64748B",
      },
    },
    invalid: {
      color: "#FCA5A5",
      iconColor: "#FCA5A5",
    },
  },
};

function PaymentForm({ clientSecret }: { clientSecret: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { contact, shipping, setPaymentDetails } = useOrder();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitPayment = async () => {
    if (!stripe || !elements) {
      setError("Stripe has not loaded yet.");
      return;
    }

    const card = elements.getElement(CardElement) as StripeCardElement | null;
    if (!card) {
      setError("Payment element is unavailable.");
      return;
    }

    setProcessing(true);
    setError(null);

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card,
        billing_details: {
          email: contact.email,
          name: `${contact.firstName} ${contact.lastName}`.trim(),
          phone: contact.phone,
          address: {
            line1: shipping.address1,
            line2: shipping.address2 || undefined,
            city: shipping.city,
            state: shipping.state,
            postal_code: shipping.postalCode,
            country: shipping.country,
          },
        },
      },
    });

    if (result.error) {
      setError(result.error.message ?? "Payment failed.");
      setProcessing(false);
      return;
    }

    const paymentIntent = result.paymentIntent as
      | {
          id: string;
          status: string;
          payment_method?: string | null;
        }
      | undefined;

    if (paymentIntent?.status === "succeeded") {
      setPaymentDetails({
        paymentIntentId: paymentIntent.id,
        paymentMethodId: typeof paymentIntent.payment_method === "string" ? paymentIntent.payment_method : null,
      });
      navigate("/upsell");
      return;
    }

    setError("Payment was not completed.");
    setProcessing(false);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-[1.4rem] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <label className="mb-3 block text-xs uppercase tracking-[0.35em] text-white/40">Card Details</label>
        <div className="rounded-2xl border border-white/10 bg-[#09101d] p-4">
          <CardElement options={cardOptions} />
        </div>
      </div>

      {error ? <p className="text-sm text-rose-300">{error}</p> : null}

      <button
        type="button"
        disabled={processing}
        onClick={submitPayment}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {processing ? "Processing payment..." : "Complete Order"}
      </button>

      <p className="text-xs leading-6 text-white/40">
        Your checkout is secured through Stripe Elements. We capture payment details only after email and shipping are completed.
      </p>
    </div>
  );
}

function DemoPaymentFallback({ onComplete }: { onComplete: () => void }) {
  const { contact, shipping } = useOrder();

  return (
    <div className="space-y-5">
      <div className="rounded-[1.4rem] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <label className="mb-3 block text-xs uppercase tracking-[0.35em] text-white/40">Demo Payment Sandbox</label>
        <div className="space-y-3 rounded-2xl border border-dashed border-cyan-400/30 bg-[#09101d] p-4 text-sm text-white/60">
          <p>Stripe publishable key not detected. This demo keeps the funnel functional without a live gateway.</p>
          <p>{contact.email || "customer@example.com"}</p>
          <p>{`${shipping.address1 || "123 Market St"}, ${shipping.city || "Austin"}`}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
      >
        Complete Demo Order
      </button>
    </div>
  );
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    orderId,
    baseAmount,
    contact,
    shipping,
    setContact,
    setShipping,
    setPaymentDetails,
  } = useOrder();
  const [step, setStep] = useState<1 | 2>(1);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [intentStatus, setIntentStatus] = useState<"idle" | "loading" | "live" | "demo" | "error">("idle");
  const [stepOneError, setStepOneError] = useState<string | null>(null);

  const amountText = useMemo(() => `$${baseAmount}`, [baseAmount]);

  useEffect(() => {
    trackInitiateCheckout({
      order_id: orderId,
      value: baseAmount,
      currency: "USD",
      content_name: "AstraFlow Core Offer",
    });
  }, [baseAmount, orderId]);

  useEffect(() => {
    if (step !== 2 || !hasStripeKeys || intentStatus !== "idle") return;

    const controller = new AbortController();

    const createIntent = async () => {
      setIntentStatus("loading");

      try {
        const response = await fetch("/api/create-payment-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            email: contact.email,
            amount: baseAmount,
            currency: "usd",
            shipping,
          }),
          signal: controller.signal,
        });

        const payload = await response.json();
        if (payload.demo) {
          setClientSecret(null);
          setIntentStatus("demo");
        } else {
          setClientSecret(payload.clientSecret);
          setIntentStatus("live");
          setPaymentDetails({ paymentIntentId: payload.paymentIntentId, customerId: payload.customerId ?? null });
        }
      } catch {
        setClientSecret(null);
        setIntentStatus("error");
      } finally {
        if (controller.signal.aborted) return;
      }
    };

    void createIntent();
    return () => controller.abort();
  }, [baseAmount, contact.email, hasStripeKeys, intentStatus, orderId, setPaymentDetails, shipping, step]);

  const handleStepOne = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!contact.email || !shipping.address1 || !shipping.city || !shipping.state || !shipping.postalCode) {
      setStepOneError("Please complete email and shipping before continuing.");
      return;
    }

    setStepOneError(null);
    setStep(2);
  };

  const completeDemoOrder = () => {
    setPaymentDetails({ paymentIntentId: `pi_demo_${orderId}`, paymentMethodId: `pm_demo_${orderId}` });
    navigate("/upsell");
  };

  return (
    <section className="grid min-h-[calc(100vh-88px)] items-center gap-8 pb-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="space-y-6"
      >
        <div className="space-y-3">
          <p className="text-[0.7rem] uppercase tracking-[0.45em] text-cyan-200/70">Secure checkout</p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Complete your order in two fast steps.</h1>
          <p className="max-w-xl text-sm leading-7 text-white/58 sm:text-base">
            Capture contact and shipping first, then reveal the payment fields only after the customer is committed.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.3rem] border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.3em] text-white/38">Order</p>
            <p className="mt-1 text-sm font-medium text-white">{orderId}</p>
          </div>
          <div className="rounded-[1.3rem] border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.3em] text-white/38">Base total</p>
            <p className="mt-1 text-sm font-medium text-white">{amountText}</p>
          </div>
          <div className="rounded-[1.3rem] border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs uppercase tracking-[0.3em] text-white/38">Flow</p>
            <p className="mt-1 text-sm font-medium text-white">Email + shipping first</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.08 }}
        className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.04))] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/35">Step {step} of 2</p>
            <h2 className="mt-1 text-lg font-medium text-white">{step === 1 ? "Shipping details" : "Payment"}</h2>
          </div>
          <div className="h-2 w-24 overflow-hidden rounded-full bg-white/8">
            <div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-indigo-400" style={{ width: step === 1 ? "50%" : "100%" }} />
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleStepOne} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-white/70">
                <span>Email</span>
                <input
                  value={contact.email}
                  onChange={(e) => setContact({ email: e.target.value })}
                  type="email"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="you@example.com"
                />
              </label>
              <label className="space-y-2 text-sm text-white/70">
                <span>Phone</span>
                <input
                  value={contact.phone}
                  onChange={(e) => setContact({ phone: e.target.value })}
                  type="tel"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="(555) 222-1234"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-white/70">
                <span>First name</span>
                <input
                  value={contact.firstName}
                  onChange={(e) => setContact({ firstName: e.target.value })}
                  type="text"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="Taylor"
                />
              </label>
              <label className="space-y-2 text-sm text-white/70">
                <span>Last name</span>
                <input
                  value={contact.lastName}
                  onChange={(e) => setContact({ lastName: e.target.value })}
                  type="text"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="Jordan"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm text-white/70 sm:col-span-2">
                <span>Address line 1</span>
                <input
                  value={shipping.address1}
                  onChange={(e) => setShipping({ address1: e.target.value })}
                  type="text"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="123 Market Street"
                />
              </label>
              <label className="space-y-2 text-sm text-white/70 sm:col-span-2">
                <span>Address line 2</span>
                <input
                  value={shipping.address2}
                  onChange={(e) => setShipping({ address2: e.target.value })}
                  type="text"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="Apartment, suite, building"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <label className="space-y-2 text-sm text-white/70 sm:col-span-2">
                <span>City</span>
                <input
                  value={shipping.city}
                  onChange={(e) => setShipping({ city: e.target.value })}
                  type="text"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="Austin"
                />
              </label>
              <label className="space-y-2 text-sm text-white/70">
                <span>State</span>
                <input
                  value={shipping.state}
                  onChange={(e) => setShipping({ state: e.target.value })}
                  type="text"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="TX"
                />
              </label>
              <label className="space-y-2 text-sm text-white/70">
                <span>ZIP</span>
                <input
                  value={shipping.postalCode}
                  onChange={(e) => setShipping({ postalCode: e.target.value })}
                  type="text"
                  className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                  placeholder="78701"
                />
              </label>
            </div>

            <label className="space-y-2 text-sm text-white/70">
              <span>Country</span>
              <input
                value={shipping.country}
                onChange={(e) => setShipping({ country: e.target.value })}
                type="text"
                className="h-12 w-full rounded-2xl border border-white/10 bg-[#09101d] px-4 text-white outline-none transition placeholder:text-white/30 focus:border-cyan-300/60"
                placeholder="United States"
              />
            </label>

            {stepOneError ? <p className="text-sm text-rose-300">{stepOneError}</p> : null}

            <button type="submit" className="inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200">
              Continue to payment
            </button>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-[1.4rem] border border-white/10 bg-[#09101d] p-4 text-sm text-white/60 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/35">Customer</p>
                <p className="mt-1 text-white">{contact.email || "customer@example.com"}</p>
                <p>{`${contact.firstName} ${contact.lastName}`.trim() || "Full name"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/35">Ship to</p>
                <p className="mt-1 text-white">{shipping.address1 || "123 Market Street"}</p>
                <p>{`${shipping.city || "Austin"}, ${shipping.state || "TX"} ${shipping.postalCode || "78701"}`}</p>
              </div>
            </div>

            {intentStatus === "loading" ? (
              <div className="rounded-[1.4rem] border border-white/10 bg-white/5 p-5 text-sm text-white/55">Preparing secure payment session...</div>
            ) : null}

            {hasStripeKeys && stripePromise ? (
              intentStatus === "live" && clientSecret ? (
                <Elements stripe={stripePromise}>
                  <PaymentForm clientSecret={clientSecret} />
                </Elements>
              ) : intentStatus === "demo" || intentStatus === "error" ? (
                <DemoPaymentFallback onComplete={completeDemoOrder} />
              ) : (
                <div className="rounded-[1.4rem] border border-white/10 bg-white/5 p-5 text-sm text-white/55">
                  Waiting for Stripe to create a payment intent. If no key is configured, use the demo completion flow.
                </div>
              )
            ) : (
              <DemoPaymentFallback onComplete={completeDemoOrder} />
            )}

            <button type="button" onClick={() => setStep(1)} className="text-sm text-white/45 transition hover:text-white/80">
              Edit shipping details
            </button>
          </div>
        )}
      </motion.div>
    </section>
  );
}
