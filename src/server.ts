import express, { Express } from "express";
import authRouter from "./routes/auth.js";
import syncRouter from "./routes/sync.js";
import { validateSyncPacket } from "./middleware/validateSyncPacket.js";
import { requestId } from "./middleware/requestId.js";

export const app: Express = express();
app.use(express.json({ limit: "1mb" }));

app.use(requestId);
app.use(validateSyncPacket);

app.use("/auth", authRouter);
app.use("/sync", syncRouter);

app.listen(3000, () => console.log("expenses-server 0.4 on :3000"));
