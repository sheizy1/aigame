window.G = window.G || {};
var G = window.G;

// ============================================================
// CANVAS & RENDERING ENGINE
// ============================================================
G.Engine = {
  canvas: null,
  ctx: null,
  W: 480,
  H: 270,
  frame: 0,
  lastTime: 0,
  dt: 0,
  // computed each resize
  scale: 1,
  offsetX: 0,
  offsetY: 0,

  init() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this._resize();
    window.addEventListener('resize', () => this._resize());
  },

  _resize() {
    // Canvas fills the entire window
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    this.canvas.width = winW;
    this.canvas.height = winH;
    this.canvas.style.width = winW + 'px';
    this.canvas.style.height = winH + 'px';

    // Compute scale to fit 480x270 game area into window, centered
    const scaleX = winW / this.W;
    const scaleY = winH / this.H;
    this.scale = Math.min(scaleX, scaleY);
    this.offsetX = (winW - this.W * this.scale) / 2;
    this.offsetY = (winH - this.H * this.scale) / 2;
  },

  clear() {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  },

  // Call before all game drawing
  beginDraw() {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.translate(this.offsetX, this.offsetY);
    this.ctx.scale(this.scale, this.scale);
  },

  getCtx() { return this.ctx; },

  // Convert client (screen) coords to logical (480x270) coords
  screenToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    return {
      x: (cssX - this.offsetX) / this.scale,
      y: (cssY - this.offsetY) / this.scale,
    };
  },

  drawText(text, x, y, options) {
    const opts = options || {};
    const ctx = this.ctx;
    const size = opts.size || 8;
    ctx.save();
    ctx.font = 'bold ' + size + 'px "Microsoft YaHei","PingFang SC","Noto Sans SC",Arial,sans-serif';
    ctx.fillStyle = opts.color || '#FFFFFF';
    ctx.textAlign = opts.align || 'left';
    ctx.textBaseline = opts.baseline || 'top';
    if (opts.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowOffsetX = 1; ctx.shadowOffsetY = 1; ctx.shadowBlur = 0;
    }
    if (opts.outline) {
      ctx.strokeStyle = opts.outlineColor || '#000';
      ctx.lineWidth = 2;
      ctx.strokeText(text, x, y);
    }
    ctx.fillText(text, x, y);
    ctx.restore();
  },

  drawTextWrap(text, x, y, maxWidth, options) {
    const opts = options || {};
    const size = opts.size || 8;
    let line = '', lineY = y;
    for (let i = 0; i < text.length; i++) {
      const test = line + text[i];
      this.ctx.save();
      this.ctx.font = 'bold ' + size + 'px "Microsoft YaHei","PingFang SC","Noto Sans SC",Arial,sans-serif';
      const w = this.ctx.measureText(test).width;
      this.ctx.restore();
      if (w > maxWidth && line.length > 0) {
        this.drawText(line, x, lineY, opts);
        line = text[i]; lineY += size + 3;
      } else { line = test; }
    }
    this.drawText(line, x, lineY, opts);
    return lineY + size + 3;
  },

  drawRect(x, y, w, h, fill, border) {
    const ctx = this.ctx;
    ctx.save();
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h); }
    ctx.restore();
  },

  drawButton(text, x, y, w, h, options) {
    const hover = (options || {}).hover;
    this.drawRect(x, y, w, h, hover ? '#444' : '#333', hover ? '#FFD700' : '#888');
    this.drawText(text, x + w/2, y + h/2 - 5, {
      size: 8, color: hover ? '#FFD700' : '#FFF', align: 'center', baseline: 'middle'
    });
  },
};

// ============================================================
// VISUAL EFFECTS
// ============================================================
G.Effects = {
  vhsFilter(ctx, intensity) {
    const W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    ctx.save();
    ctx.globalAlpha = 0.06 * intensity; ctx.fillStyle = '#000';
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);
    ctx.globalAlpha = 0.03 * intensity; ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = '#FF0000'; ctx.fillRect(1, 0, W, H);
    ctx.fillStyle = '#0000FF'; ctx.fillRect(-1, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.02 * intensity;
    for (let i = 0; i < 40 * intensity; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#FFF' : '#000';
      ctx.fillRect(Math.random()*W, Math.random()*H, Math.random()*2+1, 1);
    }
    if (Math.random() < 0.02 * intensity) {
      ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFF'; ctx.fillRect(0, Math.random()*H, W, 2);
    }
    ctx.globalAlpha = 1;
    if (intensity > 0.5) { ctx.globalAlpha = 0.6; ctx.font = '7px monospace'; ctx.fillStyle = '#F00'; ctx.fillText('REC', W-40, 10); }
    ctx.globalAlpha = 1;
    var grad = ctx.createRadialGradient(W/2, H/2, W*0.3, W/2, H/2, W*0.7);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },

  drawRewind(ctx, progress) {
    var W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    ctx.save();
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#000088'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.5;
    for (var i = 0; i < 15; i++) {
      var y = (i*18+frame*4)%H;
      ctx.fillStyle = 'rgba(100,100,255,0.3)'; ctx.fillRect(Math.sin(frame*0.5+i)*8, y, W, 2+Math.random()*3);
    }
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#FFF';
    var cx = W/2, cy = H/2, pulse = Math.sin(frame*0.3)*3;
    ctx.beginPath(); ctx.moveTo(cx+pulse,cy); ctx.lineTo(cx-12+pulse,cy-10); ctx.lineTo(cx-12+pulse,cy+10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx-12+pulse,cy); ctx.lineTo(cx-24+pulse,cy-10); ctx.lineTo(cx-24+pulse,cy+10); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.6+Math.sin(frame*0.2)*0.3;
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('<< REWIND', W/2, H/2+25);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(W*0.2, H-18, W*0.6, 5);
    ctx.fillStyle = '#4488FF'; ctx.fillRect(W*0.2, H-18, W*0.6*progress, 5);
    ctx.restore();
  },

  drawTransition(ctx, type, progress) {
    var W = G.Engine.W, H = G.Engine.H;
    ctx.save();
    if (type === 'fade_in') { ctx.globalAlpha = 1-progress; ctx.fillStyle = '#000'; ctx.fillRect(0,0,W,H); }
    ctx.restore();
  },

  particles: [],
  addParticle(x,y,type,count) {
    for (var i=0;i<(count||1);i++) this.particles.push({x,y,type,vx:(Math.random()-0.5)*2,vy:(Math.random()-0.5)*2-1,life:1,decay:0.02+Math.random()*0.02,size:Math.random()*3+1});
  },
  updateParticles() {
    for (var i=this.particles.length-1;i>=0;i--) {
      var p=this.particles[i]; p.x+=p.vx; p.y+=p.vy; p.vy+=0.02; p.life-=p.decay;
      if(p.life<=0) this.particles.splice(i,1);
    }
  },
  drawParticles(ctx) {
    for (var i=0;i<this.particles.length;i++) {
      var p=this.particles[i]; ctx.save(); ctx.globalAlpha=p.life;
      ctx.fillStyle=p.type==='sparkle'?'#FFD700':p.type==='heart'?'#FF69B4':'#FFF';
      ctx.fillRect(p.x,p.y,p.size,p.size); ctx.restore();
    }
  },

  drawFailEffect(ctx, type) {
    var W=G.Engine.W, H=G.Engine.H;
    ctx.save(); ctx.globalAlpha=0.3; ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
    if(G.Engine.frame%30<5){ctx.globalAlpha=0.12;ctx.fillStyle='#F00';ctx.fillRect(0,0,W,H);}
    ctx.globalAlpha=0.85;
    ctx.font='bold 11px "Microsoft YaHei",sans-serif'; ctx.fillStyle='#FF4444'; ctx.textAlign='center';
    var t={caught_by:'被抓到了...',eat_hazard:'它吃了不该吃的东西...',enter_trap:'困在了笼子里...',hit_by_car:'车太快了...',chased_by:'被赶走了...'};
    ctx.fillText(t[type]||'失败了...',W/2,H/2-10); ctx.restore();
  },

  drawCelebration(ctx, progress) {
    var W=G.Engine.W, H=G.Engine.H;
    if(Math.random()<0.3) this.addParticle(Math.random()*W,Math.random()*H*0.5,'sparkle',1);
    ctx.save(); ctx.globalAlpha=0.1*Math.sin(progress*Math.PI);
    var grad=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.5);
    grad.addColorStop(0,'#FFD700');grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.restore();
  },

  drawHomeEffect(ctx, progress) {
    var W=G.Engine.W,H=G.Engine.H;
    ctx.save();ctx.globalAlpha=0.2*progress;
    var grad=ctx.createRadialGradient(W/2,H*0.6,0,W/2,H*0.6,W*0.4);
    grad.addColorStop(0,'#FFE4B5');grad.addColorStop(0.5,'#FFD700');grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.restore();
  },
};

// ============================================================
// INPUT - Fixed mouse coordinate mapping
// ============================================================
G.Input = {
  mouseX: 0, mouseY: 0, mouseDown: false, mouseClicked: false,
  keys: {}, keyJustPressed: {},
  dragging: null, dragOffsetX: 0, dragOffsetY: 0,

  init() {
    var canvas = G.Engine.canvas;
    var self = this;

    function toLogical(clientX, clientY) {
      var pos = G.Engine.screenToLogical(clientX, clientY);
      self.mouseX = pos.x;
      self.mouseY = pos.y;
    }

    canvas.addEventListener('mousemove', function(e) { toLogical(e.clientX, e.clientY); });
    canvas.addEventListener('mousedown', function(e) { toLogical(e.clientX, e.clientY); self.mouseDown = true; self.mouseClicked = true; });
    canvas.addEventListener('mouseup', function() { self.mouseDown = false; self.dragging = null; });
    canvas.addEventListener('touchstart', function(e) {
      e.preventDefault(); var t = e.touches[0]; toLogical(t.clientX, t.clientY);
      self.mouseDown = true; self.mouseClicked = true;
    }, {passive: false});
    canvas.addEventListener('touchmove', function(e) {
      e.preventDefault(); var t = e.touches[0]; toLogical(t.clientX, t.clientY);
    }, {passive: false});
    canvas.addEventListener('touchend', function() { self.mouseDown = false; self.dragging = null; });
    document.addEventListener('keydown', function(e) { if(!self.keys[e.key]) self.keyJustPressed[e.key]=true; self.keys[e.key]=true; });
    document.addEventListener('keyup', function(e) { self.keys[e.key]=false; });
  },
  consumeClick: function() { this.mouseClicked = false; },
  consumeKey: function(key) { if(this.keyJustPressed[key]){this.keyJustPressed[key]=false;return true;}return false; },
  endFrame: function() { this.mouseClicked = false; this.keyJustPressed = {}; },
  isHover: function(x,y,w,h) { return this.mouseX>=x && this.mouseX<=x+w && this.mouseY>=y && this.mouseY<=y+h; },
};

// ============================================================
// AUDIO
// ============================================================
G.Audio = {
  ctx:null, enabled:true,
  init: function() { try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){this.enabled=false;} },
  play: function(f,d,t,v) {
    if(!this.enabled||!this.ctx)return;
    try{var o=this.ctx.createOscillator(),g=this.ctx.createGain();o.connect(g);g.connect(this.ctx.destination);o.type=t||'square';o.frequency.value=f;g.gain.value=v||0.05;o.start();g.gain.exponentialRampToValueAtTime(0.001,this.ctx.currentTime+(d||0.1));o.stop(this.ctx.currentTime+(d||0.1));}catch(e){}
  },
  click: function() { this.play(800,0.05); },
  success: function() { this.play(523,0.15);var s=this;setTimeout(function(){s.play(659,0.15);},150);setTimeout(function(){s.play(784,0.2);},300); },
  fail: function() { this.play(400,0.2);var s=this;setTimeout(function(){s.play(300,0.3);},200); },
  pickup: function() { this.play(600,0.08,'sine'); },
  drop: function() { this.play(300,0.1); },
};

// ============================================================
// SCREEN SHAKE
// ============================================================
G.ScreenShake = {
  intensity:0, offsetX:0, offsetY:0,
  shake: function(i) { this.intensity = i; },
  update: function() {
    if(this.intensity>0){this.offsetX=(Math.random()-0.5)*this.intensity*2;this.offsetY=(Math.random()-0.5)*this.intensity*2;this.intensity*=0.9;if(this.intensity<0.1)this.intensity=0;}
    else{this.offsetX=0;this.offsetY=0;}
  },
};
