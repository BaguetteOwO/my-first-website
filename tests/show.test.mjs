// The logic behind the show: which scene is on, what a wheel gesture means, and when the show plays by itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDirector } from '../js/director.js';
import { createWheelGate, room } from '../js/input.js';
import { createShowtime } from '../js/showtime.js';

const tick = () => new Promise((r) => setImmediate(r));
function rig(count = 4) {
  const changes = [], arrivals = [], rushes = [];
  let finish = null;
  const director = createDirector(count, {
    change: (a, b) => new Promise((resolve) => { changes.push([a, b]); finish = resolve; }),
    hurry: (on) => rushes.push(on),
    onChange: (n) => arrivals.push(n),
  });
  return { director, changes, arrivals, rushes, finish: async () => { finish(); await tick(); } };
}

test('one scene change at a time, and only the latest request is remembered', async () => {
  const { director, changes, arrivals, finish } = rig();
  director.goTo(1);
  director.goTo(3);
  director.goTo(2);
  assert.deepEqual(changes, [[0, 1]]);
  await finish();
  assert.deepEqual(changes, [[0, 1], [1, 2]]);
  await finish();
  assert.deepEqual(arrivals, [1, 2]);
  assert.equal(director.at, 2);
  assert.equal(director.moving, false);
});

test('a change nobody wants any more is hurried, and the next one starts at normal speed', async () => {
  const { director, rushes, finish } = rig();
  director.goTo(1);
  director.goTo(1);                                             // the same scene again: no reason to hurry
  assert.deepEqual(rushes, []);
  director.goTo(3);
  assert.deepEqual(rushes, [true]);
  await finish();
  assert.deepEqual(rushes, [true, false]);
});

test('"next" during a change means the scene after the one that is coming', async () => {
  const { director, changes, finish } = rig();
  director.next();
  director.next();
  director.next();
  await finish();
  await finish();
  assert.deepEqual(changes, [[0, 1], [1, 2]]);
});

test('the show has a beginning and an end', async () => {
  const { director, changes } = rig(2);
  director.back();
  director.goTo(7);
  director.goTo(0);
  assert.deepEqual(changes, []);
});

test('one wheel gesture changes one scene, however long the trackpad keeps sending', () => {
  const gate = createWheelGate();
  const results = [10, 20, 30, 120, 90, 40, 10, 5].map((delta, i) => gate.feed(delta, i * 16));
  assert.deepEqual(results.filter(Boolean), [1]);
  assert.equal(gate.feed(-100, 1000), -1);                      // a new gesture after a pause
});

const decide = (gate, steps, from = 0) => steps.filter((delta, i) => gate.feed(delta, from + i * 16)).length;
const glide = (size, n) => Array.from({ length: n }, (_, i) => size * 0.97 ** i);       // what a trackpad sends after the push

test('a long trackpad glide is still one scene, and a second push during it is a second scene', () => {
  const gate = createWheelGate();
  assert.equal(decide(gate, glide(90, 60)), 1);                 // almost a second of gliding
  assert.equal(decide(gate, [30, 60, 90, ...glide(90, 60)], 960), 1);
});

test('turning a mouse wheel without stopping goes on, but not faster than one scene in 450 ms', () => {
  const gate = createWheelGate();
  const at = Array.from({ length: 15 }, (_, i) => i * 100).filter((now) => gate.feed(120, now));
  assert.deepEqual(at, [0, 500, 1000]);
});

test('a gesture that scrolled a panel does not also change the scene', () => {
  const gate = createWheelGate();
  gate.spend(0);
  assert.equal(gate.feed(200, 100), 0);
  assert.equal(gate.feed(200, 600), 1);
});

test('room: is there something left to scroll?', () => {
  const el = { scrollHeight: 900, clientHeight: 400, scrollTop: 0 };
  assert.equal(room(el, 1), true);
  assert.equal(room(el, -1), false);
  el.scrollTop = 500;
  assert.equal(room(el, 1), false);
  assert.equal(room(null, 1), false);
});

function showRig(t, at = 0) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  globalThis.Element = class {};
  const listeners = {}, clicks = [];
  globalThis.addEventListener = (type, fn) => { listeners[type] = fn; };
  const part = () => ({ textContent: '', setAttribute() {} });
  const parts = { span: part(), use: part() };
  const button = { querySelector: (s) => parts[s], setAttribute() {}, classList: { add() {} }, contains: () => false, addEventListener: (_, fn) => clicks.push(fn) };
  const calls = [];
  const director = { at, moving: false, next: () => calls.push('next'), goTo: (n) => calls.push(n) };
  const show = createShowtime(director, button, { dwell: [1000, 2000, null, null], reduced: false });
  return { show, calls, director, touch: () => listeners.pointerdown({ target: {} }), press: () => clicks[0](), wait: (ms) => t.mock.timers.tick(ms) };
}

test('the show moves on after its reading time, and waits at the form', (t) => {
  const { show, calls, wait } = showRig(t);
  show.start();
  wait(999);
  assert.deepEqual(calls, []);
  wait(1);
  assert.deepEqual(calls, ['next']);
  show.arrived(2);
  wait(600000);
  assert.deepEqual(calls, ['next']);
  show.resume();
  wait(4500);
  assert.deepEqual(calls, ['next', 'next']);
});

test('a touch hands control to the guest; pressing stop also stops the show after a reply', (t) => {
  const { show, calls, touch, press, wait } = showRig(t);
  show.start();
  touch();
  wait(60000);
  assert.deepEqual(calls, []);
  press();                                                      // play again
  press();                                                      // and stop
  show.resume();
  wait(60000);
  assert.deepEqual(calls, []);
});

test('pressing play at the end starts again from the envelope', (t) => {
  const { show, calls, press, director } = showRig(t, 3);
  press();
  assert.deepEqual(calls, [0]);
  director.at = 0;
  show.arrived(0);
});
