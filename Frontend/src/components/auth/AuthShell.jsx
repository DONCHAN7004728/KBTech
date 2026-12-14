import { Link, useNavigate } from "react-router-dom";
import { Check, X } from "lucide-react";
import Logo from "../Logo.jsx";

export default function AuthShell({ mode, children }) {
  const navigate = useNavigate();
  const tabs = [
    { to: "/login", label: "Sign in", key: "login" },
    { to: "/register", label: "Create account", key: "register" },
  ];

  return (
    <section className="grain relative min-h-dvh overflow-hidden bg-ink px-4 pt-24 pb-10 md:px-6 md:pt-28">
      <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute top-1/3 left-1/4 size-[520px] rounded-full bg-mint/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="pop-in relative mx-auto grid w-full max-w-2xl overflow-hidden rounded-[28px] bg-paper shadow-[0_60px_140px_-40px_rgba(0,0,0,0.8)] lg:max-w-5xl lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e8f6ee] via-sage to-[#bfe9d3] p-8 lg:flex lg:p-10">
          <div
            className="pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-full border border-emerald/20"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-10 -bottom-10 size-52 rounded-full border border-emerald/15"
            aria-hidden="true"
          />
          <Logo tone="light" />
          <div className="relative mt-12 md:mt-0">
            <p className="font-mono text-[11px] tracking-[0.22em] text-ink/50 uppercase">A quieter kind of intelligence</p>
            <p className="mt-4 text-4xl leading-[1] font-bold tracking-[-0.04em] text-ink md:text-5xl">
              Make space for the <span className="block text-emerald">good questions.</span>
            </p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink/60">
              Bring your reading, research and rough ideas into one grounded space.
            </p>
          </div>
          <p className="relative mt-10 flex items-center gap-2 font-mono text-[11px] text-ink/60 md:mt-0">
            <span className="grid size-5 place-items-center rounded-md bg-emerald/15 text-emerald">
              <Check className="size-3" aria-hidden="true" />
            </span>
            Private by default
          </p>
        </aside>

        <div className="relative p-6 sm:p-10 md:p-12">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Close and return home"
            className="absolute top-5 right-5 grid size-9 place-items-center rounded-full text-ink/50 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <X className="size-5" />
          </button>

          <nav aria-label="Account" className="flex gap-6 border-b border-ink/10">
            {tabs.map((tab) => (
              <Link
                key={tab.key}
                to={tab.to}
                aria-current={mode === tab.key ? "page" : undefined}
                className={`relative -mb-px pb-3 text-sm font-semibold transition-colors ${
                  mode === tab.key ? "text-ink" : "text-ink/45 hover:text-ink/75"
                }`}
              >
                {tab.label}
                <span
                  className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-emerald transition-transform duration-300 ${
                    mode === tab.key ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            ))}
          </nav>

          <div key={mode} className="fade-in mt-8">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
