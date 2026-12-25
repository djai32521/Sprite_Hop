/* 달려 보기 — 만든 스프라이트로 바로 움직여 보는 짧은 종이 무대 */
const PLAY = (() => {
  const W = 960, H = 440, G = 372, LEN = 3000, PLAT = [[430, 292, 170], [690, 226, 150], [960, 300, 140], [1240, 250, 210], [1560, 190, 150], [1840, 270, 190], [2160, 210, 200], [2480, 296, 160]], GAP = [[1080, 1200], [2040, 2140]];
  const STAR = [[300, 330], [515, 250], [765, 184], [1030, 258], [1140, 200], [1345, 208], [1635, 148], [1935, 228], [2090, 170], [2260, 168], [2560, 254], [2700, 330]];
  let s, keys = {}, raf = 0, last = 0, cv, g, get, labels, on = false;
  const reset = () => { s = { x: 120, y: G, vx: 0, vy: 0, ground: true, face: 1, t: 0, anim: "idle", at: 0, dash: 0, got: new Set(), goal: false, puff: [], cam: 0 }; };
  function step(dt) {
    s.t += dt; const L = keys.ArrowLeft || keys.KeyA, R = keys.ArrowRight || keys.KeyD, run = s.dash > 0; s.dash = Math.max(0, s.dash - dt);
    const want = s.goal ? 0 : (R ? 1 : 0) - (L ? 1 : 0); if (want) s.face = want; const top = 250 + Math.min(110, Math.abs(s.hold || 0) * 160); s.hold = want ? (s.hold || 0) + dt : 0;
    const tv = run ? s.face * 520 : want * top; s.vx += (tv - s.vx) * Math.min(1, dt * 12); if ((keys.Space || keys.ArrowUp) && s.ground && !s.goal) { s.vy = -700; s.ground = false; puff(6); } if (!(keys.Space || keys.ArrowUp) && s.vy < -300) s.vy = -300;
    s.vy += 1750 * dt; const oy = s.y; s.x = Math.max(40, Math.min(LEN - 40, s.x + s.vx * dt)); s.y += s.vy * dt; const was = s.ground; s.ground = false;
    const hole = GAP.some(([a, b]) => s.x > a + 14 && s.x < b - 14); if (s.y >= G && !hole && oy <= G + 12) { s.y = G; s.vy = 0; s.ground = true; } for (const [x, y, w] of PLAT) if (s.x > x - 16 && s.x < x + w + 16 && oy <= y + 1 && s.y >= y && s.vy >= 0) { s.y = y; s.vy = 0; s.ground = true; } if (s.ground && !was) puff(4);
    if (s.y > H + 160) { s.x = Math.max(120, s.x - 240); s.y = 60; s.vy = 0; } STAR.forEach(([x, y], i) => { if (!s.got.has(i) && Math.abs(s.x - x) < 44 && Math.abs(s.y - 46 - y) < 62) { s.got.add(i); for (let k = 0; k < 8; k++) s.puff.push({ x, y, vx: Math.cos(k * 0.785) * 130, vy: Math.sin(k * 0.785) * 130, l: 0.5, c: "#ffb84d" }); } }); if (s.x > LEN - 130) s.goal = true;
    const a = run ? "attack" : !s.ground ? "hop" : s.goal ? "cheer" : Math.abs(s.vx) > 285 ? "run" : Math.abs(s.vx) > 25 ? "walk" : "idle"; if (a !== s.anim) { s.anim = a; s.at = 0; } s.at += dt;
    s.puff = s.puff.filter((p) => (p.l -= dt) > 0); for (const p of s.puff) { p.x += p.vx * dt; p.y += p.vy * dt; } s.cam += (Math.max(0, Math.min(LEN - W, s.x - 340)) - s.cam) * Math.min(1, dt * 6);
  }
  const puff = (n) => { for (let i = 0; i < n; i++) s.puff.push({ x: s.x - 14 + i * 7, y: s.y - 2, vx: (i - n / 2) * 26, vy: -20 - i * 4, l: 0.35, c: "#fff8ea" }); };
  const star = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
  function draw() {
    const c = s.cam; g.fillStyle = "#bfe3e6"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff1c9"; g.beginPath(); g.arc(760 - c * 0.04, 96, 46, 0, 7); g.fill();
    for (const [k, col, y, a] of [[0.15, "#a3d1cd", 250, 70], [0.35, "#7dbcae", 300, 48]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, y - a * Math.sin((x + c * k) * 0.0075) - a * 0.35 * Math.sin((x + c * k) * 0.019)); g.lineTo(W, H); g.fill(); }
    g.save(); g.translate(-c, 0); let x = 0; for (const [a, b] of [...GAP, [LEN + W, 0]]) { g.fillStyle = "#e9a35a"; g.fillRect(x, G, a - x, H - G); g.fillStyle = "#4f9d6b"; g.fillRect(x, G, a - x, 15); g.fillStyle = "#3f8558"; for (let k = x + 8; k < a - 6; k += 34) { g.beginPath(); g.moveTo(k, G + 15); g.lineTo(k + 9, G + 26); g.lineTo(k + 18, G + 15); g.fill(); } x = b; }
    for (const [px, py, w] of PLAT) { g.fillStyle = "#2b214033"; g.fillRect(px + 6, py + 8, w, 18); g.fillStyle = "#fff8ea"; g.fillRect(px, py, w, 20); g.fillStyle = "#e4572e"; g.fillRect(px, py, w, 6); }
    STAR.forEach(([a, b], i) => { if (!s.got.has(i)) star(a, b + Math.sin(s.t * 3 + i) * 5, 16, "#f29a1f"); }); g.fillStyle = "#2b2140"; g.fillRect(LEN - 110, G - 190, 7, 190); g.fillStyle = "#e4572e"; g.beginPath(); g.moveTo(LEN - 103, G - 188); g.lineTo(LEN - 30 + Math.sin(s.t * 4) * 5, G - 164); g.lineTo(LEN - 103, G - 138); g.fill();
    for (const p of s.puff) { g.globalAlpha = Math.min(1, p.l * 3); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 5, 0, 7); g.fill(); } g.globalAlpha = 1;
    const A = get(s.anim); if (A) { const n = A.frames.length, loop = !["hop", "attack"].includes(s.anim), rate = s.anim === "hop" ? n / 0.85 : A.fps, k = Math.floor(s.at * rate), f = A.frames[loop ? k % n : Math.min(n - 1, k)], D = 170, dy = s.anim === "hop" ? 0.34 * 0.64 * D * Math.sin(Math.max(0, Math.min(1, (Math.min(n - 1, k) / n - 0.2) / 0.62)) * Math.PI) : 0;
      g.fillStyle = "#2b214030"; if (s.ground) { g.beginPath(); g.ellipse(s.x, s.y + 1, 34, 6, 0, 0, 7); g.fill(); } g.save(); g.translate(s.x, s.y + dy); g.scale(s.face, 1); g.imageSmoothingEnabled = A.smooth; g.drawImage(f, -D / 2, -D * 0.93, D, D); g.restore(); }
    g.restore(); g.font = "800 22px Pretendard, 'Malgun Gothic', sans-serif"; g.fillStyle = "#2b2140"; star(30, 32, 13, "#e4572e"); g.fillStyle = "#2b2140"; g.textAlign = "left"; g.fillText(labels("stars", { n: s.got.size, t: STAR.length }), 52, 40);
    if (s.goal) { g.fillStyle = "#2b2140e6"; g.fillRect(0, 150, W, 66); g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(labels("goal", { n: s.got.size }), W / 2, 191); }
  }
  const loop = (t) => { if (!on) return; const dt = Math.max(0, Math.min(0.05, (t - last) / 1000 || 0)); last = t; for (let i = 0; i < 2; i++) step(dt / 2); draw(); raf = requestAnimationFrame(loop); };
  const key = (code, v) => { if (!on) return false; if (code === "KeyR" && v) { reset(); return true; } if (code === "KeyX" && v && s.dash <= 0) s.dash = 0.42; if (!["ArrowLeft", "ArrowRight", "ArrowUp", "Space", "KeyA", "KeyD", "KeyX"].includes(code)) return false; keys[code] = v; return true; };
  return { start(canvas, frames, label) { cv = canvas; g = cv.getContext("2d"); get = frames; labels = label; if (!s) reset(); if (!on) { on = true; last = performance.now(); raf = requestAnimationFrame(loop); } }, stop() { on = false; keys = {}; cancelAnimationFrame(raf); }, key, reset, get state() { return s; }, clearKeys() { keys = {}; } };
})();
