-- One-off correction for ONE quotation (#434): give it back the number printed on its PDF.
--
-- NOT A MIGRATION. It is kept out of supabase/migrations so that no migration runner (supabase db
-- push / migration up) applies it. It is run once, by hand, and only with the owner's approval.
-- It needs 20261210150000_quotation_number_server_assign applied first: without it, it stops and
-- changes nothing.
--
-- Quotation d16d3639-57ee-4116-a079-f3ef4f12872f was saved once, on 2026-12-09 at 12:57 UTC, as
-- QTN-1432: that is the number in its stored document and on its PDF. The old numbering trigger
-- stored QTN-1437 in the row instead. This sets the row's number to QTN-1432.
--
-- It changes that one row, and only while it holds exactly the expected values:
--   quotation_number = 'QTN-1437' and document->>'quotation_number' = 'QTN-1432'.
--   Already QTN-1432 (e.g. re-saved in Quotation Pro since), or no such row (any other database):
--   nothing happens. Any other state: stops with an error and changes nothing.
-- The row's updated_at changes (update trigger); nothing else in it changes.
-- The numbering migration has recorded both QTN-1432 and QTN-1437 for this quotation. QTN-1437 stays
-- recorded, so it is never issued to another quotation. The correction checks that both records are
-- in place before it changes anything.
--
-- Rollback: UPDATE public.quotations SET quotation_number = 'QTN-1437'
--           WHERE id = 'd16d3639-57ee-4116-a079-f3ef4f12872f';
--   With the numbering migration applied, the stored document then says QTN-1437 as well.

DO $restore$
DECLARE
  v_id constant uuid := 'd16d3639-57ee-4116-a079-f3ef4f12872f';
  v_number text;
  v_document_number text;
BEGIN
  IF to_regclass('public.quotation_numbers_used') IS NULL THEN
    RAISE EXCEPTION 'Apply supabase/migrations/20261210150000_quotation_number_server_assign.sql first: nothing changed.';
  END IF;

  SELECT quotation_number, document->>'quotation_number'
    INTO v_number, v_document_number
    FROM public.quotations
   WHERE id = v_id
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE NOTICE 'Quotation % is not in this database: nothing changed.', v_id;
    RETURN;
  END IF;
  IF v_number = 'QTN-1432' AND v_document_number = 'QTN-1432' THEN
    RAISE NOTICE 'Quotation % already holds QTN-1432: nothing changed.', v_id;
    RETURN;
  END IF;
  IF v_number IS DISTINCT FROM 'QTN-1437' OR v_document_number IS DISTINCT FROM 'QTN-1432' THEN
    RAISE EXCEPTION 'Quotation % holds number % (document %), not the expected QTN-1437 (document QTN-1432): nothing changed.',
      v_id, v_number, v_document_number;
  END IF;
  IF (SELECT count(*) FROM public.quotation_numbers_used
       WHERE quotation_id = v_id AND number_key IN ('qtn-1432', 'qtn-1437')) <> 2 THEN
    RAISE EXCEPTION 'QTN-1432 and QTN-1437 are not both recorded for quotation %: nothing changed.', v_id;
  END IF;

  UPDATE public.quotations
     SET quotation_number = 'QTN-1432'
   WHERE id = v_id
     AND quotation_number = 'QTN-1437'
     AND document->>'quotation_number' = 'QTN-1432';
END
$restore$;
