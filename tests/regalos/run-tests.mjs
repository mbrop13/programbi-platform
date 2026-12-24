import { createJiti } from "jiti";
import { join } from "node:path";

const jiti = createJiti(import.meta.url, {
  alias: {
    "@": join(process.cwd()),
  },
});

async function main() {
  await jiti.import("./catalogo.test.ts");
  await jiti.import("./tokens.test.ts");
  await jiti.import("./validation.test.ts");
  await jiti.import("./pricing.test.ts");
  await jiti.import("./navidad-2x1.test.ts");
  await jiti.import("./qr-pdf.test.ts");
  await jiti.import("./cron-idempotency.test.ts");
  console.log("\n✅ Todas las pruebas de Regalos pasaron.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
