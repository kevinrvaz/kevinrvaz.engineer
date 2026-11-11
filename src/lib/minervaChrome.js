import { buildSystemPrompt } from './minervaContext.js';

export function getMinervaBackend(nav) {
  const ua = nav.userAgent;
  // All iOS browsers use WebKit; avoid the large downloaded model there.
  if (/iPhone|iPad|iPod/.test(ua) ||
      (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1) ||
      (/Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua))) return 'disabled';
  const brands = nav.userAgentData?.brands;
  const chrome = brands
    ? brands.some(({ brand }) => brand === 'Google Chrome')
    : /Chrome\//.test(ua) && !/Edg|OPR|SamsungBrowser/.test(ua) && !nav.brave;
  return chrome ? 'chrome' : 'download';
}

// Match the worker message interface while keeping Chrome's window-only API on
// the main thread. Clone the empty session per request to avoid duplicate history.
export function createChromeBackend(api, emit, getContext) {
  let session;
  let active;
  let disposed = false;
  const controller = new AbortController();
  const options = {
    expectedInputs: [{ type: 'text', languages: ['en'] }],
    expectedOutputs: [{ type: 'text', languages: ['en'] }],
  };
  const send = (data) => { if (!disposed) emit({ data }); };
  return {
    async postMessage({ type, messages }) {
      try {
        if (type === 'load') {
          if (!api || await api.availability(options) === 'unavailable') {
            throw new Error("The AI model isn't available on this device. Basic portfolio answers are still available.");
          }
          send({ type: 'status', status: 'Loading neural network...' });
          const created = await api.create({
            ...options,
            signal: controller.signal,
            initialPrompts: [buildSystemPrompt(getContext())],
            monitor(monitor) {
              monitor.addEventListener('downloadprogress', ({ loaded }) => {
                send({ type: 'download_progress', progress: Math.round(loaded * 100), chrome: true });
              });
            },
          });
          if (disposed) { created.destroy(); return; }
          session = created;
          send({ type: 'loaded', backend: 'chrome' });
        } else if (type === 'generate') {
          active = await session.clone();
          let response = '';
          try {
            for await (const token of active.promptStreaming(messages, { signal: controller.signal })) {
              response += token;
              send({ type: 'token', token });
            }
            send({ type: 'complete', response });
          } finally {
            active?.destroy();
            active = null;
          }
        } else if (type === 'unload') {
          session?.destroy();
          session = null;
          send({ type: 'unloaded' });
        }
      } catch (error) {
        send({ type: 'error', error: error.message });
      }
    },
    terminate() {
      disposed = true;
      controller.abort();
      active?.destroy();
      session?.destroy();
    },
  };
}
