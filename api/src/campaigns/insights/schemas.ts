import { z } from "zod";

export const campaignInsightRequestSchema = z.object({
  importId: z.string().uuid()
});

const insightImportSchema = z.object({
  id: z.string().uuid(),
  source: z.enum(["seed", "upload"]),
  filename: z.string().nullable(),
  status: z.enum(["parsed", "partially_valid", "rejected"]),
  validRowCount: z.number().int().nonnegative(),
  createdAt: z.string()
});

const campaignInsightReferenceSchema = z.object({
  campaignId: z.string().trim().min(1),
  campaignName: z.string().trim().min(1),
  reason: z.string().trim().min(1)
});

export const campaignInsightReadySchema = z.object({
  status: z.literal("ready"),
  import: insightImportSchema,
  summary: z.string().trim().min(1),
  strongCampaigns: z.array(campaignInsightReferenceSchema).max(3),
  underperformingCampaigns: z.array(campaignInsightReferenceSchema).max(3),
  suggestedAction: z.string().trim().min(1)
});

export const campaignInsightUnavailableSchema = z.object({
  status: z.literal("unavailable"),
  import: insightImportSchema,
  reason: z.string().trim().min(1)
});

export const campaignInsightResponseSchema = z.discriminatedUnion("status", [
  campaignInsightReadySchema,
  campaignInsightUnavailableSchema
]);

export const providerInsightSchema = campaignInsightReadySchema.omit({ import: true }).extend({
  status: z.literal("ready").optional()
});

export function validateProviderInsight(value: unknown, campaignIds: Set<string>) {
  return providerInsightSchema.superRefine((insight, context) => {
    for (const field of ["strongCampaigns", "underperformingCampaigns"] as const) {
      for (const campaign of insight[field]) {
        if (!campaignIds.has(campaign.campaignId)) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field, campaign.campaignId],
            message: `Campaign ${campaign.campaignId} is not in the selected dataset.`
          });
        }
      }
    }
  }).parse(value);
}
