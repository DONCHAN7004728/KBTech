import Reveal from "../Reveal.jsx";

const PILLARS = [
  { number: "01", title: "Research-led aquafarming", body: "We bring together practical farm observations, aquaculture research and responsible methods to support healthier stock, stronger operations and sustainable growth." },
  { number: "02", title: "Fish-health support", body: "Our digital workspace helps registered users explore fish-health, disease and farm-management questions with AI-supported guidance." },
  { number: "03", title: "Technology with purpose", body: "Web development, reliable server management and AI/ML help turn aquaculture knowledge into accessible digital services." },
];

export default function CompanyProfile() {
  return (
    <section className="bg-paper py-16 text-ink sm:py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">KBTech profile / Since 2021</p>
            <h2 className="mt-5 text-[clamp(2.25rem,5vw,4rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">Aquafarming knowledge, <span className="text-emerald">made more accessible.</span></h2>
            <div className="mt-6 max-w-xl space-y-4 leading-relaxed text-ink/65">
              <p>KBTech PVT. LTD. was established in 2021 by Arindam Mondal. The company is guided by directors Arindam Mondal and Suchandra Mondal, with a focus on supporting fish farmers and the wider aquaculture community.</p>
              <p>Our work spans aquafarming support, fish-health research and guidance, digital services, and medicine-manufacturing initiatives for the aquaculture sector.</p>
            </div>
          </Reveal>
          <div className="grid gap-px overflow-hidden rounded-[26px] border border-ink/10 bg-ink/10 lg:col-span-7 md:grid-cols-3">
            {PILLARS.map((pillar, index) => <Reveal key={pillar.number} delay={index * 100} className="bg-cream p-7 sm:p-8"><span className="font-mono text-sm text-emerald">{pillar.number}</span><h3 className="mt-10 text-xl font-bold tracking-tight">{pillar.title}</h3><p className="mt-3 text-sm leading-relaxed text-ink/60">{pillar.body}</p></Reveal>)}
          </div>
        </div>
        <Reveal delay={120} className="mt-8 rounded-[26px] bg-ink p-7 text-cream sm:p-9">
          <p className="font-mono text-[11px] tracking-[0.2em] text-mint uppercase">The team behind the platform</p>
          <p className="mt-4 max-w-4xl text-lg leading-relaxed text-cream/70">Arpan Patra, Kaushik Das, Lokenath Banarjee and Sayan contribute across web development and AI/ML, while dependable server management keeps KBTech&apos;s digital services ready for the community.</p>
        </Reveal>
      </div>
    </section>
  );
}
