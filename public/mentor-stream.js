// Read one complete server-sent event at a time, including split UTF-8 characters.
export async function readMentorStream(body, { onMeta, onDelta } = {}) {
  if (!body) throw new Error('The mentor returned no response.');
  const reader = body.getReader(), decoder = new TextDecoder();
  let buffer = '', full = '', completed = false;
  function consume(block) {
    const event = block.match(/^event: *(\w+)/m)?.[1];
    const data = [...block.matchAll(/^data: ?(.*)$/gm)].map(m => m[1]).join('\n');
    if (!event || !data) return;
    const value = JSON.parse(data);
    if (event === 'error') throw new Error(value.error);
    if (event === 'meta') onMeta?.(value);
    if (event === 'delta') {
      full += value.t;
      onDelta?.(value.t, full);
    }
    if (event === 'done') {
      full = value.text || full;
      completed = true;
    }
  }
  try {
    while (!completed) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop();
      for (const block of blocks) consume(block);
      if (done) {
        if (buffer.trim()) consume(buffer);
        if (!completed) throw new Error('The mentor reply was interrupted. Please try again.');
      }
    }
    return full;
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
