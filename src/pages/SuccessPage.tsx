import { useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useOrder } from "../context/OrderContext";
import { trackPurchase } from "../services/TrackingService";

export function SuccessPage() {
  const navigate = useNavigate();
  const { orderId, totalAmount, purchaseLogged, hasUpsell, markPurchaseLogged, contact } = useOrder();

  useEffect(() => {
    if (purchaseLogged) return;
    trackPurchase({
      order_id: orderId,
      value: totalAmount,
      currency: "USD",
      content_name: hasUpsell ? "Core + Upsell" : "Core Offer",
    });
    markPurchaseLogged();
  }, [hasUpsell, markPurchaseLogged, orderId, purchaseLogged, totalAmount]);

  return (
    <section className="flex min-h-[calc(100vh-72px)] items-center justify-center py-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl text-center"
      >
        {/* Check icon */}
        <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/10 ring-1 ring-amber-400/25">
          <svg className="h-7 w-7 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <p className="text-[0.62rem] uppercase tracking-widest text-white/30">Order confirmed</p>

        <h1
          className="mt-3 text-3xl font-normal text-white sm:text-4xl"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          You're in. Check your inbox.
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-white/45">
          A confirmation has been sent to{" "}
          <span className="text-white/70">{contact.email || "your email"}</span>.
          Your member area is ready below.
        </p>

        {/* Order details */}
        <div className="mt-8 grid grid-cols-3 gap-3 text-left">
          {[
            { label: "Order ID", value: orderId },
            { label: "Total Paid", value: `$${totalAmount}` },
            { label: "Access", value: "Instant" },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-4 py-3">
              <p className="text-[0.58rem] uppercase tracking-widest text-white/25">{label}</p>
              <p className="mt-1 text-sm font-medium text-white">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => navigate("/member-area")}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-400 px-7 py-3.5 text-sm font-semibold text-black transition hover:bg-amber-300"
          >
            Enter Member Area
          </motion.button>
          <button
            type="button"
            onClick={() => navigate("/vsl")}
            className="inline-flex items-center justify-center rounded-full border border-white/[0.08] px-7 py-3.5 text-sm text-white/40 transition hover:text-white/70"
          >
            Replay funnel
          </button>
        </div>
      </motion.div>
    </section>
  );
}
