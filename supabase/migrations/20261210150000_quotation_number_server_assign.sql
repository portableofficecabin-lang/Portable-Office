-- Quotation numbers are assigned by the database, once, and kept (#434).
--
-- Before: the BEFORE INSERT trigger set_quotation_number replaced quotation_number with
-- 'QTN-' || (highest QTN number + 1) on EVERY insert. Quotation Pro saves with an upsert
-- (INSERT ... ON CONFLICT (id) DO UPDATE), and Postgres runs BEFORE INSERT triggers for an upsert
-- even when it ends up updating the existing row, so every re-save gave an existing quotation a new
-- number and PI- / INV- / DC- numbers were stored as QTN numbers. Quotation Pro picked new numbers
-- itself from the quotations one browser holds, so two computers could pick the same number.
--
-- After (the function below runs for every insert, and for every update of the number or document):
-- 1. Automatic numbers come from here. A save without a number gets the next number for its document
--    type (QTN- quotation, PI- proforma, INV- invoice, DC- challan) from quotation_number_counters,
--    under that counter's row lock: saves at the same moment get different numbers, and a number is
--    never issued twice (a rolled-back save gives its number back). The number is written to the row
--    and to the stored document, and the save returns it, so the editor and the PDF use it.
-- 2. A quotation keeps its number. A save without a number of a quotation that has one keeps it (same
--    document type); after a change of document type (Convert) it gets the next number of the new
--    type. Two saves of the same quotation at once wait for each other and get the same number.
-- 3. A number that is sent (typed by hand, or the number the quotation already has) is kept as
--    entered, surrounding spaces removed.
-- 4. Every number a quotation has held is recorded in quotation_numbers_used (case and surrounding
--    spaces ignored). A number recorded for one quotation is refused for every other one, typed or
--    automatic: the save fails with SQLSTATE 23505 and nothing is written. So a duplicate entry is
--    rejected, a converted quotation's old number is never given to a different quotation, and the
--    number of a deleted quotation is not reused. The counter only counts its own numbers and steps
--    over recorded ones: a typed QTN-1500 is never issued again automatically, and a custom number
--    such as QTN-2026-SPECIAL-7 does not change the next automatic number.
-- 5. The Sales Quotation screen inserts without a number (column default ''): it gets the next QTN
--    number from the same counter. Its edits do not touch the number.
--
-- Existing quotations are not changed. Their numbers (row and stored document) are recorded as
-- used, and each counter starts after the highest <PREFIX>-<digits> number recorded (at least 1000):
-- on 2026-12-10 production holds QTN-1145 … QTN-1437 and no PI / INV / DC numbers, so the next
-- automatic numbers are QTN-1438, PI-1001, INV-1001 and DC-1001.
-- If two quotations already share a number, this stops before changing anything and lists them
-- (2026-12-10: none).
--
-- Safe to run more than once (IF NOT EXISTS / ON CONFLICT / CREATE OR REPLACE): a later run changes
-- nothing. It records numbers saved meanwhile, if any, and leaves the counters where they are.
-- Needs 20261208170000_quotation_full_document (the document column) applied first.
-- It must run as one transaction: supabase db push and supabase db query run a file that way. The
-- first block locks the table, so no other save runs until that transaction ends. The lock is taken
-- inside the block because supabase db push refuses a top-level LOCK TABLE (SQLSTATE 25P01).
-- The QTN-1432 correction is not part of this migration (supabase/manual/, run by hand).
--
-- Rollback (previous behaviour; the two new tables are read by nothing else and may stay):
--   DROP TRIGGER IF EXISTS keep_quotation_number ON public.quotations;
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

-- No other save may run while the existing numbers are recorded and the function is replaced: the
-- lock is held until this migration's transaction ends. Then stop, changing nothing, if a number is
-- already held by more than one quotation.
DO $guard$
DECLARE
  v_shared text;
BEGIN
  LOCK TABLE public.quotations IN SHARE ROW EXCLUSIVE MODE;

  SELECT string_agg(format('%s (%s quotations)', k, n), ', ' ORDER BY k)
    INTO v_shared
    FROM (
      SELECT k, count(DISTINCT id) AS n
        FROM (
          SELECT id, lower(btrim(quotation_number)) AS k FROM public.quotations
          UNION ALL
          SELECT id, lower(btrim(document->>'quotation_number')) FROM public.quotations WHERE document IS NOT NULL
        ) AS numbers
       WHERE k <> ''
       GROUP BY k
      HAVING count(DISTINCT id) > 1
    ) AS shared;
  IF v_shared IS NOT NULL THEN
    RAISE EXCEPTION 'Quotation numbers held by more than one quotation: %. Nothing was changed.', v_shared;
  END IF;
END
$guard$;

-- One row per document type: the last number issued automatically.
CREATE TABLE IF NOT EXISTS public.quotation_number_counters (
  prefix text PRIMARY KEY CHECK (prefix IN ('QTN', 'PI', 'INV', 'DC')),
  last_value integer NOT NULL CHECK (last_value >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Every number a quotation has held, under its lower-case, trimmed form.
CREATE TABLE IF NOT EXISTS public.quotation_numbers_used (
  number_key text PRIMARY KEY,
  quotation_number text NOT NULL,
  quotation_id uuid NOT NULL,
  first_used_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS quotation_numbers_used_quotation_id_idx ON public.quotation_numbers_used (quotation_id);

COMMENT ON TABLE public.quotation_number_counters IS
  'Last automatic quotation number per document type (QTN, PI, INV, DC). Written only by generate_quotation_number().';
COMMENT ON TABLE public.quotation_numbers_used IS
  'Every number a quotation has held. A number is refused for any other quotation. Written only by generate_quotation_number().';

-- Only the trigger function (SECURITY DEFINER, owner) reads and writes these tables.
ALTER TABLE public.quotation_number_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotation_numbers_used ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.quotation_number_counters FROM anon, authenticated;
REVOKE ALL ON TABLE public.quotation_numbers_used FROM anon, authenticated;

-- The numbers existing quotations hold (row first, then the stored document's number).
INSERT INTO public.quotation_numbers_used (number_key, quotation_number, quotation_id, first_used_at)
SELECT DISTINCT ON (k) k, n, id, at
  FROM (
    SELECT lower(btrim(quotation_number)) AS k, btrim(quotation_number) AS n, id, coalesce(created_at, now()) AS at, 0 AS source
      FROM public.quotations
    UNION ALL
    SELECT lower(btrim(document->>'quotation_number')), btrim(document->>'quotation_number'), id, coalesce(created_at, now()), 1
      FROM public.quotations
     WHERE document IS NOT NULL
  ) AS numbers
 WHERE k <> ''
 ORDER BY k, source
ON CONFLICT (number_key) DO NOTHING;

-- Each counter starts after the highest <PREFIX>-<digits> number recorded (1000 when there is none).
-- A counter is set only when it is created. A later run of this file does not move it: a number
-- typed far ahead (e.g. QTN-9000) must not make the next automatic number jump. Numbers recorded
-- meanwhile are stepped over by the function anyway.
-- [0-9], not \d: with production's ICU locale \d also matches other scripts' digits (e.g. ०-९),
-- which would make the integer cast fail.
INSERT INTO public.quotation_number_counters (prefix, last_value)
SELECT p.prefix,
       greatest(1000, coalesce(max(substring(u.quotation_number FROM '^' || p.prefix || '-([0-9]{1,9})$')::integer), 1000))
  FROM (VALUES ('QTN'), ('PI'), ('INV'), ('DC')) AS p(prefix)
  LEFT JOIN public.quotation_numbers_used AS u ON u.quotation_number ~ ('^' || p.prefix || '-[0-9]{1,9}$')
 GROUP BY p.prefix
ON CONFLICT (prefix) DO NOTHING;

CREATE OR REPLACE FUNCTION public.generate_quotation_number()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_type text := CASE WHEN NEW.document IS NOT NULL THEN coalesce(nullif(NEW.document->>'doc_type', ''), 'quotation') ELSE 'quotation' END;
  v_held_number text;
  v_held_type text;
  v_prefix text;
  v_next integer;
  v_owner uuid;
BEGIN
  NEW.quotation_number := btrim(coalesce(NEW.quotation_number, ''));

  IF NEW.quotation_number = '' THEN
    -- Saves of the same quotation wait here for each other: a quotation saved twice at once gets one number.
    PERFORM pg_advisory_xact_lock(hashtextextended('public.quotations.quotation_number/' || NEW.id::text, 0));
    IF TG_OP = 'UPDATE' THEN
      v_held_number := OLD.quotation_number;
      v_held_type := CASE WHEN OLD.document IS NOT NULL THEN coalesce(nullif(OLD.document->>'doc_type', ''), 'quotation') ELSE 'quotation' END;
    ELSE
      SELECT q.quotation_number,
             CASE WHEN q.document IS NOT NULL THEN coalesce(nullif(q.document->>'doc_type', ''), 'quotation') ELSE 'quotation' END
        INTO v_held_number, v_held_type
        FROM public.quotations AS q
       WHERE q.id = NEW.id;
    END IF;

    IF btrim(coalesce(v_held_number, '')) <> '' AND v_held_type = v_type THEN
      -- Saved before: keep its number.
      NEW.quotation_number := btrim(v_held_number);
    ELSE
      -- New, or a new document type: the next number of that type, stepping over numbers already used.
      v_prefix := CASE v_type WHEN 'proforma' THEN 'PI' WHEN 'invoice' THEN 'INV' WHEN 'challan' THEN 'DC' ELSE 'QTN' END;
      LOOP
        UPDATE public.quotation_number_counters
           SET last_value = last_value + 1, updated_at = now()
         WHERE prefix = v_prefix
        RETURNING last_value INTO v_next;
        IF NOT FOUND THEN
          RAISE EXCEPTION 'quotation_number_counters has no row for %', v_prefix;
        END IF;
        NEW.quotation_number := v_prefix || '-' || v_next;
        INSERT INTO public.quotation_numbers_used (number_key, quotation_number, quotation_id)
        VALUES (lower(NEW.quotation_number), NEW.quotation_number, NEW.id)
        ON CONFLICT (number_key) DO NOTHING;
        EXIT WHEN FOUND;
      END LOOP;
    END IF;
  END IF;

  -- A number new to this quotation is recorded; a number recorded for another quotation is refused.
  IF TG_OP = 'INSERT' OR NEW.quotation_number IS DISTINCT FROM OLD.quotation_number THEN
    INSERT INTO public.quotation_numbers_used (number_key, quotation_number, quotation_id)
    VALUES (lower(NEW.quotation_number), NEW.quotation_number, NEW.id)
    ON CONFLICT (number_key) DO NOTHING;
    SELECT u.quotation_id INTO v_owner FROM public.quotation_numbers_used AS u WHERE u.number_key = lower(NEW.quotation_number);
    IF v_owner IS DISTINCT FROM NEW.id THEN
      RAISE EXCEPTION USING
        ERRCODE = 'unique_violation',
        CONSTRAINT = 'quotation_numbers_used_pkey',
        MESSAGE = format('Number %s is already used by another document.', NEW.quotation_number),
        HINT = 'Enter a different number, or leave the number empty to use the automatic one.';
    END IF;
  END IF;

  -- The stored document carries the row's number: the number Quotation Pro shows and prints.
  IF NEW.document IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.document IS DISTINCT FROM OLD.document OR NEW.quotation_number IS DISTINCT FROM OLD.quotation_number) THEN
    NEW.document := jsonb_set(NEW.document, '{quotation_number}', to_jsonb(NEW.quotation_number));
  END IF;

  RETURN NEW;
END;
$function$;

-- set_quotation_number (BEFORE INSERT) stays as it is. Updates that set the number or the document
-- run the same function, so a number cannot be changed to one used by another quotation.
CREATE OR REPLACE TRIGGER keep_quotation_number
  BEFORE UPDATE OF quotation_number, document ON public.quotations
  FOR EACH ROW EXECUTE FUNCTION public.generate_quotation_number();
