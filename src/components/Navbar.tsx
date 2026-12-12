import { ArrowRight } from "lucide-react";
import { NavLink, Link } from "react-router-dom";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-outline-variant/70 bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-[76px] max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:flex-nowrap lg:px-10">
        <div className="flex md:flex-1">
          <Link to="/" className="group inline-flex shrink-0 items-center gap-3 rounded-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-primary/35 bg-surface-container-low shadow-[0_0_18px_-4px_rgba(66,221,242,0.45)] transition-all duration-state-change group-hover:border-primary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="6" y="6" width="12" height="12" rx="2" stroke="#42DDF2" strokeWidth="1.6" />
                <rect x="9.5" y="9.5" width="5" height="5" rx="0.75" fill="#8978FF" className="ecu-core-pulse" />
                <path d="M9 2V6M15 2V6M9 18V22M15 18V22M2 9H6M2 15H6M18 9H22M18 15H22" stroke="#42DDF2" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="font-headline text-title-md leading-none tracking-tight text-on-surface">SYNAPSE AI</span>
              <span className="hidden font-mono text-mono-sm uppercase leading-none tracking-widest text-primary/90 sm:block">
                AUTOMOTIVE INTELLIGENCE
              </span>
            </span>
          </Link>
        </div>

        <nav aria-label="Primary" className="order-3 w-full md:order-2 md:w-auto md:flex md:justify-center">
          <div className="inline-flex items-center gap-1 rounded-full border border-outline bg-surface-container-low/90 p-1 shadow-inner">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-full px-4 py-1.5 font-label text-label-sm transition-all duration-state-change ${
                  isActive
                    ? "border border-primary/35 bg-primary-container/80 text-primary shadow-[0_0_14px_-4px_rgba(66,221,242,0.35)]"
                    : "border border-transparent text-on-surface-variant hover:bg-surface-container/70 hover:text-on-surface"
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/generator"
              className={({ isActive }) =>
                `rounded-full px-4 py-1.5 font-label text-label-sm transition-all duration-state-change ${
                  isActive
                    ? "border border-primary/35 bg-primary-container/80 text-primary shadow-[0_0_14px_-4px_rgba(66,221,242,0.35)]"
                    : "border border-transparent text-on-surface-variant hover:bg-surface-container/70 hover:text-on-surface"
                }`
              }
            >
              Generator
            </NavLink>
          </div>
        </nav>

        <div className="order-2 flex justify-end md:order-3 md:flex md:flex-1">
          <Link
            to="/generator"
            className="inline-flex items-center justify-center gap-2 rounded bg-gradient-to-r from-primary to-highlight px-4 py-2 text-on-primary font-label text-label-lg transition-all duration-state-change hover:opacity-95 hover:shadow-[0_0_20px_-4px_rgba(66,221,242,0.5)]"
          >
            <span>Start Verification</span>
            <ArrowRight className="h-[17px] w-[17px]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
