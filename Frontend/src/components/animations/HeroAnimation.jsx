const STAGES = ["Observe", "Water", "Fish health", "Analyse", "AI guidance"];

export default function HeroAnimation() {
  return (
    <figure
      aria-label="KBTech aquafarm signals video"
      className="hero-animation mx-auto w-full min-w-0 max-w-2xl overflow-hidden rounded-[22px] border border-cream/10 bg-ink-2/90 text-cream shadow-[0_40px_120px_-40px_rgba(0,0,0,0.55)] xl:ml-auto xl:max-w-none"
    >
      <div className="flex items-center gap-3 border-b border-cream/10 px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-[#ff6159]" />
          <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="size-2.5 rounded-full bg-[#28c941]" />
        </span>
        <span className="truncate font-mono text-[11px] tracking-[0.18em] text-cream/45 uppercase">
          KBTech / aquafarm signals
        </span>
        <span className="ml-auto shrink-0 font-mono text-[11px] tabular-nums text-cream/45">01 / 05</span>
      </div>

      <div className="bg-ink">
        <video
          className="block aspect-video w-full bg-ink object-contain"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-label="KBTech aquafarm product video"
        >
          <source src="/aquafarm-signals.mp4" type="video/mp4" />
          Your browser does not support embedded video.
        </video>
      </div>

      <figcaption className="border-t border-cream/10 px-4 py-4 sm:px-5">
        <p className="font-mono text-[10px] tracking-[0.16em] text-mint uppercase">Step 1: Observe · 01 / Observe</p>
        <h2 className="mt-2 text-base font-semibold tracking-tight text-cream sm:text-lg">
          Pond observations enter the model
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-cream/60">Add pond observations to start</p>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Aquafarm signal stages">
          {STAGES.map((stage, index) => (
            <span
              key={stage}
              className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-wide uppercase ${
                index === 0 ? "border-mint/40 bg-mint text-ink" : "border-cream/10 text-cream/50"
              }`}
            >
              {stage}
            </span>
          ))}
        </div>
        <p className="sr-only">PDF: pond-observations.csv, 2.4 MB · 44% uploaded</p>
      </figcaption>
    </figure>
  );
}
