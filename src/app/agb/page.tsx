import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "AGB | TARILOX Kalk – Angebots- & Stückkosten-Kalkulator",
  description:
    "Allgemeine Geschäftsbedingungen für die Nutzung von TARILOX Kalk (Matthias Brößler – RELSSEORB).",
};

export default function AgbPage() {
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
            Nutzungsbedingungen
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Allgemeine Geschäftsbedingungen (AGB)
          </h1>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 1 Geltungsbereich &amp; Anbieter
              </h2>
              <p className="mt-2">
                Diese Allgemeinen Geschäftsbedingungen gelten für die Nutzung
                der Web-Anwendung <strong>TARILOX Kalk</strong> (Teil der
                TARILOX-Suite), bereitgestellt von Matthias Brößler – RELSSEORB
                (Marke: TARILOX), St.-Michael-Str. 3, 84562 Mettenheim,
                Deutschland, E-Mail:{" "}
                <a
                  href="mailto:tarilox@relsseorb.de"
                  className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
                >
                  tarilox@relsseorb.de
                </a>
                . Das Angebot richtet sich vorwiegend an Unternehmer,
                Solo-Selbstständige, Handwerksbetriebe und Werkstätten im Sinne
                des § 14 BGB.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 2 Leistungsumfang (Free &amp; Pro) und Abrechnung
              </h2>
              <p className="mt-2">
                In der kostenlosen Basisversion (<strong>Free</strong>) stehen
                die vollständige Stückkosten- &amp; Margenkalkulation,
                Staffelpreis-Vorschau, der client-seitige DIN-A4-PDF-Export mit
                dezenter Fußzeile („Erstellt mit TARILOX Kalk“) sowie die lokale
                Speicherung von bis zu 3 eigenen Vorlagen zur Verfügung.
              </p>
              <p className="mt-2">
                Erweiterte Funktionen (eigenes Firmenlogo im PDF-Briefkopf,
                unbegrenzte lokale Vorlagen, CSV-Export sowie PDF-Export ohne
                Hinweiszeile) sind in den kostenpflichtigen Tarifen{" "}
                <strong>TARILOX Kalk Pro – 12,00 € / Monat (inkl. MwSt.)</strong>{" "}
                und{" "}
                <strong>
                  TARILOX Kalk Einmal-Pass – 39,00 € einmalig (inkl. MwSt.)
                </strong>{" "}
                enthalten. Alle angegebenen Preise sind Endpreise inklusive der
                jeweiligen gesetzlichen Umsatzsteuer – im Checkout kommen keine
                versteckten Steueraufschläge hinzu. Die Bestell- und
                Zahlungsabwicklung, Rechnungsstellung sowie der Ausweis der
                jeweiligen gesetzlichen Umsatzsteuer aus dem Endpreis erfolgen
                im Checkout direkt über{" "}
                <strong>
                  Stripe (Stripe Payments Europe, Ltd. / Stripe Managed Payments
                  als Merchant of Record)
                </strong>
                . Die Freischaltung der Pro-Funktionen erfolgt automatisch nach
                erfolgreicher Zahlungsprüfung direkt im Browser (
                <code>localStorage</code>) und kann auf weiteren Geräten über
                die Kauf-E-Mail wiederhergestellt werden.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 3 Eigenverantwortung &amp; Steuer-/Rechtshinweis
              </h2>
              <p className="mt-2">
                TARILOX Kalk ist ein kaufmännisches Kalkulations- und
                Dokumenten-Hilfsmittel. Die Anwendung ersetzt keine steuerliche,
                betriebswirtschaftliche oder rechtliche Beratung. Der Nutzer ist
                selbst verantwortlich für die Überprüfung aller berechneten
                Preise, Steuersätze (einschließlich der Voraussetzungen des § 19
                UStG) sowie der gesetzlichen Pflichtangaben auf seinen
                Geschäftsangeboten.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 4 Lokale Datenhaltung &amp; Datensicherung
              </h2>
              <p className="mt-2">
                Firmendaten, Kundendaten, Entwürfe und Vorlagen werden
                ausschließlich lokal im <code>localStorage</code> des
                verwendeten Browsers gespeichert. Es besteht kein serverseitiges
                Backup durch den Betreiber. Beim Löschen von Browserdaten, bei
                Nutzung privater Browser-Modi oder bei einem Gerätewechsel
                können lokal gespeicherte Daten verloren gehen.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 5 Haftungsbeschränkung
              </h2>
              <p className="mt-2">
                Der Betreiber haftet unbeschränkt für Vorsatz und grobe
                Fahrlässigkeit sowie bei Verletzung von Leben, Körper oder
                Gesundheit. Bei leichter Fahrlässigkeit haftet der Betreiber nur
                bei Verletzung wesentlicher Vertragspflichten (Kardinalpflichten)
                und begrenzt auf den vertragstypischen, vorhersehbaren Schaden.
                Für die unentgeltliche Nutzung (Free-Tarif) ist die Haftung im
                gesetzlich zulässigen Rahmen auf Vorsatz und grobe
                Fahrlässigkeit beschränkt.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 6 Schlussbestimmungen
              </h2>
              <p className="mt-2">
                Es gilt das Recht der Bundesrepublik Deutschland unter
                Ausschluss des UN-Kaufrechts. Sofern der Nutzer Kaufmann,
                juristische Person des öffentlichen Rechts oder
                öffentlich-rechtliches Sondervermögen ist, ist ausschließlicher
                Gerichtsstand der Sitz des Betreibers (84562 Mettenheim).
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
