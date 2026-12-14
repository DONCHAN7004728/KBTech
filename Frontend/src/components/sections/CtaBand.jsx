import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import Marquee from "../Marquee.jsx";

export default function CtaBand() {
  return (
    <section className="relative overflow-hidden bg-cream pt-16 text-ink sm:pt-24 md:pt-32">
      <Marquee
        slow
        separator="✦"
        items={["Build healthier aquafarms", "KBTech", "Grow with science"]}
        className="text-[clamp(3rem,9vw,8rem)] leading-none font-bold tracking-[-0.05em] text-ink/[0.07]"
      />
      <div className="mx-auto max-w-7xl px-5 py-12 sm:py-16 md:px-8 md:py-24">
        <Reveal className="relative overflow-hidden rounded-[26px] bg-ink p-6 text-cream sm:rounded-[32px] sm:p-8 md:p-14">
          <div className="grid-lines absolute inset-0 opacity-70" aria-hidden="true" />
          <div className="pointer-events-none absolute -top-20 -right-20 size-80 rounded-full bg-mint/25 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-mint uppercase">For the future of aquaculture</p>
              <h2 className="mt-5 max-w-2xl text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] font-bold tracking-[-0.045em] text-balance">
                Let&apos;s grow a <span className="text-mint">healthier blue future.</span>
              </h2>
              <p className="mt-5 max-w-2xl leading-relaxed text-cream/65">
                Connect with our fish-health team for guidance that can support healthier stock, stronger farm
                decisions and sustainable profitability. Contact Arindam Mondal through our form; partnership
                enquiries with a phone number receive a call from our team within 24 hours.
              </p>
            </div>
            <div className="flex flex-col gap-3 min-[390px]:flex-row min-[390px]:flex-wrap">
              <Link
                to="/contact"
                className="group inline-flex h-14 items-center justify-center gap-3 rounded-2xl bg-mint px-5 font-semibold text-ink transition-colors hover:bg-mint-soft min-[390px]:px-7"
              >
                Contact our team
                <ArrowUpRight className="size-5 transition-transform group-hover:rotate-45" aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className="inline-flex h-14 items-center justify-center rounded-2xl border border-cream/20 px-5 font-semibold text-cream transition-colors hover:border-cream min-[390px]:px-7"
              >
                Meet KBTech
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
