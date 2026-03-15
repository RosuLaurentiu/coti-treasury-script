import { captureSnapshot } from "./capture.js";

async function main() {
  const result = await captureSnapshot();
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
