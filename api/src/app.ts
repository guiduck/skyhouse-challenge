import cors from "cors";
import express from "express";
import { errorHandler } from "./middleware/error-handler.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { createCampaignRouter } from "./routes/campaigns.js";
import { healthRouter } from "./routes/health.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use("/api", healthRouter);
  app.use("/api", createCampaignRouter());
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
