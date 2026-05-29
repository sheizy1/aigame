window.G = window.G || {};
var G = window.G;

// ============================================================
// SIMULATION ENGINE
// ============================================================
G.Simulation = {
  entities: [],
  dog: null,
  time: 0,
  running: false,
  result: null,
  speed: 1,
  slowMo: false,

  reset(level, manipulableState) {
    this.entities = [];
    this.time = 0;
    this.running = false;
    this.result = null;
    this.slowMo = false;

    this.dog = {
      type: 'dog',
      x: level.dogPath[0].x * 16,
      y: level.dogPath[0].y * 16,
      pathNode: 0,
      path: level.dogPath,
      action: level.dogPath[0].action,
      direction: 1,
      alive: true,
      caught: false,
      speed: 1,
      bounces: 0,
    };

    for (const obs of level.obstacles) {
      this.entities.push({
        type: obs.type, x: obs.x * 16, y: obs.y * 16, id: obs.id,
        path: obs.path || null, pathNode: 0, speed: obs.speed || 0.5,
        active: true, distracted: false, distractedBy: null,
        blocked: false, slowed: false, covered: false,
        lethal: obs.lethal || false, teleportTo: obs.teleportTo || null,
      });
    }

    if (level.hazards) {
      for (const haz of level.hazards) {
        this.entities.push({
          type: haz.type, x: haz.x * 16, y: haz.y * 16, id: haz.id,
          active: true, blocked: false, covered: false, replaced: false,
          lethal: haz.lethal || false,
        });
      }
    }

    if (manipulableState) {
      for (const obj of manipulableState) {
        this.entities.push({
          type: obj.type, x: obj.x * 16, y: obj.y * 16, id: obj.id,
          effect: obj.effect, isManipulable: false, placed: true, active: true,
        });
      }
      this._applyEffects(manipulableState);
    }
  },

  _applyEffects(manipulableState) {
    if (!manipulableState) return;
    for (const obj of manipulableState) {
      if (!obj.effect) continue;
      const target = this.entities.find(e => e.id === obj.effect.target);
      if (!target) continue;
      const dx = Math.abs(obj.x - target.x / 16);
      const dy = Math.abs(obj.y - target.y / 16);
      if (Math.sqrt(dx*dx + dy*dy) <= obj.effect.radius) {
        switch (obj.effect.action) {
          case 'distract': target.distracted = true; target.distractedBy = obj.id; break;
          case 'block': target.blocked = true; break;
          case 'slow': target.slowed = true; target.speed *= 0.2; break;
          case 'cover': target.covered = true; break;
          case 'replace': target.replaced = true; target.active = false; break;
        }
      }
    }
  },

  step(dt) {
    if (!this.running || this.result) return;
    const eDt = this.slowMo ? dt * 0.3 : dt;
    this.time += eDt * this.speed;

    // Move dog
    if (this.dog.alive && !this.dog.caught) {
      const node = this.dog.path[this.dog.pathNode];
      const nextNode = this.dog.path[this.dog.pathNode + 1];
      if (nextNode) {
        const tx = nextNode.x * 16, ty = nextNode.y * 16;
        const dx = tx - this.dog.x, dy = ty - this.dog.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const spd = (node.speed || 1) * this.dog.speed * 40 * eDt;
        if (dist < spd || dist < 0.01) {
          this.dog.x = tx; this.dog.y = ty;
          this.dog.pathNode++;
          this.dog.action = nextNode.action || 'walk';
          this.dog.direction = dx >= 0 ? 1 : -1;
        } else {
          this.dog.x += (dx/dist) * spd;
          this.dog.y += (dy/dist) * spd;
          this.dog.direction = dx >= 0 ? 1 : -1;
        }
      } else {
        this.result = 'success';
        this.running = false;
        return;
      }
      this._checkDogCollisions();
    }

    // Move entities
    for (const ent of this.entities) {
      if (!ent.active || ent.distracted) continue;
      if (ent.path && ent.path.length > 1) {
        const nextNode = ent.path[(ent.pathNode + 1) % ent.path.length];
        const tx = nextNode.x * 16, ty = nextNode.y * 16;
        const dx = tx - ent.x, dy = ty - ent.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const spd = (ent.speed || 0.5) * 40 * eDt;
        if (dist < spd || dist < 0.01) {
          ent.x = tx; ent.y = ty;
          ent.pathNode = (ent.pathNode + 1) % ent.path.length;
        } else {
          ent.x += (dx/dist) * spd;
          ent.y += (dy/dist) * spd;
        }
      }
      if (ent.distracted && ent.distractedBy) {
        const d = this.entities.find(e => e.id === ent.distractedBy);
        if (d) {
          const dx = d.x - ent.x, dy = d.y - ent.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist > 8 && dist > 0.01) {
            ent.x += (dx/dist) * 20 * eDt;
            ent.y += (dy/dist) * 20 * eDt;
          }
        }
      }
    }
  },

  _checkDogCollisions() {
    const dRect = { x: this.dog.x - 6, y: this.dog.y - 10, w: 12, h: 12 };
    for (const ent of this.entities) {
      if (!ent.active) continue;
      const eRect = { x: ent.x - 8, y: ent.y - 8, w: 16, h: 16 };
      if (dRect.x < eRect.x + eRect.w && dRect.x + dRect.w > eRect.x &&
          dRect.y < eRect.y + eRect.h && dRect.y + dRect.h > eRect.y) {
        if (ent.blocked || ent.covered) continue;
        switch (ent.type) {
          case 'dog_catcher':
            if (!ent.distracted) { this.dog.caught = true; this.result = {type:'caught_by',target:ent.id}; this.running = false; }
            break;
          case 'chocolate':
            if (!ent.replaced && ent.lethal) { this.dog.alive = false; this.result = {type:'eat_hazard',target:ent.id,hazardType:'chocolate'}; this.running = false; }
            break;
          case 'grapes':
            if (!ent.replaced && ent.lethal) { this.dog.alive = false; this.result = {type:'eat_hazard',target:ent.id,hazardType:'grapes'}; this.running = false; }
            break;
          case 'trap':
            if (!ent.blocked) { this.dog.caught = true; this.result = {type:'enter_trap',target:ent.id}; this.running = false; }
            break;
          case 'car':
            this.dog.alive = false; this.result = {type:'hit_by_car',target:ent.id}; this.running = false;
            break;
          case 'angry_person':
            if (!ent.distracted) { this.dog.caught = true; this.result = {type:'chased_by',target:ent.id}; this.running = false; }
            break;
          case 'bounce_pad':
            this.dog.pathNode = Math.max(0, this.dog.pathNode - 2);
            this.dog.x = this.dog.path[this.dog.pathNode].x * 16;
            this.dog.y = this.dog.path[this.dog.pathNode].y * 16;
            this.dog.bounces = (this.dog.bounces || 0) + 1;
            G.ScreenShake.shake(5);
            if (this.dog.bounces >= 3) { this.result = {type:'bounced',target:ent.id}; this.running = false; }
            break;
          case 'vortex':
            if (ent.teleportTo) {
              this.dog.x = ent.teleportTo.x * 16;
              this.dog.y = ent.teleportTo.y * 16;
              let closest = 0, closestD = Infinity;
              for (let i = 0; i < this.dog.path.length; i++) {
                const d = Math.abs(this.dog.path[i].x - ent.teleportTo.x) + Math.abs(this.dog.path[i].y - ent.teleportTo.y);
                if (d < closestD) { closestD = d; closest = i; }
              }
              this.dog.pathNode = closest;
            }
            break;
        }
      }
    }
  },
};

// ============================================================
// MAIN GAME
// ============================================================
G.Game = {
  state: 'title',
  stateTime: 0,
  transition: null,
  transitionProgress: 0,
  dogName: '小团子',
  currentLevel: 0,
  nameInput: '',
  nameCursorBlink: 0,
  storyCharIndex: 0,
  storyText: '',
  storyFull: '',
  simulationPhase: 'intro',
  simPhaseTime: 0,
  manipulableObjects: [],
  dragging: null,
  dragOffX: 0,
  dragOffY: 0,
  levelResult: null,
  failComment: '',
  retries: 0,

  init() {
    G.Engine.init();
    G.Input.init();
    G.Audio.init();
    G.TITLE_ANIMATION.init();
    G.SpriteGen.init();
    this.setState('title');
    this.loop();
  },

  setState(s) {
    this.state = s;
    this.stateTime = 0;
    this.transition = 'fade_in';
    this.transitionProgress = 0;
    if (s === 'name_dog') { this.nameInput = this.dogName; this.nameCursorBlink = 0; }
    if (s === 'opening') {
      this.storyCharIndex = 0;
      this.storyText = '';
      this.storyFull = '那是一个平常的下午，阳光温暖地洒在院子里。\n' +
        this.dogName + '正在草地上追蝴蝶，完全没有注意到\n' +
        '一双贪婪的眼睛正在暗处盯着它。\n\n' +
        '突然，一个袋子套住了它！它拼命挣扎，\n' +
        '但那双大手太有力了。它被塞进了一辆面包车，\n' +
        '带到了一个陌生的地方。\n\n' +
        '当它从恐惧中醒来时，周围全是陌生的气味。\n' +
        '但是...风中似乎飘来了家的味道...\n\n' +
        '[动画占位 - 可替换为开场动画]';
    }
    if (s === 'level') this.startLevel();
  },

  startLevel() {
    const level = G.LEVELS[this.currentLevel];
    this.simulationPhase = 'intro';
    this.simPhaseTime = 0;
    this.retries = 0;
    this.levelResult = null;
    this.failComment = '';
    this.manipulableObjects = level.manipulable.map(obj => ({
      ...obj, origX: obj.x, origY: obj.y,
      currentX: obj.x * 16, currentY: obj.y * 16,
    }));
    G.Simulation.reset(level);
  },

  loop() {
    const now = performance.now();
    G.Engine.dt = Math.min((now - G.Engine.lastTime) / 1000, 0.05);
    G.Engine.lastTime = now;
    G.Engine.frame++;
    this.update(G.Engine.dt);
    this.render();
    G.Input.endFrame();
    requestAnimationFrame(() => this.loop());
  },

  update(dt) {
    this.stateTime += dt;
    G.ScreenShake.update();
    G.Effects.updateParticles();
    if (this.transition) {
      this.transitionProgress += dt / 0.5;
      if (this.transitionProgress >= 1) { this.transition = null; this.transitionProgress = 0; }
    }
    switch (this.state) {
      case 'title': this.updateTitle(dt); break;
      case 'name_dog': this.updateNameDog(dt); break;
      case 'opening': this.updateOpening(dt); break;
      case 'level': this.updateLevel(dt); break;
      case 'ending': this.updateEnding(dt); break;
    }
  },

  // === TITLE ===
  updateTitle(dt) {
    if (G.Input.mouseClicked || G.Input.consumeKey('Enter') || G.Input.consumeKey(' ')) {
      G.Input.consumeClick();
      G.Audio.click();
      this.setState('name_dog');
    }
  },

  renderTitle() {
    const ctx = G.Engine.getCtx();
    const W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    ctx.fillStyle = '#1a0a2e';
    ctx.fillRect(0, 0, W, H);
    for (const star of G.TITLE_ANIMATION.stars) {
      ctx.fillStyle = `rgba(255,255,200,${0.3+Math.sin(frame*0.02+star.twinkle)*0.3})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
    // Moon
    ctx.fillStyle = '#FFE4B5';
    ctx.beginPath(); ctx.arc(W*0.8, 40, 20, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#1a0a2e';
    ctx.beginPath(); ctx.arc(W*0.8+8, 36, 18, 0, Math.PI*2); ctx.fill();
    // Ground
    ctx.fillStyle = '#2d5a1e';
    ctx.fillRect(0, H*0.7, W, H*0.3);
    ctx.fillStyle = '#3a7a28';
    ctx.fillRect(0, H*0.68, W, 4);
    // House
    ctx.fillStyle = '#1a0a2e';
    ctx.fillRect(W*0.6, H*0.45, 40, H*0.25);
    ctx.beginPath();
    ctx.moveTo(W*0.6-5, H*0.45);
    ctx.lineTo(W*0.6+20, H*0.3);
    ctx.lineTo(W*0.6+45, H*0.45);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(W*0.6+8, H*0.5, 8, 8);
    ctx.fillRect(W*0.6+24, H*0.5, 8, 8);
    // Dog
    const dogX = W*0.35 + Math.sin(frame*0.01)*10;
    G.SpriteGen.drawDog(ctx, dogX, H*0.65, null, frame, 'walk', 1, 1);
    // Title
    G.Engine.drawText('帕爪回家', W/2, 50, {size:20, color:'#FFD700', align:'center', shadow:true});
    G.Engine.drawText('Paws Home', W/2, 75, {size:9, color:'#AAC8FF', align:'center'});
    if (Math.sin(frame*0.05) > 0)
      G.Engine.drawText('点击任意处开始', W/2, H-30, {size:9, color:'#FFF', align:'center'});
  },

  // === NAME DOG ===
  updateNameDog(dt) {
    this.nameCursorBlink += dt;
    for (const key of Object.keys(G.Input.keyJustPressed)) {
      if (key === 'Backspace') this.nameInput = this.nameInput.slice(0,-1);
      else if (key === 'Enter' && this.nameInput.length > 0) { this.dogName = this.nameInput; G.Audio.click(); this.setState('opening'); }
      else if (key.length === 1 && this.nameInput.length < 8) this.nameInput += key;
    }
    if (G.Input.mouseClicked && G.Input.isHover(180, 200, 120, 24) && this.nameInput.length > 0) { this.dogName = this.nameInput; G.Audio.click(); this.setState('opening'); }
    if (G.Input.mouseClicked && G.Input.isHover(10, 200, 60, 24)) { G.Audio.click(); this.setState('title'); }
  },

  renderNameDog() {
    const ctx = G.Engine.getCtx();
    const W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, W, H);
    G.SpriteGen.drawDogSitting(ctx, W/2, 80, null, frame, 1, 2);
    G.Engine.drawText('给你的小狗取个名字吧', W/2, 110, {size:9, color:'#AAC8FF', align:'center'});
    ctx.fillStyle = '#2a2a4e'; ctx.fillRect(120, 130, 240, 28);
    ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 1; ctx.strokeRect(120, 130, 240, 28);
    const cursor = Math.sin(this.nameCursorBlink*5) > 0 ? '|' : '';
    G.Engine.drawText(this.nameInput + cursor, 130, 136, {size:12, color:'#FFF'});
    if (!this.nameInput.length) G.Engine.drawText('输入名字(最多8字)', 130, 138, {size:7, color:'#666'});
    G.Engine.drawButton('确认', 180, 200, 120, 24, {hover:G.Input.isHover(180,200,120,24)});
    G.Engine.drawButton('返回', 10, 200, 60, 24, {hover:G.Input.isHover(10,200,60,24)});
  },

  // === OPENING ===
  updateOpening(dt) {
    if (this.storyCharIndex < this.storyFull.length) {
      this.storyCharIndex += dt * 25;
      this.storyText = this.storyFull.substring(0, Math.floor(this.storyCharIndex));
    }
    if (G.Input.mouseClicked) {
      if (this.storyCharIndex < this.storyFull.length) {
        this.storyCharIndex = this.storyFull.length;
        this.storyText = this.storyFull;
      } else { G.Audio.click(); this.currentLevel = 0; this.setState('level'); }
      G.Input.consumeClick();
    }
  },

  renderOpening() {
    const ctx = G.Engine.getCtx();
    const W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    ctx.fillStyle = '#0a0a1e';
    ctx.fillRect(0, 0, W, H);
    const grad = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, W*0.5);
    grad.addColorStop(0, 'rgba(30,30,60,0.5)');
    grad.addColorStop(1, 'rgba(0,0,0,0.9)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = Math.min(1, this.stateTime*0.5);
    G.SpriteGen.drawDogLying(ctx, W/2, H*0.35, null, frame, 1, 1.5);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(20, H*0.5, W-40, H*0.4);
    ctx.strokeStyle = '#444'; ctx.strokeRect(20, H*0.5, W-40, H*0.4);
    const lines = this.storyText.split('\n');
    let ly = H*0.5 + 10;
    for (const line of lines) {
      G.Engine.drawText(line, 30, ly, {size:7, color:'#E8E8E8', shadow:true});
      ly += 12;
    }
    if (this.storyCharIndex >= this.storyFull.length && Math.sin(frame*0.05)>0)
      G.Engine.drawText('点击继续...', W/2, H-15, {size:7, color:'#888', align:'center'});
  },

  // === LEVEL ===
  updateLevel(dt) {
    this.simPhaseTime += dt;
    const level = G.LEVELS[this.currentLevel];
    switch (this.simulationPhase) {
      case 'intro':
        if (this.simPhaseTime > 2) {
          this.simulationPhase = 'failure_replay';
          this.simPhaseTime = 0;
          G.Simulation.reset(level, level.manipulable);
          G.Simulation.running = true;
        }
        break;
      case 'failure_replay':
        G.Simulation.step(dt);
        if (G.Simulation.result) {
          G.Simulation.slowMo = true;
          if (this.simPhaseTime > 3) {
            this.simulationPhase = 'rewind';
            this.simPhaseTime = 0;
            this.levelResult = G.Simulation.result;
          }
        }
        if (this.simPhaseTime > 15) {
          this.simulationPhase = 'rewind';
          this.simPhaseTime = 0;
          this.levelResult = G.Simulation.result || {type:'caught_by',target:'catcher1'};
        }
        break;
      case 'rewind':
        if (this.simPhaseTime > 2.5) {
          this.simulationPhase = 'manipulation';
          this.simPhaseTime = 0;
          this.manipulableObjects = level.manipulable.map(obj => ({
            ...obj, origX:obj.x, origY:obj.y, currentX:obj.x*16, currentY:obj.y*16,
          }));
        }
        break;
      case 'manipulation':
        this._updateManipulation(dt);
        break;
      case 'modified_replay':
        G.Simulation.step(dt);
        if (G.Simulation.result === 'success' && this.simPhaseTime > 1) {
          this.simulationPhase = 'success'; this.simPhaseTime = 0; G.Audio.success();
        } else if (G.Simulation.result && G.Simulation.result.type && this.simPhaseTime > 2) {
          this.simulationPhase = 'fail'; this.simPhaseTime = 0;
          this.levelResult = G.Simulation.result;
          this._generateFailComment();
          G.Audio.fail();
        }
        if (this.simPhaseTime > 20) {
          this.simulationPhase = 'fail'; this.simPhaseTime = 0;
          this.levelResult = {type:'timeout'}; this._generateFailComment();
        }
        break;
      case 'success':
        if (G.Input.mouseClicked && this.simPhaseTime > 1) {
          G.Input.consumeClick();
          this.currentLevel++;
          this.setState(this.currentLevel >= G.LEVELS.length ? 'ending' : 'level');
        }
        break;
      case 'fail':
        if (G.Input.mouseClicked && this.simPhaseTime > 1) {
          G.Input.consumeClick();
          this.retries++;
          this.simulationPhase = 'rewind';
          this.simPhaseTime = 0;
        }
        break;
    }
  },

  _updateManipulation(dt) {
    if (G.Input.mouseDown && !this.dragging) {
      for (const obj of this.manipulableObjects) {
        if (G.Input.mouseX >= obj.currentX-14 && G.Input.mouseX <= obj.currentX+14 &&
            G.Input.mouseY >= obj.currentY-14 && G.Input.mouseY <= obj.currentY+14) {
          this.dragging = obj;
          this.dragOffX = G.Input.mouseX - obj.currentX;
          this.dragOffY = G.Input.mouseY - obj.currentY;
          G.Audio.pickup();
          break;
        }
      }
    }
    if (this.dragging) {
      this.dragging.currentX = G.Input.mouseX - this.dragOffX;
      this.dragging.currentY = G.Input.mouseY - this.dragOffY;
      if (!G.Input.mouseDown) {
        this.dragging.currentX = Math.round(this.dragging.currentX / 16) * 16;
        this.dragging.currentY = Math.round(this.dragging.currentY / 16) * 16;
        this.dragging.x = this.dragging.currentX / 16;
        this.dragging.y = this.dragging.currentY / 16;
        G.Audio.drop();
        this.dragging = null;
      }
    }
    const btnX = G.Engine.W - 80, btnY = G.Engine.H - 25;
    if (G.Input.mouseClicked && G.Input.isHover(btnX, btnY, 70, 20)) {
      G.Input.consumeClick(); G.Audio.click(); this._startModifiedReplay();
    }
    if (G.Input.mouseClicked && G.Input.isHover(G.Engine.W-160, btnY, 70, 20)) {
      G.Input.consumeClick(); G.Audio.click();
      const level = G.LEVELS[this.currentLevel];
      this.manipulableObjects = level.manipulable.map(obj => ({
        ...obj, origX:obj.x, origY:obj.y, currentX:obj.x*16, currentY:obj.y*16,
      }));
    }
  },

  _startModifiedReplay() {
    const level = G.LEVELS[this.currentLevel];
    const manipState = this.manipulableObjects.map(obj => ({type:obj.type, x:obj.x, y:obj.y, id:obj.id, effect:obj.effect}));
    G.Simulation.reset(level, manipState);
    G.Simulation.running = true;
    this.simulationPhase = 'modified_replay';
    this.simPhaseTime = 0;
    this.levelResult = null;
  },

  _generateFailComment() {
    const r = this.levelResult;
    let comments;
    if (r.type === 'eat_hazard') comments = G.FAIL_COMMENTS.eat_hazard[r.hazardType||'chocolate'] || G.FAIL_COMMENTS.general;
    else if (G.FAIL_COMMENTS[r.type]) comments = G.FAIL_COMMENTS[r.type].default || G.FAIL_COMMENTS[r.type];
    else comments = G.FAIL_COMMENTS.general;
    if (Array.isArray(comments)) this.failComment = comments[Math.floor(Math.random()*comments.length)];
    else this.failComment = comments;
    this.failComment = this.failComment.replace('{dogName}', this.dogName);
  },

  renderLevel() {
    const ctx = G.Engine.getCtx();
    const W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    const level = G.LEVELS[this.currentLevel];
    ctx.save();
    ctx.translate(G.ScreenShake.offsetX, G.ScreenShake.offsetY);
    this._renderBackground(ctx, level);
    switch (this.simulationPhase) {
      case 'intro': this._renderLevelIntro(ctx); break;
      case 'failure_replay':
        this._renderSimulation(ctx);
        G.Effects.vhsFilter(ctx, 0.8);
        G.Engine.drawText('录像回放 ▶', 10, 10, {size:7, color:'#FF4444', shadow:true});
        break;
      case 'rewind':
        this._renderSimulation(ctx);
        G.Effects.vhsFilter(ctx, 0.5);
        G.Effects.drawRewind(ctx, Math.min(1, this.simPhaseTime/2.5));
        break;
      case 'manipulation':
        this._renderManipulationPhase(ctx);
        break;
      case 'modified_replay':
        this._renderSimulation(ctx);
        G.Effects.vhsFilter(ctx, 0.2);
        G.Engine.drawText('修改后的时间线 ▶', 10, 10, {size:7, color:'#44FF44', shadow:true});
        break;
      case 'success':
        this._renderSimulation(ctx);
        G.Effects.drawCelebration(ctx, Math.min(1, this.simPhaseTime/2));
        this._renderSuccessScreen(ctx);
        break;
      case 'fail':
        this._renderSimulation(ctx);
        G.Effects.drawFailEffect(ctx, this.levelResult?.type);
        this._renderFailScreen(ctx);
        break;
    }
    ctx.restore();
  },

  _renderBackground(ctx, level) {
    const W = G.Engine.W, H = G.Engine.H, T = 16, frame = G.Engine.frame;
    const sky = {city:'#4A6FA5',park:'#87CEEB',forest:'#2D5A27',village:'#87CEEB',home:'#FFB347'};
    ctx.fillStyle = sky[level.theme] || '#87CEEB';
    ctx.fillRect(0, 0, W, H*0.35);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let i = 0; i < 5; i++) {
      const cx = (i*110+frame*0.1)%(W+60)-30, cy = 15+i*8;
      ctx.beginPath(); ctx.ellipse(cx,cy,25,8,0,0,Math.PI*2); ctx.fill();
    }
    const tiles = level.tiles;
    for (let row = 0; row < Math.min(tiles.length, 17); row++) {
      for (let col = 0; col < Math.min(tiles[row]?.length||0, 30); col++) {
        const c = tiles[row][col], tx = col*T, ty = row*T;
        switch(c) {
          case 'G': G.TileSprites.grass(ctx,tx,ty,1); break;
          case 'R': G.TileSprites.road(ctx,tx,ty,1); break;
          case 'C': case 'S': G.TileSprites.sidewalk(ctx,tx,ty,1); break;
          case 'B': G.TileSprites.building(ctx,tx,ty,1); break;
          case 'T': G.TileSprites.tree(ctx,tx,ty,1); break;
          case 'F': G.TileSprites.flowers(ctx,tx,ty,1,frame); break;
          case 'W': G.TileSprites.water(ctx,tx,ty,1,frame); break;
          case 'D': G.TileSprites.dirt(ctx,tx,ty,1); break;
          case 'H': G.TileSprites.house(ctx,tx,ty,1); break;
        }
      }
    }
  },

  _renderSimulation(ctx) {
    const frame = G.Engine.frame, sim = G.Simulation;
    const phase = this.simulationPhase;
    for (const ent of sim.entities) {
      if (!ent.active && ent.type !== 'chocolate' && ent.type !== 'grapes') continue;
      // Hide placed items during failure_replay (they're not part of original timeline)
      if (ent.placed && phase === 'failure_replay') continue;
      const sprite = G.ObstacleSprites[ent.type];
      if (sprite) { ctx.save(); sprite(ctx, ent.x, ent.y, frame, 1);
        if (ent.distracted) { ctx.font='bold 10px sans-serif'; ctx.textAlign='center'; ctx.strokeStyle='#000'; ctx.lineWidth=3; ctx.strokeText('?', ent.x, ent.y-30); ctx.fillStyle='#FFD700'; ctx.fillText('?', ent.x, ent.y-30); }
        ctx.restore(); }
    }
    if (sim.dog) {
      const action = sim.dog.action || 'walk';
      if (action === 'sniff') G.SpriteGen.drawDogSniffing(ctx, sim.dog.x, sim.dog.y, null, frame, sim.dog.direction, 1);
      else if (sim.dog.caught || !sim.dog.alive) G.SpriteGen.drawDogSitting(ctx, sim.dog.x, sim.dog.y, null, frame, sim.dog.direction, 1);
      else G.SpriteGen.drawDog(ctx, sim.dog.x, sim.dog.y, null, frame, action, sim.dog.direction, 1);
      if (action === 'sniff') G.ObstacleSprites.scent_trail(ctx, sim.dog.x+10, sim.dog.y-15, frame, 1);
      // Name tag
      ctx.save();
      const nw = this.dogName.length*7+6;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(sim.dog.x-nw/2, sim.dog.y-25, nw, 10);
      ctx.font = 'bold 6px "Microsoft YaHei", monospace';
      ctx.fillStyle = '#FFF'; ctx.textAlign = 'center';
      ctx.fillText(this.dogName, sim.dog.x, sim.dog.y-17);
      ctx.restore();
    }
  },

  _renderManipulationPhase(ctx) {
    const W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    const level = G.LEVELS[this.currentLevel], sim = G.Simulation;
    // Obstacles
    for (const ent of sim.entities) {
      if (!ent.active) continue;
      if (ent.placed) continue;
      const sprite = G.ObstacleSprites[ent.type];
      if (sprite) sprite(ctx, ent.x, ent.y, frame, 1);
    }
    // Dog at start
    const sp = level.dogPath[0];
    G.SpriteGen.drawDogSitting(ctx, sp.x*16, sp.y*16, null, frame, 1, 1);
    ctx.save();
    const nw = this.dogName.length*7+6;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(sp.x*16-nw/2, sp.y*16-25, nw, 10);
    ctx.font = 'bold 6px "Microsoft YaHei", monospace';
    ctx.fillStyle = '#FFF'; ctx.textAlign = 'center';
    ctx.fillText(this.dogName, sp.x*16, sp.y*16-17);
    ctx.restore();
    // Manipulable objects
    for (const obj of this.manipulableObjects) {
      const isDrag = obj === this.dragging;
      const isHov = !this.dragging && G.Input.mouseX >= obj.currentX-14 && G.Input.mouseX <= obj.currentX+14 &&
                    G.Input.mouseY >= obj.currentY-14 && G.Input.mouseY <= obj.currentY+14;
      ctx.save();
      if (isDrag) ctx.globalAlpha = 0.8;
      // Glow
      ctx.strokeStyle = isHov || isDrag ? '#FFD700' : `rgba(255,215,0,${0.3+Math.sin(frame*0.1)*0.15})`;
      ctx.lineWidth = isHov ? 2 : 1;
      ctx.setLineDash(isDrag ? [3,3] : []);
      ctx.strokeRect(obj.currentX-14, obj.currentY-14, 28, 28);
      ctx.setLineDash([]);
      const sprite = G.ObstacleSprites[obj.type];
      if (sprite) sprite(ctx, obj.currentX, obj.currentY, frame, 1);
      // Label
      ctx.font = 'bold 5px "Microsoft YaHei", monospace';
      ctx.fillStyle = '#FFD700'; ctx.textAlign = 'center';
      const labels = {bone:'骨头',toy_ball:'球',cardboard_box:'纸箱',food_bowl:'饭碗',umbrella:'伞',sign_post:'路牌'};
      ctx.fillText(labels[obj.type]||obj.type, obj.currentX, obj.currentY+18);
      ctx.restore();
    }
    // Effect lines
    for (const obj of this.manipulableObjects) {
      if (!obj.effect) continue;
      const target = sim.entities.find(e => e.id === obj.effect.target);
      if (!target) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,215,0,0.2)'; ctx.lineWidth = 1; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(obj.currentX, obj.currentY); ctx.lineTo(target.x, target.y); ctx.stroke();
      ctx.setLineDash([]); ctx.restore();
    }
    // UI
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, 18);
    G.Engine.drawText('移动物品来改变时间线，帮助小狗回家！', W/2, 5, {size:7, color:'#FFD700', align:'center'});
    G.Engine.drawButton('▶ 播放', W-80, H-25, 70, 20, {hover:G.Input.isHover(W-80,H-25,70,20)});
    G.Engine.drawButton('↺ 重置', W-160, H-25, 70, 20, {hover:G.Input.isHover(W-160,H-25,70,20)});
    G.Engine.drawText(`第${this.currentLevel+1}关 - 操控阶段`, 5, H-22, {size:6, color:'#88F'});
  },

  _renderLevelIntro(ctx) {
    const W = G.Engine.W, H = G.Engine.H, level = G.LEVELS[this.currentLevel];
    ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, W, H);
    const alpha = Math.min(1, this.simPhaseTime*2);
    ctx.save(); ctx.globalAlpha = alpha;
    G.Engine.drawText(`第 ${level.id} 关`, W/2, H*0.25, {size:16, color:'#FFD700', align:'center', shadow:true});
    G.Engine.drawText(level.name, W/2, H*0.38, {size:10, color:'#FFF', align:'center', shadow:true});
    G.Engine.drawText(level.nameEn, W/2, H*0.46, {size:7, color:'#999', align:'center'});
    G.Engine.drawTextWrap(level.desc, W/2-100, H*0.55, 200, {size:7, color:'#CCC', align:'center'});
    G.SpriteGen.drawDogSitting(ctx, W/2, H*0.8, null, G.Engine.frame, 1, 1.5);
    ctx.restore();
  },

  _renderSuccessScreen(ctx) {
    const W = G.Engine.W, H = G.Engine.H, level = G.LEVELS[this.currentLevel], frame = G.Engine.frame;
    ctx.fillStyle = 'rgba(0,0,20,0.75)'; ctx.fillRect(0, 0, W, H);
    G.Effects.drawParticles(ctx);
    ctx.fillStyle = 'rgba(30,30,60,0.9)'; ctx.fillRect(W*0.1, H*0.1, W*0.8, H*0.8);
    ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 2; ctx.strokeRect(W*0.1, H*0.1, W*0.8, H*0.8);
    G.Engine.drawText('通关成功！', W/2, H*0.15, {size:14, color:'#FFD700', align:'center', shadow:true});
    G.Engine.drawText(level.name, W/2, H*0.3, {size:9, color:'#FFF', align:'center'});
    G.SpriteGen.drawDog(ctx, W/2, H*0.5, null, frame, 'walk', 1, 1.5);
    G.Engine.drawTextWrap(level.successComment.replace('{dogName}', this.dogName), W/2-90, H*0.62, 180, {size:7, color:'#FFE4B5', align:'center'});
    ctx.strokeStyle = '#555'; ctx.setLineDash([3,3]);
    ctx.strokeRect(W*0.3, H*0.72, W*0.4, H*0.1);
    ctx.setLineDash([]);
    G.Engine.drawText('[通关动画/图片占位]', W/2, H*0.76, {size:5, color:'#666', align:'center'});
    if (Math.sin(frame*0.05)>0) {
      const t = this.currentLevel < G.LEVELS.length-1 ? '点击继续下一关' : '点击查看结局';
      G.Engine.drawText(t, W/2, H*0.88, {size:8, color:'#FFF', align:'center'});
    }
  },

  _renderFailScreen(ctx) {
    const W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    ctx.fillStyle = 'rgba(30,0,0,0.8)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(30,10,10,0.9)'; ctx.fillRect(W*0.1, H*0.1, W*0.8, H*0.8);
    ctx.strokeStyle = '#FF4444'; ctx.lineWidth = 2; ctx.strokeRect(W*0.1, H*0.1, W*0.8, H*0.8);
    G.Engine.drawText('关卡失败', W/2, H*0.15, {size:14, color:'#FF4444', align:'center', shadow:true});
    G.SpriteGen.drawDogSitting(ctx, W/2, H*0.4, null, frame, 1, 1.5);
    G.Engine.drawTextWrap(this.failComment, W/2-90, H*0.52, 180, {size:7, color:'#FFB6C1', align:'center'});
    ctx.strokeStyle = '#555'; ctx.setLineDash([3,3]);
    ctx.strokeRect(W*0.3, H*0.68, W*0.4, H*0.08);
    ctx.setLineDash([]);
    G.Engine.drawText('[失败动画/图片占位]', W/2, H*0.72, {size:5, color:'#666', align:'center'});
    G.Engine.drawText(`已重试 ${this.retries} 次`, W/2, H*0.82, {size:6, color:'#888', align:'center'});
    if (Math.sin(frame*0.05)>0)
      G.Engine.drawText('点击倒带重试', W/2, H*0.9, {size:8, color:'#AAC8FF', align:'center'});
  },

  // === ENDING ===
  updateEnding(dt) {
    if (G.Input.mouseClicked && this.stateTime > 3) {
      G.Input.consumeClick(); this.currentLevel = 0; this.setState('title');
    }
  },

  renderEnding() {
    const ctx = G.Engine.getCtx();
    const W = G.Engine.W, H = G.Engine.H, frame = G.Engine.frame;
    const grad = ctx.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#FF8C42'); grad.addColorStop(0.4,'#FFB347');
    grad.addColorStop(0.7,'#87CEEB'); grad.addColorStop(1,'#228B22');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFD700'; ctx.beginPath(); ctx.arc(W*0.7,40,25,0,Math.PI*2); ctx.fill();
    G.TileSprites.house(ctx, W/2-24, H*0.45, 3);
    ctx.fillStyle = '#FFD700'; ctx.save(); ctx.globalAlpha = Math.min(1,this.stateTime*0.3);
    ctx.fillRect(W/2-6, H*0.57, 12, 21); ctx.restore();
    const dogP = Math.min(1, this.stateTime*0.15);
    G.SpriteGen.drawDog(ctx, W*0.25+W*0.25*dogP, H*0.75, null, frame, 'run', 1, 2);
    G.Effects.drawHomeEffect(ctx, Math.min(1, this.stateTime*0.2));
    const ta = Math.min(1, Math.max(0, (this.stateTime-1)*0.5));
    ctx.save(); ctx.globalAlpha = ta;
    G.Engine.drawText(`${this.dogName}回家了！`, W/2, H*0.08, {size:16, color:'#FFF', align:'center', shadow:true, outline:true});
    if (this.stateTime > 2)
      G.Engine.drawTextWrap(`经过漫长的旅途，${this.dogName}终于回到了温暖的家。\n那个等在门口的身影，是最让它安心的港湾。\n\n谢谢你，帮助它找到了回家的路。`, W/2-100, H*0.85, 200, {size:6, color:'#FFF', align:'center', shadow:true});
    if (this.stateTime > 1.5) {
      ctx.strokeStyle = '#FFD700'; ctx.setLineDash([3,3]);
      ctx.strokeRect(W*0.2, H*0.15, W*0.6, H*0.2); ctx.setLineDash([]);
      G.Engine.drawText('[结局动画占位]', W/2, H*0.23, {size:5, color:'rgba(255,255,255,0.5)', align:'center'});
    }
    ctx.restore();
    if (this.stateTime > 4 && Math.sin(frame*0.05)>0)
      G.Engine.drawText('点击返回标题', W/2, H-10, {size:6, color:'rgba(255,255,255,0.6)', align:'center'});
  },

  // === MAIN RENDER ===
  render() {
    var ctx = G.Engine.getCtx();
    G.Engine.clear();
    G.Engine.beginDraw();
    switch (this.state) {
      case 'title': this.renderTitle(); break;
      case 'name_dog': this.renderNameDog(); break;
      case 'opening': this.renderOpening(); break;
      case 'level': this.renderLevel(); break;
      case 'ending': this.renderEnding(); break;
    }
    if (this.transition) G.Effects.drawTransition(ctx, this.transition, this.transitionProgress);
  },
};

window.addEventListener('load', () => { G.Game.init(); });
