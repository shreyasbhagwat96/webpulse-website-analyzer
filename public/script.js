const form = document.getElementById("analyzeForm");
const websiteUrl = document.getElementById("websiteUrl");
const statusMessage = document.getElementById("status");
const analyzeBtn = document.getElementById("analyzeBtn");
const deviceButtons = document.querySelectorAll(".device-btn");
const deviceBadge = document.getElementById("deviceBadge");
const downloadBtn = document.getElementById("downloadBtn");

let latestReport = null;
let selectedDevice = "mobile";


deviceButtons.forEach(button => {

    button.addEventListener("click", function () {

        deviceButtons.forEach(btn => {

            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");

        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        selectedDevice = button.dataset.device;

    });

});
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (analyzeBtn.disabled || compareBtn.disabled) {
        return;
    }

    const url = websiteUrl.value.trim();

    if (!url) {
        showStatus("Please enter a website URL.", "#ef4444");
        return;
    }

    deviceButtons.forEach(button => {
    button.disabled = true;
});

    analyzeBtn.innerHTML = `
        <span class="spinner"></span>
        Analyzing...
    `;

    showStatus(
    `Analyzing website in ${selectedDevice} mode...`,
    "#a78bfa"
);

    resetResults();

    try {

        const response = await fetch("/api/analyze", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
    url: url,
    device: selectedDevice
})

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed.");
        }

        displayResults(data);

        showStatus(
            "Analysis completed successfully!",
            "#22c55e"
        );

        document.querySelector(".dashboard").scrollIntoView({
            behavior: "smooth"
        });

   } catch (error) {

    showStatus(error.message, "#ef4444");

    deviceBadge.textContent = "Analysis unsuccessful";

} finally {

       deviceButtons.forEach(button => {
    button.disabled = false;
});
        analyzeBtn.textContent = "Analyze Website →";

    }

});


function displayResults(data) {
    latestReport = data;

    downloadBtn.disabled = false;

    updateScore("performanceScore", data.scores.performance);

    updateScore("seoScore", data.scores.seo);

    updateScore("accessibilityScore", data.scores.accessibility);

    updateScore("bestPracticesScore", data.scores.bestPractices);


    document.getElementById("fcp").textContent =
        data.metrics.fcp;

    document.getElementById("lcp").textContent =
        data.metrics.lcp;

    document.getElementById("tbt").textContent =
        data.metrics.tbt;

    document.getElementById("cls").textContent =
        data.metrics.cls;

    document.getElementById("speedIndex").textContent =
        data.metrics.speedIndex;
        allIssues = data.issues || [];

analysisCompleted = true;

categoryFilter.value = "All";

displayIssueSummary();

displayIssues(allIssues);

deviceBadge.textContent = data.device === "desktop"
    ? "🖥️ Desktop Analysis"
    : "📱 Mobile Analysis";
}


function updateScore(id, score) {

    const element = document.getElementById(id);

    element.classList.remove("good", "average", "poor");

    element.textContent = score ?? "N/A";

    if (typeof score !== "number") {
        return;
    }

    if (score >= 90) {

        element.classList.add("good");

    } else if (score >= 50) {

        element.classList.add("average");

    } else {

        element.classList.add("poor");

    }

}


function showStatus(message, color) {

    statusMessage.textContent = message;
    statusMessage.style.color = color;

}


function resetResults() {
    latestReport = null;

downloadBtn.disabled = true;

    document.querySelectorAll(".score").forEach(element => {

        element.textContent = "--";

        element.classList.remove("good", "average", "poor");

    });

    document.querySelectorAll(".metric-card h2").forEach(element => {

        element.textContent = "--";

    });

    allIssues = [];

analysisCompleted = false;

categoryFilter.value = "All";

document.getElementById("totalIssues").textContent = "--";

document.getElementById("criticalIssues").textContent = "--";

document.getElementById("improvementIssues").textContent = "--";

deviceBadge.textContent = "Analysis in progress";

displayIssues([]);

}
function displayIssueSummary() {

    const critical = allIssues.filter(
        issue => issue.severity === "Critical"
    ).length;

    const improvement = allIssues.filter(
        issue => issue.severity === "Improvement"
    ).length;

    document.getElementById("totalIssues").textContent =
        allIssues.length;

    document.getElementById("criticalIssues").textContent =
        critical;

    document.getElementById("improvementIssues").textContent =
        improvement;

}


function displayIssues(issues) {

    issuesList.replaceChildren();

    if (issues.length === 0) {

        const message = document.createElement("div");

        message.className = "empty-state";

        message.textContent = !analysisCompleted
            ? "Analyze a website to view detailed recommendations."
            : "No scored issues detected in this category.";

        issuesList.appendChild(message);

        return;

    }

    issues.forEach(issue => {

        const severity = issue.severity === "Critical"
            ? "critical"
            : "improvement";

        const card = document.createElement("div");

        card.className = `issue-card ${severity}`;


        const header = document.createElement("div");

        header.className = "issue-header";


        const title = document.createElement("h3");

        title.textContent = issue.title;


        const badge = document.createElement("span");

        badge.className = `severity ${severity}`;

        badge.textContent = issue.severity;


        header.append(title, badge);


        const category = document.createElement("span");

        category.className = "issue-category";

        category.textContent = issue.category;


        const description = document.createElement("p");

        description.className = "issue-description";

        description.textContent = issue.description.replace(
            /\[([^\]]+)\]\([^)]+\)/g,
            "$1"
        );


        const value = document.createElement("p");

        value.className = "issue-value";

        value.textContent = issue.displayValue;


        card.append(
            header,
            category,
            description,
            value
        );

        issuesList.appendChild(card);

    });

}


categoryFilter.addEventListener("change", function () {

    const selected = categoryFilter.value;

    if (selected === "All") {

        displayIssues(allIssues);

    } else {

        const filteredIssues = allIssues.filter(
            issue => issue.category === selected
        );

        displayIssues(filteredIssues);

    }

});

downloadBtn.addEventListener("click", function () {

    if (!latestReport) {

        return;

    }

    try {

        generatePDF(latestReport);

    } catch (error) {

        console.error("PDF generation error:", error);

        alert("Unable to generate PDF report.");

    }

});

// Website Comparison

const compareForm = document.getElementById("compareForm");
const compareBtn = document.getElementById("compareBtn");
const compareStatus = document.getElementById("compareStatus");

const comparisonResults =
    document.getElementById("comparisonResults");

const comparisonBody =
    document.getElementById("comparisonBody");


async function fetchWebsiteReport(url, device) {

    const response = await fetch("/api/analyze", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            url: url,
            device: device
        })

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.error || "Website analysis failed."
        );

    }

    return data;

}


compareForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (analyzeBtn.disabled || compareBtn.disabled) {
        return;
    }

    const url1 = document
        .getElementById("websiteOne").value.trim();

    const url2 = document
        .getElementById("websiteTwo").value.trim();

    const device = selectedDevice;

    if (!url1 || !url2) {

        compareStatus.textContent =
            "Please enter both website URLs.";

        return;

    }

    if (new URL(url1).href === new URL(url2).href) {

        compareStatus.textContent =
            "Please enter two different websites.";

        return;

    }

    compareBtn.disabled = true;
    analyzeBtn.disabled = true;
    compareBtn.disabled = true;

    deviceButtons.forEach(button => {
        button.disabled = true;
    });

    comparisonResults.hidden = true;

    compareBtn.innerHTML = `
        <span class="spinner"></span>
        Comparing...
    `;

    compareStatus.style.color = "#a78bfa";

    try {

        compareStatus.textContent =
            `Analyzing website 1 in ${device} mode...`;

        const firstReport = await fetchWebsiteReport(
            url1,
            device
        );


        compareStatus.textContent =
            `Analyzing website 2 in ${device} mode...`;

        const secondReport = await fetchWebsiteReport(
            url2,
            device
        );


        displayComparison(firstReport, secondReport);


        compareStatus.textContent =
            "Website comparison completed successfully!";

        compareStatus.style.color = "#22c55e";

        comparisonResults.hidden = false;

        comparisonResults.scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {

        compareStatus.textContent = error.message;

        compareStatus.style.color = "#ef4444";

    } finally {

        compareBtn.disabled = false;
        analyzeBtn.disabled = false;
        compareBtn.disabled = false;

        deviceButtons.forEach(button => {
            button.disabled = false;
        });

        compareBtn.textContent = "Compare Websites →";

    }

});

function displayComparison(first, second) {

    document.getElementById("siteOneName").textContent =
        first.url;

    document.getElementById("siteTwoName").textContent =
        second.url;

    comparisonBody.replaceChildren();


    let firstWins = 0;
    let secondWins = 0;


    function addRow(label, value1, value2, compare = false) {

        const row = document.createElement("tr");

        const labelCell = document.createElement("td");
        const firstCell = document.createElement("td");
        const secondCell = document.createElement("td");

        labelCell.textContent = label;
        firstCell.textContent = value1 ?? "N/A";
        secondCell.textContent = value2 ?? "N/A";

        if (
            compare &&
            typeof value1 === "number" &&
            typeof value2 === "number"
        ) {

            if (value1 > value2) {

                firstCell.classList.add("better-score");
                secondCell.classList.add("lower-score");

                firstWins++;

            } else if (value2 > value1) {

                secondCell.classList.add("better-score");
                firstCell.classList.add("lower-score");

                secondWins++;

            }

        }

        row.append(labelCell, firstCell, secondCell);

        comparisonBody.appendChild(row);

    }


    // Compare Lighthouse Scores

    addRow(
        "Performance",
        first.scores.performance,
        second.scores.performance,
        true
    );

    addRow(
        "SEO",
        first.scores.seo,
        second.scores.seo,
        true
    );

    addRow(
        "Accessibility",
        first.scores.accessibility,
        second.scores.accessibility,
        true
    );

    addRow(
        "Best Practices",
        first.scores.bestPractices,
        second.scores.bestPractices,
        true
    );


    // Compare Performance Metrics

    addRow(
        "First Contentful Paint",
        first.metrics.fcp,
        second.metrics.fcp
    );

    addRow(
        "Largest Contentful Paint",
        first.metrics.lcp,
        second.metrics.lcp
    );

    addRow(
        "Total Blocking Time",
        first.metrics.tbt,
        second.metrics.tbt
    );

    addRow(
        "Cumulative Layout Shift",
        first.metrics.cls,
        second.metrics.cls
    );

    addRow(
        "Speed Index",
        first.metrics.speedIndex,
        second.metrics.speedIndex
    );


    // Compare Detected Issues

    addRow(
        "Detected Issues",
        first.issues?.length ?? "N/A",
        second.issues?.length ?? "N/A"
    );

    addRow(
        "Device",
        first.device,
        second.device
    );


    // Comparison Summary

    const winner =
        document.getElementById("comparisonWinner");

    let summary;

    if (firstWins > secondWins) {

        summary =
            `Website 1 leads in ${firstWins} categories. ` +
            `Website 2 leads in ${secondWins} categories.`;

    } else if (secondWins > firstWins) {

        summary =
            `Website 2 leads in ${secondWins} categories. ` +
            `Website 1 leads in ${firstWins} categories.`;

    } else {

        summary =
            "Neither website leads in more scored categories.";

    }

    winner.textContent = summary;

}

// Dark and Light Mode

const themeToggle = document.getElementById("themeToggle");

function updateThemeButton() {

    const isLight = document.body.classList.contains("light-mode");

    themeToggle.textContent = isLight ? "🌙" : "☀️";

    themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
    );

}

// Restore saved theme preference

if (localStorage.getItem("webpulse_theme") === "light") {

    document.body.classList.add("light-mode");

}

updateThemeButton();


// Switch theme

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("light-mode");

    const isLight = document.body.classList.contains("light-mode");

    localStorage.setItem(
        "webpulse_theme",
        isLight ? "light" : "dark"
    );

    updateThemeButton();

});