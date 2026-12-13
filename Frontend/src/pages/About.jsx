import { Fish, Globe2, HeartHandshake, Server, Users } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Reveal from "../components/Reveal.jsx";
import ContactForm from "../components/ContactForm.jsx";

const TEAM = [
  { icon: Users, title: "Directors: Arindam & Suchandra Mondal", body: "Established in 2021 by Arindam Mondal, KBTech PVT. LTD. is guided by Arindam Mondal and Suchandra Mondal to support healthier fish, stronger aquafarms and responsible aquatic growth." },
  { icon: Server, title: "Server management", body: "Arpan Patra helps keep the company website and digital services reliable, available and ready to serve the aquaculture community." },
  { icon: Globe2, title: "Web and AI/ML development", body: "Arpan Patra, Kaushik Das, Lokenath Banarjee and Sayan contribute to the web development and AI/ML work behind KBTech." },
];

export default function About() {
  return (
    <>
      <PageHeader eyebrow="About KBTech" title="We grow a future" accent="rooted in science.">
        KBTech PVT. LTD. is an aquascience company for fish, aquafarms and aquatic ecosystems — built by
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
                Arindam Mondal established KBTech PVT. LTD. in 2021 with a simple belief: aquaculture can be more informed,
                more responsible and more rewarding for everyone involved. Today, the company is guided by directors Arindam Mondal and Suchandra Mondal.
              </p>
              <p>
                Our work brings together fish and aquafarm research, fish-health guidance, medicine-manufacturing initiatives,
                server management, web development and AI/ML to create practical solutions for healthier stock, cleaner water and sustainable growth.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ink-2 py-24 text-cream md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.2em] text-mint uppercase">The people behind KBTech</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[0.98] font-bold tracking-[-0.045em] text-balance">
              Aquaculture knowledge, digital systems and practical care — working together.
            </h2>
          </Reveal>
          <ol className="mt-14 grid gap-5 md:grid-cols-3">
            {TEAM.map((member, i) => {
              const Icon = member.icon;
              return (
                <Reveal as="li" key={member.title} delay={i * 120} className="rounded-[26px] border border-cream/10 bg-ink p-8 transition-colors hover:border-mint/40">
                  <span className="grid size-12 place-items-center rounded-2xl bg-mint text-ink">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-8 text-2xl font-bold tracking-tight">{member.title}</h3>
                  <p className="mt-3 leading-relaxed text-cream/60">{member.body}</p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="bg-sage py-24 text-ink md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal>
            <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">Our focus</p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[0.98] font-bold tracking-[-0.045em]">Supporting better aquatic life.</h2>
          </Reveal>
          <div className="mt-10 grid gap-px overflow-hidden rounded-[26px] border border-ink/10 bg-ink/10 md:grid-cols-3">
            {[{ icon: Fish, title: "Fish care", body: "Practical thinking for healthier stock and confident aquafarm decisions." }, { icon: HeartHandshake, title: "Responsible growth", body: "We care about cleaner water, resilient ecosystems and sustainable progress." }, { icon: Globe2, title: "Connected service", body: "A clear digital home for our partners, customers and aquaculture community." }].map((item, i) => {
              const Icon = item.icon;
              return <Reveal key={item.title} delay={i * 100} className="bg-paper p-8"><Icon className="size-6 text-emerald" aria-hidden="true" /><h3 className="mt-6 text-xl font-bold tracking-tight">{item.title}</h3><p className="mt-2 leading-relaxed text-ink/60">{item.body}</p></Reveal>;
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
