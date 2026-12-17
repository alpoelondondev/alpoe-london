import "server-only";
import { getAllProducts, productUrl } from "./products";
import { catalogueItemToProduct, getWatchCatalogue } from "./catalogue";
import type { Product } from "./types";
import { parseWishlistIds, type WishlistItem } from "./wishlist";

/**
 * Wishlist ids → the pieces as they are listed today.
 *
 * Both product sources are searched, because both draw hearts: the curated rows
 * in data/products.csv and the watch catalogue in data/catalogue.csv. An id
 * that matches neither is a piece that has been sold or taken down, and comes
 * back in `missing` so the page can say so instead of guessing what it was.
 */

let byId: Map<string, Product> | null = null;

async function index(): Promise<Map<string, Product>> {
  if (byId) return byId;
  const map = new Map<string, Product>();
  for (const item of await getWatchCatalogue()) map.set(item.id, catalogueItemToProduct(item));
  // Curated rows last, so a curated piece wins if the two ever share an id.
  for (const p of getAllProducts()) map.set(p.id, p);
  byId = map;
  return map;
}

function toItem(p: Product): WishlistItem {
  return {
    id: p.id,
    href: productUrl(p),
    image: p.images[0],
    alt:
      [...new Set([p.brand, p.model, p.referenceNumber, p.materials])]
        .filter(Boolean)
        .join(" ")
        .trim() || p.title,
    title: p.title,
    meta:
      [p.brand ?? p.category, p.referenceNumber ? `Ref ${p.referenceNumber}` : null]
        .filter(Boolean)
        .join(" · ") || undefined,
  };
}

export async function getWishlistItems(
  raw: unknown,
): Promise<{ items: WishlistItem[]; missing: string[] }> {
  const ids = parseWishlistIds(raw);
  const map = await index();
  const items: WishlistItem[] = [];
  const missing: string[] = [];
  for (const id of ids) {
    const p = map.get(id);
    if (p) items.push(toItem(p));
    else missing.push(id);
  }
  return { items, missing };
}
