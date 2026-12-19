import type { Metadata } from "next";
import "@repo/ui/globals.css";

export const metadata: Metadata = { title: "Job application tracker" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground">{children}</body>
    </html>
  );
}
