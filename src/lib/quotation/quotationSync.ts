import { normalizeQuotationType, termsDbPayload, termsFromDbRow, type QuotationTermsFields } from "./quotationTerms";

/**
 * Quotation Pro — the same quotation on every computer.
 *
 * Until this module, a quotation was kept whole only in the browser that saved it (localStorage
 * `poc_quotations_v1`). The database row (`public.quotations`) held a summary — client name, company,
 * address, phone, e-mail, totals, terms — and `public.quotation_items` held one line per item with the
 * product name only. Another computer rebuilt the quotation from that summary, so item description
 * lines, ship-to details, GSTIN/PAN, state, PIN code, discounts, document type and the other fields
 * were missing there, and a browser's own copy always took precedence over the database, so a stale
 * copy kept showing (and re-saving) old company details.
 *
 * Now every save also stores the complete quotation in `quotations.document` (jsonb, migration
 * 20261208170000), and every computer opens the saved record:
 *   - a record with a `document` opens as that document; a column changed later elsewhere (Sales
 *     Quotation edits the same rows) wins over the document's copy of it;
 *   - a record saved before this change (no `document`) opens from its columns; a browser that holds
 *     details the record lacks (the computer it was created on) keeps showing them and can upload
 *     them through "Sync from this browser" — the record's saved values are never replaced by it;
 *   - unsaved edits made in this browser are kept and saved, unless the record was saved again
 *     elsewhere meanwhile; any copy this browser stops showing is kept as a backup in this browser.
 *
 * Quotation numbers are given by the database (migration 20261210150000_quotation_number_server_assign):
 * a quotation is saved without a number the first time (and after a change of document type), the
 * save returns the number it got, and the row and its document keep that number from then on. Every
 * number a quotation has held is recorded, and a number held by another quotation is refused
 * (SQLSTATE 23505, isNumberInUseError). The number shown and printed is the document's; the database
 * writes the row's number into the document. Before that migration the trigger gave a row a new
 * number on every save while the document kept the number it was saved with, so a row last saved
 * then can still hold another number than its document: the number is not taken from the column.
 * A number counts as confirmed by the server (numberConfirmed) only when the row or its document
 * holds it, as read or saved by this browser: only then is it printed.
 */

/* ------------------------------------------------------------------------------------------------
 * Shapes. Structural, so Quotation Pro's own interfaces satisfy them.
 * ---------------------------------------------------------------------------------------------- */
export interface SyncItem {
  id: string;
  product_name: string;
  cabin_type: string;
  description_points: string;
  hsn_code: string;
  length: string;
  width: string;
  height: string;
  quantity: number;
  unit: string;
  unit_rate: number;
  cabin_id?: string;
}

export interface SyncQuotation extends QuotationTermsFields {
  id: string;
  quotation_number: string;
  date: string;
  created_at: string;
  doc_type: string;
  gst_mode: string;
  default_hsn: string;
  po_number: string;
  po_date: string;
  eway_number: string;
  eway_date: string;
  challan_number: string;
  invoice_ref: string;
  vehicle_number: string;
  client_name: string;
  client_company: string;
  client_address: string;
  client_state: string;
  client_pincode: string;
  client_gst: string;
  client_pan: string;
  client_tax_id: string;
  contact_person: string;
  contact_number: string;
  client_email: string;
  site_location: string;
  same_as_billing: boolean;
  ship_to_name: string;
  ship_to_company: string;
  ship_to_address: string;
  ship_to_state: string;
  ship_to_pincode: string;
  ship_to_contact: string;
  ship_to_phone: string;
  ship_to_gst: string;
  validity: string;
  payment_terms: string;
  delivery_timeline: string;
  transport_charges: string;
  gst_percent: number;
  discount_before_value?: number;
  discount_before_type?: "percent" | "amount";
  discount_after_value?: number;
  discount_after_type?: "percent" | "amount";
  advance_paid_value?: number;
  advance_paid_type?: "percent" | "amount";
  include_gst?: boolean;
  include_specs?: boolean;
  separate_cabin_totals?: boolean;
  proprietor_first?: boolean;
  company_below_owner?: boolean;
  notes: string;
  subject?: string;
  status: string;
  items: SyncItem[];
  cabins?: readonly object[];
  optional_items?: readonly object[];
  option_items?: readonly object[];
  specs: readonly object[];
  bank: object;
}

/** A `public.quotations` row as PostgREST returns it (`select *`). */
export interface QuotationRow {
  id: string;
  quotation_number?: string | null;
  client_name?: string | null;
  client_company?: string | null;
  client_address?: string | null;
  client_phone?: string | null;
  client_email?: string | null;
  subject?: string | null;
  notes?: string | null;
  terms?: string | null;
  validity_days?: number | string | null;
  subtotal?: number | string | null;
  gst_percent?: number | string | null;
  gst_amount?: number | string | null;
  total_amount?: number | string | null;
  advance_paid?: number | string | null;
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  quotation_type?: unknown;
  sale_terms?: unknown;
  rental_terms?: unknown;
  /** Absent from the row until migration 20261208170000 is applied. */
  document?: unknown;
}

/** A `public.quotation_items` row. */
export interface QuotationItemRow {
  id?: string;
  quotation_id: string;
  description: string;
  quantity?: number | string | null;
  unit?: string | null;
  unit_price?: number | string | null;
  sort_order?: number | null;
}

export interface RemoteQuotation {
  row: QuotationRow;
  items: QuotationItemRow[];
}

/* ------------------------------------------------------------------------------------------------
 * What a save writes. Used for the save itself and to tell whether a column was changed since.
 * ---------------------------------------------------------------------------------------------- */
const itemAmount = (it: Pick<SyncItem, "quantity" | "unit_rate">) => (it.quantity || 0) * (it.unit_rate || 0);

/** The `quotations` columns Quotation Pro fills from what was typed (totals and terms aside). */
export function quotationUserColumns(q: SyncQuotation) {
  return {
    client_name: q.client_name || "Customer",
    client_company: q.client_company || null,
    client_address: q.client_address || null,
    client_phone: q.contact_number || null,
    client_email: q.client_email || null,
    subject: q.subject || null,
    notes: q.notes || null,
    status: q.status || "draft",
    gst_percent: q.gst_percent || 18,
    validity_days: parseInt(q.validity || "15", 10) || 15,
  };
}

/** The `quotation_items` rows a save writes (other screens read these; the full items are in `document`). */
export function quotationItemRows(q: Pick<SyncQuotation, "id" | "items">) {
  return (q.items || []).map((it, i) => ({
    quotation_id: q.id,
    description: it.product_name || it.description_points || `Item ${i + 1}`,
    quantity: it.quantity || 1,
    unit: it.unit || "Nos",
    unit_price: it.unit_rate || 0,
    total_price: itemAmount(it),
    sort_order: i,
  }));
}

/** The complete quotation as stored in `quotations.document`: plain JSON, nothing left out. */
export function quotationDocument<Q extends SyncQuotation>(q: Q): Q {
  return JSON.parse(JSON.stringify(q)) as Q;
}

/* ------------------------------------------------------------------------------------------------
 * Helpers.
 * ---------------------------------------------------------------------------------------------- */
const text = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const numberOr = (v: unknown, fallback: number) => {
  if (v === null || v === undefined || v === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const round2 = (n: number) => Math.round(n * 100) / 100;
const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** JSON with nested row ids removed: ids are random per copy and say nothing about the content. */
const contentOf = (v: unknown) => JSON.stringify(v, (k, x) => (k === "id" ? undefined : x));
export const sameContent = (a: unknown, b: unknown) => contentOf(a) === contentOf(b);

export const sameInstant = (a: string | null | undefined, b: string | null | undefined) => {
  if (!a || !b) return false;
  if (a === b) return true;
  const ta = Date.parse(a);
  return Number.isFinite(ta) && ta === Date.parse(b);
};

/** The stored `document`, when the row has a usable one. */
export function savedDocument<Q extends SyncQuotation>(row: QuotationRow, template: Q): Q | null {
  const doc = row.document;
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return null;
  const d = doc as Partial<Q>;
  if (!Array.isArray(d.items)) return null;
  // Fields added to Quotation Pro after the document was saved take their defaults.
  return { ...structuredClone(template), ...structuredClone(d), id: row.id } as Q;
}

/* ------------------------------------------------------------------------------------------------
 * The saved record's columns over a full copy (document or browser copy).
 * ---------------------------------------------------------------------------------------------- */
const TEXT_COLUMNS = [
  ["client_name", "client_name", "Client name"],
  ["client_company", "client_company", "Company name"],
  ["client_address", "client_address", "Billing address"],
  ["client_phone", "contact_number", "Contact number"],
  ["client_email", "client_email", "Email"],
  ["subject", "subject", "Subject"],
  ["notes", "notes", "Notes"],
] as const;

function itemFromRow<I extends SyncItem>(r: QuotationItemRow, i: number, makeItem: () => I): I {
  const description = r.description || "";
  // The row keeps one text per item: the product name, or (when there was none) the description.
  const multiLine = description.includes("\n");
  const item = makeItem();
  return {
    ...item,
    id: r.id || item.id,
    product_name: multiLine ? "" : description || `Item ${i + 1}`,
    description_points: multiLine ? description : "",
    quantity: numberOr(r.quantity, 1),
    unit: r.unit || "Nos",
    unit_rate: numberOr(r.unit_price, 0),
  };
}

/**
 * Lays the saved record's columns over `base` (the stored document, or a browser's copy) and returns
 * the result with the labels of what the columns changed. A column that still holds what `base`
 * would save is left alone, so `base` keeps every detail the columns cannot hold. A column that
 * differs was saved later — by another screen, or by another copy — and wins. Items: when the item
 * rows still match `base`, `base`'s items (with descriptions, sizes, HSN) stay; otherwise the rows
 * win and each row keeps the details of the `base` item it matches. The quotation number is never
 * taken from the column (see the module comment).
 */
export function applySavedRecord<Q extends SyncQuotation>(
  base: Q,
  row: QuotationRow,
  itemRows: readonly QuotationItemRow[],
  makeItem: () => Q["items"][number],
): { quotation: Q; changed: string[] } {
  const q = { ...base, id: row.id } as Q;
  const changed: string[] = [];
  const sent = quotationUserColumns(base);
  const target = q as unknown as Record<string, unknown>;

  for (const [column, field, label] of TEXT_COLUMNS) {
    if (!(column in row)) continue;
    if (text(row[column]) !== text(sent[column])) {
      target[field] = text(row[column]);
      changed.push(label);
    }
  }
  if ("status" in row && row.status && row.status !== sent.status) {
    target.status = row.status;
    changed.push("Status");
  }
  if ("gst_percent" in row && numberOr(row.gst_percent, 18) !== sent.gst_percent) {
    q.gst_percent = numberOr(row.gst_percent, 18);
    changed.push("GST %");
  }
  if ("validity_days" in row && row.validity_days !== null && row.validity_days !== undefined) {
    const days = numberOr(row.validity_days, sent.validity_days);
    if (days !== sent.validity_days) {
      q.validity = days === 1 ? "1 day" : `${days} days`;
      changed.push("Validity");
    }
  }

  // Terms: the columns #427 writes (terms, quotation_type, sale_terms, rental_terms).
  if ("terms" in row) {
    const sentTerms = termsDbPayload(base);
    const unchanged =
      text(row.terms) === text(sentTerms.terms) &&
      (row.quotation_type === undefined || normalizeQuotationType(row.quotation_type) === sentTerms.quotation_type) &&
      (row.sale_terms === undefined || row.sale_terms === null || sameJson(row.sale_terms, sentTerms.sale_terms)) &&
      (row.rental_terms === undefined || row.rental_terms === null || sameJson(row.rental_terms, sentTerms.rental_terms));
    if (!unchanged) {
      Object.assign(q, termsFromDbRow(row));
      changed.push("Terms & Conditions");
    }
  }

  // Items. No item rows at all = nothing stored to compare with (a failed item write): keep base's.
  const rows = [...itemRows].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const sentItems = quotationItemRows(base);
  const itemsMatch =
    rows.length === sentItems.length &&
    rows.every(
      (r, i) =>
        r.description === sentItems[i].description &&
        numberOr(r.quantity, 1) === sentItems[i].quantity &&
        (r.unit || "Nos") === sentItems[i].unit &&
        numberOr(r.unit_price, 0) === sentItems[i].unit_price,
    );
  if (rows.length > 0 && !itemsMatch) {
    const used = new Set<number>();
    q.items = rows.map((r, i) => {
      let j = sentItems[i] && sentItems[i].description === r.description ? i : -1;
      if (j < 0 || used.has(j)) j = sentItems.findIndex((s, k) => !used.has(k) && s.description === r.description);
      const fromRow = itemFromRow(r, i, makeItem);
      if (j < 0) return fromRow;
      used.add(j);
      return { ...base.items[j], quantity: fromRow.quantity, unit: fromRow.unit, unit_rate: fromRow.unit_rate };
    }) as Q["items"];
    changed.push("Items");
  }
  return { quotation: q, changed };
}

/* ------------------------------------------------------------------------------------------------
 * Records saved before full details were stored.
 * ---------------------------------------------------------------------------------------------- */
/** A quotation rebuilt from the columns of a record saved before `document` existed. */
export function quotationFromColumns<Q extends SyncQuotation>(
  row: QuotationRow,
  itemRows: readonly QuotationItemRow[],
  template: Q,
  makeItem: () => Q["items"][number],
): Q {
  const rows = [...itemRows].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const days = row.validity_days === null || row.validity_days === undefined ? null : numberOr(row.validity_days, 15);
  return {
    ...structuredClone(template),
    id: row.id,
    quotation_number: row.quotation_number || template.quotation_number,
    date: (row.created_at || new Date().toISOString()).split("T")[0],
    doc_type: "quotation",
    client_name: row.client_name || "",
    client_company: row.client_company || "",
    client_address: row.client_address || "",
    contact_number: row.client_phone || "",
    client_email: row.client_email || "",
    subject: row.subject || "",
    gst_percent: numberOr(row.gst_percent, 18),
    ...(days === null ? {} : { validity: days === 1 ? "1 day" : `${days} days` }),
    advance_paid_value: numberOr(row.advance_paid, 0),
    advance_paid_type: "amount",
    ...termsFromDbRow(row),
    notes: row.notes || "",
    status: row.status || "draft",
    created_at: row.created_at || new Date().toISOString(),
    items: rows.length ? rows.map((r, i) => itemFromRow(r, i, makeItem)) : [makeItem()],
  } as Q;
}

/**
 * For a record without a stored document: when its totals differ from the stored ones only because
 * the discount / GST setting was not stored, set them (as rupee amounts) so the grand total equals
 * the saved total. Returns `q` unchanged when that cannot be done exactly.
 */
export function matchStoredTotals<Q extends SyncQuotation>(q: Q, row: QuotationRow, totalOf: (q: Q) => number): Q {
  if (row.total_amount === null || row.total_amount === undefined || row.subtotal === null || row.subtotal === undefined) return q;
  const stored = numberOr(row.total_amount, NaN);
  if (!Number.isFinite(stored) || Math.abs(totalOf(q) - stored) <= 0.5) return q;
  const subtotal = q.items.reduce((s, it) => s + itemAmount(it), 0);
  if (Math.abs(numberOr(row.subtotal, NaN) - subtotal) > 0.5) return q; // the items changed since: no guess
  const pct = numberOr(row.gst_percent, 18);
  const gst = numberOr(row.gst_amount, 0);
  let candidate: Q;
  if (gst > 0 && pct > 0) {
    const taxable = (gst * 100) / pct;
    const before = round2(subtotal - taxable);
    const after = round2(taxable + gst - stored);
    if (before < -0.01 || after < -0.01) return q;
    candidate = { ...q, include_gst: true, discount_before_value: Math.max(0, before), discount_before_type: "amount", discount_after_value: Math.max(0, after), discount_after_type: "amount" };
  } else if (gst === 0 && subtotal > 0) {
    const before = round2(subtotal - stored);
    if (before < -0.01) return q;
    candidate = { ...q, include_gst: false, discount_before_value: Math.max(0, before), discount_before_type: "amount", discount_after_value: 0, discount_after_type: "amount" };
  } else {
    return q;
  }
  return Math.abs(totalOf(candidate) - stored) <= 0.5 ? candidate : q;
}

/**
 * Discounts and the GST on/off switch: a computer without them rebuilds them from the stored totals
 * (matchStoredTotals), so on their own they do not make a copy worth uploading.
 */
export const DISCOUNTS_DETAIL = "Discounts / GST on-off";

/**
 * The details a browser copy holds that a record without a document cannot: what "Sync from this
 * browser" would add to the saved record. A copy another computer built from the columns has none.
 */
export function detailsOnlyInCopy(q: SyncQuotation): string[] {
  const items = q.items || [];
  const any = (...v: unknown[]) => v.some((x) => (typeof x === "string" ? x.trim() !== "" : !!x));
  const found: [string, boolean][] = [
    ["Item descriptions", items.some((it) => { const d = text(it.description_points).trim(); return d !== "" && d !== text(it.product_name).trim(); })],
    ["Item sizes / cabin type / HSN", items.some((it) => any(it.cabin_type, it.length, it.width, it.height, it.cabin_id) || (!!it.hsn_code && it.hsn_code !== (q.default_hsn || "9406")))],
    ["Client state / PIN code", any(q.client_state, q.client_pincode)],
    ["Client GSTIN / PAN / tax ID", any(q.client_gst, q.client_pan, q.client_tax_id)],
    ["Contact person / site location", any(q.contact_person, q.site_location)],
    ["Ship-to (consignee) details", q.same_as_billing === false || any(q.ship_to_name, q.ship_to_company, q.ship_to_address, q.ship_to_state, q.ship_to_pincode, q.ship_to_contact, q.ship_to_phone, q.ship_to_gst)],
    ["Document type (proforma / invoice / challan)", !!q.doc_type && q.doc_type !== "quotation"],
    ["PO / e-way bill / challan / invoice / vehicle", any(q.po_number, q.po_date, q.eway_number, q.eway_date, q.challan_number, q.invoice_ref, q.vehicle_number)],
    ["Header with owner name first", !!q.proprietor_first || !!q.company_below_owner],
    ["Cabin sections", (q.cabins || []).length > 0 || !!q.separate_cabin_totals],
    ["Optional items / change options", (q.optional_items || []).length > 0 || (q.option_items || []).length > 0],
    ["GST type (IGST)", q.gst_mode === "igst"],
    [DISCOUNTS_DETAIL, numberOr(q.discount_before_value, 0) !== 0 || numberOr(q.discount_after_value, 0) !== 0 || q.include_gst === false],
  ];
  return found.filter(([, yes]) => yes).map(([label]) => label);
}

/** A copy built from the columns by the earlier code repeated the product name as its description. */
const withoutRepeatedNames = <Q extends SyncQuotation>(q: Q): Q => ({
  ...q,
  items: q.items.map((it) => (text(it.description_points).trim() === text(it.product_name).trim() ? { ...it, description_points: "" } : it)),
});

/* ------------------------------------------------------------------------------------------------
 * Opening the list: the saved records reconciled with this browser's copies.
 * ---------------------------------------------------------------------------------------------- */
/** Per quotation, what this browser knows about its copy (localStorage `poc_quotations_sync_v1`). */
export interface SyncState {
  /** `updated_at` of the saved record this copy matches (set by a save or by opening the list). */
  base?: string | null;
  /** Saved here, but the save has not reached the server yet. */
  pending?: boolean;
  /** This browser made the save that `base` refers to. */
  savedHere?: boolean;
  /** The numbers the server holds for this quotation (its row's and its document's), as last read or saved here. */
  numbers?: string[];
}
export type SyncStates = Record<string, SyncState>;

/** The numbers a saved record holds: its row's and its stored document's (normally the same one). */
export function serverNumbers(row: Pick<QuotationRow, "quotation_number" | "document">): string[] {
  const doc = row.document;
  const docNumber = doc && typeof doc === "object" && !Array.isArray(doc) ? (doc as { quotation_number?: unknown }).quotation_number : undefined;
  return [...new Set([text(row.quotation_number).trim(), text(docNumber).trim()].filter((n) => n !== ""))];
}

/** True when the server holds this quotation's number (as last read or saved here): only then is it printed. */
export function numberConfirmed(q: Pick<SyncQuotation, "quotation_number">, state: SyncState | undefined): boolean {
  const n = text(q.quotation_number).trim();
  return n !== "" && !!state?.numbers?.includes(n);
}

/** A save refused because another quotation holds (or held) the number: SQLSTATE 23505 from the database. */
export function isNumberInUseError(error: unknown): boolean {
  return !!error && typeof error === "object" && (error as { code?: unknown }).code === "23505";
}

export interface SyncCandidate<Q> {
  id: string;
  quotation_number: string;
  client: string;
  /** What this browser adds (labels from detailsOnlyInCopy). */
  details: string[];
  /** Saved values that differ from this browser's earlier copy (the earlier copy is kept as a backup). */
  savedDiffers: string[];
  /** The version "Sync from this browser" stores: the saved record's values plus this browser's details. */
  upload: Q;
  updated_at: string | null;
}

export interface KeptCopy<Q> {
  quotation: Q;
  reason: string;
}

export interface Reconciled<Q> {
  /** What this browser shows (and keeps as its copies). */
  list: Q[];
  states: SyncStates;
  /** This browser's versions to save now: quotations not on the server yet, and unsaved edits. */
  push: Q[];
  /** Records without a document whose latest save came from this browser: store the full details. */
  storeDocument: { quotation: Q; updated_at: string }[];
  /** Records without a document for which this browser holds details: offered in "Sync from this browser". */
  candidates: SyncCandidate<Q>[];
  /** Copies this browser stops showing: kept as backups. */
  kept: KeptCopy<Q>[];
  /** Ids of records saved before full details were stored (no document). */
  withoutDocument: string[];
  /** Quotation numbers whose unsaved edits here were overtaken by a save elsewhere. */
  overtaken: string[];
}

export interface ReconcileOptions<Q extends SyncQuotation> {
  /** A blank quotation: the defaults for fields a record does not hold. */
  template: Q;
  makeItem: () => Q["items"][number];
  totalOf: (q: Q) => number;
  /** True when the rows carry the `document` column (migration applied). */
  documentColumn: boolean;
}

export function reconcileQuotations<Q extends SyncQuotation>(
  local: readonly Q[],
  remote: readonly RemoteQuotation[],
  states: SyncStates,
  opts: ReconcileOptions<Q>,
): Reconciled<Q> {
  const out: Reconciled<Q> = { list: [], states: {}, push: [], storeDocument: [], candidates: [], kept: [], withoutDocument: [], overtaken: [] };
  const localById = new Map(local.map((q) => [q.id, q] as const));
  const onServer = new Set<string>();

  for (const { row, items } of remote) {
    onServer.add(row.id);
    const mine = localById.get(row.id);
    const state = states[row.id] || {};
    const updatedAt = row.updated_at ?? null;
    const doc = savedDocument(row, opts.template);
    const numbers = serverNumbers(row);

    // 1. Edits saved in this browser whose save has not reached the server.
    if (mine && state.pending) {
      const unchangedElsewhere = !state.base || sameInstant(state.base, updatedAt) || (doc !== null && sameContent(doc, mine));
      if (unchangedElsewhere) {
        out.list.push(mine);
        out.push.push(mine);
        out.states[row.id] = { ...state, numbers };
        continue;
      }
      out.overtaken.push(mine.quotation_number);
      out.kept.push({ quotation: mine, reason: "Unsaved changes on this browser; the quotation was saved again on another computer" });
    }

    // 2. A record with its full details stored: open that.
    if (doc) {
      const shown = applySavedRecord(doc, row, items, opts.makeItem).quotation;
      if (mine && !state.pending && !state.base && detailsOnlyInCopy(mine).length > 0 && !sameContent(mine, shown)) {
        out.kept.push({ quotation: mine, reason: "This browser's earlier copy, replaced by the full version saved on the server" });
      }
      out.list.push(shown);
      out.states[row.id] = { base: updatedAt, numbers };
      continue;
    }

    // 3. A record saved before full details were stored.
    out.withoutDocument.push(row.id);
    if (mine && !state.pending && state.savedHere && sameInstant(state.base, updatedAt) && opts.documentColumn) {
      // The latest save came from this browser while the database could not hold the details yet.
      out.list.push(mine);
      out.storeDocument.push({ quotation: mine, updated_at: updatedAt as string });
      out.states[row.id] = { ...state, numbers };
      continue;
    }
    const details = mine && !state.pending ? detailsOnlyInCopy(mine) : [];
    if (mine && details.some((d) => d !== DISCOUNTS_DETAIL)) {
      // The computer the quotation was made on: its details stay, the saved columns win.
      const { quotation: shown, changed } = applySavedRecord(mine, row, items, opts.makeItem);
      if (changed.length > 0) out.kept.push({ quotation: mine, reason: `Saved record differs from this browser's copy: ${changed.join(", ")}` });
      out.list.push(shown);
      out.candidates.push({
        id: row.id,
        quotation_number: shown.quotation_number,
        client: shown.client_name || shown.client_company || "",
        details,
        savedDiffers: changed,
        upload: shown,
        updated_at: updatedAt,
      });
      out.states[row.id] = { base: updatedAt, numbers };
      continue;
    }
    // No details beyond the record here: open the saved record.
    const base = mine && !state.pending ? withoutRepeatedNames(mine) : quotationFromColumns(row, items, opts.template, opts.makeItem);
    let shown = applySavedRecord(base, row, items, opts.makeItem).quotation;
    if (mine && !state.pending) shown = { ...shown, quotation_number: mine.quotation_number || shown.quotation_number };
    shown = matchStoredTotals(shown, row, opts.totalOf);
    out.list.push(shown);
    out.states[row.id] = { base: updatedAt, numbers };
  }

  // 4. Quotations only in this browser: shown, and saved to the server (as before).
  for (const q of local) {
    if (onServer.has(q.id)) continue;
    out.list.push(q);
    out.push.push(q);
    out.states[q.id] = states[q.id] || {};
  }
  return out;
}

/* ------------------------------------------------------------------------------------------------
 * Backups of copies this browser stopped showing (localStorage `poc_quotations_backup_v1`).
 * ---------------------------------------------------------------------------------------------- */
export interface Backup<Q> {
  quotation: Q;
  reason: string;
  kept_at: string;
}

/** Adds new backups (an identical copy of the same quotation is kept once), newest first, at most `max`. */
export function addBackups<Q extends SyncQuotation>(existing: readonly Backup<Q>[], kept: readonly KeptCopy<Q>[], now: string, max = 60): Backup<Q>[] {
  const out = [...existing];
  for (const k of kept) {
    if (out.some((b) => b.quotation.id === k.quotation.id && sameContent(b.quotation, k.quotation))) continue;
    out.unshift({ quotation: k.quotation, reason: k.reason, kept_at: now });
  }
  return out.slice(0, max);
}
