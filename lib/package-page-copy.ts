import copy from "@/content/pending-package-copy.json";

export type DealSeasonKey =
  | "january"
  | "february"
  | "easter"
  | "ramadan"
  | "september"
  | "october"
  | "november"
  | "december";

export function seasonPageDescription(season: DealSeasonKey): string {
  return copy.seasonIntros[season];
}

export function starPageDescription(stars: 3 | 4 | 5): string {
  return (copy.starIntros as Record<string, string>)[String(stars)]!;
}

const SEASON_EYEBROWS: Record<DealSeasonKey, string> = {
  january: "Mild Winter Season",
  february: "Mild Winter Season",
  easter: "School Holiday Season",
  ramadan: "Blessed Month",
  september: "Post-Summer Value",
  october: "Comfortable Autumn",
  november: "Pleasant Season",
  december: "Winter Holiday Season",
};

export function seasonPageEyebrow(season: DealSeasonKey): string {
  return SEASON_EYEBROWS[season];
}

export function starPageEyebrow(stars: 3 | 4 | 5): string {
  return `${stars}★ Economy & Comfort`;
}
