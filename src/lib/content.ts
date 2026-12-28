import site from "../data/site.json";
import links from "../data/links.json";
import gear from "../data/gear.json";
import consulting from "../data/consulting.json";

export { site, links, gear, consulting };

export const themes = [
  { id: "bourbon-purple", label: "Bourbon" },
  { id: "midnight-blue", label: "Midnight" },
  { id: "obsidian-amber", label: "Amber" },
] as const;

export type ThemeId = (typeof themes)[number]["id"];

export const displayModes = [
  { id: "dark", label: "Dark" },
  { id: "dim", label: "Dim" },
  { id: "light", label: "Light" },
] as const;

export type DisplayModeId = (typeof displayModes)[number]["id"];

export const defaultDisplayMode: DisplayModeId = "dim";

export function isThemeId(value: string): value is ThemeId {
  return themes.some((theme) => theme.id === value);
}

export function isDisplayModeId(value: string): value is DisplayModeId {
  return displayModes.some((mode) => mode.id === value);
}

export function readingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function activeGearMarket() {
  return (
    gear.markets.find((market) => market.id === gear.activeMarket) ?? gear.markets[0]
  );
}

type GearProduct = {
  url: string;
  paid?: boolean;
  availability?: string;
  storyUrl?: string;
};

export function gearProductStoryUrl(product: GearProduct): string | undefined {
  const storyUrl = product.storyUrl?.trim();
  return storyUrl || undefined;
}

export function isPaidGearProduct(product: GearProduct): boolean {
  if (typeof product.paid === "boolean") return product.paid;
  return /amazon\./i.test(product.url);
}

export function isInternalGearUrl(url: string): boolean {
  return url.startsWith("/");
}

export function gearProductCtaLabel(product: GearProduct): string {
  if (!isPaidGearProduct(product)) return "Read the story";
  return product.availability === "unavailable" ? "Check Amazon AU listing" : "View on Amazon AU";
}
