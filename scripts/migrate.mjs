// Applies new SQL files in supabase/migrations (in name order) that are not yet in public.eb_migrations.
// Needs SUPABASE_ACCESS_TOKEN (Management API) and SUPABASE_PROJECT_REF. Use --dry-run to list only.
import fs from 'node:fs';
import path from 'node:path';
const ref = process.env.SUPABASE_PROJECT_REF, tok = process.env.SUPABASE_ACCESS_TOKEN, dry = process.argv.includes('--dry-run');
if (!ref || !tok) { console.error('SUPABASE_PROJECT_REF and SUPABASE_ACCESS_TOKEN are required'); process.exit(2); }
async function sql(query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: 'POST', headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${r.status} ${JSON.stringify(j).slice(0, 400)}`);
  return j;
}
const dir = path.resolve('supabase/migrations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort();
// The historical migration that introduces the log runs tenth. Bootstrap it
// before recording migration one, and never mistake an API error for a fresh DB.
const [state] = await sql("select to_regclass('public.eb_migrations') is not null as ready");
if (typeof state?.ready !== 'boolean') throw new Error('Could not verify migration history');
if (!state.ready && !dry) {
  await sql(`begin;
    create table if not exists public.eb_migrations (name text primary key, applied_at timestamptz not null default now());
    alter table public.eb_migrations enable row level security;
    revoke all on public.eb_migrations from anon, authenticated;
    commit;`);
}
const done = new Set(state.ready ? (await sql('select name from public.eb_migrations')).map(r => r.name) : []);
const todo = files.filter(f => !done.has(f));
console.log(`${files.length} migrations, ${todo.length} to apply${dry ? ' (dry run)' : ''}`);
for (const f of todo) {
  console.log('→', f); if (dry) continue;
  const body = fs.readFileSync(path.join(dir, f), 'utf8');
  await sql(`begin;
${body}
insert into public.eb_migrations (name) values ('${f.replace(/'/g, "''")}') on conflict do nothing;
commit;`);
}
