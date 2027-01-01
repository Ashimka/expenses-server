import { z } from "zod";

const expenseChange = z.strictObject({
  id: z.string(),
  user_id: z.string(),
  amount: z.number().finite(),
  currency: z.string(),
  category: z.enum(["purchase", "transport", "other"]),
  note: z.string().nullable(),
  expense_date: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  deleted: z.boolean(),
  local_rev: z.number().int().positive(),
});

export const syncPacket = z.strictObject({
  since: z.string(),
  client_changes: z.array(expenseChange).max(200),
});

export type SyncPacket = z.infer<typeof syncPacket>;
