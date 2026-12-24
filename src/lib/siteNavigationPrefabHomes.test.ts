import { describe, it, expect } from "vitest";
import { products, categories, getProductDetailPath } from "@/data/products";
import { isPurchasable, offerProductIdFor } from "@/data/productCommerce";
import { categoryServiceLinks, megaMenuColumns, megaMenuFeatured, megaMenuGroups } from "@/lib/site-navigation";

/**
 * Products menu (owner, 2026-12-18): "Add the four enquiry-only homes under Prefab Homes in the Products
 * menu" and "Move Prefab Homes to the 'Buildings & Fit-out' column". Both the desktop mega menu and the
 * mobile drawer render megaMenuColumns, so these checks cover both. Owner, 2026-12-24: the Container Hotel Suite
 * is filed under Prefab Homes, so its line joins the menu after the four homes.
 */

const PREFAB_HOMES = "prefab-homes";

describe("Products menu: the columns", () => {
  it("keeps every category, each in exactly one column, with Prefab Homes moved to Buildings & Fit-out", () => {
    expect(megaMenuGroups).toEqual([
      { title: "Cabins & Offices", slugs: ["portable-cabins", "site-office-containers", "container-offices", "security-cabins"] },
      { title: "Worker Accommodation", slugs: ["labour-colony", "g1-workmen-accommodation", "bunker-bed-container-cabin"] },
      { title: "Sanitation & Storage", slugs: ["portable-toilet-cabins", "cargo-storage-shipping-containers", "storage-shed"] },
      {
        title: "Buildings & Fit-out",
        slugs: [
          "prefab-building",
          PREFAB_HOMES,
          "home-construction",
          "peb-building",
          "fabrication",
          "upvc-windows-doors",
          "modular-furniture",
        ],
      },
    ]);
    const all = megaMenuGroups.flatMap((g) => g.slugs);
    expect(new Set(all).size).toBe(all.length);
    // Every slug is a live category, so none silently drops out of the menu.
    for (const slug of all) expect({ slug, live: categories.some((c) => c.slug === slug) }).toEqual({ slug, live: true });
  });

  it("renders Prefab Homes in Buildings & Fit-out only, with its four homes and the hotel suite directly beneath it", () => {
    const columnsWithIt = megaMenuColumns.filter((col) => col.items.some((i) => i.href === `/products/category/${PREFAB_HOMES}`));
    expect(columnsWithIt.map((c) => c.title)).toEqual(["Buildings & Fit-out"]);
    const items = columnsWithIt[0].items;
    const at = items.findIndex((i) => i.href === `/products/category/${PREFAB_HOMES}`);
    expect(items.slice(at, at + 7).map((i) => ({ name: i.name, href: i.href, nested: i.nested === true }))).toEqual([
      { name: "Prefab Homes", href: "/products/category/prefab-homes", nested: false },
      { name: "Prefab Farm Stay Cottage", href: "/products/portable-farm-stay-room", nested: true },
      { name: "Portable Studio House", href: "/products/portable-studio-home-30x12", nested: true },
      { name: "Portable 1BHK House", href: "/products/portable-1bhk-home", nested: true },
      { name: "Portable Courtyard House", href: "/products/portable-courtyard-house", nested: true },
      { name: "Container Hotel Suite", href: "/products/container-hotel-suite", nested: true },
      { name: "Home Construction", href: "/products/category/home-construction", nested: false },
    ]);
    // Prefab Buildings still leads the column.
    expect(items[0].href).toBe("/products/category/prefab-building");
  });
});

describe("Products menu: the enquiry-only listings under Prefab Homes (four homes and the hotel suite)", () => {
  const links = categoryServiceLinks.filter((l) => l.parentSlug === PREFAB_HOMES);

  it("links exactly the enquiry-only products of Prefab Homes, each at its own product page", () => {
    const enquiryOnly = products.filter((p) => p.categorySlug === PREFAB_HOMES && !isPurchasable(offerProductIdFor(p.id)));
    expect(enquiryOnly.map((p) => p.id).sort()).toEqual(["57", "58", "59", "60", "87"]);
    expect(links.map((l) => l.href).sort()).toEqual(enquiryOnly.map((p) => getProductDetailPath(p)).sort());
    // The two homes sold online are reached from the category page and keep no menu line of their own.
    const sold = products.filter((p) => p.categorySlug === PREFAB_HOMES && isPurchasable(offerProductIdFor(p.id)));
    expect(sold.length).toBe(2);
    for (const p of sold) expect(links.some((l) => l.href === getProductDetailPath(p))).toBe(false);
  });

  it("uses each page's keyword name, with the size in the line below it", () => {
    for (const link of links) {
      const product = products.find((p) => getProductDetailPath(p) === link.href)!;
      // The menu name is the start of the product's own name (the product name adds the size).
      expect({ href: link.href, ok: product.name.startsWith(link.name) }).toEqual({ href: link.href, ok: true });
      expect(link.description).toMatch(/\d+ × \d+ ft/);
    }
  });

  it("keeps the earlier nested links in their places", () => {
    expect(categoryServiceLinks.slice(0, 5).map((l) => [l.parentSlug, l.name, l.href])).toEqual([
      ["portable-cabins", "Steel (MS) Portable Cabin", "/products/ms-portable-cabin"],
      ["portable-cabins", "Metal Portable Cabin", "/products/metal-portable-cabin"],
      ["portable-cabins", "Container Cafe and Restaurant", "/products/container-cafe-restaurant"],
      ["home-construction", "Construction Contractor in Shikaripalya", "/products/home-construction/residential-building-construction-contractor"],
      ["home-construction", "Building Construction Contractor", "/products/home-construction/building-construction-contractor"],
    ]);
  });
});

describe("Products menu: no price anywhere in it", () => {
  // The menu renders on every page, including the Merchant-fed product pages, where any second ₹ figure
  // would conflict with the one fixed price. Prices belong on the cards and product pages.
  it("carries no ₹ figure, 'Rs' amount or 'lakh' in any name or description", () => {
    const lines = [
      ...megaMenuColumns.flatMap((c) => [c.title, ...c.items.flatMap((i) => [i.name, i.description])]),
      ...megaMenuFeatured.flatMap((i) => [i.name, i.description ?? ""]),
    ];
    for (const line of lines) expect({ line, price: /₹|\bRs\.?\s?\d|\blakh\b|\d{1,2},\d{2},\d{3}/i.test(line) }).toEqual({ line, price: false });
  });
});
