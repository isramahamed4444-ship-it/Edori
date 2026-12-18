import localFont from "next/font/local";
import { GeistPixelSquare } from "geist/font/pixel";

const geist = localFont({
  src: "../../styles/fonts/Geist-Variable.woff2",
  variable: "--font-geist",
  display: "swap",
  weight: "100 900",
});

const geistMono = localFont({
  src: "../../styles/fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  display: "swap",
  weight: "100 900",
});

interface FontDef {
  variable: string;
  className?: string;
  style?: { fontFamily: string };
}

const createFallbackFont = (variable: string, fontFamily: string): FontDef => ({
  variable,
  className: variable.replace(/^--/, ""),
  style: { fontFamily },
});

export const fontRegistry = {
  geist: {
    label: "Geist",
    font: geist,
  },
  inter: {
    label: "Inter",
    font: createFallbackFont("--font-inter", "'Inter', var(--font-geist), -apple-system, BlinkMacSystemFont, sans-serif"),
  },
  notoSans: {
    label: "Noto Sans",
    font: createFallbackFont("--font-noto-sans", "'Noto Sans', var(--font-geist), sans-serif"),
  },
  nunitoSans: {
    label: "Nunito Sans",
    font: createFallbackFont("--font-nunito-sans", "'Nunito Sans', var(--font-geist), sans-serif"),
  },
  figtree: {
    label: "Figtree",
    font: createFallbackFont("--font-figtree", "Figtree, var(--font-geist), sans-serif"),
  },
  roboto: {
    label: "Roboto",
    font: createFallbackFont("--font-roboto", "Roboto, var(--font-geist), sans-serif"),
  },
  raleway: {
    label: "Raleway",
    font: createFallbackFont("--font-raleway", "Raleway, var(--font-geist), sans-serif"),
  },
  dmSans: {
    label: "DM Sans",
    font: createFallbackFont("--font-dm-sans", "'DM Sans', var(--font-geist), sans-serif"),
  },
  publicSans: {
    label: "Public Sans",
    font: createFallbackFont("--font-public-sans", "'Public Sans', var(--font-geist), sans-serif"),
  },
  outfit: {
    label: "Outfit",
    font: createFallbackFont("--font-outfit", "Outfit, var(--font-geist), sans-serif"),
  },
  geistMono: {
    label: "Geist Mono",
    font: geistMono,
  },
  geistPixelSquare: {
    label: "Geist Pixel Square",
    font: GeistPixelSquare,
  },
  jetBrainsMono: {
    label: "JetBrains Mono",
    font: createFallbackFont("--font-jetbrains-mono", "'JetBrains Mono', var(--font-geist-mono), monospace"),
  },
  notoSerif: {
    label: "Noto Serif",
    font: createFallbackFont("--font-noto-serif", "'Noto Serif', serif"),
  },
  robotoSlab: {
    label: "Roboto Slab",
    font: createFallbackFont("--font-roboto-slab", "'Roboto Slab', serif"),
  },
  merriweather: {
    label: "Merriweather",
    font: createFallbackFont("--font-merriweather", "Merriweather, serif"),
  },
  lora: {
    label: "Lora",
    font: createFallbackFont("--font-lora", "Lora, serif"),
  },
  playfairDisplay: {
    label: "Playfair Display",
    font: createFallbackFont("--font-playfair-display", "'Playfair Display', Georgia, serif"),
  },
} as const;

export type FontKey = keyof typeof fontRegistry;

export const fontKeys = Object.keys(fontRegistry) as FontKey[];

export const fontVars = Object.values(fontRegistry)
  .map(({ font }) => font.variable)
  .join(" ");

export const fontOptions = fontKeys.map((key) => ({
  key,
  label: fontRegistry[key].label,
}));
