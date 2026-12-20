// Only an opaque Vexa token may be added. Never replace the checkout or
// any existing campaign/affiliate parameter, even if the SDK returns it.
const tokenPattern = /^vxt_[0-9a-f]{24}$/;
const tokenKeys = ['sck', 'xcod'] as const;

export function isHotmartCheckout(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.origin === 'https://pay.hotmart.com' && !url.username && !url.password &&
      /^\/[A-Z]\d+[A-Z]\/?$/.test(url.pathname) && !url.hash;
  } catch { return false; }
}

export function safeVexaCheckoutUrl(original: string, candidate: string): string {
  if (!isHotmartCheckout(original) || !isHotmartCheckout(candidate)) return original;
  try {
    const before = new URL(original);
    const after = new URL(candidate);
    if (before.origin !== after.origin || before.pathname !== after.pathname) return original;
    const expected = new URL(original);
    for (const key of tokenKeys) {
      if (before.searchParams.has(key)) continue;
      const values = after.searchParams.getAll(key);
      if (values.length === 1 && tokenPattern.test(values[0])) expected.searchParams.append(key, values[0]);
    }
    // Reject any other changes (including duplicated or replaced parameters).
    const sorted = (url: URL) => JSON.stringify([...url.searchParams].sort(([a], [b]) => a.localeCompare(b)));
    return sorted(after) === sorted(expected) ? expected.href : original;
  } catch { return original; }
}
