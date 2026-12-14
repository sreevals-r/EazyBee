"""Round-trip the real offline queue across two disposable student accounts."""
import asyncio
import secrets
import shutil
from playwright.async_api import async_playwright


async def main():
    url = 'http://localhost:8765/'
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=shutil.which('google-chrome'))
        context = await browser.new_context(viewport={'width': 390, 'height': 844})
        page = await context.new_page()
        accounts = []
        try:
            await page.goto(url)
            await page.wait_for_selector('.welcome')

            async def signup():
                password = secrets.token_urlsafe(24)
                code = await page.evaluate("""async password => {
                  const api = await import('./cloud.js');
                  const profile = await api.studentSignup({name: 'SyncTest', password});
                  return profile.student_code;
                }""", password)
                accounts.append([code, password])
                return accounts[-1]

            first = await signup()
            await context.set_offline(True)
            queued = await page.evaluate("""async () => {
              const c = await import('./cloud.js');
              const sid = c.uuid();
              for (const item_id of ['c1s1.q0', 'c1s1.q1', 'c1s1.q2']) {
                void c.submitAttempts([{session_id:sid, session_kind:'practice',
                  item_id, mode:'practice', response:{choice:0}}]);
              }
              void c.finishSession(sid, 'practice', null);
              await c.flush();
              return c.pending();
            }""")
            assert queued == 4, queued
            print('Three answers and one session queued offline')
            # Keep the browser offline until the app has detached the queue.
            await page.evaluate("async () => { const c=await import('./cloud.js'); await c.logout(); }")
            assert await page.evaluate("import('./cloud.js').then(async c => !(await c.sb.auth.getSession()).data.session)")
            await context.set_offline(False)
            await page.reload()
            await page.wait_for_selector('.welcome')
            await signup()
            check = """async () => {
              const c = await import('./cloud.js');
              await c.flush();
              const a = await c.sb.from('attempts').select('id');
              const s = await c.sb.from('sessions').select('finished_at');
              if (a.error || s.error) throw Error('Failed to read sandbox progress');
              return [c.pending(), a.data.length, s.data.filter(x => x.finished_at).length];
            }"""
            other = await page.evaluate(check)
            assert other == [0, 0, 0], other
            print('Second student received no work from the first account')
            await page.evaluate("""async ([id, password]) => {
              const c=await import('./cloud.js');
              await c.logout();
              await c.studentLogin(id, password);
            }""", first)
            for _ in range(2):
                synced = await page.evaluate(check)
                assert synced == [0, 3, 1], synced
            print('Original student recovered three answers and one session without duplicates')
        finally:
            await context.set_offline(False)
            failed = 0
            for account in accounts:
                try:
                    await page.evaluate("""async ([id, password]) => {
                      const c = await import('./cloud.js');
                      await c.logout();
                      await c.studentLogin(id, password);
                      if (c.me.student?.student_code !== id) throw Error('Unexpected test identity');
                      await c.deleteAccount();
                    }""", account)
                except Exception:
                    failed += 1
            await browser.close()
            if failed:
                raise RuntimeError(f'Could not remove {failed} temporary account(s)')
            print(f'Removed {len(accounts)} temporary accounts')


if __name__ == '__main__':
    asyncio.run(main())
