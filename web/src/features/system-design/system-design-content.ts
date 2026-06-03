export type SystemDesignOptionId = "direct-ingestion" | "balanced-production" | "event-driven-scale";

export type RequiredTopicId =
  | "stack"
  | "failures"
  | "retries"
  | "duplicates"
  | "scaling"
  | "database"
  | "live-dashboard";

export type SystemDesignOption = {
  id: SystemDesignOptionId;
  title: string;
  summary: string;
  architecture: string;
  recommendedFor: string;
  strengths: string[];
  weaknesses: string[];
  selectionRationale: string;
  selected: boolean;
};

export type RequiredTopic = {
  id: RequiredTopicId;
  label: string;
  evidence: string;
};

export type SystemDesignContent = {
  optionsDocumentPath: string;
  selectedOptionId: SystemDesignOptionId;
  finalAnswer: string;
  evolutionSteps: {
    title: string;
    analogy: string;
    explanation: string;
  }[];
  glossary: {
    term: string;
    explanation: string;
  }[];
  options: SystemDesignOption[];
  requiredTopics: RequiredTopic[];
};

export const systemDesignContent: SystemDesignContent = {
  optionsDocumentPath: "docs/system-design-options.md",
  selectedOptionId: "balanced-production",
  finalAnswer:
    "I would choose the balanced production design, but I would build it in stages. For the first MVP, I would start close to the simple option: Node.js/Express webhook receivers, provider-specific endpoints, signature validation, normalized payloads, and PostgreSQL tables for clients, provider accounts, campaigns, raw_events, conversion_events, and dashboard_rollups. That first version is like a small front desk: receive the event, check who sent it, write it down, and show the dashboard through normal API reads. It proves the data model and keeps the first release understandable.\n\nOnce real clients or higher traffic appear, I would evolve to the balanced production version: fast webhook acknowledgement, a durable queue, worker consumers, PostgreSQL idempotency constraints, and server-sent events (SSE) for live dashboard updates with polling as a fallback. The queue is the waiting line between the front desk and the back office. It lets the webhook return a quick 2xx response while workers retry failed jobs with exponential backoff, send broken payloads to a dead-letter queue, and safely replay events later.\n\nDuplicate handling is central. I would build an idempotency key from client id, provider, provider event id, event type, and timestamp when available, then enforce a unique constraint in PostgreSQL. If Facebook or TikTok retries the same conversion, the worker recognizes it and avoids double-counting revenue or conversions. Rollup tables keep dashboard reads fast by client, platform, campaign, and time bucket.\n\nIf the product grew into very high-volume territory, closer to an MMO-style event stream, I would evolve again toward the event-driven option: webhook receivers publish to Kafka, Kinesis, Pub/Sub, or a similar event bus; stream processors normalize, dedupe, and enrich events; analytics storage can move to partitioned Postgres, ClickHouse, or BigQuery. I would not start there unless volume justified it, but I would design the MVP boundaries so the path from option 1 to option 2, and later option 3, stays realistic.",
  evolutionSteps: [
    {
      title: "MVP: small front desk",
      analogy: "One desk receives each package, checks the label, and writes it in the notebook.",
      explanation:
        "Start near option 1 with Express webhooks writing validated events to PostgreSQL. This proves the data model quickly."
    },
    {
      title: "Production: front desk plus back office",
      analogy: "The desk receives packages quickly, then a sorted line lets workers process them safely.",
      explanation:
        "Move to option 2 with a queue, workers, retries, idempotency, rollups, SSE, and polling fallback."
    },
    {
      title: "Scale: MMO event world",
      analogy: "Thousands of actions flow through a central world server so many systems can react.",
      explanation:
        "If event volume becomes huge, evolve toward option 3 with an event bus, stream processing, and analytics storage."
    }
  ],
  glossary: [
    {
      term: "Webhook",
      explanation: "Another platform calls our API to say something happened, like a conversion."
    },
    {
      term: "Queue",
      explanation: "A waiting line for work, so the API can respond quickly and workers process jobs safely."
    },
    {
      term: "Worker",
      explanation: "A background process that picks jobs from the queue and does the slower processing."
    },
    {
      term: "SSE",
      explanation: "Server-sent events: a simple one-way live connection where the server pushes dashboard updates."
    },
    {
      term: "Event bus",
      explanation: "A central stream of events that many services can read from, useful when volume gets very large."
    }
  ],
  options: [
    {
      id: "direct-ingestion",
      title: "Simple direct ingestion",
      summary: "Webhook handlers validate and write directly to PostgreSQL while the dashboard polls.",
      architecture:
        "Express provider routes verify payloads, normalize fields, write raw and aggregate records synchronously, and return API responses after the database work finishes.",
      recommendedFor: "Low-volume MVPs where the shortest implementation path matters more than replay flexibility.",
      strengths: ["Fast to build", "Few services to operate", "Easy local development"],
      weaknesses: ["Webhook latency depends on database work", "Retry storms can overload the API", "Replay and backpressure are limited"],
      selectionRationale: "Useful as the first MVP step: quick to build, easy to inspect, and a good way to prove the data model.",
      selected: false
    },
    {
      id: "balanced-production",
      title: "Balanced production",
      summary: "Webhook receivers acknowledge quickly, queue processing work, update PostgreSQL rollups, and stream dashboard changes with SSE.",
      architecture:
        "Express receivers verify signatures and enqueue durable jobs; workers normalize and dedupe events, update canonical rows and rollups in PostgreSQL, then notify dashboards.",
      recommendedFor: "A practical production MVP with multiple clients, providers, failures, retries, and live dashboard expectations.",
      strengths: ["Fast webhook acknowledgements", "Retryable workers and dead-letter handling", "Database-enforced idempotency", "Simple live updates with SSE"],
      weaknesses: ["Requires a queue and worker process", "More moving parts than direct ingestion", "May need partitioning at very high volume"],
      selectionRationale: "Selected as the main production shape because it adds reliability, retries, duplicate protection, and live updates while staying practical.",
      selected: true
    },
    {
      id: "event-driven-scale",
      title: "Scalable event-driven platform",
      summary: "Receivers publish to an event bus, stream processors build projections, and analytical stores handle high-volume reporting.",
      architecture:
        "Provider receivers publish events to Kafka, Kinesis, or Pub/Sub; stream processors dedupe and enrich events before writing operational and analytical projections.",
      recommendedFor: "High-volume multi-tenant systems with strict replay needs and separate analytics consumers.",
      strengths: ["Strong replay and backpressure", "Excellent horizontal scaling", "Easy to add downstream consumers"],
      weaknesses: ["Highest operational complexity", "Higher cost", "Overbuilt for this assessment MVP"],
      selectionRationale: "Best long-term scale path if traffic becomes very large; I would keep this as the natural evolution after the balanced design.",
      selected: false
    }
  ],
  requiredTopics: [
    {
      id: "stack",
      label: "Chosen stack",
      evidence: "Node.js/Express receivers, queue workers, PostgreSQL, SSE, and TanStack Query polling fallback."
    },
    {
      id: "failures",
      label: "Webhook failures",
      evidence: "Fast acknowledgement, safe validation, durable enqueueing, clear logging, and dead-letter handling."
    },
    {
      id: "retries",
      label: "Retries and replay",
      evidence: "Queue retry attempts use exponential backoff; dead-lettered events can be replayed safely."
    },
    {
      id: "duplicates",
      label: "Duplicate events",
      evidence: "A provider/client/event/timestamp idempotency key and PostgreSQL unique constraint prevent double-counting."
    },
    {
      id: "scaling",
      label: "Scaling model",
      evidence: "Webhook receivers, queue partitions, and worker consumers scale independently by client or platform."
    },
    {
      id: "database",
      label: "Database structure",
      evidence: "Clients, provider accounts, campaigns, raw events, canonical conversion events, and dashboard rollups."
    },
    {
      id: "live-dashboard",
      label: "Live dashboard",
      evidence: "Workers publish rollup changes to SSE streams, while polling reconciles after disconnects."
    }
  ]
};
