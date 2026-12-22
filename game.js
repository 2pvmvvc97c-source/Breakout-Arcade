(() => {
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  const stage = document.getElementById('stage');
  const scoreEl = document.getElementById('score'), livesEl = document.getElementById('lives'), levelEl = document.getElementById('level');
  const overlay = document.getElementById('overlay'), titleEl = document.getElementById('messageTitle'), textEl = document.getElementById('messageText'), mainButton = document.getElementById('mainButton');
  const pauseButton = document.getElementById('pauseButton'), restartButton = document.getElementById('restartButton'), soundButton = document.getElementById('soundButton');
  let W=360,H=600,dpr=1, running=false, paused=false, started=false, sound=true, score=0,lives=3,level=1, best=Number(localStorage.getItem('breakoutBest')||0);
  let paddle,ball,bricks=[],last=0,raf=0,audio;
  const colors=['#5ee7f5','#69a8ff','#a18bff','#ff8bb8','#ffbd69'];
  function resize(){
    const r=stage.getBoundingClientRect(); dpr=Math.min(devicePixelRatio||1,2); W=r.width; H=r.height;
    canvas.width=Math.round(W*dpr); canvas.height=Math.round(H*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
    if(paddle){paddle.y=H-34;paddle.x=Math.max(0,Math.min(W-paddle.w,paddle.x));}
    if(ball&&!started){ball.x=paddle.x+paddle.w/2;ball.y=paddle.y-12;}
    draw();
  }
  function newGame(){score=0;lives=3;level=1;initLevel();updateStats();started=false;running=false;paused=false;show('¡A jugar!','Toca Jugar y rompe todos los bloques.','Jugar');}
  function initLevel(){
    paddle={w:Math.min(104,W*.29),h:12,x:(W-Math.min(104,W*.29))/2,y:H-34,speed:8};
    ball={x:paddle.x+paddle.w/2,y:paddle.y-12,r:7,vx:0,vy:0};
    bricks=[];const cols=7,rows=Math.min(5,3+Math.floor((level-1)/2)),gap=6,pad=14,top=54,bw=(W-pad*2-gap*(cols-1))/cols,bh=18;
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++)bricks.push({x:pad+col*(bw+gap),y:top+row*(bh+gap),w:bw,h:bh,hp:1+(level>2&&row<2?1:0),color:colors[row%colors.length]});
    updateStats();draw();
  }
  function updateStats(){scoreEl.textContent=score; livesEl.textContent=lives;levelEl.textContent=level;}
  function show(t,p,b){titleEl.textContent=t;textEl.textContent=p;mainButton.textContent=b;overlay.classList.remove('hidden');}
  function hide(){overlay.classList.add('hidden');}
  function beep(freq=500,dur=.05){if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.value=.035;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur);}catch(e){}}
  function launch(){if(!started){started=true;ball.vx=(Math.random()>.5?1:-1)*3.2;ball.vy=-4.5-Math.min(level*.25,2);running=true;paused=false;hide();last=performance.now();raf=requestAnimationFrame(loop);}}
  function move(x){const r=canvas.getBoundingClientRect();paddle.x=Math.max(0,Math.min(W-paddle.w,x-r.left-paddle.w/2));if(!started){ball.x=paddle.x+paddle.w/2;draw();}}
  function pointer(e){e.preventDefault();move(e.clientX);}
  canvas.addEventListener('pointerdown',e=>{pointer(e);if(!started)launch();});
  canvas.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')pointer(e);});
  window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')paddle.x=Math.max(0,paddle.x-28);if(e.key==='ArrowRight')paddle.x=Math.min(W-paddle.w,paddle.x+28);if(e.code==='Space'){e.preventDefault();if(!started)launch();else togglePause();}});
  function circleRect(c,r){const x=Math.max(r.x,Math.min(c.x,r.x+r.w)),y=Math.max(r.y,Math.min(c.y,r.y+r.h));return (c.x-x)**2+(c.y-y)**2<c.r*c.r;}
  function update(dt){
    if(!running||paused)return;
    const f=Math.min(dt/16.67,2);ball.x+=ball.vx*f;ball.y+=ball.vy*f;
    if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx);beep(300)}
    if(ball.x>W-ball.r){ball.x=W-ball.r;ball.vx=-Math.abs(ball.vx);beep(300)}
    if(ball.y<ball.r){ball.y=ball.r;ball.vy=Math.abs(ball.vy);beep(350)}
    if(ball.vy>0&&circleRect(ball,{x:paddle.x,y:paddle.y,w:paddle.w,h:paddle.h})){
      ball.y=paddle.y-ball.r;const hit=(ball.x-(paddle.x+paddle.w/2))/(paddle.w/2);
      const speed=Math.min(7.5,Math.hypot(ball.vx,ball.vy)+.08);ball.vx=hit*speed*.88;ball.vy=-Math.sqrt(Math.max(8,speed*speed-ball.vx*ball.vx));beep(560);
    }
    for(let i=bricks.length-1;i>=0;i--){const b=bricks[i];if(circleRect(ball,b)){b.hp--;if(b.hp<=0){bricks.splice(i,1);score+=10;}else b.color='#ffffff';ball.vy*=-1;beep(700);break;}}
    if(ball.y>H+20){lives--;updateStats();if(lives<=0){running=false;started=false;best=Math.max(best,score);localStorage.setItem('breakoutBest',best);show('Fin de la partida',`Puntuación: ${score} · Récord: ${best}`,'Volver a jugar');}else{started=false;running=false;ball.x=paddle.x+paddle.w/2;ball.y=paddle.y-12;show('Una vida menos','Toca para continuar.','Continuar');}}
    if(bricks.length===0){level++;initLevel();started=false;running=false;show(`Nivel ${level}`, '¡Bloques despejados! Prepárate para el siguiente nivel.','Continuar');}
  }
  function draw(){
    if(!ctx)return;ctx.clearRect(0,0,W,H);
    // subtle star field
    for(let i=0;i<34;i++){const x=(i*97+23)%W,y=(i*139+31)%H;ctx.fillStyle='#ffffff22';ctx.fillRect(x,y,2,2);}
    bricks.forEach(b=>{ctx.save();ctx.shadowColor=b.color;ctx.shadowBlur=9;ctx.fillStyle=b.color;roundRect(b.x,b.y,b.w,b.h,5);ctx.restore();if(b.hp>1){ctx.fillStyle='#fff';ctx.fillRect(b.x+4,b.y+4,b.w-8,2);}});
    ctx.save();ctx.shadowColor='#5ee7f5';ctx.shadowBlur=15;ctx.fillStyle='#e7fcff';roundRect(paddle.x,paddle.y,paddle.w,paddle.h,7);ctx.restore();
    ctx.save();ctx.shadowColor='#ffffff';ctx.shadowBlur=16;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();ctx.restore();
    if(!started){ctx.fillStyle='#a9b5ca';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText('TOCA PARA LANZAR',W/2,H*.72);}
  }
  function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function loop(now){if(!running)return;const dt=now-last;last=now;update(dt);draw();if(running)raf=requestAnimationFrame(loop);}
  function togglePause(){if(!started)return;if(paused){paused=false;running=true;last=performance.now();raf=requestAnimationFrame(loop);pauseButton.textContent='Pausar';}else{paused=true;running=false;cancelAnimationFrame(raf);pauseButton.textContent='Seguir';show('Pausa','La partida está detenida.','Seguir');}}
  mainButton.addEventListener('click',()=>{if(titleEl.textContent==='Pausa'){hide();togglePause();}else if(titleEl.textContent==='¡A jugar!'||titleEl.textContent==='Breakout'||titleEl.textContent==='Fin de la partida'){newGame();launch();}else{hide();launch();}});
  pauseButton.addEventListener('click',togglePause);
  restartButton.addEventListener('click',newGame);
  soundButton.addEventListener('click',()=>{sound=!sound;soundButton.textContent='Sonido: '+(sound?'sí':'no');if(sound)beep();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!paused)togglePause();});
  new ResizeObserver(resize).observe(stage);resize();newGame();
})();