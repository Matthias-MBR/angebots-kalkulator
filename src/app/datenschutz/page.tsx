import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Datenschutz | WerkKalk – Angebots- & Stückkosten-Kalkulator",
  description:
    "Datenschutzerklärung gemäß DSGVO mit Hinweis zur 100 % lokalen Verarbeitung im Browser.",
};

export default function DatenschutzPage() {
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
            DSGVO-Hinweise
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Datenschutzerklärung
          </h1>
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            Hinweis: Strukturierte Muster-Vorlage mit Platzhaltern. Bitte vor
            dem produktiven Einsatz mit Ihren konkreten Betreiber- und
            Hosting-Angaben vervollständigen und rechtlich prüfen.
          </p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-bold text-slate-900">
                1. Datenschutz auf einen Blick (Local-First-Architektur)
              </h2>
              <p className="mt-2">
                Diese Web-Anwendung wurde nach dem Prinzip der Datensparsamkeit
                entwickelt. Sämtliche Kalkulationen, Materialpreise,
                Firmendaten, Kundendaten, Vorlagen sowie die Erstellung von
                PDF-Angeboten und CSV-Exporten erfolgen{" "}
                <strong>ausschließlich lokal in Ihrem Browser</strong>. Es
                werden keine Kalkulations- oder Angebotsdaten an eigene Server
                oder Dritte übertragen.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                2. Verantwortliche Stelle
              </h2>
              <p className="mt-2">
                [Vor- und Nachname / Firmenname]
                <br />
                [Straße und Hausnummer]
                <br />
                [PLZ und Ort]
                <br />
                E-Mail: [datenschutz@ihre-domain.de]
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                3. Lokale Speicherung im Browser (localStorage)
              </h2>
              <p className="mt-2">
                Um Ihre eingegebenen Firmendaten, den aktuellen Entwurf sowie
                Ihre gespeicherten Vorlagen komfortabel für den nächsten Besuch
                bereitzuhalten, nutzt die Anwendung den lokalen Speicher
                (<code>localStorage</code>) Ihres Browsers. Diese Daten
                verbleiben vollständig auf Ihrem Endgerät und können jederzeit
                über die Browser-Einstellungen oder das Löschen der Vorlagen
                entfernt werden. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG
                (technisch erforderlich für die ausdrücklich gewünschte
                Speicherfunktion).
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                4. Hosting &amp; Server-Logfiles
              </h2>
              <p className="mt-2">
                Diese Website wird über [Hosting-Anbieter, z. B. Vercel Inc.,
                440 N Barranca Ave #4133, Covina, CA 91723, USA] ausgeliefert.
                Beim Aufruf der Website erfasst der Hosting-Anbieter technisch
                notwendige Zugriffsdaten (Server-Logfiles wie IP-Adresse,
                Zeitpunkt des Abrufs, Browsertyp) auf Grundlage von Art. 6 Abs.
                1 lit. f DSGVO zur Sicherstellung eines stabilen und sicheren
                Betriebs.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                5. Zahlungsabwicklung für zukünftige Pro-Tarife
              </h2>
              <p className="mt-2">
                Sofern künftig kostenpflichtige Pro-Tarife über einen externen
                Merchant-of-Record-Zahlungsdienstleister (z. B. Lemon Squeezy
                oder Paddle) angeboten werden, erfolgt die Zahlungsabwicklung
                direkt über den jeweiligen Anbieter. Bis zur Aktivierung werden
                keinerlei Zahlungsdaten erhoben.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                6. Ihre Rechte nach der DSGVO
              </h2>
              <p className="mt-2">
                Sie haben im Rahmen der geltenden gesetzlichen Bestimmungen
                jederzeit das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung
                (Art. 16 DSGVO), Löschung (Art. 17 DSGVO), Einschränkung der
                Verarbeitung (Art. 18 DSGVO), Datenübertragbarkeit (Art. 20
                DSGVO) sowie Beschwerde bei einer Datenschutz-Aufsichtsbehörde
                (Art. 77 DSGVO).
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
