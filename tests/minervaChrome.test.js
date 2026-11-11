import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getMinervaBackend, createChromeBackend } from '../src/lib/minervaChrome.js';

test('routes Chrome, other browsers, Safari and iOS', () => {
  for (const [userAgent, expected] of [
    ['Mozilla Chrome/148.0 Safari/537.36', 'chrome'],
    ['Mozilla Chrome/148.0 Safari/537.36 Edg/148.0', 'download'],
    ['Mozilla Firefox/145.0', 'download'],
    ['Mozilla Version/18.0 Safari/605.1', 'disabled'],
    ['Mozilla iPhone CriOS/148.0 Safari/605.1', 'disabled'],
  ]) assert.equal(getMinervaBackend({ userAgent }), expected);
  assert.equal(getMinervaBackend({ userAgent: 'Chrome/148 Safari', userAgentData: { brands: [{ brand: 'Microsoft Edge' }] } }), 'download');
});

test('Chrome reports progress, streams replies and clones clean context per turn', async () => {
  const events = [];
  const prompts = [];
  let destroyed = 0;
  let options;
  const backend = createChromeBackend({
    availability: async () => 'downloadable',
    async create(config) {
      options = config;
      config.monitor({ addEventListener(name, callback) {
        assert.equal(name, 'downloadprogress');
        callback({ loaded: 0.5 });
      } });
      return {
        destroy() { destroyed++; },
        async clone() {
          return {
            async *promptStreaming(messages) {
              prompts.push(messages);
              yield 'Hoo! ';
              yield 'Hello.';
            },
            destroy() { destroyed++; },
          };
        },
      };
    },
  }, ({ data }) => events.push(data), () => ({ about: 'Kevin builds robots.' }));
  await backend.postMessage({ type: 'load' });
  assert.match(options.initialPrompts[0].content, /Kevin builds robots/);
  assert.equal(events.find(e => e.type === 'download_progress').progress, 50);
  assert.ok(events.some(e => e.type === 'loaded'));
  const history = [{ role: 'user', content: 'Hello' }];
  await backend.postMessage({ type: 'generate', messages: history });
  await backend.postMessage({ type: 'generate', messages: history });
  assert.deepEqual(prompts, [history, history]);
  assert.equal(events.find(e => e.type === 'complete').response, 'Hoo! Hello.');
  assert.equal(destroyed, 2);
  await backend.postMessage({ type: 'unload' });
  assert.equal(destroyed, 3);
  assert.equal(events.at(-1).type, 'unloaded');
  backend.terminate();
});

test('missing or unavailable Chrome API reports fallback without creating a model', async () => {
  for (const api of [undefined, { availability: async () => 'unavailable', create() { assert.fail(); } }]) {
    const events = [];
    const backend = createChromeBackend(api, ({ data }) => events.push(data), () => ({}));
    await backend.postMessage({ type: 'load' });
    assert.equal(events[0].type, 'error');
    assert.match(events[0].error, /Basic portfolio answers/);
    backend.terminate();
  }
});

test('unmount during model creation destroys late session and suppresses events', async () => {
  let resolveCreate;
  let destroyed = false;
  const events = [];
  const backend = createChromeBackend({
    availability: async () => 'available',
    create: () => new Promise(resolve => { resolveCreate = resolve; }),
  }, ({ data }) => events.push(data), () => ({}));
  const pending = backend.postMessage({ type: 'load' });
  await new Promise(resolve => setImmediate(resolve));
  backend.terminate();
  resolveCreate({ destroy() { destroyed = true; } });
  await pending;
  assert.equal(destroyed, true);
  assert.ok(!events.some(e => e.type === 'loaded'));
});
