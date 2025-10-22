# Setup Guide

## Quick Setup (3 steps)

### 1. Install Dependencies

```bash
npm install
```

This installs:

- React 18.2.0
- Chart.js 4.4.0 + react-chartjs-2
- Axios 1.6.0
- Tailwind CSS 3.3.5
- Vite 5.0.0 (build tool)

### 2. Start Development Server

```bash
npm run dev
```

The dashboard will open automatically at `http://localhost:3000`

### 3. (Optional) Configure API Keys

For production use with higher rate limits, add an Etherscan API key:

1. Get free API key at [etherscan.io/apis](https://etherscan.io/apis)
2. Edit `src/utils/api.js`:
   ```javascript
   // Line 82: Replace 'YourApiKeyToken' with your actual key
   export async function fetchLoopExposure(
     address = '0x68eF2C38599a84F2E3B49a06eDdd53c1f6c92D66',
     apiKey = 'YOUR_ACTUAL_API_KEY_HERE'  // ← Put your key here
   )
   ```

**Note**: Without an API key, the dashboard still works with simulated loop exposure data.

## Verification Checklist

After running `npm run dev`, verify:

- [ ] Dashboard loads at http://localhost:3000
- [ ] Risk gauge displays a score (0-100)
- [ ] All 6 metric cards show values or "N/A"
- [ ] Portfolio sliders are interactive
- [ ] Browser console shows no critical errors (404s and rate limits are OK initially)
- [ ] Dark mode works (toggle OS dark mode to test)

## Troubleshooting

### Port 3000 already in use

```bash
# Use different port
npm run dev -- --port 3001
```

### Dependencies fail to install

```bash
# Clear cache and retry
rm -rf node_modules package-lock.json
npm install
```

### Metrics show "N/A"

- **Normal on first load**: Data populates within 1-2 minutes
- **Check browser console**: Look for API errors
- **API rate limits**: Wait a few minutes and refresh
- **CORS issues**: Deploy to production domain (not localhost)

### Build fails

```bash
# Ensure Node.js 16+ is installed
node --version

# Clean build
rm -rf dist
npm run build
```

## Next Steps

1. **Customize thresholds**: Edit `src/utils/riskCalculator.js`
2. **Adjust refresh rate**: Settings panel (gear icon) → Refresh Interval
3. **Configure portfolio**: Use Portfolio Form in left sidebar
4. **Deploy to production**: See README.md → Deployment section

## Development Commands

| Command           | Description                   |
| ----------------- | ----------------------------- |
| `npm run dev`     | Start dev server (hot reload) |
| `npm run build`   | Production build → `dist/`    |
| `npm run preview` | Preview production build      |
| `npm run lint`    | Check code quality            |

## Architecture Overview

```
Browser
  ↓
React App (src/App.jsx)
  ↓
useMetrics Hook (polling every 60s)
  ↓
API Utils (src/utils/api.js)
  ↓
External APIs (Morpho, DexScreener, etc.)
  ↓
Data Processing & Risk Calculation
  ↓
Components Render (metrics, charts, alerts)
  ↓
localStorage (historical data persistence)
```

## System Requirements

- **Node.js**: 16.0.0 or higher
- **npm**: 7.0.0 or higher
- **Browser**:
  - Chrome 90+
  - Firefox 90+
  - Safari 14+
  - Edge 90+
- **RAM**: 4 GB minimum (for dev server)
- **Disk Space**: ~500 MB (node_modules + build artifacts)

## Production Checklist

Before deploying to production:

- [ ] Run `npm run build` successfully
- [ ] Test production build: `npm run preview`
- [ ] Verify all metrics load correctly
- [ ] Check mobile responsiveness (DevTools)
- [ ] Test dark mode toggle
- [ ] Verify localStorage persistence (refresh page)
- [ ] Review browser console for errors
- [ ] Test alert system (wait for threshold breach)
- [ ] Check Lighthouse score (target: 90+)

## Support

Questions? Check:

1. [README.md](README.md) - Full documentation
2. [GitHub Issues](https://github.com/yourusername/mhyper-risk-dashboard/issues)
3. Browser console (F12) for error messages

---

**Happy monitoring! 📊**
