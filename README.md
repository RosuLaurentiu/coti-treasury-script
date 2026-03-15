# COTI Treasury Script

A minimal cron-friendly script that fetches the current COTI treasury totals and saves one snapshot per UTC day to your deployed contract on the COTI network.

## What it does

- Fetches `https://treasury-app.coti.io/get-total`
- Checks whether today's UTC snapshot is already stored onchain
- If not, submits the snapshot transaction to your contract
- Prints the result to stdout so cron logs stay useful

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create your env file:

```bash
copy .env.example .env
```

3. Put the owner wallet private key in `.env`.

This must be the same wallet that owns the deployed contract.

4. Run one capture:

```bash
npm run capture
```

## Important env vars

- `TREASURY_API_TIMEOUT_MS`: upstream timeout for the COTI treasury API
- `TREASURY_API_MAX_RETRIES`: retry count for transient upstream failures
- `TREASURY_API_RETRY_DELAY_MS`: base delay between retries
- `CONTRACT_ADDRESS`: deployed snapshot contract address, currently `0x25975eda0B0Ef3E5D86787Cb89D0A3468C17Bece`
- `PRIVATE_KEY`: wallet used to submit transactions
- `COTI_RPC_URL`: COTI RPC endpoint

## GitHub push

This folder is already a standalone git repo, so you can publish only the script without the rest of the monorepo.

Typical flow:

1. Create a new empty GitHub repo, for example `coti-treasury-script`
2. Add it as the remote:

```bash
git remote add origin https://github.com/YOUR_USER/coti-treasury-script.git
```

3. Push:

```bash
git push -u origin main
```

## Server deployment

Typical pattern:

1. Clone this repo onto the server
2. Install Node.js 20+
3. Run `npm ci`
4. Create `.env` from `.env.example`
5. Put the script wallet private key in `PRIVATE_KEY` and make sure it matches the contract owner wallet
6. Keep `CONTRACT_ADDRESS=0x25975eda0B0Ef3E5D86787Cb89D0A3468C17Bece`
7. Run `npm run capture` once per day with cron

Example cron entry for once per day at `00:10 UTC`:

```cron
10 0 * * * cd /path/to/coti-treasury-script && /usr/bin/npm run capture >> /path/to/coti-treasury-script/capture.log 2>&1
```

There is no API server in this simplified version. The job just runs, submits the daily snapshot if needed, and exits.
