import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";
export const metadata = {
  title: "Velora Estates — Lake Como, Italy",
  description:
    "Explore villas and apartments on Lake Como, tour a lakeside home and plan a private viewing. An illustrative property collection.",
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
