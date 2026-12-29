# WerkKalk – Angebots- & Stückkosten-Kalkulator

Produktionsreife Next.js-Web-App (App Router, TypeScript, Tailwind CSS) für Solo-Selbstständige, Handwerk, Einzelfertiger und kleine Werkstätten – **100 % client-seitig mit 0 € laufenden Infrastrukturkosten**.

## Kernfunktionen

- **Stückkosten- & Kalkulations-Engine in Echtzeit**:
  - Materialkosten mit dynamischer Positionsliste inkl. Verschnitt (%)
  - Arbeitszeit (Minuten/Stunden) × Stundensatz + einmalige Rüstzeit (automatisch auf Stückzahl umgelegt)
  - Maschinen- & Energiekosten (Laufzeit × Maschinenstundensatz)
  - Zusatzkosten (Verpackung, Versand, Fremdleistungen) wahlweise pro Stück oder einmalig pro Auftrag
  - Zielmarge (%) oder Wunsch-Verkaufspreis (Netto) mit Rückrechnung der echten Marge
  - Steuerregelung: `19 % MwSt.`, `7 % MwSt.` oder `Kleinunternehmer (§ 19 UStG)`
  - Interaktive Staffelpreis-Vorschau (`1`, `5`, `10`, `25` Stück)
- **Live-Ergebnis-Cockpit**:
  - Selbstkosten/Stk., Netto-VK/Stk., Gesamt Netto & Brutto, absoluter Gewinn (€), echte Marge (%)
  - Gestapelter Kostenbalken (Material / Arbeit / Maschine / Zusatzkosten / Gewinn)
  - Warnbanner bei Marge `< 15 %` oder Kalkulation unter Selbstkosten
- **100 % client-seitiger DIN-A4 PDF-Angebots-Export (`jsPDF`)**:
  - DIN-5008-orientierter Briefkopf, Kundendaten, Positionstabelle, MwSt.-/§ 19-UStG-Summenblock & Fußzeile
  - Dauerhafte lokale Speicherung eigener Firmendaten in `localStorage`
- **Vorlagen & Free-vs.-Pro-Struktur (vorbereitet für M-06)**:
  - Speichern, Laden, Duplizieren & Löschen in `localStorage` inkl. 2 realistischer Praxis-Beispiele
  - Free (bis 3 Vorlagen, PDF mit dezenter Fußzeile) vs. Pro (12 €/Monat oder 39 € Einmal-Pass: Firmenlogo im PDF, unbegrenzte Vorlagen, CSV-Export, PDF ohne Hinweiszeile)
- **Rechtstexte-Routen**: `/impressum`, `/datenschutz`, `/agb`

## Lokale Entwicklung & Tests

```bash
npm install
npm test        # Vitest Unit-Tests für Kalkulation, Staffelpreise, § 19 UStG & PDF/CSV
npm run lint    # ESLint Prüfung
npm run build   # Produktions-Build (Vercel-kompatibel)
npm run dev     # Lokaler Entwicklungsserver
```

## Deployment auf Vercel

Das Repository kann direkt ohne weitere Umgebungsvariablen in Vercel importiert werden (`Framework Preset: Next.js`, Build-Command `npm run build`).
