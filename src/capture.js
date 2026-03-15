import { config } from "./config.js";
import { fetchTreasuryTotals } from "./treasuryApi.js";
import { snapshotExistsOnchain, submitSnapshotOnchain } from "./chain.js";
import { parseDecimalToBigInt, toDayKey, toUnixSeconds } from "./time.js";

function buildSnapshot(payload, timestamp = new Date()) {
  return {
    capturedAt: timestamp.toISOString(),
    capturedAtUnix: toUnixSeconds(timestamp),
    day: toDayKey(timestamp),
    normalized: {
      activeGcoti: String(payload.totalActiveGCoti),
      cotiInPool: String(payload.totalCotiInPool),
      maxApy: String(payload.maxApy),
      maxBoostApy: String(payload.maxBoostApy),
      maxTotalApy: String(payload.maxTotalApy)
    },
    onchain: null,
    raw: payload,
    scaled: {
      activeGcoti18: parseDecimalToBigInt(payload.totalActiveGCoti, 18).toString(),
      cotiInPool18: parseDecimalToBigInt(payload.totalCotiInPool, 18).toString(),
      maxApyE8: parseDecimalToBigInt(payload.maxApy, 8).toString(),
      maxBoostApyE8: parseDecimalToBigInt(payload.maxBoostApy, 8).toString(),
      maxTotalApyE8: parseDecimalToBigInt(payload.maxTotalApy, 8).toString()
    },
    source: `${config.treasuryApiBaseUrl.replace(/\/$/, "")}${config.treasuryTotalsPath}`
  };
}

export async function captureSnapshot() {
  const timestamp = new Date();
  const day = toDayKey(timestamp);
  const exists = await snapshotExistsOnchain(day);

  if (exists) {
    return {
      day,
      status: "skipped",
      reason: "Snapshot already exists onchain"
    };
  }

  const payload = await fetchTreasuryTotals();
  const snapshot = buildSnapshot(payload, timestamp);
  const onchain = await submitSnapshotOnchain(snapshot);

  return {
    day,
    snapshot,
    status: "submitted",
    txHash: onchain.txHash,
    explorerUrl: onchain.explorerUrl
  };
}
