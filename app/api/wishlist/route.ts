import { getWishlistItems } from "@/lib/wishlistProducts";

/**
 * The pieces behind a visitor's saved ids, for the wishlist page.
 *
 * Read-only and public: it answers with catalogue data anyone can already see
 * on the product pages, for at most WISHLIST_MAX well-formed ids, and keeps
 * nothing. Not cached by the browser, so a piece that sells drops off the next
 * time the list is opened rather than an hour later.
 */
export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.get("i") ?? "";
  return Response.json(await getWishlistItems(ids), {
    headers: { "Cache-Control": "no-store" },
  });
}
