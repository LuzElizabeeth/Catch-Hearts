const game = document.getElementById("game");
const world = document.getElementById("world");
const player = document.getElementById("player");
const scoreText = document.getElementById("score");
const livesText = document.getElementById("lives");
const timeText = document.getElementById("time");
const door = document.getElementById("door");
const message = document.getElementById("message");

let keys = {};
let score = 0;
let lives = 3;
let time = 60;
let gameOver = false;

let playerData = {
  x: 30,
  y: 310,
  width: 42,
  height: 78,
  velocityX: 0,
  velocityY: 0,
  speed: 5,
  jumpPower: 15,
  onGround: false
};

const platforms = [
  { x: 0, y: 390, w: 1800, h: 40 },
  { x: 180, y: 310, w: 190, h: 28 },
  { x: 480, y: 250, w: 170, h: 28 },
  { x: 760, y: 190, w: 170, h: 28 },
  { x: 1050, y: 300, w: 180, h: 28 },
  { x: 1320, y: 230, w: 170, h: 28 },
  { x: 1550, y: 320, w: 180, h: 28 }
];

const hearts = [
  { x: 230, y: 265, collected: false },
  { x: 520, y: 205, collected: false },
  { x: 805, y: 145, collected: false },
  { x: 1095, y: 255, collected: false },
  { x: 1370, y: 185, collected: false }
];

const enemies = [
  { x: 400, y: 350, min: 390, max: 620, speed: 2 },
  { x: 900, y: 350, min: 850, max: 1120, speed: 2.5 },
  { x: 1250, y: 350, min: 1230, max: 1500, speed: 2.2 }
];

document.addEventListener("keydown", function (event) {
  keys[event.key] = true;
});

document.addEventListener("keyup", function (event) {
  keys[event.key] = false;
});

function createWorld() {
  document.querySelectorAll(".platform, .heart, .enemy").forEach(function (element) {
    element.remove();
  });

  platforms.forEach(function (platform) {
    const div = document.createElement("div");
    div.className = "platform";
    div.style.left = platform.x + "px";
    div.style.top = platform.y + "px";
    div.style.width = platform.w + "px";
    div.style.height = platform.h + "px";
    world.appendChild(div);
  });

  hearts.forEach(function (heart) {
    const div = document.createElement("div");
    div.className = "heart";
    div.textContent = "💗";
    div.style.left = heart.x + "px";
    div.style.top = heart.y + "px";
    world.appendChild(div);
    heart.element = div;
  });

  enemies.forEach(function (enemy) {
    const div = document.createElement("div");
    div.className = "enemy";
    div.textContent = "💔";
    div.style.left = enemy.x + "px";
    div.style.top = enemy.y + "px";
    world.appendChild(div);
    enemy.element = div;
  });
}

function updatePlayer() {
  playerData.velocityX = 0;

  if (keys["ArrowRight"]) {
    playerData.velocityX = playerData.speed;
  }

  if (keys["ArrowLeft"]) {
    playerData.velocityX = -playerData.speed;
  }

  if ((keys["ArrowUp"] || keys[" "]) && playerData.onGround) {
    playerData.velocityY = -playerData.jumpPower;
    playerData.onGround = false;
  }

  playerData.velocityY += 0.7;

  playerData.x += playerData.velocityX;
  playerData.y += playerData.velocityY;

  playerData.x = Math.max(0, Math.min(playerData.x, 1800 - playerData.width));

  playerData.onGround = false;

  platforms.forEach(function (platform) {
    const isTouchingPlatform =
      playerData.x < platform.x + platform.w &&
      playerData.x + playerData.width > platform.x &&
      playerData.y + playerData.height > platform.y &&
      playerData.y + playerData.height < platform.y + platform.h + 18 &&
      playerData.velocityY >= 0;

    if (isTouchingPlatform) {
      playerData.y = platform.y - playerData.height;
      playerData.velocityY = 0;
      playerData.onGround = true;
    }
  });

  if (playerData.y > game.clientHeight) {
    loseLife();
  }

  player.style.left = playerData.x + "px";
  player.style.top = playerData.y + "px";

  player.classList.toggle("walking", playerData.velocityX !== 0);

  const cameraX = Math.min(
    Math.max(playerData.x - game.clientWidth / 2, 0),
    1800 - game.clientWidth
  );

  world.style.transform = "translateX(" + -cameraX + "px)";
}

function updateEnemies() {
  enemies.forEach(function (enemy) {
    enemy.x += enemy.speed;

    if (enemy.x <= enemy.min || enemy.x >= enemy.max) {
      enemy.speed *= -1;
    }

    enemy.element.style.left = enemy.x + "px";

    if (collides(playerData, { x: enemy.x, y: enemy.y, w: 34, h: 34 })) {
      loseLife();
    }
  });
}

function checkHearts() {
  hearts.forEach(function (heart) {
    if (
      !heart.collected &&
      collides(playerData, { x: heart.x, y: heart.y, w: 30, h: 30 })
    ) {
      heart.collected = true;
      heart.element.style.display = "none";
      score++;
      scoreText.textContent = score;

      if (score === 5) {
        door.classList.add("open");
      }
    }
  });
}

function checkDoor() {
  if (
    score >= 5 &&
    collides(playerData, { x: 1660, y: 290, w: 70, h: 90 })
  ) {
    winGame();
  }
}

function collides(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.width > b.x &&
    a.y < b.y + b.h &&
    a.y + a.height > b.y
  );
}

function loseLife() {
  if (gameOver) return;

  lives--;
  livesText.textContent = lives;

  playerData.x = 30;
  playerData.y = 310;
  playerData.velocityX = 0;
  playerData.velocityY = 0;

  if (lives <= 0) {
    endGame("Perdiste tus vidas 😭<br><br>Pero igual eres mi persona favorita 💗");
  }
}

function winGame() {
  endGame(`
    ¡Escapaste del Reino del Amor! 💘<br><br>
    Ganaste porque juntaste todos los corazones que representan lo mucho que te amo.<br><br>
    Gracias por hacerme feliz. Eres mi persona especial 💗
  `);
}

function endGame(text) {
  gameOver = true;
  message.innerHTML = text;
  message.classList.remove("hidden");
}

function updateTimer() {
  if (gameOver) return;

  time--;
  timeText.textContent = time;

  if (time <= 0) {
    endGame("Se acabó el tiempo 😭<br><br>Todavía tienes otra oportunidad, mi amor 💗");
  }
}

function restartGame() {
  location.reload();
}

createWorld();
gameLoop();
setInterval(updateTimer, 1000);

function gameLoop() {
  if (!gameOver) {
    updatePlayer();
    updateEnemies();
    checkHearts();
    checkDoor();
  }

  requestAnimationFrame(gameLoop);
}