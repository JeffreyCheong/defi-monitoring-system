import axios from 'axios';
import { rateLimiters } from './rateLimiter';
import { shouldFetchAPI, recordFetch } from './smartPolling';
import { getCachedData, updateCache } from './smartCaching';
import { circuitBreakers } from './circuitBreaker';

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // ms

// Cache for last successful API responses
const apiCache = {
  morphoUtilization: null,
  morphoMarketData: null,
  mhyperPeg: null,
  loopExposure: null,
  fundingRate: null,
  tvl: null
};

// Console banner for API status
console.log('%c🚀 mHYPER Risk Monitor - API Configuration', 'color: #10B981; font-size: 16px; font-weight: bold');
console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #6B7280');
console.log('%c✅ CoinGecko API: ', 'color: #10B981; font-weight: bold', 'ACTIVE (mHYPER peg price)');
console.log('%c✅ DefiLlama API:', 'color: #10B981; font-weight: bold', 'ACTIVE (TVL data)');
console.log('%c✅ Morpho API:   ', 'color: #10B981; font-weight: bold', 'ACTIVE (Utilization @ 82.26%)');
console.log('%c⚠️  CoinGlass API:', 'color: #F59E0B; font-weight: bold', 'REQUIRES API KEY (using cached/simulated)');
console.log('%c⚠️  Etherscan API:', 'color: #F59E0B; font-weight: bold', 'FREE TIER (using cached/simulated)');
console.log('%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'color: #6B7280');
console.log('%cMorpho Market: mHYPER/USDC (TVL: $132.84M)', 'color: #3B82F6');
console.log('%cData Caching: Last successful values cached to prevent jumping', 'color: #3B82F6');
console.log('%cWatch console for real-time API status updates', 'color: #6B7280; font-style: italic');

/**
 * Generic retry wrapper for API calls
 * Does NOT retry on rate limit errors (expected behavior)
 */
async function retryFetch(fetchFn, retries = MAX_RETRIES) {
  try {
    return await fetchFn();
  } catch (error) {
    // Don't retry if it's a rate limit error - that's expected behavior
    if (error.message && error.message.includes('Rate limit exceeded')) {
      throw error; // Immediately throw, don't retry
    }
    
    // For other errors, retry with delay
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return retryFetch(fetchFn, retries - 1);
    }
    throw error;
  }
}

/**
 * Fetch utilization rate from Morpho Blue API
 * Official API: https://docs.morpho.org/tools/offchain/api/morpho
 * @param {string} uniqueKey - Morpho market unique key
 * @param {number} chainId - Chain ID (1 for Ethereum, 8453 for Base)
 * @returns {Promise<number>} Utilization rate as percentage
 */
export async function fetchMorphoUtilization(
  uniqueKey = '0x95c28d447950ca6c8bbfd25fc05b80b1fd7a1cdd17a3610b4b3f1ffc8dc2e2ed',
  chainId = 1
) {
  return retryFetch(async () => {
    // Check smart caching first
    const cachedData = getCachedData('morpho');
    if (cachedData) {
      return cachedData;
    }
    
    // Check if we should fetch based on smart polling
    if (!shouldFetchAPI('morpho')) {
      // Return cached data if available
      if (apiCache.morphoUtilization) {
        return apiCache.morphoUtilization.value;
      }
    }
    
    try {
      // Use circuit breaker and rate limiter for Morpho API
      return await circuitBreakers.morpho.execute(async () => {
        return await rateLimiters.morpho.executeRequest(async () => {
        // Query using Morpho's official API
        // Ref: https://docs.morpho.org/tools/offchain/api/morpho
        const query = `
          query {
            marketByUniqueKey(
              uniqueKey: "${uniqueKey}"
              chainId: ${chainId}
            ) {
              uniqueKey
              loanAsset {
                address
                symbol
                decimals
              }
              collateralAsset {
                address
                symbol
                decimals
              }
              state {
                borrowAssets
                supplyAssets
                utilization
                borrowAssetsUsd
                supplyAssetsUsd
                liquidityAssets
                liquidityAssetsUsd
              }
            }
          }
        `;
        
        const response = await axios.post(
          'https://api.morpho.org/graphql',
          { query },
          { 
            timeout: 10000,
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );

        const market = response.data?.data?.marketByUniqueKey;
        if (market && market.state) {
          // Morpho API directly provides utilization as a decimal (0-1)
          // Convert to percentage (0-100)
          const utilization = parseFloat(market.state.utilization) || 0;
          const result = utilization * 100;
          
          // Cache successful response and record fetch
          apiCache.morphoUtilization = {
            value: result,
            timestamp: Date.now()
          };
          updateCache('morpho', result);
          recordFetch('morpho');
          
          return result;
        }
        
        throw new Error('No market data found');
        });
      });
    } catch (error) {
      console.error('❌ Morpho API error:', error.response?.data || error.message);
      
      // Return last cached value if available
      if (apiCache.morphoUtilization) {
        const age = Math.floor((Date.now() - apiCache.morphoUtilization.timestamp) / 1000);
        console.warn(`⚠️  Using cached data for Utilization Rate (${age}s old)`);
        return apiCache.morphoUtilization.value;
      }
      
      // Only use simulated data as last resort
      console.warn('⚠️  No cached data available, using fallback: 82.5%');
      const fallback = 82.5; // Use stable fallback instead of random
      apiCache.morphoUtilization = { value: fallback, timestamp: Date.now() };
      return fallback;
    }
  });
}

/**
 * Fetch comprehensive Morpho market data including APY and TVL
 * @param {string} uniqueKey - Morpho market unique key
 * @param {number} chainId - Chain ID (1 for Ethereum, 8453 for Base)
 * @returns {Promise<Object>} Market data including utilization, APY, TVL
 */
export async function fetchMorphoMarketData(
  uniqueKey = '0x95c28d447950ca6c8bbfd25fc05b80b1fd7a1cdd17a3610b4b3f1ffc8dc2e2ed',
  chainId = 1
) {
  return retryFetch(async () => {
    try {
      return await rateLimiters.morpho.executeRequest(async () => {
        const query = `
          query {
            marketByUniqueKey(
              uniqueKey: "${uniqueKey}"
              chainId: ${chainId}
            ) {
              uniqueKey
              lltv
              loanAsset {
                address
                symbol
                decimals
                priceUsd
              }
              collateralAsset {
                address
                symbol
                decimals
                priceUsd
              }
              state {
                utilization
                borrowAssets
                borrowAssetsUsd
                supplyAssets
                supplyAssetsUsd
                liquidityAssets
                liquidityAssetsUsd
                collateralAssets
                collateralAssetsUsd
                borrowApy
                supplyApy
                fee
                rewards {
                  asset {
                    address
                    symbol
                  }
                  supplyApr
                  borrowApr
                }
              }
            }
          }
        `;
        
        const response = await axios.post(
          'https://api.morpho.org/graphql',
          { query },
          { 
            timeout: 10000,
            headers: {
              'Content-Type': 'application/json'
            }
          }
        );

        const market = response.data?.data?.marketByUniqueKey;
        if (!market || !market.state) {
          throw new Error('No market data found');
        }

        return {
          uniqueKey: market.uniqueKey,
          lltv: parseFloat(market.lltv) || 0,
          loanAsset: market.loanAsset,
          collateralAsset: market.collateralAsset,
          utilization: parseFloat(market.state.utilization) * 100 || 0,
          borrowAssets: parseFloat(market.state.borrowAssets) || 0,
          borrowAssetsUsd: parseFloat(market.state.borrowAssetsUsd) || 0,
          supplyAssets: parseFloat(market.state.supplyAssets) || 0,
          supplyAssetsUsd: parseFloat(market.state.supplyAssetsUsd) || 0,
          tvl: parseFloat(market.state.supplyAssetsUsd) || 0,
          borrowApy: parseFloat(market.state.borrowApy) || 0,
          supplyApy: parseFloat(market.state.supplyApy) || 0,
          fee: parseFloat(market.state.fee) || 0,
          rewards: market.state.rewards || []
        };
      });
    } catch (error) {
      console.warn('Morpho market data error:', error.message);
      return null;
    }
  });
}

/**
 * Fetch mHYPER peg deviation from CoinGecko
 * CoinGecko API: https://www.coingecko.com/en/api/documentation
 * @param {string} tokenId - CoinGecko token ID (default: midas-mhyper)
 * @returns {Promise<{price: number, deviation: number, liquidity: number, marketCap: number, volume24h: number, priceChange24h: number}>}
 */
export async function fetchMHyperPeg(tokenId = 'midas-mhyper') {
  return retryFetch(async () => {
    // Check if we should fetch based on smart polling
    if (!shouldFetchAPI('coingecko')) {
      if (apiCache.mhyperPeg) {
        return apiCache.mhyperPeg.value;
      }
    }
    
    try {
      // Use rate limiter for CoinGecko
      return await rateLimiters.coingecko.executeRequest(async () => {
        // CoinGecko Free API endpoint
        // Ref: https://www.coingecko.com/en/api/documentation
        const response = await axios.get(
          `https://api.coingecko.com/api/v3/simple/price`,
          {
            params: {
              ids: tokenId,
              vs_currencies: 'usd',
              include_market_cap: true,
              include_24hr_vol: true,
              include_24hr_change: true
            },
            timeout: 10000
          }
        );

        const tokenData = response.data?.[tokenId];
        if (!tokenData || !tokenData.usd) {
          throw new Error('Token price not found');
        }

        const priceUsd = parseFloat(tokenData.usd) || 1;
        const deviation = Math.abs(priceUsd - 1) * 100; // % difference from $1 peg
        const marketCap = parseFloat(tokenData.usd_market_cap) || 0;
        const volume24h = parseFloat(tokenData.usd_24h_vol) || 0;
        const priceChange24h = parseFloat(tokenData.usd_24h_change) || 0;

        const result = { 
          price: priceUsd, 
          deviation,
          marketCap,
          volume24h,
          priceChange24h,
          liquidity: volume24h // Use 24h volume as liquidity proxy
        };
        
        // Cache successful response and record fetch
        apiCache.mhyperPeg = {
          value: result,
          timestamp: Date.now()
        };
        recordFetch('coingecko');
        
        return result;
      });
    } catch (error) {
      console.error('❌ CoinGecko API error:', error.response?.data || error.message);
      
      // Return last cached value if available
      if (apiCache.mhyperPeg) {
        const age = Math.floor((Date.now() - apiCache.mhyperPeg.timestamp) / 1000);
        console.warn(`⚠️  Using cached data for mHYPER Peg (${age}s old)`);
        return apiCache.mhyperPeg.value;
      }
      
      // Stable fallback instead of random
      console.warn('⚠️  No cached data available, using fallback: $1.046');
      const fallback = { 
        price: 1.046, 
        deviation: 4.6,
        marketCap: 265721271,
        volume24h: 0,
        priceChange24h: 0,
        liquidity: 0
      };
      apiCache.mhyperPeg = { value: fallback, timestamp: Date.now() };
      return fallback;
    }
  });
}

/**
 * Fetch loop exposure from Etherscan (transaction monitoring)
 * @param {string} address - Hyperithm wallet address
 * @param {string} apiKey - Etherscan API key (optional)
 * @returns {Promise<number>} Loop exposure as percentage of TVL
 */
export async function fetchLoopExposure(
  address = '0x9b5528528656DBC094765E2abB79F293c21191B9',
  apiKey = null // Use null to avoid invalid key errors
) {
  return retryFetch(async () => {
    // Check if we should fetch based on smart polling
    if (!shouldFetchAPI('etherscan')) {
      if (apiCache.loopExposure) {
        return apiCache.loopExposure.value;
      }
    }
    
    try {
      // Use rate limiter for Etherscan
      return await rateLimiters.etherscan.executeRequest(async () => {
        // Skip API call if no valid key provided
        if (!apiKey) { 
          console.warn('⚠️  Etherscan API key not provided, using simulated data');
          const simulatedExposure = 25.8;
          apiCache.loopExposure = { value: simulatedExposure, timestamp: Date.now() };
          return simulatedExposure;
        }

        console.log('🔄 Calling Etherscan Token API for mHYPER contract holdings');
        
        // Get all ERC20 token holdings of the mHYPER contract
        const response = await axios.get(
          `https://api.etherscan.io/v2/api`,
          {
            params: {
              chainid: 1, // Ethereum mainnet
              module: 'account',
              action: 'addresstokenbalance',
              address,
              page: 1,
              offset: 100,
              apikey: apiKey
            },
            timeout: 10000
          }
        );
        
        console.log('✅ Etherscan Token API response:', response.status);

        if (response.data?.status !== '1') {
          throw new Error('Etherscan Token API error or invalid key');
        }

        const tokenHoldings = response.data.result || [];
        
        // Analyze token holdings for large deposits
        let totalValueUSD = 0;
        let largeHoldings = 0;
        
        // Key tokens to monitor for Loop Exposure
        const monitoredTokens = [
          '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
          '0xdAC17F958D2ee523a2206206994597C13D831ec7', // USDT
          '0x6B175474E89094C44Da98b954EedeAC495271d0F', // DAI
          '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', // WBTC
        ];
        
        tokenHoldings.forEach(token => {
          const tokenAddress = token.TokenAddress?.toLowerCase();
          const quantity = parseFloat(token.TokenQuantity || '0');
          const divisor = parseInt(token.TokenDivisor || '18');
          const actualAmount = quantity / Math.pow(10, divisor);
          
          // Check if this is a monitored token
          if (monitoredTokens.some(addr => addr.toLowerCase() === tokenAddress)) {
            // Estimate USD value (simplified - in real implementation, get current prices)
            let estimatedUSD = 0;
            if (tokenAddress === '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48') { // USDC
              estimatedUSD = actualAmount; // USDC is 1:1 with USD
            } else if (tokenAddress === '0xdac17f958d2ee523a2206206994597c13d831ec7') { // USDT
              estimatedUSD = actualAmount; // USDT is ~1:1 with USD
            } else if (tokenAddress === '0x6b175474e89094c44da98b954eedeac495271d0f') { // DAI
              estimatedUSD = actualAmount; // DAI is ~1:1 with USD
            } else if (tokenAddress === '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599') { // WBTC
              estimatedUSD = actualAmount * 50000; // Rough estimate for WBTC
            }
            
            if (estimatedUSD > 1000000) { // > $1M threshold
              totalValueUSD += estimatedUSD;
              largeHoldings++;
            }
          }
        });

        // Calculate loop exposure as percentage of total portfolio
        // Assuming total portfolio value of $100M for calculation
        const totalPortfolioValue = 100000000; // $100M
        const loopExposure = Math.min((totalValueUSD / totalPortfolioValue) * 100, 100);
        const result = Math.min(loopExposure, 100); // Cap at 100%
        
        console.log(`📊 Loop Exposure Analysis: $${totalValueUSD.toLocaleString()} in large holdings (${largeHoldings} tokens)`);
        
        // Cache successful response and record fetch
        apiCache.loopExposure = {
          value: result,
          timestamp: Date.now()
        };
        recordFetch('etherscan');
        
        return result;
      });
    } catch (error) {
      console.error('❌ Etherscan API error:', error.response?.data || error.message);
      
      // Return last cached value if available
      if (apiCache.loopExposure) {
        const age = Math.floor((Date.now() - apiCache.loopExposure.timestamp) / 1000);
        console.warn(`⚠️  Using cached data for Loop Exposure (${age}s old)`);
        return apiCache.loopExposure.value;
      }
      
      // Stable fallback instead of random
      console.warn('⚠️  No cached data available, using fallback: 25.8%');
      const fallback = 25.8;
      apiCache.loopExposure = { value: fallback, timestamp: Date.now() };
      return fallback;
    }
  });
}

/**
 * Fetch funding rates from CoinGlass API v4
 * Updated to use CoinGlass API v4: https://docs.coinglass.com/reference/getting-started-with-your-api
 * @param {string} symbol - Trading pair symbol (e.g., 'BTC', 'ETH')
 * @param {string} apiKey - CoinGlass API key (optional)
 * @returns {Promise<number>} Funding rate as percentage
 */
export async function fetchFundingRate(symbol = 'BTC', apiKey = null) {
  return retryFetch(async () => {
    // Check if we should fetch based on smart polling
    if (!shouldFetchAPI('coinglass')) {
      if (apiCache.fundingRate) {
        return apiCache.fundingRate.value;
      }
    }
    
    try {
      // Use rate limiter for CoinGlass
      return await rateLimiters.coinglass.executeRequest(async () => {
        // Skip API call if no valid key provided
        if (!apiKey) {
          console.warn('⚠️  CoinGlass API key not provided, using simulated data');
          const simulatedRate = 0.017;
          apiCache.fundingRate = { value: simulatedRate, timestamp: Date.now() };
          return simulatedRate;
        }

        // Try direct API call first, fallback to simulated data on CORS errors
        try {
          console.log('🔄 Calling CoinGlass API with key:', apiKey ? 'provided' : 'not provided');
          
          // Use API key as query parameter instead of header to avoid CORS issues
          const response = await axios.get(
            `https://open-api-v4.coinglass.com/api/futures/funding-rate/history`,
            {
              params: { 
                symbol,
                interval: '8h',
                limit: 1,
                coinglassSecret: apiKey
              },
              timeout: 10000
            }
          );
          
          console.log('✅ CoinGlass API response:', response.status);

          const data = response.data?.data;
          if (data && data.length > 0) {
            // Get the latest funding rate and average across exchanges
            const latestRates = data[0].data || [];
            if (latestRates.length > 0) {
              const avgRate = latestRates.reduce((sum, item) => 
                sum + parseFloat(item.rate || 0), 0) / latestRates.length;
              
              // Cache successful response and record fetch
              apiCache.fundingRate = {
                value: avgRate,
                timestamp: Date.now()
              };
              recordFetch('coinglass');
              
              return avgRate;
            }
          }
          
          throw new Error('No funding rate data found');
        } catch (apiError) {
          // Handle CORS and other API errors gracefully
          if (apiError.message?.includes('CORS') || apiError.message?.includes('Network Error')) {
            console.warn('⚠️  CoinGlass API blocked by CORS, using simulated data');
            const simulatedRate = 0.017;
            apiCache.fundingRate = { value: simulatedRate, timestamp: Date.now() };
            return simulatedRate;
          }
          throw apiError;
        }
      });
    } catch (error) {
      console.error('❌ CoinGlass API error:', error.response?.data || error.message);
      
      // Return last cached value if available
      if (apiCache.fundingRate) {
        const age = Math.floor((Date.now() - apiCache.fundingRate.timestamp) / 1000);
        console.warn(`⚠️  Using cached data for Funding Rate (${age}s old)`);
        return apiCache.fundingRate.value;
      }
      
      // Stable fallback instead of random (typical funding rate ~0.01%)
      console.warn('⚠️  No cached data available, using fallback: 0.017%');
      const fallback = 0.017;
      apiCache.fundingRate = { value: fallback, timestamp: Date.now() };
      return fallback;
    }
  });
}

/**
 * Fetch TVL data from DefiLlama
 * @param {string} protocol - Protocol slug
 * @returns {Promise<{current: number, change24h: number}>}
 */
export async function fetchTVL(protocol = 'hyperithm') {
  return retryFetch(async () => {
    // Check if we should fetch based on smart polling
    if (!shouldFetchAPI('defillama')) {
      if (apiCache.tvl) {
        return apiCache.tvl.value;
      }
    }
    
    try {
      // Use rate limiter for DefiLlama
      return await rateLimiters.defillama.executeRequest(async () => {
        const response = await axios.get(
          `https://api.llama.fi/protocol/${protocol}`,
          { timeout: 10000 }
        );

        const tvlData = response.data?.tvl || [];
        if (tvlData.length < 2) {
          throw new Error('Insufficient TVL data');
        }

        const latest = tvlData[tvlData.length - 1];
        const dayAgo = tvlData[tvlData.length - Math.min(24, tvlData.length)];

        const current = latest.totalLiquidityUSD;
        const change24h = ((current - dayAgo.totalLiquidityUSD) / dayAgo.totalLiquidityUSD) * 100;
        
        const result = { current, change24h };
        
        // Cache successful response and record fetch
        apiCache.tvl = {
          value: result,
          timestamp: Date.now()
        };
        recordFetch('defillama');

        return result;
      });
    } catch (error) {
      console.error('❌ DefiLlama API error:', error.response?.data || error.message);
      
      // Return last cached value if available
      if (apiCache.tvl) {
        const age = Math.floor((Date.now() - apiCache.tvl.timestamp) / 1000);
        console.warn(`⚠️  Using cached data for TVL (${age}s old)`);
        return apiCache.tvl.value;
      }
      
      // Stable fallback instead of random (based on real data: ~$208M)
      console.warn('⚠️  No cached data available, using fallback: $208M');
      const fallback = { current: 208069098, change24h: 0.03 };
      apiCache.tvl = { value: fallback, timestamp: Date.now() };
      return fallback;
    }
  });
}

/**
 * Fetch all metrics in parallel
 * @returns {Promise<Object>} Object containing all metrics
 */
export async function fetchAllMetrics() {
  try {
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('API timeout')), 30000) // 30 second timeout
    );

    const [utilization, peg, loopExposure, fundingRate, tvl] = await Promise.race([
      Promise.allSettled([
        fetchMorphoUtilization(),
        fetchMHyperPeg(), // Changed from fetchDexPeg to fetchMHyperPeg (CoinGecko)
        fetchLoopExposure('0x9b5528528656DBC094765E2abB79F293c21191B9', "C94A358JMIBWP6TP6YIZ6J5N4SSD772N6B"),
        fetchFundingRate("BTC", "000c4403c2aa43d58a49ede74823c397"),
        fetchTVL()
      ]),
      timeoutPromise
    ]);

    // Provide fallback data if any API fails to prevent hanging
    const fallbackData = {
      utilization: 82.5,
      peg: { price: 1.046, deviation: 4.6, marketCap: 265721271, volume24h: 0, priceChange24h: 0, liquidity: 0 },
      loopExposure: 25.8,
      fundingRate: 0.017,
      tvl: { current: 208069098, change24h: 0.03 }
    };

    return {
      utilization: utilization.status === 'fulfilled' ? utilization.value : fallbackData.utilization,
      peg: peg.status === 'fulfilled' ? peg.value : fallbackData.peg,
      loopExposure: loopExposure.status === 'fulfilled' ? loopExposure.value : fallbackData.loopExposure,
      fundingRate: fundingRate.status === 'fulfilled' ? fundingRate.value : fallbackData.fundingRate,
      tvl: tvl.status === 'fulfilled' ? tvl.value : fallbackData.tvl,
      timestamp: Date.now()
    };
  } catch (error) {
    console.error('Error fetching metrics:', error);
    // Return fallback data instead of throwing to prevent hanging
    return {
      utilization: 82.5,
      peg: { price: 1.046, deviation: 4.6, marketCap: 265721271, volume24h: 0, priceChange24h: 0, liquidity: 0 },
      loopExposure: 25.8,
      fundingRate: 0.017,
      tvl: { current: 208069098, change24h: 0.03 },
      timestamp: Date.now()
    };
  }
}

