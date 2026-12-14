// Exercise the deployed function without billing the provider or logging credentials.
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';

const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: pub, SUPABASE_SECRET_KEY: key } = process.env;
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const client = createClient(url, pub, options);
const admin = createClient(url, key, options);
async function request(route, token) {
  return fetch(url + '/functions/v1/ai/' + route, {
    method: 'POST', headers: { apikey: pub, 'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: JSON.stringify(route === 'resolve' ? { concept: 'c4s3.like' } : {}),
    signal: AbortSignal.timeout(30000)
  });
}
const anon = await request('chat');
assert.equal(anon.status, 401, 'Expected a sign-in requirement');
console.log('Anonymous calls rejected');
const { data, error } = await client.auth.signUp({
  email: 'bee-check-' + randomUUID() + '@example.com', password: randomUUID()
});
if (error || !data.session) throw new Error('Test signup failed: ' + (error?.code || 'session missing'));
try {
  const { error: err } = await client.rpc('ensure_student', { p_profile: { name: 'Sandbox' } });
  assert.ifError(err);
  const token = data.session.access_token;
  const resolve = await request('resolve', token);
  assert.equal(resolve.status, 200, 'Signed-in student request failed with HTTP ' + resolve.status);
  assert.equal((await resolve.json()).resolved, 0);
  console.log('Authenticated mentor request accepted');
  const result = await request('chat', token);
  const message = (await result.json()).error;
  const ready = result.status === 400 && message === 'empty question';
  if (!ready && !(result.status === 503 && message === 'AI is not configured on the server')) {
    throw new Error('Unexpected chat status ' + result.status);
  }
  console.log(ready ? 'Provider configured' : '::warning::SARVAM_API_KEY missing in Supabase Edge Function Secrets');
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'ready=' + ready + '\n');
} finally {
  const { error: cleanup } = await admin.auth.admin.deleteUser(data.user.id);
  assert.ifError(cleanup);
  console.log('Temporary account removed');
}
