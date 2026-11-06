import "@fontsource-variable/jost";
import "flag-icons/css/flag-icons.min.css";
import "./globals.css";
import SmoothScroll from "./SmoothScroll";
import ScrollReveal from "./ScrollReveal";

export const metadata = {
  title: "Casagrand | South India's Leading Real Estate Developer",
  description:
    "Browse luxury apartments, villas, and plots in Chennai, Bangalore, Coimbatore, and Dubai. Casagrand - Building aspirations.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll />
        <ScrollReveal />
        {children}
      </body>
    </html>
  );
}
