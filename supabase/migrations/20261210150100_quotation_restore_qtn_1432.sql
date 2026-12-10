-- One-off correction for ONE quotation (#434): give it back the number printed on its PDF.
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
-- Apply after 20261210150000_quotation_number_server_assign: QTN-1432 is already recorded for this
-- quotation there, and QTN-1437 stays recorded for it, so QTN-1437 is never issued to another one.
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

  UPDATE public.quotations
     SET quotation_number = 'QTN-1432'
   WHERE id = v_id
     AND quotation_number = 'QTN-1437'
     AND document->>'quotation_number' = 'QTN-1432';
END
$restore$;
