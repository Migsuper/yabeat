/* Original arrangements. The pattern indexes are sixteenth notes within a bar;
   their order maps to the lane phrase. Both the chart and synth use that grid. */
(() => {
  const library = [
    {
      id: 'strawberry', title: 'Strawberry Pop', artist: 'Mochi Club', mood: 'Bubblegum synth', level: 'Easy', bpm: 104, bars: 15,
      tone: 'berry', art: 'strawberry', wave: 'triangle', root: 60, scale: [0, 2, 4, 7, 9], chords: [0, 3, 4, 3],
      grooves: [[0, 4, 8, 12], [0, 4, 8, 10, 12], [0, 6, 8, 12], [0, 4, 10, 12, 14]],
      lanes: [[0, 1, 2, 3, 1], [1, 2, 1, 3, 2], [0, 2, 3, 1, 0], [3, 2, 1, 0, 2]],
      melody: [[0, 2, 4, 2], [1, 2, 3, 2, 1], [2, 3, 4, 2], [4, 3, 2, 1, 0]]
    },
    {
      id: 'cloud', title: 'Cloud Nine', artist: 'Sleepy Pixel', mood: 'Dreamy lo-fi', level: 'Easy', bpm: 88, bars: 12,
      tone: 'cloud', art: 'cloud', wave: 'sine', root: 65, scale: [0, 2, 4, 7, 9], chords: [0, 4, 1, 3],
      grooves: [[0, 6, 12], [0, 4, 10, 14], [0, 8, 12], [0, 6, 8, 14]],
      lanes: [[1, 2, 1], [0, 1, 3, 2], [3, 2, 0], [0, 2, 1, 3]],
      melody: [[4, 2, 3], [0, 1, 3, 2], [4, 3, 1], [2, 1, 3, 0]]
    },
    {
      id: 'boba', title: 'Boba Bounce', artist: 'Sugar Loop', mood: 'Bouncy chiptune', level: 'Medium', bpm: 124, bars: 18,
      tone: 'mint', art: 'boba', wave: 'square', root: 62, scale: [0, 3, 5, 7, 10], chords: [0, 2, 4, 3],
      grooves: [[0, 4, 6, 8, 12, 14], [0, 2, 6, 8, 10, 15], [0, 3, 6, 8, 12, 14], [0, 4, 7, 10, 12, 14]],
      lanes: [[0, 1, 1, 3, 2, 0], [2, 3, 0, 1, 3, 2], [1, 0, 2, 3, 1, 0], [3, 2, 1, 2, 3, 0]],
      melody: [[0, 0, 2, 3, 4, 3], [2, 4, 2, 3, 1, 0], [0, 3, 2, 4, 2, 1], [4, 3, 2, 1, 2, 0]]
    },
    {
      id: 'moon', title: 'Moonlight Mochi', artist: 'Luna & the Loops', mood: 'Midnight disco', level: 'Hard', bpm: 142, bars: 22,
      tone: 'lilac', art: 'moon', wave: 'sawtooth', root: 57, scale: [0, 2, 3, 7, 10], chords: [0, 2, 4, 3],
      grooves: [[0, 2, 4, 7, 8, 10, 12, 14], [0, 3, 4, 6, 9, 11, 13, 15], [0, 2, 5, 6, 8, 11, 12, 14], [0, 2, 4, 6, 8, 12, 13, 15]],
      lanes: [[0, 1, 2, 3, 0, 2, 1, 3], [2, 1, 0, 2, 3, 1, 2, 0], [3, 2, 1, 3, 0, 1, 2, 3], [1, 0, 2, 1, 3, 2, 3, 0]],
      melody: [[0, 1, 2, 3, 4, 3, 2, 1], [3, 1, 4, 3, 2, 1, 0, 2], [4, 3, 1, 2, 4, 3, 2, 1], [3, 2, 1, 4, 3, 2, 1, 0]]
    },
    {
      id: 'spark', title: 'Sparkle Sprint', artist: 'Hyper Bunny', mood: 'Neon arcade', level: 'Expert', bpm: 168, bars: 26,
      tone: 'peach', art: 'comet', wave: 'square', root: 67, scale: [0, 2, 4, 7, 9], chords: [0, 4, 1, 3],
      grooves: [[0, 2, 3, 4, 6, 8, 10, 12, 14, 15], [0, 1, 3, 5, 6, 8, 10, 11, 13, 15], [0, 2, 4, 5, 7, 8, 10, 12, 13, 15], [0, 1, 2, 4, 6, 8, 9, 11, 12, 14]],
      lanes: [[0, 1, 2, 3, 2, 1, 0, 3, 2, 1], [3, 1, 2, 0, 3, 1, 2, 0, 1, 3], [1, 3, 0, 2, 1, 3, 2, 0, 3, 2], [2, 0, 3, 1, 0, 3, 2, 1, 3, 0]],
      melody: [[0, 2, 3, 4, 2, 3, 0, 2, 4, 3], [4, 3, 2, 3, 1, 2, 1, 3, 4, 2], [2, 3, 1, 4, 2, 1, 2, 3, 4, 1], [4, 1, 4, 3, 2, 4, 3, 2, 1, 0]]
    }
  ];

  for (const [index, song] of library.entries()) {
    song.index = index + 1;
    song.beat = 60 / song.bpm;
    song.duration = 1.2 + (song.bars * 4 + 2) * song.beat;
    song.chart = [];
    song.phrases = [];
    for (let bar = 0; bar < song.bars; bar++) {
      const phrase = bar % 4;
      const start = 1.2 + bar * 4 * song.beat;
      const steps = song.grooves[phrase];
      const accents = steps.map((step, i) => {
        const time = start + step * song.beat / 4;
        const lane = (song.lanes[phrase][i] + (Math.floor(bar / 4) % 2 ? 2 : 0)) % 4;
        song.chart.push({ time, lane });
        if ((song.level === 'Hard' || song.level === 'Expert') && bar > 2 && bar % 2 === 1 && i === 0) {
          song.chart.push({ time, lane: (lane + 2) % 4 });
        }
        return { time, degree: song.melody[phrase][i] };
      });
      song.phrases.push({ start, accents, root: song.chords[phrase] });
    }
  }
  globalThis.BeatTracks = Object.freeze(library);
})();
