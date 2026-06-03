import { Router } from "express";
import { successEnvelope } from "../http/envelope.js";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  res.json(
    successEnvelope({
      service: "skyhouse-challenge-api",
      status: "ok"
    })
  );
});
