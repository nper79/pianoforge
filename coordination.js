/* pianoforge — Hand Coordination Arcade (7 Core Rhythms · Gamified)
   Baseado nos 7 ritmos essenciais de coordenação de mãos (RH #1–#7, LH #1–#7, Moving Notes e Combos).
   Funciona com toque multi-touch (telemóvel/tablet), clique, teclado do PC (F = Esq., J = Dir.) e piano USB MIDI. */
'use strict';

window.Coordination = (() => {
  const BARS_PER_ROUND = 4;
  const ALL4 = [1, 2, 3, 4];
  const CORE = [
    { num: 1, beats: [1], label: '1' },
    { num: 2, beats: [1, 3], label: '1 · 3' },
    { num: 3, beats: [1, 2, 3], label: '1 · 2 · 3' },
    { num: 4, beats: [1, 2], label: '1 · 2' },
    { num: 5, beats: [1, 4], label: '1 · 4' },
    { num: 6, beats: [1, 2, 4], label: '1 · 2 · 4' },
    { num: 7, beats: [1, 3, 4], label: '1 · 3 · 4' },
  ];

  const WORLDS = [
    { id: 'rh', name: 'Right Hand', subtitle: 'LH steady 1-2-3-4 · RH plays the pattern' },
    { id: 'lh', name: 'Left Hand', subtitle: 'RH steady 1-2-3-4 · LH plays the pattern' },
    { id: 'move', name: 'Moving Notes', subtitle: 'Keep the rhythm while notes change each bar' },
    { id: 'combo', name: 'Boss Combos', subtitle: 'Chain two rhythms back-to-back' },
  ];

  // Constrói os 21 desafios progressivos
  const STAGES = [
    ...CORE.map(c => ({
      id: `rh${c.num}`,
      world: 'rh',
      badge: `RH #${c.num}`,
      name: `Right Hand #${c.num}`,
      desc: `LH plays 1-2-3-4 · RH plays ${c.label}`,
      bars: [{ tag: `#${c.num}`, rh: c.beats, lh: ALL4 }],
      rhNotes: [67, 67, 67, 67], // G4
      lhNotes: [48, 48, 48, 48], // C3
      bpm: 72,
    })),
    ...CORE.map(c => ({
      id: `lh${c.num}`,
      world: 'lh',
      badge: `LH #${c.num}`,
      name: `Left Hand #${c.num}`,
      desc: `RH plays 1-2-3-4 · LH plays ${c.label}`,
      bars: [{ tag: `#${c.num}`, rh: ALL4, lh: c.beats }],
      rhNotes: [67, 67, 67, 67],
      lhNotes: [48, 48, 48, 48],
      bpm: 72,
    })),
    {
      id: 'mv1', world: 'move', badge: 'Walk #1', name: '5-Finger Walk (#1)',
      desc: 'LH walks C–D–E–F steady · RH holds beat 1',
      bars: [{ tag: '#1', rh: [1], lh: ALL4 }],
      rhNotes: [64, 65, 67, 69], // E4 F4 G4 A4
      lhNotes: [48, 50, 52, 53], // C3 D3 E3 F3
      bpm: 72,
    },
    {
      id: 'mv2', world: 'move', badge: 'Walk #2', name: 'Pop Chords Groove (#2)',
      desc: 'C – G – Am – F · LH steady · RH plays 1 & 3',
      bars: [{ tag: '#2', rh: [1, 3], lh: ALL4 }],
      rhNotes: [64, 62, 60, 65], // E4 D4 C4 F4
      lhNotes: [48, 43, 45, 41], // C3 G2 A2 F2
      bpm: 76,
    },
    {
      id: 'mv3', world: 'move', badge: 'Walk #3', name: 'Syncopated Bass (#7)',
      desc: 'C – G – Am – F · RH steady · LH plays 1, 3, 4',
      bars: [{ tag: '#7', rh: ALL4, lh: [1, 3, 4] }],
      rhNotes: [67, 67, 69, 65], // G4 G4 A4 F4
      lhNotes: [48, 43, 45, 41], // C3 G2 A2 F2
      bpm: 74,
    },
    {
      id: 'mv4', world: 'move', badge: 'Walk #4', name: 'Mind Bender Walk (#5)',
      desc: 'RH walks G–F–E–D steady · LH plays 1 & 4',
      bars: [{ tag: '#5', rh: ALL4, lh: [1, 4] }],
      rhNotes: [67, 65, 64, 62], // G4 F4 E4 D4
      lhNotes: [48, 43, 45, 41], // C3 G2 A2 F2
      bpm: 74,
    },
    {
      id: 'cb1', world: 'combo', badge: 'Combo 1', name: 'Combo: RH #1 → #2',
      desc: 'Alternate Bar A (#1) and Bar B (#2)',
      bars: [{ tag: '#1', rh: [1], lh: ALL4 }, { tag: '#2', rh: [1, 3], lh: ALL4 }],
      rhNotes: [67, 64, 67, 64],
      lhNotes: [48, 43, 48, 43],
      bpm: 74,
    },
    {
      id: 'cb2', world: 'combo', badge: 'Combo 2', name: 'Video Boss: LH #5 → #7',
      desc: 'Bar A: LH plays 1 & 4 · Bar B: LH plays 1, 3, 4',
      bars: [{ tag: '#5', rh: ALL4, lh: [1, 4] }, { tag: '#7', rh: ALL4, lh: [1, 3, 4] }],
      rhNotes: [67, 64, 69, 65],
      lhNotes: [48, 43, 45, 41],
      bpm: 74,
    },
    {
      id: 'cb3', world: 'combo', badge: 'Boss', name: 'Final Boss: Hand Switcheroo',
      desc: 'Bar A: RH plays #7 · Bar B: LH plays #7!',
      bars: [{ tag: 'RH #7', rh: [1, 3, 4], lh: ALL4 }, { tag: 'LH #7', rh: ALL4, lh: [1, 3, 4] }],
      rhNotes: [67, 67, 69, 67],
      lhNotes: [48, 43, 45, 48],
      bpm: 72,
    },
  ];

  const S = {
    open: false,
    world: 'rh',
    stage: STAGES[0],
    mode: 'rhythm', // 'step' | 'rhythm'
    bpm: 72,
    running: false,
    demo: false,
    // Estado da ronda
    stepIdx: 0, // 0 .. totalSteps-1
    totalSteps: BARS_PER_ROUND * 4,
    score: 0,
    combo: 0,
    bestCombo: 0,
    hearts: 3,
    maxHearts: 3,
    hits: 0,
    expectedHits: 0,
    mistakes: 0,
    // Estado do beat atual
    needL: false,
    needR: false,
    gotL: false,
    gotR: false,
    // Temporizador do modo Rhythm / Demo
    raf: null,
    t0: 0,
    lastBeatIdx: -99,
    beatEvaluated: new Set(),
    pendingPress: { L: 0, R: 0 }, // timestamps de toque para janela de tolerância
  };

  const getStage = id => STAGES.find(s => s.id === id) || STAGES[0];
  const noteText = m => `${noteName(m)}${Math.floor(m / 12) - 1}`;

  function isOpen() {
    return S.open && !$('#scr-coord')?.classList.contains('hidden');
  }

  function barSpecAt(stepIdx) {
    const barNum = Math.floor(stepIdx / 4);
    const beat = (stepIdx % 4) + 1;
    const pat = S.stage.bars[barNum % S.stage.bars.length];
    const rhNote = S.stage.rhNotes[barNum % S.stage.rhNotes.length];
    const lhNote = S.stage.lhNotes[barNum % S.stage.lhNotes.length];
    return {
      barNum,
      patIdx: barNum % S.stage.bars.length,
      beat,
      needR: pat.rh.includes(beat),
      needL: pat.lh.includes(beat),
      rhNote,
      lhNote,
    };
  }

  function countExpectedHits() {
    let n = 0;
    for (let i = 0; i < S.totalSteps; i++) {
      const b = barSpecAt(i);
      if (b.needL) n++;
      if (b.needR) n++;
    }
    return n;
  }

  function masteryStats() {
    let done = 0, stars = 0;
    for (const st of STAGES) {
      const b = me?.best?.['coord|' + st.id];
      if (b?.stars) { done++; stars += b.stars; }
    }
    return { done, total: STAGES.length, stars };
  }

  function open(stageId) {
    const st = getStage(stageId || me?.coordStage || 'rh1');
    S.stage = st;
    S.world = st.world;
    S.bpm = me?.coordBpm || st.bpm || 72;
    S.mode = me?.coordMode || 'rhythm';
    S.open = true;
    if (history.state?.pf !== 'coord') history.pushState({ pf: 'coord' }, '', '#coord');
    show('scr-coord');
    audio();
    loadPiano();
    loadGrand();
    renderWorlds();
    renderStagePills();
    loadStage(st, false);
  }

  function close() {
    if (!S.open) return;
    stopLoop();
    S.open = false;
    show('scr-library');
    renderLibrary();
  }

  function stopLoop() {
    if (S.raf) { cancelAnimationFrame(S.raf); S.raf = null; }
    S.running = false;
    S.demo = false;
    syncStartButtons();
  }

  function renderWorlds() {
    const el = $('#co-worlds');
    if (!el) return;
    el.innerHTML = WORLDS.map(w => {
      const list = STAGES.filter(s => s.world === w.id);
      const cleared = list.filter(s => me?.best?.['coord|' + s.id]?.stars).length;
      return `<button type="button" data-w="${w.id}" class="${w.id === S.world ? 'on' : ''}">${w.name}<b>${cleared}/${list.length}</b></button>`;
    }).join('');
    el.querySelectorAll('button').forEach(b => {
      b.onclick = () => {
        S.world = b.dataset.w;
        const first = STAGES.find(s => s.world === S.world);
        renderWorlds();
        renderStagePills();
        if (first) loadStage(first, false);
      };
    });
  }

  function renderStagePills() {
    const el = $('#co-stages');
    if (!el) return;
    const list = STAGES.filter(s => s.world === S.world);
    el.innerHTML = list.map(st => {
      const b = me?.best?.['coord|' + st.id];
      const starHtml = b?.stars ? `<span class="co-st">${'★'.repeat(b.stars)}</span>` : '';
      return `<button type="button" data-id="${st.id}" class="co-pill${st.id === S.stage.id ? ' on' : ''}${b?.stars ? ' cleared' : ''}"><span>${st.badge}</span>${starHtml}</button>`;
    }).join('');
    el.querySelectorAll('button').forEach(b => {
      b.onclick = () => loadStage(getStage(b.dataset.id), false);
    });
  }

  function renderGrid() {
    const wrap = $('#co-grids');
    if (!wrap) return;
    const isCombo = S.stage.bars.length > 1;
    wrap.classList.toggle('combo', isCombo);
    wrap.innerHTML = S.stage.bars.map((pat, pIdx) => {
      const row = (hand, arr, label) => `<div class="co-row ${hand}">
        <div class="co-hand">${label}</div>
        ${[1, 2, 3, 4].map(beat => {
          const active = arr.includes(beat);
          return `<div class="co-cell ${active ? 'act' : 'rest'}" data-p="${pIdx}" data-h="${hand}" data-b="${beat}">
            <span class="co-num">${beat}</span>
            <span class="co-mark" aria-hidden="true"></span>
          </div>`;
        }).join('')}
      </div>`;
      return `<div class="co-grid" data-p="${pIdx}">
        <div class="co-grid-tag">${pat.tag}${isCombo ? (pIdx === 0 ? ' · Bar A' : ' · Bar B') : ''}</div>
        ${row('R', pat.rh, 'RH')}
        ${row('L', pat.lh, 'LH')}
      </div>`;
    }).join('');
  }

  function loadStage(st, autoStart = false) {
    stopLoop();
    S.stage = st;
    S.world = st.world;
    if (me) { me.coordStage = st.id; saveProfiles(); }
    S.totalSteps = BARS_PER_ROUND * 4;
    S.stepIdx = 0;
    S.score = 0;
    S.combo = 0;
    S.bestCombo = 0;
    S.hearts = S.maxHearts;
    S.hits = 0;
    S.mistakes = 0;
    S.expectedHits = countExpectedHits();
    S.beatEvaluated.clear();

    $('#co-result').classList.add('hidden');
    $('#co-play-area').classList.remove('hidden');
    $('#co-stage-title').textContent = st.name;
    $('#co-stage-desc').textContent = st.desc;

    renderWorlds();
    renderStagePills();
    renderGrid();
    updatePadNotes(0);
    syncHud();
    syncModeButtons();
    setBanner('Press Start to play, or Demo to listen first.', '');

    if (autoStart) startGame();
  }

  function updatePadNotes(stepIdx) {
    const b = barSpecAt(stepIdx);
    const lNote = $('#co-pad-l-note'), rNote = $('#co-pad-r-note');
    if (lNote) lNote.textContent = noteText(b.lhNote);
    if (rNote) rNote.textContent = noteText(b.rhNote);
  }

  function syncHud() {
    const m = masteryStats();
    $('#co-mastery').textContent = `${m.done} / ${m.total} mastered · ★ ${m.stars}`;
    $('#co-score').textContent = S.score;
    const mult = Math.min(4, 1 + Math.floor(S.combo / 4));
    $('#co-combo').textContent = S.combo ? `${S.combo} (×${mult})` : '0';
    $('#co-combo-box').classList.toggle('hot', S.combo >= 4);
    $('#co-hearts').innerHTML = S.mode === 'step'
      ? '<span class="co-inf">Step mode</span>'
      : Array.from({ length: S.maxHearts }, (_, i) => `<span class="co-heart${i < S.hearts ? ' on' : ''}">♥</span>`).join('');
    const barNow = Math.min(BARS_PER_ROUND, Math.floor(S.stepIdx / 4) + 1);
    $('#co-bar-lbl').textContent = `Bar ${barNow} / ${BARS_PER_ROUND}`;
    $('#co-bar-fill').style.width = `${Math.min(100, (S.stepIdx / S.totalSteps) * 100)}%`;
    $('#co-bpm').value = S.bpm;
    $('#co-bpm-v').textContent = `${S.bpm} BPM`;
  }

  function syncModeButtons() {
    document.querySelectorAll('#co-mode button').forEach(b => b.classList.toggle('on', b.dataset.v === S.mode));
    $('#co-bpm-wrap').classList.toggle('hidden', S.mode === 'step');
    syncStartButtons();
  }

  function syncStartButtons() {
    const startBtn = $('#co-start');
    const demoBtn = $('#co-demo');
    if (startBtn) startBtn.textContent = S.running && !S.demo ? 'Stop' : (S.mode === 'step' ? 'Start Step Practice' : 'Start Challenge');
    if (demoBtn) demoBtn.classList.toggle('on', S.demo);
  }

  function setBanner(txt, cls) {
    const el = $('#co-banner');
    if (!el) return;
    el.textContent = txt;
    el.className = 'co-banner' + (cls ? ' ' + cls : '');
  }

  function clearCellClasses(clsList = ['cur', 'ok', 'bad']) {
    document.querySelectorAll('#co-grids .co-cell').forEach(c => {
      c.classList.remove(...clsList);
      if (clsList.includes('ok') || clsList.includes('bad')) {
        const mk = c.querySelector('.co-mark');
        if (mk) mk.textContent = '';
      }
    });
  }

  function cellEl(patIdx, hand, beat) {
    return document.querySelector(`#co-grids .co-cell[data-p="${patIdx}"][data-h="${hand}"][data-b="${beat}"]`);
  }

  function flashPad(hand, cls) {
    const pad = $(hand === 'L' ? '#co-pad-l' : '#co-pad-r');
    if (!pad) return;
    pad.classList.remove('ok', 'bad', 'hit');
    void pad.offsetWidth;
    pad.classList.add(cls);
    clearTimeout(pad._t);
    pad._t = setTimeout(() => pad.classList.remove(cls), 240);
  }

  function highlightCurrentBeat(stepIdx) {
    clearCellClasses(['cur']);
    const b = barSpecAt(stepIdx);
    const cR = cellEl(b.patIdx, 'R', b.beat);
    const cL = cellEl(b.patIdx, 'L', b.beat);
    if (cR) cR.classList.add('cur');
    if (cL) cL.classList.add('cur');
    updatePadNotes(stepIdx);
    // Mostra dica visual nos pads em Step Mode
    $('#co-pad-l')?.classList.toggle('cue', S.mode === 'step' && S.running && b.needL && !S.gotL);
    $('#co-pad-r')?.classList.toggle('cue', S.mode === 'step' && S.running && b.needR && !S.gotR);
  }

  function markCell(patIdx, hand, beat, ok) {
    const el = cellEl(patIdx, hand, beat);
    if (!el) return;
    el.classList.remove('ok', 'bad');
    el.classList.add(ok ? 'ok' : 'bad');
    const mk = el.querySelector('.co-mark');
    if (mk) mk.textContent = ok ? '✓' : '✗';
  }

  // ---------- DEMO (ouvir o padrão antes de tentar) ----------
  function toggleDemo() {
    if (S.demo) { stopLoop(); setBanner('Demo stopped. Ready when you are!', ''); return; }
    stopLoop();
    audio();
    S.demo = true;
    S.running = true;
    clearCellClasses(['cur', 'ok', 'bad']);
    const demoBars = Math.max(2, S.stage.bars.length * 2);
    const total = demoBars * 4;
    const spb = 60 / S.bpm;
    S.t0 = performance.now() / 1000 + 0.15;
    S.lastBeatIdx = -1;
    syncStartButtons();
    setBanner('Listening to demo… watch how the hands line up!', 'hint');

    const tick = () => {
      if (!S.demo) return;
      const elapsed = performance.now() / 1000 - S.t0;
      const idx = Math.floor(elapsed / spb);
      if (idx >= total) {
        stopLoop();
        clearCellClasses(['cur', 'ok', 'bad']);
        setBanner('Now it is your turn — press Start!', 'ok');
        return;
      }
      if (idx >= 0 && idx !== S.lastBeatIdx) {
        S.lastBeatIdx = idx;
        if (idx % (S.stage.bars.length * 4) === 0) clearCellClasses(['ok', 'bad']);
        const b = barSpecAt(idx);
        highlightCurrentBeat(idx);
        click(b.beat === 1);
        if (b.needL) { playTone(b.lhNote, spb * 0.65, 0.72); flashPad('L', 'ok'); markCell(b.patIdx, 'L', b.beat, true); }
        if (b.needR) { playTone(b.rhNote, spb * 0.65, 0.80); flashPad('R', 'ok'); markCell(b.patIdx, 'R', b.beat, true); }
      }
      S.raf = requestAnimationFrame(tick);
    };
    S.raf = requestAnimationFrame(tick);
  }

  // ---------- INICIAR JOGO (Step Mode ou Rhythm Challenge) ----------
  function startGame() {
    if (S.running && !S.demo) { stopLoop(); clearCellClasses(['cur']); setBanner('Paused. Press Start to try again.', ''); return; }
    stopLoop();
    audio();
    S.stepIdx = 0;
    S.score = 0;
    S.combo = 0;
    S.bestCombo = 0;
    S.hearts = S.maxHearts;
    S.hits = 0;
    S.mistakes = 0;
    S.expectedHits = countExpectedHits();
    S.beatEvaluated.clear();
    S.pendingPress = { L: 0, R: 0 };
    S.running = true;
    S.demo = false;

    $('#co-result').classList.add('hidden');
    $('#co-play-area').classList.remove('hidden');
    clearCellClasses(['cur', 'ok', 'bad']);
    syncHud();
    syncStartButtons();

    if (S.mode === 'step') {
      prepareStep(0);
    } else {
      startRhythmLoop();
    }
  }

  // --- MODO 1: STEP (espera pela(s) mão(s) certa(s) em cada tempo) ---
  function prepareStep(idx) {
    if (idx >= S.totalSteps) { finishRound(true); return; }
    S.stepIdx = idx;
    if (idx % (S.stage.bars.length * 4) === 0) clearCellClasses(['ok', 'bad']);
    const b = barSpecAt(idx);
    S.needL = b.needL;
    S.needR = b.needR;
    S.gotL = false;
    S.gotR = false;
    highlightCurrentBeat(idx);
    syncHud();
    const prompt = (b.needL && b.needR)
      ? `Beat ${b.beat}: Play BOTH hands together!`
      : b.needL
        ? `Beat ${b.beat}: LEFT hand only!`
        : `Beat ${b.beat}: RIGHT hand only!`;
    setBanner(prompt, '');
  }

  function handleStepInput(hand) {
    const b = barSpecAt(S.stepIdx);
    const need = hand === 'L' ? S.needL : S.needR;
    const already = hand === 'L' ? S.gotL : S.gotR;
    const note = hand === 'L' ? b.lhNote : b.rhNote;

    if (!need) {
      S.mistakes++;
      S.combo = 0;
      playTone(note - 1, 0.18, 0.45);
      flashPad(hand, 'bad');
      markCell(b.patIdx, hand, b.beat, false);
      setBanner(hand === 'R' ? `Hold! Beat ${b.beat} is LEFT hand only.` : `Hold! Beat ${b.beat} is RIGHT hand only.`, 'bad');
      syncHud();
      return;
    }
    if (already) return;

    if (hand === 'L') S.gotL = true; else S.gotR = true;
    playTone(note, 0.45, hand === 'R' ? 0.8 : 0.72);
    flashPad(hand, 'ok');
    markCell(b.patIdx, hand, b.beat, true);
    S.hits++;
    S.combo++;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    const mult = Math.min(4, 1 + Math.floor(S.combo / 4));
    S.score += 100 * mult;
    syncHud();

    const done = (!S.needL || S.gotL) && (!S.needR || S.gotR);
    if (done) {
      $('#co-pad-l')?.classList.remove('cue');
      $('#co-pad-r')?.classList.remove('cue');
      setBanner(`✓ Beat ${b.beat} nailed!`, 'ok');
      setTimeout(() => {
        if (S.running && S.mode === 'step') prepareStep(S.stepIdx + 1);
      }, 170);
    } else {
      highlightCurrentBeat(S.stepIdx);
    }
  }

  // --- MODO 2: RHYTHM CHALLENGE (metrónomo ao vivo + combo + corações) ---
  function startRhythmLoop() {
    const spb = 60 / S.bpm;
    // 4 tempos de contagem inicial (-4, -3, -2, -1) depois 0..totalSteps-1
    S.t0 = performance.now() / 1000 + 4 * spb;
    S.lastBeatIdx = -5;
    S.beatState = Array.from({ length: S.totalSteps }, () => ({ gotL: false, gotR: false, badL: false, badR: false, closed: false }));
    setBanner('Get ready… 1 · 2 · 3 · 4', 'hint');

    const tick = () => {
      if (!S.running || S.demo) return;
      const now = performance.now() / 1000;
      const beatF = (now - S.t0) / spb;
      const curIdx = Math.floor(beatF);

      // Contagem inicial (-4..-1)
      if (curIdx < 0 && curIdx !== S.lastBeatIdx) {
        S.lastBeatIdx = curIdx;
        const cNum = 5 + curIdx; // 1, 2, 3, 4
        click(cNum === 1);
        setBanner(`Count in: ${cNum}…`, 'hint');
      }

      // Avança nos tempos ativos (0..totalSteps-1)
      if (curIdx >= 0 && curIdx < S.totalSteps && curIdx !== S.lastBeatIdx) {
        S.lastBeatIdx = curIdx;
        S.stepIdx = curIdx;
        if (curIdx % (S.stage.bars.length * 4) === 0) clearCellClasses(['ok', 'bad']);
        const b = barSpecAt(curIdx);
        highlightCurrentBeat(curIdx);
        click(b.beat === 1);
        syncHud();
        if (curIdx === 0) setBanner('GO! Follow the beat!', 'ok');
      }

      // Fecha tempos cuja janela de tolerância (+0.38 de batida) já terminou
      for (let i = 0; i < S.totalSteps; i++) {
        const st = S.beatState[i];
        if (st.closed) continue;
        if (beatF > i + 0.38) {
          st.closed = true;
          const b = barSpecAt(i);
          let missed = false;
          if (b.needL && !st.gotL) { markCell(b.patIdx, 'L', b.beat, false); missed = true; }
          if (b.needR && !st.gotR) { markCell(b.patIdx, 'R', b.beat, false); missed = true; }
          if (missed) {
            S.mistakes++;
            S.combo = 0;
            S.hearts = Math.max(0, S.hearts - 1);
            setBanner(`Missed beat ${b.beat} — stay on the pulse!`, 'bad');
            syncHud();
            if (S.hearts <= 0) { finishRound(false); return; }
          }
        }
      }

      if (beatF >= S.totalSteps + 0.42) {
        S.stepIdx = S.totalSteps;
        syncHud();
        finishRound(true);
        return;
      }
      S.raf = requestAnimationFrame(tick);
    };
    S.raf = requestAnimationFrame(tick);
  }

  function handleRhythmInput(hand) {
    const spb = 60 / S.bpm;
    const now = performance.now() / 1000;
    const beatF = (now - S.t0) / spb;
    const nearest = Math.round(beatF);
    const err = Math.abs(beatF - nearest);

    // Ignorar toques durante a contagem inicial (antes do beat -0.38)
    if (beatF < -0.38) {
      playTone(hand === 'L' ? S.stage.lhNotes[0] : S.stage.rhNotes[0], 0.3, 0.65);
      flashPad(hand, 'hit');
      return;
    }
    if (nearest < 0 || nearest >= S.totalSteps) return;

    const b = barSpecAt(nearest);
    const st = S.beatState[nearest];
    const note = hand === 'L' ? b.lhNote : b.rhNote;
    const need = hand === 'L' ? b.needL : b.needR;
    const got = hand === 'L' ? st.gotL : st.gotR;

    if (err <= 0.38 && need && !got) {
      if (hand === 'L') st.gotL = true; else st.gotR = true;
      playTone(note, spb * 0.6, hand === 'R' ? 0.82 : 0.74);
      flashPad(hand, 'ok');
      markCell(b.patIdx, hand, b.beat, true);
      S.hits++;
      S.combo++;
      S.bestCombo = Math.max(S.bestCombo, S.combo);
      const mult = Math.min(4, 1 + Math.floor(S.combo / 4));
      const pts = (err < 0.16 ? 120 : 80) * mult;
      S.score += pts;
      setBanner(err < 0.16 ? `✓ Perfect! +${pts}` : `✓ Good! +${pts}`, 'ok');
      syncHud();
    } else if (!need && err <= 0.38) {
      // Tocou na mão errada / tempo silencioso!
      S.mistakes++;
      S.combo = 0;
      S.hearts = Math.max(0, S.hearts - 1);
      playTone(note - 1, 0.18, 0.4);
      flashPad(hand, 'bad');
      markCell(b.patIdx, hand, b.beat, false);
      setBanner(`Oops! ${hand === 'R' ? 'Right' : 'Left'} hand rests on beat ${b.beat}.`, 'bad');
      syncHud();
      if (S.hearts <= 0) finishRound(false);
    } else {
      // Fora de tempo
      playTone(note, 0.25, 0.55);
      flashPad(hand, 'bad');
      setBanner('Slightly off-beat — listen to the click!', 'bad');
    }
  }

  function triggerHand(hand, fromMidi = false) {
    if (!isOpen()) return;
    if (!S.running || S.demo) {
      // Preview tactile sound when idle
      const b = barSpecAt(0);
      if (!fromMidi) playTone(hand === 'L' ? b.lhNote : b.rhNote, 0.4, 0.7);
      flashPad(hand, 'hit');
      return;
    }
    if (S.mode === 'step') handleStepInput(hand);
    else handleRhythmInput(hand);
  }

  function onMidiInput(m) {
    if (!isOpen()) return;
    // Qualquer tecla abaixo de Dó4 (60) = Mão Esquerda; Dó4 ou acima = Mão Direita
    triggerHand(m < 60 ? 'L' : 'R', true);
  }

  function onKeyDown(e) {
    if (!isOpen() || e.repeat) return false;
    if (e.code === 'Space') { e.preventDefault(); startGame(); return true; }
    if (['KeyA', 'KeyS', 'KeyD', 'KeyF'].includes(e.code)) { e.preventDefault(); triggerHand('L'); return true; }
    if (['KeyJ', 'KeyK', 'KeyL', 'Semicolon'].includes(e.code)) { e.preventDefault(); triggerHand('R'); return true; }
    return false;
  }

  function finishRound(completed) {
    stopLoop();
    $('#co-pad-l')?.classList.remove('cue');
    $('#co-pad-r')?.classList.remove('cue');

    const acc = S.expectedHits ? Math.max(0, Math.min(100, Math.round((S.hits / (S.expectedHits + S.mistakes)) * 100))) : 100;
    const stars = !completed ? 0 : (acc >= 92 && S.mistakes <= 1) ? 3 : acc >= 75 ? 2 : 1;

    if (completed && me) {
      const k = 'coord|' + S.stage.id;
      const prev = me.best[k];
      if (!prev || stars > prev.stars || S.score > (prev.score || 0)) {
        me.best[k] = { stars: Math.max(stars, prev?.stars || 0), score: Math.max(S.score, prev?.score || 0), bpm: S.bpm };
        saveProfiles();
      }
    }
    renderWorlds();
    renderStagePills();
    syncHud();

    const curIdx = STAGES.findIndex(x => x.id === S.stage.id);
    const nextSt = STAGES[curIdx + 1];
    $('#co-play-area').classList.add('hidden');
    const res = $('#co-result');
    res.innerHTML = `<div class="result">
      <div class="stars">${'★'.repeat(stars)}<span class="off">${'★'.repeat(3 - stars)}</span></div>
      <h3>${!completed ? 'Out of hearts!' : stars === 3 ? 'Superhuman sync!' : stars === 2 ? 'Great coordination!' : 'Stage cleared!'}</h3>
      <p>${S.stage.name} · ${S.mode === 'step' ? 'Step Practice' : S.bpm + ' BPM'}</p>
      <p><b>${S.score}</b> pts · <b>${acc}%</b> accuracy · best streak <b>${S.bestCombo}</b></p>
      <div class="row">
        <button class="btn primary" id="co-retry" type="button">${completed ? 'Play again' : 'Try again'}</button>
        ${completed && nextSt ? `<button class="btn" id="co-next" type="button">Next: ${nextSt.badge}</button>` : ''}
        ${!completed && S.mode === 'rhythm' ? `<button class="btn" id="co-try-step" type="button">Practice in Step mode</button>` : ''}
        <button class="btn" id="co-back-lib" type="button">Back to library</button>
      </div>
    </div>`;
    res.classList.remove('hidden');
    $('#co-retry').onclick = () => loadStage(S.stage, true);
    if (completed && nextSt) $('#co-next').onclick = () => loadStage(nextSt, false);
    if (!completed && S.mode === 'rhythm') {
      $('#co-try-step').onclick = () => { S.mode = 'step'; if (me) { me.coordMode = 'step'; saveProfiles(); } loadStage(S.stage, true); };
    }
    $('#co-back-lib').onclick = close;
  }

  function bindUi() {
    $('#co-back').onclick = () => { if (history.state?.pf === 'coord') history.back(); else close(); };
    $('#co-start').onclick = startGame;
    $('#co-demo').onclick = toggleDemo;
    $('#co-mode').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      S.mode = b.dataset.v;
      if (me) { me.coordMode = S.mode; saveProfiles(); }
      loadStage(S.stage, false);
    };
    $('#co-bpm').oninput = e => {
      S.bpm = +e.target.value;
      if (me) { me.coordBpm = S.bpm; saveProfiles(); }
      $('#co-bpm-v').textContent = `${S.bpm} BPM`;
      if (S.running) loadStage(S.stage, false);
    };
    // Multi-touch pads (pointerdown permite carregar nos 2 pads ao mesmo tempo no telemóvel!)
    $('#co-pad-l').addEventListener('pointerdown', e => { e.preventDefault(); triggerHand('L'); });
    $('#co-pad-r').addEventListener('pointerdown', e => { e.preventDefault(); triggerHand('R'); });
  }

  bindUi();

  return { STAGES, WORLDS, open, close, isOpen, onMidiInput, onKeyDown, masteryStats };
})();
