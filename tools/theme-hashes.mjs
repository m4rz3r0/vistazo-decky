// Steam used long hashes, then switched to eleven characters and a trailing
// dash (sometimes prefixed with an underscore to form a valid CSS name).
const isHash = (s) => /^_?[\w-]{11}-$/.test(s) ||
  (s.length >= 16 && /[a-z]/.test(s) && /[A-Z]/.test(s) && /\d/.test(s));

export function hashesIn(selector) {
  return [...selector.matchAll(/\.([\w-]+)|\[class\*=["']([\w-]+)["']\]/g)]
    .map((m) => m[1] ?? m[2]).filter(isHash);
}

// Only report a selector when all its alternatives are broken. Be conservative
// with complex conditions: a missing class inside :not() is not required.
export function missingHashes(selector, gone) {
  const missing = new Set();
  const check = (s) => hashesIn(s).filter((h) => gone.has(h));
  let prev;
  do {
    prev = selector;
    selector = selector.replace(/:(not|is|where|has)\(([^()]*)\)/g, (_, kind, body) => {
      if (kind === "not") return "";
      const alternatives = body.split(",").map(check);
      return alternatives.every((a) => a.length) ? alternatives.flat().map((h) => "." + h).join("") : "";
    });
  } while (prev !== selector);
  for (const hash of check(selector)) missing.add(hash);
  return [...missing];
}
