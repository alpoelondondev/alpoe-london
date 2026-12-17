import { siteUrl } from "./site";
import { ROUTES } from "./routes";

/**
 * The wishlist: a list of product ids, nothing more.
 *
 * ── Why ids and not product details ──
 *
 * A piece can sell or be withdrawn at any time. Anything copied into the
 * visitor's browser, or into a link, would go on showing a piece that is no
 * longer there. So the browser keeps ids only, and every page that shows the
 * list asks the server for the pieces as they are today. A piece that has gone
 * is reported as gone rather than shown from memory.
 *
 * ── Why the link carries the list ──
 *
 * `/wishlist/shared?i=id1,id2` holds the whole list in the address. There is no
 * database and no account: whoever taps the link sees those pieces, fresh from
 * the catalogue, and a link made today works for as long as the ids do.
 *
 * This file has no server imports so the browser and the server share it.
 */

/** A list longer than this is not a shortlist, and keeps the link short enough to send. */
export const WISHLIST_MAX = 24;

/**
 * Catalogue ids are lowercase letters, digits and hyphens. The pattern is wider
 * than that on purpose (case, dots, underscores) but still cannot carry
 * anything that means something to a URL, a path or markup — an id is only ever
 * used as a lookup key, never as text to be trusted.
 */
const ID_PATTERN = /^[A-Za-z0-9._-]{1,160}$/;

/** One piece as the wishlist pages draw it. Plain data, safe to send to the browser. */
export type WishlistItem = {
  id: string;
  href: string;
  image?: string;
  alt: string;
  title: string;
  meta?: string;
};

/**
 * Ids out of anything a link or a stored value might hand us: valid ones only,
 * in order, each once, no more than the cap. Anything else is dropped silently —
 * a shared link must never fail to open because one id in it is damaged.
 */
export function parseWishlistIds(raw: unknown): string[] {
  const parts: unknown[] = Array.isArray(raw)
    ? raw.flatMap((r) => (typeof r === "string" ? r.split(",") : []))
    : typeof raw === "string"
      ? raw.split(",")
      : [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    if (typeof part !== "string") continue;
    const id = part.trim();
    if (!ID_PATTERN.test(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= WISHLIST_MAX) break;
  }
  return out;
}

/** The address a list is shared at. Absolute, because it is pasted into a chat. */
export function buildSharedWishlistUrl(ids: string[]): string {
  return `${siteUrl(ROUTES.wishlistShared)}?i=${parseWishlistIds(ids).join(",")}`;
}

function numbered(items: Pick<WishlistItem, "title">[]): string {
  return items.map((item, i) => `${i + 1}. ${item.title}`).join("\n");
}

function pieces(n: number): string {
  return `${n} ${n === 1 ? "piece" : "pieces"}`;
}

/** What goes to a friend: a short summary and the link that opens the same list. */
export function buildShareMessage(items: WishlistItem[]): string {
  const url = buildSharedWishlistUrl(items.map((i) => i.id));
  return [
    `Hi! Here's my wishlist from Alpoe London (${pieces(items.length)}):`,
    "",
    numbered(items),
    "",
    `See them all: ${url}`,
  ].join("\n");
}

/** What goes to the shop: the same list, as a question. */
export function buildWishlistEnquiryMessage(items: WishlistItem[]): string {
  const url = buildSharedWishlistUrl(items.map((i) => i.id));
  return [
    `Hi Alpoe, I'd like to ask about ${pieces(items.length)} from my wishlist:`,
    "",
    numbered(items),
    "",
    "Could you tell me which are available, and send me the prices?",
    "",
    `My wishlist: ${url}`,
  ].join("\n");
}
