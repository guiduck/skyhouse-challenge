import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CampaignDatasetView } from "../types";

type CampaignUploadProps = {
  isUploading: boolean;
  latestDataset?: CampaignDatasetView;
  uploadError?: Error | null;
  onUpload: (file: File) => void;
};

export function CampaignUpload({ isUploading, latestDataset, uploadError, onUpload }: CampaignUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  return (
    <div className="rounded-md border border-border bg-muted/30 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground" htmlFor="campaign-upload">
            Upload campaign CSV
          </label>
          <input
            ref={inputRef}
            id="campaign-upload"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-background file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground"
          />
        </div>
        <Button
          type="button"
          disabled={!selectedFile || isUploading}
          onClick={() => {
            if (selectedFile) onUpload(selectedFile);
          }}
        >
          <Upload className="mr-2 h-4 w-4" aria-hidden="true" />
          {isUploading ? "Uploading" : "Import CSV"}
        </Button>
      </div>
      {uploadError ? <p className="mt-3 text-sm text-destructive">{uploadError.message}</p> : null}
      {latestDataset?.rejectedImport ? (
        <p className="mt-3 text-sm text-destructive">
          Import rejected. The previous valid dataset is still active.
        </p>
      ) : null}
    </div>
  );
}
