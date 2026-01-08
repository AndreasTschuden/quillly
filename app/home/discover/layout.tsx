import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Discover",
  description: "Discover Blog Posts",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
   
   return (
    <>
        {children}
    </>
  );
}
