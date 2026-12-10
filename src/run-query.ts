// Try a query by hand: npm run query -- customer-running-totals
import { openShop, QUERY_NAMES, runQuery, type QueryName } from "./shop-db.ts";

const name = process.argv[2] as QueryName;
if (!QUERY_NAMES.includes(name)) {
  console.error(`usage: npm run query -- <${QUERY_NAMES.join(" | ")}>`);
  process.exit(1);
}
console.table(runQuery(openShop(), name));
