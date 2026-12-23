// ქულების დამთვლელი Closure (ინკაფსულირებული მდგომარეობა)
function createScoreTracker(multiplier = 1) {
  let score = 0;
  let dodgedCount = 0;
  let bonusesTaken = 0;
  let activeMultiplier = multiplier;

  return {
    setMultiplier(newMultiplier) {
      activeMultiplier = newMultiplier;
    },
    addDistance(points) {
      score += points * activeMultiplier;
    },
    addDodge(basePoints) {
      dodgedCount += 1;
      score += basePoints * activeMultiplier;
    },
    addBonus(basePoints) {
      bonusesTaken += 1;
      score += basePoints * activeMultiplier;
    },
    getStats() {
      return {
        score: Math.floor(score),
        dodged: dodgedCount,
        bonuses: bonusesTaken
      };
    },
    reset(newMultiplier = activeMultiplier) {
      score = 0;
      dodgedCount = 0;
      bonusesTaken = 0;
      activeMultiplier = newMultiplier;
    }
  };
}

class RacingGame {
  constructor(canvasId, obstaclesCatalog, callbacks) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) {
      throw new Error('Canvas ელემენტი ვერ მოიძებნა');
    }

    this.ctx = this.canvas.getContext('2d');
    this.obstaclesCatalog = obstaclesCatalog;
    this.callbacks = callbacks;

    this.roadLeft = 44;
    this.roadRight = this.canvas.width - 44;
    this.laneCount = 4;
    this.laneWidth = (this.roadRight - this.roadLeft) / this.laneCount;

    this.keys = {
      left: false,
      right: false,
      up: false,
      down: false,
      nitro: false
    };

    this.scoreTracker = createScoreTracker(1);
    this.player = null;
    this.carConfig = null;
    this.difficulty = null;

    this.obstacles = [];
    this.popups = [];
    this.roadOffset = 0;
    this.lampOffset = 0;

    this.isRunning = false;
    this.isPaused = false;
    this.elapsedTime = 0;
    this.currentSpeed = 0;
    this.lives = 3;
    this.maxLives = 3;
    this.spawnTimer = 0;
    this.shakeTimer = 0;
    this.lastFrameTime = 0;
    this.animationId = null;

    this.bindControls();
  }

  configure(carConfig, difficulty) {
    this.carConfig = carConfig;
    this.difficulty = difficulty;
    this.maxLives = difficulty.lives;
    this.lives = difficulty.lives;
    this.currentSpeed = difficulty.baseSpeed;
    this.elapsedTime = 0;
    this.obstacles = [];
    this.popups = [];
    this.scoreTracker.reset(difficulty.scoreMultiplier);

    const startX = this.roadLeft + this.laneWidth * 1.5 - 22;
    const startY = this.canvas.height - 125;
    this.player = new PlayerCar(startX, startY, carConfig);

    this.renderFrame();
    this.emitHud();
  }

  start() {
    if (!this.carConfig || !this.difficulty) return;
    this.stop();
    this.configure(this.carConfig, this.difficulty);
    this.isRunning = true;
    this.isPaused = false;
    this.lastFrameTime = performance.now();
    this.loop(this.lastFrameTime);
  }

  togglePause() {
    if (!this.isRunning) return false;
    this.isPaused = !this.isPaused;
    if (!this.isPaused) {
      this.lastFrameTime = performance.now();
      this.loop(this.lastFrameTime);
    }
    return this.isPaused;
  }

  stop() {
    this.isRunning = false;
    this.isPaused = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  bindControls() {
    window.addEventListener('keydown', (e) => {
      if (!this.isRunning) return;

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = true;
      if (e.code === 'Space') this.keys.nitro = true;

      if (e.code === 'KeyP' && this.callbacks.onPauseKey) {
        this.callbacks.onPauseKey();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = false;
      if (e.code === 'Space') this.keys.nitro = false;
    });
  }

  setTouchKey(keyName, isPressed) {
    if (keyName in this.keys) {
      this.keys[keyName] = isPressed;
    }
  }

  loop(timestamp) {
    if (!this.isRunning || this.isPaused) return;

    const dt = Math.min(0.05, (timestamp - this.lastFrameTime) / 1000);
    this.lastFrameTime = timestamp;

    this.update(dt);
    this.renderFrame();
    this.emitHud();

    if (this.isRunning) {
      this.animationId = requestAnimationFrame((ts) => this.loop(ts));
    }
  }

  update(dt) {
    this.elapsedTime += dt;

    // დროთა განმავლობაში სიჩქარის მატება
    const carTopBonus = (this.carConfig.topSpeed - 250) * 0.6;
    const targetSpeed = Math.min(
      this.difficulty.maxSpeed + carTopBonus,
      this.difficulty.baseSpeed + this.elapsedTime * 5.2
    );

    let speedModifier = 1;
    if (this.keys.up) speedModifier = 1.12;
    if (this.keys.down) speedModifier = 0.78;
    if (this.player.isNitroActive) speedModifier = 1.38;

    this.currentSpeed = targetSpeed * speedModifier;

    this.roadOffset = (this.roadOffset + this.currentSpeed * dt) % 64;
    this.lampOffset = (this.lampOffset + this.currentSpeed * dt) % 210;

    this.player.updateMovement(dt, this.keys, {
      left: this.roadLeft,
      right: this.roadRight,
      canvasHeight: this.canvas.height
    });

    this.scoreTracker.addDistance(dt * (this.currentSpeed * 0.045));

    // დაბრკოლებების შემთხვევითი გენერაცია
    this.spawnTimer += dt * 1000;
    const dynamicInterval = Math.max(
      420,
      this.difficulty.spawnInterval - this.elapsedTime * 4.5
    );

    if (this.spawnTimer >= dynamicInterval) {
      this.spawnTimer = 0;
      this.spawnRandomObstacle();
    }

    // დაბრკოლებების მოძრაობა და შეჯახების შემოწმება
    const surviving = [];
    for (let i = 0; i < this.obstacles.length; i += 1) {
      const obs = this.obstacles[i];
      obs.updateWithRoad(dt, this.currentSpeed);

      if (this.player.collidesWith(obs)) {
        if (obs.isBonus) {
          this.player.refillNitro(38);
          this.scoreTracker.addBonus(obs.points);
          this.addPopup(obs.x, obs.y, `+${Math.round(obs.points * this.difficulty.scoreMultiplier)} NITRO`, '#34d399');
          continue;
        }

        if (this.player.invulnerableTimer <= 0) {
          this.lives -= obs.damage;
          this.player.invulnerableTimer = 1.6;
          this.shakeTimer = 0.24;
          this.addPopup(this.player.x, this.player.y - 10, 'შეჯახება!', '#fb7185');

          if (this.lives <= 0) {
            this.finishGame();
            return;
          }
          continue;
        }
      }

      if (obs.y > this.canvas.height + 20) {
        if (!obs.isBonus) {
          this.scoreTracker.addDodge(obs.points);
        }
        continue;
      }

      surviving.push(obs);
    }

    this.obstacles = surviving;

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    this.popups = this.popups
      .map((p) => ({ ...p, y: p.y - 45 * dt, life: p.life - dt }))
      .filter((p) => p.life > 0);
  }

  spawnRandomObstacle() {
    // ვამოწმებთ რომელი ზოლებია უკვე დაკავებული ზედა მონაკვეთზე, რომ გზა სრულად არ ჩაიკეტოს
    const occupiedLanes = new Set(
      this.obstacles
        .filter((obs) => obs.y < 210)
        .map((obs) => obs.lane)
    );

    if (occupiedLanes.size >= this.laneCount - 1) return;

    const freeLanes = [];
    for (let lane = 0; lane < this.laneCount; lane += 1) {
      if (!occupiedLanes.has(lane)) freeLanes.push(lane);
    }

    const chosenLane = freeLanes[Math.floor(Math.random() * freeLanes.length)];

    const bonusPool = this.obstaclesCatalog.filter((item) => item.isBonus);
    const hazardPool = this.obstaclesCatalog.filter((item) => !item.isBonus);

    const spawnBonus = Math.random() < 0.14 && bonusPool.length > 0;
    const pool = spawnBonus ? bonusPool : hazardPool;
    const template = pool[Math.floor(Math.random() * pool.length)];

    const laneCenter = this.roadLeft + chosenLane * this.laneWidth + this.laneWidth / 2;
    const x = laneCenter - template.width / 2;
    const y = -template.height - 20;

    this.obstacles.push(new RoadObstacle(x, y, template, this.currentSpeed, chosenLane));
  }

  addPopup(x, y, text, color) {
    this.popups.push({ x, y, text, color, life: 0.9 });
  }

  finishGame() {
    this.stop();
    const stats = this.scoreTracker.getStats();
    this.emitHud();

    if (this.callbacks.onGameOver) {
      this.callbacks.onGameOver({
        score: stats.score,
        duration: Math.floor(this.elapsedTime),
        dodged: stats.dodged,
        carName: this.carConfig.name,
        difficulty: this.difficulty.id
      });
    }
  }

  emitHud() {
    if (!this.callbacks.onHudUpdate) return;
    const stats = this.scoreTracker.getStats();
    const displayKmh = Math.round(this.currentSpeed * 0.48);

    this.callbacks.onHudUpdate({
      score: stats.score,
      dodged: stats.dodged,
      elapsedTime: this.elapsedTime,
      speedKmh: this.isRunning ? displayKmh : 0,
      lives: this.lives,
      maxLives: this.maxLives,
      nitro: this.player ? this.player.nitro : 100
    });
  }

  renderFrame() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.save();

    if (this.shakeTimer > 0) {
      const mag = 5 * (this.shakeTimer / 0.24);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // გზის მიღმა ღამის ფონი
    ctx.fillStyle = '#0d1016';
    ctx.fillRect(0, 0, w, h);

    // ასფალტი
    ctx.fillStyle = '#181c24';
    ctx.fillRect(this.roadLeft, 0, this.roadRight - this.roadLeft, h);

    // ღამის ლამპიონების შუქი გზის ნაპირებზე
    for (let y = this.lampOffset - 210; y < h + 100; y += 210) {
      const leftGlow = ctx.createRadialGradient(this.roadLeft, y, 2, this.roadLeft, y, 75);
      leftGlow.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
      leftGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = leftGlow;
      ctx.fillRect(0, y - 75, 120, 150);

      const rightGlow = ctx.createRadialGradient(this.roadRight, y, 2, this.roadRight, y, 75);
      rightGlow.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
      rightGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = rightGlow;
      ctx.fillRect(w - 120, y - 75, 120, 150);

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(this.roadLeft - 10, y - 3, 6, 6);
      ctx.fillRect(this.roadRight + 4, y - 3, 6, 6);
    }

    // გვერდითი საზღვრის ხაზები
    ctx.fillStyle = '#e59a24';
    ctx.fillRect(this.roadLeft, 0, 3, h);
    ctx.fillRect(this.roadRight - 3, 0, 3, h);

    // ზოლების წყვეტილი მონიშვნები
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([28, 36]);
    ctx.lineDashOffset = -this.roadOffset;

    for (let i = 1; i < this.laneCount; i += 1) {
      const lx = this.roadLeft + i * this.laneWidth;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, h);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // დაბრკოლებები
    this.obstacles.forEach((obs) => obs.draw(ctx));

    // მოთამაშის ავტომობილი
    if (this.player) {
      this.player.draw(ctx);
    }

    // ნიტროს სიჩქარის ხაზები
    if (this.player && this.player.isNitroActive && this.isRunning) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i += 1) {
        const sx = this.roadLeft + 15 + Math.random() * (this.roadRight - this.roadLeft - 30);
        const sy = Math.random() * h;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 40);
        ctx.stroke();
      }
    }

    // დროებითი ტექსტური ეფექტები (ბონუსი / შეჯახება)
    this.popups.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.font = 'bold 13px "JetBrains Mono", sans-serif';
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
    });

    ctx.restore();
  }
}
