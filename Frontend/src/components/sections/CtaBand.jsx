import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import Marquee from "../Marquee.jsx";

export default function CtaBand() {
  return (
    <section className="relative overflow-hidden bg-cream pt-24 text-ink md:pt-32">
      <Marquee
        slow
        separator="✦"
        items={["Make space for the good questions", "উপলব্ধি", "Understand more"]}
        className="text-[clamp(3rem,9vw,8rem)] leading-none font-bold tracking-[-0.05em] text-ink/[0.07]"
      />
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <Reveal className="relative overflow-hidden rounded-[32px] bg-ink p-8 text-cream md:p-14">
          <div className="grid-lines absolute inset-0 opacity-70" aria-hidden="true" />
          <div className="pointer-events-none absolute -top-20 -right-20 size-80 rounded-full bg-mint/25 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-mint uppercase">A quieter kind of intelligence</p>
              <h2 className="mt-5 max-w-2xl text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">
                Make space for the <span className="text-mint">good questions.</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/register"
                className="group inline-flex h-14 items-center gap-3 rounded-2xl bg-mint px-7 font-semibold text-ink transition-colors hover:bg-mint-soft"
              >
                Create free account
                <ArrowUpRight className="size-5 transition-transform group-hover:rotate-45" aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className="inline-flex h-14 items-center rounded-2xl border border-cream/20 px-7 font-semibold text-cream transition-colors hover:border-cream"
              >
                Learn more
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
