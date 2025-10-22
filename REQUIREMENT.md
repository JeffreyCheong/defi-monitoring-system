# Requirements for Building a Risk Monitoring Dashboard for mHYPER USDC Strategy

To build a dashboard focused on real-time monitoring of the "User Strategies to Minimize Risk" (from the mHYPER/Hyperithm analysis), we'll emphasize automated, low-latency data ingestion (e.g., polling every 1-5 minutes) to track key metrics like utilization, peg stability, loop exposure, funding rates, and TVL. The dashboard should alert on thresholds (e.g., via email/Slack) and visualize trends for proactive derisking. Position sizing/diversification will be semi-static (user-input based), but integrated for portfolio health checks.

Requirements are categorized for clarity: **Core Functionality**, **Data Sources & Integration**, **Metrics & Thresholds**, **Visualizations & UI**, **Alerts & Automation**, **Tech Stack & Infrastructure**, and **Security & Maintenance**. This assumes a web-based dashboard (e.g., for personal or team use) with scalability for real-time updates.

## 1. Core Functionality

- **Real-Time Monitoring Engine**: Poll external APIs/subgraphs every 1-5 minutes for live data; use WebSockets (if API-supported) for push updates to reduce latency. Cache data in a lightweight DB (e.g., Redis) for 5-min queries.
- **User Portfolio Integration**: Allow manual input of position size (e.g., % of portfolio in mHYPER) and diversification (e.g., % across 3+ vaults like Gauntlet USDC). Auto-calculate exposure risk score (e.g., 0-100 scale based on thresholds).
- **Exit Signal Generator**: Composite score for "exit triggers" (e.g., if 3+ metrics breach thresholds, flag "HIGH RISK" and suggest actions like "Reduce to 5% portfolio").
- **Historical Data Retention**: Store 7-30 days of metrics for trend analysis (e.g., TVL stagnation over 24h).
- **Customization**: User-configurable thresholds and alert channels (email, Telegram, Discord).

## 2. Data Sources & Integration

- **Morpho Blue API (for Utilization Rate & Market Data)**: Use official Morpho GraphQL API (https://api.morpho.org/graphql). Docs: https://docs.morpho.org/tools/offchain/api/morpho. Example query:
  ```
  query {
    marketByUniqueKey(
      uniqueKey: "0x95c28d447950ca6c8bbfd25fc05b80b1fd7a1cdd17a3610b4b3f1ffc8dc2e2ed"
      chainId: 1
    ) {
      state {
        utilization
        borrowAssetsUsd
        supplyAssetsUsd
        borrowApy
        supplyApy
      }
    }
  }
  ```
  - Integration: Fetch via Axios; utilization is provided directly as decimal (0-1), multiply by 100 for percentage. API also provides TVL, APY, and reward data.
- **DexScreener API (for mHYPER Peg)**: Endpoint: `https://api.dexscreener.com/latest/dex/pairs/ethereum/{pairAddress}` (replace with mHYPER/USDC pair, e.g., from DexScreener charts: 0x17ff... for similar HYPER pair). Returns real-time price, liquidity, and volume.
  - Integration: Poll for `priceUsd` vs. USDC ($1); calculate deviation %.
- **Etherscan API (for Loop Exposure)**: Endpoint: `https://api.etherscan.io/api?module=account&action=txlist&address=0x68e...&sort=desc&apikey=YOUR_KEY`. Filter for inflows to mHYPER contract (e.g., transfers >$1M USDC to lending market address).
  - Integration: Parse txlist for last 24h inflows; compute % of vault TVL. Pro API ($20/mo) for real-time (5s delay) and higher limits (5 calls/sec).
- **CoinGlass API v4 (for Funding Rates)**: Use CoinGlass v4 endpoint (https://open-api-v4.coinglass.com/api/futures/funding-rate/history?symbol=BTC&interval=8h) for real-time 8h normalized rates across exchanges. Requires optional API key for higher limits.
  - Integration: Poll for latest rate; average across exchanges. Documentation: https://docs.coinglass.com/reference/getting-started-with-your-api
  - API Key: Register at CoinGlass.com (free tier: 500 requests/day).
- **DefiLlama API (for TVL Stagnation)**: Endpoint: `https://api.llama.fi/protocol/hyperithm` for current/historical TVL (JSON with timestamps). Protocol ID: "hyperithm".
  - Integration: Fetch daily/hourly snapshots; detect stagnation if <1% change in 24h.
- **Additional Sources**:
  - Nexus Mutual API (for insurance coverage): `https://api.nexusmutual.io/v1/covers` to check policy status (if user has coverage).
  - Wallet Integration (optional): Connect via WalletConnect for auto-fetching user mHYPER balance.

## 3. Metrics & Thresholds

Map directly to user strategies; all with real-time computation and historical trending.

| Metric                    | Description                                                                 | Thresholds/Alerts                                          | Real-Time Update Frequency    |
| ------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------- |
| **Utilization Rate**      | % of vault borrowed (Morpho subgraph).                                      | Green: <80%; Yellow: 80-90%; Red: >90% (exit signal).      | Every 1 min (subgraph polls). |
| **mHYPER Peg Deviation**  | % difference from $1 USDC (DexScreener).                                    | Green: <0.5%; Yellow: 0.5-1%; Red: >1% (depeg risk).       | Every 30s (API fast).         |
| **Loop Exposure**         | % of vault TVL from Hyperithm wallet inflows to mHYPER markets (Etherscan). | Green: <30%; Yellow: 30-40%; Red: >40% (dilution risk).    | Every 5 min (tx polling).     |
| **Funding Rates**         | 8h avg rate for key perps (e.g., ETH-USD on dYdX/CoinGlass).                | Green: >0%; Yellow: 0 to -0.5%; Red: <-0.5% (bear signal). | Every 1 min (market data).    |
| **TVL Growth/Stagnation** | 24h % change in Hyperithm Morpho vault TVL (DefiLlama).                     | Green: >1%; Yellow: 0-1%; Red: <0% (stagnation/exit).      | Every 5 min (API).            |
| **Portfolio Exposure**    | User-input % in mHYPER vs. diversified vaults.                              | Green: <5-10% total, >3 vaults; Red: >10% or <2 vaults.    | On-demand (user update).      |
| **Composite Risk Score**  | Weighted avg (e.g., 30% utilization, 20% peg, etc.); 0-100 scale.           | Green: <30; Yellow: 30-70; Red: >70 (auto-exit prompt).    | Every 1 min (aggregated).     |

## 4. Visualizations & UI

- **Dashboard Layout**: Single-page app with sections: Overview (risk score gauge), Metrics Grid (cards with live values/trends), Charts (line graphs for 24h/7d history), and Portfolio Simulator (input sliders for sizing).
- **Key Visuals**:
  - Gauge charts for utilization/peg (e.g., red-yellow-green arcs).
  - Line charts: TVL & funding rates over time (using Chart.js).
  - Heatmap: Risk matrix (rows: metrics; columns: thresholds).
  - Table: Recent tx inflows (from Etherscan, paginated).
- **Real-Time UI Updates**: Use React/Vue with state management (e.g., Redux) for live refreshes; show "Last Updated: X min ago".
- **Mobile-Responsive**: Ensure alerts and core metrics work on mobile.

## 5. Alerts & Automation

- **Threshold-Based Notifications**: Trigger on breaches (e.g., utilization >90% → "Exit recommended: Reduce position").
- **Channels**: Email (via SendGrid), Slack/Discord webhooks, or in-app push (Firebase).
- **Automation Scripts**: Cron jobs for data polling; optional bots for auto-hedging (e.g., integrate with 1inch API for perp hedges if advanced).
- **Escalation**: Tiered alerts (e.g., Yellow: notify; Red: notify + execute user-approved exit via smart contract).

## 6. Tech Stack & Infrastructure

- **Backend**: Node.js/Python (Flask/FastAPI) for API polling; GraphQL client for Morpho; SQLite/Redis for caching.
- **Frontend**: React.js with Chart.js/Recharts for visuals; Tailwind CSS for styling.
- **Hosting**: Vercel/Netlify (free tier) for frontend; Heroku/AWS Lambda for backend (serverless for cost).
- **Real-Time Handling**: Use Socket.io for live updates if APIs support streaming; fallback to polling.
- **Development Tools**: Git for version control; Docker for local testing.
- **Cost Estimate**: <$10/mo (API keys: Etherscan Pro $20 optional; others free).

## 7. Security & Maintenance

- **Data Security**: API keys in env vars (no client-side exposure); HTTPS everywhere. Anonymize user wallet data.
- **Error Handling**: Retry failed polls (e.g., 3x on API downtime); fallback to cached data.
- **Maintenance**: Weekly checks for API changes (e.g., Morpho subgraph updates); auto-backup DB.
- **Scalability**: Design for single-user initially; add multi-user auth (Auth0) later.
- **Testing**: Unit tests for metric calcs; simulate breaches for alert validation.

---

_To download this as a Markdown file: Copy the content above (including the # header) into a text editor, save it as `dashboard-requirements.md`, and open it in any Markdown viewer or browser extension._
