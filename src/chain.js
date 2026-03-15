import { createPublicClient, createWalletClient, defineChain, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { config } from "./config.js";
import { treasurySnapshotStoreAbi } from "./abi.js";

const cotiChain = defineChain({
  id: config.chainId,
  name: "COTI",
  nativeCurrency: {
    name: "COTI",
    symbol: "COTI",
    decimals: 18
  },
  rpcUrls: {
    default: {
      http: [config.cotiRpcUrl]
    }
  },
  blockExplorers: {
    default: {
      name: "COTI Scan",
      url: config.cotiExplorerUrl
    }
  }
});

const publicClient = createPublicClient({
  chain: cotiChain,
  transport: http(config.cotiRpcUrl)
});

function getConfiguredAccount() {
  if (!config.privateKey) {
    return null;
  }

  const normalizedPrivateKey = config.privateKey.startsWith("0x") ? config.privateKey : `0x${config.privateKey}`;

  try {
    return privateKeyToAccount(normalizedPrivateKey);
  } catch {
    return null;
  }
}

const account = getConfiguredAccount();
const walletClient = account
  ? createWalletClient({
      account,
      chain: cotiChain,
      transport: http(config.cotiRpcUrl)
    })
  : null;

function requireWriteConfig() {
  if (!config.contractAddress) {
    throw new Error("CONTRACT_ADDRESS is missing");
  }

  if (!config.privateKey) {
    throw new Error("PRIVATE_KEY is missing");
  }

  if (!account) {
    throw new Error("PRIVATE_KEY is invalid");
  }
}

function getWalletClient() {
  requireWriteConfig();
  if (!walletClient) {
    throw new Error("Wallet client is unavailable because PRIVATE_KEY is missing or invalid");
  }

  return walletClient;
}

export async function snapshotExistsOnchain(day) {
  requireWriteConfig();

  return publicClient.readContract({
    address: config.contractAddress,
    abi: treasurySnapshotStoreAbi,
    functionName: "snapshotExists",
    args: [day]
  });
}

export async function submitSnapshotOnchain(snapshot) {
  requireWriteConfig();
  const walletClient = getWalletClient();

  const txHash = await walletClient.writeContract({
    address: config.contractAddress,
    abi: treasurySnapshotStoreAbi,
    functionName: "saveSnapshot",
    account: account.address,
    args: [
      snapshot.day,
      snapshot.capturedAtUnix,
      BigInt(snapshot.scaled.cotiInPool18),
      BigInt(snapshot.scaled.activeGcoti18),
      BigInt(snapshot.scaled.maxApyE8),
      BigInt(snapshot.scaled.maxBoostApyE8),
      BigInt(snapshot.scaled.maxTotalApyE8)
    ]
  });

  const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

  return {
    blockNumber: receipt.blockNumber.toString(),
    contractAddress: config.contractAddress,
    explorerUrl: `${config.cotiExplorerUrl.replace(/\/$/, "")}/tx/${txHash}`,
    txHash
  };
}
