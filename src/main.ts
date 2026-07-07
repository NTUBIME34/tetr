import "./style.css";
import { GameController } from "./game/GameController";
import { InputManager } from "./input/InputManager";

const boardCanvas = document.getElementById("board") as HTMLCanvasElement;
const nextCanvas = document.getElementById("next") as HTMLCanvasElement;

const game = new GameController(boardCanvas, nextCanvas);
const input = new InputManager(game);

input.bindKeyboardEvents();
game.init();

document.getElementById("btn-start")!.addEventListener("click", () => {
  game.startGame();
});
document.getElementById("btn-pause")!.addEventListener("click", () => {
  game.togglePause();
});
document.getElementById("btn-restart")!.addEventListener("click", () => {
  game.restartGame();
});

// 避免按鈕保留鍵盤焦點（否則按 Space 會再次觸發按鈕 click）
document.querySelectorAll("button").forEach((btn) => {
  btn.addEventListener("click", () => btn.blur());
});
