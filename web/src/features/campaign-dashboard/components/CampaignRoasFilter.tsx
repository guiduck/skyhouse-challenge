type CampaignRoasFilterProps = {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
};

export function CampaignRoasFilter({ value, error, onChange }: CampaignRoasFilterProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-foreground" htmlFor="minimum-roas">
        Minimum ROAS
      </label>
      <input
        id="minimum-roas"
        type="number"
        inputMode="decimal"
        min="0"
        step="0.01"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-32 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        placeholder="No threshold"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "minimum-roas-error" : undefined}
      />
      {error ? (
        <p id="minimum-roas-error" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
