import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

/** Shared chrome for the exploratory pages (homepage and article). */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  // A single root element so Next.js's scroll-on-navigation has one target
  // (several siblings made it scroll to the wrong place).
  return (
    <div>
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
