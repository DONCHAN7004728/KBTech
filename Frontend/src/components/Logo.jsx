import { Link } from "react-router-dom";

export function LogoMark({ className = "size-9", tone = "dark" }) {
  const bg = tone === "dark" ? "#5ff2b0" : "#07110e";
  const fg = tone === "dark" ? "#07110e" : "#5ff2b0";
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="10" fill={bg} />
      <rect x="9" y="10" width="7" height="17" rx="2.5" fill={fg} />
      <rect x="20" y="10" width="7" height="17" rx="2.5" fill={fg} opacity=".5" />
    </svg>
  );
}

export default function Logo({ tone = "dark", to = "/", subtitle = true, onClick }) {
  const textColor = tone === "dark" ? "text-cream" : "text-ink";
  const subColor = tone === "dark" ? "text-cream/50" : "text-ink/50";
  return (
    <Link
      to={to}
      onClick={onClick}
      className="group flex items-center gap-3"
      aria-label="Kanan Biotech — home"
    >
      <LogoMark tone={tone} className="size-9 transition-transform duration-500 group-hover:rotate-[-8deg]" />
      <span className="flex flex-col leading-none">
        <span className={`text-[15px] font-bold tracking-tight ${textColor}`}>Kanan Biotech</span>
        {subtitle && (
          <span className={`mt-1 font-mono text-[9px] tracking-[0.16em] uppercase ${subColor}`}>
            Aquascience · Since 2024
          </span>
        )}
      </span>
    </Link>
  );
}
