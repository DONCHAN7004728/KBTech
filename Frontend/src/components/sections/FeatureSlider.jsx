import { Droplets, Fish, Globe2, HeartHandshake, Server, Sprout, Users } from "lucide-react";
import Reveal from "../Reveal.jsx";
import CardSlider from "../CardSlider.jsx";

const FEATURES = [
  { icon: Fish, tag: "Aquaculture", title: "Healthier fish", body: "Practical ideas for fish care, stock health and confident day-to-day farm decisions.", tone: "bg-ink text-cream" },
  { icon: Droplets, tag: "Water", title: "Cleaner water", body: "Build better awareness around water quality and the aquatic environments fish depend on.", tone: "bg-paper text-ink" },
  { icon: Sprout, tag: "Growth", title: "Sustainable aquafarms", body: "Support responsible growth with aquascience-led thinking and long-term care.", tone: "bg-mint text-ink" },
  { icon: Server, tag: "Technology", title: "Reliable digital systems", body: "Server management keeps Kanan Biotech's digital services dependable and connected.", tone: "bg-paper text-ink" },
  { icon: HeartHandshake, tag: "Community", title: "People-first support", body: "We connect farmers, partners and the wider aquaculture community through clear communication.", tone: "bg-ink text-cream" },
  { icon: Globe2, tag: "Aquascience", title: "Built for aquatic life", body: "A focused company home for fish, aquafarm and aquatic ecosystem knowledge.", tone: "bg-amber text-ink" },
  { icon: Users, tag: "Team", title: "Many skills, one mission", body: "Arindam Mondal and the Kanan Biotech team bring science, web and AI/ML together.", tone: "bg-paper text-ink" },
];

export default function FeatureSlider() {
  return (
    <section className="overflow-hidden bg-sage py-16 text-ink sm:py-24 md:py-32">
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

        <Reveal className="mt-10 sm:mt-14" delay={150}>
          <CardSlider
            label="Kanan Biotech focus areas"
            items={FEATURES}
            renderCard={(f, i) => {
              const Icon = f.icon;
              return (
                <article
                  className={`feature-card group flex h-[340px] flex-col justify-between rounded-[26px] p-6 transition-transform duration-500 hover:-translate-y-2 sm:h-[380px] sm:p-7 ${f.tone} ${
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
