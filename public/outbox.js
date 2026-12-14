// Keep pending work separate on shared devices. A detached queue stays on disk.
// Run once at startup before a new login can overwrite the old cache.
// Never assign unidentified answers to the next person signing in.
export function migrateLegacy(storage, cachedId) {
  const legacy = storage.get('eb.outbox', []);
  if (!legacy.length) return;
  const key = 'eb.outbox.' + (cachedId || 'unassigned');
  const items = storage.get(key, []);
  const known = new Set(items.map(op => op.k));
  items.push(...legacy.filter(op => !known.has(op.k)));
  if (storage.set(key, items)) storage.del('eb.outbox');
}

export function createOutbox({ storage, submit, onState, onChange, online, uuid }) {
  let active = null;
  const pending = () => active?.items.length || 0;
  function detach(remove = false) {
    const old = active;
    active = null;
    if (old && remove) storage.del(old.key);
    if (old) for (const resolve of old.waiters.values()) resolve(null);
  }
  function attach(id) {
    if (active?.id === id) return;
    detach();
    if (!id) return;
    const key = 'eb.outbox.' + id;
    const items = storage.get(key, []);
    active = { id, key, items, waiters: new Map(), running: null };
  }
  async function drain(q) {
    await null;
    while (active === q && q.items.length && online()) {
      const op = q.items[0];
      let result;
      try { result = await submit(op, q.id); }
      catch { return; }
      if (active !== q) return;
      const { error, data } = result;
      const status = result.status || error?.status;
      // Only discard definite invalid requests. Keep unknown, auth, throttle
      // and server failures for the next reconnect or scheduled retry.
      if (error && (![400, 404, 422].includes(status) ||
          /fetch|network|timeout|temporar/i.test(error.message))) return;
      q.items.shift();
      storage.set(q.key, q.items);
      if (error) console.warn('Invalid submission', op.t, status);
      else if (data?.state) onState(data.state);
      q.waiters.get(op.k)?.(error ? null : data);
    }
  }
  function flush() {
    const q = active;
    if (!q) return Promise.resolve();
    if (!q.running) q.running = drain(q).finally(() => {
      q.running = null;
      if (active === q) onChange();
    });
    return q.running;
  }
  function send(t, a, ms = 6000) {
    const q = active;
    if (!q) return Promise.resolve(null);
    const k = uuid();
    q.items.push({ t, a, k });
    storage.set(q.key, q.items);
    return new Promise(resolve => {
      const timer = setTimeout(() => done(null), ms);
      function done(value) {
        clearTimeout(timer);
        q.waiters.delete(k);
        resolve(value);
      }
      q.waiters.set(k, done);
      flush();
    });
  }
  return { attach, detach, pending, flush, send };
}
