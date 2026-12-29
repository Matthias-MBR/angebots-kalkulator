import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "AGB | WerkKalk – Angebots- & Stückkosten-Kalkulator",
  description:
    "Allgemeine Geschäftsbedingungen für die Nutzung des Angebots- & Stückkosten-Kalkulators.",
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
          <span>Zurück zum Kalkulator</span>
        </Link>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Nutzungsbedingungen
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Allgemeine Geschäftsbedingungen (AGB)
          </h1>
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            Hinweis: Strukturierte Platzhalter-AGB für B2B-Web-Tools. Bitte vor
            Aktivierung kostenpflichtiger Tarife (M-06) durch eigene
            Vertragsdaten ergänzen und juristisch prüfen lassen.
          </p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 1 Geltungsbereich &amp; Anbieter
              </h2>
              <p className="mt-2">
                Diese Allgemeinen Geschäftsbedingungen gelten für die Nutzung
                der Web-Anwendung „WerkKalk – Angebots- &amp;
                Stückkosten-Kalkulator“ bereitgestellt von [Firmenname /
                Betreiber, Anschrift]. Das Angebot richtet sich primär an
                Unternehmer, Selbstständige, Handwerksbetriebe und Werkstätten
                im Sinne des § 14 BGB.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 2 Leistungsumfang (Free &amp; Pro)
              </h2>
              <p className="mt-2">
                In der kostenlosen Basisversion (Free) stehen die
                Stückkosten-Kalkulation, der client-seitige PDF-Export mit
                dezenter Hinweiszeile sowie die lokale Speicherung von bis zu 3
                eigenen Vorlagen zur Verfügung. Erweiterte Funktionen
                (Pro-Tarif: eigenes Firmenlogo im PDF, unbegrenzte Vorlagen,
                CSV-Export, PDF ohne Hinweiszeile) können künftig über ein
                Monats-Abo (12 €/Monat) oder einen Einmal-Pass (39 €)
                freigeschaltet werden.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 3 Eigenverantwortung &amp; Steuer-/Rechtshinweis
              </h2>
              <p className="mt-2">
                Die Anwendung ist ein Kalkulations- und Dokumenten-Hilfsmittel.
                Sie ersetzt keine steuerliche, kaufmännische oder rechtliche
                Beratung. Der Nutzer ist selbst verantwortlich für die Prüfung
                aller berechneten Beträge, Steuersätze (einschließlich der
                Voraussetzungen des § 19 UStG) sowie der Pflichtangaben auf
                seinen Geschäftsangeboten.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 4 Lokale Datenhaltung &amp; Datensicherung
              </h2>
              <p className="mt-2">
                Da Firmendaten und Vorlagen ausschließlich lokal im
                <code>localStorage</code> des verwendeten Browsers gespeichert
                werden, besteht kein serverseitiges Backup durch den Betreiber.
                Beim Löschen von Browserdaten oder Gerätewechsel können lokal
                gespeicherte Vorlagen verloren gehen.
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
                Für die kostenlose Nutzung ist die Haftung im gesetzlich
                zulässigen Rahmen auf Vorsatz und grobe Fahrlässigkeit
                beschränkt.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                § 6 Schlussbestimmungen
              </h2>
              <p className="mt-2">
                Es gilt das Recht der Bundesrepublik Deutschland unter
                Ausschluss des UN-Kaufrechts. Sofern der Nutzer Kaufmann ist,
                ist Gerichtsstand der Sitz des Betreibers ([Ort]).
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
