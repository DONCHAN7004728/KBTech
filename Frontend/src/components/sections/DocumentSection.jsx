import Reveal from "../Reveal.jsx";
import DocumentAnimation from "../animations/DocumentAnimation.jsx";

const STEPS = [
  { n: "01", title: "Observe", body: "We study water, stock and farm conditions to understand what your aquatic system needs." },
  { n: "02", title: "Advise", body: "Our team turns aquaculture knowledge into practical guidance for healthier fish and better yields." },
  { n: "03", title: "Improve", body: "With responsible methods and smart technology, we help aquafarms grow sustainably over time." },
];

export default function DocumentSection() {
  return (
    <section id="how-it-works" className="relative bg-cream py-16 text-ink sm:py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid grid-cols-1 gap-10 sm:gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-5">
            <Reveal>
              <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">What we do / 02</p>
              <h2 className="mt-5 text-[clamp(2.25rem,5vw,4rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">
                From healthy stock to a <span className="text-emerald">stronger aquafarm.</span>
              </h2>
              <p className="mt-6 max-w-md leading-relaxed text-pretty text-ink/60">
                We connect field experience, aquaculture research and practical technology to help farmers make better decisions for fish health, water quality and farm productivity.
              </p>
            </Reveal>

            <ol className="mt-9 space-y-0 border-t border-ink/10 sm:mt-12">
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

          <Reveal className="min-w-0 lg:col-span-7 lg:pt-6" delay={150}>
            <DocumentAnimation />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
