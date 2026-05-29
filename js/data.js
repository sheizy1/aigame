window.G = window.G || {};
var G = window.G;

// --- Palette ---
G.PAL = {
  _T: null,
  _W: '#FFFFFF', _K: '#000000', _R: '#FF0000', _G: '#00AA00', _B: '#0000FF',
  _Y: '#FFFF00', _O: '#FF8800', _P: '#AA00AA', _GR: '#888888',
  BROWN1: '#5C3317', BROWN2: '#8B5E3C', BROWN3: '#C4956A', BROWN4: '#DEB887',
  GOLD1: '#B8860B', GOLD2: '#DAA520', GOLD3: '#FFD700', GOLD4: '#FFF8DC',
  WHITE1: '#F5F5F5', WHITE2: '#E8E8E8', WHITE3: '#DCDCDC',
  GRAY1: '#404040', GRAY2: '#696969', GRAY3: '#A9A9A9', GRAY4: '#C0C0C0',
  TAN1: '#D2B48C', TAN2: '#F5DEB3',
  BLACK1: '#1A1A1A', BLACK2: '#333333',
  RED1: '#FF6666', PINK1: '#FFB6C1', PINK2: '#FF9999',
  BLUE1: '#6495ED', BLUE2: '#4169E1',
  PURPLE1: '#8B008B', PURPLE2: '#9932CC', PURPLE3: '#DA70D6',
  GREEN1: '#228B22', GREEN2: '#32CD32', GREEN3: '#90EE90',
  CHOC1: '#3C1414', CHOC2: '#5C2E2E', CHOC3: '#7B3F00',
  SKY1: '#87CEEB', SKY2: '#ADD8E6', SKY3: '#B0E0E6',
  GROUND1: '#8FBC8F', GROUND2: '#90EE90', GROUND3: '#98FB98',
  ROAD1: '#333333', ROAD2: '#444444', ROAD3: '#555555',
  SIDEWALK1: '#C0C0C0', SIDEWALK2: '#D3D3D3',
  BRICK1: '#8B4513', BRICK2: '#A0522D', BRICK3: '#CD853F',
  WOOD1: '#8B7355', WOOD2: '#A0826D',
  WATER1: '#4169E1', WATER2: '#6495ED',
  GRASS1: '#228B22', GRASS2: '#2E8B57', GRASS3: '#3CB371',
  FLOWER1: '#FF69B4', FLOWER2: '#FFD700', FLOWER3: '#FF6347',
  TREE1: '#006400', TREE2: '#228B22', TREE3: '#32CD32',
  TRUNK1: '#8B4513', TRUNK2: '#A0522D',
  SKIN1: '#FFDAB9', SKIN2: '#F5DEB3',
  CLOTHE1: '#4169E1', CLOTHE2: '#1E90FF',
  // Stardew-style detail
  OL: '#1A1A2E',
  GSHADOW: 'rgba(0,0,0,0.18)',
  GRASS_DARK: '#1B6B1B', GRASS_BRIGHT: '#6FCF7F', GRASS_TUFT: '#1D7A1D', GRASS_DRY: '#8BA860',
  LEAF_DARK: '#004D00', LEAF_LIGHT: '#32CD32',
  TRUNK_DARK: '#5C3010', TRUNK_LT: '#A0622D',
  WATER_DEEP: '#1A3A8A', WATER_FOAM: '#D4E8FF',
  BRICK_DARK: '#5C2E10', MORTAR: '#B0A890',
  WIN_FRAME: '#4A3A2A', WIN_GLASS: '#6BA4D0', WIN_GLOW: '#FFE4A0',
  GRAVEL: '#6A6A6A', ROAD_MARK: '#E8D820',
  DIRT_DARK: '#6A5540', PEBBLE: '#9A9080',
  STEM_GREEN: '#2A7A2A', FLOWER_CTR: '#FFE040',
  PETAL_PINK: '#FF69B4', PETAL_RED: '#FF4040', PETAL_YEL: '#FFD700',
  PETAL_WHT: '#FFF8F0', PETAL_PUR: '#9370DB',
};

// ============================================================
// DRAW UTILITIES - Stardew-style pixel helpers
// ============================================================
G.DU = {
  R(v) { return Math.round(v); },
  px(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(this.R(x), this.R(y), Math.max(1, this.R(w)), Math.max(1, this.R(h))); },
  oE(ctx, cx, cy, rx, ry, fill, ol) {
    cx = this.R(cx); cy = this.R(cy);
    rx = Math.max(1, this.R(rx)); ry = Math.max(1, this.R(ry));
    ctx.fillStyle = ol; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 1, ry + 1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  },
  oR(ctx, x, y, w, h, fill, ol) {
    if (ol) { ctx.fillStyle = ol; ctx.fillRect(this.R(x) - 1, this.R(y) - 1, this.R(w) + 2, this.R(h) + 2); }
    ctx.fillStyle = fill; ctx.fillRect(this.R(x), this.R(y), this.R(w), this.R(h));
  },
  shadow(ctx, x, y, w) {
    ctx.fillStyle = G.PAL.GSHADOW;
    ctx.beginPath(); ctx.ellipse(this.R(x), this.R(y), this.R(w * 0.5), this.R(w * 0.12), 0, 0, Math.PI * 2); ctx.fill();
  },
  eye(ctx, x, y, r, irisCol) {
    x = this.R(x); y = this.R(y); r = Math.max(1, this.R(r));
    ctx.fillStyle = G.PAL.OL; ctx.beginPath(); ctx.ellipse(x, y, r + 1, r + 1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF'; ctx.beginPath(); ctx.ellipse(x, y, r, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = irisCol; ctx.beginPath(); ctx.ellipse(x + this.R(r * 0.15), y + this.R(r * 0.1), this.R(r * 0.65), this.R(r * 0.7), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x + this.R(r * 0.2), y + this.R(r * 0.1), this.R(r * 0.35), this.R(r * 0.45), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF'; ctx.fillRect(x - this.R(r * 0.3), y - this.R(r * 0.35), Math.max(1, this.R(r * 0.25)), Math.max(1, this.R(r * 0.25)));
  },
  hash(x, y, s) { return ((x * 2654435761 + y * 2246822519 + s * 13) & 0xFFFF) / 0xFFFF; },
  // Shaded body part: outline ellipse + shadow band + base + highlight band
  shadedBody(ctx, cx, cy, rx, ry, ol, shadow, base, highlight) {
    cx = this.R(cx); cy = this.R(cy); rx = Math.max(1, this.R(rx)); ry = Math.max(1, this.R(ry));
    ctx.fillStyle = ol; ctx.beginPath(); ctx.ellipse(cx, cy, rx + 1, ry + 1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shadow; ctx.beginPath(); ctx.ellipse(cx, cy + ry * 0.2, rx * 0.95, ry * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = highlight; ctx.beginPath(); ctx.ellipse(cx, cy - ry * 0.25, rx * 0.7, ry * 0.35, 0, 0, Math.PI * 2); ctx.fill();
  },
};

// ============================================================

// ============================================================
// DOG BREEDS - Simple style with breed-specific visual differences
// ============================================================
G.BREEDS = {
  teddy: {
    name: '泰迪', nameEn: 'Teddy', desc: '棕色卷毛小狗，活泼可爱', size: 14,
    colors: { body: '#8B5E3C', shadow: '#5C3317', highlight: '#C4956A', outline: '#1A1A2E', white: '#FFFFFF' },
    speed: 1.0, jumpHeight: 0.8, scentRange: 1.2,
    visual: { bodyW:10, bodyH:9, headR:5.5, legLen:3, legW:2, earType:'rounded', earW:3.5, earH:3, tailType:'bob', tailLen:2, snoutLen:1.5, snoutW:2.5, eyeSize:1.8, fluffy:true, eyeColor:'#3C1A00' },
  },
  border_collie: {
    name: '边牧', nameEn: 'Border Collie', desc: '黑白相间，聪明绝顶', size: 16,
    colors: { body: '#2A2A2A', shadow: '#0A0A0A', highlight: '#606060', outline: '#1A1A2E', white: '#F0F0F0' },
    speed: 1.3, jumpHeight: 1.0, scentRange: 1.5,
    visual: { bodyW:12, bodyH:9, headR:5, legLen:6, legW:2, earType:'semi_erect', earW:2.5, earH:4, tailType:'fluffy', tailLen:4, snoutLen:3, snoutW:2.5, eyeSize:1.5, faceMark:'blaze', eyeColor:'#3C1A00' },
  },
  samoyed: {
    name: '萨摩耶', nameEn: 'Samoyed', desc: '白色微笑天使，温暖人心', size: 16,
    colors: { body: '#F0F0F0', shadow: '#C8C8C8', highlight: '#FFFFFF', outline: '#1A1A2E', white: '#FFFFFF' },
    speed: 1.1, jumpHeight: 0.9, scentRange: 1.1,
    visual: { bodyW:12, bodyH:10, headR:5.5, legLen:5, legW:2.5, earType:'erect', earW:2, earH:3, tailType:'curled', tailLen:4, snoutLen:2, snoutW:3, eyeSize:1.3, fluffy:true, smile:true, eyeColor:'#3C1A00' },
  },
  chihuahua: {
    name: '吉娃娃', nameEn: 'Chihuahua', desc: '小小身体大大耳朵', size: 10,
    colors: { body: '#D2B48C', shadow: '#A08060', highlight: '#F5DEB3', outline: '#1A1A2E', white: '#FFFFFF' },
    speed: 0.9, jumpHeight: 0.6, scentRange: 0.8,
    visual: { bodyW:7, bodyH:6, headR:4.5, legLen:3, legW:1.5, earType:'big_erect', earW:4, earH:5, tailType:'straight', tailLen:3, snoutLen:1.5, snoutW:2, eyeSize:2, eyeColor:'#3C1A00' },
  },
  husky: {
    name: '哈士奇', nameEn: 'Husky', desc: '帅气二哈，拆家能手', size: 16,
    colors: { body: '#696969', shadow: '#2A2A2A', highlight: '#A0A0A0', outline: '#1A1A2E', white: '#F0F0F0' },
    speed: 1.4, jumpHeight: 1.1, scentRange: 1.3,
    visual: { bodyW:12, bodyH:10, headR:5.5, legLen:6, legW:2.5, earType:'erect', earW:2.5, earH:4, tailType:'fluffy', tailLen:4, snoutLen:3, snoutW:2.5, eyeSize:1.5, faceMark:'mask', eyeColor:'#4169E1' },
  },
  teacup: {
    name: '茶杯犬', nameEn: 'Teacup', desc: '世界上最小的狗狗', size: 8,
    colors: { body: '#C4956A', shadow: '#8B5E3C', highlight: '#DEB887', outline: '#1A1A2E', white: '#FFFFFF' },
    speed: 0.7, jumpHeight: 0.5, scentRange: 0.7,
    visual: { bodyW:6, bodyH:5, headR:4, legLen:2, legW:1.5, earType:'floppy', earW:2.5, earH:3, tailType:'bob', tailLen:1.5, snoutLen:1, snoutW:2, eyeSize:2, fluffy:true, eyeColor:'#3C1A00' },
  },
  golden: {
    name: '金毛', nameEn: 'Golden Retriever', desc: '温暖大金毛，忠实伙伴', size: 18,
    colors: { body: '#DAA520', shadow: '#8B6914', highlight: '#FFD700', outline: '#1A1A2E', white: '#FFF8DC' },
    speed: 1.2, jumpHeight: 1.0, scentRange: 1.4,
    visual: { bodyW:14, bodyH:11, headR:6, legLen:7, legW:2.5, earType:'floppy', earW:3, earH:5, tailType:'fluffy', tailLen:5, snoutLen:4, snoutW:3, eyeSize:1.5, tongue:true, eyeColor:'#3C1A00' },
  },
  corgi: {
    name: '柯基', nameEn: 'Corgi', desc: '小短腿大屁股，跑起来超可爱', size: 14,
    colors: { body: '#DAA520', shadow: '#8B6914', highlight: '#FFD700', outline: '#1A1A2E', white: '#F0F0F0' },
    speed: 1.1, jumpHeight: 0.7, scentRange: 1.2,
    visual: { bodyW:14, bodyH:7, headR:5, legLen:2.5, legW:2.5, earType:'erect', earW:3, earH:4, tailType:'bob', tailLen:2, snoutLen:2.5, snoutW:2.5, eyeSize:1.5, hasChest:true, eyeColor:'#3C1A00' },
  },
  shiba: {
    name: '柴犬', nameEn: 'Shiba Inu', desc: '骄傲的日本小狐狸犬', size: 14,
    colors: { body: '#DAA520', shadow: '#8B6914', highlight: '#FFD700', outline: '#1A1A2E', white: '#FFFDD0' },
    speed: 1.15, jumpHeight: 0.9, scentRange: 1.2,
    visual: { bodyW:11, bodyH:9, headR:5, legLen:5, legW:2, earType:'erect', earW:2.5, earH:3.5, tailType:'curled', tailLen:3.5, snoutLen:2.5, snoutW:2.5, eyeSize:1.5, hasChest:true, eyeColor:'#3C1A00' },
  },
};

// ============================================================
// SPRITE RENDERER - Pixel text "狗" replaces dog sprite
// ============================================================
G.SpriteGen = {
  BASE_W: 18,
  BASE_H: 24,

  init() {
    // No image needed — we render the pixel character "狗"
  },

  _shadow(ctx, w, s) {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.4 * s, Math.max(1, 1.5 * s), 0, 0, Math.PI * 2);
    ctx.fill();
  },

  _drawPixelDog(ctx, w, h, s, direction, outlineCol, fillCol) {
    // Draw the pixel character "狗" centered at (0,0) area [-w/2 .. w/2] x [-h .. 0]
    const fontSize = Math.max(1, Math.round(14 * s));
    ctx.save();
    ctx.font = 'bold ' + fontSize + 'px "Microsoft YaHei","PingFang SC","Noto Sans SC",monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    // Outline for pixel-style readability
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = Math.max(1, 2 * s);
    ctx.strokeText('狗', 0, 0);
    // Fill
    ctx.fillStyle = fillCol;
    ctx.fillText('狗', 0, 0);
    ctx.restore();
  },

  drawDog(ctx, x, y, breed, frame, action, direction, scale) {
    const s = scale || 1;
    const w = this.BASE_W * s;
    const h = this.BASE_H * s;
    const isRun = action === 'run';
    const isSniff = action === 'sniff';
    const spd = isRun ? 0.3 : 0.15;
    const bob = (action === 'walk' || isRun) ? Math.abs(Math.sin(frame * spd)) * 2 * s : 0;
    const sniffBob = isSniff ? Math.sin(frame * 0.2) * 2 * s : 0;
    const wobble = (action === 'walk' || isRun) ? Math.sin(frame * spd) * 1.5 * s : 0;

    ctx.save();
    ctx.translate(x, y);
    if (direction === -1) ctx.scale(-1, 1);
    this._shadow(ctx, w, s);
    ctx.save();
    ctx.translate(wobble, -bob + sniffBob);
    this._drawPixelDog(ctx, w, h, s, direction, '#1A1A2E', '#DAA520');
    ctx.restore();
    if (isSniff) {
      for (let i = 0; i < 3; i++) {
        const a = (frame * 0.08 + i * 0.8) % 3;
        const al = Math.max(0, 1 - a * 0.4);
        ctx.fillStyle = 'rgba(100,120,180,' + (al * 0.5) + ')';
        ctx.fillRect((6 + i * 2) * s, -h - i * 3 * s + sniffBob, 2 * s, s);
      }
    }
    ctx.restore();
  },

  drawDogSitting(ctx, x, y, breed, frame, direction, scale) {
    const s = scale || 1;
    const w = this.BASE_W * s;
    const h = this.BASE_H * s;
    const idleBob = Math.sin(frame * 0.03) * s;

    ctx.save();
    ctx.translate(x, y);
    if (direction === -1) ctx.scale(-1, 1);
    this._shadow(ctx, w, s);
    ctx.save();
    ctx.translate(0, idleBob);
    this._drawPixelDog(ctx, w, h * 0.8, s * 0.85, direction, '#1A1A2E', '#DAA520');
    ctx.restore();
    ctx.restore();
  },

  drawDogLying(ctx, x, y, breed, frame, direction, scale) {
    const s = scale || 1;
    const w = this.BASE_W * s * 1.2;
    const h = this.BASE_H * s * 0.5;

    ctx.save();
    ctx.translate(x, y);
    if (direction === -1) ctx.scale(-1, 1);
    this._shadow(ctx, w, s);
    ctx.save();
    ctx.translate(0, 2 * s);
    const fontSize = Math.max(1, Math.round(10 * s));
    ctx.font = 'bold ' + fontSize + 'px "Microsoft YaHei","PingFang SC","Noto Sans SC",monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.strokeStyle = '#1A1A2E'; ctx.lineWidth = Math.max(1, 2 * s);
    ctx.strokeText('狗', 0, 0);
    ctx.fillStyle = '#B8860B';
    ctx.fillText('狗', 0, 0);
    ctx.restore();
    if (Math.sin(frame * 0.02) > 0.5) {
      ctx.fillStyle = 'rgba(100,100,200,0.5)';
      ctx.font = (8 * s) + 'px monospace';
      ctx.fillText('z', 10 * s, -h + Math.sin(frame * 0.05) * 3);
      ctx.font = (6 * s) + 'px monospace';
      ctx.fillText('z', 14 * s, -h - 5 * s + Math.sin(frame * 0.05) * 3);
    }
    ctx.restore();
  },

  drawDogSniffing(ctx, x, y, breed, frame, direction, scale) {
    this.drawDog(ctx, x, y, breed, frame, 'sniff', direction, scale);
  },
};

// ============================================================
// OBSTACLE SPRITE RENDERERS
// ============================================================
G.ObstacleSprites = {
  dog_catcher(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 16 * s);
    // Body
    U.oR(ctx, -6 * s, -20 * s, 12 * s, 14 * s, P.CLOTHE1, P.OL);
    // Head
    U.oE(ctx, 0, -24 * s, 6 * s, 6 * s, P.SKIN1, P.OL);
    // Hat
    U.oR(ctx, -7 * s, -30 * s, 14 * s, 4 * s, P.BLACK1, P.OL);
    U.oR(ctx, -5 * s, -34 * s, 10 * s, 4 * s, P.BLACK1, P.OL);
    // Eyes
    U.px(ctx, -3 * s, -25 * s, 2 * s, 2 * s, P.BLACK1);
    U.px(ctx, 2 * s, -25 * s, 2 * s, 2 * s, P.BLACK1);
    // Net
    const ns = Math.sin(frame * 0.1) * 0.2;
    ctx.save(); ctx.translate(8 * s, -18 * s); ctx.rotate(-0.5 + ns);
    ctx.strokeStyle = P.BROWN1; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12 * s, -8 * s); ctx.stroke();
    ctx.strokeStyle = P.GRAY3; ctx.beginPath(); ctx.arc(14 * s, -10 * s, 6 * s, -0.5, Math.PI * 0.8); ctx.stroke();
    ctx.strokeStyle = P.GRAY4; ctx.lineWidth = 0.5;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10 * s + i * 3 * s, -6 * s); ctx.lineTo(10 * s + i * 3 * s, -14 * s); ctx.stroke(); }
    ctx.restore();
    // Legs
    U.oR(ctx, -5 * s, -6 * s, 4 * s, 8 * s, P.BLACK2, P.OL);
    U.oR(ctx, 1 * s, -6 * s, 4 * s, 8 * s, P.BLACK2, P.OL);
    ctx.restore();
  },

  chocolate(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 14 * s);
    U.oR(ctx, -8 * s, -4 * s, 16 * s, 6 * s, P.CHOC2, P.OL);
    U.oR(ctx, -8 * s, -4 * s, 3 * s, 6 * s, P.GOLD2, P.OL);
    U.oR(ctx, 5 * s, -4 * s, 3 * s, 6 * s, P.GOLD2, P.OL);
    U.px(ctx, -3 * s, -3 * s, 4 * s, 2 * s, 'rgba(255,255,255,0.3)');
    if (Math.sin(frame * 0.05) > 0) { U.px(ctx, 2 * s, 2 * s, 2 * s, 2 * s, P.CHOC2); }
    ctx.restore();
  },

  grapes(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 10 * s);
    // Stem
    U.oR(ctx, -1 * s, -8 * s, 2 * s, 4 * s, P.GREEN1, P.OL);
    ctx.fillStyle = P.GREEN1; ctx.beginPath(); ctx.ellipse(2 * s, -8 * s, 3 * s, 2 * s, 0.5, 0, Math.PI * 2); ctx.fill();
    const pos = [[-3,-4],[3,-4],[0,-1],[-4,-1],[4,-1],[-2,2],[2,2],[0,4]];
    pos.forEach(([gx, gy]) => {
      U.oE(ctx, gx * s, gy * s, 2.5 * s, 2.5 * s, P.PURPLE2, P.OL);
    });
    U.px(ctx, -3 * s, -5 * s, 1 * s, 1 * s, 'rgba(255,255,255,0.3)');
    ctx.restore();
  },

  trap(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.oR(ctx, -10 * s, -8 * s, 20 * s, 2 * s, P.GRAY3, P.OL);
    U.oR(ctx, -10 * s, 2 * s, 20 * s, 2 * s, P.GRAY3, P.OL);
    U.oR(ctx, -10 * s, -8 * s, 2 * s, 12 * s, P.GRAY3, P.OL);
    U.oR(ctx, 8 * s, -8 * s, 2 * s, 12 * s, P.GRAY3, P.OL);
    for (let i = -2; i <= 2; i++) { U.oR(ctx, i * 3.5 * s - 0.5 * s, -6 * s, 1 * s, 8 * s, P.GRAY4, null); }
    U.oE(ctx, 0, -1 * s, 2 * s, 2 * s, P.BROWN3, P.OL);
    ctx.restore();
  },

  car(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 5 * s, 32 * s);
    U.oR(ctx, -16 * s, -6 * s, 32 * s, 8 * s, '#CC0000', P.OL);
    U.oR(ctx, -10 * s, -12 * s, 18 * s, 7 * s, '#AA0000', P.OL);
    U.oR(ctx, -8 * s, -11 * s, 6 * s, 5 * s, P.WIN_GLASS, P.WIN_FRAME);
    U.oR(ctx, 0 * s, -11 * s, 6 * s, 5 * s, P.WIN_GLASS, P.WIN_FRAME);
    // Wheels
    U.oE(ctx, -9 * s, 3 * s, 3 * s, 3 * s, P.BLACK1, P.OL);
    U.oE(ctx, 9 * s, 3 * s, 3 * s, 3 * s, P.BLACK1, P.OL);
    ctx.fillStyle = P.GRAY3;
    const spin = frame * 0.3;
    ctx.save(); ctx.translate(-9 * s, 3 * s); ctx.rotate(spin);
    ctx.fillRect(-0.5 * s, -2 * s, 1 * s, 4 * s); ctx.fillRect(-2 * s, -0.5 * s, 4 * s, 1 * s);
    ctx.restore();
    ctx.save(); ctx.translate(9 * s, 3 * s); ctx.rotate(spin);
    ctx.fillRect(-0.5 * s, -2 * s, 1 * s, 4 * s); ctx.fillRect(-2 * s, -0.5 * s, 4 * s, 1 * s);
    ctx.restore();
    U.oR(ctx, 14 * s, -4 * s, 2 * s, 2 * s, P.GOLD3, P.OL);
    U.oR(ctx, 14 * s, -1 * s, 2 * s, 2 * s, P.GOLD3, P.OL);
    ctx.restore();
  },

  angry_person(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 12 * s);
    U.oR(ctx, -5 * s, -18 * s, 10 * s, 12 * s, P.CLOTHE2, P.OL);
    U.oE(ctx, 0, -22 * s, 5 * s, 5 * s, P.SKIN2, P.OL);
    ctx.strokeStyle = P.BLACK1; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4 * s, -25 * s); ctx.lineTo(-1 * s, -24 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4 * s, -25 * s); ctx.lineTo(1 * s, -24 * s); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -20 * s, 2 * s, Math.PI, 0); ctx.stroke();
    const armA = Math.sin(frame * 0.15) * 0.5;
    ctx.save(); ctx.translate(5 * s, -16 * s); ctx.rotate(-0.8 + armA);
    U.oR(ctx, 0, 0, 3 * s, 8 * s, P.SKIN1, P.OL);
    ctx.restore();
    U.oR(ctx, -8 * s, -16 * s, 3 * s, 8 * s, P.SKIN1, P.OL);
    U.oR(ctx, -4 * s, -6 * s, 3 * s, 8 * s, P.BLACK2, P.OL);
    U.oR(ctx, 1 * s, -6 * s, 3 * s, 8 * s, P.BLACK2, P.OL);
    ctx.restore();
  },

  bounce_pad(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 14 * s);
    ctx.fillStyle = P.OL;
    ctx.beginPath(); ctx.moveTo(0, -8 * s); ctx.lineTo(-8 * s, 2 * s); ctx.lineTo(8 * s, 2 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FF8C00';
    ctx.beginPath(); ctx.moveTo(0, -7 * s); ctx.lineTo(-7 * s, 1 * s); ctx.lineTo(7 * s, 1 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFB347';
    ctx.beginPath(); ctx.moveTo(0, -6 * s); ctx.lineTo(-4 * s, -1 * s); ctx.lineTo(4 * s, -1 * s); ctx.closePath(); ctx.fill();
    U.px(ctx, -1 * s, -6 * s, 2 * s, 4 * s, '#FFF');
    U.px(ctx, -1 * s, -1 * s, 2 * s, 2 * s, '#FFF');
    ctx.restore();
  },

  vortex(ctx, x, y, frame, scale) {
    const s = scale || 2, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    for (let i = 0; i < 4; i++) {
      const a = frame * 0.08 + i * Math.PI * 0.5, r = (4 + i * 2) * s;
      ctx.strokeStyle = `rgba(153,50,204,${0.8 - i * 0.15})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, r, a, a + Math.PI * 0.8); ctx.stroke();
    }
    const ga = 0.3 + Math.sin(frame * 0.1) * 0.15;
    ctx.fillStyle = `rgba(186,85,211,${ga})`; ctx.beginPath(); ctx.arc(0, 0, 3 * s, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 3; i++) {
      const sa = frame * 0.12 + i * 2.1, sr = (3 + Math.sin(frame * 0.1 + i) * 2) * s;
      ctx.fillStyle = `rgba(255,200,255,${0.5 + Math.sin(frame * 0.15 + i) * 0.3})`;
      ctx.beginPath(); ctx.arc(Math.cos(sa) * sr, Math.sin(sa) * sr, 1.5 * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  scent_trail(ctx, x, y, frame, scale) {
    ctx.save(); ctx.translate(x, y);
    for (let i = 0; i < 4; i++) {
      const alpha = 0.15 + Math.sin(frame * 0.08 + i * 1.2) * 0.1;
      const ox = Math.sin(frame * 0.06 + i) * 3, oy = -i * 4 - Math.sin(frame * 0.1 + i) * 2;
      ctx.fillStyle = `rgba(180,200,255,${alpha})`;
      ctx.beginPath(); ctx.arc(ox, oy, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  bone(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 14 * s);
    U.oR(ctx, -6 * s, -1.5 * s, 12 * s, 3 * s, P.WHITE1, P.OL);
    U.oE(ctx, -6 * s, -2 * s, 2.5 * s, 2.5 * s, P.WHITE1, P.OL);
    U.oE(ctx, -6 * s, 1 * s, 2.5 * s, 2.5 * s, P.WHITE1, P.OL);
    U.oE(ctx, 6 * s, -2 * s, 2.5 * s, 2.5 * s, P.WHITE1, P.OL);
    U.oE(ctx, 6 * s, 1 * s, 2.5 * s, 2.5 * s, P.WHITE1, P.OL);
    ctx.restore();
  },

  toy_ball(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 8 * s);
    U.oE(ctx, 0, 0, 5 * s, 5 * s, '#FF4444', P.OL);
    U.oE(ctx, -1 * s, -1 * s, 2 * s, 2 * s, '#FFF', null);
    U.oE(ctx, 1 * s, 1 * s, 1.5 * s, 1.5 * s, '#FFFF00', null);
    ctx.restore();
  },

  cardboard_box(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 16 * s);
    U.oR(ctx, -8 * s, -8 * s, 16 * s, 10 * s, P.BROWN4, P.OL);
    U.oR(ctx, -8 * s, -8 * s, 16 * s, 2 * s, P.BROWN3, null);
    U.oR(ctx, -1 * s, -8 * s, 2 * s, 10 * s, P.TAN1, null);
    ctx.restore();
  },

  food_bowl(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 3, 12 * s);
    ctx.fillStyle = P.OL;
    ctx.beginPath(); ctx.ellipse(0, 0, 8 * s, 4 * s, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = P.CLOTHE2;
    ctx.beginPath(); ctx.ellipse(0, 0, 7 * s, 3 * s, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = P.BROWN3;
    ctx.beginPath(); ctx.ellipse(0, -1 * s, 5 * s, 2 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  umbrella(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.shadow(ctx, 0, 8 * s, 12 * s);
    ctx.strokeStyle = P.BROWN1; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 6 * s); ctx.lineTo(0, -4 * s); ctx.stroke();
    U.oR(ctx, -8 * s, -8 * s, 16 * s, 5 * s, '#FF6B6B', P.OL);
    ctx.fillStyle = '#FF4757';
    ctx.beginPath(); ctx.arc(-3 * s, -5 * s, 2 * s, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(4 * s, -5 * s, 2 * s, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = P.BROWN1; ctx.beginPath(); ctx.arc(2 * s, 6 * s, 2 * s, 0, Math.PI); ctx.stroke();
    ctx.restore();
  },

  sign_post(ctx, x, y, frame, scale) {
    const s = scale || 2, U = G.DU, P = G.PAL;
    ctx.save(); ctx.translate(x, y);
    U.oR(ctx, -1 * s, -20 * s, 2 * s, 24 * s, P.GRAY3, P.OL);
    U.oR(ctx, -8 * s, -20 * s, 16 * s, 8 * s, '#FFD700', P.OL);
    ctx.fillStyle = P.BLACK1; ctx.font = `${5 * s}px monospace`; ctx.textAlign = 'center';
    ctx.fillText('HOME', 0, -14 * s);
    ctx.fillText('→', 0, -10 * s);
    ctx.restore();
  },
};

// ============================================================
// BACKGROUND TILE RENDERERS - Stardew-style
// ============================================================
G.TileSprites = {
  grass(ctx, x, y, s) {
    const T = 16 * s, U = G.DU, P = G.PAL;
    ctx.fillStyle = P.GRASS2; ctx.fillRect(x, y, T, T);
    // Shadow patches
    const h1 = U.hash(x, y, 1), h2 = U.hash(x, y, 2), h3 = U.hash(x, y, 3);
    ctx.fillStyle = P.GRASS_DARK;
    U.px(ctx, x + U.R(h1 * 10), y + U.R(h2 * 8 + 4), 3, 2);
    U.px(ctx, x + U.R(h2 * 8 + 4), y + U.R(h3 * 10), 2, 3);
    // Light patches
    ctx.fillStyle = P.GRASS3;
    U.px(ctx, x + U.R(h3 * 6 + 6), y + U.R(h1 * 5 + 2), 2, 2);
    // Grass tufts
    ctx.fillStyle = P.GRASS_TUFT;
    for (let i = 0; i < 4; i++) {
      const th = U.hash(x, y, 10 + i);
      const tx = x + U.R(th * 12 + 1) * s;
      const ty = y + U.R(U.hash(x, y, 20 + i) * 8 + 4) * s;
      const bH = U.R(2 + th * 2) * s;
      U.px(ctx, tx, ty - bH, 1, bH + 1);
      U.px(ctx, tx - s, ty - bH + s, 1, bH);
      U.px(ctx, tx + s, ty - bH + s, 1, bH);
    }
    // Highlight
    ctx.fillStyle = P.GRASS_BRIGHT;
    U.px(ctx, x + U.R(h1 * 8 + 4), y + U.R(h2 * 4 + 2), 1, 2 * s);
    // Dry grass
    if (h1 > 0.7) { ctx.fillStyle = P.GRASS_DRY; U.px(ctx, x + U.R(h2 * 10 + 2), y + U.R(h3 * 6 + 3), 1, 3 * s); }
  },

  road(ctx, x, y, s) {
    const T = 16 * s, U = G.DU, P = G.PAL;
    ctx.fillStyle = P.ROAD1; ctx.fillRect(x, y, T, T);
    ctx.fillStyle = P.ROAD2; U.px(ctx, x, y, T, 1 * s); U.px(ctx, x, y + T - s, T, 1 * s);
    ctx.fillStyle = P.GRAVEL;
    for (let i = 0; i < 5; i++) { U.px(ctx, x + U.R(U.hash(x, y, 30 + i) * 14 + 1), y + U.R(U.hash(x, y, 40 + i) * 14 + 1), 1, 1); }
    ctx.fillStyle = P.ROAD_MARK;
    const mOff = (x / 16) % 2;
    if (mOff === 0) { U.px(ctx, x + 2 * s, y + 7 * s, 5 * s, 2 * s); U.px(ctx, x + 10 * s, y + 7 * s, 5 * s, 2 * s); }
    const ch = U.hash(x, y, 50);
    if (ch > 0.85) { ctx.fillStyle = '#222222'; U.px(ctx, x + U.R(ch * 8 + 4), y + 4 * s, 1, 6 * s); }
  },

  sidewalk(ctx, x, y, s) {
    const T = 16 * s, U = G.DU, P = G.PAL;
    ctx.fillStyle = P.SIDEWALK1; ctx.fillRect(x, y, T, T);
    ctx.fillStyle = '#A8A8A8'; U.px(ctx, x, y + 7 * s, T, 1 * s); U.px(ctx, x + 8 * s, y, 1 * s, T);
    ctx.fillStyle = '#D8D8D8'; U.px(ctx, x, y, T, 1 * s); U.px(ctx, x, y, 1 * s, T);
    ctx.fillStyle = '#A0A0A0'; U.px(ctx, x, y + T - s, T, 1 * s); U.px(ctx, x + T - s, y, 1 * s, T);
    const ch = U.hash(x, y, 55);
    if (ch > 0.75) { ctx.fillStyle = '#909090'; U.px(ctx, x + U.R(ch * 8 + 2), y + U.R(U.hash(x, y, 56) * 8 + 2), 2 * s, 1 * s); }
  },

  building(ctx, x, y, s, color) {
    const T = 16 * s, U = G.DU, P = G.PAL;
    const c = color || P.BRICK2;
    ctx.fillStyle = c; ctx.fillRect(x, y, T, T);
    // Mortar lines
    ctx.fillStyle = P.MORTAR;
    for (let row = 0; row < 4; row++) { U.px(ctx, x, y + row * 4 * s, T, 1 * s); }
    for (let row = 0; row < 4; row++) {
      const off = (row % 2) * 4 * s;
      for (let col = 0; col < 3; col++) { U.px(ctx, x + off + col * 8 * s, y + row * 4 * s, 1 * s, 4 * s); }
    }
    ctx.fillStyle = P.BRICK_DARK;
    for (let row = 0; row < 4; row++) { U.px(ctx, x, y + row * 4 * s + 3 * s, T, 1 * s); }
    // Windows with frames and glow
    const _win = (wx, wy) => {
      U.oR(ctx, x + wx * s, y + wy * s, 5 * s, 5 * s, P.WIN_FRAME, P.OL);
      ctx.fillStyle = P.WIN_GLASS; ctx.fillRect(x + (wx + 0.5) * s, y + (wy + 0.5) * s, 4 * s, 4 * s);
      ctx.fillStyle = P.WIN_FRAME; U.px(ctx, x + (wx + 2) * s, y + wy * s, 1 * s, 5 * s); U.px(ctx, x + wx * s, y + (wy + 2) * s, 5 * s, 1 * s);
      ctx.fillStyle = 'rgba(255,228,160,0.15)'; ctx.fillRect(x + (wx + 0.5) * s, y + (wy + 0.5) * s, 4 * s, 4 * s);
    };
    _win(2, 1); _win(9, 1); _win(2, 9); _win(9, 9);
  },

  tree(ctx, x, y, s) {
    const U = G.DU, P = G.PAL;
    // Ground shadow
    ctx.fillStyle = P.GSHADOW; ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 14 * s, 7 * s, 3 * s, 0, 0, Math.PI * 2); ctx.fill();
    // Trunk with shading
    U.oR(ctx, x + 6 * s, y + 8 * s, 4 * s, 8 * s, P.TRUNK1, P.OL);
    U.px(ctx, x + 7 * s, y + 8 * s, 1 * s, 8 * s, P.TRUNK_LT);
    U.px(ctx, x + 8 * s, y + 9 * s, 1 * s, 2 * s, P.TRUNK_DARK);
    U.px(ctx, x + 8 * s, y + 13 * s, 1 * s, 2 * s, P.TRUNK_DARK);
    // Foliage layers
    ctx.fillStyle = P.LEAF_DARK; ctx.beginPath(); ctx.arc(x + 8 * s, y + 6 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.TREE1; ctx.beginPath(); ctx.arc(x + 6 * s, y + 4 * s, 5.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.TREE2; ctx.beginPath(); ctx.arc(x + 10 * s, y + 5 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.LEAF_LIGHT;
    U.px(ctx, x + 5 * s, y + 2 * s, 2 * s, 1 * s);
    U.px(ctx, x + 9 * s, y + 3 * s, 1 * s, 2 * s);
    ctx.fillStyle = P.LEAF_DARK;
    U.px(ctx, x + 2 * s, y + 5 * s, 1 * s, 2 * s);
    U.px(ctx, x + 13 * s, y + 6 * s, 1 * s, 2 * s);
  },

  fence(ctx, x, y, s) {
    const U = G.DU, P = G.PAL;
    U.oR(ctx, x, y + 4 * s, 16 * s, 2 * s, P.WOOD1, P.OL);
    U.oR(ctx, x, y + 10 * s, 16 * s, 2 * s, P.WOOD1, P.OL);
    U.oR(ctx, x + 1 * s, y, 2 * s, 16 * s, P.WOOD1, P.OL);
    U.oR(ctx, x + 13 * s, y, 2 * s, 16 * s, P.WOOD1, P.OL);
    // Highlight
    U.px(ctx, x, y + 4 * s, 16 * s, 1 * s, P.WOOD2);
    U.px(ctx, x, y + 10 * s, 16 * s, 1 * s, P.WOOD2);
  },

  water(ctx, x, y, s, frame) {
    const T = 16 * s, U = G.DU, P = G.PAL, f = frame || 0;
    ctx.fillStyle = P.WATER_DEEP; ctx.fillRect(x, y, T, T);
    ctx.fillStyle = P.WATER1; ctx.fillRect(x, y + 2 * s, T, T - 4 * s);
    ctx.fillStyle = P.WATER2; ctx.fillRect(x, y + 4 * s, T, T - 8 * s);
    // Waves
    ctx.fillStyle = '#87CEFA';
    const w1 = Math.sin(f * 0.05 + x * 0.08) * 2 * s;
    const w2 = Math.sin(f * 0.04 + x * 0.12 + 2) * 2 * s;
    U.px(ctx, x + 1 * s, y + 5 * s + w1, 6 * s, 1 * s);
    U.px(ctx, x + 8 * s, y + 9 * s + w2, 6 * s, 1 * s);
    // Reflections
    const rh = U.hash(x, y, 60);
    ctx.fillStyle = P.WATER_FOAM;
    U.px(ctx, x + U.R(rh * 8 + 2), y + 3 * s + w1 * 0.5, 2 * s, 1 * s);
    U.px(ctx, x + U.R(rh * 6 + 8), y + 11 * s + w2 * 0.5, 3 * s, 1 * s);
  },

  field(ctx, x, y, s) {
    const T = 16 * s, U = G.DU;
    ctx.fillStyle = '#7CCD7C'; ctx.fillRect(x, y, T, T);
    ctx.fillStyle = '#6B8E23';
    for (let i = 0; i < 4; i++) { ctx.fillRect(x + (i * 4 + 1) * s, y, 1 * s, T); }
    ctx.fillStyle = '#556B2F';
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        ctx.fillRect(x + (i * 2.5 + 0.5) * s, y + (j * 5 + 2) * s, 2 * s, 2 * s);
      }
    }
  },

  flowers(ctx, x, y, s, frame) {
    const U = G.DU, P = G.PAL, f = frame || 0;
    G.TileSprites.grass(ctx, x, y, s);
    const pc = [P.PETAL_PINK, P.PETAL_RED, P.PETAL_YEL, P.PETAL_WHT, P.PETAL_PUR];
    for (let i = 0; i < 5; i++) {
      const fh = U.hash(x, y, 70 + i);
      const fx = x + U.R(fh * 10 + 2) * s;
      const fy = y + U.R(U.hash(x, y, 80 + i) * 8 + 3) * s;
      // Stem
      ctx.fillStyle = P.STEM_GREEN; U.px(ctx, fx + s, fy + 2 * s, 1 * s, 3 * s);
      // Petals
      ctx.fillStyle = pc[i % pc.length];
      U.px(ctx, fx, fy, 1 * s, 1 * s);
      U.px(ctx, fx + 2 * s, fy, 1 * s, 1 * s);
      U.px(ctx, fx, fy + 2 * s, 1 * s, 1 * s);
      U.px(ctx, fx + 2 * s, fy + 2 * s, 1 * s, 1 * s);
      // Center
      ctx.fillStyle = P.FLOWER_CTR; U.px(ctx, fx + s, fy + s, 1 * s, 1 * s);
    }
  },

  dirt(ctx, x, y, s) {
    const T = 16 * s, U = G.DU, P = G.PAL;
    ctx.fillStyle = P.DIRT_DARK ? '#8B7355' : '#8B7355'; ctx.fillRect(x, y, T, T);
    const h1 = U.hash(x, y, 90);
    ctx.fillStyle = P.DIRT_DARK; U.px(ctx, x + U.R(h1 * 6 + 1), y + U.R(U.hash(x, y, 91) * 6 + 1), 4 * s, 3 * s);
    ctx.fillStyle = '#A0826D'; U.px(ctx, x + U.R(U.hash(x, y, 94) * 8 + 4), y + U.R(U.hash(x, y, 95) * 6 + 6), 3 * s, 2 * s);
    ctx.fillStyle = P.PEBBLE;
    for (let i = 0; i < 5; i++) {
      const ph = U.hash(x, y, 100 + i);
      U.px(ctx, x + U.R(ph * 12 + 2) * s, y + U.R(U.hash(x, y, 110 + i) * 12 + 2) * s, Math.max(1, U.R(ph * 2)) * s, 1 * s);
    }
  },

  house(ctx, x, y, s) {
    const U = G.DU, P = G.PAL;
    // Wall
    U.oR(ctx, x, y + 6 * s, 16 * s, 10 * s, '#FFE4B5', P.OL);
    // Plank lines
    ctx.fillStyle = '#E8D4A0';
    for (let row = 0; row < 3; row++) { U.px(ctx, x, y + (8 + row * 3) * s, 16 * s, 1 * s); }
    // Plank highlight
    ctx.fillStyle = '#FFF0D0';
    for (let row = 0; row < 3; row++) { U.px(ctx, x, y + (8 + row * 3) * s, 16 * s, 1 * s); }
    // Roof
    ctx.fillStyle = P.OL;
    ctx.beginPath(); ctx.moveTo(x - 1, y + 7 * s); ctx.lineTo(x + 8 * s, y - 1); ctx.lineTo(x + 17 * s, y + 7 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8B0000';
    ctx.beginPath(); ctx.moveTo(x, y + 6 * s); ctx.lineTo(x + 8 * s, y); ctx.lineTo(x + 16 * s, y + 6 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6B0000'; U.px(ctx, x + 3 * s, y + 2 * s, 10 * s, 1 * s); U.px(ctx, x + 1 * s, y + 4 * s, 14 * s, 1 * s);
    ctx.fillStyle = '#AB2020'; U.px(ctx, x + 4 * s, y + 1 * s, 8 * s, 1 * s);
    // Door
    U.oR(ctx, x + 6 * s, y + 9 * s, 4 * s, 7 * s, P.BROWN1, P.OL);
    U.oR(ctx, x + 7 * s, y + 11 * s, 2 * s, 3 * s, P.TRUNK_DARK, null);
    ctx.fillStyle = P.GOLD2; U.px(ctx, x + 9 * s, y + 12 * s, 1 * s, 1 * s);
    ctx.fillStyle = '#FFF8DC'; U.px(ctx, x + 9 * s, y + 12 * s, 1 * s, 1 * s);
    // Windows
    const _hw = (wx, wy) => {
      U.oR(ctx, x + wx * s, y + wy * s, 3 * s, 3 * s, P.WIN_FRAME, P.OL);
      ctx.fillStyle = P.WIN_GLASS; ctx.fillRect(x + (wx + 0.5) * s, y + (wy + 0.5) * s, 2 * s, 2 * s);
      ctx.fillStyle = P.WIN_FRAME; U.px(ctx, x + (wx + 1) * s, y + wy * s, 1 * s, 3 * s); U.px(ctx, x + wx * s, y + (wy + 1) * s, 3 * s, 1 * s);
      ctx.fillStyle = 'rgba(255,228,160,0.2)'; ctx.fillRect(x + (wx + 0.5) * s, y + (wy + 0.5) * s, 2 * s, 2 * s);
    };
    _hw(2, 8); _hw(11, 8);
  },
};

// ============================================================
// LEVEL DEFINITIONS
// ============================================================
G.LEVELS = [
  {
    id: 1, name: '城市的尽头', nameEn: 'End of the City', theme: 'city', bgMusic: 'city',
    desc: '被偷狗贼遗落在街角的小狗，闻到了家的方向...',
    failComment: '又一次，那双大手抓住了它。它只是想回家啊。',
    successComment: '聪明的{dogName}绕过了坏人，家的方向越来越近了！',
    dogPath: [
      { x: 2, y: 8, action: 'walk', speed: 1 }, { x: 6, y: 8, action: 'sniff', speed: 0.8 },
      { x: 10, y: 8, action: 'walk', speed: 1 }, { x: 14, y: 8, action: 'walk', speed: 1 },
      { x: 18, y: 8, action: 'walk', speed: 1 }, { x: 22, y: 8, action: 'walk', speed: 1 },
      { x: 25, y: 8, action: 'walk', speed: 1 },
    ],
    obstacles: [{ type: 'dog_catcher', x: 15, y: 7, id: 'catcher1', path: [{x:15,y:7},{x:15,y:9}], speed: 0.3 }],
    hazards: [],
    manipulable: [{ type: 'bone', x: 5, y: 6, id: 'bone1', effect: { target: 'catcher1', action: 'distract', radius: 3 } }],
    failTrigger: { type: 'caught_by', target: 'catcher1', atNode: 3 },
    successCondition: 'dog_reaches_end',
    tiles: ['BBBBBBBBBBBBBBBBBBBB','BBBBBBBBBBBBBBBBBBBB','SSSSSSSSSSSSSSSSSSSS','SSSSSSSSSSSSSSSSSSSS','RRRRRRRRRRRRRRRRRRRR','RRRRRRRRRRRRRRRRRRRR','CCCCCCCCCCCCCCCCCCCC','CCCCCCCCCCCCCCCCCCCC','CCGGGGGGGGGGGGGGGGCC','GGGGGGGGGGGGGGGGGGGG','GGFFGGGGFFGGFFGGGGGG','GGFFGGGGFFGGFFGGGGGG'],
  },
  {
    id: 2, name: '公园深处的诱惑', nameEn: 'Temptation in the Park', theme: 'park', bgMusic: 'park',
    desc: '穿过城市公园，但地上有诱人却危险的食物...',
    failComment: '可怜的小狗，它不知道那会毒死它，它只知道这吃起来甜甜的。',
    successComment: '{dogName}学会了避开危险的食物，真好！',
    dogPath: [
      { x: 2, y: 8, action: 'walk', speed: 1 }, { x: 5, y: 8, action: 'sniff', speed: 0.8 },
      { x: 8, y: 7, action: 'walk', speed: 1 }, { x: 12, y: 7, action: 'walk', speed: 0.6 },
      { x: 14, y: 7, action: 'walk', speed: 0.4 }, { x: 18, y: 7, action: 'walk', speed: 1 },
      { x: 22, y: 8, action: 'sniff', speed: 0.8 }, { x: 25, y: 8, action: 'walk', speed: 1 },
    ],
    obstacles: [{ type: 'chocolate', x: 13, y: 8, id: 'choc1', lethal: true }, { type: 'grapes', x: 20, y: 8, id: 'grape1', lethal: true }],
    hazards: [],
    manipulable: [{ type: 'toy_ball', x: 4, y: 5, id: 'ball1', effect: { target: 'choc1', action: 'replace', radius: 2 } }, { type: 'food_bowl', x: 18, y: 5, id: 'bowl1', effect: { target: 'grape1', action: 'replace', radius: 2 } }],
    failTrigger: { type: 'eat_hazard', target: 'choc1', atNode: 4 },
    successCondition: 'dog_reaches_end',
    tiles: ['TTGGGGTTGGGGTTGGGGTT','GGFGGFGGFGGFGGFFGGG','GGGGGGGGGGGGGGGGGGGG','GGFFGGGGFFGGGGFFGGGG','GGGGGGGGGGGGGGGGGGGG','GGGGTTGGGGGGTTGGGGGG','GGGGGGGGGGGGGGGGGGGG','GGGGGGGGGGGGGGGGGGGG','GGFFGGGGFFGGGGFFGGGG','GGGGGGGGGGGGGGGGGGGG','GGGGTTGGGGTTGGGGTTGG','GGGGGGGGGGGGGGGGGGGG'],
  },
  {
    id: 3, name: '森林小径的危机', nameEn: 'Dangers of the Forest Path', theme: 'forest', bgMusic: 'forest',
    desc: '穿过茂密的森林，路上有陷阱和飞驰的汽车...',
    failComment: '森林里藏着太多危险，小狗还不知道这个世界的残酷。',
    successComment: '{dogName}灵巧地避开了所有危险，真是个聪明的小家伙！',
    dogPath: [
      { x: 2, y: 8, action: 'walk', speed: 1 }, { x: 6, y: 8, action: 'sniff', speed: 0.8 },
      { x: 9, y: 7, action: 'walk', speed: 0.7 }, { x: 12, y: 7, action: 'walk', speed: 0.5 },
      { x: 15, y: 7, action: 'walk', speed: 1 }, { x: 17, y: 6, action: 'walk', speed: 0.6 },
      { x: 20, y: 6, action: 'walk', speed: 1 }, { x: 24, y: 8, action: 'walk', speed: 1 },
      { x: 27, y: 8, action: 'walk', speed: 1 },
    ],
    obstacles: [{ type: 'trap', x: 12, y: 7, id: 'trap1' }, { type: 'car', x: 17, y: 4, id: 'car1', path: [{x:17,y:4},{x:25,y:4}], speed: 3 }],
    hazards: [],
    manipulable: [{ type: 'cardboard_box', x: 8, y: 5, id: 'box1', effect: { target: 'trap1', action: 'block', radius: 3 } }, { type: 'sign_post', x: 15, y: 3, id: 'sign1', effect: { target: 'car1', action: 'slow', radius: 4 } }],
    failTrigger: { type: 'enter_trap', target: 'trap1', atNode: 3 },
    successCondition: 'dog_reaches_end',
    tiles: ['TTTTTTTTTTTTTTTTTTTT','TTGGGGTTGGGGTTGGGGT','GGGGGGGGGGGGGGGGGGGG','GGGGGRRRRRRRRGGGGGGG','GGGGGRRRRRRRRGGGGGGG','GGGGGGGGGGGGGGGGGGGG','GFFGGGGGFFGGGGGFFGGG','GGGGGGGGGGGGGGGGGGGG','DDDDDDDDDDDDDDDDDDD','DDDDGGDDDDDDGGDDDDD','DDDDGGDDDDDDGGDDDDD','DDDDDDDDDDDDDDDDDDD'],
  },
  {
    id: 4, name: '村庄里的奇遇', nameEn: 'Strange Encounters in the Village', theme: 'village', bgMusic: 'village',
    desc: '进入村庄，遇到了不友善的人，但也有神奇的传送门...',
    failComment: '被驱赶的小狗委屈地缩在角落，它只是想找个回家的路。',
    successComment: '{dogName}找到了穿越村庄的捷径，越来越近了！',
    dogPath: [
      { x: 2, y: 8, action: 'walk', speed: 1 }, { x: 5, y: 8, action: 'sniff', speed: 0.8 },
      { x: 8, y: 7, action: 'walk', speed: 0.8 }, { x: 11, y: 7, action: 'walk', speed: 0.5 },
      { x: 14, y: 7, action: 'walk', speed: 1 }, { x: 16, y: 6, action: 'walk', speed: 0.6 },
      { x: 19, y: 6, action: 'walk', speed: 1 }, { x: 22, y: 7, action: 'walk', speed: 1 },
      { x: 25, y: 8, action: 'walk', speed: 1 },
    ],
    obstacles: [{ type: 'angry_person', x: 11, y: 6, id: 'person1', path: [{x:11,y:6},{x:13,y:8}], speed: 0.5 }, { type: 'bounce_pad', x: 16, y: 8, id: 'bounce1' }, { type: 'vortex', x: 22, y: 7, id: 'vortex1', teleportTo: { x: 25, y: 8 } }],
    hazards: [],
    manipulable: [{ type: 'food_bowl', x: 6, y: 5, id: 'bowl1', effect: { target: 'person1', action: 'distract', radius: 3 } }, { type: 'cardboard_box', x: 15, y: 4, id: 'box1', effect: { target: 'bounce1', action: 'cover', radius: 2 } }],
    failTrigger: { type: 'chased_by', target: 'person1', atNode: 3 },
    successCondition: 'dog_reaches_end',
    tiles: ['HHFFHHFFHHGGGGHHFFHH','GGGGGGGGGGGGGGGGGGGG','GGTTGGGGTTGGGGTTGGGG','GFFGGGGFFGGGGFFGGGGG','GGGGFFGGGGFFGGGGFFGG','GGFFGGGGFFGGGGFFGGGG','GGGGGGFFGGGGFFGGGGGG','RRRRRRRRRRRRRRRRRRRR','CCCCCCCCCCCCCCCCCCCC','CCCCCCCCCCCCCCCCCCCC','FFGGFFGGFFGGFFGGFFGG','FFGGFFGGFFGGFFGGFFGG'],
  },
  {
    id: 5, name: '回家的最后一段路', nameEn: 'The Final Stretch Home', theme: 'home', bgMusic: 'home',
    desc: '家就在前方，但最后一关有所有的危险...',
    failComment: '明明已经能看到家了...再试一次吧，为了{dogName}。',
    successComment: '{dogName}终于回家了！那个温暖的小窝一直在等着它。',
    dogPath: [
      { x: 2, y: 8, action: 'walk', speed: 1 }, { x: 5, y: 8, action: 'sniff', speed: 0.9 },
      { x: 8, y: 7, action: 'walk', speed: 1 }, { x: 10, y: 7, action: 'walk', speed: 0.5 },
      { x: 13, y: 7, action: 'walk', speed: 1 }, { x: 15, y: 6, action: 'walk', speed: 0.7 },
      { x: 17, y: 6, action: 'walk', speed: 1 }, { x: 19, y: 7, action: 'walk', speed: 0.6 },
      { x: 22, y: 7, action: 'walk', speed: 1 }, { x: 24, y: 8, action: 'walk', speed: 0.8 },
      { x: 27, y: 8, action: 'walk', speed: 1 },
    ],
    obstacles: [{ type: 'dog_catcher', x: 10, y: 6, id: 'catcher2', path: [{x:10,y:6},{x:12,y:8}], speed: 0.4 }, { type: 'chocolate', x: 15, y: 7, id: 'choc2', lethal: true }, { type: 'trap', x: 19, y: 7, id: 'trap2' }, { type: 'car', x: 24, y: 3, id: 'car2', path: [{x:20,y:3},{x:28,y:3}], speed: 2.5 }],
    hazards: [{ type: 'grapes', x: 15, y: 5, id: 'grape2', lethal: true }],
    manipulable: [{ type: 'bone', x: 4, y: 5, id: 'bone2', effect: { target: 'catcher2', action: 'distract', radius: 3 } }, { type: 'toy_ball', x: 12, y: 4, id: 'ball2', effect: { target: 'choc2', action: 'replace', radius: 2 } }, { type: 'food_bowl', x: 14, y: 3, id: 'bowl2', effect: { target: 'grape2', action: 'replace', radius: 3 } }, { type: 'cardboard_box', x: 16, y: 4, id: 'box2', effect: { target: 'trap2', action: 'block', radius: 2 } }, { type: 'sign_post', x: 22, y: 2, id: 'sign2', effect: { target: 'car2', action: 'slow', radius: 4 } }],
    failTrigger: { type: 'caught_by', target: 'catcher2', atNode: 3 },
    successCondition: 'dog_reaches_end',
    tiles: ['HHGGHHHHGGHHHHGGGGHH','GGGGGGGGGGGGGGGGGGGG','GFFGGRGFFGGRGFFGGGGG','GGGGRRRRRRRRRRGGGGGG','GGGGRRRRRRRRRRGGGGGG','GFFGGGGFFGGGGFFGGGGG','GGGGGGGGGGGGGGGGGGGG','GGGGGGGGGGGGGGGGGGGG','CCCCCCCCCCCCCCCCCCCC','CCGGCCCCCCCCCCCCGGCC','FFGGFFGGFFGGFFGGFFGG','FFGGFFGGFFGGFFGGFFGG'],
  },
];

// ============================================================
// FAIL COMMENTARY
// ============================================================
G.FAIL_COMMENTS = {
  caught_by: { default: '那双无情的手又抓住了它。它只是想回家啊。', dog_catcher: '偷狗贼的网又一次落下。别让{dogName}再经历一次了。' },
  eat_hazard: { chocolate: ['可怜的小狗，它不知道那会毒死它，它只知道这吃起来甜甜的。','巧克力对狗狗来说是甜蜜的毒药...如果有人能帮它移开就好了。','它开心地吃了那块巧克力，然后...肚子好痛。'], grapes: ['几颗小小的葡萄，对小狗来说却是致命的。','它以为是好吃的果子，却不知道这会伤害它的肾。'] },
  enter_trap: { default: ['笼子关上的那一刻，小狗的眼里满是恐惧。','诱饵太诱人了，但笼子是冰冷的。'] },
  hit_by_car: { default: ['马路上的车太快了，小狗根本来不及躲闪。','如果能提醒它一下，也许就不会...'] },
  chased_by: { default: ['被驱赶的小狗委屈地缩在角落，它只是想找个回家的路。','"去去去！"那个人挥手驱赶着，小狗夹着尾巴跑开了。'] },
  bounced: { default: ['弹跳装置把小狗弹到了错误的方向，它越来越远了。','蹦！小狗被弹回了起点，一脸茫然。'] },
  teleported_wrong: { default: ['传送门把小狗送到了更远的地方...这下更难回家了。','旋转的漩涡把一切打乱了。'] },
  general: ['再试一次吧，{dogName}还在等着回家。','别放弃，改变一些小东西就能改变命运。','时间倒流，这一次一定能帮到它。','小狗还在等，等一个帮它回家的人。'],
};

G.SUCCESS_COMMENTS = [
  '{dogName}做到了！每一步都离温暖的家更近一些。',
  '真棒！{dogName}摇着尾巴继续前进。',
  '聪明的小狗！你帮它改变了命运。',
  '这一关过去了，但回家的路还有很远...',
  '{dogName}感激地看了你一眼，然后继续闻着气味前进。',
];

G.TITLE_ANIMATION = {
  stars: [],
  init() { this.stars = []; for (let i = 0; i < 30; i++) { this.stars.push({ x: Math.random() * 480, y: Math.random() * 270, size: Math.random() * 2 + 0.5, speed: Math.random() * 0.3 + 0.1, twinkle: Math.random() * Math.PI * 2 }); } },
};
