import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBackgroundMusic } from '../src/lib/backgroundMusic.js';

class FakeAudio extends EventTarget {
  paused = true;
  ended = false;
  plays = 0;
  pauses = 0;
  released = false;
  play() {
    this.plays++;
    this.paused = false;
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  }
  pause() {
    this.pauses++;
    this.paused = true;
    this.dispatchEvent(new Event('pause'));
  }
  removeAttribute(name) { assert.equal(name, 'src'); this.released = true; }
  load() {}
}
const settle = () => new Promise(resolve => setImmediate(resolve));

test('first interaction starts once; mute cannot trigger another autoplay', async () => {
  const audio = new FakeAudio();
  const eventTarget = new EventTarget();
  const states = [];
  const player = createBackgroundMusic('', state => states.push(state), { audio, eventTarget });
  eventTarget.dispatchEvent(new Event('touchstart'));
  eventTarget.dispatchEvent(new Event('click'));
  await settle();
  assert.equal(audio.plays, 1);
  player.toggle();
  eventTarget.dispatchEvent(new Event('click'));
  assert.equal(audio.paused, true);
  assert.equal(states.at(-1), false);
  assert.equal(audio.plays, 1);
  player.toggle();
  await settle();
  assert.equal(audio.plays, 2);
  assert.equal(states.at(-1), true);
  player.dispose();
});

test('mute cancels a pending play request', async () => {
  const audio = new FakeAudio();
  let resolve;
  audio.play = () => { audio.plays++; return new Promise(r => { resolve = r; }); };
  const states = [];
  const player = createBackgroundMusic('', state => states.push(state), { audio, eventTarget: new EventTarget() });
  player.toggle();
  player.toggle();
  resolve();
  await settle();
  assert.equal(audio.paused, true);
  assert.equal(audio.plays, 1);
  assert.equal(states.at(-1), false);
  player.dispose();
});

test('rejected playback stays off and can be retried', async () => {
  const audio = new FakeAudio();
  audio.play = () => Promise.reject(new Error('Autoplay blocked'));
  const states = [];
  const player = createBackgroundMusic('', state => states.push(state), { audio, eventTarget: new EventTarget() });
  player.toggle();
  await settle();
  assert.equal(states.at(-1), false);
  audio.play = FakeAudio.prototype.play;
  player.toggle();
  await settle();
  assert.equal(states.at(-1), true);
  player.dispose();
});

test('unmount stops the old track and removes its interaction listeners', async () => {
  const eventTarget = new EventTarget();
  const first = new FakeAudio();
  const oldPlayer = createBackgroundMusic('', () => {}, { audio: first, eventTarget });
  oldPlayer.toggle();
  await settle();
  oldPlayer.dispose();
  const second = new FakeAudio();
  const newPlayer = createBackgroundMusic('', () => {}, { audio: second, eventTarget });
  eventTarget.dispatchEvent(new Event('click'));
  await settle();
  assert.equal(first.paused, true);
  assert.equal(first.released, true);
  assert.equal(first.plays, 1);
  assert.equal(second.plays, 1);
  newPlayer.dispose();
});

test('music control interaction does not also start automatic playback', () => {
  const audio = new FakeAudio();
  const eventTarget = new EventTarget();
  const player = createBackgroundMusic('', () => {}, { audio, eventTarget });
  const event = new Event('touchstart');
  Object.defineProperty(event, 'target', { value: { closest: () => true } });
  eventTarget.dispatchEvent(event);
  assert.equal(audio.plays, 0);
  player.toggle();
  assert.equal(audio.plays, 1);
  player.dispose();
});
