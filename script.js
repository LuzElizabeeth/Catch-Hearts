const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const game = document.getElementById("game");
const world = document.getElementById("world");
const player = document.getElementById("player");
const scoreText = document.getElementById("score");
const livesText = document.getElementById("lives");
const timeText = document.getElementById("time");
const keyStatus = document.getElementById("key-status");
const door = document.getElementById("door");
const keyElement = document.getElementById("key");
const message = document.getElementById("message");
const floatingText = document.getElementById("floating-text");

let keys = {};
let score = 0;
let lives = 3;
let time = 90;
let hasKey = false;
let gameOver = false;
let timerStarted = false;

let playerData = {
  x: 30,
  y: 310,
  width: 44,
  height: 82,
  velocityX: 0,
  velocityY: 0,
  speed: 5.5,
  jumpPower: 15.5,
  onGround: false
};

const platforms = [
  { x: 0, y: 390, w: 2200, h: 40 },
  { x: 180, y: 310, w: 190, h: 28 },
  { x: 470, y: 250, w: 170, h: 28 },
  { x: 740, y: 190, w: 170, h: 28 },
  { x: 1030, y: 300, w: 180, h: 28 },
  { x: 1320, y: 240, w: 180, h: 28 },
  { x: 1560, y: 230, w: 170, h: 28 },
  { x: 1800, y: 315, w: 170, h: 28 }
];

const hearts = [
  { x: 230, y: 265, text: "Me haces feliz 💗", collected: false },
  { x: 515, y: 205, text: "Eres mi persona favorita 💘", collected: false },
  { x: 785, y: 145, text: "Contigo todo es bonito ✨", collected: false },
  { x: 1085, y: 255, text: "Gracias por existir 🥺", collected: false },
  { x: 1365, y: 195, text: "Te amo muchísimo 💞", collected: false }
];

const enemies = [
  { x: 400, y: 350, min: 390, max: 620, speed: 2 },
  { x: 900, y: 350, min: 850, max: 1120, speed: 2.5 },
  { x: 1240, y: 350, min: 1220, max: 1500, speed: 2.2 },
  { x: 1720, y: 350, min: 1700, max: 1950, speed: 2.8 }
];

document.addEventListener("keydown", function (event) {
  keys[event.key] = true;
});

document.addEventListener("keyup", function (event) {
  keys[event.key] = false;
});

function startGame() {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  if (!timerStarted) {
    timerStarted = true;
    setInterval(updateTimer, 1000);
  }
}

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

  playerData.x = Math.max(0, Math.min(playerData.x, 2200 - playerData.width));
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
    2200 - game.clientWidth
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
      showFloatingText(heart.text);
    }
  });
}

function checkKey() {
  if (
    !hasKey &&
    collides(playerData, { x: 1610, y: 180, w: 36, h: 36 })
  ) {
    hasKey = true;
    keyElement.style.display = "none";
    keyStatus.textContent = "Sí";
    showFloatingText("Encontraste la llave de mi corazón 🔑💗");

    if (score >= 5) {
      door.classList.add("open");
    }
  }
}

function checkDoor() {
  if (
    score >= 5 &&
    hasKey &&
    collides(playerData, { x: 2050, y: 290, w: 70, h: 90 })
  ) {
    winGame();
  }

  if (
    score < 5 &&
    collides(playerData, { x: 2050, y: 290, w: 70, h: 90 })
  ) {
    showFloatingText("Aún faltan corazones 💗");
  }

  if (
    score >= 5 &&
    !hasKey &&
    collides(playerData, { x: 2050, y: 290, w: 70, h: 90 })
  ) {
    showFloatingText("Necesitas la llave 🔑");
  }

  if (score >= 5 && hasKey) {
    door.classList.add("open");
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
  showFloatingText("Cuidado, mi amor 😭");

  playerData.x = 30;
  playerData.y = 310;
  playerData.velocityX = 0;
  playerData.velocityY = 0;

  if (lives <= 0) {
    endGame(`
      <h2>Perdiste tus vidas 😭</h2>
      <p>Pero no pasa nada, porque para mí siempre ganas.</p>
      <p>Eres mi persona favorita y puedes intentarlo otra vez 💗</p>
      <button onclick="restartGame()">Jugar otra vez</button>
    `);
  }
}

function winGame() {
  endGame(`
    <h2>¡Escapaste del Reino del Amor! 💘</h2>
    <p>Juntaste todos los corazones y encontraste la llave.</p>
    <p>
      Esta aventura era para recordarte que te amo muchísimo,
      que me haces muy feliz y que eres una de las personas más bonitas de mi vida.
    </p>
    <p>
      Gracias por existir, por hacerme sonreír y por ser tú.
      Este jueguito es pequeño, pero está hecho con mucho amor para ti 💗
    </p>
    <button onclick="restartGame()">Jugar otra vez</button>
  `);
}

function endGame(text) {
  gameOver = true;
  message.innerHTML = text;
  message.classList.remove("hidden");
}

function showFloatingText(text) {
  floatingText.textContent = text;
  floatingText.style.opacity = "1";

  setTimeout(function () {
    floatingText.style.opacity = "0";
  }, 1500);
}

function updateTimer() {
  if (gameOver || gameScreen.classList.contains("hidden")) return;

  time--;
  timeText.textContent = time;

  if (time <= 0) {
    endGame(`
      <h2>Se acabó el tiempo 😭</h2>
      <p>Pero todavía tienes otra oportunidad, mi amor 💗</p>
      <button onclick="restartGame()">Jugar otra vez</button>
    `);
  }
}

function restartGame() {
  location.reload();
}

function gameLoop() {
  if (!gameOver && !gameScreen.classList.contains("hidden")) {
    updatePlayer();
    updateEnemies();
    checkHearts();
    checkKey();
    checkDoor();
  }

  requestAnimationFrame(gameLoop);
}

createWorld();
gameLoop();