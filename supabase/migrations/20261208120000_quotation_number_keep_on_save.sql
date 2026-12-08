-- Quotations keep the number they were saved with (the number printed on the PDF).
--
-- Before: the BEFORE INSERT trigger set_quotation_number replaced quotation_number with
-- 'QTN-' || (highest QTN number + 1) on EVERY insert. Quotation Pro saves with an upsert
-- (INSERT ... ON CONFLICT (id) DO UPDATE), and Postgres runs BEFORE INSERT triggers for an upsert
-- even when it ends up updating the existing row. So every re-save gave an existing quotation the
-- next free number in the database, and proforma / invoice / delivery-challan numbers (PRO- / INV- /
-- DC-) were stored as QTN numbers, while the PDF sent to the customer kept the original number.
--
-- After: a number that is sent is kept exactly as sent, on the first save and on every re-save.
-- A number is generated only when none is sent (Sales Quotation inserts without one), exactly as
-- before: 'QTN-' || (highest QTN number + 1).
--
-- Not changed: numbers already stored. A quotation re-saved from the browser that created it stores
-- that browser's number (the one on its PDF) again. The trigger itself is unchanged.
-- Safe to run more than once (CREATE OR REPLACE FUNCTION only).
--
-- Rollback (restores the previous behaviour exactly):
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
  -- No number sent: generate the next QTN number, as before.
  SELECT COALESCE(MAX(CAST(SUBSTRING(quotation_number FROM 'QTN-(\d+)') AS integer)), 1000) + 1 INTO seq_num FROM public.quotations;
  NEW.quotation_number := 'QTN-' || seq_num;
  RETURN NEW;
END;
$function$;
