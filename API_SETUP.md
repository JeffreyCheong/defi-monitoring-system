# API Setup Guide

This guide explains how to configure API keys for enhanced data access. **Note: All API keys are optional** - the dashboard works with simulated fallback data if no keys are provided.

## Quick Overview

| API              | Purpose           | Free Tier     | Required? | Setup Time |
| ---------------- | ----------------- | ------------- | --------- | ---------- |
| **CoinGecko**    | mHYPER peg price  | 30 req/min    | No        | None       |
| **CoinGlass v4** | Funding rates     | 500 req/day   | No        | 2 minutes  |
| **Etherscan**    | Loop exposure     | 100k req/day  | No        | 2 minutes  |
| **Morpho API**   | Utilization & TVL | 10k req/day\* | No        | None       |
| **DefiLlama**    | Protocol TVL      | Unlimited     | No        | None       |

\* Conservative estimate

## 1. CoinGecko API (mHYPER Peg Price)

**Status: Working with Free API** ✅

### Why Use CoinGecko?

- **Free tier**: 30 calls/minute (no API key required)
- Real-time mHYPER token price data
- Market cap, 24h volume, and price change data
- More reliable than DEX-only price feeds

### Implementation

The dashboard uses the CoinGecko **Simple Price API** endpoint:

```javascript
// In src/utils/api.js
export async function fetchMHyperPeg(tokenId = 'midas-mhyper') {
  const response = await axios.get('https://api.coingecko.com/api/v3/simple/price', {
    params: {
      ids: tokenId,
      vs_currencies: 'usd',
      include_market_cap: true,
      include_24hr_vol: true,
      include_24hr_change: true,
    },
  });
}
```

### API Documentation

- **Official Docs**: https://www.coingecko.com/en/api/documentation
- **Base URL**: `https://api.coingecko.com/api/v3`
- **Endpoint**: `/simple/price`
- **Token ID**: `midas-mhyper` (for mHYPER token)

### Rate Limits

| Plan | Calls/Minute | Calls/Month | API Key Required | Cost |
| ---- | ------------ | ----------- | ---------------- | ---- |
| Free | 30           | ~1.3M       | No               | $0   |
| Pro  | 500          | Unlimited   | Yes              | Paid |

### Response Format

```json
{
  "midas-mhyper": {
    "usd": 1.02,
    "usd_market_cap": 8500000,
    "usd_24h_vol": 250000,
    "usd_24h_change": -0.5
  }
}
```

### Fallback Behavior

If CoinGecko API fails or rate limit is reached:

- Dashboard uses simulated peg data (0.1-0.5% deviation from $1)
- Console shows: `"CoinGecko API error, using simulated data"`
- No functionality is lost

### Upgrade to Pro API (Optional)

If you need higher rate limits:

1. Visit: https://www.coingecko.com/en/api/pricing
2. Choose a plan (Pro starts at $129/mo)
3. Get your API key
4. Update `src/utils/api.js` to include API key in headers:

```javascript
headers: {
  'x-cg-pro-api-key': 'YOUR_API_KEY_HERE'
}
```

---

## 2. CoinGlass API v4 (Funding Rates)

**Status: Updated to v4.0** ✅

### Why Get API Key?

- Higher rate limits (500 requests/day free, 10k+ with paid)
- More accurate real-time funding rate data
- Access to premium metrics

### Setup Steps

1. **Register at CoinGlass**

   - Visit: https://www.coinglass.com/
   - Click "Sign Up" (top right)
   - Complete registration

2. **Get API Key**

   - Log in to your account
   - Navigate to: Account → API Management
   - Click "Create API Key"
   - Copy your key (format: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`)

3. **Add to Dashboard**

   Edit `src/utils/api.js` line 151:

   ```javascript
   export async function fetchFundingRate(symbol = 'BTC', apiKey = 'YOUR_KEY_HERE') {
   ```

   Or pass dynamically in your app config.

### API Documentation

- **Official Docs**: https://docs.coinglass.com/reference/getting-started-with-your-api
- **Base URL**: `https://open-api-v4.coinglass.com`
- **Header**: `coinglassSecret: YOUR_API_KEY`
- **Endpoint Example**: `/api/futures/funding-rate/history?symbol=BTC&interval=8h&limit=1`

### Rate Limits

| Plan  | Requests/Day | Requests/Min | Cost     |
| ----- | ------------ | ------------ | -------- |
| Free  | 500          | 10           | $0       |
| Basic | 10,000       | 50           | ~$50/mo  |
| Pro   | 100,000      | 200          | ~$200/mo |

### Testing Without API Key

The dashboard automatically falls back to simulated data if:

- No API key provided
- Rate limit exceeded
- API temporarily unavailable

Console will show: `"CoinGlass API error, using simulated data"`

---

## 3. Etherscan API (Loop Exposure)

**Current Implementation: Working with fallback** ✅

### Why Get API Key?

- Real transaction data (not simulated)
- Higher rate limits (5 calls/sec)
- Historical transaction analysis

### Setup Steps

1. **Register at Etherscan**

   - Visit: https://etherscan.io/register
   - Complete email verification

2. **Get API Key**

   - Log in → Account → API Keys
   - Click "Add" to create new key
   - Copy your key (format: 34-character string)

3. **Add to Dashboard**

   Edit `src/utils/api.js` line 95:

   ```javascript
   export async function fetchLoopExposure(
     address = '0x68eF2C38599a84F2E3B49a06eDdd53c1f6c92D66',
     apiKey = 'YOUR_ETHERSCAN_KEY_HERE'
   )
   ```

### API Details

- **Endpoint**: `https://api.etherscan.io/api`
- **Rate Limit (Free)**: 5 calls/sec, 100k calls/day
- **Pro Plan**: $20/mo for 5x higher limits

---

## 4. Morpho API (Utilization & Market Data)

**Status: Using Official Morpho API** ✅

### No API Key Required!

The dashboard uses Morpho's official GraphQL API:

- **Endpoint**: `https://api.morpho.org/graphql`
- **Rate Limit**: Generous (no official limit published)
- **Auth**: None needed
- **Documentation**: [Morpho API Docs](https://docs.morpho.org/tools/offchain/api/morpho)

### What We Get

Morpho API provides comprehensive market data:

- ✅ Utilization rate (already calculated)
- ✅ TVL (supply/borrow assets in USD)
- ✅ APY rates (borrow/supply)
- ✅ Market parameters (LLTV, assets)
- ✅ Rewards data

### Query Structure

```graphql
query {
  marketByUniqueKey(
    uniqueKey: "0x95c28d447950ca6c8bbfd25fc05b80b1fd7a1cdd17a3610b4b3f1ffc8dc2e2ed"
    chainId: 1
  ) {
    state {
      utilization # Already as decimal (0-1)
      supplyAssetsUsd # TVL (mHYPER/USDC market: ~$132M)
      borrowApy
      supplyApy
    }
  }
}
```

**Advantage**: Utilization is pre-calculated, no need to compute from borrow/supply!

---

## 5. DefiLlama (TVL Data)

**Status: Working** ✅

### No API Key Required!

- **Endpoint**: `https://api.llama.fi/protocol/hyperithm`
- **Rate Limit**: No limits for public data
- **Status**: Works out of the box

---

## Configuration Priority

### Recommended Setup (In Order)

1. **Start without any API keys** ✅ EASIEST

   - Dashboard works with simulated data
   - Perfect for testing and development
   - No registration required

2. **Add CoinGlass API key** (if you want real funding rates)

   - Takes 2 minutes
   - Free tier sufficient for personal use
   - Most impactful upgrade

3. **Add Etherscan API key** (if you want real loop exposure)
   - Takes 2 minutes
   - Free tier very generous
   - Optional for most users

---

## Environment Variables (Advanced)

For production deployments, use environment variables:

Create `.env.local` file:

```bash
# CoinGlass
VITE_COINGLASS_API_KEY=your_key_here

# Etherscan
VITE_ETHERSCAN_API_KEY=your_key_here
```

Update `src/utils/api.js` to read from env:

```javascript
const COINGLASS_KEY = import.meta.env.VITE_COINGLASS_API_KEY || '';
const ETHERSCAN_KEY = import.meta.env.VITE_ETHERSCAN_API_KEY || '';
```

---

## Troubleshooting

### "Rate limit exceeded" errors

**Solution**:

- Wait a few minutes
- Reduce refresh interval in Settings (60s → 120s)
- Add API key for higher limits

### "API error, using simulated data"

**Status**: Normal behavior

- Dashboard automatically uses fallback data
- Check browser console for details
- Verify API keys if configured

### CoinGlass returns empty data

**Possible causes**:

1. Wrong symbol (use 'BTC' not 'BTCUSDT')
2. API key header incorrect (should be `coinglassSecret`)
3. Endpoint path wrong (verify v4 path)

**Fix**: Check `src/utils/api.js` line 158:

```javascript
const response = await axios.get(
  `https://open-api-v4.coinglass.com/api/futures/funding-rate/history`,
  {
    params: { symbol: 'BTC', interval: '8h', limit: 1 },
    headers: { coinglassSecret: apiKey },
  }
);
```

### The Graph queries fail

**Solution**:

- Gateway endpoint is public (no key needed)
- Check console for GraphQL errors
- Verify market ID is correct
- Dashboard falls back to simulated data

---

## Testing Your Setup

### 1. Run Dashboard

```bash
npm run dev
```

### 2. Open Browser Console (F12)

### 3. Check for Messages

**Good signs** ✅:

- "Fetching metrics..."
- Metrics load with real values
- No red error messages

**Warning signs** ⚠️:

- "using simulated data" - Means fallback active (OK for testing)
- "Rate limit exceeded" - Add API key or reduce frequency
- "Network Error" - Check internet connection

### 4. Verify Metrics

- **Utilization**: Should be 0-100%
- **Peg Deviation**: Should be <2%
- **Funding Rate**: Should be -0.05% to +0.05%
- **TVL**: Should be >$1M

If all show "N/A" for >5 minutes, check browser console.

---

## Cost Summary

| Setup                | Monthly Cost | Capabilities                                |
| -------------------- | ------------ | ------------------------------------------- |
| **No API Keys**      | $0           | Full dashboard with simulated fallback data |
| **+ CoinGlass Free** | $0           | Real funding rates (500 req/day)            |
| **+ Etherscan Free** | $0           | Real loop exposure (100k req/day)           |
| **All Premium**      | ~$70         | Max rate limits, premium features           |

**Recommendation for personal use**: Start with $0 (no keys), add CoinGlass free if needed.

---

## Support

- **CoinGlass Support**: support@coinglass.com
- **Etherscan Support**: https://etherscan.io/contactus
- **The Graph Discord**: https://thegraph.com/discord
- **Dashboard Issues**: [GitHub Issues](https://github.com/yourusername/mhyper-risk-dashboard/issues)

---

**Last Updated**: October 19, 2025
**API Versions**: CoinGlass v4.0, The Graph Gateway
