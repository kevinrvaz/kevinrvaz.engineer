import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const bootstrap = readFileSync(new URL('../index.html', import.meta.url), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
function setup() {
  const document = new EventTarget();
  const timers = new Map();
  let nextTimer = 0;
  let reloads = 0;
  const element = () => {
    const el = new EventTarget();
    const attributes = new Map();
    const classes = new Set();
    return Object.assign(el, {
      attributes, classes, hidden: true, childElementCount: 0,
      classList: { add: name => classes.add(name), remove: name => classes.delete(name) },
      setAttribute: (name, value) => attributes.set(name, value),
      removeAttribute: name => attributes.delete(name),
      contains: other => other === elements['loader-continue'],
      focus() { document.activeElement = el; },
      remove() { el.removed = true; },
    });
  };
  const elements = Object.fromEntries(['app', 'site-loader', 'loader-continue', 'loader-status'].map(id => [id, element()]));
  for (const name of ['data-loading', 'inert', 'aria-hidden']) elements.app.setAttribute(name, 'true');
  document.body = element();
  document.body.classList.add('site-loading');
  document.getElementById = id => elements[id];
  runInNewContext(bootstrap, { document, location: { reload() { reloads++; } },
    setTimeout(fn, delay) { const id = ++nextTimer; timers.set(id, { fn, delay }); return id; },
    clearTimeout: id => timers.delete(id),
  });
  return { document, elements, timers, reloads: () => reloads,
    mount() { elements.app.childElementCount = 1; document.dispatchEvent(new Event('portfolio:mounted')); },
    timeout() { [...timers.values()].find(timer => timer.delay === 15000).fn(); },
  };
}
function assertRevealed({ document, elements }) {
  assert.equal(elements.app.attributes.size, 0);
  assert.equal(document.body.classes.has('site-loading'), false);
  assert.equal(elements['site-loader'].classes.has('leaving'), true);
}

test('site stays concealed until readiness, then unlocks content and scrolling', () => {
  const state = setup();
  state.mount();
  assert.equal(state.elements.app.attributes.has('inert'), true);
  assert.equal(state.elements['loader-continue'].hidden, false);
  state.document.dispatchEvent(new Event('portfolio:ready'));
  assertRevealed(state);
  assert.equal([...state.timers.values()].some(timer => timer.delay === 15000), false);
});

test('enter site reveals immediately and transfers keyboard focus', () => {
  const state = setup();
  state.mount();
  state.document.activeElement = state.elements['loader-continue'];
  state.elements['loader-continue'].dispatchEvent(new Event('click'));
  assertRevealed(state);
  assert.equal(state.document.activeElement, state.elements.app);
});

test('slow assets cannot block an already mounted site indefinitely', () => {
  const state = setup();
  state.mount();
  state.timeout();
  assertRevealed(state);
});

test('missing application bundle shows retry instead of revealing an empty page', () => {
  const state = setup();
  state.timeout();
  assert.equal(state.elements.app.attributes.has('inert'), true);
  assert.equal(state.elements['loader-continue'].textContent, 'Retry');
  state.elements['loader-continue'].dispatchEvent(new Event('click'));
  assert.equal(state.reloads(), 1);
  state.mount();
  assert.equal(state.elements['loader-continue'].textContent, 'Enter site');
  state.document.dispatchEvent(new Event('portfolio:ready'));
  assertRevealed(state);
});
