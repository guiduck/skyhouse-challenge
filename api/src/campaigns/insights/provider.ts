import { CampaignInsightError } from "./types.js";

export type CampaignInsightProvider = {
  generateInsight(prompt: string): Promise<unknown>;
};

export class CampaignInsightProviderError extends CampaignInsightError {}

type FetchLike = typeof fetch;

export function getOpenAiUnavailableReason(apiKey: string | undefined) {
  return apiKey?.trim() ? null : "OpenAI insights require OPENAI_API_KEY.";
}

export function extractJsonObject(text: string) {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");

  if (start === -1 || end === -1 || end < start) {
    throw new CampaignInsightProviderError("OPENAI_RESPONSE_INVALID", "OpenAI returned an invalid response.", 502);
  }

  try {
    return JSON.parse(trimmed.slice(start, end + 1)) as unknown;
  } catch {
    throw new CampaignInsightProviderError("OPENAI_RESPONSE_INVALID", "OpenAI returned an invalid response.", 502);
  }
}

export function createOpenAiCampaignInsightProvider({
  apiKey,
  model,
  fetchImpl = fetch
}: {
  apiKey: string;
  model: string;
  fetchImpl?: FetchLike;
}): CampaignInsightProvider {
  return {
    async generateInsight(prompt: string) {
      try {
        const response = await fetchImpl("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model,
            input: prompt,
            text: {
              format: { type: "json_object" }
            }
          })
        });

        if (!response.ok) {
          throw new CampaignInsightProviderError("OPENAI_PROVIDER_ERROR", "OpenAI could not generate insights right now.", 502);
        }

        const body = (await response.json()) as { output_text?: string; output?: unknown };
        if (typeof body.output_text === "string") return extractJsonObject(body.output_text);

        const text = extractTextFromResponsesOutput(body.output);
        if (text) return extractJsonObject(text);

        throw new CampaignInsightProviderError("OPENAI_RESPONSE_INVALID", "OpenAI returned an invalid response.", 502);
      } catch (error) {
        if (error instanceof CampaignInsightProviderError) throw error;
        throw new CampaignInsightProviderError("OPENAI_PROVIDER_ERROR", "OpenAI could not generate insights right now.", 502);
      }
    }
  };
}

function extractTextFromResponsesOutput(output: unknown) {
  if (!Array.isArray(output)) return null;

  for (const item of output) {
    if (!item || typeof item !== "object" || !("content" in item) || !Array.isArray(item.content)) continue;

    for (const content of item.content) {
      if (content && typeof content === "object" && "text" in content && typeof content.text === "string") {
        return content.text;
      }
    }
  }

  return null;
}
