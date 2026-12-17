"use client";

import Link from "next/link";
import HeartGlyph from "./HeartGlyph";
import { useWishlistIds } from "@/lib/wishlistStore";
import { ROUTES } from "@/lib/routes";

/** The header's way to the wishlist, with a count once anything is saved. */
export default function WishlistLink() {
  const count = useWishlistIds().length;
  return (
    <Link
      href={ROUTES.wishlist}
      aria-label={count ? `Wishlist, ${count} ${count === 1 ? "piece" : "pieces"}` : "Wishlist"}
      className="relative flex h-10 w-10 items-center justify-center text-fg transition-colors hover:text-accent"
    >
      <HeartGlyph filled={count > 0} className="h-[22px] w-[22px]" />
      {count ? (
        <span
          aria-hidden="true"
          className="absolute right-0 top-0 min-w-[18px] rounded-full bg-accent px-1 text-center text-[10px] leading-[18px] text-bg"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}
