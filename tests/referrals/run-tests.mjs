import { createJiti } from "jiti";
import { join } from "node:path";

const jiti = createJiti(import.meta.url, {
  alias: {
    "@": join(process.cwd()),
    "server-only": join(process.cwd(), "tests/referrals/server-only-stub.mjs"),
  },
});

async function main() {
  await jiti.import("./referrals.test.ts");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
