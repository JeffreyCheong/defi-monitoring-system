# Morpho API Integration Guide

## ✅ Updated to Official Morpho API

Based on the [official Morpho API documentation](https://docs.morpho.org/tools/offchain/api/morpho), the dashboard now uses Morpho's official GraphQL API instead of The Graph subgraph.

---

## 🔄 What Changed

### Before (The Graph Subgraph)

```javascript
// Old endpoint
const response = await axios.post(
  'https://gateway.thegraph.com/api/subgraphs/id/8bCMpoRz7BUVciZ4qAzEgM2Fef6CUNYrWjpkKYgWZhbJ',
  {
    query: `
    query {
      markets(where: {id: "${vaultId}"}) {
        totalSupplyAssets
        totalBorrowAssets
      }
    }
  `,
  }
);

// Had to calculate utilization manually
const utilization = (totalBorrow / totalSupply) * 100;
```

### After (Official Morpho API)

```javascript
// New official endpoint
const response = await axios.post('https://api.morpho.org/graphql', {
  query: `
    query {
      marketByUniqueKey(
        uniqueKey: "${uniqueKey}"
        chainId: ${chainId}
      ) {
        state {
          utilization          # ✅ Pre-calculated!
          borrowAssetsUsd      # ✅ TVL data
          supplyAssetsUsd      # ✅ Supply in USD
          borrowApy            # ✅ APY data
          supplyApy            # ✅ Supply APY
        }
      }
    }
  `,
});

// Utilization already provided (0-1 decimal)
const utilization = parseFloat(market.state.utilization) * 100;
```

---

## 🎯 Key Benefits

### 1. **Direct from Source**

- Official Morpho API maintained by Morpho team
- No middleman dependencies
- Always up-to-date with latest features

### 2. **Pre-Calculated Data**

- Utilization already computed (no manual calculation)
- APY rates included
- USD values provided

### 3. **Additional Data Available**

- Market parameters (LLTV, IRM, Oracle)
- Reward programs
- Historical data (via `historicalState`)
- Transaction history
- User positions

### 4. **Better Performance**

- Optimized queries
- Comprehensive data in single request
- GraphQL flexibility

---

## 📊 Available Data from Morpho API

### Market State Data

According to the [Morpho API docs](https://docs.morpho.org/tools/offchain/api/morpho), you can query:

```graphql
query {
  marketByUniqueKey(uniqueKey: "...", chainId: 1) {
    uniqueKey
    lltv # Loan-to-Value ratio
    loanAsset {
      address
      symbol
      decimals
      priceUsd # Asset price
    }
    collateralAsset {
      address
      symbol
      decimals
      priceUsd
    }
    state {
      # Supply/Borrow Data
      supplyAssets # Total supplied (in asset units)
      supplyAssetsUsd # Total supplied (in USD) ← TVL
      borrowAssets # Total borrowed (in asset units)
      borrowAssetsUsd # Total borrowed (in USD)
      # Liquidity
      liquidityAssets # Available liquidity
      liquidityAssetsUsd # Available liquidity (USD)
      # Collateral
      collateralAssets # Total collateral
      collateralAssetsUsd # Total collateral (USD)
      # Rates
      utilization # ← Already calculated! (0-1)
      borrowApy # Borrow APY
      supplyApy # Supply APY
      avgBorrowApy # Average borrow APY
      avgSupplyApy # Average supply APY
      fee # Protocol fee
      # Rewards
      rewards {
        asset {
          address
          symbol
        }
        supplyApr # Reward APR for supply
        borrowApr # Reward APR for borrow
      }
    }

    # Oracle Info
    oracleAddress
    oracle {
      type
      address
    }

    # Risk Warnings
    warnings {
      type
      level
    }
  }
}
```

### Historical Data

```graphql
query {
  marketByUniqueKey(uniqueKey: "...", chainId: 1) {
    historicalState {
      supplyApy(options: {
        startTimestamp: 1707749700
        endTimestamp: 1708354500
        interval: HOUR
      }) {
        x  # timestamp
        y  # value
      }
      borrowApy(options: {...}) { x, y }
      supplyAssetsUsd(options: {...}) { x, y }
      utilization(options: {...}) { x, y }
    }
  }
}
```

---

## 🔧 Implementation Details

### Current Implementation

**File**: `src/utils/api.js`

#### Function 1: `fetchMorphoUtilization()`

```javascript
/**
 * Fetch utilization rate from Morpho Blue API
 * @param {string} uniqueKey - Morpho market unique key
 * @param {number} chainId - Chain ID (1 for Ethereum, 8453 for Base)
 * @returns {Promise<number>} Utilization rate as percentage
 */
export async function fetchMorphoUtilization(uniqueKey, chainId) {
  // Uses rateLimiters.morpho for quota management
  // Returns: utilization percentage (0-100)
}
```

**Default Parameters:**

- `uniqueKey`: `'0x95c28d447950ca6c8bbfd25fc05b80b1fd7a1cdd17a3610b4b3f1ffc8dc2e2ed'` (mHYPER/USDC market)
- `chainId`: `1` (Ethereum mainnet)

#### Function 2: `fetchMorphoMarketData()` (NEW!)

```javascript
/**
 * Fetch comprehensive Morpho market data including APY and TVL
 * @param {string} uniqueKey - Morpho market unique key
 * @param {number} chainId - Chain ID
 * @returns {Promise<Object>} Market data
 */
export async function fetchMorphoMarketData(uniqueKey, chainId) {
  // Returns comprehensive data:
  return {
    uniqueKey,
    lltv,
    loanAsset,
    collateralAsset,
    utilization, // percentage
    borrowAssets,
    borrowAssetsUsd,
    supplyAssets,
    supplyAssetsUsd, // ← This is TVL!
    tvl, // Same as supplyAssetsUsd
    borrowApy,
    supplyApy,
    fee,
    rewards,
  };
}
```

### Rate Limiting

**File**: `src/utils/rateLimiter.js`

```javascript
rateLimiters = {
  morpho: new RateLimiter('Morpho', {
    maxPerDay: 10000, // Conservative estimate
    maxPerMinute: 100,
    maxPerSecond: 10,
  }),
};
```

---

## 🚀 How to Use

### Get Utilization Only

```javascript
import { fetchMorphoUtilization } from './utils/api';

// Ethereum mainnet (default)
const utilization = await fetchMorphoUtilization();
console.log(`Utilization: ${utilization.toFixed(2)}%`);

// Base network
const baseUtilization = await fetchMorphoUtilization(
  '0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836',
  8453 // Base chain ID
);
```

### Get Full Market Data

```javascript
import { fetchMorphoMarketData } from './utils/api';

const marketData = await fetchMorphoMarketData();

console.log({
  utilization: `${marketData.utilization.toFixed(2)}%`,
  tvl: `$${marketData.tvl.toLocaleString()}`,
  borrowApy: `${(marketData.borrowApy * 100).toFixed(2)}%`,
  supplyApy: `${(marketData.supplyApy * 100).toFixed(2)}%`,
  loanAsset: marketData.loanAsset.symbol,
  collateralAsset: marketData.collateralAsset.symbol,
});
```

### Custom Market Query

```javascript
import axios from 'axios';
import { rateLimiters } from './utils/rateLimiter';

async function getCustomMarketData(uniqueKey, chainId = 1) {
  return await rateLimiters.morpho.executeRequest(async () => {
    const query = `
      query {
        marketByUniqueKey(uniqueKey: "${uniqueKey}", chainId: ${chainId}) {
          # Add your custom fields here
          state {
            utilization
            supplyAssetsUsd
            borrowApy
          }
          warnings {
            type
            level
          }
        }
      }
    `;

    const response = await axios.post('https://api.morpho.org/graphql', { query });

    return response.data.data.marketByUniqueKey;
  });
}
```

---

## 🔍 Finding Market Unique Keys

### Method 1: Morpho App

1. Visit [Morpho App](https://app.morpho.org/)
2. Find your market
3. Unique key is in the URL or market details

### Method 2: GraphQL Query

```graphql
query {
  markets(
    first: 10
    orderBy: SupplyAssetsUsd
    orderDirection: Desc
    where: { chainId_in: [1, 8453] }
  ) {
    items {
      uniqueKey
      loanAsset {
        symbol
      }
      collateralAsset {
        symbol
      }
      state {
        supplyAssetsUsd
      }
    }
  }
}
```

Test this at: https://api.morpho.org/graphql

### Method 3: Example Keys

**Ethereum Mainnet (chainId: 1)**

- USDC/WETH: `0x608929d6de2a10bacf1046ff157ae38df5b9f466fb89413211efb8f63c63833a`
- wstETH/USDC: `0x698fe98247a40c5771537b5786b2f3f9d78eb487b4ce4d75533cd0e94d88a115`

**Base (chainId: 8453)**

- USDC/cbETH: `0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836`

---

## 📈 Advanced Usage

### Get Multiple Markets

```graphql
query {
  markets(
    first: 100
    where: { whitelisted: true, chainId_in: [1, 8453] }
    orderBy: SupplyAssetsUsd
    orderDirection: Desc
  ) {
    items {
      uniqueKey
      loanAsset {
        symbol
      }
      collateralAsset {
        symbol
      }
      state {
        utilization
        supplyAssetsUsd
        borrowApy
        supplyApy
      }
    }
  }
}
```

### Get Historical Utilization

```graphql
query {
  marketByUniqueKey(
    uniqueKey: "0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836"
    chainId: 1
  ) {
    historicalState {
      utilization(
        options: { startTimestamp: 1707749700, endTimestamp: 1708354500, interval: HOUR }
      ) {
        x # timestamp
        y # utilization value (0-1)
      }
    }
  }
}
```

### Get User Positions

```graphql
query {
  userByAddress(chainId: 1, address: "0x...") {
    address
    marketPositions {
      market {
        uniqueKey
        loanAsset {
          symbol
        }
      }
      state {
        supplyAssets
        borrowAssets
        collateral
      }
    }
  }
}
```

---

## 🧪 Testing

### Test in GraphQL Playground

1. Open: https://api.morpho.org/graphql
2. Paste this query:

```graphql
query {
  marketByUniqueKey(
    uniqueKey: "0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836"
    chainId: 1
  ) {
    uniqueKey
    loanAsset {
      symbol
    }
    collateralAsset {
      symbol
    }
    state {
      utilization
      supplyAssetsUsd
      borrowAssetsUsd
      borrowApy
      supplyApy
    }
  }
}
```

3. Click "Play" button
4. See real-time data!

### Test in Dashboard

```bash
# Start dashboard
npm run dev

# Open browser console (F12)
# Check Morpho API calls
# Should see: "Morpho: Executing request (daily: X/10000)"
```

---

## 📚 References

- **Official API Docs**: https://docs.morpho.org/tools/offchain/api/morpho
- **GraphQL Playground**: https://api.morpho.org/graphql
- **Morpho Blue Docs**: https://docs.morpho.org/
- **Morpho App**: https://app.morpho.org/

---

## 🎯 Summary

✅ **Now Using**: Official Morpho API (`https://api.morpho.org/graphql`)
✅ **Benefits**: Pre-calculated utilization, comprehensive data, better performance
✅ **New Function**: `fetchMorphoMarketData()` for full market details
✅ **Rate Limited**: Automatically managed (10k requests/day)
✅ **No API Key**: Free public access
✅ **More Data**: TVL, APY, rewards, warnings all available

**Next Steps:**

1. Test the dashboard: `npm run dev`
2. Explore GraphQL playground: https://api.morpho.org/graphql
3. Check browser console for Morpho API calls
4. Review data in Rate Limit Monitor

---

**Questions?** See [official Morpho API documentation](https://docs.morpho.org/tools/offchain/api/morpho) for complete reference.
