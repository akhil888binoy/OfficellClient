// Sends one request at a time per key. Clicks made meanwhile only change what is
// wanted; after the request returns, the latest choice is sent if it still differs.
// ponytail: callbacks come from the first click, so a component remounted mid-request
// is not told about a failure. Move pending state into a store if that matters.
const pending = new Map<string, { wanted: unknown }>();

export async function latestSync<T>(
  key: string,
  confirmed: T,
  wanted: T,
  send: (wanted: T, confirmed: T) => Promise<T>,
  done: (confirmed: T, error?: unknown) => void,
): Promise<void> {
  const running = pending.get(key);
  if (running) {
    running.wanted = wanted;
    return;
  }
  const entry: { wanted: unknown } = { wanted };
  pending.set(key, entry);
  let sent: T;
  try {
    // Repeat only after a new click, so an unexpected server reply cannot loop forever.
    do {
      sent = entry.wanted as T;
      if (sent === confirmed) break;
      confirmed = await send(sent, confirmed);
    } while (entry.wanted !== sent);
    pending.delete(key);
    done(confirmed);
  } catch (error) {
    pending.delete(key);
    done(confirmed, error);
  }
}
