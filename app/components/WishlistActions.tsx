"use client";

import { useState } from "react";
import {
  buildShareMessage,
  buildSharedWishlistUrl,
  buildWishlistEnquiryMessage,
  type WishlistItem,
} from "@/lib/wishlist";
import { buildGeneralWhatsAppUrl, buildWhatsAppShareUrl } from "@/lib/whatsapp";
import { addWishlistIds } from "@/lib/wishlistStore";

const PRIMARY =
  "inline-flex items-center justify-center gap-3 bg-accent px-6 py-3.5 text-[11px] font-medium tracking-[0.16em] uppercase text-bg transition hover:brightness-110";
const SECONDARY =
  "inline-flex items-center justify-center gap-3 border border-accent px-6 py-3.5 text-[11px] tracking-[0.16em] uppercase text-accent transition hover:bg-accent hover:text-bg";

/**
 * What can be done with a list.
 *
 * `mine` — the visitor's own: send it to friends, ask the shop, copy the link.
 * `shared` — a list someone sent: ask the shop, keep a copy, pass the link on.
 *
 * Every message is built from the pieces as they were just loaded, so it can
 * only ever name what is listed today.
 */
export default function WishlistActions({
  items,
  mode,
}: {
  items: WishlistItem[];
  mode: "mine" | "shared";
}) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const [saved, setSaved] = useState<number | null>(null);
  if (!items.length) return null;

  const link = buildSharedWishlistUrl(items.map((i) => i.id));
  const shareHref = buildWhatsAppShareUrl(buildShareMessage(items));
  const askHref = buildGeneralWhatsAppUrl(buildWishlistEnquiryMessage(items));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  };

  const keep = () => setSaved(addWishlistIds(items.map((i) => i.id)));

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3 max-md:flex-col">
        {mode === "mine" ? (
          <a href={shareHref} target="_blank" rel="noopener noreferrer" className={PRIMARY}>
            Share on WhatsApp
          </a>
        ) : null}
        <a
          href={askHref}
          target="_blank"
          rel="noopener noreferrer"
          className={mode === "mine" ? SECONDARY : PRIMARY}
        >
          Ask Alpoe about these
        </a>
        {mode === "shared" ? (
          <button type="button" onClick={keep} className={SECONDARY}>
            Save these to my wishlist
          </button>
        ) : null}
        <button type="button" onClick={copy} className={SECONDARY}>
          {copied === "yes" ? "Link copied" : "Copy link"}
        </button>
      </div>
      <div role="status" className="text-[12px] text-dim">
        {copied === "failed" ? (
          <>
            Copy this link: <span className="select-all break-all text-fg">{link}</span>
          </>
        ) : null}
        {saved !== null
          ? saved
            ? `Saved what fits — ${saved} ${saved === 1 ? "piece" : "pieces"} did not, as your wishlist is full.`
            : "Saved to your wishlist."
          : null}
      </div>
    </div>
  );
}
