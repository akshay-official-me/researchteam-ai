const STOP = new Set("a an the and or but of to in on for with by from at as is are was were be been it its this that these those which who whom than then so if not no can could should would will may might has have had do does did into over under about also more most less such their there they them we our you your i he she his her per via vs".split(" "));

export function tokens(s: string): string[] {
  return (s.toLowerCase().match(/[a-z0-9][a-z0-9.%$'-]*/g) ?? [])
    .map((w) => w.replace(/^[.'-]+|[.'-]+$/g, "").replace(/'s$/, ""))
    .filter((w) => w.length > 1 && !STOP.has(w));
}
export function stem(w: string): string {
  return w.length > 5 ? w.replace(/(ing|ed|es|s|ly)$/, "") : w.replace(/s$/, "");
}
export const contentSet = (s: string) => new Set(tokens(s).map(stem));

export function sentences(text: string): string[] {
  return text
    .replace(/\n{2,}/g, "\n")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])|\n+/)
    .map((s) => s.replace(/^[-*#>\s]+/, "").trim())
    .filter((s) => s.length >= 25);
}

/** Numbers as normalised strings (commas removed), e.g. "35%" -> "35", "$1,200" -> "1200". */
export function numbers(s: string): string[] {
  return (s.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, "").replace(/\.0+$/, ""));
}
