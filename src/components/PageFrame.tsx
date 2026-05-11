import type { ReactNode } from "react";
import { BrandMark } from "./BrandMark";

type PageFrameProps = {
  children: ReactNode;
  className?: string;
  compactHeader?: boolean;
};

export function PageFrame({ children, className = "", compactHeader = false }: PageFrameProps) {
  return (
    <div className="relative min-h-screen bg-[#0d0d0d] text-white" style={{ fontFamily: "var(--font-sans)" }}>
      {/* Subtle warm glow from top */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_35%_at_50%_0%,rgba(251,191,36,0.05),transparent)]" />

      <header
        className={`relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between border-b border-white/[0.06] px-6 ${
          compactHeader ? "py-4" : "py-5"
        }`}
      >
        <BrandMark />
        <div className="flex items-center gap-1.5 text-[0.6rem] uppercase tracking-widest text-white/25">
          <span className="h-1.5 w-1.5 rounded-full bg-green-400/70 inline-block" />
          Secure Page
        </div>
      </header>

      <main className={`relative z-10 mx-auto w-full max-w-5xl px-6 pb-20 ${className}`}>
        {children}
      </main>
    </div>
  );
}
