export default function PageHeader({ eyebrow, title, accent, children }) {
  return (
    <section className="grain relative overflow-hidden bg-ink pt-36 pb-20 text-cream md:pt-44 md:pb-28">
      <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 right-0 h-[420px] w-[700px] rounded-full bg-mint/12 blur-[120px]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <p className="pop-in font-mono text-xs tracking-[0.2em] text-mint uppercase">{eyebrow}</p>
        <h1
          className="pop-in mt-6 max-w-4xl text-[clamp(2.75rem,8vw,6rem)] leading-[0.92] font-bold tracking-[-0.05em] text-balance"
          style={{ animationDelay: "80ms" }}
        >
          {title} {accent && <span className="text-mint">{accent}</span>}
        </h1>
        {children && (
          <div className="pop-in mt-8 max-w-2xl text-lg leading-relaxed text-pretty text-cream/60" style={{ animationDelay: "180ms" }}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
