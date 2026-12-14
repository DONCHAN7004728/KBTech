import { useMemo, useState } from "react";
import { ArrowUpRight, Plus, Search } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import { useUI } from "../context/UIContext.jsx";

const FAQS = [
  {
    cat: "Basics",
    q: "What is KBTech?",
    a: "KBTech PVT. LTD. is an aquascience company focused on fish, aquafarms, aquatic ecosystems and technology-led solutions for sustainable growth.",
  },
  {
    cat: "Basics",
    q: "What makes KBTech different?",
    a: "We bring aquascience, fish and aquafarm understanding together with dependable digital systems and practical support for aquatic communities.",
  },
  {
    cat: "Aquaculture",
    q: "What does KBTech work on?",
    a: "Our work focuses on fish, aquafarms, aquatic ecosystems, aquascience and technology-led solutions for sustainable growth.",
  },
  {
    cat: "Aquaculture",
    q: "Who founded KBTech?",
    a: "KBTech PVT. LTD. was founded by Arindam Mondal.",
  },
  {
    cat: "Team",
    q: "Who works on the website and AI/ML?",
    a: "Arpan Patra, Kaushik Das, Lokenath Banarjee and Sayan work across server management, web development and AI/ML.",
  },
  {
    cat: "Company",
    q: "What is KBTech's mission?",
    a: "We aim to support healthier aquatic life through informed fish care, responsible aquafarm growth, cleaner water and dependable technology.",
  },
  {
    cat: "Company",
    q: "When was KBTech established?",
    a: "KBTech PVT. LTD. was established in 2021 by Arindam Mondal.",
  },
  {
    cat: "Company",
    q: "What services does KBTech focus on?",
    a: "KBTech focuses on aquafarming support, fish-health research and guidance, digital tools, web and AI/ML services, and medicine-manufacturing initiatives for the aquaculture sector.",
  },
  {
    cat: "Company",
    q: "Who are the directors of KBTech?",
    a: "The directors of KBTech PVT. LTD. are Arindam Mondal and Suchandra Mondal.",
  },
  {
    cat: "Aquaculture",
    q: "Are fish doctors available at KBTech?",
    a: "Yes. Fish doctors and fish-health experts are available at KBTech to guide farmers on fish-health concerns and aquafarm management. They can help you understand the issue and consider informed next steps for healthier stock and sustainable farm productivity; results depend on farm conditions and are not guaranteed. For direct help, contact Arindam Mondal through the Contact us form with a valid email address and describe your concern. The website assistant offers general information only and cannot diagnose individual fish or prescribe treatment.",
  },
  {
    cat: "Company",
    q: "How can I contact the team?",
    a: "Use the Contact us page to share your question, partnership idea or aquaculture requirement with KBTech.",
  },
  {
    cat: "Account",
    q: "How do I create an account?",
    a: "Click Workspace or Sign in in the navigation bar, choose Create account, then verify your email address to finish setup.",
  },
];

const CATS = ["All", ...new Set(FAQS.map((f) => f.cat))];

export default function FAQs() {
  const { openChat } = useUI();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter(
      (f) => (cat === "All" || f.cat === cat) && (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)),
    );
  }, [query, cat]);

  return (
    <>
      <PageHeader eyebrow="FAQs" title="Questions," accent="answered.">
        Learn about KBTech PVT. LTD., established in 2021 by Arindam Mondal. Explore our company, directors,
        aquafarming work, research, digital services, team and account access in one place.
      </PageHeader>

      <section className="bg-cream py-20 text-ink md:py-28">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <div className="mb-10 grid gap-px overflow-hidden rounded-[26px] border border-ink/10 bg-ink/10 sm:grid-cols-3">
            <div className="bg-white p-5"><p className="font-mono text-[11px] tracking-[0.16em] text-emerald uppercase">Company</p><p className="mt-2 text-sm leading-relaxed text-ink/60">History, directors, mission and services.</p></div>
            <div className="bg-white p-5"><p className="font-mono text-[11px] tracking-[0.16em] text-emerald uppercase">Knowledge</p><p className="mt-2 text-sm leading-relaxed text-ink/60">Aquafarming, research and digital support.</p></div>
            <div className="bg-white p-5"><p className="font-mono text-[11px] tracking-[0.16em] text-emerald uppercase">Access</p><p className="mt-2 text-sm leading-relaxed text-ink/60">Account, workspace and contact help.</p></div>
          </div>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative md:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink/40" aria-hidden="true" />
              <label htmlFor="faq-search" className="sr-only">
                Search questions
              </label>
              <input
                id="faq-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(0);
                }}
                placeholder="Search questions"
                className="h-12 w-full rounded-full border border-ink/12 bg-white pr-4 pl-11 text-sm outline-none focus:border-emerald focus:ring-4 focus:ring-emerald/10 focus-visible:outline-none"
              />
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="Filter by category">
              {CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cat === c}
                  onClick={() => {
                    setCat(c);
                    setOpen(0);
                  }}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    cat === c ? "bg-ink text-cream" : "bg-white text-ink/65 hover:text-ink"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
            {results.map((f, i) => {
              const isOpen = open === i;
              const id = `faq-${f.q.replace(/\W+/g, "-")}`;
              return (
                <li key={f.q}>
                  <h2>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={id}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="group flex w-full items-center gap-5 py-6 text-left"
                    >
                      <span className="hidden w-20 shrink-0 font-mono text-[11px] tracking-wider text-ink/40 uppercase sm:block">
                        {f.cat}
                      </span>
                      <span className="flex-1 text-lg font-semibold tracking-tight transition-colors group-hover:text-emerald md:text-xl">
                        {f.q}
                      </span>
                      <span
                        className={`grid size-9 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                          isOpen ? "rotate-45 border-ink bg-ink text-cream" : "border-ink/15"
                        }`}
                      >
                        <Plus className="size-4" aria-hidden="true" />
                      </span>
                    </button>
                  </h2>
                  <div
                    id={id}
                    role="region"
                    className={`grid transition-[grid-template-rows] duration-400 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-7 leading-relaxed text-ink/65 sm:pl-25">{f.a}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {results.length === 0 && (
            <p className="py-16 text-center text-ink/55">No questions match &ldquo;{query}&rdquo;. Try the assistant instead.</p>
          )}

          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[26px] bg-ink p-8 text-cream md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Still curious?</h2>
              <p className="mt-1 text-cream/60">The KBTech assistant can help with company and aquaculture questions.</p>
            </div>
            <button
              type="button"
              onClick={() => openChat(query)}
              className="h-12 rounded-xl bg-mint px-6 font-semibold text-ink transition-colors hover:bg-mint-soft"
            >
              Ask the assistant
            </button>
          </div>

          <div className="mt-8 rounded-[26px] border border-ink/10 bg-white p-7 sm:p-9">
            <p className="font-mono text-[11px] tracking-[0.2em] text-emerald uppercase">More ways to connect</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight">Need help beyond these answers?</h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-ink/60">Guests can ask the assistant about KBTech, its pages, directors and team. Sign in to use the Workspace for personalised fish-farming, disease and aquaculture guidance.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => openChat()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-cream hover:bg-emerald">Open assistant <ArrowUpRight className="size-4" aria-hidden="true" /></button>
              <a href="/contact" className="inline-flex h-11 items-center rounded-xl border border-ink/15 px-5 text-sm font-semibold text-ink hover:border-emerald hover:text-emerald">Contact KBTech</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
