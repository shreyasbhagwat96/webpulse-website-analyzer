# ⚡ WebPulse – Website Performance & SEO Analyzer

WebPulse is a full-stack website auditing tool that analyzes website performance, SEO, accessibility and technical best practices using Google Lighthouse.

## Features

- Real-time website analysis
- Performance and SEO scoring
- Accessibility analysis
- Technical best practices assessment
- Mobile and desktop analysis
- Detailed improvement recommendations
- Category-wise issue filtering
- Side-by-side website comparison
- Downloadable PDF audit reports
- Dark and light mode
- Responsive user interface
- URL validation and error handling

## Technology Stack

Frontend:
- HTML5
- CSS3
- JavaScript

Backend:
- Node.js
- Express.js
- REST API

Libraries:
- Google Lighthouse
- Chrome Launcher
- jsPDF

## View live Website 
-https://webpulse-website-analyzer.onrender.com/?utm_source=chatgpt.com

## Installation

1. Clone the repository.
2. Open the project folder in VS Code.
3. Install dependencies:

   npm install

4. Start the server:

   node server.js

5. Open http://localhost:3000 in your browser.

## Project Structure

```text
webpulse/
├── public/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── report.js
├── services/
│   └── analyzer.js
├── server.js
├── package.json
├── .gitignore
└── README.md
```

## How It Works

1. The user enters a supported website URL.
2. The frontend sends a request to the Express REST API.
3. Google Lighthouse performs a website audit.
4. The backend processes the audit results.
5. The dashboard displays scores, metrics and recommendations.
6. Users can compare websites or download a PDF report.

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Website Analysis
![Analysis](screenshots/analysis.png)

### Issues and Recommendations
![Issues](screenshots/issues.png)

### Website Comparison
![Comparison](screenshots/comparison.png)

### Light Mode
![Light Mode](screenshots/light-mode.png)

### PDF Report
![PDF Report](screenshots/pdf-report.png)

## Limitations

- Google Chrome and Node.js are required.
- Audit results may vary depending on network conditions.
- Some websites may block automated analysis.
- Website analysis is restricted to approved domains.
- The application is currently designed for local execution.

## Developer

Shreyas Santosh Bhagwat

B.Tech – Information Technology
