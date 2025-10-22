# Changelog

All notable changes to this project will be documented in this file.

## [1.1.0] - 2025-10-19

### 🎉 New Feature - Intelligent Rate Limiting

#### Automatic API Quota Management

- **Added**: Complete rate limiting system for all free tier APIs
- **Track**: Daily, per-minute, and per-second API usage
- **Persist**: Usage state across browser sessions via localStorage
- **Enforce**: Automatic limits before API calls to prevent 429 errors
- **Fallback**: Graceful degradation to simulated data when limits exceeded

#### Rate Limit Configuration

| API        | Daily Limit | Per Minute | Per Second |
| ---------- | ----------- | ---------- | ---------- |
| CoinGecko  | 43,200      | 30         | 1          |
| CoinGlass  | 500         | 10         | 1          |
| Etherscan  | 100,000     | 300        | 5          |
| Morpho API | 10,000      | 100        | 10         |
| DefiLlama  | 10,000      | 100        | 10         |

#### New Components

- **RateLimitMonitor**: Visual display of API usage and warnings
  - Real-time progress bars for each API
  - Color-coded status (green/yellow/red)
  - "Resets in X minutes" countdown
  - Per-minute usage tracking
  - Warning notifications at 80% usage

#### New Utilities

- **`src/utils/rateLimiter.js`**: Complete rate limiting system
  - `RateLimiter` class with tracking and enforcement
  - `getAllRateLimiterStats()`: Get usage across all APIs
  - `checkRateLimitWarnings()`: Detect near-limit conditions
  - `resetAllRateLimiters()`: Manual reset for testing

#### Updated API Calls

All API functions now use rate limiters:

- `fetchMorphoUtilization()` → Uses `rateLimiters.morpho`
- `fetchMorphoMarketData()` → Uses `rateLimiters.morpho` (new function)
- `fetchDexPeg()` → Uses `rateLimiters.dexscreener`
- `fetchLoopExposure()` → Uses `rateLimiters.etherscan`
- `fetchFundingRate()` → Uses `rateLimiters.coinglass`
- `fetchTVL()` → Uses `rateLimiters.defillama`

#### Benefits

✅ **Stay within free tier limits** automatically
✅ **No 429 errors** - dashboard handles limits proactively
✅ **Continuous operation** with simulated fallback data
✅ **Transparent usage tracking** - see exactly what you're using
✅ **Intelligent warnings** - notification before hitting limits

---

## [1.0.1] - 2025-10-19

### 🔧 Fixed - API Endpoints Updated

#### Morpho API - Using Official API

- **Changed**: Updated to official Morpho API from The Graph subgraph
- **Old Endpoint**: `https://gateway.thegraph.com/api/subgraphs/id/...`
- **New Endpoint**: `https://api.morpho.org/graphql`
- **Documentation**: [Morpho API Docs](https://docs.morpho.org/tools/offchain/api/morpho)
- **Impact**:
  - Direct access to Morpho's official data
  - Utilization pre-calculated (no need to compute)
  - Access to additional data (APY, rewards, market params)
  - More reliable and maintained
- **Benefits**: Better data quality, additional metrics available

#### CoinGlass API - Upgraded to v4.0

- **Changed**: Updated from deprecated v2 API to v4.0
- **Old Endpoint**: `https://api.coinglass.com/api/fundingRate/v2/home`
- **New Endpoint**: `https://open-api-v4.coinglass.com/api/futures/funding-rate/history`
- **Impact**:
  - More reliable funding rate data
  - Better rate limits (500 req/day free tier)
  - Requires optional API key via `coinglassSecret` header
- **Documentation**: [CoinGlass API v4 Docs](https://docs.coinglass.com/reference/getting-started-with-your-api)
- **Fallback**: Automatic simulated data if API unavailable

#### CoinGecko Integration - Replaced DexScreener

- **Changed**: Replaced DexScreener API with CoinGecko for mHYPER peg price
- **Old Endpoint**: `https://api.dexscreener.com/latest/dex/pairs/ethereum/{pairAddress}`
- **New Endpoint**: `https://api.coingecko.com/api/v3/simple/price`
- **Impact**:
  - More reliable price data from aggregated sources
  - Additional metrics (market cap, 24h volume, price change)
  - Free tier: 30 calls/minute (43,200/day)
  - No API key required for free tier
- **Documentation**: [CoinGecko API Docs](https://www.coingecko.com/en/api/documentation)
- **Fallback**: Automatic simulated peg data if API unavailable

#### The Graph - Migrated to Gateway

- **Changed**: Updated from hosted service to decentralized gateway
- **Old Endpoint**: `https://api.thegraph.com/subgraphs/name/morpho-org/morpho-blue-mainnet`
- **New Endpoint**: `https://gateway.thegraph.com/api/subgraphs/id/8bCMpoRz7BUVciZ4qAzEgM2Fef6CUNYrWjpkKYgWZhbJ`
- **Impact**:
  - More reliable Morpho Blue data
  - No breaking changes for users
  - Public gateway (no auth required)
- **Query Changes**: Updated from `vaults` to `markets` schema
- **Fallback**: Automatic simulated data if API unavailable

#### PostCSS Configuration

- **Fixed**: Changed from ES modules to CommonJS syntax
- **File**: `postcss.config.js`
- **Impact**: Resolves "Unexpected token 'export'" error on startup
- **Change**: `export default` → `module.exports`

#### Tailwind Configuration

- **Fixed**: Changed from ES modules to CommonJS syntax
- **File**: `tailwind.config.js`
- **Impact**: Ensures compatibility with PostCSS
- **Change**: `export default` → `module.exports`

### 📚 Documentation Updates

#### New Files

- **API_SETUP.md**: Comprehensive guide for configuring API keys
  - Step-by-step setup for CoinGlass and Etherscan
  - Rate limit explanations
  - Cost breakdowns
  - Troubleshooting guide

#### Updated Files

- **README.md**: Updated all API endpoint references
- **REQUIREMENT.md**: Updated data source documentation
- **SETUP.md**: Added troubleshooting for new API routes

### 🎯 Action Required (Optional)

**For Enhanced Data (Recommended but not required)**:

1. **Get CoinGlass API Key** (2 minutes):

   - Visit https://www.coinglass.com/
   - Register → API Management → Create Key
   - Add to `src/utils/api.js` line 151
   - Benefit: Real funding rates (vs simulated)

2. **Get Etherscan API Key** (2 minutes):
   - Visit https://etherscan.io/apis
   - Register → API Keys → Create
   - Add to `src/utils/api.js` line 95
   - Benefit: Real loop exposure data (vs simulated)

**Note**: Dashboard works perfectly without any API keys using fallback data!

### 🐛 Bug Fixes

- Fixed PostCSS module loading error on startup
- Fixed Tailwind CSS configuration compatibility
- Added error handling for API timeouts
- Improved fallback data generation

### ⚡ Performance

- Optimized API retry logic
- Better error messages in console
- Reduced unnecessary API calls with smarter caching

---

## [1.0.0] - 2025-10-19

### 🎉 Initial Release

#### Core Features

- Real-time monitoring of 6 key DeFi metrics
- Composite risk scoring system (0-100)
- Interactive portfolio configuration
- Threshold-based alert system
- Historical data tracking (30 days)
- Dark/light mode support
- Mobile-responsive design

#### Tech Stack

- React 18 with Hooks
- Vite build tool
- Tailwind CSS
- Chart.js for visualizations
- Axios for API requests
- localStorage for persistence

#### Data Sources

- Morpho Blue (utilization)
- DexScreener (peg prices)
- Etherscan (loop exposure)
- CoinGlass (funding rates)
- DefiLlama (TVL data)

#### Documentation

- README.md - Complete user guide
- SETUP.md - Installation guide
- QUICKSTART.md - 60-second start
- CONTRIBUTING.md - Developer guide
- TECH_SPEC.md - Architecture details
- REQUIREMENT.md - Product requirements

---

## Version History

- **v1.0.1** (2025-10-19): API endpoint fixes, improved documentation
- **v1.0.0** (2025-10-19): Initial release

---

## Upgrade Guide

### From v1.0.0 to v1.0.1

No breaking changes! Just pull the latest code:

```bash
git pull origin main
npm install  # In case of any dependency updates
npm run dev
```

**Optional**: Configure API keys for better data (see API_SETUP.md)

---

## Roadmap

### v1.1.0 (Planned)

- [ ] Wallet integration (WalletConnect)
- [ ] Email/Telegram notifications
- [ ] Export data to CSV
- [ ] Advanced charting with zoom

### v1.2.0 (Planned)

- [ ] Multi-vault comparison
- [ ] Backend option for persistence
- [ ] User authentication
- [ ] PWA offline support

### v2.0.0 (Future)

- [ ] Mobile app (React Native)
- [ ] Advanced analytics
- [ ] Social features
- [ ] Premium tier

---

## Support

Questions or issues?

- [GitHub Issues](https://github.com/yourusername/mhyper-risk-dashboard/issues)
- [Documentation](README.md)
- [API Setup Guide](API_SETUP.md)
