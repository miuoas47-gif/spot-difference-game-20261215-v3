/* Double Take — game logic.
   Two canvases paint the same scene; the twin applies every difference.
   Clicking either panel near a difference rings both, names the change,
   and feeds the combo. The clock, three hearts and three hints per scene
   keep the hunt honest. */
(function () {
  "use strict";
  const SCENES = window.DOUBLE_TAKE_SCENES;
  const audio = window.DoubleTakeAudio;
  const $ = (id) => document.getElementById(id);
  const canvasA = $("panel-a"), canvasB = $("panel-b");
  const fxA = $("fx-a"), fxB = $("fx-b");
  const params = new URLSearchParams(location.search);
  const shotMode = params.get("shot");

  const state = {
    sceneIndex: 0,
    found: new Set(),
    score: 0,
    sceneStartScore: 0,
    combo: 0,
    lastFindAt: 0,
    mistakes: 0,
    hintsLeft: 3,
    hintsUsed: 0,
    timeLeft: 0,
    timeTotal: 0,
    playing: false,
    paused: false,
    finishedScenes: new Set(),
    stars: {},
    reticle: { panel: "a", x: 500, y: 350, visible: false },
    lensPinned: false,
  };

  try {
    const saved = JSON.parse(localStorage.getItem("double-take-stars") || "{}");
    if (saved && typeof saved === "object") state.stars = saved;
  } catch (err) { /* private mode: play without saving */ }

  function scene() { return SCENES[state.sceneIndex]; }
  function fmtTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }
  function say(text) { $("message").textContent = text; }

  function paintPanels() {
    const s = scene();
    s.paint(canvasA.getContext("2d"), new Set());
    s.paint(canvasB.getContext("2d"), new Set(s.diffs.map((_, i) => i)));
  }

  function buildLevelStrip() {
    const strip = $("level-strip");
    strip.innerHTML = "";
    SCENES.forEach((s, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-chip" + (i === state.sceneIndex ? " active" : "");
      const stars = state.stars[s.id] || 0;
      btn.innerHTML =
        "<span>" + (i + 1) + ". " + s.title + "</span>" +
        '<span class="chip-meta">' + s.diffs.length + " differences</span>" +
        (stars ? '<span class="chip-stars">' + "★".repeat(stars) + "</span>" : "");
      btn.addEventListener("click", () => { audio.click(); startScene(i, true); });
      strip.appendChild(btn);
    });
  }

  function refreshHud() {
    const s = scene();
    const left = s.diffs.length - state.found.size;
    $("score").textContent = state.score.toLocaleString("en-US");
    $("combo").textContent = state.combo > 0 ? "combo ×" + (1 + state.combo * 0.5).toFixed(1) : "";
    $("left-count").textContent = left;
    $("found-pips").textContent =
      "●".repeat(state.found.size) + "○".repeat(left);
    $("clock").textContent = fmtTime(state.timeLeft);
    $("clock").className = state.timeLeft <= 30 && state.playing ? "low" : "";
    $("time-note").textContent = state.paused ? "paused — breathe" : "before the lanterns dim";
    $("hearts").textContent = "♥".repeat(Math.max(0, 3 - state.mistakes)) + "♡".repeat(Math.min(3, state.mistakes));
    $("hint-count").textContent = "(" + state.hintsLeft + ")";
    $("btn-hint").disabled = !state.playing || state.paused || state.hintsLeft <= 0;
    const bar = $("timebar");
    bar.style.width = (state.timeTotal ? (state.timeLeft / state.timeTotal) * 100 : 100) + "%";
    bar.className = state.timeLeft <= 30 ? "low" : "";
    bar.id = "timebar";
  }

  function refreshLog() {
    const log = $("found-log");
    log.innerHTML = "";
    if (state.found.size === 0) {
      log.innerHTML = '<li class="empty">Nothing yet — trust your eyes, then doubt them.</li>';
      return;
    }
    [...state.found].forEach((i) => {
      const li = document.createElement("li");
      li.textContent = scene().diffs[i].label;
      log.appendChild(li);
    });
  }

  function placeFx(el, x, y, sizePx) {
    el.style.left = x / 10 + "%";
    el.style.top = y / 7 + "%";
    if (sizePx) { el.style.width = sizePx + "px"; el.style.height = sizePx + "px"; }
  }

  function addMarker(diff, number) {
    for (const layer of [fxA, fxB]) {
      const holder = layer.parentElement;
      const size = (diff.r * 2.15 / 1000) * holder.clientWidth;
      const m = document.createElement("div");
      m.className = "marker";
      placeFx(m, diff.x, diff.y, Math.max(44, size));
      m.innerHTML = "<b>" + number + "</b>";
      layer.appendChild(m);
      const ripple = document.createElement("div");
      ripple.className = "ripple";
      placeFx(ripple, diff.x, diff.y);
      layer.appendChild(ripple);
      setTimeout(() => ripple.remove(), 750);
    }
  }

  function clearFx() { fxA.innerHTML = ""; fxB.innerHTML = ""; }

  function startScene(index, resetScoreToSceneStart) {
    state.sceneIndex = index;
    const s = scene();
    state.found = new Set();
    state.combo = 0;
    state.mistakes = 0;
    state.hintsLeft = 3;
    state.hintsUsed = 0;
    state.timeTotal = s.time;
    state.timeLeft = s.time;
    state.playing = true;
    state.paused = false;
    if (resetScoreToSceneStart) state.score = state.sceneStartScore;
    else state.sceneStartScore = state.score;
    $("btn-pause").textContent = "⏸ Pause";
    $("overlay").hidden = true;
    clearFx();
    paintPanels();
    buildLevelStrip();
    refreshHud();
    refreshLog();
    say(s.title + " — " + s.blurb + " Find all " + s.diffs.length + ".");
  }

  function starsForScene() {
    let stars = 3;
    if (state.mistakes > 0 || state.hintsUsed > 0) stars--;
    if (state.mistakes >= 2 || state.hintsUsed >= 2 || state.timeLeft < state.timeTotal * 0.18) stars--;
    return Math.max(1, stars);
  }

  function showOverlay(badge, title, body, stars, primaryLabel, primaryFn) {
    $("overlay-badge").textContent = badge;
    $("overlay-title").textContent = title;
    $("overlay-body").textContent = body;
    $("overlay-stars").textContent = stars ? "★".repeat(stars) + "☆".repeat(3 - stars) : "";
    const primary = $("overlay-primary");
    primary.textContent = primaryLabel;
    primary.onclick = () => { audio.click(); primaryFn(); };
    $("overlay-secondary").onclick = () => { audio.click(); startScene(state.sceneIndex, true); };
    $("overlay").hidden = false;
  }

  function completeScene() {
    state.playing = false;
    const s = scene();
    const timeBonus = Math.round(state.timeLeft) * 10;
    state.score += timeBonus;
    const stars = starsForScene();
    state.stars[s.id] = Math.max(state.stars[s.id] || 0, stars);
    state.finishedScenes.add(s.id);
    try { localStorage.setItem("double-take-stars", JSON.stringify(state.stars)); } catch (err) { /* unsaved */ }
    audio.win();
    refreshHud();
    buildLevelStrip();
    const allDone = SCENES.every((sc) => state.finishedScenes.has(sc.id));
    if (allDone) {
      const totalStars = SCENES.reduce((sum, sc) => sum + (state.stars[sc.id] || 0), 0);
      const grade = totalStars >= 17 ? "Keeper of the Album" : totalStars >= 13 ? "Sharp-eyed Guest" : "Welcome Wanderer";
      showOverlay("🏆", "The album is complete!",
        "All six scenes solved. Score " + state.score.toLocaleString("en-US") +
        " · " + totalStars + " of 18 stars · grade: " + grade + ".",
        Math.min(3, Math.ceil(totalStars / 6)), "Play the album again",
        () => { state.finishedScenes.clear(); state.score = 0; state.sceneStartScore = 0; startScene(0, false); });
      say("Every difference found. The Lantern Keeper bows to you.");
    } else {
      const next = (state.sceneIndex + 1) % SCENES.length;
      showOverlay("✦", s.title + " complete!",
        "All " + s.diffs.length + " differences found with " + fmtTime(state.timeLeft) +
        " to spare. Time bonus +" + timeBonus + " · score " + state.score.toLocaleString("en-US") + ".",
        stars, "Next scene: " + SCENES[next].title + " →",
        () => startScene(next, false));
      say("Scene complete — " + stars + " star" + (stars > 1 ? "s" : "") + " earned.");
    }
  }

  function failScene(reason) {
    state.playing = false;
    audio.lose();
    refreshHud();
    const left = scene().diffs.length - state.found.size;
    showOverlay("🕯", "The lanterns dim…",
      reason + " " + left + " difference" + (left === 1 ? " was" : "s were") +
      " still hiding in " + scene().title + ". The album forgives: try again.",
      0, "Try this scene again", () => startScene(state.sceneIndex, true));
    say("Out of luck this time — the differences remain, patient as ever.");
  }

  function markAt(x, y) {
    if (!state.playing || state.paused) return;
    const s = scene();
    let best = -1, bestDist = Infinity;
    s.diffs.forEach((d, i) => {
      if (state.found.has(i)) return;
      const dist = Math.hypot(x - d.x, (y - d.y) * 1.1);
      if (dist < d.r && dist < bestDist) { best = i; bestDist = dist; }
    });
    if (best >= 0) {
      const now = performance.now();
      state.combo = now - state.lastFindAt < 12000 && state.found.size > 0 ? state.combo + 1 : 0;
      state.lastFindAt = now;
      state.found.add(best);
      const gained = Math.round(300 * (1 + state.combo * 0.5) + Math.max(0, 120 - bestDist));
      state.score += gained;
      addMarker(s.diffs[best], state.found.size);
      audio.found(state.combo);
      const left = s.diffs.length - state.found.size;
      say("Found: " + s.diffs[best].label + ". +" + gained +
        (left ? " — " + left + " still hiding." : ""));
      refreshHud();
      refreshLog();
      if (left === 0) setTimeout(completeScene, 650);
    } else {
      state.mistakes++;
      state.combo = 0;
      state.timeLeft = Math.max(0, state.timeLeft - 5);
      audio.wrong();
      for (const layer of [fxA, fxB]) {
        const xEl = document.createElement("div");
        xEl.className = "wrong-x";
        xEl.textContent = "✕";
        placeFx(xEl, x, y);
        layer.appendChild(xEl);
        setTimeout(() => xEl.remove(), 820);
      }
      const stage = $("stage");
      stage.classList.remove("shake");
      void stage.offsetWidth;
      stage.classList.add("shake");
      say(state.mistakes >= 3
        ? "Three wrong marks — the Keeper closes the album."
        : "No difference there. −5 seconds, " + (3 - state.mistakes) + " heart" + (3 - state.mistakes === 1 ? "" : "s") + " left.");
      refreshHud();
      if (state.mistakes >= 3) setTimeout(() => failScene("Three wrong marks."), 500);
      else if (state.timeLeft <= 0) setTimeout(() => failScene("Time ran out."), 500);
    }
  }

  function useHint() {
    if (!state.playing || state.paused || state.hintsLeft <= 0) return;
    const remaining = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
    if (!remaining.length) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    const d = scene().diffs[pick];
    state.hintsLeft--;
    state.hintsUsed++;
    state.score = Math.max(state.sceneStartScore, state.score - 150);
    audio.hint();
    for (const layer of [fxA, fxB]) {
      const ring = document.createElement("div");
      ring.className = "hint-ring";
      const holder = layer.parentElement;
      placeFx(ring, d.x, d.y, (d.r * 4.4 / 1000) * holder.clientWidth);
      layer.appendChild(ring);
      setTimeout(() => ring.remove(), 2600);
    }
    say("The lantern sways toward a hiding difference… (−150)");
    refreshHud();
  }

  function togglePause() {
    if (!state.playing) return;
    state.paused = !state.paused;
    $("btn-pause").textContent = state.paused ? "▶ Resume" : "⏸ Pause";
    say(state.paused ? "Paused. The twins wait, politely." : "And… hunt!");
    refreshHud();
  }

  /* ---- pointer: click to mark, hover for the magnifier ---- */
  function eventPicturePoint(canvas, event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width) * 1000,
      y: ((event.clientY - r.top) / r.height) * 700,
    };
  }
  for (const canvas of [canvasA, canvasB]) {
    canvas.addEventListener("click", (event) => {
      const p = eventPicturePoint(canvas, event);
      markAt(p.x, p.y);
    });
    canvas.addEventListener("mousemove", (event) => moveLens(canvas, event));
    canvas.addEventListener("mouseleave", () => { if (!state.lensPinned) $("lens").style.display = "none"; });
  }
  function moveLens(canvas, event) {
    if (!state.playing || state.paused) return;
    const lens = $("lens");
    const stage = $("stage").getBoundingClientRect();
    const p = eventPicturePoint(canvas, event);
    const zoom = 2.3, view = 190 / zoom;
    const lensCtx = $("lens-canvas").getContext("2d");
    lensCtx.fillStyle = "#dfeef5";
    lensCtx.fillRect(0, 0, 220, 220);
    const scaleX = 1000 / canvas.getBoundingClientRect().width;
    const srcW = view * scaleX, srcH = srcW * (700 / 1000) * (1000 / 700);
    lensCtx.drawImage(canvas,
      p.x - srcW / 2, p.y - srcH / 2, srcW, srcH, 0, 0, 220, 220);
    lens.style.display = "block";
    lens.style.left = (event.clientX - stage.left - 95) + "px";
    lens.style.top = (event.clientY - stage.top - 215) + "px";
  }
  window.addEventListener("keydown", (event) => {
    if (event.key === "Shift") state.lensPinned = true;
  });
  window.addEventListener("keyup", (event) => {
    if (event.key === "Shift") { state.lensPinned = false; $("lens").style.display = "none"; }
  });

  /* ---- keyboard reticle ---- */
  function drawReticle() {
    document.querySelectorAll(".reticle").forEach((el) => el.remove());
    if (!state.reticle.visible || !state.playing) return;
    const layer = state.reticle.panel === "a" ? fxA : fxB;
    const el = document.createElement("div");
    el.className = "reticle";
    placeFx(el, state.reticle.x, state.reticle.y);
    layer.appendChild(el);
  }
  window.addEventListener("keydown", (event) => {
    const key = event.key;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(key) &&
        document.activeElement && document.activeElement.tagName === "CANVAS") event.preventDefault();
    if (key.startsWith("Arrow")) {
      state.reticle.visible = true;
      const step = event.shiftKey ? 42 : 16;
      if (key === "ArrowLeft") state.reticle.x = Math.max(0, state.reticle.x - step);
      if (key === "ArrowRight") state.reticle.x = Math.min(1000, state.reticle.x + step);
      if (key === "ArrowUp") state.reticle.y = Math.max(0, state.reticle.y - step);
      if (key === "ArrowDown") state.reticle.y = Math.min(700, state.reticle.y + step);
      drawReticle();
    } else if ((key === "Enter" || key === " ") && state.reticle.visible) {
      markAt(state.reticle.x, state.reticle.y);
    } else if (key === "Tab") {
      state.reticle.panel = state.reticle.panel === "a" ? "b" : "a";
      state.reticle.visible = true;
      (state.reticle.panel === "a" ? canvasA : canvasB).focus();
      drawReticle();
    } else if (key.toLowerCase() === "h") useHint();
    else if (key.toLowerCase() === "p") togglePause();
    else if (key.toLowerCase() === "r") startScene(state.sceneIndex, true);
    else if (/^[1-6]$/.test(key)) startScene(Number(key) - 1, true);
  });

  $("btn-hint").addEventListener("click", useHint);
  $("btn-pause").addEventListener("click", togglePause);
  $("btn-restart").addEventListener("click", () => { audio.click(); startScene(state.sceneIndex, true); });
  $("btn-sound").addEventListener("click", () => {
    const on = !audio.isEnabled();
    audio.setEnabled(on);
    $("btn-sound").textContent = on ? "🔊 Sound on" : "🔇 Sound off";
    $("btn-sound").setAttribute("aria-pressed", String(on));
    if (on) audio.click();
  });

  /* ---- the clock ---- */
  let lastTickSecond = -1;
  setInterval(() => {
    if (!state.playing || state.paused || shotMode) return;
    state.timeLeft = Math.max(0, state.timeLeft - 0.25);
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole !== lastTickSecond && whole > 0) { lastTickSecond = whole; audio.tick(); }
    refreshHud();
    if (state.timeLeft <= 0) failScene("Time ran out.");
  }, 250);

  /* ---- screenshot staging: real game states, frozen for the camera ---- */
  function stageShot() {
    if (shotMode === "cover") {
      startScene(1, false);
      state.score = 1450; state.combo = 2; state.timeLeft = 104;
      [0, 2, 3].forEach((i, n) => { state.found.add(i); addMarker(scene().diffs[i], n + 1); });
      say("Found: the top orange ripened green. +525 — 3 still hiding.");
    } else if (shotMode === "play") {
      startScene(2, false);
      state.score = 2100; state.combo = 1; state.timeLeft = 121; state.mistakes = 1;
      [1, 4, 6].forEach((i, n) => { state.found.add(i); addMarker(scene().diffs[i], n + 1); });
      say("Found: the butterfly's wings turned blue. +450 — 4 still hiding.");
    } else if (shotMode === "hint") {
      startScene(4, false);
      state.score = 3300; state.combo = 3; state.timeLeft = 26;
      [0, 2, 4, 6].forEach((i, n) => { state.found.add(i); addMarker(scene().diffs[i], n + 1); });
      state.hintsLeft = 2; state.hintsUsed = 1;
      const d = scene().diffs[1];
      for (const layer of [fxA, fxB]) {
        const ring = document.createElement("div");
        ring.className = "hint-ring";
        placeFx(ring, d.x, d.y, (d.r * 4.4 / 1000) * layer.parentElement.clientWidth);
        layer.appendChild(ring);
      }
      say("The lantern sways toward a hiding difference… (−150) · 26 seconds left!");
    } else if (shotMode === "win") {
      startScene(5, false);
      state.score = 5125; state.timeLeft = 88;
      scene().diffs.forEach((d, i) => { state.found.add(i); addMarker(d, i + 1); });
      state.playing = false;
      showOverlay("🏆", "Underwater Library complete!",
        "All 8 differences found with 1:28 to spare. Time bonus +880 · score 6,005.",
        3, "Next scene: Dawn Harbor →", () => startScene(0, false));
      say("Scene complete — 3 stars earned.");
    } else {
      startScene(0, false);
      return;
    }
    refreshHud();
    refreshLog();
  }

  if (shotMode) stageShot();
  else startScene(0, false);
})();
