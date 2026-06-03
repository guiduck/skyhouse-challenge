import { formatDate } from "../formatters";
import type { CampaignImportSummary } from "../types";

type CampaignImportSelectorProps = {
  imports: CampaignImportSummary[];
  value: string;
  onChange: (value: string) => void;
};

export function CampaignImportSelector({ imports, value, onChange }: CampaignImportSelectorProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label className="text-sm font-medium text-foreground" htmlFor="campaign-import-selector">
        Stored CSV
      </label>
      <select
        id="campaign-import-selector"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-80"
      >
        <option value="">Choose a stored CSV</option>
        {imports.map((item) => (
          <option key={item.id} value={item.id}>
            {getImportLabel(item)}
          </option>
        ))}
      </select>
    </div>
  );
}

function getImportLabel(item: CampaignImportSummary) {
  const name = item.filename ?? "Seed CSV";
  const status = item.status === "rejected" ? "rejected" : `${item.validRowCount}/${item.rowCount} rows`;
  const active = item.isActive ? "active" : formatDate(item.createdAt);

  return `${name} - ${status} - ${active}`;
}
