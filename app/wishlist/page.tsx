import type { Metadata } from "next";
import SiteHeader from "../components/SiteHeader";
import Footer from "../components/Footer";
import WhatsAppButton from "../components/WhatsAppButton";
import BrandHero from "../components/BrandHero";
import WishlistView from "../components/WishlistView";
import { pageMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/routes";

/**
 * The visitor's own wishlist. A static page: the list lives in their browser
 * and the pieces are loaded fresh once it opens (see WishlistView). Noindex —
 * it is empty to a crawler and personal to everyone else.
 */
export const metadata: Metadata = pageMetadata({
  title: "Your Wishlist",
  description:
    "The watches and jewellery you have saved at Alpoe London. Send the list to friends on WhatsApp, or ask us about every piece at once.",
  path: ROUTES.wishlist,
  noindex: true,
});

export default function WishlistPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <BrandHero
          title="Your wishlist"
          copy="Send it to friends on WhatsApp — they open the same pieces, no account needed. Or ask us about every piece in one message."
        />
        <section className="px-[52px] pb-24 max-md:px-6">
          <WishlistView />
        </section>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
