// Star Catcher — a tiny arcade game.
// Catch falling stars in the basket. 60 seconds, 3 lives, score.
// Controls: mouse, arrow keys / A-D. Space or click to start, R to restart.
// Written from scratch in this session, no libraries, no network.
(function () {
  'use strict';

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var overlay = document.getElementById('overlay');
  var scoreEl = document.getElementById('score');
  var timeEl = document.getElementById('time');
  var livesEl = document.getElementById('lives');

  var W = canvas.width, H = canvas.height;
  var GROUND = H - 26;
  var DURATION = 60;
  var params = new URLSearchParams(location.search);
  var AUTOPLAY = params.get('autoplay') === '1';

  var state = 'start'; // 'start' | 'playing' | 'over'
  var score = 0, lives = 3, timeLeft = DURATION;
  var items = [];      // falling {x, y, vy, kind, r, rot, spin}
  var particles = [];  // burst {x, y, vx, vy, life, color}
  var spawnTimer = 0, elapsed = 0, lastTs = 0;
  var basket = { x: W / 2, w: 110, h: 26, speed: 560 };
  var keys = {};
  var starCount = 0;

  function showOverlay(html) {
    overlay.innerHTML = html;
    overlay.classList.remove('hidden');
  }
  function hideOverlay() { overlay.classList.add('hidden'); }

  function startScreen() {
    state = 'start';
    showOverlay(
      '<h2>⭐ Star Catcher</h2>' +
      '<p>Catch the falling stars in your basket.</p>' +
      '<p>⭐ star = +10 points &nbsp;·&nbsp; 💣 bomb = −1 life</p>' +
      '<p class="big">60 seconds · 3 lives</p>' +
      '<button id="startBtn">▶ Start game</button>' +
      '<p>Move with mouse or ← → keys</p>'
    );
    var btn = document.getElementById('startBtn');
    if (btn) btn.addEventListener('click', function (e) { e.stopPropagation(); startGame(); });
  }

  function gameOverScreen() {
    state = 'over';
    var best = score;
    showOverlay(
      '<h2>🌠 Time up!</h2>' +
      '<p class="big">Final score: ' + score + '</p>' +
      '<p>Stars caught: ' + starCount + ' &nbsp;·&nbsp; Lives left: ' + lives + '</p>' +
      '<p>' + (score >= 200 ? 'Amazing — you are a star magnet!' : score >= 100 ? 'Nice catching!' : 'Give it another go!') + '</p>' +
      '<button id="againBtn">↻ Play again</button>' +
      '<p>Press R to restart</p>'
    );
    var btn = document.getElementById('againBtn');
    if (btn) btn.addEventListener('click', function (e) { e.stopPropagation(); startGame(); });
  }

  function startGame() {
    score = 0; lives = 3; timeLeft = DURATION; starCount = 0;
    items = []; particles = []; spawnTimer = 0; elapsed = 0;
    basket.x = W / 2;
    updateHud();
    hideOverlay();
    state = 'playing';
    lastTs = performance.now();
  }

  function updateHud() {
    scoreEl.textContent = score;
    timeEl.textContent = Math.ceil(timeLeft);
    livesEl.textContent = lives;
  }

  function spawnItem() {
    var bombChance = Math.min(0.12 + elapsed / 300, 0.30);
    var kind = Math.random() < bombChance ? 'bomb' : 'star';
    var speed = 150 + elapsed * 3.2 + Math.random() * 90;
    items.push({
      x: 30 + Math.random() * (W - 60),
      y: -30,
      vy: Math.min(speed, 460),
      kind: kind,
      r: kind === 'bomb' ? 17 : 20,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3
    });
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 180;
      particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.6, color: color });
    }
  }

  function update(dt) {
    elapsed += dt;
    timeLeft = Math.max(0, DURATION - elapsed);
    if (timeLeft <= 0) { updateHud(); gameOverScreen(); return; }

    // Basket movement: keys, then mouse (stored as target), then autoplay.
    var move = 0;
    if (keys.ArrowLeft || keys.KeyA) move -= 1;
    if (keys.ArrowRight || keys.KeyD) move += 1;
    basket.x += move * basket.speed * dt;
    if (typeof basket.targetX === 'number') {
      basket.x += (basket.targetX - basket.x) * Math.min(1, dt * 14);
    }
    if (AUTOPLAY && items.length) {
      var nearest = null;
      for (var i = 0; i < items.length; i++) {
        if (items[i].kind === 'star' && (!nearest || items[i].y > nearest.y)) nearest = items[i];
      }
      if (nearest) basket.x += (nearest.x - basket.x) * Math.min(1, dt * 10);
    }
    basket.x = Math.max(basket.w / 2, Math.min(W - basket.w / 2, basket.x));

    // Spawn faster as time goes on.
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnItem();
      spawnTimer = Math.max(0.28, 0.85 - elapsed * 0.008);
    }

    // Fall + catch / miss.
    for (var j = items.length - 1; j >= 0; j--) {
      var it = items[j];
      it.y += it.vy * dt;
      it.rot += it.spin * dt;
      var bx = basket.x, by = GROUND - basket.h / 2;
      var caught = Math.abs(it.x - bx) < basket.w / 2 + 6 && Math.abs(it.y - by) < basket.h / 2 + it.r;
      if (caught) {
        if (it.kind === 'star') {
          score += 10; starCount++;
          burst(it.x, it.y, '#ffd94d', 14);
        } else {
          lives -= 1;
          burst(it.x, it.y, '#ff5a5a', 20);
          if (lives <= 0) { items.splice(j, 1); updateHud(); gameOverScreen(); return; }
        }
        items.splice(j, 1);
      } else if (it.y > H + 30) {
        if (it.kind === 'star') { lives -= 1; burst(it.x, H - 8, '#9d97cc', 6); }
        items.splice(j, 1);
        if (lives <= 0) { updateHud(); gameOverScreen(); return; }
      }
    }

    for (var k = particles.length - 1; k >= 0; k--) {
      var p = particles[k];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(k, 1);
    }
    updateHud();
  }

  function drawStar(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#ffd94d';
    ctx.strokeStyle = '#ff9d00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.45;
      var a = i * Math.PI / 5 - Math.PI / 2;
      var px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawBomb(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#2b2b33';
    ctx.strokeStyle = '#55555f';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff5a5a';
    ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.35, r * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.5, -r * 1.5, r * 0.8, -r * 1.2); ctx.stroke();
    ctx.restore();
  }

  function drawBasket() {
    var x = basket.x - basket.w / 2, y = GROUND - basket.h;
    ctx.fillStyle = '#c47b2d';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + basket.w, y);
    ctx.lineTo(x + basket.w - 12, y + basket.h);
    ctx.lineTo(x + 12, y + basket.h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5420';
    ctx.fillRect(x, y, basket.w, 6);
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(basket.x, y - 4, 5, 0, Math.PI * 2); ctx.fill();
  }

  function drawBackground() {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    // A few fixed background stars (seeded positions, drawn from a static list).
    for (var i = 0; i < 40; i++) {
      var sx = (i * 137.5) % W, sy = (i * 89.3) % 260;
      ctx.globalAlpha = 0.25 + (i % 3) * 0.2;
      ctx.fillRect(sx, sy, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
    // Moon.
    ctx.fillStyle = '#f4f1ff';
    ctx.beginPath(); ctx.arc(W - 90, 70, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9d2f2';
    ctx.beginPath(); ctx.arc(W - 102, 60, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W - 78, 82, 6, 0, Math.PI * 2); ctx.fill();
    // Ground.
    ctx.fillStyle = '#1d3a24';
    ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = '#2c5a34';
    ctx.fillRect(0, GROUND, W, 4);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawBackground();
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.kind === 'star') drawStar(it.x, it.y, it.r, it.rot);
      else drawBomb(it.x, it.y, it.r, it.rot);
    }
    for (var j = 0; j < particles.length; j++) {
      var p = particles[j];
      ctx.globalAlpha = Math.max(0, p.life / 0.6);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawBasket();
  }

  function loop(ts) {
    var dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
    lastTs = ts;
    if (state === 'playing') update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Input.
  window.addEventListener('keydown', function (e) {
    keys[e.code] = true;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (state !== 'playing') startGame();
    }
    if (e.code === 'KeyR' && state !== 'start') startGame();
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    basket.targetX = (e.clientX - rect.left) / rect.width * W;
  });
  canvas.addEventListener('click', function () {
    if (state !== 'playing') startGame();
  });
  overlay.addEventListener('click', function () {
    if (state !== 'playing') startGame();
  });

  // Screenshot staging (?state=over&score=120) and autoplay (?autoplay=1).
  if (params.get('state') === 'over') {
    score = parseInt(params.get('score') || '120', 10) || 120;
    starCount = Math.floor(score / 10);
    lives = 1;
    timeLeft = 0;
    updateHud();
    gameOverScreen();
  } else {
    startScreen();
  }
  if (AUTOPLAY) startGame();
  updateHud();
  requestAnimationFrame(loop);
})();
