/* Scoring is independent of the DOM and audio so chart timing is testable. */
(() => {
  const profiles = Object.freeze({
    assist: { label: 'Assist', windows: [0.065, 0.12, 0.185], travel: 2.1 },
    standard: { label: 'Standard', windows: [0.045, 0.09, 0.145], travel: 1.8 },
    challenge: { label: 'Challenge', windows: [0.032, 0.066, 0.105], travel: 1.48 }
  });
  const points = { perfect: 100, great: 75, good: 50, miss: 0 };
  const grades = ['D', 'C', 'B', 'A', 'S'];
  const multiplier = combo => combo >= 50 ? 4 : combo >= 25 ? 3 : combo >= 10 ? 2 : 1;
  const gradeFor = accuracy => accuracy >= 96 ? 'S' : accuracy >= 88 ? 'A' : accuracy >= 75 ? 'B' : accuracy >= 55 ? 'C' : 'D';
  const starsFor = grade => ({ D: 0, C: 1, B: 2, A: 3, S: 3 })[grade];
  const edge = 1e-7;

  function tapBounce(elapsed, startLift = 0) {
    const peak = 0.07;
    const duration = 0.24;
    if (elapsed < 0 || elapsed >= duration) return 0;
    // Start a fresh hop from the current height on rapid taps.
    if (elapsed < peak) return startLift + (1 - startLift) * Math.sin(elapsed / peak * Math.PI / 2);
    return Math.cos((elapsed - peak) / (duration - peak) * Math.PI / 2) ** 1.4;
  }

  class Round {
    constructor(chart, profile = profiles.standard) {
      this.profile = profile;
      this.notes = chart.map(note => ({ ...note, judgment: null }));
      this.lanes = Array.from({ length: 4 }, (_, lane) => this.notes.filter(note => note.lane === lane));
      this.lastPress = Array(4).fill(-Infinity);
      this.cursor = 0;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.weight = 0;
      this.resolved = 0;
      this.emptyHits = 0;
      this.counts = { perfect: 0, great: 0, good: 0, miss: 0 };
    }

    get accuracy() { return this.resolved + this.emptyHits ? this.weight / (this.resolved + this.emptyHits) : 100; }
    get multiplier() { return multiplier(this.combo); }

    resolve(note, judgment, offset = null) {
      note.judgment = judgment;
      this.resolved++;
      this.counts[judgment]++;
      this.weight += points[judgment];
      if (judgment === 'miss') this.combo = 0;
      else {
        this.combo++;
        this.maxCombo = Math.max(this.combo, this.maxCombo);
        this.score += points[judgment] * this.multiplier;
      }
      return { note, judgment, offset, combo: this.combo };
    }

    advance(time) {
      const misses = [];
      while (this.cursor < this.notes.length) {
        const note = this.notes[this.cursor];
        if (note.judgment) { this.cursor++; continue; }
        if (time - note.time <= this.profile.windows[2] + edge) break;
        this.cursor++;
        misses.push(this.resolve(note, 'miss'));
      }
      return misses;
    }

    press(lane, time) {
      if (time < 0 || time - this.lastPress[lane] < 0.064) return null;
      this.lastPress[lane] = time;
      const [perfect, great, good] = this.profile.windows;
      let best;
      let closest = good + edge;
      for (const note of this.lanes[lane]) {
        const delta = time - note.time;
        if (delta < -good - edge) break;
        if (!note.judgment && Math.abs(delta) < closest) {
          best = note;
          closest = Math.abs(delta);
        }
      }
      if (!best) {
        this.emptyHits++;
        this.combo = 0;
        return { note: null, judgment: 'miss', offset: null, combo: 0 };
      }
      return this.resolve(best, closest <= perfect + edge ? 'perfect' : closest <= great + edge ? 'great' : 'good', time - best.time);
    }
  }

  function storeResult(data, id, result) {
    const previous = data.records[id];
    const grade = gradeFor(result.accuracy);
    const stars = starsFor(grade);
    const isBest = result.score > (previous?.score || 0);
    const oldGrade = previous?.grade || 'D';
    data.records[id] = {
      score: Math.max(previous?.score || 0, result.score),
      combo: Math.max(previous?.combo || 0, result.maxCombo),
      accuracy: Math.max(previous?.accuracy || 0, result.accuracy),
      grade: grades.indexOf(grade) > grades.indexOf(oldGrade) ? grade : oldGrade
    };
    data.totalScore += result.score;
    data.totalPlayed++;
    data.stars += stars;
    return { grade, stars, isBest };
  }

  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  function voice(ctx, out, at, duration, pitch, amount, wave, endPitch, cutoff) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(pitch, at);
    if (endPitch) osc.frequency.exponentialRampToValueAtTime(endPitch, at + duration * 0.65);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(amount, at + Math.min(0.018, duration * 0.18));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain);
    if (cutoff) {
      const filter = ctx.createBiquadFilter();
      filter.frequency.value = cutoff;
      gain.connect(filter).connect(out);
    } else gain.connect(out);
    osc.start(at);
    osc.stop(at + duration + 0.01);
  }

  function noiseHit(ctx, out, buffer, at, duration, amount, frequency, type) {
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const envelope = ctx.createGain();
    source.buffer = buffer;
    filter.type = type;
    filter.frequency.value = frequency;
    envelope.gain.setValueAtTime(amount, at);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    source.connect(filter).connect(envelope).connect(out);
    source.start(at);
    source.stop(at + duration);
  }

  function renderSong(song) {
    const Offline = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
    if (!Offline) throw new Error('Offline Web Audio is unavailable');
    const rate = 44100;
    const ctx = new Offline(1, Math.ceil(rate * song.duration), rate);
    const mix = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -11;
    mix.connect(limiter).connect(ctx.destination);
    mix.gain.setValueAtTime(0.83, 0);
    mix.gain.setValueAtTime(0.83, song.duration - 0.4);
    mix.gain.linearRampToValueAtTime(0, song.duration);
    const noise = ctx.createBuffer(1, Math.ceil(rate * 0.22), rate);
    const noiseData = noise.getChannelData(0);
    let seed = 17;
    for (let i = 0; i < noiseData.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      noiseData[i] = (seed / 4294967296) * 2 - 1;
    }
    const { beat, root, scale, wave } = song;
    const lofi = song.id === 'cloud';
    const arcade = song.id === 'spark';
    const disco = song.id === 'moon';
    const chip = song.id === 'boba' || arcade;
    for (const [bar, phrase] of song.phrases.entries()) {
      const { start, accents } = phrase;
      const chordRoot = root + scale[phrase.root];
      if (bar === 0) {
        for (let i = 0; i < 3; i++) voice(ctx, mix, 0.08 + i * 0.27, 0.58, hz(root + scale[i] + 12), 0.09, 'sine');
      }
      for (const [index, interval] of (lofi || disco ? [0, 7, 10, 14] : [0, 4, 7, 12]).entries()) {
        voice(ctx, mix, start + index * (lofi ? 0.045 : 0.012), beat * (lofi ? 3.9 : 3.2), hz(chordRoot - 12 + interval), 0.073, lofi ? 'sine' : 'triangle');
      }
      for (let b = 0; b < 4; b++) {
        const at = start + b * beat;
        const kick = arcade || disco || b === 0 || b === 2 || (lofi && b === 3);
        if (kick) voice(ctx, mix, at, 0.19, 132, lofi ? 0.31 : 0.4, 'sine', 43);
        if (b % 2) noiseHit(ctx, mix, noise, at, 0.14, lofi ? 0.13 : 0.2, 1450, 'bandpass');
        if (!lofi || b % 2 === 0) noiseHit(ctx, mix, noise, at + beat * 0.5, 0.054, 0.09, 6600, 'highpass');
        if (arcade) noiseHit(ctx, mix, noise, at + beat * 0.75, 0.036, 0.055, 5700, 'highpass');
        if (!lofi || b % 2 === 0) voice(ctx, mix, at + (disco ? beat * 0.5 : 0), beat * (lofi ? 1.45 : 0.46), hz(chordRoot - 24 + (b === 3 ? 7 : 0)), 0.19, chip ? 'triangle' : 'sine');
      }
      accents.forEach(({ time, degree }, i) => {
        const lift = bar % 8 >= 4 && i % 4 === 0 ? 12 : 0;
        const note = root + 12 + scale[degree] + lift;
        voice(ctx, mix, time, beat * (lofi ? 0.82 : chip ? 0.26 : 0.43), hz(note), chip ? 0.19 : 0.25, wave, null, chip ? 2050 : disco ? 1600 : 0);
        if (lofi || (!chip && i % 2 === 0)) voice(ctx, mix, time + beat * 0.5, beat * 0.66, hz(note), 0.036, 'sine');
      });
    }
    const ending = 1.2 + song.bars * 4 * beat;
    for (const [i, pitch] of [0, 4, 7, 12].entries()) voice(ctx, mix, ending + i * 0.055, beat * 1.5, hz(root + pitch), 0.11, 'triangle');
    return ctx.startRendering();
  }

  class AudioDeck {
    constructor() { this.cache = new Map(); this.source = null; }

    async unlock(settings) {
      if (!this.ctx) {
        const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AudioContext) return false;
        this.ctx = new AudioContext({ latencyHint: 'interactive' });
        this.music = this.ctx.createGain();
        this.sfx = this.ctx.createGain();
        this.music.connect(this.ctx.destination);
        this.sfx.connect(this.ctx.destination);
      }
      this.volume(settings);
      if (this.ctx.state !== 'running') await this.ctx.resume();
      return this.ctx.state === 'running';
    }

    volume(settings) {
      if (!this.ctx) return;
      this.music.gain.setTargetAtTime(settings.music / 100, this.ctx.currentTime, 0.025);
      this.sfx.gain.setTargetAtTime(settings.sfx / 100, this.ctx.currentTime, 0.025);
    }

    async buffer(song) {
      if (this.cache.has(song.id)) return this.cache.get(song.id);
      const pending = renderSong(song);
      this.cache.set(song.id, pending);
      if (this.cache.size > 2) this.cache.delete(this.cache.keys().next().value);
      try { return await pending; }
      catch (error) { this.cache.delete(song.id); throw error; }
    }

    play(buffer, from) {
      this.stop();
      this.usesAudio = !!buffer && this.ctx?.state === 'running';
      if (!this.usesAudio) {
        this.startAt = performance.now() / 1000 - from;
        this.earliest = from;
        return;
      }
      const now = this.ctx.currentTime + 0.045;
      this.earliest = from;
      this.startAt = now - from;
      this.source = this.ctx.createBufferSource();
      this.source.buffer = buffer;
      this.source.connect(this.music);
      this.source.start(Math.max(now, this.startAt), Math.max(0, from));
    }

    position() {
      if (!this.usesAudio) return Math.max(this.earliest, performance.now() / 1000 - this.startAt);
      const stamp = this.ctx.getOutputTimestamp?.();
      const now = this.ctx.currentTime;
      // Follow the output device rather than the render-ahead clock when available.
      const output = stamp?.performanceTime > 0
        ? Math.max(0, Math.min(now, stamp.contextTime + (performance.now() - stamp.performanceTime) / 1000))
        : Math.max(0, now - (this.ctx.baseLatency || 0));
      return Math.max(this.earliest, output - this.startAt);
    }

    stop() {
      if (!this.source) return;
      this.source.stop();
      this.source.disconnect();
      this.source = null;
    }

    cue(kind, lane = 0) {
      if (this.ctx?.state !== 'running') return;
      const at = this.ctx.currentTime;
      if (kind === 'miss') voice(this.ctx, this.sfx, at, 0.11, 155, 0.074, 'sine', 94);
      else if (kind === 'tick' || kind === 'go') voice(this.ctx, this.sfx, at, 0.16, kind === 'go' ? 880 : 540, 0.18, 'sine');
      else {
        const note = [72, 76, 79, 81][lane];
        voice(this.ctx, this.sfx, at, 0.15, hz(note), 0.15, 'triangle');
        if (kind === 'perfect') voice(this.ctx, this.sfx, at + 0.025, 0.18, hz(note + 12), 0.072, 'sine');
      }
    }
  }

  globalThis.Rhythm = { Round, AudioDeck, profiles, points, multiplier, gradeFor, starsFor, storeResult, tapBounce };
})();
