import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./focus.css";
export const metadata: Metadata = {
  title: "After Hours — A little space to focus",
  description: "Settle into a cinematic focus room. Set one intention, mix your ambience, and make a little progress tonight.",
};
export const viewport: Viewport = { themeColor: "#10191c" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
