import { Request, Response, NextFunction } from "express";
import { syncPacket, SyncPacket } from "../schemas/syncPacket.js";

export function validateSyncPacket(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const parsed = syncPacket.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "SYNC_PACKET_INVALID",
      message: parsed.error.issues
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; "),
    });
  }
  (req as { validated: typeof parsed.data }).validated = parsed.data;
  next();
}
