import test from 'node:test';
import assert from 'node:assert/strict';
import { createOutbox, migrateLegacy } from '../public/outbox.js';

function setup() {
  const disk = new Map(), calls = [], states = [];
  const storage = {
    get: (k, fallback) => structuredClone(disk.get(k) ?? fallback),
    set(k, value) { disk.set(k, structuredClone(value)); return true; },
    del: k => disk.delete(k)
  };
  const env = {
    storage, online: () => true, uuid: () => crypto.randomUUID(),
    onState: state => states.push(state), onChange() {},
    async submit(op, id) { calls.push([id, op.a]); return { data: { state: id } }; }
  };
  return { disk, calls, states, env };
}

test('offline work survives sign-out and reload, only for its owner', async () => {
  const { env, calls } = setup();
  const q = createOutbox({ ...env, online: () => false });
  q.attach('a');
  const saved = q.send('attempts', 'answer');
  await q.flush();
  q.detach();
  assert.equal(await saved, null);
  const next = createOutbox(env);
  next.attach('b');
  await next.flush();
  assert.equal(next.pending(), 0);
  next.attach('a');
  await next.flush();
  assert.deepEqual(calls, [['a', 'answer']]);
  assert.equal(next.pending(), 0);
});

test('a response arriving after logout cannot change the next student', async () => {
  const { env, states } = setup();
  let finish;
  const q = createOutbox({ ...env, submit: () => new Promise(resolve => { finish = resolve; }) });
  q.attach('a');
  const sent = q.send('attempts', 'one');
  const running = q.flush();
  await Promise.resolve();
  q.attach('b');
  finish({ data: { state: 'a' } });
  await running;
  assert.equal(await sent, null);
  assert.deepEqual(states, []);
  q.attach('a');
  assert.equal(q.pending(), 1);
  q.detach(true);
  q.attach('a');
  assert.equal(q.pending(), 0);
});

test('legacy data migrates once, only with a matching cached student', async () => {
  const { env, disk, calls } = setup();
  disk.set('eb.outbox', [{ t: 'finish', k: 'legacy', a: 'session' }]);
  const q = createOutbox(env);
  migrateLegacy(env.storage, 'a');
  q.attach('b');
  assert.equal(q.pending(), 0);
  q.attach('a');
  assert.ok(!disk.has('eb.outbox'));
  await q.flush();
  assert.deepEqual(calls, [['a', 'session']]);
});

for (const status of [0, 401, 408, 429, 500, 503]) {
  test('retry in order after status ' + status, async () => {
    const { env, calls } = setup();
    let retry = false;
    const q = createOutbox({ ...env, submit: (...args) => retry ? env.submit(...args) :
      { status, error: { message: 'Unavailable' } } });
    q.attach('a');
    const answer = q.send('attempts', 'first');
    const session = q.send('finish', 'second');
    await q.flush();
    assert.equal(q.pending(), 2);
    retry = true;
    await Promise.all([q.flush(), q.flush(), answer, session]);
    assert.deepEqual(calls, [['a', 'first'], ['a', 'second']]);
    assert.equal(q.pending(), 0);
  });
}

test('unidentified legacy work is never assigned to a later login', () => {
  const { env, disk } = setup();
  disk.set('eb.outbox', [{ k: 'old' }]);
  migrateLegacy(env.storage, null);
  migrateLegacy(env.storage, 'a');
  const q = createOutbox(env);
  q.attach('a');
  assert.equal(q.pending(), 0);
  assert.equal(disk.get('eb.outbox.unassigned').length, 1);
});
