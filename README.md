# 🦊 스프라이트 홉 (Sprite Hop)

> **Google AI Studio · Gemini API**로 만든 무료 브라우저 스프라이트 도구
> 사진이나 스케치 한 장을 걷고 달리고 점프하는 투명 스프라이트 시트로 바꿉니다. 저장하기 전에 만든 캐릭터로 바로 달려 볼 수 있습니다.

**🔗 바로 사용:** https://djai32521.github.io/Sprite_Hop/
**🧪 데모 모드(API 키 불필요):** https://djai32521.github.io/Sprite_Hop/?demo

![스프라이트 홉 화면](docs/studio_ko.png)

## 주요 기능

| 기능 | 설명 | 키 필요 |
|---|---|---|
| ✂️ 배경 지우기 | 가장자리 색에서 번져 나가며 제거, 다리 사이에 갇힌 배경도 처리, 투명 PNG는 그대로 사용 | 아니요 |
| 🦴 자동 뼈대 | 허리·목·다리 개수를 찾고, 점선을 끌어 직접 조절 | 아니요 |
| 🏃 기본 동작 8종 | 숨쉬기, 걷기, 달리기, 점프, 돌진, 신남, 빙글, 아야 | 아니요 |
| 👾 픽셀아트 | 셀 32~256px, 색 수 3~24, 외곽선. 모든 프레임이 같은 팔레트를 써서 깜빡이지 않음 | 아니요 |
| ✏️ 직접 그리기 | 펜·채우기·지우개로 그린 그림을 바로 캐릭터로 | 아니요 |
| 🎮 달려 보기 | 만든 캐릭터로 별을 모으는 짧은 횡스크롤 무대(키보드·터치) | 아니요 |
| 💾 저장 | 투명 PNG 시트, 좌표 JSON, 투명 GIF | 아니요 |
| 🧠 AI 동작 만들기 | "신나게 엉덩이춤" → Gemini가 8프레임 포즈를 JSON으로 | 예(데모는 예시) |
| 🔎 AI로 캐릭터 살펴보기 | 뼈대 위치, 바라보는 방향, 어울리는 동작 추천 | 예(데모는 예시) |
| 🖌️ 새 포즈 그리기 | 이미지 모델로 8칸 시트를 새로 그림(선택 기능) | 예 |

- 한국어/영어(`?lang=en`), 모바일 지원, 외부 라이브러리 없음
- 예제 캐릭터 4종은 코드로 직접 그린 그림입니다. **데모의 AI 동작과 캐릭터 설명은 사전 준비된 예시**이고, 그 동작으로 프레임을 만드는 과정은 실제로 동작합니다.

## 사용 방법

1. **그림 열기**(끌어 놓기, Ctrl+V 가능) 또는 **직접 그리기**. 오른쪽을 보는 옆모습이 가장 잘 됩니다.
2. 배경이 남으면 ‘배경 지우기’ 값을 올리고, 캐릭터가 파이면 내립니다. 흰 종이에 선으로만 그린 그림은 ‘다리 사이 배경도 지우기’를 끄세요.
3. 주황 점선은 허리(다리가 시작되는 곳), 청록 점선은 목입니다. 끌어서 맞춥니다.
4. 셀 크기, 프레임 수, 픽셀아트, 외곽선을 고르고 시트에 넣을 동작을 체크합니다.
5. **달려 보기**: ← → 이동, 스페이스 점프, X 돌진, R 다시.
6. **시트 PNG**, **좌표 JSON**, **지금 동작 GIF**로 저장합니다.

AI 기능은 [Google AI Studio](https://aistudio.google.com/apikey)에서 키를 발급받아 **API 키** 버튼에 넣으면 됩니다. 기본 모델 `gemini-4-neon`, 선택 `gemini-4-carbon` / `gemini-helium` / 직접 입력, 이미지 모델 `gemini-nano-banana-3`.

## 저장 형식

시트는 한 줄에 동작 하나, 한 칸에 프레임 하나입니다.

```json
{
  "frames": { "walk_00": { "frame": { "x": 0, "y": 96, "w": 96, "h": 96 }, "duration": 100 } },
  "animations": { "walk": { "frames": ["walk_00", "walk_01"], "fps": 10, "loop": true } },
  "meta": { "image": "spritehop-fox.png", "pivot": { "x": 0.5, "y": 0.93 } }
}
```

`pivot`은 셀 안에서 발이 닿는 바닥 위치입니다.

## 핵심 코드 — 동작은 숫자 아홉 개

```js
// p는 0~1, 한 바퀴 돌면 처음으로 이어짐
run: { fps: 14, f: (p) => ({
  swing: Math.sin(p * T),              // 다리 벌림(다리마다 반대로)
  lift: Math.cos(p * T),               // 들어 올리는 발
  y: 0.06 * Math.abs(Math.sin(p * T)), // 몸이 뜨는 높이
  rot: 5, lean: 0.15
}) }
```

Gemini도 같은 아홉 개(`x y sx sy rot lean nod swing lift`)를 프레임마다 채워서 돌려줍니다. 앱은 범위를 벗어난 값을 자르고, 빠진 값은 기본자세로 채웁니다.

## 한계

- 그림 한 장을 구부리는 방식이라 팔이나 꼬리만 따로 움직이지는 못합니다.
- 정면을 보는 그림은 걷기가 어색합니다. 숨쉬기·점프·신남이 어울립니다.
- 배경 지우기는 색 기반입니다. 복잡한 배경 사진은 먼저 배경을 따서 투명 PNG로 넣으세요.
- 이미지 모델이 그린 새 포즈는 칸마다 크기나 생김새가 조금씩 다를 수 있습니다.

## 로컬 실행

```bash
git clone https://github.com/djai32521/Sprite_Hop.git
cd Sprite_Hop
npx serve .
```

## 파일 구조

```
index.html   화면 구조 + SEO 메타태그 + JSON-LD
app.js       화면·뼈대 편집·그리기·저장, Gemini 호출
engine.js    배경 제거, 자동 뼈대, 포즈 변형, 팔레트, 시트·GIF 만들기
play.js      달려 보기 무대
samples.js   코드로 그린 예제 캐릭터 + 데모용 예시 응답
i18n.js      한국어/영어 문구
styles.css   스타일(반응형)
```

## 개인정보

운영 서버가 없습니다. 그림은 브라우저 안에서 처리되고, AI 기능을 쓸 때만 내 키로 Google Gemini API에 전송됩니다. 키는 localStorage에만 저장됩니다.

## 시리즈: Google AI Studio 신작 10선

여섯 번째 앱입니다. 다른 앱은 [GitHub 프로필](https://github.com/djai32521)에서 확인하세요.

## 라이선스

MIT

---

### English

**Sprite Hop** turns one picture or sketch into a transparent sprite sheet, right in the browser. It removes the background, finds the hip, neck and legs, and bends the picture through eight preset motions (idle, walk, run, hop, dash, cheer, spin, hurt). Switch to pixel art with one shared palette, test the character in a small side-scrolling stage, then save a PNG sheet, a JSON atlas or a transparent GIF. With your own Gemini API key you can describe a new motion and get eight poses back as structured JSON. In `?demo`, the AI motions and character notes are prepared examples, not live replies. Default model `gemini-4-neon`.
