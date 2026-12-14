import test from 'node:test';
import assert from 'node:assert/strict';
import { checkProduction } from '../scripts/check-production.mjs';

const env = {
  SANDBOX_REF: 'a'.repeat(20), SUPABASE_PROJECT_REF: 'b'.repeat(20),
  SUPABASE_URL: 'https://' + 'b'.repeat(20) + '.supabase.co',
  SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test'
};
test('reject sandbox, mismatched URLs and private keys before sending requests', async () => {
  for (const change of [{ SANDBOX_REF: env.SUPABASE_PROJECT_REF }, { SANDBOX_REF: '' },
    { SUPABASE_URL: 'https://example.org' }, { SUPABASE_PUBLISHABLE_KEY: 'private' }])
    await assert.rejects(checkProduction({ ...env, ...change }, () => assert.fail()), /production/);
});
test('require confirmed email and readable production Auth settings', async () => {
  const good = { mailer_autoconfirm: false, external: { email: true } };
  for (const config of [{}, { ...good, mailer_autoconfirm: true }, { ...good, external: {} }])
    await assert.rejects(checkProduction(env, () => Response.json(config)), /email/);
  await assert.rejects(checkProduction(env, () => new Response('', { status: 401 })), /Cannot verify/);
  await checkProduction(env, () => Response.json(good));
});
