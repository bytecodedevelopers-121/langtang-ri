import { Fraunces, Inter, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";

/** Body copy. */
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

/** Section headings and light card titles. */
export const fraunces = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-fraunces" });

/** Prices and blog titles. */
export const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", preload: false });

/** Buttons. */
export const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", preload: false });
