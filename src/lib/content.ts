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

export function youtubeIdOf(value: string | null | undefined): string | undefined {
  const id = value?.trim();
  return id ? id : undefined;
}

type BlogPostLike = {
  id: string;
  data: {
    pubDate: Date;
    updatedDate?: Date;
    youtubeId?: string | null;
  };
};

export function compareBlogPosts(a: BlogPostLike, b: BlogPostLike): number {
  const pubDiff = b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
  if (pubDiff !== 0) return pubDiff;

  const aUpdated = (a.data.updatedDate ?? a.data.pubDate).valueOf();
  const bUpdated = (b.data.updatedDate ?? b.data.pubDate).valueOf();
  const updatedDiff = bUpdated - aUpdated;
  if (updatedDiff !== 0) return updatedDiff;

  return a.id.localeCompare(b.id);
}

export function sortBlogPosts<T extends BlogPostLike>(posts: T[]): T[] {
  return [...posts].sort(compareBlogPosts);
}

export function latestYoutubePost<T extends BlogPostLike>(posts: T[]): T | undefined {
  return sortBlogPosts(posts).find((post) => youtubeIdOf(post.data.youtubeId));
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
