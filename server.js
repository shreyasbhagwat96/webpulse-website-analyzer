const express = require("express");
const path = require("path");
const analyzeWebsite = require("./services/analyzer");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");

let isAnalyzing = false;

let requestTimes = [];

const MAX_REQUESTS = 10;
const TIME_WINDOW = 10 * 60 * 1000;

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/vendor/jspdf.js", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "node_modules",
            "jspdf",
            "dist",
            "jspdf.umd.min.js"
        )
    );

});

app.get("/api/status", (req, res) => {

    res.json({
        message: "WebPulse Server is Running"
    });

});

app.post("/api/analyze", async (req, res) => {
    const origin = req.get("origin");

const allowedOrigins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    process.env.RENDER_EXTERNAL_URL
].filter(Boolean);

if (origin && !allowedOrigins.includes(origin)) {

    return res.status(403).json({
        error: "Unauthorized request."
    });

}

if (!req.is("application/json")) {

    return res.status(415).json({
        error: "Unsupported request format."
    });

}

  const { url, device = "mobile" } = req.body || {};

if (!["mobile", "desktop"].includes(device)) {

    return res.status(400).json({
        error: "Invalid device selection."
    });

}

    if (typeof url !== "string" || !url.trim()) {
        return res.status(400).json({
            error: "Please enter a website URL."
        });
    }

    let parsedUrl;

    try {

        parsedUrl = new URL(url);

       if (
    parsedUrl.protocol !== "https:" ||
    parsedUrl.username ||
    parsedUrl.password ||
    (parsedUrl.port && parsedUrl.port !== "443")
) {
    throw new Error("Invalid URL");
}

    } catch {

        return res.status(400).json({
            error: "Please enter a valid HTTP or HTTPS website URL."
        });

    }

    // Restrict the initial local prototype to trusted test domains.
    const allowedHosts = [
    "example.com",
    "shreyasbhagwat96.github.io",
    "google.com",
    "www.google.com",
    "github.com",
    "www.github.com",
    "wikipedia.org",
    "www.wikipedia.org",
    "en.wikipedia.org",
    "amazon.in",
    "www.amazon.in",
    "microsoft.com",
    "www.microsoft.com",
    "apple.com",
    "www.apple.com",
    "stackoverflow.com",
    "www.flipkart.com",
    "www.infosys.com",
    "www.tcs.com"
];

    if (!allowedHosts.includes(parsedUrl.hostname)) {
        return res.status(400).json({
           error: "This website is not in the supported domain list."
        });
    }

    if (isAnalyzing) {
        return res.status(429).json({
            error: "Another analysis is already running."
        });
    }

    const now = Date.now();

requestTimes = requestTimes.filter(
    time => now - time < TIME_WINDOW
);

if (requestTimes.length >= MAX_REQUESTS) {

    return res.status(429).json({
        error: "Analysis limit reached. Please try again later."
    });

}

requestTimes.push(now);

    isAnalyzing = true;

    try {

       console.log("Analyzing:", parsedUrl.href);
console.log("Device:", device);

const results = await analyzeWebsite(
    parsedUrl.href,
    device
);

        console.log("Analysis completed successfully.");

        res.json(results);

    } catch (error) {

        console.error("Analysis error:", error.message);

        res.status(500).json({
            error: "Unable to analyze the website. Please try again."
        });

    } finally {
        isAnalyzing = false;
    }

});

app.listen(PORT, "127.0.0.1", () => {

    console.log(`WebPulse running at http://localhost:${PORT}`);

})
const HOST = process.env.RENDER === "true"
    ? "0.0.0.0"
    : "127.0.0.1";

app.listen(PORT, HOST, () => {

    console.log(`WebPulse running on port ${PORT}`);

});