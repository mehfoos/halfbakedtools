// The tool registry: every tools/<slug>/tool.json (folders starting with "_" are templates).
export type ToolPage = { page: string; label: string; nav?: boolean };
export type Tool = {
  slug: string; name: string; summary: string; topic: string;
  /** Short line for the home-page card (the summary is for the meta description and methods pages). */
  tagline: string;
  /** Position within its topic on the home page (lower first); ties go A to Z. */
  order?: number;
  status: "alpha" | "beta" | "stable"; added: string; pages: ToolPage[];
  /** Offer all the tool's pages as one HTML file, linked in the footer (offline-copy.mjs). For tools made of ordinary pages. */
  offline?: boolean;
};

const found = import.meta.glob<Tool>("../../../tools/*/tool.json", { eager: true, import: "default" });

export const TOOLS: Tool[] = Object.entries(found)
  .filter(([path]) => !path.split("/").at(-2)!.startsWith("_"))
  .map(([, t]) => t)
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name));

/** Topics in the order the home page lists them: science and engineering first. Topics not listed here follow, A to Z. */
export const TOPIC_ORDER = ["Science and engineering", "Health", "Documents"];

export function orderedTopics(tools: Tool[] = TOOLS): string[] {
  const rank = (t: string) => (TOPIC_ORDER.includes(t) ? TOPIC_ORDER.indexOf(t) : TOPIC_ORDER.length);
  return [...new Set(tools.map((t) => t.topic))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

export const toolBySlug = (slug: string) => {
  const t = TOOLS.find((x) => x.slug === slug);
  if (!t) throw new Error(`Unknown tool: ${slug}`);
  return t;
};

export const pageHref = (base: string, t: Tool, page: string) =>
  `${base}tools/${t.slug}/${page === "index" ? "" : page + "/"}`;

/** The one definition of the status labels: shown on every tool, and explained on the About page. Each tool's
 * label is set only in its tool.json. */
export const STATUS: Record<Tool["status"], { label: string; meaning: string }> = {
  alpha: { label: "Early version", meaning: "still being built or changing often; some results or data not yet checked." },
  beta: { label: "Beta", meaning: "the main features are in place and change less often; data and results checked, with the gaps that remain listed on its methods page." },
  stable: { label: "Stable", meaning: "checked, with no known gaps left open; expected to change little." },
};

export const STATUS_LABEL = Object.fromEntries(
  Object.entries(STATUS).map(([k, v]) => [k, v.label]),
) as Record<Tool["status"], string>;
