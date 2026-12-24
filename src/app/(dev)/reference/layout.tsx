import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SmoothScroll } from "@/components/kit/SmoothScroll";
import { mono, sans } from "../../fonts";
import "../../globals.css";

/** Development only: the layout study and the model viewer that renders posters. */
export default function Layout({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
