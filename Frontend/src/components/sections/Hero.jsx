import { ArrowUpRight, Check, Play } from "lucide-react";
import Marquee from "../Marquee.jsx";
import HeroAnimation from "../animations/HeroAnimation.jsx";
import { useUI } from "../../context/UIContext.jsx";

const TICKER = ["Since 2021", "Fish health", "Aquafarm", "Research", "Medicine initiatives", "AI/ML", "Aquascience"];

export default function Hero() {
  const { openWorkspace, openChat } = useUI();

  return (
    <section className="grain hero-section relative overflow-hidden bg-ink pt-20 pb-14 text-cream sm:pt-24 sm:pb-20 md:pt-28 md:pb-28">
      <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-mint/15 blur-[120px]"
        aria-hidden="true"
      />

      <Marquee
        items={TICKER}
        className="relative border-y border-cream/10 py-3 font-mono text-[11px] tracking-[0.3em] text-cream/45 uppercase"
      />

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <ul className="pop-in flex flex-wrap gap-x-6 gap-y-2 py-4 text-sm text-cream/55" style={{ animationDelay: "120ms" }}>
          {["Established in 2021", "Research and technology led", "Built for sustainable growth"].map((s) => (
            <li key={s} className="flex items-center gap-2">
              <Check className="size-4 text-mint" aria-hidden="true" />
              {s}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mx-auto grid grid-cols-1 max-w-7xl gap-10 px-5 pt-8 sm:gap-14 sm:pt-10 md:px-8 md:pt-14 lg:grid-cols-12 lg:items-center lg:gap-8 xl:gap-10">
        <div className="min-w-0 lg:col-span-5">
          <p className="pop-in flex items-center gap-2.5 font-mono text-xs tracking-[0.2em] text-cream/60 uppercase">
            <span className="relative flex size-2">
              <span className="pulse-ring absolute inset-0 rounded-full bg-mint" />
              <span className="relative size-2 rounded-full bg-mint" />
            </span>
            Aquascience & aquafarm solutions / 01
          </p>

          <h1 className="mt-5 text-[clamp(2.5rem,12vw,5.75rem)] leading-[0.92] font-bold tracking-[-0.05em] text-balance sm:mt-6 sm:text-[clamp(2.75rem,8vw,5.75rem)] lg:text-[clamp(2.75rem,5.2vw,4.5rem)] xl:text-[clamp(2.75rem,6vw,5.75rem)]">
            <span className="pop-in block" style={{ animationDelay: "80ms" }}>
              Growing healthier aquatic life
            </span>
            <span className="pop-in block text-mint" style={{ animationDelay: "180ms" }}>
              through science.
            </span>
          </h1>

          <p
            className="pop-in mt-6 max-w-xl text-base leading-relaxed text-pretty text-cream/65 sm:mt-7 sm:text-lg"
            style={{ animationDelay: "280ms" }}
          >
            KBTech PVT. LTD. brings practical aquascience to fish farmers, aquaculture teams and aquatic life enthusiasts — combining research, responsible farming and AI-powered innovation.
          </p>

          <div className="pop-in mt-8 flex flex-col items-stretch gap-3 min-[390px]:flex-row min-[390px]:items-center min-[390px]:gap-4 sm:mt-9" style={{ animationDelay: "380ms" }}>
            <button
              type="button"
              onClick={openWorkspace}
              className="group inline-flex h-14 justify-center gap-4 rounded-2xl bg-mint px-5 font-semibold text-ink shadow-[0_20px_50px_-15px_rgba(95,242,176,0.6)] transition-all hover:bg-mint-soft active:scale-[0.97] min-[390px]:justify-start min-[390px]:pr-5 min-[390px]:pl-7"
            >
              Explore our work
              <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => openChat()}
              className="group inline-flex justify-center gap-3 py-1 font-semibold text-cream min-[390px]:justify-start"
            >
              <span className="grid size-11 place-items-center rounded-full border border-cream/20 transition-colors group-hover:border-mint group-hover:bg-mint group-hover:text-ink">
                <Play className="size-4 fill-current" aria-hidden="true" />
              </span>
              Talk to our team
            </button>
          </div>
        </div>

        <div className="pop-in min-w-0 lg:col-span-7" style={{ animationDelay: "300ms" }}>
          <HeroAnimation />
        </div>
      </div>
    </section>
  );
}
