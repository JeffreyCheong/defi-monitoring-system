# Technical Specification: Frontend-Only Risk Monitoring Dashboard for mHYPER USDC Strategy

## Overview

This technical specification (tech spec) outlines the implementation details for a **frontend-only** version of the risk monitoring dashboard, as described in the accompanying `dashboard-requirements.md` file. The dashboard focuses on real-time monitoring of key metrics (e.g., utilization rate, mHYPER peg deviation) for the Hyperithm mHYPER USDC strategy, enabling users to minimize risks via data-driven alerts and visualizations.

**Key Principles**:

- **Frontend-Only Architecture**: No backend server; all data fetching, processing, and storage happen client-side in the browser.
- **Real-Time Focus**: Polling-based updates (1-5 min intervals) for live metrics, with local caching for resilience.
- **User-Centric**: Simple, responsive UI for DeFi users; emphasizes quick insights and exit signals.
- **MVP Scope**: Covers 80% of requirements (core metrics, visuals, alerts); extensible for wallet integration.
- **Assumptions**: Personal use (single-user); browser support: Modern (Chrome 90+, Firefox 90+); no PII handling.

**Version**: 1.0 (MVP)  
**Date**: October 19, 2025  
**Dependencies**: Minimal; no external services beyond public APIs.

## Architecture

### High-Level Design

- **Single-Page Application (SPA)**: Loads once, updates dynamically via JavaScript.
- **Data Flow**:
  1. On load: Fetch initial metrics via API calls.
  2. Polling: `setInterval()` timers trigger refreshes (e.g., 1 min for critical metrics).
  3. Processing: Client-side computation (e.g., peg deviation %, composite score).
  4. Storage: localStorage for historical data (7-30 days) and user prefs (thresholds, portfolio inputs).
  5. Rendering: Reactive updates to UI components.
- **Error Resilience**: Fallback to cached data on API failures; offline mode via Service Workers (optional stretch goal).
- **Modularity**: Component-based structure for easy extension (e.g., add new metrics).

### File Structure

```
mhyper-risk-dashboard/
├── public/
│   ├── index.html          # Entry point
│   └── favicon.ico         # App icon
├── src/
│   ├── components/         # Reusable UI pieces
│   │   ├── MetricCard.jsx  # Individual metric displays
│   │   ├── RiskGauge.jsx   # Gauge charts
│   │   ├── PortfolioForm.jsx # User input sliders
│   │   └── AlertModal.jsx  # Notification popups
│   ├── hooks/              # Custom React hooks
│   │   ├── useMetrics.js   # Polling and fetching logic
│   │   └── useLocalStorage.js # Persistent storage
│   ├── utils/              # Helpers
│   │   ├── api.js          # Fetch wrappers (e.g., for Morpho, DexScreener)
│   │   └── riskCalculator.js # Composite score logic
│   ├── App.jsx             # Root component (layout + orchestration)
│   ├── index.js            # Entry (ReactDOM.render)
│   └── styles/             # CSS modules or global
│       ├── globals.css     # Global styles (Tailwind imports)
│       └── components.css  # Scoped styles
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind config (if used)
└── README.md               # Setup instructions
```

## Frontend Implementation

### Framework & Libraries

- **React.js (v18+)**: Core framework for component-based UI and state management.
  - Setup: `npx create-react-app mhyper-dashboard` or Vite (`npm create vite@latest` with React template).
  - State: `useState` and `useEffect` for local; `useContext` for global (e.g., metrics store).
- **Chart.js (v4+) + react-chartjs-2**: For visualizations (gauges, lines, heatmaps).
  - Install: `npm install chart.js react-chartjs-2`.
  - Usage: Radial gauges for risk scores; line charts for trends.
- **Axios (v1+)**: For API requests (handles GraphQL/REST uniformly).
  - Install: `npm install axios`.
- **Optional Enhancements**:
  - React Hook Form (v7+): For portfolio inputs (`npm install react-hook-form`).
  - WalletConnect (v2+): For balance fetching (`npm install @walletconnect/web3-provider`).

### Key Components

1. **App.jsx (Root)**:

   - Orchestrates layout: Header (title, refresh button), Sidebar (portfolio form), Main (metrics grid + charts), Footer (last updated timestamp).
   - Global context provider for metrics data.

2. **MetricCard.jsx**:

   - Props: `{ metric, value, trend, status (green/yellow/red) }`.
   - Renders: Value display, mini-sparkline (via Chart.js), threshold badge.

3. **RiskGauge.jsx**:

   - Props: `{ score, min=0, max=100 }`.
   - Custom Chart.js doughnut for arc gauge; color-coded segments.

4. **PortfolioForm.jsx**:

   - Inputs: Sliders for % exposure, dropdown for vault count.
   - OnChange: Recalculates exposure score; updates context.

5. **AlertModal.jsx**:
   - Triggers: On threshold breach (e.g., via useEffect watcher).
   - Content: Message (e.g., "Utilization >90%: Reduce position"), action buttons (e.g., "Exit to Morpho").

### Data Fetching & Hooks

- **useMetrics.js (Custom Hook)**:

  - Manages polling for all metrics.
  - Example:

    ```jsx
    import { useState, useEffect } from 'react';
    import axios from 'axios';

    export const useMetrics = () => {
      const [metrics, setMetrics] = useState({});

      useEffect(() => {
        // Example: Utilization fetch
        const fetchUtilization = async () => {
          const res = await axios.post('https://api.thegraph.com/subgraphs/name/morpho-org/morpho-blue-mainnet', { query: /* GQL */ });
          // Process and setMetrics
        };
        fetchUtilization();
        const interval = setInterval(fetchUtilization, 60000);
        return () => clearInterval(interval);
      }, []);

      return metrics;
    };
    ```

  - Extend for each metric (parallel fetches via Promise.all).

- **useLocalStorage.js**:

  - Wrapper for persisting arrays/objects (e.g., historical TVL data).

- **utils/api.js**:

  - Centralized fetchers (e.g., `fetchMorphoUtilization()`, `fetchDexPeg(pairAddress)`).
  - Error handling: Retry 3x, fallback to cache.

- **utils/riskCalculator.js**:
  - Functions: `calculateComposite(weights, values)` (e.g., 30% utilization + 20% peg).
  - Threshold logic: Return status color and alert text.

### Real-Time Updates

- Polling Intervals: As per requirements (e.g., 30s for peg, 5 min for loop exposure).
- UI Feedback: Loading skeletons during fetches; "Stale Data" badge if >5 min old.
- Optimization: Debounce user inputs; lazy-load charts.

## CSS & Styling

### Approach

- **Tailwind CSS (v3+)**: Utility-first for rapid, responsive styling. No custom CSS bloat.
  - Install: `npm install -D tailwindcss postcss autoprefixer; npx tailwindcss init -p`.
  - Config: Extend theme for DeFi colors (e.g., green: #10B981 for safe, red: #EF4444 for risk).
- **Fallback**: Vanilla CSS modules if Tailwind overhead is an issue.
- **Design System**:
  - Typography: Sans-serif (Inter or system-ui); H1: 2rem bold.
  - Colors: Semantic (success: green-500, warning: yellow-500, error: red-500).
  - Spacing: Tailwind defaults (p-4, m-2).
  - Dark Mode: Auto-detect via `prefers-color-scheme` media query.

### Global Styles (globals.css)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    font-family: "Inter", sans-serif;
  }
  body {
    background-color: #f9fafb;
    color: #111827;
  } /* Light default */
}

@layer components {
  .metric-card {
    @apply bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500;
  }
  .risk-gauge {
    @apply w-full h-32;
  }
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  body {
    background-color: #111827;
    color: #f9fafb;
  }
}
```

### Responsive Design

- Mobile-First: Tailwind breakpoints (sm:, md:, lg:).
- Examples:
  - Grid: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3` for metrics.
  - Charts: Responsive canvas sizing.
  - Touch-Friendly: Larger buttons/sliders on mobile.

## Deployment & Build

- **Build Process**: `npm run build` → Static files in `/build`.
- **Hosting**:
  - Vercel/Netlify: Drag-drop deploy; auto-CI/CD via GitHub.
  - GitHub Pages: Free for static sites.
- **Environment Vars**: None (client-side only); API keys (if any) via user prompt.
- **Bundle Size**: Target <500KB gzipped (React + Chart.js).

## Testing & Quality

- **Unit Tests**: Jest + React Testing Library (`npm install --save-dev @testing-library/react jest`).
  - Cover: Hooks (e.g., mock API responses), calculators.
- **E2E Tests**: Cypress (optional: `npm install cypress`); simulate polling and alerts.
- **Linting**: ESLint + Prettier; enforce Tailwind sorting.
- **Accessibility**: ARIA labels on charts; keyboard-navigable forms (WCAG 2.1 AA target).
- **Performance**: Lighthouse score >90 (audit post-build).

## Risks & Mitigations

- **API Rate Limits**: Monitor console; add user-throttled polling.
- **CORS Issues**: Rare; fallback to proxy (e.g., `https://cors-anywhere.herokuapp.com/` as env toggle).
- **Browser Compatibility**: Polyfill fetch for older IE (if needed).
- **Extensibility**: Modular hooks allow adding metrics (e.g., new API) without refactor.

## Next Steps

1. **Prototype**: Implement core (App + 2 metrics) in CodeSandbox.
2. **Review**: Validate against `dashboard-requirements.md`.
3. **Iterate**: Add alerts, then wallet integration.

_To download this as a Markdown file: Copy the content above into a text editor and save as `mhyper-dashboard-techspec.md`._
