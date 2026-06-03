import { z } from "zod";

export const minRoasQuerySchema = z.object({
  minRoas: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value === "" ? undefined : value))
    .pipe(z.coerce.number().nonnegative().optional()),
  importId: z.string().uuid().optional()
});

export const campaignImportStatusSchema = z.enum(["parsed", "partially_valid", "rejected"]);
export const campaignImportSourceSchema = z.enum(["seed", "upload"]);
export const campaignPerformanceBandSchema = z.enum(["high", "watch", "low", "unavailable"]);

export const campaignValidationIssueSchema = z.object({
  rowNumber: z.number().int().positive().optional(),
  field: z.string().optional(),
  code: z.string(),
  message: z.string(),
  severity: z.enum(["warning", "error"])
});

export const campaignRecordInputSchema = z.object({
  campaignId: z.string().trim().min(1),
  campaignName: z.string().trim().min(1),
  platform: z.string().trim().min(1),
  spend: z.number().nonnegative(),
  revenue: z.number().nonnegative(),
  conversions: z.number().int().nonnegative(),
  rowNumber: z.number().int().positive()
});
