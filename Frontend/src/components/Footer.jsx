import { Link } from "react-router-dom";
import { ArrowUpRight, Mail } from "lucide-react";
import Logo from "./Logo.jsx";
import { useUI } from "../context/UIContext.jsx";

const EMAIL = "info@kananbiotech.com";

export default function Footer() {
  const { openWorkspace, openChat } = useUI();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-ink text-cream">
      <div className="grid-lines absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-5 pt-20 pb-10 md:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-6 max-w-sm text-pretty leading-relaxed text-cream/60">
              Established in 2021, KBTech PVT. LTD. supports fish farmers and aquatic ecosystems through aquafarming research, fish-health guidance, digital services and responsible innovation.
            </p>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-8 inline-flex items-center gap-3 rounded-full border border-cream/15 py-2 pr-5 pl-2 text-sm transition-colors hover:border-mint hover:text-mint"
            >
              <span className="grid size-8 place-items-center rounded-full bg-mint text-ink">
                <Mail className="size-4" aria-hidden="true" />
              </span>
              {EMAIL}
            </a>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.2em] text-cream/40 uppercase">Product</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <button type="button" onClick={openWorkspace} className="text-cream/75 hover:text-mint">
                    Workspace
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openChat()} className="text-cream/75 hover:text-mint">
                    Ask the assistant
                  </button>
                </li>
                <li>
                  <Link to="/faqs" className="text-cream/75 hover:text-mint">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.2em] text-cream/40 uppercase">Company</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link to="/about" className="text-cream/75 hover:text-mint">
                    About us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-cream/75 hover:text-mint">
                    Contact us
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.2em] text-cream/40 uppercase">Account</h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link to="/login" className="text-cream/75 hover:text-mint">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="text-cream/75 hover:text-mint">
                    Create account
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <Link
          to="/register"
          className="group mt-20 flex items-end justify-between gap-6 border-t border-cream/10 pt-10"
          aria-label="Connect with KBTech"
        >
          <span className="text-[clamp(3.2rem,13vw,10rem)] font-bold leading-[0.85] tracking-[-0.06em] text-cream transition-colors duration-500 group-hover:text-mint">
            KBTECH
          </span>
          <span className="mb-4 grid size-14 shrink-0 place-items-center rounded-full bg-mint text-ink transition-transform duration-500 group-hover:rotate-45 md:size-20">
            <ArrowUpRight className="size-6 md:size-8" aria-hidden="true" />
          </span>
        </Link>

        <div className="mt-10 flex flex-col justify-between gap-3 font-mono text-[11px] tracking-wider text-cream/40 uppercase sm:flex-row">
          <p>© {year} KBTech PVT. LTD. · Aquascience for a better tomorrow</p>
          <p>Fish · Farms · Innovation</p>
        </div>
      </div>
    </footer>
  );
}
