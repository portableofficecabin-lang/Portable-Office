-- Quotations keep the number they were saved with (the number printed on the PDF).
--
-- Before: the BEFORE INSERT trigger set_quotation_number replaced quotation_number with
-- 'QTN-' || (highest QTN number + 1) on EVERY insert. Quotation Pro saves with an upsert
-- (INSERT ... ON CONFLICT (id) DO UPDATE), and Postgres runs BEFORE INSERT triggers for an upsert
-- even when it ends up updating the existing row. So every re-save gave an existing quotation the
-- next free number in the database, and proforma / invoice / delivery-challan numbers (PI- / INV- /
-- DC-) were stored as QTN numbers, while the PDF sent to the customer kept the original number.
--
-- After:
-- 1. A number that is sent is kept exactly as sent, on the first save and on every re-save.
--    A number is generated only when none is sent (the Sales Quotation screen inserts without one;
--    the column default is ''), as before: 'QTN-' || (highest QTN number + 1). "QTN number" now means
--    exactly QTN-<digits>: numbers typed by hand are stored as typed, and one such as
--    QTN-2026-SPECIAL-7 must not move the series to QTN-2027. (Every stored number is QTN-<digits>
--    today, so the next generated number is the same as before.)
-- 2. Quotations saved with their full document (20261208170000_quotation_full_document) carry the
--    number they were saved and printed with in document->>'quotation_number'. Where the old trigger
--    replaced the stored number on such a save, the stored number is set back to that number, so the
--    database again holds the number on the PDF, and Quotation Pro (which numbers a new document after
--    the numbers it shows) cannot give a new quotation a number an old replaced value still occupies.
--    Only when no other quotation holds or shows that number. On 2026-12-10 this is one quotation in
--    production: stored QTN-1437, printed QTN-1432. Its updated_at changes (update trigger).
--    Quotations saved before full documents were stored are not touched.
--
-- The trigger itself is unchanged. Safe to run more than once: CREATE OR REPLACE FUNCTION, and the
-- UPDATE finds nothing left to change on a second run.
-- Needs 20261208170000_quotation_full_document (the document column) applied first.
--
-- Rollback:
-- 1. Restores the previous function exactly:
--   CREATE OR REPLACE FUNCTION public.generate_quotation_number()
--    RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
--   AS $function$
--   DECLARE seq_num integer;
--   BEGIN
--     SELECT COALESCE(MAX(CAST(SUBSTRING(quotation_number FROM 'QTN-(\d+)') AS integer)), 1000) + 1 INTO seq_num FROM public.quotations;
--     NEW.quotation_number := 'QTN-' || seq_num;
--     RETURN NEW;
--   END;
--   $function$;
-- 2. Step 2 can be undone row by row from the numbers recorded before applying it
--    (UPDATE public.quotations SET quotation_number = '<recorded number>' WHERE id = '<id>').

CREATE OR REPLACE FUNCTION public.generate_quotation_number()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE seq_num integer;
BEGIN
  -- Keep a number that was sent: it is the number on the document the customer received.
  IF NEW.quotation_number IS NOT NULL AND btrim(NEW.quotation_number) <> '' THEN
    RETURN NEW;
  END IF;
  -- No number sent: generate the next QTN number (after the highest QTN-<digits>), as before.
  SELECT COALESCE(MAX(CAST(SUBSTRING(quotation_number FROM '^QTN-(\d+)$') AS integer)), 1000) + 1 INTO seq_num FROM public.quotations;
  NEW.quotation_number := 'QTN-' || seq_num;
  RETURN NEW;
END;
$function$;

UPDATE public.quotations AS q
   SET quotation_number = q.document->>'quotation_number'
 WHERE q.document IS NOT NULL
   AND btrim(coalesce(q.document->>'quotation_number', '')) <> ''
   AND q.quotation_number IS DISTINCT FROM q.document->>'quotation_number'
   AND NOT EXISTS (
     SELECT 1
       FROM public.quotations AS o
      WHERE o.id <> q.id
        AND (o.quotation_number = q.document->>'quotation_number'
             OR o.document->>'quotation_number' = q.document->>'quotation_number')
   );
