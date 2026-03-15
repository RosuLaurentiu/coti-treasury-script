export const treasurySnapshotStoreAbi = [
  {
    inputs: [{ internalType: "uint64", name: "day", type: "uint64" }],
    name: "snapshotExists",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      { internalType: "uint64", name: "day", type: "uint64" },
      { internalType: "uint64", name: "capturedAt", type: "uint64" },
      { internalType: "uint96", name: "cotiInPool", type: "uint96" },
      { internalType: "uint96", name: "activeGcoti", type: "uint96" },
      { internalType: "uint64", name: "maxApyE8", type: "uint64" },
      { internalType: "uint64", name: "maxBoostApyE8", type: "uint64" },
      { internalType: "uint64", name: "maxTotalApyE8", type: "uint64" }
    ],
    name: "saveSnapshot",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
];
