"use client";

import { useEffect, useState } from "react";
import { Download, FileEdit, Loader2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Backup, SyncCandidate } from "@/lib/quotation/quotationSync";

interface QuotationRef {
  id: string;
  quotation_number: string;
  client_name: string;
}

interface Props<Q extends QuotationRef> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidates: SyncCandidate<Q>[];
  backups: Backup<Q>[];
  /** false = the database has no `document` column yet (migration 20261208170000 not applied). */
  canUpload: boolean;
  /** Stores the selected quotations' details; resolves when done. */
  onUpload: (ids: string[]) => Promise<void>;
  /** Opens a kept copy in the editor (nothing is saved until Save is pressed there). */
  onOpenBackup: (backup: Backup<Q>) => void;
  formatTotal: (q: Q) => string;
  savedTotal: (id: string) => string | null;
}

/**
 * "Sync from this browser": quotations saved before full details were stored on the server, for which
 * this browser holds details the saved record lacks (item description lines, ship-to, GSTIN / PAN …).
 * Uploading stores those details with the record for every computer; it keeps every value the saved
 * record already has and never replaces full details another computer has stored.
 */
export function QuotationSyncDialog<Q extends QuotationRef>({
  open, onOpenChange, candidates, backups, canUpload, onUpload, onOpenBackup, formatTotal, savedTotal,
}: Props<Q>) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) setSelected(new Set(candidates.map((c) => c.id)));
  }, [open, candidates]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const upload = async () => {
    setBusy(true);
    try {
      await onUpload([...selected]);
    } finally {
      setBusy(false);
    }
  };

  const downloadBackups = () => {
    const blob = new Blob([JSON.stringify(backups, null, 1)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `quotation-copies-kept-on-this-browser-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Sync from this browser</DialogTitle>
          <DialogDescription>
            These quotations were saved before their full details were stored on the server. This browser
            still has details the saved record lacks. Uploading adds them to the saved record so the quotation
            opens the same on every computer. Values the saved record already has are kept.
          </DialogDescription>
        </DialogHeader>

        {!canUpload && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Uploading becomes available after the database update for full quotation details is applied.
            Nothing is lost meanwhile: this browser keeps its copies.
          </p>
        )}

        {candidates.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing to sync: this browser holds no details that the saved records lack.</p>
        ) : (
          <ul className="space-y-2" aria-label="Quotations with details only on this browser">
            {candidates.map((c) => {
              const stored = savedTotal(c.id);
              const total = formatTotal(c.upload);
              return (
                <li key={c.id} className="rounded-lg border p-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <Checkbox
                      checked={selected.has(c.id)}
                      onCheckedChange={() => toggle(c.id)}
                      disabled={!canUpload || busy}
                      aria-label={`Upload the details of ${c.quotation_number}`}
                      className="mt-0.5"
                    />
                    <span className="min-w-0 space-y-1 text-sm">
                      <span className="block font-semibold">
                        <span className="font-mono">{c.quotation_number}</span>
                        {c.client ? <span className="font-normal text-muted-foreground"> · {c.client}</span> : null}
                      </span>
                      <span className="block text-muted-foreground">Adds: {c.details.join(", ")}</span>
                      {c.savedDiffers.length > 0 && (
                        <span className="block text-amber-800">
                          Kept from the saved record (newer than this browser&apos;s copy): {c.savedDiffers.join(", ")}.
                          This browser&apos;s earlier copy is kept below.
                        </span>
                      )}
                      {stored !== null && stored !== total && (
                        <span className="block text-amber-800">
                          Grand total with these details: {total} (saved summary: {stored}).
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}

        {backups.length > 0 && (
          <div className="space-y-2 border-t pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold">Earlier copies kept on this browser ({backups.length})</h4>
              <Button variant="outline" size="sm" onClick={downloadBackups} className="gap-1.5">
                <Download className="h-3.5 w-3.5" /> Download all
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              A copy is kept here whenever this browser stops showing its own version of a quotation. Open one to
              review it; it replaces the saved quotation only if you press Save in the editor.
            </p>
            <ul className="space-y-1.5">
              {backups.map((b, i) => (
                <li key={`${b.quotation.id}-${b.kept_at}-${i}`} className="flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-sm">
                  <span className="min-w-0">
                    <span className="font-mono font-semibold">{b.quotation.quotation_number}</span>
                    {b.quotation.client_name ? <span className="text-muted-foreground"> · {b.quotation.client_name}</span> : null}
                    <span className="block text-xs text-muted-foreground">
                      {new Date(b.kept_at).toLocaleString("en-IN")} — {b.reason}
                    </span>
                  </span>
                  <Button variant="outline" size="sm" onClick={() => onOpenBackup(b)} className="gap-1.5">
                    <FileEdit className="h-3.5 w-3.5" /> Open
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Close</Button>
          {candidates.length > 0 && (
            <Button variant="accent" onClick={upload} disabled={!canUpload || busy || selected.size === 0} className="gap-2">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
              Upload {selected.size} to the saved record{selected.size === 1 ? "" : "s"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
