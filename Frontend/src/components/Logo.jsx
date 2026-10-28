import { Link } from "react-router-dom";

const LOGO_URL = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/KBLogo-xLFP4NtXfYlBNheFcMGC9snVPCatqF.jpg";

export function LogoMark({ className = "size-9" }) {
  return <img src={LOGO_URL} alt="Kanan Biotech logo" className={`${className} rounded-xl object-cover`} />;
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
        <span className={`text-[15px] font-bold tracking-tight ${textColor}`}>Kanan Biotech Pvt. Ltd.</span>
        {subtitle && (
          <span className={`mt-1 font-mono text-[9px] tracking-[0.16em] uppercase ${subColor}`}>
            Aquascience · Since 2024
          </span>
        )}
      </span>
    </Link>
  );
}
