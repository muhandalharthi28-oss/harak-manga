/* =========================================================================
   مانجا حَرَك — مكتبة المانجا المدمجة ومولّد الأغلفة وصفحات المانجا (SVG)
   ========================================================================= */

(function () {
  const GENRES = [
    { id: "all", label: "الكل" },
    { id: "action", label: "أكشن" },
    { id: "racing", label: "سباقات" },
    { id: "mystery", label: "غموض" },
    { id: "sports", label: "رياضة" },
    { id: "scifi", label: "خيال علمي" },
    { id: "cozy", label: "دافئ" }
  ];

  /* Helper: build radial speed lines polygon array */
  function speedLines(cx, cy, count, innerR, outerR, color, opacity = 0.22, seed = 1) {
    let out = "";
    for (let i = 0; i < count; i++) {
      const a = ((i / count) * Math.PI * 2) + ((i * seed * 17) % 7) * 0.012;
      const spread = (i % 3 === 0 ? 0.042 : 0.02);
      const rIn = innerR + ((i * 29 + seed * 13) % 28);
      const x1 = (cx + Math.cos(a) * rIn).toFixed(1);
      const y1 = (cy + Math.sin(a) * rIn).toFixed(1);
      const x2 = (cx + Math.cos(a - spread) * outerR).toFixed(1);
      const y2 = (cy + Math.sin(a - spread) * outerR).toFixed(1);
      const x3 = (cx + Math.cos(a + spread) * outerR).toFixed(1);
      const y3 = (cy + Math.sin(a + spread) * outerR).toFixed(1);
      out += `<polygon points="${x1},${y1} ${x2},${y2} ${x3},${y3}" fill="${color}" opacity="${opacity}"/>`;
    }
    return out;
  }

  /* Cover SVG generator (300x420 aspect ratio) */
  function makeCoverSVG(id) {
    const uid = `cov-${id}-${Math.floor(Math.random() * 99999)}`;
    const defs = `
      <defs>
        <pattern id="${uid}-dots" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill="#0d0d12" opacity="0.28"/>
        </pattern>
        <pattern id="${uid}-hatch" width="7" height="7" patternTransform="rotate(35)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="7" stroke="#0d0d12" stroke-width="1.3" opacity="0.22"/>
        </pattern>
        <pattern id="${uid}-wdots" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.3" fill="#ffffff" opacity="0.22"/>
        </pattern>
        <linearGradient id="${uid}-sky-desert" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#191018"/>
          <stop offset="48%" stop-color="#b91c3c"/>
          <stop offset="82%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#fef3c7"/>
        </linearGradient>
        <linearGradient id="${uid}-sky-drift" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#090c14"/>
          <stop offset="55%" stop-color="#172038"/>
          <stop offset="100%" stop-color="#3b0a1a"/>
        </linearGradient>
        <linearGradient id="${uid}-sky-moon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0b1220"/>
          <stop offset="58%" stop-color="#1e293b"/>
          <stop offset="100%" stop-color="#334155"/>
        </linearGradient>
        <linearGradient id="${uid}-sky-soccer" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#111827"/>
          <stop offset="52%" stop-color="#1f2937"/>
          <stop offset="100%" stop-color="#e11d48"/>
        </linearGradient>
        <linearGradient id="${uid}-sky-scifi" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#060c14"/>
          <stop offset="60%" stop-color="#0f2938"/>
          <stop offset="100%" stop-color="#0ea5e9"/>
        </linearGradient>
        <linearGradient id="${uid}-sky-cozy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1c1917"/>
          <stop offset="55%" stop-color="#78350f"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <clipPath id="${uid}-frame"><rect x="0" y="0" width="300" height="420"/></clipPath>
      </defs>
    `;

    let art = "";
    if (id === "desert-blade") {
      art = `
        <rect width="300" height="420" fill="url(#${uid}-sky-desert)"/>
        <circle cx="150" cy="145" r="88" fill="#fef3c7" opacity="0.92"/>
        <circle cx="150" cy="145" r="76" fill="#f59e0b" opacity="0.35"/>
        ${speedLines(150, 145, 26, 72, 260, "#191018", 0.16, 3)}
        <rect width="300" height="420" fill="url(#${uid}-dots)" opacity="0.4"/>
        <!-- Dunes -->
        <path d="M0 295 Q85 245 190 290 T300 268 L300 420 L0 420 Z" fill="#3a0d1a"/>
        <path d="M0 325 Q115 275 235 330 T300 315 L300 420 L0 420 Z" fill="#12090d"/>
        <path d="M0 365 Q95 330 220 375 T300 360 L300 420 L0 420 Z" fill="#09070a"/>
        <!-- Warrior silhouette -->
        <path d="M132 195 Q150 172 168 195 L182 260 L198 328 L162 328 L156 268 L142 332 L110 330 L122 256 Z" fill="#09070a"/>
        <circle cx="150" cy="176" r="19" fill="#09070a"/>
        <!-- Crimson scarf billowing -->
        <path d="M135 192 Q90 182 44 218 Q72 204 102 214 Q74 224 46 250 Q94 228 142 206 Z" fill="#e11d48"/>
        <path d="M135 192 Q95 186 58 210" stroke="#fda4af" stroke-width="2" fill="none" opacity="0.7"/>
        <!-- Glowing curved blade slash -->
        <path d="M35 280 Q168 205 268 88 Q210 176 72 292 Z" fill="#fef3c7" stroke="#e11d48" stroke-width="2.5"/>
        <path d="M22 294 L274 78" stroke="#ffffff" stroke-width="2" opacity="0.8" stroke-dasharray="18 8"/>
        <!-- Ink splatters -->
        <circle cx="242" cy="108" r="4" fill="#09070a"/>
        <circle cx="255" cy="126" r="2.5" fill="#e11d48"/>
        <circle cx="80" cy="248" r="3" fill="#fef3c7"/>
        <circle cx="215" cy="158" r="2.5" fill="#fef3c7"/>
        <!-- Sharp comic eye glint -->
        <path d="M142 174 L152 172 L149 177 Z" fill="#fbbf24"/>
      `;
    } else if (id === "midnight-drift") {
      art = `
        <rect width="300" height="420" fill="url(#${uid}-sky-drift)"/>
        <rect width="300" height="420" fill="url(#${uid}-wdots)" opacity="0.45"/>
        <!-- City skyline -->
        <path d="M0 165 L24 165 L24 115 L52 115 L52 145 L78 145 L78 90 L110 90 L110 155 L140 155 L140 105 L175 105 L175 150 L212 150 L212 78 L244 78 L244 138 L272 138 L272 108 L300 108 L300 225 L0 225 Z" fill="#0b101b"/>
        <!-- Neon skyline windows -->
        <rect x="86" y="102" width="4" height="14" fill="#38bdf8" opacity="0.7"/>
        <rect x="96" y="114" width="4" height="18" fill="#e11d48" opacity="0.7"/>
        <rect x="220" y="92" width="5" height="22" fill="#38bdf8" opacity="0.8"/>
        <rect x="231" y="112" width="4" height="12" fill="#f43f5e" opacity="0.8"/>
        <!-- Perspective highway -->
        <polygon points="0,235 300,210 300,420 0,420" fill="#0d0f17"/>
        <polygon points="105,222 140,220 20,420 0,420" fill="#1b2436" opacity="0.65"/>
        <polygon points="165,218 205,215 300,360 300,420 225,420" fill="#1b2436" opacity="0.5"/>
        <!-- Road dashed lines -->
        <path d="M150 220 L108 420" stroke="#e2e8f0" stroke-width="3" stroke-dasharray="18 22" opacity="0.55"/>
        ${speedLines(150, 215, 22, 20, 320, "#38bdf8", 0.14, 5)}
        <!-- Drifting sports car silhouette -->
        <g transform="translate(150, 265) rotate(-14)">
          <path d="M-95 25 L-72 -18 L-28 -36 L34 -34 L78 -8 L98 20 L86 38 L-88 38 Z" fill="#07080c" stroke="#f8fafc" stroke-width="2"/>
          <path d="M-62 -14 L-24 -30 L28 -28 L64 -8 Z" fill="#1e293b"/>
          <ellipse cx="-62" cy="34" rx="18" ry="18" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
          <ellipse cx="60" cy="34" rx="18" ry="18" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
          <!-- Fierce crimson taillights -->
          <rect x="-86" y="4" width="24" height="9" rx="2" fill="#f43f5e"/>
          <rect x="64" y="4" width="22" height="8" rx="2" fill="#38bdf8"/>
          <!-- Tire smoke -->
          <path d="M-110 38 Q-70 10 -35 36 Q-10 18 25 42 Z" fill="#f8fafc" opacity="0.22"/>
        </g>
        <!-- Red taillight light streaks -->
        <path d="M85 288 L0 355 L0 385 L100 296 Z" fill="#e11d48" opacity="0.62"/>
        <path d="M122 276 L0 328 L0 340 L132 282 Z" fill="#fb7185" opacity="0.45"/>
        <!-- Rain diagonal lines -->
        <path d="M20 0 L-10 120 M90 0 L40 190 M180 0 L130 180 M260 0 L200 210 M300 40 L240 240" stroke="#e0f2fe" stroke-width="1.2" opacity="0.35"/>
      `;
    } else if (id === "moon-alchemist") {
      art = `
        <rect width="300" height="420" fill="url(#${uid}-sky-moon)"/>
        <!-- Giant crescent moon -->
        <circle cx="150" cy="145" r="88" fill="#f8f4e3"/>
        <circle cx="182" cy="132" r="76" fill="#0e172a"/>
        <!-- Astrolabe celestial rings -->
        <circle cx="150" cy="155" r="108" fill="none" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="10 6" opacity="0.7"/>
        <circle cx="150" cy="155" r="95" fill="none" stroke="#fcd34d" stroke-width="1" opacity="0.45"/>
        <ellipse cx="150" cy="155" rx="115" ry="38" transform="rotate(-22 150 155)" fill="none" stroke="#f59e0b" stroke-width="1.4" opacity="0.65"/>
        <ellipse cx="150" cy="155" rx="115" ry="38" transform="rotate(28 150 155)" fill="none" stroke="#38bdf8" stroke-width="1.2" opacity="0.45"/>
        <!-- Ancient fortress towers -->
        <path d="M0 320 L38 320 L38 250 L48 232 L58 250 L58 320 L240 320 L240 240 L255 215 L270 240 L270 320 L300 320 L300 420 L0 420 Z" fill="#090d16"/>
        <rect width="300" height="420" fill="url(#${uid}-dots)" opacity="0.22"/>
        <!-- Hooded alchemist silhouette -->
        <path d="M118 242 Q150 202 182 242 L208 355 L220 420 L80 420 L94 355 Z" fill="#070a11"/>
        <path d="M132 232 Q150 198 168 232 L158 256 L142 256 Z" fill="#0f172a"/>
        <!-- Floating golden astrolabe orb -->
        <circle cx="150" cy="272" r="22" fill="#f59e0b" opacity="0.22"/>
        <circle cx="150" cy="272" r="14" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
        <circle cx="150" cy="272" r="5" fill="#fef3c7"/>
        <!-- Soaring ink birds -->
        <path d="M62 110 Q72 100 82 110 Q92 100 100 112" stroke="#f8f4e3" stroke-width="2" fill="none"/>
        <path d="M210 195 Q220 186 228 195 Q236 186 244 196" stroke="#f8f4e3" stroke-width="2" fill="none"/>
        <!-- Stars -->
        <circle cx="48" cy="52" r="2" fill="#fef3c7"/>
        <circle cx="242" cy="68" r="2.2" fill="#fef3c7"/>
        <circle cx="268" cy="142" r="1.5" fill="#38bdf8"/>
        <circle cx="32" cy="182" r="1.8" fill="#fef3c7"/>
      `;
    } else if (id === "iron-striker") {
      art = `
        <rect width="300" height="420" fill="url(#${uid}-sky-soccer)"/>
        <!-- Stadium floodlight beams -->
        <polygon points="0,0 130,260 60,260" fill="#fef3c7" opacity="0.14"/>
        <polygon points="300,0 240,260 170,260" fill="#fef3c7" opacity="0.14"/>
        ${speedLines(150, 210, 32, 30, 310, "#ffffff", 0.2, 7)}
        <rect width="300" height="420" fill="url(#${uid}-hatch)" opacity="0.5"/>
        <!-- Diagonal manga panel energy band -->
        <polygon points="0,245 300,155 300,265 0,355" fill="#09090d" opacity="0.88"/>
        <!-- Giant dynamic soccer ball -->
        <g transform="translate(150, 200)">
          <circle r="66" fill="#f8fafc" stroke="#09090d" stroke-width="5"/>
          <polygon points="0,-24 22,-8 14,18 -14,18 -22,-8" fill="#09090d"/>
          <path d="M0,-24 L0,-56 M22,-8 L52,-20 M14,18 L34,48 M-14,18 L-34,48 M-22,-8 L-52,-20" stroke="#09090d" stroke-width="4.5"/>
          <circle r="76" fill="none" stroke="#e11d48" stroke-width="4" stroke-dasharray="28 14"/>
        </g>
        <!-- Striker silhouette kick arc -->
        <path d="M40 370 Q118 285 215 245 Q138 308 82 390 Z" fill="#f43f5e"/>
        <path d="M185 270 Q208 265 220 295 L248 395 L210 398 L194 335 L155 390 L132 372 L166 305 Z" fill="#09090d"/>
        <circle cx="195" cy="252" r="18" fill="#09090d"/>
        <path d="M180 242 L212 246 L192 232 Z" fill="#e11d48"/>
        <!-- Net pattern bottom -->
        <path d="M0 378 L300 378 M0 400 L300 400 M30 358 L20 420 M90 358 L80 420 M150 358 L145 420 M210 358 L220 420 M270 358 L285 420" stroke="#ffffff" stroke-width="1.2" opacity="0.24"/>
      `;
    } else if (id === "nebula-wolf") {
      art = `
        <rect width="300" height="420" fill="url(#${uid}-sky-scifi)"/>
        <!-- Shattered planet arc -->
        <circle cx="220" cy="110" r="72" fill="#e0f2fe" opacity="0.16"/>
        <circle cx="220" cy="110" r="56" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="16 8"/>
        <rect width="300" height="420" fill="url(#${uid}-wdots)" opacity="0.35"/>
        <!-- Orbital debris -->
        <polygon points="48,78 72,66 64,92" fill="#38bdf8" opacity="0.75"/>
        <polygon points="240,185 266,172 254,198" fill="#0ea5e9" opacity="0.7"/>
        <polygon points="90,142 104,132 108,150" fill="#f8fafc" opacity="0.6"/>
        ${speedLines(150, 210, 24, 52, 290, "#38bdf8", 0.14, 9)}
        <!-- Mecha wolf ronin silhouette -->
        <path d="M75 420 L94 285 L125 230 L108 182 L138 206 L166 206 L196 178 L182 232 L212 288 L232 420 Z" fill="#05080f"/>
        <path d="M98 286 L152 308 L206 286" stroke="#38bdf8" stroke-width="2.5" fill="none"/>
        <!-- Glowing visor streak -->
        <polygon points="126,232 178,228 172,238 128,240" fill="#22d3ee"/>
        <path d="M95 236 L265 218" stroke="#67e8f9" stroke-width="1.8" opacity="0.8"/>
        <!-- Energy katana -->
        <polygon points="36,342 260,120 268,128 48,354" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
        <circle cx="150" cy="340" r="10" fill="#0ea5e9" opacity="0.7"/>
      `;
    } else {
      /* spirit-cafe */
      art = `
        <rect width="300" height="420" fill="url(#${uid}-sky-cozy)"/>
        <rect width="300" height="420" fill="url(#${uid}-dots)" opacity="0.24"/>
        <!-- Warm lantern glow -->
        <circle cx="150" cy="185" r="110" fill="#fef3c7" opacity="0.18"/>
        <!-- Arched traditional doorway -->
        <path d="M0 420 L0 120 L300 120 L300 420 L236 420 L236 225 Q236 142 150 142 Q64 142 64 225 L64 420 Z" fill="#1c1917"/>
        <path d="M64 420 L64 225 Q64 142 150 142 Q236 142 236 225 L236 420 Z" fill="#292524" opacity="0.65"/>
        <!-- Hanging lantern -->
        <line x1="150" y1="142" x2="150" y2="188" stroke="#fef3c7" stroke-width="2"/>
        <polygon points="134,188 166,188 174,218 150,236 126,218" fill="#fbbf24" stroke="#78350f" stroke-width="2.5"/>
        <circle cx="150" cy="210" r="11" fill="#fef9c3"/>
        <!-- Dallah / Coffee cup silhouette on counter -->
        <rect x="36" y="340" width="228" height="80" fill="#0c0a09"/>
        <path d="M126 340 Q122 296 140 282 L160 282 Q178 296 174 340 Z" fill="#0c0a09"/>
        <path d="M168 294 Q192 294 188 318 L174 326" stroke="#f59e0b" stroke-width="3" fill="none"/>
        <path d="M128 308 L108 302" stroke="#f59e0b" stroke-width="3" fill="none"/>
        <!-- Fragrant steam curling into playful ink spirit -->
        <path d="M150 278 Q128 258 148 238 Q170 218 146 196" stroke="#fef3c7" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.72"/>
        <circle cx="144" cy="252" r="14" fill="#fef3c7" opacity="0.9"/>
        <circle cx="139" cy="250" r="2.2" fill="#1c1917"/>
        <circle cx="149" cy="250" r="2.2" fill="#1c1917"/>
        <path d="M140 257 Q144 261 148 257" stroke="#1c1917" stroke-width="1.8" fill="none"/>
        <!-- Floating fireflies -->
        <circle cx="96" cy="250" r="3" fill="#fde68a"/>
        <circle cx="204" cy="272" r="2.5" fill="#fde68a"/>
        <circle cx="182" cy="186" r="2" fill="#fef3c7"/>
      `;
    }

    return `<svg viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="غلاف المانجا" style="width:100%;height:100%;display:block">
      ${defs}
      <g clip-path="url(#${uid}-frame)">
        ${art}
        <rect x="0" y="0" width="300" height="420" fill="none" stroke="#0b0b0f" stroke-width="6" opacity="0.45"/>
      </g>
    </svg>`;
  }

  /* Helper: comic speech bubble in SVG */
  function bubble(x, y, w, h, lines, tail = "bl", dark = false) {
    const bg = dark ? "#111116" : "#ffffff";
    const fg = dark ? "#f8fafc" : "#0e0e13";
    const stroke = dark ? "#e11d48" : "#111116";
    let tailPath = "";
    if (tail === "bl") tailPath = `M${x + 22},${y + h - 4} L${x + 8},${y + h + 20} L${x + 42},${y + h - 2}`;
    else if (tail === "br") tailPath = `M${x + w - 42},${y + h - 2} L${x + w - 8},${y + h + 20} L${x + w - 22},${y + h - 4}`;
    else if (tail === "tl") tailPath = `M${x + 22},${y + 4} L${x + 8},${y - 18} L${x + 42},${y + 2}`;
    else if (tail === "none") tailPath = "";

    const cx = x + w / 2;
    const startY = y + h / 2 - ((lines.length - 1) * 11) + 5;
    const textSvg = lines
      .map((ln, idx) => `<text x="${cx}" y="${startY + idx * 22}" text-anchor="middle" direction="rtl" font-family="'Cairo','Tajawal','Noto Sans Arabic',sans-serif" font-weight="800" font-size="14.5" fill="${fg}">${ln}</text>`)
      .join("");

    return `
      <g>
        ${tailPath ? `<polygon points="${tailPath.replace(/[ML]/g, " ")}" fill="${bg}" stroke="${stroke}" stroke-width="3"/>` : ""}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(h / 2, 26)}" fill="${bg}" stroke="${stroke}" stroke-width="3"/>
        ${textSvg}
      </g>
    `;
  }

  /* Helper: dramatic SFX lettering */
  function sfx(x, y, text, color = "#e11d48", size = 34, rot = -10) {
    return `<text x="${x}" y="${y}" transform="rotate(${rot} ${x} ${y})" text-anchor="middle" direction="rtl" font-family="'Cairo','Tajawal',sans-serif" font-weight="900" font-size="${size}" fill="${color}" stroke="#09090d" stroke-width="5" paint-order="stroke fill" letter-spacing="1">${text}</text>`;
  }

  /* Authentic multi-panel manga page SVG generator (380x560 portrait comic page) */
  function makePageSVG(mangaId, chapterNum, pageIndex) {
    const uid = `pg-${mangaId}-${chapterNum}-${pageIndex}-${Math.floor(Math.random() * 99999)}`;
    const accentMap = {
      "desert-blade": "#e11d48",
      "midnight-drift": "#0ea5e9",
      "moon-alchemist": "#f59e0b",
      "iron-striker": "#e11d48",
      "nebula-wolf": "#22d3ee",
      "spirit-cafe": "#d97706"
    };
    const accent = accentMap[mangaId] || "#e11d48";

    const defs = `
      <defs>
        <pattern id="${uid}-tone" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.15" fill="#18181b" opacity="0.22"/>
        </pattern>
        <pattern id="${uid}-darktone" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill="#09090d" opacity="0.45"/>
        </pattern>
        <pattern id="${uid}-hlines" width="8" height="8" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="8" y2="8" stroke="#18181b" stroke-width="1" opacity="0.2"/>
        </pattern>
      </defs>
    `;

    // Custom dramatic storytelling script for Desert Blade Ch.1
    const scripts = {
      "desert-blade": [
        {
          topScene: "sandstorm",
          sfx: "هـووووو...",
          b1: ["العاصفة ما هدأت", "من ثلاث ليالي!"],
          botScene: "silhouette",
          b2: ["هناك... شيء يتحرك", "وراء الكثيب الأحمر!"],
          caption: "الصحراء الشرقية — منتصف الليل"
        },
        {
          topScene: "eyes",
          sfx: "تـك.. تـك..",
          b1: ["أخيراً طلع", "«حارس الرمال»!"],
          botScene: "bladeDraw",
          b2: ["إذا ما وقفته الآن...", "القرية كلها بتنتهي."],
          sfx2: "شـشـشـن!"
        },
        {
          topScene: "clash",
          sfx: "كـرااااك!",
          b1: ["مستحيل!! سرعة", "الضربة جنونية!"],
          botScene: "resolve",
          b2: ["نصل الرمال ما ينكسر...", "خذ هذي!!"]
        },
        {
          topScene: "burst",
          sfx: "بـوووووم!",
          b1: ["الصحراء انشقت", "لنصفين!!"],
          botScene: "horizon",
          b2: ["انتهت البداية فقط...", "الرحلة تبدأ الفجر."],
          caption: "يتبع في الفصل القادم ←"
        }
      ],
      "midnight-drift": [
        {
          topScene: "highway",
          sfx: "فـرررر!",
          b1: ["الجبل رطب اليوم...", "منعطف العقبة خطير!"],
          botScene: "eyes",
          b2: ["ما يهم المطر.", "ننزل للوادي قبل الفجر!"],
          caption: "طريق الجبل — الساعة 02:15 ص"
        },
        {
          topScene: "wheel",
          sfx: "سكـييييت!",
          b1: ["تأخر بالفرامل!", "ليش ما يهدئ؟!"],
          botScene: "clash",
          b2: ["الدريفت الحقيقي يبدأ", "يوم تخاف التواير!"],
          sfx2: "غـووووم!"
        },
        {
          topScene: "burst",
          sfx: "بـفـفـف!",
          b1: ["أخذ المنعطف بدون", "ما يلمس الحاجز!"],
          botScene: "horizon",
          b2: ["أهلاً بك في سباق", "منتصف الليل."],
          caption: "يتبع في الفصل القادم ←"
        }
      ],
      "moon-alchemist": [
        {
          topScene: "moonTower",
          sfx: "رنيـييين...",
          b1: ["الأسطرلاب تحرّك", "لحاله بعد مئة سنة!"],
          botScene: "eyes",
          b2: ["معناته القمر الثالث", "قريب يكتمل."],
          caption: "برج الفلك القديم — ليلة الخسوف"
        },
        {
          topScene: "clash",
          sfx: "فـووووش!",
          b1: ["اقترب من الدائرة!", "الحبر بدأ يطفو!"],
          botScene: "horizon",
          b2: ["أسرار السماء ما تنعطى", "إلا للي يسهر لها."],
          caption: "يتبع في الفصل القادم ←"
        }
      ],
      "iron-striker": [
        {
          topScene: "stadium",
          sfx: "واااااااو!",
          b1: ["الدقيقة التسعين!", "النتيجة تعادل!"],
          botScene: "eyes",
          b2: ["ارفع الكرة فوق...", "اترك الباقي لي!"],
          caption: "نهائي الكأس — الوقت بدل الضائع"
        },
        {
          topScene: "clash",
          sfx: "طـرااااخ!",
          b1: ["دبل كيك من خارج", "منطقة الجزاء!!"],
          botScene: "burst",
          b2: ["هـدف أسطـوووري!", "الملعب اشتعل نار!"],
          caption: "يتبع في الفصل القادم ←"
        }
      ],
      "nebula-wolf": [
        {
          topScene: "orbit",
          sfx: "زوووووم!",
          b1: ["إشارة مجهولة من", "خلف القمر المكسور."],
          botScene: "eyes",
          b2: ["فعّل نصل البلازما...", "بنشوف من ينتظرنا!"],
          caption: "القطاع المداري 7 — عام 2149"
        },
        {
          topScene: "clash",
          sfx: "سـلااااش!",
          b1: ["درع القتال تجاوز", "طاقة التوربين!"],
          botScene: "horizon",
          b2: ["ما بقى إلا قلب المحطة.", "استعدوا للقفزة."],
          caption: "يتبع في الفصل القادم ←"
        }
      ],
      "spirit-cafe": [
        {
          topScene: "cafeWindow",
          sfx: "فـوووح...",
          b1: ["ريحة القهوة بالهيل", "تجيب كل الأرواح!"],
          botScene: "horizon",
          b2: ["صب لي فنجان دافي", "وبقول لك حكاية اليوم."],
          caption: "مقهى الأرواح — وقت المغرب"
        },
        {
          topScene: "moonTower",
          sfx: "رنّة جرس",
          b1: ["ضيف جديد وصل مع", "أول نسمة ليل."],
          botScene: "resolve",
          b2: ["كل تعب اليوم يروح", "من أول رشفة."],
          caption: "يتبع في الفصل القادم ←"
        }
      ]
    };

    const list = scripts[mangaId] || scripts["desert-blade"];
    const p = list[pageIndex % list.length];
    const pageNo = pageIndex + 1;

    function sceneArt(type, x, y, w, h) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      if (type === "sandstorm" || type === "horizon") {
        return `
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f5f1e8"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${uid}-tone)"/>
          <circle cx="${cx + 45}" cy="${y + 72}" r="42" fill="${accent}" opacity="0.26"/>
          <path d="M${x} ${y + h - 75} Q${x + w * 0.35} ${y + h - 125} ${x + w * 0.7} ${y + h - 72} T${x + w} ${y + h - 85} L${x + w} ${y + h} L${x} ${y + h} Z" fill="#27272a"/>
          <path d="M${x} ${y + h - 38} Q${x + w * 0.5} ${y + h - 78} ${x + w} ${y + h - 30} L${x + w} ${y + h} L${x} ${y + h} Z" fill="#09090d"/>
          <path d="M${x + 12} ${y + 38} Q${cx} ${y + 18} ${x + w - 18} ${y + 52}" stroke="#09090d" stroke-width="2" stroke-dasharray="14 8" fill="none" opacity="0.45"/>
          <path d="M${x + 40} ${y + 76} Q${cx + 20} ${y + 62} ${x + w - 35} ${y + 88}" stroke="${accent}" stroke-width="2.5" stroke-dasharray="22 10" fill="none" opacity="0.6"/>
        `;
      }
      if (type === "silhouette" || type === "bladeDraw") {
        return `
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#faf8f3"/>
          ${speedLines(cx, cy, 24, 30, w * 0.85, "#09090d", 0.14, pageNo)}
          <path d="M${cx - 32} ${y + h} L${cx - 18} ${y + 110} Q${cx} ${y + 78} ${cx + 22} ${y + 110} L${cx + 46} ${y + h} Z" fill="#09090d"/>
          <circle cx="${cx}" cy="${y + 82}" r="22" fill="#09090d"/>
          <path d="M${cx - 18} ${y + 104} Q${x + 45} ${y + 118} ${x + 18} ${y + 158} Q${cx - 45} ${y + 132} ${cx - 8} ${y + 114} Z" fill="${accent}"/>
          ${type === "bladeDraw" ? `<path d="M${x + 18} ${y + h - 38} Q${cx} ${cy} ${x + w - 18} ${y + 34} Q${cx + 15} ${cy + 15} ${x + 34} ${y + h - 22} Z" fill="#ffffff" stroke="#09090d" stroke-width="3"/>` : ""}
        `;
      }
      if (type === "eyes" || type === "resolve") {
        return `
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0f0f13"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${uid}-hlines)" opacity="0.3"/>
          ${speedLines(cx, cy, 28, 36, w * 0.9, "#ffffff", 0.12, pageNo + 2)}
          <!-- Stylized dramatic manga eyes -->
          <path d="M${x + 28} ${cy - 12} Q${x + 95} ${cy - 44} ${cx - 18} ${cy - 6} Q${x + 95} ${cy + 20} ${x + 38} ${cy + 6} Z" fill="#ffffff" stroke="#09090d" stroke-width="4"/>
          <circle cx="${x + 102}" cy="${cy - 8}" r="16" fill="#09090d"/>
          <circle cx="${x + 102}" cy="${cy - 8}" r="7" fill="${accent}"/>
          <circle cx="${x + 96}" cy="${cy - 14}" r="3.5" fill="#ffffff"/>
          <path d="M${x + w - 28} ${cy - 12} Q${x + w - 95} ${cy - 44} ${cx + 18} ${cy - 6} Q${x + w - 95} ${cy + 20} ${x + w - 38} ${cy + 6} Z" fill="#ffffff" stroke="#09090d" stroke-width="4"/>
          <circle cx="${x + w - 102}" cy="${cy - 8}" r="16" fill="#09090d"/>
          <circle cx="${x + w - 102}" cy="${cy - 8}" r="7" fill="${accent}"/>
          <circle cx="${x + w - 96}" cy="${cy - 14}" r="3.5" fill="#ffffff"/>
          <!-- Brow slashes -->
          <path d="M${x + 20} ${cy - 34} L${cx - 8} ${cy - 18}" stroke="#ffffff" stroke-width="6"/>
          <path d="M${x + w - 20} ${cy - 34} L${cx + 8} ${cy - 18}" stroke="#ffffff" stroke-width="6"/>
        `;
      }
      if (type === "clash" || type === "burst") {
        return `
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffffff"/>
          ${speedLines(cx, cy, 38, 18, w * 0.95, "#09090d", 0.78, pageNo + 4)}
          <circle cx="${cx}" cy="${cy}" r="66" fill="${type === "burst" ? accent : "#ffffff"}" stroke="#09090d" stroke-width="5"/>
          <path d="M${x + 20} ${y + h - 25} L${x + w - 25} ${y + 22}" stroke="#ffffff" stroke-width="18"/>
          <path d="M${x + 20} ${y + h - 25} L${x + w - 25} ${y + 22}" stroke="${accent}" stroke-width="6"/>
          <path d="M${x + 30} ${y + 30} L${x + w - 30} ${y + h - 30}" stroke="#09090d" stroke-width="10"/>
          <circle cx="${cx}" cy="${cy}" r="18" fill="#fef3c7"/>
        `;
      }
      if (type === "highway" || type === "wheel") {
        return `
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#141824"/>
          <polygon points="${cx},${y + 32} ${x},${y + h} ${x + w},${y + h}" fill="#262d40"/>
          <line x1="${cx}" y1="${y + 32}" x2="${cx}" y2="${y + h}" stroke="#f8fafc" stroke-width="4" stroke-dasharray="16 14"/>
          <path d="M${x + 28} ${y + h - 22} Q${cx} ${cy - 20} ${x + w - 22} ${cy + 20}" stroke="${accent}" stroke-width="9" fill="none" opacity="0.85"/>
          <circle cx="${cx + 12}" cy="${cy + 34}" r="42" fill="#09090d" stroke="#e2e8f0" stroke-width="6"/>
          <circle cx="${cx + 12}" cy="${cy + 34}" r="18" fill="none" stroke="${accent}" stroke-width="4"/>
        `;
      }
      if (type === "moonTower" || type === "orbit" || type === "cafeWindow") {
        return `
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#182032"/>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${uid}-darktone)" opacity="0.35"/>
          <circle cx="${cx}" cy="${cy - 10}" r="58" fill="#fef3c7" opacity="0.9"/>
          ${type === "moonTower" ? `<circle cx="${cx + 22}" cy="${cy - 16}" r="50" fill="#182032"/>` : ""}
          <circle cx="${cx}" cy="${cy - 10}" r="76" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="12 6"/>
          <rect x="${x + 24}" y="${y + h - 75}" width="44" height="75" fill="#09090d"/>
          <rect x="${x + w - 76}" y="${y + h - 98}" width="52" height="98" fill="#09090d"/>
        `;
      }
      /* stadium */
      return `
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f8fafc"/>
        ${speedLines(cx, cy, 30, 22, w * 0.9, "#09090d", 0.16, 6)}
        <circle cx="${cx}" cy="${cy}" r="48" fill="#ffffff" stroke="#09090d" stroke-width="4"/>
        <polygon points="${cx},${cy - 18} ${cx + 16},${cy - 5} ${cx + 10},${cy + 15} ${cx - 10},${cy + 15} ${cx - 16},${cy - 5}" fill="#09090d"/>
        <circle cx="${cx}" cy="${cy}" r="60" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="18 12"/>
      `;
    }

    return `<svg viewBox="0 0 380 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="صفحة مانجا ${pageNo}" style="width:100%;height:auto;display:block;background:#fdfbf7">
      ${defs}
      <rect width="380" height="560" fill="#fdfbf7"/>
      <!-- Panel 1 (Top wide panel) -->
      <clipPath id="${uid}-p1"><rect x="14" y="14" width="352" height="248" rx="4"/></clipPath>
      <g clip-path="url(#${uid}-p1)">${sceneArt(p.topScene, 14, 14, 352, 248)}</g>
      <rect x="14" y="14" width="352" height="248" rx="4" fill="none" stroke="#0d0d12" stroke-width="4.5"/>
      ${p.sfx ? sfx(96, 86, p.sfx, accent, 30, -8) : ""}
      ${bubble(192, 28, 162, 62, p.b1, "bl", false)}

      <!-- Diagonal action gutter divider -->
      <!-- Panel 2 (Bottom wide dramatic panel) -->
      <clipPath id="${uid}-p2"><polygon points="14,276 366,276 366,530 14,530"/></clipPath>
      <g clip-path="url(#${uid}-p2)">${sceneArt(p.botScene, 14, 276, 352, 254)}</g>
      <rect x="14" y="276" width="352" height="254" rx="4" fill="none" stroke="#0d0d12" stroke-width="4.5"/>
      ${p.sfx2 ? sfx(286, 488, p.sfx2, "#facc15", 32, 8) : ""}
      ${bubble(26, 294, 184, 64, p.b2, "br", true)}

      ${p.caption ? `
        <rect x="14" y="502" width="212" height="28" fill="#09090d"/>
        <text x="120" y="521" text-anchor="middle" direction="rtl" font-family="'Cairo','Tajawal',sans-serif" font-weight="700" font-size="12" fill="#fef3c7">${p.caption}</text>
      ` : ""}

      <!-- Crisp Page Number Footer -->
      <text x="358" y="549" text-anchor="end" font-family="monospace" font-weight="700" font-size="11" fill="#52525b">CH.${chapterNum} • P.${pageNo}</text>
    </svg>`;
  }

  /* Helper: generate chapter list */
  function buildChapters(mangaId, titles, pagesPerCh = 4) {
    return titles.map((t, i) => ({
      number: i + 1,
      title: t,
      date: i === titles.length - 1 ? "جديد اليوم" : `قبل ${titles.length - i} أيام`,
      pagesCount: pagesPerCh,
      pages: Array.from({ length: pagesPerCh }, (_, pi) => ({
        index: pi,
        render: () => makePageSVG(mangaId, i + 1, pi)
      }))
    }));
  }

  const MANGA_LIBRARY = [
    {
      id: "desert-blade",
      title: "نصل الرمال",
      enTitle: "Blade of the Sands",
      author: "سيف الحارثي",
      artist: "استوديو حَرَك",
      genre: "action",
      tags: ["أكشن", "خيال", "شونين"],
      rating: 9.6,
      views: "48.2K",
      status: "مستمر",
      featured: true,
      accent: "#E11D48",
      synopsis:
        "في صحراء تبتلع القوافل كل ليلة خسوف، يعثر شاب حارس على نصل قديم يستيقظ فقط عند اشتداد العواصف الحمراء. تبدأ رحلته لحماية القرى الشرقية وكشف سر «حراس الرمال».",
      chapters: buildChapters(
        "desert-blade",
        [
          "العاصفة الحمراء",
          "وعد النصل القديم",
          "ظلال وادي الصمت",
          "اختبار النار والريح",
          "سر القمر المنشق"
        ],
        4
      )
    },
    {
      id: "midnight-drift",
      title: "انجراف منتصف الليل",
      enTitle: "Midnight Drift",
      author: "ماجد البوسعيدي",
      artist: "استوديو التيربو",
      genre: "racing",
      tags: ["سباقات", "أكشن", "ليلي"],
      rating: 9.4,
      views: "36.9K",
      status: "مستمر",
      featured: true,
      accent: "#0EA5E9",
      synopsis:
        "على منعطفات الجبل الرطبة بعد الساعة الثانية ليلاً، تتنافس أسرع سيارات الدريفت في تحديات لا تعترف بالأعذار. ميكانيكي شاب يقرر قيادة سيارة والده القديمة أمام بطل الساحل.",
      chapters: buildChapters(
        "midnight-drift",
        [
          "منعطف العقبة",
          "صوت التيربو في المطر",
          "خط الكبح الأخير",
          "شبح النفق الأزرق"
        ],
        3
      )
    },
    {
      id: "moon-alchemist",
      title: "كيميائي القمر",
      enTitle: "Moon Alchemist",
      author: "ليلى الرواحي",
      artist: "حبر الليل",
      genre: "mystery",
      tags: ["غموض", "سحر", "تاريخي"],
      rating: 9.2,
      views: "29.4K",
      status: "مستمر",
      featured: false,
      accent: "#F59E0B",
      synopsis:
        "داخل برج فلكي مهجور، يتحرّك أسطرلاب نحاسي وحده بعد مئة عام من الصمت. يكتشف تلميذ شاب أن النجوم تخفي رسائل مشفرة قد تقلب موازين المدينة القديمة.",
      chapters: buildChapters(
        "moon-alchemist",
        [
          "ليلة الخسوف الأول",
          "خريطة النحاس الصامت",
          "طيور الحبر الأسود"
        ],
        2
      )
    },
    {
      id: "iron-striker",
      title: "الهداف الحديدي",
      enTitle: "Iron Striker",
      author: "طارق المعولي",
      artist: "نبض الملاعب",
      genre: "sports",
      tags: ["رياضة", "حماس", "مدرسية"],
      rating: 9.3,
      views: "41.5K",
      status: "مستمر",
      featured: false,
      accent: "#E11D48",
      synopsis:
        "بعد خسارة قاسية في نصف النهائي، يعود المهاجم رقم 9 ببرنامج تدريبي مجنون لصقل تسديدة الدبل كيك القاتلة وقيادة فريقه المغمور نحو الكأس.",
      chapters: buildChapters(
        "iron-striker",
        [
          "الدقيقة التسعين",
          "تسديدة الحديد",
          "الحارس الذي لا يُهزم",
          "نصف نهائي النار"
        ],
        2
      )
    },
    {
      id: "nebula-wolf",
      title: "ذئب السديم",
      enTitle: "Nebula Wolf",
      author: "راشد الشعيلي",
      artist: "سيكتور 7",
      genre: "scifi",
      tags: ["خيال علمي", "ميكا", "فضاء"],
      rating: 9.0,
      views: "22.8K",
      status: "مكتمل",
      featured: false,
      accent: "#22D3EE",
      synopsis:
        "في عام 2149 حول القمر المكسور، يتلقى طيّار وحدة استطلاع إشارة استغاثة قادمة من سفينة مفقودة منذ عشرين عاماً.",
      chapters: buildChapters(
        "nebula-wolf",
        [
          "إشارة القطاع السابع",
          "نصل البلازما",
          "قلب المحطة المظلم"
        ],
        2
      )
    },
    {
      id: "spirit-cafe",
      title: "مقهى الأرواح",
      enTitle: "Spirit Café",
      author: "نورة البلوشي",
      artist: "أوراق دافئة",
      genre: "cozy",
      tags: ["دافئ", "حياة يومية", "خيال"],
      rating: 9.5,
      views: "31.1K",
      status: "مستمر",
      featured: false,
      accent: "#D97706",
      synopsis:
        "في زقاق قديم يطل على البحر، يفتح مقهى صغير أبوابه فقط وقت الغروب. رائحة القهوة بالهيل تجذب المسافرين المتعبين… وأحياناً أرواحاً لطيفة تبحث عن حكاية.",
      chapters: buildChapters(
        "spirit-cafe",
        [
          "أول فنجان بالهيل",
          "زائر الفانوس الذهبي",
          "مطر المساء الدافئ"
        ],
        2
      )
    }
  ];

  /* Optional Live MangaDex API connector for online browsing when deployed */
  async function searchMangaDex(query) {
    const url = new URL("https://api.mangadex.org/manga");
    url.searchParams.set("title", query || "one piece");
    url.searchParams.set("limit", "12");
    url.searchParams.append("includes[]", "cover_art");
    url.searchParams.append("contentRating[]", "safe");
    url.searchParams.set("order[followedCount]", "desc");

    const res = await fetch(url.toString(), { mode: "cors" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return (json.data || []).map((item) => {
      const attrs = item.attributes || {};
      const title =
        attrs.title?.ar || attrs.title?.en || Object.values(attrs.title || {})[0] || "مانجا";
      const desc =
        attrs.description?.ar || attrs.description?.en || "وصف غير متوفر حالياً.";
      const coverRel = (item.relationships || []).find((r) => r.type === "cover_art");
      const fileName = coverRel?.attributes?.fileName;
      const coverUrl = fileName
        ? `https://uploads.mangadex.org/covers/${item.id}/${fileName}.512.jpg`
        : null;
      return {
        id: item.id,
        title,
        desc,
        status: attrs.status === "completed" ? "مكتمل" : "مستمر",
        year: attrs.year || "—",
        coverUrl,
        url: `https://mangadex.org/title/${item.id}`
      };
    });
  }

  window.HARAK_DATA = {
    GENRES,
    MANGA_LIBRARY,
    makeCoverSVG,
    makePageSVG,
    searchMangaDex
  };
})();
