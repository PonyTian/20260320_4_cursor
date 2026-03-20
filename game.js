const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("best-score");
const stateTextEl = document.getElementById("state-text");

const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const restartBtn = document.getElementById("restart-btn");

const CELL_COUNT = 24;
const CELL_SIZE = canvas.width / CELL_COUNT;
const TICK_MS = 120;

const KEY_DIR_MAP = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

let snake = [];
let direction = { x: 1, y: 0 };
let queuedDirection = { x: 1, y: 0 };
let food = { x: 0, y: 0 };
let timer = null;
let isRunning = false;
let isPaused = false;
let score = 0;
let bestScore = Number(localStorage.getItem("snake-best-score") || 0);

bestScoreEl.textContent = String(bestScore);

function resetGame() {
  snake = [
    { x: 9, y: 12 },
    { x: 8, y: 12 },
    { x: 7, y: 12 },
  ];
  direction = { x: 1, y: 0 };
  queuedDirection = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = "0";
  spawnFood();
  draw();
}

function spawnFood() {
  let nextFood = null;

  while (!nextFood) {
    const candidate = {
      x: Math.floor(Math.random() * CELL_COUNT),
      y: Math.floor(Math.random() * CELL_COUNT),
    };

    const overlapSnake = snake.some(
      (segment) => segment.x === candidate.x && segment.y === candidate.y
    );
    if (!overlapSnake) {
      nextFood = candidate;
    }
  }

  food = nextFood;
}

function updateScore(value) {
  score = value;
  scoreEl.textContent = String(score);

  if (score > bestScore) {
    bestScore = score;
    bestScoreEl.textContent = String(bestScore);
    localStorage.setItem("snake-best-score", String(bestScore));
  }
}

function setStateText(text) {
  stateTextEl.textContent = text;
}

function startGame() {
  if (isRunning) {
    return;
  }

  isRunning = true;
  isPaused = false;
  setStateText("游戏进行中");
  timer = setInterval(tick, TICK_MS);
}

function pauseGame() {
  if (!isRunning || isPaused) {
    return;
  }
  isPaused = true;
  clearInterval(timer);
  timer = null;
  setStateText("已暂停");
}

function resumeGame() {
  if (!isRunning || !isPaused) {
    return;
  }
  isPaused = false;
  setStateText("游戏进行中");
  timer = setInterval(tick, TICK_MS);
}

function togglePause() {
  if (!isRunning) {
    return;
  }
  if (isPaused) {
    resumeGame();
  } else {
    pauseGame();
  }
}

function endGame() {
  clearInterval(timer);
  timer = null;
  isRunning = false;
  isPaused = false;
  setStateText(`游戏结束，得分 ${score}（按重开再来）`);
}

function restartGame() {
  clearInterval(timer);
  timer = null;
  isRunning = false;
  isPaused = false;
  resetGame();
  setStateText("按下开始");
}

function isOppositeDirection(a, b) {
  return a.x === -b.x && a.y === -b.y;
}

function tick() {
  direction = queuedDirection;

  const head = snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };

  const hitWall =
    nextHead.x < 0 ||
    nextHead.x >= CELL_COUNT ||
    nextHead.y < 0 ||
    nextHead.y >= CELL_COUNT;

  const hitBody = snake.some(
    (segment) => segment.x === nextHead.x && segment.y === nextHead.y
  );

  if (hitWall || hitBody) {
    endGame();
    draw();
    return;
  }

  snake.unshift(nextHead);

  const eatFood = nextHead.x === food.x && nextHead.y === food.y;
  if (eatFood) {
    updateScore(score + 1);
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
}

function drawGrid() {
  ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= CELL_COUNT; i += 1) {
    const p = i * CELL_SIZE;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(canvas.width, p);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const isHead = index === 0;
    ctx.fillStyle = isHead ? "#22c55e" : "#16a34a";
    ctx.fillRect(
      segment.x * CELL_SIZE + 1,
      segment.y * CELL_SIZE + 1,
      CELL_SIZE - 2,
      CELL_SIZE - 2
    );
  });
}

function drawFood() {
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(
    food.x * CELL_SIZE + CELL_SIZE / 2,
    food.y * CELL_SIZE + CELL_SIZE / 2,
    CELL_SIZE * 0.38,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawFood();
  drawSnake();
}

function handleKeydown(event) {
  const candidate = KEY_DIR_MAP[event.key];
  if (!candidate) {
    return;
  }

  event.preventDefault();

  if (!isRunning) {
    startGame();
  }

  if (!isOppositeDirection(candidate, direction)) {
    queuedDirection = candidate;
  }
}

document.addEventListener("keydown", handleKeydown);

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);
restartBtn.addEventListener("click", restartGame);

resetGame();
