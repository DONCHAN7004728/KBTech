import { ArrowUpRight, Check, Play } from "lucide-react";
import Marquee from "../Marquee.jsx";
import HeroAnimation from "../animations/HeroAnimation.jsx";
import { useUI } from "../../context/UIContext.jsx";

const TICKER = ["Upload", "Read", "Ask", "Retrieve", "Understand", "Remember", "Practise"];

export default function Hero() {
  const { openWorkspace, openChat } = useUI();

  return (
    <section className="grain relative overflow-hidden bg-ink pt-24 pb-20 text-cream md:pt-28 md:pb-28">
      <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-mint/15 blur-[120px]"
        aria-hidden="true"
      />

      <Marquee
        items={TICKER}
        className="relative border-y border-cream/10 py-3 font-mono text-[11px] tracking-[0.3em] text-cream/45 uppercase"
      />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 pt-14 md:px-8 md:pt-20 xl:grid-cols-12 xl:items-center xl:gap-10">
        <div className="xl:col-span-5">
          <p className="pop-in flex items-center gap-2.5 font-mono text-xs tracking-[0.2em] text-cream/60 uppercase">
            <span className="relative flex size-2">
              <span className="pulse-ring absolute inset-0 rounded-full bg-mint" />
              <span className="relative size-2 rounded-full bg-mint" />
            </span>
            RAG question answering / 01
          </p>

          <h1 className="mt-6 text-[clamp(2.75rem,8vw,5.75rem)] leading-[0.92] font-bold tracking-[-0.05em] text-balance">
            <span className="pop-in block" style={{ animationDelay: "80ms" }}>
              Turn every document into a
            </span>
            <span className="pop-in block text-mint" style={{ animationDelay: "180ms" }}>
              conversation.
            </span>
          </h1>

          <p
            className="pop-in mt-7 max-w-xl text-lg leading-relaxed text-pretty text-cream/65"
            style={{ animationDelay: "280ms" }}
          >
            <span className="font-bangla font-semibold text-cream">উপলব্ধি</span> reads your PDFs and notes, finds the
            passages that matter and answers your questions with the source right beside it — built to help you
            understand, not just search.
          </p>

          <div className="pop-in mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: "380ms" }}>
            <button
              type="button"
              onClick={openWorkspace}
              className="group inline-flex h-14 items-center gap-4 rounded-2xl bg-mint pr-5 pl-7 font-semibold text-ink shadow-[0_20px_50px_-15px_rgba(95,242,176,0.6)] transition-all hover:bg-mint-soft active:scale-[0.97]"
            >
              Start learning
              <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => openChat()}
              className="group inline-flex items-center gap-3 font-semibold text-cream"
            >
              <span className="grid size-11 place-items-center rounded-full border border-cream/20 transition-colors group-hover:border-mint group-hover:bg-mint group-hover:text-ink">
                <Play className="size-4 fill-current" aria-hidden="true" />
              </span>
              Ask the assistant
            </button>
          </div>

          <ul className="pop-in mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm text-cream/55" style={{ animationDelay: "460ms" }}>
            {["Context-aware answers", "Cited sources", "Private by default"].map((s) => (
              <li key={s} className="flex items-center gap-2">
                <Check className="size-4 text-mint" aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="pop-in xl:col-span-7" style={{ animationDelay: "300ms" }}>
          <HeroAnimation />
        </div>
      </div>
    </section>
  );
}
