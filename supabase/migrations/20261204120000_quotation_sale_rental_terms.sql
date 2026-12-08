-- Quotation Pro: separate Sale and Rental Terms & Conditions.
--
--   quotation_type  'sale' | 'rental' — which set the document prints. Existing rows become 'sale':
--                   every quotation saved before this change used the Sales terms.
--   sale_terms      the editable Sales Terms & Conditions, one JSON string per point
--                   (keeps line breaks inside a point).
--   rental_terms    the editable Rental Terms & Conditions, likewise.
--
-- The existing `terms` text column is unchanged and keeps its meaning: the terms printed on the
-- document, newline-separated (Sales Quotation reads and writes it). A row with NULL sale_terms is
-- read exactly as before, so no backfill is needed and no existing value is rewritten.
--
-- Additive only: nothing is dropped, renamed or overwritten. Safe to run more than once.
-- Until this runs, Quotation Pro still saves (it retries without these columns) and keeps the full
-- quotation, including both term sets, in the browser's saved copy.

ALTER TABLE public.quotations
  ADD COLUMN IF NOT EXISTS quotation_type text NOT NULL DEFAULT 'sale',
  ADD COLUMN IF NOT EXISTS sale_terms jsonb,
  ADD COLUMN IF NOT EXISTS rental_terms jsonb;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'quotations_quotation_type_check'
      AND conrelid = 'public.quotations'::regclass
  ) THEN
    ALTER TABLE public.quotations
      ADD CONSTRAINT quotations_quotation_type_check CHECK (quotation_type IN ('sale', 'rental'));
  END IF;
END $$;

-- Let PostgREST see the new columns straight away.
NOTIFY pgrst, 'reload schema';
