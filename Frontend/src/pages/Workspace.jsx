import { ArrowUpRight } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { LogoMark } from "../components/Logo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Workspace() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const name = user.name || user.email || "there";

  const onSignOut = () => {
    signOut();
    navigate("/login", { replace: true });
  };

  return (
    <section className="min-h-dvh bg-cream px-5 py-8 text-ink sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-emerald uppercase">KBTech Workspace</p>
            <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Dashboard</h1>
            <p className="mt-2 text-ink/60">Login successful. Welcome, {name}.</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="shrink-0 rounded-xl border border-ink/15 px-4 py-2 text-sm font-medium transition-colors hover:bg-ink hover:text-cream"
          >
            Sign out
          </button>
        </div>

        <article
          aria-labelledby="developing-title"
          className="grain relative mt-10 overflow-hidden rounded-[28px] bg-ink px-6 py-12 text-cream shadow-[0_30px_90px_-40px_rgba(7,17,14,0.65)] sm:px-10 sm:py-16 md:mt-14 md:rounded-[36px] md:px-16"
        >
          <div className="grid-lines absolute inset-0 opacity-70" aria-hidden="true" />
          <div className="pointer-events-none absolute -top-20 left-1/2 size-72 -translate-x-1/2 rounded-full bg-mint/15 blur-3xl md:size-96" aria-hidden="true" />

          <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
            <div className="relative grid size-48 place-items-center sm:size-56 md:size-64">
              <span className="pulse-ring absolute inset-5 rounded-full border border-mint/45" aria-hidden="true" />
              <span className="orbit absolute inset-1 rounded-full border border-dashed border-mint/25" aria-hidden="true" />
              <LogoMark className="float-y relative size-36 rounded-[28px] border border-cream/15 bg-cream p-1.5 shadow-[0_20px_70px_-20px_rgba(95,242,176,0.5)] sm:size-44 md:size-48" />
              <span className="scan-line absolute inset-x-7 top-0 h-px bg-mint/80 shadow-[0_0_16px_4px_rgba(95,242,176,0.35)]" aria-hidden="true" />
            </div>

            <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-mint/20 bg-mint/10 px-4 py-2 font-mono text-[11px] tracking-[0.18em] text-mint uppercase">
              <span className="relative size-2">
                <span className="pulse-ring absolute inset-0 rounded-full bg-mint" aria-hidden="true" />
                <span className="relative block size-2 rounded-full bg-mint" />
              </span>
              In development
            </p>
            <h2 id="developing-title" className="mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-6xl">
              Developing Mode
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/65 sm:text-lg">
              Your KBTech workspace is being prepared. We&apos;re working on tools for fish-health guidance,
              aquafarm support and easier access to our team. Thanks for being here while we build it.
            </p>
            <Link
              to="/contact"
              className="group mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-mint px-6 font-semibold text-ink transition-colors hover:bg-mint-soft"
            >
              Contact our team
              <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
