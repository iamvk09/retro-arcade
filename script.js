// ==========================================
// SYSTEM CORE & REGISTRY
// ==========================================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const modal = document.getElementById('game-modal');
const modalTitle = document.getElementById('modal-title');
const controlsHint = document.getElementById('controls-hint');

let activeGameCleanup = null; // Stores the "stop" function of the current game

// The Master Registry
const gameRegistry = {};

// Helper to register games safely
function registerGame(id, name, icon, controls, startFn) {
    gameRegistry[id] = {
        name: name,
        icon: icon,
        controls: controls,
        start: startFn
    };
}

// ==========================================
// GAME 1: SNAKE
// ==========================================
registerGame(1, "NEON SNAKE", "🐍", "Arrows to Move", function(ctx, difficulty = 'normal') {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const gridSize = 20;
    
    let snake, food, score, dead, direction, nextDirection;
    
    // Defensive Restart: Clear any existing game loop before starting a new one
    if (this.loop) cancelAnimationFrame(this.loop);

    const speeds = { normal: 300, fast: 250, insane: 1 };
    const moveDelay = speeds[difficulty] || 200; // Enforce valid speed with fallback
    let lastMoveTime = 0;

    function init() {
        snake = [{x: 10, y: 10}];
        food = {x: 15, y: 15};
        score = 0;
        dead = false;
        direction = {x: 1, y: 0};
        nextDirection = {x: 1, y: 0};
        lastMoveTime = performance.now();
    }

    const keyDown = (e) => {
        e.preventDefault();
        switch(e.code) {
            case "ArrowLeft": if(direction.x === 0) nextDirection = {x: -1, y: 0}; break;
            case "ArrowRight": if(direction.x === 0) nextDirection = {x: 1, y: 0}; break;
            case "ArrowUp": if(direction.y === 0) nextDirection = {x: 0, y: -1}; break;
            case "ArrowDown": if(direction.y === 0) nextDirection = {x: 0, y: 1}; break;
        }
    };
    
    const gameLoop = (currentTime) => {
        const deltaTime = currentTime - lastMoveTime;
        
        if(dead) {
            ctx.fillStyle = "red"; ctx.font = "40px VT323"; ctx.textAlign = "center";
            ctx.fillText("GAME OVER - Score: " + score, w/2, h/2);
            return;
        }

        // Time accumulator ensures movement only happens once per moveDelay
        if(deltaTime >= moveDelay) {
            lastMoveTime = currentTime;
            
            direction = nextDirection;
            let head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};
            
            if(head.x < 0 || head.x >= w/gridSize || head.y < 0 || head.y >= h/gridSize || snake.some(p => p.x === head.x && p.y === head.y)) {
                dead = true;
                this.loop = requestAnimationFrame(gameLoop);
                return;
            }

            snake.unshift(head);
            if(head.x === food.x && head.y === food.y) {
                score += 10;
                food = {x: Math.floor(Math.random()*(w/gridSize)), y: Math.floor(Math.random()*(h/gridSize))};
            } else {
                snake.pop();
            }
        }

        ctx.fillStyle = "#000"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle = "#ff0000"; ctx.fillRect(food.x*gridSize, food.y*gridSize, gridSize-2, gridSize-2);
        ctx.fillStyle = "#0aff00"; ctx.shadowBlur = 10; ctx.shadowColor = "#0aff00";
        snake.forEach(p => ctx.fillRect(p.x*gridSize, p.y*gridSize, gridSize-2, gridSize-2));
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fff"; ctx.font = "20px VT323"; ctx.textAlign = "left";
        ctx.fillText("SCORE: " + score, 10, 30);
        
        this.loop = requestAnimationFrame(gameLoop);
    };
    
    init();
    document.addEventListener('keydown', keyDown);
    this.loop = requestAnimationFrame(gameLoop);

    return () => { cancelAnimationFrame(this.loop); document.removeEventListener('keydown', keyDown); };
});

// ==========================================
// GAME 2: CYBER PONG
// ==========================================
registerGame(2, "CYBER PONG", "🏓", "Arrows Up/Down", function(ctx, difficulty = 'normal') {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const paddleH = 80;
    
    let pY, aY, ball, scoreP, scoreA;
    
    if (this.loop) cancelAnimationFrame(this.loop);

    const speeds = { normal: 4, fast: 6, insane: 8 };
    const ballSpeed = speeds[difficulty] || 4; // Defaults to 4 if difficulty is invalid
    const aiReaction = { normal: 0.1, fast: 0.07, insane: 0 };

    function init() {
        pY = h / 2 - paddleH / 2;
        aY = h / 2 - paddleH / 2;
        scoreP = 0;
        scoreA = 0;
        resetBall();
    }
    
    function resetBall() {
        ball = { x: w/2, y: h/2, dx: ballSpeed * (Math.random() > 0.5 ? 1 : -1), dy: (Math.random() - 0.5) * ballSpeed };
    }
        // Extra metadata for hidden/new games
        const extraMeta = {
            51: { icon: "😈", label: "UNFAIR MARIO" }
        };

        for(let i = 1; i <= 51; i++) {
    const keyDown = (e) => {
        if(e.code === "ArrowUp") pY -= 30;
        if(e.code === "ArrowDown") pY += 30;
        pY = Math.max(0, Math.min(h - paddleH, pY));
    };

    const update = () => {
        ball.x += ball.dx; ball.y += ball.dy;
        if(ball.y <= 0 || ball.y >= h) ball.dy *= -1;

        const targetY = ball.y - paddleH / 2;
        aY += (targetY - aY) * (1 - aiReaction[difficulty]);
                // If we have extra metadata for this slot, show it (locked if not registered)
                if (extraMeta[i]) {
                    const m = extraMeta[i];
                    card.className = "cartridge active locked-meta";
                    card.innerHTML = `
                        <div class="cartridge-id">#${i.toString().padStart(2,'0')}</div>
                        <div class="cartridge-icon">${m.icon}</div>
                        <div class="cartridge-title">${m.label}</div>
                    `;
                } else {
                    card.className = "cartridge locked";
                    card.innerHTML = `
                        <div class="cartridge-id">#${i.toString().padStart(2,'0')}</div>
                        <div class=\"cartridge-icon\">🔒</div>
                        <div class=\"cartridge-title\">LOCKED</div>
                    `;
                }
        }
        if(ball.dx > 0 && ball.x > w-20 && ball.x < w-5 && ball.y > aY && ball.y < aY + paddleH) {
            ball.dx *= -1; ball.x = w-20;
        }

        if(ball.x < 0) { scoreA++; resetBall(); }
        if(ball.x > w) { scoreP++; resetBall(); }

        ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h); ctx.strokeStyle="#333"; ctx.setLineDash([10,10]);
        ctx.beginPath(); ctx.moveTo(w/2,0); ctx.lineTo(w/2,h); ctx.stroke();
        ctx.fillStyle="#00f3ff"; ctx.shadowBlur=15; ctx.shadowColor="#00f3ff"; ctx.fillRect(0,pY,15,paddleH);
        ctx.fillStyle="#ff00ff"; ctx.shadowColor="#ff00ff"; ctx.fillRect(w-15,aY,15,paddleH);
        ctx.fillStyle="#fff"; ctx.shadowBlur=10; ctx.shadowColor="#fff"; ctx.beginPath(); ctx.arc(ball.x,ball.y,8,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0;
        ctx.font="60px VT323"; ctx.fillStyle="#444"; ctx.textAlign="center";
        ctx.fillText(scoreP,w/2-50,60); ctx.fillText(scoreA,w/2+50,60);

        this.loop = requestAnimationFrame(update);
    };
    
    init();
    document.addEventListener('keydown', keyDown);
    this.loop = requestAnimationFrame(update);

    return () => { cancelAnimationFrame(this.loop); document.removeEventListener('keydown', keyDown); };
});

// ==========================================
// GAME 3: BREAKOUT
// ==========================================
registerGame(3, "BREAKOUT", "🧱", "Arrows Left/Right", function(ctx, difficulty = 'normal') {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    
    let paddle, ball, bricks, lives;
    
    if (this.loop) cancelAnimationFrame(this.loop);

    const paddleWidths = { normal: 100, fast: 80, insane: 60 };

    function init() {
        paddle = { x: w/2 - 50, y: h - 30, w: paddleWidths[difficulty], h: 15, dx: 0 };
        ball = { x: w/2, y: h/2, r: 8, dx: 4, dy: -4 };
        bricks = [];
        lives = 3;
        const rows = 5, cols = 8, brickW = (w-100)/cols, brickH = 20;
        for(let r=0; r<rows; r++) for(let c=0; c<cols; c++) bricks.push({ x: 50+c*brickW, y: 50+r*(brickH+10), w: brickW, h: brickH, s: 1, c: `hsl(${r*40},100%,50%)` });
    }

    const keyDown=(e)=>{if(e.code==="ArrowLeft")paddle.dx=-7;if(e.code==="ArrowRight")paddle.dx=7};
    const keyUp=(e)=>{if(e.code==="ArrowLeft"||e.code==="ArrowRight")paddle.dx=0};

    const update = () => {
        ctx.fillStyle="#000";ctx.fillRect(0,0,w,h);
        paddle.x=Math.max(0,Math.min(w-paddle.w,paddle.x+paddle.dx));
        ball.x+=ball.dx;ball.y+=ball.dy;

        if(ball.x-ball.r<0||ball.x+ball.r>w)ball.dx*=-1;
        if(ball.y-ball.r<0)ball.dy*=-1;
        if(ball.y+ball.r>h){lives--;if(lives<=0){ctx.fillStyle="red";ctx.font="40px VT323";ctx.textAlign="center";ctx.fillText("GAME OVER",w/2,h/2);cancelAnimationFrame(this.loop);return;}else{ball={x:w/2,y:h/2,r:8,dx:4,dy:-4}}}
        if(ball.x > paddle.x && ball.x < paddle.x + paddle.w && ball.y + ball.r > paddle.y && ball.y < paddle.y + paddle.h) {
            ball.dy=-Math.abs(ball.dy);
            ball.y=paddle.y-ball.r;
        }

        let allCleared=true;
        bricks.forEach(b=>{
            if(b.s===1){
                allCleared=false;
                if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+b.w&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+b.h){
                    ball.dy*=-1;b.s=0;
                    if(ball.dy>0)ball.y=b.y-ball.r-1;
                    else ball.y=b.y+b.h+ball.r+1;
                }
                ctx.fillStyle=b.c;ctx.shadowBlur=10;ctx.shadowColor=b.c;ctx.fillRect(b.x,b.y,b.w-5,b.h);ctx.shadowBlur=0
            }
        });
        if(allCleared){ctx.fillStyle="#0aff00";ctx.font="40px VT323";ctx.textAlign="center";ctx.fillText("YOU WIN!",w/2,h/2);cancelAnimationFrame(this.loop);return}

        ctx.fillStyle="#00f3ff";ctx.fillRect(paddle.x,paddle.y,paddle.w,paddle.h);
        ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();
        this.loop=requestAnimationFrame(update);
    };
    
    init();
    document.addEventListener('keydown',keyDown);document.addEventListener('keyup',keyUp);
    this.loop=requestAnimationFrame(update);
    return ()=>{cancelAnimationFrame(this.loop);document.removeEventListener('keydown',keyDown);document.removeEventListener('keyup',keyUp)};
});

// ==========================================
// GAME 4: STAR INVADERS
// ==========================================
registerGame(4, "STAR INVADERS", "👾", "Arrow Left/Right + SPACE to Shoot", function(ctx, difficulty = 'normal') {
    const w=ctx.canvas.width,h=ctx.canvas.height;
    let player,bullets,enemies,enemyBombs,frameCount,enemyDir,keys;
    
    if(this.loop) cancelAnimationFrame(this.loop);

    const bombChance={normal:0.001,fast:0.003,insane:0.005};

    function init(){player={x:w/2-15,y:h-40,w:30,h:20};bullets=[];enemies=[];enemyBombs=[];frameCount=0;enemyDir=1;keys={};for(let r=0;r<4;r++)for(let c=0;c<8;c++)enemies.push({x:50+c*60,y:30+r*50,w:30,h:30,alive:true})}
    const keyDown=(e)=>{keys[e.code]=true;if(e.code==="Space")bullets.push({x:player.x+player.w/2,y:player.y,dy:-8})};
    const keyUp=(e)=>{keys[e.code]=false};

    const update=()=>{
        ctx.fillStyle="#000";ctx.fillRect(0,0,w,h);
        if(keys["ArrowLeft"]&&player.x>0)player.x-=5;
        if(keys["ArrowRight"]&&player.x<w-player.w)player.x+=5;
        ctx.fillStyle="#0aff00";ctx.fillRect(player.x,player.y,player.w,player.h);

        bullets=bullets.filter(b=>b.y>0);bullets.forEach(b=>{b.y+=b.dy;ctx.fillStyle="#fff";ctx.fillRect(b.x-2,b.y,4,10)});
        enemyBombs=enemyBombs.filter(b=>b.y<h);enemyBombs.forEach(b=>{b.y+=b.dy;ctx.fillStyle="red";ctx.fillRect(b.x-2,b.y,4,10);if(b.y>player.y&&b.y<player.y+player.h&&b.x>player.x&&b.x<player.x+player.w){cancelAnimationFrame(this.loop); ctx.fillStyle="red"; ctx.font="40px VT323"; ctx.textAlign="center"; ctx.fillText("GAME OVER",w/2,h/2); return;}});
        
        if(++frameCount%30===0){
            let hitWall=enemies.some(e=>e.alive&&(e.x<20||e.x>w-50));
            if(hitWall)enemyDir*=-1;
            enemies.forEach(e=>{e.x+=20*enemyDir;if(hitWall)e.y+=20});
        }

        enemies.forEach(e=>{if(e.alive){ctx.fillStyle="#ff00ff";ctx.fillRect(e.x,e.y,e.w,e.h);bullets.forEach((b,i)=>{if(b.x>e.x&&b.x<e.x+e.w&&b.y>e.y&&b.y<e.y+e.h){e.alive=false;bullets.splice(i,1)}});if(Math.random()<bombChance[difficulty])enemyBombs.push({x:e.x+e.w/2,y:e.y+e.h,dy:4})}});
        
        if (enemies.every(e => !e.alive)) {
            ctx.fillStyle = "#0aff00"; ctx.font = "40px VT323"; ctx.textAlign = "center";
            ctx.fillText("YOU WIN!", w/2, h/2);
            cancelAnimationFrame(this.loop);
            return;
        }

        this.loop=requestAnimationFrame(update)
    };
    
    init();document.addEventListener('keydown',keyDown);document.addEventListener('keyup',keyUp);
    this.loop=requestAnimationFrame(update);
    return()=>{cancelAnimationFrame(this.loop);document.removeEventListener('keydown',keyDown);document.removeEventListener('keyup',keyUp)};
});

// ==========================================
// GAME 5: MOLE SMASH
// ==========================================
registerGame(5, "MOLE SMASH", "🔨", "Mouse Click", function(ctx, difficulty = 'normal') {
    const w=ctx.canvas.width, h=ctx.canvas.height;
    let score, holes, activeIndex, timeLeft;
    
    if(this.gameLoop)clearInterval(this.gameLoop);
    if(this.timerInt)clearInterval(this.timerInt);

    const moleTimes={normal:800,fast:600,insane:400};

    function init(){score=0;holes=[];activeIndex=-1;timeLeft=30;let c=3,r=3,p=20,bW=(w-(p*4))/c,bH=(h-(p*4))/r;for(let i=0;i<r;i++)for(let j=0;j<c;j++)holes.push({x:p+j*(bW+p),y:p+i*(bH+p),w:bW,h:bH,r:bW/3})}
    const clickHandler=e=>{if(activeIndex===-1||timeLeft<=0)return;const rect=canvas.getBoundingClientRect(),cX=e.clientX-rect.left,cY=e.clientY-rect.top;let h=holes[activeIndex];if(Math.hypot(cX-(h.x+h.w/2),cY-(h.y+h.h/2))<h.r){score++;activeIndex=-1}};
    const draw=()=>{ctx.fillStyle="#000";ctx.fillRect(0,0,w,h);holes.forEach((o,i)=>{ctx.strokeStyle="#444";ctx.lineWidth=2;ctx.strokeRect(o.x,o.y,o.w,o.h);if(i===activeIndex){ctx.fillStyle="#f00";ctx.shadowBlur=20;ctx.shadowColor="red";ctx.beginPath();ctx.arc(o.x+o.w/2,o.y+o.h/2,o.r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}});ctx.fillStyle="white";ctx.font="30px VT323";ctx.fillText("SCORE: "+score,20,30);ctx.fillText("TIME: "+timeLeft,w-120,30)};
    
    init();
    canvas.addEventListener('mousedown',clickHandler);
    this.timerInt=setInterval(()=>{timeLeft--;if(timeLeft<=0){clearInterval(this.gameLoop);clearInterval(this.timerInt);ctx.fillStyle="rgba(0,0,0,0.8)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#0af";ctx.textAlign="center";ctx.font="50px VT323";ctx.fillText("Score: "+score,w/2,h/2);activeIndex=-2} else {draw()}},1000);
    this.gameLoop=setInterval(()=>{if(timeLeft>0){activeIndex=Math.floor(Math.random()*holes.length);draw()}},moleTimes[difficulty]);

    return()=>{clearInterval(this.gameLoop);clearInterval(this.timerInt);canvas.removeEventListener('mousedown',clickHandler)};
});

// ==========================================
// GAME 6: NEON BLOCKS
// ==========================================
registerGame(6, "NEON BLOCKS", "🧱", "Arrows to Move/Rotate, Space to Hard Drop", function(ctx, difficulty = 'normal') {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const COLS=10, ROWS=20, BLOCK=h/ROWS, OFFSET_X=(w-(COLS*BLOCK))/2;
    let board, score, gameOver, timeAccumulator, lastTime, piece;
    
    if(this.loop)cancelAnimationFrame(this.loop);

    const speeds={normal:1000,fast:500,insane:200};
    const moveDelay = speeds[difficulty] || 200; // Enforce valid speed with fallback
    const SHAPES=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]]];
    const COLORS=[null,'#00f3ff','#ff00ff','#f0ff00','#0aff00','#ff0055','#aa00ff','#ffffff'];

    function init(){board=Array(ROWS).fill(0).map(()=>Array(COLS).fill(0));score=0;gameOver=false;timeAccumulator=0;lastTime=0;createPiece();if(!this.loop)this.loop=requestAnimationFrame(update)}
    function createPiece(){const id=Math.floor(Math.random()*SHAPES.length);piece={m:SHAPES[id],c:id+1,x:Math.floor(COLS/2)-Math.floor(SHAPES[id][0].length/2),y:0};if(collide())gameOver=true}
    const collide=()=>piece.m.some((r,y)=>r.some((v,x)=>v!==0&&(board[y+piece.y]&&board[y+piece.y][x+piece.x])!==0));
    const merge=()=>piece.m.forEach((r,y)=>r.forEach((v,x)=>{if(v!==0)board[y+piece.y][x+piece.x]=piece.c}));
    
    function rotate(){
        const originalMatrix = piece.m;
        let newMatrix=originalMatrix[0].map((_,c)=>originalMatrix.map(r=>r[c])).reverse();
        piece.m = newMatrix;
        if (!collide()) return;

        // Wall Kick
        let originalX = piece.x;
        for (let kick of [1, -1, 2, -2]) {
            piece.x = originalX + kick;
            if (!collide()) return;
        }
        piece.x = originalX;
        piece.m = originalMatrix; // Revert rotation if all kicks fail
    }

    function hardDrop(){while(!collide()){piece.y++};piece.y--;playerDrop()}
    function playerDrop(){piece.y++;if(collide()){piece.y--;merge();createPiece();sweep()}timeAccumulator=0}
    function sweep(){outer:for(let y=ROWS-1;y>0;--y){for(let x=0;x<COLS;++x)if(board[y][x]===0)continue outer;board.splice(y,1);board.unshift(Array(COLS).fill(0));++y;score+=100}};
    
    const keyDown=e=>{if(gameOver)return;e.preventDefault();if(e.code==='ArrowLeft'){piece.x--;if(collide())piece.x++}if(e.code==='ArrowRight'){piece.x++;if(collide())piece.x--}if(e.code==='ArrowDown')playerDrop();if(e.code==='ArrowUp')rotate();if(e.code==='Space')hardDrop()};
    
    const update = (time=0) => {
        timeAccumulator+=time-lastTime;lastTime=time;
        if(timeAccumulator>=moveDelay){playerDrop();};
        ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
        board.forEach((r,y)=>r.forEach((v,x)=>{if(v!==0){ctx.fillStyle=COLORS[v];ctx.fillRect(x*BLOCK+OFFSET_X,y*BLOCK,BLOCK-1,BLOCK-1)}}));
        piece.m.forEach((r,y)=>r.forEach((v,x)=>{if(v!==0){ctx.fillStyle=COLORS[piece.c];ctx.fillRect((x+piece.x)*BLOCK+OFFSET_X,(y+piece.y)*BLOCK,BLOCK-1,BLOCK-1)}}));
        ctx.fillStyle='#fff';ctx.font='24px VT323';ctx.fillText("SCORE: "+score,10,30);
        
        if(gameOver){ctx.fillStyle="red";ctx.textAlign="center";ctx.font="40px VT323";ctx.fillText("GAME OVER",w/2,h/2)}
        else this.loop=requestAnimationFrame(update);
    };
    
    init();document.addEventListener('keydown',keyDown);
    return()=>{cancelAnimationFrame(this.loop);document.removeEventListener('keydown',keyDown)};
});

// ==========================================
// GAME 7: FLAPPY BOT
// ==========================================
registerGame(7, "FLAPPY BOT", "🐦", "Space to Jump", function(ctx, difficulty = 'normal') {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    let bird, pipes, frame, score, gameOver;
    
    if(this.loop) cancelAnimationFrame(this.loop);

    const gaps = { normal: 140, fast: 120, insane: 100 };
    const hitboxR = 10; // smaller than visual radius

    function init(){
        bird = { x: 50, y: h/2, dy: 0, r: 12 };
        pipes = []; frame = 0; score = 0; gameOver = false;
        if (!this.loop) { // Prevent loop from starting multiple times
             this.loop = requestAnimationFrame(loop);
        }
    }

    const keyDown = e => {
        if(e.code === "Space") { 
            e.preventDefault(); 
            if(!gameOver) bird.dy = -8;
            else init(); // Restart on space if game over
        }
    };

    const loop = () => {
        if(gameOver) {
            ctx.fillStyle="white"; ctx.textAlign="center"; ctx.font="40px VT323";
            ctx.fillText("CRASHED! Press SPACE to restart.",w/2,h/2); 
            return;
        }

        bird.dy += 0.6; bird.y += bird.dy; frame++;
        if(frame % 90 === 0) {
            let pipeH = Math.random() * (h - gaps[difficulty] - 100) + 50;
            pipes.push({ x: w, top: pipeH, passed: false });
        }
        
        pipes.forEach(p => {
            p.x -= 3;
            if(bird.x+hitboxR > p.x && bird.x-hitboxR < p.x+50 && (bird.y-hitboxR < p.top || bird.y+hitboxR > p.top+gaps[difficulty])) gameOver=true;
            if(p.x + 50 < bird.x && !p.passed) { score++; p.passed = true; }
        });

        pipes = pipes.filter(p => p.x > -60);
        if(bird.y + hitboxR > h || bird.y - hitboxR < 0) gameOver = true;

        ctx.fillStyle="#050011"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#0aff00"; ctx.shadowBlur=10; ctx.shadowColor="#0aff00";
        pipes.forEach(p => {
            ctx.fillRect(p.x, 0, 50, p.top);
            ctx.fillRect(p.x, p.top + gaps[difficulty], 50, h - (p.top + gaps[difficulty]));
        });
        ctx.shadowBlur=0;
        ctx.fillStyle="#f0ff00"; ctx.beginPath(); ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle="white"; ctx.font="40px VT323"; ctx.textAlign="center"; ctx.fillText(score, w/2, 50);

        this.loop = requestAnimationFrame(loop);
    };
    
    init();
    document.addEventListener('keydown', keyDown);
    return () => { cancelAnimationFrame(this.loop); this.loop = null; document.removeEventListener('keydown', keyDown); };
});

// ==========================================
// GAME 8: TIC-TAC-TOE (AI)
// ==========================================
registerGame(8, "TIC-TAC-TOE", "⭕", "Click to Place X", function(ctx, difficulty = 'normal') {
    const w=ctx.canvas.width, h=ctx.canvas.height;
    let board, currentPlayer, gameOver, winner, cellSize, OX,OY;
    const human="X", ai="O";

    if (this.aiTimeout) clearTimeout(this.aiTimeout);

    function init(){
        board=["","","","","","","","",""];
        currentPlayer=human;
        gameOver=false;
        winner=null;
        cellSize=Math.min(w,h)/3.5;
        OX=(w-cellSize*3)/2;
        OY=(h-cellSize*3)/2;
        draw();
    }

    const draw=()=>{
        ctx.fillStyle="#000";ctx.fillRect(0,0,w,h);
        ctx.strokeStyle="#00f3ff";ctx.lineWidth=4;ctx.shadowBlur=10;ctx.shadowColor="#00f3ff";
        ctx.beginPath();ctx.moveTo(OX+cellSize,OY);ctx.lineTo(OX+cellSize,OY+cellSize*3);
        ctx.moveTo(OX+cellSize*2,OY);ctx.lineTo(OX+cellSize*2,OY+cellSize*3);
        ctx.moveTo(OX,OY+cellSize);ctx.lineTo(OX+cellSize*3,OY+cellSize);
        ctx.moveTo(OX,OY+cellSize*2);ctx.lineTo(OX+cellSize*3,OY+cellSize*2);ctx.stroke();
        ctx.shadowBlur=0;
        ctx.font=`${cellSize/1.5}px Arial`;ctx.textAlign="center";ctx.textBaseline="middle";
        for(let i=0;i<9;i++){let v=board[i],x=OX+(i%3)*cellSize+cellSize/2,y=OY+Math.floor(i/3)*cellSize+cellSize/2;if(v==="X"){ctx.fillStyle="#ff00ff";ctx.fillText("X",x,y)}else if(v==="O"){ctx.fillStyle="#f0ff00";ctx.fillText("O",x,y)}}
        ctx.fillStyle="white";ctx.font="30px VT323";ctx.textAlign="center";
        if(winner)ctx.fillText(winner==="Tie"?"DRAW":winner+" WINS!",w/2,40);else ctx.fillText(`${currentPlayer}'s TURN`,w/2,40);
    };

    const checkWin=b=>{const W=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];for(let c of W)if(b[c[0]]&&b[c[0]]===b[c[1]]&&b[c[0]]===b[c[2]])return b[c[0]];return b.includes("")?null:"Tie"};
    const minimax=(b,d,isMax)=>{let res=checkWin(b);if(res!==null)return res===ai?10-d:(res===human?d-10:0);let best=isMax?-Infinity:Infinity;for(let i=0;i<9;i++){if(b[i]===""){b[i]=isMax?ai:human;best=isMax?Math.max(best,minimax(b,d+1,!isMax)):Math.min(best,minimax(b,d+1,isMax));b[i]=""}}return best};
    
    const aiMove=()=>{
        if(gameOver)return;
        let move;
        if(difficulty==='normal'&&Math.random()<0.5){
            let e=[];board.forEach((c,i)=>{if(c==='')e.push(i)});
            move=e[Math.floor(Math.random()*e.length)];
        }else{
            let bestS=-Infinity;
            for(let i=0;i<9;i++){if(board[i]===""){board[i]=ai;let s=minimax(board,0,false);board[i]="";if(s>bestS){bestS=s;move=i}}}
        }
        board[move]=ai;currentPlayer=human;winner=checkWin(board);
        if(winner)gameOver=true;
        draw();
    };

    const onClick=e=>{
        if(gameOver){init(); return;}
        if(currentPlayer!==human)return;
        const rect=canvas.getBoundingClientRect(),mX=e.clientX-rect.left,mY=e.clientY-rect.top;
        if(mX<OX||mX>OX+cellSize*3||mY<OY||mY>OY+cellSize*3)return;
        let idx=Math.floor((mY-OY)/cellSize)*3+Math.floor((mX-OX)/cellSize);
        if(board[idx]===""){
            board[idx]=human;winner=checkWin(board);
            if(winner){gameOver=true;draw()}
            else{currentPlayer=ai;draw();this.aiTimeout=setTimeout(aiMove,300)}
        }
    };
    
    init();
    canvas.addEventListener('mousedown',onClick);
    return()=>{if(this.aiTimeout)clearTimeout(this.aiTimeout);canvas.removeEventListener('mousedown',onClick)};
});

// ==========================================
// GAME 9: NEON SIMON
// ==========================================
registerGame(9, "NEON SIMON", "💡", "Memorize the Sequence", function(ctx, difficulty = 'normal') {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const colors = ["#ff0000", "#00ff00", "#0000ff", "#ffff00"];
    let sequence, playerSeq, level, flash, inputLocked, message;
    
    if (this.timeouts) this.timeouts.forEach(clearTimeout);
    this.timeouts = [];

    const size=150, cx=w/2, cy=h/2, pads=[{x:cx-size-10,y:cy-size-10},{x:cx+10,y:cy-size-10},{x:cx-size-10,y:cy+10},{x:cx+10,y:cy+10}];

    const init=()=>{
        sequence=[]; playerSeq=[]; level=1; flash=-1; inputLocked=true; message="WATCH";
        if (this.timeouts) this.timeouts.forEach(clearTimeout);
        this.timeouts = [];
        addToSeq();
    };

    const draw=()=>{
        ctx.fillStyle="#000";ctx.fillRect(0,0,w,h);
        pads.forEach((p,i)=>{ctx.fillStyle=i===flash?"#fff":colors[i];ctx.shadowBlur=i===flash?30:0;ctx.shadowColor=colors[i];ctx.fillRect(p.x,p.y,size,size)});
        ctx.shadowBlur=0;ctx.fillStyle="#fff";ctx.font="30px VT323";ctx.textAlign="center";
        ctx.fillText("LEVEL "+level,w/2,50);ctx.fillText(message,w/2,h-50)
    };
    
    const playSequence = () => {
        inputLocked=true;message="WATCH";draw();let i=0;
        const speed=Math.max(100, (600 - level*20) / (difficulty === 'fast' ? 1.5 : difficulty === 'insane' ? 2 : 1));
        const nextFlash = () => {
            if(i>=sequence.length){inputLocked=false;message="REPEAT";draw();return}
            flash=sequence[i];draw();
            this.timeouts.push(setTimeout(()=>{
                flash=-1;draw();
                this.timeouts.push(setTimeout(()=>{i++;nextFlash()},speed/2))
            },speed));
        };
        this.timeouts.push(setTimeout(nextFlash, 1000));
    };

    const addToSeq=()=>{sequence.push(Math.floor(Math.random()*4));playerSeq=[];playSequence.call(this)};
    
    const onClick=e=>{
        if(inputLocked)return;
        const rect=canvas.getBoundingClientRect(),mx=e.clientX-rect.left,my=e.clientY-rect.top;
        pads.forEach((p,i)=>{
            if(mx>p.x&&mx<p.x+size&&my>p.y&&my<p.y+size){
                flash=i;draw();this.timeouts.push(setTimeout(()=>flash=-1,200));
                playerSeq.push(i);
                if(playerSeq[playerSeq.length-1]!==sequence[playerSeq.length-1]){
                    message="GAME OVER";inputLocked=true;this.timeouts.push(setTimeout(init,2000));
                }else if(playerSeq.length===sequence.length){
                    level++;message="GOOD!";inputLocked=true;draw();this.timeouts.push(setTimeout(addToSeq,1000));
                }
            }
        })
    };
    
    init();
    canvas.addEventListener('mousedown',onClick);
    return()=>{canvas.removeEventListener('mousedown',onClick);if(this.timeouts)this.timeouts.forEach(clearTimeout)};
});

// ==========================================
// GAME 10: MEMORY HACK
// ==========================================
registerGame(10, "MEMORY HACK", "🧠", "Find Matching Pairs", function(ctx, difficulty = 'normal') {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    let cards, flipped, matched, locked, timeLeft, totalTime;
    const R=4,C=4,T=R*C,CW=80,CH=100,G=10,OX=(w-(C*(CW+G)))/2,OY=(h-(R*(CH+G)))/2;
    const ICONS=["⚡","💀","👽","💎","🔋","💊","💿","🔑"];
    const times={normal:60,fast:45,insane:30};

    // Defensive clear of previous game's timers
    if(this.timer)clearInterval(this.timer);
    if(this.flipTimeout)clearTimeout(this.flipTimeout);

    const init=()=>{
        // Clear timers from the same game instance
        if(this.timer)clearInterval(this.timer);
        if(this.flipTimeout)clearTimeout(this.flipTimeout);
        
        cards=[];flipped=[];matched=0;locked=false;totalTime=times[difficulty];timeLeft=totalTime;
        let deck=[...ICONS,...ICONS].sort(()=>Math.random()-0.5);
        for(let r=0;r<R;r++)for(let c=0;c<C;c++)cards.push({x:OX+c*(CW+G),y:OY+r*(CH+G),v:deck.pop(),s:0});
        
        this.timer=setInterval(()=>{
            timeLeft--;
            if(timeLeft<=0) gameOver("TIME'S UP!");
            draw();
        },1000);
        
        draw();
    };

    const gameOver=msg=>{
        clearInterval(this.timer);
        locked=true;
        ctx.fillStyle="rgba(0,0,0,0.8)";
        ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#f00";
        ctx.font="50px VT323";
        ctx.textAlign="center";
        ctx.fillText(msg,w/2,h/2);
    };

    const draw=()=>{
        ctx.fillStyle="#000";
        ctx.fillRect(0,0,w,h);
        
        cards.forEach(c=>{
            ctx.lineWidth=2;
            if(c.s===0){ // Hidden
                ctx.fillStyle="#333";ctx.strokeStyle="#0ff";
                ctx.fillRect(c.x,c.y,CW,CH);ctx.strokeRect(c.x,c.y,CW,CH);
                ctx.fillStyle="#0ff";ctx.font="30px VT323";ctx.textAlign="center";
                ctx.fillText("?",c.x+CW/2,c.y+CH/2+10);
            }else{ // Revealed
                ctx.fillStyle=c.s===2?"#121":"#212";
                ctx.strokeStyle=c.s===2?"#0af":"#f0f";
                ctx.fillRect(c.x,c.y,CW,CH);
                ctx.strokeRect(c.x,c.y,CW,CH);
                ctx.fillStyle="#fff";ctx.font="40px Arial";ctx.textAlign="center";
                ctx.fillText(c.v,c.x+CW/2,c.y+CH/2+15);
            }
        });
        
        // Timer Bar
        ctx.fillStyle="#444"; ctx.fillRect(10,10,w-20,20);
        ctx.fillStyle="#0af"; ctx.fillRect(10,10,(w-20)*(timeLeft/totalTime),20);
        
        if(matched===T/2) gameOver("SYSTEM HACKED!");
    };
    
    const onClick=e=>{
        if(locked || matched === T / 2) return;
        
        const rect=canvas.getBoundingClientRect(),mx=e.clientX-rect.left,my=e.clientY-rect.top;
        for(let c of cards){
            if(c.s===0&&mx>c.x&&mx<c.x+CW&&my>c.y&&my<c.y+CH){
                c.s=1;
                flipped.push(c);
                if(flipped.length===2){
                    locked=true;
                    if(flipped[0].v===flipped[1].v){
                        flipped.forEach(fc=>fc.s=2);
                        matched++;
                        locked=false;
                        flipped=[];
                    }else{
                        this.flipTimeout=setTimeout(()=>{
                            flipped.forEach(fc=>fc.s=0);
                            locked=false;
                            flipped=[];
                        },800);
                    }
                }
                draw();
                break;
            }
        }
    };

    init();
    canvas.addEventListener('mousedown',onClick);
    
    // Return the cleanup function
    return()=>{
        clearInterval(this.timer);
        clearTimeout(this.flipTimeout);
        canvas.removeEventListener('mousedown',onClick);
    };
});

// ==========================================
// GAME 11: MINESWEEPER
// ==========================================
registerGame(11, "MINEFIELD", "💣", "L-Click: Reveal, R-Click: Flag", (ctx, difficulty = 'normal') => {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const difficulties = {
        normal: { COLS: 15, ROWS: 10, MINES: 20 },
        fast: { COLS: 20, ROWS: 15, MINES: 40 },
        insane: { COLS: 25, ROWS: 20, MINES: 99 }
    };
    const { COLS, ROWS, MINES } = difficulties[difficulty];
    const TILE_SIZE = Math.min((w-40) / COLS, (h-80) / ROWS);
    const OFFSET_X = (w - COLS * TILE_SIZE) / 2;
    const OFFSET_Y = (h - ROWS * TILE_SIZE) / 2 + 40;
    
    let grid, gameOver, firstClick, revealedCount, flagsPlaced;

    // Defensive cleanup
    if (this.onClick) canvas.removeEventListener('mousedown', this.onClick);
    if (this.onContextMenu) canvas.removeEventListener('contextmenu', this.onContextMenu);

    function init() {
        gameOver = false;
        firstClick = true;
        revealedCount = 0;
        flagsPlaced = 0;
        grid = Array(ROWS).fill(0).map(() => Array(COLS).fill(0).map(() => ({ mine: false, revealed: false, flagged: false, count: 0 })));
        draw();
    }

    function plantMines(firstR, firstC) {
        let minesPlanted = 0;
        while (minesPlanted < MINES) {
            const r = Math.floor(Math.random() * ROWS);
            const c = Math.floor(Math.random() * COLS);
            if (!grid[r][c].mine && !(r === firstR && c === firstC)) {
                grid[r][c].mine = true;
                minesPlanted++;
            }
        }
        for (let r=0;r<ROWS;r++) for (let c=0;c<COLS;c++) {
            if (grid[r][c].mine) continue;
            for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){
                const nr=r+dr, nc=c+dc;
                if(nr>=0&&nr<ROWS&&nc>=0&&nc<COLS&&grid[nr][nc].mine) grid[r][c].count++;
            }
        }
    }
    
    function reveal(r, c) {
        if(r<0||r>=ROWS||c<0||c>=COLS||grid[r][c].revealed||grid[r][c].flagged) return;
        grid[r][c].revealed = true;
        revealedCount++;
        if (grid[r][c].mine) {
            gameOver = true;
            grid.forEach(row => row.forEach(cell => {if(cell.mine)cell.revealed=true})); // Reveal all mines
            return;
        }
        if (grid[r][c].count === 0) for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) reveal(r+dr, c+dc);
    }

    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        ctx.textAlign="center"; ctx.textBaseline="middle";
        for (let r=0; r<ROWS; r++) for (let c=0; c<COLS; c++) {
            const x=c*TILE_SIZE+OFFSET_X, y=r*TILE_SIZE+OFFSET_Y, cell=grid[r][c];
            ctx.strokeStyle="#444";
            ctx.strokeRect(x,y,TILE_SIZE,TILE_SIZE);
            if (cell.revealed) {
                ctx.fillStyle="#222";
                ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
                if(cell.mine){
                    ctx.fillStyle="red";
                    ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
                    ctx.fillStyle="white";ctx.font=`${TILE_SIZE*.8}px VT323`;ctx.fillText("💣",x+TILE_SIZE/2,y+TILE_SIZE/2.5);
                }
                else if(cell.count>0){
                    const clrs=[0,"#00f3ff","#0aff00","#f0ff00","#ff8c00","#ff0000"];
                    ctx.fillStyle=clrs[cell.count]||"white";
                    ctx.font=`${TILE_SIZE*.8}px VT323`;
                    ctx.fillText(cell.count,x+TILE_SIZE/2,y+TILE_SIZE/2.5);
                }
            } else {
                 ctx.fillStyle="#333";
                 ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
                 if (cell.flagged) {
                    ctx.fillStyle="red";ctx.font=`${TILE_SIZE*.8}px VT323`;ctx.fillText("🚩",x+TILE_SIZE/2,y+TILE_SIZE/2.5);
                }
            }
        }
        
        ctx.fillStyle = "white"; ctx.font = "24px VT323";
        ctx.fillText(`Mines: ${MINES - flagsPlaced}`, w/2, 30);

        if(gameOver){ctx.fillStyle="rgba(255,0,0,0.5)";ctx.fillRect(0,0,w,h);ctx.fillStyle="white";ctx.font="50px VT323";ctx.fillText("GAME OVER",w/2,h/2)}
        else if(revealedCount===ROWS*COLS-MINES){ctx.fillStyle="rgba(0,255,0,0.5)";ctx.fillRect(0,0,w,h);ctx.fillStyle="white";ctx.font="50px VT323";ctx.fillText("YOU WIN!",w/2,h/2);gameOver=true}
    }

    this.onClick = (e) => {
        if(gameOver) { init(); return; }
        const r=Math.floor((e.clientY-canvas.getBoundingClientRect().top-OFFSET_Y)/TILE_SIZE), c=Math.floor((e.clientX-canvas.getBoundingClientRect().left-OFFSET_X)/TILE_SIZE);
        if(r<0||r>=ROWS||c<0||c>=COLS) return;
        if(e.button===0){ // Left click
            if(firstClick){plantMines(r,c);firstClick=false}
            reveal(r,c);
        } else if(e.button===2 && !grid[r][c].revealed){ // Right click
            grid[r][c].flagged=!grid[r][c].flagged;
            flagsPlaced += grid[r][c].flagged ? 1 : -1;
        }
        draw();
    };
    
    this.onContextMenu = e => e.preventDefault();
    
    init();
    canvas.addEventListener('mousedown', this.onClick);
    canvas.addEventListener('contextmenu', this.onContextMenu);
    
    return () => { 
        canvas.removeEventListener('mousedown', this.onClick);
        canvas.removeEventListener('contextmenu', this.onContextMenu);
    };
});

// ==========================================
// GAME 12: DOODLE JUMP CLONE
// ==========================================
registerGame(12, "CYBER JUMPER", "🚀", "Arrows Left/Right to Move", (ctx, difficulty = 'normal') => {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    let player, platforms, score, cameraY, animationId;
    const platformH=15, platformW=80;
    const settings = {
        normal: { gravity: 0.4, scarcity: 80, jump: -12 },
        fast: { gravity: 0.5, scarcity: 90, jump: -14 },
        insane: { gravity: 0.6, scarcity: 100, jump: -16 }
    };
    const { gravity, scarcity, jump } = settings[difficulty];

    // Defensive Restart
    if (this.animationId) cancelAnimationFrame(this.animationId);
    if (this.keyDown) document.removeEventListener('keydown', this.keyDown);
    if (this.keyUp) document.removeEventListener('keyup', this.keyUp);

    function init() {
        player={x:w/2-20,y:h-50,w:40,h:40,dy:jump,dx:0};
        platforms=[{x:w/2-platformW/2,y:h-30,w:platformW,h:platformH,type:'still', color: '#0aff00'}];
        score=0; cameraY=0;
        for(let i=1;i<15;i++) addNewPlatform(h-i*scarcity);
        if(!this.animationId) loop();
    }
    
    function addNewPlatform(y) {
        const typeRoll = Math.random();
        let type, color;
        if (typeRoll < 0.1) { type = 'breaking'; color = '#A0522D'; }
        else if (typeRoll < 0.3) { type = 'moving'; color = '#00f3ff'; }
        else { type = 'still'; color = '#0aff00'; }
        platforms.push({ x:Math.random()*(w-platformW), y:y, w:platformW, h:platformH, type, color, speed:(type==='moving'?(Math.random()-.5)*4:0) });
    }

    this.keyDown=(e)=>{if(e.code==="ArrowLeft")player.dx=-6;if(e.code==="ArrowRight")player.dx=6};
    this.keyUp=(e)=>{if(e.code==="ArrowLeft"||e.code==="ArrowRight")player.dx=0};

    function loop() {
        player.dy+=gravity; player.y+=player.dy; player.x+=player.dx;
        
        // Camera follows player
        if(player.y - cameraY < h/2.5) cameraY=player.y-h/2.5;
        
        platforms.forEach(p=>{
            if(p.type==='moving'){p.x+=p.speed;if(p.x<0||p.x+p.w>w)p.speed*=-1}
            // Collision check
            if(player.dy>0&&player.x<p.x+p.w&&player.x+player.w>p.x&&player.y+player.h>p.y&&player.y+player.h<p.y+p.h+20){
                if(p.type==='breaking') p.type='broken'; else player.dy=jump;
            }
        });
        
        platforms=platforms.filter(p=>p.type!=='broken');
        
        // Wrap player horizontally
        if(player.x>w)player.x=-player.w; if(player.x<-player.w)player.x=w;
        
        // Add new platforms and update score
        while(platforms[platforms.length-1].y > cameraY - 50) {
            addNewPlatform(platforms[platforms.length-1].y - (scarcity + Math.random()*20));
        }
        score = Math.floor(-cameraY/10);

        // Remove old platforms
        if(platforms[0].y > cameraY + h) platforms.shift();
        
        // Game Over
        if(player.y-cameraY>h){
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
            ctx.fillStyle="red";ctx.font="40px VT323";ctx.textAlign="center";ctx.fillText("GAME OVER - Score: "+score,w/2,h/2);
            return;
        }

        ctx.fillStyle="#050011"; ctx.fillRect(0,0,w,h); 
        ctx.save(); 
        ctx.translate(0,-cameraY);
        ctx.fillStyle="#f0ff00"; ctx.fillRect(player.x,player.y,player.w,player.h);
        platforms.forEach(p=>{ctx.fillStyle=p.color; ctx.fillRect(p.x,p.y,p.w,p.h)});
        ctx.restore();
        ctx.fillStyle="#fff";ctx.font="24px VT323";ctx.textAlign="left";ctx.fillText("SCORE: "+score,10,30);
        
        this.animationId=requestAnimationFrame(loop);
    }
    
    init();
    document.addEventListener('keydown',this.keyDown); 
    document.addEventListener('keyup',this.keyUp);
    
    return ()=>{
        cancelAnimationFrame(this.animationId);
        document.removeEventListener('keydown',this.keyDown);
        document.removeEventListener('keyup',this.keyUp)
    };
});

// ==========================================
// GAME 13: 2048
// ==========================================
registerGame(13, "2048 HACK", "🔢", "Arrows to Merge Tiles", (ctx, difficulty = 'normal') => {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const SIZE=4, TILE_SIZE=Math.min(w,h)/(SIZE+1), GAP=TILE_SIZE/10, TOTAL_TILE_SIZE = TILE_SIZE+GAP;
    const OFFSET_X=(w-SIZE*TOTAL_TILE_SIZE)/2+GAP/2, OFFSET_Y=(h-SIZE*TOTAL_TILE_SIZE)/2+GAP/2;
    let board, score, gameOver, tiles;

    // Defensive clear
    if (this.keyDown) document.removeEventListener('keydown', this.keyDown);
    
    const COLORS={0:"#3c3a32",2:"#eee4da",4:"#ede0c8",8:"#f2b179",16:"#f59563",32:"#f67c5f",64:"#f65e3b",128:"#edcf72",256:"#edcc61",512:"#edc850",1024:"#edc53f",2048:"#edc22e", 4096:"#3c3a32"};

    function init(){
        board=Array(SIZE*SIZE).fill(0);
        score=0;
        gameOver=false;
        addRandomTile();
        addRandomTile();
        draw();
    }
    
    function addRandomTile(){
        let e=[];
        board.forEach((v,i)=>{if(v===0)e.push(i)});
        if(e.length>0){
            let val = Math.random() > 0.9 ? 4 : 2;
            if(difficulty==='insane' && Math.random() > 0.5) val = 4;
            if(difficulty==='fast' && Math.random() > 0.7) val = 4;
            board[e[Math.floor(Math.random()*e.length)]]=val;
        }
    }
    
    function draw(){
        ctx.fillStyle="#bbada0"; ctx.fillRect(0,0,w,h);
        ctx.textAlign="center";ctx.textBaseline="middle";

        for(let i=0; i<SIZE*SIZE; i++) {
            const r=Math.floor(i/SIZE), c=i%SIZE;
            const x = c*TOTAL_TILE_SIZE + OFFSET_X;
            const y = r*TOTAL_TILE_SIZE + OFFSET_Y;
            const val = board[i];

            ctx.fillStyle = COLORS[val] || '#3c3a32';
            ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
            if(val!==0){
                ctx.fillStyle = val > 4 ? "#f9f6f2" : "#776e65";
                ctx.font=`bold ${TILE_SIZE/(val > 1000 ? 2.5 : 2)}px VT323`;
                ctx.fillText(val, x+TILE_SIZE/2, y+TILE_SIZE/2);
            }
        }

        ctx.fillStyle="white";ctx.font="30px VT323";
        ctx.fillText("SCORE: "+score,w/2,30);
        if(gameOver){ctx.fillStyle="rgba(0,0,0,0.7)";ctx.fillRect(0,0,w,h);ctx.fillStyle="red";ctx.font="50px VT323";ctx.fillText("GAME OVER",w/2,h/2)}
    }
    
    function move(dir){
        if(gameOver) return;
        let moved=false, currentScore = 0;
        for(let i=0;i<SIZE;i++){
            let row;
            if(dir==='left'||dir==='right'){row=board.slice(i*SIZE,i*SIZE+SIZE)}
            else{row=Array.from({length:SIZE},(_,j)=>board[j*SIZE+i])}
            
            if(dir==='right'||dir==='down')row.reverse();
            let filtered=row.filter(v=>v);
            for(let j=0;j<filtered.length-1;j++)if(filtered[j]===filtered[j+1]){filtered[j]*=2;currentScore+=filtered[j];filtered.splice(j+1,1)}
            let newRow=filtered.concat(Array(SIZE-filtered.length).fill(0));
            if(dir==='right'||dir==='down')newRow.reverse();

            for(let j=0;j<SIZE;j++){
                let idx=(dir==='left'||dir==='right')?i*SIZE+j:j*SIZE+i;
                if(board[idx]!==newRow[j]) moved=true;
                board[idx]=newRow[j];
            }
        }
        if(moved) {
            score += currentScore;
            addRandomTile();
            if(!board.includes(0)){
                let canMove=false;
                for(let i=0; i<SIZE*SIZE; i++) {
                    const r=Math.floor(i/SIZE), c=i%SIZE;
                    if((c<SIZE-1 && board[i]===board[i+1]) || (r<SIZE-1 && board[i]===board[i+SIZE])) {
                        canMove=true;
                        break;
                    }
                }
                if(!canMove) gameOver=true;
            }
        }
        draw();
    }

    this.keyDown=(e)=>{
        if(gameOver && e.code === 'Space') { init(); return; }
        if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))return;
        e.preventDefault();
        move(e.code.replace('Arrow','').toLowerCase());
    };
    
    init();
    document.addEventListener('keydown',this.keyDown);
    
    return ()=>{
        document.removeEventListener('keydown',this.keyDown);
    };
});

// ==========================================
// GAME 14: FRUIT NINJA CLONE
// ==========================================
registerGame(14, "CYBER SLICE", "🍉", "Click and Drag to Slice", (ctx, difficulty = 'normal') => {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    let fruits, trail, score, lives, isSlicing, animationId;
    const settings = { normal:{bombChance:0.1, speed:1, freq: 40}, fast:{bombChance:0.2, speed:1.2, freq: 30}, insane:{bombChance:0.3, speed:1.5, freq: 20}};
    const {bombChance, speed, freq} = settings[difficulty];

    // Defensive Restart
    if(this.animationId) cancelAnimationFrame(this.animationId);
    if(this.onMouseMove) canvas.removeEventListener('mousemove', this.onMouseMove);
    if(this.onMouseDown) canvas.removeEventListener('mousedown', this.onMouseDown);
    if(this.onMouseUp) canvas.removeEventListener('mouseup', this.onMouseUp);

    function init() {
        fruits=[]; trail=[]; score=0; lives=3; isSlicing=false;
        if(!this.animationId) loop();
    }
    
    function spawnFruit(){
        const type=Math.random()<bombChance?'💣':'🍉';
        const angle = Math.random() * 0.6 * Math.PI + 0.2 * Math.PI; // Launch between 36-144 degrees
        const velocity = (15 + Math.random()*5) * speed;
        fruits.push({x:Math.random()*w,y:h+50,r:30,dx:Math.cos(angle)*velocity,dy:-Math.sin(angle)*velocity,g:0.3,type,spin: (Math.random() - 0.5) * 0.2, angle:0})
    }

    this.onMouseMove=(e)=>{if(!isSlicing)return;trail.push({x:e.clientX-canvas.getBoundingClientRect().left,y:e.clientY-canvas.getBoundingClientRect().top,time:Date.now()});if(trail.length>20)trail.shift()};
    this.onMouseDown=(e)=>{isSlicing=true;trail=[]}; 
    this.onMouseUp=(e)=>{isSlicing=false};

    function loop(){
        if(Math.random() < 1/freq) spawnFruit();

        ctx.fillStyle="rgba(0,0,0,0.4)";ctx.fillRect(0,0,w,h);
        
        for(let i=fruits.length-1;i>=0;i--){
            let f=fruits[i];
            f.dy+=f.g; f.x+=f.dx; f.y+=f.dy; f.angle += f.spin;
            
            let sliced = false;
            if(isSlicing&&trail.length>1) {
                for(let j=0;j<trail.length-1;j++) {
                    if(Math.hypot(f.x-trail[j].x,f.y-trail[j].y)<f.r){
                        if(f.type==='💣'){lives=0; gameOver(); return;}
                        else{score++};
                        fruits.splice(i,1);
                        sliced = true;
                        break;
                    }
                }
            }

            if(!sliced && f.y>h+100){if(f.type!=='💣')lives--;fruits.splice(i,1)}
            
            ctx.save();
            ctx.translate(f.x,f.y);
            ctx.rotate(f.angle);
            ctx.font="40px Arial";ctx.textAlign="center";ctx.textBaseline="middle";
            ctx.fillText(f.type,0,0);
            ctx.restore();
        }
        
        if(isSlicing&&trail.length>1){
            ctx.lineWidth=5; ctx.lineCap = 'round';
            for(let i=1;i<trail.length;i++){
                const life = (Date.now() - trail[i].time) / 200;
                if (life > 1) continue;
                ctx.strokeStyle=`rgba(255,255,255,${1-life})`;
                ctx.beginPath();ctx.moveTo(trail[i-1].x,trail[i-1].y);ctx.lineTo(trail[i].x,trail[i].y);ctx.stroke();
            }
        }
        
        ctx.fillStyle="white";ctx.font="30px VT323";ctx.textAlign="left";ctx.fillText("SCORE: "+score,10,30);ctx.fillText("LIVES: "+"❤️".repeat(lives),w-150,30);
        
        if(lives<=0) gameOver();
        else this.animationId=requestAnimationFrame(loop);
    }
    
    function gameOver() {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
        ctx.fillStyle="rgba(0,0,0,0.7)";ctx.fillRect(0,0,w,h);
        ctx.fillStyle="red";ctx.font="50px VT323";ctx.textAlign="center";
        ctx.fillText("GAME OVER!",w/2,h/2);
    }
    
    init();
    canvas.addEventListener('mousemove',this.onMouseMove);
    canvas.addEventListener('mousedown',this.onMouseDown);
    window.addEventListener('mouseup',this.onMouseUp); // Use window for mouseup
    
    return()=>{
        cancelAnimationFrame(this.animationId);
        canvas.removeEventListener('mousemove',this.onMouseMove);
        canvas.removeEventListener('mousedown',this.onMouseDown);
        window.removeEventListener('mouseup',this.onMouseUp);
    };
});

// ==========================================
// GAME 15: TYPING SPEED TEST
// ==========================================
registerGame(15, "WORD FALL", "⌨️", "Type the Falling Words", (ctx, difficulty = 'normal') => {
    const w=ctx.canvas.width, h=ctx.canvas.height;
    const WORDS=["the","be","to","of","and","a","in","that","have","it","for","not","on","with","he","as","you","do","at","this","but","his","by","from", "javascript", "Array", "function", "object", "typescript", "developer", "interface", "string", "number", "boolean"];
    let fallingWords,typed,score,lives,frame,animationId;
    const settings={normal:{speed:1,len:3, freq: 100},fast:{speed:1.5,len:4, freq: 70},insane:{speed:2,len:5, freq: 40}};
    const diffSetting = settings[difficulty];

    // Defensive Restart
    if(this.animationId) cancelAnimationFrame(this.animationId);
    if(this.onKeyDown) document.removeEventListener('keydown', this.onKeyDown);


    function init(){
        fallingWords=[];
        typed="";
        score=0;
        lives=5;
        frame=0;
        if(!this.animationId) loop();
    }

    function spawnWord(){
        const len=diffSetting.len+Math.floor(Math.random()*3);
        const availableWords = WORDS.filter(w=>w.length>=len);
        const text=availableWords[Math.floor(Math.random()*availableWords.length)]||"error";
        fallingWords.push({text,x:Math.random()*(w-100),y:0,speed:(1+Math.random())*diffSetting.speed})
    }

    this.onKeyDown=e=>{
        if(lives<=0){
            if(e.code === 'Space') init();
            return;
        }
        e.preventDefault();
        
        if(e.key.length===1&&e.key.match(/[a-z]/i))typed+=e.key.toLowerCase();
        if(e.key==="Backspace")typed=typed.slice(0,-1);
        if(e.key==="Enter"){
            const idx=fallingWords.findIndex(w=>w.text===typed);
            if(idx!==-1){
                score+=fallingWords[idx].text.length;
                fallingWords.splice(idx,1);
                typed="";
            }
        }
    };

    function loop(){
        frame++; 
        if(frame % Math.round(diffSetting.freq / diffSetting.speed) === 0) spawnWord();

        for(let i=fallingWords.length-1;i>=0;i--){
            let w=fallingWords[i];
            w.y+=w.speed;
            if(w.y>h){
                fallingWords.splice(i,1);
                lives--;
            }
        }

        ctx.fillStyle="#050011";ctx.fillRect(0,0,w,h);
        ctx.font="24px VT323";
        fallingWords.forEach(wrd=>{
            const isMatch = wrd.text.startsWith(typed);
            ctx.fillStyle = isMatch && typed ? "#f0ff00" : (isMatch ? "#00f3ff" : "white");
            if (isMatch && typed) {
                ctx.shadowBlur = 10;
                ctx.shadowColor = "#f0ff00";
            }
            ctx.fillText(wrd.text,wrd.x,wrd.y);
            ctx.shadowBlur = 0;
        });

        ctx.fillStyle="white";ctx.textAlign="left";ctx.fillText("SCORE: "+score,10,30);
        ctx.fillStyle = lives > 2 ? "white" : "red";
        ctx.fillText("LIVES: "+lives,w-120,30);
        
        ctx.textAlign="center";
        ctx.fillStyle="lime";
        ctx.fillRect(w/2 - typed.length * 7 - 5, h-40, typed.length * 14 + 10, 30);
        ctx.fillStyle="black";
        ctx.fillText("> "+typed,w/2,h-25);
        
        if(lives<=0){
            ctx.fillStyle="rgba(0,0,0,0.8)";ctx.fillRect(0,0,w,h);
            ctx.fillStyle="red";ctx.font="50px VT323";ctx.textAlign="center";
            ctx.fillText("GAME OVER",w/2,h/2);
            ctx.font="30px VT323";
            ctx.fillText("Press Space to Restart", w/2, h/2 + 50);
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        } else {
            this.animationId=requestAnimationFrame(loop);
        }
    }

    init(); 
    document.addEventListener('keydown',this.onKeyDown);
    
    return()=>{
        cancelAnimationFrame(this.animationId);
        document.removeEventListener('keydown',this.onKeyDown);
    };
});

// ==========================================
// GAME 16: MAZE RUNNER
// ==========================================
registerGame(16, "MAZE RUNNER", "🗺️", "Arrows to Move", (ctx, difficulty = 'normal') => {
    const w=ctx.canvas.width, h=ctx.canvas.height;
    const SIZES={normal:{c:25,r:19},fast:{c:35,r:27},insane:{c:45,r:35}};
    const {c:MAZE_COLS,r:MAZE_ROWS}=SIZES[difficulty];
    const TILE_W=w/MAZE_COLS,TILE_H=h/MAZE_ROWS;
    let maze,player,exit,animationId;

    // Defensive Restart
    if(this.animationId) cancelAnimationFrame(this.animationId);
    if(this.onKeyDown) document.removeEventListener('keydown', this.onKeyDown);


    function init(){
        player={x:1,y:1};
        exit={x:MAZE_COLS-2,y:MAZE_ROWS-2};
        generateMaze();
        if(!this.animationId) loop();
    }

    function generateMaze() {
        maze = Array(MAZE_ROWS).fill(0).map(() => Array(MAZE_COLS).fill(1));
        const stack = [{x:1, y:1}];
        maze[1][1] = 0;

        while (stack.length > 0) {
            let { x, y } = stack[stack.length - 1];
            const neighbors = [];
            if (y > 1 && maze[y - 2][x] === 1) neighbors.push({ x: x, y: y - 2, wall: { x: x, y: y - 1 } });
            if (y < MAZE_ROWS - 2 && maze[y + 2][x] === 1) neighbors.push({ x: x, y: y + 2, wall: { x: x, y: y + 1 } });
            if (x > 1 && maze[y][x - 2] === 1) neighbors.push({ x: x - 2, y: y, wall: { x: x - 1, y: y } });
            if (x < MAZE_COLS - 2 && maze[y][x + 2] === 1) neighbors.push({ x: x + 2, y: y, wall: { x: x + 1, y: y } });

            if (neighbors.length > 0) {
                const next = neighbors[Math.floor(Math.random() * neighbors.length)];
                maze[next.wall.y][next.wall.x] = 0;
                maze[next.y][next.x] = 0;
                stack.push(next);
            } else {
                stack.pop();
            }
        }
        maze[exit.y][exit.x] = 2; // Mark exit
    }
    
    function draw(){
        ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
        for(let y=0;y<MAZE_ROWS;y++) {
            for(let x=0;x<MAZE_COLS;x++){
                if(maze[y][x]===1) ctx.fillStyle='#00f3ff';
                else if(maze[y][x]===2) ctx.fillStyle='#ff00ff';
                else continue;
                ctx.fillRect(x*TILE_W,y*TILE_H,TILE_W,TILE_H);
            }
        }
        ctx.fillStyle='#f0ff00';
        ctx.fillRect(player.x*TILE_W,player.y*TILE_H,TILE_W,TILE_H);
    }
    
    this.onKeyDown=e=>{
        e.preventDefault();
        let{x,y}=player,nx=x,ny=y;
        if(e.code==='ArrowUp')ny--;
        if(e.code==='ArrowDown')ny++;
        if(e.code==='ArrowLeft')nx--;
        if(e.code==='ArrowRight')nx++;
        
        if(ny>=0&&ny<MAZE_ROWS&&nx>=0&&nx<MAZE_COLS&&maze[ny][nx]!==1){
            player.x=nx;player.y=ny;
        }
        
        if(player.x===exit.x&&player.y===exit.y){
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
            document.removeEventListener('keydown',this.onKeyDown);

            ctx.fillStyle="rgba(0,255,0,0.7)";ctx.fillRect(0,0,w,h);
            ctx.fillStyle="white";ctx.font="50px VT323";ctx.textAlign="center";
            ctx.fillText("ESCAPED!",w/2,h/2);
        }
    };

    const loop=()=>{
        draw();
        this.animationId=requestAnimationFrame(loop);
    };
    
    init();
    document.addEventListener('keydown',this.onKeyDown);
    
    return()=>{
        cancelAnimationFrame(this.animationId);
        document.removeEventListener('keydown',this.onKeyDown);
    };
});

// ==========================================
// GAME 17: MISSILE COMMAND
// ==========================================
registerGame(17, "CITY DEFENSE", "🏙️", "Click to Shoot Interceptors", (ctx, difficulty = 'normal') => {
    const w=ctx.canvas.width,h=ctx.canvas.height;
    let cities,missiles,explosions,score,frame,animationId;
    const settings={normal:{speed:.005,clusters:1, spawnRate: 80},fast:{speed:.008,clusters:2, spawnRate: 60},insane:{speed:.01,clusters:3, spawnRate: 40}};
    const diffSetting = settings[difficulty];

    // Defensive Restart
    if(this.animationId) cancelAnimationFrame(this.animationId);
    if(this.onClick) canvas.removeEventListener('mousedown', this.onClick);

    function init(){
        cities=[{x:w/6,h:20,a:1},{x:w/2,h:20,a:1},{x:5*w/6,h:20,a:1}];
        missiles=[];
        explosions=[];
        score=0;
        frame=0;
        if(!this.animationId) loop();
    }
    
    function spawnMissile(){
        const targetCity = cities.find(c => c.a);
        if (!targetCity) return; // All cities destroyed
        
        const targetX = targetCity.x;
        for(let i=0; i < diffSetting.clusters; i++) {
            missiles.push({x1:Math.random()*w,y1:0,x2:targetX + (Math.random()-.5)*50,y2:h-20,speed:(diffSetting.speed+Math.random()*.005),p:0})
        }
    }
    
    this.onClick=e=>{
        explosions.push({x:e.clientX-canvas.getBoundingClientRect().left,y:e.clientY-canvas.getBoundingClientRect().top,r:10,maxR:50,life:1,isPlayer:true})
    };

    function loop(){
        frame++;
        if(frame % diffSetting.spawnRate === 0) spawnMissile();
        
        ctx.fillStyle="rgba(0,0,10,0.2)";ctx.fillRect(0,0,w,h);
        
        for(let i=missiles.length-1;i>=0;i--){
            const m=missiles[i];
            m.p+=m.speed;
            const cX=m.x1+(m.x2-m.x1)*m.p, cY=m.y1+(m.y2-m.y1)*m.p;
            
            ctx.strokeStyle="#f00"; ctx.lineWidth=2;
            ctx.beginPath();ctx.moveTo(m.x1,m.y1);ctx.lineTo(cX,cY);ctx.stroke();
            
            let hit=false;
            for(const e of explosions) {
                if(Math.hypot(cX-e.x,cY-e.y)<e.r){
                    hit=true;
                    break;
                }
            }

            if(hit||m.p>=1){
                if(hit){
                    explosions.push({x:cX,y:cY,r:10,maxR:30,life:1,isPlayer:false});
                    score+=10;
                } else {
                    cities.forEach(c=>{if(c.a&&Math.abs(cX-c.x)<25)c.a=0});
                }
                missiles.splice(i,1);
            }
        }
        
        for(let i=explosions.length-1;i>=0;i--){
            const e=explosions[i];
            e.life-=0.02;
            e.r=e.maxR*(1-(e.life*e.life));
            ctx.fillStyle=e.isPlayer?`rgba(0,200,255,${e.life})`:`rgba(255,255,0,${e.life})`;
            ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,Math.PI*2);ctx.fill();
            if(e.life<=0)explosions.splice(i,1);
        }
        
        cities.forEach(c=>{if(c.a){ctx.fillStyle="#00f3ff";ctx.fillRect(c.x-25,h-c.h,50,c.h)}});
        ctx.fillStyle="white";ctx.font="24px VT323";ctx.fillText("SCORE: "+score,10,30);
        
        if(cities.every(c=>!c.a)){
            ctx.fillStyle="red";ctx.font="50px VT323";ctx.textAlign="center";
            ctx.fillText("CITIES DESTROYED",w/2,h/2);
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        } else {
            this.animationId=requestAnimationFrame(loop);
        }
    }
    
    init();
    canvas.addEventListener('mousedown',this.onClick);
    
    return()=>{
        cancelAnimationFrame(this.animationId);
        canvas.removeEventListener('mousedown',this.onClick)
    };
});

// ==========================================
// GAME 18: CONNECT 4
// ==========================================
registerGame(18, "CONNECT FOUR", "🔵", "Click a Column to Drop a Chip", function(ctx, difficulty = 'normal') {
    const w=ctx.canvas.width,h=ctx.canvas.height,ROWS=6,COLS=7;
    const TILE=Math.min((w-20)/COLS,(h-100)/ROWS),OX=(w-COLS*TILE)/2,OY=(h-ROWS*TILE)/2+50;
    let board,turn,winner,fallingPiece;

    // Defensive clear
    if(this.animationId) cancelAnimationFrame(this.animationId);
    if(this.onClick) canvas.removeEventListener('mousedown',this.onClick);
    
    function init(){
        board=Array(ROWS*COLS).fill(0);
        turn=1;
        winner=0;
        fallingPiece=null;
        if(this.animationId) cancelAnimationFrame(this.animationId);
        draw();
    }
    
    function draw(){
        ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#0000AA';ctx.fillRect(OX-5,OY-5,COLS*TILE+10,ROWS*TILE+10);
        for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
            const v=board[r*COLS+c],x=c*TILE+OX+TILE/2,y=r*TILE+OY+TILE/2;
            ctx.beginPath();
            ctx.arc(x,y,TILE/2-5,0,Math.PI*2);
            ctx.fillStyle=v===1?'#f00':v===2?'#f0ff00':'#222';
            ctx.fill();
        }
        if(fallingPiece){
            ctx.fillStyle=fallingPiece.player===1?'#f00':'#f0ff00';
            ctx.beginPath();ctx.arc(fallingPiece.x,fallingPiece.y,TILE/2-5,0,Math.PI*2);
            ctx.fill();
        }
        ctx.fillStyle='white';ctx.font="30px VT323";ctx.textAlign="center";
        if(winner)ctx.fillText(winner==='Tie'?"TIE":`${winner===1?'RED':'YELLOW'} WINS!`,w/2,40);
        else ctx.fillText(`${turn===1?"YOUR":"AI'S"} Turn`,w/2,40);
    }
    
    const checkWin=b=>{const c4=(a,b,c,d)=>a&&a===b&&a===c&&a===d;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const i=r*COLS+c;if(c<=COLS-4&&c4(b[i],b[i+1],b[i+2],b[i+3]))return b[i];if(r<=ROWS-4&&c4(b[i],b[i+COLS],b[i+2*COLS],b[i+3*COLS]))return b[i];if(c<=COLS-4&&r<=ROWS-4&&c4(b[i],b[i+COLS+1],b[i+2*COLS+2],b[i+3*COLS+3]))return b[i];if(c>=3&&r<=ROWS-4&&c4(b[i],b[i+COLS-1],b[i+2*COLS-2],b[i+3*COLS-3]))return b[i]}return b.includes(0)?0:'Tie'};
    
    function animateDrop(col,player,callback){
        let r=0;while(r<ROWS-1&&board[(r+1)*COLS+col]===0)r++;
        const targetY=r*TILE+OY+TILE/2;
        fallingPiece={col,player,y:OY-TILE,x:col*TILE+OX+TILE/2, speed: 5};
        const anim=()=>{
            fallingPiece.y += fallingPiece.speed;
            fallingPiece.speed += 0.5; // gravity
            if(fallingPiece.y<targetY) {
                this.animationId = requestAnimationFrame(anim);
            }
            else {
                board[r*COLS+col]=player;
                fallingPiece=null;
                callback();
            }
            draw();
        }
        anim();
    }
    
    function minimax(b,d,alpha,beta,isMax){let res=checkWin(b);if(res!==0)return{score:res===2?100-d:res===1?d-100:0};if(d===0)return{score:0};let best={score:isMax?-Infinity:Infinity,move:-1};for(let c=0;c<COLS;c++){let r=0;while(r<ROWS&&b[r*COLS+c]===0)r++;if(r>0){r--;b[r*COLS+c]=isMax?2:1;let ev=minimax(b,d-1,alpha,beta,!isMax);b[r*COLS+c]=0;if(isMax){if(ev.score>best.score){best.score=ev.score;best.move=c}alpha=Math.max(alpha,ev.score)}else{if(ev.score<best.score){best.score=ev.score;best.move=c}beta=Math.min(beta,ev.score)}if(beta<=alpha)break}}return best};
    
    const aiTurn=()=>{
        if(winner)return;
        let move;
        const depth = difficulty === 'normal' ? 2 : difficulty === 'fast' ? 4 : 6;
        move=minimax(board.slice(),depth,-Infinity,Infinity,true).move;
        
        if(move===-1 || board[move]!==0){ // Fallback for full columns or no good move found
            let v=[];for(let c=0;c<COLS;c++)if(board[c]===0)v.push(c);
            move=v[Math.floor(Math.random()*v.length)];
        }

        if(move!==-1)animateDrop(move,2,()=>{winner=checkWin(board);turn=1;draw()})
    };

    this.onClick=e=>{
        if(winner){init();return}
        if(turn!==1||fallingPiece)return;
        const col=Math.floor((e.clientX-canvas.getBoundingClientRect().left-OX)/TILE);
        if(col>=0&&col<COLS&&board[col]===0) {
            animateDrop(col,1,()=>{
                winner=checkWin(board);
                if(!winner){turn=2;draw();setTimeout(aiTurn,500)}
                else draw();
            });
        }
    };
    
    init();
    canvas.addEventListener('mousedown',this.onClick);
    
    return()=>{
        if(this.animationId) cancelAnimationFrame(this.animationId);
        canvas.removeEventListener('mousedown',this.onClick)
    };
});

// ==========================================
// GAME 19: SUDOKU
// ==========================================
registerGame(19, "SUDOKU SCAN", "🔢", "Click Cell, Press Number Key to Fill", function(ctx, difficulty = 'normal') {
    const w=ctx.canvas.width, h=ctx.canvas.height, TILE_SIZE=Math.min(w,h)/10, OX=(w-9*TILE_SIZE)/2, OY=(h-9*TILE_SIZE)/2;
    let board, solution, initialBoard, selected;
    
    // Defensive clear of previous game's listeners
    if (this.onClick) canvas.removeEventListener('mousedown', this.onClick);
    if (this.onKeyDown) document.removeEventListener('keydown', this.onKeyDown);

    function solve(b){
        let f=findEmpty(b);
        if(!f)return true;
        for(let n=1;n<=9;n++){
            if(isValid(b,f,n)){
                b[f.r][f.c]=n;
                if(solve(b)) return true;
                b[f.r][f.c]=0;
            }
        }
        return false;
    }
    const findEmpty=b=>{for(let r=0;r<9;r++)for(let c=0;c<9;c++)if(b[r][c]===0)return{r,c};return null}
    
    function isValid(b,pos,n){
        for(let c=0;c<9;c++)if(b[pos.r][c]===n&&pos.c!==c)return false;
        for(let r=0;r<9;r++)if(b[r][pos.c]===n&&pos.r!==r)return false;
        const bX=Math.floor(pos.c/3),bY=Math.floor(pos.r/3);
        for(let r=bY*3;r<bY*3+3;r++)for(let c=bX*3;c<bX*3+3;c++)if(b[r][c]===n&&(pos.r!==r||pos.c!==c))return false;
        return true;
    }
    
    function init() {
        board=Array(9).fill(0).map(()=>Array(9).fill(0));
        
        const nums = [1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5);
        for(let i=0; i<9; i++) board[0][i] = nums[i];
        
        solve(board);
        solution=board.map(r=>[...r]);
        
        const holes={normal:40,fast:50,insane:60}[difficulty];
        let attempts = holes;
        while(attempts > 0) {
            const r=Math.floor(Math.random()*9), c=Math.floor(Math.random()*9);
            if(board[r][c] !== 0) { board[r][c]=0; attempts--; }
        }
        initialBoard = board.map(r=>[...r]);
        selected={r:-1,c:-1};
        draw();
    }
    
    function draw(){
        ctx.fillStyle='#111';ctx.fillRect(0,0,w,h);ctx.textAlign="center";ctx.textBaseline="middle";
        for(let r=0;r<9;r++)for(let c=0;c<9;c++){
            const x=c*TILE_SIZE+OX,y=r*TILE_SIZE+OY;
            let isPeer=(selected.r!==-1) && (selected.r===r||selected.c===c||(Math.floor(selected.r/3)===Math.floor(r/3)&&Math.floor(selected.c/3)===Math.floor(c/3)));
            let isSelected=selected.r===r&&selected.c===c;
            if(isSelected){ctx.fillStyle="#440"}else if(isPeer){ctx.fillStyle="#222"}else{ctx.fillStyle="#111"}
            ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
            ctx.strokeStyle='#444';ctx.strokeRect(x,y,TILE_SIZE,TILE_SIZE);
            
            const num = board[r][c];
            if(num!==0){
                let isGiven=initialBoard[r][c]!==0;
                let isWrong=!isGiven && num!==solution[r][c];
                ctx.font=`bold ${TILE_SIZE*.7}px VT323`;
                
                if(isWrong) ctx.fillStyle = 'red';
                else if (isGiven) ctx.fillStyle = '#00f3ff';
                else if (isSelected) ctx.fillStyle = '#ff0';
                else if (selected.r !== -1 && board[selected.r][selected.c] === num) ctx.fillStyle = 'orange';
                else ctx.fillStyle = 'white';

                ctx.fillText(num,x+TILE_SIZE/2,y+TILE_SIZE/2);
            }
        }
        ctx.strokeStyle='#00f3ff';ctx.lineWidth=3;
        for(let i=0;i<=9;i+=3){ctx.beginPath();ctx.moveTo(OX,OY+i*TILE_SIZE);ctx.lineTo(OX+9*TILE_SIZE,OY+i*TILE_SIZE);ctx.stroke();ctx.beginPath();ctx.moveTo(OX+i*TILE_SIZE,OY);ctx.lineTo(OX+i*TILE_SIZE,OY+9*TILE_SIZE);ctx.stroke()}
        ctx.lineWidth=1;

        // Check for win
        if(board.flat().every((cell, i) => cell === solution.flat()[i])) {
            ctx.fillStyle="rgba(0,255,0,0.7)"; ctx.fillRect(0,0,w,h);
            ctx.fillStyle="white"; ctx.font="50px VT323";
            ctx.fillText("SOLVED!",w/2,h/2);
        }
    }

    this.onClick=e=>{
        selected.c=Math.floor((e.clientX-canvas.getBoundingClientRect().left-OX)/TILE_SIZE);
        selected.r=Math.floor((e.clientY-canvas.getBoundingClientRect().top-OY)/TILE_SIZE);
        if(selected.c<0||selected.c>8||selected.r<0||selected.r>8)selected={r:-1,c:-1};
        draw();
    };

    this.onKeyDown=e=>{
        if(selected.r===-1||initialBoard[selected.r][selected.c]!==0)return;
        const n=parseInt(e.key);
        if(n>=1&&n<=9)board[selected.r][selected.c]=n;
        if(e.key==='0'||e.code==='Backspace'||e.code==='Delete')board[selected.r][selected.c]=0;
        draw();
    };
    
    init();
    canvas.addEventListener('mousedown',this.onClick);
    document.addEventListener('keydown',this.onKeyDown);
    
    return()=>{
        canvas.removeEventListener('mousedown',this.onClick);
        document.removeEventListener('keydown',this.onKeyDown);
    };
});

// ==========================================
// GAME 20: FROGGER / CROSSY ROAD
// ==========================================
registerGame(20, "ROAD CROSSER", "🐸", "Arrows to Move", function(ctx, difficulty = 'normal') {
    const w=ctx.canvas.width,h=ctx.canvas.height,LANE_H=50;
    let player, lanes, animationId, score;
    const settings={normal:{speed:1.5,density:.02},fast:{speed:2.5,density:.03},insane:{speed:4,density:.04}};
    const { speed, density } = settings[difficulty];

    // Defensive Restart
    if(this.animationId) cancelAnimationFrame(this.animationId);
    if(this.onKeyDown) document.removeEventListener('keydown', this.onKeyDown);


    function init(){
        player={x:w/2-12.5,y:h-LANE_H,w:25,h:25,gridY:0};
        lanes=[]; 
        score=0;
        
        lanes.push({ y: h - LANE_H, type: 'grass' });
        for(let i=1;i<h/LANE_H+2;i++) createLane(h-(i+1)*LANE_H);
        
        if(!this.animationId) loop();
    }
    
    function createLane(y){
        const typeRoll=Math.random();
        const type=typeRoll<0.6?'road':(typeRoll<0.9?'water':'grass');
        const laneSpeed=(Math.random()-.5)*2*speed;
        lanes.push({y,type,speed:laneSpeed,items:[],color:type==='road'?'#222':(type==='water'?'#0055ff':'#008800')})
    }
    
    function loop(){
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        
        const cameraY = player.gridY * LANE_H;

        if(lanes[lanes.length-1].y + cameraY > -LANE_H) {
             createLane(lanes[lanes.length-1].y - LANE_H);
        }
        if(lanes[0].y + cameraY > h) {
            lanes.shift();
        }

        
        let onLog=false;
        lanes.forEach(lane=>{
            const laneY = lane.y + cameraY;
            ctx.fillStyle=lane.color;ctx.fillRect(0,laneY,w,LANE_H);
            
            if(lane.type!=='grass'&&Math.random()<density&&lane.items.length<4){
                const isCar=lane.type==='road';
                lane.items.push({x:lane.speed>0?-100:w,w:isCar?40+Math.random()*40:60+Math.random()*60,color:isCar?'#ff0055':'#8B4513'})
            }

            lane.items.forEach(it=>{
                it.x+=lane.speed;
                ctx.fillStyle=it.color;ctx.fillRect(it.x,laneY+10,it.w,LANE_H-20);

                const pRect = {x: player.x, y: h-LANE_H, w: player.w, h: player.h};
                const itRect = {x: it.x, y: laneY+10, w: it.w, h: LANE_H-20};
                
                if (pRect.y > laneY - LANE_H/2 && pRect.y < laneY + LANE_H/2) {
                     if (pRect.x < itRect.x + itRect.w && pRect.x + pRect.w > itRect.x) {
                        if(lane.type==='road') {
                            gameOver();
                            return;
                        }
                        onLog=lane.speed;
                    }
                }
            });
            lane.items=lane.items.filter(it=>it.x<w+100&&it.x>-150);
        });
        
        const currentLaneIndex = lanes.findIndex(l=>l.y+cameraY > h-LANE_H-5 && l.y+cameraY < h-LANE_H+5);
        const currentLane = lanes[currentLaneIndex];

        if(onLog) {
            player.x+=onLog;
        } else if(currentLane && currentLane.type==='water') {
            gameOver();
            return;
        }

        if(player.x < 0 || player.x + player.w > w) {
            gameOver();
            return;
        }

        ctx.fillStyle="#0aff00";ctx.fillRect(player.x,h-LANE_H,player.w,player.h);

        score = Math.max(score, -player.gridY);
        ctx.fillStyle="white";ctx.font="24px VT323";ctx.textAlign="left";ctx.fillText("SCORE: "+score,10,30);

        this.animationId=requestAnimationFrame(loop)
    }

    function gameOver() {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
        ctx.fillStyle="rgba(255,0,0,0.7)";
        ctx.fillRect(0,0,w,h);
        ctx.fillStyle="white";
        ctx.font="50px VT323";
        ctx.textAlign="center";
        ctx.fillText("GAME OVER",w/2,h/2);
    }

    this.onKeyDown=e=>{
        e.preventDefault();
        if(e.code==='ArrowUp'){player.gridY--;}
        else if(e.code==='ArrowDown'){player.gridY++;}
        else if(e.code==='ArrowLeft')player.x-=LANE_H;
        else if(e.code==='ArrowRight')player.x+=LANE_H;
    };

    init();
    document.addEventListener('keydown',this.onKeyDown);
    
    return()=>{
        cancelAnimationFrame(this.animationId);
        document.removeEventListener('keydown', this.onKeyDown);
    };
});

// ==========================================
// GAME 21: ASTEROIDS
// ==========================================
registerGame(21, "ASTEROID BELT", "☄️", "Arrows to Move, Space to Shoot", (ctx, w, h) => {
    let ship = { x: w/2, y: h/2, r: 15, angle: 0, dx: 0, dy: 0, rot: 0 };
    let asteroids = [];
    let bullets = [];
    let score = 0;
    let keys = {};
    let animationId;

    function spawnAsteroids(count) {
        for(let i=0; i<count; i++) {
            asteroids.push({
                x: Math.random()*w, y: Math.random()*h, r: 30 + Math.random()*20,
                dx: (Math.random()-0.5)*4, dy: (Math.random()-0.5)*4
            });
        }
    }

    function onKeyDown(e) { e.preventDefault(); keys[e.code] = true; }
    function onKeyUp(e) { keys[e.code] = false; }
    
    function loop() {
        // Input
        if(keys['ArrowLeft']) ship.rot = -0.1; else if(keys['ArrowRight']) ship.rot = 0.1; else ship.rot = 0;
        if(keys['ArrowUp']) { ship.dx += Math.cos(ship.angle)*0.2; ship.dy += Math.sin(ship.angle)*0.2; }
        if(keys['Space']) {
            bullets.push({x: ship.x, y: ship.y, dx: Math.cos(ship.angle)*8, dy: Math.sin(ship.angle)*8, life: 60});
            keys['Space'] = false; // Prevent holding
        }
        
        // Update ship
        ship.angle += ship.rot;
        ship.x += ship.dx; ship.y += ship.dy;
        ship.dx *= 0.99; ship.dy *= 0.99; // friction
        if(ship.x<0)ship.x=w; if(ship.x>w)ship.x=0; if(ship.y<0)ship.y=h; if(ship.y>h)ship.y=0;

        ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h);
        
        // Update & Draw bullets
        ctx.fillStyle = "red";
        for(let i=bullets.length-1; i>=0; i--) {
            let b = bullets[i];
            b.x += b.dx; b.y += b.dy;
            ctx.fillRect(b.x-2, b.y-2, 4, 4);
            b.life--;
            if(b.life < 0) bullets.splice(i, 1);
        }
        
        // Update & Draw asteroids
        ctx.strokeStyle = "#00f3ff"; ctx.lineWidth = 2;
        for(let i=asteroids.length-1; i>=0; i--) {
            let a = asteroids[i];
            a.x += a.dx; a.y += a.dy;
            if(a.x<0)a.x=w; if(a.x>w)a.x=0; if(a.y<0)a.y=h; if(a.y>h)a.y=0;
            
            ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI*2); ctx.stroke();

            // Collision: Bullets -> Asteroids
            for(let j=bullets.length-1; j>=0; j--) {
                if(Math.hypot(a.x - bullets[j].x, a.y - bullets[j].y) < a.r) {
                    if(a.r > 30) { // Break apart
                       asteroids.push({x: a.x, y: a.y, r: a.r/2, dx: a.dx+Math.random()-0.5, dy: a.dy+Math.random()-0.5});
                       asteroids.push({x: a.x, y: a.y, r: a.r/2, dx: a.dx+Math.random()-0.5, dy: a.dy+Math.random()-0.5});
                    }
                    score += 10;
                    asteroids.splice(i, 1);
                    bullets.splice(j, 1);
                    break;
                }
            }
        }

        // Draw Ship
        ctx.save();
        ctx.translate(ship.x, ship.y);
        ctx.rotate(ship.angle);
        ctx.strokeStyle = "#0aff00";
        ctx.beginPath(); ctx.moveTo(ship.r, 0); ctx.lineTo(-ship.r/2, -ship.r/2); ctx.lineTo(-ship.r/2, ship.r/2); ctx.closePath();
        ctx.stroke();
        ctx.restore();
        
        ctx.fillStyle="white"; ctx.font="24px VT323"; ctx.fillText("SCORE: " + score, 10, 30);
        animationId = requestAnimationFrame(loop);
    }
    
    spawnAsteroids(5);
    loop();
    document.addEventListener('keydown', onKeyDown); document.addEventListener('keyup', onKeyUp);
    return () => { cancelAnimationFrame(animationId); document.removeEventListener('keydown', onKeyDown); document.removeEventListener('keyup', onKeyUp); };
});

// ==========================================
// GAME 22: DUCK HUNT
// ==========================================
registerGame(22, "DUCK HUNTER", "🦆", "Click to Shoot, R to Reload", (ctx, w, h) => {
    let ducks = [];
    let ammo = 3;
    let score = 0;
    let animationId;

    function spawnDuck() {
        ducks.push({
            x: -30, y: Math.random() * h * 0.6,
            dx: 3 + Math.random() * 3, dy: (Math.random() - 0.5) * 2,
            r: 25
        });
    }

    function onClick(e) {
        if(ammo <= 0) return;
        ammo--;
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX-rect.left), my = (e.clientY-rect.top);

        for(let i=ducks.length-1; i>=0; i--) {
            const d = ducks[i];
            if(Math.hypot(d.x - mx, d.y - my) < d.r) {
                ducks.splice(i, 1);
                score += 10;
                spawnDuck();
            }
        }
    }
    
    function onKeyDown(e) { if(e.code === 'KeyR') ammo = 3; }

    function loop() {
        ctx.fillStyle="#87CEEB"; ctx.fillRect(0,0,w,h); // Sky
        ctx.fillStyle="#228B22"; ctx.fillRect(0,h-80,w,80); // Ground

        ducks.forEach(d => {
            d.x += d.dx; d.y += d.dy;
            if(d.y < 0 || d.y > h*0.6) d.dy *= -1;
            
            ctx.fillStyle="brown";
            ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI*2); ctx.fill();
        });
        ducks = ducks.filter(d => d.x < w + 50);

        if(ducks.length < 2) spawnDuck();
        
        ctx.fillStyle="white"; ctx.font="30px VT323";
        ctx.fillText("SCORE: " + score, 10, 30);
        ctx.fillText("AMMO: " + ammo, w-150, 30);
        if(ammo===0) ctx.fillText("PRESS R TO RELOAD", w/2, 40);

        animationId = requestAnimationFrame(loop);
    }
    
    loop();
    canvas.addEventListener('mousedown', onClick); document.addEventListener('keydown', onKeyDown);
    return () => { cancelAnimationFrame(animationId); canvas.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKeyDown); };
});

// ==========================================
// GAME 23: HANGMAN
// ==========================================
registerGame(23, "HANGMAN", "🪓", "Press letter keys to guess", (ctx, w, h) => {
    const WORDS = ["CYBERPUNK", "NEON", "MATRIX", "PROTOCOL", "FIREWALL"];
    let word = "";
    let guessed = [];
    let wrong = 0;
    
    function newGame() {
        word = WORDS[Math.floor(Math.random() * WORDS.length)];
        guessed = [];
        wrong = 0;
        draw();
    }
    
    function drawHangman() {
        ctx.strokeStyle = "white"; ctx.lineWidth=3;
        if(wrong > 0) { ctx.beginPath(); ctx.moveTo(w/4, h-50); ctx.lineTo(3*w/4, h-50); ctx.stroke(); } // Base
        if(wrong > 1) { ctx.beginPath(); ctx.moveTo(w/3, h-50); ctx.lineTo(w/3, h/4); ctx.stroke(); } // Pole
        if(wrong > 2) { ctx.beginPath(); ctx.moveTo(w/3, h/4); ctx.lineTo(w/2, h/4); ctx.stroke(); } // Beam
        if(wrong > 3) { ctx.beginPath(); ctx.moveTo(w/2, h/4); ctx.lineTo(w/2, h/3); ctx.stroke(); } // Rope
        if(wrong > 4) { ctx.beginPath(); ctx.arc(w/2, h/3+20, 20, 0, Math.PI*2); ctx.stroke(); } // Head
        if(wrong > 5) { ctx.beginPath(); ctx.moveTo(w/2, h/3+40); ctx.lineTo(w/2, h/2+20); ctx.stroke(); } // Body
        if(wrong > 6) { ctx.beginPath(); ctx.moveTo(w/2, h/2-10); ctx.lineTo(w/2-30, h/2-30); ctx.stroke(); } // L Arm
        if(wrong > 7) { ctx.beginPath(); ctx.moveTo(w/2, h/2-10); ctx.lineTo(w/2+30, h/2-30); ctx.stroke(); } // R Arm
        if(wrong > 8) { ctx.beginPath(); ctx.moveTo(w/2, h/2+20); ctx.lineTo(w/2-20, h-80); ctx.stroke(); } // L Leg
        if(wrong > 9) { ctx.beginPath(); ctx.moveTo(w/2, h/2+20); ctx.lineTo(w/2+20, h-80); ctx.stroke(); } // R Leg
    }
    
    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        
        drawHangman();

        let displayWord = word.split('').map(l => guessed.includes(l) ? l : '_').join(' ');
        ctx.fillStyle="white"; ctx.font="50px VT323"; ctx.textAlign="center";
        ctx.fillText(displayWord, w/2, h-150);

        if(!displayWord.includes('_')) {
             ctx.fillStyle="lime"; ctx.fillText("YOU WIN!", w/2, h/2);
        }
        if(wrong >= 10) {
             ctx.fillStyle="red"; ctx.fillText("GAME OVER", w/2, h/2);
             ctx.fillText(`WORD: ${word}`, w/2, h/2+50);
        }
    }

    function onKeyDown(e) {
        if(wrong >= 10 || !word.includes('_')) { if(e.code==="Space") newGame(); return; }
        const letter = e.key.toUpperCase();
        if(letter.match(/^[A-Z]$/) && !guessed.includes(letter)) {
            guessed.push(letter);
            if(!word.includes(letter)) wrong++;
            draw();
        }
    }
    
    newGame();
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); };
});


// ==========================================
// GAME 24: CHECKERS
// ==========================================
registerGame(24, "CHECKERS", "⚫", "Click to Select and Move a Piece", (ctx, w, h) => {
    const SIZE = 8;
    const TILE_SIZE = Math.min(w,h) / (SIZE+1);
    const OFFSET_X = (w - SIZE * TILE_SIZE)/2, OFFSET_Y = (h - SIZE * TILE_SIZE)/2;
    let board = []; // 0: empty, 1: red, 2: black, 3: red king, 4: black king
    let turn = 1; // 1: red
    let selected = null;
    
    function init() {
        board = Array(SIZE*SIZE).fill(0);
        for(let i=0; i<12; i++) {
            const r = Math.floor(i/4), c = (i%4)*2 + (r%2);
            board[r*SIZE+c] = 2; // Black
            board[(7-r)*SIZE+(7-c)] = 1; // Red
        }
        draw();
    }
    
    function draw() {
        for(let r=0; r<SIZE; r++) {
            for(let c=0; c<SIZE; c++) {
                ctx.fillStyle = (r+c)%2 === 0 ? "#555" : "#ddd";
                ctx.fillRect(c*TILE_SIZE+OFFSET_X, r*TILE_SIZE+OFFSET_Y, TILE_SIZE, TILE_SIZE);
            }
        }
        
        for(let i=0; i<board.length; i++) {
            const r = Math.floor(i/SIZE), c = i%SIZE;
            const val = board[i];
            if(val === 0) continue;
            
            const x = c*TILE_SIZE + OFFSET_X + TILE_SIZE/2, y = r*TILE_SIZE + OFFSET_Y + TILE_SIZE/2;
            ctx.fillStyle = (val===1||val===3) ? "red" : "black";
            ctx.beginPath(); ctx.arc(x,y,TILE_SIZE/2 - 5, 0, Math.PI*2); ctx.fill();
            if(val > 2) { ctx.fillStyle="gold"; ctx.font="20px VT323"; ctx.fillText("K",x,y); }
        }
        
        if(selected !== null) {
            ctx.strokeStyle="lime"; ctx.lineWidth=3;
            ctx.strokeRect((selected%SIZE)*TILE_SIZE+OFFSET_X, Math.floor(selected/SIZE)*TILE_SIZE+OFFSET_Y, TILE_SIZE, TILE_SIZE);
        }
    }
    
    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        const c = Math.floor((e.clientX - rect.left - OFFSET_X) / TILE_SIZE);
        const r = Math.floor((e.clientY - rect.top - OFFSET_Y) / TILE_SIZE);
        if(c<0||c>=SIZE||r<0||r>=SIZE) return;
        
        const idx = r*SIZE+c;
        if(selected === null) {
            if(board[idx] !== 0 && (board[idx]-1)%2 === (turn-1)) selected = idx;
        } else {
            // Simplified move logic. Full checkers logic is very complex.
            const s_r = Math.floor(selected/SIZE), s_c = selected%SIZE;
            const dr = r - s_r;
            if(board[idx] === 0 && Math.abs(c-s_c) === 1) {
                const moveDir = (turn===1) ? -1 : 1;
                if(dr === moveDir) {
                    board[idx] = board[selected];
                    board[selected] = 0;
                    if( (turn===1 && r===0) || (turn===2 && r===SIZE-1) ) board[idx]+=2; // King me
                    selected=null; turn = turn===1?2:1;
                }
            } else { selected=null; }
        }
        draw();
    }
    
    init();
    canvas.addEventListener('mousedown', onClick);
    return () => canvas.removeEventListener('mousedown', onClick);
});

// ==========================================
// GAME 25: REACTION TIMER
// ==========================================
registerGame(25, "REACTION TEST", "⏱️", "Click when the Screen Turns Green", (ctx, w, h) => {
    let state = 'wait'; // wait, ready, clicked
    let timeoutId;
    let startTime;

    function draw() {
        if(state === 'wait') {
            ctx.fillStyle="red"; ctx.fillRect(0,0,w,h);
            ctx.fillStyle="white"; ctx.font="40px VT323"; ctx.textAlign="center";
            ctx.fillText("WAIT FOR GREEN", w/2, h/2);
        } else if (state === 'ready') {
            ctx.fillStyle="lime"; ctx.fillRect(0,0,w,h);
            startTime = performance.now();
        } else if (state.startsWith('clicked')) {
            ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
            ctx.fillStyle="white"; ctx.font="50px VT323"; ctx.textAlign="center";
            ctx.fillText(state.split(':')[1], w/2, h/2);
            ctx.font="30px VT323";
            ctx.fillText("Click to retry", w/2, h/2+50);
        }
    }
    
    function startTest() {
        state = 'wait';
        draw();
        timeoutId = setTimeout(() => {
            state = 'ready';
            draw();
        }, 2000 + Math.random()*3000);
    }

    function onClick(e) {
        if (state === 'wait') {
            clearTimeout(timeoutId);
            state = 'clicked:Too Soon!';
        } else if (state === 'ready') {
            const reactionTime = (performance.now() - startTime).toFixed(2);
            state = `clicked:${reactionTime} ms`;
        } else if (state.startsWith('clicked')) {
            startTest();
        }
        draw();
    }
    
    startTest();
    canvas.addEventListener('mousedown', onClick);
    return () => { clearTimeout(timeoutId); canvas.removeEventListener('mousedown', onClick); };
});

// ==========================================
// GAME 26: BATTLESHIP
// ==========================================
registerGame(26, "BATTLESHIP", "🚢", "Click enemy grid to fire.", (ctx, w, h) => {
    const GRID_SIZE = 10;
    const TILE_SIZE = Math.min(w / (GRID_SIZE * 2 + 2), h / (GRID_SIZE + 2));
    const P_OFFSET_X = TILE_SIZE;
    const P_OFFSET_Y = TILE_SIZE * 2;
    const AI_OFFSET_X = TILE_SIZE * (GRID_SIZE + 2);
    
    let playerGrid = Array(GRID_SIZE*GRID_SIZE).fill(0); // 0: empty, 1: ship, 2: hit, 3: miss
    let aiGrid = Array(GRID_SIZE*GRID_SIZE).fill(0);
    let gameOver = false;

    function placeShips(grid) {
        const shipLengths = [5, 4, 3, 3, 2];
        shipLengths.forEach(len => {
            let placed = false;
            while(!placed) {
                const r = Math.floor(Math.random() * GRID_SIZE);
                const c = Math.floor(Math.random() * GRID_SIZE);
                const isVertical = Math.random() > 0.5;
                let canPlace = true;
                for(let i=0; i<len; i++) {
                    const r_ = isVertical ? r+i : r;
                    const c_ = isVertical ? c : c+i;
                    if(r_ >= GRID_SIZE || c_ >= GRID_SIZE || grid[r_*GRID_SIZE+c_] === 1) {
                        canPlace = false;
                        break;
                    }
                }
                if(canPlace) {
                    for(let i=0; i<len; i++) {
                         const r_ = isVertical ? r+i : r;
                         const c_ = isVertical ? c : c+i;
                         grid[r_*GRID_SIZE+c_] = 1;
                    }
                    placed = true;
                }
            }
        });
    }

    function drawGrid(grid, offsetX, showShips) {
        for(let r=0; r<GRID_SIZE; r++) {
            for(let c=0; c<GRID_SIZE; c++) {
                const val = grid[r*GRID_SIZE+c];
                const x = c*TILE_SIZE + offsetX;
                const y = r*TILE_SIZE + P_OFFSET_Y;
                ctx.strokeStyle = '#00f3ff'; ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
                if(val === 1 && showShips) { ctx.fillStyle = 'gray'; ctx.fillRect(x+2,y+2,TILE_SIZE-4,TILE_SIZE-4); }
                else if(val === 2) { ctx.fillStyle = 'red'; ctx.fillRect(x+2,y+2,TILE_SIZE-4,TILE_SIZE-4); }
                else if(val === 3) { ctx.fillStyle = '#444'; ctx.fillRect(x+2,y+2,TILE_SIZE-4,TILE_SIZE-4); }
            }
        }
    }

    function draw() {
        ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="white"; ctx.font="24px VT323"; ctx.textAlign="center";
        ctx.fillText("PLAYER", P_OFFSET_X + GRID_SIZE*TILE_SIZE/2, P_OFFSET_Y-20);
        ctx.fillText("ENEMY", AI_OFFSET_X + GRID_SIZE*TILE_SIZE/2, P_OFFSET_Y-20);
        drawGrid(playerGrid, P_OFFSET_X, true);
        drawGrid(aiGrid, AI_OFFSET_X, false); // change to true for debug
        if(gameOver) {
             ctx.fillStyle="lime"; ctx.font="50px VT323"; ctx.fillText(gameOver, w/2, h/2);
        }
    }

    function checkWin(grid) { return grid.filter(c => c===1).length === 0; }

    function aiTurn() {
        if(gameOver) return;
        let shot = false;
        while(!shot) {
            const idx = Math.floor(Math.random() * (GRID_SIZE*GRID_SIZE));
            if(playerGrid[idx] < 2) { // not already shot
                playerGrid[idx] = playerGrid[idx] === 1 ? 2 : 3;
                shot = true;
            }
        }
        if(checkWin(playerGrid)) gameOver = "AI WINS!";
        draw();
    }

    function onClick(e) {
        if(gameOver) return;
        const rect = canvas.getBoundingClientRect();
        const c = Math.floor((e.clientX - rect.left - AI_OFFSET_X) / TILE_SIZE);
        const r = Math.floor((e.clientY - rect.top - P_OFFSET_Y) / TILE_SIZE);

        if(c >= 0 && c < GRID_SIZE && r >= 0 && r < GRID_SIZE) {
            const idx = r*GRID_SIZE+c;
            if(aiGrid[idx] < 2) {
                aiGrid[idx] = aiGrid[idx] === 1 ? 2 : 3;
                if(checkWin(aiGrid)) gameOver = "PLAYER WINS!";
                setTimeout(aiTurn, 500);
                draw();
            }
        }
    }

    placeShips(playerGrid);
    placeShips(aiGrid);
    draw();
    canvas.addEventListener('mousedown', onClick);
    return () => { canvas.removeEventListener('mousedown', onClick); };
});


// ==========================================
// GAME 27: MASTERMIND
// ==========================================
registerGame(27, "CODE BREAKER", "🔑", "Click to cycle colors, Enter to guess.", (ctx, w, h) => {
    const COLORS = ['red', 'lime', 'blue', 'yellow', 'cyan', 'magenta'];
    const CODE_LEN = 4;
    const MAX_GUESSES = 10;
    let secret = [];
    let guesses = [];
    let currentGuess = [0,0,0,0];
    const TILE_SIZE = 40;

    function init() {
        secret = Array(CODE_LEN).fill(0).map(()=>Math.floor(Math.random()*COLORS.length));
        guesses = [];
        currentGuess = [0,0,0,0];
        draw();
    }

    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        const startY = 50;
        const startX = (w - (CODE_LEN * TILE_SIZE * 2)) / 2;

        // Draw past guesses
        guesses.forEach((guess, i) => {
            guess.pegs.forEach((c, j) => { ctx.fillStyle=c; ctx.fillRect(startX + j*TILE_SIZE, startY + i*60, TILE_SIZE-5, TILE_SIZE-5); });
            ctx.fillStyle="white"; ctx.font="20px VT323";
            ctx.fillText(`✔️${guess.correctPos}  ❓${guess.correctCol}`, startX + CODE_LEN*TILE_SIZE + 10, startY + i*60 + TILE_SIZE/2);
        });

        // Draw current guess
        const currentY = startY + guesses.length * 60;
        currentGuess.forEach((c, j) => { ctx.fillStyle=COLORS[c]; ctx.fillRect(startX + j*TILE_SIZE, currentY, TILE_SIZE-5, TILE_SIZE-5); });

        if(guesses.length > 0) {
            const lastGuess = guesses[guesses.length-1];
            if(lastGuess.correctPos === CODE_LEN) {
                 ctx.fillStyle="lime"; ctx.font="40px VT323"; ctx.fillText("CODE CRACKED", w/2, h-30);
            } else if(guesses.length >= MAX_GUESSES) {
                 ctx.fillStyle="red"; ctx.font="40px VT323"; ctx.fillText("GAME OVER", w/2, h-30);
            }
        }
    }

    function onKeyDown(e) {
        if (e.code === 'Enter') {
            let tempSecret = [...secret];
            let correctPos = 0, correctCol = 0;
            // Check correct position
            currentGuess.forEach((g,i)=>{ if(g === tempSecret[i]) { correctPos++; tempSecret[i] = -1; }});
            // Check correct color
            currentGuess.forEach((g,i)=>{ if(secret[i] !== g && tempSecret.includes(g)) { correctCol++; tempSecret[tempSecret.indexOf(g)]=-1; }});

            guesses.push({pegs: currentGuess.map(c=>COLORS[c]), correctPos, correctCol});
            currentGuess=[0,0,0,0];
            draw();
        }
    }

    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const startX = (w - (CODE_LEN * TILE_SIZE * 2)) / 2;
        const currentY = 50 + guesses.length * 60;
        if(e.clientY - rect.top > currentY && e.clientY - rect.top < currentY + TILE_SIZE) {
            const col = Math.floor((mx - startX) / TILE_SIZE);
            if(col >= 0 && col < CODE_LEN) {
                currentGuess[col] = (currentGuess[col] + 1) % COLORS.length;
                draw();
            }
        }
    }
    init();
    canvas.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKeyDown);
    return () => { canvas.removeEventListener('mousedown', onClick); document.removeEventListener('keydown', onKeyDown); };
});

// ==========================================
// GAME 28: RHYTHM HERO
// ==========================================
registerGame(28, "RHYTHM HERO", "🎶", "Arrows when note hits target", (ctx, w, h) => {
    const LANES = 4;
    const LANE_W = w / LANES;
    const TARGET_Y = h - 100;
    let notes = [];
    let score = 0;
    let frame = 0;
    let animationId;
    const keyMap = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'];

    function spawnNote() {
        notes.push({ lane: Math.floor(Math.random()*LANES), y: -20, speed: 3 + Math.random()*2 });
    }

    function onKeyDown(e) {
        const lane = keyMap.indexOf(e.code);
        if(lane === -1) return;

        for(let i=notes.length-1; i>=0; i--) {
            const n = notes[i];
            if(n.lane === lane && Math.abs(n.y - TARGET_Y) < 30) {
                score += 10;
                notes.splice(i, 1);
                return; // Only hit one note
            }
        }
    }

    function loop() {
        frame++;
        if(frame % 40 === 0) spawnNote();
        ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h);

        // Draw target zone
        ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.fillRect(0, TARGET_Y-15, w, 30);
        ctx.strokeStyle = "white";
        for(let i=1; i<LANES; i++) { ctx.beginPath(); ctx.moveTo(i*LANE_W,0); ctx.lineTo(i*LANE_W,h); ctx.stroke(); }
        
        // Update and draw notes
        const noteColors = ['#ff00ff', '#00f3ff', '#0aff00', '#f0ff00'];
        for(let i=notes.length-1; i>=0; i--) {
            let n = notes[i];
            n.y += n.speed;
            ctx.fillStyle = noteColors[n.lane];
            ctx.fillRect(n.lane * LANE_W + 10, n.y, LANE_W - 20, 15);
            if(n.y > h) notes.splice(i,1); // Missed
        }
        
        ctx.fillStyle="white"; ctx.font="24px VT323";
        ctx.fillText("SCORE: " + score, 10, 30);
        animationId = requestAnimationFrame(loop);
    }
    
    loop();
    document.addEventListener('keydown', onKeyDown);
    return () => { cancelAnimationFrame(animationId); document.removeEventListener('keydown', onKeyDown); };
});

// ==========================================
// GAME 29: ETCH-A-SKETCH
// ==========================================
registerGame(29, "PIXEL PAINTER", "✏️", "Arrows to Draw, Space to Clear", (ctx, w, h) => {
    let x = w/2, y = h/2;
    ctx.fillStyle = "#222"; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = "#0aff00"; ctx.lineWidth=3;
    ctx.beginPath();
    ctx.moveTo(x, y);

    function onKeyDown(e) {
        if(!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) return;
        e.preventDefault();
        
        if(e.code === 'Space') {
            ctx.fillStyle = "#222"; ctx.fillRect(0,0,w,h);
            x = w/2; y = h/2;
            ctx.beginPath();
            ctx.moveTo(x,y);
            return;
        }

        if(e.code === 'ArrowUp') y -= 5;
        if(e.code === 'ArrowDown') y += 5;
        if(e.code === 'ArrowLeft') x -= 5;
        if(e.code === 'ArrowRight') x += 5;
        x = Math.max(0,Math.min(w,x));
        y = Math.max(0,Math.min(h,y));
        ctx.lineTo(x, y);
        ctx.stroke();
    }
    
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); };
});


// ==========================================
// GAME 30: LUNAR LANDER
// ==========================================
registerGame(30, "LUNAR LANDER", "🌕", "Up to Thrust, Left/Right to Rotate", (ctx, w, h) => {
    let ship = { x: w/2, y: 50, dx: 0.5, dy: 0, angle: 0, thrust: false };
    const gravity = 0.05;
    const padX = w/2, padW = 100;
    let animationId;

    function onKeyDown(e) { e.preventDefault(); if(e.code==='ArrowUp')ship.thrust=true; }
    function onKeyUp(e) { if(e.code==='ArrowUp')ship.thrust=false; }
    
    function loop() {
        // Update ship
        if(ship.thrust) { ship.dy -= 0.2; }
        ship.dy += gravity;
        ship.y += ship.dy;
        
        // Draw
        ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="#888"; ctx.fillRect(0,h-20,w,20); // Ground
        ctx.fillStyle="#00ff00"; ctx.fillRect(padX - padW/2, h-20, padW, 5); // Pad
        
        // Draw Ship
        ctx.fillStyle="white"; ctx.fillRect(ship.x-10, ship.y-10, 20, 20);
        if(ship.thrust) { ctx.fillStyle="orange"; ctx.fillRect(ship.x-5, ship.y+10, 10, 15); }
        
        // Landing check
        if(ship.y > h-30) {
            let message = "CRASHED!";
            if(ship.x > padX-padW/2 && ship.x < padX+padW/2 && ship.dy < 2) {
                message = "THE EAGLE HAS LANDED!";
            }
            ctx.fillStyle="white"; ctx.font="40px VT323"; ctx.textAlign="center";
            ctx.fillText(message, w/2, h/2);
            cancelAnimationFrame(animationId);
            return;
        }
        
        animationId = requestAnimationFrame(loop);
    }
    
    loop();
    document.addEventListener('keydown', onKeyDown); document.addEventListener('keyup', onKeyUp);
    return () => { cancelAnimationFrame(animationId); document.removeEventListener('keydown',onKeyDown); document.removeEventListener('keyup',onKeyUp); };
});

// ==========================================
// GAME 31: GAME OF LIFE
// ==========================================
registerGame(31, "GAME OF LIFE", "🔬", "Click to place cells, Space to start/stop", (ctx, w, h) => {
    const COLS = 50, ROWS = 40;
    const TILE_W = w/COLS, TILE_H = h/ROWS;
    let grid = Array(ROWS).fill().map(()=>Array(COLS).fill(0));
    let running = false;
    let intervalId;

    function draw() {
        ctx.fillStyle = '#000'; ctx.fillRect(0,0,w,h);
        ctx.strokeStyle = '#333';
        for(let r=0; r<ROWS; r++) {
            for(let c=0; c<COLS; c++) {
                if(grid[r][c] === 1) {
                    ctx.fillStyle = '#0aff00';
                    ctx.fillRect(c*TILE_W, r*TILE_H, TILE_W, TILE_H);
                }
                ctx.strokeRect(c*TILE_W, r*TILE_H, TILE_W, TILE_H);
            }
        }
    }

    function step() {
        let nextGrid = grid.map(arr => [...arr]);
        for(let r=0; r<ROWS; r++) {
            for(let c=0; c<COLS; c++) {
                let neighbors = 0;
                for(let dr=-1; dr<=1; dr++) {
                    for(let dc=-1; dc<=1; dc++) {
                        if(dr===0&&dc===0) continue;
                        const nr = (r+dr+ROWS)%ROWS, nc = (c+dc+COLS)%COLS;
                        neighbors += grid[nr][nc];
                    }
                }
                if(grid[r][c] === 1 && (neighbors < 2 || neighbors > 3)) nextGrid[r][c] = 0;
                else if(grid[r][c] === 0 && neighbors === 3) nextGrid[r][c] = 1;
            }
        }
        grid = nextGrid;
        draw();
    }
    
    function onClick(e) {
        if(running) return;
        const rect = canvas.getBoundingClientRect();
        const c = Math.floor((e.clientX-rect.left)/TILE_W);
        const r = Math.floor((e.clientY-rect.top)/TILE_H);
        if(c>=0&&c<COLS&&r>=0&&r<ROWS) {
            grid[r][c] = 1 - grid[r][c]; // toggle
            draw();
        }
    }
    
    function onKeyDown(e) {
        if(e.code === 'Space') {
            running = !running;
            if(running) intervalId = setInterval(step, 100);
            else clearInterval(intervalId);
        }
    }

    draw();
    canvas.addEventListener('mousedown', onClick); document.addEventListener('keydown', onKeyDown);
    return () => { clearInterval(intervalId); canvas.removeEventListener('mousedown',onClick); document.removeEventListener('keydown',onKeyDown); };
});

// ==========================================
// GAME 32: TOWER OF HANOI
// ==========================================
registerGame(32, "TOWER OF HANOI", "🗼", "Click to pick up/drop disks", (ctx, w, h) => {
    let rods = [[3,2,1], [], []];
    let holding = null;
    const ROD_W = 10, ROD_H = 200;
    const ROD_Y = h-50, ROD_X = [w/4, w/2, 3*w/4];
    const DISK_H = 20;

    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        // Draw rods
        ctx.fillStyle="#888";
        ROD_X.forEach(x => ctx.fillRect(x - ROD_W/2, ROD_Y - ROD_H, ROD_W, ROD_H));
        
        // Draw disks
        rods.forEach((rod, i) => {
            rod.forEach((disk, j) => {
                const diskW = disk * 40;
                ctx.fillStyle = `hsl(${disk*60}, 100%, 50%)`;
                ctx.fillRect(ROD_X[i] - diskW/2, ROD_Y - (j+1)*DISK_H, diskW, DISK_H-2);
            });
        });
    }

    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const rodIdx = ROD_X.findIndex(x => Math.abs(mx-x) < 50);

        if(rodIdx !== -1) {
            if(holding === null) {
                if(rods[rodIdx].length > 0) holding = { disk: rods[rodIdx].pop(), from: rodIdx };
            } else {
                if(rods[rodIdx].length === 0 || rods[rodIdx][rods[rodIdx].length-1] > holding.disk) {
                    rods[rodIdx].push(holding.disk);
                    holding = null;
                }
            }
            draw();
        }
    }
    
    draw();
    canvas.addEventListener('mousedown', onClick);
    return () => canvas.removeEventListener('mousedown', onClick);
});

// ==========================================
// GAME 33: ROCK PAPER SCISSORS
// ==========================================
registerGame(33, "R-P-S", "✂️", "Click your choice", (ctx, w, h) => {
    const choices = ['ROCK', 'PAPER', 'SCISSORS'];
    const emojis = ['✊', '✋', '✌️'];
    let playerChoice = null, aiChoice = null, result = "CHOOSE WISELY";

    function draw() {
        ctx.fillStyle="#222"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="white"; ctx.font="30px VT323"; ctx.textAlign="center";

        // Buttons
        choices.forEach((c,i)=>{
             ctx.strokeRect(w/4 * (i+1) - 50, h-100, 100, 50);
             ctx.fillText(c, w/4 * (i+1), h-75);
        });

        // Choices
        ctx.font="80px VT323";
        ctx.fillText(playerChoice!==null ? emojis[playerChoice] : '❓', w/4, h/2);
        ctx.fillText("VS", w/2, h/2);
        ctx.fillText(aiChoice!==null ? emojis[aiChoice] : '❓', 3*w/4, h/2);
        
        ctx.font="40px VT323";
        ctx.fillText(result, w/2, 100);
    }

    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX-rect.left;
        if(e.clientY-rect.top < h-100) return;

        playerChoice = choices.findIndex((c,i)=> mx > w/4*(i+1)-50 && mx < w/4*(i+1)+50);
        if(playerChoice !== -1) {
            aiChoice = Math.floor(Math.random()*3);
            const p = playerChoice, a = aiChoice;
            if(p===a) result = "DRAW";
            else if((p===0&&a===2) || (p===1&&a===0) || (p===2&&a===1)) result = "YOU WIN!";
            else result = "YOU LOSE!";
        }
        draw();
    }
    
    draw();
    canvas.addEventListener('mousedown', onClick);
    return () => canvas.removeEventListener('mousedown', onClick);
});


// ==========================================
// GAME 34: SLOT MACHINE
// ==========================================
registerGame(34, "SLOT MACHINE", "🎰", "Click Spin!", (ctx, w, h) => {
    const SYMBOLS = ['🍒', '🍋', '🍊', '🍉', '⭐', '💎'];
    const REEL_COUNT = 3;
    let reels = [0,0,0];
    let spinning = [false, false, false];
    let animationId;

    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        // Reels
        ctx.font="80px VT323"; ctx.textAlign="center";
        for(let i=0; i<REEL_COUNT; i++) {
            ctx.fillStyle="black"; ctx.fillRect(w/2 - 150 + i*100, h/2 - 50, 90, 100);
            ctx.fillStyle="white"; ctx.fillText(SYMBOLS[reels[i]], w/2 - 105 + i*100, h/2 + 5);
        }
        // Spin Button
        ctx.fillStyle="lime"; ctx.fillRect(w/2-50, h-100, 100, 50);
        ctx.fillStyle="black"; ctx.font="30px VT323"; ctx.fillText("SPIN", w/2, h-75);
    }
    
    function loop() {
        let changed = false;
        for(let i=0; i<REEL_COUNT; i++) {
            if(spinning[i]) {
                reels[i] = (reels[i]+1)%SYMBOLS.length;
                changed=true;
            }
        }
        if(changed) draw();
        if(spinning.some(s=>s)) animationId = requestAnimationFrame(loop);
    }
    
    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        if(e.clientX-rect.left > w/2-50 && e.clientX-rect.left < w/2+50 && e.clientY-rect.top > h-100) {
            if(!spinning.some(s=>s)) {
                spinning = [true,true,true];
                loop();
                setTimeout(()=>spinning[0]=false, 1000);
                setTimeout(()=>spinning[1]=false, 1500);
                setTimeout(()=>spinning[2]=false, 2000);
            }
        }
    }

    draw();
    canvas.addEventListener('mousedown', onClick);
    return () => { cancelAnimationFrame(animationId); canvas.removeEventListener('mousedown', onClick); };
});

// ==========================================
// GAME 35: TRON LIGHT CYCLES
// ==========================================
registerGame(35, "TRON", "🏍️", "P1: WASD, P2: Arrows", (ctx, w, h) => {
    let p1 = {x:50, y:h/2, vx:1, vy:0, color:"#00f3ff"};
    let p2 = {x:w-50, y:h/2, vx:-1, vy:0, color:"#ff00ff"};
    let trail = new Uint8ClampedArray(w*h*4);
    let animationId;
    ctx.fillStyle="#000"; ctx.fillRect(0,0,w,h);

    function onKeyDown(e) {
        if(e.code==='KeyW' && p1.vy===0) { p1.vx=0; p1.vy=-1; }
        else if(e.code==='KeyS' && p1.vy===0) { p1.vx=0; p1.vy=1; }
        else if(e.code==='KeyA' && p1.vx===0) { p1.vx=-1; p1.vy=0; }
        else if(e.code==='KeyD' && p1.vx===0) { p1.vx=1; p1.vy=0; }
        else if(e.code==='ArrowUp' && p2.vy===0) { p2.vx=0; p2.vy=-1; }
        else if(e.code==='ArrowDown' && p2.vy===0) { p2.vx=0; p2.vy=1; }
        else if(e.code==='ArrowLeft' && p2.vx===0) { p2.vx=-1; p2.vy=0; }
        else if(e.code==='ArrowRight' && p2.vx===0) { p2.vx=1; p2.vy=0; }
    }
    
    function loop() {
        const players = [p1,p2];
        let winner = null;

        players.forEach(p => {
            p.x += p.vx*2; p.y += p.vy*2;
            const nextPixel = ctx.getImageData(p.x, p.y, 1, 1).data;
            if(p.x<0||p.x>=w||p.y<0||p.y>=h || nextPixel[3]>0) {
                winner = p === p1 ? "P2 WINS" : "P1 WINS";
            }
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x-1, p.y-1, 3, 3);
        });
        
        if(winner) {
            ctx.fillStyle="white"; ctx.font="50px VT323"; ctx.textAlign="center";
            ctx.fillText(winner, w/2, h/2);
            cancelAnimationFrame(animationId);
        } else {
            animationId = requestAnimationFrame(loop);
        }
    }
    
    loop();
    document.addEventListener('keydown', onKeyDown);
    return () => { cancelAnimationFrame(animationId); document.removeEventListener('keydown', onKeyDown); };
});

// ==========================================
// GAME 36: BLACKJACK
// ==========================================
registerGame(36, "BLACKJACK", "🃏", "H: Hit, S: Stand", (ctx, w, h) => {
    let deck = [], playerHand = [], dealerHand = [];
    let playerScore = 0, dealerScore = 0;
    let state = 'bet'; // bet, player, dealer, end

    function createDeck() {
        const suits = ['♥','♦','♣','♠'];
        const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
        deck = [];
        for(const suit of suits) for(const rank of ranks) deck.push({rank, suit});
        deck.sort(() => Math.random() - 0.5);
    }
    
    function getCardValue(card) {
        if(['J','Q','K'].includes(card.rank)) return 10;
        if(card.rank === 'A') return 11;
        return parseInt(card.rank);
    }

    function calculateScore(hand) {
        let score = hand.reduce((s,c) => s + getCardValue(c), 0);
        let aces = hand.filter(c => c.rank === 'A').length;
        while(score > 21 && aces > 0) { score -= 10; aces--; }
        return score;
    }

    function deal() {
        createDeck();
        playerHand = [deck.pop(), deck.pop()];
        dealerHand = [deck.pop(), deck.pop()];
        state = 'player';
        draw();
    }

    function drawCard(card, x, y) {
        ctx.fillStyle = "white"; ctx.fillRect(x,y,70,100);
        ctx.strokeStyle = "black"; ctx.strokeRect(x,y,70,100);
        ctx.fillStyle = ['♥','♦'].includes(card.suit) ? 'red' : 'black';
        ctx.font = "20px Arial"; ctx.textAlign="center";
        ctx.fillText(card.rank, x+35, y+55);
    }

    function draw() {
        ctx.fillStyle = "#006400"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle = "white"; ctx.font="24px VT323";
        
        // Dealer's hand
        ctx.fillText("DEALER", w/2, 50);
        dealerHand.forEach((c,i) => drawCard(c, w/2 - 75 + i*80, 80));
        if(state === 'player') { ctx.fillStyle="gray"; ctx.fillRect(w/2+5, 80, 70, 100); }

        // Player's hand
        ctx.fillText("PLAYER", w/2, h - 180);
        playerHand.forEach((c,i) => drawCard(c, w/2 - 75 + i*80, h - 150));
        
        ctx.font="30px VT323";
        if(state === 'end') {
            const dealerTotal = calculateScore(dealerHand);
            const playerTotal = calculateScore(playerHand);
            let msg = "";
            if(playerTotal > 21) msg = "BUST!";
            else if(dealerTotal > 21 || playerTotal > dealerTotal) msg = "YOU WIN!";
            else if(playerTotal < dealerTotal) msg = "DEALER WINS!";
            else msg = "PUSH";
            ctx.fillText(msg, w/2, h/2);
        }
    }
    
    function onKeyDown(e) {
        if(state === 'player') {
            if(e.code === 'KeyH') { // Hit
                playerHand.push(deck.pop());
                if(calculateScore(playerHand) > 21) state = 'end';
                draw();
            } else if (e.code === 'KeyS') { // Stand
                state = 'dealer';
                while(calculateScore(dealerHand) < 17) dealerHand.push(deck.pop());
                state = 'end';
                draw();
            }
        } else if (e.code === 'Space') deal();
    }
    
    deal();
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
});

// ==========================================
// GAME 37: HIGHER OR LOWER
// ==========================================
registerGame(37, "HIGHER/LOWER", "📈", "H for Higher, L for Lower", (ctx, w, h) => {
    let currentCard = 0, nextCard = 0;
    let score = 0;
    
    function getCard() { return Math.floor(Math.random()*13)+1; }
    
    function nextRound() {
        currentCard = getCard();
        nextCard = getCard();
        draw();
    }

    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="white"; ctx.font="40px VT323"; ctx.textAlign="center";
        ctx.fillText("Is the next card HIGHER or LOWER?", w/2, 100);
        
        ctx.font="120px VT323";
        ctx.strokeRect(w/2-75, h/2-100, 150, 200);
        ctx.fillText(currentCard, w/2, h/2);
        
        ctx.font="30px VT323";
        ctx.fillText("SCORE: "+score, w/2, h-50);
    }

    function onKeyDown(e) {
        let guess;
        if(e.code === 'KeyH') guess = 'higher';
        else if(e.code === 'KeyL') guess = 'lower';
        else return;
        
        if((guess==='higher' && nextCard > currentCard) || (guess==='lower' && nextCard < currentCard)) {
            score++;
        } else {
            score = 0;
        }
        if(nextCard === currentCard) score++; // Push
        
        currentCard = nextCard;
        nextCard = getCard();
        draw();
    }
    
    nextRound();
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
});


// ==========================================
// GAME 38: PIXEL ART PAD
// ==========================================
registerGame(38, "PIXEL PAD", "🎨", "Click to draw, C to change color", (ctx, w, h) => {
    const GRID_SIZE = 32;
    const TILE_SIZE = w / GRID_SIZE;
    let grid = Array(GRID_SIZE*GRID_SIZE).fill('#222');
    const COLORS = ['#ff00ff', '#00f3ff', '#0aff00', '#f0ff00', 'white', '#222'];
    let currentColor = 0;

    function draw() {
        for(let i=0; i<grid.length; i++) {
            ctx.fillStyle = grid[i];
            ctx.fillRect((i%GRID_SIZE)*TILE_SIZE, Math.floor(i/GRID_SIZE)*TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
    }

    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        const c = Math.floor((e.clientX-rect.left)/TILE_SIZE);
        const r = Math.floor((e.clientY-rect.top)/TILE_SIZE);
        if(c>=0 && c<GRID_SIZE && r>=0 && r<GRID_SIZE) {
            grid[r*GRID_SIZE+c] = COLORS[currentColor];
            draw();
        }
    }
    
    function onKeyDown(e) {
        if(e.code === 'KeyC') currentColor = (currentColor + 1) % COLORS.length;
    }
    
    draw();
    canvas.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKeyDown);
    return () => { canvas.removeEventListener('mousedown',onClick); document.removeEventListener('keydown',onKeyDown); };
});

// ==========================================
// GAME 39: CLICK SPEED TEST
// ==========================================
registerGame(39, "CLICK TEST", "🖱️", "Click as fast as you can!", (ctx, w, h) => {
    let clicks = 0, timer = 10, state = 'ready'; // ready, timing, done
    let intervalId;

    function draw() {
        ctx.fillStyle= state==='timing' ? "lime" : "#111"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="white"; ctx.font="50px VT323"; ctx.textAlign="center";
        
        if(state==='ready') ctx.fillText("CLICK TO START", w/2, h/2);
        else if(state==='timing') {
            ctx.fillText(clicks, w/2, h/2);
            ctx.font="30px VT323";
            ctx.fillText(timer.toFixed(1), w/2, h/2+60);
        } else {
             ctx.fillText(`CLICKS: ${clicks}`, w/2, h/2);
             ctx.font="30px VT323";
             ctx.fillText("Click to restart", w/2, h/2+60);
        }
    }

    function onClick(e) {
        if(state==='ready') {
            state = 'timing';
            intervalId = setInterval(() => {
                timer -= 0.1;
                if(timer <= 0) {
                    clearInterval(intervalId);
                    state='done';
                }
                draw();
            }, 100);
        } else if (state==='timing') {
            clicks++;
            draw();
        } else if (state==='done') {
            clicks = 0; timer = 10; state='ready';
            draw();
        }
    }

    draw();
    canvas.addEventListener('mousedown', onClick);
    return () => { clearInterval(intervalId); canvas.removeEventListener('mousedown',onClick); };
});


// ==========================================
// GAME 40: AIM TRAINER
// ==========================================
registerGame(40, "AIM TRAINER", "🎯", "Click the targets", (ctx, w, h) => {
    let targets = [];
    let score = 0, hits = 0, miss = 0;
    let intervalId;

    function spawnTarget() {
        targets.push({ x: Math.random()*(w-100)+50, y:Math.random()*(h-100)+50, r:30, life:100});
    }

    function loop() {
        ctx.fillStyle = "#111"; ctx.fillRect(0,0,w,h);

        for(let i=targets.length-1; i>=0; i--) {
            const t = targets[i];
            t.life--;
            ctx.strokeStyle = `rgba(255, 0, 0, ${t.life/100})`;
            ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI*2); ctx.stroke();
            if(t.life <= 0) { targets.splice(i,1); miss++; }
        }
        
        ctx.fillStyle="white"; ctx.font="24px VT323";
        ctx.fillText(`SCORE: ${score} | ACC: ${((hits/(hits+miss))*100||0).toFixed(1)}%`, w/2, 30);
    }

    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX-rect.left, my = e.clientY-rect.top;
        for(let i=targets.length-1; i>=0; i--) {
            if(Math.hypot(mx-targets[i].x, my-targets[i].y) < targets[i].r) {
                targets.splice(i,1);
                score += 100;
                hits++;
                return;
            }
        }
        miss++;
    }

    intervalId = setInterval(loop, 1000/60);
    spawnTarget(); setInterval(spawnTarget, 800);
    canvas.addEventListener('mousedown', onClick);
    return () => { clearInterval(intervalId); canvas.removeEventListener('mousedown', onClick); };
});

// ==========================================
// GAME 41: TOWER STACKER
// ==========================================
registerGame(41, "TOWER STACKER", "🏗️", "Space to drop block", (ctx, w, h) => {
    let stack = [{x: w/2-50, w: 100}];
    let currentBlock = {x:0, w: 100, dir: 1};
    let animationId;

    function loop() {
        // Move current block
        currentBlock.x += currentBlock.dir * 4;
        if(currentBlock.x > w-currentBlock.w || currentBlock.x < 0) currentBlock.dir *= -1;

        // Draw
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        
        // Draw stack
        stack.forEach((b,i) => {
             ctx.fillStyle=`hsl(${i*10}, 100%, 50%)`;
             ctx.fillRect(b.x, h - (i+1)*20, b.w, 20);
        });
        // Draw current block
        ctx.fillStyle="white";
        ctx.fillRect(currentBlock.x, h - (stack.length+1)*20, currentBlock.w, 20);
        
        animationId = requestAnimationFrame(loop);
    }
    
    function onKeyDown(e) {
        if(e.code !== 'Space') return;
        const prev = stack[stack.length-1];
        const overlap = Math.max(0, Math.min(currentBlock.x + currentBlock.w, prev.x + prev.w) - Math.max(currentBlock.x, prev.x));
        if(overlap > 0) {
            currentBlock.w = overlap;
            currentBlock.x = Math.max(currentBlock.x, prev.x);
            stack.push({...currentBlock});
        } else {
            stack = [{x: w/2-50, w: 100}]; currentBlock = {x:0, w:100, dir:1};
        }
    }

    loop();
    document.addEventListener('keydown', onKeyDown);
    return () => { cancelAnimationFrame(animationId); document.removeEventListener('keydown', onKeyDown); };
});

// ==========================================
// GAME 42: MATH SPRINT
// ==========================================
registerGame(42, "MATH SPRINT", "🧮", "Type the answer and press Enter", (ctx, w, h) => {
    let problem = "", answer = "", typed = "";
    let score = 0, timer = 60;
    let intervalId;

    function newProblem() {
        const a = Math.floor(Math.random()*10)+1, b = Math.floor(Math.random()*10)+1;
        problem = `${a} + ${b}`;
        answer = (a+b).toString();
        typed = "";
    }

    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="white"; ctx.textAlign="center"; ctx.font="60px VT323";
        ctx.fillText(problem, w/2, h/2 - 50);
        ctx.fillText(typed, w/2, h/2 + 50);

        ctx.font="30px VT323";
        ctx.fillText(`SCORE: ${score}`, w/2, 50);
        ctx.fillText(`TIME: ${Math.ceil(timer)}`, w-100, 50);
    }

    function onKeyDown(e) {
        if(timer <= 0) return;
        if(e.key.match(/^[0-9]$/)) typed += e.key;
        if(e.code==='Backspace') typed = typed.slice(0,-1);
        if(e.code==='Enter') {
            if(typed === answer) { score++; newProblem(); }
        }
        draw();
    }
    
    newProblem();
    draw();
    intervalId = setInterval(() => {
        timer -= 0.1;
        if(timer <= 0) { clearInterval(intervalId); draw(); }
        else draw();
    }, 100);
    document.addEventListener('keydown', onKeyDown);
    return () => { clearInterval(intervalId); document.removeEventListener('keydown', onKeyDown); };
});

// ==========================================
// GAME 43: SLIDING PUZZLE
// ==========================================
registerGame(43, "SLIDING PUZZLE", "🧩", "Click a tile to slide it", (ctx, w, h) => {
    const SIZE = 4;
    const TILE_SIZE = 100;
    const OFFSET_X = (w - SIZE*TILE_SIZE)/2, OFFSET_Y = (h-SIZE*TILE_SIZE)/2;
    let board = [];
    
    function init() {
        board = Array.from({length:SIZE*SIZE-1}, (_,i)=>i+1);
        board.push(0); // 0 is the empty space
        // Shuffle (simplified)
        for(let i=0; i<1000; i++) move(Math.floor(Math.random()*4), true);
        draw();
    }

    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        ctx.font="40px VT323"; ctx.textAlign="center"; ctx.textBaseline="middle";

        for(let i=0; i<board.length; i++) {
            const r = Math.floor(i/SIZE), c = i%SIZE;
            if(board[i] === 0) continue;
            const x = c*TILE_SIZE+OFFSET_X, y = r*TILE_SIZE+OFFSET_Y;
            ctx.fillStyle="#00f3ff"; ctx.fillRect(x,y,TILE_SIZE-2, TILE_SIZE-2);
            ctx.fillStyle="black"; ctx.fillText(board[i], x+TILE_SIZE/2, y+TILE_SIZE/2);
        }
    }
    
    function move(dir, isShuffle=false) {
        const zeroIdx = board.indexOf(0);
        const zR = Math.floor(zeroIdx/SIZE), zC = zeroIdx%SIZE;
        let tR=zR, tC=zC; // target row/col
        if(dir===0) tR++; if(dir===1) tR--; if(dir===2) tC++; if(dir===3) tC--;

        if(tR>=0 && tR<SIZE && tC>=0 && tC<SIZE) {
            const targetIdx = tR*SIZE+tC;
            [board[zeroIdx], board[targetIdx]] = [board[targetIdx], board[zeroIdx]];
        }
        if(!isShuffle) draw();
    }

    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        const c = Math.floor((e.clientX-rect.left-OFFSET_X)/TILE_SIZE);
        const r = Math.floor((e.clientY-rect.top-OFFSET_Y)/TILE_SIZE);
        const zeroIdx = board.indexOf(0);
        const zR = Math.floor(zeroIdx/SIZE), zC = zeroIdx%SIZE;
        if(r===zR && Math.abs(c-zC)===1) move(c > zC ? 2 : 3);
        else if(c===zC && Math.abs(r-zR)===1) move(r > zR ? 0 : 1);
    }
    
    init();
    canvas.addEventListener('mousedown', onClick);
    return () => canvas.removeEventListener('mousedown', onClick);
});

// ==========================================
// GAME 44: COOKIE CLICKER
// ==========================================
registerGame(44, "COOKIE CLICKER", "🍪", "Click the cookie!", (ctx, w, h) => {
    let score = 0;
    let cursors = 0;
    let intervalId;

    function draw() {
        ctx.fillStyle = "#111"; ctx.fillRect(0,0,w,h);
        // Cookie
        ctx.fillStyle = "#D2691E"; ctx.beginPath(); ctx.arc(w/2, h/2-50, 100, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = "#8B4513";
        for(let i=0; i<10; i++) ctx.beginPath(), ctx.arc(w/2 - 50 + Math.random()*100, h/2 - 100 + Math.random()*100, 5, 0, Math.PI*2), ctx.fill();
        
        ctx.fillStyle="white"; ctx.font="40px VT323"; ctx.textAlign="center";
        ctx.fillText(`COOKIES: ${Math.floor(score)}`, w/2, 50);
        
        ctx.font="24px VT323";
        ctx.strokeRect(w/2-100, h-100, 200, 50);
        ctx.fillText(`BUY CURSOR (10) | ${cursors}`, w/2, h-75);
    }
    
    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        const mx=e.clientX-rect.left, my=e.clientY-rect.top;
        if(Math.hypot(mx - w/2, my - (h/2-50)) < 100) score++;
        if(my > h-100 && my < h-50 && mx > w/2-100 && mx < w/2+100 && score>=10) {
            score -= 10; cursors++;
        }
        draw();
    }

    draw();
    intervalId = setInterval(() => { score += cursors * 0.1; draw(); }, 100);
    canvas.addEventListener('mousedown', onClick);
    return () => { clearInterval(intervalId); canvas.removeEventListener('mousedown', onClick); };
});


// ==========================================
// GAME 45: ROULETTE
// ==========================================
registerGame(45, "ROULETTE", "🎰", "Click to Bet", (ctx, w, h) => {
    const NUMBERS = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
    const COLORS = ['green', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black', 'red', 'black'];
    let angle = 0, speed = 0, result = null;
    let animationId;

    function draw() {
        ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
        ctx.save();
        ctx.translate(w/2, h/2);
        ctx.rotate(angle);
        
        NUMBERS.forEach((n,i) => {
            const a = i * Math.PI*2 / NUMBERS.length;
            ctx.fillStyle = COLORS[i];
            ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,200, a, a + Math.PI*2/NUMBERS.length); ctx.fill();
            ctx.save();
            ctx.rotate(a + Math.PI/NUMBERS.length);
            ctx.fillStyle="white"; ctx.font="20px VT323"; ctx.fillText(n, 180, 0);
            ctx.restore();
        });
        ctx.restore();
        
        ctx.fillStyle="white"; ctx.beginPath(); ctx.moveTo(w/2, h/2-220); ctx.lineTo(w/2-10, h/2-200); ctx.lineTo(w/2+10, h/2-200); ctx.closePath(); ctx.fill();
        
        ctx.font="30px VT323";
        if(result!==null) ctx.fillText(`Landed on ${result.num} ${result.color}`, w/2, h-50);
    }
    
    function spin() {
        if(speed > 0) return;
        speed = 0.1 + Math.random()*0.1;
        result = null;
        loop();
    }

    function loop() {
        angle += speed;
        speed *= 0.995;
        if(speed < 0.001) {
            speed=0;
            const finalAngle = angle % (Math.PI*2);
            const idx = Math.floor(NUMBERS.length - finalAngle / (Math.PI*2) * NUMBERS.length) % NUMBERS.length;
            result = {num:NUMBERS[idx], color:COLORS[idx]};
            cancelAnimationFrame(animationId);
        }
        draw();
        if(speed > 0) animationId = requestAnimationFrame(loop);
    }
    
    draw();
    canvas.addEventListener('mousedown', spin);
    return () => { cancelAnimationFrame(animationId); canvas.removeEventListener('mousedown', spin); };
});

// ==========================================
// GAME 46: WAR (CARD GAME)
// ==========================================
registerGame(46, "WAR", "⚔️", "Click to Draw", (ctx, w, h) => {
    let pCard = 0, aiCard = 0;
    let pScore = 0, aiScore = 0;

    function draw() {
        ctx.fillStyle = "#111"; ctx.fillRect(0,0,w,h);
        ctx.textAlign="center";
        
        // Player card
        ctx.fillStyle="white"; ctx.strokeRect(w/4-50, h/2-75, 100, 150);
        ctx.font="80px VT323"; ctx.fillText(pCard || '?', w/4, h/2);
        
        // AI card
        ctx.fillStyle="white"; ctx.strokeRect(3*w/4-50, h/2-75, 100, 150);
        ctx.font="80px VT323"; ctx.fillText(aiCard || '?', 3*w/4, h/2);

        ctx.font="40px VT323";
        ctx.fillText(`Player: ${pScore} | AI: ${aiScore}`, w/2, 50);
        if(pCard > 0) {
            let result = pCard > aiCard ? "Player Wins!" : (aiCard > pCard ? "AI Wins!" : "WAR!");
            ctx.fillText(result, w/2, h/2);
        }
    }
    
    function onClick(e) {
        pCard = Math.ceil(Math.random()*13);
        aiCard = Math.ceil(Math.random()*13);
        if(pCard > aiCard) pScore++;
        else if(aiCard > pCard) aiScore++;
        draw();
    }
    
    draw();
    canvas.addEventListener('mousedown', onClick);
    return () => canvas.removeEventListener('mousedown', onClick);
});

// ==========================================
// GAME 47: SHELL GAME
// ==========================================
registerGame(47, "SHELL GAME", "🏺", "Find the ball!", (ctx, w, h) => {
    let cups = [{x:w/2-150, pos:0}, {x:w/2, pos:1}, {x:w/2+150, pos:2}];
    let ballPos = 0;
    let state = 'start'; // start, shuffling, guessing
    
    function draw() {
        ctx.fillStyle = "#4a2c0f"; ctx.fillRect(0,0,w,h);
        cups.forEach((cup, i) => {
            ctx.fillStyle = "#CD7F32"; // Bronze
            ctx.beginPath();
            ctx.arc(cup.x, h/2, 50, Math.PI, 0);
            ctx.fill();
        });
        if(state==='start') {
            ctx.fillStyle="white"; ctx.beginPath(); ctx.arc(cups.find(c=>c.pos===ballPos).x, h/2-20, 15, 0, 2*Math.PI); ctx.fill();
        }
        ctx.fillStyle="white"; ctx.font="30px VT323"; ctx.textAlign="center";
        ctx.fillText(state.toUpperCase(), w/2, 50);
    }
    
    async function shuffle() {
        state = 'shuffling';
        for(let i=0; i<5; i++) {
            let i1 = Math.floor(Math.random()*3), i2;
            do { i2 = Math.floor(Math.random()*3); } while(i1===i2);
            let c1 = cups.find(c=>c.pos===i1), c2 = cups.find(c=>c.pos===i2);
            [c1.x, c2.x] = [c2.x, c1.x]; // Swap positions visually
            draw();
            await new Promise(res => setTimeout(res, 300));
        }
        state = 'guessing';
        draw();
    }

    function onClick(e) {
        if(state==='start') { shuffle(); return; }
        if(state !== 'guessing') return;
        
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX-rect.left;
        const cup = cups.find(c => Math.abs(mx - c.x) < 50);
        
        state = 'start';
        if(cup && cup.pos === ballPos) alert("You found it!");
        else alert("Wrong one!");
        
        ballPos = Math.floor(Math.random()*3);
        cups = [{x:w/2-150, pos:0}, {x:w/2, pos:1}, {x:w/2+150, pos:2}];
        draw();
    }

    draw();
    canvas.addEventListener('mousedown', onClick);
    return () => canvas.removeEventListener('mousedown', onClick);
});


// ==========================================
// GAME 48: SKETCH PAD
// ==========================================
registerGame(48, "SKETCH PAD", "🖌️", "Click & Drag to draw, C for color", (ctx, w, h) => {
    let drawing = false;
    const COLORS = ['#ff00ff', '#00f3ff', '#0aff00', '#f0ff00', 'white'];
    let colorIdx = 0;
    
    ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h);
    
    function onMouseDown(e) {
        drawing = true;
        ctx.beginPath();
        ctx.moveTo(e.clientX - canvas.getBoundingClientRect().left, e.clientY - canvas.getBoundingClientRect().top);
    }
    function onMouseUp(e) { drawing = false; }
    function onMouseMove(e) {
        if(!drawing) return;
        ctx.strokeStyle = COLORS[colorIdx];
        ctx.lineWidth = 5;
        ctx.lineTo(e.clientX - canvas.getBoundingClientRect().left, e.clientY - canvas.getBoundingClientRect().top);
        ctx.stroke();
    }
    function onKeyDown(e) {
        if(e.code==='Space') { ctx.fillStyle="#111"; ctx.fillRect(0,0,w,h); }
        if(e.code==='KeyC') colorIdx = (colorIdx+1) % COLORS.length;
    }

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mousemove', onMouseMove);
    document.addEventListener('keydown', onKeyDown);
    return () => {
        canvas.removeEventListener('mousedown', onMouseDown);
        canvas.removeEventListener('mouseup', onMouseUp);
        canvas.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('keydown', onKeyDown);
    };
});

// ==========================================
// GAME 49: MAGIC 8 BALL
// ==========================================
registerGame(49, "MAGIC 8-BALL", "🎱", "Click to get an answer", (ctx, w, h) => {
    const ANSWERS = ["It is certain.", "Without a doubt.", "Yes definitely.", "Most likely.", "Ask again later.", "Cannot predict now.", "Don't count on it.", "My reply is no.", "Very doubtful."];
    let answer = "ASK A QUESTION";

    function draw() {
        ctx.fillStyle="black"; ctx.fillRect(0,0,w,h);
        ctx.fillStyle="white";
        ctx.beginPath(); ctx.arc(w/2, h/2, 200, 0, 2*Math.PI); ctx.fill();
        ctx.fillStyle="blue";
        ctx.beginPath(); ctx.arc(w/2, h/2, 180, 0, 2*Math.PI); ctx.fill();
        ctx.fillStyle="white"; ctx.font="20px VT323"; ctx.textAlign="center";
        ctx.fillText(answer, w/2, h/2);
    }

    function onClick(e) {
        answer = ANSWERS[Math.floor(Math.random()*ANSWERS.length)];
        draw();
    }
    
    draw();
    canvas.addEventListener('mousedown', onClick);
    return () => canvas.removeEventListener('mousedown', onClick);
});


// ==========================================
// GAME 50: CELEBRATION
// ==========================================
registerGame(50, "FIREWORKS!", "🎉", "Click for Fireworks!", (ctx, w, h) => {
    let particles = [];
    let animationId;
    
    function createExplosion(x,y) {
        const count = 100;
        const color = `hsl(${Math.random()*360}, 100%, 50%)`;
        for(let i=0; i<count; i++) {
            const angle = Math.random() * 2 * Math.PI;
            const speed = Math.random() * 5 + 2;
            particles.push({x, y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed, life: 100, color});
        }
    }

    function loop() {
        ctx.fillStyle="rgba(0,0,0,0.1)"; ctx.fillRect(0,0,w,h);
        for(let i=particles.length-1; i>=0; i--) {
            let p = particles[i];
            p.x += p.vx; p.y += p.vy;
            p.vy += 0.05; // gravity
            p.life--;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 3, 3);
            if(p.life <= 0) particles.splice(i,1);
        }
        animationId = requestAnimationFrame(loop);
    }
    
    function onClick(e) {
        const rect = canvas.getBoundingClientRect();
        createExplosion(e.clientX-rect.left, e.clientY-rect.top);
    }

    loop();
    const autoFire = setInterval(() => createExplosion(Math.random()*w, Math.random()*h), 1000);
    canvas.addEventListener('mousedown', onClick);
    return () => { cancelAnimationFrame(animationId); clearInterval(autoFire); canvas.removeEventListener('mousedown', onClick); };
});

// ==========================================
// UI HELPER FUNCTIONS
// ==========================================

// ==========================================
// GAME 51: UNFAIR PLATFORMER (Unfair Mario Clone)
// ==========================================
registerGame(51, "UNFAIR PLATFORMER", "😈", "Arrows to Move, Space to Jump", function(ctx, difficulty = 'normal') {
    const w = ctx.canvas.width, h = ctx.canvas.height;
    const GRAVITY = 0.7;
    const FRICTION = 0.85;
    const MOVE_SPEED = 3.2;
    const JUMP_STRENGTH = 12;

    let player, platforms, spikes, flagX, cameraX, dead, particles, messageTimeout;
    let rafId = null;

    // Level layout coordinates (world space)
    const level = {
        width: 3000,
        groundY: h - 80,
        segments: []
    };

    // Defensive cleanup if restarting
    if (this.loop) cancelAnimationFrame(this.loop);

    function makePlayer() {
        return {
            x: 50,
            y: level.groundY - 40,
            w: 18,
            h: 28,
            vx: 0,
            vy: 0,
            onGround: false,
            facing: 1
        };
    }

    function buildLevel() {
        platforms = [];
        spikes = [];
        // Starting ground (left)
        platforms.push({x:0, y:level.groundY, w:600, h:80, type:'solid'});

        // First gap
        const gap1Start = 600;
        const gap1Width = 160;

        // Middle platform (floating)
        const midX = gap1Start + gap1Width + 120;
        platforms.push({x: midX, y: level.groundY - 120, w: 220, h: 20, type:'mid', falling:false});

        // Second gap after mid
        const gap2Start = midX + 220 + 80;
        const gap2Width = 180;

        // Landing ground after gap2
        const ground2X = gap2Start + gap2Width;
        platforms.push({x: ground2X, y: level.groundY, w: level.width - ground2X - 200, h: 80, type:'solid'});

        // Finish flag near end
        flagX = level.width - 220;

        // Invisible troll block position (appears in mid-air over gap1)
        level.trollBlock = {x: gap1Start + Math.floor(gap1Width/2) - 30, y: level.groundY - 90, w: 60, h: 20, active:false, triggered:false};

        // Spikes near finish (hidden initially)
        level.spikes = {x: flagX - 70, y: level.groundY - 20, w: 60, h: 20, raised:false};
    }

    function reset() {
        player = makePlayer();
        buildLevel();
        cameraX = 0;
        dead = false;
        particles = [];
        if (messageTimeout) clearTimeout(messageTimeout);
    }

    // Input
    const keys = {};
    const onKeyDown = (e) => {
        if (e.code === 'ArrowLeft') keys.left = true;
        if (e.code === 'ArrowRight') keys.right = true;
        if (e.code === 'Space' || e.code === 'ArrowUp') keys.jump = true;
    };
    const onKeyUp = (e) => {
        if (e.code === 'ArrowLeft') keys.left = false;
        if (e.code === 'ArrowRight') keys.right = false;
        if (e.code === 'Space' || e.code === 'ArrowUp') keys.jump = false;
    };

    function rectsOverlap(a,b) {
        return !(a.x + a.w <= b.x || a.x >= b.x + b.w || a.y + a.h <= b.y || a.y >= b.y + b.h);
    }

    function applyPhysics() {
        // Horizontal
        if (keys.left) { player.vx = Math.max(player.vx - 0.6, -MOVE_SPEED); player.facing = -1; }
        if (keys.right) { player.vx = Math.min(player.vx + 0.6, MOVE_SPEED); player.facing = 1; }
        if (!keys.left && !keys.right) player.vx *= FRICTION;

        // Vertical
        player.vy += GRAVITY;

        // Jump
        if (keys.jump && player.onGround) { player.vy = -JUMP_STRENGTH; player.onGround = false; }

        // Apply velocities
        player.x += player.vx;
        player.y += player.vy;
    }

    function collisionResolve() {
        player.onGround = false;

        // Platforms
        for (let p of platforms) {
            const platRect = {x:p.x, y:p.y - p.h, w:p.w, h:p.h};
            const playerRect = {x:player.x, y:player.y, w:player.w, h:player.h};
            if (rectsOverlap(playerRect, platRect)) {
                const prevY = player.y - player.vy;
                if (prevY + player.h <= platRect.y) {
                    // Land on platform
                    player.y = platRect.y - player.h;
                    player.vy = 0;
                    player.onGround = true;

                    // Trigger falling platform
                    if (p.type === 'mid' && !p.falling && !p.triggered) {
                        p.triggered = true;
                        setTimeout(() => { p.falling = true; }, 150);
                    }
                } else {
                    // Side collision resolution
                    if (player.x + player.w/2 < p.x + p.w/2) {
                        player.x = p.x - player.w - 0.1;
                        player.vx = 0;
                    } else {
                        player.x = p.x + p.w + 0.1;
                        player.vx = 0;
                    }
                    if (player.vy < 0 && player.y < p.y) {
                        player.vy = 0.5;
                    }
                }
            }
        }

        // Troll block collision (only when active)
        if (level.trollBlock.active) {
            const tb = level.trollBlock;
            const tbRect = {x:tb.x, y:tb.y, w:tb.w, h:tb.h};
            const playerRect = {x:player.x, y:player.y, w:player.w, h:player.h};
            if (rectsOverlap(playerRect, tbRect)) {
                if (player.vy < 0) {
                    player.vy = 6;
                } else {
                    player.vx *= -0.5;
                }
            }
        }

        // Falling platform behaviour
        for (let p of platforms) {
            if (p.falling) {
                p.y += 8;
                if (p.y > level.groundY + 400) p.w = 0;
            }
        }

        // Spikes
        if (level.spikes.raised) {
            const s = level.spikes;
            const sRect = {x:s.x, y:s.y - s.h, w:s.w, h:s.h};
            const playerRect = {x:player.x, y:player.y, w:player.w, h:player.h};
            if (rectsOverlap(playerRect, sRect)) die();
        }

        // Falls into void
        if (player.y > level.groundY + 300) die();
    }

    function updateTriggers() {
        const tb = level.trollBlock;
        if (!tb.triggered && player.x > 600 && player.x < 900 && !player.onGround && player.y < level.groundY - 60) {
            tb.active = true; tb.triggered = true;
            setTimeout(()=>{ tb.active = false; }, 1200);
        }

        if (!level.spikes.raised && player.x > flagX - 160) {
            if (Math.abs(player.vx) > 3.6) {
                level.spikes.raised = true;
                setTimeout(()=>{ level.spikes.raised = false; }, 1200);
            }
        }
    }

    function die() {
        if (dead) return;
        dead = true;
        spawnParticles(player.x + player.w/2, player.y + player.h/2);
        const msgs = ['LOL','TOO BAD','U DIED'];
        const msg = msgs[Math.floor(Math.random()*msgs.length)];
        showMessage(msg);
        setTimeout(()=>{ reset(); }, 1000);
    }

    function spawnParticles(x,y) {
        for (let i=0;i<30;i++) particles.push({x:x, y:y, vx:(Math.random()-0.5)*6, vy:(Math.random()-0.8)*6, life:60});
    }

    function showMessage(txt) {
        level._message = {text:txt, ttl:60};
    }

    function draw() {
        ctx.fillStyle = '#222'; ctx.fillRect(0,0,w,h);

        cameraX = Math.max(0, player.x - 200);
        cameraX = Math.min(cameraX, level.width - w);

        ctx.save();
        ctx.translate(-cameraX,0);

        for (let p of platforms) {
            if (p.w <= 0) continue;
            ctx.fillStyle = '#000'; ctx.fillRect(p.x, p.y - p.h, p.w, p.h);
            ctx.strokeStyle = 'red'; ctx.lineWidth = 3; ctx.strokeRect(p.x, p.y - p.h, p.w, p.h);
        }

        if (level.trollBlock.active) {
            const tb = level.trollBlock;
            ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillRect(tb.x, tb.y, tb.w, tb.h);
            ctx.strokeStyle = 'red'; ctx.lineWidth = 2; ctx.strokeRect(tb.x, tb.y, tb.w, tb.h);
        }

        if (level.spikes.raised) {
            const s = level.spikes;
            ctx.fillStyle = '#333'; ctx.fillRect(s.x, s.y - s.h, s.w, s.h);
            ctx.fillStyle = 'red';
            for (let i=0;i<5;i++) ctx.fillRect(s.x + i*(s.w/5) + 4, s.y - s.h, 8, s.h);
        }

        ctx.fillStyle = '#fff'; ctx.fillRect(flagX, level.groundY - 140, 8, 140);
        ctx.fillStyle = 'red'; ctx.fillRect(flagX + 8, level.groundY - 140 + 8, 30, 20);

        const px = player.x, py = player.y;
        ctx.fillStyle = '#c00'; ctx.fillRect(px+4, py, 10, 4);
        ctx.fillRect(px+6, py+4, 6, 4);
        ctx.fillStyle = '#f1c27d'; ctx.fillRect(px+6, py+8, 6, 6);
        ctx.fillStyle = '#c00'; ctx.fillRect(px+6, py+14, 6, 6);
        ctx.fillStyle = '#06c'; ctx.fillRect(px+2, py+20, 6, 8);
        ctx.fillRect(px+10, py+20, 6, 8);

        for (let i=particles.length-1;i>=0;i--) {
            const p = particles[i];
            ctx.fillStyle = 'red'; ctx.fillRect(p.x-2, p.y-2, 4, 4);
        }

        if (level._message && level._message.ttl > 0) {
            ctx.fillStyle = 'white'; ctx.font = '48px VT323'; ctx.textAlign = 'center';
            ctx.fillText(level._message.text, cameraX + w/2, 120);
        }

        ctx.restore();
    }

    function update() {
        if (dead) {
            for (let i=particles.length-1;i>=0;i--) {
                const p = particles[i]; p.vy += 0.2; p.x += p.vx; p.y += p.vy; p.life--; if (p.life<=0) particles.splice(i,1);
            }
            if (level._message) level._message.ttl--;
            draw();
            rafId = requestAnimationFrame(update);
            return;
        }

        applyPhysics();
        collisionResolve();
        updateTriggers();

        for (let i=particles.length-1;i>=0;i--) {
            const p = particles[i]; p.vy += 0.15; p.x += p.vx; p.y += p.vy; p.life--; if (p.life<=0) particles.splice(i,1);
        }

        if (!level.spikes.raised && player.x > flagX - 160 && Math.abs(player.vx) > 3.6) {
            level.spikes.raised = true; setTimeout(()=>{ level.spikes.raised=false; }, 1200);
        }

        if (player.x > flagX + 40) {
            showMessage('YOU WIN');
            setTimeout(()=>{ reset(); }, 1200);
        }

        draw();
        rafId = requestAnimationFrame(update);
    }

    reset();
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    rafId = requestAnimationFrame(update);

    return () => {
        cancelAnimationFrame(rafId);
        document.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('keyup', onKeyUp);
    };
});


/**
 * Converts HTML selector values ("1", "2", "3") to game-expected difficulty strings
 * @param {string|number} val - The raw value from HTML selector
 * @returns {string} - One of 'normal', 'fast', or 'insane'
 */
function getDifficultyString(val) {
    const difficultyMap = {
        '1': 'normal',
        '2': 'fast',
        '3': 'insane',
        1: 'normal',
        2: 'fast',
        3: 'insane'
    };
    return difficultyMap[val] || 'normal'; // Default to 'normal' if invalid
}

// ==========================================
// UI & INITIALIZATION
// ==========================================
let currentDifficulty = 'normal';
let activeGameId = null;

const difficultySelector = document.getElementById('difficulty');

// Use string values directly from selector
difficultySelector.addEventListener('change', (e) => {
    currentDifficulty = e.target.value;
});

document.getElementById('restart-btn').addEventListener('click', () => {
    if (activeGameId) {
        if (activeGameCleanup) activeGameCleanup();
        const game = gameRegistry[activeGameId];
        // Use string directly, but keep getDifficultyString for legacy fallback
        const difficultyString = getDifficultyString(currentDifficulty);
        activeGameCleanup = game.start(ctx, canvas.width, canvas.height, difficultyString);
    }
});

document.getElementById('close-btn').addEventListener('click', closeModal);


function initGrid() {
    const grid = document.getElementById('grid-root');
    grid.innerHTML = ''; // Clear existing grid
    for(let i = 1; i <= 51; i++) {
        const card = document.createElement('div');
        const gameData = gameRegistry[i];

        if(gameData) {
            card.className = "cartridge active";
            card.innerHTML = `
                <div class="cartridge-id">#${i.toString().padStart(2,'0')}</div>
                <div class="cartridge-icon">${gameData.icon}</div>
                <div class="cartridge-title">${gameData.name}</div>
            `;
            card.onclick = () => openModal(i);
        } else {
            card.className = "cartridge locked";
            card.innerHTML = `
                <div class="cartridge-id">#${i.toString().padStart(2,'0')}</div>
                <div class="cartridge-icon">🔒</div>
                <div class="cartridge-title">LOCKED</div>
            `;
        }
        grid.appendChild(card);
    }
}

function openModal(id) {
    const game = gameRegistry[id];
    if(!game) return;

    activeGameId = id;
    modal.classList.add('open');
    modalTitle.innerText = game.name;
    controlsHint.innerText = game.controls;

    if(activeGameCleanup) activeGameCleanup();
    // Use string directly, but keep getDifficultyString for legacy fallback
    const difficultyString = getDifficultyString(currentDifficulty);
    activeGameCleanup = game.start(ctx, canvas.width, canvas.height, difficultyString);
}

function closeModal() {
    modal.classList.remove('open');
    if(activeGameCleanup) {
        activeGameCleanup();
        activeGameCleanup = null;
    }
    activeGameId = null;
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

document.addEventListener('keydown', (e) => {
    if(e.key === "Escape" && modal.classList.contains('open')) {
        closeModal();
    }
});

initGrid();