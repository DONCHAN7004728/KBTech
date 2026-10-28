import { BookOpenCheck, FileStack, Languages, Lock, Quote, ScrollText, Brain } from "lucide-react";
import Reveal from "../Reveal.jsx";
import CardSlider from "../CardSlider.jsx";

const FEATURES = [
  {
    icon: Quote,
    tag: "Trust",
    title: "Answers with receipts",
    body: "Every reply links back to the exact page and passage it came from, so you can check it in a click.",
    tone: "bg-ink text-cream",
  },
  {
    icon: FileStack,
    tag: "Scale",
    title: "Long documents, no problem",
    body: "Textbooks, theses and 200-page reports are chunked and indexed in the background while you keep working.",
    tone: "bg-paper text-ink",
  },
  {
    icon: Languages,
    tag: "Language",
    title: "English and বাংলা",
    body: "Ask in the language you think in. Upolabdhi understands mixed Bengali and English material.",
    tone: "bg-mint text-ink",
  },
  {
    icon: Lock,
    tag: "Privacy",
    title: "Private by default",
    body: "Your files are only searchable by you. Nothing is shared, and you can delete a document any time.",
    tone: "bg-paper text-ink",
  },
  {
    icon: BookOpenCheck,
    tag: "Practice",
    title: "Practise what you learned",
    body: "Turn any chapter into quick questions and check your understanding against the source.",
    tone: "bg-ink text-cream",
  },
  {
    icon: ScrollText,
    tag: "Focus",
    title: "Summaries that keep context",
    body: "Get the shape of a chapter in seconds, with each point still tied to where it appears.",
    tone: "bg-amber text-ink",
  },
  {
    icon: Brain,
    tag: "Memory",
    title: "A workspace that remembers",
    body: "Pick up your thinking right where you left it, with previous questions and sources kept together.",
    tone: "bg-paper text-ink",
  },
];

export default function FeatureSlider() {
  return (
    <section className="overflow-hidden bg-sage py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">Inside the workspace / 04</p>
            <h2 className="mt-5 max-w-2xl text-[clamp(2.25rem,5vw,4rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">
              Built for the way you actually study.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="max-w-sm leading-relaxed text-pretty text-ink/60">
              Drag, swipe or use the arrows to explore what&apos;s waiting inside your workspace.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-14" delay={150}>
          <CardSlider
            label="Upolabdhi features"
            items={FEATURES}
            renderCard={(f, i) => {
              const Icon = f.icon;
              return (
                <article
                  className={`group flex h-[380px] flex-col justify-between rounded-[26px] p-7 transition-transform duration-500 hover:-translate-y-2 ${f.tone} ${
                    f.tone.includes("paper") ? "border border-ink/10" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl border border-current/20 transition-transform duration-500 group-hover:rotate-[-8deg]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-50">
                      {String(i + 1).padStart(2, "0")} · {f.tag}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-2xl leading-tight font-bold tracking-tight">{f.title}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed opacity-70">{f.body}</p>
                  </div>
                </article>
              );
            }}
          />
        </Reveal>
      </div>
    </section>
  );
}
