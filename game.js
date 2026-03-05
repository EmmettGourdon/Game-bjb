const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const livesEl = document.getElementById('lives');
const restartBtn = document.getElementById('restart');

const input = {
  left: false,
  right: false,
};

const state = {
  running: true,
  score: 0,
  lives: 3,
  best: Number(localStorage.getItem('asteroidBest') || 0),
  player: {
    x: canvas.width / 2,
    y: canvas.height - 42,
    width: 44,
    height: 20,
    speed: 340,
  },
  asteroids: [],
  spawnTimer: 0,
  spawnEvery: 0.72,
  elapsed: 0,
};

bestEl.textContent = state.best;

function resetGame() {
  state.running = true;
  state.score = 0;
  state.lives = 3;
  state.asteroids.length = 0;
  state.spawnTimer = 0;
  state.elapsed = 0;
  state.spawnEvery = 0.72;
  state.player.x = canvas.width / 2;
  updateHud();
}

function updateHud() {
  scoreEl.textContent = state.score;
  livesEl.textContent = state.lives;
  if (state.score > state.best) {
    state.best = state.score;
    bestEl.textContent = state.best;
    localStorage.setItem('asteroidBest', String(state.best));
  }
}

function spawnAsteroid() {
  const radius = 10 + Math.random() * 14;
  state.asteroids.push({
    x: radius + Math.random() * (canvas.width - radius * 2),
    y: -radius - 6,
    radius,
    speed: 120 + Math.random() * 150 + state.elapsed * 2,
  });
}

function intersects(player, rock) {
  const closestX = Math.max(player.x, Math.min(rock.x, player.x + player.width));
  const closestY = Math.max(player.y, Math.min(rock.y, player.y + player.height));
  const dx = rock.x - closestX;
  const dy = rock.y - closestY;
  return dx * dx + dy * dy < rock.radius * rock.radius;
}

function update(dt) {
  if (!state.running) return;

  state.elapsed += dt;
  state.spawnTimer += dt;

  if (input.left) state.player.x -= state.player.speed * dt;
  if (input.right) state.player.x += state.player.speed * dt;

  state.player.x = Math.max(0, Math.min(canvas.width - state.player.width, state.player.x));

  if (state.spawnTimer >= state.spawnEvery) {
    state.spawnTimer = 0;
    spawnAsteroid();
    state.spawnEvery = Math.max(0.25, state.spawnEvery - 0.008);
  }

  for (let i = state.asteroids.length - 1; i >= 0; i -= 1) {
    const rock = state.asteroids[i];
    rock.y += rock.speed * dt;

    if (intersects(state.player, rock)) {
      state.asteroids.splice(i, 1);
      state.lives -= 1;
      if (state.lives <= 0) {
        state.running = false;
      }
      continue;
    }

    if (rock.y - rock.radius > canvas.height) {
      state.asteroids.splice(i, 1);
      state.score += 1;
    }
  }

  updateHud();
}

function drawPlayer() {
  const p = state.player;
  ctx.fillStyle = '#53b8ff';
  ctx.fillRect(p.x, p.y, p.width, p.height);
  ctx.fillStyle = '#d9f2ff';
  ctx.fillRect(p.x + 8, p.y - 6, p.width - 16, 6);
}

function drawAsteroids() {
  state.asteroids.forEach((rock) => {
    ctx.beginPath();
    ctx.fillStyle = '#f8a44e';
    ctx.arc(rock.x, rock.y, rock.radius, 0, Math.PI * 2);
    ctx.fill();
  });
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  for (let i = 0; i < 30; i += 1) {
    const y = (i * 37 + state.elapsed * 30) % canvas.height;
    ctx.beginPath();
    ctx.moveTo((i * 83) % canvas.width, y);
    ctx.lineTo(((i * 83) % canvas.width) + 1, y + 1);
    ctx.stroke();
  }

  drawPlayer();
  drawAsteroids();

  if (!state.running) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 8);
    ctx.font = '18px sans-serif';
    ctx.fillText('Press Restart to play again', canvas.width / 2, canvas.height / 2 + 28);
  }
}

const keyMap = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

window.addEventListener('keydown', (event) => {
  const mapped = keyMap[event.code];
  if (mapped) {
    input[mapped] = true;
    event.preventDefault();
  }
});

window.addEventListener('keyup', (event) => {
  const mapped = keyMap[event.code];
  if (mapped) {
    input[mapped] = false;
    event.preventDefault();
  }
});

restartBtn.addEventListener('click', resetGame);

let prev = performance.now();
function gameLoop(now) {
  const dt = Math.min((now - prev) / 1000, 0.05);
  prev = now;
  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

resetGame();
requestAnimationFrame(gameLoop);
