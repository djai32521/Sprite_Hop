/* 스프라이트 홉 — 화면 · 저장 · Gemini 연동. 이미지 처리는 engine.js, 달려 보기는 play.js */
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const API = "https://generativelanguage.googleapis.com/v1beta/models/", LS = "spritehop.", params = new URLSearchParams(location.search);
const st = { lang: params.get("lang") || localStorage.getItem(LS + "lang") || "ko", demo: params.has("demo"), key: localStorage.getItem(LS + "key") || "", model: localStorage.getItem(LS + "model") || "gemini-4-neon", imgModel: localStorage.getItem(LS + "imgModel") || "gemini-nano-banana-3",
  src: null, sample: "fox", spr: null, rig: null, motion: "walk", tab: "anim", playing: true, onion: false, t: 0, fi: 0, picks: new Set(["idle", "walk", "run", "hop"]), custom: {}, card: null, fps: {}, busy: false, note: "" };
if (!I18N[st.lang]) st.lang = "ko";
const t = (k, v) => { let s = I18N[st.lang][k] ?? k; if (v) for (const a in v) s = s.replace(`{${a}}`, v[a]); return s; }, esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function toast(m) { const e = $("#toast"); e.textContent = m; e.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove("on"), 3200); }
const motions = () => ({ ...SPR.MOTIONS, ...st.custom }), mName = (id) => st.custom[id]?.name || t("m_" + id), fpsOf = (id) => st.fps[id] || motions()[id].fps;
/* ---------- 프레임 캐시 ---------- */
let cache = new Map(), pal = null, palKey = "";
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
function opts() { const k = +$("#colors").value; if (palKey !== k + "") { pal = SPR.palette(st.spr, k); palKey = k + ""; } return { size: +$("#size").value, pixel: $("#pixel").checked, pal, outline: $("#outline").checked ? hex($("#outCol").value) : null }; }
function framesOf(id) { if (!st.spr) return null; if (cache.has(id)) return cache.get(id); const m = motions()[id]; if (!m) return null; const f = m.canvases ? m.canvases.map((c) => restyle(c)) : SPR.render(st.spr, st.rig, m, +$("#frames").value, opts()); cache.set(id, f); return f; }
let hi = new Map(); // 픽셀아트가 아닐 때 무대에는 크게 다시 그려 또렷하게 보여 줌
function big(id, i) { const o = opts(), F = framesOf(id), m = motions()[id]; if (o.pixel || o.size >= 256) return F[i]; if (m.canvases) return m.canvases[i]; const k = id + i; if (!hi.has(k)) hi.set(k, SPR.frame(st.spr, st.rig, SPR.poseAt(m, i / F.length, st.rig.legs.length), { ...o, size: 256 })); return hi.get(k); }
function restyle(c) { const N = +$("#size").value, [o, g] = SPR.mk(N, N); g.imageSmoothingQuality = "high"; g.drawImage(c, 0, 0, N, N); return o; }
let lateSheet = 0;
function dirty() { cache = new Map(); hi = new Map(); refresh(); }
function refresh() { if (!st.spr) return; if (st.fi >= framesOf(st.motion).length) st.fi = 0; strip(); clearTimeout(lateSheet); lateSheet = setTimeout(drawSheet, 160); }
/* ---------- 원본 → 스프라이트 ---------- */
function setSource(c, sample, holes) { st.src = c; st.sample = sample; st.card = null; st.custom = {}; st.note = ""; if (!SPR.MOTIONS[st.motion]) st.motion = "walk"; for (const p of [...st.picks]) if (!SPR.MOTIONS[p]) st.picks.delete(p); $("#holes").checked = holes; $("#flip").checked = false; rebuild(true); }
function rebuild(quiet) { const s = SPR.prepare(st.src, { tol: +$("#tol").value, holes: $("#holes").checked, flip: $("#flip").checked }); if (!s) { toast(t("noShape")); return false; } st.spr = s; st.rig = SPR.autoRig(s); palKey = ""; dirty(); render(); drawRig(); return true; }
async function openFile(f) { if (!f || !f.type.startsWith("image/")) return toast(t("badImg")); try { const b = await createImageBitmap(f), k = Math.min(1, 1024 / Math.max(b.width, b.height)), [c, g] = SPR.mk(Math.max(1, Math.round(b.width * k)), Math.max(1, Math.round(b.height * k))); g.drawImage(b, 0, 0, c.width, c.height); setSource(c, null, true); } catch { toast(t("badImg")); } }
/* ---------- 뼈대 편집 ---------- */
const rc = $("#rigCv"), rx = rc.getContext("2d"), place = () => { const k = Math.min(270 / st.spr.w, 270 / st.spr.h), w = st.spr.w * k, h = st.spr.h * k; return { k, w, h, x: (300 - w) / 2, y: (300 - h) / 2 }; };
function drawRig() {
  rx.clearRect(0, 0, 300, 300); if (!st.spr) return; const p = place(); rx.drawImage(st.spr.canvas, p.x, p.y, p.w, p.h); rx.lineWidth = 2.5; rx.font = "700 13px Pretendard, 'Malgun Gothic', sans-serif";
  for (const [k, c] of [["neck", "#17857a"], ["hip", "#d9481c"]]) { const y = p.y + p.h * st.rig[k]; rx.strokeStyle = c; rx.setLineDash([8, 5]); rx.beginPath(); rx.moveTo(4, y); rx.lineTo(296, y); rx.stroke(); rx.setLineDash([]); const l = t(k), w = rx.measureText(l).width + 14; rx.fillStyle = c; rx.fillRect(300 - w, y - 11, w, 22); rx.fillStyle = "#fff"; rx.fillText(l, 300 - w + 7, y + 5); }
  rx.strokeStyle = "#d9481c"; for (const l of st.rig.legs) { const X = p.x + p.w * l; rx.beginPath(); rx.moveTo(X, p.y + p.h * st.rig.hip); rx.lineTo(X, p.y + p.h); rx.stroke(); }
}
let grab = null; const ry = (e) => { const r = rc.getBoundingClientRect(), p = place(); return ((e.clientY - r.top) * 300 / r.height - p.y) / p.h; };
rc.onpointerdown = (e) => { const y = ry(e); grab = Math.abs(y - st.rig.hip) < Math.abs(y - st.rig.neck) ? "hip" : "neck"; try { rc.setPointerCapture(e.pointerId); } catch {} };
rc.onpointermove = (e) => { if (!grab) return; const y = ry(e); st.rig[grab] = grab === "hip" ? SPR.clamp(y, st.rig.neck + 0.08, 0.95) : SPR.clamp(y, 0.08, st.rig.hip - 0.08); drawRig(); }; rc.onpointerup = rc.onpointercancel = () => { if (grab) { grab = null; dirty(); } };
/* ---------- 무대 ---------- */
const sc = $("#stage"), sx = sc.getContext("2d"); let prevT = 0;
function stage(now) {
  requestAnimationFrame(stage); const dt = Math.max(0, Math.min(0.1, (now - prevT) / 1000 || 0)); prevT = now; if (st.tab !== "anim" || !st.spr) return; const F = framesOf(st.motion), n = F.length, fps = fpsOf(st.motion);
  if (st.playing) { st.t += dt; const i = Math.floor(st.t * fps) % n; if (i !== st.fi) { st.fi = i; mark(); } }
  const W = 960, H = 440, D = 400; sx.fillStyle = "#bfe3e6"; sx.fillRect(0, 0, W, H); sx.fillStyle = "#a3d1cd"; const move = { walk: 120, run: 330 }[st.motion] || 0; stage.x = (stage.x || 0) + (st.playing ? move * dt : 0);
  for (let i = -1; i < 5; i++) { const x = i * 290 - (stage.x * 0.35) % 290; sx.beginPath(); sx.ellipse(x + 145, 372, 180, 105, 0, Math.PI, 0); sx.fill(); } sx.fillStyle = "#e9a35a"; sx.fillRect(0, 372, W, 68); sx.fillStyle = "#4f9d6b"; sx.fillRect(0, 372, W, 13); sx.fillStyle = "#c9803c"; for (let i = -1; i < 12; i++) sx.fillRect(i * 96 - stage.x % 96, 406, 46, 7);
  sx.fillStyle = "#2b214030"; sx.beginPath(); sx.ellipse(W / 2, 376, 92, 12, 0, 0, 7); sx.fill(); sx.imageSmoothingEnabled = !$("#pixel").checked; const put = (i, a) => { const f = big(st.motion, i); sx.globalAlpha = a; sx.drawImage(f, W / 2 - D / 2, 374 - D * 0.93, D, D); sx.globalAlpha = 1; };
  if (st.onion) { put((st.fi + n - 2) % n, 0.18); put((st.fi + n - 1) % n, 0.32); } put(st.fi, 1);
}
function mark() { $$("#strip div").forEach((d, i) => d.classList.toggle("on", i === st.fi)); }
function strip() { const F = framesOf(st.motion); $("#strip").innerHTML = ""; F.forEach((f, i) => { const d = document.createElement("div"), [c, g] = SPR.mk(f.width, f.height); g.drawImage(f, 0, 0); const n = document.createElement("small"); n.textContent = i + 1; d.append(c, n); d.onclick = () => { st.playing = false; st.fi = i; mark(); pp(); }; $("#strip").append(d); }); mark(); }
const rows = () => Object.keys(motions()).filter((id) => st.picks.has(id)).map((id) => ({ id, fps: fpsOf(id), frames: framesOf(id) }));
function drawSheet() { const r = rows(), c = $("#sheetCv"), N = +$("#size").value; if (!r.length) { c.width = c.height = 1; $("#sheetInfo").textContent = t("pick"); return; } const s = SPR.sheet(r, N); c.width = s.width; c.height = s.height; c.getContext("2d").drawImage(s, 0, 0); $("#sheetInfo").textContent = t("sheetInfo", { c: s.width / N, r: r.length, w: s.width, h: s.height }); }
/* ---------- Gemini ---------- */
const lang = () => (st.lang === "ko" ? "Korean" : "English");
async function call(model, parts, cfg) { const r = await fetch(API + encodeURIComponent(model) + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": st.key }, body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: cfg }) }), j = await r.json(); if (!r.ok) throw new Error(j.error?.message || r.statusText); return j.candidates?.[0]?.content?.parts || []; }
const askJson = async (parts, schema, temperature = 0.7) => JSON.parse((await call(st.model, parts, { temperature, responseMimeType: "application/json", responseSchema: schema })).map((p) => p.text || "").join(""));
const pic = () => { const [c, g] = SPR.mk(st.spr.w, st.spr.h); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(st.spr.canvas, 0, 0); return { inlineData: { mimeType: "image/png", data: c.toDataURL("image/png").split(",")[1] } }; };
const NUM = { type: "NUMBER" }, POSE = { type: "OBJECT", properties: Object.fromEntries(Object.keys(SPR.REST).map((k) => [k, NUM])), required: Object.keys(SPR.REST) };
const MOTION_SCHEMA = { type: "OBJECT", properties: { name: { type: "STRING" }, fps: { type: "INTEGER" }, frames: { type: "ARRAY", minItems: 8, maxItems: 8, items: POSE }, comment: { type: "STRING" } }, required: ["name", "fps", "frames", "comment"] };
const RIG_SCHEMA = { type: "OBJECT", properties: { name: { type: "STRING" }, kind: { type: "STRING", enum: ["biped", "quadruped", "blob", "object"] }, facing: { type: "STRING", enum: ["left", "right", "front"] }, hip: NUM, neck: NUM, motions: { type: "ARRAY", items: { type: "STRING", enum: Object.keys(SPR.MOTIONS) } }, note: { type: "STRING" } }, required: ["name", "kind", "facing", "hip", "neck", "motions", "note"] };
async function work(label, fn) { if (st.busy) return; st.busy = true; const b = $("#busy"); b.textContent = label; b.hidden = false; try { await fn(); } catch (e) { toast(`${t("fail")}: ${e.message}`); } finally { st.busy = false; b.hidden = true; render(); } }
function addMotion(m, canvases) { const id = "ai" + (Object.keys(st.custom).length + 1); st.custom[id] = { name: String(m.name || "AI").slice(0, 20), fps: SPR.clamp(Math.round(+m.fps || 10), 2, 24), keys: (m.frames || []).map(SPR.cleanPose), comment: String(m.comment || ""), demo: !!m.demo, canvases }; st.picks.add(id); st.motion = id; st.t = 0; st.fi = 0; st.playing = true; st.note = st.custom[id].comment + (m.demo ? ` — ${t("demoNote")}` : ""); render(); refresh(); }
async function makeMotion(e) {
  e?.preventDefault(); if (st.busy) return; const q = $("#askIn").value.trim();
  if (!st.key) { if (!st.demo) return toast(t("needKey")); const D = SAMPLES.DEMO[st.lang], z = /졸|잠|꾸벅|sleep|nod|tired/i.test(q); if (!q) $("#askIn").value = D.chips[0]; return addMotion({ ...D[z ? "sleepy" : "dance"], demo: true }); }
  if (!q) return $("#askIn").focus();
  await work(t("making"), async () => {
    const legs = st.rig.legs.length ? st.rig.legs.length + 1 : 0, r = await askJson([pic(), { text: `You are a 2D game animator. Create a looping 8-frame motion for this character (it faces right, ${legs ? legs + " legs" : "no separate legs"}): "${q}".
Each frame is a pose for a deformation rig. Units: x = sideways shift in body heights (-0.3..0.3); y = height above ground (0..0.35, 0 = standing); sx, sy = squash and stretch (0.55..1.4, keep sx*sy near 1; a negative sx mirrors the body for turns); rot = whole body rotation in degrees, positive leans forward (-180..180); lean = shear forward (-0.5..0.5); nod = head shift forward (-0.25..0.25); swing = leg split (-1..1, legs alternate); lift = which feet are raised (-1..1, the sign picks the foot).
Use anticipation, a clear extreme pose and follow-through. Frame 8 must flow back into frame 1. Make the poses distinct but readable. fps 4-16. Write name (max 12 characters) and a one-sentence comment about the key pose in ${lang()}.` }], MOTION_SCHEMA);
    if (!r.frames?.length) throw new Error("empty motion"); addMotion(r);
  });
}
async function readCharacter() {
  if (st.busy) return; if (!st.key) { if (!st.demo) return toast(t("needKey")); const d = SAMPLES.DEMO[st.lang].rig[st.sample]; if (!d) return toast(t("demoSample")); st.card = { ...d, demo: true }; st.picks = new Set(["idle", ...d.motions, ...Object.keys(st.custom)]); render(); return refresh(); }
  await work(t("thinking"), async () => {
    const r = await askJson([pic(), { text: `Look at this cut-out game character. Return: name (a short invented name), kind, facing, hip (vertical position where legs begin, 0 = top of picture, 1 = feet), neck (vertical position where the head meets the body), motions (the 3 presets that suit it best) and note (one practical animation tip). Write name and note in ${lang()}. Do not use names of existing characters.` }], RIG_SCHEMA, 0.4);
    if (r.facing === "left" && !$("#flip").checked) { $("#flip").checked = true; rebuild(true); } const h = +r.hip, n = +r.neck; if (h > 0.4 && h < 0.96) st.rig.hip = h; if (n > 0.08 && n < st.rig.hip - 0.08) st.rig.neck = n; if (r.kind === "blob" || r.kind === "object") st.rig.legs = [];
    r.motions = r.motions.filter((m) => SPR.MOTIONS[m]); st.card = r; st.picks = new Set(["idle", ...r.motions.filter((m) => SPR.MOTIONS[m]), ...Object.keys(st.custom)]); drawRig(); dirty();
  });
}
async function drawPoses() {
  if (st.busy) return; if (!st.key) return toast(t(st.demo ? "demoImg" : "needKey")); const q = $("#askIn").value.trim() || "run cycle";
  await work(t("drawing"), async () => {
    const parts = await call(st.imgModel, [pic(), { text: `Sprite sheet of exactly this character, same colors and proportions, facing right: ${q}. 8 animation frames in a strict grid of 4 columns by 2 rows, equal cells, one full character centered per cell with feet on the same baseline, no text, no lines, flat solid magenta #ff00ff background.` }], { responseModalities: ["TEXT", "IMAGE"] });
    const d = parts.map((p) => p.inlineData || p.inline_data).find(Boolean); if (!d) throw new Error("no image"); const im = new Image(); im.src = `data:${d.mimeType || d.mime_type};base64,${d.data}`; await im.decode(); const w = im.naturalWidth / 4, h = im.naturalHeight / 2, out = [];
    const cells = Array.from({ length: 8 }, (_, i) => { const [c, g] = SPR.mk(Math.max(16, Math.round(w)), Math.max(16, Math.round(h))); g.drawImage(im, (i % 4) * w, Math.floor(i / 4) * h, w, h, 0, 0, c.width, c.height); return SPR.prepare(c, { tol: 70, holes: true }); }).filter(Boolean); if (cells.length < 2) throw new Error(t("noShape"));
    for (const s of cells) out.push(SPR.frame(s, { legs: [], hip: 0.7, neck: 0.4 }, SPR.REST, { size: 256 })); addMotion({ name: t("newPose"), fps: 10, comment: q }, out);
  });
}
/* ---------- 저장 ---------- */
function save(name, blob) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(t("savedF", { f: name })); }
const base = () => "spritehop-" + (st.sample || "my");
$("#pngBtn").onclick = () => { const r = rows(); if (!r.length) return toast(t("pick")); SPR.sheet(r, +$("#size").value).toBlob((b) => save(base() + ".png", b), "image/png"); };
$("#jsonBtn").onclick = () => { const r = rows(); if (!r.length) return toast(t("pick")); save(base() + ".json", new Blob([JSON.stringify(SPR.atlas(r, +$("#size").value, base() + ".png"), null, 1)], { type: "application/json" })); };
$("#gifBtn").onclick = () => { const f = framesOf(st.motion); save(`${base()}-${st.motion}.gif`, SPR.gif(f, fpsOf(st.motion), f[0].width < 100 ? Math.ceil(192 / f[0].width) : 1)); };
/* ---------- 화면 ---------- */
const pp = () => { $("#ppBtn").textContent = t(st.playing ? "pause" : "play"); };
function render() {
  document.documentElement.lang = st.lang; $("#demoBadge").hidden = !st.demo; $("#langBtn").textContent = st.lang === "ko" ? "EN" : "한국어"; $$("[data-i18n]").forEach((e) => { e.textContent = t(e.dataset.i18n); }); $$("[data-i18n-ph]").forEach((e) => { e.placeholder = t(e.dataset.i18nPh); });
  $$("#samples button").forEach((b) => { b.classList.toggle("on", b.dataset.s === st.sample); b.title = t("s_" + b.dataset.s); b.setAttribute("aria-label", b.title); }); $$(".tabs button").forEach((b) => { b.classList.toggle("on", b.dataset.tab === st.tab); b.setAttribute("aria-selected", b.dataset.tab === st.tab); }); $$(".mid .pane").forEach((p) => { p.hidden = p.dataset.pane !== st.tab; });
  const ids = Object.keys(motions()); $("#chips").innerHTML = ids.map((id) => `<button data-m="${id}" class="${id === st.motion ? "on" : ""} ${st.custom[id] ? "ai" : ""}">${esc(mName(id))}</button>`).join(""); $("#picks").innerHTML = ids.map((id) => `<label class="chk"><input type="checkbox" data-p="${id}" ${st.picks.has(id) ? "checked" : ""}>${esc(mName(id))}</label>`).join("");
  $("#hints").innerHTML = st.note ? `<span>${esc(st.note)}</span>` : st.demo ? `<span>${t("demoNote")}</span>` + SAMPLES.DEMO[st.lang].chips.map((c) => `<button type="button">${c}</button>`).join("") : "";
  $("#speed").value = motions()[st.motion] ? fpsOf(st.motion) : 10; $$("input[type=range]").forEach((r) => { const o = r.parentElement.querySelector("output"); if (o) o.textContent = r.value; }); $("#colWrap").hidden = !$("#pixel").checked; const n = st.rig?.legs.length; $("#rigInfo").textContent = n ? t("legs", { n: n + 1 }) : t("noLegs");
  const C = $("#card"); C.hidden = !st.card; if (st.card) C.innerHTML = `<b>${esc(st.card.name)}</b> ${st.card.motions.map((m) => esc(t("m_" + m))).join(" · ")}<br>${esc(st.card.note)}${st.card.demo ? `<small>${t("demoNote")}</small>` : ""}`; pp(); drawRig();
}
function setTab(k) { st.tab = k; render(); if (k === "play") { PLAY.start($("#world"), (id) => ({ frames: framesOf(id), fps: fpsOf(id), smooth: !$("#pixel").checked }), t); $("#world").focus({ preventScroll: true }); } else PLAY.stop(); }
$(".tabs").onclick = (e) => { if (e.target.dataset.tab) setTab(e.target.dataset.tab); };
$("#chips").onclick = (e) => { const id = e.target.dataset.m; if (!id) return; st.motion = id; st.t = 0; st.fi = 0; st.playing = true; st.note = st.custom[id] ? st.custom[id].comment + (st.custom[id].demo ? ` — ${t("demoNote")}` : "") : ""; render(); strip(); };
$("#picks").onchange = (e) => { const id = e.target.dataset.p; e.target.checked ? st.picks.add(id) : st.picks.delete(id); drawSheet(); };
$("#hints").onclick = (e) => { if (e.target.tagName === "BUTTON") { $("#askIn").value = e.target.textContent; makeMotion(); } };
$("#ppBtn").onclick = () => { st.playing = !st.playing; st.t = st.fi / fpsOf(st.motion) + 0.001; pp(); }; $("#onionBtn").onclick = (e) => { st.onion = !st.onion; e.target.setAttribute("aria-pressed", st.onion); };
for (const id of ["size", "frames", "pixel", "outline", "outCol"]) $("#" + id).onchange = () => { render(); dirty(); };
$("#colors").onchange = dirty; $("#speed").oninput = (e) => { st.fps[st.motion] = +e.target.value; }; for (const id of ["tol", "holes", "flip"]) $("#" + id).onchange = () => rebuild();
document.addEventListener("input", (e) => { if (e.target.type === "range") { const o = e.target.parentElement.querySelector("output"); if (o) o.textContent = e.target.value; } });
$("#ask").onsubmit = makeMotion; $("#aiRig").onclick = readCharacter; $("#aiDraw").onclick = drawPoses; $("#fileIn").onchange = (e) => { openFile(e.target.files[0]); e.target.value = ""; };
addEventListener("dragover", (e) => { e.preventDefault(); document.body.classList.add("drop"); }); addEventListener("dragleave", () => document.body.classList.remove("drop")); addEventListener("drop", (e) => { e.preventDefault(); document.body.classList.remove("drop"); if (e.dataTransfer.files[0]) openFile(e.dataTransfer.files[0]); }); addEventListener("paste", (e) => { const f = [...(e.clipboardData?.files || [])].find((x) => x.type.startsWith("image/")); if (f) openFile(f); });
addEventListener("keydown", (e) => { if (st.tab !== "play" || e.target.closest("input,select,dialog")) return; if (PLAY.key(e.code, true)) e.preventDefault(); }); addEventListener("keyup", (e) => PLAY.key(e.code, false)); addEventListener("blur", () => PLAY.clearKeys());
$$(".pad button").forEach((b) => { b.onpointerdown = (e) => { e.preventDefault(); PLAY.key(b.dataset.k, true); }; for (const k of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(k, () => PLAY.key(b.dataset.k, false)); }); $("#world").onpointerdown = () => { if (PLAY.state?.goal) PLAY.reset(); };
/* ---------- 직접 그리기 ---------- */
const pc = $("#padCv"), pg = pc.getContext("2d", { willReadFrequently: true }); let pen = "pen", ink = "#2b2140", hist = [], lastP = null; const INKS = ["#2b2140", "#e4572e", "#ffb84d", "#4f9d6b", "#3b82c4", "#f2a6b8", "#8a5a3c", "#fff4e2"];
const wipe = () => { pg.fillStyle = "#fff"; pg.fillRect(0, 0, 480, 480); }; wipe(); const padUi = () => { $("#inks").innerHTML = INKS.map((c) => `<button data-c="${c}" class="${c === ink ? "on" : ""}" style="background:${c}" aria-label="${c}"></button>`).join(""); $$("[data-pen]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pen === pen)); };
const pp2 = (e) => { const r = pc.getBoundingClientRect(), k = Math.min(r.width, r.height) / 480; return [(e.clientX - r.left - (r.width - 480 * k) / 2) / k, (e.clientY - r.top - (r.height - 480 * k) / 2) / k]; };
function bucket(x, y) { const im = pg.getImageData(0, 0, 480, 480), d = im.data, s = ((y | 0) * 480 + (x | 0)) * 4, a = [d[s], d[s + 1], d[s + 2]], c = hex(ink), stk = [(y | 0) * 480 + (x | 0)], seen = new Uint8Array(230400); while (stk.length) { const p = stk.pop(); if (p < 0 || p >= 230400 || seen[p]) continue; const q = p * 4; if (Math.abs(d[q] - a[0]) + Math.abs(d[q + 1] - a[1]) + Math.abs(d[q + 2] - a[2]) > 90) { seen[p] = 1; d[q] = (d[q] + c[0]) / 2; d[q + 1] = (d[q + 1] + c[1]) / 2; d[q + 2] = (d[q + 2] + c[2]) / 2; continue; } seen[p] = 1; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; const X = p % 480; if (X) stk.push(p - 1); if (X < 479) stk.push(p + 1); stk.push(p - 480, p + 480); } pg.putImageData(im, 0, 0); }
pc.onpointerdown = (e) => { const p = pp2(e); hist.push(pg.getImageData(0, 0, 480, 480)); if (hist.length > 20) hist.shift(); if (pen === "fill") return bucket(SPR.clamp(p[0], 0, 479), SPR.clamp(p[1], 0, 479)); try { pc.setPointerCapture(e.pointerId); } catch {} lastP = p; line(p, p); };
const line = (a, b) => { pg.strokeStyle = pen === "eraser" ? "#fff" : ink; pg.lineWidth = +$("#inkW").value * (pen === "eraser" ? 2 : 1); pg.lineCap = "round"; pg.beginPath(); pg.moveTo(...a); pg.lineTo(b[0] + 0.01, b[1]); pg.stroke(); };
pc.onpointermove = (e) => { if (lastP) { const p = pp2(e); line(lastP, p); lastP = p; } }; pc.onpointerup = pc.onpointercancel = () => { lastP = null; };
$("#drawBtn").onclick = () => { padUi(); $("#drawDlg").showModal(); }; $("#padCancel").onclick = () => $("#drawDlg").close(); $("#padClear").onclick = () => { hist.push(pg.getImageData(0, 0, 480, 480)); wipe(); }; $("#padUndo").onclick = () => { const h = hist.pop(); if (h) pg.putImageData(h, 0, 0); };
$("#inks").onclick = (e) => { if (e.target.dataset.c) { ink = e.target.dataset.c; if (pen === "eraser") pen = "pen"; padUi(); } }; $("#inkCol").oninput = (e) => { ink = e.target.value; if (pen === "eraser") pen = "pen"; padUi(); }; $$("[data-pen]").forEach((b) => { b.onclick = () => { pen = b.dataset.pen; padUi(); }; });
$("#padUse").onclick = () => { const d = pg.getImageData(0, 0, 480, 480).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 700) n++; if (n < 300) return toast(t("emptyDraw")); const [c, g] = SPR.mk(480, 480); g.drawImage(pc, 0, 0); $("#drawDlg").close(); setSource(c, null, false); };
/* ---------- 키 · 언어 ---------- */
$("#keyBtn").onclick = () => { $("#keyIn").value = st.key; const k = ["gemini-4-neon", "gemini-4-carbon", "gemini-helium"].includes(st.model); $("#modelSel").value = k ? st.model : "custom"; $("#modelIn").hidden = k; $("#modelIn").value = k ? "" : st.model; $("#imgModelIn").value = st.imgModel; $("#keyDlg").showModal(); };
$("#modelSel").onchange = (e) => { $("#modelIn").hidden = e.target.value !== "custom"; }; $("#keySave").onclick = () => { st.key = $("#keyIn").value.trim(); const v = $("#modelSel").value; st.model = v === "custom" ? $("#modelIn").value.trim() || "gemini-4-neon" : v; st.imgModel = $("#imgModelIn").value.trim() || "gemini-nano-banana-3"; for (const k of ["key", "model", "imgModel"]) localStorage.setItem(LS + k, st[k]); toast(t("saved")); };
$("#langBtn").onclick = () => { st.lang = st.lang === "ko" ? "en" : "ko"; localStorage.setItem(LS + "lang", st.lang); if (st.card?.demo) st.card = { ...SAMPLES.DEMO[st.lang].rig[st.sample], demo: true }; $("#askIn").value = ""; render(); drawSheet(); };
SAMPLES.list.forEach((s) => { const b = document.createElement("button"); b.dataset.s = s.id; const [c, g] = SPR.mk(96, 96); g.drawImage(s.draw(), 0, 0, 96, 96); b.append(c); b.onclick = () => !st.busy && setSource(s.draw(), s.id, s.holes); $("#samples").append(b); });
const first = SAMPLES.list.find((s) => s.id === params.get("sample")) || SAMPLES.list[0]; if (SPR.MOTIONS[params.get("motion")]) st.motion = params.get("motion"); setSource(first.draw(), first.id, first.holes); if (params.get("tab") === "play") setTab("play"); requestAnimationFrame(stage);
window.__hop = { st, framesOf, rows, PLAY, setTab, addMotion, rebuild, dirty };
