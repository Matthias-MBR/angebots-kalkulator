import { jsPDF } from "jspdf";
import type {
  CalculationInput,
  CalculationResult,
  CompanyProfile,
  CustomerDetails,
  OfferMetadata,
} from "@/types/calculator";
import {
  addDaysToIsoDate,
  formatCurrency,
  formatGermanDate,
  formatInteger,
} from "./format";

export const FREE_PDF_FOOTER_TEXT = "Erstellt mit TARILOX Kalk";

export interface OfferPdfPayload {
  calculation: CalculationInput;
  result: CalculationResult;
  company: CompanyProfile;
  customer: CustomerDetails;
  offer: OfferMetadata;
  isPro: boolean;
}

function pdfText(text: string): string {
  return text
    .replace(/[\u00A0\u202F]/g, " ")
    .replace(/[•·]/g, " | ")
    .replace(/[–—]/g, "-")
    .replace(/„|“|”/g, '"')
    .replace(/‚|‘|’/g, "'")
    .replace(/×/g, "x");
}

function slugifyFilename(value: string): string {
  return (
    value
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "Angebot"
  );
}

export function buildOfferPdfDocument(payload: OfferPdfPayload): jsPDF {
  const { calculation, result, company, customer, offer, isPro } = payload;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginLeft = 20;
  const marginRight = 20;
  const contentWidth = pageWidth - marginLeft - marginRight;
  const rightX = pageWidth - marginRight;

  // Color tokens (RGB)
  const slate900: [number, number, number] = [15, 23, 42];
  const slate700: [number, number, number] = [51, 65, 85];
  const slate500: [number, number, number] = [100, 116, 139];
  const slate200: [number, number, number] = [226, 232, 240];
  const slate100: [number, number, number] = [241, 245, 249];
  const accentBlue: [number, number, number] = [29, 78, 216];

  // Top crisp accent rule
  doc.setFillColor(...accentBlue);
  doc.rect(0, 0, pageWidth, 2.2, "F");

  // --- HEADER: Company Name / Logo (top right) ---
  let headerBottomY = 20;

  if (isPro && company.logoDataUrl) {
    try {
      const format = company.logoDataUrl.startsWith("data:image/png")
        ? "PNG"
        : "JPEG";
      const imgProps = doc.getImageProperties(company.logoDataUrl);
      const maxLogoW = 46;
      const maxLogoH = 18;
      const ratio = Math.min(maxLogoW / imgProps.width, maxLogoH / imgProps.height);
      const logoW = imgProps.width * ratio;
      const logoH = imgProps.height * ratio;
      doc.addImage(
        company.logoDataUrl,
        format,
        rightX - logoW,
        12,
        logoW,
        logoH
      );
      headerBottomY = Math.max(headerBottomY, 12 + logoH + 3);
    } catch {
      // Fallback to text company title if image format is unsupported
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...slate900);
  doc.text(
    pdfText(company.companyName || "Ihr Unternehmen"),
    marginLeft,
    18
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...slate500);
  const subHeaderParts = [
    company.contactName,
    company.phone,
    company.email,
  ].filter(Boolean);
  if (subHeaderParts.length > 0) {
    doc.text(pdfText(subHeaderParts.join("  |  ")), marginLeft, 23.5);
  }

  // Divider below header
  const dividerY = Math.max(28, headerBottomY + 2);
  doc.setDrawColor(...slate200);
  doc.setLineWidth(0.35);
  doc.line(marginLeft, dividerY, rightX, dividerY);

  // --- DIN 5008 ADDRESS BLOCK (left) + META BLOCK (right) ---
  const addressStartY = dividerY + 9;

  // Compact sender return line above recipient window
  const senderReturnLine = [
    company.companyName,
    company.street,
    company.postalCity,
  ]
    .filter(Boolean)
    .join(" - ");
  if (senderReturnLine) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...slate500);
    doc.text(pdfText(senderReturnLine), marginLeft, addressStartY);
    doc.setDrawColor(...slate200);
    doc.line(marginLeft, addressStartY + 1.4, marginLeft + 82, addressStartY + 1.4);
  }

  // Recipient address
  let recipientY = addressStartY + 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(...slate900);
  doc.text(
    pdfText(customer.companyOrName || "Kunde / Empfänger"),
    marginLeft,
    recipientY
  );
  recipientY += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...slate700);
  const recipientLines = [
    customer.contactPerson,
    customer.street,
    customer.postalCity,
    customer.email,
  ].filter(Boolean);
  for (const line of recipientLines) {
    doc.text(pdfText(line), marginLeft, recipientY);
    recipientY += 4.8;
  }

  // Right metadata card
  const metaBoxX = 122;
  const metaBoxW = rightX - metaBoxX;
  const metaStartY = addressStartY - 2;
  const validUntilIso = addDaysToIsoDate(offer.offerDate, offer.validityDays);

  const metaRows: Array<[string, string]> = [
    ["Angebotsnr.:", offer.offerNumber || "ANG-001"],
    ["Datum:", formatGermanDate(offer.offerDate)],
    ["Gültig bis:", formatGermanDate(validUntilIso)],
    ...(company.taxId ? [["Steuer-ID:", company.taxId] as [string, string]] : []),
  ];

  const metaBoxHeight = metaRows.length * 6 + 6;
  doc.setFillColor(...slate100);
  doc.roundedRect(metaBoxX, metaStartY, metaBoxW, metaBoxHeight, 1.5, 1.5, "F");

  let metaY = metaStartY + 5.5;
  for (const [label, val] of metaRows) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...slate500);
    doc.text(pdfText(label), metaBoxX + 3.5, metaY);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...slate900);
    doc.text(pdfText(val), rightX - 3.5, metaY, { align: "right" });
    metaY += 6;
  }

  // --- SUBJECT & INTRO ---
  let cursorY = Math.max(recipientY + 10, metaStartY + metaBoxHeight + 12);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...slate900);
  const subjectTitle = calculation.projectName
    ? `Angebot ${offer.offerNumber} - ${calculation.projectName}`
    : `Angebot ${offer.offerNumber}`;
  const wrappedSubject = doc.splitTextToSize(pdfText(subjectTitle), contentWidth);
  doc.text(wrappedSubject, marginLeft, cursorY);
  cursorY += wrappedSubject.length * 6 + 3;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...slate700);
  const greeting = customer.contactPerson
    ? `Sehr geehrte(r) ${customer.contactPerson},`
    : "Sehr geehrte Damen und Herren,";
  doc.text(pdfText(greeting), marginLeft, cursorY);
  cursorY += 5.5;

  if (offer.introText.trim()) {
    const introLines = doc.splitTextToSize(pdfText(offer.introText.trim()), contentWidth);
    doc.text(introLines, marginLeft, cursorY);
    cursorY += introLines.length * 4.8 + 6;
  } else {
    cursorY += 4;
  }

  // --- POSITIONS TABLE ---
  const colPosX = marginLeft;
  const colDescX = marginLeft + 11;
  const colQtyRightX = marginLeft + 112;
  const colUnitRightX = marginLeft + 141;
  const colTotalRightX = rightX;

  // Header band
  doc.setFillColor(...slate900);
  doc.rect(marginLeft, cursorY, contentWidth, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text("Pos.", colPosX + 2, cursorY + 5.3);
  doc.text("Leistung / Beschreibung", colDescX, cursorY + 5.3);
  doc.text("Menge", colQtyRightX, cursorY + 5.3, { align: "right" });
  doc.text("Einzelpreis", colUnitRightX, cursorY + 5.3, { align: "right" });
  doc.text("Gesamt (Netto)", colTotalRightX - 2, cursorY + 5.3, { align: "right" });

  cursorY += 13;

  // Position 1
  const descMaxWidth = 84;
  const titleLines = doc.splitTextToSize(
    pdfText(calculation.projectName || "Individuelle Fertigung / Dienstleistung"),
    descMaxWidth
  );
  const bodyDescParts: string[] = [];
  if (calculation.description.trim()) {
    bodyDescParts.push(calculation.description.trim());
  }
  if (offer.includeCostBreakdownNote) {
    const materialNames = calculation.materials
      .map((m) => m.name.trim())
      .filter(Boolean);
    if (materialNames.length > 0) {
      bodyDescParts.push(`Inkl. Material: ${materialNames.join(", ")}.`);
    }
    const extraNames = calculation.additionalCosts
      .map((c) => c.name.trim())
      .filter(Boolean);
    if (extraNames.length > 0) {
      bodyDescParts.push(`Inkl. Zusatzleistungen: ${extraNames.join(", ")}.`);
    }
  }
  const detailLines =
    bodyDescParts.length > 0
      ? doc.splitTextToSize(pdfText(bodyDescParts.join("\n")), descMaxWidth)
      : [];

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...slate900);
  doc.text("1", colPosX + 2, cursorY);
  doc.text(titleLines, colDescX, cursorY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...slate900);
  const qtyText = `${formatInteger(result.quantity)} ${calculation.unitLabel || "Stk."}`;
  doc.text(pdfText(qtyText), colQtyRightX, cursorY, { align: "right" });
  doc.text(pdfText(formatCurrency(result.netUnitPrice)), colUnitRightX, cursorY, {
    align: "right",
  });
  doc.setFont("helvetica", "bold");
  doc.text(pdfText(formatCurrency(result.netTotal)), colTotalRightX - 2, cursorY, {
    align: "right",
  });

  let rowBottomY = cursorY + titleLines.length * 4.8;
  if (detailLines.length > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...slate500);
    doc.text(detailLines, colDescX, rowBottomY + 1);
    rowBottomY += detailLines.length * 4.2 + 2;
  }

  cursorY = rowBottomY + 5;
  doc.setDrawColor(...slate200);
  doc.setLineWidth(0.35);
  doc.line(marginLeft, cursorY, rightX, cursorY);

  // --- TOTALS SUMMARY BLOCK (right-aligned) ---
  cursorY += 7;
  const summaryLabelX = marginLeft + 102;
  const summaryValueX = rightX - 2;

  const isKleinunternehmer =
    calculation.pricing.taxMode === "kleinunternehmer_19";

  // Net subtotal
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...slate700);
  doc.text(
    isKleinunternehmer ? "Zwischensumme" : "Zwischensumme (Netto)",
    summaryLabelX,
    cursorY
  );
  doc.text(pdfText(formatCurrency(result.netTotal)), summaryValueX, cursorY, {
    align: "right",
  });
  cursorY += 6;

  // Tax row (only if not Kleinunternehmer)
  if (!isKleinunternehmer) {
    const rateLabel =
      calculation.pricing.taxMode === "vat_7"
        ? "zzgl. 7 % MwSt."
        : "zzgl. 19 % MwSt.";
    doc.text(rateLabel, summaryLabelX, cursorY);
    doc.text(pdfText(formatCurrency(result.taxAmount)), summaryValueX, cursorY, {
      align: "right",
    });
    cursorY += 6.5;
  }

  // Highlighted Grand Total bar
  doc.setFillColor(...slate100);
  doc.roundedRect(summaryLabelX - 3, cursorY - 4.5, rightX - (summaryLabelX - 3), 9.5, 1.2, 1.2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...slate900);
  doc.text(
    isKleinunternehmer ? "Gesamtbetrag" : "Gesamtbetrag (Brutto)",
    summaryLabelX,
    cursorY + 1.8
  );
  doc.setTextColor(...accentBlue);
  doc.text(pdfText(formatCurrency(result.grossTotal)), summaryValueX, cursorY + 1.8, {
    align: "right",
  });
  cursorY += 12;

  // § 19 UStG Legal Notice
  if (isKleinunternehmer) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(...slate700);
    doc.text(
      "Hinweis: Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.",
      marginLeft,
      cursorY
    );
    cursorY += 7;
  }

  // --- TERMS & CLOSING ---
  cursorY += 3;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...slate900);
  doc.text("Zahlungs- & Angebotsbedingungen", marginLeft, cursorY);
  cursorY += 4.8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.8);
  doc.setTextColor(...slate700);
  const termsText = [
    offer.paymentTerms.trim(),
    `Dieses Angebot ist freibleibend und gültig bis zum ${formatGermanDate(validUntilIso)}.`,
  ]
    .filter(Boolean)
    .join(" ");
  const wrappedTerms = doc.splitTextToSize(pdfText(termsText), contentWidth);
  doc.text(wrappedTerms, marginLeft, cursorY);
  cursorY += wrappedTerms.length * 4.5 + 6;

  if (offer.closingText.trim()) {
    const wrappedClosing = doc.splitTextToSize(
      pdfText(offer.closingText.trim()),
      contentWidth
    );
    doc.text(wrappedClosing, marginLeft, cursorY);
    cursorY += wrappedClosing.length * 4.5 + 7;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...slate900);
  doc.text("Mit freundlichen Grüßen", marginLeft, cursorY);
  cursorY += 6;
  doc.setFont("helvetica", "bold");
  doc.text(
    pdfText(company.contactName || company.companyName || ""),
    marginLeft,
    cursorY
  );

  // --- FOOTER (anchored to bottom of A4) ---
  const footerTopY = pageHeight - 28;
  doc.setDrawColor(...slate200);
  doc.setLineWidth(0.35);
  doc.line(marginLeft, footerTopY, rightX, footerTopY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...slate500);

  // 3 compact columns in footer
  const col1X = marginLeft;
  const col2X = marginLeft + 60;
  const col3X = marginLeft + 118;

  const col1Lines = [company.companyName, company.street, company.postalCity].filter(
    Boolean
  );
  const col2Lines = [
    company.phone ? `Tel.: ${company.phone}` : "",
    company.email ? `E-Mail: ${company.email}` : "",
    company.website || "",
  ].filter(Boolean);
  const col3Lines = [
    company.bankName ? `Bank: ${company.bankName}` : "",
    company.iban ? `IBAN: ${company.iban}` : "",
    company.bic ? `BIC: ${company.bic}` : "",
  ].filter(Boolean);

  col1Lines.forEach((line, idx) => {
    doc.text(pdfText(line), col1X, footerTopY + 4.5 + idx * 3.8);
  });
  col2Lines.forEach((line, idx) => {
    doc.text(pdfText(line), col2X, footerTopY + 4.5 + idx * 3.8);
  });
  col3Lines.forEach((line, idx) => {
    doc.text(pdfText(line), col3X, footerTopY + 4.5 + idx * 3.8);
  });

  if (company.footerNote.trim()) {
    doc.text(
      pdfText(company.footerNote.trim()),
      marginLeft,
      footerTopY + 18.5
    );
  }

  // Free plan subtle footer notice (removed in Pro)
  if (!isPro) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(FREE_PDF_FOOTER_TEXT, rightX, pageHeight - 5.5, {
      align: "right",
    });
  }

  return doc;
}

export function downloadOfferPdf(payload: OfferPdfPayload): string {
  const doc = buildOfferPdfDocument(payload);
  const numberPart = slugifyFilename(payload.offer.offerNumber || "ANG");
  const projectPart = slugifyFilename(payload.calculation.projectName || "Angebot");
  const filename = `Angebot_${numberPart}_${projectPart}.pdf`;
  doc.save(filename);
  return filename;
}
