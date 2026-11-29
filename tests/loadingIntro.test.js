import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const bootstrap = readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];

function setup({ reducedMotion = false } = {}) {
  const document = new EventTarget();
  const window = new EventTarget();
  window.matchMedia = () => ({ matches: reducedMotion });
  const timers = new Map();
  let now = 0;
  let nextTimer = 0;
  const element = () => {
    const el = new EventTarget();
    const attributes = new Map();
    const classes = new Set();
    return Object.assign(el, {
      attributes, classes, hidden: true,
      classList: { add: name => classes.add(name) },
      setAttribute: (name, value) => attributes.set(name, value),
      focus() { document.activeElement = el; },
      remove() { el.removed = true; },
    });
  };
  const elements = Object.fromEntries(['app', 'site-loader', 'loader-continue', 'link'].map(id => [id, element()]));
  elements['site-loader'].contains = node => node === elements['loader-continue'];
  elements.app.contains = node => node === elements.link || node === elements.app;
  document.body = element();
  document.getElementById = id => elements[id];
  runInNewContext(bootstrap, {
    document, window, performance: { now: () => now },
    setTimeout(fn, delay) { const id = ++nextTimer; timers.set(id, { fn, at: now + delay }); return id; },
    clearTimeout: id => timers.delete(id),
  });
  return {
    document, window, elements,
    advance(ms) {
      const end = now + ms;
      while (true) {
        const next = [...timers.entries()].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > end) break;
        now = next[1].at;
        timers.delete(next[0]);
        next[1].fn();
      }
      now = end;
    },
    assetsReady() { document.dispatchEvent(new Event('portfolio:assets-ready')); },
  };
}

function assertContentAccessible({ document, elements }) {
  assert.equal(elements.app.attributes.has('inert'), false);
  assert.equal(elements.app.attributes.has('aria-hidden'), false);
  assert.equal(elements.app.attributes.has('data-loading'), false);
  assert.equal(document.body.classes.size, 0);
}

test('the circuit intro starts before hydration without hiding the portfolio HTML', () => {
  const state = setup();
  assert.equal(state.elements['site-loader'].hidden, false);
  state.advance(1000);
  assert.equal(state.elements['site-loader'].removed, undefined);
  assertContentAccessible(state);
  state.assetsReady();
  state.advance(250);
  assert.equal(state.elements['site-loader'].removed, true);
  assertContentAccessible(state);
});

test('cached assets still allow a brief intro, then dismiss it', () => {
  const state = setup();
  state.assetsReady();
  state.advance(600);
  assert.equal(state.elements['site-loader'].classes.has('leaving'), false);
  state.advance(400);
  assert.equal(state.elements['site-loader'].removed, true);
});

test('missing application code or stalled assets cannot leave the intro stuck', () => {
  const state = setup();
  state.advance(4999);
  assert.equal(state.elements['site-loader'].classes.has('leaving'), false);
  state.advance(251);
  assert.equal(state.elements['site-loader'].removed, true);
  assertContentAccessible(state);
  state.assetsReady();
  state.advance(10000);
  assert.equal(state.elements['site-loader'].removed, true);
});

test('Enter site works before hydration and returns focus to the portfolio', () => {
  const state = setup();
  state.document.activeElement = state.elements['loader-continue'];
  state.elements['loader-continue'].dispatchEvent(new Event('click'));
  assert.equal(state.document.activeElement, state.elements.app);
  state.advance(250);
  assert.equal(state.elements['site-loader'].removed, true);
  assertContentAccessible(state);
});

test('Escape and focusing a portfolio link dismiss the intro', () => {
  for (const type of ['keydown', 'focusin']) {
    const state = setup();
    const event = new Event(type);
    if (type === 'keydown') Object.defineProperty(event, 'key', { value: 'Escape' });
    else Object.defineProperty(event, 'target', { value: state.elements.link });
    state.document.dispatchEvent(event);
    state.advance(250);
    assert.equal(state.elements['site-loader'].removed, true, type);
  }
});

test('returning through the back-forward cache dismisses an interrupted intro', () => {
  const state = setup();
  const event = new Event('pageshow');
  Object.defineProperty(event, 'persisted', { value: true });
  state.window.dispatchEvent(event);
  state.advance(250);
  assert.equal(state.elements['site-loader'].removed, true);
});

test('reduced motion avoids an artificial minimum wait or fade', () => {
  const state = setup({ reducedMotion: true });
  state.assetsReady();
  state.advance(0);
  assert.equal(state.elements['site-loader'].removed, true);
});
