 const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let frames = 0;
const DEGREE = Math.PI / 180;

const state = {
  current: 0,
  getReady: 0,
  game: 1,
  over: 2
};

document.addEventListener("keydown", function () {
  switch (state.current) {
    case state.getReady:
      state.current = state.game;
      break;
    case state.game:
      bird.flap();
      break;
    case state.over:
      pipes.reset();
      bird.reset();
      score.reset();
      state.current = state.getReady;
      break;
  }
});

const bird = {
  x: 50,
  y: 150,
  w: 34,
  h: 26,
  radius: 12,
  gravity: 0.25,
  jump: 4.6,
  speed: 0,
  rotation: 0,
  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
  flap() {
    this.speed = -this.jump;
  },
  update() {
    if (state.current === state.getReady) {
      this.y = 150;
      this.rotation = 0;
    } else {
      this.speed += this.gravity;
      this.y += this.speed;

      if (this.y + this.radius >= canvas.height) {
        this.y = canvas.height - this.radius;
        if (state.current === state.game) {
          state.current = state.over;
        }
      }

      this.rotation = this.speed >= this.jump ? 90 * DEGREE : -25 * DEGREE;
    }
  },
  reset() {
    this.speed = 0;
    this.y = 150;
  }
};

const pipes = {
  position: [],
  top: { y: 0, w: 50, h: 200 },
  bottom: { y: 300, w: 50, h: 300 },
  gap: 120,
  dx: 2,
  draw() {
    for (let i = 0; i < this.position.length; i++) {
      let p = this.position[i];
      ctx.fillStyle = "green";
      ctx.fillRect(p.x, p.y, this.top.w, this.top.h);
      ctx.fillRect(p.x, p.y + this.top.h + this.gap, this.bottom.w, this.bottom.h);
    }
  },
  update() {
    if (state.current !== state.game) return;

    if (frames % 100 === 0) {
      let y = this.top.y - Math.floor(Math.random() * 100);
      this.position.push({ x: canvas.width, y: y });
    }

    for (let i = 0; i < this.position.length; i++) {
      let p = this.position[i];
      p.x -= this.dx;

      let bottomPipeY = p.y + this.top.h + this.gap;
      if (
        bird.x + bird.radius > p.x &&
        bird.x - bird.radius < p.x + this.top.w &&
        (bird.y - bird.radius < p.y + this.top.h ||
         bird.y + bird.radius > bottomPipeY)
      ) {
        state.current = state.over;
      }

      if (p.x + this.top.w <= 0) {
        this.position.shift();
        score.value++;
        score.best = Math.max(score.best, score.value);
        localStorage.setItem("best", score.best);
      }
    }
  },
  reset() {
    this.position = [];
  }
};

const score = {
  value: 0,
  best: parseInt(localStorage.getItem("best")) || 0,
  draw() {
    ctx.fillStyle = "#000";
    ctx.font = "20px Arial";
    if (state.current === state.game) {
      ctx.fillText(`Score: ${this.value}`, 10, 25);
    } else if (state.current === state.over) {
      ctx.fillText(`Game Over!`, 120, 200);
      ctx.fillText(`Score: ${this.value}`, 120, 230);
      ctx.fillText(`Best: ${this.best}`, 120, 260);
      ctx.fillText(`Press any key to restart`, 80, 300);
    } else {
      ctx.fillText(`Press any key to start`, 90, 250);
    }
  },
  reset() {
    this.value = 0;
  }
};

function draw() {
  ctx.fillStyle = "#70c5ce";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  bird.draw();
  pipes.draw();
  score.draw();
}

function update() {
  bird.update();
  pipes.update();
}

function loop() {
  update();
  draw();
  frames++;
  requestAnimationFrame(loop);
}

loop();
