/* 코드로 직접 그린 예제 캐릭터 4종(외부 그림 없음) + 데모용으로 미리 준비한 Gemini 형식 응답 */
const SAMPLES = (() => {
  const mk = (bg) => { const c = document.createElement("canvas"); c.width = 480; c.height = 480; const g = c.getContext("2d"); g.fillStyle = bg; g.fillRect(0, 0, 480, 480); return [c, g]; };
  const E = (g, x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }, P = (g, f, d) => { g.fillStyle = f; g.fill(new Path2D(d)); }, R = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  function fox() {
    const [c, g] = mk("#cfe3d4");
    P(g, "#d9622b", "M172 330C100 350 50 300 62 226C68 196 98 190 112 214C122 250 146 270 188 268Z"); P(g, "#fff4e2", "M62 226C68 196 98 190 112 214C116 230 104 240 88 238C74 238 64 236 62 226Z");
    R(g, 190, 352, 34, 84, 14, "#4a2b2a"); R(g, 262, 352, 34, 84, 14, "#4a2b2a"); E(g, 214, 434, 27, 13, "#4a2b2a"); E(g, 286, 434, 27, 13, "#4a2b2a");
    P(g, "#e8743a", "M178 270C178 236 206 222 244 222C286 222 312 246 312 290C312 344 292 376 246 376C200 376 178 342 178 270Z"); P(g, "#fff4e2", "M240 262C280 258 304 280 302 312C298 348 274 364 250 356C232 340 228 280 240 262Z"); P(g, "#2f9c95", "M184 236C214 256 280 260 308 236L312 262C280 284 212 280 180 258Z"); P(g, "#24807a", "M196 262L176 316L206 306L218 268Z");
    P(g, "#e8743a", "M166 96L172 30L232 72Z"); P(g, "#e8743a", "M266 66L320 26L332 100Z"); P(g, "#4a2b2a", "M178 76L180 46L208 66Z"); P(g, "#4a2b2a", "M290 66L314 44L320 82Z");
    P(g, "#e8743a", "M154 152C154 90 202 58 252 58C308 58 346 96 346 146C380 158 402 172 404 186C398 206 352 218 320 226C262 246 154 238 154 152Z"); P(g, "#fff4e2", "M262 190C300 168 360 158 404 186C398 206 352 218 320 226C296 234 262 232 250 216Z");
    E(g, 400, 180, 13, 11, "#33202a"); E(g, 288, 142, 14, 19, "#33202a"); E(g, 293, 135, 5, 6, "#fff"); E(g, 340, 146, 9, 15, "#33202a"); E(g, 343, 140, 3, 4, "#fff"); E(g, 256, 186, 16, 10, "#f49a72"); return c;
  }
  function robot() {
    const [c, g] = mk("#f3d9a4");
    R(g, 172, 340, 38, 84, 8, "#5a6b86"); R(g, 268, 340, 38, 84, 8, "#5a6b86"); R(g, 158, 412, 70, 28, 10, "#2f3b52"); R(g, 256, 412, 70, 28, 10, "#2f3b52");
    R(g, 118, 232, 36, 92, 16, "#5a6b86"); R(g, 326, 232, 36, 92, 16, "#5a6b86"); E(g, 136, 328, 21, 20, "#e4b23c"); E(g, 344, 328, 21, 20, "#e4b23c");
    R(g, 146, 212, 188, 148, 26, "#7fb7c9"); R(g, 168, 236, 144, 62, 12, "#2f3b52"); for (let i = 0; i < 3; i++) E(g, 196 + i * 44, 267, 13, 13, ["#ef5b4c", "#f6c84a", "#63d08a"][i]); R(g, 196, 318, 88, 14, 7, "#5e95a8");
    R(g, 216, 192, 48, 28, 6, "#5a6b86"); R(g, 236, 34, 8, 40, 4, "#5a6b86"); E(g, 240, 34, 15, 15, "#ef5b4c"); R(g, 138, 68, 204, 132, 34, "#8fc7d8"); R(g, 164, 92, 164, 78, 22, "#2f3b52"); E(g, 216, 130, 17, 20, "#9df3e2"); E(g, 288, 130, 17, 20, "#9df3e2"); R(g, 126, 112, 18, 44, 8, "#e4b23c"); R(g, 336, 112, 18, 44, 8, "#e4b23c"); return c;
  }
  function slime() {
    const [c, g] = mk("#fbe4ea"); P(g, "#59c36a", "M62 392C44 300 88 176 178 140C196 102 216 88 238 84C238 108 250 126 280 134C376 164 440 292 418 392C412 432 70 432 62 392Z"); P(g, "#3f9e55", "M62 392C58 372 58 352 60 334C120 392 350 396 420 338C424 358 422 374 418 392C412 432 70 432 62 392Z"); P(g, "#a5eaa3", "M122 236C136 200 164 178 194 170C208 172 206 188 194 196C170 210 156 230 146 254C136 266 114 260 122 236Z");
    E(g, 216, 280, 21, 28, "#1e3b2a"); E(g, 336, 280, 21, 28, "#1e3b2a"); E(g, 223, 270, 8, 9, "#fff"); E(g, 343, 270, 8, 9, "#fff"); P(g, "#1e3b2a", "M246 312C262 344 294 344 308 312C292 320 262 320 246 312Z"); E(g, 180, 322, 20, 11, "#f29bb0"); E(g, 372, 322, 20, 11, "#f29bb0"); return c;
  }
  function sketch() { // 연필 스케치 느낌: 선만 있고 속은 종이색
    const [c, g] = mk("#fdfaf1"); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 3.2; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#3a3a46";
    const D = ["M150 250C120 270 70 300 40 352C90 352 140 344 172 330", "M172 330C178 356 178 380 176 424L222 424C222 396 226 378 232 362L262 362C264 384 264 404 262 424L308 424C312 384 318 350 322 312", "M322 312C330 280 322 244 316 224C350 230 398 224 414 196C424 160 408 108 362 92C306 74 236 88 222 140C212 184 180 226 150 250", "M322 196C346 206 380 206 412 196", "M314 262C336 262 350 272 352 290C340 296 326 292 316 284", "M232 124L204 104L212 146M214 160L182 148L192 190M192 200L158 196L166 234"];
    for (let k = 0; k < 2; k++) { g.save(); g.translate(r(), r()); g.lineWidth = k ? 4 : 7; for (const d of D) g.stroke(new Path2D(d)); g.restore(); }
    E(g, 344, 138, 9, 12, "#3a3a46"); E(g, 396, 146, 4, 5, "#3a3a46"); g.lineWidth = 3; for (const [x, y] of [[236, 236], [262, 268], [226, 288], [262, 316]]) { g.beginPath(); g.arc(x, y, 9, 0, 6); g.stroke(); } return c;
  }
  const list = [{ id: "fox", draw: fox, holes: true }, { id: "robot", draw: robot, holes: true }, { id: "slime", draw: slime, holes: true }, { id: "sketch", draw: sketch, holes: false }];
  const k = (x, y, sx, sy, rot, lean, nod, swing, lift) => ({ x, y, sx, sy, rot, lean, nod, swing, lift });
  const DANCE = [k(-0.05, 0, 1.06, 0.92, -8, -0.12, 0.05, -0.4, 0), k(-0.02, 0.07, 0.96, 1.05, -4, -0.05, -0.05, 0, 0.7), k(0.04, 0, 1.06, 0.92, 8, 0.12, -0.05, 0.4, 0), k(0.07, 0.07, 0.96, 1.05, 12, 0.16, 0.05, 0.2, -0.7), k(0.05, 0, 1.06, 0.92, 8, 0.12, 0.05, 0.4, 0), k(0.02, 0.07, 0.96, 1.05, 4, 0.05, -0.05, 0, -0.7), k(-0.04, 0, 1.06, 0.92, -8, -0.12, -0.05, -0.4, 0), k(-0.07, 0.07, 0.96, 1.05, -12, -0.16, 0.05, -0.2, 0.7)];
  const SLEEPY = [k(0, 0, 1, 0.98, 0, 0.05, 0.02, 0.3, 0.1), k(0, 0, 1.02, 0.95, 4, 0.1, 0.08, 0.45, 0.35), k(0, 0, 1.03, 0.92, 7, 0.14, 0.14, 0.2, 0.5), k(0, 0, 1.03, 0.91, 9, 0.17, 0.18, 0, 0.1), k(0, 0.01, 0.99, 1.02, -2, -0.02, -0.04, -0.3, -0.1), k(0, 0, 1.02, 0.96, 3, 0.07, 0.05, -0.45, -0.35), k(0, 0, 1.03, 0.93, 6, 0.12, 0.12, -0.2, -0.5), k(0, 0, 1.02, 0.95, 3, 0.08, 0.08, 0, -0.1)];
  const DEMO = {
    ko: { chips: ["신나게 엉덩이춤", "졸려서 꾸벅꾸벅 걷기"], dance: { name: "엉덩이춤", fps: 10, frames: DANCE, comment: "좌우로 무게를 옮기면서 박자마다 살짝 뜁니다." }, sleepy: { name: "졸린 걸음", fps: 6, frames: SLEEPY, comment: "고개를 떨구다가 화들짝 드는 순간을 5번째 프레임에 넣었습니다." },
      rig: { fox: { name: "단풍이", kind: "biped", motions: ["walk", "run", "hop"], note: "꼬리가 뒤로 뻗어 있어 달리기에서 앞으로 기울이면 잘 어울립니다." }, robot: { name: "볼트", kind: "biped", motions: ["walk", "cheer", "spin"], note: "몸이 단단해 보이니 눌림이 큰 동작보다 회전이 어울립니다." }, slime: { name: "말랑", kind: "blob", motions: ["hop", "idle", "attack"], note: "다리가 없어서 눌렸다 펴지는 통통 걸음으로 움직입니다." }, sketch: { name: "연필사우루스", kind: "biped", motions: ["walk", "attack", "cheer"], note: "선이 가늘어서 셀 크기를 96 이상으로 두면 선이 살아납니다." } } },
    en: { chips: ["Happy hip-swing dance", "Sleepy nodding walk"], dance: { name: "Hip swing", fps: 10, frames: DANCE, comment: "Weight shifts left and right with a tiny hop on each beat." }, sleepy: { name: "Sleepy walk", fps: 6, frames: SLEEPY, comment: "The head droops, then snaps up on frame five." },
      rig: { fox: { name: "Maple", kind: "biped", motions: ["walk", "run", "hop"], note: "The tail trails behind, so a forward lean suits the run." }, robot: { name: "Bolt", kind: "biped", motions: ["walk", "cheer", "spin"], note: "A rigid body reads better spinning than squashing." }, slime: { name: "Mallow", kind: "blob", motions: ["hop", "idle", "attack"], note: "No legs, so it moves with a squash-and-stretch bounce." }, sketch: { name: "Pencilsaurus", kind: "biped", motions: ["walk", "attack", "cheer"], note: "Thin lines: use a cell of 96 px or more to keep them." } } },
  };
  return { list, DEMO };
})();
