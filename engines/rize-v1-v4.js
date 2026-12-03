(function () {
  // =========================================================================
  // 🦇 #03 리제 (RIZE) — 밤을 걷는 흡혈귀 귀족 (연옥 · 딜탱 · 금서)
  // 100% PRO ENGINE v2 (300×400 HD 픽셀 + 픽셀화 가산 블룸 + 노이즈 침식 + 5레이어 입체 구도)
  // 4가지 완전 독립 컨셉 키트 (v1~v4 × 4스킬 = 16종 오리지널 VFX + 자유 프롬프트)
  // * 고정 부정 프롬프트 없음
  // =========================================================================

  const E = window.VFX_ENGINE_V2;
  if (!E) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, easeInOut, hash1 } = E;

  // 공용 픽셀 오브젝트: 날갯짓하는 픽셀 흡혈 박쥐!
  function drawPixelBat(p, cx, cy, scale, flap, colEdge, colMid, colEye, alpha) {
    if (alpha <= 0.02) return;
    const s = Math.max(1, scale);
    const wingY = Math.sin(flap) * 4 * s;
    // 몸통
    p.rect(cx - 2 * s, cy - 2 * s, 4 * s, 4 * s, colEdge, alpha, false, 0.2);
    p.px(cx - s, cy - s, colEye, alpha, true, 0.9);
    p.px(cx + s, cy - s, colEye, alpha, true, 0.9);
    // 좌우 톱니 박쥐 날개 (가변 퍼덕임)
    [-1, 1].forEach((side) => {
      p.line(cx + side * 2 * s, cy, cx + side * 6 * s, cy - 3 * s + wingY, colEdge, alpha, Math.ceil(2.5 * s), false, 0.2);
      p.line(cx + side * 6 * s, cy - 3 * s + wingY, cx + side * 10 * s, cy + wingY * 1.3, colMid, alpha, Math.ceil(2 * s), true, 0.65);
      p.line(cx + side * 3 * s, cy + s, cx + side * 7 * s, cy + wingY * 0.8, colMid, alpha * 0.9, Math.ceil(1.5 * s), true, 0.5);
    });
  }

  // 공용 픽셀 오브젝트: 회전하는 진홍 장미 꽃잎
  function drawRosePetal(p, cx, cy, ang, sz, colDark, colMid, colHi, alpha) {
    if (alpha <= 0.02) return;
    const cos = Math.cos(ang), sin = Math.sin(ang);
    p.rect(cx - sz * 0.5, cy - sz * 0.5, sz, sz, colDark, alpha * 0.8, false, 0.15);
    p.rect(cx - sz * 0.35 + cos * 1, cy - sz * 0.35 + sin * 1, sz * 0.7, sz * 0.7, colMid, alpha, true, 0.55);
    p.px(cx + cos * sz * 0.3, cy + sin * sz * 0.3, colHi, alpha, true, 0.85);
  }

  // 공용: 적 → 리제 흡혈 오라 입자 귀환 (리제 시그니처 메커닉!)
  function drawBloodDrain(p, fromX, fromY, toX, toY, progress, colMid, colHi, colCore, count, sc, alpha) {
    if (progress <= 0 || progress >= 1 || alpha <= 0.02) return;
    const a = Math.sin(progress * Math.PI) * alpha;
    for (let i = 0; i < count; i++) {
      const delay = (i / count) * 0.35;
      const k = easeInOut(clamp01((progress - delay) / 0.65));
      if (k <= 0 || k >= 1) continue;
      const arcOff = (i % 2 === 0 ? 1 : -1) * (18 + hash1(i * 19.3) * 32) * sc * Math.sin(k * Math.PI);
      const x = lerp(fromX, toX, k) + arcOff;
      const y = lerp(fromY, toY, k);
      const px0 = lerp(fromX, toX, Math.max(0, k - 0.08)) + arcOff * 0.85;
      const py0 = lerp(fromY, toY, Math.max(0, k - 0.08));
      p.line(px0, py0, x, y, colMid, a * 0.9, 2 * sc, true, 0.75);
      p.px(x, y, colCore, a, true, 0.95);
    }
    if (progress > 0.55) {
      const hk = clamp01((progress - 0.55) / 0.45);
      p.starFlare(toX, toY, 16 * sc * (1 - hk), 16 * sc * (1 - hk), colHi, colCore, (1 - hk) * alpha, 0.85);
    }
  }

  // =========================================================================
  // 🦇 VERSION 1: 진홍 혈연 & 박쥐 군단 (Crimson Aristocrat — 정통 흡혈 귀족)
  // =========================================================================
  const PAL_V1 = [
    { key: "core",  name: "은발 순백", hex: "#FFF8FA", role: "핫 코어 · 리딩 에지" },
    { key: "rose",  name: "장미 섬광", hex: "#FF85AD", role: "가산 하이라이트 · 달빛" },
    { key: "crimHi", name: "진홍 혈광", hex: "#FF2452", role: "핵심 진홍 에너지 · 리본" },
    { key: "crim",  name: "선혈 진홍", hex: "#C41238", role: "블러드 문 · 박쥐 날개" },
    { key: "wine",  name: "심적 음영", hex: "#5E071D", role: "폭발 외곽 · 그림자" },
    { key: "silver", name: "은백 금속", hex: "#DAD5EB", role: "고딕 장식 · 마법진" },
    { key: "noir",  name: "고딕 칠흑", hex: "#170D1C", role: "박쥐 본체 · 리본" },
    { key: "bg",    name: "진홍 밤하늘", hex: "#0A060E", role: "배경 암전" },
  ];
  const C1 = Object.fromEntries(PAL_V1.map((x) => [x.key, x.hex]));

  const V1_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · PRO v2", slotCls: "basic",
      name: "「진홍 손톱 일섬 & 흡혈」",
      effect: "단일 115%, 준 피해의 30% 흡혈",
      size: 96, frames: 8, duration: 1040,
      intent: "PRO v2 정통 흡혈귀 기본기: 초고속 3줄기 평행 가변 두께 진홍·순백 클로 참격이 적을 찢어 가르고, 1프레임 임팩트 후 붉은 혈액 오라 입자가 리제에게 곡선 흡입되며 3D 원근 흡혈 링 회복!",
      frameDescs: [
        "F1 [예비]: 적 위로 진홍 안광 섬광 & 어두운 혈기 수렴",
        "F2 [3연 클로 일섬!]: 3줄기 나란히 뻗는 가변 두께 진홍·순백 테이퍼 할퀴기!",
        "F3 [임팩트!]: 1프레임 혈광 플래시 + 28개 속도 스트레치 진홍 불티 폭발",
        "F4 [노이즈 침식]: 3줄기 손톱 자국이 2D 노이즈로 붉게 타들어가며 소멸",
        "F5 [혈액 흡입]: 피격 지점에서 12줄기 진홍 혈액 오라가 리제로 곡선 비행",
        "F6 [흡혈 회복]: 리제 발밑 3D 원근 은백·진홍 회복진 + 수직 빛 커튼 상승",
        "F7 [박쥐 여운]: 작은 픽셀 박쥐 3마리가 흩어지며 흡혈 완료",
        "F8 [마무리]: 은은한 장미빛 별가루 남기고 종료",
      ],
      promptEn:
        "High-end 2D pixel art RPG vampire claw attack VFX sprite sheet, 8 horizontal frames (96x96px each), 'Crimson Aristocrat Triple-Claw & Blood Drain': three razor-sharp parallel tapered crescent claw slashes with pure-white leading edges (#FFF8FA) and vivid crimson-rose energy (#FF2452, #FF85AD) eroding via jagged noise into velocity-stretched blood sparks, followed by sinuous glowing crimson lifedrain trails curving back to the caster into a 3D perspective silver-and-crimson heal circle with rising light shafts, modern crisp pixel art with quantized additive bloom on gothic night background (#0A060E)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 흡혈귀 기본공격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '진홍 손톱 일섬 & 흡혈': 3줄기 평행 가변 두께 테이퍼 진홍·순백 클로 참격(#FF2452·#FFF8FA), 노이즈 침식 소멸과 28개 속도 스트레치 혈빛 불티, 피격 지점에서 시전자로 곡선 귀환하는 진홍 흡혈 오라와 3D 원근 은백·진홍 회복 마법진, 픽셀화 가산 블룸, 배경(#0A060E)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · PRO v2", slotCls: "s1",
      name: "「피의 연회 · 혈창 관통」",
      effect: "같은 세로줄 160% + 출혈 1중첩(50%)",
      size: 112, frames: 10, duration: 1460,
      intent: "PRO v2 세로줄 관통기: 적 세로줄(앞줄+보스) 바닥에 2중 3D 원근 진홍 마법진이 개방된 뒤, 2프레임 스피드라인 임팩트와 함께 거대한 은백·진홍 혈액 십자 창이 세로줄 전체를 수직 관통 폭발!",
      frameDescs: [
        "F1 [마법진 전개]: 적 세로줄 2칸 아래에 3D 원근 진홍·은백 마법진 점등",
        "F2 [혈창 압축]: 바닥에서 붉은 수직 빛 커튼과 혈기가 중앙으로 급수렴",
        "F3 [2프레임 임팩트!]: 칠흑+순백·진홍 고대비 스피드라인 관통 히트스톱!!",
        "F4 [거대 혈창 분출]: 바닥에서 천장을 뚫는 초대형 진홍·순백 혈창 2줄기 솟구침",
        "F5 [십자 절단]: 혈창을 가로지르는 X자 진홍 테이퍼 참격 & 유기적 혈염 폭발",
        "F6 [출혈 비산]: 44개 속도 스트레치 진홍 불티와 혈액 스파크 사방 폭발",
        "F7 [3D 리본]: 세로줄을 휘감으며 상승하는 3D 진홍·칠흑 실크 리본",
        "F8 [출혈 각인]: 적 세로줄에 발광 진홍 출혈 인장 점등",
        "F9 [노이즈 승화]: 혈창과 빛 커튼이 2D 노이즈로 뜯겨 나가며 소멸",
        "F10 [여운]: 붉은 안개와 별빛 잔광 남기고 종료",
      ],
      promptEn:
        "High-end 2D pixel art RPG vampire column-pierce VFX sprite sheet, 10 horizontal frames (112x112px each), 'Blood Banquet — Crimson Lance Pierce': dual 3D-perspective gothic crimson-silver floor circles erupting after a 2-frame high-contrast speedline impact into colossal vertical crimson-and-white blood lances (#FF2452, #FFF8FA) piercing an entire vertical column, wrapped by 3D swirling crimson silk ribbons, asymmetrical crimson burst clusters, and 44 velocity-stretched sparks, crisp pixel art with quantized additive bloom on dark background (#0A060E)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 세로줄 관통 VFX 스프라이트 시트, 가로 10프레임(112×112px), '피의 연회 · 혈창 관통': 적 세로줄 3D 원근 진홍·은백 마법진 → 2프레임 스피드라인 임팩트 → 바닥에서 천장을 뚫는 초대형 진홍·순백 혈창 분출, 3D 교차 진홍 리본, 비대칭 혈광 폭발과 44개 속도 스파크, 픽셀화 가산 블룸, 배경(#0A060E)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · PRO v2", slotCls: "s2",
      name: "「박쥐 떼 습격 · 크림슨 스웜」",
      effect: "랜덤 3명 120%, 흡혈 30%",
      size: 112, frames: 10, duration: 1560,
      intent: "PRO v2 박쥐 군단기: 리제 주위에서 20마리의 발광 진홍·칠흑 픽셀 박쥐 떼가 고속 진홍 광선 꼬리를 끌며 적 3곳에 연쇄 급습 폭발 → 각 피격 지점에서 혈액 오라가 리제로 회귀하며 흡혈 회복!",
      frameDescs: [
        "F1 [박쥐 소환]: 리제 망토에서 붉은 안개와 함께 20마리 픽셀 박쥐 떼 비상",
        "F2 [1파 급습!]: 박쥐 군단이 진홍 리본 궤적을 그리며 1번 적 강타 폭발!",
        "F3 [2파 연쇄!]: 회전 급강하하며 2번 적 후열에 진홍·장미 유기적 폭발!",
        "F4 [3파 피니시!]: 3번 적 중앙에 박쥐 떼 총집결 & 강렬한 진홍 십자 섬광!",
        "F5 [혈광 스파크]: 3곳 피격 지점에서 36개 속도 스트레치 불티 & 박쥐 비산",
        "F6 [흡혈 귀환]: 적 3곳에서 리제를 향해 진홍 혈액 오라 줄기가 동시 귀환!",
        "F7 [귀족 회복]: 리제 주위 3D 원근 은백·진홍 회복진 & 나선 리본 상승",
        "F8 [군단 선회]: 박쥐 떼가 전장 상공을 우아하게 선회",
        "F9 [노이즈 소멸]: 진홍 궤적과 안개가 노이즈 침식으로 흩어짐",
        "F10 [여운]: 마지막 박쥐 2마리가 밤하늘로 사라지며 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG vampire bat-swarm VFX sprite sheet, 10 horizontal frames (112x112px each), 'Crimson Bat Swarm & Lifedrain': twenty animated gothic black-and-crimson pixel bats (#170D1C, #FF2452) with glowing rose eyes erupting in curved glowing ribbon trails to ambush three staggered enemy targets with asymmetrical crimson-rose bursts and sparks, followed by glowing blood streams curving back to heal the caster inside a 3D silver-crimson circle, crisp luminous pixel art with quantized bloom on dark night background (#0A060E)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 박쥐 떼 VFX 스프라이트 시트, 가로 10프레임(112×112px), '박쥐 떼 습격 · 크림슨 스웜': 20마리 칠흑·진홍 픽셀 박쥐 군단(#170D1C·#FF2452)이 진홍 광선 리본 궤적을 그리며 3곳에 연쇄 돌진·비대칭 폭발, 피격 지점에서 시전자로 귀환하는 흡혈 오라와 3D 은백·진홍 회복진, 픽셀화 가산 블룸, 배경(#0A060E)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v1 블러드 문", slotCls: "ult",
      name: "「진홍의 밤 · 블러드 문 대연회」",
      effect: "적 전체 230%, 흡혈 30%(초과 회복 보호막 20%)",
      size: 128, frames: 12, duration: 3500,
      intent: "PRO v2 5레이어 풀스택 정통 흡혈귀 궁극기: ① 밤하늘 거대 진홍 블러드 문 개방 + 바닥 3D 원근 고딕 장미 마법진 & 72줄기 진홍·은백 수직 빛 커튼 → ② 2프레임 고대비 스피드라인 임팩트 → ③ 화면 전체 폭으로 펼쳐지는 6겹 테이퍼 진홍·칠흑 거대 박쥐 대날개 아크 + 4줄기 3D 교차 진홍 실크 리본 + 24마리 박쥐 군단 & 80개 혈빛 불티 + 적 전체 흡혈 & 리제 은백·진홍 보호막!",
      frameDescs: [
        "F1 [블러드 문]: 심야 밤하늘 상단에 거대한 진홍 보름달(Blood Moon) 출현",
        "F2 [고딕 마법진]: 바닥에 3D 원근 은백·진홍 고딕 마법진 & 72 수직 혈광 커튼 상승",
        "F3 [혈기 압축]: 전장 에너지와 박쥐 떼가 블러드 문 중심으로 고속 흡입",
        "F4 [2프레임 임팩트!]: 칠흑+순백·진홍 28가닥 방사형 스피드라인 히트스톱!!",
        "F5 [박쥐 대날개!]: 화면 좌우 끝까지 6겹 테이퍼 진홍·칠흑 거대 박쥐 날개 아크 폭발!",
        "F6 [5레이어 절정]: 블러드 문 · 6겹 대날개 · 72 수직 커튼 · 4줄기 3D 진홍 실크 리본!",
        "F7 [박쥐 대군단]: 24마리 발광 박쥐 떼와 80개 속도 스트레치 혈빛 불티 전장 압도!",
        "F8 [대흡혈 개시]: 적 6칸 전체에서 초대형 진홍 혈액 오라가 리제로 일제 흡입!",
        "F9 [초과 보호막]: 리제 주위에 찬란한 은백·진홍 3D 2중 귀족 보호막 결계 완성!",
        "F10 [2차 월광]: 블러드 문 중심에서 눈부신 장미·순백 십자 광휘 2차 폭발",
        "F11 [노이즈 침식]: 거대 박쥐 날개와 3D 리본이 2D 노이즈로 불타며 승화",
        "F12 [여운]: 붉은 달빛과 작은 박쥐 3마리만 남기고 고혹적으로 마무리",
      ],
      promptEn:
        "Masterpiece 2D pixel art RPG vampire ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Crimson Night — Blood Moon Grand Banquet': 5-layer depth composition featuring (1) a colossal glowing Blood Moon (#C41238, #FF2452) overhead and a 3D-perspective silver-and-crimson gothic magic circle on the ground plane with 16 floor spikes, (2) a 72-shaft vertical crimson-and-silver rising pixel light curtain, (3) a 2-frame high-contrast speedline impact flash unfolding colossal 6-layered tapered crimson-and-black bat-wing arcs spanning the full screen width, (4) four 3D z-sorted helical crimson silk ribbons wrapping center, and (5) 24 pixel bats, 80 velocity-stretched rose sparks, and swirling crimson lifedrain streams forming a radiant silver-crimson barrier shield, ultra-crisp pixel art with quantized additive bloom on dark night background (#0A060E)",
      promptKo:
        "최상급 2D 픽셀 아트 RPG 흡혈귀 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '진홍의 밤 · 블러드 문 대연회': 5레이어 입체 구성 — ① 상단 거대 진홍 블러드 문(#C41238·#FF2452) & 바닥 3D 원근 은백·진홍 고딕 마법진, ② 72줄기 수직 혈광·은백 빛 커튼, ③ 2프레임 스피드라인 임팩트 후 화면 전체 폭으로 펼쳐지는 6겹 테이퍼 진홍·칠흑 거대 박쥐 대날개 아크, ④ 앞/뒤 입체 4줄기 3D 교차 진홍 실크 리본, ⑤ 24마리 박쥐 군단·80개 속도 불티·적 전체 흡혈 및 은백·진홍 보호막, 픽셀화 가산 블룸, 배경(#0A060E)",
    },
  };

  function renderV1Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = solo ? W * 0.28 : W * 0.50;
    const sy = solo ? H * 0.78 : H * 0.68;
    const tx = solo ? W * 0.60 : W * 0.50;
    const ty = solo ? H * 0.38 : H * 0.35;

    // 1. 0.08~0.65: 3줄기 평행 가변 두께 진홍·순백 클로 참격!
    if (t >= 0.08 && t < 0.68) {
      const sweep = easeOutQuint(clamp01((t - 0.08) / 0.09));
      const dissolve = t < 0.22 ? 0 : easeIn(clamp01((t - 0.22) / 0.44));
      if (t >= 0.13 && t < 0.18) p.starFlare(tx, ty, 52 * sc, 24 * sc, C1.crimHi, C1.core, 1, 0.95);
      [-14, 0, 14].forEach((off, idx) => {
        p.taperedArcSlash({
          cx: tx + off * sc, cy: ty + off * 0.7 * sc,
          rx: (solo ? 36 : 56) * sc, ry: (solo ? 26 : 42) * sc,
          a0: -Math.PI * 0.92, a1: Math.PI * 0.16,
          maxThick: (idx === 1 ? (solo ? 13 : 18) : (solo ? 8 : 11)) * sc,
          sweep: easeOutQuint(clamp01((t - 0.08 - idx * 0.018) / 0.09)),
          dissolve,
          colDark: C1.wine, colMid: C1.crimHi, colHi: C1.rose, colCore: C1.core,
          seed: 10 + idx * 7, alpha: 1,
        });
      });
    }
    // 2. 0.14~0.72: 28개 속도 스파크 + 박쥐 3마리
    if (t >= 0.14 && t < 0.75) {
      const pk = clamp01((t - 0.14) / 0.60);
      p.stretchedSparks({ cx: tx, cy: ty, progress: pk, count: solo ? 18 : 28, minSpd: 35 * sc, maxSpd: 140 * sc, gravity: 40 * sc, drag: 3.1, colA: C1.crimHi, colB: C1.rose, colCore: C1.core, seed: 11, alpha: 1 });
      for (let i = 0; i < 3; i++) {
        const a = -0.8 + i * 1.1;
        const d = (14 + easeOut(pk) * 52) * sc;
        drawPixelBat(p, tx + Math.cos(a) * d, ty + Math.sin(a) * d, 1.1 * sc, t * 22 + i, C1.noir, C1.crimHi, C1.core, 1 - pk);
      }
    }
    // 3. 0.36~0.98: 흡혈 오라 귀환 + 리제 3D 원근 회복진!
    if (t >= 0.36) {
      const dk = clamp01((t - 0.36) / 0.56);
      drawBloodDrain(p, tx, ty, sx, sy, dk, C1.crimHi, C1.rose, C1.core, 10, sc, 1);
      if (t >= 0.54) {
        const rk = easeOut(clamp01((t - 0.54) / 0.22));
        const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
        p.perspectiveGroundArena({ cx: sx, cy: sy + 12 * sc, rx: (solo ? 26 : 36) * sc * rk, persp: 0.28, t: t * 2, colOuter: C1.crim, colMid: C1.rose, colHi: C1.silver, colCore: C1.core, curtainH: 26 * sc * rk, curtainCount: 18, spikes: 8, alpha: fade });
      }
    }
    p.flushBloom(0.78);
  }

  function renderV1Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5;
    const yFront = solo ? H * 0.68 : H * 0.36;
    const yBack = solo ? H * 0.34 : H * 0.17;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
    const dissolve = t < 0.72 ? 0 : easeIn(clamp01((t - 0.72) / 0.26));

    // 1. 0.00~0.20: 세로줄 바닥 원근 마법진 2개 전개
    const mk = easeOutQuint(clamp01(t / 0.18));
    [yFront, yBack].forEach((gy, idx) => {
      p.perspectiveGroundArena({ cx, cy: gy + 10 * sc, rx: (solo ? 40 : 48) * sc * mk, persp: 0.28, t: t * (idx ? -2 : 2), colOuter: C1.crim, colMid: C1.crimHi, colHi: C1.silver, colCore: C1.core, curtainH: (t >= 0.24 ? 64 : 24) * sc * fade, curtainCount: 24, spikes: 10, alpha: fade });
    });

    // 2. 0.18~0.235: 2프레임 고대비 스피드라인 임팩트!
    if (t >= 0.18 && t < 0.235) {
      p.impactFrame(cx, (yFront + yBack) * 0.5, t < 0.208 ? 0 : 1, C1.crimHi, C1.core, 0.94);
      p.flushBloom(0.95);
      return;
    }

    // 3. 0.23~0.96: 세로줄 전체를 뚫는 초대형 진홍·순백 혈창 + X자 테이퍼 참격 + 3D 리본!
    if (t >= 0.23) {
      const lk = easeOutQuint(clamp01((t - 0.23) / 0.12));
      const lanceTop = Math.max(0, yBack - 60 * sc);
      const lanceBot = yFront + 16 * sc;
      const h = (lanceBot - lanceTop) * lk;
      const bw = (solo ? 18 : 26) * sc * (1 - dissolve * 0.7);
      p.rect(cx - bw * 0.65, lanceBot - h, bw * 1.3, h, C1.wine, 0.6 * fade, false, 0.2);
      p.rect(cx - bw * 0.45, lanceBot - h, bw * 0.9, h, C1.crimHi, 0.88 * fade, true, 0.8);
      p.rect(cx - bw * 0.16, lanceBot - h, Math.max(2, bw * 0.32), h, C1.core, fade, true, 0.95);

      // 교차 X자 테이퍼 참격
      const midY = (yFront + yBack) * 0.5;
      p.taperedArcSlash({ cx, cy: midY, rx: (solo ? 42 : 66) * sc, ry: (solo ? 22 : 34) * sc, a0: -Math.PI * 0.9, a1: Math.PI * 0.15, maxThick: 18 * sc, sweep: lk, dissolve, colDark: C1.wine, colMid: C1.crimHi, colHi: C1.rose, colCore: C1.core, seed: 3, alpha: fade });
      p.taperedArcSlash({ cx, cy: midY, rx: (solo ? 42 : 66) * sc, ry: (solo ? 22 : 34) * sc, a0: Math.PI * 0.85, a1: -Math.PI * 0.2, maxThick: 16 * sc, sweep: lk, dissolve, colDark: C1.wine, colMid: C1.crim, colHi: C1.silver, colCore: C1.core, seed: 9, alpha: fade });

      // 3D 나선 실크 리본 + 44 속도 스파크
      p.helicalRibbon3D({ cx, baseY: lanceBot, rx: (solo ? 30 : 44) * sc, height: h, turns: 2.0, phase: t * 8, maxW: 3.5 * sc, frontPass: true, colMid: C1.crim, colHi: C1.crimHi, colCore: C1.core, alpha: fade });
      p.organicBurst({ cx, cy: yFront, progress: clamp01((t - 0.23) / 0.48), scale: (solo ? 28 : 42) * sc, clusters: 12, colSmoke: C1.noir, colDark: C1.wine, colMid: C1.crimHi, colHi: C1.rose, colCore: C1.core, seed: 17, alpha: fade });
      p.stretchedSparks({ cx, cy: midY, progress: clamp01((t - 0.23) / 0.65), count: solo ? 24 : 44, minSpd: 40 * sc, maxSpd: 165 * sc, gravity: 45 * sc, drag: 2.7, colA: C1.crimHi, colB: C1.rose, colCore: C1.core, seed: 29, alpha: fade });
    }
    p.flushBloom(0.85);
  }

  function renderV1Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = W * 0.50, sy = solo ? H * 0.84 : H * 0.68;
    const fade = t < 0.86 ? 1 : 1 - (t - 0.86) / 0.14;
    const targets = solo
      ? [{ x: W * 0.25, y: H * 0.34, at: 0.24 }, { x: W * 0.76, y: H * 0.28, at: 0.38 }, { x: W * 0.50, y: H * 0.44, at: 0.52 }]
      : [{ x: W * 0.21, y: H * 0.35, at: 0.24 }, { x: W * 0.79, y: H * 0.16, at: 0.38 }, { x: W * 0.50, y: H * 0.35, at: 0.52 }];

    // 20마리 픽셀 박쥐 군단 3타겟 연쇄 급습!
    targets.forEach((tg, ti) => {
      const launch = tg.at - 0.20;
      const batsPer = solo ? 5 : 7;
      for (let b = 0; b < batsPer; b++) {
        const delay = (b / batsPer) * 0.08;
        const bk = clamp01((t - launch - delay) / 0.22);
        if (bk > 0 && bk < 1.3) {
          const u = Math.min(1, bk);
          const curve = (b % 2 === 0 ? 1 : -1) * (22 + b * 7) * sc * Math.sin(u * Math.PI);
          const bx = lerp(sx, tg.x, u) + curve;
          const by = lerp(sy, tg.y, u) - Math.sin(u * Math.PI) * 18 * sc;
          const px0 = lerp(sx, tg.x, Math.max(0, u - 0.12)) + curve * 0.8;
          const py0 = lerp(sy, tg.y, Math.max(0, u - 0.12)) - Math.sin(Math.max(0, u - 0.12) * Math.PI) * 18 * sc;
          p.line(px0, py0, bx, by, C1.crimHi, 0.75 * fade, 2 * sc, true, 0.65);
          drawPixelBat(p, bx, by, (1.1 + (b % 2) * 0.3) * sc, t * 26 + b * 2, C1.noir, C1.crimHi, C1.core, fade);
        }
      }
      if (t >= tg.at) {
        const pk = clamp01((t - tg.at) / 0.34);
        p.organicBurst({ cx: tg.x, cy: tg.y, progress: pk, scale: (solo ? 24 : 36) * sc, clusters: 10, colSmoke: C1.noir, colDark: C1.wine, colMid: C1.crimHi, colHi: C1.rose, colCore: C1.core, seed: 30 + ti * 13, alpha: fade });
        p.stretchedSparks({ cx: tg.x, cy: tg.y, progress: pk, count: solo ? 12 : 18, minSpd: 32 * sc, maxSpd: 120 * sc, gravity: 38 * sc, drag: 3.0, colA: C1.crimHi, colB: C1.rose, colCore: C1.core, seed: 50 + ti * 7, alpha: fade });
      }
      // 3곳 → 리제 동시 흡혈 귀환!
      if (t >= tg.at + 0.14) {
        drawBloodDrain(p, tg.x, tg.y, sx, sy, clamp01((t - tg.at - 0.14) / 0.36), C1.crimHi, C1.rose, C1.core, 6, sc, fade);
      }
    });
    if (t >= 0.62) {
      const rk = easeOut(clamp01((t - 0.62) / 0.20));
      p.perspectiveGroundArena({ cx: sx, cy: sy + 12 * sc, rx: (solo ? 28 : 40) * sc * rk, persp: 0.28, t: t * 2, colOuter: C1.crim, colMid: C1.rose, colHi: C1.silver, colCore: C1.core, curtainH: 30 * sc * rk, curtainCount: 20, spikes: 8, alpha: fade });
    }
    p.flushBloom(0.84);
  }

  function renderV1Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5;
    const moonY = solo ? H * 0.34 : H * 0.26;
    const floorY = solo ? H * 0.82 : H * 0.74;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
    const dissolve = t < 0.82 ? 0 : easeIn(clamp01((t - 0.82) / 0.18));

    p.rect(0, 0, W, H, C1.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.54 : 0.86), false, 0);

    // 1. 상단 거대 블러드 문 + 바닥 3D 원근 고딕 마법진 + 72 수직 혈광 커튼
    const inK = easeOutQuint(clamp01(t / 0.22));
    const moonR = (solo ? 36 : 56) * sc * inK;
    p.disc(cx, moonY, moonR + 4 * sc, C1.wine, 0.75 * fade, true, 0.6);
    p.disc(cx, moonY, moonR, C1.crim, 0.92 * fade, false, 0.55);
    p.disc(cx - moonR * 0.15, moonY - moonR * 0.15, moonR * 0.68, C1.crimHi, 0.72 * fade, true, 0.75);
    p.disc(cx - moonR * 0.25, moonY - moonR * 0.25, moonR * 0.28, C1.rose, 0.75 * fade, true, 0.9);

    p.perspectiveGroundArena({
      cx, cy: floorY, rx: (solo ? W * 0.44 : W * 0.47) * inK, persp: 0.27, t: t * 1.4,
      colOuter: C1.crim, colMid: C1.crimHi, colHi: C1.silver, colCore: C1.core,
      curtainH: (solo ? 66 : 132) * sc * easeOut(clamp01(t / 0.34)) * fade,
      curtainCount: solo ? 36 : 72, spikes: 16, alpha: fade,
    });

    if (t < 0.25) {
      const k = easeIn(clamp01(t / 0.24));
      for (let i = 0; i < (solo ? 24 : 46); i++) {
        const a = (i / 46) * Math.PI * 2;
        const d = (140 * sc) * (1 - k);
        p.line(cx + Math.cos(a) * (d + 12 * sc), moonY + Math.sin(a) * (d + 12 * sc), cx + Math.cos(a) * d, moonY + Math.sin(a) * d, i % 2 ? C1.crimHi : C1.rose, 0.85, 1, true, 0.75);
      }
      p.starFlare(cx, moonY, (18 + k * 34) * sc, (18 + k * 34) * sc, C1.rose, C1.core, 1, 0.95);
      p.flushBloom(0.88);
      return;
    }

    // 2. 0.25~0.315: 2프레임 칠흑+순백·진홍 스피드라인 임팩트!!
    if (t >= 0.25 && t < 0.315) {
      p.impactFrame(cx, moonY + 24 * sc, t < 0.282 ? 0 : 1, C1.crimHi, C1.core, 1.0);
      p.flushBloom(1.0);
      return;
    }

    // 3. 0.31~1.00: 5레이어 풀스택 — 6겹 테이퍼 박쥐 대날개 + 4줄기 3D 진홍 실크 리본 + 24 박쥐 + 80 스파크!
    const ck = clamp01((t - 0.31) / 0.69);
    const open = easeOutQuint(clamp01((t - 0.31) / 0.16));
    const wingY = solo ? H * 0.48 : H * 0.42;

    // Back 3D Ribbons
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({ cx, baseY: floorY, rx: (solo ? 42 : 76 + r * 14) * sc * open, height: (solo ? 94 : 172) * sc * open, turns: 1.6, phase: t * (4.4 + r * 0.7) + r * 1.55, maxW: 3.5 * sc, frontPass: false, colMid: C1.wine, colHi: C1.crimHi, colCore: C1.core, alpha: fade * 0.9 });
    }
    // 6겹 테이퍼 진홍·칠흑 박쥐 대날개 아크!
    [-1, 1].forEach((side) => {
      [
        { rx: 128, ry: 74, dy: -16, th: 24, a0: -0.15, a1: -1.20, cD: C1.noir, cM: C1.crim,   cH: C1.crimHi, cC: C1.core },
        { rx: 112, ry: 58, dy:  -2, th: 20, a0: -0.05, a1: -0.98, cD: C1.wine, cM: C1.crimHi, cH: C1.rose,   cC: C1.core },
        { rx:  92, ry: 44, dy:  14, th: 15, a0:  0.08, a1: -0.78, cD: C1.noir, cM: C1.wine,   cH: C1.silver, cC: C1.core },
      ].forEach((L, idx) => {
        p.taperedArcSlash({
          cx: cx + side * 6 * sc, cy: wingY + L.dy * sc,
          rx: L.rx * sc * (solo ? 0.80 : 1.0) * open, ry: L.ry * sc * (solo ? 0.80 : 1.0) * open,
          a0: side > 0 ? L.a0 : Math.PI - L.a0, a1: side > 0 ? L.a1 : Math.PI - L.a1,
          maxThick: L.th * sc * (solo ? 0.78 : 1.0), sweep: open, dissolve,
          colDark: L.cD, colMid: L.cM, colHi: L.cH, colCore: L.cC,
          seed: 70 + idx * 9 + (side > 0 ? 1 : 2), alpha: fade,
        });
      });
    });
    // Front 3D Ribbons
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({ cx, baseY: floorY, rx: (solo ? 42 : 76 + r * 14) * sc * open, height: (solo ? 94 : 172) * sc * open, turns: 1.6, phase: t * (4.4 + r * 0.7) + r * 1.55, maxW: 4 * sc, frontPass: true, colMid: C1.crimHi, colHi: r % 2 ? C1.rose : C1.silver, colCore: C1.core, alpha: fade });
    }
    // 24마리 박쥐 군단 + 80 스파크
    p.stretchedSparks({ cx, cy: wingY, progress: clamp01(ck * 1.2), count: solo ? 40 : 80, minSpd: 48 * sc, maxSpd: 210 * sc, gravity: 28 * sc, drag: 2.3, colA: C1.crimHi, colB: C1.rose, colCore: C1.core, seed: 88, alpha: fade });
    for (let i = 0; i < (solo ? 12 : 24); i++) {
      const bx = (((i * 37 + 7) % 94 + 3) / 100 + ck * 0.3 * (i % 2 ? 1 : -1) + 1) % 1 * W;
      const by = (((i * 29 + 11) % 86 + 7) / 100 - ck * 0.35 + 1) % 1 * H;
      drawPixelBat(p, bx, by, (0.9 + (i % 3) * 0.25) * sc, t * 24 + i, C1.noir, C1.crimHi, C1.core, fade * 0.92);
    }
    // 적 전체 흡혈 귀환 + 리제 초과 보호막
    if (!solo && t >= 0.54) {
      const dk = clamp01((t - 0.54) / 0.38);
      [[W * 0.21, H * 0.26], [W * 0.50, H * 0.20], [W * 0.79, H * 0.26]].forEach(([ex, ey]) => {
        drawBloodDrain(p, ex, ey, cx, H * 0.68, dk, C1.crimHi, C1.rose, C1.core, 5, sc, fade);
      });
    }
    p.flushBloom(0.92);
  }

  // =========================================================================
  // 🍷 VERSION 2: 루비 와인잔 & 진홍 장미 (Crimson Chalice & Thorns)
  // =========================================================================
  const PAL_V2 = [
    { key: "core",  name: "백열 로즈", hex: "#FFF5F8", role: "코어 섬광 · 크리스탈" },
    { key: "gold",  name: "귀족 황금", hex: "#FFD266", role: "가시 덩굴 금장 · 별빛" },
    { key: "pink",  name: "장미 꽃잎", hex: "#FF75A0", role: "만개 장미 · 꽃잎" },
    { key: "ruby",  name: "루비 와인", hex: "#E81C4F", role: "와인 채찍 · 대장미" },
    { key: "wine",  name: "암적 와인", hex: "#780B2A", role: "깊은 꽃잎 · 그림자" },
    { key: "thorn", name: "가시 자흑", hex: "#2A1026", role: "가시덩굴 외곽" },
    { key: "bg",    name: "만찬 밤안개", hex: "#0B0610", role: "배경 암전" },
  ];
  const C2 = Object.fromEntries(PAL_V2.map((x) => [x.key, x.hex]));

  const V2_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · PRO v2", slotCls: "basic",
      name: "「루비 와인 채찍 · 진홍 리본」",
      effect: "단일 115%, 준 피해의 30% 흡혈",
      size: 96, frames: 8, duration: 1020,
      intent: "PRO v2 우아한 만찬 기본기: 와인잔에서 뻗어 나온 루비 와인·황금 테이퍼 채찍 아크가 S자로 적을 휘감아 베며 장미 꽃잎 12장 폭발 비산 & 루비 흡혈 귀환!",
      frameDescs: [
        "F1: 리제 앞에서 루비 와인 빛줄기가 우아한 곡선으로 응축",
        "F2: S자 가변 두께 테이퍼 루비 와인 채찍이 적을 고속 절단!",
        "F3: 1프레임 루비·황금 십자 섬광 + 12장 진홍 장미 꽃잎 비산",
        "F4: 와인 채찍이 2D 노이즈 침식으로 붉은 물방울이 되어 분해",
        "F5: 28개 속도 스트레치 루비·황금 스파크 사방 확산",
        "F6: 적에서 리제로 루비 와인 흡혈 오라 회귀",
        "F7: 리제 발밑 3D 원근 장미·황금 회복 마법진 전개",
        "F8: 장미 꽃잎 2장이 나풀거리며 우아하게 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG vampire wine-whip VFX sprite sheet, 8 horizontal frames (96x96px each), 'Ruby Wine Ribbon Whip': sweeping S-curved tapered ruby-wine (#E81C4F) and royal-gold (#FFD266) liquid ribbon lash with incandescent white leading edge dissolving via noise into sparkling wine droplets and 12 drifting crimson rose petals (#FF75A0), returning as a glowing ruby drain stream into a 3D perspective rose-gold heal ring, crisp pixel art with quantized additive bloom on dark background (#0B0610)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 루비 와인 채찍 VFX 스프라이트 시트, 가로 8프레임(96×96px), '루비 와인 채찍 · 진홍 리본': S자 가변 두께 테이퍼 루비 와인(#E81C4F)·황금(#FFD266) 리본 참격, 노이즈 침식 소멸과 12장 진홍 장미 꽃잎(#FF75A0) 비산, 루비 흡혈 귀환과 3D 원근 장미·황금 회복진, 픽셀화 가산 블룸, 배경(#0B0610)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · PRO v2", slotCls: "s1",
      name: "「만찬의 가시덩굴 · 블러드 로즈」",
      effect: "적 앞줄 155% + 출혈 2중첩(55%)",
      size: 112, frames: 10, duration: 1480,
      intent: "PRO v2 가시덩굴 광역기: 적 앞줄 3칸에 3D 원근 가시 마법진 개방 → 2프레임 임팩트와 함께 진홍·황금 가시덩굴 테이퍼 아크와 수직 장미 빛 커튼 48줄기 폭발 + 24장 꽃잎 비산!",
      frameDescs: [
        "F1: 적 앞줄 전체 바닥에 3D 원근 진홍·황금 가시 마법진 전개",
        "F2: 바닥에서 붉은 가시덩굴 기운이 수직으로 급속 충전",
        "F3: 2프레임 고대비 스피드라인 임팩트! 앞줄 전체 가시 폭발!",
        "F4: 3줄기 거대 진홍·황금 가시덩굴 테이퍼 아크가 앞줄을 휩쓸음",
        "F5: 48줄기 루비·황금 수직 빛 커튼과 비대칭 장미 폭발 클러스터",
        "F6: 24장의 진홍 장미 꽃잎과 40개 속도 스파크 전장 비산",
        "F7: 적 앞줄 3칸에 황금·루비 출혈 장미 인장 각인",
        "F8: 가시 덩굴이 2D 노이즈 침식으로 타들어가며 분해",
        "F9: 꽃잎이 우아하게 흩날리며 잔광 유지",
        "F10: 황금 별가루 몇 점 남기고 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG crimson-thorn VFX sprite sheet, 10 horizontal frames (112x112px each), 'Blood Rose Thorn Eruption': 3D perspective crimson-and-gold thorny floor circle across the enemy frontline detonating after a 2-frame impact flash into sweeping tapered crimson-gold thorn arcs (#E81C4F, #FFD266), a 48-shaft vertical ruby light curtain, asymmetrical rose-flame bursts, and 24 tumbling rose petals with 40 stretched sparks, crisp luminous pixel art with quantized bloom on dark background (#0B0610)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 진홍 가시덩굴 VFX 스프라이트 시트, 가로 10프레임(112×112px), '만찬의 가시덩굴 · 블러드 로즈': 적 앞줄 3D 원근 가시 마법진 → 2프레임 임팩트 → 거대 진홍·황금 테이퍼 가시 아크(#E81C4F·#FFD266), 48줄기 루비 수직 빛 커튼, 비대칭 장미 폭발과 24장 꽃잎·40 스파크, 픽셀화 가산 블룸, 배경(#0B0610)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · PRO v2", slotCls: "s2",
      name: "「크리스탈 와인잔 대파쇄」",
      effect: "적 전체 135%, 흡혈 35%",
      size: 112, frames: 10, duration: 1520,
      intent: "PRO v2 독창적 와인잔 파쇄기: 전장 중앙 공중에 거대한 빛나는 픽셀 크리스탈 와인잔이 출현해 루비 와인이 넘쳐흐르다 → 2프레임 임팩트와 함께 산산조각 대파쇄! 40개 루비 유리 파편과 와인 충격파가 적 전체를 베고 흡혈!",
      frameDescs: [
        "F1: 전장 중앙 공중에 발광 순백·루비 거대 크리스탈 와인잔 출현",
        "F2: 잔 속 루비 와인이 소용돌이치며 순백 균열선이 유리잔을 가름",
        "F3: 쨍그랑!! 2프레임 고대비 스피드라인 대파쇄 임팩트!!",
        "F4: 와인잔이 40개의 빛나는 순백·루비 크리스탈 파편으로 폭발 비산!",
        "F5: 거대한 루비 와인 테이퍼 충격 아크가 적 전체 진형을 휩쓸음",
        "F6: 48개 속도 스트레치 유리 불티와 루비 물방울 사방 폭발",
        "F7: 적 전체에서 리제로 찬란한 루비 흡혈 오라 동시 귀환!",
        "F8: 리제 주위 3D 원근 황금·루비 회복진 & 나선 리본 상승",
        "F9: 크리스탈 파편과 와인 잔광이 노이즈 침식으로 분해",
        "F10: 반짝이는 유리 가루 몇 점 남기고 우아하게 종료",
      ],
      promptEn:
        "High-end 2D pixel art RPG vampire goblet-shatter VFX sprite sheet, 10 horizontal frames (112x112px each), 'Shattered Ruby Crystal Goblet': glowing giant crystal wine goblet brimming with luminous ruby wine (#E81C4F, #FFF5F8) suspended center stage, spiderweb white cracks snapping into a 2-frame high-contrast shatter flash, bursting into 40 spinning crystal glass shards, sweeping tapered ruby-wine shock arcs, and 48 velocity-stretched gem sparks feeding back into a 3D healing circle, crisp pixel art with quantized bloom on dark background (#0B0610)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 와인잔 파쇄 VFX 스프라이트 시트, 가로 10프레임(112×112px), '크리스탈 와인잔 대파쇄': 중앙 공중에 거대한 발광 크리스탈 와인잔(#FFF5F8·#E81C4F) 출현 → 순백 균열 → 2프레임 스피드라인 대파쇄 임팩트 → 40개 크리스탈 파편 폭발, 루비 와인 테이퍼 충격 아크, 48 스파크와 흡혈 귀환, 픽셀화 가산 블룸, 배경(#0B0610)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v2 진홍 대장미", slotCls: "ult",
      name: "「연옥의 만찬 · 진홍 대장미 개화」",
      effect: "적 전체 235% + 출혈 폭발 + 흡혈 보호막",
      size: 128, frames: 12, duration: 3500,
      intent: "PRO v2 5레이어 풀스택 대장미 궁극기: ① 3D 원근 황금·루비 장미 마법진 & 72줄기 수직 빛 커튼 + 입자 흡입 → ② 2프레임 고대비 임팩트 → ③ 중앙에 만개하는 초대형 다층 진홍 픽셀 대장미(12겹 테이퍼 꽃잎 아크!) + 4줄기 3D 교차 황금·진홍 가시 리본 + 48장 장미 꽃잎 폭풍 & 80개 루비·황금 불티!",
      frameDescs: [
        "F1 [만찬 개막]: 심야 안개 속 3D 원근 황금·루비 마법진 전개",
        "F2 [수직 커튼]: 72줄기 루비·황금 수직 빛 커튼 상승 & 중앙 입자 흡입",
        "F3 [꽃봉오리]: 중앙에 빛나는 진홍·순백 장미 봉오리 응축",
        "F4 [2프레임 임팩트!]: 칠흑+순백·루비 28가닥 방사형 스피드라인 히트스톱!!",
        "F5 [대장미 만개!]: 12겹 가변 두께 테이퍼 진홍·장미 꽃잎 아크가 화면 가득 만개!",
        "F6 [5레이어 절정]: 초대형 대장미 · 72 수직 빛 커튼 · 4줄기 3D 황금·루비 가시 리본!",
        "F7 [48 꽃잎 폭풍]: 48장의 회전 진홍 꽃잎과 80개 속도 스트레치 황금·루비 불티 폭발!",
        "F8 [만찬 흡혈]: 적 전체에서 리제로 황금·루비 흡혈 오라 대귀환",
        "F9 [루비 보호막]: 리제 주위 3D 2중 황금·루비 귀족 보호막 완성",
        "F10 [2차 성광]: 대장미 심장부에서 눈부신 순백·황금 십자 광휘 펄스",
        "F11 [노이즈 침식]: 대장미 꽃잎과 3D 리본이 2D 노이즈로 타들어가며 승화",
        "F12 [여운]: 장미 꽃잎 몇 장이 고요히 떨어지며 고혹적으로 마무리",
      ],
      promptEn:
        "Masterpiece 2D pixel art RPG crimson-rose ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Purgatory Banquet — Grand Crimson Rose Bloom': 5-layer depth composition featuring (1) a 3D-perspective golden-ruby magic circle on the ground with 16 impact spikes, (2) a 72-shaft vertical ruby-and-gold rising light curtain, (3) a 2-frame high-contrast speedline impact flash blooming a colossal multi-layered glowing crimson pixel rose made of 12 tapered swirling petal arcs (#E81C4F, #FF75A0, #FFF5F8), (4) four 3D z-sorted helical gold-and-ruby thorn ribbons, and (5) a whirlwind of 48 tumbling crimson rose petals and 80 velocity-stretched golden sparks, ultra-crisp pixel art with quantized additive bloom on dark background (#0B0610)",
      promptKo:
        "최상급 2D 픽셀 아트 RPG 진홍 대장미 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '연옥의 만찬 · 진홍 대장미 개화': 5레이어 입체 구성 — ① 바닥 3D 원근 황금·루비 마법진, ② 72줄기 수직 루비·황금 빛 커튼, ③ 2프레임 스피드라인 임팩트 후 12겹 테이퍼 꽃잎 아크로 화면 가득 만개하는 초대형 진홍 픽셀 대장미(#E81C4F·#FF75A0·#FFF5F8), ④ 4줄기 3D 교차 황금·루비 가시 리본, ⑤ 48장 장미 꽃잎 폭풍과 80개 속도 스파크, 픽셀화 가산 블룸, 배경(#0B0610)",
    },
  };

  function renderV2Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = solo ? W * 0.28 : W * 0.50, sy = solo ? H * 0.78 : H * 0.68;
    const tx = solo ? W * 0.60 : W * 0.50, ty = solo ? H * 0.38 : H * 0.35;

    if (t >= 0.08 && t < 0.68) {
      const sweep = easeOutQuint(clamp01((t - 0.08) / 0.10));
      const dissolve = t < 0.22 ? 0 : easeIn(clamp01((t - 0.22) / 0.44));
      if (t >= 0.14 && t < 0.19) p.starFlare(tx, ty, 52 * sc, 26 * sc, C2.ruby, C2.core, 1, 0.95);
      p.taperedArcSlash({ cx: tx, cy: ty + 6 * sc, rx: (solo ? 42 : 66) * sc, ry: (solo ? 26 : 42) * sc, a0: -Math.PI * 0.95, a1: Math.PI * 0.28, maxThick: (solo ? 15 : 22) * sc, sweep, dissolve, colDark: C2.wine, colMid: C2.ruby, colHi: C2.gold, colCore: C2.core, seed: 12, alpha: 1 });
      p.taperedArcSlash({ cx: tx, cy: ty - 4 * sc, rx: (solo ? 30 : 48) * sc, ry: (solo ? 20 : 32) * sc, a0: Math.PI * 0.85, a1: -Math.PI * 0.22, maxThick: (solo ? 9 : 13) * sc, sweep, dissolve: clamp01(dissolve * 1.1), colDark: C2.thorn, colMid: C2.pink, colHi: C2.core, colCore: C2.core, seed: 22, alpha: 0.92 });
    }
    if (t >= 0.14 && t < 0.78) {
      const pk = clamp01((t - 0.14) / 0.62);
      p.stretchedSparks({ cx: tx, cy: ty, progress: pk, count: solo ? 18 : 28, minSpd: 35 * sc, maxSpd: 145 * sc, gravity: 42 * sc, drag: 3.0, colA: C2.gold, colB: C2.ruby, colCore: C2.core, seed: 31, alpha: 1 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.2;
        const d = (12 + easeOut(pk) * 62) * sc;
        drawRosePetal(p, tx + Math.cos(a) * d, ty + Math.sin(a) * d * 0.8 + pk * pk * 20 * sc, a + pk * 3, 5 * sc, C2.wine, C2.ruby, C2.pink, 1 - pk);
      }
    }
    if (t >= 0.38) {
      drawBloodDrain(p, tx, ty, sx, sy, clamp01((t - 0.38) / 0.52), C2.ruby, C2.gold, C2.core, 10, sc, 1);
      if (t >= 0.56) {
        const rk = easeOut(clamp01((t - 0.56) / 0.22));
        const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
        p.perspectiveGroundArena({ cx: sx, cy: sy + 12 * sc, rx: (solo ? 26 : 36) * sc * rk, persp: 0.28, t: t * 2, colOuter: C2.ruby, colMid: C2.pink, colHi: C2.gold, colCore: C2.core, curtainH: 26 * sc * rk, curtainCount: 18, spikes: 8, alpha: fade });
      }
    }
    p.flushBloom(0.80);
  }

  function renderV2Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, gy = solo ? H * 0.54 : H * 0.35;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
    const dissolve = t < 0.72 ? 0 : easeIn(clamp01((t - 0.72) / 0.26));

    const mk = easeOutQuint(clamp01(t / 0.18));
    p.perspectiveGroundArena({ cx, cy: gy + 10 * sc, rx: (solo ? W * 0.44 : W * 0.46) * mk, persp: 0.26, t: t * 1.8, colOuter: C2.ruby, colMid: C2.pink, colHi: C2.gold, colCore: C2.core, curtainH: (t >= 0.22 ? (solo ? 46 : 78) : 22) * sc * fade, curtainCount: solo ? 28 : 48, spikes: 16, alpha: fade });

    if (t >= 0.18 && t < 0.235) {
      p.impactFrame(cx, gy, t < 0.208 ? 0 : 1, C2.ruby, C2.core, 0.94);
      p.flushBloom(0.95);
      return;
    }
    if (t >= 0.23) {
      const lk = easeOutQuint(clamp01((t - 0.23) / 0.12));
      const pk = clamp01((t - 0.23) / 0.65);
      [-1, 0, 1].forEach((idx) => {
        p.taperedArcSlash({ cx: cx + idx * 42 * sc, cy: gy, rx: (solo ? 36 : 56) * sc, ry: (solo ? 26 : 38) * sc, a0: -Math.PI * 0.95, a1: Math.PI * 0.25, maxThick: (solo ? 13 : 19) * sc, sweep: lk, dissolve, colDark: C2.thorn, colMid: C2.ruby, colHi: C2.gold, colCore: C2.core, seed: 40 + idx * 7, alpha: fade });
      });
      p.organicBurst({ cx, cy: gy, progress: clamp01((t - 0.23) / 0.48), scale: (solo ? 34 : 52) * sc, clusters: 14, colSmoke: C2.thorn, colDark: C2.wine, colMid: C2.ruby, colHi: C2.pink, colCore: C2.core, seed: 51, alpha: fade });
      p.stretchedSparks({ cx, cy: gy, progress: pk, count: solo ? 24 : 40, minSpd: 40 * sc, maxSpd: 170 * sc, gravity: 48 * sc, drag: 2.8, colA: C2.gold, colB: C2.ruby, colCore: C2.core, seed: 61, alpha: fade });
      for (let i = 0; i < (solo ? 14 : 24); i++) {
        const a = (i / 24) * Math.PI * 2 + 0.15;
        const d = (14 + easeOut(pk) * 95) * sc;
        drawRosePetal(p, cx + Math.cos(a) * d, gy + Math.sin(a) * d * 0.65 + pk * pk * 26 * sc, a + pk * 3, 5.5 * sc, C2.wine, C2.ruby, C2.pink, (1 - pk * 0.85) * fade);
      }
    }
    p.flushBloom(0.86);
  }

  function renderV2Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, cy = solo ? H * 0.44 : H * 0.30;
    const sx = W * 0.5, sy = solo ? H * 0.82 : H * 0.68;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;

    // 0.00~0.24: 공중 거대 픽셀 크리스탈 와인잔 출현 + 균열!
    if (t < 0.24) {
      const k = easeOut(clamp01(t / 0.14));
      const gw = (solo ? 22 : 30) * sc * k, gh = (solo ? 26 : 36) * sc * k;
      // 와인잔 컵 + 루비 와인 채우기
      p.rect(cx - gw * 0.85, cy - gh * 0.15, gw * 1.7, gh * 0.48, C2.ruby, 0.78, true, 0.75);
      p.rect(cx - gw * 0.7, cy - gh * 0.15, gw * 1.4, 3 * sc, C2.pink, 0.95, true, 0.85);
      p.line(cx - gw, cy - gh * 0.65, cx - gw * 0.75, cy + gh * 0.32, C2.core, 0.95, 2 * sc, true, 0.85);
      p.line(cx + gw, cy - gh * 0.65, cx + gw * 0.75, cy + gh * 0.32, C2.core, 0.95, 2 * sc, true, 0.85);
      p.line(cx - gw, cy - gh * 0.65, cx + gw, cy - gh * 0.65, C2.core, 0.95, 2 * sc, true, 0.85);
      p.line(cx - gw * 0.75, cy + gh * 0.32, cx + gw * 0.75, cy + gh * 0.32, C2.core, 0.95, 2 * sc, true, 0.85);
      // 잔 다리 & 받침
      p.line(cx, cy + gh * 0.32, cx, cy + gh * 1.05, C2.core, 0.95, 2 * sc, true, 0.8);
      p.line(cx - gw * 0.6, cy + gh * 1.05, cx + gw * 0.6, cy + gh * 1.05, C2.gold, 0.95, 2 * sc, true, 0.85);
      // 균열 섬광 (0.14~0.24)
      if (t >= 0.14) {
        p.line(cx - gw * 0.7, cy - gh * 0.5, cx + gw * 0.5, cy + gh * 0.25, C2.core, 1, 2, true, 1.0);
        p.starFlare(cx, cy - gh * 0.1, 22 * sc, 22 * sc, C2.pink, C2.core, 1, 0.95);
      }
      p.flushBloom(0.85);
      return;
    }
    if (t >= 0.24 && t < 0.295) {
      p.impactFrame(cx, cy, t < 0.268 ? 0 : 1, C2.ruby, C2.core, 0.96);
      p.flushBloom(0.98);
      return;
    }
    // 0.29~1.0: 40개 크리스탈 파편 대파쇄 + 루비 와인 테이퍼 충격 아크 + 흡혈!
    const pk = clamp01((t - 0.29) / 0.71);
    const sweep = easeOutQuint(clamp01((t - 0.29) / 0.14));
    const dis = t < 0.45 ? 0 : easeIn(clamp01((t - 0.45) / 0.42));
    p.taperedArcSlash({ cx, cy, rx: (solo ? 46 : 86) * sc, ry: (solo ? 30 : 48) * sc, a0: -Math.PI, a1: Math.PI * 0.65, maxThick: (solo ? 16 : 24) * sc, sweep, dissolve: dis, colDark: C2.wine, colMid: C2.ruby, colHi: C2.pink, colCore: C2.core, seed: 77, alpha: fade });
    p.stretchedSparks({ cx, cy, progress: pk, count: solo ? 28 : 48, minSpd: 45 * sc, maxSpd: 195 * sc, gravity: 56 * sc, drag: 2.5, colA: C2.pink, colB: C2.gold, colCore: C2.core, seed: 83, alpha: fade });
    // 40개 회전 크리스탈 파편
    for (let i = 0; i < (solo ? 22 : 40); i++) {
      const a = (i / 40) * Math.PI * 2 + hash1(i * 19) * 0.3;
      const d = easeOut(pk) * (solo ? 58 : 118) * sc * (0.5 + hash1(i * 31) * 0.7);
      const gx = cx + Math.cos(a) * d, gy = cy + Math.sin(a) * d * 0.85 + pk * pk * 30 * sc;
      p.rect(gx, gy, (i % 3 === 0 ? 4 : 3) * sc, (i % 2 === 0 ? 4 : 2) * sc, i % 3 === 0 ? C2.core : i % 2 ? C2.ruby : C2.pink, (1 - pk * 0.8) * fade, true, 0.8);
    }
    if (t >= 0.46) {
      drawBloodDrain(p, cx, cy, sx, sy, clamp01((t - 0.46) / 0.42), C2.ruby, C2.gold, C2.core, 12, sc, fade);
    }
    p.flushBloom(0.88);
  }

  function renderV2Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, roseY = solo ? H * 0.44 : H * 0.38, floorY = solo ? H * 0.82 : H * 0.74;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
    const dissolve = t < 0.82 ? 0 : easeIn(clamp01((t - 0.82) / 0.18));

    p.rect(0, 0, W, H, C2.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.54 : 0.86), false, 0);

    const inK = easeOutQuint(clamp01(t / 0.22));
    p.perspectiveGroundArena({ cx, cy: floorY, rx: (solo ? W * 0.44 : W * 0.47) * inK, persp: 0.27, t: t * 1.4, colOuter: C2.ruby, colMid: C2.pink, colHi: C2.gold, colCore: C2.core, curtainH: (solo ? 66 : 132) * sc * easeOut(clamp01(t / 0.34)) * fade, curtainCount: solo ? 36 : 72, spikes: 16, alpha: fade });

    if (t < 0.25) {
      const k = easeIn(clamp01(t / 0.24));
      p.starFlare(cx, roseY, (18 + k * 34) * sc, (18 + k * 34) * sc, C2.pink, C2.core, 1, 0.95);
      p.flushBloom(0.88);
      return;
    }
    if (t >= 0.25 && t < 0.315) {
      p.impactFrame(cx, roseY, t < 0.282 ? 0 : 1, C2.ruby, C2.core, 1.0);
      p.flushBloom(1.0);
      return;
    }

    const ck = clamp01((t - 0.31) / 0.69);
    const open = easeOutQuint(clamp01((t - 0.31) / 0.18));

    // Back 3D Gold-Ruby Thorn Ribbons
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({ cx, baseY: floorY, rx: (solo ? 42 : 76 + r * 14) * sc * open, height: (solo ? 94 : 172) * sc * open, turns: 1.6, phase: t * (4.2 + r * 0.7) + r * 1.55, maxW: 3.5 * sc, frontPass: false, colMid: C2.wine, colHi: C2.ruby, colCore: C2.core, alpha: fade * 0.9 });
    }
    // 중앙 초대형 다층 진홍 픽셀 대장미 개화! (12겹 테이퍼 꽃잎 아크!)
    for (let ring = 0; ring < 3; ring++) {
      const petals = ring === 0 ? 4 : 5;
      const rad = (ring === 0 ? 34 : ring === 1 ? 66 : 98) * sc * (solo ? 0.78 : 1.0) * open;
      const th = (ring === 0 ? 15 : ring === 1 ? 20 : 24) * sc * (solo ? 0.76 : 1.0);
      for (let i = 0; i < petals; i++) {
        const baseA = (i / petals) * Math.PI * 2 + ring * 0.55 + t * (ring % 2 ? -0.45 : 0.38);
        p.taperedArcSlash({
          cx, cy: roseY, rx: rad, ry: rad * 0.78,
          a0: baseA, a1: baseA + 1.35, maxThick: th, sweep: open, dissolve,
          colDark: C2.wine, colMid: ring === 2 ? C2.ruby : C2.pink, colHi: ring === 0 ? C2.gold : C2.pink, colCore: C2.core,
          seed: 100 + ring * 20 + i, alpha: fade,
        });
      }
    }
    p.starFlare(cx, roseY, 28 * sc * open, 28 * sc * open, C2.gold, C2.core, fade, 0.95);

    // Front 3D Gold-Ruby Thorn Ribbons
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({ cx, baseY: floorY, rx: (solo ? 42 : 76 + r * 14) * sc * open, height: (solo ? 94 : 172) * sc * open, turns: 1.6, phase: t * (4.2 + r * 0.7) + r * 1.55, maxW: 4 * sc, frontPass: true, colMid: C2.ruby, colHi: r % 2 ? C2.gold : C2.pink, colCore: C2.core, alpha: fade });
    }
    // 48장 장미 꽃잎 폭풍 + 80 속도 스파크!
    p.stretchedSparks({ cx, cy: roseY, progress: clamp01(ck * 1.2), count: solo ? 40 : 80, minSpd: 48 * sc, maxSpd: 210 * sc, gravity: 32 * sc, drag: 2.2, colA: C2.gold, colB: C2.pink, colCore: C2.core, seed: 141, alpha: fade });
    for (let i = 0; i < (solo ? 22 : 48); i++) {
      const fx = (((i * 37 + 9) % 94 + 3) / 100 + ck * 0.25 * (i % 2 ? 1 : -1) + 1) % 1 * W;
      const fy = (((i * 29 + 13) % 90 + 5) / 100 + ck * 0.38) % 1 * H;
      drawRosePetal(p, fx, fy, t * 4 + i, (4.5 + (i % 3) * 1.5) * sc, C2.wine, C2.ruby, C2.pink, fade * 0.92);
    }
    p.flushBloom(0.92);
  }

  // =========================================================================
  // ⚔️ VERSION 3: 피의 대낫 & 연옥의 불꽃 (Purgatory Scythe & Hellfire)
  // =========================================================================
  const PAL_V3 = [
    { key: "core",  name: "연옥 순백", hex: "#FFF8F0", role: "화염 코어 · 칼날 앞날" },
    { key: "fire",  name: "연옥 화염", hex: "#FF7B2E", role: "연옥 불기둥 · 불티" },
    { key: "crimHi", name: "혈염 진홍", hex: "#FF1E42", role: "대낫 검기 · 혈염" },
    { key: "crim",  name: "암적 혈염", hex: "#9E0D26", role: "불꽃 외곽" },
    { key: "ash",   name: "연옥 재흑", hex: "#26121A", role: "화염 연기" },
    { key: "steel", name: "사신 은철", hex: "#DCE2F2", role: "대낫 칼날 하이라이트" },
    { key: "bg",    name: "연옥 암흑", hex: "#0C060A", role: "배경 암전" },
  ];
  const C3 = Object.fromEntries(PAL_V3.map((x) => [x.key, x.hex]));

  const V3_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · PRO v2", slotCls: "basic",
      name: "「사신의 혈낫 수평 일섬」",
      effect: "단일 115%, 준 피해의 30% 흡혈",
      size: 96, frames: 8, duration: 1000,
      intent: "PRO v2 묵직한 대낫 기본기: 거대한 은백·혈염 초승달 대낫이 0.07초 만에 적을 가로 베어 가르고 연옥 불티 36개 폭발 + 혈염 흡혈 귀환!",
      frameDescs: [
        "F1: 로아/리제 손끝에서 혈염·주황 연옥 마력 압축",
        "F2: 초대형 가변 두께 은철·혈염 대낫 초승달 수평 일섬!",
        "F3: 1프레임 백열 플래시 + 36개 속도 스트레치 연옥 불티 폭발",
        "F4: 대낫 궤적이 2D 노이즈 침식으로 불타며 뜯겨 나감",
        "F5: 비대칭 연옥 불꽃 잔흔과 재 연기 확산",
        "F6: 적에서 리제로 혈염 흡혈 오라 회귀",
        "F7: 리제 발밑 3D 원근 연옥 회복진 점등",
        "F8: 연옥 불씨 몇 점 남기고 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG purgatory scythe slash VFX sprite sheet, 8 horizontal frames (96x96px each), 'Reaper's Blood-Scythe Cleave': colossal horizontal tapered crescent scythe slash with blazing silver-white edge (#FFF8F0, #DCE2F2) and hellfire crimson-orange wake (#FF1E42, #FF7B2E) eroding into jagged burning embers, 36 velocity-stretched sparks, and a crimson-flame lifedrain return stream, crunchy arcade pixel art with quantized additive bloom on dark purgatory background (#0C060A)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 피의 대낫 기본공격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '사신의 혈낫 수평 일섬': 거대한 은철·백열 앞날(#DCE2F2·#FFF8F0)과 혈염·주황(#FF1E42·#FF7B2E) 가변 두께 초승달 대낫 수평 일섬, 2D 노이즈 화염 침식, 36개 속도 불티 및 혈염 흡혈 귀환, 픽셀화 가산 블룸, 배경(#0C060A)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · PRO v2", slotCls: "s1",
      name: "「연옥 화염 기둥 · 크림슨 필라」",
      effect: "같은 세로줄 170% + 출혈·화상(55%)",
      size: 112, frames: 10, duration: 1480,
      intent: "PRO v2 세로줄 불기둥: 적 세로줄 2칸 아래 3D 원근 연옥 마법진 개방 → 2프레임 임팩트와 함께 천장을 뚫는 2줄기 초대형 혈염·주황 연옥 불기둥과 3D 화염 나선 리본 분출!",
      frameDescs: [
        "F1: 적 세로줄 아래 3D 원근 연옥·화염 마법진 2중 전개",
        "F2: 바닥 균열에서 뜨거운 주황·진홍 불티가 고속 상승",
        "F3: 2프레임 고대비 스피드라인 임팩트! 연옥 화염 폭발 개시!",
        "F4: 바닥에서 천장 끝까지 솟구치는 초대형 혈염·주황 불기둥!",
        "F5: 불기둥을 입체로 감아 도는 3D 연옥 화염 나선 리본",
        "F6: 비대칭 연옥 불꽃 폭발 클러스터 + 48개 속도 불티 사방 비산",
        "F7: 56줄기 수직 불꽃 커튼이 세로줄을 휩쓸며 절정",
        "F8: 불기둥이 2D 노이즈로 뜯겨 나가며 화염 침식 소멸",
        "F9: 연옥 재 연기와 뜨거운 불똥 상승",
        "F10: 마지막 불씨 몇 점 남기고 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG purgatory flame pillar VFX sprite sheet, 10 horizontal frames (112x112px each), 'Crimson Hellfire Column': 3D perspective fiery floor sigils erupting after a 2-frame high-contrast flash into a towering crimson-and-orange purgatory fire pillar (#FF1E42, #FF7B2E, #FFF8F0) wrapped by 3D swirling flame ribbons, asymmetrical billowing fire clusters, 56 vertical flame shafts, and 48 velocity-stretched embers, crisp pixel art with quantized bloom on dark background (#0C060A)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 연옥 불기둥 VFX 스프라이트 시트, 가로 10프레임(112×112px), '연옥 화염 기둥 · 크림슨 필라': 적 세로줄 3D 원근 화염 마법진 → 2프레임 임팩트 → 천장을 뚫는 초대형 혈염·주황 불기둥(#FF1E42·#FF7B2E·#FFF8F0), 3D 화염 나선 리본, 비대칭 화염 폭발과 48 속도 불티, 픽셀화 가산 블룸, 배경(#0C060A)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · PRO v2", slotCls: "s2",
      name: "「쌍낫 회전 참수 · 데스 왈츠」",
      effect: "적 전체 145%, 흡혈 30%",
      size: 112, frames: 10, duration: 1520,
      intent: "PRO v2 360° 회전 광역 참격: 전장 중앙에서 3겹 가변 두께 테이퍼 혈낫 초승달이 360° 초고속 2회전 왈츠로 적 전체를 휩쓸어 베고 연옥 불꽃 폭발 & 흡혈 귀환!",
      frameDescs: [
        "F1: 전장 중앙으로 은철·혈염 에너지가 고속 회전 수렴",
        "F2: 1회전! 3겹 가변 두께 혈낫 초승달이 전장 전체를 360° 고속 절단!",
        "F3: 1회전 직후 2프레임 고대비 임팩트 플래시!",
        "F4: 2회전 역방향! 초대형 혈염·주황·은철 360° 대참격 왈츠 폭발!",
        "F5: 외곽으로 터져 나가는 52개 속도 스트레치 연옥 불티 & 충격파",
        "F6: 적 전체에 비대칭 혈염 폭발 클러스터 연쇄",
        "F7: 전장 바닥 3D 원근 연옥 절단 링 점등",
        "F8: 적 전체에서 리제로 혈염 흡혈 오라 회귀",
        "F9: 회전 낫 궤적이 2D 노이즈 침식으로 불타며 분해",
        "F10: 연옥 불씨 몇 점 반짝이며 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG spinning scythe VFX sprite sheet, 10 horizontal frames (112x112px each), 'Death Waltz — 360 Twin Blood-Scythe Spin': triple-layered tapered silver-and-crimson scythe crescents (#DCE2F2, #FF1E42, #FF7B2E) whipping in two opposite ultra-fast 360-degree rings across the entire battlefield with a 2-frame impact flash, asymmetrical fire explosions, and 52 velocity-stretched flying embers eroding via noise, intense arcade pixel art with quantized bloom on dark background (#0C060A)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 360° 회전 대낫 VFX 스프라이트 시트, 가로 10프레임(112×112px), '쌍낫 회전 참수 · 데스 왈츠': 3겹 가변 두께 은철·혈염·주황 테이퍼 대낫 초승달(#DCE2F2·#FF1E42·#FF7B2E)이 정·역방향 360° 초고속 2회전 전장 절단, 2프레임 임팩트, 52개 속도 불티 및 흡혈 귀환, 픽셀화 가산 블룸, 배경(#0C060A)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v3 연옥의 불꽃", slotCls: "ult",
      name: "「연옥의 불꽃 · 대낫 단죄의 밤」",
      effect: "적 전체 250%, 흡혈 40% + 불사 1턴",
      size: 128, frames: 12, duration: 3500,
      intent: "리제의 궁극기 대사 '연옥의 불꽃에 녹아내려라' 직결 PRO v2 궁극기! ① 3D 원근 연옥 마법진 + 72줄기 수직 혈염 불꽃 커튼 → ② 2프레임 고대비 스피드라인 임팩트 → ③ 화면 전체를 대각선으로 찢어 가르는 초대형 X자 2중 교차 혈염 대낫 일섬 + 중앙 유기적 연옥 대폭발 + 4줄기 3D 교차 화염 리본 + 80개 연옥 불티 폭풍!",
      frameDescs: [
        "F1 [연옥 개방]: 심야 암전 속 바닥에 초대형 3D 원근 연옥 화염 마법진 전개",
        "F2 [불꽃 커튼]: 72줄기 혈염·주황 수직 불꽃 커튼 치솟고 50 불티 중앙 흡입",
        "F3 [대낫 현현]: 중앙 상공에 눈부신 은철·혈염 코어 백열 압축",
        "F4 [2프레임 임팩트!]: 칠흑+순백·혈염 28가닥 방사형 스피드라인 히트스톱!!",
        "F5 [초대형 X자 대낫!]: 화면 전체를 찢는 4겹 교차 X자 혈염·은철 대낫 일섬 작렬!!",
        "F6 [연옥 대폭발]: X자 교차점에서 거대한 비대칭 연옥 화염 대폭발 클러스터!",
        "F7 [5레이어 절정]: X자 대낫 · 72 수직 화염 커튼 · 4줄기 3D 교차 연옥 리본!",
        "F8 [80 불티 폭풍]: 80개 속도 스트레치 연옥 불티 & 십자 광휘 전장 휩쓸음!",
        "F9 [불사 흡혈]: 적 전체에서 리제로 강렬한 혈염 흡혈 오라 & 은백 불사 결계",
        "F10 [2차 혈염 펄스]: 중앙에서 눈부신 순백·주황 2차 십자 폭발",
        "F11 [노이즈 화염 침식]: X자 대낫과 3D 불꽃 리본이 2D 노이즈로 타들어가며 소멸",
        "F12 [여운]: 뜨거운 연옥 불씨 몇 점만 하늘로 떠오르며 강렬히 마무리",
      ],
      promptEn:
        "Masterpiece 2D pixel art RPG purgatory hellfire ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Purgatory Hellfire — Colossal X-Scythe Execution': 5-layer depth composition featuring (1) a colossal 3D-perspective crimson-orange inferno floor sigil with 16 spikes, (2) a 72-shaft vertical hellfire light curtain (#FF1E42, #FF7B2E, #FFF8F0), (3) a 2-frame high-contrast speedline impact flash unleashing gigantic diagonal X-crossed 4-layered tapered silver-and-hellfire scythe slashes ripping corner-to-corner across the entire frame, (4) four 3D z-sorted helical inferno ribbons and asymmetrical central flame explosion clusters, and (5) 80 velocity-stretched blazing embers eroding organically via noise, ultra-crunchy modern pixel art with quantized additive bloom on dark background (#0C060A)",
      promptKo:
        "최상급 2D 픽셀 아트 RPG 연옥 화염 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '연옥의 불꽃 · 대낫 단죄의 밤': 5레이어 입체 구성 — ① 바닥 3D 원근 연옥 마법진, ② 72줄기 수직 혈염·주황 불꽃 커튼(#FF1E42·#FF7B2E), ③ 2프레임 스피드라인 임팩트 후 화면 대각선 끝까지 찢어 가르는 초대형 4겹 X자 은철·혈염 대낫 일섬, ④ 4줄기 3D 교차 화염 리본 & 비대칭 연옥 대폭발, ⑤ 80개 속도 불티 폭풍과 노이즈 화염 침식, 픽셀화 가산 블룸, 배경(#0C060A)",
    },
  };

  function renderV3Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = solo ? W * 0.28 : W * 0.50, sy = solo ? H * 0.78 : H * 0.68;
    const tx = solo ? W * 0.58 : W * 0.50, ty = solo ? H * 0.38 : H * 0.35;

    if (t >= 0.08 && t < 0.66) {
      const sweep = easeOutQuint(clamp01((t - 0.08) / 0.08));
      const dissolve = t < 0.20 ? 0 : easeIn(clamp01((t - 0.20) / 0.44));
      if (t >= 0.13 && t < 0.18) p.starFlare(tx, ty, 58 * sc, 22 * sc, C3.fire, C3.core, 1, 1.0);
      p.taperedArcSlash({ cx: tx, cy: ty + 14 * sc, rx: (solo ? 46 : 74) * sc, ry: (solo ? 20 : 32) * sc, a0: -Math.PI * 0.96, a1: -Math.PI * 0.04, maxThick: (solo ? 18 : 26) * sc, sweep, dissolve, colDark: C3.crim, colMid: C3.crimHi, colHi: C3.fire, colCore: C3.core, seed: 5, alpha: 1 });
      p.taperedArcSlash({ cx: tx, cy: ty + 10 * sc, rx: (solo ? 42 : 66) * sc, ry: (solo ? 16 : 26) * sc, a0: -Math.PI * 0.92, a1: -Math.PI * 0.08, maxThick: (solo ? 8 : 12) * sc, sweep, dissolve: clamp01(dissolve * 1.2), colDark: C3.ash, colMid: C3.steel, colHi: C3.core, colCore: C3.core, seed: 15, alpha: 0.95 });
    }
    if (t >= 0.14 && t < 0.78) {
      const pk = clamp01((t - 0.14) / 0.62);
      p.stretchedSparks({ cx: tx, cy: ty, progress: pk, count: solo ? 22 : 36, minSpd: 40 * sc, maxSpd: 160 * sc, gravity: 46 * sc, drag: 2.8, colA: C3.fire, colB: C3.crimHi, colCore: C3.core, seed: 25, alpha: 1 });
    }
    if (t >= 0.40) {
      drawBloodDrain(p, tx, ty, sx, sy, clamp01((t - 0.40) / 0.50), C3.crimHi, C3.fire, C3.core, 10, sc, 1);
    }
    p.flushBloom(0.84);
  }

  function renderV3Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, yFront = solo ? H * 0.70 : H * 0.36, yBack = solo ? H * 0.34 : H * 0.17;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
    const dis = t < 0.72 ? 0 : easeIn(clamp01((t - 0.72) / 0.26));

    const mk = easeOutQuint(clamp01(t / 0.18));
    p.perspectiveGroundArena({ cx, cy: yFront + 10 * sc, rx: (solo ? 44 : 56) * sc * mk, persp: 0.28, t: t * 2, colOuter: C3.crim, colMid: C3.fire, colHi: C3.core, colCore: C3.core, curtainH: (t >= 0.22 ? 96 : 26) * sc * fade, curtainCount: solo ? 28 : 56, spikes: 14, alpha: fade });

    if (t >= 0.18 && t < 0.235) {
      p.impactFrame(cx, (yFront + yBack) * 0.5, t < 0.208 ? 0 : 1, C3.fire, C3.core, 0.96);
      p.flushBloom(0.96);
      return;
    }
    if (t >= 0.23) {
      const lk = easeOutQuint(clamp01((t - 0.23) / 0.12));
      const h = (yFront + 14 * sc) * lk;
      const bw = (solo ? 26 : 38) * sc * (1 - dis * 0.72);
      p.rect(cx - bw * 0.6, yFront + 10 * sc - h, bw * 1.2, h, C3.crim, 0.68 * fade, true, 0.65);
      p.rect(cx - bw * 0.38, yFront + 10 * sc - h, bw * 0.76, h, C3.fire, 0.88 * fade, true, 0.85);
      p.rect(cx - bw * 0.15, yFront + 10 * sc - h, Math.max(2, bw * 0.3), h, C3.core, fade, true, 1.0);
      p.helicalRibbon3D({ cx, baseY: yFront + 10 * sc, rx: (solo ? 34 : 50) * sc, height: h, turns: 2.2, phase: t * 9, maxW: 4 * sc, frontPass: true, colMid: C3.crimHi, colHi: C3.fire, colCore: C3.core, alpha: fade });
      p.organicBurst({ cx, cy: yFront, progress: clamp01((t - 0.23) / 0.50), scale: (solo ? 32 : 48) * sc, clusters: 14, colSmoke: C3.ash, colDark: C3.crim, colMid: C3.crimHi, colHi: C3.fire, colCore: C3.core, seed: 33, alpha: fade });
      p.stretchedSparks({ cx, cy: (yFront + yBack) * 0.5, progress: clamp01((t - 0.23) / 0.68), count: solo ? 28 : 48, minSpd: 45 * sc, maxSpd: 180 * sc, gravity: -30 * sc, drag: 2.4, colA: C3.fire, colB: C3.crimHi, colCore: C3.core, seed: 44, alpha: fade });
    }
    p.flushBloom(0.88);
  }

  function renderV3Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, cy = solo ? H * 0.46 : H * 0.30;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;

    if (t >= 0.34 && t < 0.39) {
      p.impactFrame(cx, cy, t < 0.365 ? 0 : 1, C3.crimHi, C3.core, 0.94);
      p.flushBloom(0.96);
      return;
    }
    // 1회전 (0.06~0.42) + 역방향 2회전 (0.38~0.88)
    const rot1 = t * 14;
    if (t >= 0.06 && t < 0.52) {
      const s1 = easeOutQuint(clamp01((t - 0.06) / 0.14));
      const d1 = t < 0.26 ? 0 : easeIn(clamp01((t - 0.26) / 0.24));
      p.taperedArcSlash({ cx, cy, rx: (solo ? 44 : 84) * sc, ry: (solo ? 26 : 44) * sc, a0: rot1, a1: rot1 + Math.PI * 1.45, maxThick: (solo ? 16 : 24) * sc, sweep: s1, dissolve: d1, colDark: C3.crim, colMid: C3.crimHi, colHi: C3.fire, colCore: C3.core, seed: 62, alpha: fade });
    }
    if (t >= 0.38) {
      const s2 = easeOutQuint(clamp01((t - 0.38) / 0.14));
      const d2 = t < 0.56 ? 0 : easeIn(clamp01((t - 0.56) / 0.36));
      const rot2 = -t * 16 + 1.2;
      p.taperedArcSlash({ cx, cy, rx: (solo ? 48 : 96) * sc, ry: (solo ? 30 : 52) * sc, a0: rot2, a1: rot2 - Math.PI * 1.65, maxThick: (solo ? 18 : 26) * sc, sweep: s2, dissolve: d2, colDark: C3.ash, colMid: C3.crimHi, colHi: C3.steel, colCore: C3.core, seed: 73, alpha: fade });
      p.organicBurst({ cx, cy, progress: clamp01((t - 0.38) / 0.48), scale: (solo ? 32 : 52) * sc, clusters: 14, colSmoke: C3.ash, colDark: C3.crim, colMid: C3.crimHi, colHi: C3.fire, colCore: C3.core, seed: 81, alpha: fade });
      p.stretchedSparks({ cx, cy, progress: clamp01((t - 0.38) / 0.58), count: solo ? 28 : 52, minSpd: 45 * sc, maxSpd: 190 * sc, gravity: 40 * sc, drag: 2.5, colA: C3.fire, colB: C3.crimHi, colCore: C3.core, seed: 92, alpha: fade });
    }
    p.flushBloom(0.88);
  }

  function renderV3Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, midY = solo ? H * 0.44 : H * 0.38, floorY = solo ? H * 0.82 : H * 0.74;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
    const dissolve = t < 0.80 ? 0 : easeIn(clamp01((t - 0.80) / 0.20));

    p.rect(0, 0, W, H, C3.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.56 : 0.88), false, 0);

    const inK = easeOutQuint(clamp01(t / 0.22));
    p.perspectiveGroundArena({ cx, cy: floorY, rx: (solo ? W * 0.44 : W * 0.47) * inK, persp: 0.27, t: t * 1.6, colOuter: C3.crim, colMid: C3.fire, colHi: C3.steel, colCore: C3.core, curtainH: (solo ? 68 : 138) * sc * easeOut(clamp01(t / 0.34)) * fade, curtainCount: solo ? 36 : 72, spikes: 16, alpha: fade });

    if (t < 0.25) {
      const k = easeIn(clamp01(t / 0.24));
      p.starFlare(cx, midY, (18 + k * 36) * sc, (18 + k * 36) * sc, C3.fire, C3.core, 1, 0.95);
      p.flushBloom(0.88);
      return;
    }
    if (t >= 0.25 && t < 0.315) {
      p.impactFrame(cx, midY, t < 0.282 ? 0 : 1, C3.fire, C3.core, 1.0);
      p.flushBloom(1.0);
      return;
    }

    const ck = clamp01((t - 0.31) / 0.69);
    const open = easeOutQuint(clamp01((t - 0.31) / 0.14));

    // Back 3D Inferno Ribbons
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({ cx, baseY: floorY, rx: (solo ? 42 : 78 + r * 14) * sc * open, height: (solo ? 94 : 172) * sc * open, turns: 1.7, phase: t * (4.8 + r * 0.8) + r * 1.55, maxW: 3.5 * sc, frontPass: false, colMid: C3.crim, colHi: C3.fire, colCore: C3.core, alpha: fade * 0.9 });
    }
    // 화면 전체를 대각선으로 찢는 초대형 4겹 X자 혈염·은철 대낫 일섬!!
    [
      { rx: 130, ry: 58, a0: -Math.PI * 0.95, a1:  Math.PI * 0.12, th: 28, cD: C3.crim, cM: C3.crimHi, cH: C3.fire,  seed: 111 },
      { rx: 130, ry: 58, a0:  Math.PI * 0.88, a1: -Math.PI * 0.18, th: 28, cD: C3.crim, cM: C3.crimHi, cH: C3.fire,  seed: 121 },
      { rx: 114, ry: 46, a0: -Math.PI * 0.90, a1:  Math.PI * 0.08, th: 16, cD: C3.ash,  cM: C3.steel,  cH: C3.core,  seed: 131 },
      { rx: 114, ry: 46, a0:  Math.PI * 0.82, a1: -Math.PI * 0.12, th: 16, cD: C3.ash,  cM: C3.steel,  cH: C3.core,  seed: 141 },
    ].forEach((L) => {
      p.taperedArcSlash({
        cx, cy: midY, rx: L.rx * sc * (solo ? 0.78 : 1.0) * open, ry: L.ry * sc * (solo ? 0.78 : 1.0) * open,
        a0: L.a0, a1: L.a1, maxThick: L.th * sc * (solo ? 0.76 : 1.0), sweep: open, dissolve,
        colDark: L.cD, colMid: L.cM, colHi: L.cH, colCore: C3.core, seed: L.seed, alpha: fade,
      });
    });
    // 중앙 비대칭 연옥 화염 대폭발 클러스터!
    p.organicBurst({ cx, cy: midY, progress: clamp01(ck * 1.45), scale: (solo ? 42 : 70) * sc, clusters: 16, colSmoke: C3.ash, colDark: C3.crim, colMid: C3.crimHi, colHi: C3.fire, colCore: C3.core, seed: 151, alpha: fade });
    // Front 3D Inferno Ribbons + 80 속도 불티 폭풍!
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({ cx, baseY: floorY, rx: (solo ? 42 : 78 + r * 14) * sc * open, height: (solo ? 94 : 172) * sc * open, turns: 1.7, phase: t * (4.8 + r * 0.8) + r * 1.55, maxW: 4 * sc, frontPass: true, colMid: C3.crimHi, colHi: r % 2 ? C3.fire : C3.steel, colCore: C3.core, alpha: fade });
    }
    p.stretchedSparks({ cx, cy: midY, progress: clamp01(ck * 1.15), count: solo ? 42 : 80, minSpd: 50 * sc, maxSpd: 225 * sc, gravity: -20 * sc, drag: 2.1, colA: C3.fire, colB: C3.crimHi, colCore: C3.core, seed: 161, alpha: fade });
    p.flushBloom(0.95);
  }

  // =========================================================================
  // 🌙 VERSION 4: 은빛 월식 & 고딕 성당 (Silver Moon & Crimson Eclipse)
  // =========================================================================
  const PAL_V4 = [
    { key: "core",  name: "은월 순백", hex: "#FFFFFF", role: "코어 섬광 · 레이피어" },
    { key: "silver", name: "은백 월광", hex: "#D6DEFF", role: "은빛 검기 · 장미창" },
    { key: "violet", name: "고딕 바이올렛", hex: "#A874FF", role: "월광 커튼 · 리본" },
    { key: "crim",  name: "월식 진홍", hex: "#FF2668", role: "개기월식 코로나 · 검" },
    { key: "plum",  name: "심자 성당", hex: "#3E1454", role: "고딕 그림자 · 연기" },
    { key: "bg",    name: "성당 밤하늘", hex: "#080512", role: "배경 암전" },
  ];
  const C4 = Object.fromEntries(PAL_V4.map((x) => [x.key, x.hex]));

  const V4_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · PRO v2", slotCls: "basic",
      name: "「은빛 레이피어 3연 찌르기」",
      effect: "단일 115%(3연 찌르기), 흡혈 30%",
      size: 96, frames: 8, duration: 980,
      intent: "PRO v2 귀족 레이피어 기본기: 은빛·진홍 초고속 3연 직선 찌르기 광선이 적을 정밀 관통하며 3개의 십자 별빛 폭발 & 은월 흡혈 귀환!",
      frameDescs: [
        "F1: 로아/리제 앞에 은백·진홍 레이피어 광선 응축",
        "F2: 1·2·3연 초고속 은빛·진홍 직선 관통 찌르기 연속 작렬!",
        "F3: 3개 관통점에 눈부신 순백·바이올렛 십자 별빛 폭발",
        "F4: 32개 속도 스트레치 은빛·진홍 불티 사방 확산",
        "F5: 관통선 잔광이 노이즈 침식으로 사라짐",
        "F6: 적에서 리제로 바이올렛·진홍 흡혈 오라 귀환",
        "F7: 리제 발밑 3D 원근 은월 회복진 점등",
        "F8: 은빛 별가루 몇 점 남기고 우아하게 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG gothic rapier thrust VFX sprite sheet, 8 horizontal frames (96x96px each), 'Silver Rapier Triple-Pierce': three razor-thin ultra-fast silver-white and crimson piercing thrust beams (#FFFFFF, #D6DEFF, #FF2668) puncturing the target in rapid succession with crisp violet-and-white starburst impacts (#A874FF) and 32 velocity-stretched sparks, followed by curving violet-crimson lifedrain into a 3D silver healing ring, crisp pixel art with quantized bloom on dark gothic sky (#080512)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 은빛 레이피어 기본공격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '은빛 레이피어 3연 찌르기': 3갈래 초고속 은백·진홍 직선 관통 찌르기(#FFFFFF·#D6DEFF·#FF2668), 바이올렛·순백 십자 별빛 폭발과 32 속도 스파크, 흡혈 귀환 및 3D 은월 회복진, 픽셀화 가산 블룸, 배경(#080512)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · PRO v2", slotCls: "s1",
      name: "「고딕 아치 봉인 · 월광 사슬」",
      effect: "적 앞줄 145% + 출혈·속박(45%)",
      size: 112, frames: 10, duration: 1460,
      intent: "PRO v2 고딕 성당 봉인기: 적 앞줄 위로 3D 원근 은백·바이올렛 바닥진과 48줄기 수직 월광 커튼이 치솟으며 X자 교차 진홍·은빛 사슬과 고딕 아치 봉인 폭발!",
      frameDescs: [
        "F1: 적 앞줄 바닥에 3D 원근 은백·바이올렛 고딕 마법진 전개",
        "F2: 48줄기 바이올렛·진홍 수직 월광 커튼이 앞줄을 감싸며 상승",
        "F3: 2프레임 고대비 스피드라인 임팩트! X자 은빛·진홍 사슬 결박!",
        "F4: 앞줄 전체를 가르는 쌍둥이 테이퍼 월광 참격 아크 작렬",
        "F5: 비대칭 바이올렛·진홍 월광 폭발 클러스터 + 40 속도 불티",
        "F6: 적 앞줄 3칸에 발광 진홍 십자 봉인 낙인 점등",
        "F7: 3D 나선 은빛·바이올렛 리본이 봉인진을 휘감음",
        "F8: 월광 커튼과 사슬이 2D 노이즈로 승화",
        "F9: 은빛 별빛 입자가 천천히 상승",
        "F10: 우아한 월광 잔광으로 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG gothic moon-seal VFX sprite sheet, 10 horizontal frames (112x112px each), 'Gothic Arch & Moonlight Chains': 3D perspective silver-violet floor sigil with a 48-shaft vertical moonlight curtain (#A874FF, #D6DEFF) snapping after a 2-frame impact into glowing X-crossed silver-and-crimson chains (#FF2668), tapered crescent moonlight slashes, and 40 velocity-stretched gem sparks, crisp pixel art with quantized bloom on dark night background (#080512)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 고딕 월광 봉인 VFX 스프라이트 시트, 가로 10프레임(112×112px), '고딕 아치 봉인 · 월광 사슬': 적 앞줄 3D 원근 은백·바이올렛 마법진과 48줄기 수직 월광 커튼(#A874FF·#D6DEFF), 2프레임 임팩트 후 X자 은빛·진홍 사슬(#FF2668)과 테이퍼 월광 참격, 40 속도 스파크, 픽셀화 가산 블룸, 배경(#080512)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · PRO v2", slotCls: "s2",
      name: "「진홍 월광검 5연 낙하」",
      effect: "랜덤 5회 공격 각 85%, 흡혈 30%",
      size: 112, frames: 10, duration: 1560,
      intent: "PRO v2 레퍼런스 오마주 5검 낙하! 하늘에 떠 있던 5자루의 발광 은빛·진홍 고딕 십자검이 시차를 두고 적 진형에 수직 강타 → 매 착탄마다 바닥 원근 충격파 & 24 스파크 폭발 + 흡혈 귀환!",
      frameDescs: [
        "F1: 상공에 5자루의 빛나는 은백·진홍 고딕 십자검 일렬 현현",
        "F2: 1·2번 월광검 수직 낙하! 적 좌·우 착탄 & 바닥 충격파 폭발",
        "F3: 3·4번 월광검 연쇄 강타! 바이올렛·진홍 수직 빛기둥 분출",
        "F4: 5번 중앙 대검 낙하! 2프레임 고대비 스피드라인 피니시 임팩트!!",
        "F5: 5자루 검이 꽂힌 바닥 전체에 3D 원근 대충격진 & 52 속도 불티",
        "F6: 검 주위로 솟구치는 바이올렛·진홍 수직 빛 커튼",
        "F7: 적 진형에서 리제로 은월·진홍 흡혈 오라 동시 귀환!",
        "F8: 리제 주위 3D 원근 은백·바이올렛 회복진 전개",
        "F9: 5자루 월광검이 2D 노이즈 침식으로 별빛 분해",
        "F10: 은빛 별가루 몇 점 남기고 우아하게 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG gothic sword-rain VFX sprite sheet, 10 horizontal frames (112x112px each), 'Five Crimson Moonlight Swords': five ornate glowing silver-and-crimson gothic cross-swords (#FFFFFF, #D6DEFF, #FF2668) hovering in a row then plunging vertically in staggered succession with tall vertical violet-crimson light beams (#A874FF), a 2-frame central impact flash, 3D perspective floor shockwave rings, 52 velocity-stretched sparks, and curving lifedrain trails, crisp pixel art with quantized additive bloom on dark background (#080512)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 5검 낙하 VFX 스프라이트 시트, 가로 10프레임(112×112px), '진홍 월광검 5연 낙하': 상공에 정렬된 5자루 은백·진홍 고딕 십자검(#FFFFFF·#D6DEFF·#FF2668)이 시차를 두고 수직 강타, 바이올렛·진홍 수직 광선 기둥과 2프레임 중앙 임팩트, 3D 원근 바닥 충격파와 52 속도 스파크·흡혈 귀환, 픽셀화 가산 블룸, 배경(#080512)",
    },
    ult: {
      id: "ult", slot: "궁극기 · v4 진홍 개기월식", slotCls: "ult",
      name: "「진홍 월식 · 영원의 고딕 성당」",
      effect: "적 전체 230%, 흡혈 35%(초과 보호막 20%)",
      size: 128, frames: 12, duration: 3500,
      intent: "PRO v2 5레이어 풀스택 몽환 귀족 궁극기: ① 상단 거대 진홍 개기월식(다이아몬드 링 코로나!) + 바닥 초대형 3D 원근 은백·바이올렛 고딕 장미창 마법진 & 72줄기 수직 월광 커튼 → ② 2프레임 고대비 스피드라인 임팩트 → ③ 6겹 테이퍼 은백·바이올렛·진홍 월광 대날개 아크 + 4줄기 3D 교차 은빛·진홍 리본 + 80개 은월 별빛 불티!",
      frameDescs: [
        "F1 [개기월식]: 상단에 거대한 칠흑·진홍 개기월식 링 출현 & 코로나 점화",
        "F2 [고딕 성당진]: 바닥 3D 원근 은백·바이올렛 장미창 마법진 & 72 수직 월광 커튼",
        "F3 [다이아몬드 링]: 월식 테두리 우상단에 눈부신 순백 다이아몬드 링 폭발 응축",
        "F4 [2프레임 임팩트!]: 칠흑+순백·진홍 28가닥 방사형 스피드라인 히트스톱!!",
        "F5 [월광 대날개!]: 화면 좌우 끝까지 6겹 테이퍼 은백·바이올렛·진홍 대날개 아크 전개!",
        "F6 [5레이어 절정]: 진홍 개기월식 · 6겹 대날개 · 72 수직 월광 커튼 · 4줄기 3D 교차 리본!",
        "F7 [80 은월 불티]: 80개 속도 스트레치 은빛·진홍 별빛 불티와 360° 코로나 홍염!",
        "F8 [영원의 흡혈]: 적 전체에서 리제로 찬란한 바이올렛·진홍 흡혈 오라 대귀환",
        "F9 [은월 보호막]: 리제 주위 3D 2중 은백·진홍 고딕 보호막 완성",
        "F10 [2차 월식 섬광]: 월식 다이아몬드 링에서 순백·바이올렛 십자 광휘 2차 확산",
        "F11 [노이즈 침식]: 대날개와 3D 월광 리본이 2D 노이즈로 은빛 승화",
        "F12 [여운]: 가느다란 진홍 월식 링과 은빛 별 몇 점 남기고 몽환적으로 마무리",
      ],
      promptEn:
        "Masterpiece 2D pixel art RPG crimson-eclipse ultimate VFX sprite sheet, 12 horizontal frames (128x128px each), 'Crimson Lunar Eclipse — Eternal Gothic Cathedral': 5-layer depth composition featuring (1) a giant jet-black total lunar eclipse ringed with blazing crimson corona (#FF2668) and diamond-ring flare overhead plus a colossal 3D-perspective silver-and-violet gothic rose-window floor circle, (2) a 72-shaft vertical violet-and-silver pixel moonlight curtain (#A874FF, #D6DEFF), (3) a 2-frame high-contrast speedline impact flash unfolding 6-layered tapered silver-violet-crimson wing arcs spanning full screen width, (4) four 3D z-sorted helical silver-and-crimson ribbons, and (5) 80 velocity-stretched starlight sparks, breathtaking luminous pixel art with quantized additive bloom on dark cathedral sky (#080512)",
      promptKo:
        "최상급 2D 픽셀 아트 RPG 진홍 개기월식 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '진홍 월식 · 영원의 고딕 성당': 5레이어 입체 구성 — ① 상단 거대 진홍 개기월식(#FF2668) & 다이아몬드 링 코로나 + 바닥 3D 원근 은백·바이올렛 고딕 장미창 마법진, ② 72줄기 수직 바이올렛·은백 월광 커튼(#A874FF·#D6DEFF), ③ 2프레임 스피드라인 임팩트 후 화면 전체 폭 6겹 테이퍼 은월·진홍 대날개 아크, ④ 4줄기 3D 교차 은빛·진홍 리본, ⑤ 80개 속도 별빛 불티, 픽셀화 가산 블룸, 배경(#080512)",
    },
  };

  function renderV4Basic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const sx = solo ? W * 0.24 : W * 0.50, sy = solo ? H * 0.80 : H * 0.68;
    const tx = solo ? W * 0.70 : W * 0.50, ty = solo ? H * 0.34 : H * 0.35;

    // 초고속 은빛 레이피어 3연 직선 찌르기!
    [
      { dx: -14, dy: -8, at: 0.06 },
      { dx:  12, dy:  6, at: 0.14 },
      { dx:   0, dy:  0, at: 0.22 },
    ].forEach((th, idx) => {
      if (t >= th.at && t < th.at + 0.30) {
        const k = easeOutQuint(clamp01((t - th.at) / 0.07));
        const a = t < th.at + 0.10 ? 1 : 1 - (t - th.at - 0.10) / 0.20;
        const ex = lerp(sx, tx + th.dx * sc, k), ey = lerp(sy, ty + th.dy * sc, k);
        p.line(sx, sy, ex, ey, idx === 2 ? C4.crim : C4.violet, a * 0.75, 4 * sc, true, 0.7);
        p.line(sx, sy, ex, ey, C4.silver, a, 2 * sc, true, 0.85);
        p.line(sx, sy, ex, ey, C4.core, a, 1, true, 1.0);
        if (k > 0.75) p.starFlare(tx + th.dx * sc, ty + th.dy * sc, (idx === 2 ? 26 : 16) * sc * a, (idx === 2 ? 26 : 16) * sc * a, idx === 2 ? C4.crim : C4.violet, C4.core, a, 0.95);
      }
    });
    if (t >= 0.22 && t < 0.78) {
      p.stretchedSparks({ cx: tx, cy: ty, progress: clamp01((t - 0.22) / 0.54), count: solo ? 20 : 32, minSpd: 35 * sc, maxSpd: 155 * sc, gravity: 32 * sc, drag: 3.0, colA: C4.silver, colB: C4.crim, colCore: C4.core, seed: 19, alpha: 1 });
    }
    if (t >= 0.42) {
      drawBloodDrain(p, tx, ty, sx, sy, clamp01((t - 0.42) / 0.48), C4.violet, C4.crim, C4.core, 10, sc, 1);
    }
    p.flushBloom(0.84);
  }

  function renderV4Skill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, gy = solo ? H * 0.54 : H * 0.35;
    const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
    const dis = t < 0.72 ? 0 : easeIn(clamp01((t - 0.72) / 0.26));

    const mk = easeOutQuint(clamp01(t / 0.18));
    p.perspectiveGroundArena({ cx, cy: gy + 10 * sc, rx: (solo ? W * 0.44 : W * 0.46) * mk, persp: 0.26, t: t * 1.8, colOuter: C4.violet, colMid: C4.crim, colHi: C4.silver, colCore: C4.core, curtainH: (t >= 0.22 ? (solo ? 46 : 78) : 24) * sc * fade, curtainCount: solo ? 28 : 48, spikes: 14, alpha: fade });

    if (t >= 0.18 && t < 0.235) {
      p.impactFrame(cx, gy, t < 0.208 ? 0 : 1, C4.violet, C4.core, 0.94);
      p.flushBloom(0.95);
      return;
    }
    if (t >= 0.23) {
      const lk = easeOutQuint(clamp01((t - 0.23) / 0.12));
      // X자 교차 은빛·진홍 사슬 + 쌍둥이 테이퍼 월광 참격!
      const rw = (solo ? 44 : 112) * sc * lk, rh = (solo ? 26 : 36) * sc * lk;
      p.line(cx - rw, gy - rh, cx + rw, gy + rh, C4.crim, fade, 4 * sc, true, 0.8);
      p.line(cx + rw, gy - rh, cx - rw, gy + rh, C4.violet, fade, 4 * sc, true, 0.8);
      p.line(cx - rw, gy - rh, cx + rw, gy + rh, C4.core, fade, 1.5 * sc, true, 0.95);
      p.line(cx + rw, gy - rh, cx - rw, gy + rh, C4.core, fade, 1.5 * sc, true, 0.95);
      p.taperedArcSlash({ cx, cy: gy, rx: (solo ? 42 : 76) * sc, ry: (solo ? 24 : 36) * sc, a0: -Math.PI * 0.9, a1: Math.PI * 0.2, maxThick: 18 * sc, sweep: lk, dissolve: dis, colDark: C4.plum, colMid: C4.violet, colHi: C4.silver, colCore: C4.core, seed: 47, alpha: fade });
      p.helicalRibbon3D({ cx, baseY: gy + 10 * sc, rx: (solo ? 36 : 62) * sc, height: (solo ? 50 : 76) * sc, turns: 1.6, phase: t * 8, maxW: 3.5 * sc, frontPass: true, colMid: C4.violet, colHi: C4.crim, colCore: C4.core, alpha: fade });
      p.stretchedSparks({ cx, cy: gy, progress: clamp01((t - 0.23) / 0.64), count: solo ? 24 : 40, minSpd: 40 * sc, maxSpd: 170 * sc, gravity: 38 * sc, drag: 2.8, colA: C4.silver, colB: C4.crim, colCore: C4.core, seed: 59, alpha: fade });
    }
    p.flushBloom(0.86);
  }

  function renderV4Skill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
    const swords = [
      { x: W * 0.18, y: solo ? H * 0.56 : H * 0.35, at: 0.16 },
      { x: W * 0.82, y: solo ? H * 0.56 : H * 0.35, at: 0.24 },
      { x: W * 0.34, y: solo ? H * 0.48 : H * 0.18, at: 0.32 },
      { x: W * 0.66, y: solo ? H * 0.48 : H * 0.18, at: 0.40 },
      { x: W * 0.50, y: solo ? H * 0.62 : H * 0.32, at: 0.50 },
    ];

    if (t >= 0.495 && t < 0.545) {
      p.impactFrame(W * 0.50, swords[4].y, t < 0.52 ? 0 : 1, C4.crim, C4.core, 0.95);
      p.flushBloom(0.96);
      return;
    }
    swords.forEach((sw, i) => {
      const isMain = i === 4;
      const dropK = easeIn(clamp01((t - (sw.at - 0.12)) / 0.12));
      const curY = lerp(-30 * sc, sw.y, dropK);
      if (t >= sw.at - 0.14) {
        const beamA = t < sw.at + 0.24 ? (1 - clamp01((t - sw.at) / 0.24)) * fade : 0;
        if (beamA > 0.02) {
          p.rect(sw.x - (isMain ? 10 : 6) * sc, 0, (isMain ? 20 : 12) * sc, sw.y, C4.violet, beamA * 0.55, true, 0.65);
          p.rect(sw.x - (isMain ? 3 : 2) * sc, 0, (isMain ? 6 : 4) * sc, sw.y, C4.core, beamA, true, 0.95);
        }
        // 고딕 십자검 실루엣
        const len = (isMain ? 44 : 32) * sc;
        p.line(sw.x, curY - len, sw.x, curY, C4.crim, fade, (isMain ? 5 : 4) * sc, true, 0.75);
        p.line(sw.x, curY - len, sw.x, curY, C4.core, fade, 2 * sc, true, 0.95);
        p.line(sw.x - (isMain ? 13 : 9) * sc, curY - len * 0.72, sw.x + (isMain ? 13 : 9) * sc, curY - len * 0.72, C4.silver, fade, 2.5 * sc, true, 0.85);
        p.starFlare(sw.x, curY - len * 0.72, 9 * sc, 9 * sc, C4.crim, C4.core, fade * 0.9, 0.85);
      }
      if (t >= sw.at) {
        const pk = clamp01((t - sw.at) / 0.36);
        p.perspectiveGroundArena({ cx: sw.x, cy: sw.y + 4 * sc, rx: (isMain ? 48 : 26) * sc * easeOut(pk), persp: 0.28, t: t * 2, colOuter: C4.violet, colMid: C4.crim, colHi: C4.silver, colCore: C4.core, curtainH: (isMain ? 56 : 28) * sc * (1 - pk * 0.5), curtainCount: isMain ? 24 : 10, spikes: isMain ? 12 : 6, alpha: fade * (1 - pk * 0.5) });
        p.stretchedSparks({ cx: sw.x, cy: sw.y, progress: pk, count: isMain ? 32 : 12, minSpd: 32 * sc, maxSpd: (isMain ? 175 : 110) * sc, gravity: 45 * sc, drag: 2.8, colA: C4.silver, colB: C4.crim, colCore: C4.core, seed: 70 + i * 11, alpha: fade });
      }
    });
    if (t >= 0.58 && !solo) {
      drawBloodDrain(p, W * 0.50, H * 0.32, W * 0.50, H * 0.68, clamp01((t - 0.58) / 0.36), C4.violet, C4.crim, C4.core, 12, sc, fade);
    }
    p.flushBloom(0.90);
  }

  function renderV4Ult(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const cx = W * 0.5, moonY = solo ? H * 0.34 : H * 0.25, wingY = solo ? H * 0.48 : H * 0.42, floorY = solo ? H * 0.82 : H * 0.74;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
    const dissolve = t < 0.82 ? 0 : easeIn(clamp01((t - 0.82) / 0.18));

    p.rect(0, 0, W, H, C4.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.56 : 0.88), false, 0);

    // 1. 상단 거대 진홍 개기월식 + 360° 코로나 홍염 + 바닥 3D 고딕 장미창 마법진 + 72 수직 월광 커튼!
    const inK = easeOutQuint(clamp01(t / 0.22));
    const moonR = (solo ? 34 : 52) * sc * inK;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + t * 0.6;
      const len = moonR * (0.35 + (i % 3) * 0.22);
      p.line(cx + Math.cos(a) * moonR, moonY + Math.sin(a) * moonR, cx + Math.cos(a) * (moonR + len), moonY + Math.sin(a) * (moonR + len), i % 2 ? C4.crim : C4.violet, 0.8 * fade, i % 3 === 0 ? 3 * sc : 1.5 * sc, true, 0.8);
    }
    p.disc(cx, moonY, moonR + 3 * sc, C4.crim, fade, true, 0.9);
    p.disc(cx, moonY, moonR, C4.bg, fade, false, 0);
    // 우상단 다이아몬드 링 글린트!
    p.starFlare(cx + moonR * 0.72, moonY - moonR * 0.68, 22 * sc, 22 * sc, C4.silver, C4.core, fade, 1.0);

    p.perspectiveGroundArena({ cx, cy: floorY, rx: (solo ? W * 0.44 : W * 0.47) * inK, persp: 0.27, t: t * 1.4, colOuter: C4.violet, colMid: C4.crim, colHi: C4.silver, colCore: C4.core, curtainH: (solo ? 66 : 134) * sc * easeOut(clamp01(t / 0.34)) * fade, curtainCount: solo ? 36 : 72, spikes: 16, alpha: fade });

    if (t < 0.25) {
      p.flushBloom(0.90);
      return;
    }
    if (t >= 0.25 && t < 0.315) {
      p.impactFrame(cx, moonY + 24 * sc, t < 0.282 ? 0 : 1, C4.crim, C4.core, 1.0);
      p.flushBloom(1.0);
      return;
    }

    const ck = clamp01((t - 0.31) / 0.69);
    const open = easeOutQuint(clamp01((t - 0.31) / 0.16));

    // Back 3D Silver-Crimson Ribbons
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({ cx, baseY: floorY, rx: (solo ? 42 : 76 + r * 14) * sc * open, height: (solo ? 94 : 172) * sc * open, turns: 1.6, phase: t * (4.4 + r * 0.7) + r * 1.55, maxW: 3.5 * sc, frontPass: false, colMid: C4.plum, colHi: C4.violet, colCore: C4.core, alpha: fade * 0.9 });
    }
    // 6겹 테이퍼 은백·바이올렛·진홍 월광 대날개 아크!
    [-1, 1].forEach((side) => {
      [
        { rx: 128, ry: 74, dy: -16, th: 24, a0: -0.15, a1: -1.20, cD: C4.plum, cM: C4.violet, cH: C4.silver, cC: C4.core },
        { rx: 112, ry: 58, dy:  -2, th: 20, a0: -0.05, a1: -0.98, cD: C4.plum, cM: C4.crim,   cH: C4.silver, cC: C4.core },
        { rx:  92, ry: 44, dy:  14, th: 15, a0:  0.08, a1: -0.78, cD: C4.plum, cM: C4.violet, cH: C4.crim,   cC: C4.core },
      ].forEach((L, idx) => {
        p.taperedArcSlash({
          cx: cx + side * 6 * sc, cy: wingY + L.dy * sc,
          rx: L.rx * sc * (solo ? 0.80 : 1.0) * open, ry: L.ry * sc * (solo ? 0.80 : 1.0) * open,
          a0: side > 0 ? L.a0 : Math.PI - L.a0, a1: side > 0 ? L.a1 : Math.PI - L.a1,
          maxThick: L.th * sc * (solo ? 0.78 : 1.0), sweep: open, dissolve,
          colDark: L.cD, colMid: L.cM, colHi: L.cH, colCore: L.cC,
          seed: 200 + idx * 11 + (side > 0 ? 1 : 2), alpha: fade,
        });
      });
    });
    // Front 3D Silver-Crimson Ribbons + 80 은월 별빛 불티!
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({ cx, baseY: floorY, rx: (solo ? 42 : 76 + r * 14) * sc * open, height: (solo ? 94 : 172) * sc * open, turns: 1.6, phase: t * (4.4 + r * 0.7) + r * 1.55, maxW: 4 * sc, frontPass: true, colMid: C4.violet, colHi: r % 2 ? C4.crim : C4.silver, colCore: C4.core, alpha: fade });
    }
    p.stretchedSparks({ cx, cy: wingY, progress: clamp01(ck * 1.2), count: solo ? 42 : 80, minSpd: 48 * sc, maxSpd: 210 * sc, gravity: 24 * sc, drag: 2.2, colA: C4.silver, colB: C4.crim, colCore: C4.core, seed: 240, alpha: fade });
    p.flushBloom(0.95);
  }

  // =========================================================================
  // #03 리제 4개 PRO v2 버전(v1~v4) 전역 등록 (전부 300×400 HD 픽셀 셰이더!)
  // =========================================================================
  window.RIZE_VFX_VERSIONS = {
    v1: {
      id: "v1",
      label: "v1 · 진홍 혈연 & 박쥐 군단 (PRO v2)",
      short: "v1 블러드문",
      desc: "PRO v2 정통 흡혈 귀족! 진홍 손톱 3연섬 · 혈창 세로 관통 · 20 박쥐 군단 습격 · 블러드 문 & 6겹 박쥐 대날개",
      canvasW: 300, canvasH: 400, bgHex: C1.bg,
      PALETTE: PAL_V1, SKILLS: V1_SKILLS, createPainter: E.createProPainter,
      RENDERERS: { basic: renderV1Basic, skill1: renderV1Skill1, skill2: renderV1Skill2, ult: renderV1Ult },
    },
    v2: {
      id: "v2",
      label: "v2 · 루비 와인잔 & 진홍 장미 (PRO v2)",
      short: "v2 진홍장미",
      desc: "PRO v2 우아한 만찬! 루비 와인 채찍 · 가시덩굴 폭발 · 크리스탈 와인잔 대파쇄 · 12겹 진홍 대장미 개화 & 48 꽃잎 폭풍",
      canvasW: 300, canvasH: 400, bgHex: C2.bg,
      PALETTE: PAL_V2, SKILLS: V2_SKILLS, createPainter: E.createProPainter,
      RENDERERS: { basic: renderV2Basic, skill1: renderV2Skill1, skill2: renderV2Skill2, ult: renderV2Ult },
    },
    v3: {
      id: "v3",
      label: "v3 · 피의 대낫 & 연옥의 불꽃 (PRO v2)",
      short: "v3 연옥대낫",
      desc: "PRO v2 사신 참격! 혈낫 수평 일섬 · 연옥 불기둥 · 360° 쌍낫 데스 왈츠 · 연옥의 불꽃 초대형 X자 대낫 단죄",
      canvasW: 300, canvasH: 400, bgHex: C3.bg,
      PALETTE: PAL_V3, SKILLS: V3_SKILLS, createPainter: E.createProPainter,
      RENDERERS: { basic: renderV3Basic, skill1: renderV3Skill1, skill2: renderV3Skill2, ult: renderV3Ult },
    },
    v4: {
      id: "v4",
      label: "v4 · 은빛 월식 & 고딕 성당 (PRO v2)",
      short: "v4 진홍월식",
      desc: "PRO v2 몽환 귀족! 은빛 레이피어 3연 찌르기 · 고딕 아치 월광 사슬 · 월광검 5연 낙하 · 진홍 개기월식 & 고딕 장미창 성당",
      canvasW: 300, canvasH: 400, bgHex: C4.bg,
      PALETTE: PAL_V4, SKILLS: V4_SKILLS, createPainter: E.createProPainter,
      RENDERERS: { basic: renderV4Basic, skill1: renderV4Skill1, skill2: renderV4Skill2, ult: renderV4Ult },
    },
  };
})();
