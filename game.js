(() => {
  'use strict';
  const { icon, hero, cover } = BeatArt;
  const { Round, AudioDeck, profiles, points, storeResult, tapBounce } = Rhythm;
  const app = document.querySelector('#app');
  const dialog = document.querySelector('#dialog');
  const toast = document.querySelector('#toast');
  const audio = new AudioDeck();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const keys = ['D', 'F', 'J', 'K'];
  const shapes = ['heart', 'star', 'flower', 'circle'];
  const names = ['Heart', 'Star', 'Flower', 'Circle'];
  const defaults = { music: 75, sfx: 52, background: true, effects: true, difficulty: 'standard' };
  const STORE = 'kawaii-rhythm-beat.v1';
  const fmt = value => Number(value || 0).toLocaleString('en-US');
  const pad = n => String(n).padStart(2, '0');
  const timeLabel = (time, round = Math.floor) => `${Math.floor(round(Math.max(0, time)) / 60)}:${pad(round(Math.max(0, time)) % 60)}`;
  const validNum = (v, max = Number.MAX_SAFE_INTEGER) => Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0;
  const fresh = () => ({ settings: { ...defaults }, records: {}, stars: 0, totalPlayed: 0, totalScore: 0 });
  let stage = '', game = null, drill = null, result = null, raf = 0, serial = 0, toastTimer = 0, confirmAction = null;
  let filter = 'All';
  let data = load();
  const held = new Set();

  function load() {
    const safe = fresh();
    try {
      const saved = JSON.parse(localStorage.getItem(STORE));
      if (!saved) return safe;
      for (const id of ['stars', 'totalPlayed', 'totalScore']) safe[id] = validNum(saved[id]);
      for (const name of ['music', 'sfx']) if (typeof saved.settings?.[name] === 'number') safe.settings[name] = validNum(saved.settings[name], 100);
      for (const name of ['background', 'effects']) if (typeof saved.settings?.[name] === 'boolean') safe.settings[name] = saved.settings[name];
      if (Object.hasOwn(profiles, saved.settings?.difficulty)) safe.settings.difficulty = saved.settings.difficulty;
      for (const song of BeatTracks) {
        const record = saved.records?.[song.id];
        if (record) safe.records[song.id] = { score: validNum(record.score), combo: validNum(record.combo), accuracy: validNum(record.accuracy, 100), grade: ['S','A','B','C','D'].includes(record.grade) ? record.grade : 'D' };
      }
    } catch { /* The arcade remains playable when browser storage is blocked. */ }
    return safe;
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(data)); return true; }
    catch { return false; }
  }
  function notify(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
  }
  function chrome() {
    document.querySelector('#total-stars').textContent = fmt(data.stars);
    document.body.classList.toggle('no-ambient', !data.settings.background);
    document.body.classList.toggle('no-effects', !data.settings.effects);
    document.body.classList.toggle('home-screen', stage === 'home');
    document.body.classList.toggle('playing', stage === 'game' || stage === 'loading');
    document.body.classList.toggle('active-round', stage === 'game');
    for (const nav of document.querySelectorAll('.nav [data-go], .settings-button')) {
      if (nav.dataset.go === stage) nav.setAttribute('aria-current', 'page');
      else nav.removeAttribute('aria-current');
    }
  }

  const button = (label, pict, attrs, type = 'secondary') => `<button class="button ${type}" type="button" ${attrs}>${pict ? icon(pict, 19) : ''}<span>${label}</span></button>`;
  const back = () => `<button type="button" class="back-button" data-go="home">${icon('left', 16)} Back to home</button>`;
  const eyebrow = (pict, label) => `<span class="eyebrow">${icon(pict, 17)} ${label}</span>`;
  const heading = (pict, label, title, copy) => `<div class="page-heading">${back()}${eyebrow(pict, label)}<h1>${title}</h1><p>${copy}</p></div>`;
  const keycaps = () => keys.map((key, i) => `<kbd class="lane-${i}">${key}</kbd>`).join('');
  const pill = song => `<span class="level ${song.level.toLowerCase()}"><i></i>${song.level}</span>`;

  function songCard(song) {
    const record = data.records[song.id];
    return `<article class="song-card ${song.tone}">
      <div class="song-top"><div class="album-thumb">${cover(song)}</div><div class="song-info"><h3>${song.title}</h3><p>${song.artist}</p>${pill(song)}</div><span class="side-index">${pad(song.index)}</span></div>
      <div class="song-bottom"><div class="song-meta"><span>${icon('music', 14)} ${song.bpm} BPM</span><span>${icon('clock', 14)} ${timeLabel(song.duration, Math.ceil)}</span></div><button class="song-play" type="button" data-play="${song.id}" aria-label="Play ${song.title}" title="Play ${song.title}">${icon('play', 21)}</button></div>
      <div class="song-record"><span>${icon('trophy', 13)} BEST</span><strong>${record ? fmt(record.score) : '—'}</strong><span class="song-mood">${song.mood}</span></div>
    </article>`;
  }

  function homeView() {
    return `<div class="view home-view"><section class="home-hero" aria-labelledby="hero-title">
      <div class="hero-copy"><div class="hero-kicker"><span></span> THE COZY RHYTHM ARCADE</div>
      <h1 id="hero-title">BEAT <em>IT!</em><span class="logo-spark" aria-hidden="true">${icon('spark', 28)}</span></h1>
      <p class="hero-description">A pocket-sized rhythm arcade.<br>Find your groove, hit the notes, and let the good vibes play.</p>
      <div class="hero-actions">${button('Play Now', 'play', 'data-play="strawberry"', 'primary')}${button('Song Selection', 'music', 'data-go="songs"')}</div>
      <div class="control-hint"><span class="keyboard-only control-method">${icon('keyboard', 17)}<span>KEYS</span><span class="keycaps">${keycaps()}</span></span><span class="touch-only control-method"><span class="touch-symbols" aria-hidden="true">${shapes.map((shape, i) => `<span class="lane-${i}">${icon(shape, 13)}</span>`).join('')}</span><span>TAP TO PLAY</span></span><span class="hint-separator"></span><button type="button" data-go="tutorial">How to play ${icon('right', 13)}</button></div>
      </div>${hero()}
    </section>
    <section class="home-songs" aria-labelledby="feat-title"><div class="section-head"><div>${eyebrow('record', 'THE RECORD CRATE')}<h2 id="feat-title">Pick your beat<span>.</span></h2><p>Start with a favorite from the arcade.</p></div><button class="text-button" type="button" data-go="songs">View all 5 songs ${icon('right', 17)}</button></div><div class="song-grid">${BeatTracks.slice(0, 3).map(songCard).join('')}</div></section></div>`;
  }

  function songsView() {
    const filters = ['All', 'Easy', 'Medium', 'Hard', 'Expert'];
    return `<div class="view inner-view">${heading('record', 'THE RECORD CRATE', 'Song selection<span>.</span>', 'Five original tracks, from sleepy lo-fi to full-speed chiptune.')}
      <div class="filter-row" aria-label="Filter by song difficulty">${filters.map(item => `<button type="button" data-filter="${item}" aria-pressed="${filter === item}">${item === 'All' ? 'All tracks' : item}</button>`).join('')}</div>
      <div class="song-grid collection" id="song-collection">${BeatTracks.filter(song => filter === 'All' || song.level === filter).map(songCard).join('')}</div></div>`;
  }

  function scoresView() {
    return `<div class="view inner-view">${heading('trophy', 'THE TROPHY SHELF', 'High scores<span>.</span>', 'Your all-time bests, saved in this browser.')}
      <div class="total-grid">${[['star', 'Stars collected', data.stars], ['record', 'Songs finished', data.totalPlayed], ['bolt', 'Total score', data.totalScore]].map(([pict, label, value]) => `<div class="total-card"><span class="tile-icon">${icon(pict)}</span><div><span>${label}</span><strong>${fmt(value)}</strong></div></div>`).join('')}</div>
      <div class="panel record-panel"><table class="record-table"><thead><tr><th>Track</th><th>Best score</th><th>Max combo</th><th>Accuracy</th><th>Grade</th><th><span class="sr-only">Play</span></th></tr></thead><tbody>${BeatTracks.map(song => {
        const record = data.records[song.id];
        return `<tr><th scope="row"><div class="table-song"><div class="album-thumb">${cover(song)}</div><span><strong>${song.title}</strong><small>${song.artist}</small></span></div></th><td>${record ? fmt(record.score) : '—'}</td><td>${record ? fmt(record.combo) : '—'}</td><td>${record ? record.accuracy.toFixed(1) + '%' : '—'}</td><td>${record ? `<span class="grade-mini">${record.grade}</span>` : '—'}</td><td><button class="song-play" type="button" data-play="${song.id}" aria-label="Play ${song.title}">${icon('play', 19)}</button></td></tr>`;
      }).join('')}</tbody></table></div></div>`;
  }

  function settingsView() {
    const slider = (name, label) => `<label class="setting-row slider"><span>${label}</span><output id="value-${name}" for="setting-${name}">${data.settings[name]}%</output><input type="range" id="setting-${name}" data-setting="${name}" min="0" max="100" value="${data.settings[name]}"></label>`;
    const toggle = (name, label, copy) => `<label class="setting-row toggle"><span><strong>${label}</strong><small>${copy}</small></span><input type="checkbox" data-setting="${name}" ${data.settings[name] ? 'checked' : ''}><span class="switch" aria-hidden="true"></span></label>`;
    return `<div class="view inner-view">${heading('settings', 'MAKE IT YOURS', 'Settings<span>.</span>', 'Fine-tune your arcade experience. Changes save automatically.')}
      <div class="settings-grid"><section class="panel settings-panel"><h2>${icon('volume')} Audio</h2>${slider('music', 'Music volume')}${slider('sfx', 'Sound effect volume')}${button('Test sound', 'volume', 'data-action="test-sound"', 'compact secondary')}</section>
      <section class="panel settings-panel"><h2>${icon('spark')} Visuals</h2>${toggle('background', 'Background animations', 'Floating stickers, sparkles, and the mascot bounce.')}${toggle('effects', 'Lane visual effects', 'Extra glows, hit pulses, and milestone shake.')}</section>
      <section class="panel settings-panel"><h2>${icon('keyboard')} Gameplay</h2><label class="setting-row select-row" for="difficulty"><span>Timing difficulty</span><select id="difficulty" data-setting="difficulty">${Object.entries(profiles).map(([id, profile]) => `<option value="${id}" ${data.settings.difficulty === id ? 'selected' : ''}>${profile.label}</option>`).join('')}</select></label><p class="setting-help">Assist makes timing more forgiving; Challenge tightens the hit windows. Song charts stay the same.</p><div class="setting-row mapping"><span>Lane keys (left to right)</span><div class="keycaps">${keycaps()}</div></div></section>
      <section class="panel settings-panel"><h2>${icon('trophy')} Save data</h2><p class="setting-help">Reset your records, stars, play totals, and settings on this browser. This cannot be undone.</p>${button('Reset saved data', null, 'data-action="reset"', 'danger')}</section></div></div>`;
  }

  const laneStyle = i => `lane-${i}`;
  function field(practice = false) {
    return `<div class="note-field ${practice ? 'practice-field' : ''}" data-field>
      <div class="lanes">${keys.map((key, i) => `<div class="lane ${laneStyle(i)}" data-lane-zone="${i}"><div class="notes" aria-hidden="true"></div><div class="receptor" aria-hidden="true">${icon(shapes[i], 22)}</div><button type="button" class="lane-key" data-lane="${i}" aria-label="${names[i]} lane, key ${key}" aria-keyshortcuts="${key}"><span class="pad-symbol">${icon(shapes[i], 24)}</span><span>${key}</span></button></div>`).join('')}</div>
      <div class="hit-line" aria-hidden="true"></div><div class="field-message"><span class="countdown" hidden></span><span class="judgment" hidden></span><span class="milestone" hidden></span></div>
    </div>`;
  }

  function tutorialView() {
    const steps = [['Pick a song', 'Start with an Easy track, then work your way up.'], ['Watch the lanes', 'Colored notes fall toward the glowing hit line.'], ['Match the key', 'Tap a matching pad or press D, F, J, or K as a note meets the line. For two notes at once, use two fingers or keys.'], ['Find the timing', 'A closer hit is worth more points. Empty taps break your combo.'], ['Keep your streak', 'Reach 10, 25, or 50 consecutive hits to unlock ×2, ×3, or ×4.'], ['Aim for the stars', 'Fewer misses and more precise hits earn a higher grade.']];
    return `<div class="view inner-view">${heading('keyboard', 'ARCADE GUIDE', 'How to play<span>.</span>', 'Four keys, one beat. Learn the basics, then try a four-note warm-up.')}
      <div class="tutorial-grid"><section class="panel instructions"><h2>The basics</h2><ol>${steps.map(([label, copy], i) => `<li><span>${pad(i + 1)}</span><div><strong>${label}</strong><p>${copy}</p></div></li>`).join('')}</ol><div class="judgment-guide">${Object.entries(points).map(([name, value]) => `<div class="${name}"><strong>${name.toUpperCase()}</strong><span>${value} pts</span></div>`).join('')}</div></section>
      <section class="panel practice"><h2>${icon('music')} Practice pad</h2><p>Hit all four shapes at the line. No scores are saved here.</p>${field(true)}<p id="practice-status" role="status">Ready for your first beat?</p>${button('Start practice', 'play', 'data-action="practice"', 'primary compact')}</section></div></div>`;
  }

  function gameView(song) {
    return `<div class="view game-view"><div class="game-header"><div class="game-track"><div class="album-thumb">${cover(song)}</div><div class="game-mascot" aria-hidden="true"><span class="mascot-caption">${icon('music', 13)} TAP TO HOP</span><img class="mascot-figure" src="mascot.png" width="530" height="639" alt=""></div><div>${eyebrow('music', 'NOW PLAYING')}<h1>${song.title}</h1><p>${song.artist} <span>·</span> ${song.bpm} BPM</p></div></div><div class="game-actions">${button('Pause', 'pause', 'data-action="pause" title="Pause (Esc or P)"', 'secondary compact')}${button('Exit', 'exit', 'data-action="exit"', 'secondary compact')}</div></div>
      <div class="game-shell"><div class="hud">${[['score', 'SCORE', '0'], ['combo', 'COMBO', '0'], ['accuracy', 'ACCURACY', '100.0%'], ['multi', 'MULTIPLIER', '×1']].map(([id, label, value]) => `<div><span>${label}</span><strong id="hud-${id}">${value}</strong></div>`).join('')}</div><div class="progress-row"><span id="elapsed">0:00</span><progress id="song-progress" aria-label="Song progress" value="0" max="${song.duration}"></progress><span>${timeLabel(song.duration, Math.ceil)}</span></div>${field()}<div class="game-hint"><span class="keyboard-only">${icon('keyboard', 17)} Press <b>D F J K</b> or tap the lanes <span>·</span> <b>Esc</b> to pause</span><span class="touch-only">Tap a pad as its note reaches the line</span></div></div>
      <div class="pause-dim" id="pause-layer" hidden><section class="pause-card panel" role="dialog" aria-modal="true" aria-labelledby="pause-title"><span class="tile-icon">${icon('pause', 25)}</span><h2 id="pause-title">Taking a break?</h2><p>Your spot in the song is saved until you resume.</p><div class="pause-actions">${button('Resume', 'play', 'data-action="resume"', 'primary')}${button('Restart', 'replay', 'data-action="restart"')}${button('Exit song', 'exit', 'data-action="exit"')}</div></section></div></div>`;
  }

  function resultsView() {
    const { song, round, grade, stars, isBest, persisted } = result;
    const confetti = stars || isBest ? Array.from({ length: 30 }, (_, i) => `<i style="--x:${(i * 31 + 4) % 100}%;--d:${(i % 8) * 48}ms;--move:${i % 2 ? 38 : -33}px;--spin:${(i % 5 + 1) * 105}deg;--color:${['#ad94e3','#edaac8','#9dddc1','#efd17d','#a0c6f8'][i % 5]}"></i>`).join('') : '';
    return `<div class="view inner-view results-view"><div class="panel results-panel"><div class="confetti" aria-hidden="true">${confetti}</div>
      ${eyebrow(isBest ? 'trophy' : 'spark', isBest ? 'NEW PERSONAL BEST!' : 'TRACK COMPLETE')}
      <h1>${stars ? 'Sweet moves' : 'Track complete'}<span>!</span></h1><p class="results-song">${song.title} <span>·</span> ${song.artist}</p>
      <div class="grade-disc"><span>GRADE</span><strong>${grade}</strong></div><div class="earned-stars" aria-label="${stars} of 3 stars">${[0,1,2].map(i => `<span class="${i < stars ? 'earned' : ''}">${icon('star', 34)}</span>`).join('')}</div>
      <div class="result-stats"><div><span>FINAL SCORE</span><strong>${fmt(round.score)}</strong></div><div><span>MAX COMBO</span><strong>${fmt(round.maxCombo)}</strong></div><div><span>ACCURACY</span><strong>${round.accuracy.toFixed(1)}%</strong></div></div>
      <div class="judgment-guide results-judgments">${Object.entries(round.counts).map(([name, count]) => `<div class="${name}"><span>${name.toUpperCase()}</span><strong>${fmt(count)}</strong></div>`).join('')}</div>
      ${round.emptyHits ? `<p class="empty-hits">${fmt(round.emptyHits)} empty ${round.emptyHits === 1 ? 'tap' : 'taps'} counted toward accuracy.</p>` : ''}
      ${!persisted ? '<p class="empty-hits">Browser storage is unavailable. This result is saved for this session only.</p>' : ''}
      <div class="result-actions">${button('Replay', 'replay', `data-play="${song.id}"`, 'primary')}${button('Song selection', 'music', 'data-go="songs"')}${button('Home', 'home', 'data-go="home"')}</div></div></div>`;
  }

  const views = { home: homeView, songs: songsView, scores: scoresView, settings: settingsView, tutorial: tutorialView, results: resultsView };
  function present(next, markup, focus = true) {
    stage = next;
    app.innerHTML = markup;
    chrome();
    window.scrollTo(0, 0);
    if (focus) app.focus({ preventScroll: true });
  }
  function cleanup() {
    serial++;
    document.querySelector('.site-header').inert = false;
    cancelAnimationFrame(raf);
    game?.ui?.observer?.disconnect();
    drill?.ui?.observer?.disconnect();
    audio.stop();
    held.clear();
    game = null;
    drill = null;
  }
  function go(next) {
    if (!views[next] || (next === 'results' && !result)) return;
    if (next === 'songs') filter = 'All';
    cleanup();
    present(next, views[next]());
  }

  function bindField() {
    const field = app.querySelector('[data-field]');
    const ui = {
      field, lanes: [...field.querySelectorAll('.lane')], notes: [...field.querySelectorAll('.notes')],
      countdown: field.querySelector('.countdown'), judgment: field.querySelector('.judgment'), milestone: field.querySelector('.milestone'),
      nodes: new Map(), cursor: 0, countLabel: null, flash: [0, 0, 0, 0], judgeUntil: -Infinity, milestoneUntil: -Infinity
    };
    const receptor = ui.lanes[0].querySelector('.receptor');
    // Measure the CSS hit position so every layout and orientation shares the same timing.
    const measure = () => { ui.hit = receptor.offsetTop; };
    measure();
    if (globalThis.ResizeObserver) { ui.observer = new ResizeObserver(measure); ui.observer.observe(field); }
    return ui;
  }

  function animateField(session, now) {
    const { round, ui } = session;
    const travel = round.profile.travel;
    while (ui.cursor < round.notes.length && round.notes[ui.cursor].time - now <= travel) {
      const note = round.notes[ui.cursor++];
      if (note.judgment) continue;
      const node = document.createElement('span');
      node.className = 'beat-note';
      node.innerHTML = icon(shapes[note.lane], 23);
      ui.nodes.set(note, node);
      ui.notes[note.lane].append(node);
    }
    const hit = ui.hit;
    for (const [note, node] of ui.nodes) {
      if (note.judgment) { node.remove(); ui.nodes.delete(note); continue; }
      const y = hit - (note.time - now) * (hit + 23) / travel;
      node.style.transform = `translate3d(-50%, ${y.toFixed(2)}px, 0) translateY(-50%)`;
    }
    for (let i = 0; i < 4; i++) if (ui.flash[i] && now >= ui.flash[i]) {
      ui.flash[i] = 0;
      ui.lanes[i].classList.remove('lit', 'whiff');
    }
    if (!ui.judgment.hidden && now >= ui.judgeUntil) ui.judgment.hidden = true;
    if (!ui.milestone.hidden && now >= ui.milestoneUntil) ui.milestone.hidden = true;
  }

  function showJudge(session, event, time, lane, feedbackSound) {
    const { ui } = session;
    const { judgment, combo, offset } = event;
    ui.judgeUntil = time + 0.62;
    ui.judgment.className = `judgment ${judgment}`;
    ui.judgment.hidden = false;
    const detail = judgment === 'miss' ? (event.note ? '' : ' · EMPTY TAP') : judgment === 'perfect' ? '' : offset < 0 ? ' · EARLY' : ' · LATE';
    ui.judgment.innerHTML = `<strong>${judgment.toUpperCase()}</strong>${detail ? `<small>${detail.slice(3)}</small>` : ''}`;
    ui.flash[lane] = time + 0.2;
    ui.lanes[lane].classList.toggle('lit', judgment !== 'miss');
    ui.lanes[lane].classList.toggle('whiff', judgment === 'miss');
    if (feedbackSound) audio.cue(judgment, lane);
    if ([10, 25, 50].includes(combo) || (combo > 50 && combo % 25 === 0)) {
      ui.milestone.textContent = `✦ ${combo} COMBO! ✦`;
      ui.milestoneUntil = time + 1.0;
      ui.milestone.hidden = false;
      if (data.settings.effects && !reduceMotion.matches) ui.field.animate([{ transform:'translateX(0)' }, { transform:'translateX(-2px)' }, { transform:'translateX(2px)' }, { transform:'translateX(0)' }], { duration: 160 });
    }
  }

  function updateHud(g, position) {
    const values = { score: fmt(g.round.score), combo: fmt(g.round.combo), accuracy: `${g.round.accuracy.toFixed(1)}%`, multi: `×${g.round.multiplier}`, elapsed: timeLabel(position) };
    for (const [id, value] of Object.entries(values)) if (g.hud[id].textContent !== value) g.hud[id].textContent = value;
    g.hud.progress.value = Math.max(0, position);
  }

  async function start(song) {
    cleanup();
    const ticket = serial;
    const ready = audio.unlock(data.settings).catch(() => false);
    present('loading', `<div class="view loading-view boot"><div class="loading-record">${icon('record', 57)}</div><h1>Spinning up<span>…</span></h1><p>${song.title} · ${song.artist}</p>${button('Cancel', 'close', 'data-go="songs"', 'secondary compact')}</div>`);
    let buffer = null;
    if (await ready) {
      if (ticket !== serial) return;
      try { buffer = await audio.buffer(song); } catch { /* Fall back to a silent visual round. */ }
    }
    if (ticket !== serial) return;
    if (!buffer) notify('Audio is unavailable. You can still play by watching the hit line.');
    present('game', gameView(song));
    game = { song, buffer, round: new Round(song.chart, profiles[data.settings.difficulty]), ui: bindField(), mode: 'running', pos: -3 };
    game.hud = Object.fromEntries(['score','combo','accuracy','multi','elapsed','progress'].map(id => [id, app.querySelector(id === 'elapsed' ? '#elapsed' : id === 'progress' ? '#song-progress' : `#hud-${id}`)]));
    game.mascot = app.querySelector('.game-mascot');
    audio.play(buffer, game.pos);
    tick();
    if (document.hidden) pause();
  }

  function mascotLift(g, position) {
    const press = g.mascotPress;
    return press ? tapBounce(position - press.time, press.lift) : 0;
  }

  function paintMascot(g, position) {
    const pose = data.settings.background && !reduceMotion.matches
      ? Math.round(mascotLift(g, position) * 100)
      : 0;
    if (pose === g.mascotPose) return;
    g.mascotPose = pose;
    g.mascot.style.setProperty('--bounce', pose / 100);
  }

  function tick() {
    if (!game || game.mode !== 'running') return;
    const g = game;
    const now = audio.position();
    g.pos = now;
    const label = now < 0 ? String(Math.ceil(-now)) : now < 0.48 ? 'GO!' : '';
    if (label !== g.ui.countLabel) {
      g.ui.countLabel = label;
      g.ui.countdown.hidden = !label;
      g.ui.countdown.textContent = label;
      if (label) audio.cue(label === 'GO!' ? 'go' : 'tick');
    }
    const misses = g.round.advance(now);
    for (const miss of misses) showJudge(g, miss, now, miss.note.lane, false);
    animateField(g, now);
    paintMascot(g, now);
    updateHud(g, now);
    if (now >= g.song.duration) {
      const info = storeResult(data, g.song.id, g.round);
      result = { ...info, song: g.song, round: g.round, persisted: save() };
      go('results');
    } else raf = requestAnimationFrame(tick);
  }

  function setPauseLayer(open) {
    const layer = app.querySelector('#pause-layer');
    layer.hidden = !open;
    app.querySelector('.game-header').inert = open;
    app.querySelector('.game-shell').inert = open;
    document.querySelector('.site-header').inert = open;
    if (open) layer.querySelector('[data-action="resume"]').focus();
    else app.focus({ preventScroll: true });
  }
  function pause() {
    if (!game || game.mode !== 'running') return;
    game.pos = Math.min(audio.position(), game.song.duration);
    paintMascot(game, game.pos);
    game.mode = 'paused';
    audio.stop();
    held.clear();
    cancelAnimationFrame(raf);
    setPauseLayer(true);
  }
  async function resume() {
    if (game?.mode !== 'paused' || dialog.open) return;
    const g = game;
    g.mode = 'resuming';
    await audio.unlock(data.settings).catch(() => false);
    if (game !== g || g.mode !== 'resuming') return;
    if (document.hidden) { g.mode = 'paused'; return; }
    setPauseLayer(false);
    audio.play(g.buffer, g.pos);
    g.mode = 'running';
    tick();
  }

  function ask(title, message, label, callback) {
    if (dialog.open) return;
    confirmAction = callback;
    dialog.innerHTML = `<div class="dialog-body"><span class="tile-icon">${icon('spark')}</span><h2 id="dialog-title">${title}</h2><p>${message}</p><div class="dialog-actions">${button('Cancel', null, 'data-action="cancel" autofocus')}${button(label, null, 'data-action="confirm"', 'danger')}</div></div>`;
    dialog.showModal();
  }
  dialog.addEventListener('close', () => { if (!dialog.open) confirmAction = null; });
  function askExit(next = 'songs') {
    pause();
    ask('Leave this song?', 'This run won’t count toward your records or stars.', 'Leave song', () => go(next));
  }

  async function practice() {
    if (drill?.running) return;
    const startButton = app.querySelector('[data-action="practice"]');
    startButton.disabled = true;
    const ticket = serial;
    await audio.unlock(data.settings).catch(() => false);
    if (ticket !== serial) return;
    drill?.ui.observer?.disconnect();
    const field = app.querySelector('[data-field]');
    field.querySelector('.judgment').hidden = true;
    field.querySelectorAll('.lane').forEach(lane => lane.classList.remove('lit','whiff'));
    field.querySelectorAll('.notes').forEach(layer => layer.replaceChildren());
    const notes = keys.map((_, lane) => ({ lane, time: 1.4 + lane * 0.88 }));
    field.classList.add('is-practicing');
    if (matchMedia('(pointer: coarse), (max-width: 710px)').matches) field.scrollIntoView({ block: 'center' });
    drill = { ui: bindField(), round: new Round(notes, profiles.assist), started: performance.now() / 1000, running: true };
    app.querySelector('#practice-status').textContent = 'Watch for the heart, star, flower, and circle!';
    app.focus({ preventScroll: true });
    const frame = () => {
      if (!drill?.running) return;
      const d = drill;
      const now = performance.now() / 1000 - d.started;
      for (const miss of d.round.advance(now)) showJudge(d, miss, now, miss.note.lane, false);
      animateField(d, now);
      if (now > 4.86) {
        d.running = false;
        d.ui.field.classList.remove('is-practicing');
        const hits = 4 - d.round.counts.miss;
        app.querySelector('#practice-status').textContent = hits === 4 ? 'All four! You’re ready for a song.' : `${hits} of 4 notes hit. Try again and tap right at the line.`;
        startButton.disabled = false;
        startButton.querySelector('span').textContent = 'Practice again';
      } else raf = requestAnimationFrame(frame);
    };
    frame();
  }

  function hit(lane) {
    if (dialog.open) return;
    const session = stage === 'game' ? game?.mode === 'running' && game : stage === 'tutorial' && drill?.running && drill;
    if (!session) return;
    const now = session === game ? audio.position() : performance.now() / 1000 - session.started;
    if (session === game) {
      if (now > game.song.duration) return;
      if (data.settings.background && !reduceMotion.matches) {
        game.mascotPress = { time: now, lift: mascotLift(game, now) };
      }
    }
    // Expire overdue notes before input, even if the event lands between paint frames.
    for (const miss of session.round.advance(now)) showJudge(session, miss, now, miss.note.lane, false);
    const event = session.round.press(lane, now);
    if (event) showJudge(session, event, now, lane, true);
    if (session === game) updateHud(game, now);
  }

  document.addEventListener('keydown', event => {
    if (dialog.open || event.ctrlKey || event.metaKey || event.altKey) return;
    if (stage === 'game' && (event.key === 'Escape' || event.key.toLowerCase() === 'p')) {
      event.preventDefault();
      if (!event.repeat) game.mode === 'running' ? pause() : resume();
      return;
    }
    if (stage === 'game' && game.mode !== 'running' && event.key === 'Tab') {
      const controls = [...app.querySelectorAll('.pause-actions button')];
      if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
      return;
    }
    const lane = keys.indexOf(event.key.toUpperCase());
    if (lane < 0 || !(game?.mode === 'running' || drill?.running)) return;
    event.preventDefault();
    if (!event.repeat && !held.has(lane)) { held.add(lane); hit(lane); }
  });
  document.addEventListener('keyup', event => held.delete(keys.indexOf(event.key.toUpperCase())));
  window.addEventListener('blur', () => held.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  app.addEventListener('pointerdown', event => {
    // Score on contact, not click, and keep secondary fingers for two-note chords.
    if (event.button !== 0 && event.pointerType !== 'touch') return;
    const lane = event.target.closest('[data-lane-zone]');
    if (lane) hit(Number(lane.dataset.laneZone));
  });
  app.addEventListener('contextmenu', event => {
    if (event.target.closest('.game-view [data-field], .is-practicing')) event.preventDefault();
  });

  document.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target || target.disabled) return;
    if (target.hasAttribute('data-lane')) {
      // Only keyboard and assistive activation use click; pointers already scored on down.
      if (event.detail === 0 && !event.pointerType) hit(Number(target.dataset.lane));
      return;
    }
    if (target.dataset.go) { if (stage === 'game') askExit(target.dataset.go); else go(target.dataset.go); return; }
    if (target.dataset.play) {
      const song = BeatTracks.find(item => item.id === target.dataset.play);
      if (song) start(song);
      return;
    }
    if (target.dataset.filter) {
      filter = target.dataset.filter;
      for (const chip of app.querySelectorAll('[data-filter]')) chip.setAttribute('aria-pressed', chip.dataset.filter === filter);
      app.querySelector('#song-collection').innerHTML = BeatTracks.filter(song => filter === 'All' || song.level === filter).map(songCard).join('');
      return;
    }
    switch (target.dataset.action) {
      case 'pause': pause(); break;
      case 'resume': resume(); break;
      case 'exit': askExit(); break;
      case 'restart': if (game) start(game.song); break;
      case 'practice': practice(); break;
      case 'test-sound': audio.unlock(data.settings).then(ok => ok ? audio.cue('perfect', 2) : notify('Audio is unavailable.')).catch(() => notify('Audio is unavailable.')); break;
      case 'reset': ask('Reset the arcade?', 'All records, stars, totals, and settings on this browser will be reset.', 'Reset data', () => { data = fresh(); audio.volume(data.settings); const ok = save(); go('settings'); notify(ok ? 'The arcade has been reset.' : 'Reset for this session only. Browser storage is unavailable.'); }); break;
      case 'cancel': dialog.close(); break;
      case 'confirm': { const action = confirmAction; confirmAction = null; dialog.close(); action?.(); break; }
    }
  });

  function updateSetting(event) {
    const el = event.target.closest('[data-setting]');
    if (!el) return;
    const id = el.dataset.setting;
    if (el.type === 'range') {
      data.settings[id] = Number(el.value);
      app.querySelector(`#value-${id}`).textContent = `${el.value}%`;
      audio.volume(data.settings);
      if (event.type === 'change' && id === 'sfx') audio.unlock(data.settings).then(ok => { if (ok) audio.cue('great', 1); }).catch(() => {});
    } else if (el.type === 'checkbox') data.settings[id] = el.checked;
    else if (id === 'difficulty' && Object.hasOwn(profiles, el.value)) data.settings.difficulty = el.value;
    chrome();
    if (event.type === 'change' && !save()) notify('Browser storage is unavailable. Settings apply to this session only.');
  }
  app.addEventListener('input', updateSetting);
  app.addEventListener('change', updateSetting);
  for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML = icon(node.dataset.icon, node.dataset.icon === 'music' ? 23 : 19);
  present('home', homeView(), false);
})();
