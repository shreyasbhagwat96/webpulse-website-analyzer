async function analyzeWebsite(url, device = "mobile") {

    const {
        default: lighthouse,
        desktopConfig
    } = await import("lighthouse");
    const chromeLauncher = await import("chrome-launcher");

    const chrome = await chromeLauncher.launch({
        chromeFlags: ["--headless"]
    });

    try {

        const options = {
            logLevel: "error",
            output: "json",
            onlyCategories: [
                "performance",
                "seo",
                "accessibility",
                "best-practices"
            ],
            port: chrome.port
        };

        const config = device === "desktop"
    ? desktopConfig
    : undefined;

const result = await lighthouse(url, options, config);
        if (!result || !result.lhr) {
            throw new Error("No analysis results received.");
        }

        const report = result.lhr;

        if (report.runtimeError) {
            throw new Error(report.runtimeError.message);
        }

        function getScore(category) {

            const score = report.categories[category]?.score;

            return typeof score === "number"
                ? Math.round(score * 100)
                : null;

        }

        function getMetric(metric) {

            return report.audits[metric]?.displayValue || "N/A";

        }


        // Extract website issues

        const issues = [];

        const categories = {
            performance: "Performance",
            seo: "SEO",
            accessibility: "Accessibility",
            "best-practices": "Best Practices"
        };

        for (const [key, categoryName] of Object.entries(categories)) {

            const auditRefs = report.categories[key]?.auditRefs || [];

            for (const reference of auditRefs) {

                const audit = report.audits[reference.id];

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

                    description: audit.description,

                    category: categoryName,

                    score: Math.round(audit.score * 100),

                    severity: audit.score < 0.5
                        ? "Critical"
                        : "Improvement",

                    displayValue: audit.displayValue || ""

                });

            }

        }

        // Show lowest-scoring audits first

        issues.sort((a, b) => a.score - b.score);


        return {

    url: report.finalDisplayedUrl || url,

    device: report.configSettings.formFactor || device,

    analyzedAt: new Date().toISOString(),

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

    } finally {

        await chrome.kill();

    }

}

module.exports = analyzeWebsite;