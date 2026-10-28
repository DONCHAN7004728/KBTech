import { useState } from "react";
import { ArrowUp } from "lucide-react";
import Reveal from "../Reveal.jsx";
import AnswerAnimation from "../animations/AnswerAnimation.jsx";
import { useUI } from "../../context/UIContext.jsx";

const STATS = [
  { value: "3", label: "Most relevant passages pulled for every question" },
  { value: "100%", label: "Of answers carry a citation back to the page" },
  { value: "2", label: "Languages understood — English and বাংলা" },
];

export default function AnswerSection() {
  const { openChat } = useUI();
  const [draft, setDraft] = useState("");

  return (
    <section className="grain relative overflow-hidden bg-ink-2 py-24 text-cream md:py-32">
      <div
        className="pointer-events-none absolute right-0 bottom-0 h-[500px] w-[700px] translate-x-1/3 translate-y-1/3 rounded-full bg-mint/10 blur-[120px]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <Reveal className="order-2 lg:order-1 lg:col-span-7">
            <AnswerAnimation />
          </Reveal>

          <div className="order-1 lg:order-2 lg:col-span-5 lg:pt-6">
            <Reveal>
              <p className="font-mono text-xs tracking-[0.2em] text-mint uppercase">How it answers / 03</p>
              <h2 className="mt-5 text-[clamp(2.25rem,5vw,4rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">
                Ask anything. Get answers <span className="text-mint">you can verify.</span>
              </h2>
              <p className="mt-6 max-w-md leading-relaxed text-pretty text-cream/60">
                Your question is matched against the passages in your documents. Only the closest ones are handed to
                the model, so every answer stays grounded in what you actually uploaded.
              </p>
            </Reveal>

            <Reveal delay={120}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  openChat(draft);
                  setDraft("");
                }}
                className="mt-9 flex items-center gap-2 rounded-2xl border border-cream/15 bg-ink p-2 pl-4 transition-colors focus-within:border-mint"
              >
                <label htmlFor="try-question" className="sr-only">
                  Ask the Upolabdhi assistant
                </label>
                <input
                  id="try-question"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Try: How does retrieval work?"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-cream outline-none placeholder:text-cream/35 focus-visible:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Ask the assistant"
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-ink transition-transform hover:scale-105"
                >
                  <ArrowUp className="size-4" />
                </button>
              </form>
            </Reveal>

            <dl className="mt-12 grid grid-cols-3 gap-4 border-t border-cream/10 pt-8">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={i * 80}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-3xl font-bold tracking-tight text-cream md:text-4xl">{s.value}</dd>
                  <dd className="mt-2 text-xs leading-snug text-cream/50">{s.label}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
