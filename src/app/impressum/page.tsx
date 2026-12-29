import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Impressum | WerkKalk – Angebots- & Stückkosten-Kalkulator",
  description: "Gesetzliche Anbieterkennzeichnung gemäß § 5 DDG.",
};

export default function ImpressumPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Zurück zum Kalkulator</span>
        </Link>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Rechtliche Angaben
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Impressum
          </h1>
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            Hinweis: Bitte ersetzen Sie die in eckigen Klammern markierten
            Platzhalter vor dem produktiven Go-Live durch Ihre vollständigen
            Unternehmensangaben.
          </p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-bold text-slate-900">
                Angaben gemäß § 5 DDG
              </h2>
              <p className="mt-2">
                [Vor- und Nachname / Firmenname]
                <br />
                [Rechtsform, z. B. Einzelunternehmen / UG / GmbH]
                <br />
                [Straße und Hausnummer]
                <br />
                [PLZ und Ort]
                <br />
                Deutschland
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">Kontakt</h2>
              <p className="mt-2">
                Telefon: [+49 (0) XXX XXXXXXX]
                <br />
                E-Mail: [kontakt@ihre-domain.de]
                <br />
                Website: [https://ihre-domain.de]
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                Umsatzsteuer-Identifikationsnummer
              </h2>
              <p className="mt-2">
                Umsatzsteuer-Identifikationsnummer gemäß § 27 a
                Umsatzsteuergesetz:
                <br />
                [DE XXXXXXXXX] (oder Hinweis auf Kleinunternehmerregelung gemäß
                § 19 UStG, falls zutreffend)
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                Redaktionell verantwortlich gemäß § 18 Abs. 2 MStV
              </h2>
              <p className="mt-2">
                [Vor- und Nachname]
                <br />
                [Anschrift wie oben]
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                Verbraucherstreitbeilegung / Universalschlichtungsstelle
              </h2>
              <p className="mt-2">
                Wir sind nicht bereit oder verpflichtet, an
                Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle
                teilzunehmen. Das Angebot richtet sich vorwiegend an Unternehmer
                im Sinne des § 14 BGB.
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
