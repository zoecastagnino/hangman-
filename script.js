// Pacman simple con canvas - versión educativa y compacta

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const restartBtn = document.getElementById('restart');

const TILE = 24; // tamaño del bloque
const COLS = canvas.width / TILE;
const ROWS = canvas.height / TILE;

let score = 0;
let lives = 3;
let gameOver = false;

// mapa: 0 => vacío con punto, 1 => pared, 2 => vacío sin punto
// simple laberinto (20x20 si canvas 480)
const mapTemplate = [
  "11111111111111111111",
  "1..................1",
  "1.111.11111.111.1111",
  "1..................1",
  "1.111.1......1.111.1",
  "1....1.11111.1....1",
  "11111.1....1.1.11111",
  "1......11111......1",
  "1.11111.....11111.1",
  "1.1...........1.1.1",
  "1.1.111111111.1.1.1",
  "1.1.1.......1.1.1.1",
  "1...1.11111.1...1.1",
  "11111.1...1.11111.1",
  "1......11111......1",
  "1.111.11111.111.111",
  "1..................1",
  "11111111111111111111"
];

let map = []; // array con numeros
function loadMap(){
  map = [];
  for (let r = 0; r < mapTemplate.length; r++){
    const row = [];
    const line = mapTemplate[r];
    for (let c = 0; c < line.length; c++){
      const ch = line[c];
      if (ch === "1") row.push(1);
      else if (ch === ".") row.push(0);
      else row.push(2);
    }
    map.push(row);
  }
}

// jugador
const player = {
  x: 1.5 * TILE,
  y: 1.5 * TILE,
  dirX: 0,
  dirY: 0,
  speed: 2.0,
  radius: TILE/2 - 2,
  mouth: 0.25
};

// enemigos simples (fantasmas) que patrullan horizontalmente
const ghosts = [
  {x: 9*TILE + TILE/2, y: 8*TILE + TILE/2, dirX: 1, dirY:0, speed:1.2},
  {x: 10*TILE + TILE/2, y: 10*TILE + TILE/2, dirX: -1, dirY:0, speed:1.0}
];

function tileAtXY(x,y){
  const c = Math.floor(x / TILE);
  const r = Math.floor(y / TILE);
  if (r < 0 || r >= map.length || c < 0 || c >= map[0].length) return 1;
  return map[r][c];
}

function isWallAt(x,y){
  return tileAtXY(x,y) === 1;
}

function updatePlayer(){
  const nextX = player.x + player.dirX * player.speed;
  const nextY = player.y + player.dirY * player.speed;
  // colisiones simples: chequear el punto delantero
  if (!isWallAt(nextX, player.y)) player.x = nextX;
  if (!isWallAt(player.x, nextY)) player.y = nextY;

  // comer punto si hay
  const c = Math.floor(player.x / TILE);
  const r = Math.floor(player.y / TILE);
  if (map[r] && map[r][c] === 0){
    map[r][c] = 2; // ya comido
    score += 10;
    scoreEl.textContent = `Puntaje: ${score}`;
  }
}

function updateGhosts(){
  for (const g of ghosts){
    // intentar moverse
    const nx = g.x + g.dirX * g.speed;
    const ny = g.y + g.dirY * g.speed;
    if (!isWallAt(nx, ny)){
      g.x = nx; g.y = ny;
    } else {
      // cambiar dirección aleatoria simple
      const d = Math.random();
      if (d < 0.25){ g.dirX = 1; g.dirY = 0; }
      else if (d < 0.5){ g.dirX = -1; g.dirY = 0; }
      else if (d < 0.75){ g.dirX = 0; g.dirY = 1; }
      else { g.dirX = 0; g.dirY = -1; }
    }
    // ocasionalmente cambiar dirección
    if (Math.random() < 0.01){
      const options = [[1,0],[-1,0],[0,1],[0,-1]];
      const pick = options[Math.floor(Math.random()*4)];
      g.dirX = pick[0]; g.dirY = pick[1];
    }
  }
}

function checkCollisions(){
  for (const g of ghosts){
    const dx = g.x - player.x;
    const dy = g.y - player.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < TILE*0.9){
      // choque
      lives--;
      livesEl.textContent = `Vidas: ${lives}`;
      if (lives <= 0){
        gameOver = true;
      } else {
        // reset posiciones
        player.x = 1.5*TILE; player.y = 1.5*TILE;
        for (let i=0;i<ghosts.length;i++){
          ghosts[i].x = (9+i)*TILE + TILE/2;
          ghosts[i].y = (8+i)*TILE + TILE/2;
        }
      }
    }
  }
}

// dibujo
function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // dibujar mapa
  for (let r=0; r<map.length; r++){
    for (let c=0; c<map[r].length; c++){
      const val = map[r][c];
      const x = c*TILE;
      const y = r*TILE;
      if (val === 1){
        ctx.fillStyle = '#2b3a4a';
        ctx.fillRect(x+1,y+1,TILE-2,TILE-2);
      } else {
        // puntos
        if (val === 0){
          ctx.fillStyle = '#ffd54a';
          ctx.beginPath();
          ctx.arc(x+TILE/2, y+TILE/2, 3, 0, Math.PI*2);
          ctx.fill();
        }
      }
    }
  }

  // dibujar player (pacman) con boca
  ctx.save();
  ctx.translate(player.x, player.y);
  const angle = Math.atan2(player.dirY, player.dirX);
  let start = -player.mouth*Math.PI + angle;
  let end = player.mouth*Math.PI + angle;
  // si está quieto, boca hacia la derecha
  if (player.dirX === 0 && player.dirY === 0){
    start = -player.mouth*Math.PI;
    end = player.mouth*Math.PI;
  }
  ctx.fillStyle = '#ffd54a';
  ctx.beginPath();
  ctx.moveTo(0,0);
  ctx.arc(0,0,player.radius, start, end);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // dibujar fantasmas
  for (const g of ghosts){
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.beginPath();
    ctx.fillStyle = '#ff6b6b';
    ctx.arc(0,0, TILE/2 - 3, Math.PI, 0, false);
    ctx.fillRect(-TILE/2 + 3, 0, TILE - 6, TILE/2 - 3);
    ctx.fill();
    ctx.restore();
  }

  if (gameOver){
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, canvas.height/2 - 40, canvas.width, 80);
    ctx.fillStyle = '#fff';
    ctx.font = '28px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over - Reiniciá para jugar', canvas.width/2, canvas.height/2 + 10);
  }
}

function gameLoop(){
  if (!gameOver){
    updatePlayer();
    updateGhosts();
    checkCollisions();
  }
  draw();
  requestAnimationFrame(gameLoop);
}

// controles
window.addEventListener('keydown', (e)=>{
  if (e.key === 'ArrowUp'){ player.dirX=0; player.dirY=-1; }
  if (e.key === 'ArrowDown'){ player.dirX=0; player.dirY=1; }
  if (e.key === 'ArrowLeft'){ player.dirX=-1; player.dirY=0; }
  if (e.key === 'ArrowRight'){ player.dirX=1; player.dirY=0; }
});

restartBtn.addEventListener('click', ()=>{
  score = 0; lives = 3; gameOver=false;
  scoreEl.textContent = `Puntaje: ${score}`;
  livesEl.textContent = `Vidas: ${lives}`;
  loadMap();
  player.x = 1.5*TILE; player.y = 1.5*TILE;
});

loadMap();
livesEl.textContent = `Vidas: ${lives}`;
scoreEl.textContent = `Puntaje: ${score}`;
requestAnimationFrame(gameLoop);
