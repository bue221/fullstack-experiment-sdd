import { Inter, Roboto } from "next/font/google";

export const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    display: "swap",
});

export const roboto = Roboto({
    weight: ["300", "400", "500", "700"],
    variable: "--font-roboto",
    subsets: ["latin"],
    display: "swap",
});