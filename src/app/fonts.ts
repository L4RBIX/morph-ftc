import { Geologica, Martian_Mono } from "next/font/google";

/** Both families carry the full Kazakh Cyrillic set. */
export const sans = Geologica({ subsets: ["latin", "cyrillic", "cyrillic-ext"], axes: ["SHRP"], variable: "--font-sans", display: "swap" });
export const mono = Martian_Mono({ subsets: ["latin", "cyrillic", "cyrillic-ext"], axes: ["wdth"], variable: "--font-mono", display: "swap", preload: false });
