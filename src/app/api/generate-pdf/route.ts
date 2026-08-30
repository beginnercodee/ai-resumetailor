// src/app/api/generate-pdf/route.ts
import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { text = "", title = "Tailored Resume" } = await req.json().catch(() => ({}));

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Bad Request", details: "No resume text provided." },
        { status: 400 }
      );
    }

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4", // 210mm x 297mm standard
    });

    const margin = 16;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - 2 * margin;

    let yPosition = margin + 4;

    const checkPageBreak = (neededHeight: number) => {
      if (yPosition + neededHeight > pageHeight - margin) {
        doc.addPage();
        yPosition = margin + 4;
      }
    };

    const rawLines = text.split("\n");

    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i].trimEnd();

      if (!line.trim()) {
        // Blank line spacing
        yPosition += 3;
        continue;
      }

      if (line.startsWith("# ")) {
        // Main Name / Header
        checkPageBreak(12);
        const headingText = line.replace(/^#\s+/, "").replace(/\*\*/g, "");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.setTextColor(30, 58, 138); // Dark Navy Blue
        doc.text(headingText, margin, yPosition);
        yPosition += 8;
      } else if (line.startsWith("## ")) {
        // Section Title
        checkPageBreak(10);
        yPosition += 2;
        const sectionTitle = line.replace(/^##\s+/, "").replace(/\*\*/g, "").toUpperCase();
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(30, 64, 175); // Royal Blue
        doc.text(sectionTitle, margin, yPosition);

        // Section divider line
        doc.setDrawColor(203, 213, 225); // Slate 300
        doc.setLineWidth(0.3);
        doc.line(margin, yPosition + 1.5, pageWidth - margin, yPosition + 1.5);
        yPosition += 6;
      } else if (line.startsWith("### ")) {
        // Subheading (e.g. Job Title / Company)
        checkPageBreak(8);
        const subTitle = line.replace(/^###\s+/, "").replace(/\*\*/g, "");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42); // Slate 900
        doc.text(subTitle, margin, yPosition);
        yPosition += 5;
      } else if (line.startsWith("- ") || line.startsWith("* ")) {
        // Bullet Point
        const bulletContent = line.replace(/^[-*]\s+/, "").replace(/\*\*/g, "");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(30, 41, 59); // Slate 800

        const wrapped = doc.splitTextToSize(`•  ${bulletContent}`, maxWidth - 4);
        checkPageBreak(wrapped.length * 4.8);

        wrapped.forEach((wrappedLine: string, index: number) => {
          doc.text(wrappedLine, index === 0 ? margin : margin + 4, yPosition);
          yPosition += 4.5;
        });
        yPosition += 0.5;
      } else {
        // Regular Paragraph / Contact Info
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85); // Slate 700

        const cleanText = line.replace(/\*\*/g, "");
        const wrapped = doc.splitTextToSize(cleanText, maxWidth);
        checkPageBreak(wrapped.length * 4.8);

        wrapped.forEach((wrappedLine: string) => {
          doc.text(wrappedLine, margin, yPosition);
          yPosition += 4.5;
        });
      }
    }

    // Add page numbers on all pages
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // Slate 400
      doc.text(
        `Page ${p} of ${totalPages} • AI Resume Tailor`,
        pageWidth / 2,
        pageHeight - 8,
        { align: "center" }
      );
    }

    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${title.replace(/\s+/g, "_")}.pdf"`,
      },
    });
  } catch (err) {
    console.error("❌ generate-pdf error:", err);
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to generate PDF", details: errorMessage },
      { status: 500 }
    );
  }
}
