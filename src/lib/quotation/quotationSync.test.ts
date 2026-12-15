import { describe, it, expect } from "vitest";
import {
  DISCOUNTS_DETAIL,
  addBackups,
  applySavedRecord,
  detailsOnlyInCopy,
  isNumberInUseError,
  matchStoredTotals,
  numberConfirmed,
  quotationDocument,
  quotationFromColumns,
  quotationItemRows,
  quotationUserColumns,
  reconcileQuotations,
  serverNumbers,
  type QuotationItemRow,
  type QuotationRow,
  type RemoteQuotation,
  type SyncItem,
  type SyncQuotation,
} from "./quotationSync";
import { DEFAULT_RENTAL_TERMS, DEFAULT_SALE_TERMS, optionalColumnsToDrop, termsDbPayload } from "./quotationTerms";

/* ---------- fixtures ---------- */
let seq = 0;
const makeItem = (): SyncItem => ({
  id: `item-${++seq}`, product_name: "", cabin_type: "", description_points: "", hsn_code: "9406",
  length: "", width: "", height: "", quantity: 1, unit: "Nos", unit_rate: 0,
});

const blank = (): SyncQuotation => ({
  id: "blank", quotation_number: "QTN-1001", date: "2026-12-08", created_at: "2026-12-08T10:00:00.000Z",
  doc_type: "quotation", gst_mode: "cgst_sgst", default_hsn: "9406",
  po_number: "", po_date: "", eway_number: "", eway_date: "", challan_number: "", invoice_ref: "", vehicle_number: "",
  client_name: "", client_company: "", client_address: "", client_state: "", client_pincode: "", client_gst: "",
  client_pan: "", client_tax_id: "", contact_person: "", contact_number: "", client_email: "", site_location: "",
  same_as_billing: true, ship_to_name: "", ship_to_company: "", ship_to_address: "", ship_to_state: "",
  ship_to_pincode: "", ship_to_contact: "", ship_to_phone: "", ship_to_gst: "",
  validity: "7 days", payment_terms: "50% advance, 50% before dispatch", delivery_timeline: "15-20 working days from advance",
  transport_charges: "Extra at actuals", gst_percent: 18,
  discount_before_value: 0, discount_before_type: "amount", discount_after_value: 0, discount_after_type: "amount",
  advance_paid_value: 0, advance_paid_type: "amount", include_gst: true, include_specs: true,
  proprietor_first: false, company_below_owner: false, notes: "", subject: "", status: "draft",
  items: [makeItem()], cabins: [], optional_items: [], option_items: [],
  specs: [{ id: "s1", category: "General Details", component: "MS" }],
  bank: { account_holder: "PORTABLE OFFICE CABIN", bank_name: "Axis Bank" },
  quotation_type: "sale", terms: [...DEFAULT_SALE_TERMS], rental_terms: [...DEFAULT_RENTAL_TERMS],
});

// Simplified calcTotals: discount before tax, GST on/off, discount after tax.
const totalOf = (q: SyncQuotation) => {
  const sub = q.items.reduce((s, it) => s + (it.quantity || 0) * (it.unit_rate || 0), 0);
  const taxable = Math.max(0, sub - (q.discount_before_value || 0));
  const gst = q.include_gst === false ? 0 : (taxable * (q.gst_percent || 0)) / 100;
  return Math.max(0, taxable + gst - (q.discount_after_value || 0));
};
const totalsOf = (q: SyncQuotation) => {
  const sub = q.items.reduce((s, it) => s + (it.quantity || 0) * (it.unit_rate || 0), 0);
  const taxable = Math.max(0, sub - (q.discount_before_value || 0));
  const gst = q.include_gst === false ? 0 : (taxable * (q.gst_percent || 0)) / 100;
  return { subtotal: sub, gst_amount: gst, total_amount: totalOf(q) };
};

/** A full quotation like the one in the bug report: multi-line descriptions, ship-to, GSTIN, discount. */
const fullSale = (): SyncQuotation => ({
  ...blank(),
  id: "11111111-1111-4111-8111-111111111111",
  quotation_number: "QTN-1425",
  client_name: "XD Client",
  client_company: "XD Industries Pvt Ltd",
  client_address: "Plot 12, Test Area\nHosur Road, Bengaluru",
  client_state: "Karnataka",
  client_pincode: "560100",
  client_gst: "29ABCDE1234F1Z5",
  client_pan: "ABCDE1234F",
  contact_person: "Site Manager",
  contact_number: "9000000001",
  site_location: "Electronic City",
  same_as_billing: false,
  ship_to_company: "XD Site Company LLP",
  ship_to_address: "Site 4, Test Layout\nTumakuru Road",
  gst_mode: "igst",
  po_number: "PO-1",
  discount_before_value: 10000,
  items: [
    { ...makeItem(), product_name: "MS Portable Cabin 20x10", description_points: "MS frame 100 x 50 mm\nPUF wall panels 50 mm", length: "20", width: "10", height: "8.5", unit_rate: 250000 },
    { ...makeItem(), product_name: "Toilet unit", description_points: "Western WC\nWash basin", unit_rate: 85000 },
  ],
});

/** The row and item rows a save writes (as saveRemoteQuotation does), optionally with `document`. */
const saved = (q: SyncQuotation, { document = true, updated_at = "2026-12-08T11:00:00.123456+00:00", number = q.quotation_number } = {}): RemoteQuotation => {
  const row: QuotationRow = {
    id: q.id,
    quotation_number: number,
    ...quotationUserColumns(q),
    ...totalsOf(q),
    ...termsDbPayload(q),
    created_at: "2026-12-08T10:00:00.000000+00:00",
    updated_at,
    ...(document ? { document: quotationDocument(q) } : {}),
  };
  const items: QuotationItemRow[] = quotationItemRows(q).map((r, i) => ({ ...r, id: `row-item-${i}` }));
  return { row, items };
};

const opts = (documentColumn = true) => ({ template: blank(), makeItem, totalOf, documentColumn });
const strip = (v: unknown) => JSON.parse(JSON.stringify(v, (k, x) => (k === "id" ? undefined : x)));

/* ---------- what a save writes ---------- */
describe("what a save writes", () => {
  it("keeps the summary columns exactly as before", () => {
    const q = { ...fullSale(), client_name: "", subject: "", notes: "", validity: "15 days" };
    expect(quotationUserColumns(q)).toEqual({
      client_name: "Customer", client_company: "XD Industries Pvt Ltd", client_address: "Plot 12, Test Area\nHosur Road, Bengaluru",
      client_phone: "9000000001", client_email: null, subject: null, notes: null, status: "draft", gst_percent: 18, validity_days: 15,
    });
    expect(quotationItemRows(fullSale()).map((r) => r.description)).toEqual(["MS Portable Cabin 20x10", "Toilet unit"]);
  });

  it("the document holds every field, description lines included", () => {
    const q = fullSale();
    expect(quotationDocument(q)).toEqual(q);
    expect(quotationDocument(q).items[0].description_points).toBe("MS frame 100 x 50 mm\nPUF wall panels 50 mm");
  });

  it("a database without the document column drops only that column", () => {
    const keys = ["id", "terms", "advance_paid", "balance_due", "quotation_type", "sale_terms", "rental_terms", "document"];
    expect(optionalColumnsToDrop(keys, { code: "PGRST204", message: "Could not find the 'document' column of 'quotations' in the schema cache" })).toEqual(["document"]);
  });
});

/* ---------- opening on another computer ---------- */
describe("a record saved with its full details", () => {
  it("opens identically on a computer that never had it", () => {
    const q = fullSale();
    const r = reconcileQuotations([], [saved(q)], {}, opts());
    expect(r.list).toHaveLength(1);
    expect(r.list[0]).toEqual(q);
    expect(r.candidates).toEqual([]);
    expect(r.kept).toEqual([]);
  });

  it("keeps the number it was saved with when the row's number moved (generate_quotation_number)", () => {
    const q = fullSale();
    const r = reconcileQuotations([], [saved(q, { number: "QTN-1436" })], {}, opts());
    expect(r.list[0].quotation_number).toBe("QTN-1425");
  });

  it("keeps Sale and Rental terms and the selected type", () => {
    const rental = { ...fullSale(), quotation_type: "rental" as const, rental_terms: ["1. Deposit", "2. Freight both ways\nsecond line"], terms: ["Sale point"] };
    const r = reconcileQuotations([], [saved(rental)], {}, opts());
    expect(r.list[0].quotation_type).toBe("rental");
    expect(r.list[0].rental_terms).toEqual(["1. Deposit", "2. Freight both ways\nsecond line"]);
    expect(r.list[0].terms).toEqual(["Sale point"]);
  });

  it("replaces a stale copy in this browser with the saved record", () => {
    const q = fullSale();
    const stale = { ...q, client_company: "Old Company", client_address: "Old address" };
    const later = { ...q, client_company: "Renamed Company", client_address: "New address" };
    const r = reconcileQuotations([stale], [saved(later)], { [q.id]: { base: "2026-12-08T10:00:00.000000+00:00" } }, opts());
    expect(r.list[0].client_company).toBe("Renamed Company");
    expect(r.list[0].client_address).toBe("New address");
    expect(r.push).toEqual([]);
  });

  it("lets a column edited later elsewhere (Sales Quotation) win, and keeps the document's details", () => {
    const q = fullSale();
    const rec = saved(q);
    rec.row.client_company = "Edited in Sales Quotation";
    rec.items[0].quantity = 3;
    const shown = reconcileQuotations([], [rec], {}, opts()).list[0];
    expect(shown.client_company).toBe("Edited in Sales Quotation");
    expect(shown.items[0].quantity).toBe(3);
    expect(shown.items[0].description_points).toBe("MS frame 100 x 50 mm\nPUF wall panels 50 mm");
    expect(shown.ship_to_company).toBe("XD Site Company LLP");
  });

  it("keeps this browser's unsaved edits when nobody saved since, and saves them", () => {
    const q = fullSale();
    const edited = { ...q, notes: "edited offline" };
    const rec = saved(q);
    const r = reconcileQuotations([edited], [rec], { [q.id]: { base: rec.row.updated_at, pending: true } }, opts());
    expect(r.list[0].notes).toBe("edited offline");
    expect(r.push.map((x) => x.id)).toEqual([q.id]);
    expect(r.overtaken).toEqual([]);
  });

  it("opens the newer save from elsewhere over unsaved edits here, keeping the edits as a backup", () => {
    const q = fullSale();
    const edited = { ...q, notes: "edited offline" };
    const rec = saved({ ...q, notes: "saved on computer B" }, { updated_at: "2026-12-08T12:00:00.000000+00:00" });
    const r = reconcileQuotations([edited], [rec], { [q.id]: { base: "2026-12-08T11:00:00.123456+00:00", pending: true } }, opts());
    expect(r.list[0].notes).toBe("saved on computer B");
    expect(r.push).toEqual([]);
    expect(r.overtaken).toEqual(["QTN-1425"]);
    expect(r.kept.map((k) => k.quotation.notes)).toEqual(["edited offline"]);
  });

  it("keeps a backup of an older full copy in this browser that differs from the saved record", () => {
    const q = fullSale();
    const mine = { ...q, ship_to_company: "Only on this browser" };
    const r = reconcileQuotations([mine], [saved(q)], {}, opts());
    expect(r.list[0].ship_to_company).toBe("XD Site Company LLP");
    expect(r.kept).toHaveLength(1);
    expect(r.kept[0].quotation.ship_to_company).toBe("Only on this browser");
  });
});

describe("a record saved before full details were stored", () => {
  it("opens from its columns without repeating the product name as a description", () => {
    const q = { ...fullSale(), discount_before_value: 0 };
    const r = reconcileQuotations([], [saved(q, { document: false })], {}, opts());
    const shown = r.list[0];
    expect(r.withoutDocument).toEqual([q.id]);
    expect(shown.client_company).toBe("XD Industries Pvt Ltd");
    expect(shown.items.map((i) => [i.product_name, i.description_points])).toEqual([["MS Portable Cabin 20x10", ""], ["Toilet unit", ""]]);
  });

  it("matches the saved grand total when it included a discount", () => {
    const q = fullSale(); // ₹10,000 discount before tax
    const rec = saved(q, { document: false });
    const shown = reconcileQuotations([], [rec], {}, opts()).list[0];
    expect(Math.abs(totalOf(shown) - Number(rec.row.total_amount))).toBeLessThan(0.01);
    expect(shown.discount_before_value).toBe(10000);
  });

  it("matches the saved grand total when GST was switched off", () => {
    const q = { ...fullSale(), discount_before_value: 0, include_gst: false };
    const rec = saved(q, { document: false });
    const shown = reconcileQuotations([], [rec], {}, opts()).list[0];
    expect(shown.include_gst).toBe(false);
    expect(Math.abs(totalOf(shown) - 335000)).toBeLessThan(0.01);
  });

  it("rebuilds a multi-line item text as the description, and the validity from validity_days", () => {
    const row: QuotationRow = { id: "x", quotation_number: "QTN-1", client_name: "C", validity_days: 15, created_at: "2026-11-01T00:00:00Z" };
    const q = quotationFromColumns(row, [{ quotation_id: "x", description: "line one\nline two", quantity: 2, unit: "Nos", unit_price: 5, sort_order: 0 }], blank(), makeItem);
    const { product_name, description_points, quantity, unit_rate } = q.items[0];
    expect({ product_name, description_points, quantity, unit_rate }).toEqual({ product_name: "", description_points: "line one\nline two", quantity: 2, unit_rate: 5 });
    expect(q.validity).toBe("15 days");
    expect(q.date).toBe("2026-11-01");
  });

  it("on the computer it was made on: keeps the details and offers to upload them", () => {
    const q = fullSale();
    const r = reconcileQuotations([q], [saved(q, { document: false })], {}, opts());
    expect(r.list[0]).toEqual(q);
    expect(r.candidates).toHaveLength(1);
    expect(r.candidates[0].upload).toEqual(q);
    expect(r.candidates[0].savedDiffers).toEqual([]);
    for (const d of ["Item descriptions", "Client GSTIN / PAN / tax ID", "Ship-to (consignee) details"]) expect(r.candidates[0].details).toContain(d);
    expect(r.kept).toEqual([]);
  });

  it("never lets this browser's copy replace newer saved values: they win, the copy is kept", () => {
    const q = fullSale();
    const rec = saved({ ...q, client_company: "Changed on computer B" }, { document: false });
    const r = reconcileQuotations([q], [rec], {}, opts());
    expect(r.list[0].client_company).toBe("Changed on computer B");
    expect(r.list[0].items[0].description_points).toBe("MS frame 100 x 50 mm\nPUF wall panels 50 mm");
    expect(r.candidates[0].upload.client_company).toBe("Changed on computer B");
    expect(r.candidates[0].savedDiffers).toEqual(["Company name"]);
    expect(r.kept.map((k) => k.quotation.client_company)).toEqual(["XD Industries Pvt Ltd"]);
  });

  it("on another computer with a stale copy built from the columns: shows the saved values, offers nothing", () => {
    const q = fullSale();
    // What the earlier code cached on computer B: columns only, product name repeated as description.
    const cached = { ...blank(), id: q.id, quotation_number: "QTN-1425", client_name: q.client_name, client_company: "Old Company",
      items: q.items.map((it) => ({ ...makeItem(), product_name: it.product_name, description_points: it.product_name, unit_rate: it.unit_rate })) };
    const rec = saved(q, { document: false });
    const r = reconcileQuotations([cached], [rec], {}, opts());
    expect(r.candidates).toEqual([]);
    expect(r.list[0].client_company).toBe("XD Industries Pvt Ltd");
    expect(r.list[0].items.map((i) => i.description_points)).toEqual(["", ""]);
    expect(Math.abs(totalOf(r.list[0]) - Number(rec.row.total_amount))).toBeLessThan(0.01);
  });

  it("does not treat discounts re-derived from the stored totals as this browser's own details", () => {
    const q = fullSale();
    const rec = saved(q, { document: false });
    const once = reconcileQuotations([], [rec], {}, opts()).list[0]; // derived discount, cached
    expect(detailsOnlyInCopy(once)).toEqual([DISCOUNTS_DETAIL]);
    expect(reconcileQuotations([once], [rec], { [q.id]: { base: rec.row.updated_at } }, opts()).candidates).toEqual([]);
  });

  it("stores the full details automatically when this browser made the latest save", () => {
    const q = fullSale();
    const rec = saved(q, { document: false });
    const state = { [q.id]: { base: rec.row.updated_at, savedHere: true } };
    expect(reconcileQuotations([q], [rec], state, opts(true)).storeDocument.map((s) => s.quotation)).toEqual([q]);
    expect(reconcileQuotations([q], [rec], state, opts(false)).storeDocument).toEqual([]);
    const elsewhere = { [q.id]: { base: "2026-12-01T00:00:00Z", savedHere: true } };
    expect(reconcileQuotations([q], [rec], elsewhere, opts(true)).storeDocument).toEqual([]);
  });
});

describe("quotations only in this browser", () => {
  it("are shown and saved to the server, as before", () => {
    const q = fullSale();
    const r = reconcileQuotations([q], [], {}, opts());
    expect(r.list).toEqual([q]);
    expect(r.push).toEqual([q]);
  });
});

describe("applySavedRecord", () => {
  it("changes nothing when the columns hold what the copy would save", () => {
    const q = fullSale();
    const rec = saved(q, { document: false });
    const out = applySavedRecord(q, rec.row, rec.items, makeItem);
    expect(out.changed).toEqual([]);
    expect(out.quotation).toEqual(q);
  });

  it("takes item rows changed elsewhere and keeps the details of the items they match", () => {
    const q = fullSale();
    const rec = saved(q, { document: false });
    rec.items = [rec.items[1], { ...rec.items[0], sort_order: 1, unit_price: 260000 }].map((r, i) => ({ ...r, sort_order: i }));
    const out = applySavedRecord(q, rec.row, rec.items, makeItem);
    expect(out.changed).toEqual(["Items"]);
    expect(strip(out.quotation.items)).toEqual(strip([q.items[1], { ...q.items[0], unit_rate: 260000 }]));
  });

  it("keeps the copy's items when the record has no item rows (a failed item write)", () => {
    const q = fullSale();
    const rec = saved(q, { document: false });
    expect(applySavedRecord(q, rec.row, [], makeItem).quotation.items).toEqual(q.items);
  });
});

describe("matchStoredTotals", () => {
  it("leaves a quotation alone when its total already matches or the items changed", () => {
    const q = fullSale();
    const row = saved(q, { document: false }).row;
    expect(matchStoredTotals(q, row, totalOf)).toBe(q);
    const other = { ...q, discount_before_value: 0, items: [{ ...q.items[0], unit_rate: 1 }] };
    expect(matchStoredTotals(other, row, totalOf)).toBe(other);
  });
});

describe("backups", () => {
  it("keeps one copy per identical content, newest first, capped", () => {
    const q = fullSale();
    const a = addBackups([], [{ quotation: q, reason: "r1" }], "2026-12-08T10:00:00Z");
    const b = addBackups(a, [{ quotation: { ...q, items: q.items.map((i) => ({ ...i, id: "other" })) }, reason: "same content" }], "2026-12-08T11:00:00Z");
    expect(b).toHaveLength(1);
    const c = addBackups(b, [{ quotation: { ...q, notes: "different" }, reason: "r2" }], "2026-12-08T12:00:00Z");
    expect(c.map((x) => x.reason)).toEqual(["r2", "r1"]);
    expect(addBackups(c, [{ quotation: { ...q, notes: "third" }, reason: "r3" }], "2026-12-08T13:00:00Z", 2).map((x) => x.reason)).toEqual(["r3", "r2"]);
  });
});

/* ---------- numbers given by the server (migration 20261210150000) ---------- */
describe("quotation numbers confirmed by the server", () => {
  it("serverNumbers: the row's and the document's number, trimmed, once each", () => {
    const q = fullSale();
    expect(serverNumbers(saved(q).row)).toEqual(["QTN-1425"]);
    expect(serverNumbers(saved(q, { number: "QTN-1436" }).row)).toEqual(["QTN-1436", "QTN-1425"]);
    expect(serverNumbers({ quotation_number: " PI-1001 ", document: null })).toEqual(["PI-1001"]);
    expect(serverNumbers({ quotation_number: "", document: { quotation_number: "" } })).toEqual([]);
  });

  it("numberConfirmed: only a number the server holds for this document", () => {
    const q = fullSale();
    expect(numberConfirmed(q, { numbers: ["QTN-1425"] })).toBe(true);
    expect(numberConfirmed({ quotation_number: " QTN-1425 " }, { numbers: ["QTN-1425"] })).toBe(true);
    expect(numberConfirmed(q, { numbers: ["QTN-1436"] })).toBe(false);
    expect(numberConfirmed(q, { base: "2026-12-08T11:00:00Z" })).toBe(false);
    expect(numberConfirmed(q, undefined)).toBe(false);
    expect(numberConfirmed({ quotation_number: "" }, { numbers: [""] })).toBe(false);
  });

  it("reconcile records the numbers each saved record holds; a quotation only in this browser has none", () => {
    const a = fullSale();
    const b = { ...fullSale(), id: "22222222-2222-4222-8222-222222222222", quotation_number: "" };
    const moved = { ...fullSale(), id: "33333333-3333-4333-8333-333333333333", quotation_number: "QTN-1432" };
    const r = reconcileQuotations([b], [saved(a), saved(moved, { number: "QTN-1437" })], {}, opts());
    expect(r.states[a.id].numbers).toEqual(["QTN-1425"]);
    expect(r.states[moved.id].numbers).toEqual(["QTN-1437", "QTN-1432"]);
    expect(r.list.find((x) => x.id === moved.id)?.quotation_number).toBe("QTN-1432");
    expect(numberConfirmed(r.list.find((x) => x.id === moved.id)!, r.states[moved.id])).toBe(true);
    expect(r.states[b.id].numbers).toBeUndefined();
    expect(r.push.map((x) => x.id)).toContain(b.id);
  });

  it("a pending edit keeps its state and gets the record's numbers; an older record without a document too", () => {
    const q = fullSale();
    const rec = saved(q);
    const pending = reconcileQuotations([{ ...q, notes: "edited here" }], [rec], { [q.id]: { base: rec.row.updated_at, pending: true } }, opts());
    expect(pending.states[q.id]).toEqual({ base: rec.row.updated_at, pending: true, numbers: ["QTN-1425"] });
    const legacy = saved({ ...q, quotation_number: "QTN-1436" }, { document: false });
    const other = reconcileQuotations([], [legacy], {}, opts());
    expect(other.states[q.id].numbers).toEqual(["QTN-1436"]);
  });

  it("isNumberInUseError: the database's 23505 (number held by another document)", () => {
    expect(isNumberInUseError({ code: "23505", message: "Number QTN-1438 is already used by another document." })).toBe(true);
    expect(isNumberInUseError({ code: "PGRST204", message: "schema cache" })).toBe(false);
    expect(isNumberInUseError(new Error("Failed to fetch"))).toBe(false);
    expect(isNumberInUseError(null)).toBe(false);
  });
});
