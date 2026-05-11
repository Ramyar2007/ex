export function BrandMark() {
    return (
        <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.5)]">
                <svg
                    viewBox="0 0 16 16"
                    className="h-4 w-4 text-black"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M8 2L2 5.5v5L8 14l6-3.5v-5L8 2z" />
                    <path d="M8 2v12M2 5.5l6 3.5 6-3.5" />
                </svg>
            </div>

            <span className="bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-sm font-bold tracking-widest text-transparent">
                RAMYAR
            </span>
        </div>
    );
}