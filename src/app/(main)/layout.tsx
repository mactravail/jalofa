import { CartProvider } from "@/components/cart/cart-context";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { MainChrome } from "@/components/main-chrome";
import { SiteBottomNav } from "@/components/site-bottom-nav";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { HomeFooter } from "@/components/moov-home/home-footer";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <MainChrome
        header={<SiteHeader />}
        footer={<SiteFooter />}
        homeFooter={<HomeFooter />}
        bottomNav={<SiteBottomNav />}
      >
        {children}
      </MainChrome>
      <CartDrawer />
    </CartProvider>
  );
}
