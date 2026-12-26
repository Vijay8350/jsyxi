import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteAssistant } from "@/components/marketing/site-assistant";
import { WhatsAppFloat } from "@/components/marketing/whatsapp-float";
import { GoogleTag } from "@/components/analytics/google-tag";
import { ContactClickTracker } from "@/components/analytics/contact-click-tracker";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marketing-shell flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[60] -translate-y-[200%] rounded-full bg-brand-300 px-4 py-2 text-sm font-semibold text-night-950 shadow-none transition-transform focus:translate-y-0 focus:shadow-xl focus-visible:rounded-full! focus-visible:outline-white!"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <WhatsAppFloat />
      <SiteAssistant />
      <GoogleTag />
      <ContactClickTracker />
    </div>
  );
}
