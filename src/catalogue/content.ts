/**
 * The page-content section of each catalogue module (views.ts), by product id, for ProductDetailServer.tsx.
 *
 * Fail closed like the data registry: a misnamed export, or content for an id that has no module, throws
 * while the product page loads, so the build stops.
 */
import type { ComponentType } from "react";
import * as views from "./views";
import { catalogueModules } from "./index";

/** A views.ts export: "v" + the product id padded to three digits. */
export const VIEW_EXPORT_NAME = /^v(\d{3})$/;

/** The content components of a views namespace, by product id. Throws on a misnamed export or an unknown id. */
export function loadCatalogueContent(
  namespace: Readonly<Record<string, unknown>>,
  moduleIds: ReadonlySet<string>,
): ReadonlyMap<string, ComponentType> {
  const byId = new Map<string, ComponentType>();
  for (const [name, value] of Object.entries(namespace)) {
    const match = VIEW_EXPORT_NAME.exec(name);
    if (!match) throw new Error(`catalogue views: unexpected export "${name}" (expected v + a 3-digit product id)`);
    if (typeof value !== "function") throw new Error(`catalogue views: ${name} is not a component`);
    const id = String(Number(match[1]));
    if (!moduleIds.has(id)) throw new Error(`catalogue views: ${name} has no catalogue module with id "${id}"`);
    byId.set(id, value as ComponentType);
  }
  return byId;
}

const CONTENT = loadCatalogueContent(
  views as Readonly<Record<string, unknown>>,
  new Set(catalogueModules().map((m) => m.product.id)),
);

/** The page-content section of catalogue module `productId`, or undefined (not a module, or no section). */
export function catalogueContentFor(productId: string): ComponentType | undefined {
  return CONTENT.get(productId);
}

/** The ids that have a page-content section (for tests). */
export function catalogueContentIds(): string[] {
  return [...CONTENT.keys()];
}
