import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Impressum | TARILOX Kalk – Angebots- & Stückkosten-Kalkulator",
  description:
    "Gesetzliche Anbieterkennzeichnung gemäß § 5 DDG für TARILOX Kalk (Matthias Brößler – RELSSEORB).",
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
          <span>Zurück zu TARILOX Kalk</span>
        </Link>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Rechtliche Angaben
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Impressum
          </h1>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-bold text-slate-900">
                Angaben gemäß § 5 DDG
              </h2>
              <p className="mt-2">
                Matthias Brößler – RELSSEORB (Marke: TARILOX)
                <br />
                St.-Michael-Str. 3
                <br />
                84562 Mettenheim
                <br />
                Deutschland
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">Kontakt</h2>
              <p className="mt-2">
                E-Mail:{" "}
                <a
                  href="mailto:tarilox@relsseorb.de"
                  className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
                >
                  tarilox@relsseorb.de
                </a>
                <br />
                Elektronisches Support- &amp; Feedback-Formular: über den
                Button „Feedback / Fehler melden“ im Footer dieser Website.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                Steuerlicher Hinweis &amp; Zahlungsabwicklung
              </h2>
              <p className="mt-2">
                Matthias Brößler – RELSSEORB ist Kleinunternehmer im Sinne von
                § 19 Abs. 1 UStG; eine eigene Umsatzsteuer-Identifikationsnummer
                liegt daher nicht vor. Für kostenpflichtige Pro-Tarife von
                TARILOX Kalk erfolgen Verkauf, Abrechnung, Rechnungsstellung und
                Ausweis der jeweiligen gesetzlichen Umsatzsteuer im Checkout
                direkt über{" "}
                <strong>
                  Stripe (Stripe Payments Europe, Ltd. / Stripe Managed Payments
                  als Merchant of Record)
                </strong>
                .
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                Redaktionell verantwortlich gemäß § 18 Abs. 2 MStV
              </h2>
              <p className="mt-2">
                Matthias Brößler
                <br />
                St.-Michael-Str. 3
                <br />
                84562 Mettenheim
                <br />
                Deutschland
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                Verbraucherstreitbeilegung / Universalschlichtungsstelle
              </h2>
              <p className="mt-2">
                Wir sind nicht bereit oder verpflichtet, an
                Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle
                teilzunehmen. TARILOX Kalk richtet sich vorwiegend an
                Unternehmer, Selbstständige und Gewerbebetreibende im Sinne des
                § 14 BGB.
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
