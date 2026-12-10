import { expect, it } from "vitest";
import { openShop, runQuery } from "../../../src/shop-db";

it("customer-running-totals keeps a running sum per customer", () => {
  const rows = runQuery(openShop(), "customer-running-totals");
  expect(rows.filter((r) => r.customer_id === 1)).toEqual([
    {
      customer_id: 1,
      order_id: 1,
      ordered_at: "2026-01-05T09:00:00Z",
      order_cents: 2650,
      running_cents: 2650,
    },
    {
      customer_id: 1,
      order_id: 3,
      ordered_at: "2026-01-20T08:15:00Z",
      order_cents: 800,
      running_cents: 3450,
    },
    {
      customer_id: 1,
      order_id: 8,
      ordered_at: "2026-04-07T09:30:00Z",
      order_cents: 15250,
      running_cents: 18700,
    },
    {
      customer_id: 1,
      order_id: 12,
      ordered_at: "2026-05-22T10:00:00Z",
      order_cents: 3000,
      running_cents: 21700,
    },
    {
      customer_id: 1,
      order_id: 13,
      ordered_at: "2026-05-22T10:00:00Z",
      order_cents: 11400,
      running_cents: 33100,
    },
  ]);
  expect(rows.map((r) => r.order_id)).toEqual([1, 3, 8, 12, 13, 2, 10, 4, 9, 6, 11]);
});

it("product-ranks shows ROW_NUMBER, RANK and DENSE_RANK side by side", () => {
  const rows = runQuery(openShop(), "product-ranks");
  expect(
    rows.map((r) => [r.name, r.revenue_cents, r.row_num, r.revenue_rank, r.dense_revenue_rank]),
  ).toEqual([
    ["Chef Knife", 27000, 1, 1, 1],
    ["Blue Mug", 7950, 2, 2, 2],
    ["Desk Lamp", 6400, 3, 3, 3],
    ["Spice Rack", 6000, 4, 4, 4],
    ["Watering Can", 3600, 5, 5, 5],
    ["Trowel", 3000, 6, 6, 6],
    ["Seed Tray", 3000, 7, 6, 6],
    ["Notebook", 2800, 8, 8, 7],
    ["Tea Towel", 1600, 9, 9, 8],
    ["Oven Glove", 1200, 10, 10, 9],
    ["Stapler", 0, 11, 11, 10],
    ["Salad Bowl", 0, 12, 11, 10],
  ]);
});

it("monthly-change fills the empty month and compares with LAG", () => {
  expect(runQuery(openShop(), "monthly-change")).toEqual([
    {
      month: "2026-01",
      revenue_cents: 9150,
      prev_revenue_cents: null,
      change_cents: null,
      change_pct: null,
    },
    {
      month: "2026-02",
      revenue_cents: 9800,
      prev_revenue_cents: 9150,
      change_cents: 650,
      change_pct: 7.1,
    },
    {
      month: "2026-03",
      revenue_cents: 0,
      prev_revenue_cents: 9800,
      change_cents: -9800,
      change_pct: -100,
    },
    {
      month: "2026-04",
      revenue_cents: 23000,
      prev_revenue_cents: 0,
      change_cents: 23000,
      change_pct: null,
    },
    {
      month: "2026-05",
      revenue_cents: 20600,
      prev_revenue_cents: 23000,
      change_cents: -2400,
      change_pct: -10.4,
    },
  ]);
});

it("top-products-per-category keeps ties at third place", () => {
  expect(
    runQuery(openShop(), "top-products-per-category").map((r) => [
      r.category,
      r.category_rank,
      r.name,
      r.units,
    ]),
  ).toEqual([
    ["Garden", 1, "Seed Tray", 5],
    ["Garden", 1, "Trowel", 5],
    ["Garden", 3, "Watering Can", 2],
    ["Kitchen", 1, "Blue Mug", 10],
    ["Kitchen", 2, "Chef Knife", 6],
    ["Kitchen", 3, "Spice Rack", 4],
    ["Kitchen", 3, "Tea Towel", 4],
    ["Office", 1, "Notebook", 8],
    ["Office", 2, "Desk Lamp", 2],
  ]);
});
