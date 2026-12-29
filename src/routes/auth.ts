import { Router, Request, Response } from "express";
import type { EmailRequest, VerifyRequest, VerifyResponse } from "../types.js";

const router = Router();

router.post(
  "/request-code",
  (req: Request<never, never, EmailRequest>, res: Response) => {
    res.status(200).json({ ok: true });
  },
);

router.post(
  "/verify-code",
  (
    req: Request<never, never, VerifyRequest>,
    res: Response<VerifyResponse>,
  ) => {
    res.status(200).json({
      token: "stub-token",
      user: { id: "stub-id", email: "stub@x" },
    });
  },
);

export default router;
