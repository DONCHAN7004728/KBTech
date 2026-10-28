import { Database, Sparkles, Search, Eye, HeartHandshake, Lock } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Reveal from "../components/Reveal.jsx";
import ContactForm from "../components/ContactForm.jsx";

const RAG = [
  {
    icon: Search,
    letter: "R",
    title: "Retrieve",
    body: "Your question is turned into a vector and compared with every passage in your documents. The closest matches are pulled out.",
  },
  {
    icon: Database,
    letter: "A",
    title: "Augment",
    body: "Those passages are placed next to your question as context, with clear instructions to answer only from them.",
  },
  {
    icon: Sparkles,
    letter: "G",
    title: "Generate",
    body: "A language model writes a clear, direct answer — and cites the pages it used so you can check every claim.",
  },
];

const VALUES = [
  { icon: Eye, title: "Show the source", body: "An answer you can't check isn't an answer. Citations are never optional." },
  { icon: Lock, title: "Private by default", body: "Your documents are yours. They're only ever searched on your behalf." },
  { icon: HeartHandshake, title: "Help you think", body: "We'd rather you understand one idea deeply than skim a hundred." },
];

export default function About() {
  return (
    <>
      <PageHeader eyebrow="About Kanan Biotech" title="We grow a future" accent="rooted in science.">
        Kanan Biotech PVT. LTD. is an aquascience company for fish, aquafarms and aquatic ecosystems — built by
        Arindam Mondal with a team bringing together web development, server management and AI/ML expertise.
      </PageHeader>

      <section className="bg-cream py-24 text-ink md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">Our mission</p>
              <h2 className="mt-5 text-[clamp(2rem,4.5vw,3.5rem)] leading-[0.98] font-bold tracking-[-0.045em] text-balance">
                Better care creates <span className="text-emerald">better aquatic life.</span>
              </h2>
            </Reveal>
            <Reveal delay={100} className="space-y-5 text-lg leading-relaxed text-ink/65 lg:col-span-6 lg:col-start-7">
              <p>
                Arindam Mondal founded Kanan Biotech PVT. LTD. with a simple belief: aquaculture can be more informed,
                more responsible and more rewarding for everyone involved.
              </p>
              <p>
                Our work brings together fish and aquafarm knowledge, server management, web development and AI/ML
                to create practical solutions for healthier stock, cleaner water and sustainable growth.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ink-2 py-24 text-cream md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.2em] text-mint uppercase">How RAG works</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[0.98] font-bold tracking-[-0.045em] text-balance">
              Three steps between your question and a trustworthy answer.
            </h2>
          </Reveal>
          <ol className="mt-14 grid gap-5 md:grid-cols-3">
            {RAG.map((step, i) => {
              const Icon = step.icon;
              return (
                <Reveal
                  as="li"
                  key={step.title}
                  delay={i * 120}
                  className="group relative overflow-hidden rounded-[26px] border border-cream/10 bg-ink p-8 transition-colors hover:border-mint/40"
                >
                  <span
                    className="pointer-events-none absolute -top-6 -right-2 text-[10rem] leading-none font-bold text-cream/[0.04] transition-colors group-hover:text-mint/10"
                    aria-hidden="true"
                  >
                    {step.letter}
                  </span>
                  <span className="grid size-12 place-items-center rounded-2xl bg-mint text-ink">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-8 text-2xl font-bold tracking-tight">{step.title}</h3>
                  <p className="mt-3 leading-relaxed text-cream/60">{step.body}</p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="bg-sage py-24 text-ink md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">What we believe</p>
          </Reveal>
          <div className="mt-10 grid gap-px overflow-hidden rounded-[26px] border border-ink/10 bg-ink/10 md:grid-cols-3">
            {VALUES.map((v, i) => {
              const Icon = v.icon;
              return (
                <Reveal key={v.title} delay={i * 100} className="bg-paper p-8">
                  <Icon className="size-6 text-emerald" aria-hidden="true" />
                  <h3 className="mt-6 text-xl font-bold tracking-tight">{v.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink/60">{v.body}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section id="contact" className="bg-cream py-24 text-ink md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <ContactForm />
        </div>
      </section>
    </>
  );
}
