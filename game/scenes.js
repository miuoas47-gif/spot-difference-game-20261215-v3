/* Double Take scenes: six hand-painted canvas pictures.
   Each scene paints itself twice; the twin receives a Set of difference
   indexes to apply, so the two panels can only disagree at the marked spots.
   Coordinates live in a 1000 x 700 picture space. */
(function () {
  "use strict";

  function has(variant, i) { return variant.has(i); }
  function sky(ctx, stops) {
    const g = ctx.createLinearGradient(0, 0, 0, 700);
    for (const [at, color] of stops) g.addColorStop(at, color);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1000, 700);
  }
  function circ(ctx, x, y, r, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function ell(ctx, x, y, rx, ry, color, rot) {
    ctx.fillStyle = color; ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill();
  }
  function rect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
  function rrect(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  }
  function poly(ctx, points, color) {
    ctx.fillStyle = color; ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath(); ctx.fill();
  }
  function line(ctx, x1, y1, x2, y2, color, width) {
    ctx.strokeStyle = color; ctx.lineWidth = width || 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  function curve(ctx, x1, y1, cx, cy, x2, y2, color, width) {
    ctx.strokeStyle = color; ctx.lineWidth = width || 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
  }
  function cloud(ctx, x, y, s, color) {
    ell(ctx, x, y, 62 * s, 26 * s, color);
    ell(ctx, x - 44 * s, y + 8 * s, 42 * s, 20 * s, color);
    ell(ctx, x + 48 * s, y + 9 * s, 46 * s, 21 * s, color);
    ell(ctx, x + 4 * s, y - 18 * s, 40 * s, 24 * s, color);
  }
  function star(ctx, x, y, r, color) {
    ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  function sparkle(ctx, x, y, r, color) {
    poly(ctx, [[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22],
               [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]], color);
  }
  function gull(ctx, x, y, s, color) {
    curve(ctx, x - 26 * s, y, x - 8 * s, y - 15 * s, x, y, color, 4.5 * s);
    curve(ctx, x, y, x + 10 * s, y - 15 * s, x + 28 * s, y - 3 * s, color, 4.5 * s);
  }
  function pine(ctx, x, y, s, green, snow) {
    rect(ctx, x - 7 * s, y - 34 * s, 14 * s, 38 * s, "#6b4a2f");
    for (let i = 0; i < 3; i++) {
      const w = (74 - i * 17) * s, top = y - (96 + i * 52) * s;
      poly(ctx, [[x - w, top + 74 * s], [x + w, top + 74 * s], [x, top]], green);
      if (snow) poly(ctx, [[x - w * 0.42, top + 34 * s], [x + w * 0.42, top + 34 * s], [x, top]], "#ffffff");
    }
  }
  function lantern(ctx, x, y, r, color, glow) {
    if (glow) circ(ctx, x, y, r * 2.1, glow);
    ell(ctx, x, y, r * 0.82, r, color);
    ctx.strokeStyle = "rgba(90,40,10,0.45)"; ctx.lineWidth = 2.5;
    for (const f of [-0.5, 0, 0.5]) {
      ctx.beginPath(); ctx.ellipse(x, y, Math.abs(f) * r + 3, r, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, x - r * 0.34, y - r - 7, r * 0.68, 9, "#5d3a1a");
    rect(ctx, x - r * 0.34, y + r - 2, r * 0.68, 9, "#5d3a1a");
    line(ctx, x, y + r + 7, x, y + r + 26, "#e8b13c", 4);
  }
  function waves(ctx, y0, color, rows) {
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let r = 0; r < rows; r++) {
      const y = y0 + r * 34;
      for (let x = 24 + (r % 2) * 46; x < 980; x += 118) {
        ctx.beginPath(); ctx.arc(x, y, 26, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
      }
    }
  }

  /* ------------------------------------------------ Scene 1: Dawn Harbor */
  function paintHarbor(ctx, v) {
    sky(ctx, [[0, "#8fd0e8"], [0.45, "#cdeef2"], [0.72, "#ffe3b3"], [1, "#ffd9a0"]]);
    circ(ctx, 500, 168, 74, "rgba(255,214,110,0.45)");
    circ(ctx, 500, 168, 52, "#ffcf5e");
    circ(ctx, 500, 168, 40, "#ffe08a");
    cloud(ctx, 210, 96, 1.05, "rgba(255,255,255,0.92)");
    cloud(ctx, 740, 78, 0.8, "rgba(255,255,255,0.85)");
    cloud(ctx, 420, 238, 0.62, "rgba(255,244,220,0.8)");
    if (!has(v, 2)) gull(ctx, 178, 168, 1.15, "#33566b");
    gull(ctx, 268, 128, 0.85, "#33566b");
    gull(ctx, 640, 196, 0.95, "#33566b");
    gull(ctx, 716, 150, 0.7, "#4a7089");
    poly(ctx, [[0, 392], [180, 322], [360, 392]], "#7fb08a");
    poly(ctx, [[250, 392], [470, 306], [700, 392]], "#679c74");
    rect(ctx, 0, 392, 1000, 308, "#2e8fa3");
    rect(ctx, 0, 392, 1000, 26, "#57b7c4");
    ell(ctx, 500, 470, 150, 15, "rgba(255,214,110,0.5)");
    ell(ctx, 500, 540, 105, 12, "rgba(255,214,110,0.38)");
    waves(ctx, 452, "rgba(255,255,255,0.55)", 5);
    // cottage on the left shore
    poly(ctx, [[0, 700], [0, 470], [250, 470], [310, 700]], "#e8d3a8");
    rect(ctx, 58, 392, 150, 104, "#fff4de");
    poly(ctx, [[42, 398], [224, 398], [133, 322]], "#b23a5b");
    rect(ctx, 178, 338, 22, 44, "#9a7b5f");
    rrect(ctx, 118, 432, 34, 64, 14, "#7a4a26");
    circ(ctx, 144, 466, 4, "#f2b544");
    rrect(ctx, 74, 420, 34, 34, 5, has(v, 4) ? "#43586b" : "#ffd76e");
    line(ctx, 91, 420, 91, 454, "#7a4a26", 4); line(ctx, 74, 437, 108, 437, "#7a4a26", 4);
    rrect(ctx, 162, 420, 34, 34, 5, "#ffd76e");
    line(ctx, 179, 420, 179, 454, "#7a4a26", 4); line(ctx, 162, 437, 196, 437, "#7a4a26", 4);
    for (let i = 0; i < 7; i++) circ(ctx, 40 + i * 34, 522 + (i % 2) * 12, 9, ["#e8873a", "#b23a5b", "#f2b544"][i % 3]);
    // big sailboat
    line(ctx, 352, 300, 352, 512, "#5d3a1a", 8);
    poly(ctx, [[362, 308], [362, 496], [478, 496]], "#fffaf0");
    poly(ctx, [[342, 330], [342, 496], [252, 496]], "#ffe9c4");
    if (!has(v, 1)) poly(ctx, [[362, 386], [362, 434], [430, 434], [398, 386]], "#e8873a");
    poly(ctx, [[352, 300], [398, 314], [352, 330]], "#b23a5b");
    poly(ctx, [[238, 512], [492, 512], [448, 566], [282, 566]], "#8a4a26");
    rect(ctx, 238, 512, 254, 14, "#c47b3a");
    for (let i = 0; i < 4; i++) circ(ctx, 306 + i * 42, 540, 10, "#ffe9c4");
    ell(ctx, 365, 582, 128, 11, "rgba(255,255,255,0.4)");
    // small boat
    line(ctx, 636, 428, 636, 540, "#5d3a1a", 6);
    poly(ctx, [[644, 436], [644, 532], [716, 532]], "#eaf6ff");
    poly(ctx, [[628, 452], [628, 532], [574, 532]], "#ffd9e2");
    poly(ctx, [[560, 540], [728, 540], [700, 578], [588, 578]], "#1f7a72");
    // lighthouse on rocks
    poly(ctx, [[742, 700], [786, 520], [950, 520], [1000, 700]], "#6e6257");
    poly(ctx, [[786, 520], [950, 520], [920, 580], [812, 580]], "#857768");
    poly(ctx, [[822, 520], [838, 250], [898, 250], [914, 520]], "#fffaf0");
    poly(ctx, [[829, 430], [907, 430], [912, 486], [824, 486]], has(v, 0) ? "#1f7a72" : "#d64550");
    poly(ctx, [[834, 330], [902, 330], [905, 382], [831, 382]], has(v, 0) ? "#1f7a72" : "#d64550");
    rrect(ctx, 854, 452, 28, 44, 12, "#43586b");
    rect(ctx, 830, 226, 76, 28, "#33566b");
    circ(ctx, 868, 240, 13, "#ffd76e");
    poly(ctx, [[822, 228], [914, 228], [868, 182]], "#b23a5b");
    circ(ctx, 868, 178, 8, "#f2b544");
    // dock, crates, barrels
    rect(ctx, 250, 622, 520, 20, "#8a5a33");
    for (let i = 0; i < 9; i++) rect(ctx, 262 + i * 58, 622, 8, 58, "#6e4525");
    rect(ctx, 560, 560, 62, 62, "#c98d4e"); line(ctx, 560, 560, 622, 622, "#8a5a33", 5); line(ctx, 622, 560, 560, 622, "#8a5a33", 5);
    rect(ctx, 574, 508, 52, 52, "#d9a55e"); line(ctx, 574, 508, 626, 560, "#8a5a33", 5);
    rrect(ctx, 648, 552, 46, 70, 14, has(v, 3) ? "#7a4a9e" : "#1f7a72");
    line(ctx, 648, 574, 694, 574, "#123f3a", 6); line(ctx, 648, 602, 694, 602, "#123f3a", 6);
    rrect(ctx, 706, 562, 42, 60, 13, "#b23a5b");
    line(ctx, 706, 582, 748, 582, "#6e1f38", 6);
    circ(ctx, 330, 604, 17, "#e8873a"); circ(ctx, 330, 604, 9, "#fff4de");
    circ(ctx, 382, 604, 17, "#e8873a"); circ(ctx, 382, 604, 9, "#fff4de");
  }

  /* ------------------------------------------------ Scene 2: Night Market */
  function paintMarket(ctx, v) {
    sky(ctx, [[0, "#1d2440"], [0.55, "#33355e"], [1, "#5b3a5e"]]);
    const starPts = [[70, 60], [180, 130], [300, 52], [430, 96], [560, 44], [700, 110], [820, 56], [930, 140], [120, 210], [880, 220], [640, 180], [380, 170]];
    for (const [x, y] of starPts) sparkle(ctx, x, y, 9, "rgba(255,240,200,0.9)");
    circ(ctx, 902, 92, 40, "#f7ead2"); circ(ctx, 882, 80, 36, "#232a4a");
    poly(ctx, [[0, 420], [0, 250], [150, 250], [150, 420]], "#2c2f52");
    poly(ctx, [[820, 420], [820, 230], [1000, 230], [1000, 420]], "#2c2f52");
    for (const [x, y] of [[36, 292], [88, 292], [36, 348], [88, 348], [856, 278], [920, 278], [856, 340], [920, 340]])
      rrect(ctx, x, y, 30, 38, 4, "#ffd76e");
    rect(ctx, 0, 560, 1000, 140, "#3a2c46");
    ell(ctx, 500, 700, 560, 90, "#46345a");
    // string lights
    for (const [x1, y1, x2, y2] of [[0, 150, 500, 96], [500, 96, 1000, 158]]) {
      curve(ctx, x1, y1, (x1 + x2) / 2, Math.max(y1, y2) + 66, x2, y2, "rgba(20,16,30,0.8)", 4);
      for (let i = 1; i < 9; i++) {
        const t = i / 9, x = x1 + (x2 - x1) * t;
        const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 66) + t * t * y2;
        if (x1 === 0 && i === 2 && has(v, 5)) continue;
        circ(ctx, x, y + 14, 17, "rgba(255,200,90,0.28)");
        circ(ctx, x, y + 14, 8, ["#ffd76e", "#ff9e7a", "#8fe3d4"][i % 3]);
      }
    }
    lantern(ctx, 500, 196, 34, has(v, 0) ? "#1f9e8f" : "#e8452c", "rgba(255,170,80,0.20)");
    lantern(ctx, 330, 238, 26, "#f2b544", "rgba(255,200,90,0.16)");
    lantern(ctx, 672, 238, 26, "#b23a5b", "rgba(255,140,160,0.16)");
    // left stall with sign
    rect(ctx, 96, 430, 300, 150, "#6e4525");
    for (let i = 0; i < 6; i++) poly(ctx, [[78 + i * 56, 436], [134 + i * 56, 436], [118 + i * 56, 372], [94 + i * 56, 372]], i % 2 ? "#fff4de" : "#1f7a72");
    rrect(ctx, 176, 282, 140, 62, 10, "#3a2c46");
    ctx.strokeStyle = "#f2b544"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(176, 282, 140, 62, 10); ctx.stroke();
    if (has(v, 2)) star(ctx, 246, 313, 22, "#ffd76e");
    else { circ(ctx, 246, 313, 20, "#ffd76e"); circ(ctx, 237, 306, 17, "#3a2c46"); }
    rect(ctx, 110, 520, 272, 18, "#8a5a33");
    for (let i = 0; i < 5; i++) { circ(ctx, 150 + i * 30, 502, 16, "#e8452c"); circ(ctx, 150 + i * 30, 486, 15, "#f26d4d"); }
    for (let i = 0; i < 4; i++) { circ(ctx, 322 + i * 28, 504, 15, "#f2a03c"); circ(ctx, 336 + i * 28, 488, 14, "#ffb84d"); }
    lantern(ctx, 128, 478, 17, "#e8452c", null);
    lantern(ctx, 368, 478, 17, "#f2b544", null);
    // right stall
    rect(ctx, 612, 430, 300, 150, "#6e4525");
    for (let i = 0; i < 6; i++) poly(ctx, [[594 + i * 56, 436], [650 + i * 56, 436], [634 + i * 56, 372], [610 + i * 56, 372]],
      i % 2 ? "#fff4de" : (has(v, 4) ? "#7a4a9e" : "#b23a5b"));
    rect(ctx, 626, 520, 272, 18, "#8a5a33");
    for (let i = 0; i < 6; i++) rrect(ctx, 646 + i * 42, 470, 30, 48, 7, ["#1f7a72", "#e8873a", "#7a4a9e", "#b23a5b", "#f2b544", "#3a7bd5"][i]);
    for (let i = 0; i < 6; i++) circ(ctx, 661 + i * 42, 462, 7, "#5d3a1a");
    lantern(ctx, 640, 478, 17, "#1f9e8f", null);
    lantern(ctx, 884, 478, 17, "#e8452c", null);
    // cat on the right awning
    if (!has(v, 1)) {
      ell(ctx, 762, 352, 34, 17, "#23202e");
      circ(ctx, 792, 338, 16, "#23202e");
      poly(ctx, [[782, 330], [786, 312], [794, 328]], "#23202e");
      poly(ctx, [[794, 328], [802, 312], [804, 332]], "#23202e");
      curve(ctx, 730, 352, 706, 330, 716, 306, "#23202e", 9);
      circ(ctx, 788, 338, 3, "#ffd76e"); circ(ctx, 798, 338, 3, "#ffd76e");
    }
    // centre table of oranges
    rect(ctx, 430, 540, 150, 16, "#8a5a33");
    rect(ctx, 446, 556, 12, 52, "#6e4525"); rect(ctx, 552, 556, 12, 52, "#6e4525");
    for (let i = 0; i < 5; i++) circ(ctx, 452 + i * 27, 524, 16, "#f28c28");
    for (let i = 0; i < 4; i++) circ(ctx, 466 + i * 27, 500, 15, "#ffa53c");
    circ(ctx, 505, 476, 15, has(v, 3) ? "#7ac74f" : "#ffb84d");
    line(ctx, 505, 462, 505, 450, "#3f7a2e", 4);
    // shoppers as friendly silhouettes
    for (const [x, c, hat] of [[486, "#2e5e8c", "#f2b544"], [540, "#8c2e4f", "#fff4de"]]) {
      circ(ctx, x, 596, 17, "#f2c49b");
      ell(ctx, x, 582, 24, 8, hat);
      poly(ctx, [[x - 22, 700], [x + 22, 700], [x + 14, 614], [x - 14, 614]], c);
    }
    lantern(ctx, 70, 640, 24, "#e8452c", "rgba(255,140,90,0.18)");
    lantern(ctx, 936, 640, 24, "#f2b544", "rgba(255,200,90,0.18)");
  }

  /* ------------------------------------------------ Scene 3: Clockwork Garden */
  function paintGarden(ctx, v) {
    sky(ctx, [[0, "#aee3f5"], [0.6, "#dff5e2"], [1, "#fff3cf"]]);
    circ(ctx, 108, 96, 44, "#ffd76e"); circ(ctx, 108, 96, 58, "rgba(255,215,110,0.35)");
    cloud(ctx, 330, 84, 0.85, "rgba(255,255,255,0.95)");
    cloud(ctx, 790, 70, 0.7, "rgba(255,255,255,0.9)");
    // clock tower
    rect(ctx, 452, 190, 96, 250, "#e8dcc4");
    poly(ctx, [[440, 196], [560, 196], [500, 104]], "#1f7a72");
    circ(ctx, 500, 100, 9, "#f2b544");
    circ(ctx, 500, 252, 40, "#fffaf0");
    ctx.strokeStyle = "#6b4a22"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(500, 252, 40, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      circ(ctx, 500 + Math.cos(a) * 31, 252 + Math.sin(a) * 31, 3, "#6b4a22");
    }
    line(ctx, 500, 252, 500, 226, "#333333", 7);
    if (has(v, 5)) line(ctx, 500, 252, 474, 268, "#333333", 6);
    else line(ctx, 500, 252, 524, 264, "#333333", 6);
    rrect(ctx, 478, 372, 44, 68, 20, "#7a4a26");
    // hedges and lawn
    rect(ctx, 0, 440, 1000, 260, "#79b657");
    ell(ctx, 150, 452, 190, 52, "#5d9c46");
    ell(ctx, 860, 452, 200, 54, "#5d9c46");
    ell(ctx, 500, 700, 430, 120, "#8cc46a");
    poly(ctx, [[452, 700], [548, 700], [524, 520], [476, 520]], "#e8d3a8");
    // fountain
    ell(ctx, 500, 560, 118, 30, "#b9d6dd");
    ell(ctx, 500, 552, 118, 30, "#7fc4d4");
    ell(ctx, 500, 550, 96, 22, "#a8dde8");
    rect(ctx, 488, 452, 24, 96, "#cfd8dc");
    ell(ctx, 500, 458, 52, 15, "#b9d6dd");
    circ(ctx, 500, 428, 17, "#cfd8dc");
    curve(ctx, 500, 414, 452, 420, 428, 528, "rgba(120,200,230,0.9)", 7);
    if (!has(v, 0)) curve(ctx, 500, 414, 548, 420, 572, 528, "rgba(120,200,230,0.9)", 7);
    curve(ctx, 500, 410, 500, 372, 500, 410, "rgba(120,200,230,0.9)", 6);
    for (const [x, y] of [[428, 536], [572, 536], [470, 548], [530, 548]]) circ(ctx, x, y, 6, "rgba(255,255,255,0.85)");
    // sunflowers left
    for (const [x, y, s] of [[96, 356, 1], [168, 396, 0.8], [52, 440, 0.7]]) {
      line(ctx, x, y + 26 * s, x, y + 130 * s, "#3f7a2e", 8 * s);
      ell(ctx, x - 26 * s, y + 84 * s, 26 * s, 12 * s, "#5d9c46", -0.6);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ell(ctx, x + Math.cos(a) * 30 * s, y + Math.sin(a) * 30 * s, 17 * s, 9 * s, "#f7b731", a);
      }
      circ(ctx, x, y, 24 * s, x === 96 && has(v, 1) ? "#8c4a2f" : "#6e4525");
      for (let i = 0; i < 7; i++) circ(ctx, x - 12 * s + (i % 3) * 12 * s, y - 8 * s + Math.floor(i / 3) * 11 * s, 3.2 * s, "#4a2c14");
    }
    // flower beds
    const bedColors = ["#e8456b", "#f2b544", "#ffffff", "#b23a5b", "#ff8c42"];
    for (let i = 0; i < 26; i++) {
      const x = 40 + (i * 137) % 380, y = 560 + ((i * 53) % 110);
      circ(ctx, x, y, 10, bedColors[i % 5]); circ(ctx, x, y, 4, "#fff3cf");
      const x2 = 600 + (i * 149) % 370, y2 = 560 + ((i * 61) % 110);
      circ(ctx, x2, y2, 10, bedColors[(i + 2) % 5]); circ(ctx, x2, y2, 4, "#fff3cf");
    }
    // fence right
    for (let i = 0; i < 6; i++) {
      const x = 742 + i * 44;
      poly(ctx, [[x, 500], [x + 26, 500], [x + 26, 436], [x + 13, 418], [x, 436]],
        i === 3 && has(v, 3) ? "#e8873a" : "#fffaf0");
    }
    rect(ctx, 736, 452, 262, 12, "#e8dcc4");
    rect(ctx, 736, 484, 262, 12, "#e8dcc4");
    // mushrooms left foreground
    for (const [x, y, s] of [[286, 618, 1], [340, 644, 0.7]]) {
      rect(ctx, x - 11 * s, y, 22 * s, 34 * s, "#fff4de");
      ctx.fillStyle = "#d64550"; ctx.beginPath(); ctx.arc(x, y + 4 * s, 38 * s, Math.PI, 0); ctx.fill();
      circ(ctx, x - 16 * s, y - 16 * s, 7 * s, "#ffffff");
      circ(ctx, x + 12 * s, y - 24 * s, 6 * s, "#ffffff");
      if (!(x === 286 && has(v, 4))) circ(ctx, x + 24 * s, y - 6 * s, 5.5 * s, "#ffffff");
    }
    // bee and butterfly
    if (!has(v, 2)) {
      ell(ctx, 684, 196, 26, 19, "#f7b731");
      rect(ctx, 672, 179, 9, 34, "#333333"); rect(ctx, 690, 179, 9, 34, "#333333");
      ell(ctx, 676, 168, 17, 10, "rgba(255,255,255,0.85)", -0.5);
      ell(ctx, 698, 168, 17, 10, "rgba(255,255,255,0.85)", 0.5);
      circ(ctx, 706, 192, 3.5, "#333333");
      curve(ctx, 640, 226, 656, 206, 662, 200, "rgba(90,90,90,0.5)", 3);
    }
    ell(ctx, 742, 366, 30, 19, has(v, 6) ? "#3a7bd5" : "#b23a9e", -0.7);
    ell(ctx, 796, 366, 30, 19, has(v, 6) ? "#3a7bd5" : "#b23a9e", 0.7);
    ell(ctx, 748, 394, 22, 14, "#e88ac2", 0.6);
    ell(ctx, 790, 394, 22, 14, "#e88ac2", -0.6);
    ell(ctx, 769, 384, 8, 26, "#333333");
    curve(ctx, 769, 360, 756, 340, 744, 338, "#333333", 3.5);
    curve(ctx, 769, 360, 782, 340, 794, 338, "#333333", 3.5);
    circ(ctx, 744, 338, 4, "#333333"); circ(ctx, 794, 338, 4, "#333333");
    // topiary birds
    ell(ctx, 250, 452, 44, 58, "#4c8a3e"); circ(ctx, 250, 388, 26, "#4c8a3e");
    poly(ctx, [[272, 388], [296, 396], [272, 404]], "#f2a03c");
    circ(ctx, 258, 382, 4, "#22331c");
  }

  /* ------------------------------------------------ Scene 4: Snowy Cabin */
  function paintCabin(ctx, v) {
    sky(ctx, [[0, "#2b3560"], [0.5, "#5a6ba8"], [0.78, "#c98bb0"], [1, "#f2c49b"]]);
    for (const [x, y] of [[80, 70], [200, 130], [340, 60], [520, 110], [660, 56], [760, 150], [120, 210], [420, 170]])
      sparkle(ctx, x, y, 8, "rgba(255,244,214,0.9)");
    ctx.globalAlpha = 0.35;
    poly(ctx, [[0, 150], [260, 70], [560, 130], [1000, 40], [1000, 110], [560, 196], [260, 140], [0, 216]], "#5ee8b0");
    ctx.globalAlpha = 0.22;
    poly(ctx, [[0, 210], [320, 130], [640, 190], [1000, 110], [1000, 160], [640, 240], [320, 184], [0, 262]], "#7ad4ff");
    ctx.globalAlpha = 1;
    circ(ctx, 856, 108, 42, "#f7ead2");
    circ(ctx, has(v, 0) ? 884 : 832, 96, 38, "#39406e");
    poly(ctx, [[0, 430], [220, 260], [430, 430]], "#8fa3c8");
    poly(ctx, [[170, 318], [220, 260], [272, 318], [238, 300], [220, 322], [202, 300]], "#ffffff");
    poly(ctx, [[560, 430], [790, 250], [1000, 430]], "#7d92ba");
    poly(ctx, [[736, 310], [790, 250], [846, 310], [812, 292], [790, 316], [768, 292]], "#ffffff");
    rect(ctx, 0, 430, 1000, 270, "#eef4fb");
    ell(ctx, 500, 720, 620, 130, "#ffffff");
    pine(ctx, 92, 520, 1.5, "#2e5e4e", !has(v, 2));
    pine(ctx, 196, 486, 1.05, "#35705c", true);
    pine(ctx, 918, 500, 1.3, "#2e5e4e", true);
    pine(ctx, 660, 470, 0.85, "#35705c", true);
    // cabin
    rect(ctx, 300, 386, 300, 190, "#8a5a33");
    for (let i = 0; i < 6; i++) line(ctx, 300, 414 + i * 28, 600, 414 + i * 28, "#6e4525", 5);
    poly(ctx, [[272, 394], [628, 394], [450, 272]], "#5d3a1a");
    poly(ctx, [[272, 394], [628, 394], [590, 368], [310, 368]], "#ffffff");
    poly(ctx, [[386, 318], [514, 318], [450, 272]], "#ffffff");
    rect(ctx, 516, 296, 36, 62, "#9a7b5f");
    if (!has(v, 4)) {
      circ(ctx, 534, 272, 17, "rgba(255,255,255,0.85)");
      circ(ctx, 556, 240, 22, "rgba(255,255,255,0.7)");
      circ(ctx, 586, 202, 27, "rgba(255,255,255,0.55)");
    } else {
      circ(ctx, 534, 272, 17, "rgba(255,255,255,0.85)");
      circ(ctx, 586, 202, 27, "rgba(255,255,255,0.55)");
    }
    rrect(ctx, 416, 462, 66, 114, 26, "#5d3a1a");
    circ(ctx, 468, 522, 5, "#f2b544");
    circ(ctx, 449, 446, 21, "#2e7a4e");
    circ(ctx, 449, 446, 12, "#8a5a33");
    circ(ctx, 449, 428, 6, "#d64550");
    rrect(ctx, 326, 424, 62, 62, 7, "#ffd76e");
    poly(ctx, [[326, 424], [357, 424], [357, 486], [326, 486]], has(v, 1) ? "#1f7a72" : "#b23a5b");
    poly(ctx, [[388, 424], [357, 424], [357, 486], [388, 486]], has(v, 1) ? "#1f7a72" : "#b23a5b");
    rrect(ctx, 512, 424, 62, 62, 7, "#ffd76e");
    line(ctx, 543, 424, 543, 486, "#5d3a1a", 5); line(ctx, 512, 455, 574, 455, "#5d3a1a", 5);
    lantern(ctx, 402, 452, 15, has(v, 6) ? "#43586b" : "#ffb84d", has(v, 6) ? null : "rgba(255,190,90,0.35)");
    for (let i = 0; i < 8; i++) poly(ctx, [[292 + i * 44, 396], [306 + i * 44, 396], [299 + i * 44, 428 + (i % 3) * 8]], "#dff2ff");
    // snowman
    circ(ctx, 796, 596, 52, "#ffffff"); circ(ctx, 796, 508, 38, "#ffffff"); circ(ctx, 796, 446, 27, "#ffffff");
    circ(ctx, 787, 440, 4, "#333333"); circ(ctx, 805, 440, 4, "#333333");
    poly(ctx, [[796, 448], [832, 456], [796, 460]], "#f28c28");
    rrect(ctx, 764, 466, 64, 17, 8, has(v, 5) ? "#3a7bd5" : "#d64550");
    rrect(ctx, 800, 478, 17, 46, 8, has(v, 5) ? "#3a7bd5" : "#d64550");
    line(ctx, 762, 512, 706, 478, "#6e4525", 7); line(ctx, 830, 512, 884, 484, "#6e4525", 7);
    circ(ctx, 796, 512, 5, "#333333"); circ(ctx, 796, 540, 5, "#333333");
    ell(ctx, 796, 420, 30, 8, "#333333"); rect(ctx, 776, 384, 40, 38, "#333333"); rect(ctx, 776, 410, 40, 10, "#d64550");
    // sled and gifts
    curve(ctx, 596, 640, 700, 652, 776, 622, "#8a5a33", 8);
    for (let i = 0; i < 4; i++) rect(ctx, 612 + i * 40, 606, 32, 12, has(v, 3) ? "#1f7a72" : "#d64550");
    line(ctx, 626, 618, 626, 640, "#6e4525", 6); line(ctx, 726, 618, 726, 638, "#6e4525", 6);
    rrect(ctx, 636, 566, 46, 42, 5, "#1f7a72"); line(ctx, 659, 566, 659, 608, "#ffd76e", 7);
    rrect(ctx, 690, 578, 38, 32, 5, "#b23a5b"); line(ctx, 709, 578, 709, 610, "#ffd76e", 6);
    for (let i = 0; i < 6; i++) ell(ctx, 350 + i * 46, 628 + (i % 2) * 18, 15, 7, "#d4e4f2", 0.4);
    for (let i = 0; i < 40; i++) circ(ctx, (i * 173) % 1000, (i * 97) % 640, 3.4, "rgba(255,255,255,0.9)");
  }

  /* ------------------------------------------------ Scene 5: Desert Observatory */
  function paintDesert(ctx, v) {
    sky(ctx, [[0, "#241f4e"], [0.5, "#5b3a6e"], [0.8, "#c45f4d"], [1, "#f2a65a"]]);
    for (let i = 0; i < 70; i++) circ(ctx, (i * 149) % 1000, (i * 83) % 330, i % 5 === 0 ? 3 : 1.8, "rgba(255,246,220,0.9)");
    ctx.globalAlpha = 0.16;
    poly(ctx, [[120, 0], [300, 0], [700, 330], [520, 330]], "#ffffff");
    ctx.globalAlpha = 1;
    const cons = [[420, 96], [468, 70], [516, 104], [556, 72], [600, 118]];
    for (let i = 0; i < cons.length - 1; i++)
      line(ctx, cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1], "rgba(255,240,200,0.55)", 2.5);
    cons.forEach(([x, y], i) => { if (!(i === 2 && has(v, 4))) sparkle(ctx, x, y, 11, "#ffe9a8"); });
    circ(ctx, 838, 132, 46, "#e8a37a");
    circ(ctx, 820, 118, 12, "#d18a5e"); circ(ctx, 856, 150, 9, "#d18a5e");
    ctx.strokeStyle = has(v, 2) ? "#8fe3d4" : "#f2d49b"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(838, 132, 92, 24, -0.32, 0, Math.PI * 2); ctx.stroke();
    circ(ctx, 150, 110, 30, "#f7ead2"); circ(ctx, 136, 100, 27, "#332a5c");
    poly(ctx, [[0, 520], [300, 430], [640, 520], [1000, 440], [1000, 700], [0, 700]], "#d98a4e");
    poly(ctx, [[0, 600], [360, 520], [720, 600], [1000, 540], [1000, 700], [0, 700]], "#c4743c");
    curve(ctx, 60, 640, 300, 596, 560, 646, "rgba(120,60,20,0.35)", 5);
    curve(ctx, 480, 676, 720, 632, 960, 680, "rgba(120,60,20,0.35)", 5);
    // observatory
    rect(ctx, 560, 400, 210, 150, "#e8dcc4");
    rect(ctx, 560, 400, 210, 22, "#c9b48c");
    ctx.fillStyle = "#8fa3c8"; ctx.beginPath(); ctx.arc(665, 402, 112, Math.PI, 0); ctx.fill();
    poly(ctx, [[640, 300], [712, 262], [736, 292], [676, 330]], "#2b3560");
    rrect(ctx, 636, 462, 58, 88, 24, "#5d3a1a");
    rrect(ctx, 584, 442, 36, 36, 6, "#ffd76e");
    rrect(ctx, 712, 442, 36, 36, 6, "#ffd76e");
    // telescope
    line(ctx, 452, 560, 420, 640, "#43586b", 9);
    line(ctx, 452, 560, 492, 640, "#43586b", 9);
    line(ctx, 452, 560, 452, 644, "#43586b", 9);
    ctx.save(); ctx.translate(452, 540); ctx.rotate(-0.62);
    rrect(ctx, -24, -118, 48, 150, 16, has(v, 0) ? "#b23a5b" : "#1f7a72");
    rrect(ctx, -30, -132, 60, 30, 10, "#f2b544");
    circ(ctx, 0, -117, 17, "#bfe8ff");
    rrect(ctx, -12, 30, 24, 34, 8, "#43586b");
    ctx.restore();
    circ(ctx, 452, 560, 16, "#f2b544");
    // rocket
    ell(ctx, 268, 420, 44, 108, "#f4f6f8");
    poly(ctx, [[232, 356], [304, 356], [268, 282]], "#d64550");
    poly(ctx, [[228, 470], [196, 548], [240, 528]], "#d64550");
    poly(ctx, [[308, 470], [340, 548], [296, 528]], "#d64550");
    circ(ctx, 268, 408, 24, has(v, 3) ? "#33475e" : "#ffd76e");
    ctx.strokeStyle = "#8fa3c8"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(268, 408, 24, 0, Math.PI * 2); ctx.stroke();
    rect(ctx, 240, 492, 56, 14, "#8fa3c8");
    for (const [x, y, s] of [[236, 576, 30], [282, 590, 36], [322, 572, 26]]) circ(ctx, x, y, s, "rgba(255,244,230,0.75)");
    // cacti
    function cactus(x, y, s, flower) {
      rrect(ctx, x - 17 * s, y - 150 * s, 34 * s, 150 * s, 17 * s, "#2e7a4e");
      rrect(ctx, x - 52 * s, y - 104 * s, 22 * s, 58 * s, 11 * s, "#2e7a4e");
      rect(ctx, x - 52 * s, y - 66 * s, 38 * s, 20 * s, "#2e7a4e");
      rrect(ctx, x + 32 * s, y - 122 * s, 22 * s, 66 * s, 11 * s, "#2e7a4e");
      rect(ctx, x + 14 * s, y - 76 * s, 40 * s, 20 * s, "#2e7a4e");
      if (flower) { circ(ctx, x, y - 158 * s, 13 * s, "#e8456b"); circ(ctx, x, y - 158 * s, 6 * s, "#ffd76e"); }
    }
    cactus(118, 612, 1.05, !has(v, 1));
    cactus(906, 626, 0.9, true);
    // owl on the right cactus
    ell(ctx, 906, 452, 24, 30, "#8a5a33");
    circ(ctx, 906, 424, 19, "#a06a3c");
    if (has(v, 6)) {
      curve(ctx, 890, 424, 896, 430, 902, 424, "#2b2118", 4);
      curve(ctx, 910, 424, 916, 430, 922, 424, "#2b2118", 4);
    } else {
      circ(ctx, 897, 424, 7, "#ffffff"); circ(ctx, 915, 424, 7, "#ffffff");
      circ(ctx, 897, 424, 3.4, "#2b2118"); circ(ctx, 915, 424, 3.4, "#2b2118");
    }
    poly(ctx, [[900, 434], [912, 434], [906, 442]], "#f2a03c");
    // camp: crate, lantern, flag
    rect(ctx, 500, 612, 58, 48, "#a06a3c");
    line(ctx, 500, 612, 558, 660, "#6e4525", 5); line(ctx, 558, 612, 500, 660, "#6e4525", 5);
    lantern(ctx, 529, 584, 17, has(v, 7) ? "#43586b" : "#ffb84d", has(v, 7) ? null : "rgba(255,190,90,0.35)");
    line(ctx, 762, 640, 762, 528, "#5d3a1a", 7);
    poly(ctx, [[762, 528], [832, 546], [762, 568]], has(v, 5) ? "#1f7a72" : "#e8452c");
    star(ctx, 786, 548, 11, "#fff4de");
    for (const [x, y] of [[388, 640], [640, 652], [856, 668]]) ell(ctx, x, y, 26, 13, "#a85f33");
  }

  /* ------------------------------------------------ Scene 6: Underwater Library */
  function paintLibrary(ctx, v) {
    sky(ctx, [[0, "#7fd4e8"], [0.4, "#2e8fb8"], [1, "#155e7d"]]);
    ctx.globalAlpha = 0.20;
    for (const x of [120, 330, 560, 790]) poly(ctx, [[x, 0], [x + 70, 0], [x + 190, 700], [x + 40, 700]], "#ffffff");
    ctx.globalAlpha = 1;
    poly(ctx, [[0, 640], [260, 596], [560, 640], [820, 600], [1000, 640], [1000, 700], [0, 700]], "#e8d9a8");
    // stone arch bookshelf
    rrect(ctx, 60, 300, 250, 330, 90, "#7d8a99");
    rrect(ctx, 88, 330, 194, 300, 70, "#5d6b7a");
    for (const shelfY of [420, 512]) rect(ctx, 96, shelfY, 178, 14, "#8a5a33");
    const bookColors = ["#d64550", "#f2b544", "#1f7a72", "#7a4a9e", "#3a7bd5", "#e8873a"];
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 6; i++)
        rrect(ctx, 108 + i * 28, 352 + row * 92, 22, 68, 4, bookColors[(i + row * 2) % 6]);
    circ(ctx, 185, 566, 30, has(v, 4) ? "#33475e" : "#ffd76e");
    ctx.strokeStyle = "#c9a86a"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(185, 566, 30, 0, Math.PI * 2); ctx.stroke();
    line(ctx, 185, 536, 185, 596, "#c9a86a", 6); line(ctx, 155, 566, 215, 566, "#c9a86a", 6);
    // octopus librarian
    ell(ctx, 500, 430, 86, 76, "#e87aa1");
    ell(ctx, 500, 392, 70, 52, "#f096b4");
    for (let i = 0; i < 5; i++) {
      const x = 436 + i * 32;
      curve(ctx, x, 492, x - 18, 552, x + (i % 2 ? 26 : -26), 578, "#e87aa1", 30);
      circ(ctx, x + (i % 2 ? 26 : -26), 578, 15, "#f096b4");
    }
    circ(ctx, 468, 424, 17, "#ffffff"); circ(ctx, 532, 424, 17, "#ffffff");
    circ(ctx, 472, 428, 8, "#2b2118"); circ(ctx, 528, 428, 8, "#2b2118");
    ctx.strokeStyle = "#5d3a1a"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(468, 424, 25, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(532, 424, 25, 0, Math.PI * 2); ctx.stroke();
    line(ctx, 493, 424, 507, 424, "#5d3a1a", 5);
    ell(ctx, 500, 472, 16, 10, "#b23a5b");
    circ(ctx, 438, 458, 13, "rgba(255,150,170,0.7)"); circ(ctx, 562, 458, 13, "rgba(255,150,170,0.7)");
    // the book it reads
    poly(ctx, [[500, 540], [424, 518], [424, 596], [500, 618]], has(v, 0) ? "#1f7a72" : "#7a4a9e");
    poly(ctx, [[500, 540], [576, 518], [576, 596], [500, 618]], has(v, 0) ? "#1f7a72" : "#7a4a9e");
    poly(ctx, [[500, 548], [436, 530], [436, 590], [500, 608]], "#fff8ea");
    poly(ctx, [[500, 548], [564, 530], [564, 590], [500, 608]], "#fff8ea");
    for (let i = 0; i < 3; i++) {
      line(ctx, 448, 548 + i * 16, 488, 558 + i * 16, "#b9a888", 4);
      line(ctx, 512, 558 + i * 16, 552, 548 + i * 16, "#b9a888", 4);
    }
    // fish school
    function fish(x, y, s, body, stripe) {
      ell(ctx, x, y, 34 * s, 19 * s, body);
      poly(ctx, [[x - 30 * s, y], [x - 56 * s, y - 20 * s], [x - 56 * s, y + 20 * s]], body);
      poly(ctx, [[x - 4 * s, y - 17 * s], [x + 12 * s, y - 17 * s], [x + 8 * s, y + 17 * s], [x - 8 * s, y + 17 * s]], stripe);
      circ(ctx, x + 20 * s, y - 4 * s, 4.5 * s, "#12303e");
    }
    fish(216, 206, 1.15, "#f28c28", has(v, 1) ? "#7a4a9e" : "#ffffff");
    fish(322, 156, 0.85, "#f7b731", "#ffffff");
    fish(150, 128, 0.75, "#ff9e7a", "#ffffff");
    fish(404, 238, 0.7, "#f28c28", "#ffffff");
    // jellyfish
    function jelly(x, y, s, color) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 34 * s, Math.PI, 0); ctx.fill();
      rect(ctx, x - 34 * s, y - 4 * s, 68 * s, 10 * s, color);
      for (let i = 0; i < 4; i++)
        curve(ctx, x - 24 * s + i * 16 * s, y + 6 * s, x - 34 * s + i * 16 * s, y + 44 * s, x - 20 * s + i * 16 * s, y + 78 * s, color, 6 * s);
      circ(ctx, x - 11 * s, y - 16 * s, 4 * s, "#12303e");
      circ(ctx, x + 11 * s, y - 16 * s, 4 * s, "#12303e");
    }
    jelly(706, 168, 1, "rgba(240,150,200,0.9)");
    if (!has(v, 3)) jelly(824, 108, 0.72, "rgba(150,210,240,0.9)");
    jelly(612, 96, 0.6, "rgba(190,170,245,0.9)");
    // turtle
    ell(ctx, 662, 356, 66, 44, "#3f9e63");
    ell(ctx, 662, 348, 52, 34, "#57b878");
    for (const [x, y, r] of [[636, 338, 13], [676, 330, 11], [700, 356, 10], [648, 366, 10]])
      if (!(x === 676 && has(v, 5))) circ(ctx, x, y, r, "#2e7a4e");
    circ(ctx, 740, 344, 21, "#7ac74f");
    circ(ctx, 748, 338, 4.5, "#12303e");
    ell(ctx, 616, 398, 26, 13, "#7ac74f", 0.7);
    ell(ctx, 712, 400, 26, 13, "#7ac74f", -0.7);
    // coral and kelp
    function coral(x, y, s, color) {
      line(ctx, x, y, x, y - 66 * s, color, 15 * s);
      line(ctx, x, y - 36 * s, x - 34 * s, y - 74 * s, color, 12 * s);
      line(ctx, x, y - 46 * s, x + 36 * s, y - 84 * s, color, 12 * s);
      circ(ctx, x, y - 70 * s, 11 * s, color);
      circ(ctx, x - 36 * s, y - 78 * s, 10 * s, color);
      circ(ctx, x + 38 * s, y - 88 * s, 10 * s, color);
    }
    coral(348, 660, 1.1, has(v, 6) ? "#3a7bd5" : "#ff7a59");
    coral(452, 676, 0.8, "#ff9e7a");
    coral(940, 664, 0.95, "#e8456b");
    for (const x of [36, 66, 958]) {
      curve(ctx, x, 700, x - 26, 560, x + 8, 430, "#2e9e63", 13);
      curve(ctx, x + 22, 700, x + 44, 590, x + 18, 486, "#3fbf72", 11);
    }
    star(ctx, 560, 656, 24, "#f28c28");
    star(ctx, 250, 668, 18, "#e8456b");
    // treasure chest
    rect(ctx, 776, 580, 150, 76, "#8a5a33");
    ctx.fillStyle = "#a06a3c"; ctx.beginPath(); ctx.arc(851, 582, 75, Math.PI, 0); ctx.fill();
    rect(ctx, 776, 572, 150, 16, "#6e4525");
    rect(ctx, 838, 540, 26, 70, "#f2b544");
    rrect(ctx, 834, 592, 34, 40, 8, "#ffd76e");
    circ(ctx, 851, 608, 7, "#5d3a1a");
    circ(ctx, 800, 556, 13, has(v, 2) ? "#3a7bd5" : "#e8456b");
    circ(ctx, 900, 556, 13, "#57d9a3");
    circ(ctx, 851, 528, 12, "#f7b731");
    // diver helmet with bubbles
    circ(ctx, 884, 330, 52, "#c98d4e");
    circ(ctx, 884, 330, 38, "#8a5a33");
    circ(ctx, 884, 330, 31, "#bfe8ff");
    circ(ctx, 872, 322, 5, "#12303e"); circ(ctx, 896, 322, 5, "#12303e");
    curve(ctx, 872, 342, 884, 352, 896, 342, "#12303e", 4);
    rect(ctx, 838, 376, 92, 16, "#8a5a33");
    const bubbles = has(v, 7) ? [[884, 252, 11], [906, 214, 8]] : [[884, 252, 11], [906, 214, 8], [876, 178, 13], [902, 140, 7]];
    for (const [x, y, r] of bubbles) {
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      circ(ctx, x - r * 0.35, y - r * 0.35, r * 0.24, "rgba(255,255,255,0.9)");
    }
    for (let i = 0; i < 26; i++) circ(ctx, (i * 211) % 1000, (i * 67) % 560, 3, "rgba(255,255,255,0.55)");
  }

  window.DOUBLE_TAKE_SCENES = [
    {
      id: "harbor", title: "Dawn Harbor", time: 150, paint: paintHarbor,
      blurb: "Five changes hide in the morning light.",
      diffs: [
        { x: 868, y: 408, r: 62, label: "the lighthouse stripes turned teal" },
        { x: 396, y: 410, r: 52, label: "the big sail lost its orange band" },
        { x: 178, y: 164, r: 48, label: "a gull slipped away" },
        { x: 671, y: 587, r: 50, label: "a dock barrel turned purple" },
        { x: 91, y: 437, r: 46, label: "the cottage window went dark" },
      ],
    },
    {
      id: "market", title: "Night Market", time: 165, paint: paintMarket,
      blurb: "Six changes among the lanterns and oranges.",
      diffs: [
        { x: 500, y: 196, r: 56, label: "the great lantern turned jade" },
        { x: 762, y: 338, r: 58, label: "the awning cat vanished" },
        { x: 246, y: 313, r: 54, label: "the stall sign traded moon for star" },
        { x: 505, y: 476, r: 46, label: "the top orange ripened green" },
        { x: 762, y: 404, r: 66, label: "the right awning turned violet" },
        { x: 128, y: 196, r: 48, label: "a string-light bulb went out" },
      ],
    },
    {
      id: "garden", title: "Clockwork Garden", time: 180, paint: paintGarden,
      blurb: "Seven changes, and the clock is not to be trusted.",
      diffs: [
        { x: 548, y: 472, r: 58, label: "the fountain lost its right-hand arc" },
        { x: 96, y: 356, r: 56, label: "the tallest sunflower's heart lightened" },
        { x: 684, y: 192, r: 52, label: "the bee buzzed off" },
        { x: 887, y: 458, r: 52, label: "one fence picket turned orange" },
        { x: 306, y: 602, r: 50, label: "a mushroom spot disappeared" },
        { x: 500, y: 252, r: 54, label: "the tower clock tells a different time" },
        { x: 769, y: 376, r: 60, label: "the butterfly's wings turned blue" },
      ],
    },
    {
      id: "cabin", title: "Snowy Cabin", time: 180, paint: paintCabin,
      blurb: "Seven changes under the aurora.",
      diffs: [
        { x: 856, y: 104, r: 58, label: "the moon flipped its crescent" },
        { x: 357, y: 455, r: 56, label: "the cabin curtains turned teal" },
        { x: 92, y: 330, r: 64, label: "the tall pine lost its snow caps" },
        { x: 676, y: 612, r: 58, label: "the sled slats turned teal" },
        { x: 556, y: 240, r: 52, label: "a chimney smoke ring is missing" },
        { x: 796, y: 486, r: 56, label: "the snowman's scarf turned blue" },
        { x: 402, y: 452, r: 46, label: "the porch lantern went out" },
      ],
    },
    {
      id: "desert", title: "Desert Observatory", time: 195, paint: paintDesert,
      blurb: "Eight changes between the dunes and the stars.",
      diffs: [
        { x: 420, y: 478, r: 64, label: "the telescope tube turned berry" },
        { x: 118, y: 446, r: 52, label: "the cactus flower fell" },
        { x: 838, y: 132, r: 76, label: "the planet's ring turned mint" },
        { x: 268, y: 408, r: 52, label: "the rocket window went dark" },
        { x: 516, y: 104, r: 48, label: "a constellation star is missing" },
        { x: 792, y: 548, r: 56, label: "the dune flag turned teal" },
        { x: 906, y: 428, r: 50, label: "the owl closed its eyes" },
        { x: 529, y: 584, r: 48, label: "the camp lantern went out" },
      ],
    },
    {
      id: "library", title: "Underwater Library", time: 210, paint: paintLibrary,
      blurb: "Eight changes in the librarian's quiet stacks.",
      diffs: [
        { x: 500, y: 566, r: 66, label: "the librarian's book turned teal" },
        { x: 212, y: 206, r: 58, label: "the lead fish's stripe turned purple" },
        { x: 800, y: 556, r: 50, label: "a chest gem turned sapphire" },
        { x: 824, y: 132, r: 58, label: "a jellyfish drifted away" },
        { x: 185, y: 566, r: 52, label: "the porthole light went out" },
        { x: 676, y: 330, r: 50, label: "a turtle shell spot vanished" },
        { x: 348, y: 596, r: 60, label: "the coral turned blue" },
        { x: 890, y: 176, r: 54, label: "two of the helmet's bubbles popped" },
      ],
    },
  ];
})();
