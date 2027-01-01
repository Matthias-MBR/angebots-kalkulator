import Link from "next/link";
import { Calculator, Crown, ShieldCheck } from "lucide-react";

interface SiteHeaderProps {
  isPro?: boolean;
  onOpenUpgrade?: () => void;
  showAppActions?: boolean;
}

export function SiteHeader({
  isPro = false,
  onOpenUpgrade,
  showAppActions = false,
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-md"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
            <Calculator className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-bold tracking-tight text-slate-900 sm:text-[15px]">
              TARILOX Kalk
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              TARILOX · Klare Zahlen. Schnelle Entscheidungen.
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 md:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>100 % lokal im Browser</span>
          </div>

          {showAppActions && onOpenUpgrade ? (
            <button
              id="header-upgrade-btn"
              type="button"
              onClick={onOpenUpgrade}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                isPro
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  : "border border-slate-200 bg-white text-slate-800 shadow-2xs hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
              }`}
            >
              <Crown
                className={`h-3.5 w-3.5 ${
                  isPro ? "text-emerald-600" : "text-amber-500"
                }`}
                aria-hidden="true"
              />
              <span>{isPro ? "Pro aktiv (Vorschau)" : "Pro-Tarif"}</span>
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex min-h-[38px] items-center rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 sm:text-sm"
            >
              Zum Kalkulator
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
