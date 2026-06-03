import type { CampaignPerformanceBand } from "./types";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const decimalFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatMoney(value: number) {
  return moneyFormatter.format(value);
}

export function formatDecimal(value: number | null) {
  return value === null ? "Unavailable" : decimalFormatter.format(value);
}

export function formatRoas(value: number | null) {
  return value === null ? "Unavailable" : `${decimalFormatter.format(value)}x`;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function getBandLabel(band: CampaignPerformanceBand) {
  switch (band) {
    case "high":
      return "High";
    case "watch":
      return "Watch";
    case "low":
      return "Low";
    case "unavailable":
      return "Unavailable";
  }
}

export function getBandClassName(band: CampaignPerformanceBand) {
  switch (band) {
    case "high":
      return "border-emerald-300 bg-emerald-50 text-emerald-800";
    case "watch":
      return "border-amber-300 bg-amber-50 text-amber-800";
    case "low":
      return "border-rose-300 bg-rose-50 text-rose-800";
    case "unavailable":
      return "border-slate-300 bg-slate-50 text-slate-700";
  }
}
