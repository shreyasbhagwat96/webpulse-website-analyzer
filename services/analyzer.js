async function analyzeWebsite(url, device = "mobile") {

    const apiKey = process.env.PAGESPEED_API_KEY;

    if (!apiKey) {
        throw new Error("PageSpeed API key is missing.");
    }

    const apiUrl = new URL(
        "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
    );

    apiUrl.searchParams.set("url", url);
    apiUrl.searchParams.set("key", apiKey);
    apiUrl.searchParams.set("strategy", device);
    apiUrl.searchParams.set("locale", "en");

    const categories = {
        performance: "Performance",
        seo: "SEO",
        accessibility: "Accessibility",
        "best-practices": "Best Practices"
    };

    for (const category of Object.keys(categories)) {

        apiUrl.searchParams.append("category", category);

    }

    // Request website analysis from Google

    const response = await fetch(apiUrl, {
        signal: AbortSignal.timeout(120000)
    });

    if (!response.ok) {

        throw new Error(
            `PageSpeed API request failed (${response.status}).`
        );

    }

    const data = await response.json();

    const report = data.lighthouseResult;

    if (!report) {

        throw new Error("No Lighthouse results received.");

    }

    if (report.runtimeError) {

        throw new Error("Lighthouse could not complete the audit.");

    }


    // Extract website scores

    function getScore(category) {

        const score = report.categories?.[category]?.score;

        return typeof score === "number"
            ? Math.round(score * 100)
            : null;

    }


    // Extract performance metrics

    function getMetric(metric) {

        return report.audits?.[metric]?.displayValue || "N/A";

    }


    // Extract website issues

    const issues = [];

    for (const [key, categoryName] of Object.entries(categories)) {

        const auditRefs =
            report.categories?.[key]?.auditRefs || [];

        for (const reference of auditRefs) {

            const audit = report.audits?.[reference.id];

            if (!audit) {
                continue;
            }

            if (
                typeof audit.score !== "number" ||
                audit.score >= 0.9 ||
                !["numeric", "binary"].includes(
                    audit.scoreDisplayMode
                )
            ) {
                continue;
            }

            issues.push({

                id: reference.id,

                title: audit.title,

                description: audit.description || "",

                category: categoryName,

                score: Math.round(audit.score * 100),

                severity: audit.score < 0.5
                    ? "Critical"
                    : "Improvement",

                displayValue: audit.displayValue || ""

            });

        }

    }

    issues.sort((a, b) => a.score - b.score);


    // Return results to the frontend

    return {

        url: report.finalDisplayedUrl ||
             report.finalUrl ||
             url,

        device: device,

        analyzedAt: report.fetchTime ||
                    new Date().toISOString(),

        scores: {

            performance: getScore("performance"),

            seo: getScore("seo"),

            accessibility: getScore("accessibility"),

            bestPractices: getScore("best-practices")

        },

        metrics: {

            fcp: getMetric("first-contentful-paint"),

            lcp: getMetric("largest-contentful-paint"),

            tbt: getMetric("total-blocking-time"),

            cls: getMetric("cumulative-layout-shift"),

            speedIndex: getMetric("speed-index")

        },

        issues: issues

    };

}

module.exports = analyzeWebsite;