import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { ArcadeEffect } from './useAudio.ts';
import './tankMiniGame.css';

type Direction = 'up' | 'down' | 'left' | 'right';
type Phase = 'menu' | 'play' | 'paused' | 'transition' | 'over' | 'win';
type Terrain = '.' | 'B' | 'S' | 'W' | 'F' | 'I' | 'E';
type PowerType = 'helmet' | 'clock' | 'shovel' | 'star' | 'grenade' | 'life';
type TankKind = 0 | 1 | 2 | 3;
type Tank = { x:number; y:number; dir:Direction; speed:number; bulletSpeed:number; hp:number; points:number; kind:TankKind; player:boolean; alive:boolean; born:number; shield:number; slide:number; shootCd:number; turnCd:number; special:boolean; moving:boolean };
type Shot = { x:number; y:number; dir:Direction; speed:number; player:boolean; owner:Tank };
type Power = { x:number; y:number; kind:PowerType; ttl:number };
type Blast = { x:number; y:number; ttl:number; size:number };
type Game = { level:number; terrain:Terrain[]; original:Terrain[]; player:Tank|null; enemies:Tank[]; queue:TankKind[]; shots:Shot[]; powers:Power[]; blasts:Blast[]; events:ArcadeEffect[]; lives:number; score:number; weapon:number; spawnT:number; clockT:number; shovelT:number; shovelCells:number[]; baseDead:boolean; baseBoom:number; nextT:number; state:'play'|'next'|'over'|'win' };

const WORLD = 208, CELL = 4, GRID = WORLD / CELL, TANK = 16;
const kinds = [
  { speed:.5, bullet:2, hp:1, points:100, color:'#db1f22' },
  { speed:1, bullet:2.5, hp:1, points:200, color:'#f5e746' },
  { speed:.6, bullet:4, hp:1, points:300, color:'#dadada' },
  { speed:.5, bullet:2.5, hp:4, points:400, color:'#57d642' },
];
const powerInfo: Record<PowerType,{icon:string;name:string;color:string}> = {
  helmet:{icon:'C',name:'Capacete',color:'#e6dfad'}, clock:{icon:'R',name:'Relógio',color:'#78d4ed'},
  shovel:{icon:'P',name:'Pá',color:'#eab343'}, star:{icon:'★',name:'Estrela',color:'#f3db50'},
  grenade:{icon:'G',name:'Granada',color:'#f0724e'}, life:{icon:'+',name:'Vida',color:'#db7fc5'},
};
const levels = [
  { enemies:[12,4,2,2], map:[
    '.............','.BB..S..BB...','.B...S...B...','...B...B.....','..SS.....SS..','....B...B....',
    '.B...W...B...','.B...W...B...','...B...B.....','..SS.....SS..','.B...F...B...','.BB..BBB.BB..','...B.BEB.B...',
  ]},
  { enemies:[6,6,4,4], map:[
    '.............','..BB.....BB..','.B...S.S...B.','.B........B..','....B...B....','..SS.....SS..',
    '.....W.W.....','.BB.......BB.','....B...B....','..S.......S..','.B...F.F...B.','..BB.BBB.BB..','...B.BEB.B...',
  ]},
];
const directionDelta:Record<Direction,[number,number]> = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const directionAngle:Record<Direction,number> = {up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2};
const rnd = (n:number) => Math.floor(Math.random()*n);

function createTank(kind:TankKind, player=false, x=0, y=0, dir:Direction='down', special=false):Tank {
  return {x,y,dir,speed:player?1.35:kinds[kind].speed,bulletSpeed:player?2:kinds[kind].bullet,hp:player?1:kinds[kind].hp,
    points:kinds[kind].points,kind,player,alive:true,born:player?0:54,shield:0,slide:0,shootCd:0,turnCd:0,special,moving:false};
}

function expandMap(map:string[]):Terrain[] {
  const data:Terrain[]=[];
  for(const raw of map) {const row=raw.padEnd(13,'.').slice(0,13);for(let sy=0;sy<4;sy++)for(const char of row)for(let sx=0;sx<4;sx++)data.push((char==='E'?'.':char) as Terrain);}
  return data;
}

function makeLevel(level:number, carry:{lives:number;score:number;weapon:number}):Game {
  const spec=levels[level];
  const terrain=expandMap(spec.map);
  const queue:TankKind[]=[];
  spec.enemies.forEach((count,kind)=>{for(let i=0;i<count;i++) queue.push(kind as TankKind);});
  for(let i=queue.length-1;i>0;i--){const j=rnd(i+1);[queue[i],queue[j]]=[queue[j],queue[i]];}
  return {level,terrain,original:[...terrain],player:createTank(0,true,64,192,'up'),enemies:[],queue,shots:[],powers:[],blasts:[],events:[],lives:carry.lives,score:carry.score,weapon:carry.weapon,
    spawnT:0,clockT:0,shovelT:0,shovelCells:[],baseDead:false,baseBoom:0,nextT:0,state:'play'};
}

function cell(x:number,y:number){return Math.floor(y/CELL)*GRID+Math.floor(x/CELL);}
function inBounds(x:number,y:number){return x>=0&&y>=0&&x<WORLD&&y<WORLD;}
function overlaps(a:{x:number;y:number;w?:number;h?:number},b:{x:number;y:number;w?:number;h?:number}) {
  return a.x < b.x+(b.w??TANK) && a.x+(a.w??TANK)>b.x && a.y<b.y+(b.h??TANK) && a.y+(a.h??TANK)>b.y;
}
function blocked(g:Game,t:Tank,x:number,y:number) {
  if(x<0||y<0||x+TANK>WORLD||y+TANK>WORLD) return true;
  for(let cy=Math.floor(y/CELL);cy<=Math.floor((y+TANK-1)/CELL);cy++) for(let cx=Math.floor(x/CELL);cx<=Math.floor((x+TANK-1)/CELL);cx++) {
    const tile=g.terrain[cy*GRID+cx];
    if(tile==='B'||tile==='S'||tile==='W'||tile==='E') return true;
  }
  const base={x:96,y:192}; if(!t.player && overlaps({x,y},base)) return true;
  if(t.player && overlaps({x,y},base)) return true;
  const others=[...(g.player&&g.player!==t&&g.player.alive?[g.player]:[]),...g.enemies.filter(e=>e!==t&&e.alive)];
  return others.some(other=>overlaps({x,y},{x:other.x,y:other.y}));
}

function terrainAtTank(g:Game,t:Tank) {
  for(let cy=Math.floor(t.y/CELL);cy<=Math.floor((t.y+TANK-1)/CELL);cy++) for(let cx=Math.floor(t.x/CELL);cx<=Math.floor((t.x+TANK-1)/CELL);cx++) if(g.terrain[cy*GRID+cx]==='I') return true;
  return false;
}
function directionKey(dir:Direction){return dir==='up'||dir==='down'?'vertical':'horizontal';}
function turn(g:Game,t:Tank,dir:Direction) {
  if(t.dir===dir)return;
  if(directionKey(t.dir)!==directionKey(dir)) {
    if(dir==='left'||dir==='right') {const ny=Math.round(t.y/8)*8;if(!blocked(g,t,t.x,ny))t.y=ny;}
    else {const nx=Math.round(t.x/8)*8;if(!blocked(g,t,nx,t.y))t.x=nx;}
  }
  t.dir=dir;
}
function moveTank(g:Game,t:Tank,dir:Direction,distance=t.speed) {
  turn(g,t,dir); const [dx,dy]=directionDelta[dir],nx=t.x+dx*distance,ny=t.y+dy*distance;
  if(!blocked(g,t,nx,ny)){t.x=nx;t.y=ny;t.moving=true;return true;} return false;
}
function fire(g:Game,t:Tank) {
  if(t.shootCd>0||!t.alive)return;
  const max=t.player?(g.weapon>=2?2:1):1;
  if(g.shots.filter(s=>s.owner===t).length>=max)return;
  const [dx,dy]=directionDelta[t.dir];
  const playerBulletSpeed=[1.5,2.5,3,4][g.weapon]??3;
  g.shots.push({x:t.x+6+dx*8,y:t.y+6+dy*8,dir:t.dir,speed:t.player?playerBulletSpeed:t.bulletSpeed,player:t.player,owner:t});
  g.events.push(t.player?'player-shot':'enemy-shot');
  t.shootCd=t.player?Math.max(6,10-g.weapon):30;
}
function spawnEnemy(g:Game) {
  if(!g.queue.length||g.enemies.filter(e=>e.alive).length>=4)return;
  const points=[{x:0,y:0},{x:96,y:0},{x:192,y:0}], spot=points[(g.level*3+Math.floor((g.queue.length?levels[g.level].enemies.reduce((a,b)=>a+b,0)-g.queue.length:0)))%3];
  if(g.enemies.some(e=>e.alive&&Math.abs(e.x-spot.x)<TANK&&e.y<32))return;
  const kind=g.queue.shift()!; const number=levels[g.level].enemies.reduce((a,b)=>a+b,0)-g.queue.length;
  g.enemies.push(createTank(kind,false,spot.x,spot.y,'down',[4,11,18].includes(number)));
}
function dropPower(g:Game,x:number,y:number) {
  const types:PowerType[]=['helmet','clock','shovel','star','grenade','life'];
  g.powers=[{x,y,kind:types[rnd(types.length)],ttl:900}];
}
function destroyTank(g:Game,t:Tank) {
  if(!t.alive)return;
  t.alive=false;g.blasts.push({x:t.x+8,y:t.y+8,ttl:20,size:16});
  g.events.push('explosion');
  if(t.player){g.lives--;g.weapon=0;g.shots=g.shots.filter(s=>!s.player);g.player=null;if(g.lives>0)g.nextT=90;}
  else g.score+=t.points;
}
function applyPower(g:Game,power:PowerType) {
  const player=g.player;if(!player)return;
  g.score+=500;
  g.events.push('power');
  switch(power){
    case 'helmet':player.shield=600;break;
    case 'clock':g.clockT=600;break;
    case 'shovel':{
      g.shovelCells=[];const baseCells=[[5,11],[6,11],[7,11],[5,12],[7,12]];
      for(const [cx,cy] of baseCells)for(let sy=0;sy<4;sy++)for(let sx=0;sx<4;sx++){const i=(cy*4+sy)*GRID+cx*4+sx;g.shovelCells.push(i);g.terrain[i]='S';}
      g.shovelT=900;break;
    }
    case 'star':g.weapon=Math.min(3,g.weapon+1);break;
    case 'grenade':for(const enemy of g.enemies)if(enemy.alive)destroyTank(g,enemy);break;
    case 'life':g.lives++;break;
  }
}

function enemyStep(g:Game,t:Tank) {
  if(g.clockT>0||t.born>0)return;
  t.turnCd--;
  const baseX=104, currentDX=(t.dir==='left'?-1:t.dir==='right'?1:0), currentDY=(t.dir==='up'?-1:t.dir==='down'?1:0);
  const blockedNow=blocked(g,t,t.x+currentDX*t.speed,t.y+currentDY*t.speed);
  if(blockedNow||t.turnCd<=0||Math.random()<.005){
    const towardBase=t.x<baseX?'right':'left'; const choices:Direction[]=[];
    if(Math.random()<.4)choices.push('down');
    if(Math.random()<.3)choices.push(towardBase);
    if(!choices.length||Math.random()<.3)choices.push((['up','down','left','right'] as Direction[])[rnd(4)]);
    turn(g,t,choices[0]);t.turnCd=35+rnd(75);
  }
  if(!moveTank(g,t,t.dir)){turn(g,t,(['up','down','left','right'] as Direction[])[rnd(4)]);}
  const playerX=g.player?g.player.x+8:112,playerY=g.player?g.player.y+8:200;
  const aligned=(Math.abs((t.x+8)-playerX)<8||Math.abs((t.y+8)-playerY)<8);
  const fireChance=aligned&&((t.dir==='up'&&t.y>(g.player?.y??184))||(t.dir==='down'&&t.y<(g.player?.y??184))||(t.dir==='left'&&t.x>(g.player?.x??64))||(t.dir==='right'&&t.x<(g.player?.x??64)))?.1:.02;
  if(Math.random()<fireChance)fire(g,t);
}

function cellsInShot(s:Shot) {
  const x=s.x+(s.dir==='right'?4:s.dir==='left'?-1:1),y=s.y+(s.dir==='down'?4:s.dir==='up'?-1:1);
  return {x,y,index:inBounds(x,y)?cell(x,y):-1};
}
function update(g:Game, input:{stack:Direction[];fire:boolean}) {
  if(g.state!=='play')return;
  if(g.baseDead){if(g.baseBoom>0)g.baseBoom--;else g.state='over';return;}
  if(g.player)g.player.moving=false;
  for(const enemy of g.enemies)enemy.moving=false;
  if(g.clockT>0)g.clockT--;
  if(g.shovelT>0&&--g.shovelT===0){for(const i of g.shovelCells)g.terrain[i]=g.original[i]==='S'?'S':'B';g.shovelCells=[];}
  if(g.player?.shield)g.player.shield--;
  if(g.player?.shootCd)g.player.shootCd--;
  if(g.nextT>0){if(--g.nextT===0&&!g.player) {g.player=createTank(0,true,64,192,'up');g.player.shield=90;} }
  if(g.spawnT>0)g.spawnT--;
  else if(g.queue.length&&g.enemies.filter(e=>e.alive).length<4){spawnEnemy(g);g.spawnT=180;}
  const player=g.player;
  if(player?.alive&&g.nextT===0){
    const dir=input.stack.at(-1);
    if(dir) {const moved=moveTank(g,player,dir);if(!moved&&input.stack.length===1&&terrainAtTank(g,player))player.slide=14;else if(moved&&terrainAtTank(g,player))player.slide=14;}
    else if(player.slide>0){player.slide--;moveTank(g,player,player.dir,.8);}
    else if(terrainAtTank(g,player))player.slide=14;
    if(input.fire)fire(g,player);
  }
  for(const enemy of g.enemies)if(enemy.alive){if(enemy.born>0)enemy.born--;if(enemy.shootCd>0)enemy.shootCd--;enemyStep(g,enemy);}
  for(const power of g.powers)power.ttl--;
  g.powers=g.powers.filter(p=>p.ttl>0);
  if(player&&player.alive){const power=g.powers.find(p=>overlaps({x:player.x,y:player.y},{x:p.x,y:p.y,w:16,h:16}));if(power){applyPower(g,power.kind);g.powers=g.powers.filter(p=>p!==power);}}
  for(const shot of g.shots){
    const [dx,dy]=directionDelta[shot.dir];shot.x+=dx*shot.speed;shot.y+=dy*shot.speed;
    const front=cellsInShot(shot);if(front.index<0){shot.owner.shootCd=Math.max(shot.owner.shootCd,shot.player?0:12);shot.x=-20;continue;}
    const tile=g.terrain[front.index];
    if(tile==='B'||tile==='S'){
      g.events.push(tile==='B'?'brick':'metal');
      if(tile==='B'||(shot.player&&g.weapon>=3&&tile==='S')){
        const depth=shot.dir==='up'||shot.dir==='down'?2:1, breadth=shot.dir==='left'||shot.dir==='right'?2:1;
        for(let by=0;by<depth;by++)for(let bx=0;bx<breadth;bx++){let ix=front.index+(shot.dir==='left'||shot.dir==='right'?by*GRID:bx)+(shot.dir==='up'||shot.dir==='down'?bx*GRID:by);if(g.terrain[ix]==='B'||(g.terrain[ix]==='S'&&shot.player&&g.weapon>=3))g.terrain[ix]='.';}
      }
      shot.x=-20;continue;
    }
    if(!shot.player&&overlaps({x:shot.x,y:shot.y,w:4,h:4},{x:96,y:192,w:16,h:16})){g.baseDead=true;g.baseBoom=36;g.events.push('base');shot.x=-20;continue;}
    if(!shot.player&&player?.alive&&player.shield===0&&overlaps({x:shot.x,y:shot.y,w:4,h:4},{x:player.x,y:player.y})){destroyTank(g,player);shot.x=-20;continue;}
    if(shot.player){
      const target=g.enemies.find(e=>e.alive&&e.born===0&&overlaps({x:shot.x,y:shot.y,w:4,h:4},{x:e.x,y:e.y}));
      if(target){target.hp--;if(target.special){target.special=false;dropPower(g,target.x,target.y);}if(target.hp<=0)destroyTank(g,target);else g.events.push('impact');shot.x=-20;}
    }
  }
  for(let i=0;i<g.shots.length;i++)for(let j=i+1;j<g.shots.length;j++){const a=g.shots[i],b=g.shots[j];if(a.player!==b.player&&overlaps({x:a.x,y:a.y,w:4,h:4},{x:b.x,y:b.y,w:4,h:4})){a.x=-20;b.x=-20;g.events.push('metal');}}
  g.shots=g.shots.filter(s=>s.x>=0&&s.x<WORLD&&s.y>=0&&s.y<WORLD);
  for(const blast of g.blasts)blast.ttl--;g.blasts=g.blasts.filter(b=>b.ttl>0);
  if(g.lives<=0){g.state='over';return;}
  if(g.enemies.every(e=>!e.alive)&&g.queue.length===0){g.state=g.level===levels.length-1?'win':'next';g.nextT=150;g.events.push('stage');return;}
}

function rect(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}

const paintScale = 3;
const paintSize = WORLD * paintScale;
let paperTexture: HTMLCanvasElement | undefined;

function wash(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, light: string, shade: string) {
  const pigment = ctx.createLinearGradient(x, y, x + w, y + h);
  pigment.addColorStop(0, light);
  pigment.addColorStop(1, shade);
  ctx.fillStyle = pigment;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintPaper(ctx: CanvasRenderingContext2D) {
  if (!paperTexture) {
    const paper = document.createElement('canvas');
    paper.width = paper.height = 96;
    const surface = paper.getContext('2d');
    if (!surface) return;
    const pixels = surface.createImageData(paper.width, paper.height);
    let seed = 31;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const light = seed >>> 31;
      pixels.data.set(light ? [246, 229, 186, (seed >>> 24) & 15] : [39, 28, 39, (seed >>> 24) & 15], i);
    }
    surface.putImageData(pixels, 0, 0);
    paperTexture = paper;
  }
  const grain = ctx.createPattern(paperTexture, 'repeat');
  if (!grain) return;
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = grain;
  ctx.fillRect(0, 0, paintSize, paintSize);
  ctx.restore();
}

function drawCat(ctx:CanvasRenderingContext2D,t:Tank) {
  if(!t.alive)return;
  if(t.born>0){if(Math.floor(t.born/6)%2===0){rect(ctx,t.x,t.y,16,16,'#fff');rect(ctx,t.x+3,t.y+3,10,10,'#111');rect(ctx,t.x+5,t.y+5,6,6,'#f9df50');}return;}
  if(t.player&&t.shield>0&&Math.floor(t.shield/4)%2===0){ctx.strokeStyle='#dbedff';ctx.lineWidth=1;ctx.strokeRect(t.x-2,t.y-2,20,20);}
  ctx.save();ctx.translate(t.x+8,t.y+8);ctx.rotate(directionAngle[t.dir]);
  const stride=t.moving&&Math.floor(performance.now()/100)%2===0?1:0;
  // Curled tail behind the body.
  rect(ctx,3,3,3,2,'#a84a20');rect(ctx,5,1,2,3,'#c86a2e');rect(ctx,4,0,3,2,'#e18a43');
  // Paws and orange body with cream markings.
  wash(ctx,-5,-2,10,10,'#e5ac70','#9e583f');
  rect(ctx,-3,1,6,4,'#f1c98b');rect(ctx,-5,5+stride,3,3,'#d87532');rect(ctx,2,5-stride,3,3,'#d87532');
  rect(ctx,-5,7+stride,3,1,'#f4dfbb');rect(ctx,2,7-stride,3,1,'#f4dfbb');
  // Ears, head and a small readable face at the native 16px scale.
  rect(ctx,-6,-8,4,4,'#8e3b20');rect(ctx,2,-8,4,4,'#8e3b20');
  rect(ctx,-5,-8,3,3,'#e18a43');rect(ctx,3,-8,3,3,'#e18a43');
  wash(ctx,-6,-7,12,10,'#f5d29c','#c16c49');
  rect(ctx,-4,-5,2,2,'#f4d6a4');rect(ctx,2,-5,2,2,'#f4d6a4');
  rect(ctx,-3,-3,1,1,'#273026');rect(ctx,2,-3,1,1,'#273026');
  rect(ctx,-1,-1,3,2,'#f7e2be');rect(ctx,0,-1,1,1,'#53352a');
  rect(ctx,-4,1,8,1,'#368f4b');
  rect(ctx,-7,-1,2,1,'#fff0d7');rect(ctx,5,-1,2,1,'#fff0d7');
  ctx.restore();
}
function drawRat(ctx:CanvasRenderingContext2D,t:Tank) {
  if(!t.alive)return;
  if(t.born>0){if(Math.floor(t.born/6)%2===0){rect(ctx,t.x,t.y,16,16,'#fff');rect(ctx,t.x+3,t.y+3,10,10,'#111');rect(ctx,t.x+5,t.y+5,6,6,'#f9df50');}return;}
  ctx.save();ctx.translate(t.x+8,t.y+8);ctx.rotate(directionAngle[t.dir]);
  const armor=t.kind===3?(t.hp===4?['#1c552c','#46b849','#a1e273']:t.hp===3?['#555329','#d4c74a','#f7e780']:t.hp===2?['#454a4c','#a8b1b1','#e2e7df']:['#561c20','#d4413d','#ff9180']):null;
  const palettes=[['#574351','#a68d93','#e7ccc4','#c68692'],['#594b42','#b4a17c','#f1dbad','#c99093'],['#424c65','#8c9eb3','#dce0df','#c8879c']];
  const [outline,fur,light,ear]=armor?['#30352d',armor[1],armor[2],'#d4878a']:palettes[t.kind];
  const stride=t.moving&&Math.floor(performance.now()/90)%2===0?1:0;
  // Thin curling tail, hind paws and rounded mouse body.
  rect(ctx,4,3,2,3,'#ca8184');rect(ctx,5,5,3,2,'#ca8184');rect(ctx,7,5,2,2,'#e49a9c');
  wash(ctx,-5,0,10,8,fur,outline);rect(ctx,-4,5+stride,3,2,light);rect(ctx,2,5-stride,3,2,light);
  // Large ears make the silhouette read as a mouse from every direction.
  wash(ctx,-7,-8,5,5,ear,outline);wash(ctx,2,-8,5,5,ear,outline);
  wash(ctx,-6,-7,12,10,fur,outline);wash(ctx,-4,-5,4,4,light,fur);wash(ctx,1,-5,4,4,light,fur);
  rect(ctx,-3,-4,1,1,'#d6403d');rect(ctx,3,-4,1,1,'#d6403d');
  rect(ctx,-2,-1,4,2,light);rect(ctx,-1,-1,2,1,'#d8858b');
  rect(ctx,-7,-1,2,1,'#ece0ca');rect(ctx,5,-1,2,1,'#ece0ca');
  if(t.kind===3){rect(ctx,-5,-7,10,2,armor?.[0]??'#1c552c');rect(ctx,-3,-8,6,2,armor?.[2]??'#a1e273');}
  if(t.special&&Math.floor(performance.now()/120)%2===0){rect(ctx,-7,-8,14,2,'#f13532');rect(ctx,-7,6,14,2,'#f13532');}
  ctx.restore();
}
function draw(ctx:CanvasRenderingContext2D,g:Game) {
  ctx.setTransform(paintScale, 0, 0, paintScale, 0, 0);
  const ground = ctx.createRadialGradient(WORLD * .42, WORLD * .35, 4, WORLD * .5, WORLD * .5, WORLD * .7);
  ground.addColorStop(0, '#514c48');
  ground.addColorStop(.55, '#393d41');
  ground.addColorStop(1, '#242a3a');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, WORLD, WORLD);
  for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++){
    const tile=g.terrain[y*GRID+x],px=x*CELL,py=y*CELL;
    if(tile==='B'){rect(ctx,px,py,4,4,(x+y)%3===0?'#b87d61':'#a56e59');rect(ctx,px,py,4,1,'#d39d76');if(x%2===y%2)rect(ctx,px+3,py+1,1,3,'#705052');}
    else if(tile==='S'){rect(ctx,px,py,4,4,'#78848c');wash(ctx,px,py,4,4,'#e0dbbe','#929da5');}
    else if(tile==='W'){rect(ctx,px,py,4,4,'#436280');if((x+y)%3===0)wash(ctx,px,py+1,4,2,'#9cb9bc','#577b94');}
    else if(tile==='I'){rect(ctx,px,py,4,4,'#b7d2d0');rect(ctx,px+1,py+1,2,1,'#e8f5e9');}
  }
  const bx=96,by=192;
  if(g.baseDead){const s=5+(36-g.baseBoom)*.65;rect(ctx,bx+8-s/2,by+8-s/2,s,s,g.baseBoom%4<2?'#f0aa37':'#ffe8a1');}
  else {rect(ctx,bx+1,by+2,14,14,'#27352a');rect(ctx,bx+3,by+4,10,10,'#a5b487');rect(ctx,bx+5,by+6,6,6,'#222a22');rect(ctx,bx+6,by+7,4,4,'#e4d9a5');}
  for(const t of g.enemies)drawRat(ctx,t);
  if(g.player)drawCat(ctx,g.player);
  // Forest is drawn over tanks and bullets to camouflage them.
  for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++)if(g.terrain[y*GRID+x]==='F'){const px=x*CELL,py=y*CELL;rect(ctx,px,py,2,2,'#1e4c28');rect(ctx,px+2,py+1,2,3,'#32793a');rect(ctx,px,py,1,1,'#78a94c');}
  for(const s of g.shots){rect(ctx,s.x,s.y,4,4,s.player?'#f7edac':'#ef7055');rect(ctx,s.x+1,s.y+1,2,2,'#fff');}
  for(const p of g.powers){if(p.ttl>300||p.ttl%12<6){rect(ctx,p.x,p.y,16,16,'#20211e');rect(ctx,p.x+1,p.y+1,14,14,powerInfo[p.kind].color);ctx.fillStyle='#151612';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(powerInfo[p.kind].icon,p.x+8,p.y+8);}}
  for(const b of g.blasts){const size=b.size*(1-b.ttl/20);rect(ctx,b.x-size/2,b.y-size/2,size,size,b.ttl%4<2?'#ffe66c':'#f27830');}
  paintPaper(ctx);
}

const keyDirection:Record<string,Direction>={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
function formatScore(n:number){return String(n).padStart(6,'0');}

export function TankPreview() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (context) draw(context, makeLevel(0, { lives: 3, score: 0, weapon: 0 }));
  }, []);
  return <canvas ref={canvas} width={paintSize} height={paintSize} role="img" aria-label="Prévia da arena ilustrada de Meow City" />;
}

export function TankMiniGame({playSound, onExit}:{playSound:(effect:ArcadeEffect)=>void; onExit:()=>void}) {
  const canvasRef=useRef<HTMLCanvasElement>(null),gameRef=useRef<Game|null>(null);
  if(gameRef.current===null)gameRef.current=makeLevel(0,{lives:3,score:0,weapon:0});
  const input=useRef({stack:[] as Direction[],fire:false});
  const [phase,setPhase]=useState<Phase>('play');
  const [hud,setHud]=useState({level:1,lives:3,score:0,remaining:20,weapon:0});
  const phaseRef=useRef(phase);phaseRef.current=phase;
  const soundRef=useRef(playSound);soundRef.current=playSound;
  const syncHud=useCallback((g:Game)=>setHud({level:g.level+1,lives:g.lives,score:g.score,remaining:g.queue.length+g.enemies.filter(e=>e.alive).length,weapon:g.weapon}),[]);
  const start=useCallback(()=>{input.current={stack:[],fire:false};const g=makeLevel(0,{lives:3,score:0,weapon:0});gameRef.current=g;syncHud(g);soundRef.current('stage');setPhase('play');},[syncHud]);
  const togglePause=useCallback(()=>{const current=phaseRef.current;if(current==='play'){soundRef.current('pause');setPhase('paused');}else if(current==='paused'){soundRef.current('pause');setPhase('play');}},[]);
  const setDirection=(dir:Direction,pressed:boolean)=>{const stack=input.current.stack.filter(d=>d!==dir);if(pressed)stack.push(dir);input.current.stack=stack;};

  useEffect(()=>{
    const canvas=canvasRef.current,ctx=canvas?.getContext('2d');if(!ctx)return;
    if(phase!=='play'){if(gameRef.current)draw(ctx,gameRef.current);return;}
    let raf=0,last=0,acc=0,lastHud='';
    const frame=(now:number)=>{
      if(!last)last=now;acc+=Math.min(100,now-last);last=now;
      const g=gameRef.current;if(!g)return;
      while(acc>=1000/60){update(g,input.current);acc-=1000/60;}
      for(const effect of g.events.splice(0))soundRef.current(effect);
      draw(ctx,g);
      const key=`${g.level}|${g.lives}|${g.score}|${g.queue.length+g.enemies.filter(e=>e.alive).length}|${g.weapon}`;
      if(key!==lastHud){lastHud=key;syncHud(g);}
      if(g.state==='over'){setPhase('over');return;}
      if(g.state==='next'){setPhase('transition');return;}
      if(g.state==='win'){setPhase('win');return;}
      raf=requestAnimationFrame(frame);
    };
    raf=requestAnimationFrame(frame);
    return()=>cancelAnimationFrame(raf);
  },[phase,syncHud]);

  useEffect(()=>{
    if(phase!=='transition')return;
    const timer=window.setTimeout(()=>{const old=gameRef.current;if(!old)return;const g=makeLevel(old.level+1,{lives:old.lives,score:old.score,weapon:old.weapon});gameRef.current=g;syncHud(g);setPhase('play');},2500);
    return()=>window.clearTimeout(timer);
  },[phase,syncHud]);

  useEffect(()=>{
    const onDown=(e:KeyboardEvent)=>{
      const dir=keyDirection[e.key];
      if(dir){e.preventDefault();setDirection(dir,true);return;}
      if(e.code==='Space'||e.key==='j'||e.key==='J'){e.preventDefault();input.current.fire=true;return;}
      if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();return;}
      if(e.key==='Enter'&&(phaseRef.current==='menu'||phaseRef.current==='over'||phaseRef.current==='win'))start();
    };
    const onUp=(e:KeyboardEvent)=>{const dir=keyDirection[e.key];if(dir)setDirection(dir,false);if(e.code==='Space'||e.key==='j'||e.key==='J')input.current.fire=false;};
    const onBlur=()=>{input.current.stack=[];input.current.fire=false;};
    window.addEventListener('keydown',onDown);window.addEventListener('keyup',onUp);window.addEventListener('blur',onBlur);
    return()=>{window.removeEventListener('keydown',onDown);window.removeEventListener('keyup',onUp);window.removeEventListener('blur',onBlur);};
  },[start,togglePause]);

  const beginPointer=(action:Direction|'fire')=>(e:ReactPointerEvent<HTMLButtonElement>)=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);if(action==='fire')input.current.fire=true;else setDirection(action,true);};
  const endPointer=(action:Direction|'fire')=>(e:ReactPointerEvent<HTMLButtonElement>)=>{e.preventDefault();if(action==='fire')input.current.fire=false;else setDirection(action,false);};
  return <section className="minigame-page" aria-labelledby="minigame-title">
    <header className="minigame-heading"><div><p className="minigame-eyebrow">Missão 01 · Proteja a base</p><h1 id="minigame-title">Meow City</h1>
      <p>Defenda a águia, atravesse as linhas de ratos e conclua as duas fases.</p></div>
      <div className="minigame-actions">
        <button type="button" className="button button--outline" onClick={onExit}>← Voltar aos jogos</button>
        <button type="button" className="button button--primary" onClick={start}>Recomeçar</button>
      </div></header>
    <div className="battle-layout"><div className="battle-console">
      <div className="battle-hud"><span>FASE <b>{String(hud.level).padStart(2,'0')}</b></span><span>INIMIGOS <b>{String(hud.remaining).padStart(2,'0')}</b></span><span>VIDAS <b>{String(hud.lives).padStart(2,'0')}</b></span><strong>{formatScore(hud.score)}</strong></div>
      <div className="battle-board"><canvas ref={canvasRef} width={paintSize} height={paintSize} role="img" aria-label="Arena ilustrada de Meow City" />
        {phase!=='play'&&<div className="battle-result">
          <strong>{phase==='menu'?'MEOW CITY':phase==='paused'?'PAUSADO':phase==='transition'?`FASE ${hud.level+1}`:phase==='win'?'VITÓRIA':'FIM DE JOGO'}</strong>
          <span>{phase==='menu'?'Proteja a águia e impeça os ratos de invadir.':phase==='paused'?'Pressione P ou Esc para continuar.':phase==='transition'?'Prepare-se para a próxima fase.':phase==='win'?`Duas fases concluídas · ${formatScore(hud.score)} pontos`:'A base foi perdida ou suas vidas acabaram.'}</span>
          {(phase==='menu'||phase==='over'||phase==='win')&&<button className="button button--primary" onClick={start}>{phase==='menu'?'Iniciar missão':'Jogar novamente'} · Enter</button>}
        </div>}
      </div>
      <div className="battle-controls"><div className="battle-dpad" aria-label="Controles de movimento">
        {(['up','left','down','right'] as Direction[]).map(dir=><button type="button" key={dir} aria-label={`Mover ${dir==='up'?'para cima':dir==='down'?'para baixo':dir==='left'?'para a esquerda':'para a direita'}`} onPointerDown={beginPointer(dir)} onPointerUp={endPointer(dir)} onPointerCancel={endPointer(dir)}>{dir==='up'?'↑':dir==='down'?'↓':dir==='left'?'←':'→'}</button>)}
      </div><div className="battle-action-buttons"><button className="battle-fire" onPointerDown={beginPointer('fire')} onPointerUp={endPointer('fire')} onPointerCancel={endPointer('fire')}>FOGO</button>
        <button type="button" className="battle-pause" onClick={togglePause}>{phase==='paused'?'CONTINUAR':'PAUSAR'}</button></div></div>
    </div><aside className="battle-help"><span className="battle-help-icon">P1</span><h2>Unidades</h2>
      <div className="enemy-rack" aria-label={`${hud.remaining} ratos inimigos restantes`}>{Array.from({length:Math.min(20,hud.remaining)},(_,i)=><span className="enemy-rack-rat" key={i} aria-hidden="true"><i /></span>)}</div>
      <div className="battle-stats"><p><span>FASE</span><strong>{String(hud.level).padStart(2,'0')} / 02</strong></p><p><span>ARMAMENTO</span><strong>NÍVEL {hud.weapon}</strong></p><p><span>PONTOS</span><strong>{formatScore(hud.score)}</strong></p></div>
      <h2>Controles</h2><p>Setas ou <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> movem. <kbd>Espaço</kbd> ou <kbd>J</kbd> atiram. Use <kbd>P</kbd> para pausar.</p>
      <div className="battle-legend"><span><i className="legend-brick"/> Tijolo</span><span><i className="legend-steel"/> Aço</span><span><i className="legend-water"/> Água</span></div>
    </aside></div>
  </section>;
}
