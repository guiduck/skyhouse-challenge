import { ApiClientError } from "../types";

type CampaignInsightsErrorProps = {
  error: unknown;
};

export function CampaignInsightsError({ error }: CampaignInsightsErrorProps) {
  const message = error instanceof Error ? error.message : "Campaign insights could not be generated.";
  const title = getErrorTitle(error);

  return (
    <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
      <p className="font-medium">{title}</p>
      <p className="mt-2 leading-6">{message}</p>
    </div>
  );
}

function getErrorTitle(error: unknown) {
  if (error instanceof ApiClientError && error.code === "OPENAI_RESPONSE_INVALID") {
    return "OpenAI response validation failed";
  }

  if (error instanceof ApiClientError && error.code === "OPENAI_PROVIDER_ERROR") {
    return "OpenAI provider error";
  }

  if (error instanceof ApiClientError && error.code.startsWith("CAMPAIGN_")) {
    return "Campaign dataset required";
  }

  return "Campaign insights error";
}
