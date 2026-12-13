import type { Metadata } from "next";
import "@niloodev/frog-ui/fonts.css";

import "@/core/assets/global.css";
import { GlobalProviders } from "@/core/providers";

export const metadata: Metadata = {
  title: "Vee",
  description: "Local library and journal for media and games.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="frog-root h-full">
      <body className="flex h-full flex-col overflow-hidden">
        <GlobalProviders>{children}</GlobalProviders>
      </body>
    </html>
  );
}
