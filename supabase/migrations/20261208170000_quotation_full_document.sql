-- Quotation Pro: store the complete quotation with its record, so it opens the same on every computer.
--
-- Before: Quotation Pro kept the complete quotation only in the browser that saved it (localStorage).
-- public.quotations held a summary (client name, company, billing address, phone, e-mail, totals,
-- terms) and public.quotation_items one line per item with the product name only. On another
-- computer the item description lines, ship-to (consignee) details, GSTIN / PAN, state, PIN code,
-- discounts, document type and the other fields were missing.
--
-- After: every save also writes the complete quotation, exactly as the editor holds it, to
-- quotations.document (one JSON object), and every computer opens that. The summary columns and
-- quotation_items are still written as before, so Sales Quotation, Parties and other screens that
-- read them are unaffected.
--
-- Additive only: one nullable column with no default; no existing row is read, rewritten or
-- backfilled. Records saved before this keep document = NULL and open from their columns as before;
-- the computer a record was made on can add its details with "Sync from this browser".
-- Row-level security: covered by the existing "Admins manage quotations" policy (FOR ALL, admins).
-- Safe to run more than once.
--
-- Rollback: none needed for the application — the previous code ignores this column. Removing the
-- column deletes the stored full details (the summary columns are untouched):
--   ALTER TABLE public.quotations DROP CONSTRAINT IF EXISTS quotations_document_is_object;
--   ALTER TABLE public.quotations DROP COLUMN IF EXISTS document;

ALTER TABLE public.quotations
  ADD COLUMN IF NOT EXISTS document jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'quotations_document_is_object'
      AND conrelid = 'public.quotations'::regclass
  ) THEN
    ALTER TABLE public.quotations
      ADD CONSTRAINT quotations_document_is_object CHECK (document IS NULL OR jsonb_typeof(document) = 'object');
  END IF;
END $$;

COMMENT ON COLUMN public.quotations.document IS
  'Quotation Pro: the complete quotation as saved (items with description lines, client and ship-to details, GST, discounts, terms, specifications, bank). NULL for records saved before this column existed. The summary columns and quotation_items are written alongside it.';

-- Let PostgREST see the new column straight away.
NOTIFY pgrst, 'reload schema';
