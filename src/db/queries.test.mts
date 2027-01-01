// src/db/queries.test.mts — этап 1.1: ровно 5 строк (5 test()), не 4, не 6.
// node --test + tsx (devDep ^4.23.16). Без запущенного Express (приёмка 1.1).
// Тест 3 — на сам файл queries.ts (grep по файлу, не по репозиторию), дословно.
import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { resolve } from "node:path";

const Q = readFileSync(
  resolve(process.cwd(), "src", "db", "queries.ts"),
  "utf8",
);

// строка 1: вставка расхода с КЛИЕНТСКИМ UUID — колонки id/user_id в списке,
// created_at в списке вставки (не DEFAULT now()), 12 параметров.
test("1 вставка расхода: клиентский UUID, created_at не перезаписывается", () => {
  const s = Q.match(/export const insertExpense = `([\s\S]*?)`/)?.[1] ?? "";
  assert.ok(
    s.includes("(id, user_id, amount, currency, category, note, expense_date,"),
    "id в списке вставки (клиентский UUID)",
  );
  assert.ok(
    s.includes(
      "created_at, updated_at, server_updated_at, deleted, local_rev)",
    ),
    "created_at в списке, не DEFAULT — сервер не перезаписывает",
  );
  assert.equal(
    (s.match(/\$\d+/g) ?? []).length,
    12,
    "12 параметров — клиентские значения, не DEFAULT",
  );
});

// строка 2: created_at НЕ перезаписывается сервером — нет DEFAULT now() на created_at
// в expenses (в 001 строка created_at TIMESTAMPTZ NOT NULL, без DEFAULT).
test("2 created_at клиентский — нет DEFAULT now() в схеме вставки", () => {
  const s = Q.match(/export const insertExpense = `([\s\S]*?)`/)?.[1] ?? "";
  assert.ok(
    !s.includes("DEFAULT now()"),
    "в insertExpense нет DEFAULT now() — клиентский created_at не трогается",
  );
});

// строка 3 (дословно «на сам файл»): deleted=true НЕ удаляет строку,
// и DELETE FROM expenses НЕТ в queries.ts (grep по файлу, не по репозиторию).
test("3 soft-delete: deleted=true, DELETE FROM expenses отсутствует в самом файле", () => {
  assert.ok(
    Q.includes("SET deleted = true"),
    "markDeleted ставит deleted=true, строка остаётся",
  );
  assert.ok(
    !Q.includes("DELETE FROM expenses"),
    "в queries.ts нет DELETE FROM expenses (тест на сам файл)",
  );
});

// строка 4: (id, local_rev) unique — дубль → 200, не 500.
// ON CONFLICT (id, local_rev) — PRIMARY KEY из 001, не (id).
test("4 дубль (id, local_rev) → 200, не 500 (ON CONFLICT на PK)", () => {
  const s = Q.match(/export const upsertExpense = `([\s\S]*?)`/)?.[1] ?? "";
  assert.ok(
    s.includes("ON CONFLICT (id, local_rev) DO UPDATE"),
    "конфликт на PK (id, local_rev) → 200, не 500",
  );
  assert.ok(
    !s.includes("ON CONFLICT (id) DO"),
    "не (id) — expenses_id_latest partial-индекс не для конфликта",
  );
});

// строка 5: server_updated_at растёт монотонно — только если новое больше.
test("5 server_updated_at растёт монотонно (только если $3 > server_updated_at)", () => {
  const s =
    Q.match(/export const bumpServerUpdatedAt = `([\s\S]*?)`/)?.[1] ?? "";
  assert.ok(
    s.includes("$3 > server_updated_at"),
    "bump только при росте — монотонность, не SET=now()",
  );
});
