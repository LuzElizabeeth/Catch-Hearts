const player = document.getElementById("player");
const heart = document.getElementById("heart");
const scoreText = document.getElementById("score");
const message = document.getElementById("message");
const game = document.getElementById("game");

let score = 0;
let playerX = 260;
let playerY = 280;

document.addEventListener("keydown", movePlayer);

function movePlayer(event) {
  const step = 20;

  if (event.key === "ArrowLeft") playerX -= step;
  if (event.key === "ArrowRight") playerX += step;
  if (event.key === "ArrowUp") playerY -= step;
  if (event.key === "ArrowDown") playerY += step;

  playerX = Math.max(0, Math.min(playerX, game.clientWidth - 50));
  playerY = Math.max(0, Math.min(playerY, game.clientHeight - 50));

  player.style.left = playerX + "px";
  player.style.top = playerY + "px";

  checkCollision();
}

function moveHeart() {
  const maxX = game.clientWidth - 40;
  const maxY = game.clientHeight - 40;

  heart.style.left = Math.random() * maxX + "px";
  heart.style.top = Math.random() * maxY + "px";
}

function checkCollision() {
  const playerRect = player.getBoundingClientRect();
  const heartRect = heart.getBoundingClientRect();

  const collision =
    playerRect.left < heartRect.right &&
    playerRect.right > heartRect.left &&
    playerRect.top < heartRect.bottom &&
    playerRect.bottom > heartRect.top;

  if (collision) {
    score++;
    scoreText.textContent = score;
    moveHeart();

    if (score >= 10) {
      message.classList.remove("hidden");
      heart.style.display = "none";
    }
  }
}

function restartGame() {
  score = 0;
  scoreText.textContent = score;
  message.classList.add("hidden");
  heart.style.display = "block";
  moveHeart();
}

moveHeart();