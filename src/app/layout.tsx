import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PocketLedger",
  description: "A clearer way to organise your money.",
  applicationName: "PocketLedger",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "PocketLedger" },
  manifest: "/manifest.webmanifest"
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, themeColor: "#172b52"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
