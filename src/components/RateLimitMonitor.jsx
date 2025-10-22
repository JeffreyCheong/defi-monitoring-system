import { useState, useEffect } from 'react';
import { getAllRateLimiterStats, checkRateLimitWarnings } from '../utils/rateLimiter';

/**
 * RateLimitMonitor component displays API rate limit usage
 */
export default function RateLimitMonitor({ compact = false }) {
  const [stats, setStats] = useState([]);
  const [warnings, setWarnings] = useState([]);

  useEffect(() => {
    const updateStats = () => {
      setStats(getAllRateLimiterStats());
      setWarnings(checkRateLimitWarnings(80));
    };

    updateStats();
    const interval = setInterval(updateStats, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  if (compact) {
    return (
      <div className="text-xs">
        {warnings.length > 0 && (
          <div className="flex items-center text-warning">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {warnings.length} API{warnings.length > 1 ? 's' : ''} near limit
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          API Rate Limits
        </h3>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          Free Tier Usage
        </span>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="mb-4 p-3 bg-warning/10 border border-warning rounded-lg">
          <div className="flex items-center text-warning text-sm font-medium mb-2">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Rate Limit Warnings
          </div>
          <ul className="text-xs space-y-1">
            {warnings.map((warning, idx) => (
              <li key={idx}>
                • {warning.api}: {warning.percentUsed}% used ({warning.remaining} remaining, resets in {warning.resetsIn}min)
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Stats for each API */}
      <div className="space-y-4">
        {stats.map((stat, idx) => {
          const percentUsed = stat.daily.percentUsed;
          const barColor = percentUsed > 80 ? 'bg-danger' : percentUsed > 60 ? 'bg-warning' : 'bg-success';
          const textColor = percentUsed > 80 ? 'text-danger' : percentUsed > 60 ? 'text-warning' : 'text-success';

          return (
            <div key={idx} className="border-b border-gray-200 dark:border-gray-700 pb-3 last:border-0">
              {/* API Name and Daily Usage */}
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {stat.name}
                </span>
                <span className={`text-sm font-semibold ${textColor}`}>
                  {stat.daily.used.toLocaleString()} / {stat.daily.limit.toLocaleString()}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                <div 
                  className={`${barColor} h-2 rounded-full transition-all duration-300`}
                  style={{ width: `${Math.min(percentUsed, 100)}%` }}
                ></div>
              </div>

              {/* Details */}
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>
                  {stat.daily.remaining.toLocaleString()} remaining
                </span>
                <span>
                  Resets in {stat.daily.resetsIn}min
                </span>
              </div>

              {/* Per-minute stats */}
              {stat.minute.used > 0 && (
                <div className="mt-2 text-xs text-gray-500">
                  This minute: {stat.minute.used} / {stat.minute.limit} requests
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Info */}
      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-xs text-blue-800 dark:text-blue-300">
        <strong>💡 Tip:</strong> All APIs use free tier limits. If you see rate limit warnings, consider:
        <ul className="mt-1 ml-4 list-disc">
          <li>Increasing refresh interval in Settings</li>
          <li>Reducing API calls by closing unused tabs</li>
          <li>Waiting for daily reset</li>
        </ul>
      </div>
    </div>
  );
}

