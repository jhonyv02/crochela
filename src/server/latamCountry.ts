import { createRequire } from 'node:module';
import { isIP } from 'node:net';
import { open } from 'maxmind';

// DB-IP Lite data, CC BY 4.0. Attribution is shown in the quiz when used.
// No external IP-geolocation request, no storage of raw addresses by this lookup.
const require = createRequire(import.meta.url);
type Lookup = { country_code?: string };
let reader: ReturnType<typeof open> | undefined;

function countryCode(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) && !['XX', 'ZZ', 'EU', 'AP', 'AA', 'OO', 'T1'].includes(code) ? code : null;
}

export async function detectLatamCountry(proxyCountry: unknown, clientIp: string | undefined): Promise<{ country: string | null; source: 'header' | 'dbip' | null }> {
  const fromHeader = countryCode(proxyCountry);
  if (fromHeader) return { country: fromHeader, source: 'header' };
  if (!clientIp || !isIP(clientIp)) return { country: null, source: null };
  try {
    // Lazy initialization keeps unrelated requests and the first quiz screen fast.
    // Use req.ip from Express' configured trust proxy, not raw forwarded headers.
    reader ??= open(require.resolve('@ip-location-db/dbip-country-mmdb/dbip-country.mmdb'));
    const lookup = (await reader).get(clientIp) as Lookup | null;
    const country = countryCode(lookup?.country_code);
    return country ? { country, source: 'dbip' } : { country: null, source: null };
  } catch {
    reader = undefined;
    return { country: null, source: null };
  }
}
