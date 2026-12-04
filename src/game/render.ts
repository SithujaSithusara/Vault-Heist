import { camera, covers, crates, door, exit, fruit, height, maintenanceGate, patrol, playerRadius, terminals, vault, walls, width, type Rect } from './floor';
import { obstaclesFor, rayDistance, securityFor, visibilityFor, type Run } from './run';

type Art = { finish: HTMLImageElement; guard: HTMLImageElement; monkey: HTMLImageElement; banana: HTMLImageElement };
const ink = '#19232a';
const cream = '#f6e4be';
const mint = '#c0d5ac';
const yellow = '#ffd45b';
const steel = '#587383';

export function loadArt(): Art {
  const monkey = new Image();
  monkey.src = '/art/floor-miko.webp';
  const guard = new Image();
  guard.src = '/art/floor-guard.webp';
  const banana = new Image();
  banana.src = '/art/banana.svg';
  const finish = new Image();
  finish.src = '/art/depot-finish.webp';
  return { monkey, banana, guard, finish };
}

function plate(ctx: CanvasRenderingContext2D, box: Rect, fill: string, stroke: string, radius = 8) {
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = cream, size = 12) {
  ctx.fillStyle = color;
  ctx.font = `500 ${size}px Fredoka, sans-serif`;
  ctx.fillText(text, x, y);
}

function line(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function cone(ctx: CanvasRenderingContext2D, sensor: ReturnType<typeof securityFor>['guard'], obstacles: Rect[], color: string) {
  ctx.beginPath();
  ctx.moveTo(sensor.x, sensor.y);
  for (let index = 0; index <= 64; index++) {
    const angle = sensor.angle + sensor.halfAngle * (index / 32 - 1);
    const direction = { x: Math.cos(angle), y: Math.sin(angle) };
    const length = rayDistance(sensor, direction, sensor.range, obstacles);
    ctx.lineTo(sensor.x + direction.x * length, sensor.y + direction.y * length);
  }
  ctx.closePath();
  const light = ctx.createRadialGradient(sensor.x, sensor.y, 0, sensor.x, sensor.y, sensor.range);
  light.addColorStop(0, color + "62");
  light.addColorStop(1, color + "16");
  ctx.fillStyle = light;
  ctx.fill();
}

function drawFloor(ctx: CanvasRenderingContext2D, art: Art) {
  ctx.fillStyle = '#465d6b';
  ctx.fillRect(0, 0, width, height);
  if (art.finish.naturalWidth) ctx.drawImage(art.finish, 0, 0, width, height);

  // Cover follows the same footprints used for detection.
  for (const cover of covers) {
    if (cover.kind === 'vent') {
      plate(ctx, cover, '#798b91', ink, 5);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      for (let y = cover.y + 9; y < cover.y + cover.h - 5; y += 9) {
        line(ctx, cover.x + 7, y, cover.x + cover.w - 7, y);
      }
    } else {
      const shade = ctx.createLinearGradient(cover.x, cover.y, cover.x + cover.w, cover.y + cover.h);
      shade.addColorStop(0, '#14273299');
      shade.addColorStop(1, '#172c374d');
      ctx.fillStyle = shade;
      ctx.fillRect(cover.x, cover.y, cover.w, cover.h);
    }
  }
  ctx.fillStyle = '#182c354a';
  ctx.fillRect(vault.x, vault.y, vault.w, vault.h);
  // A painted escape arrow on the floor.
  const x = exit.x + exit.w / 2;
  const y = exit.y + exit.h / 2;
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(x - 38, y);
  ctx.lineTo(x - 23, y - 12);
  ctx.lineTo(x - 23, y - 5);
  ctx.lineTo(x - 8, y - 5);
  ctx.lineTo(x - 8, y + 5);
  ctx.lineTo(x - 23, y + 5);
  ctx.lineTo(x - 23, y + 12);
  ctx.closePath();
  ctx.fill();
  label(ctx, 'Exit', x + 2, y + 6, cream, 16);

  ctx.save();
  ctx.setLineDash([6, 12]);
  ctx.strokeStyle = '#f3dfb877';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(patrol[0].x, patrol[0].y);
  for (const point of patrol.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawWall(ctx: CanvasRenderingContext2D, wall: Rect) {
  ctx.fillStyle = '#18273255';
  ctx.fillRect(wall.x + 3, wall.y + 5, wall.w, wall.h);
  plate(ctx, wall, '#4d6877', ink, 3);
  ctx.strokeStyle = '#293e49';
  ctx.lineWidth = 2;
  line(ctx, wall.x + 2, wall.y + wall.h - 7, wall.x + wall.w - 2, wall.y + wall.h - 7);
  ctx.strokeStyle = '#768a93';
  ctx.lineWidth = 1;
  line(ctx, wall.x + 3, wall.y + 3, wall.x + wall.w - 3, wall.y + 3);
}

function drawCrate(ctx: CanvasRenderingContext2D, box: Rect) {
  const { x, y, w, h } = box;
  ctx.fillStyle = '#18273255';
  ctx.fillRect(x + 5, y + 5, w, h);
  plate(ctx, box, '#967153', ink, 3);
  plate(ctx, { x: x + 2, y: y + 1, w: w - 4, h: h - 10 }, '#bd9773', ink, 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#684f3c';
  for (let offset = 12; offset < h - 12; offset += 11) line(ctx, x + 4, y + offset, x + w - 4, y + offset + 1);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#89694f';
  line(ctx, x + 5, y + h - 13, x + w - 6, y + 5);
}

function drawGate(ctx: CanvasRenderingContext2D, box: Rect) {
  plate(ctx, box, steel, ink, 3);
  ctx.strokeStyle = '#30434f';
  ctx.lineWidth = 2;
  if (box.h > box.w) {
    for (let y = box.y + 7; y < box.y + box.h; y += 9) line(ctx, box.x + 3, y, box.x + box.w - 3, y);
  } else {
    for (let x = box.x + 7; x < box.x + box.w; x += 9) line(ctx, x, box.y + 3, x, box.y + box.h - 3);
  }
}

export function renderRun(ctx: CanvasRenderingContext2D, run: Run, art: Art, solvedSlots: readonly number[]) {
  drawFloor(ctx, art);
  const { guard, camera: sensor } = securityFor(run);
  const obstacles = obstaclesFor(run);
  const alarm = run.elapsed < run.alarmUntil;
  cone(ctx, sensor, obstacles, alarm ? '#ed8866' : '#e0d2a3');
  cone(ctx, guard, obstacles, alarm ? '#f18c6c' : '#f4d397');
  for (const wall of walls) drawWall(ctx, wall);
  for (const crate of crates) drawCrate(ctx, crate);

  for (const terminal of terminals) {
    const { x, y, slot } = terminal;
    const solved = solvedSlots.includes(slot);
    plate(ctx, { x: x - 10, y: y + 7, w: 20, h: 12 }, '#3c505a', ink, 2);
    plate(ctx, { x: x - 17, y: y - 20, w: 34, h: 35 }, '#788a90', ink, 4);
    plate(ctx, { x: x - 12, y: y - 16, w: 24, h: 17 }, solved ? mint : cream, ink, 2);
    label(ctx, String(slot), x - 4, y - 3, ink, 14);
    ctx.fillStyle = ink;
    for (let key = -9; key <= 9; key += 6) ctx.fillRect(x + key, y + 6, 4, 3);
  }
  if (!run.maintenanceOpen) drawGate(ctx, maintenanceGate);
  label(ctx, 'Service hatch', maintenanceGate.x, maintenanceGate.y + 33, cream, 11);
  if (!run.vaultOpen) drawGate(ctx, door);
  plate(ctx, { x: 896, y: 264, w: 18, h: 22 }, run.vaultOpen ? mint : yellow, ink, 3);
  ctx.fillStyle = ink;
  ctx.fillRect(903, 273, 4, 7);
  if (!run.hasFruit && art.banana.naturalWidth) ctx.drawImage(art.banana, fruit.x - 27, fruit.y - 27, 54, 54);
  ctx.save();
  ctx.translate(camera.x, camera.y);
  ctx.rotate(sensor.angle);
  plate(ctx, { x: -14, y: -7, w: 27, h: 14 }, '#96a6a9', ink, 3);
  plate(ctx, { x: 8, y: -5, w: 6, h: 10 }, alarm ? '#ee8166' : '#354955', ink, 2);
  ctx.restore();

  ctx.save();
  ctx.translate(guard.x, guard.y);
  if (Math.cos(guard.angle) < 0) ctx.scale(-1, 1);
  if (art.guard.naturalWidth) {
    const spriteWidth = 45 * art.guard.naturalWidth / art.guard.naturalHeight;
    ctx.drawImage(art.guard, -spriteWidth / 2, -30, spriteWidth, 45);
  } else {
    plate(ctx, { x: -12, y: -14, w: 24, h: 28 }, '#526b82', ink, 7);
  }
  ctx.restore();

  const player = run.player;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 11, playerRadius + 2, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#080f1b9c';
  ctx.fill();
  if (visibilityFor(run) !== 'exposed') {
    ctx.strokeStyle = mint;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  if (art.monkey.naturalWidth) {
    const spriteWidth = 44 * art.monkey.naturalWidth / art.monkey.naturalHeight;
    ctx.drawImage(art.monkey, player.x - spriteWidth / 2, player.y - 30, spriteWidth, 44);
  } else {
    plate(ctx, { x: player.x - 10, y: player.y - 12, w: 20, h: 24 }, yellow, ink, 8);
  }
}
