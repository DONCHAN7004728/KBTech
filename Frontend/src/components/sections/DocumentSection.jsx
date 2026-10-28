import Reveal from "../Reveal.jsx";
import DocumentAnimation from "../animations/DocumentAnimation.jsx";

const STEPS = [
  { n: "01", title: "Normalise", body: "Word, slides or notes are converted to a clean PDF so every file is read the same way." },
  { n: "02", title: "Parse & chunk", body: "Headings, paragraphs and examples are detected, then split into overlapping passages that keep context." },
  { n: "03", title: "Embed & index", body: "Each passage becomes a vector — a numeric fingerprint of its meaning — stored in a searchable index." },
];

export default function DocumentSection() {
  return (
    <section id="how-it-works" className="relative bg-cream py-24 text-ink md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">How it reads / 02</p>
              <h2 className="mt-5 text-[clamp(2.25rem,5vw,4rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">
                From any document to a <span className="text-emerald">map of meaning.</span>
              </h2>
              <p className="mt-6 max-w-md leading-relaxed text-pretty text-ink/60">
                Before you ask a single question, Upolabdhi has already organised your material by what it means —
                not just by the words it uses.
              </p>
            </Reveal>

            <ol className="mt-12 space-y-0 border-t border-ink/10">
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.n} delay={i * 100} className="group grid grid-cols-[3rem_1fr] gap-4 border-b border-ink/10 py-6">
                  <span className="font-mono text-sm text-ink/35 transition-colors group-hover:text-emerald">{s.n}</span>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{s.body}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal className="lg:col-span-7 lg:pt-6" delay={150}>
            <DocumentAnimation />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
