import test from 'node:test';
import assert from 'node:assert/strict';
import { readMentorStream } from '../public/mentor-stream.js';

function stream(text) {
  return new ReadableStream({ start(controller) {
    for (const byte of new TextEncoder().encode(text)) controller.enqueue(Uint8Array.of(byte));
    controller.close();
  } });
}
for (const nl of ['\n', '\r\n']) {
  test('mentor preserves split Malayalam text and metadata with ' + JSON.stringify(nl), async () => {
    const events = [['meta', { lang: 'ml-IN' }], ['delta', { t: 'മഴ' }], ['delta', { t: '!' }], ['done', {}]];
    const text = events.map(([name, data]) => 'event: ' + name + nl + 'data: ' + JSON.stringify(data)).join(nl + nl);
    const seen = [];
    const answer = await readMentorStream(stream(text), {
      onMeta: m => seen.push(m.lang), onDelta: (_, full) => seen.push(full)
    });
    assert.deepEqual(seen, ['ml-IN', 'മഴ', 'മഴ!']);
    assert.equal(answer, 'മഴ!');
  });
}
test('mentor reports errors and incomplete replies', async () => {
  await assert.rejects(readMentorStream(stream('event: error\ndata: {"error":"busy"}\n\n')), /busy/);
  await assert.rejects(readMentorStream(stream('event: delta\ndata: {"t":"part"}\n\n')), /interrupted/);
  await assert.rejects(readMentorStream(null), /no response/);
});
