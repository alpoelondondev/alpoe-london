import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";
import Footer from "../../components/Footer";
import WhatsAppButton from "../../components/WhatsAppButton";
import BrandHero from "../../components/BrandHero";
import ProductTile, { TILE_GRID_CLASS } from "../../components/ProductTile";
import WishlistActions from "../../components/WishlistActions";
import { getWishlistItems } from "@/lib/wishlistProducts";
import { pageMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/routes";

/**
 * The page a shared wishlist link opens: /wishlist/shared?i=id1,id2.
 *
 * Rendered per request from the ids in the link, so the pieces are always the
 * catalogue as it is now, the page works before any script loads, and WhatsApp's
 * link preview gets a real title and the first piece's photograph. No account,
 * no database: the link is the list.
 *
 * Noindex — every list is its own URL and every piece already has a page.
 */

type SearchParams = { [k: string]: string | string[] | undefined };

function pieces(n: number) {
  return `${n} ${n === 1 ? "piece" : "pieces"}`;
}

export async function generateMetadata(props: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const { items } = await getWishlistItems((await props.searchParams).i);
  return pageMetadata({
    title: items.length
      ? `A wishlist of ${pieces(items.length)} from Alpoe London`
      : "A wishlist from Alpoe London",
    absoluteTitle: true,
    description: items.length
      ? `${items
          .slice(0, 3)
          .map((i) => i.title)
          .join(", ")}${items.length > 3 ? " and more" : ""}. Chosen from Alpoe London, Hatton Garden.`
      : "Watches and jewellery chosen from Alpoe London, Hatton Garden.",
    path: ROUTES.wishlistShared,
    image: items.find((i) => i.image)?.image,
    noindex: true,
  });
}

export default async function SharedWishlistPage(props: {
  searchParams: Promise<SearchParams>;
}) {
  const { items, missing } = await getWishlistItems((await props.searchParams).i);

  return (
    <>
      <SiteHeader />
      <main>
        <BrandHero
          title="A wishlist shared with you"
          copy={
            items.length
              ? `${pieces(items.length)} chosen from our Hatton Garden collection. Ask us about any of them on WhatsApp, or tap a heart to start a wishlist of your own.`
              : undefined
          }
        />
        <section className="px-[52px] pb-24 max-md:px-6">
          {missing.length ? (
            <p role="status" className="mb-8 text-[13px] text-dim">
              {missing.length === 1
                ? "One piece on this list is no longer listed."
                : `${missing.length} pieces on this list are no longer listed.`}
            </p>
          ) : null}
          {items.length ? (
            <>
              <div className="mb-10">
                <WishlistActions items={items} mode="shared" />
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
          ) : (
            <div className="py-16 text-center border border-fg/[0.10]">
              <p className="font-serif text-2xl">
                {missing.length
                  ? "The pieces on this list are no longer listed"
                  : "This wishlist link is empty"}
              </p>
              <p className="t-copy mx-auto mt-3 max-w-md">
                Browse what we have in stock now, or ask us on WhatsApp for something similar.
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
          )}
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
