import { ArrowUpRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import Reveal from "../Reveal.jsx";

const QUESTIONS = [
  { q: "What is KBTech?", a: "KBTech PVT. LTD. is an aquafarming and aquascience company established in 2021. We support fish farmers through research, fish-health guidance, digital services and responsible innovation." },
  { q: "Who are the directors of KBTech?", a: "KBTech is guided by directors Arindam Mondal and Suchandra Mondal. Arindam Mondal established the company in 2021." },
  { q: "What does KBTech work on?", a: "Our work includes aquafarming support, fish-health research and guidance, digital tools, web and AI/ML services, and medicine-manufacturing initiatives for the aquaculture sector." },
  { q: "How can I get fish-farming guidance?", a: "Create an account and sign in to access the Workspace. Registered users can ask personalised fish-health, disease and aquaculture questions through the AI assistant." },
];

export default function HomeFaqSection() {
  const [open, setOpen] = useState(0);

  return (
    <section className="bg-cream py-16 text-ink sm:py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 md:px-8 lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-4">
          <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">Common questions / 05</p>
          <h2 className="mt-5 text-[clamp(2.25rem,5vw,4rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">Know KBTech <span className="text-emerald">better.</span></h2>
          <p className="mt-5 max-w-sm leading-relaxed text-ink/60">Start with the questions visitors ask most about our company, team, services and Workspace access.</p>
          <Link to="/faqs" className="mt-7 inline-flex items-center gap-2 font-semibold text-ink hover:text-emerald">View all FAQs <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
        </Reveal>

        <Reveal className="lg:col-span-8" delay={100}>
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {QUESTIONS.map((item, index) => {
              const isOpen = open === index;
              return (
                <li key={item.q}>
                  <button type="button" onClick={() => setOpen(isOpen ? -1 : index)} aria-expanded={isOpen} className="flex w-full items-center gap-5 py-5 text-left sm:py-6">
                    <span className="flex-1 text-lg font-semibold tracking-tight sm:text-xl">{item.q}</span>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full border border-ink/15 transition-all ${isOpen ? "rotate-45 bg-ink text-cream" : ""}`}><Plus className="size-4" aria-hidden="true" /></span>
                  </button>
                  {isOpen && <p className="max-w-2xl pb-6 leading-relaxed text-ink/60">{item.a}</p>}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
