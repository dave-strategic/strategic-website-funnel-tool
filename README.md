# Strategic Website Funnel Test

A full-stack QA + performance + marketing readiness scanner for funnel pages (GoHighLevel, WordPress, Webflow, ClickFunnels, etc.).

## Features

- 20+ automated tests across 7 categories
- Weighted scoring (0–100) with A–F grade
- Per-test fix suggestions with actionable steps
- PDF report export (client-ready)
- Scan history (localStorage)
- Dark-themed dashboard UI

## Test Categories

| Category | Tests |
|---|---|
| Performance | HTTP status, Load time, SSL, Console errors, Network failures |
| SEO | Page title, Meta description, Open Graph tags |
| Tracking | Facebook Pixel, FB PageView, GTM/GA4 |
| Forms & UX | Form presence, Name/Email/Phone fields, Submit CTA, reCAPTCHA |
| Assets | Broken image detection |
| Legal | Privacy Policy link, Terms of Service link |
| Mobile | Viewport meta tag, Horizontal overflow |

## Requirements

- Node.js 18+
- npm 8+

## Quick Start

```bash
# Install all dependencies
npm run install:all

# Start both backend + frontend
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── index.js                 # Express server
│   │   ├── routes/scan.js           # POST /api/scan
│   │   ├── scanners/funnelScanner.js # Puppeteer engine
│   │   └── utils/
│   │       ├── scoring.js           # Weighted 0-100 score
│   │       └── suggestions.js       # Fix recommendations
└── frontend/
    └── src/
        ├── App.jsx
        ├── hooks/useHistory.js       # localStorage history
        ├── utils/pdfExport.js        # jsPDF export
        └── components/
            ├── ScoreRing.jsx
            ├── StatusBadge.jsx
            ├── URLInput.jsx
            ├── ScanProgress.jsx
            ├── SummaryHeader.jsx
            ├── ResultsTable.jsx
            ├── SuggestionsPanel.jsx
            └── HistoryDrawer.jsx
```

## API

### POST /api/scan
```json
{ "url": "https://your-funnel.com" }
```

Returns full scan result with tests, scoring, suggestions, and summary.

## Scoring Weights

```
Performance  25%
Forms        20%
SEO          15%
Tracking     15%
Mobile       10%
Assets       10%
Legal         5%
```

## Scaling to SaaS

1. Replace localStorage with PostgreSQL/Supabase
2. Add auth (Clerk or Supabase Auth)
3. Queue scans with Bull + Redis
4. Add scheduled re-scans with alerts
5. White-label PDF reports for agency clients
6. Deploy backend to Railway, frontend to Vercel

---
Built by Strategic Websites | strategicwebsites.com
