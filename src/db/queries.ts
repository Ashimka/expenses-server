// src/db/queries.ts — этап 1.1: ровно 7 запросов. Восьмой (проверка кода) — не здесь, этап 2.1.
// Колонки — из migrations/001_initial.sql дословно (users без колонки с хешем пароля,
// expenses: id/user_id/amount/currency/category/note/expense_date/created_at/
// updated_at/server_updated_at/deleted/local_rev). Не выдуманы.

// 1. upsertUser — БЕЗ колонки с хешем пароля (правка 1 применена до написания).
//    Дубль id → обновить email; refresh_version не трогаем (этап 2).
export const upsertUser = `
  INSERT INTO users (id, email)
  VALUES ($1, $2)
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email
`;

// 2. insertExpense — вставка расхода с КЛИЕНТСКИМ UUID и клиентским created_at
//    (тест 1: сервер не перезаписывает client-created_at — колонка created_at
//    в списке, не DEFAULT now()). local_rev — клиентский, не DEFAULT.
export const insertExpense = `
  INSERT INTO expenses
    (id, user_id, amount, currency, category, note, expense_date,
     created_at, updated_at, server_updated_at, deleted, local_rev)
  VALUES
    ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
`;

// 3. getExpensesSince — sync-выдача ASC по server_updated_at
export const getExpensesSince = `
  SELECT id, user_id, amount, currency, category, note, expense_date,
         created_at, updated_at, server_updated_at, deleted, local_rev
  FROM expenses
  WHERE user_id = $1 AND server_updated_at > $2
  ORDER BY server_updated_at ASC
`;

// 4. upsertExpense — дубль (id, local_rev) → 200, не 500.
export const upsertExpense = `
  INSERT INTO expenses
    (id, user_id, amount, currency, category, note, expense_date,
     created_at, updated_at, server_updated_at, deleted, local_rev)
  VALUES
    ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
  ON CONFLICT (id, local_rev) DO UPDATE SET
    amount = EXCLUDED.amount,
    currency = EXCLUDED.currency,
    category = EXCLUDED.category,
    note = EXCLUDED.note,
    expense_date = EXCLUDED.expense_date,
    updated_at = EXCLUDED.updated_at,
    server_updated_at = EXCLUDED.server_updated_at,
    deleted = EXCLUDED.deleted
`;

// 5. markDeleted — soft-delete: deleted=true, строка НЕ удаляется.
export const markDeleted = `
  UPDATE expenses
  SET deleted = true, updated_at = $3, server_updated_at = $4
  WHERE id = $1 AND local_rev = $2
`;

// 6. bumpServerUpdatedAt — server_updated_at растёт монотонно (тест 5).
export const bumpServerUpdatedAt = `
  UPDATE expenses
  SET server_updated_at = $3
  WHERE id = $1 AND local_rev = $2
    AND $3 > server_updated_at
`;

// 7. invalidateRefresh — дословно, query не менялся.
export const invalidateRefresh = `
  UPDATE users
  SET refresh_version = refresh_version + 1
  WHERE id = $1
`;
