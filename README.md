# EngiTrail data challenge: Window functions for running totals, ranks and trends

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Intermediate**.
Interview type: **coding**.

## The problem

A small online shop (`data/shop.sql`) wants four numbers on its weekly dashboard: how much each
customer has spent so far, order by order; a product leaderboard; how revenue changed from one
month to the next; and the best sellers in each category. The last analyst used `GROUP BY` and
self-joins, and the dashboard broke twice: two orders placed in the same second shared one running
total, and a month with no sales vanished, so April was compared with February.

Write one SQL query per question, each in its own file in `queries/`, using window functions
(`OVER (...)`). Each query must work on **any** data in these tables, not only the rows you can
see: EngiTrail checks them against extra rows.

How the tables fit together: `orders.customer_id` points at `customers`, and `order_items` has one
row per product in an order. A line is worth `quantity * unit_price_cents`, and an order is worth
the sum of its lines (`0` when it has no items). There is no shipping. **Only `paid` orders count
anywhere in this challenge**; `pending` and `refunded` orders are ignored. A month is the first
seven characters of `ordered_at` (`'YYYY-MM'`, UTC).

| File                            | Returns these columns                                                                  | Which rows, in which order                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `customer-running-totals.sql`   | `customer_id`, `order_id`, `ordered_at`, `order_cents`, `running_cents`                | One row per paid order, including a paid order with no items (`order_cents` `0`). `running_cents` adds up `order_cents` of that customer's paid orders up to and including this one, taken in the order `ordered_at`, then `order_id`. Two orders with the same `ordered_at` each get their own running total. By `customer_id`, then `ordered_at`, then `order_id`.                                                                                                                                                                                                |
| `product-ranks.sql`             | `product_id`, `name`, `revenue_cents`, `row_num`, `revenue_rank`, `dense_revenue_rank` | **Every** product. `revenue_cents` adds up its lines in paid orders (`0` if none). `row_num` is `ROW_NUMBER()` over `revenue_cents` biggest first, then `product_id`. `revenue_rank` is `RANK()` and `dense_revenue_rank` is `DENSE_RANK()`, both over `revenue_cents` biggest first (equal revenue, equal rank). By `revenue_cents` biggest first, then `product_id`.                                                                                                                                                                                              |
| `monthly-change.sql`            | `month`, `revenue_cents`, `prev_revenue_cents`, `change_cents`, `change_pct`           | One row per month from the earliest month with a paid order to the latest (a paid order with no items still counts for the range), **including months in between with no paid orders** (`revenue_cents` `0`). `prev_revenue_cents` is the row before's `revenue_cents` (`NULL` for the first month). `change_cents` is `revenue_cents - prev_revenue_cents` (`NULL` for the first month). `change_pct` is `ROUND(100.0 * change_cents / prev_revenue_cents, 1)`, and `NULL` when `prev_revenue_cents` is `NULL` or `0`. No paid orders at all: no rows. By `month`. |
| `top-products-per-category.sql` | `category`, `category_rank`, `product_id`, `name`, `units`                             | `units` adds up `quantity` in paid orders; only products with at least one unit sold. `category_rank` is `RANK()` within the category, most units first. Keep a product when `category_rank <= 3`: ties share a place and the places after them are skipped, so three products tied for first push the fourth out, and two tied for third both stay. By `category`, then `category_rank`, then `name`, then `product_id`.                                                                                                                                           |

## Constraints

- One statement per file (a `WITH ... SELECT` counts as one, `WITH RECURSIVE` too). Don't change
  the tables, the data or `src/`.
- Return exactly the columns listed, with those names, in that order.
- Never write answers into the query, such as `WHERE month = '2026-03'` or a list of ids: the extra
  rows will catch it.
- A window's default frame with an `ORDER BY` is `RANGE ... CURRENT ROW`, which treats rows with the
  same sort value as one step. Order the window by enough columns (or use a `ROWS` frame) that every
  row gets its own running total.
- `LAG` only looks at the row before. If a month with no sales is missing, the "previous month" is
  the wrong month: build the full list of months first (`WITH RECURSIVE` and
  `date(month || '-01', '+1 month')` work in SQLite).
- Money is in integer cents. Only `change_pct` is a decimal, rounded once with `ROUND(..., 1)`.

## Done means

- All four queries return the right rows, in the right order, with the right columns, on any data.
- Running totals restart for each customer and step once per order, even for orders placed at the
  same moment.
- Products with no paid sales appear in `product-ranks` with `0`, and the three ranks differ
  exactly as `ROW_NUMBER`, `RANK` and `DENSE_RANK` do.
- `monthly-change` has no gaps between months, crosses a year boundary correctly and never divides
  by zero.
- `top-products-per-category` keeps ties at the cut-off and drops products pushed past it.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you write the queries
npm run typecheck
```

To see what a query returns while you work on it:

```sh
npm run query -- product-ranks
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
