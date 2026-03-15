export function toDayKey(date = new Date()) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return Number(`${year}${month}${day}`);
}

export function toUnixSeconds(date = new Date()) {
  return Math.floor(date.getTime() / 1000);
}

export function parseDecimalToBigInt(value, decimals) {
  const input = String(value ?? "0").trim();

  if (!/^\d+(\.\d+)?$/.test(input)) {
    throw new Error(`Invalid decimal input: ${input}`);
  }

  const [whole, fraction = ""] = input.split(".");

  if (fraction.length > decimals) {
    throw new Error(`Too many decimal places for ${input}; expected at most ${decimals}`);
  }

  const paddedFraction = fraction.padEnd(decimals, "0");
  return BigInt(whole + paddedFraction);
}
