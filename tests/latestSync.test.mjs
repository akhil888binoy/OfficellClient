// Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { latestSync } from '../src/utils/latestSync.ts';

const server = () => {
  const calls = [];
  const send = wanted => new Promise((resolve, reject) => calls.push({ wanted, ok: () => resolve(wanted), fail: () => reject(new Error('offline')) }));
  return { calls, send };
};
const tick = () => new Promise(resolve => setImmediate(resolve));

test('rapid clicks send only the first and the latest, never overlapping', async () => {
  const { calls, send } = server();
  const done = [];
  const click = value => latestSync('a', 'off', value, send, v => done.push(v));
  click('on'); click('off'); click('on'); click('off');
  assert.equal(calls.length, 1);
  calls[0].ok(); await tick();
  assert.deepEqual(calls.map(c => c.wanted), ['on', 'off']);
  calls[1].ok(); await tick();
  assert.deepEqual(done, ['off']);
});

test('clicking back to the sent value sends nothing more', async () => {
  const { calls, send } = server();
  const click = value => latestSync('b', 'off', value, send, () => {});
  click('on'); click('off'); click('on');
  calls[0].ok(); await tick();
  assert.equal(calls.length, 1);
});

test('failure reports the last confirmed value and frees the key', async () => {
  const { calls, send } = server();
  const done = [];
  const click = value => latestSync('c', 'off', value, send, (v, e) => done.push([v, Boolean(e)]));
  click('on'); click('off');
  calls[0].ok(); await tick();
  calls[1].fail(); await tick();
  assert.deepEqual(done, [['on', true]]);
  latestSync('c', 'on', 'off', send, () => {});
  assert.equal(calls.length, 3);
});

test('an unexpected server reply does not loop', async () => {
  let count = 0;
  await latestSync('d', 'off', 'on', async () => { count++; return 'off'; }, () => {});
  assert.equal(count, 1);
});
