import assert from 'node:assert/strict';
import { test } from 'node:test';
import { twitterReader } from '../lib/twitter-reader';

test('both reads pair the new key with the new origin and encode handles', async (t) => {
  const read = twitterReader({ BLIPBIRD_API_KEY: ' new ', TWITTER_API_KEY: 'old' });
  assert.ok(read);
  const paths: string[] = [];
  t.mock.method(globalThis, 'fetch', async (url: URL, init: RequestInit) => {
    assert.equal(url.origin, 'https://api.blipbird.com');
    assert.equal(url.searchParams.get('userName'), 'demo&extra=1');
    assert.equal(url.searchParams.size, 1);
    assert.equal(new Headers(init.headers).get('x-api-key'), 'new');
    assert.equal(init.redirect, 'error');
    paths.push(url.pathname);
    return Response.json({ status: 'success' });
  });
  await read('info', 'Demo&extra=1');
  await read('last_tweets', 'Demo&extra=1');
  assert.deepEqual(paths, ['/twitter/user/info', '/twitter/user/last_tweets']);
});

test('the old key never leaves its host and failures are returned once', async (t) => {
  assert.equal(twitterReader({}), null);
  const read = twitterReader({ BLIPBIRD_API_KEY: ' ', TWITTER_API_KEY: 'old' });
  assert.ok(read);
  const request = t.mock.method(globalThis, 'fetch', async (url: URL, init: RequestInit) => {
    assert.equal(url.hostname, 'api.twitterapi.io');
    assert.equal(new Headers(init.headers).get('x-api-key'), 'old');
    return new Response(null, { status: 410 });
  });
  assert.equal((await read('last_tweets', 'demo')).status, 410);
  assert.equal(request.mock.callCount(), 1);
});
