(function () {
  // =========================================================================
  // ★ PRO v2 VFX PACK #16~#20: 지우(jiwoo), 노아(noah), 하린(harin), 하루(haru), 도아(doa)
  // - 각 캐릭터 현재 공식 4스킬 기준 × 중복 ZERO 4버전 (v1~v4)
  // =========================================================================
  const E = window.VFX_ENGINE_V2;
  const M = window.VFX_MOTIFS;
  if (!E || !M) return;
  const { clamp01, lerp, easeOut, easeOutQuint, easeIn, hash1 } = E;
  window.CHAR_VFX_REGISTRY = window.CHAR_VFX_REGISTRY || {};

  function mkSkill(id, slot, slotCls, name, effect, size, frames, duration, intent, frameDescs, promptEn, promptKo, events) {
    return { id, slot, slotCls, name, effect, size, frames, duration, intent, frameDescs, promptEn, promptKo, events };
  }
  function mkVer(id, label, short, sub, desc, bgHex, PALETTE, SKILLS, RENDERERS) {
    return { id, label, short, sub, desc, canvasW: 300, canvasH: 400, bgHex, PALETTE, SKILLS, createPainter: E.createProPainter, RENDERERS };
  }

  // =========================================================================
  // #16 지우 (jiwoo) — 조용한 도서관의 사서 (몽환 · 소환사)
  // =========================================================================
  (function buildJiwoo() {
    const P1 = [
      { hex: "#2A151B", name: "금서 버건디", role: "양장 표지 음영" },
      { hex: "#8C2D3B", name: "와인 리본", role: "금서 봉인" },
      { hex: "#EAD8B8", name: "양피지 베이지", role: "45장 페이지 폭풍" },
      { hex: "#D4AF6A", name: "금박 활자", role: "보호막·룬 글자" },
      { hex: "#FFFDF5", name: "종이 순백", role: "성광 코어" },
    ];
    const P2 = [
      { hex: "#12131F", name: "잉크 칠흑", role: "책의 기사 실루엣" },
      { hex: "#A63446", name: "기사 버건디", role: "대검 오라" },
      { hex: "#E5C17A", name: "기사 금박", role: "쌍대검 날" },
      { hex: "#F2E4C9", name: "양피지 광휘", role: "120% 보호막" },
      { hex: "#FFFFFF", name: "강철 순백", role: "교차 참격 코어" },
    ];
    const P3 = [
      { hex: "#211612", name: "서재 월넛", role: "거대 책장 실루엣" },
      { hex: "#D9B266", name: "도서관 금박", role: "침묵 인장" },
      { hex: "#9E2E3E", name: "봉인 루비", role: "침묵 각인" },
      { hex: "#F2E2C4", name: "고서 아이보리", role: "책장 빛줄기" },
      { hex: "#FFFFFF", name: "정숙 순백", role: "인장 코어" },
    ];
    const P4 = [
      { hex: "#24101C", name: "만년필 잉크", role: "봉인 배경" },
      { hex: "#F0CA78", name: "캘리그라피 골드", role: "깃펜 필기체 결계" },
      { hex: "#B03248", name: "버건디 봉인", role: "치유불가·침묵" },
      { hex: "#F5E6CC", name: "종이 크림", role: "보호막 광채" },
      { hex: "#FFFFFF", name: "깃펜 순백", role: "펜촉 섬광" },
    ];

    function makeJiwooSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "활자 투척", "단일 90%", 96, 6, 720,
          `${motKo} 스타일의 날카로운 양피지 페이지와 금박 활자가 단일 적을 베어냅니다.`,
          ["F1: 고서 한 장 뜯김", "F2: 고속 회전 비행", "F3: 단일 적 90% 타격", "F4: 금박 활자 비산", "F5: 버건디 리본 잔상", "F6: 종이 침강"],
          `2D HD pixel art RPG librarian summoner VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, sharp flying parchment page and gold rune slice hitting a single enemy, additive pixel bloom`,
          `2D HD 도트 RPG 도서관 사서 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 날카로운 양피지 페이지와 금박 활자 단일 타격, 가산 픽셀 블룸`,
          [{ at: 0.36, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,120", dmgCls: "atk" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「펼쳐진 이야기」", "책의 기사 1마리 소환", 128, 8, 960,
          `${motKo} 연출로 펼쳐진 고서 속에서 금박 잉크로 빚어진 책의 기사 1마리가 검을 들고 강림합니다.`,
          ["F1: 버건디 고서 전개", "F2: 양피지 페이지 회오리", "F3: 잉크·금박 검기 응축", "F4: 책의 기사 1마리 소환!", "F5: 금박 기사 문장 점등", "F6: 수호 검기 링 확산", "F7: 책장 종이 흩날림", "F8: 기사 대기 완료"],
          `2D HD pixel art RPG book knight summon VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, burgundy hardcover grimoire opening to summon an ink-and-gold armored Book Knight with glowing pages, crisp pixel bloom`,
          `2D HD 도트 RPG 책의 기사 소환 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 펼쳐진 고서에서 잉크·금박 책의 기사 1마리 소환, 가산 픽셀 블룸`,
          [{ at: 0.44, buffAllies: ["hero"], allyPop: "책의 기사 소환!", allyTag: "기사×1", allyTagCls: "gold" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「금지된 페이지」", "랜덤 3명 160% + 치유 불가(2행동, 45%)", 160, 8, 1040,
          `${motKo} 구도로 금지된 버건디 페이지가 랜덤 적 3명을 휘감아 160% 피해와 2행동 치유 불가 봉인을 겁니다.`,
          ["F1: 금서 봉인 해제", "F2: 랜덤 3인 버건디 페이지 포위", "F3: 160% 금기 활자 폭발", "F4: 치유 불가 붉은 X봉인 각인", "F5: 종이 파편 폭풍", "F6: 2행동 금기 문양 유지", "F7: 먹물·금박 침식", "F8: 서책 닫힘"],
          `2D HD pixel art RPG forbidden grimoire VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, forbidden burgundy pages wrapping 3 random enemies dealing 160% damage and sealing them with anti-heal X-marks, additive pixel bloom`,
          `2D HD 도트 RPG 금지된 페이지 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 랜덤 3인 160% 타격과 치유 불가 봉인, 가산 픽셀 블룸`,
          [{ at: 0.44, shake: "sm", hitEnemies: ["ef0", "eb1", "ef2"], dmgText: "-2,140!", dmgCls: "crit", enemyTag: "치유불가2T", enemyTagCls: "cc" }]),
        ult: mkSkill("ult", "궁극기", "u", `「대도서관」 · ${verTag}`, "책의 기사 2마리 즉시 채움 + 아군 전체 보호막 공×120% + 적 전체 침묵 1행동(40%)", 192, 12, 1540,
          `${motKo} 궁극 대도서관 구도! 책의 기사 2마리를 즉시 소환하고 아군 전체 120% 보호막과 적 전체 1행동 침묵을 동시에 선고합니다.`,
          ["F1: 금서 개방 선언", "F2: 대도서관 공간 전개", "F3: 책의 기사 2마리 즉시 소환!", "F4: 고대비 임팩트 프레임!", "F5: 적 전체 침묵 1행동 봉인!", "F6: 아군 전체 120% 금박 보호막!", "F7: 45장 양피지·대검 최고조", "F8: 황금 캘리그라피 파동", "F9: 도서관 회랑 빛기둥", "F10: 버건디 인장 확산", "F11: 고요한 종이 낙하", "F12: " + `"모두 침묵하라."`],
          `2D HD pixel art RPG ultimate grand library VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, opening a grand forbidden library that summons 2 Book Knights, grants a 120% gold parchment shield to allies, and silences all enemies, impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 대도서관 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 책의 기사 2마리 소환·아군 전체 120% 보호막·적 전체 침묵을 동시 발동하는 대도서관, 임팩트 프레임, 가산 픽셀 블룸`,
          [
            { at: 0.30, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "기사×2 보호막!", shield: true, allyTag: "보호막120%", allyTagCls: "gold" },
            { at: 0.50, shake: "lg", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "침묵!", dmgCls: "gold", enemyTag: "침묵1T", enemyTagCls: "cc" },
          ]),
      };
    }

    function makeJiwooRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const u = easeOutQuint(clamp01(t / 0.45));
          M.flyingPage(p, lerp(W * 0.5, ex, u), lerp(solo ? H * 0.85 : H * 0.66, ey, u), t * 14, 16 * sc, c2, c3, 1 - Math.max(0, t - 0.5) * 2.5);
          if (t >= 0.34) p.stretchedSparks({ cx: ex, cy: ey, progress: (t - 0.34) / 0.66, count: 20, minSpd: 26 * sc, maxSpd: 90 * sc, colA: c3, colB: c1, colCore: c4, seed: 160 + mode });
          p.flushBloom(0.76);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, cy = solo ? H * 0.54 : H * 0.66;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.openBook(p, cx, cy + 16 * sc, 36 * sc * easeOut(clamp01(t * 2)), 26 * sc, c0, c2, c3, env);
          // 책 위로 솟아오르는 기사 대검 실루엣
          const h = 76 * sc * easeOutQuint(clamp01(t * 1.8));
          p.rect(cx - 4 * sc, cy - h, 8 * sc, h, c3, env, true, 0.9);
          p.rect(cx - 20 * sc, cy - h * 0.35, 40 * sc, 5 * sc, c1, env, true, 0.85);
          p.starFlare(cx, cy - h, 14 * sc, 14 * sc, c3, c4, env, 0.95);
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const pts = solo ? [[0.24, 0.38], [0.5, 0.52], [0.76, 0.38]] : [[0.22, 0.28], [0.5, 0.18], [0.78, 0.28]];
          const env = Math.sin(clamp01(t) * Math.PI);
          pts.forEach(([fx, fy], idx) => {
            const tx = W * fx, ty = H * fy;
            for (let k = 0; k < 4; k++) {
              const a = t * 6 + k * 1.57 + idx;
              M.flyingPage(p, tx + Math.cos(a) * 24 * sc, ty + Math.sin(a) * 18 * sc, a, 11 * sc, c2, c1, env);
            }
            p.line(tx - 16 * sc, ty - 16 * sc, tx + 16 * sc, ty + 16 * sc, c1, env, 3, true, 0.9);
            p.line(tx + 16 * sc, ty - 16 * sc, tx - 16 * sc, ty + 16 * sc, c1, env, 3, true, 0.9);
          });
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, ey = solo ? H * 0.44 : H * 0.24;
          const ay = solo ? H * 0.72 : H * 0.76;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 초대형 펼쳐진 고서 + 45장 양피지 페이지 폭풍!
            M.openBook(p, cx, solo ? H * 0.56 : H * 0.50, 74 * sc * easeOut(clamp01(t * 2)), 52 * sc, c0, c2, c3, env);
            if (t >= 0.44 && t < 0.50) p.impactFrame(cx, ey, t < 0.47 ? 0 : 1, c3, c4, 0.9);
            for (let i = 0; i < 45; i++) {
              const pu = (t * 1.35 + hash1(i * 19.3)) % 1;
              const a = pu * Math.PI * 3.5 + i * 0.8;
              const r = (18 + pu * 130) * sc;
              const px = cx + Math.cos(a) * r;
              const py = lerp(ay, ey - 35 * sc, pu);
              M.flyingPage(p, px, py, a, (8 + hash1(i * 7.3) * 6) * sc, i % 3 === 0 ? c3 : c2, c1, Math.sin(pu * Math.PI) * env);
            }
          } else if (mode === 2) {
            // v2: 잉크·금박 책의 기사 쌍대검 X자 강림 + 아군 보호막 금빛 아치!
            if (t >= 0.44 && t < 0.50) p.impactFrame(cx, ey, t < 0.47 ? 0 : 1, c2, c4, 0.95);
            const drop = easeOutQuint(clamp01(t / 0.46));
            // 좌·우에서 대각으로 꽂히는 쌍대검
            p.line(cx - 115 * sc, ey - 105 * sc, lerp(cx - 115 * sc, cx + 65 * sc, drop), lerp(ey - 105 * sc, ey + 65 * sc, drop), c2, env, Math.max(8, 16 * sc), true, 0.9);
            p.line(cx - 115 * sc, ey - 105 * sc, lerp(cx - 115 * sc, cx + 65 * sc, drop), lerp(ey - 105 * sc, ey + 65 * sc, drop), c4, env, 3, true, 1.0);
            p.line(cx + 115 * sc, ey - 105 * sc, lerp(cx + 115 * sc, cx - 65 * sc, drop), lerp(ey - 105 * sc, ey + 65 * sc, drop), c1, env, Math.max(8, 16 * sc), true, 0.9);
            p.line(cx + 115 * sc, ey - 105 * sc, lerp(cx + 115 * sc, cx - 65 * sc, drop), lerp(ey - 105 * sc, ey + 65 * sc, drop), c4, env, 3, true, 1.0);
            M.ringPts(p, cx, ay, 122 * sc * easeOut(t), 40 * sc * easeOut(t), c2, env, 48, 3, true, 0.9);
          } else if (mode === 3) {
            // v3: 좌우 원근 도서관 거대 책장 회랑 + 중앙 황금 침묵 인장!
            for (let s = 0; s < 4; s++) {
              const bx = s * 18 * sc;
              p.rect(bx, H * 0.08, 14 * sc, H * 0.84, c0, env * 0.85, false, 0);
              p.rect(W - bx - 14 * sc, H * 0.08, 14 * sc, H * 0.84, c0, env * 0.85, false, 0);
              for (let row = 0; row < 6; row++) {
                p.rect(bx + 2, H * (0.14 + row * 0.12), 10 * sc, 4 * sc, row % 2 ? c1 : c2, env * 0.75, true, 0.65);
                p.rect(W - bx - 12 * sc, H * (0.14 + row * 0.12), 10 * sc, 4 * sc, row % 2 ? c2 : c1, env * 0.75, true, 0.65);
              }
            }
            if (t >= 0.44 && t < 0.50) p.impactFrame(cx, ey, t < 0.47 ? 0 : 1, c1, c4, 0.92);
            M.ringPts(p, cx, ey, 68 * sc * easeOut(t), 68 * sc * easeOut(t), c1, env, 44, 4, true, 0.92);
            p.line(cx - 52 * sc, ey - 52 * sc, cx + 52 * sc, ey + 52 * sc, c2, env, 5, true, 0.95);
          } else {
            // v4: 만년 깃펜 황금 캘리그라피 리본 결계 + 버건디 봉인!
            const prog = easeOut(clamp01(t / 0.72));
            for (let i = 0; i <= 72; i++) {
              const u = (i / 72) * prog;
              const x = cx + Math.sin(u * Math.PI * 4) * 108 * sc * (1 - u * 0.25);
              const y = lerp(ay + 24 * sc, ey - 32 * sc, u);
              p.disc(x, y, (3 + Math.sin(u * Math.PI) * 3) * sc, i % 4 === 0 ? c4 : c1, env, true, 0.9);
            }
            if (t >= 0.44 && t < 0.50) p.impactFrame(cx, ey, t < 0.47 ? 0 : 1, c1, c4, 0.92);
            M.hexOutline(p, cx, ey, 72 * sc * easeOut(t), c2, env, 3);
            M.hexOutline(p, cx, ay, 88 * sc * easeOut(t), c1, env, 3);
          }
          p.flushBloom(0.84);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.jiwoo = {
      v1: mkVer("v1", "V1 · 거대 펼쳐진 고서 & 45장 양피지 폭풍", "v1 양피지 폭풍", "대형 고서 개방 · 45페이지 선회", "중앙에 거대한 버건디 고서가 펼쳐지며 45장의 양피지 페이지가 전장을 휩쓸고 침묵시키는 구도.", "#1A1418", P1, makeJiwooSkills("양피지 폭풍", "giant burgundy grimoire unleashing a swirling storm of 45 parchment pages", "거대 고서와 45장 양피지 폭풍"), makeJiwooRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 책의 기사 쌍대검 X자 강림 & 금박 보호막", "v2 기사 쌍대검", "쌍대검 X자 강림 · 120% 보호막", "잉크와 금박으로 빚어진 책의 기사 쌍대검이 적 진영에 X자로 꽂히며 아군 보호막을 여는 구도.", "#141522", P2, makeJiwooSkills("기사 쌍대검", "twin ink-and-gold Book Knight greatswords plunging in an X-cross with a golden team barrier", "책의 기사 쌍대검 X자 강림"), makeJiwooRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 대도서관 책장 회랑 & 황금 침묵 인장", "v3 책장 회랑", "좌우 책장 솟구침 · 황금 침묵 인장", "좌우에 거대한 도서관 책장 회랑이 솟구치고 적 진영 중앙에 황금 침묵 인장이 각인되는 구도.", "#1B1512", P3, makeJiwooSkills("책장 회랑 침묵", "towering library bookshelves rising on both sides with a giant golden silence seal in the center", "도서관 책장 회랑과 침묵 인장"), makeJiwooRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 깃펜 황금 캘리그라피 결계 & 버건디 봉인", "v4 캘리그라피", "황금 필기체 궤적 · 이중 육각봉인", "깃펜이 허공에 황금 캘리그라피 문장을 써 내려가며 아군 보호막과 적 침묵 봉인을 동시 구축하는 구도.", "#1D1119", P4, makeJiwooSkills("캘리그라피 결계", "golden calligraphic script sweeping up the screen weaving dual hexagonal shield and silence seals", "황금 캘리그라피 결계와 버건디 봉인"), makeJiwooRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #17 노아 (noah) — 도시를 지키는 사이버 요원 (왜곡 · 제어형)
  // =========================================================================
  (function buildNoah() {
    const P1 = [
      { hex: "#0A1020", name: "사이버 옵시디언", role: "야간 도시 음영" },
      { hex: "#1D5BFF", name: "코발트 펄스", role: "EMP 외곽 파동" },
      { hex: "#2EE6FF", name: "홀로그램 시안", role: "6각 그리드·번개" },
      { hex: "#A8F6FF", name: "아크 아쿠아", role: "감전 스파크" },
      { hex: "#FFFFFF", name: "전격 순백", role: "번개 코어" },
    ];
    const P2 = [
      { hex: "#08121C", name: "터미널 블랙", role: "글리치 배경" },
      { hex: "#00F0FF", name: "매트릭스 시안", role: "48줄기 코드 비" },
      { hex: "#2979FF", name: "패킷 블루", role: "스캔라인 해킹" },
      { hex: "#FF3E8A", name: "글리치 마젠타", role: "RGB 색수차 오류" },
      { hex: "#E8FFFF", name: "커서 순백", role: "코드 헤드 코어" },
    ];
    const P3 = [
      { hex: "#0A1229", name: "궤도 심청", role: "정팔면체 그림자" },
      { hex: "#24D8FF", name: "옥타헤드론 시안", role: "쌍둥이 정팔면체" },
      { hex: "#3D6BFF", name: "오비탈 코발트", role: "궤도 레이저" },
      { hex: "#8DF5FF", name: "프리즘 아쿠아", role: "교차 스캔" },
      { hex: "#FFFFFF", name: "레이저 순백", role: "집속 코어" },
    ];
    const P4 = [
      { hex: "#0B0E18", name: "시스템 셧다운", role: "경고 창 배경" },
      { hex: "#FF3D5A", name: "오버로드 레드", role: "시스템 다운 경고" },
      { hex: "#2EE6FF", name: "과부하 시안", role: "전화면 전기 아크" },
      { hex: "#FFE066", name: "에너지 드레인 옐로", role: "궁 에너지 -20" },
      { hex: "#FFFFFF", name: "단락 순백", role: "과부하 폭발 코어" },
    ];

    function makeNoahSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "아크 펄스", "단일 90% + 감전(3회, 38%)", 96, 6, 720,
          `${motKo} 스타일의 사이버 전격탄이 단일 적을 뚫고 3회 지속 감전 전류를 남깁니다.`,
          ["F1: 홀로그램 팔면체 조준", "F2: 시안 전격탄 발사", "F3: 단일 적 90% 타격", "F4: 지그재그 감전 3회 점화", "F5: 시안 스파크 산개", "F6: 홀로 잔광"],
          `2D HD pixel art RPG cyber agent VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, neon cyan electric pulse bolt striking a target and leaving crackling shock arcs, additive pixel bloom`,
          `2D HD 도트 RPG 사이버 요원 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 홀로그램 시안 전격탄 단일 타격과 3회 감전 아크, 가산 픽셀 블룸`,
          [{ at: 0.36, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,120", dmgCls: "atk", enemyTag: "감전×3", enemyTagCls: "cc" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「EMP」", "단일 150% + 기절 1행동(45%, 감전 대상 +25%p)", 128, 8, 920,
          `${motKo} 연출로 표적 위치에 고전압 EMP 파동을 터뜨려 150% 피해와 1행동 기절을 가합니다.`,
          ["F1: EMP 수류탄/팔면체 투하", "F2: 6각 전자기 압축", "F3: 고전압 EMP 대폭발!", "F4: 150% 전격·기절 1행동", "F5: 지그재그 6줄기 방전", "F6: 청백 전자기 링 확산", "F7: 글리치 잔류", "F8: 회로 정지"],
          `2D HD pixel art RPG EMP stun VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, high-voltage cobalt-cyan hexagonal EMP shockwave detonating on one target with stun lightning arcs, crisp pixel bloom`,
          `2D HD 도트 RPG EMP 기절 스킬 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 6각 고전압 EMP 폭발과 기절 1행동 번개 방전, 가산 픽셀 블룸`,
          [{ at: 0.40, shake: "lg", hitEnemies: ["ef1"], dmgText: "EMP -2,040!", dmgCls: "crit", enemyTag: "기절1T", enemyTagCls: "cc" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「해킹」", "적 전체 속도 감소 -20 + 저항 -15%p + 랜덤 1명 침묵(60%)", 160, 8, 1040,
          `${motKo} 구도로 적 진영 전체의 방화벽을 해킹해 속도·저항을 깎고 랜덤 1명을 침묵시킵니다.`,
          ["F1: 해킹 인터페이스 전개", "F2: 적 전체 코드 스캔 침투", "F3: 속도 -20·저항 -15%p 크랙", "F4: 랜덤 1인 침묵 강제 잠금", "F5: RGB 글리치 스캔라인", "F6: 6각 그리드 붕괴", "F7: 데이터 파편 비산", "F8: 오버라이드 완료"],
          `2D HD pixel art RPG cyber hacking VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, neon cyan digital code rain and RGB glitch scanlines debuffing all enemies with speed-down and silence lock, additive pixel bloom`,
          `2D HD 도트 RPG 사이버 해킹 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 적 전체 속도·저항 저하 및 랜덤 1인 침묵 해킹 글리치, 가산 픽셀 블룸`,
          [{ at: 0.44, shake: "sm", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "HACKED!", dmgCls: "gold", enemyTag: "속↓저항↓", enemyTagCls: "cc" }]),
        ult: mkSkill("ult", "궁극기", "u", `「시스템 다운」 · ${verTag}`, "적 전체 150% + 감전(3회, 60%) + 적 전체 궁극기 에너지 -20(55%)", 192, 12, 1520,
          `${motKo} 궁극 시스템 다운 구도! 적 전체의 전력을 강제 차단해 150% 전격 피해, 3회 감전, 궁극기 에너지 -20을 동시 타격합니다.`,
          ["F1: 시스템 오버라이드 개시", "F2: 적 전체 방화벽 강제 침투", "F3: 궁극 사이버 구도 전개", "F4: 고대비 임팩트 프레임!", "F5: 전 화면 시스템 다운 폭발!", "F6: 적 전체 150% + 감전×3", "F7: 적 전체 궁 에너지 -20 흡수!", "F8: 10줄기 청백 번개 폭주", "F9: 6각 그리드·글리치 붕괴", "F10: 전기 스파크 대산개", "F11: 스캔라인 잔상", "F12: 전력 완전 차단"],
          `2D HD pixel art RPG ultimate cyber system-down VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, full-screen cyberpunk system shutdown blasting all enemies with neon cyan EMP lightning, shock debuffs, and ultimate energy drain, impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 시스템 다운 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 적 전체 150% 전격·감전 3회·궁극기 에너지 -20을 가하는 시스템 다운, 임팩트 프레임, 가산 픽셀 블룸`,
          [{ at: 0.44, shake: "lg", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "-2,640 에너지-20", dmgCls: "crit", enemyTag: "감전×3", enemyTagCls: "cc" }]),
      };
    }

    function makeNoahRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.bolt(p, W * 0.5, solo ? H * 0.85 : H * 0.66, ex, ey, Math.max(2, 3 * sc), c2, c4, Math.floor(t * 14), env);
          if (t >= 0.34) M.hexOutline(p, ex, ey, 28 * sc * easeOut((t - 0.34) / 0.66), c2, 1 - (t - 0.34) / 0.66, 2);
          p.flushBloom(0.8);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const env = Math.sin(clamp01(t) * Math.PI);
          for (let r = 0; r < 3; r++) M.hexOutline(p, ex, ey, (18 + r * 20) * sc * easeOut(t), r === 0 ? c4 : c2, env, 2.5);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + t * 3;
            M.bolt(p, ex, ey, ex + Math.cos(a) * 58 * sc, ey + Math.sin(a) * 58 * sc, 2, c1, c4, i + Math.floor(t * 12), env);
          }
          p.flushBloom(0.84);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const yTop = solo ? H * 0.14 : H * 0.08, yBot = solo ? H * 0.86 : H * 0.40;
          const env = Math.sin(clamp01(t) * Math.PI);
          // 수평 글리치 스캔라인 + 코드 블록
          for (let i = 0; i < 16; i++) {
            const gy = lerp(yTop, yBot, hash1(i * 23.7 + Math.floor(t * 12)));
            const gx = (hash1(i * 11.3 + Math.floor(t * 10)) - 0.2) * W;
            const gw = (35 + hash1(i * 41.1) * 95) * sc;
            p.rect(gx, gy, gw, Math.max(2, 3 * sc), i % 3 === 0 ? c3 : c2, env * 0.85, true, 0.85);
          }
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.24;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 사이버 6각 방화벽 벌집 그리드 + 10줄기 청백 EMP 번개 폭주!
            const step = 36 * sc;
            for (let row = 0; row < 6; row++) {
              for (let col = 0; col < 7; col++) {
                const hx = col * step * 1.15 + (row % 2 ? step * 0.57 : 0);
                const hy = (solo ? H * 0.12 : H * 0.06) + row * step * 0.92;
                if (hash1(row * 17 + col * 31) > 0.28) M.hexOutline(p, hx, hy, step * 0.48, (row + col) % 2 ? c2 : c1, env * 0.72, 1.5);
              }
            }
            if (t >= 0.40 && t < 0.46) p.impactFrame(ex, ey, t < 0.43 ? 0 : 1, c2, c4, 0.96);
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2 + 0.2;
              M.bolt(p, ex, ey, ex + Math.cos(a) * 145 * sc, ey + Math.sin(a) * 125 * sc, 2.5, c2, c4, i * 3 + Math.floor(t * 16), env);
            }
          } else if (mode === 2) {
            // v2: 48줄기 매트릭스 시안 코드 비 + RGB 마젠타 글리치 스캔라인 해킹!
            for (let i = 0; i < 48; i++) {
              const x = W * ((i + 0.5) / 48);
              const phase = (t * 2.1 + hash1(i * 19.7)) % 1;
              const y = lerp(0, H * 0.95, phase);
              const len = (24 + hash1(i * 41.3) * 44) * sc;
              p.rect(x, y - len, Math.max(1.5, 2 * sc), len, i % 5 === 0 ? c3 : i % 2 ? c1 : c2, env * 0.85, true, 0.82);
              p.rect(x, y, Math.max(2, 3 * sc), 3 * sc, c4, env, true, 1.0);
            }
            if (t >= 0.40 && t < 0.46) p.impactFrame(ex, ey, t < 0.43 ? 0 : 1, c1, c4, 0.95);
            for (let g = 0; g < 10; g++) {
              const gy = hash1(g * 31.1 + Math.floor(t * 15)) * H;
              p.rect(0, gy, W, 3 * sc, g % 2 ? c3 : c1, env * 0.65, true, 0.9);
            }
          } else if (mode === 3) {
            // v3: 노아 쌍둥이 부유 정팔면체 선회 + 교차 궤도 레이저 폭격!
            const a1 = t * Math.PI * 3.2, a2 = a1 + Math.PI;
            const o1x = ex + Math.cos(a1) * 92 * sc, o1y = ey - 32 * sc + Math.sin(a1) * 28 * sc;
            const o2x = ex + Math.cos(a2) * 92 * sc, o2y = ey - 32 * sc + Math.sin(a2) * 28 * sc;
            [[o1x, o1y], [o2x, o2y]].forEach(([ox, oy]) => {
              // 정팔면체 다이아몬드 와이어프레임
              p.line(ox, oy - 18 * sc, ox + 14 * sc, oy, c1, env, 2, true, 0.9);
              p.line(ox + 14 * sc, oy, ox, oy + 18 * sc, c1, env, 2, true, 0.9);
              p.line(ox, oy + 18 * sc, ox - 14 * sc, oy, c1, env, 2, true, 0.9);
              p.line(ox - 14 * sc, oy, ox, oy - 18 * sc, c1, env, 2, true, 0.9);
              p.line(ox - 14 * sc, oy, ox + 14 * sc, oy, c4, env, 1.5, true, 1.0);
              // 교차 궤도 레이저
              p.line(ox, oy, ex + Math.sin(t * 18) * 52 * sc, ey + 36 * sc, c2, env * 0.9, Math.max(4, 8 * sc), true, 0.9);
              p.line(ox, oy, ex + Math.sin(t * 18) * 52 * sc, ey + 36 * sc, c4, env, 2, true, 1.0);
            });
            if (t >= 0.40 && t < 0.46) p.impactFrame(ex, ey, t < 0.43 ? 0 : 1, c1, c4, 0.95);
            if (t >= 0.42) p.organicBurst({ cx: ex, cy: ey + 14 * sc, progress: (t - 0.42) / 0.58, scale: 74 * sc, clusters: 12, colSmoke: c0, colDark: c2, colMid: c1, colHi: c3, colCore: c4, seed: 1703 });
          } else {
            // v4: 전 화면 시스템 다운 경고 프레임 + 100% 과부하 프로그레스바 폭발!
            const fw = 224 * sc, fh = 68 * sc;
            const prog = easeOut(clamp01(t / 0.44));
            p.rect(ex - fw * 0.5, ey - fh * 0.5, fw, fh, c0, env * 0.82, false, 0);
            p.rect(ex - fw * 0.5, ey - fh * 0.5, fw, 3 * sc, c1, env, true, 0.95);
            p.rect(ex - fw * 0.5, ey + fh * 0.5 - 3 * sc, fw, 3 * sc, c1, env, true, 0.95);
            // 과부하 게이지 채워짐
            p.rect(ex - fw * 0.44, ey - 10 * sc, fw * 0.88 * prog, 20 * sc, prog > 0.8 ? c1 : c2, env, true, 0.95);
            if (t >= 0.42 && t < 0.48) p.impactFrame(ex, ey, t < 0.45 ? 0 : 1, c1, c4, 1.0);
            if (t >= 0.44) {
              const u = (t - 0.44) / 0.56;
              for (let i = 0; i < 8; i++) {
                const a = (i / 8) * Math.PI * 2;
                M.bolt(p, ex, ey, ex + Math.cos(a) * 150 * sc, ey + Math.sin(a) * 140 * sc, 3, c2, c4, i + Math.floor(t * 18), 1 - u);
              }
              p.stretchedSparks({ cx: ex, cy: ey, progress: u, count: 52, minSpd: 45 * sc, maxSpd: 170 * sc, colA: c2, colB: c3, colCore: c4, seed: 1704 });
            }
          }
          p.flushBloom(0.86);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.noah = {
      v1: mkVer("v1", "V1 · 사이버 6각 방화벽 & 10줄기 EMP 번개", "v1 6각 EMP", "벌집 방화벽 · 10줄기 청백 번개", "화면을 뒤덮는 시안 6각 벌집 방화벽 그리드 위로 10줄기 지그재그 EMP 번개가 폭주하는 구도.", "#060E1A", P1, makeNoahSkills("6각 EMP", "neon cyan hexagonal firewall grid exploding with 10 jagged EMP lightning bolts", "6각 방화벽 그리드와 10줄기 EMP 번개"), makeNoahRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 48줄기 매트릭스 코드 비 & RGB 글리치", "v2 코드 해킹", "48줄기 코드 비 · RGB 색수차", "48줄기 수직 시안 데이터 코드 비와 마젠타 RGB 글리치 스캔라인이 적 시스템을 마비시키는 구도.", "#07121E", P2, makeNoahSkills("매트릭스 해킹", "48 vertical neon cyan matrix data streams with magenta RGB glitch scanlines", "매트릭스 코드 비와 RGB 글리치 해킹"), makeNoahRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 쌍둥이 부유 정팔면체 궤도 레이저", "v3 정팔면체 레이저", "쌍둥이 정팔면체 · 교차 궤도포", "노아의 쌍둥이 부유 시안 정팔면체가 공전하며 적 진영에 교차 궤도 레이저를 퍼붓는 구도.", "#081024", P3, makeNoahSkills("정팔면체 레이저", "twin orbiting cyan holographic octahedrons firing crossing orbital lasers", "쌍둥이 정팔면체 교차 궤도 레이저"), makeNoahRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 전 화면 시스템 다운 게이지 & 과부하 폭파", "v4 시스템 과부하", "경고 프로그레스바 · 전력 차단", "중앙에 뜬 시스템 다운 과부하 게이지가 100%에 도달하며 전 화면 전기 아크로 터지는 구도.", "#090C16", P4, makeNoahSkills("시스템 과부하", "full-screen System Down warning HUD progress bar hitting 100% and detonating in electric arcs", "시스템 다운 경고 게이지와 전기 과부하"), makeNoahRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #18 하린 (harin) — 신사를 지키는 무녀 (왜곡 · 제어형)
  // =========================================================================
  (function buildHarin() {
    const P1 = [
      { hex: "#240D10", name: "신사 칠흑", role: "도리이 그림자" },
      { hex: "#D93232", name: "신사 선홍", role: "초대형 도리이·비단" },
      { hex: "#F2BE42", name: "봉인 금황", role: "24장 봉인 부적" },
      { hex: "#C4ECFF", name: "빙결 백청", role: "최고공 적 빙결" },
      { hex: "#FFFDF5", name: "정화 순백", role: "도리이 현판 코어" },
    ];
    const P2 = [
      { hex: "#1F0D14", name: "야간 신사", role: "결계 배경" },
      { hex: "#FF4242", name: "비단 선홍", role: "4줄기 속박 비단띠" },
      { hex: "#FFD25A", name: "신락 방울골드", role: "5겹 정화 음파" },
      { hex: "#FFF2C4", name: "신령 광휘", role: "버프 제거 스파크" },
      { hex: "#FFFFFF", name: "방울 순백", role: "음파 코어" },
    ];
    const P3 = [
      { hex: "#0B1B2E", name: "빙역 심청", role: "결빙 배경" },
      { hex: "#8CE0FF", name: "수정 빙청", role: "6각 빙결 수정꽃" },
      { hex: "#E03848", name: "무녀 주홍", role: "속박 부적 포인트" },
      { hex: "#D9F7FF", name: "서리 백청", role: "냉기 파편" },
      { hex: "#FFFFFF", name: "결빙 순백", role: "수정 중심 코어" },
    ];
    const P4 = [
      { hex: "#1C0C12", name: "신역 밤하늘", role: "결계 외곽" },
      { hex: "#E63939", name: "결계 선홍", role: "4방위 결계 기둥" },
      { hex: "#FFCA45", name: "정화 금염", role: "4방위 정화의 불꽃" },
      { hex: "#B5EEFF", name: "수호 백청", role: "아군 받피감 -15%" },
      { hex: "#FFFFFF", name: "신성 순백", role: "결계 교차 코어" },
    ];

    function makeHarinSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "부적 속박", "단일 90% + 속박 1행동(30%)", 96, 6, 740,
          `${motKo} 스타일의 금황 봉인 부적이 단일 적에게 날아가 붉은 신사 매듭으로 속박합니다.`,
          ["F1: 부적 날림", "F2: 선홍 궤적 비행", "F3: 단일 적 90% 부착", "F4: 선홍 매듭 속박 1행동", "F5: 금빛 정화 스파크", "F6: 부적 점멸"],
          `2D HD pixel art RPG shrine maiden VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, golden ofuda talisman sticking to a single enemy and binding them with crimson silk threads, additive pixel bloom`,
          `2D HD 도트 RPG 무녀 부적 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 금황 부적 단일 타격과 붉은 비단 속박, 가산 픽셀 블룸`,
          [{ at: 0.38, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,120", dmgCls: "atk", enemyTag: "속박1T", enemyTagCls: "cc" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「봉인 부적」", "단일 140% + 침묵 2행동(55%, 무버프 대상 +15%p)", 128, 8, 940,
          `${motKo} 연출로 6장의 금황 부적이 대상을 원형 포위 부착해 140% 피해와 2행동 침묵 봉인을 겁니다.`,
          ["F1: 6장 부적 전개", "F2: 표적 사방 고속 포위", "F3: 6장 동시 부착 작렬", "F4: 140% 선홍 봉인 폭발", "F5: 침묵 2행동 금인 각인", "F6: 붉은 비단 결박", "F7: 부적 재 비산", "F8: 엄숙한 침묵"],
          `2D HD pixel art RPG ofuda silence seal VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, 6 golden shrine talismans circling and snapping onto one enemy to inflict 2-turn crimson silence, crisp pixel bloom`,
          `2D HD 도트 RPG 봉인 부적 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 6장 금황 부적 포위 부착 140% 타격과 침묵 2행동, 가산 픽셀 블룸`,
          [{ at: 0.42, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,920!", dmgCls: "crit", enemyTag: "침묵2T", enemyTagCls: "cc" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「정화의 방울」", "랜덤 2명 버프 1개씩 제거 + 랜덤 2명 120%", 160, 8, 1020,
          `${motKo} 구도로 맑은 황금 신락 방울 음파가 울려 퍼지며 적의 버프를 뜯어내고 120% 정화 타격을 내립니다.`,
          ["F1: 신락 방울 흔듦", "F2: 황금 정화 음파 확산", "F3: 랜덤 2인 버프 파쇄 제거", "F4: 120% 선홍·금빛 정화타", "F5: 부정한 기운 소멸", "F6: 맑은 백청 파문", "F7: 방울 소리 잔광", "F8: 정화 완료"],
          `2D HD pixel art RPG purification bell VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, golden kagura bell chime shockwaves stripping enemy buffs and striking 2 targets with crimson-gold purification light, additive pixel bloom`,
          `2D HD 도트 RPG 정화의 방울 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 황금 방울 음파로 랜덤 2인 버프 제거 및 120% 정화 타격, 가산 픽셀 블룸`,
          [{ at: 0.44, shake: "sm", hitEnemies: ["ef0", "eb2"], dmgText: "버프제거 -1,620", dmgCls: "gold", enemyTag: "버프해제", enemyTagCls: "cc" }]),
        ult: mkSkill("ult", "궁극기", "u", `「신역 결계」 · ${verTag}`, "적 전체 속박 2행동(45%) + 최고공 적 빙결(50%, 속박 +20%p) + 아군 받피감 -15%", 192, 12, 1540,
          `${motKo} 궁극 신역 결계 구도! 적 전체를 2행동 속박하고 최고 공격력 적을 수정 얼음으로 빙결시키며 아군 전체에 받피감 -15%를 두릅니다.`,
          ["F1: 신역 결계 선포", "F2: 궁극 신사 모티브 강림", "F3: 적 전체 속박 부적 전개", "F4: 고대비 임팩트 프레임!", "F5: 적 전체 속박 2행동 결박!", "F6: 최고공 적 백청 수정 빙결!", "F7: 아군 전체 받피감 -15% 수호", "F8: 선홍·금황 정화 폭풍", "F9: 24장 부적/수정꽃 최고조", "F10: 맑은 방울 음파 확산", "F11: 백청 서리 잔광", "F12: 신역 봉인 완성"],
          `2D HD pixel art RPG ultimate shrine barrier VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, sacred scarlet shrine sanctuary binding all enemies with golden ofuda, freezing the strongest foe in ice-cyan crystals, and shielding allies, impact frame, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 신역 결계 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 적 전체 속박 2행동·최고공 적 빙결·아군 받피감 -15% 신역 결계, 임팩트 프레임, 가산 픽셀 블룸`,
          [
            { at: 0.42, shake: "lg", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "속박 2T!", dmgCls: "gold", enemyTag: "속박2T", enemyTagCls: "cc" },
            { at: 0.56, hitEnemies: ["eb1"], dmgText: "빙결!!", dmgCls: "crit", enemyTag: "빙결", enemyTagCls: "cc" },
            { at: 0.66, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "받피감 -15%", shield: true, allyTag: "받피감15%", allyTagCls: "buff" },
          ]),
      };
    }

    function makeHarinRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const u = easeOutQuint(clamp01(t / 0.45));
          M.ofuda(p, lerp(W * 0.5, ex, u), lerp(solo ? H * 0.85 : H * 0.66, ey, u), 14 * sc, 24 * sc, c2, c1, c4, 1 - Math.max(0, t - 0.6) * 2.5);
          if (t >= 0.36) M.ringPts(p, ex, ey, 28 * sc * easeOut((t - 0.36) / 0.64), 14 * sc * easeOut((t - 0.36) / 0.64), c1, 1 - (t - 0.36) / 0.64, 24, 2, true, 0.85);
          p.flushBloom(0.78);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          const env = Math.sin(clamp01(t) * Math.PI);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + t * 3.5;
            const r = lerp(64, 22, easeOut(clamp01(t * 2))) * sc;
            M.ofuda(p, ex + Math.cos(a) * r, ey + Math.sin(a) * r, 11 * sc, 20 * sc, c2, c1, c4, env);
          }
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const pts = solo ? [[0.32, 0.44], [0.68, 0.52]] : [[0.22, 0.28], [0.78, 0.18]];
          const env = Math.sin(clamp01(t) * Math.PI);
          pts.forEach(([fx, fy]) => {
            const tx = W * fx, ty = H * fy;
            for (let r = 0; r < 3; r++) M.ringPts(p, tx, ty, (14 + r * 14) * sc * easeOut(t), (14 + r * 14) * sc * easeOut(t), r % 2 ? c2 : c1, env, 24, 2, true, 0.85);
            p.starFlare(tx, ty, 20 * sc * env, 20 * sc * env, c2, c4, env, 0.95);
          });
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.24;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 초대형 선홍 신사 도리이 강림 + 24장 금황 부적 폭풍!
            const drop = easeOutQuint(clamp01(t / 0.42));
            M.toriiGate(p, ex, lerp(ey - 60 * sc, ey + 64 * sc, drop), 112 * sc, 118 * sc, c1, c2, c4, env);
            if (t >= 0.38 && t < 0.44) p.impactFrame(ex, ey, t < 0.41 ? 0 : 1, c1, c4, 0.92);
            for (let i = 0; i < 24; i++) {
              const a = (i / 24) * Math.PI * 2 + t * 2.4;
              const r = (24 + 98 * easeOut(t)) * sc;
              M.ofuda(p, ex + Math.cos(a) * r, ey + Math.sin(a) * r * 0.65, 10 * sc, 18 * sc, c2, c1, c4, env);
            }
          } else if (mode === 2) {
            // v2: 황금 신락 방울 5겹 음파 링 + 4줄기 선홍 비단 띠 속박!
            for (let k = 0; k < 5; k++) {
              const ku = clamp01(t * 1.4 - k * 0.12);
              M.ringPts(p, ex, ey, (18 + ku * 135) * sc, (12 + ku * 68) * sc, k % 2 ? c2 : c1, (1 - ku) * 0.95, 44, 3, true, 0.9);
            }
            // 좌우에서 뻗어 적을 휘감는 4줄기 선홍 비단 띠
            for (let s = 0; s < 4; s++) {
              for (let i = 0; i <= 48; i++) {
                const u = i / 48;
                const x = lerp(0, W, u);
                const y = ey + (s - 1.5) * 26 * sc + Math.sin(u * Math.PI * 4 - t * 12 + s) * 14 * sc;
                p.rect(x - 2, y - 2, 5 * sc, 5 * sc, s % 2 ? c1 : c2, env * 0.9, true, 0.85);
              }
            }
            if (t >= 0.40 && t < 0.46) p.impactFrame(ex, ey, t < 0.43 ? 0 : 1, c2, c4, 0.9);
          } else if (mode === 3) {
            // v3: 초대형 6각 수정 빙결꽃 개화 + 백청 결빙 폭발!
            if (t >= 0.42 && t < 0.48) p.impactFrame(ex, ey, t < 0.45 ? 0 : 1, c1, c4, 0.95);
            const r = 104 * sc * easeOutQuint(clamp01(t / 0.52));
            for (let i = 0; i < 6; i++) {
              const a = (i * Math.PI) / 3 - Math.PI / 6;
              const x1 = ex + Math.cos(a) * r, y1 = ey + Math.sin(a) * r;
              p.line(ex, ey, x1, y1, c1, env, Math.max(4, 7 * sc), true, 0.9);
              p.line(ex, ey, x1, y1, c4, env, 2, true, 1.0);
              // 눈꽃 가지
              const mx = lerp(ex, x1, 0.6), my = lerp(ey, y1, 0.6);
              p.line(mx, my, mx + Math.cos(a + 0.6) * r * 0.35, my + Math.sin(a + 0.6) * r * 0.35, c3, env, 2.5, true, 0.85);
              p.line(mx, my, mx + Math.cos(a - 0.6) * r * 0.35, my + Math.sin(a - 0.6) * r * 0.35, c3, env, 2.5, true, 0.85);
            }
            M.hexOutline(p, ex, ey, r * 0.62, c4, env, 3);
            M.hexOutline(p, ex, ey, r * 0.95, c1, env * 0.85, 2);
          } else {
            // v4: 4방위 신역 결계 기둥 강림 + 사각 결계벽 & 정화 금염!
            const pillars = [[0.14, 0.14], [0.86, 0.14], [0.86, 0.38], [0.14, 0.38]];
            const drop = easeOutQuint(clamp01(t / 0.44));
            const pts = pillars.map(([fx, fy]) => [W * fx, solo ? H * (fy + 0.24) : H * fy]);
            pts.forEach(([px, py], i) => {
              p.rect(px - 6 * sc, py - 95 * sc * drop, 12 * sc, 105 * sc * drop, c1, env * 0.9, true, 0.85);
              p.starFlare(px, py - 95 * sc * drop, 16 * sc, 16 * sc, c2, c4, env, 0.95);
              const [nx, ny] = pts[(i + 1) % 4];
              p.line(px, py, nx, ny, c2, env * 0.9, 3, true, 0.9);
            });
            if (t >= 0.40 && t < 0.46) p.impactFrame(ex, ey, t < 0.43 ? 0 : 1, c1, c4, 0.92);
          }

          // 아군 받피감 -15% 백청 수호 링 (0.58~1.0)
          if (t >= 0.56) {
            const au = (t - 0.56) / 0.44;
            M.ringPts(p, W * 0.5, solo ? H * 0.78 : H * 0.75, 118 * sc * easeOut(au), 38 * sc * easeOut(au), c3, 1 - au, 44, 3, true, 0.9);
          }
          p.flushBloom(0.85);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.harin = {
      v1: mkVer("v1", "V1 · 초대형 선홍 도리이 & 24장 금황 부적", "v1 신사 도리이", "초대형 도리이 강림 · 24부적 폭풍", "초대형 선홍 신사 도리이가 전장에 내려앉으며 24장의 금황 봉인 부적이 적 전체를 속박하는 구도.", "#1B0D10", P1, makeHarinSkills("신사 도리이", "colossal scarlet shrine torii gate descending amid 24 swirling golden ofuda talismans", "초대형 선홍 도리이와 24장 부적 폭풍"), makeHarinRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 신락 방울 5겹 음파 & 4줄기 선홍 비단", "v2 방울 비단", "5겹 방울 음파 · 4줄기 비단 속박", "황금 신락 방울의 5겹 정화 음파와 4줄기 선홍 비단 띠가 적 진영을 칭칭 속박하는 구도.", "#1A0E14", P2, makeHarinSkills("방울 비단 속박", "5 concentric golden kagura bell ripples woven with 4 crimson silk binding sashes", "신락 방울 5겹 음파와 선홍 비단 속박"), makeHarinRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 초대형 6각 수정 빙결꽃 & 백청 결빙", "v3 빙결 수정꽃", "6각 눈꽃 결정 · 최고공 적 빙결", "거대한 6각 백청 수정 얼음꽃이 만개하며 최고 공격력 적을 완전 결빙시키는 신역 구도.", "#0A1826", P3, makeHarinSkills("빙결 수정꽃", "colossal 6-pointed ice-cyan crystal snowflake blooming to freeze the strongest enemy", "초대형 6각 수정 빙결꽃과 결빙 폭발"), makeHarinRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 4방위 신역 결계 기둥 & 정화의 불꽃", "v4 4방위 결계", "4방위 선홍 기둥 · 사각 결계벽", "적 진영 4귀퉁이에 선홍 결계 기둥이 꽂히며 황금 사각 결계벽과 정화의 불꽃이 봉인하는 구도.", "#180C12", P4, makeHarinSkills("4방위 신역결계", "4 scarlet sanctuary barrier pillars connected by golden purification fire walls", "4방위 신역 결계 기둥과 정화의 불꽃"), makeHarinRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #19 하루 (haru) — 시간을 되감는 노트 (윤회 · 특수형)
  // =========================================================================
  (function buildHaru() {
    const P1 = [
      { hex: "#23274A", name: "시간 밤하늘", role: "노트 표지 음영" },
      { hex: "#C8A8FF", name: "되감기 라벤더", role: "시간 나선·잉크" },
      { hex: "#88B8F7", name: "기억 스카이", role: "36장 역방향 페이지" },
      { hex: "#E8C87A", name: "불가사리 골드", role: "시간 축·별빛" },
      { hex: "#FFFDF9", name: "원고지 순백", role: "부활 코어" },
    ];
    const P2 = [
      { hex: "#1B1536", name: "잉크 심야", role: "만년필 배경" },
      { hex: "#B994FF", name: "역류 라벤더", role: "50방울 역류 잉크" },
      { hex: "#7CE0FF", name: "시간 시안", role: "체력 복원 파동" },
      { hex: "#FFE08A", name: "펜촉 골드", role: "만년필 촉 섬광" },
      { hex: "#FFFFFF", name: "기억 순백", role: "잉크 코어" },
    ];
    const P3 = [
      { hex: "#141938", name: "시계판 남색", role: "문자판 배경" },
      { hex: "#F2CE74", name: "역회전 골드", role: "반시계 시계 눈금" },
      { hex: "#C2A0FF", name: "윤회 라벤더", role: "역행 바늘 잔상" },
      { hex: "#82C8FF", name: "별빛 하늘", role: "불가사리 별빛" },
      { hex: "#FFFFFF", name: "초침 순백", role: "시계축 코어" },
    ];
    const P4 = [
      { hex: "#1E1A3B", name: "원고 밤빛", role: "원고지 외곽" },
      { hex: "#D6C4FF", name: "원고지 라벤더", role: "공중 원고지 격자" },
      { hex: "#FFE085", name: "재작성 골드", role: "다시 쓰이는 문장" },
      { hex: "#94D6FF", name: "부활 하늘빛", role: "아군 6인 부활 기둥" },
      { hex: "#FFFFFF", name: "기적 순백", role: "부활 빛 코어" },
    ];

    function makeHaruSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "잉크 필기", "단일 100%", 96, 6, 720,
          `${motKo} 스타일의 연보라·금빛 만년필 잉크 궤적이 단일 적을 베어냅니다.`,
          ["F1: 만년필 촉 점등", "F2: 연보라 잉크 곡선", "F3: 단일 적 100% 타격", "F4: 불가사리 금빛 스파크", "F5: 종이 파편 비산", "F6: 잉크 잔광"],
          `2D HD pixel art RPG time-notebook VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, pastel lavender fountain-pen ink arc slashing a single enemy with golden starfish sparkles, additive pixel bloom`,
          `2D HD 도트 RPG 시간 노트 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 만년필 연보라 잉크 궤적과 불가사리 금빛 스파크, 가산 픽셀 블룸`,
          [{ at: 0.36, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,240", dmgCls: "atk" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「복습」", "아군 전체 공격 +15%(2라운드) + 단일 120%", 128, 8, 940,
          `${motKo} 연출로 아군 전체에게 2라운드 공격 +15% 필기 노트를 공유하고 적 단일에게 120% 복습 타격을 꽂습니다.`,
          ["F1: 복습 노트 펼침", "F2: 아군 전체 공+15% 금줄 긋기", "F3: 단일 적 표적 메모", "F4: 단일 120% 잉크 타격", "F5: 연보라·하늘 별빛 상승", "F6: 2라운드 버프 각인", "F7: 노트 페이지 닫힘", "F8: 깔끔한 마무리"],
          `2D HD pixel art RPG review buff-strike VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, glowing lavender-gold notebook aura boosting all allies attack by 15% while launching a 120% ink bolt at an enemy, crisp pixel bloom`,
          `2D HD 도트 RPG 복습 스킬 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 아군 전체 공격 +15%와 단일 120% 잉크 타격, 가산 픽셀 블룸`,
          [
            { at: 0.28, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "공격 +15%", allyTag: "복습 2R", allyTagCls: "buff" },
            { at: 0.50, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,580", dmgCls: "atk" },
          ]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「되감기 노트」", "아군 1명 체력을 2행동 전 체력으로 되돌림(최대 최대 체력 45%)", 160, 8, 1020,
          `${motKo} 구도로 상처 입은 아군 1명 주위의 시곗바늘이 반시계로 되감기며 2행동 전 체력으로 복원합니다.`,
          ["F1: 최저 체력 아군 시간 정지", "F2: 반시계 되감기 링 생성", "F3: 시곗바늘 2칸 역회전!", "F4: 2행동 전 체력 복원(최대 45%)", "F5: 역류 잉크 방울 상승", "F6: 상처 궤적 소멸", "F7: 불가사리 별빛 마무리", "F8: 시간 정상화"],
          `2D HD pixel art RPG time-rewind heal VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, counter-clockwise spinning golden clock arc and reverse-flowing lavender ink restoring one ally's HP from 2 turns ago, additive pixel bloom`,
          `2D HD 도트 RPG 되감기 노트 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 반시계 시간 역회전으로 아군 1명 체력을 2행동 전으로 되돌림, 가산 픽셀 블룸`,
          [{ at: 0.46, buffAllies: ["ab2"], allyPop: "체력 되감기 +45%", heal: true, allyTag: "시간역행", allyTagCls: "heal" }]),
        ult: mkSkill("ult", "궁극기", "u", `「다시 쓰는 하루」 · ${verTag}`, "쓰러진 아군 전원 체력 35% 부활(1회) + 전체 20% 회복(없으면 전체 에너지 +25)", 192, 12, 1560,
          `${motKo} 궁극 시간 역행 구도! 쓰러진 아군 전원을 35% 체력으로 다시 써 내려가 부활시키고 아군 전체 20% 회복(또는 에너지 +25)을 선사합니다.`,
          ["F1: " + `"시간이여, 되감겨라."`, "F2: 전장 시간 완전 정지", "F3: 궁극 시간 역행 구도 전개", "F4: 눈부신 백광 기적 섬광!", "F5: 쓰러진 아군 전원 35% 부활!", "F6: 아군 전체 20% 회복 / 에너지 +25", "F7: 반시계 페이지·잉크 역류 최고조", "F8: 6인 아군 자리 황금 빛기둥", "F9: 연보라·하늘 별빛 승천", "F10: 불가사리 성광 확산", "F11: 새 페이지 안착", "F12: 다시 시작되는 하루"],
          `2D HD pixel art RPG ultimate mass-revive time-rewind VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, breathtaking counter-clockwise time rewind resurrecting all fallen allies at 35% HP with lavender-gold light pillars and flipping pages, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 다시 쓰는 하루 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 쓰러진 아군 전원 35% 부활과 전체 20% 회복을 이루는 시간 역행 대부활, 가산 픽셀 블룸`,
          [
            { at: 0.42, shake: "sm", buffAllies: ["af0", "ab2"], allyPop: "전원 부활 35%!", heal: true, allyTag: "재탄생", allyTagCls: "gold" },
            { at: 0.64, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "+20% / 에너지+25", heal: true, allyTag: "다시쓰는하루", allyTagCls: "heal" },
          ]),
      };
    }

    function makeHaruRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.5 : H * 0.28;
          p.taperedArcSlash({ cx: ex, cy: ey, rx: 48 * sc, ry: 34 * sc, a0: 0.6, a1: -2.4, maxThick: 16 * sc, sweep: easeOutQuint(clamp01(t / 0.45)), dissolve: clamp01((t - 0.35) / 0.65), colDark: c0, colMid: c1, colHi: c2, colCore: c4, seed: 190 + mode });
          p.flushBloom(0.78);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.ringPts(p, W * 0.5, solo ? H * 0.68 : H * 0.74, 108 * sc * easeOut(t), 34 * sc * easeOut(t), c3, env, 40, 2, true, 0.85);
          if (t >= 0.35) {
            const u = (t - 0.35) / 0.65;
            p.starFlare(W * 0.5, solo ? H * 0.28 : H * 0.28, 32 * sc * (1 - u), 16 * sc * (1 - u), c1, c4, 1 - u, 0.95);
          }
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ax = solo ? W * 0.5 : W * 0.78, ay = solo ? H * 0.52 : H * 0.84;
          const env = Math.sin(clamp01(t) * Math.PI);
          // 반시계 시계판 + 역회전 바늘
          M.ringPts(p, ax, ay, 36 * sc, 36 * sc, c3, env, 36, 2.5, true, 0.9);
          const ang = -t * Math.PI * 5;
          p.line(ax, ay, ax + Math.cos(ang) * 30 * sc, ay + Math.sin(ang) * 30 * sc, c4, env, 2.5, true, 1.0);
          p.line(ax, ay, ax + Math.cos(ang * 0.3) * 20 * sc, ay + Math.sin(ang * 0.3) * 20 * sc, c1, env, 3, true, 0.9);
          p.flushBloom(0.82);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, cy = solo ? H * 0.5 : H * 0.72;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 거대 시간 노트 + 36장 페이지 오른쪽→왼쪽 역방향 넘김!
            M.openBook(p, cx, cy + 12 * sc, 72 * sc * easeOut(clamp01(t * 2)), 48 * sc, c0, c2, c3, env);
            for (let i = 0; i < 36; i++) {
              const pu = (t * 1.45 + i / 36) % 1;
              const px = lerp(W * 0.92, W * 0.08, pu);
              const py = cy + 12 * sc - Math.sin(pu * Math.PI) * 112 * sc + (hash1(i * 19) - 0.5) * 44 * sc;
              M.flyingPage(p, px, py, -pu * 4, (9 + hash1(i * 7) * 5) * sc, i % 2 ? c1 : c2, c3, Math.sin(pu * Math.PI) * env);
            }
          } else if (mode === 2) {
            // v2: 50개 연보라·시안 잉크 방울 바닥→하늘 중력 역류!
            for (let i = 0; i < 50; i++) {
              const u = (t * 1.5 + hash1(i * 23.1)) % 1;
              const ix = W * (0.06 + hash1(i * 41.7) * 0.88) + Math.sin(u * 8 + i) * 10 * sc;
              const iy = lerp(H * 0.96, H * 0.14, easeIn(u));
              const r = (2.5 + hash1(i * 9.1) * 4.5) * sc;
              p.disc(ix, iy, r, i % 3 === 0 ? c3 : i % 2 ? c1 : c2, Math.sin(u * Math.PI) * env, true, 0.88);
              p.line(ix, iy, ix, iy + 14 * sc, c4, Math.sin(u * Math.PI) * env * 0.65, 1.5, true, 0.85);
            }
            p.starFlare(cx, cy - 20 * sc, 72 * sc * env, 22 * sc * env, c3, c4, env, 0.95);
          } else if (mode === 3) {
            // v3: 초대형 반시계 회전 황금 시계판 + 12눈금 + 불가사리 별빛!
            const r = 104 * sc * easeOut(clamp01(t * 2));
            M.ringPts(p, cx, cy - 10 * sc, r, r, c1, env, 56, 3, true, 0.9);
            M.ringPts(p, cx, cy - 10 * sc, r * 0.78, r * 0.78, c2, env * 0.8, 44, 1.5, true, 0.8);
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * Math.PI * 2;
              p.line(cx + Math.cos(a) * r * 0.84, cy - 10 * sc + Math.sin(a) * r * 0.84, cx + Math.cos(a) * r * 0.98, cy - 10 * sc + Math.sin(a) * r * 0.98, c1, env, 2.5, true, 0.9);
            }
            // 맹렬히 반시계 역회전하는 시침·분침
            const fastA = -t * Math.PI * 7.5;
            const slowA = -t * Math.PI * 2.2;
            p.line(cx, cy - 10 * sc, cx + Math.cos(fastA) * r * 0.86, cy - 10 * sc + Math.sin(fastA) * r * 0.86, c4, env, 3, true, 1.0);
            p.line(cx, cy - 10 * sc, cx + Math.cos(slowA) * r * 0.56, cy - 10 * sc + Math.sin(slowA) * r * 0.56, c1, env, 4, true, 0.95);
            p.starFlare(cx, cy - 10 * sc, 24 * sc * env, 24 * sc * env, c3, c4, env, 0.95);
          } else {
            // v4: 공중 원고지 격자 재작성 + 아군 6인 자리 전원 부활 빛기둥!
            for (let row = 0; row < 5; row++) {
              const ry = cy - 64 * sc + row * 28 * sc;
              p.line(W * 0.08, ry, W * 0.92, ry, c1, env * 0.55, 1, true, 0.7);
              const writeW = W * 0.78 * easeOut(clamp01(t * 2.2 - row * 0.14));
              if (writeW > 2) p.rect(W * 0.10, ry - 6 * sc, writeW, 4 * sc, c2, env * 0.9, true, 0.9);
            }
            [0.20, 0.50, 0.80].forEach((fx) => {
              const bw = 22 * sc * env;
              p.rect(W * fx - bw * 0.5, cy - 105 * sc, bw, 165 * sc, c3, env * 0.52, true, 0.9);
              p.rect(W * fx - bw * 0.2, cy - 105 * sc, bw * 0.4, 165 * sc, c4, env * 0.92, true, 1.0);
            });
          }
          p.flushBloom(0.85);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.haru = {
      v1: mkVer("v1", "V1 · 거대 시간 노트 & 36페이지 역방향 넘김", "v1 역방향 페이지", "대형 노트 · 36페이지 역행 넘김", "거대한 시간 노트의 36장 페이지가 오른쪽에서 왼쪽으로 역방향 펄럭이며 시간을 되감는 구도.", "#121226", P1, makeHaruSkills("역방향 페이지", "giant open time notebook with 36 glowing pages flipping backwards from right to left", "시간 노트 36페이지 역방향 넘김"), makeHaruRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 50방울 만년필 잉크 역류 & 기적 회복", "v2 잉크 역류", "중력 역행 50잉크 · 별빛 부활", "바닥에서 하늘로 거꾸로 솟구치는 50개의 연보라·시안 만년필 잉크 방울이 전원을 되살리는 구도.", "#15112A", P2, makeHaruSkills("잉크 중력역류", "50 pastel lavender and cyan fountain-pen ink droplets flowing upwards in reverse gravity", "만년필 잉크 50방울 중력 역류"), makeHaruRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 반시계 역회전 황금 시계 & 불가사리 별빛", "v3 반시계 역행", "12눈금 황금 시계 · 고속 역회전", "초대형 황금 시계판과 바늘이 반시계 방향으로 맹렬히 역회전하며 아군 전원을 부활시키는 구도.", "#10152C", P3, makeHaruSkills("반시계 황금시계", "giant golden clock face spinning rapidly counter-clockwise with lavender hand trails", "반시계 역회전 황금 시계판"), makeHaruRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 원고지 재작성 & 전원 부활 빛기둥", "v4 원고지 부활", "황금 문장 재작성 · 3중 부활기둥", "공중의 원고지 격자 위에 황금 문장이 다시 쓰이며 아군 진영에 찬란한 부활 빛기둥이 내려오는 구도.", "#17162E", P4, makeHaruSkills("원고지 재작성", "floating lavender manuscript grid being rewritten in golden ink above glowing team resurrection pillars", "원고지 재작성과 전원 부활 빛기둥"), makeHaruRenderers(4, P4)),
    };
  })();

  // =========================================================================
  // #20 도아 (doa) — 골목 카페의 바리스타 (윤회 · 특수형)
  // =========================================================================
  (function buildDoa() {
    const P1 = [
      { hex: "#2A1810", name: "로스팅 에스프레소", role: "커피잔·원두 음영" },
      { hex: "#5C3824", name: "딥 모카", role: "에스프레소 크레마" },
      { hex: "#E6A855", name: "카라멜 골드", role: "황금 크레마 폭발" },
      { hex: "#FFE6C2", name: "스팀 밀크", role: "6줄기 향긋한 스팀" },
      { hex: "#FFFDF8", name: "라떼 순백", role: "스팀 코어" },
    ];
    const P2 = [
      { hex: "#2E1A12", name: "카페 브라운", role: "라떼 컵 배경" },
      { hex: "#D48E46", name: "크레마 골드", role: "라떼 수면 링" },
      { hex: "#FFF6E8", name: "밀크폼 크림", role: "하트 라떼 아트" },
      { hex: "#FFB3C6", name: "온기 로즈", role: "회복·버프 하트" },
      { hex: "#FFFFFF", name: "거품 순백", role: "라떼 아트 코어" },
    ];
    const P3 = [
      { hex: "#24130A", name: "다크 로스트", role: "40알 원두 본체" },
      { hex: "#9E5C2E", name: "미디엄 로스트", role: "원두 하이라이트" },
      { hex: "#F2B85A", name: "포타필터 골드", role: "추출 황금 샷" },
      { hex: "#E8F4FF", name: "고압 스팀", role: "좌우 스팀 노즐" },
      { hex: "#FFFFFF", name: "스팀 순백", role: "노즐 코어" },
    ];
    const P4 = [
      { hex: "#29180E", name: "골목 카페 우드", role: "창가 배경" },
      { hex: "#F7BE60", name: "햇살 골드", role: "5가닥 카페 창가 햇살" },
      { hex: "#FFDF9E", name: "블렌드 크림", role: "3스택 바리스타 오라" },
      { hex: "#9E6034", name: "시그니처 모카", role: "바닥 커피 링" },
      { hex: "#FFFDF5", name: "오전 햇살 순백", role: "햇살 코어" },
    ];

    function makeDoaSkills(verTag, motEn, motKo) {
      return {
        basic: mkSkill("basic", "평타", "b", "스팀 샷", "단일 90% + 자신 궁극기 에너지 +5 (바리스타 모드 시 적 전체 70%)", 96, 6, 740,
          `${motKo} 스타일의 뜨거운 크레마 스팀 샷으로 적을 강타하고 도아의 궁극기 에너지 +5를 채웁니다.`,
          ["F1: 포타필터 압력 상승", "F2: 카라멜 크레마 샷 발사", "F3: 적 90% (모드 시 전체 70%) 타격", "F4: 향긋한 스팀 확산", "F5: 도아 궁극기 에너지 +5 점등", "F6: 커피 향 잔광"],
          `2D HD pixel art RPG barista coffee VFX sprite sheet, 6 horizontal frames 96x96px, ${motEn}, hot golden espresso crema steam shot hitting enemy while recharging barista ultimate energy, additive pixel bloom`,
          `2D HD 도트 RPG 바리스타 평타 스프라이트 시트, 가로 6프레임 96x96px, ${motKo}, 뜨거운 크레마 스팀 샷 타격과 자신 궁극기 에너지 +5, 가산 픽셀 블룸`,
          [{ at: 0.36, shake: "sm", hitEnemies: ["ef1"], dmgText: "-1,140", dmgCls: "atk" }, { at: 0.56, buffAllies: ["hero"], allyPop: "에너지 +5", allyTag: "에너지+5", allyTagCls: "gold" }]),
        skill1: mkSkill("skill1", "스킬 1", "s1", "「에스프레소 샷」", "공격력 최고 아군 즉시 추가 행동 1회", 128, 8, 920,
          `${motKo} 연출로 공격력이 가장 높은 아군에게 진한 더블 에스프레소 샷을 건네 즉시 추가 행동 1회를 부여합니다.`,
          ["F1: 진한 에스프레소 추출", "F2: 에이스 아군에게 잔 전달", "F3: 카페인 오버드라이브 점화!", "F4: 즉시 추가 행동 1회 확정!", "F5: 카라멜·금빛 번개 스팀", "F6: 초고속 가속 링 확산", "F7: 원두 스파크 상승", "F8: 추가 턴 돌입"],
          `2D HD pixel art RPG espresso extra-turn buff VFX sprite sheet, 8 horizontal frames 128x128px, ${motEn}, steaming golden espresso cup infusing an ally with caffeine overdrive lightning granting an immediate extra turn, crisp pixel bloom`,
          `2D HD 도트 RPG 에스프레소 샷 버프 스프라이트 시트, 가로 8프레임 128x128px, ${motKo}, 최고공 아군 카페인 오버드라이브와 즉시 추가 행동 1회, 가산 픽셀 블룸`,
          [{ at: 0.42, buffAllies: ["af0"], allyPop: "즉시 추가 행동!", allyTag: "추가턴!", allyTagCls: "gold" }]),
        skill2: mkSkill("skill2", "스킬 2", "s2", "「라떼 아트」", "아군 전체 회복 공×110% + 랜덤 버프 1개(공/방/속 +20%, 2행동)", 160, 8, 1020,
          `${motKo} 구도로 아군 진영에 부드러운 우유 거품 하트 라떼 아트를 그려 110% 전체 회복과 랜덤 버프 +20%를 선사합니다.`,
          ["F1: 따뜻한 스팀 밀크 주입", "F2: 아군 전역 라떼 수면 전개", "F3: 순백 하트 라떼 아트 완성!", "F4: 아군 전체 110% 회복", "F5: 랜덤 공/방/속 +20% 버프 점등", "F6: 포근한 우유 거품 상승", "F7: 카라멜 향기 파문", "F8: 따뜻한 여운"],
          `2D HD pixel art RPG latte art party heal VFX sprite sheet, 8 horizontal frames 160x160px, ${motEn}, creamy milk foam forming a glowing heart latte art across allies granting 110% heal and +20% random buff, additive pixel bloom`,
          `2D HD 도트 RPG 라떼 아트 회복 스프라이트 시트, 가로 8프레임 160x160px, ${motKo}, 우유 거품 하트 라떼 아트로 아군 전체 110% 회복과 랜덤 버프 +20%, 가산 픽셀 블룸`,
          [{ at: 0.46, buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "+1,420 버프+20%", heal: true, allyTag: "라떼버프2T", allyTagCls: "heal" }]),
        ult: mkSkill("ult", "궁극기", "u", `「시그니처 블렌드」 · ${verTag}`, "3라운드 바리스타 모드(평타 적 전체 70% + 아군 전체 공격 +10%)", 192, 12, 1500,
          `${motKo} 궁극 바리스타 모드 개방! 3라운드 동안 평타가 적 전체 70% 광역으로 강화되고 아군 전체 공격력이 +10% 상승합니다.`,
          ["F1: " + `"바리스타 모드, 온!"`, "F2: 골목 카페 시그니처 개방", "F3: 궁극 바리스타 모티브 전개", "F4: 고압 스팀·크레마 클라이맥스!", "F5: 3라운드 바리스타 모드 ON!", "F6: 아군 전체 공격 +10% 향기 버프", "F7: 적 전체 70% 광역 평타 예고파", "F8: 카라멜·밀크 스팀 최고조", "F9: 황금 커피 링 3중 확산", "F10: 볶은 원두·하트 스파크", "F11: 포근한 카페 햇살", "F12: 3라운드 모드 유지"],
          `2D HD pixel art RPG ultimate barista mode VFX sprite sheet, 12 horizontal frames 192x192px, ${motEn}, warm golden signature coffee blend activation entering 3-round Barista Mode with espresso crema waves, milk foam steam, and +10% team attack aura, additive pixel bloom`,
          `2D HD 도트 RPG 궁극기 시그니처 블렌드 스프라이트 시트, 가로 12프레임 192x192px, ${motKo}, 3라운드 바리스타 모드(평타 전체 70% + 아군 공 +10%) 개방, 가산 픽셀 블룸`,
          [
            { at: 0.42, shake: "sm", buffAllies: ["af0", "hero", "af2", "ab0", "ab1", "ab2"], allyPop: "바리스타 모드 ON!", allyTag: "공+10% 3R", allyTagCls: "gold" },
            { at: 0.62, shake: "sm", hitEnemies: ["ef0", "ef1", "ef2", "eb0", "eb1", "eb2"], dmgText: "광역평타 준비!", dmgCls: "gold" },
          ]),
      };
    }

    function makeDoaRenderers(mode, pal) {
      const [c0, c1, c2, c3, c4] = pal.map((x) => x.hex);
      return {
        basic(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ex = W * 0.5, ey = solo ? H * 0.42 : H * 0.28;
          if (t >= 0.25) p.organicBurst({ cx: ex, cy: ey, progress: (t - 0.25) / 0.75, scale: 34 * sc, clusters: 9, colSmoke: c0, colDark: c1, colMid: c2, colHi: c3, colCore: c4, seed: 200 + mode });
          if (t >= 0.5) {
            const hx = W * 0.5, hy = solo ? H * 0.76 : H * 0.66;
            p.starFlare(hx, hy, 22 * sc * (1 - (t - 0.5) * 2), 22 * sc * (1 - (t - 0.5) * 2), c2, c4, 1 - (t - 0.5) * 2, 0.9);
          }
          p.flushBloom(0.76);
        },

        skill1(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const ax = solo ? W * 0.5 : W * 0.22, ay = solo ? H * 0.54 : H * 0.66;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.teacup(p, ax, ay - 22 * sc, 18 * sc, 16 * sc, c1, c2, c3, c4, t, env);
          for (let k = 0; k < 3; k++) {
            const y = ay + 24 * sc - ((t * 2.4 + k * 0.33) % 1) * 76 * sc;
            p.line(ax - 16 * sc, y + 8 * sc, ax, y, c2, env, 3, true, 0.9);
            p.line(ax + 16 * sc, y + 8 * sc, ax, y, c2, env, 3, true, 0.9);
          }
          p.flushBloom(0.8);
        },

        skill2(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, ay = solo ? H * 0.52 : H * 0.74;
          const env = Math.sin(clamp01(t) * Math.PI);
          M.ringPts(p, cx, ay, 108 * sc * easeOut(t), 42 * sc * easeOut(t), c2, env, 44, 3, true, 0.85);
          M.pixelHeart(p, cx, ay - 6 * sc, 34 * sc * easeOut(clamp01(t * 1.8)), c3, c4, env);
          p.flushBloom(0.8);
        },

        ult(p, W, H, t, opts) {
          const solo = opts && opts.soloSprite;
          const sc = W / 300;
          const cx = W * 0.5, cy = solo ? H * 0.54 : H * 0.68;
          const env = Math.sin(clamp01(t) * Math.PI);

          if (mode === 1) {
            // v1: 초대형 에스프레소 잔 + 크레마 황금 스팀 6줄기 대폭발!
            M.teacup(p, cx, cy + 16 * sc, 56 * sc * easeOut(clamp01(t * 2)), 44 * sc, c1, c2, c3, c4, t, env);
            for (let s = 0; s < 6; s++) {
              const bx = cx + (s - 2.5) * 26 * sc;
              for (let i = 0; i < 20; i++) {
                const u = i / 19;
                const sx = bx + Math.sin(u * 6 - t * 14 + s) * 10 * sc;
                const sy = cy - 16 * sc - u * 135 * sc * easeOut(t);
                p.disc(sx, sy, Math.max(1.5, (5 - u * 3) * sc), i % 3 === 0 ? c4 : i % 2 ? c3 : c2, (1 - u * 0.7) * env, true, 0.85);
              }
            }
          } else if (mode === 2) {
            // v2: 초대형 커피잔 수면 위 순백 우유 거품 하트 라떼 아트 개화!
            const r = 104 * sc * easeOut(clamp01(t * 1.9));
            p.disc(cx, cy - 8 * sc, r * 0.94, c0, env * 0.72, false, 0.1);
            M.ringPts(p, cx, cy - 8 * sc, r, r, c1, env, 52, 4, true, 0.9);
            M.ringPts(p, cx, cy - 8 * sc, r * 0.78, r * 0.78, c2, env * 0.85, 44, 2, true, 0.85);
            M.pixelHeart(p, cx, cy - 14 * sc, 52 * sc * easeOutQuint(clamp01(t * 1.6)), c2, c4, env);
            M.pixelHeart(p, cx, cy - 14 * sc, 30 * sc * easeOutQuint(clamp01(t * 1.6)), c3, c4, env);
          } else if (mode === 3) {
            // v3: 40알 볶은 원두 고속 회오리 + 좌우 포타필터 고압 스팀 분사!
            for (let i = 0; i < 40; i++) {
              const a = (i / 40) * Math.PI * 2 + t * 7;
              const r = (28 + (i % 5) * 22) * sc * easeOut(t);
              const bx = cx + Math.cos(a) * r;
              const by = cy - 14 * sc + Math.sin(a) * r * 0.56;
              p.disc(bx, by, 4.5 * sc, c0, env * 0.95, false, 0.1);
              p.rect(bx - 1, by - 3 * sc, 2, 6 * sc, c2, env, true, 0.85);
            }
            // 좌우 고압 스팀 노즐 대각 분사
            p.line(0, cy + 40 * sc, cx - 10 * sc, cy - 45 * sc, c3, env * 0.85, Math.max(8, 18 * sc), true, 0.9);
            p.line(W, cy + 40 * sc, cx + 10 * sc, cy - 45 * sc, c3, env * 0.85, Math.max(8, 18 * sc), true, 0.9);
            p.stretchedSparks({ cx, cy: cy - 20 * sc, progress: t, count: 44, minSpd: 35 * sc, maxSpd: 135 * sc, colA: c2, colB: c3, colCore: c4, seed: 2003 });
          } else {
            // v4: 골목 카페 창가 대각 햇살 5가닥 + 3라운드 시그니처 블렌드 황금 3링!
            for (let i = 0; i < 5; i++) {
              const sx = W * (0.04 + i * 0.16);
              p.line(sx, 0, sx + 125 * sc, H * 0.92, i % 2 ? c1 : c2, env * 0.42, Math.max(12, 24 * sc), true, 0.85);
            }
            // 3라운드 바리스타 모드 3중 회전 링
            for (let k = 0; k < 3; k++) {
              const rad = (54 + k * 34) * sc * easeOut(clamp01(t * 1.8 - k * 0.1));
              M.ringPts(p, cx, cy, rad, rad * 0.38, k === 0 ? c4 : k === 1 ? c1 : c2, env, 44, 3, true, 0.9);
            }
            p.starFlare(cx, cy - 16 * sc, 48 * sc * env, 48 * sc * env, c1, c4, env, 0.95);
          }
          p.flushBloom(0.84);
        },
      };
    }

    window.CHAR_VFX_REGISTRY.doa = {
      v1: mkVer("v1", "V1 · 초대형 에스프레소 잔 & 6줄기 크레마 스팀", "v1 크레마 스팀", "거대 커피잔 · 6줄기 황금 스팀", "초대형 에스프레소 잔에서 황금 크레마와 6줄기 향긋한 스팀이 피어오르며 바리스타 모드를 켜는 구도.", "#1C110B", P1, makeDoaSkills("크레마 스팀", "giant steaming espresso cup erupting with 6 winding golden crema steam plumes", "초대형 에스프레소 잔과 6줄기 스팀"), makeDoaRenderers(1, P1)),
      v2: mkVer("v2", "V2 · 우유 거품 하트 라떼 아트 개화", "v2 하트 라떼아트", "거대 라떼 수면 · 순백 하트 아트", "거대한 커피잔 수면 위로 순백 우유 거품 하트 라떼 아트가 우아하게 피어나는 따뜻한 구도.", "#20140E", P2, makeDoaSkills("하트 라떼아트", "top-down giant latte cup blooming with a luminous pure-white milk-foam heart latte art", "우유 거품 하트 라떼 아트 개화"), makeDoaRenderers(2, P2)),
      v3: mkVer("v3", "V3 · 40알 볶은 원두 회오리 & 고압 스팀 노즐", "v3 원두 회오리", "40원두 회오리 · 좌우 고압 스팀", "40알의 볶은 커피 원두가 고속 회오리를 그리며 좌우 고압 스팀 노즐이 교차 분사되는 구도.", "#1A0F0A", P3, makeDoaSkills("원두 스팀샷", "40 swirling roasted coffee beans hit by dual cross-firing high-pressure white steam nozzles", "40알 원두 회오리와 고압 스팀 샷"), makeDoaRenderers(3, P3)),
      v4: mkVer("v4", "V4 · 골목 카페 창가 햇살 & 3라운드 블렌드 링", "v4 카페 햇살", "5가닥 창가 햇살 · 3중 블렌드 링", "따뜻한 골목 카페 창가 햇살 5가닥이 대각으로 비추며 3라운드 시그니처 블렌드 황금 링이 켜지는 구도.", "#24170E", P4, makeDoaSkills("카페 창가 햇살", "5 warm diagonal café window sunbeams illuminating 3 golden Signature Blend mode rings", "골목 카페 창가 햇살과 3중 블렌드 링"), makeDoaRenderers(4, P4)),
    };
  })();
})();
