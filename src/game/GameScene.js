import Phaser from 'phaser';
import { sfx } from '../utils/sound';
import { GOAL, COLS, ROWS } from '../config';

export const W = 960, H = 640;
const SPEED = 440;

export default class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    this.cb = this.registry.get('cb');
    this.all = this.registry.get('events').map((e) => e.id);
    const sv = this.registry.get('saved');
    this.rec = new Set(sv.recovered);
    this.score = sv.score; this.lives = sv.lives; this.destroyed = sv.destroyed;
    this.frozen = false; this.paused = false; this.launched = false;

    const g = this.make.graphics({ add: false });
    g.fillStyle(0xa855f7).fillRoundedRect(0, 0, 80, 26, 4).lineStyle(2, 0xffffff, .3).strokeRoundedRect(1, 1, 78, 24, 4);
    g.generateTexture('brick', 80, 26); g.clear();
    g.fillStyle(0x22d3ee).fillRoundedRect(0, 0, 110, 14, 7); g.generateTexture('paddle', 110, 14); g.clear();
    g.fillStyle(0xffffff).fillCircle(8, 8, 8); g.generateTexture('ball', 16, 16); g.clear();
    g.fillStyle(0x1b1035).fillRoundedRect(0, 0, 34, 22, 5).lineStyle(2, 0xff3d9a).strokeRoundedRect(1, 1, 32, 20, 5)
      .fillStyle(0x22d3ee).fillRect(9, 7, 16, 8);
    g.generateTexture('capsule', 34, 22); g.destroy();

    this.physics.world.setBounds(0, 0, W, H);
    this.physics.world.setBoundsCollision(true, true, true, false);
    this.bricks = this.physics.add.staticGroup();
    this.caps = this.physics.add.group();
    this.paddle = this.physics.add.image(W / 2, H - 40, 'paddle').setImmovable(true);
    this.ball = this.physics.add.image(W / 2, H - 58, 'ball').setCircle(8).setBounce(1).setCollideWorldBounds(true);
    this.ball.body.onWorldBounds = true;
    this.physics.world.on('worldbounds', () => { if (this.launched) sfx('bounce'); });
    this.buildWall();

    this.physics.add.collider(this.ball, this.bricks, (b, br) => this.hit(br));
    this.physics.add.collider(this.ball, this.paddle, (b, p) => this.hitPaddle(b, p));
    this.physics.add.overlap(this.paddle, this.caps, (p, c) => this.catchCap(c));

    this.cur = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D');
    this.input.keyboard.on('keydown-SPACE', () => this.launch());
    this.input.keyboard.on('keydown-P', () => this.togglePause());
    this.input.keyboard.on('keydown-ESC', () => this.togglePause());
    this.input.on('pointerdown', () => this.launch());
    this.input.on('pointermove', (p) => {
      if (!this.frozen && !this.paused) this.paddle.x = Phaser.Math.Clamp(p.x, 55, W - 55);
    });
    this.cb.ready({
      resume: () => this.resumeGame(),
      restore: (id) => this.restore(id),
      togglePause: () => this.togglePause()
    });
    this.emit();
  }

  buildWall() {
    // a few more memory barriers than needed, so missing a capsule is fine
    const ids = Phaser.Utils.Array.Shuffle(this.all.filter((i) => !this.rec.has(i))).slice(0, GOAL - this.rec.size + 3);
    const idx = Phaser.Utils.Array.Shuffle([...Array(COLS * ROWS).keys()]);
    const map = {};
    ids.forEach((id, i) => { map[idx[i]] = id; });
    for (let i = 0; i < COLS * ROWS; i++) {
      const b = this.bricks.create(40 + 44 + (i % COLS) * 88, 70 + Math.floor(i / COLS) * 34, 'brick');
      b.memId = map[i] ?? null; // identical look: memory is hidden data only
    }
  }

  stats() {
    return { score: this.score, lives: this.lives, destroyed: this.destroyed, recovered: [...this.rec], memories: this.rec.size };
  }
  emit() { this.cb.stats(this.stats()); }

  launch() {
    if (this.launched || this.frozen || this.paused) return;
    this.launched = true;
    const a = Phaser.Math.DegToRad(-90 + Phaser.Math.Between(-25, 25));
    this.ball.setVelocity(Math.cos(a) * SPEED, Math.sin(a) * SPEED);
  }

  hit(brick) {
    sfx('brk');
    this.score += 10; this.destroyed++;
    if (brick.memId) {
      const c = this.caps.create(brick.x, brick.y, 'capsule');
      c.memId = brick.memId; c.body.setVelocityY(190); c.body.setAllowGravity(false);
      sfx('fall');
    }
    brick.destroy();
    this.emit();
  }

  hitPaddle(b, p) {
    if (b.y > p.y) return;
    const off = Phaser.Math.Clamp((b.x - p.x) / 55, -1, 1);
    const a = Phaser.Math.DegToRad(-90 + off * 62);
    b.body.setVelocity(Math.cos(a) * SPEED, Math.sin(a) * SPEED);
    sfx('bounce');
  }

  catchCap(c) {
    if (this.frozen) return;
    const id = c.memId; c.destroy();
    this.frozen = true;
    this.physics.world.pause(); // velocities are kept, so the ball resumes exactly where it stopped
    this.cb.capture(id);
  }

  resumeGame() { this.physics.world.resume(); this.frozen = false; }

  restore(id) {
    this.rec.add(id); this.score += 500; this.emit();
    return this.rec.size;
  }

  togglePause() {
    if (this.frozen) return;
    this.paused = !this.paused;
    this.paused ? this.physics.world.pause() : this.physics.world.resume();
    this.cb.pause(this.paused);
  }

  missed(c) {
    c.destroy(); // a missed memory is simply lost; make sure enough remain to finish
    const need = GOAL - this.rec.size;
    const live = this.bricks.getChildren().filter((b) => b.memId);
    let have = live.length + this.caps.countActive();
    if (have >= need) return;
    const used = new Set([...this.rec, ...live.map((b) => b.memId), ...this.caps.getChildren().map((x) => x.memId)]);
    const pool = Phaser.Utils.Array.Shuffle(this.all.filter((i) => !used.has(i)));
    const free = this.bricks.getChildren().filter((b) => !b.memId);
    while (have < need && free.length && pool.length) {
      free.splice(Phaser.Math.Between(0, free.length - 1), 1)[0].memId = pool.pop(); have++;
    }
  }

  resetBall() {
    this.launched = false; this.ball.setVelocity(0, 0);
    this.ball.setPosition(this.paddle.x, this.paddle.y - 18);
  }

  update(t, dt) {
    if (this.frozen || this.paused) return;
    const k = this.cur, d = 0.65 * dt;
    if (k.left.isDown || this.keys.A.isDown) this.paddle.x -= d;
    if (k.right.isDown || this.keys.D.isDown) this.paddle.x += d;
    this.paddle.x = Phaser.Math.Clamp(this.paddle.x, 55, W - 55);
    this.paddle.body.updateFromGameObject();

    this.caps.getChildren().slice().forEach((c) => { if (c.y > H + 20) this.missed(c); });

    if (!this.launched) { this.ball.setPosition(this.paddle.x, this.paddle.y - 18); return; }

    const v = this.ball.body.velocity;
    if (Math.abs(v.y) < 130) v.y = (v.y < 0 ? -1 : 1) * 130; // avoid flat loops
    v.setLength(SPEED);

    if (this.ball.y > H + 10) {
      sfx('lose'); this.lives--; this.emit(); this.resetBall();
      if (this.lives <= 0) {
        this.frozen = true; this.physics.world.pause(); this.cb.over(this.stats());
      }
      return;
    }
    if (this.bricks.countActive() === 0 && this.caps.countActive() === 0) {
      this.buildWall(); this.resetBall(); // wall cleared but memories remain: rebuild with the pending ones
    }
  }
}
