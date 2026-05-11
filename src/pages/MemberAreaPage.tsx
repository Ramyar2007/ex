import { motion } from "framer-motion";
import { useOrder } from "../context/OrderContext";

const modules = [
  { number: "01", title: "Getting Started", description: "Your first steps. Covers setup, the core framework, and what to do before anything else.", status: "available" },
  { number: "02", title: "Core Training", description: "The main content — the methods, the walkthrough, and how to implement everything.", status: "available" },
  { number: "03", title: "Bonus Resources", description: "Templates, reference files, and supplementary material to support your progress.", status: "available" },
];

export function MemberAreaPage() {
  const { orderId, contact, hasUpsell } = useOrder();

  return (
    <section className="min-h-[calc(100vh-72px)] py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-3xl"
      >
        {/* Header */}
        <div className="mb-10">
          <p className="text-[0.62rem] uppercase tracking-widest text-white/25">Member area</p>
          <h1
            className="mt-2 text-3xl font-normal text-white sm:text-4xl"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Welcome, {contact.email ? contact.email.split("@")[0] : "there"}.
          </h1>
          <p className="mt-2 text-sm text-white/40">
            Order <span className="text-white/60">{orderId}</span>
            {hasUpsell && (
              <span className="ml-2 inline-block rounded-full bg-amber-400/10 px-2 py-0.5 text-[0.6rem] uppercase tracking-wider text-amber-400">
                + Upgrade
              </span>
            )}
          </p>
        </div>

        {/* Modules */}
        <div className="space-y-3">
          {modules.map((mod, i) => (
            <motion.div
              key={mod.number}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.4 }}
              className="group flex items-start gap-5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-5 py-5 transition hover:border-white/[0.12] hover:bg-white/[0.04]"
            >
              <span
                className="mt-0.5 shrink-0 text-sm text-white/20"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {mod.number}
              </span>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-white">{mod.title}</h3>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-white/40">{mod.description}</p>
              </div>
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                className="mt-0.5 shrink-0 rounded-full border border-white/10 px-3.5 py-1.5 text-[0.65rem] font-medium text-white/50 transition hover:border-amber-400/40 hover:text-amber-400"
              >
                Open →
              </a>
            </motion.div>
          ))}
        </div>

        {/* Bottom actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="inline-flex flex-1 items-center justify-center rounded-full bg-amber-400 px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-amber-300"
          >
            Download All Assets
          </a>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-white/[0.08] px-6 py-3.5 text-sm text-white/40 transition hover:text-white/70"
          >
            Contact Support
          </a>
        </div>
      </motion.div>
    </section>
  );
}
