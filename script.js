const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const game = document.getElementById("game");
const world = document.getElementById("world");
const player = document.getElementById("player");
const scoreText = document.getElementById("score");
const scoreGoalText = document.getElementById("score-goal");
const livesText = document.getElementById("lives");
const timeText = document.getElementById("time");
const levelText = document.getElementById("level-text");
const keyStatus = document.getElementById("key-status");
const chestStatus = document.getElementById("chest-status");
const chestGoalText = document.getElementById("chest-goal");
const castle = document.getElementById("castle");
const keyElement = document.getElementById("key");
const message = document.getElementById("message");
const questionBox = document.getElementById("question-box");
const floatingText = document.getElementById("floating-text");
const pauseButton = document.getElementById("pause-button");
const musicButton = document.getElementById("music-button");

let keys = {};
let level = 1;
let score = 0;
let lives = 3;
let time = 100;
let hasKey = false;
let openedChests = 0;
let gameOver = false;
let paused = false;
let musicOn = true;
let timerStarted = false;
let finalQuestionShown = false;
let musicInterval = null;
let audioContext = null;

const backgroundMusic = document.getElementById("background-music");
const heartSound = document.getElementById("heart-sound");
const jumpSound = document.getElementById("jump-sound");
const winSound = document.getElementById("win-sound");
let rainInterval = null;
let fireworksInterval = null;

let playerData = {
  x: 30,
  y: 310,
  width: 44,
  height: 82,
  velocityX: 0,
  velocityY: 0,
  speed: 5.8,
  jumpPower: 15.8,
  onGround: false
};

const levelData = {
  1: {
    worldWidth: 2400,
    time: 100,
    scoreGoal: 5,
    chestGoal: 3,
    key: { x: 1610, y: 180 },
    castle: { x: 2150, y: 180 },
    doorCollision: { x: 2247, y: 320, w: 56, h: 78 },
    worldClass: "level-one",
    platforms: [
      { x: 0, y: 390, w: 2400, h: 40 },
      { x: 180, y: 310, w: 190, h: 28 },
      { x: 470, y: 250, w: 170, h: 28 },
      { x: 740, y: 190, w: 170, h: 28 },
      { x: 1030, y: 300, w: 180, h: 28 },
      { x: 1320, y: 240, w: 180, h: 28 },
      { x: 1560, y: 230, w: 170, h: 28 },
      { x: 1800, y: 315, w: 170, h: 28 }
    ],
    hearts: [
      { x: 230, y: 265, text: "Me haces feliz 💗" },
      { x: 515, y: 205, text: "Eres mi persona favorita 💘" },
      { x: 785, y: 145, text: "Contigo todo es bonito ✨" },
      { x: 1085, y: 255, text: "Gracias por existir 🥺" },
      { x: 1365, y: 195, text: "Te amo muchísimo 💞" }
    ],
    chests: [
      { x: 350, y: 350, text: "Cofre 1: Tu sonrisa es mi parte favorita del día 💗" },
      { x: 1180, y: 255, text: "Cofre 2: Me encanta compartir momentos contigo ✨" },
      { x: 1880, y: 270, text: "Cofre 3: Eres mi lugar seguro 💘" }
    ],
    enemies: [
      { x: 400, y: 350, min: 390, max: 620, speed: 2 },
      { x: 900, y: 350, min: 850, max: 1120, speed: 2.5 },
      { x: 1240, y: 350, min: 1220, max: 1500, speed: 2.2 },
      { x: 1720, y: 350, min: 1700, max: 1950, speed: 2.8 }
    ],
    trees: [80, 670, 1490, 2010]
  },

  2: {
    worldWidth: 2600,
    time: 120,
    scoreGoal: 7,
    chestGoal: 4,
    key: { x: 1900, y: 135 },
    castle: { x: 2350, y: 180 },
    doorCollision: { x: 2447, y: 320, w: 56, h: 78 },
    worldClass: "level-two",
    platforms: [
      { x: 0, y: 390, w: 2600, h: 40, stone: true },
      { x: 200, y: 315, w: 160, h: 28, stone: true },
      { x: 460, y: 250, w: 160, h: 28, stone: true },
      { x: 720, y: 185, w: 160, h: 28, stone: true },
      { x: 980, y: 270, w: 180, h: 28, stone: true },
      { x: 1280, y: 210, w: 160, h: 28, stone: true },
      { x: 1560, y: 280, w: 170, h: 28, stone: true },
      { x: 1850, y: 185, w: 170, h: 28, stone: true },
      { x: 2150, y: 315, w: 170, h: 28, stone: true }
    ],
    hearts: [
      { x: 240, y: 270, text: "Nivel 2: sigues avanzando por mi corazón 💗" },
      { x: 500, y: 205, text: "Me encanta cuando estás conmigo 💘" },
      { x: 760, y: 140, text: "Eres mi aventura favorita ✨" },
      { x: 1030, y: 225, text: "Tú haces bonito mi mundo 🥺" },
      { x: 1320, y: 165, text: "Nunca olvides cuánto te amo 💞" },
      { x: 1600, y: 235, text: "Eres mi final feliz 💗" },
      { x: 2200, y: 270, text: "Ya casi llegas, mi amor 🏰" }
    ],
    chests: [
      { x: 600, y: 350, text: "Cofre 1: Me haces sentir segura 💌" },
      { x: 1130, y: 225, text: "Cofre 2: Me encantas más de lo que imaginas 💗" },
      { x: 1700, y: 350, text: "Cofre 3: Gracias por ser tú ✨" },
      { x: 2250, y: 270, text: "Cofre 4: Esta aventura la hice con todo mi amor 💘" }
    ],
    enemies: [
      { x: 390, y: 350, min: 360, max: 650, speed: 2.4 },
      { x: 850, y: 350, min: 800, max: 1080, speed: 2.8 },
      { x: 1450, y: 350, min: 1400, max: 1700, speed: 2.6 },
      { x: 1980, y: 350, min: 1950, max: 2300, speed: 3 }
    ],
    trees: [90, 340, 690, 1180, 1760, 2320]
  }
};

let platforms = [];
let hearts = [];
let chests = [];
let enemies = [];

document.addEventListener("keydown", function (event) {
  keys[event.key] = true;

  if (event.key.toLowerCase() === "p") {
    togglePause();
  }
});

document.addEventListener("keyup", function (event) {
  keys[event.key] = false;
});

function startGame() {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  loadLevel(1);
  startMusic();

  if (!timerStarted) {
    timerStarted = true;
    setInterval(updateTimer, 1000);
  }
}

function loadLevel(levelNumber) {
  level = levelNumber;
  const data = levelData[level];

  score = 0;
  hasKey = false;
  openedChests = 0;
  finalQuestionShown = false;
  gameOver = false;
  paused = false;

  time = data.time;
  platforms = data.platforms;
  hearts = data.hearts.map(h => ({ ...h, collected: false }));
  chests = data.chests.map(c => ({ ...c, opened: false }));
  enemies = data.enemies.map(e => ({ ...e }));

  playerData.x = 30;
  playerData.y = 310;
  playerData.velocityX = 0;
  playerData.velocityY = 0;

  levelText.textContent = level;
  scoreText.textContent = score;
  scoreGoalText.textContent = data.scoreGoal;
  livesText.textContent = lives;
  timeText.textContent = time;
  keyStatus.textContent = "No";
  chestStatus.textContent = openedChests;
  chestGoalText.textContent = data.chestGoal;
  pauseButton.textContent = "Pausar";

  message.classList.add("hidden");
  questionBox.classList.add("hidden");
  castle.classList.remove("open");

  world.style.width = data.worldWidth + "px";
  world.className = data.worldClass;

  keyElement.style.left = data.key.x + "px";
  keyElement.style.top = data.key.y + "px";
  keyElement.style.display = "block";

  castle.style.left = data.castle.x + "px";
  castle.style.top = data.castle.y + "px";

  createWorld();
  showFloatingText("Nivel " + level + " 💗");
}

function createWorld() {
  document.querySelectorAll(".platform, .heart, .enemy, .chest, .tree").forEach(function (element) {
    element.remove();
  });

  levelData[level].trees.forEach(function (x) {
    const tree = document.createElement("div");
    tree.className = "tree";
    tree.style.left = x + "px";
    world.appendChild(tree);
  });

  platforms.forEach(function (platform) {
    const div = document.createElement("div");
    div.className = platform.stone ? "platform stone" : "platform";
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

  chests.forEach(function (chest) {
    const div = document.createElement("div");
    div.className = "chest";
    div.textContent = "🎁";
    div.style.left = chest.x + "px";
    div.style.top = chest.y + "px";
    world.appendChild(div);
    chest.element = div;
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

  if (keys["ArrowRight"]) playerData.velocityX = playerData.speed;
  if (keys["ArrowLeft"]) playerData.velocityX = -playerData.speed;

  if ((keys["ArrowUp"] || keys[" "]) && playerData.onGround) {
    playerData.velocityY = -playerData.jumpPower;
    playerData.onGround = false;
    playEffect(600, 0.06);
    if (jumpSound) {
  jumpSound.currentTime = 0;
  jumpSound.play();
}
  }

  playerData.velocityY += 0.7;
  playerData.x += playerData.velocityX;
  playerData.y += playerData.velocityY;

  const data = levelData[level];

  playerData.x = Math.max(0, Math.min(playerData.x, data.worldWidth - playerData.width));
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

  if (playerData.y > game.clientHeight) loseLife();

  player.style.left = playerData.x + "px";
  player.style.top = playerData.y + "px";

  player.classList.toggle("walking", playerData.velocityX !== 0);

  const cameraX = Math.min(
    Math.max(playerData.x - game.clientWidth / 2, 0),
    data.worldWidth - game.clientWidth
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
    if (!heart.collected && collides(playerData, { x: heart.x, y: heart.y, w: 30, h: 30 })) {
      heart.collected = true;
      heart.element.style.display = "none";
      score++;
      scoreText.textContent = score;
      showFloatingText(heart.text);
      playEffect(900, 0.08);
      if (heartSound) {
  heartSound.currentTime = 0;
  heartSound.play();
}
    }
  });
}

function checkChests() {
  chests.forEach(function (chest) {
    if (!chest.opened && collides(playerData, { x: chest.x, y: chest.y, w: 36, h: 36 })) {
      chest.opened = true;
      chest.element.textContent = "💌";
      openedChests++;
      chestStatus.textContent = openedChests;
      showFloatingText(chest.text);
      playEffect(750, 0.1);
    }
  });
}

function checkKey() {
  const data = levelData[level];

  if (!hasKey && collides(playerData, { x: data.key.x, y: data.key.y, w: 36, h: 36 })) {
    hasKey = true;
    keyElement.style.display = "none";
    keyStatus.textContent = "Sí";
    showFloatingText("Encontraste la llave de mi corazón 🔑💗");
    playEffect(1000, 0.12);

    if (score >= data.scoreGoal) castle.classList.add("open");
  }
}

function checkDoor() {
  const data = levelData[level];
  const touchingDoor = collides(playerData, data.doorCollision);

  if (!touchingDoor) return;

  if (score < data.scoreGoal) {
    showFloatingText("Aún faltan corazones 💗");
    return;
  }

  if (!hasKey) {
    showFloatingText("Necesitas la llave 🔑");
    return;
  }

  if (openedChests < data.chestGoal) {
    showFloatingText("Aún faltan cofres sorpresa 🎁");
    return;
  }

  castle.classList.add("open");

  if (level === 1) {
    showLevelComplete();
  } else if (!finalQuestionShown) {
    showFinalQuestion();
  }
}

function showLevelComplete() {
  paused = true;
  message.classList.remove("hidden");
  message.innerHTML = `
    <h2>¡Nivel 1 completado! 💗</h2>
    <p>Lograste juntar los corazones, abrir los cofres y encontrar la llave.</p>
    <p>Ahora viene el castillo final.</p>
    <button onclick="goToLevelTwo()">Ir al nivel 2 🏰</button>
  `;
}

function goToLevelTwo() {
  paused = false;
  loadLevel(2);
}

function showFinalQuestion() {
  finalQuestionShown = true;
  paused = true;
  questionBox.classList.remove("hidden");
  questionBox.innerHTML = `
    <h2>Pregunta final para escapar 💌</h2>
    <p>¿Qué quiero que recuerdes siempre?</p>

    <button class="quiz-option" onclick="answerFinalQuestion(false)">
      Que solo era un juego
    </button>

    <button class="quiz-option" onclick="answerFinalQuestion(true)">
      Que te amo muchísimo y eres muy especial para mí 💗
    </button>

    <button class="quiz-option" onclick="answerFinalQuestion(false)">
      Que ganaste por suerte
    </button>
  `;
}

function answerFinalQuestion(correct) {
  if (correct) {
    questionBox.classList.add("hidden");
    paused = false;
    winGame();
  } else {
    showFloatingText("Casi, mi amor. Intenta otra vez 💗");
    playEffect(250, 0.12);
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
  if (gameOver || paused) return;

  lives--;
  livesText.textContent = lives;
  showFloatingText("Cuidado, mi amor 😭");
  playEffect(200, 0.15);

  playerData.x = 30;
  playerData.y = 310;
  playerData.velocityX = 0;
  playerData.velocityY = 0;

  if (lives <= 0) {
    endGame(`
      <h2>Perdiste tus vidas 😭</h2>
      <p>Pero para mí siempre ganas.</p>
      <p>Eres mi persona favorita y puedes intentarlo otra vez 💗</p>
      <button onclick="restartGame()">Jugar otra vez</button>
    `);
  }
}

function winGame() {
  startHeartRain();
  launchFireworks();
  playEffect(1200, 0.2);
  if (winSound) {
  winSound.currentTime = 0;
  winSound.play();
}

  endGame(`
    <h2>¡Escapaste del Reino del Amor! 💘</h2>
    <p>
      Superaste los 2 niveles, juntaste los corazones,
      abriste los cofres, encontraste las llaves y respondiste la pregunta final.
    </p>

    <button onclick="openLetter()">Abrir carta 💌</button>

    <div id="love-letter" class="letter hidden">
      <p>Mi amor:</p>
      <p>
        Hice este jueguito para recordarte lo mucho que te amo.
        Cada corazón representa una razón por la que eres especial para mí.
      </p>
      <p>
        Gracias por hacerme sonreír, por existir y por ser tú.
        Ojalá este pequeño detalle te haga sentir aunque sea un poquito
        de todo el amor que tengo por ti.
      </p>
      <p>Te amo muchísimo 💗</p>
    </div>

    <button onclick="restartGame()">Jugar otra vez</button>
  `);
}

function openLetter() {
  document.getElementById("love-letter").classList.remove("hidden");
  playEffect(850, 0.1);
}

function endGame(text) {
  gameOver = true;
  paused = false;
  message.innerHTML = text;
  message.classList.remove("hidden");
  stopMusic();
}

function showFloatingText(text) {
  floatingText.textContent = text;
  floatingText.style.opacity = "1";

  setTimeout(function () {
    floatingText.style.opacity = "0";
  }, 1700);
}

function updateTimer() {
  if (gameOver || paused || gameScreen.classList.contains("hidden")) return;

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

function togglePause() {
  if (gameOver || gameScreen.classList.contains("hidden")) return;

  paused = !paused;
  pauseButton.textContent = paused ? "Continuar" : "Pausar";
  showFloatingText(paused ? "Juego pausado ⏸️" : "Continuamos 💗");
}

function toggleMusic() {
  musicOn = !musicOn;
  musicButton.textContent = musicOn ? "Música: Sí" : "Música: No";

  if (musicOn) {
    startMusic();
  } else {
    if (backgroundMusic) {
      backgroundMusic.pause();
    }
  }
}

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  return audioContext;
}

function playEffect(frequency, duration) {
  if (!musicOn) return;

  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.frequency.value = frequency;
  oscillator.type = "triangle";

  gain.gain.setValueAtTime(0.04, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);

  oscillator.start();
  oscillator.stop(ctx.currentTime + duration);
}

function startMusic() {
  if (!musicOn) return;

  if (backgroundMusic) {
    backgroundMusic.volume = 0.35;
    backgroundMusic.play().catch(function () {
      console.log("El navegador bloqueó la música hasta que haya interacción.");
    });
  }
}

function stopMusic() {
  if (backgroundMusic) {
    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;
  }
}

function startHeartRain() {
  const heartColors = ["💗", "💜", "💙", "💚", "💛", "🧡", "❤️"];

  rainInterval = setInterval(function () {
    const heart = document.createElement("div");
    heart.className = "falling-heart";
    heart.textContent = heartColors[Math.floor(Math.random() * heartColors.length)];
    heart.style.left = Math.random() * window.innerWidth + "px";
    heart.style.fontSize = 20 + Math.random() * 20 + "px";
    document.body.appendChild(heart);

    setTimeout(function () {
      heart.remove();
    }, 5000);
  }, 130);

  setTimeout(function () {
    clearInterval(rainInterval);
  }, 9000);
}

function launchFireworks() {
  const colors = ["#ff4d6d", "#ffd60a", "#00c2ff", "#9d4edd", "#06d6a0", "#ff8fab"];

  fireworksInterval = setInterval(function () {
    const firework = document.createElement("div");
    firework.className = "firework";
    firework.style.left = Math.random() * window.innerWidth + "px";
    firework.style.top = Math.random() * window.innerHeight * 0.55 + "px";
    firework.style.background = colors[Math.floor(Math.random() * colors.length)];

    firework.animate(
      [
        { transform: "scale(0)", opacity: 1 },
        { transform: "scale(7)", opacity: 0.9 },
        { transform: "scale(14)", opacity: 0 }
      ],
      {
        duration: 1200
      }
    );

    document.body.appendChild(firework);

    setTimeout(function () {
      firework.remove();
    }, 1200);
  }, 220);

  setTimeout(function () {
    clearInterval(fireworksInterval);
  }, 9000);
}

function restartGame() {
  location.reload();
}

function gameLoop() {
  if (!gameOver && !paused && !gameScreen.classList.contains("hidden")) {
    updatePlayer();
    updateEnemies();
    checkHearts();
    checkChests();
    checkKey();
    checkDoor();
  }

  requestAnimationFrame(gameLoop);
}

gameLoop();