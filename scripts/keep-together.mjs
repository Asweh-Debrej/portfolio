/**
 * Names, dates and measures that a line break must not pull apart, for the text of the
 * MDX files. The files themselves keep ordinary spaces.
 */
const MONTHS =
  "January|February|March|April|May|June|July|August|September|October|November|December";
const TOGETHER = [
  /West Java|CMMI 2\.0|ISO\/IEC 33020|Dr\. Yani Widyani|Wira Utama|Bloons TD 6|Hades II|Ninja Kiwi/g,
  new RegExp(`\\b\\d{1,2} (?:${MONTHS})\\b`, "g"),
  new RegExp(`\\b(?:${MONTHS}) \\d{4}\\b`, "g"),
  /\d (?:kg|km|km\/h|ms|mm|tonnes|percent|million|minutes|hours)\b/g,
  /\b(?:\d+|level) (?:to|out of) \d+\b/g,
];

export const together = (text) =>
  TOGETHER.reduce((t, r) => t.replace(r, (m) => m.replaceAll(" ", "\u00a0")), text);

const walk = (node) => {
  if (node.type === "text") node.value = together(node.value);
  node.children?.forEach(walk);
};
export default function remarkKeepTogether() {
  return walk;
}
