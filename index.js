#!/usr/bin/env node

/**
 * 🎡 Daily Wheel — Wheel of Names para tu daily standup
 * Uso: node daily-wheel.js [nombre1] [nombre2] ...
 * Sin args: usa la lista equipo completo por defecto 
 */

const readline = require("readline");

// ─── Colores ANSI ────────────────────────────────────────────────────────────
const C = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  bgBlue: "\x1b[44m",
  bgMagenta: "\x1b[45m",
  bgGreen: "\x1b[42m",
};

const SPIN_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const WHEEL_COLORS = [
  C.cyan, C.yellow, C.magenta, C.green, C.blue, C.red,
  C.white, C.cyan, C.yellow, C.magenta,
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function clearLine() {
  process.stdout.write("\r\x1b[K");
}

function printHeader() {
  console.clear();
  console.log(
    C.bold + C.magenta +
    "╔═══════════════════════════════════════╗\n" +
    "║    🎡  DAILY WHEEL  —  Standup        ║\n" +
    "╚═══════════════════════════════════════╝" +
    C.reset
  );
  console.log();
}

function printPending(names) {
  if (names.length === 0) return;
  const colored = names
    .map((n, i) => WHEEL_COLORS[i % WHEEL_COLORS.length] + n + C.reset)
    .join(C.dim + "  ·  " + C.reset);
  console.log(C.dim + "Pendientes: " + C.reset + colored);
  console.log();
}

async function spinAnimation(names) {
  const totalFrames = 28;
  const delay = [40, 40, 50, 60, 80, 100, 120, 150, 170];

  for (let i = 0; i < totalFrames; i++) {
    const frame = SPIN_FRAMES[i % SPIN_FRAMES.length];
    const shown = pickRandom(names);
    const d = delay[Math.min(i, delay.length - 1)];
    clearLine();
    process.stdout.write(
      `  ${C.yellow}${frame}${C.reset}  ${C.bold}${shown}${C.reset}`
    );
    await sleep(d);
  }
  clearLine();
}

async function revealName(name) {
  const line = `  ${C.bgMagenta}${C.bold}${C.white}  ★  ${name}  ★  ${C.reset}`;
  // Animación de tipeo carácter a carácter
  const plain = `  ★  ${name}  ★  `;
  process.stdout.write("  ");
  for (let i = 0; i < plain.length; i++) {
    process.stdout.write(C.bgMagenta + C.bold + C.white + plain[i] + C.reset);
    await sleep(35);
  }
  console.log();
  console.log();
  console.log(C.green + C.bold + "  ¡Le toca hablar!" + C.reset);
  console.log();
}

function askNext() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(
      C.dim + "  [Enter] Siguiente  |  [q] Salir  → " + C.reset,
      (ans) => {
        rl.close();
        resolve(ans.trim().toLowerCase());
      }
    );
  });
}

// ─── Main ────────────────────────────────────────────────────────────────────
async function main() {
  // Nombres desde args o lista de ejemplo
  let names =
    process.argv.slice(2).length > 0
      ? process.argv.slice(2)
      : ["Masche", "Fran", "Juani", "Jona", "Santi", "Dani", ""];

  // Eliminar duplicados y limpiar espacios
  names = [...new Set(names.map((n) => n.trim()).filter(Boolean))];

  if (names.length < 2) {
    console.error(
      C.red + "Necesitás al menos 2 nombres. Ejemplo:\n" +
      C.reset + "  node daily-wheel.js Ana Bruno Camila\n"
    );
    process.exit(1);
  }

  const remaining = [...names];
  const done = [];

  while (remaining.length > 0) {
    printHeader();

    // Mostrar ya listos
    if (done.length > 0) {
      console.log(
        C.dim + "✓ Ya hablaron: " + C.reset +
        done.map((n) => C.dim + n + C.reset).join("  ·  ")
      );
      console.log();
    }

    printPending(remaining);

    if (remaining.length === 1) {
      // Último nombre, directo
      console.log(C.dim + "  Solo queda uno...\n" + C.reset);
      await sleep(600);
      await revealName(remaining[0]);
      done.push(remaining.shift());
      console.log(C.green + "🎉  ¡Daily completada! Todos hablaron.\n" + C.reset);
      console.log(
        C.dim + "Orden de hoy: " + C.reset +
        done.map((n, i) => `${i + 1}. ${n}`).join("  ") + "\n"
      );
      break;
    }

    // Girar la rueda
    await spinAnimation(remaining);

    // Elegir al ganador
    const idx = Math.floor(Math.random() * remaining.length);
    const chosen = remaining[idx];

    await revealName(chosen);

    remaining.splice(idx, 1);
    done.push(chosen);

    if (remaining.length === 0) {
      console.log(C.green + "🎉  ¡Daily completada! Todos hablaron.\n" + C.reset);
      console.log(
        C.dim + "Orden de hoy: " + C.reset +
        done.map((n, i) => `${i + 1}. ${n}`).join("  ") + "\n"
      );
      break;
    }

    const ans = await askNext();
    if (ans === "q" || ans === "quit" || ans === "exit") {
      console.log(
        "\n" + C.dim + "Saliendo. Pendientes: " +
        remaining.join(", ") + C.reset + "\n"
      );
      break;
    }
  }
}

main().catch((err) => {
  console.error(C.red + "Error: " + err.message + C.reset);
  process.exit(1);
});