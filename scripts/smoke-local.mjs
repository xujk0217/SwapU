import { spawn } from "node:child_process";

const corepack = process.platform === "win32" ? "corepack.cmd" : "corepack";
const checks = ["lint", "typecheck", "test", "build"];

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit", shell: false });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`${command} ${args.join(" ")} exited with ${code ?? "unknown"}`));
    });
  });
}

async function checkHealth() {
  const baseUrl = process.env.API_URL ?? "http://localhost:3001";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2_000);

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/health`, { signal: controller.signal });
    const body = await response.json();
    console.log(`health ${response.status}: ${JSON.stringify(body)}`);
  } catch {
    console.log("health skipped: API is not running locally; start apps/api to exercise GET /health");
  } finally {
    clearTimeout(timeout);
  }
}

for (const check of checks) {
  console.log(`\n==> pnpm ${check}`);
  await run(corepack, ["pnpm", check]);
}

await checkHealth();
console.log("\nSwapU local smoke checks passed");
