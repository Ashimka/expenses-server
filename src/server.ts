import express, { Express } from "express";
import authRouter from "./routes/auth.js";
import syncRouter from "./routes/sync.js";

export const app: Express = express();
app.use(express.json());

app.use("/auth", authRouter);
app.use("/sync", syncRouter);

app.listen(3000, () => console.log("expenses-server 0.4 on :3000"));
