import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Datenschutz | TARILOX Kalk – Angebots- & Stückkosten-Kalkulator",
  description:
    "Datenschutzerklärung gemäß DSGVO für TARILOX Kalk mit Hinweisen zur 100 % lokalen Browser-Verarbeitung, Vercel-Hosting, Feedback-Kanal und Stripe.",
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
          <span>Zurück zu TARILOX Kalk</span>
        </Link>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            DSGVO-Hinweise
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Datenschutzerklärung
          </h1>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-base font-bold text-slate-900">
                1. Datenschutz auf einen Blick (100 % lokale Verarbeitung)
              </h2>
              <p className="mt-2">
                TARILOX Kalk wurde nach dem Prinzip der Datensparsamkeit
                entwickelt. Sämtliche Stückkosten-Kalkulationen, Materialpreise,
                Firmendaten, Kundendaten, Vorlagen sowie die Erzeugung von
                DIN-A4-PDF-Angeboten und CSV-Exporten erfolgen{" "}
                <strong>ausschließlich lokal in Ihrem Browser</strong>. Ihre
                Kalkulations- und Angebotsdaten werden zu keinem Zeitpunkt an
                Server von RELSSEORB oder Dritte übertragen. Auch die
                verwendeten Schriftarten sind lokal in die Anwendung
                eingebunden; es erfolgt kein Abruf externer Schriftarten-Server.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                2. Verantwortliche Stelle
              </h2>
              <p className="mt-2">
                Matthias Brößler – RELSSEORB (Marke: TARILOX)
                <br />
                St.-Michael-Str. 3
                <br />
                84562 Mettenheim
                <br />
                Deutschland
                <br />
                E-Mail:{" "}
                <a
                  href="mailto:tarilox@relsseorb.de"
                  className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
                >
                  tarilox@relsseorb.de
                </a>
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                3. Lokale Browser-Speicherung (localStorage)
              </h2>
              <p className="mt-2">
                Um Ihre Firmendaten, Kundendaten, den aktuellen
                Kalkulations-Entwurf sowie Ihre gespeicherten Vorlagen dauerhaft
                auf Ihrem Gerät bereitzuhalten, nutzt TARILOX Kalk den lokalen
                Speicher (<code>localStorage</code>) Ihres Browsers. Diese Daten
                verbleiben vollständig auf Ihrem Endgerät und können jederzeit
                über die Browser-Einstellungen oder das Löschen der Vorlagen
                entfernt werden. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG
                (technisch erforderlich für die vom Nutzer gewünschte
                Speicherfunktion).
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                4. Hosting über Vercel Inc.
              </h2>
              <p className="mt-2">
                Diese Web-Anwendung wird über <strong>Vercel Inc.</strong>, 440
                N Barranca Ave #4133, Covina, CA 91723, USA, ausgeliefert. Beim
                Aufruf der Website verarbeitet Vercel technisch notwendige
                Verbindungsdaten (Server-Logfiles wie IP-Adresse, Zeitpunkt des
                Abrufs, angeforderte URL, Browsertyp und Referrer) auf Grundlage
                von Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer
                sicheren, schnellen und stabilen Bereitstellung der Anwendung).
                Die Datenübermittlung in die USA erfolgt auf Basis des EU-US
                Data Privacy Framework bzw. geeigneter Garantien nach Art. 46
                DSGVO (Standardvertragsklauseln).
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                5. Feedback- &amp; Fehlermeldungen
              </h2>
              <p className="mt-2">
                Wenn Sie aktiv das Formular „Feedback / Fehler melden“ im Footer
                nutzen, werden die von Ihnen eingegebenen Angaben (Kategorie,
                Nachricht sowie optional Ihre E-Mail-Adresse) zusammen mit der
                aufgerufenen Seiten-URL per verschlüsselter HTTPS-Verbindung an
                unseren Automatisierungs-Endpunkt (n8n Cloud,
                <code>relsseorb.app.n8n.cloud</code>) übermittelt. Die
                Verarbeitung erfolgt ausschließlich zur Bearbeitung Ihres
                Anliegens bzw. zur Fehlerbehebung auf Grundlage von Art. 6 Abs.
                1 lit. b bzw. lit. f DSGVO. Ohne aktives Absenden des Formulars
                findet keinerlei Übertragung statt.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                6. Zahlungsabwicklung für Pro-Tarife (Stripe)
              </h2>
              <p className="mt-2">
                Für kostenpflichtige Pro-Tarife (TARILOX Kalk Pro und TARILOX
                Kalk Einmal-Pass) erfolgt die Zahlungsabwicklung über{" "}
                <strong>
                  Stripe (Stripe Payments Europe, Ltd. / Stripe Managed Payments
                  als Merchant of Record)
                </strong>
                . Bei Buchung eines Pro-Tarifs erfolgen Abrechnung,
                Rechnungsstellung, Steuerabwicklung und Zahlungsverarbeitung
                direkt über Stripe auf Grundlage der dortigen
                Datenschutzbestimmungen (Art. 6 Abs. 1 lit. b DSGVO). Nach
                erfolgreicher Zahlung oder bei Nutzung der Funktion „Pro per
                E-Mail wiederherstellen“ prüft TARILOX Kalk den Kaufstatus
                einmalig per serverseitiger API-Anfrage direkt bei Stripe und
                speichert den Freischaltstatus anschließend ausschließlich lokal
                im <code>localStorage</code> Ihres Browsers – ohne eigene
                Kundendatenbank. TARILOX Kalk selbst speichert keine
                Kreditkarten- oder Bankdaten der Käufer.
              </p>
            </section>

            <section>
              <h2 className="text-base font-bold text-slate-900">
                7. Ihre Rechte nach der DSGVO
              </h2>
              <p className="mt-2">
                Sie haben im Rahmen der gesetzlichen Bestimmungen jederzeit das
                Recht auf Auskunft über Ihre gespeicherten personenbezogenen
                Daten (Art. 15 DSGVO), Berichtigung (Art. 16 DSGVO), Löschung
                (Art. 17 DSGVO), Einschränkung der Verarbeitung (Art. 18 DSGVO),
                Datenübertragbarkeit (Art. 20 DSGVO), Widerspruch (Art. 21
                DSGVO) sowie das Recht auf Beschwerde bei einer
                Datenschutz-Aufsichtsbehörde (Art. 77 DSGVO). Wenden Sie sich
                hierzu jederzeit an{" "}
                <a
                  href="mailto:tarilox@relsseorb.de"
                  className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900"
                >
                  tarilox@relsseorb.de
                </a>
                .
              </p>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
