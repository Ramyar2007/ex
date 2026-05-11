import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useOrder } from "../context/OrderContext";
import { hasStripeKeys } from "../lib/stripe";

export function UpsellPage() {
  const navigate = useNavigate();
  const { orderId, paymentMethodId, contact, upsellAmount, acceptUpsell, setPaymentDetails } = useOrder();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpsell = async () => {
    setProcessing(true);
    setError(null);

    try {
      if (hasStripeKeys && paymentMethodId) {
        const response = await fetch("/api/upsell-charge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            email: contact.email,
            paymentMethodId,
            amount: upsellAmount,
            currency: "usd",
          }),
        });

        const payload = await response.json();
        if (!response.ok) throw new Error(payload?.error ?? "Upsell charge failed.");
        setPaymentDetails({ paymentIntentId: payload.paymentIntentId ?? null });
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 700));
      }

      acceptUpsell();
      navigate("/success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setProcessing(false);
    }
  };

  return (
    <section className="flex min-h-[calc(100vh-72px)] items-center justify-center py-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        {/* Wait badge */}
        <div className="mb-6 flex items-center gap-2">
          <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-[0.62rem] uppercase tracking-widest text-amber-400">
            Wait — one-time offer
          </span>
        </div>

        <h1
          className="text-3xl font-normal leading-snug text-white sm:text-4xl"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          Add the premium upgrade<br />
          <em className="italic text-amber-300">before you continue.</em>
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-white/50 sm:text-base">
          Since you just completed your order, we can add this to your account with a single click — no need to re-enter your card.
        </p>

        {/* Offer card */}
        <div className="mt-8 rounded-xl border border-white/[0.08] bg-white/[0.03] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[0.62rem] uppercase tracking-widest text-white/30">What you're getting</p>
              <h2 className="mt-2 text-xl font-medium text-white">Priority Onboarding Pack</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/45">
                Templates, walkthrough videos, and bonus assets so you get results faster. Delivered instantly to your member area.
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p
                className="text-3xl font-normal text-white"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                ${upsellAmount}
              </p>
              <p className="mt-0.5 text-[0.62rem] text-white/30">one time</p>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleUpsell}
            disabled={processing}
            className="group inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-amber-400 px-6 py-3.5 text-sm font-semibold text-black transition-all hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {processing ? "Adding to your order…" : (
              <>
                Yes, add this to my order
                <svg className="h-4 w-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </>
            )}
          </motion.button>

          <button
            type="button"
            onClick={() => navigate("/success")}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-white/[0.08] px-6 py-3.5 text-sm text-white/45 transition hover:text-white/70"
          >
            No thanks, I'll pass
          </button>
        </div>

        {error && <p className="mt-4 text-sm text-rose-400">{error}</p>}

        <p className="mt-5 flex items-center gap-1.5 text-[0.65rem] text-white/25">
          <svg className="h-3 w-3 shrink-0 text-green-400" viewBox="0 0 12 12" fill="currentColor">
            <path d="M6 0a3 3 0 00-3 3v2H2a1 1 0 00-1 1v5a1 1 0 001 1h8a1 1 0 001-1V6a1 1 0 00-1-1H9V3a3 3 0 00-3-3zm2 5H4V3a2 2 0 114 0v2z" />
          </svg>
          One-click charge — your card won't be shown again. 30-day guarantee applies.
        </p>
      </motion.div>
    </section>
  );
}
