(function () {
  // =========================================================================
  // 👑 #02 로아 (ROA) — PRO ENGINE v2 MASTERWORK SHOWCASE (300×400 HD 픽셀)
  // - 가변 두께 테이퍼 참격 + 2D fbm 노이즈 침식 소멸
  // - 픽셀화 가산 블룸 (Pixel-Quantized Additive Bloom)
  // - 5레이어 입체 구도 (바닥 원근 마법진 · 수직 빛 커튼 · 히어로 실루엣 · 3D Z정렬 리본 · 물리 스트레치 스파크)
  // - 0.06초 고속 돌입 + 2프레임 고대비 스피드라인 임팩트 프레임
  // =========================================================================

  const E = window.VFX_ENGINE_V2;
  if (!E || !window.ROA_VFX_VERSIONS) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, easeInOut, hash1 } = E;

  const PAL_PRO = [
    { key: "core",  name: "백열 순백", hex: "#FFFFFF", role: "핫 코어 · 리딩 에지" },
    { key: "goldHi", name: "태양 금빛", hex: "#FFF0A8", role: "순풍 하이라이트 · 별빛" },
    { key: "gold",  name: "선장 황금", hex: "#F5B841", role: "황금 순풍 · 나침반 · 금장" },
    { key: "crimHi", name: "진홍 섬광", hex: "#FF4D5E", role: "가산 검기 · 진홍 에너지" },
    { key: "crim",  name: "선장 진홍", hex: "#C92438", role: "해적 깃발 · 코트 진홍" },
    { key: "wine",  name: "심홍 음영", hex: "#5C0D1E", role: "폭발 외곽 · 검기 그림자" },
    { key: "aqua",  name: "발광 아쿠아", hex: "#7BF7EE", role: "해수 물보라 · 청백 깃털" },
    { key: "teal",  name: "대해 청록", hex: "#1AB8B8", role: "파도 날개 · 수직 빛커튼" },
    { key: "deep",  name: "심해 남청", hex: "#12345E", role: "해수 음영 · 연기" },
    { key: "bg",    name: "심야 해적밤", hex: "#070912", role: "배경 암전" },
  ];
  const C = Object.fromEntries(PAL_PRO.map((x) => [x.key, x.hex]));

  const PRO_SKILLS = {
    basic: {
      id: "basic", slot: "기본공격 · PRO v2", slotCls: "basic",
      name: "「크림슨 타이드 발도 · 갈고리 일섬」",
      effect: "단일 100% + 자신 반격 1회 부여",
      size: 96, frames: 8, duration: 1020,
      intent: "프로 엔진 v2 기본공격: 0.09초 입자 흡입 예비동작 → 0.07초 초고속 2겹 가변두께 테이퍼 초승달 참격(외곽 진홍·황금 + 내부 아쿠아·순백 코어) → 1프레임 임팩트 & 34개 속도 스트레치 불티 + 청백 깃털 비산 → 노이즈 침식 소멸 + 로아 발밑 3D 원근 나침반진 & 입체 3D 나선 리본(반격 1회).",
      frameDescs: [
        "F1 [예비 흡입]: 로아 주위로 황금·아쿠아 에너지 입자 18개 고속 수렴",
        "F2 [고속 발도!]: 2겹 가변 두께 테이퍼 초승달 참격이 적을 번개처럼 찢어 가름",
        "F3 [임팩트!]: 1프레임 고대비 섬광 + 34개 속도 스트레치 불티 & 청백 깃털 폭발",
        "F4 [노이즈 침식]: 참격 뒷꼬리가 2D 노이즈로 불타듯 뜯겨 나가며 분해",
        "F5 [잔광 & 회귀]: 참격 불티가 중력으로 흩어지며 로아 발밑 나침반진 점등",
        "F6 [반격 전개]: 3D 원근 황금 나침반 바닥진 + 수직 빛 커튼 상승",
        "F7 [3D 나선 리본]: 로아를 앞·뒤 입체로 휘감는 황금 순풍 리본(반격 1회) 완성",
        "F8 [여운]: 반짝이는 별빛과 깃털 잔광만 남기고 깔끔히 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG melee slash VFX sprite sheet, 8 horizontal frames (96x96px each), 'Crimson Tide Hook-Draw Slash': rapid particle suction anticipation into a razor-tapered dual-layer crescent sword slash with incandescent white leading edge (#FFFFFF), vibrant crimson-gold outer blade (#FF4D5E, #F5B841) and glowing turquoise inner wake (#7BF7EE) eroding organically with jagged noise holes into velocity-stretched flying sparks and tumbling teal-white feathers, finishing with a 3D perspective golden compass ring and rising vertical light curtain, crisp luminous pixel art with quantized additive bloom on dark midnight background (#070912)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 기본공격 VFX 스프라이트 시트, 가로 8프레임(96×96px), '크림슨 타이드 발도 · 갈고리 일섬': 고속 입자 흡입 후 끝이 바늘처럼 뾰족한 2겹 가변 두께 초승달 참격(순백 앞날 #FFFFFF · 진홍/황금 외곽 #FF4D5E/#F5B841 · 발광 아쿠아 내부 #7BF7EE), 뒷꼬리가 노이즈 침식으로 타들어가며 34개 속도 스트레치 불티와 청백 깃털 비산, 하단 3D 원근 나침반진과 수직 빛 커튼 및 3D 나선 리본, 픽셀화 가산 블룸, 배경(#070912)",
    },
    skill1: {
      id: "skill1", slot: "스킬 1 · PRO v2", slotCls: "s1",
      name: "「어비스 크러셔 · 대선장의 닻」",
      effect: "적 전체 도발 1행동(35%) + 자신 방어 +25%(2행동)",
      size: 112, frames: 10, duration: 1520,
      intent: "프로 엔진 v2 탱커 도발기: 상공 수직 강하 광선을 타고 정밀 픽셀 금장 닻이 0.12초 만에 번개처럼 낙하 → 2프레임 고대비 스피드라인 임팩트 → 3D 원근 바닥 충격파 + 48줄기 청록 수직 빛 커튼 + 중심 구멍 침식 유기적 해수 폭발 + 적 6칸 진홍 도발 크레스트 + 로아 3D 2중 나선 방어 돔(+25%).",
      frameDescs: [
        "F1 [수직 강하 예고]: 상공에서 청록·황금 강하 광선과 스미어 궤적 점화",
        "F2 [초고속 낙하]: 거대 금장 흑철 해적 닻이 고속 스미어와 함께 수직 꽂힘!",
        "F3 [2프레임 임팩트!]: 칠흑+순백 고대비 방사형 스피드라인 대충돌 히트스톱!",
        "F4 [해수 대폭발]: 비대칭 유기적 청록·순백 물보라 클러스터 + 16 방사 지면 스파이크",
        "F5 [5레이어 확산]: 3D 원근 바닥 충격진 + 48줄기 청록·황금 수직 빛 커튼 치솟음",
        "F6 [중심 침식]: 폭발 중심이 구멍 뚫리듯 분해되며 48개 속도 스트레치 물방울 비산",
        "F7 [전 적 도발]: 적 6칸에 발광 진홍·황금 도발 크레스트 & 회전 타겟 링 각인",
        "F8 [3D 방어 돔]: 로아 주위에 3D 원근 바닥진 + 앞/뒤 교차 2중 황금 방어 리본(+25%)",
        "F9 [노이즈 승화]: 닻과 수직 빛 커튼이 노이즈 침식으로 별빛 분해",
        "F10 [여운]: 잔잔한 발광 물방울과 방어 오라만 남기고 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG tank taunt VFX sprite sheet, 10 horizontal frames (112x112px each), 'Abyss Crusher — Captain's Anchor': blazing vertical drop beam and motion-smeared ornate gold-and-iron anchor slamming down into a 2-frame high-contrast radial impact frame, erupting a 3D perspective concentric ocean shockwave with 16 floor spikes, a 48-shaft vertical turquoise-and-gold pixel light curtain (#1AB8B8, #7BF7EE, #F5B841), asymmetrical hollow-out seafoam explosion clusters, velocity-stretched water droplets, and twin 3D helical golden defense ribbons around the captain, luminous crisp pixel art with quantized bloom on dark sea background (#070912)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 도발 스킬 VFX 스프라이트 시트, 가로 10프레임(112×112px), '어비스 크러셔 · 대선장의 닻': 고속 스미어 금장 흑철 닻 수직 강타 → 2프레임 고대비 스피드라인 임팩트 → 3D 원근 바닥 충격파 & 16 지면 스파이크, 48줄기 청록·황금 수직 빛 커튼(#1AB8B8·#7BF7EE·#F5B841), 중심 침식 유기적 물보라 폭발, 48개 속도 물방울, 선장 주위 3D 교차 황금 방어 리본, 픽셀화 가산 블룸, 배경(#070912)",
    },
    skill2: {
      id: "skill2", slot: "스킬 2 · PRO v2", slotCls: "s2",
      name: "「데드아이 크림슨 러시 · 선장의 4연참」",
      effect: "랜덤 4회 공격 각 90%",
      size: 112, frames: 10, duration: 1620,
      intent: "프로 엔진 v2 최상급 어택기: 적 4곳에 회전 진홍·황금 조준 링 순차 록온 → 전장을 찢는 고속 스미어 황금 돌진선과 함께 4연속 가변 두께 테이퍼 초승달 참격 연타 → 마지막 4타 피니시에 2프레임 고대비 임팩트 프레임 + 초대형 X자 교차 테이퍼 대참격 + 유기적 폭발 클러스터 + 56개 불티·깃털 폭풍!",
      frameDescs: [
        "F1 [4중 록온]: 적 4곳에 진홍·황금 정밀 조준 링 순차 수축 고정 + 로아 기류 압축",
        "F2 [1타 고속 돌진!]: 스미어 황금 궤적 + 1번 적 진홍·황금 테이퍼 초승달 일섬!",
        "F3 [2타 연쇄!]: 전장 대각선 횡단 2번 적 아쿠아·황금 역방향 테이퍼 참격!",
        "F4 [3타 가속!]: 3번 적 중앙 진홍·순백 고속 참격 + 바닥 충격파 & 24 스파크",
        "F5 [4타 임팩트 프레임!]: 2프레임 칠흑+순백 고대비 스피드라인 피니시 히트스톱!!",
        "F6 [X자 대참격!]: 적 보스 위에 초대형 진홍·황금 교차 X자 테이퍼 대참격 작렬!",
        "F7 [유기적 대폭발]: 비대칭 화염·청록 폭발 클러스터 + 56개 속도 스트레치 불티 폭발",
        "F8 [노이즈 침식]: X자 대참격과 4연 돌진선이 노이즈로 불타며 뜯겨 나감",
        "F9 [깃털 폭풍]: 10장의 청·백 삼각모 깃털과 황금 별빛이 전장을 가로지름",
        "F10 [여운]: 잔류 스파크 몇 점 반짝이며 화려하게 마무리",
      ],
      promptEn:
        "High-end 2D pixel art RPG multi-hit blitz VFX sprite sheet, 10 horizontal frames (112x112px each), 'Dead-Eye Crimson Rush — Four-Fold Captain Blitz': four shrinking crimson-gold target reticles locking sequentially, unleashed into four blazing high-speed zigzag dash smears and razor-tapered noise-eroded crescent slashes (#FF4D5E, #F5B841, #7BF7EE, #FFFFFF), culminating in a 2-frame high-contrast speedline impact frame and a colossal X-shaped dual tapered cross-slash with asymmetrical flame-and-aqua explosion bursts, 56 velocity-stretched sparks, and tumbling feathers, top-tier arcade pixel art with quantized bloom on dark background (#070912)",
      promptKo:
        "하이엔드 2D 픽셀 아트 RPG 4연타 어택 VFX 스프라이트 시트, 가로 10프레임(112×112px), '데드아이 크림슨 러시 · 선장의 4연참': 적 4곳 진홍·황금 조준 링 순차 록온 → 고속 지그재그 스미어 돌진 & 4연속 가변 두께 노이즈 침식 테이퍼 초승달 참격(#FF4D5E·#F5B841·#7BF7EE·#FFFFFF) → 4타째 2프레임 고대비 스피드라인 임팩트 + 초대형 X자 교차 테이퍼 대참격 + 비대칭 폭발 + 56개 속도 스트레치 불티·깃털 폭풍, 픽셀화 가산 블룸, 배경(#070912)",
    },
    ult: {
      id: "ult", slot: "궁극기 · PRO v2 마스터피스", slotCls: "ult",
      name: "「대항해의 패왕 · 크림슨 템페스트」",
      effect: "아군 전체 공·방 +15%(3라운드) + 자신 반격 3회",
      size: 128, frames: 12, duration: 3500,
      intent: "프로 엔진 v2 5레이어 풀스택 궁극기: ① 초대형 3D 원근 8방위 황금 나침반 마법진 + 72줄기 수직 청록·황금 빛 커튼 + 50개 입자 중앙 흡입 → ② 2프레임 칠흑+순백 방사형 스피드라인 임팩트 프레임 → ③ 화면 끝까지 펼쳐지는 6겹 테이퍼 쌍둥이 파도·순풍 대날개 아크 + 중앙 정밀 진홍·황금 패왕 해적 깃발 + 앞/뒤 Z정렬 4줄기 3D 나선 리본 + 80개 물리 스트레치 불티·별빛·16장 청백 깃털 + 로아 3D 3반격 칼날!",
      frameDescs: [
        "F1 [천해 개방]: 심야 해적밤 암전 속 바닥에 3D 원근 8방위 황금 나침반 마법진 전개",
        "F2 [빛 커튼 & 흡입]: 바닥 링에서 64줄기 청록·황금 수직 빛 커튼 치솟고 50 입자 중앙 흡입",
        "F3 [압축 임계]: 중앙 에너지 코어 백열 팽창 & 바닥 방사형 스파이크 16개 점등",
        "F4 [2프레임 임팩트!]: 칠흑+순백·진홍 28가닥 방사형 스피드라인 고대비 히트스톱!!",
        "F5 [대날개 & 패왕기!]: 화면 좌우 끝까지 6겹 테이퍼 청록·황금 대파도 날개 아크 폭발 전개!",
        "F6 [5레이어 절정]: 중앙 진홍·황금 패왕 해적 깃발 + 72줄기 수직 빛 커튼 + 4줄기 3D 교차 리본!",
        "F7 [아군 대항해 버프]: 아군 6칸 전체에 수직 황금·아쿠아 버프 빛기둥 & 바닥 오라 링 점등",
        "F8 [3반격 칼날 각성]: 로아 주위 3D 원근 궤도에 3자루 발광 반격 칼날 고속 선회(반격 3회)",
        "F9 [파티클 클라이맥스]: 80개 속도 스트레치 황금 불티 · 4각 별빛 · 16장 청백 삼각모 깃털 비상!",
        "F10 [2차 성광 펄스]: 깃발 정상 북극성에서 눈부신 순백·황금 2차 십자 광휘 확산",
        "F11 [노이즈 침식 승화]: 대날개 아크와 3D 리본이 2D 노이즈로 불타며 화려하게 분해",
        "F12 [여운]: 밤바다 위로 반짝이는 별빛과 청백 깃털 몇 장만 남기며 웅장히 마무리",
      ],
      promptEn:
        "Masterpiece 2D pixel art RPG ultimate skill VFX sprite sheet, 12 horizontal frames (128x128px each), 'Crimson Tempest — Sovereign of the Grand Sea': 5-layer depth composition featuring (1) a colossal 3D-perspective ornate 8-point golden nautical compass magic circle on the ground plane with 16 radial floor impact spikes, (2) a dense 72-shaft vertical rising pixel light curtain in turquoise and gold (#1AB8B8, #7BF7EE, #F5B841), (3) a 2-frame high-contrast radial speedline impact flash unfolding colossal symmetrical twin 6-layered tapered tidal-and-golden-wind wing arcs spanning full width behind a towering billowing crimson-and-gold sovereign pirate flag (#C92438, #FF4D5E, #FFFFFF), (4) four 3D z-sorted helical swirling golden and aqua energy ribbons wrapping around center, and (5) 80 velocity-stretched sparkling embers, 4-point star flares, and 16 drifting teal-white pirate plume feathers, ultra-crisp modern pixel art with jewel-like quantized additive bloom on deep midnight navy background (#070912)",
      promptKo:
        "최상급 2D 픽셀 아트 RPG 궁극기 VFX 스프라이트 시트, 가로 12프레임(128×128px), '대항해의 패왕 · 크림슨 템페스트': 5레이어 입체 구성 — ① 바닥 3D 원근 8방위 황금 나침반 마법진과 16 지면 충격 스파이크, ② 바닥에서 치솟는 72줄기 청록·황금 수직 빛 커튼(#1AB8B8·#7BF7EE·#F5B841), ③ 2프레임 고대비 스피드라인 임팩트 후 화면 전체 폭으로 펼쳐지는 6겹 가변 두께 테이퍼 파도·황금 순풍 쌍둥이 대날개 아크와 중앙 진홍·황금 패왕 해적 깃발(#C92438·#FF4D5E·#FFFFFF), ④ 앞/뒤 입체로 휘감는 4줄기 3D 교차 리본, ⑤ 80개 속도 스트레치 불티·4각 별빛·16장 청백 깃털, 보석처럼 눈부신 픽셀화 가산 블룸, 배경(#070912)",
    },
  };

  // 고디테일 픽셀 금장 흑철 닻 (엔진 v2 버전)
  function drawProAnchor(p, cx, cy, s, alpha) {
    if (alpha <= 0.02) return;
    // 상단 금장 고리
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      p.rect(cx + Math.cos(a) * 7 * s - 1, cy - 28 * s + Math.sin(a) * 7 * s - 1, 3, 3, C.gold, alpha, true, 0.7);
    }
    // 중앙 기둥 (외곽 심해 남청 + 강철 + 순백 금장 능선)
    p.rect(cx - 4 * s, cy - 21 * s, 8 * s, 40 * s, C.deep, alpha, false, 0.15);
    p.rect(cx - 2.5 * s, cy - 20 * s, 5 * s, 38 * s, C.gold, alpha, false, 0.45);
    p.rect(cx - 1 * s, cy - 20 * s, 2 * s, 38 * s, C.core, alpha, true, 0.85);
    // 가로 횡봉
    p.rect(cx - 18 * s, cy - 13 * s, 36 * s, 6 * s, C.deep, alpha, false, 0.15);
    p.rect(cx - 17 * s, cy - 12 * s, 34 * s, 4 * s, C.gold, alpha, false, 0.55);
    p.rect(cx - 15 * s, cy - 12 * s, 30 * s, 1.5 * s, C.core, alpha, true, 0.85);
    // 하단 거대 테이퍼 U자 닻날!
    p.taperedArcSlash({
      cx, cy: cy + 5 * s, rx: 22 * s, ry: 18 * s,
      a0: 0.12, a1: Math.PI - 0.12,
      maxThick: 7 * s, sweep: 1, dissolve: 0,
      colDark: C.deep, colMid: C.teal, colHi: C.gold, colCore: C.core,
      seed: 3, alpha,
    });
    // 양쪽 닻날 끝 빛나는 화살촉
    p.starFlare(cx - 21 * s, cy + 7 * s, 7 * s, 7 * s, C.aqua, C.core, alpha, 0.85);
    p.starFlare(cx + 21 * s, cy + 7 * s, 7 * s, 7 * s, C.aqua, C.core, alpha, 0.85);
  }

  // 고디테일 펄럭이는 패왕 해적 깃발 (엔진 v2 버전)
  function drawProFlag(p, poleX, topY, poleH, flagW, flagH, t, alpha, dissolve = 0) {
    if (alpha <= 0.02 || flagW < 4) return;
    // 빛나는 황금 깃대
    p.rect(poleX - 3, topY, 6, poleH, C.wine, alpha, false, 0.15);
    p.rect(poleX - 2, topY, 4, poleH, C.gold, alpha, false, 0.65);
    p.rect(poleX - 1, topY, 2, poleH, C.core, alpha, true, 0.9);
    p.starFlare(poleX, topY - 3, 14, 18, C.goldHi, C.core, alpha, 0.95);

    // 펄럭이는 진홍·황금 패왕 깃발 천 (노이즈 침식 + 주름 음영 + 금장 테두리!)
    for (let x = 2; x < flagW; x += 2) {
      const u = x / flagW;
      const wave = Math.sin(u * 5.8 - t * 12) * (3 + u * 6.5);
      const y0 = topY + 5 + wave;
      const vCut = u > 0.78 ? ((u - 0.78) / 0.22) * (flagH * 0.42) : 0;
      const shade = Math.cos(u * 5.8 - t * 12);
      for (let y = 0; y < flagH; y += 2) {
        if (vCut > 0 && Math.abs(y - flagH * 0.5) < vCut) continue;
        if (dissolve > 0) {
          const n = p.fbm(u * 6 - dissolve * 3, (y / flagH) * 5);
          if (1 - dissolve * 1.25 + (n - 0.5) * 0.75 <= 0) continue;
        }
        const isBorder = y <= 2 || y >= flagH - 4 || x <= 4 || x >= flagW - 4;
        const col = isBorder ? (shade > 0.2 ? C.goldHi : C.gold) : (shade > 0.35 ? C.crimHi : shade > -0.25 ? C.crim : C.wine);
        p.rect(poleX + x, y0 + y, 2, 2, col, alpha, isBorder, isBorder ? 0.75 : 0.25);
      }
    }
    // 깃발 중앙 발광 황금 해골 & 쌍검 크레스트!
    const ex = poleX + flagW * 0.43;
    const ey = topY + 5 + flagH * 0.48 + Math.sin(0.43 * 5.8 - t * 12) * 5.5;
    if (dissolve < 0.65) {
      const ea = alpha * (1 - dissolve / 0.65);
      p.line(ex - 14, ey - 9, ex + 14, ey + 9, C.gold, ea, 3, true, 0.8);
      p.line(ex + 14, ey - 9, ex - 14, ey + 9, C.gold, ea, 3, true, 0.8);
      p.line(ex - 14, ey - 9, ex + 14, ey + 9, C.core, ea, 1, true, 0.9);
      p.line(ex + 14, ey - 9, ex - 14, ey + 9, C.core, ea, 1, true, 0.9);
      p.disc(ex, ey - 2, 7.5, C.goldHi, ea, false, 0.55);
      p.rect(ex - 4, ey + 3, 8, 4, C.goldHi, ea, false, 0.45);
      p.rect(ex - 4, ey - 3, 3, 3, C.wine, ea, false, 0);
      p.rect(ex + 1, ey - 3, 3, 3, C.wine, ea, false, 0);
      p.starFlare(ex, ey - 1, 9, 9, C.gold, C.core, ea * 0.85, 0.75);
    }
  }

  // ── [1] 기본공격: 크림슨 타이드 발도 · 갈고리 일섬 ──
  function renderProBasic(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sx = solo ? W * 0.30 : W * 0.50;
    const sy = solo ? H * 0.78 : H * 0.68;
    const tx = solo ? W * 0.58 : W * 0.50;
    const ty = solo ? H * 0.40 : H * 0.35;
    const sc = W / 300;

    // 1. 0.00~0.11: 고속 예비 흡입 (18개 황금·아쿠아 입자가 로아로 급수렴!)
    if (t < 0.14) {
      const k = easeIn(clamp01(t / 0.11));
      const a = t < 0.11 ? 1 : 1 - (t - 0.11) / 0.03;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + 0.2;
        const d = (42 * sc) * (1 - k);
        p.line(sx + Math.cos(ang) * (d + 8 * sc), sy + Math.sin(ang) * (d + 8 * sc), sx + Math.cos(ang) * d, sy + Math.sin(ang) * d, i % 2 ? C.gold : C.aqua, a * 0.85, 1, true, 0.7);
      }
      p.starFlare(sx, sy, (8 + k * 14) * sc, (8 + k * 14) * sc, C.goldHi, C.core, a, 0.85);
    }

    // 2. 0.10~0.68: 초고속 2겹 가변 두께 테이퍼 초승달 참격 + 노이즈 침식 소멸!
    if (t >= 0.10 && t < 0.72) {
      const sweep = easeOutQuint(clamp01((t - 0.10) / 0.09)); // 단 0.09초 만에 번개처럼 찢어 가름!!
      const dissolve = t < 0.22 ? 0 : easeIn(clamp01((t - 0.22) / 0.46));
      // 1프레임 임팩트 플래시!
      if (t >= 0.14 && t < 0.19) {
        p.starFlare(tx, ty, 58 * sc, 26 * sc, C.crimHi, C.core, 1, 1.0);
        p.line(tx - 62 * sc, ty + 24 * sc, tx + 62 * sc, ty - 24 * sc, C.core, 1, 2, true, 0.95);
      }
      // 바깥 메인 진홍·황금 광폭 테이퍼 초승달!
      p.taperedArcSlash({
        cx: tx - 6 * sc, cy: ty + 10 * sc,
        rx: (solo ? 42 : 68) * sc, ry: (solo ? 32 : 52) * sc,
        a0: -Math.PI * 0.92, a1: Math.PI * 0.24,
        maxThick: (solo ? 16 : 24) * sc,
        sweep, dissolve,
        colDark: C.wine, colMid: C.crimHi, colHi: C.gold, colCore: C.core,
        seed: 7, alpha: 1,
      });
      // 안쪽 날카로운 아쿠아·순백 2중 해수 검기!
      p.taperedArcSlash({
        cx: tx - 2 * sc, cy: ty + 6 * sc,
        rx: (solo ? 32 : 52) * sc, ry: (solo ? 24 : 38) * sc,
        a0: -Math.PI * 0.82, a1: Math.PI * 0.18,
        maxThick: (solo ? 9 : 13) * sc,
        sweep: easeOutQuint(clamp01((t - 0.12) / 0.09)),
        dissolve: clamp01(dissolve * 1.15),
        colDark: C.deep, colMid: C.teal, colHi: C.aqua, colCore: C.core,
        seed: 13, alpha: 0.95,
      });
    }

    // 3. 0.15~0.76: 34개 속도 스트레치 불티 + 6장 청백 삼각모 깃털 비산!
    if (t >= 0.15 && t < 0.78) {
      const pk = clamp01((t - 0.15) / 0.62);
      p.stretchedSparks({
        cx: tx, cy: ty, progress: pk, count: solo ? 22 : 34,
        minSpd: 36 * sc, maxSpd: 145 * sc, gravity: 48 * sc, drag: 3.1,
        colA: C.goldHi, colB: C.aqua, colCore: C.core, seed: 21, alpha: 1,
      });
      for (let i = 0; i < 6; i++) {
        const a = -0.7 + (i / 5) * 2.2;
        const d = (14 + easeOut(pk) * 58) * sc;
        p.pixelFeather(tx + Math.cos(a) * d, ty + Math.sin(a) * d + pk * pk * 18 * sc, a + pk * 2, 10 * sc, C.teal, C.aqua, C.core, 1 - pk);
      }
    }

    // 4. 0.44~1.00: 로아 발밑 3D 원근 나침반진 + 수직 빛 커튼 + 3D 나선 리본 (반격 1회!)
    if (t >= 0.44) {
      const rk = easeOut(clamp01((t - 0.44) / 0.22));
      const fade = t < 0.84 ? 1 : 1 - (t - 0.84) / 0.16;
      const rx = (solo ? 26 : 38) * sc * rk;
      p.helicalRibbon3D({ cx: sx, baseY: sy + 10 * sc, rx: rx * 0.85, height: 34 * sc * rk, turns: 1.4, phase: t * 9, maxW: 3 * sc, frontPass: false, colMid: C.teal, colHi: C.gold, colCore: C.core, alpha: fade });
      p.perspectiveGroundArena({ cx: sx, cy: sy + 12 * sc, rx, persp: 0.30, t: t * 2, colOuter: C.teal, colMid: C.gold, colHi: C.goldHi, colCore: C.core, curtainH: 26 * sc * rk, curtainCount: 22, spikes: 8, alpha: fade });
      p.helicalRibbon3D({ cx: sx, baseY: sy + 10 * sc, rx: rx * 0.85, height: 34 * sc * rk, turns: 1.4, phase: t * 9, maxW: 3.5 * sc, frontPass: true, colMid: C.gold, colHi: C.goldHi, colCore: C.core, alpha: fade });
    }

    p.flushBloom(0.75);
  }

  // ── [2] 스킬 1: 어비스 크러셔 · 대선장의 닻 ──
  function renderProSkill1(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const hitY = solo ? H * 0.58 : H * 0.36;
    const sy = solo ? H * 0.80 : H * 0.68;
    const sc = W / 300;
    const fade = t < 0.82 ? 1 : 1 - (t - 0.82) / 0.18;

    // 1. 0.00~0.16: 고속 수직 강하 광선 + 스미어 금장 닻 낙하!
    const dropK = easeIn(clamp01(t / 0.16));
    const ay = lerp(-40 * sc, hitY - 12 * sc, dropK);
    if (t < 0.36) {
      const ba = t < 0.16 ? 0.85 : (1 - (t - 0.16) / 0.20) * 0.85;
      p.rect(cx - 12 * sc, 0, 24 * sc, hitY + 12 * sc, C.teal, ba * 0.42, true, 0.5);
      p.rect(cx - 4 * sc, 0, 8 * sc, hitY + 12 * sc, C.aqua, ba * 0.78, true, 0.75);
      p.rect(cx - 1.5 * sc, 0, 3 * sc, hitY + 12 * sc, C.core, ba, true, 0.95);
    }

    // 2. 0.16~0.215: 2프레임 고대비 스피드라인 임팩트 프레임!!
    if (t >= 0.16 && t < 0.215) {
      p.impactFrame(cx, hitY, t < 0.188 ? 0 : 1, C.aqua, C.core, 0.92);
      drawProAnchor(p, cx, hitY - 12 * sc, (solo ? 0.75 : 1.15) * sc, 1);
      p.flushBloom(0.95);
      return;
    }

    // 3. 0.21~0.98: 5레이어 대충격! 바닥 원근 충격진 + 48 수직 해수 빛 커튼 + 유기적 물보라 폭발!
    if (t >= 0.21) {
      const sk = clamp01((t - 0.21) / 0.79);
      const arenaIn = easeOutQuint(clamp01((t - 0.21) / 0.18));
      p.perspectiveGroundArena({
        cx, cy: hitY + 10 * sc,
        rx: (solo ? W * 0.44 : W * 0.46) * arenaIn,
        persp: 0.28, t: t * 1.8,
        colOuter: C.teal, colMid: C.aqua, colHi: C.goldHi, colCore: C.core,
        curtainH: (solo ? 42 : 76) * sc * (1 - sk * 0.45),
        curtainCount: solo ? 28 : 48,
        spikes: 16, alpha: fade,
      });
      // 유기적 비대칭 해수·순백 폭발 클러스터 (중심 침식 구멍!)
      p.organicBurst({
        cx, cy: hitY + 4 * sc,
        progress: clamp01((t - 0.21) / 0.48),
        scale: (solo ? 36 : 58) * sc, clusters: 14,
        colSmoke: C.deep, colDark: C.teal, colMid: C.aqua, colHi: C.goldHi, colCore: C.core,
        seed: 19, alpha: fade,
      });
      // 48개 속도 스트레치 물방울·황금 스파크
      p.stretchedSparks({
        cx, cy: hitY + 4 * sc,
        progress: clamp01((t - 0.21) / 0.68), count: solo ? 28 : 48,
        minSpd: 40 * sc, maxSpd: 160 * sc, gravity: 78 * sc, drag: 2.6,
        colA: C.aqua, colB: C.goldHi, colCore: C.core, seed: 31, alpha: fade,
      });
    }

    // 금장 닻 본체
    drawProAnchor(p, cx, ay, (solo ? 0.75 : 1.15) * sc, fade * (t < 0.70 ? 1 : 1 - (t - 0.70) / 0.25));

    // 적 6칸 진홍·황금 도발 크레스트 + 로아 3D 2중 방어 돔(+25%)
    if (t >= 0.34) {
      const dk = easeOut(clamp01((t - 0.34) / 0.20));
      if (!solo) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ex) => {
          [H * 0.16, H * 0.35].forEach((ey) => {
            p.starFlare(ex, ey - 10 * sc, 9 * sc * dk, 9 * sc * dk, C.crimHi, C.core, fade * 0.9, 0.75);
          });
        });
      }
      // 로아 3D 교차 2중 황금 방어 돔
      const rx = (solo ? 24 : 40) * sc * dk;
      p.helicalRibbon3D({ cx, baseY: sy + 12 * sc, rx, height: 42 * sc * dk, turns: 1.8, phase: t * 8, maxW: 3.5 * sc, frontPass: false, colMid: C.teal, colHi: C.aqua, colCore: C.core, alpha: fade });
      p.perspectiveGroundArena({ cx, cy: sy + 14 * sc, rx: rx * 1.1, persp: 0.28, t: -t * 2, colOuter: C.gold, colMid: C.aqua, colHi: C.goldHi, colCore: C.core, curtainH: 30 * sc * dk, curtainCount: 20, spikes: 8, alpha: fade });
      p.helicalRibbon3D({ cx, baseY: sy + 12 * sc, rx, height: 42 * sc * dk, turns: 1.8, phase: t * 8, maxW: 4 * sc, frontPass: true, colMid: C.gold, colHi: C.goldHi, colCore: C.core, alpha: fade });
    }

    p.flushBloom(0.82);
  }

  // ── [3] 스킬 2: 데드아이 크림슨 러시 · 선장의 4연참 (최상급 어택기!) ──
  function renderProSkill2(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const sc = W / 300;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
    const origin = { x: W * 0.50, y: solo ? H * 0.88 : H * 0.68 };
    const targets = solo
      ? [
          { x: W * 0.26, y: H * 0.32, at: 0.22 },
          { x: W * 0.74, y: H * 0.26, at: 0.35 },
          { x: W * 0.32, y: H * 0.60, at: 0.48 },
          { x: W * 0.62, y: H * 0.46, at: 0.62 },
        ]
      : [
          { x: W * 0.21, y: H * 0.35, at: 0.22 },
          { x: W * 0.79, y: H * 0.16, at: 0.35 },
          { x: W * 0.50, y: H * 0.35, at: 0.48 },
          { x: W * 0.50, y: H * 0.16, at: 0.62 },
        ];

    // 1. 0.00~0.24: 적 4곳 진홍·황금 정밀 조준 링 순차 록온 + 로아 기류 압축
    targets.forEach((tg, i) => {
      const lockAt = i * 0.04;
      if (t >= lockAt && t < tg.at + 0.04) {
        const lk = easeOut(clamp01((t - lockAt) / 0.10));
        const rr = (solo ? 18 : 26) * sc * (1.8 - lk * 0.8);
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2 + t * 6;
          p.px(tg.x + Math.cos(a) * rr, tg.y + Math.sin(a) * rr, k % 3 === 0 ? C.goldHi : C.crimHi, 0.9, true, 0.7);
        }
        p.starFlare(tg.x, tg.y, 7 * sc, 7 * sc, C.crimHi, C.core, 0.9, 0.75);
      }
    });

    // 2. 0.615~0.665: 마지막 4타 피니시 2프레임 고대비 스피드라인 임팩트 프레임!!
    if (t >= 0.615 && t < 0.665) {
      const fin = targets[3];
      p.impactFrame(fin.x, fin.y, t < 0.64 ? 0 : 1, C.crimHi, C.core, 0.95);
      p.flushBloom(0.95);
      return;
    }

    // 3. 4연속 초고속 스미어 돌진선 + 가변 두께 노이즈 침식 테이퍼 참격!
    targets.forEach((tg, i) => {
      const prev = i === 0 ? origin : targets[i - 1];
      const dashAt = tg.at - 0.07;
      const isLast = i === 3;

      // 초고속 황금·진홍 스미어 돌진선
      if (t >= dashAt) {
        const dk = easeOutQuint(clamp01((t - dashAt) / 0.07));
        const trA = clamp01(1 - (t - tg.at) / 0.42) * fade;
        if (trA > 0.02) {
          const ex = lerp(prev.x, tg.x, dk);
          const ey = lerp(prev.y, tg.y, dk);
          p.line(prev.x, prev.y, ex, ey, C.crimHi, trA * 0.75, 4 * sc, true, 0.65);
          p.line(prev.x, prev.y, ex, ey, C.goldHi, trA, 2 * sc, true, 0.85);
          p.line(prev.x, prev.y, ex, ey, C.core, trA, 1, true, 0.95);
        }
      }

      // 타격 순간 가변 두께 테이퍼 참격 + 물리 스파크!
      if (t >= tg.at) {
        const sweep = easeOutQuint(clamp01((t - tg.at) / 0.07));
        const dissolve = t < tg.at + 0.09 ? 0 : easeIn(clamp01((t - tg.at - 0.09) / (isLast ? 0.30 : 0.22)));
        const pk = clamp01((t - tg.at) / (isLast ? 0.38 : 0.30));

        if (isLast) {
          // 4타 초대형 X자 교차 2중 테이퍼 대참격!!
          p.taperedArcSlash({
            cx: tg.x, cy: tg.y, rx: (solo ? 46 : 74) * sc, ry: (solo ? 24 : 38) * sc,
            a0: -Math.PI * 0.92, a1: Math.PI * 0.14,
            maxThick: (solo ? 18 : 26) * sc, sweep, dissolve,
            colDark: C.wine, colMid: C.crimHi, colHi: C.goldHi, colCore: C.core, seed: 41, alpha: fade,
          });
          p.taperedArcSlash({
            cx: tg.x, cy: tg.y, rx: (solo ? 46 : 74) * sc, ry: (solo ? 24 : 38) * sc,
            a0: Math.PI * 0.86, a1: -Math.PI * 0.20,
            maxThick: (solo ? 16 : 22) * sc, sweep, dissolve,
            colDark: C.deep, colMid: C.teal, colHi: C.aqua, colCore: C.core, seed: 53, alpha: fade,
          });
          // 비대칭 유기적 폭발 클러스터 + 56개 속도 스파크 + 10장 깃털 폭풍!
          p.organicBurst({
            cx: tg.x, cy: tg.y, progress: pk, scale: (solo ? 34 : 52) * sc, clusters: 14,
            colSmoke: C.wine, colDark: C.crim, colMid: C.crimHi, colHi: C.goldHi, colCore: C.core,
            seed: 61, alpha: fade,
          });
          p.stretchedSparks({
            cx: tg.x, cy: tg.y, progress: pk, count: solo ? 32 : 56,
            minSpd: 45 * sc, maxSpd: 185 * sc, gravity: 48 * sc, drag: 2.8,
            colA: C.goldHi, colB: C.crimHi, colCore: C.core, seed: 71, alpha: fade,
          });
          for (let f = 0; f < 10; f++) {
            const a = (f / 10) * Math.PI * 2 + 0.3;
            const d = (14 + easeOut(pk) * 76) * sc;
            p.pixelFeather(tg.x + Math.cos(a) * d, tg.y + Math.sin(a) * d * 0.8 + pk * pk * 22 * sc, a + pk * 2.5, 11 * sc, C.teal, C.aqua, C.core, (1 - pk) * fade);
          }
        } else {
          // 1~3타 교차 테이퍼 초승달 참격 + 바닥 소형 충격진 + 24 스파크!
          const flip = i % 2 === 0;
          p.taperedArcSlash({
            cx: tg.x, cy: tg.y, rx: (solo ? 28 : 42) * sc, ry: (solo ? 20 : 30) * sc,
            a0: flip ? -Math.PI * 0.90 : -Math.PI * 0.10,
            a1: flip ? Math.PI * 0.25 : Math.PI * 1.05,
            maxThick: (solo ? 13 : 18) * sc, sweep, dissolve,
            colDark: C.wine, colMid: i === 1 ? C.teal : C.crimHi, colHi: i === 1 ? C.aqua : C.goldHi, colCore: C.core,
            seed: 10 + i * 7, alpha: fade,
          });
          p.stretchedSparks({
            cx: tg.x, cy: tg.y, progress: pk, count: solo ? 14 : 24,
            minSpd: 32 * sc, maxSpd: 120 * sc, gravity: 38 * sc, drag: 3.2,
            colA: i === 1 ? C.aqua : C.goldHi, colB: C.crimHi, colCore: C.core, seed: 20 + i * 9, alpha: fade,
          });
        }
      }
    });

    p.flushBloom(0.85);
  }

  // ── [4] 궁극기: 대항해의 패왕 · 크림슨 템페스트 (5레이어 풀스택 마스터피스!) ──
  function renderProUlt(p, W, H, t, opts = {}) {
    const solo = !!opts.soloSprite;
    const cx = W * 0.5;
    const sc = W / 300;
    const floorY = solo ? H * 0.82 : H * 0.74;
    const wingY = solo ? H * 0.46 : H * 0.40;
    const fade = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
    const dissolve = t < 0.82 ? 0 : easeIn(clamp01((t - 0.82) / 0.18));

    // 0. 깊은 심야 밤바다 암전
    p.rect(0, 0, W, H, C.bg, (t < 0.08 ? t / 0.08 : fade) * (solo ? 0.52 : 0.84), false, 0);

    // 1. ACT 1 (0.00~0.25): 초대형 3D 원근 8방위 나침반 마법진 개방 + 50 입자 중앙 흡입!
    const arenaK = easeOutQuint(clamp01(t / 0.22));
    const arenaRx = (solo ? W * 0.45 : W * 0.47) * arenaK;
    p.perspectiveGroundArena({
      cx, cy: floorY, rx: arenaRx, persp: 0.27, t: t * 1.5,
      colOuter: C.teal, colMid: C.gold, colHi: C.goldHi, colCore: C.core,
      curtainH: (solo ? 66 : 128) * sc * easeOut(clamp01(t / 0.36)) * fade,
      curtainCount: solo ? 36 : 72,
      spikes: 16, alpha: fade,
    });

    if (t < 0.25) {
      const k = easeIn(clamp01(t / 0.24));
      for (let i = 0; i < (solo ? 26 : 50); i++) {
        const a = (i / 50) * Math.PI * 2 + hash1(i * 17) * 0.3;
        const d = (145 * sc) * (1 - k) * (0.6 + hash1(i * 31) * 0.6);
        const x0 = cx + Math.cos(a) * (d + 12 * sc);
        const y0 = wingY + Math.sin(a) * (d + 12 * sc);
        const x1 = cx + Math.cos(a) * d;
        const y1 = wingY + Math.sin(a) * d;
        p.line(x0, y0, x1, y1, i % 2 ? C.goldHi : C.aqua, 0.85, 1, true, 0.75);
      }
      p.starFlare(cx, wingY, (16 + k * 34) * sc, (16 + k * 34) * sc, C.goldHi, C.core, 1, 0.95);
      p.flushBloom(0.85);
      return;
    }

    // 2. ACT 2 (0.25~0.315): 2프레임 고대비 칠흑+순백 스피드라인 임팩트 프레임!!
    if (t >= 0.25 && t < 0.315) {
      p.impactFrame(cx, wingY, t < 0.282 ? 0 : 1, C.crimHi, C.core, 1.0);
      p.flushBloom(1.0);
      return;
    }

    // 3. ACT 3 (0.31~1.00): 5레이어 풀스택 마스터피스 클라이맥스!!
    const ck = clamp01((t - 0.31) / 0.69);
    const wingOpen = easeOutQuint(clamp01((t - 0.31) / 0.16));

    // [Layer 1-B] 뒷면 3D 교차 리본 4줄기 (Back Pass)
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({
        cx, baseY: floorY, rx: (solo ? 42 : 76 + r * 14) * sc * wingOpen,
        height: (solo ? 92 : 168) * sc * wingOpen,
        turns: 1.5 + (r % 2) * 0.5, phase: t * (4.5 + r * 0.8) + r * 1.55,
        maxW: (3 + (r % 2)) * sc, frontPass: false,
        colMid: r % 2 === 0 ? C.teal : C.crim, colHi: r % 2 === 0 ? C.aqua : C.gold, colCore: C.core,
        alpha: fade * 0.9,
      });
    }

    // [Layer 2] 화면 좌우 끝까지 펼쳐지는 6겹 가변 두께 테이퍼 쌍둥이 파도·황금순풍 대날개 아크!!
    [-1, 1].forEach((side) => {
      const layers = [
        { rx: 126, ry: 72, dy: -16, th: 24, a0: -0.15, a1: -1.18, cD: C.deep, cM: C.teal,   cH: C.aqua,   cC: C.core },
        { rx: 112, ry: 58, dy:  -2, th: 20, a0: -0.05, a1: -0.96, cD: C.wine, cM: C.crimHi, cH: C.goldHi, cC: C.core },
        { rx:  94, ry: 44, dy:  14, th: 16, a0:  0.08, a1: -0.78, cD: C.deep, cM: C.teal,   cH: C.gold,   cC: C.core },
      ];
      layers.forEach((L, idx) => {
        const a0 = side > 0 ? L.a0 : Math.PI - L.a0;
        const a1 = side > 0 ? L.a1 : Math.PI - L.a1;
        p.taperedArcSlash({
          cx: cx + side * 6 * sc, cy: wingY + L.dy * sc,
          rx: L.rx * sc * (solo ? 0.82 : 1.0) * wingOpen,
          ry: L.ry * sc * (solo ? 0.82 : 1.0) * wingOpen,
          a0, a1,
          maxThick: L.th * sc * (solo ? 0.78 : 1.0),
          sweep: wingOpen, dissolve,
          colDark: L.cD, colMid: L.cM, colHi: L.cH, colCore: L.cC,
          seed: 80 + idx * 11 + (side > 0 ? 1 : 2), alpha: fade,
        });
      });
    });

    // [Layer 3] 중앙 고정밀 패왕 진홍·황금 해적 깃발!
    const poleH = (solo ? H * 0.56 : H * 0.44) * wingOpen;
    const flagW = (solo ? W * 0.42 : W * 0.40) * wingOpen;
    const flagH = (solo ? H * 0.25 : H * 0.19);
    drawProFlag(p, cx - 10 * sc, floorY - poleH - 18 * sc, poleH, flagW, flagH, t, fade, dissolve);

    // [Layer 4] 앞면 3D 교차 리본 4줄기 (Front Pass — 깃발 앞을 눈부시게 감싸며 상승!)
    for (let r = 0; r < 4; r++) {
      p.helicalRibbon3D({
        cx, baseY: floorY, rx: (solo ? 42 : 76 + r * 14) * sc * wingOpen,
        height: (solo ? 92 : 168) * sc * wingOpen,
        turns: 1.5 + (r % 2) * 0.5, phase: t * (4.5 + r * 0.8) + r * 1.55,
        maxW: (3.5 + (r % 2)) * sc, frontPass: true,
        colMid: r % 2 === 0 ? C.aqua : C.gold, colHi: r % 2 === 0 ? C.aqua : C.goldHi, colCore: C.core,
        alpha: fade,
      });
    }

    // [Layer 5] 80개 속도 스트레치 황금·아쿠아 불티 + 16장 청백 깃털 + 아군 버프 + 로아 3반격 칼날!
    p.stretchedSparks({
      cx, cy: wingY, progress: clamp01(ck * 1.25), count: solo ? 42 : 80,
      minSpd: 48 * sc, maxSpd: 210 * sc, gravity: 32 * sc, drag: 2.2,
      colA: C.goldHi, colB: C.aqua, colCore: C.core, seed: 99, alpha: fade,
    });
    for (let i = 0; i < (solo ? 10 : 16); i++) {
      const fx = (((i * 41 + 9) % 94 + 3) / 100 + ck * 0.25 * (i % 2 ? 1 : -1) + 1) % 1 * W;
      const fy = (((i * 29 + 13) % 88 + 6) / 100 - ck * 0.35 + 1) % 1 * H;
      p.pixelFeather(fx, fy, 0.4 + Math.sin(t * 5 + i) * 0.5, 11 * sc, C.teal, C.aqua, C.core, fade * 0.92);
    }

    // 아군 전체 상승 버프 빛기둥 & 로아 3D 3반격 칼날
    if (t >= 0.46) {
      const bk = easeOut(clamp01((t - 0.46) / 0.20));
      if (!solo) {
        [W * 0.21, W * 0.50, W * 0.79].forEach((ax) => {
          [H * 0.68, H * 0.87].forEach((ay) => {
            p.rect(ax - 2 * sc, ay - 26 * sc * bk, 4 * sc, 30 * sc * bk, C.goldHi, fade * 0.48, true, 0.65);
            p.starFlare(ax, ay - 18 * sc * bk, 7 * sc * bk, 10 * sc * bk, C.gold, C.core, fade * 0.9, 0.75);
          });
        });
      }
      // 로아 3자루 발광 반격 칼날 궤도 (반격 3회!)
      const ry = solo ? H * 0.78 : H * 0.68;
      const rad = (solo ? 24 : 38) * sc * bk;
      for (let i = 0; i < 3; i++) {
        const a = t * 5.8 + (i * Math.PI * 2) / 3;
        const bx = cx + Math.cos(a) * rad;
        const by = ry + Math.sin(a) * rad * 0.45;
        p.starFlare(bx, by, 10 * sc, 10 * sc, C.crimHi, C.core, fade, 0.95);
        p.line(bx - 7 * sc, by - 5 * sc, bx + 7 * sc, by + 5 * sc, C.goldHi, fade, 2 * sc, true, 0.8);
      }
    }

    // F10 2차 북극성 성광 펄스!
    if (t >= 0.70 && t < 0.82) {
      const pk = Math.sin(((t - 0.70) / 0.12) * Math.PI);
      p.starFlare(cx - 10 * sc, floorY - poleH - 20 * sc, 48 * sc * pk, 32 * sc * pk, C.goldHi, C.core, pk, 1.0);
    }

    p.flushBloom(0.92);
  }

  // =========================================================================
  // 로아 PRO 엔진 v2 마스터피스 등록 (300×400 HD 픽셀 캔버스!)
  // =========================================================================
  window.ROA_VFX_VERSIONS.pro = {
    id: "pro",
    label: "👑 PRO v2 · 크림슨 템페스트 (차세대 픽셀 셰이더 엔진)",
    short: "👑 PRO v2",
    desc: "엔진 v2 전면 교체! 300×400 HD 픽셀 + 픽셀화 가산 블룸 · 노이즈 침식 테이퍼 참격 · 5레이어 입체 구도 · 2프레임 스피드라인 임팩트",
    canvasW: 300,
    canvasH: 400,
    bgHex: C.bg,
    PALETTE: PAL_PRO,
    SKILLS: PRO_SKILLS,
    createPainter: E.createProPainter,
    RENDERERS: {
      basic: renderProBasic,
      skill1: renderProSkill1,
      skill2: renderProSkill2,
      ult: renderProUlt,
    },
  };
})();
