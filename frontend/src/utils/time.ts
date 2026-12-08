/**
 * Shared time & formatting utilities.
 * Replaces 8+ duplicate timeAgo implementations across components.
 */

const relativeTime = {
  en: new Intl.RelativeTimeFormat("en", { style: "short", numeric: "auto" }),
  zh: new Intl.RelativeTimeFormat("zh-CN", { style: "short", numeric: "auto" }),
};
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

export function formatTokenEstimate(count: number) {
  return count > 0 ? `~${compact.format(count)}` : "—";
}

export function timeAgo(dateStr: string | null, lang: "en" | "zh" = "en"): string {
  const minutes = dateStr ? Math.floor((Date.now() - Date.parse(dateStr)) / 60000) : NaN;
  if (!Number.isFinite(minutes)) return lang === "zh" ? "未知" : "Unknown";
  if (minutes < 1) return lang === "zh" ? "刚刚" : "Just now";
  const fmt = relativeTime[lang];
  if (minutes < 60) return fmt.format(-minutes, "minute");
  if (minutes < 1440) return fmt.format(-Math.floor(minutes / 60), "hour");
  const days = Math.floor(minutes / 1440);
  if (days < 30) return fmt.format(-days, "day");
  if (days < 365) return fmt.format(-Math.floor(days / 30), "month");
  return fmt.format(-Math.floor(days / 365), "year");
}

export function formatStars(stars: number): string {
  if (stars >= 1000) return `${(stars / 1000).toFixed(1)}k`;
  return stars.toLocaleString();
}

/** Check if a skill was first indexed within `days` days */
export function isNew(firstSeen: string | null, days = 7): boolean {
  if (!firstSeen) return false;
  return Date.now() - new Date(firstSeen).getTime() < days * 24 * 60 * 60 * 1000;
}
