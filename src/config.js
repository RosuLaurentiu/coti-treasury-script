import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(currentDir, "..");

dotenv.config({ path: path.join(packageRoot, ".env") });

export const config = {
  chainId: Number(process.env.COTI_CHAIN_ID || 2632500),
  contractAddress: process.env.CONTRACT_ADDRESS || "",
  cotiExplorerUrl: process.env.COTI_EXPLORER_URL || "https://mainnet.cotiscan.io",
  cotiRpcUrl: process.env.COTI_RPC_URL || "https://mainnet.coti.io/rpc",
  privateKey: process.env.PRIVATE_KEY || "",
  treasuryApiMaxRetries: Number(process.env.TREASURY_API_MAX_RETRIES || 2),
  treasuryApiBaseUrl: process.env.TREASURY_API_BASE_URL || "https://treasury-app.coti.io",
  treasuryApiRetryDelayMs: Number(process.env.TREASURY_API_RETRY_DELAY_MS || 1000),
  treasuryApiTimeoutMs: Number(process.env.TREASURY_API_TIMEOUT_MS || 15000),
  treasuryTotalsPath: process.env.TREASURY_TOTALS_PATH || "/get-total"
};
