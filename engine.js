/* 스프라이트 홉 — 엔진: 배경 지우기 → 자동 뼈대(다리·허리·목) → 포즈 변형 → 프레임·시트·GIF. 외부 라이브러리 없음 */
const SPR = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (t) => t * t * (3 - 2 * t);
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; };
  /* ---- 1. 배경 지우기: 가장자리 색에서 안쪽으로 번져 나가며 제거 ---- */
  function cut(d, w, h, tol, holes) {
    const n = w * h, edge = []; for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
    let clear = 0; for (const p of edge) if (d[p * 4 + 3] < 40) clear++;
    const fg = new Uint8Array(n);
    if (clear > edge.length * 0.6) { for (let p = 0; p < n; p++) fg[p] = d[p * 4 + 3] > 60 ? 1 : 0; } // 이미 투명한 PNG
    else {
      const cs = []; // 가장자리 대표색(최대 6개)
      for (const p of edge) { const q = p * 4; let hit = null; for (const c of cs) if (Math.hypot(d[q] - c[0], d[q + 1] - c[1], d[q + 2] - c[2]) < 34) { hit = c; break; } if (hit) { const k = ++hit[3]; for (let i = 0; i < 3; i++) hit[i] += (d[q + i] - hit[i]) / k; } else if (cs.length < 24) cs.push([d[q], d[q + 1], d[q + 2], 1]); }
      const key = cs.sort((a, b) => b[3] - a[3]).slice(0, 6).filter((c) => c[3] > edge.length * 0.03), near = (p) => { let m = 1e9; for (const c of key) m = Math.min(m, Math.hypot(d[p * 4] - c[0], d[p * 4 + 1] - c[1], d[p * 4 + 2] - c[2])); return m; };
      const bg = new Uint8Array(n), st = []; for (const p of edge) if (!bg[p] && near(p) < tol * 1.6) { bg[p] = 1; st.push(p); }
      while (st.length) { const p = st.pop(), x = p % w; for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) { if (q < 0 || q >= n || bg[q]) continue; const a = near(q); if (a < tol || (a < tol * 2.2 && Math.hypot(d[p * 4] - d[q * 4], d[p * 4 + 1] - d[q * 4 + 1], d[p * 4 + 2] - d[q * 4 + 2]) < 5)) { bg[q] = 1; st.push(q); } } }
      for (let p = 0; p < n; p++) fg[p] = bg[p] ? 0 : 1;
      if (holes) { const seen = new Uint8Array(n), min = n * 0.004; // 다리 사이처럼 갇힌 배경
      for (let i = 0; i < n; i++) if (fg[i] && !seen[i] && near(i) < tol * 0.45) { const c = [i]; seen[i] = 1; for (let k = 0; k < c.length; k++) { const p = c[k], x = p % w; for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && fg[q] && !seen[q] && near(q) < tol * 0.45) { seen[q] = 1; c.push(q); } } if (c.length > min) for (const p of c) fg[p] = 0; } }
    }
    // 가장 큰 덩어리와 그에 견줄 만한 조각만 남김
    const lab = new Int32Array(n), sz = [0]; for (let i = 0; i < n; i++) if (fg[i] && !lab[i]) { const id = sz.length, c = [i]; lab[i] = id; for (let k = 0; k < c.length; k++) { const p = c[k], x = p % w; for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < n && fg[q] && !lab[q]) { lab[q] = id; c.push(q); } } sz.push(c.length); }
    const big = Math.max(...sz) * 0.03, out = new Uint8ClampedArray(d); let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let p = 0; p < n; p++) { const on = lab[p] && sz[lab[p]] >= big; if (!on) { out[p * 4 + 3] = 0; continue; } const x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      let e = 0; for (const q of [p - 1, p + 1, p - w, p + w]) if (q < 0 || q >= n || !lab[q]) e++; if (e && clear <= edge.length * 0.6) out[p * 4 + 3] = e > 1 ? 90 : 170; }
    return x1 < 0 ? null : { d: out, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  // 원본 → 다듬은 스프라이트(긴 변 300px)
  function prepare(src, { tol = 40, holes = true, flip = false } = {}) {
    const W0 = src.width, H0 = src.height, k = Math.min(1, 640 / Math.max(W0, H0)), [c, g] = mk(Math.max(1, Math.round(W0 * k)), Math.max(1, Math.round(H0 * k))); g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, c.width, c.height);
    const r = cut(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, tol, holes); if (!r || r.w < 8 || r.h < 8) return null;
    g.putImageData(new ImageData(r.d, c.width, c.height), 0, 0); const s = 300 / Math.max(r.w, r.h), [o, q] = mk(Math.max(8, Math.round(r.w * s)), Math.max(8, Math.round(r.h * s))); q.imageSmoothingQuality = "high"; if (flip) { q.translate(o.width, 0); q.scale(-1, 1); } q.drawImage(c, r.x0, r.y0, r.w, r.h, 0, 0, o.width, o.height);
    return { canvas: o, w: o.width, h: o.height, d: q.getImageData(0, 0, o.width, o.height).data };
  }
  /* ---- 2. 자동 뼈대: 아래쪽 줄에서 끊어진 덩어리 = 다리, 덩어리가 합쳐지는 높이 = 허리 ---- */
  function autoRig(s) {
    const row = (y) => { const r = []; let st = -1; for (let x = 0; x <= s.w; x++) { const on = x < s.w && s.d[(y * s.w + x) * 4 + 3] > 120; if (on && st < 0) st = x; if (!on && st >= 0) { if (x - st > s.w * 0.035) r.push([st, x]); st = -1; } } return r; };
    let best = [], by = 0; for (let f = 0.97; f >= 0.8; f -= 0.015) { const r = row(Math.round(s.h * f)); if (r.length > best.length && r.length <= 6) { best = r; by = f; } }
    const rig = { legs: [], hip: 0.72, neck: 0.42 };
    if (best.length >= 2) {
      let y = by; while (y > 0.35 && row(Math.round(s.h * y)).length >= best.length) y -= 0.01; rig.hip = clamp(y, 0.4, 0.92);
      for (let i = 0; i < best.length - 1; i++) rig.legs.push((best[i][1] + best[i + 1][0]) / 2 / s.w);
    }
    let mn = 1e9; for (let f = 0.25; f < Math.min(0.62, rig.hip - 0.08); f += 0.01) { let n = 0; const y = Math.round(s.h * f); for (let x = 0; x < s.w; x++) if (s.d[(y * s.w + x) * 4 + 3] > 120) n++; if (n < mn) { mn = n; rig.neck = f; } }
    return rig;
  }
  /* ---- 3. 포즈: x,y 이동 / sx,sy 눌림 / rot 회전 / lean 기울임 / nod 고개 / swing 다리 벌림 / lift 발 들기 ---- */
  const REST = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, lean: 0, nod: 0, swing: 0, lift: 0 }, LIM = { x: [-0.3, 0.3], y: [0, 0.35], sx: [-1.4, 1.4], sy: [0.55, 1.4], rot: [-180, 180], lean: [-0.5, 0.5], nod: [-0.25, 0.25], swing: [-1, 1], lift: [-1, 1] };
  const S = Math.sin, T = Math.PI * 2, C = Math.cos;
  const MOTIONS = {
    idle: { fps: 6, f: (p) => ({ sy: 1 + 0.028 * S(p * T), sx: 1 - 0.018 * S(p * T), nod: 0.012 * S(p * T + 1) }) },
    walk: { fps: 10, f: (p, legs) => legs ? { swing: S(p * T), lift: C(p * T), y: 0.018 * Math.abs(S(p * T * 1)), rot: 1.6 * S(p * T), nod: 0.018 * S(p * T * 2), lean: 0.04 } : { sy: 1 - 0.1 * C(p * T * 2), sx: 1 + 0.08 * C(p * T * 2), y: 0.05 * Math.max(0, -C(p * T * 2)), lean: 0.08 * S(p * T * 2) } },
    run: { fps: 14, f: (p, legs) => legs ? { swing: 1.0 * S(p * T), lift: 1.0 * C(p * T), y: 0.06 * Math.abs(S(p * T)), rot: 5, lean: 0.15, nod: 0.03 * S(p * T * 2), sy: 1 - 0.05 * C(p * T * 2) } : { sy: 1 - 0.18 * C(p * T * 2), sx: 1 + 0.14 * C(p * T * 2), y: 0.1 * Math.max(0, -C(p * T * 2)), lean: 0.2 } },
    hop: { fps: 11, f: (p) => { if (p < 0.2) { const k = S(p / 0.2 * Math.PI / 2); return { sy: 1 - 0.24 * k, sx: 1 + 0.18 * k }; } if (p < 0.82) { const k = (p - 0.2) / 0.62; return { y: 0.34 * S(k * Math.PI), sy: 1.12 - 0.1 * S(k * Math.PI), sx: 0.92 + 0.06 * S(k * Math.PI), swing: 0.35 * S(k * Math.PI), lift: 0.3 * S(k * Math.PI), rot: 7 * C(k * Math.PI) * -1 }; } const k = S((p - 0.82) / 0.18 * Math.PI); return { sy: 1 - 0.2 * k, sx: 1 + 0.15 * k }; } },
    attack: { fps: 12, f: (p) => { const k = p < 0.35 ? -S(p / 0.35 * Math.PI / 2) * 0.4 : p < 0.55 ? 1 : 1 - smooth((p - 0.55) / 0.45); return { x: 0.12 * k, rot: 14 * k, lean: 0.2 * k, sx: 1 + 0.1 * Math.max(0, k), swing: 0.5 * k, nod: 0.05 * k }; } },
    cheer: { fps: 10, f: (p) => ({ y: 0.13 * Math.abs(S(p * T)), rot: 9 * S(p * T), sy: 1 + 0.08 * Math.abs(S(p * T)) - 0.05, sx: 1 - 0.05 * Math.abs(S(p * T)), nod: 0.06 * S(p * T), swing: 0.3 * S(p * T) }) },
    spin: { fps: 12, f: (p) => { const c = C(p * T); return { sx: Math.abs(c) < 0.12 ? 0.12 * (c < 0 ? -1 : 1) : c, y: 0.05 * Math.abs(S(p * T)) }; } },
    hurt: { fps: 14, f: (p) => ({ x: 0.06 * S(p * T * 3) * (1 - p), rot: -13 * S(p * Math.PI), lean: -0.18 * S(p * Math.PI), sy: 1 - 0.08 * S(p * Math.PI), nod: -0.06 * S(p * Math.PI) }) },
  };
  const cleanPose = (o) => { const r = { ...REST }; for (const k in REST) { const v = +o?.[k]; if (Number.isFinite(v)) r[k] = clamp(v, ...LIM[k]); } if (Math.abs(r.sx) < 0.12) r.sx = 0.12; return r; };
  const poseAt = (m, p, legs) => { if (m.f) return { ...REST, ...m.f(p, legs) }; const n = m.keys.length, q = p * n, i = Math.floor(q) % n, k = smooth(q - Math.floor(q)), a = m.keys[i], b = m.keys[(i + 1) % n], r = {}; for (const key in REST) r[key] = a[key] + (b[key] - a[key]) * k; return r; };
  /* ---- 4. 프레임 그리기: 출력 화소마다 원본 위치를 거꾸로 찾아 온다 ---- */
  function warp(s, rig, pose, size) {
    const out = new Float32Array(size * size * 4), H = Math.min(size * 0.64, size * 0.65 * s.h / s.w), k = s.h / H, gx = size / 2, gy = size * 0.93, sw = 0.2 * Math.min(1.1, s.h / s.w + 0.25), n = rig.legs.length ? rig.legs.length + 1 : 0, hip = rig.hip, neck = rig.neck;
    const a = -pose.rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), rcY = H * 0.45, cx = s.w / 2, bounds = [0, ...rig.legs.map((v) => v * s.w), s.w];
    const phase = (i) => (i % 2 ? -1 : 1) * (n > 3 && i >= n / 2 ? -1 : 1);
    const take = (u, v, o, seg) => { // 이중 선형 보간(알파 곱)
      if (u < -1 || v < -1 || u >= s.w || v >= s.h) return 0; const x = Math.floor(u), y = Math.floor(v), fx = u - x, fy = v - y; let A = 0, R = 0, G = 0, B = 0;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= s.w || Y >= s.h || (seg && (X < seg[0] - 0.5 || X >= seg[1] + 0.5))) continue; const q = (Y * s.w + X) * 4, w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * s.d[q + 3] / 255; A += w; R += s.d[q] * w; G += s.d[q + 1] * w; B += s.d[q + 2] * w; }
      if (A < 0.004) return 0; const p = 1 - o[3]; o[0] += R * p; o[1] += G * p; o[2] += B * p; o[3] += A * p; return A;
    };
    for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
      let X = px + 0.5 - gx - pose.x * H, Y = gy - (py + 0.5) - pose.y * H; // Y: 바닥에서 위로
      const ry = Y - rcY * pose.sy, rx = X; X = rx * ca - ry * sa; Y = rx * sa + ry * ca + rcY * pose.sy; X -= pose.lean * Y; X /= pose.sx; Y /= pose.sy;
      const u = cx + X * k, v = s.h - Y * k; if (v < -s.h * 0.2 || v > s.h * 1.05 || u < -s.w * 0.6 || u > s.w * 1.6) continue;
      const o = [0, 0, 0, 0], f = v / s.h;
      if (n && f > hip - 0.12) for (let i = n - 1; i >= 0; i--) { // 다리마다 따로 흔들고 겹쳐 그림
        const ph = phase(i), up = Math.max(0, pose.lift * ph) * 0.13 * (1 - hip) * 1.6 * s.h; let t = clamp((f - hip) / (1 - hip), 0, 1), V = v + up * t; t = clamp((V / s.h - hip) / (1 - hip), 0, 1); if (V / s.h < hip) continue;
        take(u - pose.swing * ph * sw * s.h * t * (0.5 + 0.5 * t), V, o, [bounds[i], bounds[i + 1]]);
      }
      if (!n || f <= hip + 0.004) { const t = f < neck ? smooth((neck - f) / Math.max(0.05, neck)) : 0; take(u - pose.nod * s.h * t, v, o); }
      if (o[3] > 0.004) { const q = (py * size + px) * 4; out[q] = o[0]; out[q + 1] = o[1]; out[q + 2] = o[2]; out[q + 3] = o[3]; }
    }
    return out;
  }
  /* 팔레트: 스프라이트 색을 대표색 k개로(중앙값 분할) — 모든 프레임이 같은 팔레트를 써서 깜빡이지 않음 */
  function palette(s, k) {
    const px = []; for (let p = 0; p < s.w * s.h; p += 3) if (s.d[p * 4 + 3] > 200) px.push([s.d[p * 4], s.d[p * 4 + 1], s.d[p * 4 + 2]]); if (!px.length) return [[0, 0, 0]];
    let bx = [px]; while (bx.length < k) { let bi = -1, bs = 0, bc = 0; bx.forEach((b, i) => { for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const v of b) { if (v[c] < lo) lo = v[c]; if (v[c] > hi) hi = v[c]; } const sc = (hi - lo) * Math.pow(b.length, 0.35); if (sc > bs && b.length > 3) { bs = sc; bi = i; bc = c; } } }); if (bi < 0 || bs < 12) break; const b = bx[bi]; let lo = 255, hi = 0; for (const v of b) { lo = Math.min(lo, v[bc]); hi = Math.max(hi, v[bc]); } const m = (lo + hi) / 2, A = b.filter((v) => v[bc] <= m), B = b.filter((v) => v[bc] > m); if (!A.length || !B.length) break; bx.splice(bi, 1, A, B); }
    return bx.map((b) => [0, 1, 2].map((c) => Math.round(b.reduce((a, v) => a + v[c], 0) / b.length)));
  }
  function frame(s, rig, pose, o) {
    const ss = o.size <= 64 ? 3 : 2, N = o.size, W = N * ss, f = warp(s, rig, pose, W), out = new ImageData(N, N), d = out.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let r = 0, g = 0, b = 0, a = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const q = ((y * ss + j) * W + x * ss + i) * 4; r += f[q]; g += f[q + 1]; b += f[q + 2]; a += f[q + 3]; }
      const p = (y * N + x) * 4; if (a < 0.02) continue; let c = [r / a, g / a, b / a], A = a / (ss * ss); if (o.pixel) { if (A < 0.42) continue; A = 1; let bd = 1e9, bc = c; for (const v of o.pal) { const e = (v[0] - c[0]) ** 2 * 0.3 + (v[1] - c[1]) ** 2 * 0.59 + (v[2] - c[2]) ** 2 * 0.2; if (e < bd) { bd = e; bc = v; } } c = bc; } d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = Math.round(A * 255);
    }
    if (o.outline) { const src = new Uint8ClampedArray(d), R = o.pixel ? 1 : Math.max(1, Math.round(N / 64)), L = o.outline; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = (y * N + x) * 4; if (src[p + 3] > 200) continue; let m = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { if ((o.pixel ? Math.abs(i) + Math.abs(j) : Math.hypot(i, j) - 0.3) > R) continue; const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < N && Y < N) m = Math.max(m, src[(Y * N + X) * 4 + 3]); } if (m > 60) { const a = src[p + 3] / 255, A = Math.max(m / 255, a); for (let c = 0; c < 3; c++) d[p + c] = src[p + c] * a + L[c] * (1 - a); d[p + 3] = Math.round(A * 255); } } }
    const [c, g] = mk(N, N); g.putImageData(out, 0, 0); return c;
  }
  const render = (s, rig, m, n, o) => Array.from({ length: n }, (_, i) => frame(s, rig, poseAt(m, i / n, rig.legs.length), o));
  /* ---- 5. 내보내기 ---- */
  function sheet(rows, size) { const cols = Math.max(...rows.map((r) => r.frames.length)), [c, g] = mk(cols * size, rows.length * size); rows.forEach((r, y) => r.frames.forEach((f, x) => g.drawImage(f, x * size, y * size))); return c; }
  function atlas(rows, size, image) {
    const frames = {}, animations = {}; rows.forEach((r, y) => { animations[r.id] = { frames: [], fps: r.fps, loop: !["attack", "hurt", "hop"].includes(r.id) }; r.frames.forEach((_, x) => { const k = `${r.id}_${String(x).padStart(2, "0")}`; frames[k] = { frame: { x: x * size, y: y * size, w: size, h: size }, rotated: false, trimmed: false, sourceSize: { w: size, h: size }, spriteSourceSize: { x: 0, y: 0, w: size, h: size }, duration: Math.round(1000 / r.fps) }; animations[r.id].frames.push(k); }); });
    return { frames, animations, meta: { app: "Sprite Hop", image, format: "RGBA8888", size: { w: Math.max(...rows.map((r) => r.frames.length)) * size, h: rows.length * size }, scale: "1", pivot: { x: 0.5, y: 0.93 } } };
  }
  function gif(frames, fps, scale = 1) { // 투명 GIF89a (LZW 직접 구현)
    const N = frames[0].width * scale, imgs = frames.map((f) => { const [c, g] = mk(N, N); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, N, N); return g.getImageData(0, 0, N, N).data; }), hist = new Map();
    for (const d of imgs) for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 127) { const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | d[i + 2] >> 3, v = hist.get(k) || [0, 0, 0, 0]; v[0] += d[i]; v[1] += d[i + 1]; v[2] += d[i + 2]; v[3]++; hist.set(k, v); }
    const pal = [...hist.values()].sort((a, b) => b[3] - a[3]).slice(0, 255).map((v) => [v[0] / v[3], v[1] / v[3], v[2] / v[3]].map(Math.round)); while (pal.length < 255) pal.push([0, 0, 0]);
    const cache = new Map(), idx = (r, g, b) => { const k = r << 16 | g << 8 | b; if (cache.has(k)) return cache.get(k); let m = 1e9, j = 0; for (let i = 0; i < pal.length; i++) { const e = (pal[i][0] - r) ** 2 + (pal[i][1] - g) ** 2 + (pal[i][2] - b) ** 2; if (e < m) { m = e; j = i; } } cache.set(k, j + 1); return j + 1; };
    const out = [], u16 = (v) => out.push(v & 255, v >> 8 & 255), str = (s) => { for (const c of s) out.push(c.charCodeAt(0)); };
    str("GIF89a"); u16(N); u16(N); out.push(0xf7, 0, 0, 0, 0, 0); for (const c of pal) out.push(...c); out.push(0x21, 0xff, 11); str("NETSCAPE2.0"); out.push(3, 1, 0, 0, 0);
    for (const d of imgs) {
      out.push(0x21, 0xf9, 4, 0x09); u16(Math.max(2, Math.round(100 / fps))); out.push(0, 0, 0x2c); u16(0); u16(0); u16(N); u16(N); out.push(0, 8);
      const bytes = []; let acc = 0, bits = 0, size = 9, next = 258, dict = new Map(); const emit = (c) => { acc |= c << bits; bits += size; while (bits >= 8) { bytes.push(acc & 255); acc >>>= 8; bits -= 8; } }; emit(256); let pre = -1;
      for (let i = 0; i < d.length; i += 4) { const c = d[i + 3] > 127 ? idx(d[i], d[i + 1], d[i + 2]) : 0; if (pre < 0) { pre = c; continue; } const k = pre << 8 | c; if (dict.has(k)) pre = dict.get(k); else { emit(pre); if (next < 4096) { dict.set(k, next++); if (next - 1 === 1 << size && size < 12) size++; } else { emit(256); dict = new Map(); next = 258; size = 9; } pre = c; } }
      emit(pre); emit(257); if (bits) bytes.push(acc & 255); for (let i = 0; i < bytes.length; i += 255) { const b = bytes.slice(i, i + 255); out.push(b.length, ...b); } out.push(0);
    }
    out.push(0x3b); return new Blob([new Uint8Array(out)], { type: "image/gif" });
  }
  return { mk, prepare, autoRig, MOTIONS, REST, LIM, cleanPose, poseAt, palette, render, frame, sheet, atlas, gif, clamp };
})();
