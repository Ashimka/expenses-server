import { Router, Request, Response } from "express";

import type { SyncRequest, SyncResponse, ErrorResponse } from "../types.js";

const router = Router();

router.post(
  "/",
  (
    req: Request<never, never, SyncRequest>,
    res: Response<SyncResponse | ErrorResponse>,
  ) => {
    const auth = req.get("authorization") ?? "";
    if (!auth.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Missing or invalid Bearer token",
      });
    }

    const packet = req.validated;
    if (!packet) {
      return res.status(500).json({
        error: "VALIDATION_SKIPPED",
        message: "validateSyncPacket not in chain",
      });
    }

    const userId: string = packet.user_id; // обязателен после логина (§6.1); auth-user из токена — 2.3, тут из тела
    const since = packet.since === "-infinity" ? "-infinity" : packet.since; // §6.1: первый логин на новом устройстве

    const serverChanges: unknown[] = [];
    let nextSince = since;

    const accepted: string[] = [];
    for (const c of packet.client_changes ?? []) {
      accepted.push(c.id);
    }

    res.status(200).json({
      serverTime: new Date().toISOString(), // SyncResponse.serverTime (openapi 0.3)
      serverChanges: serverChanges, // ASC server_updated_at — клиент применяет строго по порядку (§6.1 «иначе last-write-wins ломается»)
      conflicts: [], // форма §6.1 (только при новее по updated_at) — наполнение не пустым обещанием, стаб
      accepted, // [id…] для сброса synced=1 (клиент)
    });
  },
);

export default router;
