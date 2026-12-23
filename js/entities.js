// სათამაშო ობიექტების კლასები (OOP და მემკვიდრეობა)

class RoadEntity {
  constructor(x, y, width, height, speed = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.speed = speed;
  }

  getBounds(padding = 4) {
    return {
      left: this.x + padding,
      right: this.x + this.width - padding,
      top: this.y + padding,
      bottom: this.y + this.height - padding
    };
  }

  collidesWith(other) {
    const a = this.getBounds(5);
    const b = other.getBounds(5);
    return (
      a.left < b.right &&
      a.right > b.left &&
      a.top < b.bottom &&
      a.bottom > b.top
    );
  }

  update(dt) {
    this.y += this.speed * dt;
  }
}

class PlayerCar extends RoadEntity {
  constructor(x, y, carConfig) {
    super(x, y, 44, 82, 0);
    this.carConfig = carConfig;
    this.color = carConfig.color || '#2563eb';
    this.accent = carConfig.accent || '#f59e0b';
    this.lateralSpeed = 210 + (carConfig.handling * 1.9);
    this.verticalSpeed = 190;
    this.nitro = 100;
    this.isNitroActive = false;
    this.invulnerableTimer = 0;
  }

  updateMovement(dt, keys, roadBounds) {
    let dx = 0;
    let dy = 0;

    if (keys.left) dx -= 1;
    if (keys.right) dx += 1;
    if (keys.up) dy -= 1;
    if (keys.down) dy += 1;

    this.x += dx * this.lateralSpeed * dt;
    this.y += dy * this.verticalSpeed * dt;

    // გზის საზღვრებში დაკავება
    if (this.x < roadBounds.left + 6) this.x = roadBounds.left + 6;
    if (this.x + this.width > roadBounds.right - 6) {
      this.x = roadBounds.right - this.width - 6;
    }

    const minY = roadBounds.canvasHeight * 0.52;
    const maxY = roadBounds.canvasHeight - this.height - 16;
    if (this.y < minY) this.y = minY;
    if (this.y > maxY) this.y = maxY;

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    }

    if (keys.nitro && this.nitro > 4) {
      this.isNitroActive = true;
      this.nitro = Math.max(0, this.nitro - 34 * dt);
    } else {
      this.isNitroActive = false;
      this.nitro = Math.min(100, this.nitro + 7 * dt);
    }
  }

  refillNitro(amount) {
    this.nitro = Math.min(100, this.nitro + amount);
  }

  draw(ctx) {
    // შეჯახების შემდეგ მოკლე ციმციმი
    if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 12) % 2 === 0) {
      return;
    }

    ctx.save();

    // ფარების სინათლის კონუსი ღამის ასფალტზე
    const beamHeight = this.isNitroActive ? 210 : 165;
    const grad = ctx.createLinearGradient(0, this.y, 0, this.y - beamHeight);
    grad.addColorStop(0, 'rgba(255, 232, 179, 0.24)');
    grad.addColorStop(1, 'rgba(255, 232, 179, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(this.x + 5, this.y + 2);
    ctx.lineTo(this.x - 24, this.y - beamHeight);
    ctx.lineTo(this.x + this.width + 24, this.y - beamHeight);
    ctx.lineTo(this.x + this.width - 5, this.y + 2);
    ctx.closePath();
    ctx.fill();

    // ჩრდილი
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(this.x + 3, this.y + 6, this.width, this.height);

    // ბორბლები
    ctx.fillStyle = '#090b0f';
    ctx.fillRect(this.x - 3, this.y + 12, 4, 16);
    ctx.fillRect(this.x + this.width - 1, this.y + 12, 4, 16);
    ctx.fillRect(this.x - 3, this.y + this.height - 26, 4, 16);
    ctx.fillRect(this.x + this.width - 1, this.y + this.height - 26, 4, 16);

    // ძარა
    ctx.fillStyle = this.color;
    this.drawRoundedRect(ctx, this.x, this.y, this.width, this.height, 8);
    ctx.fill();

    // ცენტრალური სპორტული ზოლი
    ctx.fillStyle = this.accent;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(this.x + this.width / 2 - 3, this.y + 4, 6, this.height - 8);
    ctx.globalAlpha = 1;

    // საქარე მინა და სახურავი
    ctx.fillStyle = '#111827';
    this.drawRoundedRect(ctx, this.x + 6, this.y + 18, this.width - 12, 22, 4);
    ctx.fill();
    this.drawRoundedRect(ctx, this.x + 7, this.y + 52, this.width - 14, 14, 3);
    ctx.fill();

    // წინა ფარები
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(this.x + 5, this.y + 1, 9, 4);
    ctx.fillRect(this.x + this.width - 14, this.y + 1, 9, 4);

    // უკანა სტოპ-ფარები
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(this.x + 5, this.y + this.height - 4, 10, 3);
    ctx.fillRect(this.x + this.width - 15, this.y + this.height - 4, 10, 3);

    // ნიტროს ალი გამონაბოლქვიდან
    if (this.isNitroActive) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(this.x + 11, this.y + this.height, 5, 14 + Math.random() * 8);
      ctx.fillRect(this.x + this.width - 16, this.y + this.height, 5, 14 + Math.random() * 8);
    }

    ctx.restore();
  }

  drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

class RoadObstacle extends RoadEntity {
  constructor(x, y, config, roadSpeed, laneIndex) {
    super(x, y, config.width, config.height, roadSpeed * config.speedFactor);
    this.type = config.id;
    this.label = config.label;
    this.points = config.points;
    this.damage = config.damage;
    this.isBonus = Boolean(config.isBonus);
    this.color = config.color;
    this.speedFactor = config.speedFactor;
    this.lane = laneIndex;
  }

  updateWithRoad(dt, currentRoadSpeed) {
    this.speed = currentRoadSpeed * this.speedFactor;
    super.update(dt);
  }

  draw(ctx) {
    ctx.save();

    if (this.type === 'bonus_nitro') {
      // მწვანე ნიტრო ბალონი
      const cx = this.x + this.width / 2;
      const cy = this.y + this.height / 2;

      ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy, this.width * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(cx, cy, this.width * 0.46, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#06281e';
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N', cx, cy + 1);
    } else if (this.type === 'road_barrier') {
      ctx.fillStyle = '#1f242e';
      ctx.fillRect(this.x, this.y, this.width, this.height);

      ctx.fillStyle = '#ea580c';
      for (let i = 0; i < this.width; i += 16) {
        ctx.fillRect(this.x + i, this.y + 4, 8, this.height - 8);
      }
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.x, this.y, this.width, this.height);
    } else if (this.type === 'traffic_cone') {
      const cx = this.x + this.width / 2;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(cx, this.y + 2);
      ctx.lineTo(this.x + this.width - 3, this.y + this.height - 3);
      ctx.lineTo(this.x + 3, this.y + this.height - 3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(cx - 5, this.y + 13, 10, 4);
    } else if (this.type === 'traffic_truck') {
      // სატვირთო მანქანა
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(this.x + 3, this.y + 5, this.width, this.height);

      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(this.x + 2, this.y + 30, this.width - 4, this.height - 32);

      ctx.fillStyle = this.color;
      ctx.fillRect(this.x + 4, this.y, this.width - 8, 30);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(this.x + 8, this.y + 7, this.width - 16, 11);

      // უკანა წითელი ფარები
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(this.x + 5, this.y + this.height - 4, 10, 3);
      ctx.fillRect(this.x + this.width - 15, this.y + this.height - 4, 10, 3);
    } else {
      // სტანდარტული ტრაფიკის ავტომობილი
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fillRect(this.x + 3, this.y + 5, this.width, this.height);

      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, this.width, this.height);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(this.x + 6, this.y + 16, this.width - 12, 18);
      ctx.fillRect(this.x + 7, this.y + 50, this.width - 14, 13);

      // უკანა წითელი შუქი (ღამის ეფექტი)
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(this.x + 4, this.y + this.height - 4, 10, 4);
      ctx.fillRect(this.x + this.width - 14, this.y + this.height - 4, 10, 4);

      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.fillRect(this.x + 2, this.y + this.height, 14, 10);
      ctx.fillRect(this.x + this.width - 16, this.y + this.height, 14, 10);
    }

    ctx.restore();
  }
}
