// The shop database and a small helper that runs your queries. You don't need to change this
// file: your work is the four files in queries/.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export const QUERY_NAMES = [
  "customer-running-totals",
  "product-ranks",
  "monthly-change",
  "top-products-per-category",
] as const;
export type QueryName = (typeof QUERY_NAMES)[number];
export type Row = Record<string, string | number | null>;

/** A fresh in-memory copy of the shop (data/shop.sql). Changes never touch the file. */
export function openShop(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../data/shop.sql", import.meta.url), "utf8"));
  return db;
}

/** Runs one SQL statement and returns its rows as plain objects. */
export function runSql(db: DatabaseSync, sql: string, label = "query"): Row[] {
  const code = sql
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/--.*$/gm, "")
    .trim();
  if (code === "") throw new Error(`${label} isn't written yet`);
  return db
    .prepare(sql)
    .all()
    .map((row) => ({ ...row }) as Row);
}

/** Runs queries/<name>.sql against the database. */
export function runQuery(db: DatabaseSync, name: QueryName): Row[] {
  const file = new URL(`../queries/${name}.sql`, import.meta.url);
  return runSql(db, readFileSync(file, "utf8"), `queries/${name}.sql`);
}
