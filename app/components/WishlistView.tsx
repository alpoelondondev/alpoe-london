"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductTile, { TILE_GRID_CLASS } from "./ProductTile";
import WishlistActions from "./WishlistActions";
import { removeWishlistIds, useHydrated, useWishlistIds } from "@/lib/wishlistStore";
import type { WishlistItem } from "@/lib/wishlist";
import { ROUTES } from "@/lib/routes";

type Loaded = { items: Record<string, WishlistItem>; checked: Record<string, true> };

/**
 * The visitor's own list.
 *
 * The browser holds ids only; the pieces are asked for fresh each time the
 * page opens, so a piece that has sold since it was saved is never shown.
 * Until the answer arrives the page says it is loading — it never paints a
 * remembered list first and swaps it out.
 *
 * Removing a piece takes it off at once without asking again; saving one in
 * another tab fetches just that piece.
 */
export default function WishlistView() {
  const hydrated = useHydrated();
  const ids = useWishlistIds();
  const [loaded, setLoaded] = useState<Loaded>({ items: {}, checked: {} });
  const [gone, setGone] = useState(0);
  const [failed, setFailed] = useState(false);

  const need = ids.filter((id) => !loaded.checked[id]);
  const needKey = need.join(",");

  useEffect(() => {
    if (!needKey) return;
    const ctrl = new AbortController();
    fetch(`${ROUTES.apiWishlist}?i=${needKey}`, { signal: ctrl.signal, cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<{ items: WishlistItem[]; missing: string[] }>;
      })
      .then(({ items, missing }) => {
        setFailed(false);
        setLoaded((prev) => {
          const next: Loaded = { items: { ...prev.items }, checked: { ...prev.checked } };
          for (const id of needKey.split(",")) next.checked[id] = true;
          for (const item of items) next.items[item.id] = item;
          return next;
        });
        // Only what the server positively says is not listed is dropped from
        // the saved list; a failed request drops nothing.
        if (missing.length) {
          removeWishlistIds(missing);
          setGone((n) => n + missing.length);
        }
      })
      .catch((e: unknown) => {
        if ((e as Error)?.name !== "AbortError") setFailed(true);
      });
    return () => ctrl.abort();
  }, [needKey]);

  const items = ids.map((id) => loaded.items[id]).filter((i): i is WishlistItem => Boolean(i));
  const loading = !hydrated || (need.length > 0 && !failed);

  const goneNote = gone ? (
    <p role="status" className="mb-8 text-[13px] text-dim">
      {gone === 1
        ? "One piece you saved is no longer listed, so it has been taken off your wishlist."
        : `${gone} pieces you saved are no longer listed, so they have been taken off your wishlist.`}
    </p>
  ) : null;

  if (loading) {
    return (
      <div aria-busy="true">
        <p role="status" className="mb-8 text-[12px] tracking-[0.14em] uppercase text-dim">
          Loading your wishlist…
        </p>
        <div className={TILE_GRID_CLASS}>
          {Array.from({ length: Math.min(Math.max(ids.length, 3), 6) }, (_, i) => (
            <div key={i} className="aspect-[4/5] border border-fg/[0.10] bg-fg/[0.04]" />
          ))}
        </div>
      </div>
    );
  }

  if (failed && !items.length) {
    return (
      <p role="status" className="py-20 text-center text-[13px] text-dim">
        Your wishlist could not be loaded just now. Please refresh the page to try again.
      </p>
    );
  }

  if (!items.length) {
    return (
      <div className="py-16 text-center border border-fg/[0.10]">
        {goneNote}
        <p className="font-serif text-2xl">Your wishlist is empty</p>
        <p className="t-copy mx-auto mt-3 max-w-md">
          Tap the heart on any watch or piece of jewellery to save it here, then send the list to
          friends on WhatsApp.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={ROUTES.watches}
            className="border border-accent px-6 py-3 text-[11px] tracking-[0.16em] uppercase text-accent transition hover:bg-accent hover:text-bg"
          >
            Browse watches
          </Link>
          <Link
            href={ROUTES.jewellery}
            className="border border-accent px-6 py-3 text-[11px] tracking-[0.16em] uppercase text-accent transition hover:bg-accent hover:text-bg"
          >
            Browse jewellery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {goneNote}
      {failed ? (
        <p role="status" className="mb-8 text-[13px] text-dim">
          Some pieces could not be loaded just now. Refresh the page to try again.
        </p>
      ) : null}
      <div className="mb-10">
        <WishlistActions items={items} mode="mine" />
      </div>
      <div className={TILE_GRID_CLASS}>
        {items.map((t, i) => (
          <ProductTile
            key={t.id}
            href={t.href}
            image={t.image}
            alt={t.alt}
            title={t.title}
            meta={t.meta}
            cta="View Details"
            priority={i < 3}
            ariaLabel={`View ${t.title}`}
            wishlistId={t.id}
          />
        ))}
      </div>
    </>
  );
}
