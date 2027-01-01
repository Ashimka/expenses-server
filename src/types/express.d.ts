import type { z } from "zod";

type SyncPacket = z.infer<typeof syncPacket>;

declare module "express-serve-static-core" {
  interface Request {
    id?: string;
    validated?: SyncPacket;
  }
}
