"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import HeartGlyph from "./HeartGlyph";
import { toggleWishlistId, useWishlistIds } from "@/lib/wishlistStore";
import { WISHLIST_MAX } from "@/lib/wishlist";
import { ROUTES } from "@/lib/routes";

/**
 * The heart. `tile` sits over a listing photo; `page` is the full-width
 * button under the enquiry button on a product page.
 *
 * The saved state appears only after the page has loaded in the browser — the
 * server cannot know what this visitor saved — so every heart renders empty
 * first and fills in a moment later. It is a single outline-to-filled change on
 * the icon, never a different product or price.
 */
export default function WishlistButton({
  id,
  title,
  variant = "tile",
}: {
  id: string;
  title: string;
  variant?: "tile" | "page";
}) {
  const saved = useWishlistIds().includes(id);
  const [full, setFull] = useState(false);

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    // A tile's heart sits over a link; tapping it must not open the piece.
    e.preventDefault();
    e.stopPropagation();
    setFull(!toggleWishlistId(id));
  };

  const fullNote = `Your wishlist holds up to ${WISHLIST_MAX} pieces. Remove one to add this.`;

  if (variant === "tile") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${title} from your wishlist` : `Save ${title} to your wishlist`}
        title={full ? fullNote : undefined}
        className={`absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-fg/[0.14] bg-bg backdrop-blur-md transition-colors hover:border-accent supports-[backdrop-filter]:bg-bg/72 ${
          saved ? "text-accent" : "text-fg hover:text-accent"
        }`}
      >
        <HeartGlyph filled={saved} />
      </button>
    );
  }

  return (
    <div className="mt-3 flex flex-col gap-2">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        className={`inline-flex items-center justify-center gap-3 border px-8 py-3.5 text-[11px] tracking-[0.16em] uppercase transition-colors ${
          saved
            ? "border-accent text-accent"
            : "border-fg/[0.18] text-fg hover:border-accent hover:text-accent"
        }`}
      >
        <HeartGlyph filled={saved} />
        {saved ? "Saved to your wishlist" : "Save to wishlist"}
      </button>
      {saved ? (
        <Link
          href={ROUTES.wishlist}
          className="text-center text-[11px] tracking-[0.14em] uppercase text-dim transition-colors hover:text-accent"
        >
          View and share your wishlist →
        </Link>
      ) : null}
      {full ? (
        <p role="status" className="text-center text-[12px] text-dim">
          {fullNote}
        </p>
      ) : null}
    </div>
  );
}
