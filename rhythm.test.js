const test = require('node:test');
const assert = require('node:assert/strict');
require('./tracks.js');
require('./rhythm.js');
const { Round, AudioDeck, profiles, multiplier, gradeFor, storeResult } = globalThis.Rhythm;

for (const song of globalThis.BeatTracks) {
  test(`${song.title}: chart matches synth onsets and every note can be hit exactly once`, () => {
    const cues = new Set(song.phrases.flatMap(p => p.accents.map(a => a.time)));
    const round = new Round(song.chart, profiles.challenge);
    for (const [i, note] of song.chart.entries()) {
      assert.ok(cues.has(note.time));
      assert.ok(note.time >= (i ? song.chart[i - 1].time : 0));
      assert.ok(note.time + profiles.assist.windows[2] < song.duration);
      assert.ok(Number.isInteger(note.lane) && note.lane >= 0 && note.lane < 4);
      assert.equal(round.press(note.lane, note.time).judgment, 'perfect');
      assert.equal(round.press(note.lane, note.time), null);
      round.advance(note.time);
    }
    assert.equal(round.advance(song.duration).length, 0);
    assert.equal(round.score, song.chart.reduce((total, _, i) => total + 100 * multiplier(i + 1), 0));
    assert.equal(round.maxCombo, song.chart.length);
    assert.equal(round.accuracy, 100);
  });
}

test('timing boundaries, automatic misses, and empty-tap penalties', () => {
  const round = new Round([1, 2, 3, 4].map(time => ({ time, lane: 0 })));
  assert.equal(round.press(0, -0.01), null);
  assert.equal(round.press(0, 1.045).judgment, 'perfect');
  assert.equal(round.press(0, 1.11).judgment, 'miss');
  assert.equal(round.press(0, 1.91).judgment, 'great');
  assert.equal(round.press(0, 3.145).judgment, 'good');
  assert.equal(round.advance(4.145).length, 0);
  assert.equal(round.advance(4.146)[0].judgment, 'miss');
  assert.deepEqual(round.counts, { perfect: 1, great: 1, good: 1, miss: 1 });
  assert.equal(round.combo, 0);
  assert.equal(round.maxCombo, 2);
  assert.equal(round.score, 225);
  assert.equal(round.accuracy, 45);
  assert.deepEqual([96, 88, 75, 55, 54].map(gradeFor), ['S', 'A', 'B', 'C', 'D']);
});

test('a chord accepts two lanes, and nearby notes use the closest onset', () => {
  const round = new Round([{ time: 1, lane: 0 }, { time: 1, lane: 1 }, { time: 1.1, lane: 0 }]);
  assert.equal(round.press(0, 1.07).note.time, 1.1);
  assert.equal(round.press(1, 1.07).note.time, 1);
  assert.equal(round.advance(1.2).length, 1);
  assert.equal(round.resolved, 3);
});

test('per-track records preserve independent bests while accumulating totals', () => {
  const data = { records: {}, totalScore: 0, totalPlayed: 0, stars: 0 };
  assert.deepEqual(storeResult(data, 'cloud', { accuracy: 97, maxCombo: 17, score: 5000 }), { grade: 'S', stars: 3, isBest: true });
  assert.deepEqual(storeResult(data, 'cloud', { accuracy: 77, maxCombo: 22, score: 3500 }), { grade: 'B', stars: 2, isBest: false });
  assert.deepEqual(data.records.cloud, { accuracy: 97, combo: 22, score: 5000, grade: 'S' });
  assert.deepEqual([data.totalPlayed, data.stars, data.totalScore], [2, 5, 8500]);
});

test('audio transport uses countdown time and replaces playback at the paused offset', () => {
  const deck = new AudioDeck();
  const events = [];
  deck.ctx = { state: 'running', currentTime: 1, createBufferSource: () => ({
    connect() {}, disconnect() {}, stop() { events.push('stop'); }, start(...args) { events.push(args); }
  }) };
  const buffer = {};
  deck.play(buffer, -3);
  assert.equal(deck.position(), -3);
  assert.deepEqual(events[0], [4.045, 0]);
  deck.ctx.currentTime = 5.045;
  const paused = deck.position();
  assert.ok(Math.abs(paused - 1) < 1e-9);
  deck.stop();
  deck.ctx.currentTime = 10;
  deck.play(buffer, paused);
  assert.deepEqual(events.slice(1), ['stop', [10.045, paused]]);
  assert.equal(deck.position(), paused);
});

test('mascot hops briefly on a tap and can start again from its current height', () => {
  const { tapBounce } = Rhythm;
  assert.equal(tapBounce(-0.01), 0);
  assert.equal(tapBounce(0), 0);
  assert.ok(tapBounce(0.02) > 0.4);
  assert.equal(tapBounce(0.07), 1);
  const current = tapBounce(0.18);
  assert.ok(current > 0 && current < 1);
  assert.equal(tapBounce(0, current), current);
  assert.equal(tapBounce(0.07, current), 1);
  assert.equal(tapBounce(0.24), 0);
  assert.equal(tapBounce(10), 0);
});
