// Server-side only. Each secret is bound to exactly one origin.
export function twitterReader(env: Record<string, string | undefined> = process.env) {
  const blipbirdKey = env.BLIPBIRD_API_KEY?.trim();
  const apiKey = blipbirdKey || env.TWITTER_API_KEY?.trim();
  if (!apiKey) return null;
  const origin = blipbirdKey ? 'https://api.blipbird.com' : 'https://api.twitterapi.io';

  return (resource: 'info' | 'last_tweets', username: string) => {
    const url = new URL(`/twitter/user/${resource}`, origin);
    url.searchParams.set('userName', username.toLowerCase());
    return fetch(url, {
      headers: { 'X-API-Key': apiKey },
      redirect: 'error',
    });
  };
}
