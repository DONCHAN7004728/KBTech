import { Link } from "react-router-dom";

const LOGO_URL = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/KBLogo-xLFP4NtXfYlBNheFcMGC9snVPCatqF.jpg";

export function LogoMark({ className = "size-9" }) {
  return <img src={LOGO_URL} alt="Kanan Biotech logo" className={`logo-mark ${className} rounded-xl object-cover`} />;
}

export default function Logo({ tone = "dark", to = "/", subtitle = true, onClick }) {
  const textColor = tone === "dark" ? "text-cream" : "text-ink";
  const subColor = tone === "dark" ? "text-cream/50" : "text-ink/50";
  return (
    <Link
      to={to}
      onClick={onClick}
      className="group flex min-w-0 items-center gap-2.5 sm:gap-3"
      aria-label="Kanan Biotech — home"
    >
      <LogoMark tone={tone} className="size-9 transition-transform duration-500 group-hover:rotate-[-8deg]" />
      <span className="logo-copy flex min-w-0 flex-col leading-none">
        <span className={`logo-title truncate text-[13px] font-bold tracking-tight sm:text-[15px] ${textColor}`}>Kanan Biotech PVT. LTD.</span>
        {subtitle && (
          <span className={`logo-subtitle mt-1 truncate font-mono text-[8px] tracking-[0.13em] uppercase sm:text-[9px] sm:tracking-[0.16em] ${subColor}`}>
            Aquascience · Since 2024
          </span>
        )}
      </span>
    </Link>
  );
}
