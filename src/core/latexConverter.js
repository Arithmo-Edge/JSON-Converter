export function convertPlainToLatex(plainStr) {
  if (!plainStr) return "";
  let tex = plainStr.trim();

  // Convert fractions like (a)/(b) -> \frac{a}{b}
  tex = tex.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, "\\frac{$1}{$2}");

  // Convert square roots like sqrt(x) -> \sqrt{x}
  tex = tex.replace(/sqrt\(([^()]+)\)/gi, "\\sqrt{$1}");

  // Convert multi-character exponents like 2^12 or x^(n+1) -> 2^{12} or x^{n+1}
  tex = tex.replace(/\^\(([^()]+)\)/g, "^{$1}");
  tex = tex.replace(/\^([a-zA-Z0-9\-+]{2,})/g, "^{$1}");

  // Convert relational operators <=, >=, !=
  tex = tex.replace(/<=/g, "\\le ");
  tex = tex.replace(/>=/g, "\\ge ");
  tex = tex.replace(/!=/g, "\\ne ");

  // Clean double spaces
  tex = tex.replace(/\s+/g, " ").trim();

  // Wrap in $ ... $ if not already wrapped
  if (!tex.startsWith("$") && !tex.endsWith("$")) {
    tex = `$${tex}$`;
  }
  return tex;
}

export function cleanStatementText(rawText) {
  if (!rawText) return "";
  return rawText
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeFilenamePart(str) {
  if (!str) return "Custom";
  const cleaned = str
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_\-]/g, "")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned || "Custom";
}
