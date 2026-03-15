import { config } from "./config.js";

const requiredFields = ["totalCotiInPool", "totalActiveGCoti", "maxApy", "maxBoostApy", "maxTotalApy"];
const retryableStatusCodes = new Set([408, 425, 429, 500, 502, 503, 504]);

function delay(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function getTimeoutError() {
  return new Error(`Treasury API request timed out after ${config.treasuryApiTimeoutMs}ms`);
}

async function requestTreasuryTotals(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(getTimeoutError()), config.treasuryApiTimeoutMs);

  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      signal: controller.signal
    });

    if (!response.ok) {
      const error = new Error(`Treasury API request failed with ${response.status}`);
      error.retryable = retryableStatusCodes.has(response.status);
      throw error;
    }

    const payload = await response.json();

    for (const requiredField of requiredFields) {
      if (!(requiredField in payload)) {
        throw new Error(`Treasury API response is missing ${requiredField}`);
      }
    }

    return payload;
  } catch (error) {
    if (error.name === "AbortError") {
      const timeoutError = getTimeoutError();
      timeoutError.retryable = true;
      throw timeoutError;
    }

    if (error.retryable === undefined) {
      error.retryable = true;
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchTreasuryTotals() {
  const url = new URL(config.treasuryTotalsPath, config.treasuryApiBaseUrl);
  for (let attempt = 0; attempt <= config.treasuryApiMaxRetries; attempt += 1) {
    try {
      return await requestTreasuryTotals(url);
    } catch (error) {
      const shouldRetry = error.retryable !== false && attempt < config.treasuryApiMaxRetries;
      if (!shouldRetry) {
        throw error;
      }

      await delay(config.treasuryApiRetryDelayMs * (attempt + 1));
    }
  }
}
