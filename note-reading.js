/* pianoforge — Note Reading (Sheet Music Quiz)
   Mostra uma nota numa partitura (Clave de Sol, Clave de Fá ou Pauta Grande) e o aluno clica/toca na tecla certa.
   Funciona com clique/toque no ecrã, piano USB MIDI e teclado do computador. */
'use strict';

window.NoteReading = (() => {
  const ROUND_LEN = 15;
  const WHITE_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);
  const NAT = (lo, hi) => {
    const out = [];
    for (let m = lo; m <= hi; m++) if (WHITE_PCS.has(m % 12)) out.push(m);
    return out;
  };
  const ALL = (lo, hi) => {
    const out = [];
    for (let m = lo; m <= hi; m++) out.push(m);
    return out;
  };

  const LEVELS = [
    { id: 'treble5', name: 'Treble · 5 notes (C4–G4)', clef: 'treble', notes: NAT(60, 67), kbLo: 60, kbHi: 72 },
    { id: 'treble8', name: 'Treble · Full octave (C4–C5)', clef: 'treble', notes: NAT(60, 72), kbLo: 60, kbHi: 72 },
    { id: 'trebleExt', name: 'Treble · Extended (C4–G5)', clef: 'treble', notes: NAT(60, 79), kbLo: 60, kbHi: 79 },
    { id: 'bass5', name: 'Bass · 5 notes (F3–C4)', clef: 'bass', notes: NAT(53, 60), kbLo: 48, kbHi: 60 },
    { id: 'bass8', name: 'Bass · Full octave (C3–C4)', clef: 'bass', notes: NAT(48, 60), kbLo: 48, kbHi: 60 },
    { id: 'grand', name: 'Grand Staff (C3–C5)', clef: 'grand', notes: NAT(48, 72), kbLo: 48, kbHi: 72 },
    { id: 'sharps', name: 'Treble · With sharps (♯)', clef: 'treble', notes: ALL(60, 72), kbLo: 60, kbHi: 72 },
  ];

  const S = {
    open: false,
    level: LEVELS[0],
    target: 60,
    targetClef: 'treble',
    idx: 0,
    correct: 0,
    attempts: 0,
    streak: 0,
    bestStreak: 0,
    missesHere: 0,
    locked: false,
    hintShown: false,
    showLabels: true,
    solfege: false,
    timer: null,
  };

  const getLevel = id => LEVELS.find(l => l.id === id) || LEVELS[0];
  const fullName = m => {
    const names = S.solfege ? SOLFA : LETTERS;
    const oct = Math.floor(m / 12) - 1;
    return names[pc(m)] + oct;
  };
  const shortName = m => (S.solfege ? SOLFA : LETTERS)[pc(m)];

  function isOpen() {
    return S.open && !$('#scr-read')?.classList.contains('hidden');
  }

  function populatePicker() {
    const sel = $('#nr-level');
    if (!sel) return;
    sel.replaceChildren(...LEVELS.map(lv => {
      const b = me?.best?.['note-reading|' + lv.id];
      const st = b?.stars ? ' · ' + '★'.repeat(b.stars) : '';
      return new Option(lv.name + st, lv.id);
    }));
    sel.value = S.level.id;
  }

  function open(levelId) {
    S.level = getLevel(levelId || me?.nrLevel || 'treble5');
    S.solfege = (me?.settings?.label === 'solfege');
    S.showLabels = me?.nrLabels !== false;
    S.open = true;
    if (me) {
      me.nrLevel = S.level.id;
      saveProfiles();
    }
    populatePicker();
    if (history.state?.pf !== 'read') history.pushState({ pf: 'read' }, '', '#read');
    show('scr-read');
    audio();
    loadPiano();
    loadGrand();
    startRound();
  }

  function close() {
    if (!S.open) return;
    clearTimeout(S.timer);
    S.open = false;
    show('scr-library');
    renderLibrary();
  }

  function startRound() {
    clearTimeout(S.timer);
    S.idx = 0;
    S.correct = 0;
    S.attempts = 0;
    S.streak = 0;
    S.bestStreak = 0;
    S.locked = false;
    $('#nr-result').classList.add('hidden');
    $('#nr-stage').classList.remove('hidden');
    kbBase = S.level.kbLo;
    syncUi();
    renderKeyboard();
    nextNote(true);
  }

  function pickNextMidi() {
    const pool = S.level.notes;
    if (pool.length <= 1) return pool[0];
    let m = S.target;
    for (let i = 0; i < 8 && m === S.target; i++) {
      m = pool[Math.floor(Math.random() * pool.length)];
    }
    return m;
  }

  function nextNote(first = false) {
    S.locked = false;
    S.missesHere = 0;
    S.hintShown = false;
    S.target = first ? S.level.notes[Math.floor(Math.random() * S.level.notes.length)] : pickNextMidi();
    if (S.level.clef === 'grand') {
      S.targetClef = S.target > 60 ? 'treble' : S.target < 60 ? 'bass' : (Math.random() < 0.5 ? 'treble' : 'bass');
    } else {
      S.targetClef = S.level.clef;
    }
    clearKeyStates();
    renderStaff('idle');
    setFeedback('Click or play the note shown on the staff', '');
    syncUi();
  }

  function setFeedback(text, cls) {
    const el = $('#nr-feedback');
    if (!el) return;
    el.textContent = text;
    el.className = 'nr-feedback' + (cls ? ' ' + cls : '');
  }

  function syncUi() {
    const prog = Math.min(S.idx, ROUND_LEN);
    $('#nr-progress').textContent = `${Math.min(S.idx + 1, ROUND_LEN)} / ${ROUND_LEN}`;
    $('#nr-bar-fill').style.width = `${(prog / ROUND_LEN) * 100}%`;
    $('#nr-streak').textContent = S.streak;
    $('#nr-acc').textContent = S.attempts ? Math.round((S.correct / S.attempts) * 100) + '%' : '–';
    const labBtn = $('#nr-labels');
    labBtn.classList.toggle('on', S.showLabels);
    labBtn.textContent = S.showLabels ? 'Key names: on' : 'Key names: off';
    const solBtn = $('#nr-solfege');
    solBtn.textContent = S.solfege ? 'Do Re Mi' : 'C D E';
    solBtn.classList.toggle('on', S.solfege);
  }

  // ---------- Partitura SVG ----------
  function renderStaff(state = 'idle') {
    const box = $('#nr-staff');
    if (!box) return;
    const grand = S.level.clef === 'grand';
    const step = 9; // meio espaço (1 grau diatónico); distância entre linhas = 18px
    const W = 420;
    const H = grand ? 252 : 168;
    const xL = 56, xR = W - 36, noteX = 236;

    const yTrebleE4 = grand ? 104 : 114;
    const yBassG2 = grand ? 216 : 114;

    const linesFor = yBottom => [0, 1, 2, 3, 4].map(i =>
      `<line x1="${xL}" y1="${yBottom - i * step * 2}" x2="${xR}" y2="${yBottom - i * step * 2}" class="st-line"/>`
    ).join('');

    let svg = '';
    if (grand) {
      svg += linesFor(yTrebleE4);
      svg += linesFor(yBassG2);
      // barra esquerda + chave
      svg += `<line x1="${xL}" y1="${yTrebleE4 - 8 * step}" x2="${xL}" y2="${yBassG2}" class="st-bar"/>`;
      svg += `<line x1="${xR}" y1="${yTrebleE4 - 8 * step}" x2="${xR}" y2="${yBassG2}" class="st-bar"/>`;
      svg += `<text x="${xL + 10}" y="${yTrebleE4 - 2 * step + 10}" class="st-clef treble">&#x1D11E;</text>`;
      svg += `<text x="${xL + 12}" y="${yBassG2 - 6 * step + 14}" class="st-clef bass">&#x1D122;</text>`;
    } else if (S.level.clef === 'treble') {
      svg += linesFor(yTrebleE4);
      svg += `<line x1="${xL}" y1="${yTrebleE4 - 8 * step}" x2="${xL}" y2="${yTrebleE4}" class="st-bar"/>`;
      svg += `<line x1="${xR}" y1="${yTrebleE4 - 8 * step}" x2="${xR}" y2="${yTrebleE4}" class="st-bar"/>`;
      svg += `<text x="${xL + 10}" y="${yTrebleE4 - 2 * step + 10}" class="st-clef treble">&#x1D11E;</text>`;
    } else {
      svg += linesFor(yBassG2);
      svg += `<line x1="${xL}" y1="${yBassG2 - 8 * step}" x2="${xL}" y2="${yBassG2}" class="st-bar"/>`;
      svg += `<line x1="${xR}" y1="${yBassG2 - 8 * step}" x2="${xR}" y2="${yBassG2}" class="st-bar"/>`;
      svg += `<text x="${xL + 12}" y="${yBassG2 - 6 * step + 14}" class="st-clef bass">&#x1D122;</text>`;
    }

    // Posição exata da nota
    const d = dia(S.target);
    const isT = S.targetClef === 'treble';
    const refD = isT ? 30 : 18; // E4=30 na Clave de Sol; G2=18 na Clave de Fá
    const refY = isT ? yTrebleE4 : yBassG2;
    const ny = refY - (d - refD) * step;

    // Linhas suplementares (acima ou abaixo das 5 linhas)
    let ledgers = '';
    for (let ld = refD - 2; ld >= d; ld -= 2) {
      const ly = refY - (ld - refD) * step;
      ledgers += `<line x1="${noteX - 20}" y1="${ly}" x2="${noteX + 20}" y2="${ly}" class="st-ledger"/>`;
    }
    for (let ld = refD + 10; ld <= d; ld += 2) {
      const ly = refY - (ld - refD) * step;
      ledgers += `<line x1="${noteX - 20}" y1="${ly}" x2="${noteX + 20}" y2="${ly}" class="st-ledger"/>`;
    }

    // Haste (para cima se abaixo da 3.ª linha, para baixo se na 3.ª linha ou acima)
    const midD = refD + 4;
    const stemUp = d < midD;
    const stemX = stemUp ? noteX + 10.5 : noteX - 10.5;
    const stemY2 = stemUp ? ny - 48 : ny + 48;

    const sharp = isBlack(S.target)
      ? `<text x="${noteX - 28}" y="${ny + 8}" class="st-acc">♯</text>`
      : '';

    const noteLabel = (state === 'ok' || S.hintShown)
      ? `<text x="${noteX + 24}" y="${ny + 5}" class="st-hint-lbl ${state}">${state === 'ok' ? '✓ ' : ''}${fullName(S.target)}</text>`
      : '';

    svg += ledgers;
    svg += `<g class="st-note ${state}">
      ${sharp}
      <ellipse cx="${noteX}" cy="${ny}" rx="11.5" ry="8.2" transform="rotate(-18 ${noteX} ${ny})" class="st-head"/>
      <line x1="${stemX}" y1="${ny}" x2="${stemX}" y2="${stemY2}" class="st-stem"/>
      ${noteLabel}
    </g>`;

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="nr-svg" aria-label="Sheet music staff showing a note">${svg}</svg>`;
  }

  // ---------- Teclado interativo SVG ----------
  function renderKeyboard() {
    const box = $('#nr-kb');
    if (!box) return;
    const lo = S.level.kbLo, hi = S.level.kbHi;
    const whites = [];
    for (let m = lo; m <= hi; m++) if (!isBlack(m)) whites.push(m);
    const kw = 52, kh = 186, bw = 32, bh = 114;
    const W = whites.length * kw;

    let whiteSvg = '', blackSvg = '';
    whites.forEach((m, i) => {
      const x = i * kw;
      const isC4 = m === 60;
      const lbl = S.showLabels ? `<text x="${x + kw / 2}" y="${kh - 14}" class="kb-lbl${isC4 ? ' c4' : ''}">${shortName(m)}${isC4 ? '4' : ''}</text>` : '';
      const dot = isC4 ? `<circle cx="${x + kw / 2}" cy="${kh - (S.showLabels ? 34 : 18)}" r="3.5" class="kb-c4-dot"/>` : '';
      whiteSvg += `<g class="kb-key white" data-m="${m}" role="button" tabindex="0" aria-label="${fullName(m)}">
        <rect x="${x + 1}" y="1" width="${kw - 2}" height="${kh - 2}" rx="6"/>
        ${dot}${lbl}
      </g>`;
      // Tecla preta à direita desta branca?
      if (m + 1 <= hi && isBlack(m + 1)) {
        const bx = x + kw - bw / 2;
        const blbl = S.showLabels ? `<text x="${bx + bw / 2}" y="${bh - 12}" class="kb-lbl dark">${shortName(m + 1)}</text>` : '';
        blackSvg += `<g class="kb-key black" data-m="${m + 1}" role="button" tabindex="0" aria-label="${fullName(m + 1)}">
          <rect x="${bx}" y="1" width="${bw}" height="${bh}" rx="5"/>
          ${blbl}
        </g>`;
      }
    });

    box.innerHTML = `<svg viewBox="0 0 ${W} ${kh}" class="nr-kb-svg">${whiteSvg}${blackSvg}</svg>`;
    box.querySelectorAll('.kb-key').forEach(g => {
      const m = Number(g.dataset.m);
      g.addEventListener('pointerdown', e => {
        e.preventDefault();
        onInput(m, 'touch');
      });
      g.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onInput(m, 'keys');
        }
      });
    });
  }

  function clearKeyStates() {
    document.querySelectorAll('#nr-kb .kb-key').forEach(k => k.classList.remove('ok', 'bad', 'hint'));
  }

  function markKey(m, cls, autoClearMs = 0) {
    const el = document.querySelector(`#nr-kb .kb-key[data-m="${m}"]`);
    if (!el) return;
    el.classList.add(cls);
    if (autoClearMs) setTimeout(() => el.classList.remove(cls), autoClearMs);
  }

  function showHint() {
    if (S.locked) return;
    S.hintShown = true;
    markKey(S.target, 'hint');
    renderStaff('idle');
    setFeedback(`Hint: find ${fullName(S.target)} (highlighted on the keyboard)`, 'hint');
  }

  function onInput(m, src) {
    if (!isOpen() || S.locked) return;
    if (src !== 'midi') playTone(m, 0.55, 0.8);
    S.attempts++;

    if (m === S.target) {
      S.locked = true;
      S.correct++;
      S.streak++;
      S.bestStreak = Math.max(S.bestStreak, S.streak);
      S.idx++;
      clearKeyStates();
      markKey(m, 'ok');
      renderStaff('ok');
      setFeedback(`Correct! ${fullName(m)}`, 'ok');
      syncUi();

      S.timer = setTimeout(() => {
        if (S.idx >= ROUND_LEN) finishRound();
        else nextNote(false);
      }, 520);
    } else {
      S.streak = 0;
      S.missesHere++;
      markKey(m, 'bad', 420);
      renderStaff('bad');
      setFeedback(`You played ${fullName(m)} — try again`, 'bad');
      if (S.missesHere >= 2 && !S.hintShown) showHint();
      syncUi();
    }
  }

  function finishRound() {
    const acc = S.attempts ? Math.round((S.correct / S.attempts) * 100) : 100;
    const st = acc >= 95 ? 3 : acc >= 80 ? 2 : 1;
    if (me) {
      const k = 'note-reading|' + S.level.id;
      const prev = me.best[k];
      if (!prev || st > prev.stars || acc > (prev.acc || 0)) {
        me.best[k] = { stars: Math.max(st, prev?.stars || 0), acc: Math.max(acc, prev?.acc || 0) };
        saveProfiles();
      }
    }
    populatePicker();
    $('#nr-stage').classList.add('hidden');
    const res = $('#nr-result');
    const curIdx = LEVELS.findIndex(l => l.id === S.level.id);
    const nextLv = LEVELS[curIdx + 1];
    res.innerHTML = `<div class="result">
      <div class="stars">${'★'.repeat(st)}<span class="off">${'★'.repeat(3 - st)}</span></div>
      <h3>${st === 3 ? 'Spot on!' : st === 2 ? 'Great reading!' : 'Good practice!'}</h3>
      <p>${S.level.name}</p>
      <p><b>${acc}%</b> accuracy · best streak <b>${S.bestStreak}</b></p>
      <div class="row">
        <button class="btn primary" id="nr-again" type="button">Play again</button>
        ${nextLv ? `<button class="btn" id="nr-next" type="button">Next: ${nextLv.name}</button>` : ''}
        <button class="btn" id="nr-done" type="button">Back to library</button>
      </div>
    </div>`;
    res.classList.remove('hidden');
    $('#nr-again').onclick = startRound;
    if (nextLv) $('#nr-next').onclick = () => { S.level = nextLv; if (me) { me.nrLevel = nextLv.id; saveProfiles(); } populatePicker(); startRound(); };
    $('#nr-done').onclick = close;
  }

  function bindControls() {
    $('#nr-back').onclick = () => { if (history.state?.pf === 'read') history.back(); else close(); };
    $('#nr-level').onchange = e => {
      S.level = getLevel(e.target.value);
      if (me) { me.nrLevel = S.level.id; saveProfiles(); }
      startRound();
    };
    $('#nr-labels').onclick = () => {
      S.showLabels = !S.showLabels;
      if (me) { me.nrLabels = S.showLabels; saveProfiles(); }
      syncUi();
      renderKeyboard();
      if (S.hintShown) markKey(S.target, 'hint');
    };
    $('#nr-solfege').onclick = () => {
      S.solfege = !S.solfege;
      if (me) { me.settings = me.settings || {}; me.settings.label = S.solfege ? 'solfege' : 'letters'; saveProfiles(); }
      syncUi();
      renderKeyboard();
      renderStaff('idle');
      if (S.hintShown) markKey(S.target, 'hint');
    };
    $('#nr-hint').onclick = showHint;
    $('#nr-restart').onclick = startRound;
  }

  bindControls();

  return { LEVELS, open, close, isOpen, onInput };
})();
