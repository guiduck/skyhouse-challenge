import { Router } from "express";
import multer from "multer";
import { env } from "../config/env.js";
import { errorEnvelope, successEnvelope } from "../http/envelope.js";
import { minRoasQuerySchema } from "../campaigns/campaign.schemas.js";
import { getCampaignInsight } from "../campaigns/insights/service.js";
import { campaignInsightRequestSchema } from "../campaigns/insights/schemas.js";
import { CampaignInsightError } from "../campaigns/insights/types.js";
import { getCampaignDataset, importCampaignCsv } from "../campaigns/campaign.service.js";

export type CampaignRouteService = {
  getCampaignDataset: typeof getCampaignDataset;
  importCampaignCsv: typeof importCampaignCsv;
  getCampaignInsight: typeof getCampaignInsight;
};

const defaultService: CampaignRouteService = {
  getCampaignDataset,
  importCampaignCsv,
  getCampaignInsight
};

export function createCampaignRouter(service: CampaignRouteService = defaultService) {
  const router = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: env.CAMPAIGN_UPLOAD_MAX_BYTES }
  });

  router.get("/campaigns", async (request, response, next) => {
    try {
      const query = minRoasQuerySchema.safeParse(request.query);
      if (!query.success) {
        response.status(400).json(errorEnvelope("INVALID_FILTER", "Minimum ROAS must be a non-negative number."));
        return;
      }

      const dataset = await service.getCampaignDataset(query.data.minRoas, query.data.importId);
      response.json(successEnvelope(dataset));
    } catch (error) {
      next(error);
    }
  });

  router.post("/campaigns/imports", upload.single("file"), async (request, response, next) => {
    try {
      if (!request.file) {
        response.status(400).json(errorEnvelope("MISSING_FILE", "Upload a CSV file to import campaign data."));
        return;
      }

      const filename = request.file.originalname;
      const isCsv = filename.toLowerCase().endsWith(".csv") || request.file.mimetype.includes("csv");
      if (!isCsv) {
        response.status(400).json(errorEnvelope("INVALID_FILE_TYPE", "Upload must be a CSV file."));
        return;
      }

      const dataset = await service.importCampaignCsv(request.file.buffer.toString("utf8"), filename);
      response.status(201).json(successEnvelope(dataset));
    } catch (error) {
      next(error);
    }
  });

  router.post("/campaigns/insights", async (request, response, next) => {
    try {
      const body = campaignInsightRequestSchema.safeParse(request.body);
      if (!body.success) {
        response.status(400).json(errorEnvelope("CAMPAIGN_DATASET_REQUIRED", "Select a campaign dataset before generating insights."));
        return;
      }

      const insight = await service.getCampaignInsight(body.data.importId);
      response.json(successEnvelope(insight));
    } catch (error) {
      if (error instanceof CampaignInsightError) {
        response.status(error.statusCode).json(errorEnvelope(error.code, error.message));
        return;
      }

      next(error);
    }
  });

  return router;
}
