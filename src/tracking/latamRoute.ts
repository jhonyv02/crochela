// Only explicit legacy Spanish LATAM campaign links are migrated; Brazil is untouched.
export function legacyLatamDestination(pathname: string, search: string, hash = ''): string | null {
  if (!/^\/quiz\/?$/.test(pathname)) return null;
  const params = new URLSearchParams(search);
  if (params.get('lang')?.toLowerCase() !== 'es' || params.get('region')?.toLowerCase() !== 'latam') return null;
  return '/quiz-latam' + search + hash;
}
