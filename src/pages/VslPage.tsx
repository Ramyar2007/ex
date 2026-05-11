import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useOrder } from "../context/OrderContext";
import { trackViewContent } from "../services/TrackingService";

const VIDEO_ID = "66hKc4vO9Rk";
// CTA unlocks after this many milliseconds — adjust to match your video length
const CTA_DELAY_MS = 5000;

export function VslPage() {
  const navigate = useNavigate();
  const { orderId, baseAmount } = useOrder();
  const [ctaVisible, setCtaVisible] = useState(false);

  useEffect(() => {
    trackViewContent({
      content_name: "VSL Main",
      content_ids: ["vsl-main"],
      order_id: orderId,
      value: baseAmount,
      currency: "USD",
    });
  }, [baseAmount, orderId]);

  useEffect(() => {
    const t = window.setTimeout(() => setCtaVisible(true), CTA_DELAY_MS);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section className="flex min-h-[calc(100vh-72px)] flex-col items-center justify-center py-12 px-4">

      {/* Pre-headline + headline */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="mb-8 max-w-3xl text-center"
      >
        <span className="inline-block rounded-full border border-amber-400/25 bg-amber-400/8 px-3.5 py-1 text-[0.65rem] uppercase tracking-widest text-amber-400">
          Watch this before you do anything else
        </span>

              <h1
                  className="mt-5 text-4xl font-normal leading-[1.15] text-white sm:text-5xl lg:text-[3.25rem]"
                  style={{ fontFamily: "var(--font-serif)" }}
              >
                  Discover The <em className="italic text-amber-300">AI-Powered System</em>{" "}
                  That Helps You Build Faster, Smarter, And Stand Out Online
              </h1>

              <p className="mt-4 text-base leading-relaxed text-white/45 sm:text-lg">
                  Watch the short video below to see how creators and developers are using
                  modern AI tools to launch projects, grow audiences, and make money online.
              </p>
      </motion.div>

      {/* YouTube embed */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.12, ease: "easeOut" }}
        className="w-full max-w-4xl"
      >
        <div className="relative overflow-hidden rounded-xl shadow-[0_40px_100px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.08]">
          <div className="aspect-video">
            <iframe
              src={`https://www.youtube.com/embed/${VIDEO_ID}?rel=0&modestbranding=1&color=white`}
              title="VSL Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </motion.div>

      {/* CTA / hint */}
      <div className="mt-10 flex min-h-[80px] flex-col items-center justify-center gap-3">
        <AnimatePresence mode="wait">
          {ctaVisible ? (
            <motion.div
              key="cta"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate("/checkout")}
                className="group inline-flex items-center gap-3 rounded-full bg-amber-400 px-8 py-4 text-[0.95rem] font-semibold text-black shadow-[0_0_40px_rgba(251,191,36,0.22)] transition-all hover:bg-amber-300 hover:shadow-[0_0_60px_rgba(251,191,36,0.38)]"
              >
                Yes — I Want Access Now
                <svg
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  fill="none"
                  viewBox="0 0 16 16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </motion.button>

              <p className="flex items-center gap-1.5 text-xs text-white/28">
                <svg className="h-3 w-3 shrink-0 text-green-400" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M6 0a3 3 0 00-3 3v2H2a1 1 0 00-1 1v5a1 1 0 001 1h8a1 1 0 001-1V6a1 1 0 00-1-1H9V3a3 3 0 00-3-3zm2 5H4V3a2 2 0 114 0v2z" />
                </svg>
                Secure checkout · 30-day money-back guarantee
              </p>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.8 }}
              className="text-sm text-white/22"
            >
              Watch the video above to unlock the offer ↑
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Social proof strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.7 }}
        className="mt-14 flex flex-wrap items-center justify-center gap-x-12 gap-y-6"
      >
        {[
          { value: "12,400+", label: "Happy customers" },
          { value: "4.9 / 5★", label: "Average rating" },
          { value: "30-Day", label: "Money-back guarantee" },
        ].map(({ value, label }) => (
          <div key={label} className="text-center">
            <p className="text-2xl font-normal text-white" style={{ fontFamily: "var(--font-serif)" }}>
              {value}
            </p>
            <p className="mt-0.5 text-[0.6rem] uppercase tracking-widest text-white/30">{label}</p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
