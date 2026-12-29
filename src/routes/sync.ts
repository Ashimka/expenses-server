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
      return res
        .status(401)
        .json({
          error: "UNAUTHORIZED",
          message: "Missing or invalid Bearer token",
        });
    }
    res.status(200).json({
      serverChanges: [],
      serverTime: new Date().toISOString(),
    });
  },
);

export default router;
