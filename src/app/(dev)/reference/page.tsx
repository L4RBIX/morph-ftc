import type { Metadata } from "next";
import { Reference } from "@/components/sites/iyo/Reference";

export const metadata: Metadata = { title: "Layout study", robots: { index: false } };

export default function Page() {
  return <Reference />;
}
