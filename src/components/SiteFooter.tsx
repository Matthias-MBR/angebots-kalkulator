import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-slate-900">
            WerkKalk · Angebots- &amp; Stückkosten-Kalkulator
          </p>
          <p className="text-xs text-slate-500">
            Alle Berechnungen, Firmendaten und PDF-Angebote werden ausschließlich
            lokal in Ihrem Browser verarbeitet (0 € Infrastrukturkosten, keine
            Server-Speicherung).
          </p>
        </div>

        <nav
          aria-label="Rechtliche Hinweise"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600"
        >
          <Link href="/" className="transition-colors hover:text-slate-900">
            Kalkulator
          </Link>
          <Link
            href="/impressum"
            className="transition-colors hover:text-slate-900"
          >
            Impressum
          </Link>
          <Link
            href="/datenschutz"
            className="transition-colors hover:text-slate-900"
          >
            Datenschutz
          </Link>
          <Link href="/agb" className="transition-colors hover:text-slate-900">
            AGB
          </Link>
        </nav>
      </div>
    </footer>
  );
}
