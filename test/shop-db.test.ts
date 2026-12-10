import { expect, it } from "vitest";
import { openShop, runSql } from "../src/shop-db";

it("loads the shop with its four tables", () => {
  const db = openShop();
  expect(runSql(db, "SELECT COUNT(*) AS n FROM customers")).toEqual([{ n: 6 }]);
  expect(runSql(db, "SELECT COUNT(*) AS n FROM products")).toEqual([{ n: 12 }]);
  expect(runSql(db, "SELECT COUNT(*) AS n FROM orders")).toEqual([{ n: 13 }]);
  expect(runSql(db, "SELECT COUNT(*) AS n FROM order_items")).toEqual([{ n: 25 }]);
});

it("supports window functions", () => {
  const rows = runSql(
    openShop(),
    "SELECT order_id, ROW_NUMBER() OVER (ORDER BY order_id DESC) AS n FROM orders WHERE order_id <= 2",
  );
  expect(rows).toEqual([
    { order_id: 2, n: 1 },
    { order_id: 1, n: 2 },
  ]);
});

it("says when a query file has only comments", () => {
  expect(() => runSql(openShop(), "-- todo\n/* later */", "queries/x.sql")).toThrow(
    "queries/x.sql isn't written yet",
  );
});
