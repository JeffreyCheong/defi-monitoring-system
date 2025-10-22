# Rate Limiting Guide

This document explains how the dashboard handles API rate limits for free tier accounts.

## Overview

The dashboard implements intelligent rate limiting to ensure you stay within free tier limits while maximizing data freshness. All limits are tracked and persisted across browser sessions.

## Free Tier Limits Summary

| API            | Daily Limit       | Per Minute     | Per Second    | Cost |
| -------------- | ----------------- | -------------- | ------------- | ---- |
| **CoinGecko**  | 43,200 requests   | 30 requests    | 1 request     | Free |
| **CoinGlass**  | 500 requests      | 10 requests    | 1 request     | Free |
| **Etherscan**  | 100,000 requests  | 300 requests   | 5 requests    | Free |
| **Morpho API** | 10,000 requests\* | 100 requests\* | 10 requests\* | Free |
| **DefiLlama**  | 10,000 requests\* | 100 requests\* | 10 requests\* | Free |

\* Conservative estimates (no official published limits)

## How It Works

### 1. Automatic Rate Limiting

Every API call goes through a rate limiter that:

- **Tracks usage** across daily, per-minute, and per-second windows
- **Enforces limits** before making requests
- **Queues requests** when limits are reached
- **Persists state** in localStorage across sessions
- **Auto-resets** counters when time windows expire

### 2. Smart Fallback

When rate limits are exceeded:

```
API Call → Rate Limit Check → ❌ Limit Exceeded → Simulated Data
                             ↓
                             ✅ Within Limit → Real API Call
```

### 3. Usage Tracking

The dashboard tracks:

- **Daily usage**: Total requests in 24h rolling window
- **Per-minute usage**: Requests in current minute
- **Per-second usage**: Requests in current second
- **Time until reset**: When each counter resets

## Real-World Usage Examples

### Scenario 1: Normal Usage (60s refresh interval)

```
Default Settings:
- Refresh interval: 60 seconds
- 5 API calls per refresh
- 5 × 60 = 300 calls/hour
- 300 × 24 = 7,200 calls/day
```

**CoinGlass Impact:**

- Daily limit: 500 requests
- Usage: 7,200 / 5 APIs = **1,440 calls** to CoinGlass 🚨
- **Result**: Will hit limit after ~8 hours
- **Solution**: Dashboard automatically uses simulated data after limit

### Scenario 2: Conservative Usage (120s refresh interval)

```
Conservative Settings:
- Refresh interval: 120 seconds (2 minutes)
- 5 API calls per refresh
- 5 × 30 = 150 calls/hour
- 150 × 24 = 3,600 calls/day
```

**CoinGlass Impact:**

- Daily limit: 500 requests
- Usage: 3,600 / 5 APIs = **720 calls** to CoinGlass 🚨
- **Result**: Will still hit limit after ~16 hours
- **Solution**: Increase to 180s (3min) intervals

### Scenario 3: Optimized Usage (300s refresh interval)

```
Optimized Settings:
- Refresh interval: 300 seconds (5 minutes)
- 5 API calls per refresh
- 5 × 12 = 60 calls/hour
- 60 × 24 = 1,440 calls/day
```

**CoinGlass Impact:**

- Daily limit: 500 requests
- Usage: 1,440 / 5 APIs = **288 calls** to CoinGlass ✅
- **Result**: Stays within limit!

### Recommended Settings by Use Case

| Use Case               | Refresh Interval | Daily CoinGlass Calls | Status              |
| ---------------------- | ---------------- | --------------------- | ------------------- |
| **Active Monitoring**  | 60s (1min)       | 1,440                 | ⚠️ Exceeds limit    |
| **Regular Monitoring** | 180s (3min)      | 480                   | ✅ Within limit     |
| **Passive Monitoring** | 300s (5min)      | 288                   | ✅ Safe margin      |
| **Low-Frequency**      | 600s (10min)     | 144                   | ✅ Lots of headroom |

## Rate Limit Monitor

The dashboard includes a real-time rate limit monitor showing:

### Visual Indicators

```
CoinGlass
█████████████████████░░░  85% (425/500)
127 remaining | Resets in 245min
This minute: 2/10 requests
```

**Color Coding:**

- 🟢 **Green** (0-60%): Healthy usage
- 🟡 **Yellow** (60-80%): Moderate usage
- 🔴 **Red** (80-100%): High usage, nearing limit

### Warnings

When usage exceeds 80%, you'll see:

```
⚠️ Rate Limit Warnings
• CoinGlass: 85.0% used (75 remaining, resets in 245min)
```

## Best Practices

### 1. Monitor Your Usage

Check the "API Rate Limits" section at the bottom of the dashboard to see real-time usage.

### 2. Adjust Refresh Interval

If you see rate limit warnings:

**Settings → Refresh Interval**

- Start with 60s for testing
- Increase to 180s for regular use
- Use 300s+ for long-term monitoring

### 3. Close Unused Tabs

Each browser tab with the dashboard open makes independent API calls. **Solution**: Keep only one tab open.

### 4. Understand Simulated Data

When you see:

```
console: "CoinGlass API error, using simulated data"
```

**This is normal!** It means:

- Rate limit reached (expected with free tier)
- Dashboard continues working with simulated fallback
- Real data resumes after reset window

### 5. Daily Reset Times

Rate limits reset 24 hours after first use. Check "Resets in Xmin" in the monitor.

## Technical Implementation

### Rate Limiter Architecture

```javascript
// Each API has its own rate limiter
rateLimiters = {
  coinglass: RateLimiter(500/day, 10/min, 1/sec),
  etherscan: RateLimiter(100k/day, 300/min, 5/sec),
  thegraph: RateLimiter(10k/day, 100/min, 10/sec),
  // ...
}

// Before every API call
await rateLimiters.coinglass.executeRequest(() => {
  return axios.get(apiEndpoint);
});
```

### Persistent Storage

Rate limit state is stored in localStorage:

```json
{
  "rateLimiter_CoinGlass": {
    "dailyCount": 425,
    "minuteCount": 2,
    "dayStart": 1729353600000,
    "minuteStart": 1729440000000
  }
}
```

### Auto-Reset Logic

```javascript
// Check if 24 hours have passed
if (now - dayStart > 24 * 60 * 60 * 1000) {
  dailyCount = 0; // Reset counter
  dayStart = now; // New window start
}
```

## Troubleshooting

### Problem: "Rate limit exceeded" errors frequently

**Diagnosis:**

```bash
# Check browser console
CoinGlass: Daily limit reached (500/day). Resets in 180 minutes
```

**Solutions:**

1. **Increase refresh interval**: Settings → 180s or 300s
2. **Wait for reset**: Check "Resets in" time
3. **Use simulated data**: Dashboard works fine with fallback

### Problem: All metrics showing "N/A"

**Cause**: All APIs rate limited simultaneously

**Solution:**

1. Clear localStorage: Settings → "Clear All Data & Reset"
2. Set refresh interval to 300s (5 min)
3. Refresh page

### Problem: Rate limits reset but still seeing errors

**Diagnosis**: localStorage may be corrupted

**Fix:**

```javascript
// Open browser console (F12)
localStorage.removeItem('rateLimiter_CoinGlass');
localStorage.removeItem('rateLimiter_Etherscan');
// ... repeat for all APIs
location.reload();
```

### Problem: Want to monitor continuously but stay within limits

**Solution**: Optimize by API priority

1. **Critical APIs** (keep frequent):

   - Morpho (utilization): Every 60s
   - DexScreener (peg): Every 30s

2. **Non-Critical APIs** (reduce frequency):
   - CoinGlass (funding): Every 300s
   - Etherscan (loop): Every 600s
   - DefiLlama (TVL): Every 600s

**Implementation**: This requires code changes to give different APIs different polling intervals.

## Advanced: Custom Rate Limits

If you upgrade to paid tiers, update limits in `src/utils/rateLimiter.js`:

```javascript
// Example: CoinGlass Pro (10,000 req/day)
coinglass: new RateLimiter('CoinGlass', {
  maxPerDay: 10000, // ← Change this
  maxPerMinute: 50, // ← And this
  maxPerSecond: 5,
});
```

## FAQ

### Q: Why not just increase limits to avoid fallback?

**A:** Free tier limits are strict. The dashboard is designed to work within them gracefully rather than requiring paid plans.

### Q: Is simulated data accurate?

**A:** Simulated data uses realistic ranges based on historical patterns. It's suitable for:

- ✅ Testing dashboard functionality
- ✅ Understanding metric relationships
- ✅ Learning the interface
- ❌ Making real trading decisions (use real data by upgrading API plans)

### Q: Can I disable rate limiting?

**A:** Not recommended, but possible:

```javascript
// src/utils/api.js
// Remove rate limiter wrapper, call API directly
const response = await axios.get(endpoint);
// Warning: Will hit 429 errors quickly
```

### Q: Which API is most likely to hit limits?

**A:** CoinGlass (500/day) is the tightest. With 60s refresh:

- Limit hit in: **~8 hours**
- Recommendation: Use 300s (5min) refresh

### Q: Do rate limits carry over between devices?

**A:** No. Each browser/device tracks independently via localStorage.

## Monitoring Scripts

### Check Current Usage

```javascript
// Open browser console (F12)
import { getAllRateLimiterStats } from './src/utils/rateLimiter';

// Get all stats
const stats = getAllRateLimiterStats();
console.table(
  stats.map((s) => ({
    API: s.name,
    Used: `${s.daily.used}/${s.daily.limit}`,
    Remaining: s.daily.remaining,
    Percent: `${s.daily.percentUsed.toFixed(1)}%`,
    ResetsIn: `${s.daily.resetsIn}min`,
  }))
);
```

### Reset All Limits (for testing)

```javascript
import { resetAllRateLimiters } from './src/utils/rateLimiter';
resetAllRateLimiters();
console.log('All rate limiters reset');
```

## Summary

✅ **Dashboard automatically handles all rate limiting**
✅ **Falls back to simulated data gracefully**
✅ **Persists state across sessions**
✅ **Provides visual feedback on usage**
✅ **No action required for basic use**

⚠️ **For continuous real data**: Use 300s refresh interval or upgrade to paid API tiers

📊 **Monitor usage**: Check "API Rate Limits" section at bottom of dashboard

---

**Related Documentation:**

- [API Setup Guide](API_SETUP.md) - How to configure API keys
- [README](README.md) - Main documentation
- [CHANGELOG](CHANGELOG.md) - Version history
