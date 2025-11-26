// app/layout.tsx
import type { Metadata } from "next";
import { Playfair_Display, Roboto} from "next/font/google";
import "./globals.css";

const fontBody = Roboto({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const fontHeading = Playfair_Display({
  weight: ["400","700"],
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Resume Builder",
  description: "Create beautiful resumes",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fontBody.variable} ${fontHeading.variable}`}>
      <body>
        {children}  
      </body>
    </html>
  );
}
