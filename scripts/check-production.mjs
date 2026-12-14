import { pathToFileURL } from 'node:url';

export async function checkProduction(env, request = fetch) {
  const { SUPABASE_PROJECT_REF: ref, SANDBOX_REF: sandbox, SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = env;
  const valid = value => /^[a-z0-9]{20}$/.test(value || '');
  if (!valid(ref) || !valid(sandbox) || ref === sandbox || url !== 'https://' + ref + '.supabase.co')
    throw Error('Configure a distinct production project and matching URL.');
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key || ''))
    throw Error('Provide a production publishable key.');
  const response = await request(url + '/auth/v1/settings', {
    headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw Error('Cannot verify production Auth settings.');
  const settings = await response.json();
  if (settings.mailer_autoconfirm !== false || settings.external?.email !== true)
    throw Error('Enable email authentication and require email confirmation for production.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await checkProduction(process.env);
