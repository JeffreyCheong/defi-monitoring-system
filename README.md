# mHYPER Risk Monitoring Dashboard

A frontend-only, real-time risk monitoring dashboard for the Hyperithm mHYPER USDC strategy. This dashboard tracks key metrics like utilization rates, peg stability, loop exposure, funding rates, and TVL to help DeFi users minimize risks through data-driven alerts and visualizations.

![Dashboard Preview](https://img.shields.io/badge/Status-Production%20Ready-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🌟 Features

- **Real-Time Monitoring**: Polls external APIs every 1-5 minutes for live data
- **Intelligent Rate Limiting**: Automatic API quota management for free tier accounts
- **Composite Risk Score**: Weighted scoring system (0-100) across all metrics
- **Interactive Visualizations**: Gauge charts, sparklines, and trend indicators
- **Portfolio Management**: Configure exposure and diversification parameters
- **Smart Alerts**: Threshold-based notifications for risk events
- **Historical Tracking**: 7-30 day data retention for trend analysis
- **Rate Limit Monitor**: Real-time display of API usage and warnings
- **Graceful Fallbacks**: Simulated data when rate limits are exceeded
- **Dark Mode**: Automatic dark/light theme based on system preferences
- **Privacy-First**: All processing happens client-side, no backend required
- **Mobile Responsive**: Optimized for desktop, tablet, and mobile

## 📊 Monitored Metrics

| Metric                 | Description                      | Update Frequency | Data Source   |
| ---------------------- | -------------------------------- | ---------------- | ------------- |
| **Utilization Rate**   | % of vault assets borrowed       | 1 minute         | Morpho API    |
| **mHYPER Peg**         | Deviation from $1 USDC           | 30 seconds       | CoinGecko API |
| **Loop Exposure**      | % of TVL from recursive deposits | 5 minutes        | Etherscan API |
| **Funding Rates**      | 8h average perp funding rate     | 1 minute         | CoinGlass API |
| **TVL Change**         | 24h total value locked change    | 5 minutes        | DefiLlama API |
| **Portfolio Exposure** | User-configured position size    | On-demand        | User Input    |

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm/yarn
- Modern browser (Chrome 90+, Firefox 90+, Safari 14+)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/mhyper-risk-dashboard.git
   cd mhyper-risk-dashboard
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm run dev
   ```

4. **Open in browser**

   Navigate to `http://localhost:3000`

### Production Build

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting service.

## 🏗️ Project Structure

```
mhyper-risk-dashboard/
├── public/
│   └── index.html          # Entry HTML file
├── src/
│   ├── components/         # React UI components
│   │   ├── MetricCard.jsx  # Individual metric displays
│   │   ├── RiskGauge.jsx   # Composite risk gauge chart
│   │   ├── PortfolioForm.jsx # Portfolio configuration
│   │   └── AlertModal.jsx  # Alert notifications
│   ├── hooks/              # Custom React hooks
│   │   ├── useMetrics.js   # Data fetching & polling
│   │   └── useLocalStorage.js # Persistent storage
│   ├── utils/              # Utility functions
│   │   ├── api.js          # API fetch wrappers
│   │   └── riskCalculator.js # Risk scoring logic
│   ├── styles/
│   │   └── globals.css     # Global Tailwind styles
│   ├── App.jsx             # Root component
│   └── index.jsx           # React entry point
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🎨 Tech Stack

- **Frontend Framework**: React 18 with Hooks
- **Build Tool**: Vite (fast dev server & optimized builds)
- **Styling**: Tailwind CSS 3 (utility-first CSS)
- **Charts**: Chart.js 4 + react-chartjs-2
- **HTTP Client**: Axios
- **State Management**: React Context + localStorage
- **Linting**: ESLint

## ⚙️ Configuration

### Refresh Interval

Default: 60 seconds (1 minute)

Adjust in Settings panel or via localStorage:

```javascript
localStorage.setItem(
  'user-preferences',
  JSON.stringify({
    refreshInterval: 30000, // 30 seconds
    // ... other preferences
  })
);
```

### Portfolio Settings

Configure your position via the Portfolio Form:

- **Total Portfolio Value**: Your total DeFi portfolio in USD
- **mHYPER Exposure**: % of portfolio allocated to mHYPER (slider: 0-50%)
- **Vault Diversification**: Number of vaults used (slider: 1-10)

### Threshold Customization

Edit `src/utils/riskCalculator.js` to adjust alert thresholds:

```javascript
export const THRESHOLDS = {
  utilization: {
    green: { max: 80 },
    yellow: { min: 80, max: 90 },
    red: { min: 90 },
  },
  // ... customize other thresholds
};
```

## 📱 Usage Guide

### Dashboard Overview

1. **Risk Gauge (Left Sidebar)**

   - Shows composite risk score (0-100)
   - Color-coded: Green (<30), Yellow (30-70), Red (>70)
   - Displays risk status: SAFE, CAUTION, or DANGER

2. **Portfolio Form (Left Sidebar)**

   - Configure your position size and diversification
   - Quick presets: Conservative, Moderate, Aggressive
   - Real-time exposure calculations

3. **Metrics Grid (Main Area)**

   - 6 metric cards with live values
   - Status badges (GREEN/YELLOW/RED)
   - Mini sparkline charts for trends
   - Threshold information

4. **Recommended Action (Top Banner)**

   - Context-aware suggestions based on risk score
   - Updates dynamically as metrics change

5. **Header Controls**
   - Last update timestamp
   - Manual refresh button
   - Settings panel access

### Alert System

Alerts trigger when metrics breach thresholds:

- **Yellow Alerts**: Moderate risk, monitor closely
- **Red Alerts**: High risk, action recommended

Alerts appear in a modal with:

- Metric name and current value
- Severity level
- Actionable message
- Timestamp

Dismiss individual alerts or clear all at once.

### Historical Data

The dashboard stores up to 30 days of historical data in browser localStorage:

- Utilization rates
- Peg deviations
- TVL snapshots
- Funding rates

Access raw data via browser DevTools:

```javascript
// View stored history
console.log(localStorage.getItem('utilization-history'));
```

## 🌐 Data Sources & APIs

### Morpho Blue API (Utilization & Market Data)

- **Endpoint**: `https://api.morpho.org/graphql`
- **API Type**: Official Morpho GraphQL API
- **Rate Limit**: Generous (10,000 requests/day conservative estimate)
- **Auth**: None required (public API)
- **Documentation**: [Morpho API Docs](https://docs.morpho.org/tools/offchain/api/morpho)
- **Data Available**: Utilization, TVL, APY, borrow/supply rates, rewards, market parameters

### DexScreener (Peg Price)

- **Endpoint**: `https://api.dexscreener.com/latest/dex/pairs/ethereum/{pairAddress}`
- **Rate Limit**: Generous, no API key needed
- **Auth**: None required

### Etherscan (Loop Exposure)

- **Endpoint**: `https://api.etherscan.io/api`
- **Rate Limit**: 5 calls/sec (free tier), 100k calls/day
- **Auth**: API key optional (simulated data fallback)
- **Get API Key**: [etherscan.io/apis](https://etherscan.io/apis)

### CoinGlass (Funding Rates)

- **Endpoint**: `https://open-api-v4.coinglass.com/api/futures/funding-rate/history`
- **API Version**: v4.0 (latest)
- **Rate Limit**: 500 requests/day (free tier), higher with paid plans
- **Auth**: Optional API key via `coinglassSecret` header
- **Documentation**: [CoinGlass API v4 Docs](https://docs.coinglass.com/reference/getting-started-with-your-api)
- **Get API Key**: Register at [CoinGlass](https://www.coinglass.com/) → Account → API Key
- **Fallback**: Simulated data if unavailable

### DefiLlama (TVL)

- **Endpoint**: `https://api.llama.fi/protocol/hyperithm`
- **Rate Limit**: High, no key required
- **Auth**: None required

## 🔒 Security & Privacy

### Client-Side Only Architecture

- **No Backend**: All data processing happens in your browser
- **No Data Transmission**: Metrics never leave your device
- **No User Tracking**: No analytics or cookies

### Data Storage

- **localStorage**: Used for preferences and historical data
- **Clearing Data**: Settings panel → "Clear All Data & Reset"
- **Storage Size**: ~5-10 MB for 30 days of history

### API Key Safety

- API keys (if used) are stored in localStorage, NOT sent to any server
- Consider using read-only API keys for added security
- For production, use environment variables (not included in this frontend-only version)

## 🚢 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Framework preset: Vite
4. Deploy

### Netlify

1. Push code to GitHub
2. New site from Git at [netlify.com](https://netlify.com)
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy

### GitHub Pages

```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts:
# "deploy": "vite build && gh-pages -d dist"

# Deploy
npm run deploy
```

### Self-Hosted

After `npm run build`, serve the `dist/` folder with any static file server:

```bash
# Using Python
cd dist && python -m http.server 8000

# Using Node.js http-server
npx http-server dist -p 8000
```

## 🧪 Testing

### Manual Testing

1. **API Connectivity**: Check browser console for fetch errors
2. **Data Updates**: Verify "Last Updated" timestamp changes
3. **Alerts**: Manually trigger by editing thresholds in code
4. **Responsiveness**: Test on mobile devices or browser DevTools

### Unit Tests (Future Enhancement)

```bash
# Install testing dependencies
npm install --save-dev @testing-library/react @testing-library/jest-dom jest

# Run tests
npm test
```

## 🐛 Troubleshooting

### Common Issues

**Issue**: Metrics show "N/A" or stale data

- **Solution**: Check browser console for API errors. Some APIs may be rate-limited or down. Refresh or wait.

**Issue**: Dashboard is slow or laggy

- **Solution**: Increase refresh interval in Settings (e.g., 120s instead of 60s).

**Issue**: Dark mode not working

- **Solution**: Check OS/browser dark mode settings. Dashboard auto-detects via `prefers-color-scheme`.

**Issue**: Historical charts not displaying

- **Solution**: Data accumulates over time. Initially, charts may be sparse. Wait 1+ hour for meaningful trends.

**Issue**: CORS errors in console

- **Solution**: Some APIs may have CORS restrictions. Use a CORS proxy (see code comments) or deploy to production domain.

### Browser Console Commands

```javascript
// Clear all stored data
localStorage.clear();
location.reload();

// View current metrics
JSON.parse(localStorage.getItem('user-preferences'));

// Force refresh
window.location.reload(true);
```

## 🤝 Contributing

Contributions welcome! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow ESLint rules (`npm run lint`)
- Use Tailwind CSS for styling (avoid custom CSS)
- Keep components modular and reusable
- Add JSDoc comments for functions
- Test on multiple browsers before PR

## 📝 Roadmap

- [ ] Wallet integration (WalletConnect) for auto-balance fetching
- [ ] Email/Telegram/Discord alert notifications
- [ ] Export historical data to CSV
- [ ] Multi-vault comparison view
- [ ] Advanced charting with zoom/pan
- [ ] Backend version with database persistence
- [ ] Multi-user support with authentication
- [ ] PWA support for offline mode
- [ ] Unit & E2E test coverage

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Morpho Blue](https://morpho.org/) for lending protocol data
- [DexScreener](https://dexscreener.com/) for DEX price feeds
- [DefiLlama](https://defillama.com/) for TVL aggregation
- [CoinGlass](https://coinglass.com/) for derivatives data
- [Etherscan](https://etherscan.io/) for blockchain data

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/mhyper-risk-dashboard/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/mhyper-risk-dashboard/discussions)
- **Rate Limiting**: See [RATE_LIMITING.md](RATE_LIMITING.md)
- **API Setup**: See [API_SETUP.md](API_SETUP.md)
- **Twitter**: [@yourusername](https://twitter.com/yourusername)

---

**Disclaimer**: This dashboard is for informational purposes only. Not financial advice. Always DYOR (Do Your Own Research) before making investment decisions. The authors are not liable for any losses incurred from using this tool.

**Built with ❤️ for the DeFi community**
