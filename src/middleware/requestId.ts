import { Request, Response, NextFunction } from "express";

export function requestId(req: Request, res: Response, next: NextFunction) {
  req.id = req.get("x-request-id") ?? crypto.randomUUID();
  res.setHeader("x-request-id", String(req.id));
  next();
}
