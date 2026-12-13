function generatePDF(data) {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 15;

    let y = 45;


    // Header

    function addHeader() {

        doc.setFillColor(18, 22, 37);

        doc.rect(0, 0, pageWidth, 32, "F");

        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(24);

        doc.text("WebPulse", margin, 15);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);

        doc.text(
            "Website Performance & SEO Audit Report",
            margin,
            24
        );

        doc.setTextColor(40, 40, 40);

    }


    // Automatic page breaks

    function checkPageSpace(height = 15) {

        if (y + height > 277) {

            doc.addPage();

            addHeader();

            y = 45;

        }

    }


    // Section headings

    function addHeading(title) {

        checkPageSpace(20);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);
        doc.setTextColor(104, 22, 176);

        doc.text(title, margin, y);

        y += 5;

        doc.setDrawColor(200, 200, 210);

        doc.line(margin, y, pageWidth - margin, y);

        y += 9;

        doc.setTextColor(40, 40, 40);

    }


    // Wrapped text

    function addText(text, size = 11) {

        doc.setFont("helvetica", "normal");
        doc.setFontSize(size);

        const lines = doc.splitTextToSize(
            String(text),
            pageWidth - margin * 2
        );

        lines.forEach(line => {

            checkPageSpace(6);

            doc.text(line, margin, y);

            y += 6;

        });

    }


    // Score colours

    function addScore(label, score) {

        checkPageSpace(12);

        doc.setFontSize(12);

        doc.setTextColor(40, 40, 40);

        doc.text(label, margin, y);

        if (typeof score !== "number") {

            doc.setTextColor(100, 100, 100);

        } else if (score >= 90) {

            doc.setTextColor(22, 163, 74);

        } else if (score >= 50) {

            doc.setTextColor(217, 119, 6);

        } else {

            doc.setTextColor(220, 38, 38);

        }

        doc.setFont("helvetica", "bold");

        doc.text(
            score === null || score === undefined
                ? "N/A"
                : `${score}/100`,
            pageWidth - margin,
            y,
            { align: "right" }
        );

        doc.setFont("helvetica", "normal");

        doc.setTextColor(40, 40, 40);

        y += 10;

    }


    // Website information

    addHeader();

    addHeading("Website Information");

    addText(`Website: ${data.url}`);

    addText(`Device: ${data.device}`);

    addText(
        `Analysis Date: ${
            new Date(data.analyzedAt).toLocaleString()
        }`
    );

    addText("Analysis Engine: Google Lighthouse");

    y += 8;


    // Website scores

    addHeading("Website Overview");

    addScore("Performance", data.scores.performance);

    addScore("SEO", data.scores.seo);

    addScore("Accessibility", data.scores.accessibility);

    addScore("Best Practices", data.scores.bestPractices);

    y += 5;


    // Performance metrics

    addHeading("Performance Metrics");

    addText(
        `First Contentful Paint: ${data.metrics.fcp}`
    );

    addText(
        `Largest Contentful Paint: ${data.metrics.lcp}`
    );

    addText(
        `Total Blocking Time: ${data.metrics.tbt}`
    );

    addText(
        `Cumulative Layout Shift: ${data.metrics.cls}`
    );

    addText(
        `Speed Index: ${data.metrics.speedIndex}`
    );

    y += 8;


    // Issue summary

    const issues = data.issues || [];

    const critical = issues.filter(
        issue => issue.severity === "Critical"
    ).length;

    const improvement = issues.filter(
        issue => issue.severity === "Improvement"
    ).length;

    addHeading("Issue Summary");

    addText(`Total Detected Issues: ${issues.length}`);

    addText(`Critical Issues: ${critical}`);

    addText(`Needs Improvement: ${improvement}`);

    addText(
        "Priority labels are based on individual audit scores.",
        10
    );

    y += 8;


    // Detailed recommendations

    addHeading("Issues & Recommendations");

    if (issues.length === 0) {

        addText("No scored issues detected.");

    }

    issues.forEach((issue, index) => {

        checkPageSpace(35);

        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);

        const titleLines = doc.splitTextToSize(
            `${index + 1}. ${issue.title}`,
            pageWidth - margin * 2
        );

        titleLines.forEach(line => {

            checkPageSpace(7);

            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);

            doc.text(line, margin, y);

            y += 7;

        });

        addText(`Category: ${issue.category}`, 10);

        addText(`Priority: ${issue.severity}`, 10);

        if (issue.displayValue) {

            addText(`Details: ${issue.displayValue}`, 10);

        }

        const description = String(
            issue.description || ""
        ).replace(
            /\[([^\]]+)\]\([^)]+\)/g,
            "$1"
        );

        addText(description, 10);

        y += 6;

        checkPageSpace(5);

        doc.setDrawColor(220, 220, 220);

        doc.line(margin, y, pageWidth - margin, y);

        y += 8;

    });


    // Report notes

    addHeading("About This Report");

    addText(
        "Results are based on a simulated Lighthouse audit. " +
        "Scores may vary depending on network conditions, " +
        "device configuration and website changes.",
        10
    );


    // Footer and page numbers

    const totalPages = doc.getNumberOfPages();

    for (let i = 1; i <= totalPages; i++) {

        doc.setPage(i);

        doc.setDrawColor(200, 200, 210);

        doc.line(margin, 282, pageWidth - margin, 282);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(120, 120, 120);

        doc.text(
            "WebPulse | Developed by Shreyas Bhagwat",
            margin,
            288
        );

        doc.text(
            `Page ${i} of ${totalPages}`,
            pageWidth - margin,
            288,
            { align: "right" }
        );

    }


    // Generate filename and download

    const hostname = new URL(data.url).hostname;

    doc.save(
        `WebPulse-${hostname}-${data.device}-Report.pdf`
    );

}