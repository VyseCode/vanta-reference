import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vanta Reference | Security operations",
  description:
    "An illustrative, local-only security and compliance operations workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
