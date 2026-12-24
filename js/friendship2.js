'use strict';
// 友情コンボ（追加分）。旧 friendship-ex.js / friendship-ex2.js / friendship-ex3.js を1つにまとめたファイル（v17）。
// これまでの友情コンボ（(1)〜(9)）。v35 からは新しい友情コンボは js/friendship3.js に追加する（(10) 以降もそちら）。基本の仕組みは friendship.js（spawnNewFriendship / updateNewFriendship / drawNewFriendship）。
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS、キャラへの割り当ては data.js の CHARACTERS / SECONDARIES。

// ===========================================================================
// (1) 旧 friendship-ex.js
// ===========================================================================
// 友情コンボ追加分：クロノスフィア / ブーメラン / スイープビーム / リボルバー
// friendship.js の仕組み（spawnNewFriendship / updateNewFriendship / drawNewFriendship / noteWallTouch）に連結する。
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS、キャラへの割り当ては data.js の CHARACTERS / SECONDARIES。
// friendship.js の後、controls.js の前に読み込む。
const EX_FRIENDSHIP_KINDS=['chronoSphere','boomerang','sweepBeam','revolver'];
NEW_COMBOS.push(...EX_FRIENDSHIP_KINDS);

// クロノスフィア：手番キャラが壁に触れるたび目盛+1（最大 CHRONO_MAX）。短針は1回につき30°（6回で半周）、長針は1回につき60°（6回で1周、最大2周）。
// 壁に触れた回数にかかわらず、停止後に短針・長針が12時から時計回りに回って薙ぎ払う。12回に達すると両針が12時で重なり、
// 全ての敵へ威力の CHRONO_FINALE_MULT 倍のダメージ。
const CHRONO_MAX=12,CHRONO_SHORT_STEP=Math.PI/6,CHRONO_LONG_STEP=Math.PI/3,CHRONO_NOTCH_TIME=.3,CHRONO_TICK=.08;
const CHRONO_HAND_WIDTH=44,CHRONO_SHORT_WIDTH=64,CHRONO_SHORT_REACH=.6,CHRONO_FINALE_MULT=2.5,CHRONO_FINALE_TIME=1.1,CHRONO_FACE_R=58;
const CHRONO_REACH=Math.hypot(FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);
// ブーメラン：往路は外へ膨らむ弧、復路は反対側の弧で戻る涙形の軌道（最大 BOOMERANG_MAX_REACH px、壁が近ければ手前で折り返す）。復路は BOOMERANG_BACK_MULT 倍。
// 発動キャラの位置へは進行方向（発射方向の逆）へ向かって直線的に戻り、止まらずそのまま真っ直ぐ（最低 BOOMERANG_EXIT_SPEED）突き進んで画面外へ抜ける（この間も復路扱いでヒット）。
const BOOMERANG_TIME=1.9,BOOMERANG_R=34,BOOMERANG_MAX_REACH=620,BOOMERANG_BACK_MULT=1.5,BOOMERANG_TICK=.12,BOOMERANG_LEG_HITS=2,BOOMERANG_EXIT_SPEED=620;
const BOOMERANG_SHAPE=[[-.91,-.81],[.14,.02],[-.91,.83],[-.79,1.01],[.86,.02],[-.79,-.99]];
// スイープビーム：予告のあと、縦ビーム（左右へ掃引）と横ビーム（上下へ掃引）を同時に放つ。
const SWEEP_WARN=.4,SWEEP_TIME=1,SWEEP_WIDTH=64,SWEEP_TICK=.1,SWEEP_TAIL=170,SWEEP_FADE=.35;
// リボルバー：REVOLVER_CHAMBERS 発ごとにリロード。リロードのたびにダメージ +REVOLVER_BONUS（加算）。
const REVOLVER_INTERVAL=.25,REVOLVER_CHAMBERS=6,REVOLVER_RELOAD=.7,REVOLVER_BONUS=.1,REVOLVER_SPEED=1500,REVOLVER_BULLET_R=10;

const exMoving=()=>state.phase==='moving'&&!state.unitStopped;
function exDirection(carrier){
  const d=Math.hypot(carrier.vx,carrier.vy)>.01?carrier:state.shotDirection||{vx:0,vy:-1};
  return Math.atan2(d.vy,d.vx);
}

// ---------------------------------------------------------------------------
// 発射
// ---------------------------------------------------------------------------
const exSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(!EX_FRIENDSHIP_KINDS.includes(f.kind))return exSpawnPrevious(owner,f,carrier,damage);
  const e={type:f.kind,side:'ally',owner,ownerId:owner.id,carrier,x:owner.x,y:owner.y,color:owner.color,damage,age:0};
  if(f.kind==='chronoSphere'){
    if(state.effects.some(x=>x.type==='chronoSphere'&&x.owner===owner&&x.phase==='count'))return true; // 同じキャラの文字盤は重複させない
    Object.assign(e,{phase:'count',count:0,view:0,pulse:0,max:CHRONO_MAX,t:0,dur:0,cx:owner.x,cy:owner.y,hits:{long:new Map(),short:new Map()},ft:0});
  }else if(f.kind==='boomerang'){
    const X=Math.max(1,f.count??2),a0=exDirection(carrier);
    e.boomers=Array.from({length:X},(_,i)=>{
      const a=a0+(X===1?0:(i/(X-1)-.5)*.7),dx=Math.cos(a),dy=Math.sin(a),end=rayEnd(owner.x,owner.y,dx,dy);
      const reach=clamp(Math.min(BOOMERANG_MAX_REACH,distance(owner,end)-BOOMERANG_R-10),120,BOOMERANG_MAX_REACH);
      return {dx,dy,nx:-dy,ny:dx,side:i%2?-1:1,reach,width:reach*.45,x:owner.x,y:owner.y,spin:Math.random()*TAU,trail:[],hits:[new Map(),new Map(),new Map()],out:false,vx:0,vy:0,exit:Math.max(BOOMERANG_EXIT_SPEED,reach/2*TAU/BOOMERANG_TIME)};
    });
  }else if(f.kind==='sweepBeam'){
    const left=owner.x<(FIELD.left+FIELD.right)/2,top=owner.y<(FIELD.top+FIELD.bottom)/2;
    Object.assign(e,{passes:[{axis:'v',from:left?FIELD.left:FIELD.right,to:left?FIELD.right:FIELD.left},{axis:'h',from:top?FIELD.top:FIELD.bottom,to:top?FIELD.bottom:FIELD.top}],t:-SWEEP_WARN,hits:{v:new Map(),h:new Map()},done:false,fade:0});
  }else if(f.kind==='revolver'){
    Object.assign(e,{aim:exDirection(carrier),shots:0,reloads:0,wait:.12,reload:0,flash:0,kick:0,bullets:[]});
  }
  queueEffect(e);tone(700,.14,'triangle',.03);return true;
};

// クロノスフィア：手番キャラが壁に触れるたびにカウント+1
const exWallPrevious=noteWallTouch;
noteWallTouch=function(unit){
  exWallPrevious(unit);
  for(const e of state.effects)if(e.type==='chronoSphere'&&e.phase==='count'&&e.count<e.max){
    e.count++;e.pulse=1;floatingText(unit.x,unit.y-34,'TICK '+e.count+'/'+e.max,e.color,12);ring(unit.x,unit.y,e.color,38,.25);tone(480+e.count*38,.06,'triangle',.02);
  }
};

// ---------------------------------------------------------------------------
// 更新
// ---------------------------------------------------------------------------
// 発動位置(cx,cy)から角度 a0→a1 へ回る針で敵を薙ぐ。敵ごとに hand 別の CHRONO_TICK 間隔で多段ヒット。
function chronoSweepHand(e,hand,a0,a1,width,reach){
  const n=Math.max(1,Math.ceil(Math.abs(a1-a0)/.03)),from={x:e.cx,y:e.cy};
  for(let i=1;i<=n;i++){
    const a=a0+(a1-a0)*i/n,to={x:e.cx+Math.cos(a)*reach,y:e.cy+Math.sin(a)*reach};
    for(const enemy of livingTargets()){
      if(enemyGap(enemy,from,to)>width/2)continue;
      const rec=e.hits[hand],last=rec.get(enemy.id),hit={from,to,radius:width/2};
      if(last!==undefined&&e.t-last<CHRONO_TICK){weakFollowUp(rec,enemy,e.damage,hit,{owner:e.owner});continue;} // 多段ヒットの間隔中でも、弱点に重なったら弱点ぶんを追加
      rec.set(enemy.id,e.t);
      damageEnemy(enemy,e.damage,true,{owner:e.owner,charge:.4,hit});weakFollowMark(rec,enemy,hit);
    }
  }
}
function chronoHandAngles(e,t){
  const u=e.dur>0?t/e.dur:1;
  return {long:-Math.PI/2+e.count*CHRONO_LONG_STEP*u,short:-Math.PI/2+e.count*CHRONO_SHORT_STEP*u};
}
function updateChronoSphere(e,dt){
  if(e.phase==='count'){
    e.pulse=Math.max(0,e.pulse-dt*3);e.view+=(e.count-e.view)*Math.min(1,dt*16);
    if(!(state.unitStopped||state.phase!=='moving'))return true;
    if(!e.count){showFriendshipActivation(e.owner.x,e.owner.y,e.color,FRIENDSHIP_KINDS.chronoSphere.label);return false;}
    e.phase='attack';e.cx=e.owner.x;e.cy=e.owner.y;e.t=0;e.dur=e.count*CHRONO_NOTCH_TIME;e.hits={long:new Map(),short:new Map()};
    ring(e.cx,e.cy,e.color,90,.5);tone(300,.2,'sawtooth',.03,0,520);
    return true;
  }
  if(e.phase==='attack'){
    const prev=e.t;e.t=Math.min(e.dur,e.t+dt);
    const a=chronoHandAngles(e,prev),b=chronoHandAngles(e,e.t);
    chronoSweepHand(e,'long',a.long,b.long,CHRONO_HAND_WIDTH,CHRONO_REACH);
    chronoSweepHand(e,'short',a.short,b.short,CHRONO_SHORT_WIDTH,CHRONO_REACH*CHRONO_SHORT_REACH);
    if(e.t>=e.dur){
      e.ft=0;
      if(e.count>=e.max){ // 12回：両針が12時で重なり、時を告げる。全ての敵へ大ダメージ
        e.phase='finale';
        for(const enemy of livingTargets()){damageEnemy(enemy,e.damage*CHRONO_FINALE_MULT,true,{owner:e.owner,charge:.6,hit:{x:enemy.x,y:enemy.y,radius:enemy.r+600}}); /* 必ず弱点にヒット */ ring(enemy.x,enemy.y,e.color,enemy.r+60,.5);}
        floatingText(e.cx,e.cy-CHRONO_FACE_R-22,'12:00',e.color,26);state.shake=Math.max(state.shake||0,6);
        tone(880,.7,'sine',.05,0,880);tone(660,.9,'sine',.04,.12,660);
      }else e.phase='fade';
    }
    return true;
  }
  e.ft+=dt;
  return e.ft<(e.phase==='finale'?CHRONO_FINALE_TIME:.3);
}

function boomerangPoint(e,b,phi){
  // 涙形：発射方向へ膨らみながら進み（phi=πで最遠点）、発動キャラへは発射方向の逆向きに真っ直ぐ向かって戻る（phi=2πで速度の向きが -軸）。
  const sh=Math.sin(phi/2),along=b.reach*sh,lat=b.width*b.side*Math.sin(phi)*sh;
  return {x:clamp(e.x+b.dx*along+b.nx*lat,FIELD.left+12,FIELD.right-12),y:clamp(e.y+b.dy*along+b.ny*lat,FIELD.top+12,FIELD.bottom-12)};
}
function updateBoomerang(e,dt){
  const t=clamp(e.age/BOOMERANG_TIME,0,1),phi=t*TAU;let active=false;
  for(const b of e.boomers){
    const prev={x:b.x,y:b.y};let leg;
    if(t<1){const p=boomerangPoint(e,b,phi);b.x=p.x;b.y=p.y;leg=phi<Math.PI?0:1;}
    else{ // 発動キャラの位置へ戻っても止まらず、戻ってきた向きのまま突き進む
      if(!b.out){b.out=true;b.vx=-b.dx*b.exit;b.vy=-b.dy*b.exit;}
      b.x+=b.vx*dt;b.y+=b.vy*dt;leg=2;
    }
    b.spin+=dt*20;
    b.trail.push({x:b.x,y:b.y});if(b.trail.length>14)b.trail.shift();
    if(!b.out||(b.x>FIELD.left-60&&b.x<FIELD.right+60&&b.y>FIELD.top-60&&b.y<FIELD.bottom+60))active=true;
    for(const enemy of livingTargets()){
      if(enemyGap(enemy,prev,b)>BOOMERANG_R)continue;
      const hits=b.hits[leg],rec=hits.get(enemy.id)||{n:0,last:-1},hit={from:prev,to:{x:b.x,y:b.y},radius:BOOMERANG_R},dmg=e.damage*(leg?BOOMERANG_BACK_MULT:1);
      if(rec.n>=BOOMERANG_LEG_HITS||(rec.n>0&&e.age-rec.last<BOOMERANG_TICK)){weakFollowUp(hits,enemy,dmg,hit,{owner:e.owner});continue;} // 多段ヒットの間隔中でも、弱点に重なったら弱点ぶんを追加
      rec.n++;rec.last=e.age;hits.set(enemy.id,rec);
      damageEnemy(enemy,dmg,true,{owner:e.owner,charge:.4,hit});weakFollowMark(hits,enemy,hit);
    }
  }
  return active&&e.age<BOOMERANG_TIME+4;
}

function sweepBeamLine(p,u){
  const pos=p.from+(p.to-p.from)*u;
  return p.axis==='v'?{pos,a:{x:pos,y:FIELD.top},b:{x:pos,y:FIELD.bottom}}:{pos,a:{x:FIELD.left,y:pos},b:{x:FIELD.right,y:pos}};
}
function updateSweepBeam(e,dt){
  if(e.done){e.fade+=dt;return e.fade<SWEEP_FADE;}
  e.t+=dt;
  if(e.t<0)return true;
  const u=clamp(e.t/SWEEP_TIME,0,1);
  for(const p of e.passes){ // 縦ビーム・横ビームを同時に掃引
    const line=sweepBeamLine(p,u);
    for(const enemy of livingTargets()){
      if(enemyGap(enemy,line.a,line.b)>SWEEP_WIDTH/2)continue;
      const rec=e.hits[p.axis],last=rec.get(enemy.id),hit={from:line.a,to:line.b,radius:SWEEP_WIDTH/2};
      if(last!==undefined&&e.t-last<SWEEP_TICK){weakFollowUp(rec,enemy,e.damage,hit,{owner:e.owner});continue;} // 多段ヒットの間隔中でも、弱点に重なったら弱点ぶんを追加
      rec.set(enemy.id,e.t);
      damageEnemy(enemy,e.damage,true,{owner:e.owner,charge:.4,hit});weakFollowMark(rec,enemy,hit);
    }
  }
  if(e.t>=SWEEP_TIME){e.done=true;e.fade=0;tone(260,.15,'sawtooth',.03,0,160);}
  return true;
}

function updateRevolver(e,dt){
  const o=e.owner,moving=exMoving();
  e.flash=Math.max(0,e.flash-dt);e.kick=Math.max(0,e.kick-dt*6);
  if(moving){
    e.aim=distance(o,e.carrier)>.01?Math.atan2(e.carrier.y-o.y,e.carrier.x-o.x):Math.atan2(e.carrier.vy||-1,e.carrier.vx||0);
    if(e.reload>0){
      e.reload-=dt;if(e.reload<=0){e.reload=0;e.wait=.06;}
    }else{
      e.wait-=dt;
      while(e.wait<=0&&e.reload<=0){
        const dx=Math.cos(e.aim),dy=Math.sin(e.aim),muzzle=o.r+54;
        e.bullets.push({x:o.x+dx*muzzle,y:o.y+dy*muzzle,dx,dy,mult:1+e.reloads*REVOLVER_BONUS,contacts:new Set()});
        e.flash=.07;e.kick=1;e.shots++;e.wait+=REVOLVER_INTERVAL;tone(900,.05,'square',.02,0,260);
        if(e.shots>=REVOLVER_CHAMBERS){ // 6発撃ったら一回転してリロード
          e.shots=0;e.reloads++;e.reload=REVOLVER_RELOAD;
          floatingText(o.x,o.y-o.r-34,'RELOAD  +'+Math.round(e.reloads*REVOLVER_BONUS*100)+'%',e.color,13);ring(o.x,o.y,e.color,52,.4);tone(420,.18,'triangle',.03,0,700);
        }
      }
    }
  }
  const keep=[];
  for(const b of e.bullets){
    const from={x:b.x,y:b.y};b.x+=b.dx*REVOLVER_SPEED*dt;b.y+=b.dy*REVOLVER_SPEED*dt;
    for(const enemy of livingTargets()){
      if(enemyGap(enemy,from,b)>REVOLVER_BULLET_R)continue;
      const hit={from,to:{x:b.x,y:b.y},radius:REVOLVER_BULLET_R};
      if(b.contacts.has(enemy.id)){weakFollowUp(b.contacts,enemy,e.damage*b.mult,hit,{owner:o});continue;} // 貫通中に弱点に重なったら弱点ぶんを追加
      b.contacts.add(enemy.id);
      damageEnemy(enemy,e.damage*b.mult,true,{owner:o,charge:.3,hit});weakFollowMark(b.contacts,enemy,hit);
    }
    if(b.x>FIELD.left-40&&b.x<FIELD.right+40&&b.y>FIELD.top-40&&b.y<FIELD.bottom+40)keep.push(b);
  }
  e.bullets=keep;
  return moving||e.bullets.length>0;
}

const exUpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!EX_FRIENDSHIP_KINDS.includes(e.type))return exUpdatePrevious(e,dt);
  if(e.type==='chronoSphere')return updateChronoSphere(e,dt);
  if(e.type==='boomerang')return updateBoomerang(e,dt);
  if(e.type==='sweepBeam')return updateSweepBeam(e,dt);
  return updateRevolver(e,dt);
};

// ---------------------------------------------------------------------------
// 描画
// ---------------------------------------------------------------------------
// 文字盤：文字盤・60分割の目盛・12/3/6/9の数字・先細りの短針と長針・中心の留め具。pulse>0 で外周に波紋（壁に触れた瞬間）。
function drawChronoHandShape(color,len,w,tail,angle){
  ctx.save();ctx.rotate(angle);ctx.fillStyle=color;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.2;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(-tail,-w*.55);ctx.lineTo(len*.18,-w);ctx.lineTo(len,0);ctx.lineTo(len*.18,w);ctx.lineTo(-tail,w*.55);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.restore();
}
function drawChronoClock(e,cx,cy,r,hourA,minA,alpha,pulse){
  ctx.save();ctx.translate(cx,cy);ctx.globalAlpha=alpha;
  if(pulse>0){ctx.globalAlpha=alpha*pulse;ctx.strokeStyle=e.color;ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,r+4+(1-pulse)*16,0,TAU);ctx.stroke();ctx.globalAlpha=alpha;}
  ctx.shadowColor=e.color;ctx.shadowBlur=12;ctx.fillStyle='rgba(255,255,255,.82)';ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle=e.color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
  ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,r-5,0,TAU);ctx.stroke();
  ctx.lineCap='round';
  for(let i=0;i<60;i++){
    const a=-Math.PI/2+i*TAU/60,hour=i%5===0,r0=r-(hour?13:8),r1=r-6;
    ctx.strokeStyle=hour?e.color:'#9a9aa8';ctx.lineWidth=hour?2.6:1;
    ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.stroke();
  }
  ctx.fillStyle=e.color;ctx.font='bold '+Math.round(r*.24)+'px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [t,x,y] of [['12',0,-1],['3',1,0],['6',0,1],['9',-1,0]])ctx.fillText(t,x*r*.6,y*r*.6);
  ctx.textBaseline='alphabetic';
  drawChronoHandShape(e.color,r*.58,r*.085,r*.14,hourA);   // 短針
  drawChronoHandShape('#3b3f55',r*.84,r*.05,r*.2,minA);    // 長針
  ctx.fillStyle='#fff';ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*.09,0,TAU);ctx.fill();ctx.stroke();
  ctx.restore();
}
// 針の延長線（攻撃判定の見た目）：太い光の帯＋芯。
function drawChronoHand(e,angle,length,width,core){
  ctx.save();ctx.lineCap='round';ctx.strokeStyle=e.color;
  const x=e.cx+Math.cos(angle)*length,y=e.cy+Math.sin(angle)*length;
  ctx.globalAlpha=.28;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(e.cx,e.cy);ctx.lineTo(x,y);ctx.stroke();
  ctx.globalAlpha=1;ctx.shadowColor=e.color;ctx.shadowBlur=14;ctx.lineWidth=core;ctx.beginPath();ctx.moveTo(e.cx,e.cy);ctx.lineTo(x,y);ctx.stroke();ctx.shadowBlur=0;
  ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(2,core*.32);ctx.beginPath();ctx.moveTo(e.cx,e.cy);ctx.lineTo(x,y);ctx.stroke();
  ctx.restore();
}
function drawChronoFan(e,angle,reach,span,alpha){
  ctx.save();ctx.fillStyle=e.color;ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(e.cx,e.cy);ctx.arc(e.cx,e.cy,reach,angle-span,angle);ctx.closePath();ctx.fill();ctx.restore();
}
function drawChronoSphere(e){
  ctx.save();
  if(e.phase==='count'){
    const o=e.owner,r=o.r*2.4;
    e.cx=o.x;e.cy=o.y;
    drawChronoClock(e,o.x,o.y,r,-Math.PI/2+e.view*CHRONO_SHORT_STEP,-Math.PI/2+e.view*CHRONO_LONG_STEP,1,e.pulse);
    ctx.fillStyle=e.color;ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText(e.count+'/'+e.max,o.x,o.y-r-12);
  }else if(e.phase==='attack'){
    const ang=chronoHandAngles(e,e.t);
    drawChronoFan(e,ang.long,CHRONO_REACH,.9,.13);
    drawChronoFan(e,ang.short,CHRONO_REACH*CHRONO_SHORT_REACH,.5,.12);
    drawChronoHand(e,ang.long,CHRONO_REACH,CHRONO_HAND_WIDTH,8);
    drawChronoHand(e,ang.short,CHRONO_REACH*CHRONO_SHORT_REACH,CHRONO_SHORT_WIDTH*.6,12);
    drawChronoClock(e,e.cx,e.cy,CHRONO_FACE_R,ang.short,ang.long,1,0);
  }else if(e.phase==='finale'){ // 12時：時報のように波紋と光条が広がる
    const p=clamp(e.ft/CHRONO_FINALE_TIME,0,1),mx=(FIELD.left+FIELD.right)/2,my=(FIELD.top+FIELD.bottom)/2;
    ctx.globalAlpha=.55*Math.pow(1-p,2);ctx.fillStyle='#fff';ctx.fillRect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);
    ctx.save();ctx.translate(e.cx,e.cy);ctx.strokeStyle=e.color;ctx.lineCap='round';
    for(let i=0;i<12;i++){const a=-Math.PI/2+i*CHRONO_SHORT_STEP,r0=CHRONO_FACE_R+12+p*60,r1=r0+40+p*320;ctx.globalAlpha=(1-p)*(i%3===0?1:.6);ctx.lineWidth=(i%3===0?7:3)*(1-p)+1;ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.stroke();}
    for(let i=0;i<3;i++){const q=clamp(p*1.3-i*.16,0,1);if(q<=0||q>=1)continue;ctx.globalAlpha=1-q;ctx.lineWidth=6*(1-q)+1;ctx.beginPath();ctx.arc(0,0,CHRONO_FACE_R+q*420,0,TAU);ctx.stroke();}
    ctx.restore();
    ctx.globalAlpha=.45*(1-p);ctx.fillStyle=e.color;ctx.font='bold 84px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('XII',mx,my);ctx.textBaseline='alphabetic';
    drawChronoClock(e,e.cx,e.cy,CHRONO_FACE_R+p*18,-Math.PI/2,-Math.PI/2,1-p*.7,0);
  }else{
    drawChronoClock(e,e.cx,e.cy,CHRONO_FACE_R,chronoHandAngles(e,e.dur).short,chronoHandAngles(e,e.dur).long,1-clamp(e.ft/.3,0,1),0);
  }
  ctx.restore();
}

function drawBoomerang(e){
  ctx.save();ctx.lineCap='round';
  for(const b of e.boomers){
    ctx.strokeStyle=e.color;
    b.trail.forEach((p,i)=>{if(!i)return;const k=i/b.trail.length,q=b.trail[i-1];ctx.globalAlpha=.06+.24*k;ctx.lineWidth=BOOMERANG_R*(.45+.7*k);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(p.x,p.y);ctx.stroke();});
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.spin);ctx.globalAlpha=1;ctx.shadowColor=e.color;ctx.shadowBlur=14;
    ctx.fillStyle=e.color;ctx.strokeStyle='#fff';ctx.lineWidth=2.5;ctx.lineJoin='round';
    ctx.beginPath();BOOMERANG_SHAPE.forEach(([x,y],i)=>{if(i)ctx.lineTo(x*BOOMERANG_R*1.1,y*BOOMERANG_R*1.1);else ctx.moveTo(x*BOOMERANG_R*1.1,y*BOOMERANG_R*1.1);});ctx.closePath();ctx.fill();ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawSweepStrip(e,p,pos,alpha){
  const W=SWEEP_WIDTH,v=p.axis==='v',sign=Math.sign(p.to-p.from)||1;
  const fieldW=FIELD.right-FIELD.left,fieldH=FIELD.bottom-FIELD.top;
  const strip=(from,size,grad)=>{ctx.fillStyle=grad;if(v)ctx.fillRect(from,FIELD.top,size,fieldH);else ctx.fillRect(FIELD.left,from,fieldW,size);};
  const lg=(a,b)=>v?ctx.createLinearGradient(a,0,b,0):ctx.createLinearGradient(0,a,0,b);
  ctx.save();ctx.globalAlpha=alpha;
  // 尾
  const tailFrom=pos-sign*SWEEP_TAIL,g0=lg(tailFrom,pos);g0.addColorStop(0,e.color+'00');g0.addColorStop(1,e.color+'66');
  strip(Math.min(tailFrom,pos),SWEEP_TAIL,g0);
  // 本体
  const g=lg(pos-W/2,pos+W/2);g.addColorStop(0,e.color+'00');g.addColorStop(.28,e.color+'cc');g.addColorStop(.5,'#ffffff');g.addColorStop(.72,e.color+'cc');g.addColorStop(1,e.color+'00');
  ctx.shadowColor=e.color;ctx.shadowBlur=18;strip(pos-W/2,W,g);
  ctx.restore();
}
function drawSweepWarn(e,p,k){
  const v=p.axis==='v',w=SWEEP_WIDTH/2,edge=p.from;
  ctx.save();ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.globalAlpha=.3+.2*Math.sin(e.age*30)+.15;
  for(const s of [-1,1]){ctx.beginPath();if(v){ctx.moveTo(edge+s*w,FIELD.top);ctx.lineTo(edge+s*w,FIELD.top+(FIELD.bottom-FIELD.top)*k);}else{ctx.moveTo(FIELD.left,edge+s*w);ctx.lineTo(FIELD.left+(FIELD.right-FIELD.left)*k,edge+s*w);}ctx.stroke();}
  ctx.setLineDash([]);ctx.globalAlpha=.12;ctx.fillStyle=e.color;
  if(v)ctx.fillRect(edge-w,FIELD.top,w*2,(FIELD.bottom-FIELD.top)*k);else ctx.fillRect(FIELD.left,edge-w,(FIELD.right-FIELD.left)*k,w*2);
  ctx.restore();
}
function drawSweepBeam(e){
  ctx.save();
  if(e.done){const a=1-clamp(e.fade/SWEEP_FADE,0,1);for(const p of e.passes)drawSweepStrip(e,p,sweepBeamLine(p,1).pos,a);}
  else if(e.t<0){const k=clamp(1+e.t/SWEEP_WARN,0,1);for(const p of e.passes)drawSweepWarn(e,p,k);}
  else{const u=clamp(e.t/SWEEP_TIME,0,1);for(const p of e.passes)drawSweepStrip(e,p,sweepBeamLine(p,u).pos,1);}
  ctx.restore();
}

function drawRevolver(e){
  const o=e.owner,a=e.aim??-Math.PI/2;
  ctx.save();ctx.lineCap='round';
  for(const b of e.bullets){
    ctx.strokeStyle=e.color;ctx.globalAlpha=.4;ctx.lineWidth=REVOLVER_BULLET_R*.9;ctx.beginPath();ctx.moveTo(b.x-b.dx*34,b.y-b.dy*34);ctx.lineTo(b.x,b.y);ctx.stroke();
    ctx.globalAlpha=1;ctx.strokeStyle='#fff';ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(b.x-b.dx*20,b.y-b.dy*20);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
  // 銃本体（発動キャラの外側に、銃口を手番キャラへ向けて表示）
  ctx.save();ctx.translate(o.x,o.y);ctx.rotate(a);
  const off=o.r+16-e.kick*7;
  ctx.globalAlpha=1;ctx.fillStyle='#4a4f5a';ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.lineJoin='round';
  ctx.beginPath();ctx.rect(off+8,-4.5,34,9);ctx.fill();ctx.stroke();                         // 銃身
  ctx.beginPath();ctx.moveTo(off-10,5);ctx.lineTo(off-2,5);ctx.lineTo(off-8,24);ctx.lineTo(off-18,22);ctx.closePath();ctx.fill();ctx.stroke(); // グリップ
  ctx.save();ctx.translate(off,0);
  const spin=e.reload>0?(1-e.reload/REVOLVER_RELOAD)*TAU:e.shots*TAU/REVOLVER_CHAMBERS;
  const loaded=e.reload>0?Math.floor((1-e.reload/REVOLVER_RELOAD)*REVOLVER_CHAMBERS):REVOLVER_CHAMBERS-e.shots; // 装填済みの弾室数（撃ち終えた空の弾室は白）
  ctx.rotate(spin);ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(0,0,15,0,TAU);ctx.fill();ctx.stroke();                    // シリンダー
  for(let k=0;k<REVOLVER_CHAMBERS;k++){const t=k*TAU/REVOLVER_CHAMBERS;ctx.fillStyle=k<loaded?'#d9a441':'#ffffff';ctx.beginPath();ctx.arc(Math.cos(t)*8.5,Math.sin(t)*8.5,3.2,0,TAU);ctx.fill();}
  ctx.restore();
  if(e.flash>0){ctx.globalAlpha=e.flash/.07;ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(off+46,0,3+8*e.flash/.07,0,TAU);ctx.fill();}
  ctx.restore();
  if(e.reload>0||e.reloads>0){
    ctx.fillStyle=e.color;ctx.globalAlpha=.95;ctx.font='bold 11px Arial';ctx.textAlign='center';
    ctx.fillText((e.reload>0?'RELOAD ':'')+'ATK +'+Math.round(e.reloads*REVOLVER_BONUS*100)+'%',o.x,o.y-o.r-18);
  }
  ctx.restore();
}

const exDrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!EX_FRIENDSHIP_KINDS.includes(e.type))return exDrawPrevious(e);
  if(e.type==='chronoSphere')drawChronoSphere(e);
  else if(e.type==='boomerang')drawBoomerang(e);
  else if(e.type==='sweepBeam')drawSweepBeam(e);
  else drawRevolver(e);
};

// ===========================================================================
// (2) 旧 friendship-ex2.js
// ===========================================================================
// 友情コンボ追加分(2)：マルチロックミサイル / レールガン / ビームサーベル / 衛星砲（機械・兵器系）
// friendship.js の仕組み（spawnNewFriendship / updateNewFriendship / drawNewFriendship）に連結する。
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS、キャラへの割り当ては data.js の CHARACTERS / SECONDARIES。
// マルチロックのロックは simulation.js の onEnemyTouch から multiLockTouch() を呼んで数える。
// （このファイル内の(1)の後）
const EX2_FRIENDSHIP_KINDS=['multiLock','railgun','beamSaber','satelliteCannon'];
NEW_COMBOS.push(...EX2_FRIENDSHIP_KINDS);

// マルチロックミサイル：手番キャラが敵に触れるたびロック（全体 MLM_MAX_LOCKS 回・1体 MLM_PER_ENEMY 回まで）。停止後、1ロックにつき MLM_PER_LOCK 発のミサイルを一斉発射。
// 同じ敵に MLM_PER_ENEMY 回ロックした「フルロック」は MLM_FULL_MULT 倍（直撃・爆発の両方）。奇数番目のミサイルは弱点（あれば）を狙う。
// 命中すると半径 MLM_BLAST_R の小爆発を起こし、直撃とは別に威力の MLM_BLAST_MULT 倍を範囲内の全ての敵（直撃した敵も含む）へ与える。
const MLM_MAX_LOCKS=8,MLM_PER_ENEMY=4,MLM_PER_LOCK=4,MLM_INTERVAL=.05,MLM_FULL_MULT=1.2,MLM_HIT_R=6,MLM_BLAST_R=42,MLM_BLAST_MULT=.5,MLM_BLAST_LIFE=.4,MLM_LIFE=2.6;
// レールガン：友情発動から手番キャラが止まるまでチャージ（最大 RAIL_MAX_CHARGE 秒）。威力は1倍→RAIL_MAX_MULT倍。停止後 RAIL_AIM 秒の予告のあと、HPが最も高い敵へ貫通弾。
// 通過後の電磁残光 RAIL_RESIDUE 秒は RAIL_TICK 秒ごとに威力の RAIL_TICK_MULT 倍。ダメージを与えた敵には感電（RAIL_SHOCK_TURNS ターン）を付与する（v39：50%の抽選を撤廃し100%に。v25：100%から変更。抽選は1回の発動につき敵1体ごとに1回）。
const RAIL_MAX_CHARGE=3,RAIL_MAX_MULT=3,RAIL_AIM=.5,RAIL_RESIDUE=1,RAIL_TICK=.2,RAIL_TICK_MULT=.25,RAIL_SHOCK_TURNS=3;
// ビームサーベル：専用の戦闘ボットが敵の間を飛び移り、突き抜けながら斬る。斬るたびに貫通する衝撃波（斬撃と同じ威力＝SABER_WAVE_MULT 倍）が飛ぶ。
// 通常の斬り（回数-1回）のあと、最もHPの高い敵（弱点があれば弱点）を中心に×字の大斬り（SABER_FINAL_MULT倍×2本）。
// SABER_TEMPO：全体の速さ。1 が旧速度で、大きいほど遅い（展開・移動・斬り・衝撃波・格納がまとめて遅くなる）。
const SABER_TEMPO=1.3;
const SABER_DRAW=.3*SABER_TEMPO,SABER_SPEED=2600/SABER_TEMPO,SABER_PASS=.14*SABER_TEMPO,SABER_FINAL_MULT=1.6,SABER_WAVE_MULT=1,SABER_WAVE_SPEED=1100/SABER_TEMPO,SABER_WAVE_R=22,SABER_CUT_LIFE=.45,SABER_RETURN=.35*SABER_TEMPO,SABER_BOT_SCALE=1.4;
// 衛星砲：手番キャラの停止位置を中心に半径 SAT_RADIUS の照準円を出し、SAT_AIM 秒後に衛星から光柱を撃ち下ろす。着弾で威力そのまま、その後 SAT_TICK 秒ごとに威力の SAT_TICK_MULT 倍×8回（v19 調整：照射中も data.js の威力そのまま＝1倍、弱点も判定）。
const SAT_RADIUS=170,SAT_AIM=1,SAT_FIRE=.9,SAT_TICK=.1,SAT_TICK_MULT=1,SAT_FADE=.4,SAT_TICKS=8;

const ex2Moving=()=>state.phase==='moving'&&!state.unitStopped;
const ex2Dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function ex2Direction(carrier){
  const d=Math.hypot(carrier.vx,carrier.vy)>.01?carrier:state.shotDirection||{vx:0,vy:-1};
  return Math.atan2(d.vy,d.vx);
}
const ex2Inside=(p,m=40)=>p.x>FIELD.left-m&&p.x<FIELD.right+m&&p.y>FIELD.top-m&&p.y<FIELD.bottom+m;

// ---------------------------------------------------------------------------
// 発射
// ---------------------------------------------------------------------------
const ex2SpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(!EX2_FRIENDSHIP_KINDS.includes(f.kind))return ex2SpawnPrevious(owner,f,carrier,damage);
  const e={type:f.kind,side:'ally',owner,ownerId:owner.id,carrier,x:owner.x,y:owner.y,color:owner.color,damage,age:0};
  const dup=phase=>state.effects.some(x=>x.type===f.kind&&x.owner===owner&&x.phase===phase);
  if(f.kind==='multiLock'){
    if(dup('lock'))return true; // 同じキャラのロックは重複させない
    Object.assign(e,{phase:'lock',locks:[],total:0,seq:0,queue:[],missiles:[],blasts:[],wait:0,flash:0});
  }else if(f.kind==='railgun'){
    if(dup('charge'))return true;
    Object.assign(e,{phase:'charge',charge:0,mult:1,stage:0,t:0,tick:0,dir:null,target:null,line:null,width:16});
  }else if(f.kind==='beamSaber'){
    Object.assign(e,{phase:'draw',t:0,total:Math.max(1,f.count??5),passIndex:0,slashed:new Set(),pass:null,cuts:[],waves:[],finalTarget:null,finalP:null,finalAng:0,retFrom:null,
      bot:{x:owner.x,y:owner.y,ang:ex2Direction(carrier),scale:0,trail:[]}});
  }else if(f.kind==='satelliteCannon'){
    Object.assign(e,{phase:'link',sx:FIELD.left+60+Math.random()*(FIELD.right-FIELD.left-120),sy:FIELD.top+16,rx:carrier.x,ry:carrier.y,cx:0,cy:0,t:0,tickT:0,ticks:0});
  }
  queueEffect(e);tone(640,.14,'triangle',.03);return true;
};

// マルチロックミサイル：手番キャラが敵に触れるたびにロックを数える（simulation.js の onEnemyTouch から呼ばれる）
function multiLockTouch(unit,enemy){
  if(!targetable(enemy))return;
  for(const e of state.effects){
    if(e.type!=='multiLock'||e.phase!=='lock'||e.carrier!==unit||e.total>=MLM_MAX_LOCKS)continue;
    let rec=e.locks.find(l=>l.enemy===enemy);
    if(!rec){rec={enemy,count:0,order:e.seq++,pulse:0};e.locks.push(rec);}
    if(rec.count>=MLM_PER_ENEMY)continue;
    rec.count++;e.total++;rec.pulse=1;
    floatingText(enemy.x,enemy.y-enemy.r-26,rec.count>=MLM_PER_ENEMY?'FULL LOCK':'LOCK '+rec.count,e.color,13);
    ring(enemy.x,enemy.y,e.color,enemy.r+18,.3);tone(760+e.total*50,.06,'square',.02);
  }
}

// ---------------------------------------------------------------------------
// 更新：マルチロックミサイル
// ---------------------------------------------------------------------------
function mlmAimPoint(m){
  if(m.aimWeak){const w=weakPositions(m.target);if(w&&w.length)return w[0];}
  return m.target;
}
function mlmRetarget(m){
  let best=null,bd=Infinity;
  for(const en of livingTargets()){const d=ex2Dist(en,m);if(d<bd){bd=d;best=en;}}
  m.target=best;m.aimWeak=false;return best;
}
function mlmLaunch(e,q){
  const o=e.owner,t=q.target,base=Math.atan2(t.y-o.y,t.x-o.x),side=Math.random()<.5?-1:1,ang=base+side*(1+Math.random()*.9);
  e.missiles.push({x:o.x+Math.cos(ang)*(o.r+6),y:o.y+Math.sin(ang)*(o.r+6),ang,speed:330,age:0,target:t,full:q.full,aimWeak:q.aimWeak,trail:[]});
  e.flash=.08;tone(900+Math.random()*200,.05,'square',.015,0,300);
}
function mlmExplode(e,m,hit,from){
  const pt={x:m.x,y:m.y};
  if(hit&&m.target&&m.target.alive){
    // 弱点を狙ったミサイルは、命中の判定を弱点へ向ける（弱点が敵の反対側にあっても弱点に当たる）
    const w=m.aimWeak?weakPositions(m.target):null;
    const power=e.damage*(m.full?MLM_FULL_MULT:1);
    damageEnemy(m.target,power,true,{owner:e.owner,charge:.2,hit:{from:from||pt,to:w&&w.length?{x:w[0].x,y:w[0].y}:pt,radius:MLM_HIT_R}});
    // 小爆発：直撃とは別のダメージ。範囲内の全ての敵（直撃した敵も含む。直撃で倒れた場合を除く）へ。爆発は弱点判定なし。
    for(const en of livingTargets()){if(enemyGap(en,pt,pt)>MLM_BLAST_R)continue;damageEnemy(en,power*MLM_BLAST_MULT,true,{owner:e.owner,charge:0});}
    e.blasts.push({x:pt.x,y:pt.y,age:0,life:MLM_BLAST_LIFE,full:m.full,spin:Math.random()*TAU});
    // 小爆発は味方の友情を誘発する（同じマルチロックの爆発では同じ味方を重複して誘発しない）
    e.induced??=new Set();for(const ally of state.units)if(!e.induced.has(ally.id)&&ex2Dist(ally,pt)<=MLM_BLAST_R+ally.r){e.induced.add(ally.id);friendshipBlast(ally);}
  }
  ring(pt.x,pt.y,e.color,hit?MLM_BLAST_R+8:22,.3);burst(pt.x,pt.y,'#ffb070',hit?10:4,hit?210:170);tone(hit?150:260,.12,'sawtooth',.02,0,60);
}
function mlmUpdateMissiles(e,dt){
  const keep=[];
  for(const m of e.missiles){
    m.age+=dt;
    if(!m.target||!m.target.alive||!targetable(m.target)){if(!mlmRetarget(m)){mlmExplode(e,m,false);continue;}}
    const aim=mlmAimPoint(m);
    let diff=Math.atan2(aim.y-m.y,aim.x-m.x)-m.ang;diff=Math.atan2(Math.sin(diff),Math.cos(diff));
    const rate=2.5+Math.min(1,m.age/.6)*7; // 発射直後は外へ膨らみ、徐々に鋭く旋回する
    m.ang+=clamp(diff,-rate*dt,rate*dt);m.speed=Math.min(900,m.speed+1800*dt);
    const from={x:m.x,y:m.y};
    m.x+=Math.cos(m.ang)*m.speed*dt;m.y+=Math.sin(m.ang)*m.speed*dt;
    m.trail.push({x:m.x,y:m.y});if(m.trail.length>16)m.trail.shift();
    const t=m.target;let hit=enemyGap(t,from,m)<=MLM_HIT_R;
    if(!hit&&m.aimWeak){const w=weakPositions(t);if(w&&w.length&&ex2Dist(w[0],m)<=w[0].r+MLM_HIT_R)hit=true;} // 弱点狙いは弱点の位置まで届いたら命中
    if(hit){mlmExplode(e,m,true,from);continue;}
    if(m.age>MLM_LIFE){mlmExplode(e,m,false);continue;}
    keep.push(m);
  }
  e.missiles=keep;
}
function updateMultiLock(e,dt){
  e.flash=Math.max(0,e.flash-dt);
  for(const b of e.blasts)b.age+=dt;
  e.blasts=e.blasts.filter(b=>b.age<b.life);
  for(const l of e.locks)l.pulse=Math.max(0,l.pulse-dt*3);
  if(e.phase==='lock'){
    if(ex2Moving())return true;
    if(!e.total){showFriendshipActivation(e.owner.x,e.owner.y,e.color,FRIENDSHIP_KINDS.multiLock.label);return false;}
    e.phase='fire';e.wait=0;
    const per=l=>MLM_PER_LOCK*l.count,max=Math.max(...e.locks.map(per)),order=e.locks.slice().sort((a,b)=>a.order-b.order);
    for(let r=0;r<max;r++)for(const l of order)if(r<per(l))e.queue.push({target:l.enemy,full:l.count>=MLM_PER_ENEMY,aimWeak:r%2===1}); // 全ロック敵へ交互に発射
    ring(e.owner.x,e.owner.y,e.color,60,.4);tone(300,.25,'sawtooth',.03,0,600);
    return true;
  }
  e.wait-=dt;
  while(e.queue.length&&e.wait<=0){mlmLaunch(e,e.queue.shift());e.wait+=MLM_INTERVAL;}
  mlmUpdateMissiles(e,dt);
  return e.queue.length>0||e.missiles.length>0||e.blasts.length>0;
}

// ---------------------------------------------------------------------------
// 更新：レールガン
// ---------------------------------------------------------------------------
// レールガンに当たった（ダメージを受けた）敵へ感電を付与する。感電中の敵は既存の感電（感電キラー・直殴りの感電共有）の対象になる。
function railShock(en){
  if(!en.alive||!friendshipStatusRoll(en,'shock'))return; // v39：確率1（battle.js の friendshipStatusRoll）
  const fresh=!(en.shockTurns>0);
  en.shockTurns=Math.max(en.shockTurns||0,RAIL_SHOCK_TURNS);en.shockTurn=state.turn;
  if(fresh){ring(en.x,en.y,'#75cfff',en.r+26,.4);burst(en.x,en.y,'#7fdcff',8,210);tone(880,.1,'square',.02,0,300);}
}
function updateRailgun(e,dt){
  const o=e.owner;
  if(e.phase==='charge'){
    e.charge=Math.min(RAIL_MAX_CHARGE,e.charge+dt);e.mult=1+(RAIL_MAX_MULT-1)*e.charge/RAIL_MAX_CHARGE;
    const stage=Math.floor(e.charge);
    if(stage>e.stage){e.stage=stage;ring(o.x,o.y,e.color,56+stage*16,.35);tone(420+stage*220,.14,'triangle',.03);}
    if(ex2Moving())return true;
    let best=null;
    for(const en of livingTargets())if(!best||en.hp>best.hp||(en.hp===best.hp&&ex2Dist(en,o)<ex2Dist(best,o)))best=en; // HPが最も高い敵
    if(!best){showFriendshipActivation(o.x,o.y,e.color,FRIENDSHIP_KINDS.railgun.label);return false;}
    const w=weakPositions(best),aim=w&&w.length?w[0]:best; // 弱点があれば弱点を狙う
    const ang=ex2Dist(aim,o)>1?Math.atan2(aim.y-o.y,aim.x-o.x):ex2Direction(e.carrier);
    e.target=best;e.dir={x:Math.cos(ang),y:Math.sin(ang)};e.phase='aim';e.t=0;
    tone(300,RAIL_AIM,'sawtooth',.03,0,1000);
    return true;
  }
  if(e.phase==='aim'){
    e.t+=dt;if(e.t<RAIL_AIM)return true;
    const from={x:o.x,y:o.y},to=rayEnd(o.x,o.y,e.dir.x,e.dir.y),frac=e.charge/RAIL_MAX_CHARGE;
    e.line={from,to};e.width=16+12*frac;
    for(const en of livingTargets()){ // 線上の全ての敵を貫通（威力の減衰なし）。軌道全体を弱点判定の範囲にする
      if(enemyGap(en,from,to)>e.width/2)continue;
      const hp0=en.hp;
      damageEnemy(en,e.damage*e.mult,true,{owner:o,charge:.6,hit:{from,to,radius:e.width/2}});
      if(en.hp<hp0)railShock(en); // 当たった敵に感電
      ring(en.x,en.y,e.color,en.r+40,.4);burst(en.x,en.y,'#ffffff',10,220);
    }
    state.shake=Math.max(state.shake||0,4+4*frac);tone(120,.4,'sawtooth',.06,0,40);
    e.phase='fire';e.t=0;e.tick=0;
    return true;
  }
  e.t+=dt;e.tick+=dt; // 電磁残光：線上の敵へ継続ダメージ
  if(e.t<=RAIL_RESIDUE){
    while(e.tick>=RAIL_TICK){
      e.tick-=RAIL_TICK;
      for(const en of livingTargets()){if(enemyGap(en,e.line.from,e.line.to)>e.width/2+10)continue;const hp0=en.hp;damageEnemy(en,e.damage*e.mult*RAIL_TICK_MULT,true,{owner:o,charge:0});if(en.hp<hp0)railShock(en);}
    }
  }
  return e.t<RAIL_RESIDUE+.35;
}

// ---------------------------------------------------------------------------
// 更新：ビームサーベル
// ---------------------------------------------------------------------------
// 次の斬りの計画：対象・斬る線（a→b）・向き・倍率。最後の2回は同じ点を通る×字。
function saberPlan(e){
  const alive=livingTargets();if(!alive.length)return null;
  const b0=e.bot,normalCount=Math.max(0,e.total-1),final=e.passIndex>=normalCount;
  let target,P,ang,mult=1;
  if(!final){
    let pool=alive.filter(en=>!e.slashed.has(en.id));if(!pool.length){e.slashed.clear();pool=alive;}
    target=pool.reduce((b,en)=>!b||ex2Dist(en,b0)<ex2Dist(b,b0)?en:b,null); // 直前の位置から最も近い未斬りの敵
    P={x:target.x,y:target.y};ang=Math.random()*Math.PI;e.slashed.add(target.id);
  }else{
    mult=SABER_FINAL_MULT;
    if(e.passIndex===normalCount||!e.finalTarget||!e.finalTarget.alive){
      target=alive.reduce((b,en)=>!b||en.hp>b.hp?en:b,null); // 最後の×字は最もHPの高い敵。弱点があれば弱点を通す
      const w=weakPositions(target);P=w&&w.length?{x:w[0].x,y:w[0].y}:{x:target.x,y:target.y};
      e.finalTarget=target;e.finalP=P;e.finalAng=Math.random()*Math.PI;ang=e.finalAng;
    }else{target=e.finalTarget;P=e.finalP;ang=e.finalAng+Math.PI/2;}
  }
  const d={x:Math.cos(ang),y:Math.sin(ang)},L=target.r+70;
  let a={x:P.x-d.x*L,y:P.y-d.y*L},b={x:P.x+d.x*L,y:P.y+d.y*L};
  if(ex2Dist(a,b0)>ex2Dist(b,b0)){const t=a;a=b;b=t;} // ボットに近い側から突入
  const dist=ex2Dist(a,b0);
  return {target,P,a,b,dir:Math.atan2(b.y-a.y,b.x-a.x),mult,final,from:{x:b0.x,y:b0.y},dashT:0,dashDur:clamp(dist/SABER_SPEED,.05*SABER_TEMPO,.3*SABER_TEMPO),passT:0,hit:false};
}
function saberStrike(e,p){
  p.hit=true;const t=p.target;
  if(t&&t.alive&&targetable(t))damageEnemy(t,e.damage*p.mult,true,{owner:e.owner,charge:.3,hit:{from:p.a,to:p.b,radius:6}});
  e.cuts.push({a:p.a,b:p.b,age:0,life:SABER_CUT_LIFE,w:p.final?10:6});
  burst(p.P.x,p.P.y,'#ffffff',10,230);ring(p.P.x,p.P.y,e.color,(t?t.r:30)+24,.3);tone(p.final?220:440,.1,'sawtooth',.03,0,120);
  // 斬りつけの方向へ、貫通する衝撃波
  e.waves.push({x:p.P.x,y:p.P.y,dx:Math.cos(p.dir),dy:Math.sin(p.dir),age:0,r:p.final?30:SABER_WAVE_R,dmg:e.damage*p.mult*SABER_WAVE_MULT,contacts:new Set(t?[t.id]:[]),final:p.final});
}
function saberUpdateWaves(e,dt){
  const keep=[];
  for(const w of e.waves){
    w.age+=dt;const from={x:w.x,y:w.y};w.x+=w.dx*SABER_WAVE_SPEED*dt;w.y+=w.dy*SABER_WAVE_SPEED*dt;
    for(const en of livingTargets()){
      if(enemyGap(en,from,w)>w.r)continue;
      const hit={from,to:{x:w.x,y:w.y},radius:w.r};
      if(w.contacts.has(en.id)){weakFollowUp(w.contacts,en,w.dmg,hit,{owner:e.owner});continue;}
      w.contacts.add(en.id);damageEnemy(en,w.dmg,true,{owner:e.owner,charge:.2,hit});weakFollowMark(w.contacts,en,hit);
    }
    if(ex2Inside(w,60))keep.push(w);
  }
  e.waves=keep;
}
function updateBeamSaber(e,dt){
  const b=e.bot;
  for(const c of e.cuts)c.age+=dt;
  e.cuts=e.cuts.filter(c=>c.age<c.life);
  saberUpdateWaves(e,dt);
  const pushTrail=()=>{b.trail.push({x:b.x,y:b.y,ang:b.ang});if(b.trail.length>9)b.trail.shift();};
  if(e.phase==='draw'){ // 展開：発動キャラの位置からボットが現れる
    e.t+=dt;b.scale=Math.min(1,e.t/SABER_DRAW);b.x=e.owner.x;b.y=e.owner.y;
    if(e.t>=SABER_DRAW){e.phase='dance';tone(500,.2,'sawtooth',.03,0,900);}
    return true;
  }
  if(e.phase==='dance'){
    const passes=Math.max(0,e.total-1)+2;
    if(!e.pass){
      if(e.passIndex>=passes||!(e.pass=saberPlan(e))){e.pass=null;e.phase='return';e.t=0;e.retFrom={x:b.x,y:b.y};return true;}
    }
    const p=e.pass;
    if(p.dashT<p.dashDur){ // 突入位置へ高速移動
      p.dashT+=dt;const u=clamp(p.dashT/p.dashDur,0,1),k=u*u*(3-2*u);
      b.x=p.from.x+(p.a.x-p.from.x)*k;b.y=p.from.y+(p.a.y-p.from.y)*k;
      if(ex2Dist(p.a,p.from)>4)b.ang=Math.atan2(p.a.y-p.from.y,p.a.x-p.from.x);
    }else{ // 敵を突き抜けながら斬る
      p.passT+=dt;const u=clamp(p.passT/SABER_PASS,0,1);
      b.x=p.a.x+(p.b.x-p.a.x)*u;b.y=p.a.y+(p.b.y-p.a.y)*u;b.ang=p.dir;
      if(!p.hit&&u>=.5)saberStrike(e,p);
      if(p.passT>=SABER_PASS){e.pass=null;e.passIndex++;}
    }
    pushTrail();
    return true;
  }
  if(e.phase==='return'){ // 発動キャラへ戻って格納
    e.t+=dt;const u=clamp(e.t/SABER_RETURN,0,1),k=u*u*(3-2*u);
    b.x=e.retFrom.x+(e.owner.x-e.retFrom.x)*k;b.y=e.retFrom.y+(e.owner.y-e.retFrom.y)*k;
    if(ex2Dist(e.retFrom,e.owner)>4)b.ang=Math.atan2(e.owner.y-e.retFrom.y,e.owner.x-e.retFrom.x);
    b.scale=u>.6?1-(u-.6)/.4:1;pushTrail();
    if(e.t>=SABER_RETURN)e.phase='done';
    return true;
  }
  b.trail.shift();
  return e.waves.length>0||b.trail.length>0;
}

// ---------------------------------------------------------------------------
// 更新：衛星砲
// ---------------------------------------------------------------------------
function satInCircle(e,en){return enemyGap(en,{x:e.cx,y:e.cy},{x:e.cx,y:e.cy})<=SAT_RADIUS;}
function updateSatelliteCannon(e,dt){
  if(e.phase==='link'){ // 衛星の照準が手番キャラへ少し遅れて追従する
    e.rx+=(e.carrier.x-e.rx)*Math.min(1,dt*6);e.ry+=(e.carrier.y-e.ry)*Math.min(1,dt*6);
    if(ex2Moving())return true;
    let cx=e.carrier.x,cy=e.carrier.y,best=null,bd=Infinity;
    for(const en of livingTargets()){const d=Math.hypot(en.x-cx,en.y-cy);if(d<bd){bd=d;best=en;}}
    if(best&&bd>SAT_RADIUS*.5&&bd<=SAT_RADIUS+70){const k=Math.min(40,bd-SAT_RADIUS*.5)/bd;cx+=(best.x-cx)*k;cy+=(best.y-cy)*k;} // 惜しい位置は最寄りの敵へ最大40px補正
    e.cx=cx;e.cy=cy;e.phase='aim';e.t=0;tone(220,SAT_AIM,'sawtooth',.03,0,880);
    return true;
  }
  if(e.phase==='aim'){
    e.t+=dt;if(e.t<SAT_AIM)return true;
    e.phase='fire';e.t=0;e.tickT=0;e.ticks=0;
    for(const en of livingTargets()){ // 着弾：円の中の敵。円と重なる弱点も判定に含める
      if(!satInCircle(e,en))continue;
      damageEnemy(en,e.damage,true,{owner:e.owner,charge:.8,hit:{x:e.cx,y:e.cy,radius:SAT_RADIUS}});
    }
    state.shake=Math.max(state.shake||0,8);tone(90,.7,'sawtooth',.07,0,30);ring(e.cx,e.cy,e.color,SAT_RADIUS*1.4,.6);burst(e.cx,e.cy,'#ffe9a0',24,300);
    return true;
  }
  e.t+=dt;e.tickT+=dt;
  while(e.t<=SAT_FIRE&&e.tickT>=SAT_TICK&&e.ticks<SAT_TICKS){
    e.tickT-=SAT_TICK;e.ticks++;
    for(const en of livingTargets())if(satInCircle(e,en))damageEnemy(en,e.damage*SAT_TICK_MULT,true,{owner:e.owner,charge:0,hit:{x:e.cx,y:e.cy,radius:SAT_RADIUS}});
  }
  return e.t<SAT_FIRE+SAT_FADE;
}

const ex2UpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!EX2_FRIENDSHIP_KINDS.includes(e.type))return ex2UpdatePrevious(e,dt);
  if(e.type==='multiLock')return updateMultiLock(e,dt);
  if(e.type==='railgun')return updateRailgun(e,dt);
  if(e.type==='beamSaber')return updateBeamSaber(e,dt);
  return updateSatelliteCannon(e,dt);
};

// ---------------------------------------------------------------------------
// 描画
// ---------------------------------------------------------------------------
// マルチロック：ロック照準（赤い輪＋回る目盛＋ロック数）とミサイルポッド・ミサイル
function drawLockReticle(l,color){
  const en=l.enemy,r=en.r+16+l.pulse*10,t=state.clock;
  ctx.save();ctx.translate(en.x,en.y);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2.4;
  ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
  ctx.save();ctx.rotate(t*1.6);
  for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(r-6,0);ctx.lineTo(r+8,0);ctx.stroke();}
  ctx.restore();
  for(let i=0;i<l.count;i++){ctx.beginPath();ctx.arc(-(l.count-1)*6+i*12,r+12,3.6,0,TAU);ctx.fill();}
  ctx.restore();
}
function drawMissilePods(e){
  const o=e.owner;
  ctx.save();ctx.translate(o.x,o.y);
  for(const s of [-1,1]){
    ctx.fillStyle='#3b4553';ctx.strokeStyle='#c8d2de';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.rect(s*(o.r+10)-7,-11,14,22);ctx.fill();ctx.stroke();
    for(let k=0;k<3;k++){ctx.fillStyle=e.flash>0&&k===Math.floor((e.age*40)%3)?'#ffb070':'#8a96a6';ctx.fillRect(s*(o.r+10)-4,-8+k*7,8,4);}
  }
  ctx.restore();
}
function drawMissile(m,color){
  ctx.save();ctx.lineCap='round';
  for(let i=1;i<m.trail.length;i++){ // 煙の尾
    const k=i/m.trail.length,a=m.trail[i-1],b=m.trail[i];
    ctx.strokeStyle='rgba(150,165,182,'+(.1+.5*k)+')';ctx.lineWidth=2+4*k;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
  ctx.translate(m.x,m.y);ctx.rotate(m.ang);
  ctx.fillStyle='#ffb050';ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-16-Math.random()*6,0);ctx.lineTo(-7,-3);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-16-Math.random()*6,0);ctx.lineTo(-7,3);ctx.closePath();ctx.fill();
  ctx.fillStyle='#3b4553';ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.rect(-8,-2.6,13,5.2);ctx.fill();ctx.stroke();
  ctx.fillStyle=m.full?'#e0453a':color;ctx.beginPath();ctx.moveTo(5,-2.6);ctx.lineTo(10,0);ctx.lineTo(5,2.6);ctx.closePath();ctx.fill();
  ctx.fillStyle='#8a96a6';ctx.beginPath();ctx.moveTo(-8,-2.6);ctx.lineTo(-11,-6);ctx.lineTo(-4,-2.6);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(-8,2.6);ctx.lineTo(-11,6);ctx.lineTo(-4,2.6);ctx.closePath();ctx.fill();
  ctx.restore();
}
// 小爆発：火球（白→橙→赤）が当たり判定の半径 MLM_BLAST_R まで広がり、衝撃リングと火花が走る
// 爆発の演出：爆裂ホーミングの爆発と同じ形（キャラカラーの輪が広がり、10本の放射線が外へ走る）
function drawMissileBlast(b,color){
  const p=clamp(b.age/b.life,0,1),R=MLM_BLAST_R*1.15;
  ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;
  ctx.globalAlpha=1-p;ctx.lineWidth=6*(1-p)+1;ctx.beginPath();ctx.arc(b.x,b.y,Math.max(1,R*(.2+p*.8)),0,TAU);ctx.stroke();
  ctx.globalAlpha=(1-p)*.2;ctx.fill();
  ctx.globalAlpha=1-p;ctx.lineWidth=3*(1-p)+1;
  for(let i=0;i<10;i++){const a=i*TAU/10+b.spin;ctx.beginPath();ctx.moveTo(b.x+Math.cos(a)*R*p,b.y+Math.sin(a)*R*p);ctx.lineTo(b.x+Math.cos(a)*R*(p+.2),b.y+Math.sin(a)*R*(p+.2));ctx.stroke();}
  if(b.full){ctx.globalAlpha=(1-p)*.9;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,R*(.1+p*.6),0,TAU);ctx.stroke();}
  ctx.restore();
}
function drawMultiLock(e){
  ctx.save();
  if(e.phase==='lock'){
    for(const l of e.locks)drawLockReticle(l,e.color);
    ctx.fillStyle=e.color;ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('LOCK '+e.total+'/'+MLM_MAX_LOCKS,e.owner.x,e.owner.y-e.owner.r-14);
  }else{
    drawMissilePods(e);
    for(const m of e.missiles)drawMissile(m,e.color);
    for(const b of e.blasts)drawMissileBlast(b,e.color);
  }
  ctx.restore();
}

// レールガン：チャージの輪 → 予告線 → 極太の弾体と電磁残光
function drawRailCharge(e){
  const o=e.owner,t=state.clock;
  ctx.save();ctx.translate(o.x,o.y);ctx.lineCap='round';
  for(let i=0;i<RAIL_MAX_CHARGE;i++){
    const fill=clamp(e.charge-i,0,1),r=o.r+10+i*8;
    ctx.strokeStyle=e.color;ctx.globalAlpha=.25;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
    if(fill>0){ctx.globalAlpha=1;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2+t*(1+i),-Math.PI/2+t*(1+i)+TAU*fill);ctx.stroke();}
  }
  const k=e.charge/RAIL_MAX_CHARGE;
  ctx.globalAlpha=.2+.5*k;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(0,0,o.r+4+k*10*(.7+.3*Math.sin(t*20)),0,TAU);ctx.fill();
  ctx.globalAlpha=.9;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.6;
  for(let i=0;i<4;i++){const a=Math.random()*TAU,r0=o.r+6,r1=o.r+14+k*16;ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a+.2)*r1,Math.sin(a+.2)*r1);ctx.stroke();}
  ctx.globalAlpha=1;ctx.fillStyle=e.color;ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('CHARGE ×'+e.mult.toFixed(1),0,-o.r-RAIL_MAX_CHARGE*8-16);
  ctx.restore();
}
function drawRailAim(e){
  const o=e.owner,to=rayEnd(o.x,o.y,e.dir.x,e.dir.y),p=clamp(e.t/RAIL_AIM,0,1);
  ctx.save();ctx.strokeStyle=e.color;ctx.lineWidth=1.5+3*p;ctx.globalAlpha=.4+.5*Math.sin(e.t*60)*.5+.1;ctx.setLineDash([14,8]);
  ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(to.x,to.y);ctx.stroke();ctx.setLineDash([]);
  const t=e.target;ctx.globalAlpha=.9;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(t.x,t.y,t.r+14+(1-p)*18,0,TAU);ctx.stroke();
  ctx.fillStyle=e.color;ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('LOCK',t.x,t.y-t.r-22);
  ctx.restore();
  drawRailCharge(Object.assign({},e,{charge:e.charge}));
}
function drawRailFire(e){
  const {from,to}=e.line,p=clamp(e.t/(RAIL_RESIDUE+.35),0,1),flash=clamp(1-e.t/.35,0,1),res=e.t<=RAIL_RESIDUE?1:clamp(1-(e.t-RAIL_RESIDUE)/.35,0,1);
  ctx.save();ctx.lineCap='round';
  // 弾体の閃光
  if(flash>0){
    ctx.strokeStyle='#2f8fe0';ctx.globalAlpha=flash*.55;ctx.lineWidth=e.width*2.4;ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();
    ctx.strokeStyle=e.color;ctx.globalAlpha=flash*.9;ctx.lineWidth=e.width*1.2;ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.globalAlpha=flash;ctx.lineWidth=e.width*.5;ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();
    ctx.fillStyle='#ffffff';ctx.globalAlpha=flash;ctx.beginPath();ctx.arc(from.x,from.y,e.width*1.1*flash+6,0,TAU);ctx.fill();
  }
  // 電磁残光：線に沿って走る電光
  if(res>0){
    const len=ex2Dist(from,to),n=Math.max(8,Math.round(len/26)),dx=(to.x-from.x)/len,dy=(to.y-from.y)/len;
    for(let k=0;k<2;k++){
      ctx.strokeStyle=k?'#ffffff':e.color;ctx.globalAlpha=res*(k?.9:.7);ctx.lineWidth=k?1.4:2.6;ctx.beginPath();
      for(let i=0;i<=n;i++){const d=len*i/n,off=(i===0||i===n?0:(Math.sin(i*12.9+Math.floor(state.clock*30)*7.1+k*3)*e.width*.7));const x=from.x+dx*d-dy*off,y=from.y+dy*d+dx*off;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
      ctx.stroke();
    }
    ctx.strokeStyle=e.color;ctx.globalAlpha=res*.16;ctx.lineWidth=e.width+14;ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();
  }
  ctx.restore();
}
function drawRailgun(e){
  if(e.phase==='charge')drawRailCharge(e);
  else if(e.phase==='aim')drawRailAim(e);
  else drawRailFire(e);
}

// ビームサーベル：機械的な戦闘ボット（角ばった装甲・バーニア・センサー・ビーム刃）と斬撃の残光、貫通する衝撃波
function drawSaberBot(b,color,blade){
  if(b.scale<=0)return;
  for(let i=0;i<b.trail.length;i++){ // 残像
    const q=b.trail[i],k=(i+1)/b.trail.length;
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.ang);ctx.globalAlpha=.1+.14*k;ctx.fillStyle=color;ctx.scale(b.scale*SABER_BOT_SCALE,b.scale*SABER_BOT_SCALE);
    ctx.beginPath();ctx.moveTo(-15,0);ctx.lineTo(-8,-8);ctx.lineTo(8,-8);ctx.lineTo(16,0);ctx.lineTo(8,8);ctx.lineTo(-8,8);ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.ang);ctx.scale(b.scale*SABER_BOT_SCALE,b.scale*SABER_BOT_SCALE);ctx.lineJoin='round';
  // ビーム刃
  if(blade>0){
    const len=22+34*blade;
    ctx.save();ctx.lineCap='round';ctx.strokeStyle=color;ctx.globalAlpha=.4;ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(18+len,0);ctx.stroke();
    ctx.globalAlpha=1;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(18+len,0);ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(18,0);ctx.lineTo(18+len,0);ctx.stroke();ctx.restore();
  }
  // バーニア
  ctx.fillStyle='#ffb050';ctx.beginPath();ctx.moveTo(-17,-3);ctx.lineTo(-28-Math.random()*8,0);ctx.lineTo(-17,3);ctx.closePath();ctx.fill();
  // 姿勢制御フィン
  ctx.fillStyle='#6b7787';ctx.strokeStyle='#dfe6ee';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-8,-8);ctx.lineTo(-17,-16);ctx.lineTo(-3,-8);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-8,8);ctx.lineTo(-17,16);ctx.lineTo(-3,8);ctx.closePath();ctx.fill();ctx.stroke();
  // 装甲本体
  ctx.fillStyle='#3b4553';ctx.strokeStyle='#dfe6ee';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(-16,0);ctx.lineTo(-9,-9);ctx.lineTo(9,-9);ctx.lineTo(17,0);ctx.lineTo(9,9);ctx.lineTo(-9,9);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=color;ctx.fillRect(-4,-9,6,18);                                   // キャラ色のライン
  ctx.fillStyle='#202733';ctx.fillRect(-14,-2,6,4);                               // 排気口
  ctx.fillStyle='#7fe8ff';ctx.beginPath();ctx.arc(9,0,3.2,0,TAU);ctx.fill();      // センサー
  ctx.fillStyle='#8a96a6';ctx.fillRect(14,-2,5,4);                                // 刃の発振器
  ctx.restore();
}
function drawSaberWave(w,color){
  ctx.save();ctx.translate(w.x,w.y);ctx.rotate(Math.atan2(w.dy,w.dx));ctx.lineCap='round';
  for(let k=0;k<3;k++){
    const off=-k*16,a=(1-k*.3)*clamp(1-w.age/(1.2*SABER_TEMPO),0,1);
    ctx.globalAlpha=a*.9;ctx.strokeStyle=color;ctx.lineWidth=(w.final?9:6)*(1-k*.2);
    ctx.beginPath();ctx.arc(off-w.r*.7,0,w.r*1.6,-1.05,1.05);ctx.stroke();
    ctx.globalAlpha=a;ctx.strokeStyle='#ffffff';ctx.lineWidth=(w.final?3.4:2.2)*(1-k*.2);
    ctx.beginPath();ctx.arc(off-w.r*.7,0,w.r*1.6,-1.05,1.05);ctx.stroke();
  }
  ctx.restore();
}
function drawBeamSaber(e){
  ctx.save();ctx.lineCap='round';
  for(const c of e.cuts){ // 斬撃の残光
    const k=1-c.age/c.life;
    ctx.strokeStyle=e.color;ctx.globalAlpha=k*.55;ctx.lineWidth=c.w*2.4*k+2;ctx.beginPath();ctx.moveTo(c.a.x,c.a.y);ctx.lineTo(c.b.x,c.b.y);ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.globalAlpha=k;ctx.lineWidth=c.w*.5*k+1;ctx.beginPath();ctx.moveTo(c.a.x,c.a.y);ctx.lineTo(c.b.x,c.b.y);ctx.stroke();
  }
  for(const w of e.waves)drawSaberWave(w,e.color);
  const passing=e.pass&&e.pass.dashT>=e.pass.dashDur;
  drawSaberBot(e.bot,e.color,e.phase==='dance'?(passing?1:.35):e.phase==='draw'?e.t/SABER_DRAW*.35:0);
  ctx.restore();
}

// 衛星砲：上空の衛星 → 照準円 → 光柱
// 見た目の方針：背景は明るいので、照準円の内側を「宇宙への窓」（深い藍・星雲・星）にして神々しい金の天球儀（目盛・星形・軌道）を重ね、
// 光柱は紫のオーラ→金→白い芯の重ね塗りに螺旋の光・昇る光の粒・日輪のような光芒を足す。当たり判定の縁（半径 SAT_RADIUS）は常にはっきり見せる。
// メイン色は発動キャラのカラー（drawSatelliteCannon の冒頭で設定）。SAT_PALE はメイン色を白に寄せた淡色。
let SAT_GOLD='#ffd96a',SAT_PALE='#fff2c0',SAT_MAIN_RGB='255,217,106';const SAT_CYAN='#8fe8ff';
const satRand=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}; // 毎フレーム同じ配置になる疑似乱数（星がちらつかない）
const satAlpha=a=>{ctx.globalAlpha=clamp(a,0,1);}; // globalAlpha は 0〜1 の外だと無視されるので必ず丸める
function satRgb(hex){let h=String(hex||'#ffffff').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16);const v=Number.isNaN(n)?0xffffff:n;return (v>>16&255)+','+(v>>8&255)+','+(v&255);}
const satRgba=(hex,a)=>'rgba('+satRgb(hex)+','+a+')';
function satStar(x,y,r,rot=0){ // 四方に尖る星
  ctx.beginPath();
  for(let i=0;i<8;i++){const an=rot+i*Math.PI/4,rr=i%2?r*.26:r;if(i)ctx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);else ctx.moveTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}
  ctx.closePath();
}
function satGlow(x,y,r,c0,c1){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
function drawSatelliteBody(x,y,color,charge,flare=0){
  ctx.save();ctx.translate(x,y);ctx.lineJoin='round';
  if(charge>0||flare>0){ // 充填の光（発射中は強い光芒）
    const gr=12+30*charge+26*flare;satAlpha(Math.max(charge*.8,flare));
    satGlow(0,0,gr,'rgba(255,246,208,.95)','rgba('+SAT_MAIN_RGB+',0)');
  }
  satAlpha(1);
  ctx.fillStyle=color;ctx.strokeStyle='#dfe6ee';ctx.lineWidth=1.2;
  for(const s of [-1,1]){ctx.beginPath();ctx.rect(s*8+(s<0?-22:0),-6,22,12);ctx.fill();ctx.stroke();ctx.strokeStyle='#9bb4e6';for(let i=1;i<3;i++){ctx.beginPath();ctx.moveTo(s*8+(s<0?-22:0)+i*7.3,-6);ctx.lineTo(s*8+(s<0?-22:0)+i*7.3,6);ctx.stroke();}ctx.strokeStyle='#dfe6ee';}
  ctx.fillStyle='#3b4553';ctx.beginPath();ctx.rect(-8,-8,16,16);ctx.fill();ctx.stroke();
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,4+charge*3,0,TAU);ctx.fill();
  if(flare>0){ // 発射中のレンズフレア
    const t=state.clock;ctx.lineCap='round';
    for(let k=0;k<2;k++){
      ctx.save();ctx.rotate(k*Math.PI/4+t*.4);const L=(k?26:46)+16*flare;
      ctx.strokeStyle=SAT_GOLD;satAlpha(flare*.8);ctx.lineWidth=k?2.4:3.4;ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(L,0);ctx.moveTo(0,-L);ctx.lineTo(0,L);ctx.stroke();
      ctx.strokeStyle='#ffffff';satAlpha(flare);ctx.lineWidth=k?1:1.5;ctx.beginPath();ctx.moveTo(-L*.8,0);ctx.lineTo(L*.8,0);ctx.moveTo(0,-L*.8);ctx.lineTo(0,L*.8);ctx.stroke();
      ctx.restore();
    }
    satAlpha(flare);ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,5+3*flare,0,TAU);ctx.fill();
  }
  ctx.restore();
}
// 照準円（発射後は着弾の円）：内側が宇宙の窓。p=0〜1 は充填、burst は着弾直後の輝き、life は全体の濃さ。
// 描画負荷対策（v19 調整）：宇宙の窓・星・目盛・六芒星・軌道などの動かない部分は色ごとに1度だけオフスクリーンに描いた画像（satRealmSprite）を
// ゆっくり回して貼り、縁と中心の輝きも画像を透明度だけ変えて貼る。毎フレーム描くのは縁の線・中心の星・流れ込む光の粒だけ。
const SAT_SPRITE_SCALE=2,satSpriteCache=new Map();
function satSpriteCanvas(R,draw){const S=Math.ceil((R+14)*2*SAT_SPRITE_SCALE),cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');c.translate(S/2,S/2);c.scale(SAT_SPRITE_SCALE,SAT_SPRITE_SCALE);c.lineCap='round';draw(c);return cv;}
function satRealmSprite(color){
  let sp=satSpriteCache.get(color);if(sp)return sp;
  const R=SAT_RADIUS,main=satRgb(color),gold=color,pale='rgb('+main.split(',').map(v=>Math.round(+v+(255-v)*.7)).join(',')+')';
  const glow=(c,x,y,r,c0,c1)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c0);g.addColorStop(1,c1);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
  const star=(c,x,y,r)=>{c.beginPath();for(let i=0;i<8;i++){const an=i*Math.PI/4,rr=i%2?r*.26:r;if(i)c.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);else c.moveTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr);}c.closePath();};
  const body=satSpriteCanvas(R,c=>{
    c.save();c.beginPath();c.arc(0,0,R,0,TAU);c.clip();
    const bg=c.createRadialGradient(0,0,0,0,0,R);bg.addColorStop(0,'rgba(50,47,148,.2)');bg.addColorStop(.6,'rgba(28,25,102,.34)');bg.addColorStop(1,'rgba(10,9,43,.68)');c.fillStyle=bg;c.fillRect(-R,-R,R*2,R*2);
    c.globalAlpha=.38;const neb=[satRgba(color,.62),'rgba(140,100,255,.55)','rgba(70,200,255,.42)'];
    for(let i=0;i<3;i++){const an=i*TAU/3,nx=Math.cos(an)*R*.38,ny=Math.sin(an)*R*.38,nr=R*(.62+.1*i);const ng=c.createRadialGradient(nx,ny,0,nx,ny,nr);ng.addColorStop(0,neb[i]);ng.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=ng;c.fillRect(-R,-R,R*2,R*2);}
    for(let i=0;i<64;i++){const an=i*2.39996,rr=R*Math.sqrt((i+.5)/64)*.97,sx=Math.cos(an)*rr,sy=Math.sin(an)*rr,sz=.7+satRand(i+9)*1.3;c.globalAlpha=.45+.5*satRand(i+30);c.fillStyle=i%5===0?pale:i%7===0?SAT_CYAN:'#ffffff';if(i%9===0)star(c,sx,sy,sz*3.4);else{c.beginPath();c.arc(sx,sy,sz,0,TAU);}c.fill();}
    c.restore();
    c.strokeStyle=gold; // 目盛（まとめて2回で描く）
    for(const major of [true,false]){c.globalAlpha=major?.95:.55;c.lineWidth=major?1.8:1;c.beginPath();for(let i=0;i<72;i++){if((i%6===0)!==major)continue;const an=i*TAU/72,r0=R-(major?17:11),co=Math.cos(an),sn=Math.sin(an);c.moveTo(co*r0,sn*r0);c.lineTo(co*(R-4),sn*(R-4));}c.stroke();}
    c.setLineDash([2,8]);c.strokeStyle=pale;c.globalAlpha=.85;c.lineWidth=2;c.beginPath();c.arc(0,0,R*.84,0,TAU);c.stroke();c.setLineDash([]);
    c.strokeStyle=gold;c.globalAlpha=.75;c.lineWidth=1.4;c.beginPath();
    for(const off of [0,Math.PI/3])for(let i=0;i<=3;i++){const an=off-Math.PI/2+i*TAU/3;if(i)c.lineTo(Math.cos(an)*R*.74,Math.sin(an)*R*.74);else c.moveTo(Math.cos(an)*R*.74,Math.sin(an)*R*.74);}
    c.stroke();
    for(let i=0;i<6;i++){const an=-Math.PI/2+i*Math.PI/3,nx=Math.cos(an)*R*.74,ny=Math.sin(an)*R*.74;c.globalAlpha=.9;glow(c,nx,ny,7,'rgba(255,255,255,1)','rgba('+main+',0)');c.fillStyle='#fff';c.beginPath();c.arc(nx,ny,1.8,0,TAU);c.fill();}
    c.strokeStyle=SAT_CYAN;c.globalAlpha=.42;c.lineWidth=1;c.beginPath();for(let i=0;i<3;i++){const ro=i*Math.PI/3;c.moveTo(Math.cos(ro)*R*.62,Math.sin(ro)*R*.62);c.ellipse(0,0,R*.62,R*.22,ro,0,TAU);}c.stroke();
    c.strokeStyle=gold;c.globalAlpha=.6;c.lineWidth=1.2;c.beginPath();c.arc(0,0,R*.4,0,TAU);c.stroke();
  });
  const edge=satSpriteCanvas(R,c=>{const eg=c.createRadialGradient(0,0,R*.68,0,0,R);eg.addColorStop(0,'rgba('+main+',0)');eg.addColorStop(1,'rgba('+main+',.7)');c.fillStyle=eg;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();});
  const core=satSpriteCanvas(R,c=>{const cg=c.createRadialGradient(0,0,0,0,0,R*.62);cg.addColorStop(0,'rgba(255,250,222,1)');cg.addColorStop(.5,'rgba(255,225,130,.5)');cg.addColorStop(1,'rgba('+main+',0)');c.fillStyle=cg;c.beginPath();c.arc(0,0,R*.62,0,TAU);c.fill();});
  sp={body,edge,core};satSpriteCache.set(color,sp);return sp;
}
function drawSatelliteRealm(e,p,life,burst){
  const R=SAT_RADIUS,t=state.clock,sp=satRealmSprite(e.color),S=sp.body.width/SAT_SPRITE_SCALE;
  ctx.save();ctx.translate(e.cx,e.cy);ctx.lineCap='round';
  ctx.save();ctx.rotate(t*.12);satAlpha(life);ctx.drawImage(sp.body,-S/2,-S/2,S,S);ctx.restore();
  satAlpha(life*(.3+.35*p+.4*burst));ctx.drawImage(sp.edge,-S/2,-S/2,S,S); // 縁の内側の輝き
  satAlpha(life*(.06+.26*p*p+.6*burst));ctx.drawImage(sp.core,-S/2,-S/2,S,S); // 中心に光が集まる
  if(burst<=0&&p<1){ // 縁から中心へ流れ込む光の粒（まとめて1回で描く）
    ctx.fillStyle='#fff6d0';satAlpha(life*.6*p);ctx.beginPath();
    for(let i=0;i<18;i++){const u=((p*1.6+t*.5+i/18)%1),rr=R*(1-u),an=i*2.4+t*.3,x=Math.cos(an)*rr,y=Math.sin(an)*rr,r=1+1.6*u;ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU);}
    ctx.fill();
  }
  ctx.strokeStyle=SAT_PALE;satAlpha(life*.3);ctx.lineWidth=11;ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.stroke(); // 外周の光
  ctx.strokeStyle=SAT_GOLD;satAlpha(life);ctx.lineWidth=3.2;ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.stroke();    // 判定の縁
  ctx.strokeStyle='#ffffff';satAlpha(life*.85);ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,R-5,0,TAU);ctx.stroke();
  ctx.fillStyle='#ffffff';satAlpha(life);ctx.beginPath(); // 軌道を周回する星
  for(let i=0;i<3;i++){const ro=i*Math.PI/3+t*.12,an=t*(1.1+i*.35)+i*2,px=Math.cos(an)*R*.62,py=Math.sin(an)*R*.22,x=px*Math.cos(ro)-py*Math.sin(ro),y=px*Math.sin(ro)+py*Math.cos(ro);ctx.moveTo(x+2.6,y);ctx.arc(x,y,2.6,0,TAU);}
  ctx.fill();
  satAlpha(life*(.6+.4*p));ctx.fillStyle=SAT_PALE;satStar(0,0,8+22*p+16*burst,t*.5);ctx.fill(); // 中心の星
  satAlpha(life);ctx.fillStyle='#ffffff';satStar(0,0,4+11*p+8*burst,t*.5);ctx.fill();
  ctx.restore();
}
function drawSatelliteBeam(e,alpha,grow){
  const R=SAT_RADIUS,t=state.clock,topW=12+16*grow,botW=R*2*.9*grow;
  const dx=e.cx-e.sx,dy=e.cy-e.sy,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
  const wAt=u=>topW+(botW-topW)*u;                                    // 光柱の幅（0=衛星 1=着弾点）
  const P=(u,off=0)=>({x:e.sx+dx*u+nx*off,y:e.sy+dy*u+ny*off});
  const fill=(f,style,u0=0,u1=1)=>{const a=P(u0,wAt(u0)*f/2),b=P(u1,wAt(u1)*f/2),c=P(u1,-wAt(u1)*f/2),d=P(u0,-wAt(u0)*f/2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.lineTo(d.x,d.y);ctx.closePath();ctx.fillStyle=style;ctx.fill();};
  // 衛星側 a0 → 途中 a1 → 着弾点 a1*tail と薄れる縦グラデーション（着弾点で円の光に溶け込ませ、終端を直線に見せない）
  const band=(f,rgb,a0,a1,tail)=>{const g=ctx.createLinearGradient(e.sx,e.sy,e.cx,e.cy);g.addColorStop(0,'rgba('+rgb+','+a0+')');g.addColorStop(.72,'rgba('+rgb+','+a1+')');g.addColorStop(1,'rgba('+rgb+','+a1*tail+')');fill(f,g);};
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';satAlpha(alpha);
  // 光柱の本体：紫のオーラ → 持ち主の色 → 金 → 淡い金 → 白い芯
  band(1.4,satRgb(e.color),.1,.28,0); // （描画負荷対策で外側のオーラ3層を1層にまとめた）
  band(1,'255,236,165',.9,.84,.2);
  band(.34,'255,255,255',1,1,.5); // 淡い金と白い芯の間の層は省略（描画負荷対策）
  // 縁の輝線
  for(const sgn of [1,-1]){const a=P(0,sgn*topW*.5),b=P(.92,sgn*wAt(.92)*.5),g=ctx.createLinearGradient(a.x,a.y,b.x,b.y);g.addColorStop(0,'rgba(255,246,208,.95)');g.addColorStop(1,'rgba(255,246,208,.1)');ctx.strokeStyle=g;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  // 光柱を降りていく細い光の筋
  for(let k=0;k<7;k++){const f=(satRand(k+20)-.5)*.8,u0=(t*(.9+satRand(k)*.7)+satRand(k+40))%1,u1=Math.min(1,u0+.1);const a=P(u0,wAt(u0)*f/2),b=P(u1,wAt(u1)*f/2);satAlpha(alpha*.8*Math.sin(u0*Math.PI));ctx.strokeStyle='#ffffff';ctx.lineWidth=1.4+satRand(k+60)*1.4;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  // 光柱に巻きつく二重螺旋
  for(let k=0;k<2;k++){
    ctx.beginPath();
    for(let i=0;i<=45;i++){const u=i/45*.95,q=P(u,Math.sin(u*38-t*10+k*Math.PI)*wAt(u)*.3);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y);}
    ctx.strokeStyle=k?'#d9f6ff':'#ffffff';satAlpha(alpha*(k?.6:.85));ctx.lineWidth=k?1.2:1.6;ctx.stroke();
  }
  // 地上から天へ昇る光の粒
  for(let i=0;i<16;i++){
    const u=1-((t*(.35+satRand(i)*.4)+satRand(i+3))%1),q=P(u,(satRand(i+5)-.5)*wAt(u)*.9),tw=.5+.5*Math.sin(t*8+i*2.1);
    satAlpha(alpha*(.35+.65*tw)*(.35+.65*u));ctx.fillStyle=i%4===0?SAT_CYAN:'#ffffff';
    if(i%3===0){satStar(q.x,q.y,2.2+2.6*satRand(i+7),t);ctx.fill();}else{ctx.beginPath();ctx.arc(q.x,q.y,1+1.3*satRand(i+7),0,TAU);ctx.fill();}
  }
  ctx.restore();
}
function drawSatelliteCannon(e){
  const R=SAT_RADIUS,t=state.clock;
  SAT_GOLD=e.color;SAT_MAIN_RGB=satRgb(e.color);SAT_PALE='rgb('+satRgb(e.color).split(',').map(v=>Math.round(+v+(255-v)*.7)).join(',')+')';
  ctx.save();ctx.lineCap='round';
  if(e.phase==='link'){ // 追尾中：衛星から手番キャラへ細い照準線と小さな天球儀
    drawSatelliteBody(e.sx,e.sy,e.color,0);
    ctx.strokeStyle=SAT_GOLD;satAlpha(.55);ctx.lineWidth=1.4;ctx.setLineDash([3,7]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.moveTo(e.sx,e.sy+10);ctx.lineTo(e.rx,e.ry);ctx.stroke();ctx.setLineDash([]);
    ctx.save();ctx.translate(e.rx,e.ry);
    satGlow(0,0,34,'rgba('+SAT_MAIN_RGB+',.22)','rgba('+SAT_MAIN_RGB+',0)');
    ctx.strokeStyle=SAT_GOLD;satAlpha(.9);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,26,0,TAU);ctx.stroke();
    ctx.save();ctx.rotate(t*1.2);satAlpha(.8);ctx.lineWidth=1.6;for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(26,0);ctx.lineTo(i%2?32:37,0);ctx.stroke();}ctx.restore();
    ctx.save();ctx.rotate(-t*.9);ctx.setLineDash([2,6]);ctx.strokeStyle=SAT_CYAN;satAlpha(.7);ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,19,0,TAU);ctx.stroke();ctx.restore();
    satAlpha(.9);ctx.fillStyle='#ffffff';satStar(0,0,6,t);ctx.fill();
    ctx.restore();
  }else if(e.phase==='aim'){
    const p=clamp(e.t/SAT_AIM,0,1);
    drawSatelliteBody(e.sx,e.sy,e.color,p);
    drawSatelliteRealm(e,p,1,0);
    ctx.strokeStyle=SAT_GOLD; // 外側から縮んでくる収束リング
    satAlpha(.25+.6*p);ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.cx,e.cy,R*(1+.7*(1-p)),0,TAU);ctx.stroke();
    satAlpha(.5*p);ctx.lineWidth=1;ctx.beginPath();ctx.arc(e.cx,e.cy,R*(1+.35*(1-p)),0,TAU);ctx.stroke();
    // 衛星から照準円の中心へ：光の線と、降りていく光の粒
    ctx.strokeStyle=SAT_GOLD;satAlpha(.35+.5*p);ctx.lineWidth=1.2+1.4*p;ctx.beginPath();ctx.moveTo(e.sx,e.sy+10);ctx.lineTo(e.cx,e.cy);ctx.stroke();
    ctx.fillStyle='#fff';for(let i=0;i<7;i++){const u=(t*(.9+p)+i/7)%1;satAlpha(.4+.5*p);ctx.beginPath();ctx.arc(e.sx+(e.cx-e.sx)*u,e.sy+10+(e.cy-e.sy-10)*u,1.6+1.4*p,0,TAU);ctx.fill();}
    satAlpha(1);ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.lineWidth=4;ctx.lineJoin='round';ctx.strokeStyle='#1c1966';ctx.fillStyle=SAT_PALE;
    const label='SATELLITE '+Math.ceil((1-p)*SAT_AIM*10)/10+'s';ctx.strokeText(label,e.cx,e.cy-R-14);ctx.fillText(label,e.cx,e.cy-R-14);
  }else{
    const p=clamp(e.t/SAT_FIRE,0,1),life=e.t<=SAT_FIRE?1:clamp(1-(e.t-SAT_FIRE)/SAT_FADE,0,1),grow=clamp(e.t/.12,0,1),burst=clamp(1-e.t/.55,0,1);
    if(e.t<.26){const fl=1-e.t/.26;const g=ctx.createRadialGradient(e.cx,e.cy,0,e.cx,e.cy,560);g.addColorStop(0,'rgba(255,250,224,'+(.7*fl)+')');g.addColorStop(1,'rgba(255,224,140,'+(.28*fl)+')');ctx.fillStyle=g;ctx.fillRect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);} // 着弾の閃光
    drawSatelliteRealm(e,1,life,burst);
    // 広がる衝撃のリング
    for(let k=0;k<2;k++){const u=clamp((e.t-k*.18)/.6,0,1);if(u<=0||u>=1)continue;ctx.strokeStyle=k?'#b7a2ff':SAT_GOLD;satAlpha(life*(1-u)*.9);ctx.lineWidth=5*(1-u)+1.5;ctx.beginPath();ctx.arc(e.cx,e.cy,R*(1+.6*u),0,TAU);ctx.stroke();}
    if(e.t<=SAT_FIRE){const ph=(e.t%SAT_TICK)/SAT_TICK;ctx.strokeStyle=SAT_PALE;satAlpha((1-ph)*.55);ctx.lineWidth=3*(1-ph)+1;ctx.beginPath();ctx.arc(e.cx,e.cy,R*(.25+.72*ph),0,TAU);ctx.stroke();} // 継続ダメージの脈動
    drawSatelliteBeam(e,life*(.9+.1*Math.sin(t*50)),grow);
    // 着弾の核とレンズフレア
    {const sp=satRealmSprite(e.color),S=sp.core.width/SAT_SPRITE_SCALE*(grow+.01);satAlpha(life);ctx.drawImage(sp.core,e.cx-S/2,e.cy-S/2,S,S);} // 着弾の核（画像の使い回し）
    ctx.save();ctx.translate(e.cx,e.cy);ctx.rotate(t*.35);
    for(let k=0;k<2;k++){const L=R*(k?.7:1.15)*grow;ctx.save();ctx.rotate(k*Math.PI/4);
      ctx.strokeStyle=SAT_GOLD;satAlpha(life*.85);ctx.lineWidth=k?2.6:3.6;ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(L,0);ctx.moveTo(0,-L);ctx.lineTo(0,L);ctx.stroke();
      ctx.strokeStyle='#ffffff';satAlpha(life);ctx.lineWidth=k?1:1.6;ctx.beginPath();ctx.moveTo(-L*.85,0);ctx.lineTo(L*.85,0);ctx.moveTo(0,-L*.85);ctx.lineTo(0,L*.85);ctx.stroke();ctx.restore();}
    ctx.restore();
    drawSatelliteBody(e.sx,e.sy,e.color,1,life);
  }
  ctx.restore();
}

const ex2DrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!EX2_FRIENDSHIP_KINDS.includes(e.type))return ex2DrawPrevious(e);
  if(e.type==='multiLock')drawMultiLock(e);
  else if(e.type==='railgun')drawRailgun(e);
  else if(e.type==='beamSaber')drawBeamSaber(e);
  else drawSatelliteCannon(e);
};

// ===========================================================================
// (3) 旧 friendship-ex3.js
// ===========================================================================
// 友情コンボ追加分(3)：パワーフィールド ＋ アルティメットの演出（審判のスピナー・パワーフィールド・無敵バリア）
// friendship.js の仕組み（spawnNewFriendship / updateNewFriendship / drawNewFriendship）に連結する。
// パワーフィールドの効果判定・ターン管理は ultimate.js（addPowerField / ultimateDirectMultiplier / ultimateNextTurn）。
// （このファイル内の(2)の後）
const EX3_FRIENDSHIP_KINDS=['powerField','ultSpinner','friendField']; // friendField：友情フィールド（v26r）
NEW_COMBOS.push(...EX3_FRIENDSHIP_KINDS);
// 審判のスピナー（フィロソフィア）：停止後、毒状態の敵それぞれへスピナーを放つ。
// 貫通弾のように狙った敵へ真っ直ぐ飛び、敵に当たっても減速せずに通り抜け、そのまま画面外まで直進する（別の敵を狙い直さない）。
// 敵に重なっている間は SPINNER.interval 秒ごとに重複ヒット（1体につき最大 SPINNER.maxHits 回）。通り道の他の敵にも当たる。
const SPINNER={speed:780,interval:.05,maxHits:6,r:40,fade:.2,margin:60};
const ex3SpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind!=='powerField'&&f.kind!=='friendField')return ex3SpawnPrevious(owner,f,carrier,damage);
  // 友情フィールド（v26r）：パワーフィールドと同じ展開で、効果は範囲内のキャラ（自身含む）の友情×1.5（ultimate.js の friendFieldMultiplier）
  const fieldKind=f.kind==='friendField'?'friend':'power';
  // 同じキャラの同じ種類のフィールドは1ショットに1つ（友情コンボ×2でも重ねない）
  if((state.powerFields||[]).some(p=>p.source===owner.id&&p.untilTurn===state.turn&&(p.kind||'power')===fieldKind))return true;
  addPowerField(owner.x,owner.y,f.radius??(fieldKind==='friend'?FRIEND_FIELD:POWER_FIELD).radius,owner.color,state.turn,owner.id,fieldKind);
  tone(520,.18,'triangle',.03,0,780);
  return true;
};

const ex3UpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(e.type!=='ultSpinner')return ex3UpdatePrevious(e,dt);
  let alive=false;
  for(const s of e.spinners){
    if(s.done){s.fade+=dt;if(s.fade<SPINNER.fade)alive=true;continue;}
    alive=true;
    if(s.delay>0){s.delay-=dt;s.x=e.owner.x;s.y=e.owner.y;continue;}
    s.t+=dt;s.spin+=dt*30;
    s.x+=Math.cos(s.ang)*SPINNER.speed*dt;s.y+=Math.sin(s.ang)*SPINNER.speed*dt;
    s.trail.push({x:s.x,y:s.y});if(s.trail.length>8)s.trail.shift();
    s.hitLog=s.hitLog||new Map();
    for(const enemy of state.enemies){
      if(!targetable(enemy)||Math.hypot(enemy.x-s.x,enemy.y-s.y)>enemy.r+SPINNER.r*.7)continue;
      const rec=s.hitLog.get(enemy)||{n:0,wait:0};
      rec.wait-=dt;
      if(rec.wait<=0&&rec.n<SPINNER.maxHits){
        rec.n++;rec.wait=SPINNER.interval;s.hits++;
        damageEnemy(enemy,e.damage,true,{owner:e.owner,charge:.3,hit:{x:s.x,y:s.y,radius:SPINNER.r}});
        burst(s.x,s.y,'#ffffff',4,220);burst(s.x,s.y,e.color,4,200);tone(1100+rec.n*70,.04,'triangle',.012);
      }
      s.hitLog.set(enemy,rec);
    }
    const m=SPINNER.margin;
    if(s.x<-m||s.x>WIDTH+m||s.y<-m||s.y>HEIGHT+m)s.done=true;
  }
  return alive;
};

// スピナーの見た目：3枚羽根のハンドスピナー（中央ベアリング＋各羽根の先にリング）。回転のブレを残像で表現。
function drawSpinnerBlade(x,y,spin,color,alpha){
  const R=SPINNER.r,arm=R*.62,lobe=R*.38;
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;
  // 回転の残像ディスク
  const blur=ctx.createRadialGradient(0,0,R*.3,0,0,R+4);blur.addColorStop(0,'rgba(255,255,255,0)');blur.addColorStop(.75,color+'33');blur.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=blur;ctx.beginPath();ctx.arc(0,0,R+4,0,TAU);ctx.fill();
  for(let g=2;g>=0;g--){
    ctx.save();ctx.rotate(spin-g*.32);ctx.globalAlpha=alpha*(g?.18/g:1);
    // 本体（3つの羽根をつないだ丸みのある形）
    ctx.beginPath();
    for(let i=0;i<3;i++){const a=i*TAU/3;ctx.moveTo(Math.cos(a)*arm+lobe,Math.sin(a)*arm);ctx.arc(Math.cos(a)*arm,Math.sin(a)*arm,lobe,0,TAU);}
    ctx.moveTo(R*.36,0);ctx.arc(0,0,R*.36,0,TAU);
    ctx.fillStyle=color;if(!g){ctx.shadowColor=color;ctx.shadowBlur=16;}ctx.fill();ctx.shadowBlur=0;
    for(let i=0;i<3;i++){const a=i*TAU/3+TAU/6;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a-.5)*arm*.95,Math.sin(a-.5)*arm*.95);ctx.quadraticCurveTo(Math.cos(a)*arm*.45,Math.sin(a)*arm*.45,Math.cos(a+.5)*arm*.95,Math.sin(a+.5)*arm*.95);ctx.closePath();ctx.fill();}
    if(!g){
      ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,255,255,.75)';
      for(let i=0;i<3;i++){const a=i*TAU/3,cx=Math.cos(a)*arm,cy=Math.sin(a)*arm;
        // 羽根先の重り（金属リング）
        const mg=ctx.createRadialGradient(cx-2,cy-2,1,cx,cy,lobe*.62);mg.addColorStop(0,'#ffffff');mg.addColorStop(1,'#a9b0be');
        ctx.fillStyle=mg;ctx.beginPath();ctx.arc(cx,cy,lobe*.62,0,TAU);ctx.fill();ctx.stroke();
        ctx.fillStyle=color;ctx.beginPath();ctx.arc(cx,cy,lobe*.26,0,TAU);ctx.fill();}
      // 中央ベアリング
      const cg=ctx.createRadialGradient(-2,-2,1,0,0,R*.3);cg.addColorStop(0,'#ffffff');cg.addColorStop(1,'#c4c9d4');
      ctx.fillStyle=cg;ctx.beginPath();ctx.arc(0,0,R*.3,0,TAU);ctx.fill();ctx.stroke();
      ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,R*.12,0,TAU);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
function drawUltSpinner(e){
  for(const s of e.spinners){
    if(s.delay>0)continue;
    const alpha=s.done?Math.max(0,1-s.fade/SPINNER.fade):1;
    ctx.save();ctx.lineCap='round';
    for(let i=1;i<s.trail.length;i++){const k=i/s.trail.length;ctx.globalAlpha=alpha*k*.35;ctx.strokeStyle=e.color;ctx.lineWidth=SPINNER.r*1.1*k;ctx.beginPath();ctx.moveTo(s.trail[i-1].x,s.trail[i-1].y);ctx.lineTo(s.trail[i].x,s.trail[i].y);ctx.stroke();}
    ctx.restore();
    drawSpinnerBlade(s.x,s.y,s.spin,e.color,alpha);
  }
}
const ex3DrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(e.type!=='ultSpinner')return ex3DrawPrevious(e);
  drawUltSpinner(e);
};

// パワーフィールド（敵・味方より下に描く）
// 構成：外側の発光リング → 回転する紋章リング（刻印と菱形のノード）→ 内側の逆回転セグメント → 床の六角格子 → 立ち昇る光の粒 → 周期的な波動 → 中央の紋章（上向きの剣と山形）
const pfRand=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const pfRgba=(hex,a)=>'rgba('+satRgb(hex)+','+a+')';
function drawPowerFieldEmblem(ctx,color,size,alpha){
  ctx.save();ctx.globalAlpha=alpha;ctx.lineJoin='round';
  // 上向きの剣
  ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*.13,-size*.62);ctx.lineTo(size*.13,size*.3);ctx.lineTo(-size*.13,size*.3);ctx.lineTo(-size*.13,-size*.62);ctx.closePath();
  const g=ctx.createLinearGradient(0,-size,0,size*.3);g.addColorStop(0,'#ffffff');g.addColorStop(1,pfRgba(color,.9));ctx.fillStyle=g;ctx.fill();
  ctx.fillStyle=pfRgba(color,1);ctx.fillRect(-size*.36,size*.3,size*.72,size*.1);ctx.fillRect(-size*.07,size*.4,size*.14,size*.3);
  // 両脇の上昇シェブロン
  ctx.strokeStyle='#ffffff';ctx.lineWidth=size*.09;ctx.lineCap='round';
  for(const sx of [-1,1])for(let k=0;k<2;k++){const x=sx*size*.62,y=size*.15-k*size*.32;ctx.beginPath();ctx.moveTo(x-size*.17,y+size*.12);ctx.lineTo(x,y-size*.04);ctx.lineTo(x+size*.17,y+size*.12);ctx.stroke();}
  ctx.restore();
}
// 友情フィールド（v26r）の紋章：2つの輪が結び合う「絆」の印＋左右の上昇シェブロン（パワーフィールドの剣の代わり）
function drawFriendFieldEmblem(ctx,color,size,alpha){
  ctx.save();ctx.globalAlpha=alpha;ctx.lineCap='round';
  const r=size*.42,dx=size*.26;
  for(const [sx,c] of [[-1,'#ffffff'],[1,pfRgba(color,1)]]){ctx.strokeStyle=c;ctx.lineWidth=size*.13;ctx.beginPath();ctx.arc(sx*dx,-size*.12,r,0,TAU);ctx.stroke();}
  // 重なり部分は白い輪を上に描き直して、鎖のように結ばれて見せる
  ctx.strokeStyle='#ffffff';ctx.lineWidth=size*.13;ctx.beginPath();ctx.arc(-dx,-size*.12,r,-.55,.55);ctx.stroke();
  ctx.strokeStyle='#ffffff';ctx.lineWidth=size*.09;
  for(const sx of [-1,1])for(let k=0;k<2;k++){const x=sx*size*.95,y=size*.25-k*size*.32;ctx.beginPath();ctx.moveTo(x-size*.17,y+size*.12);ctx.lineTo(x,y-size*.04);ctx.lineTo(x+size*.17,y+size*.12);ctx.stroke();}
  ctx.restore();
}
// 動かない部分は色と大きさごとに1度だけ画像にして貼る（12/23・描画の軽量化）。毎フレーム描くのは、波動・回る刻印と弧・光の粒だけ
// 床：中心は淡く、縁に向かって色が濃くなるドーム＋外側の発光リング＋紋章リングの2本の円
function paintFieldFloor(g,R,c){
  const base=g.createRadialGradient(0,0,0,0,0,R);base.addColorStop(0,pfRgba(c,.05));base.addColorStop(.7,pfRgba(c,.1));base.addColorStop(.93,pfRgba(c,.26));base.addColorStop(1,pfRgba(c,0));
  g.fillStyle=base;g.beginPath();g.arc(0,0,R,0,TAU);g.fill();
  g.save();g.shadowColor=c;g.shadowBlur=18;g.strokeStyle=c;g.lineWidth=3.5;g.beginPath();g.arc(0,0,R,0,TAU);g.stroke();g.restore();
  g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.2;g.beginPath();g.arc(0,0,R-3,0,TAU);g.stroke();
  g.strokeStyle=pfRgba(c,.85);g.lineWidth=1.4;for(const k of [.86,.79]){g.beginPath();g.arc(0,0,R*k,0,TAU);g.stroke();}
}
// 六角格子（円の内側だけ）
function paintFieldGrid(g,R,c){
  g.beginPath();g.arc(0,0,R*.9,0,TAU);g.clip();g.strokeStyle=c;g.lineWidth=1;
  const hs=22,hh=hs*Math.sqrt(3),rows=Math.ceil(R/hh)+1,cols=Math.ceil(R/(hs*1.5))+1;
  for(let row=-rows;row<=rows;row++)for(let col=-cols;col<=cols;col++){
    const cx=col*hs*1.5,cy=row*hh+(col&1?hh/2:0);if(Math.hypot(cx,cy)>R)continue;
    g.beginPath();for(let i=0;i<6;i++){const an=i*Math.PI/3,x=cx+Math.cos(an)*hs*.92,y=cy+Math.sin(an)*hs*.92;if(i)g.lineTo(x,y);else g.moveTo(x,y);}g.closePath();g.stroke();}
}
function drawPowerFields(){
  for(const f of state.powerFields||[]){
    const friend=f.kind==='friend'; // 友情フィールド（v26r）：紋章と札だけ変える
    const t=state.clock,age=t-f.born,grow=1-Math.pow(1-Math.min(1,age/.35),3),R=f.r*grow,c=f.color,r=f.r;
    if(R<2)continue;
    ctx.save();ctx.translate(f.x,f.y);
    // 床と六角格子（格子はゆっくり脈動）。広がっている間だけ、同じ画像を伸ばして貼る
    ctx.save();if(grow<1)ctx.scale(grow,grow);const stretch=grow<1;
    pasteBody('field'+r+c,[-r-28,-r-28,r*2+56,r*2+56],g=>paintFieldFloor(g,r,c),{stretch});
    ctx.globalAlpha=.13+.05*Math.sin(t*2);pasteBody('fieldGrid'+r+c,[-r*.9,-r*.9,r*1.8,r*1.8],g=>paintFieldGrid(g,r,c),{stretch});
    ctx.restore();
    // 周期的な波動（中心から縁へ）
    for(let k=0;k<2;k++){const u=((t*.55+k*.5)%1);ctx.strokeStyle=pfRgba(c,.45*(1-u));ctx.lineWidth=2+4*(1-u);ctx.beginPath();ctx.arc(0,0,R*(.15+.85*u),0,TAU);ctx.stroke();}
    // 紋章リング：刻印（短い線）と菱形のノードが回転。同じ太さ・同じ色のものはまとめて1回で描く
    ctx.save();ctx.rotate(t*.35);ctx.strokeStyle=pfRgba(c,.85);
    for(const major of [true,false]){ctx.lineWidth=major?2:1;ctx.beginPath();for(let i=0;i<48;i++){if((i%4===0)!==major)continue;const an=i*TAU/48,r0=R*.8,r1=R*(major?.86:.83);ctx.moveTo(Math.cos(an)*r0,Math.sin(an)*r0);ctx.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);}ctx.stroke();}
    ctx.beginPath();for(let i=0;i<6;i++){const an=i*TAU/6,x=Math.cos(an),y=Math.sin(an),m=R*.825;ctx.moveTo(x*m+y*9,y*m-x*9);ctx.lineTo(x*(m+6),y*(m+6));ctx.lineTo(x*m-y*9,y*m+x*9);ctx.lineTo(x*(m-6),y*(m-6));ctx.closePath();}
    ctx.fillStyle='#ffffff';ctx.strokeStyle=c;ctx.lineWidth=2;ctx.fill();ctx.stroke();
    ctx.restore();
    // 内側の逆回転セグメント（3本の弧）
    ctx.save();ctx.rotate(-t*.8);ctx.lineCap='round';
    for(const [m,from,span,width,color] of [[.5,0,.62,4,pfRgba(c,.7)],[.44,.15,.45,1.2,'rgba(255,255,255,.7)']]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();for(let i=0;i<3;i++){const a0=i*TAU/3+from;ctx.moveTo(Math.cos(a0)*R*m,Math.sin(a0)*R*m);ctx.arc(0,0,R*m,a0,a0+TAU/3*span);}ctx.stroke();}
    ctx.restore();
    // 立ち昇る光の粒：濃さを6段階にそろえ、同じ色と濃さの粒をまとめて描く
    const motes=new Map();
    for(let i=0;i<26;i++){const u=(t*.45+pfRand(i))%1,level=Math.round(Math.sin(u*Math.PI)*6);if(!level)continue;
      const an=pfRand(i+50)*TAU,rr=R*Math.sqrt(pfRand(i+90))*.88,key=level*2+(i%3?0:1);if(!motes.has(key))motes.set(key,[]);motes.get(key).push([Math.cos(an)*rr,Math.sin(an)*rr-u*36,1.2+pfRand(i+7)*1.6]);}
    for(const [key,list] of motes){ctx.globalAlpha=(key>>1)/6*.85;ctx.fillStyle=key&1?c:'#ffffff';ctx.beginPath();for(const [x,y,s] of list){ctx.moveTo(x+s,y);ctx.arc(x,y,s,0,TAU);}ctx.fill();}
    // 中央の光と紋章（光は濃さ、紋章は大きさがゆっくり脈動）
    ctx.save();if(stretch)ctx.scale(grow,grow);ctx.globalAlpha=(.35+.1*Math.sin(t*4))/.45;
    pasteBody('fieldGlow'+r+c,[-r*.32,-r*.32,r*.64,r*.64],g=>{const glow=g.createRadialGradient(0,0,0,0,0,r*.32);glow.addColorStop(0,pfRgba(c,.45));glow.addColorStop(1,pfRgba(c,0));g.fillStyle=glow;g.beginPath();g.arc(0,0,r*.32,0,TAU);g.fill();},{stretch});
    ctx.restore();
    ctx.save();const beat=(24+2*Math.sin(t*3))/26;ctx.globalAlpha=.92;ctx.scale(beat,beat);
    pasteBody('fieldEmblem'+friend+c,[-34,-30,68,60],g=>(friend?drawFriendFieldEmblem:drawPowerFieldEmblem)(g,c,26,1),{stretch:true});
    ctx.restore();ctx.globalAlpha=1;
    // 出現時の閃光
    if(age<.5){const k=1-age/.5;ctx.strokeStyle='rgba(255,255,255,'+k+')';ctx.lineWidth=6*k;ctx.beginPath();ctx.arc(0,0,R*(1+.15*(1-k)),0,TAU);ctx.stroke();}
    // 表示：倍率（上側の縁に札）
    const label=friend?'FRIEND ×'+FRIEND_FIELD.mult:'ATK ×1.5'; // 残りターンの表記はなし（v15）
    ctx.translate(0,-R-2);
    pasteBody('fieldLabel'+label+c,[-60,-12,120,24],g=>{
      g.font='bold 12px Arial';const w=g.measureText(label).width+18;
      g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(-w/2,-10,w,20,10):g.rect(-w/2,-10,w,20);g.fill();
      g.strokeStyle='#ffffff';g.lineWidth=1.5;g.stroke();g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.fillText(label,0,0);});
    ctx.restore();
  }
}
// アルティメットの重ね描き（マサムネの無敵バリア。v19 まではマエストロ）
function drawUltimateOverlay(){
  const m=state.units[state.activeUnit];
  if(m&&state.phase==='moving'&&!state.unitStopped&&ultimateSkillOn(m,'masamune')){
    ctx.save();const t=state.clock*6;
    ctx.globalAlpha=.25;ctx.fillStyle='#cfd9ff';ctx.beginPath();ctx.arc(m.x,m.y,m.r+16,0,TAU);ctx.fill();
    ctx.globalAlpha=.9;ctx.strokeStyle=m.color;ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<6;i++){const a=t*.3+i*TAU/6,b=a+TAU/6;ctx.moveTo(m.x+Math.cos(a)*(m.r+16),m.y+Math.sin(a)*(m.r+16));ctx.lineTo(m.x+Math.cos(b)*(m.r+16),m.y+Math.sin(b)*(m.r+16));}ctx.stroke();
    ctx.restore();
  }
}

// ===========================================================================
// (4) v19：新友情コンボ（12/06）
// ===========================================================================
// バブルチェーン／ツインヘリックスバレット／ウォールブーストボム／スパイラルレイ（トライデント・クロス）／チェイススフィア／ハイプラズマ／スピニングブレイド
// 仕様は 2026-12-06 の仕様書どおり（「調整ポイント」は採用していない）。定義（名前・説明）は data.js の FRIENDSHIP_KINDS。
// ウォールブーストボムの「手番キャラが対象の敵に触れたら爆発」は、起動時の initializeFriendshipContacts で onEnemyTouch に連結する。
// ハイプラズマの描画は rendering.js の drawPlasmaBeam（プラズマと共通）。
const V19_FRIENDSHIP_KINDS=['bubbleChain','twinHelix','wallBoostBomb','spiralRay','chaseSphere','highPlasma','spinningBlade'];
NEW_COMBOS.push(...V19_FRIENDSHIP_KINDS);
// バブルチェーン：泡 count 個を interval 秒ごとに放つ。spreadTime 秒は外へゆっくり広がり、その後は pull px 以内の最も近い敵へ引き寄せられる（最大 maxSpeed）。
// 敵か壁に触れる（または life 秒経つ）と半径 blast で爆発し、爆発範囲の泡は chainDelay 秒後に連鎖爆発。連鎖の段ごとの倍率 mults（5段目以降は最後の値）。
const BUBBLE_CHAIN={count:8,interval:.05,r:38,spreadSpeed:170,spreadTime:.35,pull:260,accel:380,maxSpeed:150,drift:-26,blast:120,chainDelay:.08,wallMargin:28,life:4,mults:[1,1.15,1.3,1.45,1.6],blastLife:.45};
// ツインヘリックスバレット：2発1組を pairs 組。中心軸の左右へ正弦波で振れる（最大幅 amp・波長 wave・発射から grow px で最大幅）。
const TWIN_HELIX={pairs:12,interval:.09,speed:980,r:12,amp:54,wave:150,grow:80};
// ウォールブーストボム：そのショットで触れた壁の面数（0〜4）ごとの威力倍率と爆発半径。
const WALL_BOOST_BOMB={mults:[1,7,13,19,25],radii:[90,125,160,195,230],flight:.35,fade:.35};
// スパイラルレイ：トライデントは敵方向±spread、クロスはX字。弾が壁に着弾した位置に砲台、delay 秒後に手番キャラに最も近い敵へビーム（弾の beamMult 倍）。
const SPIRAL_RAY={speed:1050,r:14,spread:32*Math.PI/180,delay:.9,width:34,beamMult:2,beamLife:.45,ringGap:76,wave:74};
// チェイススフィア：launch 秒直進した後、手番キャラの周囲（半径 orbit・角速度 spin）を目標にばね（spring・damping）で追従。停止後 vanish 秒で渦を描いて吸い込まれる。
const CHASE_SPHERE={r:48,speed:1250,launch:.28,orbit:104,spin:5.2,maxSpeed:1500,spring:70,damping:9,rehit:.25,vanish:.8,warp:150};
// ハイプラズマ：発動キャラと手番キャラを結ぶ直線を両方向へ壁まで延長。tick 秒ごとに線上の全ての敵へ。
const HIGH_PLASMA={width:7,tick:.12};
// スピニングブレイド：最低 min 発（停止後は rush 秒間隔で撃ち切る）、動いている間は interval 秒間隔で最大 max 発。刃は壁を wraps 回まですり抜ける。
const SPINNING_BLADE={min:9,max:13,interval:.32,rush:.08,speed:1150,r:26,wraps:4};

const v19Living=()=>state.enemies.filter(en=>targetable(en));
// 手番キャラ（またはランチャーで発射中のキャラ）が動いているか
const v19Moving=c=>!!c&&(c.launching||(state.phase==='moving'&&!state.unitStopped&&c===state.units[state.activeUnit]));
function v19Nearest(p,pool=v19Living()){let best=null,bd=Infinity;for(const en of pool){const d=enemyGap(en,p,p);if(d<bd){bd=d;best=en;}}return best;}
function v19Angle(carrier){const d=Math.hypot(carrier.vx,carrier.vy)>.01?carrier:state.shotDirection||{vx:0,vy:-1};return Math.atan2(d.vy,d.vx);}
const v19Outside=(p,m=0)=>p.x<FIELD.left-m||p.x>FIELD.right+m||p.y<FIELD.top-m||p.y>FIELD.bottom+m;
// 貫通弾の判定：from→to の線分（半径 r）。同じ弾は同じ敵に1回だけ（rec にヒット済みの敵を記録）。後から弱点に重なったら弱点ぶんを一度だけ追加。
function v19PierceHit(e,rec,from,to,r,mult=1,charge=.35){
  for(const en of v19Living()){
    if(enemyGap(en,from,to)>r)continue;
    const hit={from,to:{x:to.x,y:to.y},radius:r};
    if(rec.has(en.id)){weakFollowUp(rec,en,e.damage*mult,hit,{owner:e.owner});continue;}
    rec.add(en.id);damageEnemy(en,e.damage*mult,true,{owner:e.owner,charge,hit});weakFollowMark(rec,en,hit);
  }
}
// ウォールブーストボムの対象：ボス（複数ならHPが最も高いボス）、いなければ現在HPが最も高い敵
function wallBombTarget(){
  const pool=v19Living(),bosses=pool.filter(en=>en.boss),list=bosses.length?bosses:pool;
  let best=null;for(const en of list)if(!best||en.hp>best.hp)best=en;return best;
}

// ---------------------------------------------------------------------------
// 発射
// ---------------------------------------------------------------------------
const v19SpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(!V19_FRIENDSHIP_KINDS.includes(f.kind))return v19SpawnPrevious(owner,f,carrier,damage);
  const e={type:f.kind,side:'ally',owner,ownerId:owner.id,carrier,x:owner.x,y:owner.y,color:owner.color,damage,age:0};
  if(f.kind==='bubbleChain')Object.assign(e,{bubbles:[],emitted:0,wait:0,base:Math.random()*TAU,blasts:[]});
  else if(f.kind==='twinHelix'){
    // 手番キャラの進行方向へ。手番キャラが止まっている場合は、発動キャラから最も近い敵の方向へ。
    const target=v19Moving(carrier)?null:v19Nearest(owner),ang=target?Math.atan2(target.y-owner.y,target.x-owner.x):v19Angle(carrier);
    Object.assign(e,{ang,dx:Math.cos(ang),dy:Math.sin(ang),nx:-Math.sin(ang),ny:Math.cos(ang),bullets:[],emitted:0,wait:0});
  }else if(f.kind==='wallBoostBomb'){
    const target=wallBombTarget();
    if(!target){showFriendshipActivation(owner.x,owner.y,e.color,FRIENDSHIP_KINDS.wallBoostBomb.label);return true;}
    // 同じ発動キャラの爆弾は1ショットに1個まで。再発動した場合は対象を更新する（壁面数は爆発の時点で数える）。
    state.wallBombs??=new Map();const old=state.wallBombs.get(owner.id);
    if(old&&old.turn===state.turn&&!old.done){
      if(old.target!==target){old.from={x:old.bx,y:old.by};old.target=target;old.phase='fly';old.t=0;old.touched=false;}
      old.damage=damage;old.pulse=1;ring(old.bx,old.by,old.color,40,.3);return true;
    }
    Object.assign(e,{turn:state.turn,target,phase:'fly',t:0,from:{x:owner.x,y:owner.y},bx:owner.x,by:owner.y,touched:false,done:false,fizzle:false,fade:0,pulse:1,anchor:Math.random()*TAU});
    state.wallBombs.set(owner.id,e);
  }else if(f.kind==='spiralRay'){
    let angles;
    if(f.count===4)angles=[-3,-1,1,3].map(k=>k*Math.PI/4); // クロス：X字の4方向
    else{const t=v19Nearest(owner),base=t?Math.atan2(t.y-owner.y,t.x-owner.x):v19Angle(carrier);angles=[-1,0,1].map(k=>base+k*SPIRAL_RAY.spread);}
    Object.assign(e,{bullets:angles.map(a=>({x:owner.x,y:owner.y,dx:Math.cos(a),dy:Math.sin(a),hits:new Set(),trail:[],spin:Math.random()*TAU})),turrets:[],beams:[]});
  }else if(f.kind==='chaseSphere'){
    const a=v19Angle(carrier);
    Object.assign(e,{phase:'launch',t:0,vx:Math.cos(a)*CHASE_SPHERE.speed,vy:Math.sin(a)*CHASE_SPHERE.speed,theta:a+Math.PI,last:{x:carrier.x,y:carrier.y},contacts:new Map(),trail:[],scale:1,spin:0,vr:CHASE_SPHERE.orbit});
  }else if(f.kind==='highPlasma')Object.assign(e,{source:owner,width:HIGH_PLASMA.width,wait:0,line:null,ghosts:[],ghostWait:0});
  else if(f.kind==='spinningBlade')Object.assign(e,{fired:0,wait:0,blades:[],spin:0,flash:0});
  queueEffect(e);tone(680,.14,'triangle',.03,0,980);return true;
};

// ---------------------------------------------------------------------------
// 更新
// ---------------------------------------------------------------------------
function bubbleExplode(e,b){
  if(b.popped)return;b.popped=true;
  const C=BUBBLE_CHAIN,mult=C.mults[Math.min(C.mults.length-1,b.depth)],p={x:b.x,y:b.y};
  for(const en of v19Living())if(enemyGap(en,p,p)<=C.blast)damageEnemy(en,e.damage*mult,true,{owner:e.owner,charge:.5,hit:{x:p.x,y:p.y,radius:C.blast}});
  e.blasts.push({x:p.x,y:p.y,age:0,depth:b.depth,seed:Math.random()*TAU});
  // 爆発範囲に入っている泡は少し遅れて連鎖（同じ泡は二重に爆発しない）
  for(const o of e.bubbles)if(!o.popped&&o.pending==null&&Math.hypot(o.x-p.x,o.y-p.y)<=C.blast+o.r){o.pending=C.chainDelay;o.depth=b.depth+1;}
  if(b.depth>0)floatingText(p.x,p.y-24,'CHAIN '+(b.depth+1),e.color,12);
  burst(p.x,p.y,'#dff6ff',8,180);tone(560+Math.min(b.depth,4)*110,.08,'sine',.02,0,300);
}
function updateBubbleChain(e,dt){
  const C=BUBBLE_CHAIN,o=e.owner;
  e.wait-=dt;
  while(e.emitted<C.count&&e.wait<=0){
    const a=e.base+e.emitted*TAU/C.count;
    e.bubbles.push({x:o.x+Math.cos(a)*(o.r+6),y:o.y+Math.sin(a)*(o.r+6),vx:Math.cos(a)*C.spreadSpeed,vy:Math.sin(a)*C.spreadSpeed,age:0,depth:0,pending:null,popped:false,r:C.r,wob:Math.random()*TAU});
    e.emitted++;e.wait+=C.interval;tone(900+e.emitted*40,.04,'sine',.012);
  }
  for(const b of e.bubbles){
    if(b.popped)continue;
    if(b.pending!=null){b.pending-=dt;if(b.pending<=0)bubbleExplode(e,b);continue;}
    b.age+=dt;b.wob+=dt*3;
    const from={x:b.x,y:b.y};
    if(b.age<C.spreadTime){const k=Math.exp(-3.5*dt);b.vx*=k;b.vy*=k;}
    else{
      const t=v19Nearest(b),d=t?enemyGap(t,b,b):Infinity;
      if(t&&d<=C.pull){const l=Math.hypot(t.x-b.x,t.y-b.y)||1;b.vx+=(t.x-b.x)/l*C.accel*dt;b.vy+=(t.y-b.y)/l*C.accel*dt;}
      else{b.vx+=-b.vx*2*dt;b.vy+=(C.drift-b.vy)*2*dt;} // 近くに敵がいない泡は少し上へ漂う
      const sp=Math.hypot(b.vx,b.vy);if(sp>C.maxSpeed){b.vx*=C.maxSpeed/sp;b.vy*=C.maxSpeed/sp;}
    }
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    let hit=v19Living().some(en=>enemyGap(en,from,b)<=b.r);
    // 放った直後（広がっている間）は壁で割れず、壁から wallMargin px 手前で止まる（発動キャラが壁際でも泡がすぐ割れないように）
    if(!hit&&b.age<C.spreadTime){const m=b.r+C.wallMargin,x=clamp(b.x,FIELD.left+m,FIELD.right-m),y=clamp(b.y,FIELD.top+m,FIELD.bottom-m);if(x!==b.x){b.x=x;b.vx=0;}if(y!==b.y){b.y=y;b.vy=0;}}
    else if(!hit&&(b.x-b.r<=FIELD.left||b.x+b.r>=FIELD.right||b.y-b.r<=FIELD.top||b.y+b.r>=FIELD.bottom)){hit=true;b.x=clamp(b.x,FIELD.left+b.r*.6,FIELD.right-b.r*.6);b.y=clamp(b.y,FIELD.top+b.r*.6,FIELD.bottom-b.r*.6);}
    if(hit||b.age>=C.life)bubbleExplode(e,b);
  }
  for(const bl of e.blasts)bl.age+=dt;
  e.blasts=e.blasts.filter(bl=>bl.age<C.blastLife);
  return e.emitted<C.count||e.bubbles.some(b=>!b.popped)||e.blasts.length>0;
}
function updateTwinHelix(e,dt){
  const C=TWIN_HELIX,o=e.owner;
  e.wait-=dt;
  while(e.emitted<C.pairs&&e.wait<=0){
    for(const ph of [0,Math.PI])e.bullets.push({s:0,ph,pair:e.emitted,ox:o.x,oy:o.y,x:o.x,y:o.y,hits:new Set(),trail:[]});
    e.emitted++;e.wait+=C.interval;tone(1150,.03,'square',.01,0,1500);
  }
  e.bullets=e.bullets.filter(b=>{
    const from={x:b.x,y:b.y};b.s+=C.speed*dt;
    const off=Math.sin(b.s/C.wave*TAU+b.ph)*C.amp*Math.min(1,b.s/C.grow);
    b.x=b.ox+e.dx*b.s+e.nx*off;b.y=b.oy+e.dy*b.s+e.ny*off;
    b.trail.push({x:b.x,y:b.y});if(b.trail.length>7)b.trail.shift();
    v19PierceHit(e,b.hits,from,b,C.r,1,.25);
    return !v19Outside(b); // 壁に当たると消える（反射しない）
  });
  return e.emitted<C.pairs||e.bullets.length>0;
}
function wallBombAnchor(e){const t=e.target;return {x:t.x,y:t.y};} // 爆弾は敵の中心に設置
function wallBombExplode(e,at){
  if(e.done)return;e.done=true;
  const C=WALL_BOOST_BOMB,n=Math.min(4,state.wallSides?.size||0),R=C.radii[n],power=e.damage*C.mults[n],p={x:at.x,y:at.y};
  withDamageOwner(e.owner,()=>spawnExplosion('ally',p,v19Living(),{radius:R,maxHits:1,damage:power,color:e.color}));
  e.bx=p.x;e.by=p.y;e.blast={r:R,n};
  floatingText(p.x,p.y-Math.min(R*.5,90),'WALL BOOST ×'+C.mults[n],e.color,17);
  ring(p.x,p.y,e.color,R,.55);ring(p.x,p.y,'#ffd45c',R*.6,.4);burst(p.x,p.y,'#ffcf6a',18+n*6,240+n*20);
  state.shake=Math.max(state.shake,3+n*1.5);tone(120,.3,'sawtooth',.04,0,40);
}
// 手番キャラが敵に触れた時（onEnemyTouch から）：爆弾の付いた敵なら爆発。飛んでいる途中に触れた場合は付着した瞬間に爆発。
function wallBombTouch(unit,enemy){
  for(const e of state.wallBombs?.values()||[]){
    if(e.done||e.turn!==state.turn||e.carrier!==unit||e.target!==enemy)continue;
    if(e.phase==='fly')e.touched=true;else wallBombExplode(e,{x:enemy.x,y:enemy.y});
  }
}
function updateWallBoostBomb(e,dt){
  const C=WALL_BOOST_BOMB;e.pulse=Math.max(0,e.pulse-dt*3);
  if(e.done){e.fade+=dt;return e.fade<C.fade;}
  const t=e.target;
  if(!t.alive){wallBombExplode(e,{x:t.x,y:t.y});return true;} // 対象が爆発前に倒れた：その位置で爆発
  if(e.phase==='fly'){
    e.t+=dt;const k=Math.min(1,e.t/C.flight),q=1-(1-k)**2,end=wallBombAnchor(e);
    e.bx=e.from.x+(end.x-e.from.x)*q;e.by=e.from.y+(end.y-e.from.y)*q-Math.sin(k*Math.PI)*55;
    if(k>=1){e.phase='stuck';e.pulse=1;ring(end.x,end.y,e.color,t.r+18,.35);tone(300,.08,'square',.02,0,180);if(e.touched)wallBombExplode(e,{x:t.x,y:t.y});}
    return true;
  }
  const end=wallBombAnchor(e);e.bx=end.x;e.by=end.y;
  if(!v19Moving(e.carrier)){e.done=true;e.fizzle=true;burst(e.bx,e.by,'#9aa3ad',8,90);} // ショット中に触れなかった爆弾は不発で消える
  return true;
}
function fireSpiralBeam(e,tu){
  const C=SPIRAL_RAY,target=v19Nearest(e.carrier),aim=target||e.carrier; // 発射時点で手番キャラに最も近い敵（いなければ手番キャラの位置）
  let dx=aim.x-tu.x,dy=aim.y-tu.y,l=Math.hypot(dx,dy);
  if(l<1){dx=Math.cos(tu.aim);dy=Math.sin(tu.aim);l=1;}
  dx/=l;dy/=l;tu.aim=Math.atan2(dy,dx);
  const from={x:tu.x,y:tu.y},to=rayEnd(tu.x+dx*.5,tu.y+dy*.5,dx,dy),hit={from,to,radius:C.width/2};
  for(const en of v19Living())if(enemyGap(en,from,to)<=C.width/2)damageEnemy(en,e.damage*C.beamMult,true,{owner:e.owner,charge:.6,hit});
  e.beams.push({from,to,age:0,seed:Math.random()*10});
  ring(tu.x,tu.y,e.color,38,.3);state.shake=Math.max(state.shake,2.5);tone(300,.22,'sawtooth',.03,0,900);
}
function updateSpiralRay(e,dt){
  const C=SPIRAL_RAY;
  e.bullets=e.bullets.filter(b=>{
    const end=rayEnd(b.x,b.y,b.dx,b.dy),gap=Math.hypot(end.x-b.x,end.y-b.y),step=Math.min(C.speed*dt,gap),from={x:b.x,y:b.y};
    b.x+=b.dx*step;b.y+=b.dy*step;b.spin+=dt*16;
    b.trail.push({x:b.x,y:b.y});if(b.trail.length>8)b.trail.shift();
    v19PierceHit(e,b.hits,from,b,C.r,1,.4);
    if(step<gap-1e-6)return true;
    // 壁に着弾：その位置に砲台を設置
    e.turrets.push({x:end.x,y:end.y,t:0,fired:false,aim:Math.atan2(-b.dy,-b.dx)});
    ring(end.x,end.y,e.color,30,.3);burst(end.x,end.y,e.color,8,150);tone(520,.06,'square',.02,0,260);
    return false;
  });
  for(const tu of e.turrets){
    tu.t+=dt;if(tu.fired)continue;
    const target=v19Nearest(e.carrier),aim=target||e.carrier;
    if(aim){let d=Math.atan2(aim.y-tu.y,aim.x-tu.x)-tu.aim;d=Math.atan2(Math.sin(d),Math.cos(d));tu.aim+=d*Math.min(1,dt*14);}
    if(tu.t>=C.delay){tu.fired=true;fireSpiralBeam(e,tu);}
  }
  for(const bm of e.beams)bm.age+=dt;
  e.beams=e.beams.filter(bm=>bm.age<C.beamLife);
  return e.bullets.length>0||e.turrets.some(tu=>!tu.fired||tu.t<C.delay+C.beamLife)||e.beams.length>0;
}
// 敵の攻撃「スパイラルレイ」（v23・S-4〜。定義は data.js の ENEMY_ATTACKS.spiralRay）：友情のスパイラルレイと同じ動きで、狙う相手が味方キャラ。
//   count 方向へ等間隔に弾（ユニット）を撃ち、弾が壁に着弾した位置に砲台。砲台は delay 秒後、その砲台から一番近い味方キャラへビームを撃つ。
//   弾は味方を貫通し、弾・ビームとも当たった味方1体ごとに damage（同じ弾は同じ味方に1回）。描画は友情と同じ drawSpiralRay。
function spawnEnemySpiralRay(enemy,spec,damage,color){
  const n=Math.max(1,spec.count??6),base=-Math.PI/2+(Math.random()-.5)*TAU/n*.6;
  const bullets=Array.from({length:n},(_,i)=>{const a=base+i*TAU/n;return {x:enemy.x,y:enemy.y,dx:Math.cos(a),dy:Math.sin(a),hits:new Set(),trail:[],spin:Math.random()*TAU};});
  queueEffect({type:'enemySpiralRay',side:'enemy',x:enemy.x,y:enemy.y,color,damage,bullets,turrets:[],beams:[],age:0});
  tone(680,.14,'triangle',.03,0,980);
}
function nearestUnitTo(p){let best=null,bd=Infinity;for(const u of state.units){const d=Math.hypot(u.x-p.x,u.y-p.y);if(d<bd){bd=d;best=u;}}return best;}
function updateEnemySpiralRay(e,dt){
  const C=SPIRAL_RAY;
  e.bullets=e.bullets.filter(b=>{
    const end=rayEnd(b.x,b.y,b.dx,b.dy),gap=Math.hypot(end.x-b.x,end.y-b.y),step=Math.min(C.speed*dt,gap),from={x:b.x,y:b.y};
    b.x+=b.dx*step;b.y+=b.dy*step;b.spin+=dt*16;
    b.trail.push({x:b.x,y:b.y});if(b.trail.length>8)b.trail.shift();
    for(const u of state.units){
      if(b.hits.has(u.id)||segmentDistance(u,from,b)>C.r+u.r)continue;
      b.hits.add(u.id);damageTeam(e.damage,u.x,u.y,u);if(state.phase==='gameover')return false;
    }
    if(step<gap-1e-6)return true;
    e.turrets.push({x:end.x,y:end.y,t:0,fired:false,aim:Math.atan2(-b.dy,-b.dx)});
    ring(end.x,end.y,e.color,30,.3);burst(end.x,end.y,e.color,8,150);tone(520,.06,'square',.012,0,260);
    return false;
  });
  if(state.phase==='gameover')return false;
  for(const tu of e.turrets){
    tu.t+=dt;if(tu.fired)continue;
    const aim=nearestUnitTo(tu);
    if(aim){let d=Math.atan2(aim.y-tu.y,aim.x-tu.x)-tu.aim;d=Math.atan2(Math.sin(d),Math.cos(d));tu.aim+=d*Math.min(1,dt*14);}
    if(tu.t>=C.delay){
      tu.fired=true;
      // 発射時点でその砲台から一番近い味方キャラへ。ビームは壁まで伸び、線上の味方全員に当たる。
      const target=nearestUnitTo(tu);let dx=target?target.x-tu.x:Math.cos(tu.aim),dy=target?target.y-tu.y:Math.sin(tu.aim),l=Math.hypot(dx,dy);
      if(l<1){dx=Math.cos(tu.aim);dy=Math.sin(tu.aim);l=1;}
      dx/=l;dy/=l;tu.aim=Math.atan2(dy,dx);
      const from={x:tu.x,y:tu.y},to=rayEnd(tu.x+dx*.5,tu.y+dy*.5,dx,dy);
      e.beams.push({from,to,age:0,seed:Math.random()*10});
      ring(tu.x,tu.y,e.color,38,.3);state.shake=Math.max(state.shake,2.5);tone(300,.22,'sawtooth',.02,0,900);
      for(const u of state.units)if(segmentDistance(u,from,to)<=C.width/2+u.r){damageTeam(e.damage,u.x,u.y,u);if(state.phase==='gameover')return false;}
    }
  }
  for(const bm of e.beams)bm.age+=dt;
  e.beams=e.beams.filter(bm=>bm.age<C.beamLife);
  return e.bullets.length>0||e.turrets.some(tu=>!tu.fired||tu.t<C.delay+C.beamLife)||e.beams.length>0;
}
function updateChaseSphere(e,dt){
  const C=CHASE_SPHERE,c=e.carrier;e.spin+=dt*7;
  // ワープなどで手番キャラが瞬間移動したら、球も手番キャラの近くへ
  if(Math.hypot(c.x-e.last.x,c.y-e.last.y)>C.warp){e.x=c.x+Math.cos(e.theta)*C.orbit;e.y=c.y+Math.sin(e.theta)*C.orbit;e.vx*=.3;e.vy*=.3;e.trail=[];}
  e.last={x:c.x,y:c.y};
  const from={x:e.x,y:e.y};
  if(e.phase!=='vanish'&&!v19Moving(c)){e.phase='vanish';e.t=0;e.vr=Math.hypot(e.x-c.x,e.y-c.y);e.theta=Math.atan2(e.y-c.y,e.x-c.x);}
  if(e.phase==='launch'){
    e.t+=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;
    if(e.x<FIELD.left+C.r||e.x>FIELD.right-C.r)e.vx=-e.vx;if(e.y<FIELD.top+C.r||e.y>FIELD.bottom-C.r)e.vy=-e.vy;
    if(e.t>=C.launch){e.phase='follow';e.theta=Math.atan2(e.y-c.y,e.x-c.x);}
  }else if(e.phase==='follow'){
    e.theta+=C.spin*dt;
    const tx=c.x+Math.cos(e.theta)*C.orbit,ty=c.y+Math.sin(e.theta)*C.orbit;
    e.vx+=((tx-e.x)*C.spring-e.vx*C.damping)*dt;e.vy+=((ty-e.y)*C.spring-e.vy*C.damping)*dt;
    const sp=Math.hypot(e.vx,e.vy);if(sp>C.maxSpeed){e.vx*=C.maxSpeed/sp;e.vy*=C.maxSpeed/sp;}
    e.x+=e.vx*dt;e.y+=e.vy*dt;
  }else{
    // 停止後：半径を縮めながら渦を描いて手番キャラへ吸い込まれる（この間も攻撃判定あり）
    e.t+=dt;const k=Math.min(1,e.t/C.vanish);e.theta+=C.spin*1.8*dt;
    const R=e.vr*(1-k);e.x=c.x+Math.cos(e.theta)*R;e.y=c.y+Math.sin(e.theta)*R;e.scale=1-k*.8;
    if(k>=1){ring(c.x,c.y,e.color,52,.35);burst(c.x,c.y,e.color,10,140);return false;}
  }
  e.x=clamp(e.x,FIELD.left+4,FIELD.right-4);e.y=clamp(e.y,FIELD.top+4,FIELD.bottom-4);
  e.trail.push({x:e.x,y:e.y});if(e.trail.length>10)e.trail.shift();
  // 判定：触れた敵へ1ヒット。再ヒットは、一度判定から離れて rehit 秒経ってから。
  const r=C.r*e.scale,now=state.clock;
  for(const en of v19Living()){
    const rec=e.contacts.get(en.id);
    if(enemyGap(en,from,e)>r){if(rec?.inside){rec.inside=false;rec.left=now;}continue;}
    const hit={from,to:{x:e.x,y:e.y},radius:r};
    if(rec?.inside){weakFollowUp(e.contacts,en,e.damage,hit,{owner:e.owner});continue;}
    if(rec&&now-rec.left<C.rehit)continue;
    e.contacts.set(en.id,{inside:true,left:0});
    damageEnemy(en,e.damage,true,{owner:e.owner,charge:.45,hit});weakFollowMark(e.contacts,en,hit);
    burst(e.x,e.y,e.color,5,160);
  }
  return true;
}
// ハイプラズマの線：発動キャラ→手番キャラの直線を両方向へ壁まで。ほぼ重なっている時は手番キャラの進行方向。
function highPlasmaLine(e){
  const a=e.source,c=e.carrier;let dx=c.x-a.x,dy=c.y-a.y;const l=Math.hypot(dx,dy);
  if(l<4){const ang=v19Angle(c);dx=Math.cos(ang);dy=Math.sin(ang);}else{dx/=l;dy/=l;}
  return {a:rayEnd(a.x,a.y,-dx,-dy),b:rayEnd(a.x,a.y,dx,dy)};
}
function updateHighPlasma(e,dt){
  if(!v19Moving(e.carrier))return false; // 手番キャラが止まると終了
  e.line=highPlasmaLine(e);
  e.wait-=dt;
  if(e.wait<=0){
    e.wait+=HIGH_PLASMA.tick;const {a,b}=e.line,hit={from:a,to:b,radius:e.width/2};
    for(const en of v19Living())if(enemyGap(en,a,b)<=e.width/2)damageEnemy(en,e.damage,true,{owner:e.owner,charge:.45,hit});
  }
  // 残影（見た目のみ）
  for(const g of e.ghosts)g.life-=dt;e.ghosts=e.ghosts.filter(g=>g.life>0);
  e.ghostWait-=dt;if(e.ghostWait<=0){e.ghostWait=PLASMA_FX.ghostInterval;e.ghosts.push({a:{...e.line.a},b:{...e.line.b},life:PLASMA_FX.ghostLife,seed:Math.random()*1000});if(e.ghosts.length>PLASMA_FX.ghostMax)e.ghosts.shift();}
  return true;
}
function fireSpinningBlade(e){
  const c=e.carrier,t=v19Nearest(c),ang=t?Math.atan2(t.y-c.y,t.x-c.x):v19Angle(c); // 発射時点で手番キャラから最も近い敵へ（以後は向きを変えない）
  e.blades.push({x:c.x,y:c.y,dx:Math.cos(ang),dy:Math.sin(ang),hits:new Set(),wraps:0,spin:Math.random()*TAU,trail:[]});
  e.fired++;e.flash=.12;tone(1300,.05,'triangle',.016,0,700);
}
function updateSpinningBlade(e,dt){
  const C=SPINNING_BLADE,moving=v19Moving(e.carrier);e.spin+=dt*12;e.flash=Math.max(0,e.flash-dt);
  const limit=moving?C.max:C.min; // 止まった後は最低数まで撃ち切る
  if(e.fired<limit){
    if(!moving)e.wait=Math.min(e.wait,C.rush);
    e.wait-=dt;
    while(e.wait<=0&&e.fired<limit){fireSpinningBlade(e);e.wait+=moving?C.interval:C.rush;}
  }
  const W=FIELD.right-FIELD.left,H=FIELD.bottom-FIELD.top;
  e.blades=e.blades.filter(b=>{
    let travel=C.speed*dt;b.spin+=dt*24;
    while(travel>1e-6){
      const step=Math.min(travel,12),from={x:b.x,y:b.y};b.x+=b.dx*step;b.y+=b.dy*step;travel-=step;
      v19PierceHit(e,b.hits,from,b,C.r,1,.35);
      // 壁はすり抜けて反対側の壁の内側から出る（向きはそのまま）。wraps 回まで、その次の壁で消える。
      let wrapped=false;
      if(b.x<FIELD.left){b.x+=W;wrapped=true;}else if(b.x>FIELD.right){b.x-=W;wrapped=true;}
      if(b.y<FIELD.top){b.y+=H;wrapped=true;}else if(b.y>FIELD.bottom){b.y-=H;wrapped=true;}
      if(wrapped){b.wraps++;if(b.wraps>C.wraps)return false;b.trail=[];ring(b.x,b.y,e.color,24,.2);}
    }
    b.trail.push({x:b.x,y:b.y});if(b.trail.length>6)b.trail.shift();
    return true;
  });
  return e.fired<limit||e.blades.length>0;
}
const v19UpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!V19_FRIENDSHIP_KINDS.includes(e.type))return v19UpdatePrevious(e,dt);
  if(e.type==='bubbleChain')return updateBubbleChain(e,dt);
  if(e.type==='twinHelix')return updateTwinHelix(e,dt);
  if(e.type==='wallBoostBomb')return updateWallBoostBomb(e,dt);
  if(e.type==='spiralRay')return updateSpiralRay(e,dt);
  if(e.type==='chaseSphere')return updateChaseSphere(e,dt);
  if(e.type==='highPlasma')return updateHighPlasma(e,dt);
  return updateSpinningBlade(e,dt);
};
// ウォールブーストボムの接触（起動時に onEnemyTouch へ連結。simulation.js・friendship.js の連結より後）
const v19ContactsPrevious=initializeFriendshipContacts;
initializeFriendshipContacts=function(){
  v19ContactsPrevious();
  const v19TouchPrevious=onEnemyTouch;
  onEnemyTouch=function(unit,enemy){v19TouchPrevious(unit,enemy);if(state.phase==='moving')wallBombTouch(unit,enemy);};
};

// ---------------------------------------------------------------------------
// 描画
// ---------------------------------------------------------------------------
// 泡：半透明の球＋白いハイライト。連鎖待ち（爆発範囲に入った泡）は色が濃くなり、震えて膨らむ。
function drawBubbleChain(e){
  const C=BUBBLE_CHAIN;
  ctx.save();
  for(const bl of e.blasts){ // 爆発：水しぶきの輪と飛び散る小さな泡。連鎖が進むほど色が濃い
    const k=bl.age/C.blastLife,R=C.blast*(.35+.65*(1-(1-k)**3)),deep=Math.min(1,bl.depth/4);
    ctx.globalAlpha=(1-k)*(.18+.2*deep);ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(bl.x,bl.y,R,0,TAU);ctx.fill();
    ctx.globalAlpha=(1-k)*.9;ctx.strokeStyle=e.color;ctx.lineWidth=4*(1-k)+1.5;ctx.beginPath();ctx.arc(bl.x,bl.y,R,0,TAU);ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(bl.x,bl.y,R*.82,0,TAU);ctx.stroke();
    ctx.fillStyle='#ffffff';for(let i=0;i<10;i++){const a=bl.seed+i*TAU/10,d=R*(.6+.5*k);ctx.globalAlpha=(1-k)*.85;ctx.beginPath();ctx.arc(bl.x+Math.cos(a)*d,bl.y+Math.sin(a)*d,(3+i%3*1.5)*(1-k*.5),0,TAU);ctx.fill();}
  }
  for(const b of e.bubbles){
    if(b.popped)continue;
    const pend=b.pending!=null,deep=Math.min(1,b.depth/4),s=pend?1+.12*Math.sin(b.wob*14)+.1:1+.05*Math.sin(b.wob),r=b.r*s;
    const g=ctx.createRadialGradient(b.x-r*.35,b.y-r*.4,r*.1,b.x,b.y,r);
    g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.55,pfRgba(e.color,.12+.3*deep+(pend?.15:0)));g.addColorStop(1,pfRgba(e.color,.55+.35*deep));
    ctx.globalAlpha=1;ctx.fillStyle=g;ctx.beginPath();ctx.arc(b.x,b.y,r,0,TAU);ctx.fill();
    ctx.strokeStyle=pend?'#ffffff':e.color;ctx.lineWidth=pend?2.5:1.6;ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.arc(b.x,b.y,r*.7,3.5,4.4);ctx.stroke();
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(b.x+r*.35,b.y+r*.35,r*.08,0,TAU);ctx.fill();
  }
  ctx.restore();
}
// ツインヘリックスバレット（v19 調整で刷新）：2本の螺旋のリボン（同じ列の弾どうしを結ぶ帯）と、組になった弾を結ぶ横木（DNA のはしご）。
// 弾は進行方向に伸びた光の矢じり（列ごとに発動キャラの色／白寄りの色）。
function v19Mix(hex,to,k){const n=parseInt(hex.slice(1),16),m=parseInt(to.slice(1),16),c=sh=>Math.round(((n>>sh)&255)*(1-k)+((m>>sh)&255)*k);return 'rgb('+c(16)+','+c(8)+','+c(0)+')';}
function drawTwinHelix(e){
  const C=TWIN_HELIX,t=state.clock,light=v19Mix(e.color,'#ffffff',.55);
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  // 横木（同じ組の2発を結ぶ）
  const pairs=new Map();for(const b of e.bullets){const l=pairs.get(b.pair)||[];l.push(b);pairs.set(b.pair,l);}
  for(const [,l] of pairs){if(l.length<2)continue;const [p,q]=l;
    ctx.globalAlpha=.4;ctx.strokeStyle=e.color;ctx.lineWidth=3;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();ctx.setLineDash([]);
    ctx.globalAlpha=.9;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc((p.x+q.x)/2,(p.y+q.y)/2,2.6,0,TAU);ctx.fill();}
  // 螺旋のリボン（列ごとに、発射順に結ぶ）
  for(const ph of [0,Math.PI]){
    const l=e.bullets.filter(b=>b.ph===ph).sort((p,q)=>p.pair-q.pair);if(l.length<2)continue;
    for(const [w,al,c] of [[C.r*1.5,.18,e.color],[C.r*.45,.6,ph?light:e.color]]){
      ctx.globalAlpha=al;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(l[0].x,l[0].y);
      for(let i=1;i<l.length-1;i++){const mx=(l[i].x+l[i+1].x)/2,my=(l[i].y+l[i+1].y)/2;ctx.quadraticCurveTo(l[i].x,l[i].y,mx,my);}
      ctx.lineTo(l.at(-1).x,l.at(-1).y);ctx.stroke();
    }
  }
  // 弾：進行方向に伸びた矢じり
  for(const b of e.bullets){
    const tr=b.trail,prev=tr.length>1?tr[tr.length-2]:{x:b.x-e.dx,y:b.y-e.dy},ang=Math.atan2(b.y-prev.y,b.x-prev.x),r=C.r,c=b.ph?light:e.color;
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(ang);
    ctx.globalAlpha=.3+.1*Math.sin(t*30+b.pair);ctx.fillStyle=e.color;ctx.beginPath();ctx.ellipse(-r*.4,0,r*2.1,r*1.2,0,0,TAU);ctx.fill();
    ctx.globalAlpha=1;ctx.fillStyle=c;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(r*1.5,0);ctx.lineTo(-r*.2,-r*.8);ctx.lineTo(-r*1.3,0);ctx.lineTo(-r*.2,r*.8);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.ellipse(r*.1,0,r*.55,r*.28,0,0,TAU);ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
// 爆弾：丸い爆弾（発動キャラの色の帯・導火線の火花）。上に現在の壁面数（数字と4つの点）を表示。
// ウォールブーストボム（v19 調整で刷新）：敵の中心に付く菱形の機雷。上下左右の4枚の羽根がそれぞれ上下左右の壁に対応し、
// そのショットで触れた壁の羽根が点灯する。中心のコアは壁面数が多いほど大きく脈打ち、下に倍率の札。
function drawWallBoostBomb(e){
  if(e.done&&!e.fizzle)return;
  const sides=state.wallSides||new Set(),n=Math.min(4,sides.size),alpha=e.done?Math.max(0,1-e.fade/WALL_BOOST_BOMB.fade):1,x=e.bx,y=e.by,t=state.clock,R=17+n*1.5;
  const lit=e.fizzle?'#9aa1aa':'#ffd45c',dark=e.fizzle?'#5d636b':'#232833';
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);
  // 設置中：外周の回転する照準リング
  if(e.phase==='stuck'&&!e.done){
    ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.globalAlpha=alpha*.8;
    for(let k=0;k<4;k++){const a0=t*2.4+k*TAU/4;ctx.beginPath();ctx.arc(0,0,R+12+e.pulse*10,a0,a0+.9);ctx.stroke();}
    ctx.globalAlpha=alpha;
  }
  // 4枚の羽根（右・下・左・上 ＝ 右壁・下壁・左壁・上壁）
  const dirs=[['right',0],['bottom',Math.PI/2],['left',Math.PI],['top',-Math.PI/2]];
  for(const [side,ang] of dirs){
    const on=sides.has(side)&&!e.fizzle;
    ctx.save();ctx.rotate(ang);
    ctx.fillStyle=on?e.color:dark;ctx.strokeStyle=on?'#ffffff':'#4a515c';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(R*.45,-R*.42);ctx.lineTo(R*1.25,0);ctx.lineTo(R*.45,R*.42);ctx.closePath();ctx.fill();ctx.stroke();
    if(on){ctx.globalAlpha=alpha*(.55+.45*Math.sin(t*14+ang*2));ctx.fillStyle=lit;ctx.beginPath();ctx.arc(R*.82,0,3,0,TAU);ctx.fill();ctx.globalAlpha=alpha;}
    ctx.restore();
  }
  // 本体（菱形の殻）
  ctx.save();ctx.rotate(Math.PI/4);
  const g=ctx.createLinearGradient(-R*.6,-R*.6,R*.6,R*.6);g.addColorStop(0,e.fizzle?'#8f969f':'#4d5563');g.addColorStop(1,dark);
  ctx.fillStyle=g;ctx.strokeStyle=e.fizzle?'#8a9099':e.color;ctx.lineWidth=2.5;
  ctx.beginPath();ctx.roundRect?ctx.roundRect(-R*.6,-R*.6,R*1.2,R*1.2,4):ctx.rect(-R*.6,-R*.6,R*1.2,R*1.2);ctx.fill();ctx.stroke();
  ctx.restore();
  // コア：壁面数が多いほど大きく速く脈打つ
  const beat=.5+.5*Math.sin(t*(6+n*3)),cr=R*(.22+.06*n)*(.85+.15*beat);
  if(!e.fizzle){ctx.globalAlpha=alpha*(.25+.25*beat);ctx.fillStyle=lit;ctx.beginPath();ctx.arc(0,0,cr*2.1,0,TAU);ctx.fill();}
  ctx.globalAlpha=alpha;ctx.fillStyle=e.fizzle?'#b5bac1':'#fff6cf';ctx.beginPath();ctx.arc(0,0,cr,0,TAU);ctx.fill();
  ctx.strokeStyle=e.fizzle?'#8a9099':lit;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,cr+2.5,0,TAU);ctx.stroke();
  // 倍率の札（下）
  if(!e.done){
    const by=R+20,w=44;
    ctx.fillStyle=e.color;ctx.beginPath();ctx.roundRect?ctx.roundRect(-w/2,by-10,w,20,10):ctx.rect(-w/2,by-10,w,20);ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#ffffff';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('×'+WALL_BOOST_BOMB.mults[n],0,by+.5);ctx.textBaseline='alphabetic';
  }
  ctx.restore();
}
// スパイラルレイのビーム：太い光の帯＋白い芯に、2本の螺旋が逆向きに巻き付き、一定間隔の螺旋リング（帯に垂直な楕円）が根元から先へ流れる。
function drawSpiralBeam(e,bm){
  const C=SPIRAL_RAY,k=bm.age/C.beamLife,alpha=1-k*k,a=bm.from,b=bm.to,dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,ang=Math.atan2(dy,dx);
  const W=C.width*(1+.25*(1-k)),grow=Math.min(1,bm.age/.07),L=len*grow,end={x:a.x+ux*L,y:a.y+uy*L};
  ctx.save();ctx.lineCap='round';
  const band=(w,al,c)=>{ctx.globalAlpha=alpha*al;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(end.x,end.y);ctx.stroke();};
  band(W*1.25,.42,e.color); // 光の帯は1層に（描画負荷対策で重ね塗りの面積を減らす）
  // 螺旋（2本・逆位相）
  const phase=bm.age*38+bm.seed,amp=W*.62;
  for(const off of [0,Math.PI]){
    ctx.beginPath();
    for(let d=0;d<=L+10;d+=10){const dd=Math.min(d,L),o=Math.sin(dd/C.wave*TAU-phase+off)*amp,x=a.x+ux*dd-uy*o,y=a.y+uy*dd+ux*o;if(d)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
    ctx.globalAlpha=alpha;ctx.strokeStyle=off?'#ffffff':e.color;ctx.lineWidth=off?2.2:4;ctx.stroke();
  }
  band(W*.32,.95,'#ffffff');
  // 螺旋リング
  ctx.lineWidth=2.2;ctx.strokeStyle='#ffffff';
  const shift=(bm.age*520)%C.ringGap;
  ctx.globalAlpha=alpha*.75;ctx.beginPath(); // リングはまとめて1回で描く
  for(let d=shift;d<L;d+=C.ringGap){const x=a.x+ux*d,y=a.y+uy*d,s0=Math.PI*.15+d*.02,ex=W*.2*Math.cos(s0),ey=W*.78*Math.sin(s0);ctx.moveTo(x+Math.cos(ang)*ex-Math.sin(ang)*ey,y+Math.sin(ang)*ex+Math.cos(ang)*ey);ctx.ellipse(x,y,W*.2,W*.78,ang,s0,s0+Math.PI*1.6);}
  ctx.stroke();
  ctx.restore();
}
// 弾：3本の腕が渦を巻く光弾＋軌跡。砲台：壁に付く台座と砲身、発射までの溜め（縮んでいく渦のリング）。
function drawSpiralRay(e){
  const C=SPIRAL_RAY;
  ctx.save();ctx.lineCap='round';
  for(const b of e.bullets){
    for(let i=1;i<b.trail.length;i++){const k=i/b.trail.length;ctx.globalAlpha=k*.45;ctx.strokeStyle=e.color;ctx.lineWidth=C.r*1.6*k;ctx.beginPath();ctx.moveTo(b.trail[i-1].x,b.trail[i-1].y);ctx.lineTo(b.trail[i].x,b.trail[i].y);ctx.stroke();}
    ctx.globalAlpha=1;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(b.x,b.y,C.r,0,TAU);ctx.fill();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=2.2;ctx.beginPath();
    for(let i=0;i<3;i++){const a0=b.spin+i*TAU/3;ctx.moveTo(b.x+Math.cos(a0)*C.r*.62,b.y+Math.sin(a0)*C.r*.62);ctx.arc(b.x,b.y,C.r*.62,a0,a0+1.5);}ctx.stroke();
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(b.x,b.y,C.r*.28,0,TAU);ctx.fill();
  }
  for(const tu of e.turrets){
    const fade=tu.fired?Math.max(0,1-(tu.t-C.delay)/C.beamLife):1;if(fade<=0)continue;
    ctx.save();ctx.translate(tu.x,tu.y);ctx.globalAlpha=fade;
    ctx.fillStyle='#3a4150';ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,13,0,TAU);ctx.fill();ctx.stroke();
    ctx.rotate(tu.aim);ctx.fillStyle=e.color;ctx.fillRect(4,-5,18,10);ctx.fillStyle='#ffffff';ctx.fillRect(18,-3,5,6);
    ctx.restore();
    if(!tu.fired){const k=clamp(tu.t/C.delay,0,1),R=34*(1-k)+12;ctx.save();ctx.globalAlpha=.5+.5*k;ctx.strokeStyle=e.color;ctx.lineWidth=2.5;for(let i=0;i<2;i++){const a0=state.clock*10+i*Math.PI;ctx.beginPath();ctx.arc(tu.x,tu.y,R,a0,a0+2);ctx.stroke();}ctx.restore();}
  }
  ctx.restore();
  for(const bm of e.beams)drawSpiralBeam(e,bm);
}
// チェイススフィア（v19 調整で刷新）：放射状に光を放つ光の玉。白く輝く芯のまわりに発動キャラの色の光の筋が四方へ伸び、ちらつきながらゆっくり回る。
function drawChaseSphere(e){
  const r=CHASE_SPHERE.r*e.scale,t=state.clock,frame=Math.floor(t*24);if(r<.5)return;
  const light=v19Mix(e.color,'#ffffff',.6);
  ctx.save();
  // 残像
  for(let i=0;i<e.trail.length;i++){const p=e.trail[i],k=(i+1)/e.trail.length;ctx.globalAlpha=k*.14;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(p.x,p.y,r*(.35+.4*k),0,TAU);ctx.fill();}
  ctx.translate(e.x,e.y);
  // 外側の光
  const g=ctx.createRadialGradient(0,0,0,0,0,r*1.6);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,pfRgba(e.color,.85));g.addColorStop(.55,pfRgba(e.color,.35));g.addColorStop(1,pfRgba(e.color,0));
  ctx.globalAlpha=1;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.6,0,TAU);ctx.fill();
  // 放射状の光の筋（長短まじり・ちらつき）
  const rays=26;
  for(let i=0;i<rays;i++){
    const a=e.spin*.35+i*TAU/rays+(plasmaRand(i*7.3)-.5)*.18,f=plasmaRand(frame*.37+i*3.1),len=r*(i%3===0?1.55+f*.55:1.05+f*.45),w=r*(i%3===0?.09:.06);
    ctx.save();ctx.rotate(a);
    ctx.globalAlpha=.55+.35*f;ctx.fillStyle=i%2?light:e.color;
    ctx.beginPath();ctx.moveTo(r*.18,-w);ctx.lineTo(len,0);ctx.lineTo(r*.18,w);ctx.closePath();ctx.fill();
    if(i%3===0){ctx.globalAlpha=.9*f;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(r*.18,-w*.4);ctx.lineTo(len*.8,0);ctx.lineTo(r*.18,w*.4);ctx.closePath();ctx.fill();}
    ctx.restore();
  }
  // 芯
  const core=ctx.createRadialGradient(0,0,0,0,0,r*.6);core.addColorStop(0,'rgba(255,255,255,1)');core.addColorStop(.55,'rgba(255,255,255,.9)');core.addColorStop(1,pfRgba(e.color,0));
  ctx.fillStyle=core;ctx.globalAlpha=1;ctx.beginPath();ctx.arc(0,0,r*.6,0,TAU);ctx.fill();
  ctx.restore();
}
// ハイプラズマ：プラズマと同じ描画（rendering.js の drawPlasmaBeam）を同じ太さで、壁から壁まで。両端の壁には火花、電極は発動キャラと手番キャラ。
function drawHighPlasma(e){
  if(!e.line)return;
  const {a,b}=e.line,t=state.clock,frame=Math.floor(t*PLASMA_FX.frameRate);
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(const g of e.ghosts){const k=clamp(g.life/PLASMA_FX.ghostLife,0,1);strokePlasmaPaths([plasmaBoltPoints(g.a,g.b,g.seed,14)],e.color,e.width*.5*(.5+k*.5),.35*k*k);}
  ctx.restore();
  drawPlasmaBeam(a,b,e.color,e.width,(e.source?.id??0)*5+1,[e.source,e.carrier]);
  ctx.save();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.6;ctx.globalAlpha=.9;ctx.beginPath();
  for(const p of [a,b])for(let i=0;i<6;i++){const ang=plasmaRand(frame+i*4.1+(p===a?0:50))*TAU,l=10+plasmaRand(frame*2+i)*16;ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+Math.cos(ang)*l,p.y+Math.sin(ang)*l);}
  ctx.stroke();ctx.fillStyle=e.color;ctx.globalAlpha=.5;for(const p of [a,b]){ctx.beginPath();ctx.arc(p.x,p.y,e.width*1.3,0,TAU);ctx.fill();}
  ctx.restore();
  drawPlasmaShocks(a,b,e.color,e.width,frame);
}
// スピニングブレイド（v19 調整で刷新）：発動キャラの色の渦。中心は空白で、まわりを色の濃淡・白い光の筋が螺旋を描いて高速で回る。
function v19Hsl(hex,dh=0,ds=0,dl=0){
  const n=parseInt(hex.slice(1),16),r=((n>>16)&255)/255,g=((n>>8)&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
  let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}
  return 'hsl('+((h+dh+360)%360).toFixed(0)+','+clamp((s*100+ds),0,100).toFixed(0)+'%,'+clamp((l*100+dl),0,100).toFixed(0)+'%)';
}
// 渦は色ごとに1度だけオフスクリーンに描いておき（SPIN_BLADE_SPRITE.size px の半径）、毎フレームは回転させて貼るだけにする（描画負荷対策）。
const SPIN_BLADE_SPRITE={size:64,cache:new Map()};
function spinBladeSprite(color){
  let img=SPIN_BLADE_SPRITE.cache.get(color);if(img)return img;
  const r=SPIN_BLADE_SPRITE.size,S=Math.ceil(r*2.4),cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');
  c.translate(S/2,S/2);c.lineCap='round';
  const cols=[v19Hsl(color,-28,10,-6),color,v19Hsl(color,22,10,8),v19Hsl(color,0,0,24),'#ffffff'];
  const g=c.createRadialGradient(0,0,r*.3,0,0,r*1.15);g.addColorStop(0,pfRgba(color,0));g.addColorStop(.55,pfRgba(color,.28));g.addColorStop(1,pfRgba(color,0));
  c.fillStyle=g;c.beginPath();c.arc(0,0,r*1.15,0,TAU);c.fill();
  const arms=16;
  for(let i=0;i<arms;i++){
    const a0=i*TAU/arms,r0=r*(.32+.1*((i*5)%3)/2),r1=r*(.85+.15*((i*7)%4)/3),sweep=2.1+.3*((i*3)%4)/3,steps=14;
    c.strokeStyle=cols[i%cols.length];c.globalAlpha=i%cols.length===4?.75:.9;
    for(let k=0;k<steps;k++){
      const pt=u=>{const rr=r0+(r1-r0)*u,aa=a0+sweep*u;return [Math.cos(aa)*rr,Math.sin(aa)*rr];},[x0,y0]=pt(k/steps),[x1,y1]=pt((k+1)/steps);
      c.lineWidth=Math.max(.8,r*.16*Math.sin(Math.PI*(k+.5)/steps));c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
    }
  }
  SPIN_BLADE_SPRITE.cache.set(color,cv);return cv;
}
function drawSpinBladeShape(x,y,r,spin,color,alpha){
  const img=spinBladeSprite(color),S=img.width*r/SPIN_BLADE_SPRITE.size;
  ctx.save();ctx.translate(x,y);ctx.rotate(spin);ctx.globalAlpha=alpha;ctx.drawImage(img,-S/2,-S/2,S,S);ctx.restore();
}
function drawSpinningBlade(e){
  const C=SPINNING_BLADE;
  ctx.save();ctx.lineCap='round';
  for(const b of e.blades){
    for(let i=1;i<b.trail.length;i++){const k=i/b.trail.length;ctx.globalAlpha=k*.22;ctx.strokeStyle=e.color;ctx.lineWidth=C.r*1.6*k;ctx.beginPath();ctx.moveTo(b.trail[i-1].x,b.trail[i-1].y);ctx.lineTo(b.trail[i].x,b.trail[i].y);ctx.stroke();}
  }
  ctx.restore();
  for(const b of e.blades)drawSpinBladeShape(b.x,b.y,C.r*1.3,b.spin,e.color,1);
  const c=e.carrier,firing=e.fired<C.max&&(v19Moving(c)||e.fired<C.min);
  if(firing)for(let i=0;i<3;i++){const a=e.spin*.6+i*TAU/3;drawSpinBladeShape(c.x+Math.cos(a)*(c.r+12),c.y+Math.sin(a)*(c.r+12),8+e.flash*20,e.spin*2,e.color,.85);}
}
const v19DrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!V19_FRIENDSHIP_KINDS.includes(e.type))return v19DrawPrevious(e);
  if(e.type==='bubbleChain')return drawBubbleChain(e);
  if(e.type==='twinHelix')return drawTwinHelix(e);
  if(e.type==='wallBoostBomb')return drawWallBoostBomb(e);
  if(e.type==='spiralRay')return drawSpiralRay(e);
  if(e.type==='chaseSphere')return drawChaseSphere(e);
  if(e.type==='highPlasma')return drawHighPlasma(e);
  return drawSpinningBlade(e);
};


// ===========================================================================
// (5) v25：火炎の友情コンボ（12/08）
// ===========================================================================
// ランページ反射ウォールミサイル／火炎放射／バーニングメテオ／火炎瓶／ファイヤーブレイド。定義（名前・説明）は data.js の FRIENDSHIP_KINDS。
// 火炎放射・バーニングメテオ・火炎瓶・ファイヤーブレイドは火炎友情：当たった敵は必ず火炎状態（v39で50%の抽選を撤廃。battle.js の friendshipHitStatusRoll）。
// 炎の見た目はフレアピラー／ブレイズピラー（rendering.js の drawFlareBursts）と同じ作り：雫形の「炎の舌」と放射状の光を画像にして重ね、火の粉は細い短冊。
// 色は全て発動キャラの色（v25Tint。ブレイズピラーと同じ染め方）。
const V25_FRIENDSHIP_KINDS=['rampageMissile','flameThrower','burningMeteor','molotov','fireBlade'];
NEW_COMBOS.push(...V25_FRIENDSHIP_KINDS);
// ランページ反射ウォールミサイル：32方向から重複なしにランダムで count 方向へ1発ずつ。見た目・爆発は既存のウォールミサイル（トライデント）と同じ。
// 敵は貫通してダメージ。壁に当たると爆発（半径 blast・威力 blastMult 倍・maxHits 段。味方の友情も誘発）しながら反射し、2回目の壁でも爆発して消える（1発につき最大2回爆発）。
// 発動キャラの中心から near px 以内の壁の方向へは撃たない（壁と平行な方向は可）。
const RAMPAGE_MISSILE={dirs:32,speed:740,interval:.07,blast:190,blastMult:2,maxHits:3,near:150,bounces:1};
// 火炎放射：発動キャラから最も近い敵へ、長さ range・半角 half（ラジアン）の扇状の炎を life 秒。tick 秒ごとに扇の中の全ての敵へ威力そのまま。
const FLAME_THROWER={range:400,half:.36,life:1.05,tick:.1,emit:46};
// バーニングメテオ：ボス・中ボス（いなければHPが最も高い敵）へ fall 秒かけて落下し、着弾と同時に半径 blastR の大爆発（威力 blastMult 倍）。爆発後 burn 秒は燃える跡が残る（見た目のみ）。
const BURNING_METEOR={fall:.7,r:46,blastR:220,blastMult:4,burn:1.1};
// 火炎瓶：手番キャラの進行方向へ投げる。最初に当たった敵の位置で割れて半径 splashR の範囲攻撃（威力 splashMult 倍）。敵は貫通しない。
// 敵に当たらず壁に当たると割れて、その壁面全体が wallLife 秒燃える（壁から depth px 以内の敵へ wallTick 秒ごとに威力の wallMult 倍）。
const MOLOTOV={speed:780,r:12,splashR:120,splashMult:2,splashLife:.7,depth:110,wallLife:1.3,wallTick:.2,wallMult:.5,fade:.45};
// ファイヤーブレイド：発動キャラから最も近い敵の方向へ、長さ reach の炎の大剣を±arc（ラジアン）振る（wind 秒の振りかぶり→swing 秒で振り切り）。刃に触れた敵へ mult 倍（1体1回）。
// 振り切ると三日月形の巨大な衝撃波（幅 waveHalf×2）が同じ方向へ飛び、貫通して waveMult 倍（1体1回）。剣の届かない敵にも衝撃波は当たる。
const FIRE_BLADE={reach:240,wind:.2,swing:.3,arc:1.25,width:20,mult:1.5,hold:.3,waveSpeed:950,waveHalf:130,waveThick:18,waveMult:1};
const FIRE_COLORS={core:'#fff6dc',hot:'#ffc860',mid:'#ff8a3a',deep:'#e5502a',dark:'#a8301c'};
// 炎の色は発動キャラの色に合わせる（ブレイズピラーの drawFlareBursts の tint と同じ方式：元の色の白さを保ったまま、色味をキャラの色に置き換える）。
// FIRE_COLORS は基準の色（オレンジ）。描画中は V25_TINT（発動キャラの色）で染める。
let V25_TINT=null;
function v25Tint(hex,color){
  if(!color)return hex;
  const rgb=color.slice(1,7).match(/../g).map(v=>parseInt(v,16)),src=hex.slice(1,7).match(/../g).map(v=>parseInt(v,16)),white=Math.min(...src)/255;
  return '#'+rgb.map(v=>Math.round(v*(1-white)+255*white).toString(16).padStart(2,'0')).join('')+hex.slice(7);
}
const fc=name=>v25Tint(FIRE_COLORS[name],V25_TINT);
function v25Rgba(hex,a){const c=v25Tint(hex,V25_TINT).slice(1,7).match(/../g).map(v=>parseInt(v,16));return 'rgba('+c.join(',')+','+a+')';}

// 範囲内の全ての敵へ（爆発）
function v25Blast(e,p,radius,mult,charge=.3){
  for(const en of v19Living())if(enemyGap(en,p,p)<=radius)damageEnemy(en,e.damage*mult,true,{owner:e.owner,charge,hit:{x:p.x,y:p.y,radius}});
}
function v25Shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
// ランページ反射ウォールミサイルの発射方向。近い壁の方向（外向き成分が正）は除く。
function rampageMissileAngles(owner,count){
  const C=RAMPAGE_MISSILE,near=[];
  if(owner.x-FIELD.left<C.near)near.push([-1,0]);
  if(FIELD.right-owner.x<C.near)near.push([1,0]);
  if(owner.y-FIELD.top<C.near)near.push([0,-1]);
  if(FIELD.bottom-owner.y<C.near)near.push([0,1]);
  const all=Array.from({length:C.dirs},(_,i)=>i*TAU/C.dirs);
  let pool=all.filter(a=>near.every(([x,y])=>Math.cos(a)*x+Math.sin(a)*y<.05));if(!pool.length)pool=all;
  const out=[];while(out.length<count)out.push(...v25Shuffle(pool.slice()));
  return out.slice(0,count);
}
// バーニングメテオの対象：ボス・中ボス（複数ならHPが最も高い）、いなければHPが最も高い敵
function burningMeteorTarget(){
  const pool=v19Living(),bosses=pool.filter(en=>en.boss||en.midBoss),list=bosses.length?bosses:pool;
  let best=null;for(const en of list)if(!best||en.hp>best.hp)best=en;return best;
}
// 壁の線分（火炎瓶）
function v25WallLine(side){
  const {left,right,top,bottom}=FIELD;
  return side==='left'?[{x:left,y:top},{x:left,y:bottom}]:side==='right'?[{x:right,y:top},{x:right,y:bottom}]:side==='top'?[{x:left,y:top},{x:right,y:top}]:[{x:left,y:bottom},{x:right,y:bottom}];
}
const V25_INWARD={left:0,right:Math.PI,top:Math.PI/2,bottom:-Math.PI/2}; // 壁から内側へ向かう角度

// ---------------------------------------------------------------------------
// 発射
// ---------------------------------------------------------------------------
const v25SpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(!V25_FRIENDSHIP_KINDS.includes(f.kind))return v25SpawnPrevious(owner,f,carrier,damage);
  const e={type:f.kind,side:'ally',owner,ownerId:owner.id,carrier,x:owner.x,y:owner.y,color:owner.color,damage,age:0};
  if(f.kind==='rampageMissile'){
    const C=RAMPAGE_MISSILE;
    e.bullets=rampageMissileAngles(owner,Math.max(1,f.count??6)).map((a,i)=>({x:owner.x,y:owner.y,vx:Math.cos(a)*C.speed,vy:Math.sin(a)*C.speed,delay:i*C.interval,bounces:0,hitIds:new Set()}));
  }else if(f.kind==='flameThrower'){
    const t=v19Nearest(owner),ang=t?Math.atan2(t.y-owner.y,t.x-owner.x):v19Angle(carrier);
    Object.assign(e,{ang,t:0,tick:FLAME_THROWER.tick,parts:[],emitAcc:0,seed:Math.random()*100});
  }else if(f.kind==='burningMeteor'){
    const target=burningMeteorTarget();
    if(!target){showFriendshipActivation(owner.x,owner.y,e.color,FRIENDSHIP_KINDS.burningMeteor.label);return true;}
    const tx=target.x,ty=target.y;
    Object.assign(e,{target,phase:'fall',t:0,tx,ty,sx:tx+(tx<(FIELD.left+FIELD.right)/2?260:-260),sy:FIELD.top-180,spin:Math.random()*TAU,seed:Math.random()*100});
  }else if(f.kind==='molotov'){
    const a=v19Angle(carrier);
    Object.assign(e,{phase:'fly',bx:owner.x,by:owner.y,dx:Math.cos(a),dy:Math.sin(a),spin:0,splash:null,wall:null,t:0,tick:0,trail:[],seed:Math.random()*100});
  }else if(f.kind==='fireBlade'){
    const t=v19Nearest(owner),ang=t?Math.atan2(t.y-owner.y,t.x-owner.x):v19Angle(carrier),dir=Math.random()<.5?1:-1;
    Object.assign(e,{ang,dir,phase:'raise',t:0,swingA:ang-dir*FIRE_BLADE.arc,hits:new Set(),waves:[],trail:[]});
  }
  queueEffect(e);tone(420,.18,'sawtooth',.025,0,220);return true;
};

// ---------------------------------------------------------------------------
// 更新
// ---------------------------------------------------------------------------
function updateRampageMissile(e,dt){
  const C=RAMPAGE_MISSILE;
  e.bullets=e.bullets.filter(b=>{
    if(b.delay>0){b.delay-=dt;if(b.delay>0)return true;tone(980,.05,'square',.012,0,420);}
    let travel=C.speed*dt;
    while(travel>1e-6){
      const step=Math.min(travel,8),from={x:b.x,y:b.y},sp=Math.hypot(b.vx,b.vy);b.x+=b.vx/sp*step;b.y+=b.vy/sp*step;travel-=step;
      for(const en of v19Living()){if(enemyGap(en,from,b)>6)continue;const hit={from,to:{x:b.x,y:b.y},radius:6};
        if(b.hitIds.has(en.id)){weakFollowUp(b.hitIds,en,e.damage,hit,{owner:e.owner});continue;}
        b.hitIds.add(en.id);damageEnemy(en,e.damage,true,{owner:e.owner,charge:.35,hit});weakFollowMark(b.hitIds,en,hit);}
      const hx=b.x<=FIELD.left||b.x>=FIELD.right,hy=b.y<=FIELD.top||b.y>=FIELD.bottom;
      if(hx||hy){
        b.x=clamp(b.x,FIELD.left,FIELD.right);b.y=clamp(b.y,FIELD.top,FIELD.bottom);
        // 既存のウォールミサイルと同じ爆発（味方の友情も誘発）
        spawnExplosion('ally',{x:b.x,y:b.y},state.enemies.filter(en=>targetable(en)),{radius:C.blast,maxHits:C.maxHits,damage:e.damage*C.blastMult,color:e.color});
        burst(b.x,b.y,e.color,24,220);
        if(b.bounces>=C.bounces)return false;
        b.bounces++;if(hx)b.vx=-b.vx;if(hy)b.vy=-b.vy;b.hitIds=new Set();
        b.x=clamp(b.x,FIELD.left+.5,FIELD.right-.5);b.y=clamp(b.y,FIELD.top+.5,FIELD.bottom-.5);
      }
    }
    return true;
  });
  return e.bullets.length>0;
}
function updateFlameThrower(e,dt){
  const C=FLAME_THROWER;e.t+=dt;
  if(e.t<=C.life){
    e.tick+=dt;
    while(e.tick>=C.tick){
      e.tick-=C.tick;
      const o={x:e.x,y:e.y};
      for(const en of v19Living()){
        const d=Math.hypot(en.x-e.x,en.y-e.y);if(d-en.r>C.range)continue;
        let da=Math.atan2(en.y-e.y,en.x-e.x)-e.ang;da=Math.atan2(Math.sin(da),Math.cos(da));
        if(d>en.r&&Math.abs(da)>C.half+Math.asin(Math.min(1,en.r/Math.max(d,1))))continue;
        damageEnemy(en,e.damage,true,{owner:e.owner,charge:.12,hit:{from:o,to:{x:en.x,y:en.y},radius:10}});
      }
    }
    e.emitAcc+=dt*C.emit;
    while(e.emitAcc>=1){e.emitAcc--;const v=560+Math.random()*240;e.parts.push({d:(e.owner?.r??20)*.6,a:e.ang+(Math.random()-.5)*2*C.half*.8,v,age:0,life:C.range/v,rot:(Math.random()-.5)*.5,w:.8+Math.random()*.5});}
    if(Math.random()<dt*12)tone(90+Math.random()*60,.08,'sawtooth',.008,0,60);
  }
  for(const p of e.parts){p.age+=dt;p.d+=p.v*dt;}
  e.parts=e.parts.filter(p=>p.age<p.life);
  return e.t<C.life||e.parts.length>0;
}
function updateBurningMeteor(e,dt){
  const C=BURNING_METEOR;e.t+=dt;e.spin+=dt*3;
  if(e.phase==='fall'){
    if(e.target?.alive&&targetable(e.target)){e.tx=e.target.x;e.ty=e.target.y;}
    if(e.t<C.fall)return true;
    // 着弾と同時に大爆発
    const p={x:e.tx,y:e.ty};v25Blast(e,p,C.blastR,C.blastMult,.8);
    ring(p.x,p.y,v25Tint(FIRE_COLORS.mid,e.color),C.blastR+30,.5);burst(p.x,p.y,v25Tint(FIRE_COLORS.hot,e.color),26,380);
    state.shake=Math.max(state.shake||0,12);tone(60,.6,'sawtooth',.07,0,25);
    e.phase='blast';e.t=0;return true;
  }
  return e.t<C.burn;
}
function updateMolotov(e,dt){
  const C=MOLOTOV;
  if(e.phase==='fly'){
    let travel=C.speed*dt;e.spin+=dt*14;
    while(travel>1e-6&&e.phase==='fly'){
      const step=Math.min(travel,10),from={x:e.bx,y:e.by};e.bx+=e.dx*step;e.by+=e.dy*step;travel-=step;
      const to={x:e.bx,y:e.by};
      // 最初に当たった敵の位置で割れる（貫通しない）
      const en=v19Living().find(en=>enemyGap(en,from,to)<=C.r);
      if(en){
        const p={x:en.x,y:en.y};v25Blast(e,p,C.splashR,C.splashMult,.4);e.splash={x:p.x,y:p.y};e.phase='splash';e.t=0;
        ring(p.x,p.y,v25Tint(FIRE_COLORS.mid,e.color),C.splashR,.35);burst(e.bx,e.by,'#d9f2ff',8,200);tone(900,.06,'square',.02,0,300);tone(180,.3,'sawtooth',.03,0,60);break;
      }
      const side=e.bx<=FIELD.left?'left':e.bx>=FIELD.right?'right':e.by<=FIELD.top?'top':e.by>=FIELD.bottom?'bottom':null;
      if(side){
        e.bx=clamp(e.bx,FIELD.left,FIELD.right);e.by=clamp(e.by,FIELD.top,FIELD.bottom);
        e.phase='wall';e.wall={side,line:v25WallLine(side),at:{x:e.bx,y:e.by}};e.t=0;e.tick=C.wallTick; // 割れた瞬間に1回目
        burst(e.bx,e.by,'#d9f2ff',10,220);tone(900,.06,'square',.02,0,300);tone(110,.5,'sawtooth',.04,0,60);
      }
    }
    e.trail.push({x:e.bx,y:e.by});if(e.trail.length>8)e.trail.shift();
    if(e.phase==='fly')return true;
  }
  e.t+=dt;
  if(e.phase==='splash')return e.t<C.splashLife;
  if(e.t<=C.wallLife){
    e.tick+=dt;
    while(e.tick>=C.wallTick){e.tick-=C.wallTick;const [a,b]=e.wall.line;
      for(const en of v19Living())if(enemyGap(en,a,b)<=C.depth)damageEnemy(en,e.damage*C.wallMult,true,{owner:e.owner,charge:.1,hit:{from:a,to:b,radius:C.depth}});}
  }
  return e.t<C.wallLife+C.fade;
}
function fireBladeTip(e,a,len=FIRE_BLADE.reach){return {x:e.x+Math.cos(a)*len,y:e.y+Math.sin(a)*len};}
function updateFireBlade(e,dt){
  const C=FIRE_BLADE;e.t+=dt;
  if(e.phase==='raise'&&e.t>=C.wind){e.phase='swing';e.t=0;tone(260,.25,'sawtooth',.03,0,900);}
  if(e.phase==='swing'){
    const k=Math.min(1,e.t/C.swing),ease=1-(1-k)**3,target=e.ang-e.dir*C.arc+e.dir*2*C.arc*ease;
    // 前フレームの角度から細かく刻んで、刃に触れた敵へ（1体1回）
    const from=e.swingA,steps=Math.max(1,Math.ceil(Math.abs(target-from)/.06));
    for(let i=1;i<=steps;i++){
      const a=from+(target-from)*i/steps,tip=fireBladeTip(e,a),root=fireBladeTip(e,a,e.owner?.r??20);
      for(const en of v19Living()){if(e.hits.has(en.id)||enemyGap(en,root,tip)>C.width)continue;e.hits.add(en.id);
        damageEnemy(en,e.damage*C.mult,true,{owner:e.owner,charge:.5,hit:{from:root,to:tip,radius:C.width}});ring(en.x,en.y,v25Tint(FIRE_COLORS.mid,e.color),en.r+30,.3);burst(en.x,en.y,v25Tint(FIRE_COLORS.hot,e.color),12,240);}
    }
    e.swingA=target;e.trail.push({a:target,age:0});
    if(k>=1){
      const dx=Math.cos(e.ang),dy=Math.sin(e.ang);
      e.waves.push({x:e.x+dx*60,y:e.y+dy*60,dx,dy,hits:new Set(),age:0});
      state.shake=Math.max(state.shake||0,6);tone(120,.4,'sawtooth',.05,0,50);
      e.phase='hold';e.t=0;
    }
  }
  if(e.phase==='hold'&&e.t>=C.hold)e.phase='done';
  for(const tr of e.trail)tr.age+=dt;e.trail=e.trail.filter(tr=>tr.age<.22);
  e.waves=e.waves.filter(w=>{
    w.age+=dt;let travel=C.waveSpeed*dt;
    while(travel>1e-6){
      const step=Math.min(travel,12);w.x+=w.dx*step;w.y+=w.dy*step;travel-=step;
      const p1={x:w.x-w.dy*C.waveHalf,y:w.y+w.dx*C.waveHalf},p2={x:w.x+w.dy*C.waveHalf,y:w.y-w.dx*C.waveHalf};
      for(const en of v19Living()){if(w.hits.has(en.id)||enemyGap(en,p1,p2)>C.waveThick)continue;w.hits.add(en.id);
        damageEnemy(en,e.damage*C.waveMult,true,{owner:e.owner,charge:.4,hit:{from:p1,to:p2,radius:C.waveThick}});burst(en.x,en.y,v25Tint(FIRE_COLORS.mid,e.color),8,200);}
    }
    return !v19Outside(w,C.waveHalf+40);
  });
  return e.phase!=='done'||e.waves.length>0;
}
const v25UpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!V25_FRIENDSHIP_KINDS.includes(e.type))return v25UpdatePrevious(e,dt);
  if(e.type==='rampageMissile')return updateRampageMissile(e,dt);
  if(e.type==='flameThrower')return updateFlameThrower(e,dt);
  if(e.type==='burningMeteor')return updateBurningMeteor(e,dt);
  if(e.type==='molotov')return updateMolotov(e,dt);
  return updateFireBlade(e,dt);
};

// ---------------------------------------------------------------------------
// 描画
// ---------------------------------------------------------------------------
// 炎の画像（一度だけ作って使い回す）。炎の舌はブレイズピラーと同じ雫形で、下が白く熱く、先へ向かって橙→赤に細くなる。
const V25_SPRITES=new Map();
function v25Sprite(key,w,h,paint){
  let c=V25_SPRITES.get(key);if(c)return c;
  if(V25_SPRITES.size>40)V25_SPRITES.clear();c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));V25_SPRITES.set(key,c);return c;
}
function v25TongueSprite(){
  return v25Sprite('tongue'+(V25_TINT||''),64,160,g=>{
    const flame=(sx,sy)=>{g.save();g.translate(32,158);g.scale(sx,sy);g.translate(-32,-158);g.beginPath();g.moveTo(32,158);g.bezierCurveTo(4,122,12,82,29,42);g.bezierCurveTo(32,26,35,12,32,1);g.bezierCurveTo(41,18,52,60,58,110);g.bezierCurveTo(60,142,47,158,32,158);g.closePath();};
    let gr=g.createLinearGradient(0,158,0,0);gr.addColorStop(0,v25Tint('#fff3d0ff',V25_TINT));gr.addColorStop(.3,v25Tint('#ffb84cf2',V25_TINT));gr.addColorStop(.7,v25Tint('#f0602ccc',V25_TINT));gr.addColorStop(1,v25Tint('#d8402000',V25_TINT));
    flame(1,1);g.fillStyle=gr;g.fill();g.restore();
    gr=g.createLinearGradient(0,158,0,30);gr.addColorStop(0,v25Tint('#ffffffff',V25_TINT));gr.addColorStop(.6,v25Tint('#ffe7a0e6',V25_TINT));gr.addColorStop(1,v25Tint('#ffd27000',V25_TINT));
    flame(.46,.7);g.fillStyle=gr;g.fill();g.restore();
  });
}
function v25GlowSprite(){
  return v25Sprite('glow'+(V25_TINT||''),96,96,g=>{const gr=g.createRadialGradient(48,48,1,48,48,47);gr.addColorStop(0,v25Tint('#fffbeaff',V25_TINT));gr.addColorStop(.3,v25Tint('#ffd888cc',V25_TINT));gr.addColorStop(.65,v25Tint('#ff8a4890',V25_TINT));gr.addColorStop(1,v25Tint('#f0552a00',V25_TINT));g.fillStyle=gr;g.fillRect(0,0,96,96);});
}
// 炎の舌：根元 (x,y) から角度 ang の向きへ長さ len・幅 w
function v25Flame(x,y,ang,len,w,alpha){
  if(alpha<=0||len<=0)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(ang+Math.PI/2);ctx.globalAlpha=Math.min(1,alpha);ctx.drawImage(v25TongueSprite(),-w,-len,w*2,len);ctx.restore();
}
function v25Glow(x,y,rx,ry,alpha){if(alpha<=0)return;ctx.save();ctx.globalAlpha=Math.min(1,alpha);ctx.drawImage(v25GlowSprite(),x-rx,y-ry,rx*2,ry*2);ctx.restore();}
// 火の粉：細い短冊が飛び散る（seed ごとに決まった動き）
function v25Sparks(x,y,seed,t,count,reach,dir=null,spread=Math.PI,alpha=1){
  ctx.save();
  for(let i=0;i<count;i++){
    const r1=flareRand(seed,i),r2=flareRand(seed,i+50),r3=flareRand(seed,i+90),a=dir===null?r1*TAU:dir+(r1-.5)*2*spread,u=clamp(t*(1.2+r2*.8),0,1);
    if(u>=1)continue;
    const d=reach*(.3+.7*r3)*(1-(1-u)**2),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d+u*u*reach*.25;
    ctx.globalAlpha=(1-u)*alpha;ctx.fillStyle=u<.4?fc('core'):u<.7?fc('hot'):fc('mid');
    ctx.save();ctx.translate(px,py);ctx.rotate(a+Math.PI/2);ctx.fillRect(-1.3,-5,2.6,10);ctx.restore();
  }
  ctx.restore();
}
// 衝撃波の輪（フレアピラーの噴出と同じ二重の輪）
function v25Rings(x,y,r,t,alpha=1){
  ctx.save();
  for(const [k,col] of [[0,fc('mid')],[.1,fc('deep')]]){const u=clamp((t-k)/.5,0,1);if(u<=0||u>=1)continue;ctx.globalAlpha=(1-u)*.9*alpha;ctx.strokeStyle=col;ctx.lineWidth=7*(1-u)+1.5;ctx.beginPath();ctx.arc(x,y,r*(.6+u*.9),0,TAU);ctx.stroke();}
  ctx.restore();
}
// 炎の爆発：光・二重の輪・放射状に噴き出す炎の舌・火の粉（t は経過秒、life 秒で消える）
function v25FireExplosion(x,y,R,t,life,seed){
  const k=clamp(t/life,0,1),fade=1-k*k,grow=1-(1-clamp(t/.18,0,1))**3;
  if(t<.15){ctx.save();ctx.globalAlpha=.18*(1-t/.15);ctx.fillStyle=v25Tint('#ffe2b8',V25_TINT);ctx.fillRect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.restore();}
  v25Glow(x,y,R*(1+.3*k),R*(1+.3*k),fade*.9);
  v25Rings(x,y,R,t);
  for(let i=0;i<16;i++){
    const r1=flareRand(seed,i),r2=flareRand(seed,i+30),a=i*TAU/16+(r1-.5)*.3,len=R*(.55+.5*r2)*grow*(1-.35*k);
    v25Flame(x+Math.cos(a)*R*.12,y+Math.sin(a)*R*.12,a,len,R*(.16+.06*r1),fade*.95);
  }
  for(let i=0;i<7;i++){const r1=flareRand(seed,i+70);v25Flame(x+(r1-.5)*R*.6,y,-Math.PI/2+(r1-.5)*.4,R*(.7+.4*r1)*grow*(1-.4*k),R*.2,fade);}
  v25Glow(x,y,R*.45,R*.45,fade);
  v25Sparks(x,y,seed,t,18,R*1.5,null,Math.PI,1);
}
function drawRampageMissile(e){
  // 既存のウォールミサイル（トライデント）と同じ見た目：残像の線＋三角の弾。爆発は既存の爆発エフェクト。
  ctx.save();ctx.fillStyle=e.color;ctx.strokeStyle=e.color;ctx.lineWidth=7;
  for(const b of e.bullets){
    if(b.delay>0)continue;
    ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(b.x-b.vx*.025,b.y-b.vy*.025);ctx.lineTo(b.x,b.y);ctx.stroke();
    ctx.globalAlpha=1;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);polygon(0,0,10,3);ctx.fill();ctx.restore();
  }
  ctx.restore();
}
function drawFlameThrower(e){
  const C=FLAME_THROWER,on=e.t<C.life,fade=Math.min(1,e.t/.1)*(on?1:0);
  if(on){ // 扇の範囲の熱気
    ctx.save();const g=ctx.createRadialGradient(e.x,e.y,10,e.x,e.y,C.range);g.addColorStop(0,v25Rgba('#ffc86e',.32));g.addColorStop(.7,v25Rgba('#ff7832',.14));g.addColorStop(1,v25Rgba('#e65028',0));
    ctx.globalAlpha=fade*Math.min(1,(C.life-e.t)/.15);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,C.range,e.ang-C.half,e.ang+C.half);ctx.closePath();ctx.fill();ctx.restore();
  }
  // 炎の舌が次々と前へ噴き出し、先へ行くほど太く長く、色が抜けていく
  for(const p of e.parts){
    const k=p.age/p.life,x=e.x+Math.cos(p.a)*p.d,y=e.y+Math.sin(p.a)*p.d,len=(40+k*120)*p.w,w=(10+k*28)*p.w;
    v25Flame(x-Math.cos(p.a)*len*.35,y-Math.sin(p.a)*len*.35,p.a+p.rot*k,len,w,Math.min(1,k*8)*(1-k**1.6)*.9);
  }
  if(on){
    const nx=e.x+Math.cos(e.ang)*(e.owner?.r??20),ny=e.y+Math.sin(e.ang)*(e.owner?.r??20);
    v25Glow(nx,ny,34+Math.sin(e.t*40)*5,34,.95);
    v25Sparks(nx,ny,e.seed+Math.floor(e.t*6),(e.t*6)%1,10,C.range*.8,e.ang,C.half*1.2,.9);
  }
}
function drawBurningMeteor(e){
  const C=BURNING_METEOR;
  if(e.phase==='fall'){
    const k=Math.min(1,e.t/C.fall),ease=k*k,x=e.sx+(e.tx-e.sx)*ease,y=e.sy+(e.ty-e.sy)*ease;
    // 着弾予告：ブレイズピラーと同じ魔法陣（発動キャラの色）
    drawFlarePillars([{x:e.tx,y:e.ty,r:C.blastR*.8}],e.color,{hideCount:true});
    // 燃え盛るメテオ：進行方向と逆へたなびく炎の舌
    const dx=e.tx-e.sx,dy=e.ty-e.sy,back=Math.atan2(-dy,-dx);
    v25Glow(x,y,C.r*2.6,C.r*2.6,.9);
    for(let i=0;i<14;i++){const r1=flareRand(e.seed,i),fl=1+.18*Math.sin(state.clock*30+i*2.1);v25Flame(x+Math.cos(back+(r1-.5)*1.6)*C.r*.5,y+Math.sin(back+(r1-.5)*1.6)*C.r*.5,back+(r1-.5)*.5,C.r*(2.2+2.2*flareRand(e.seed,i+20))*fl,C.r*(.42+.2*r1),.95);}
    drawMeteorRock(x,y,C.r,e.spin,1,.4);
    v25Sparks(x,y,e.seed+Math.floor(e.t*8),(e.t*8)%1,8,C.r*3,back,.6,.9);
    return;
  }
  // 着弾：その場で大爆発し、燃える跡が残る
  v25FireExplosion(e.tx,e.ty,C.blastR,e.t,C.burn,e.seed);
  const fade=1-clamp((e.t-C.burn*.5)/(C.burn*.5),0,1);
  for(let i=0;i<9;i++){const r1=flareRand(e.seed,i+150),px=e.tx+(r1-.5)*C.blastR*.9,py=e.ty+(flareRand(e.seed,i+170)-.5)*C.blastR*.5,h=(50+40*Math.sin(state.clock*13+i*1.7))*fade;v25Flame(px,py,-Math.PI/2+Math.sin(state.clock*9+i)*.12,h,14,fade*.85);}
}
// メテオの岩：暗い溶岩の塊＋光るひび
function drawMeteorRock(x,y,r,spin,alpha,heat=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(spin);ctx.globalAlpha=alpha;
  const g=ctx.createRadialGradient(-r*.2,-r*.2,r*.1,0,0,r);g.addColorStop(0,v25Tint(heat>.5?'#ffcf6a':'#a2442a',V25_TINT));g.addColorStop(.6,'#5c2318');g.addColorStop(1,'#2a100c');
  ctx.fillStyle=g;ctx.beginPath();for(let i=0;i<11;i++){const a=i*TAU/11,rr=r*(.86+.14*((i*7)%3)/2);if(i)ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.moveTo(rr,0);}ctx.closePath();ctx.fill();
  ctx.strokeStyle=heat>.3?fc('core'):fc('hot');ctx.lineWidth=2.5;ctx.shadowColor=fc('mid');ctx.shadowBlur=10;ctx.beginPath();
  ctx.moveTo(-r*.5,-r*.2);ctx.lineTo(-r*.1,-r*.05);ctx.lineTo(r*.15,-r*.4);ctx.moveTo(-r*.1,-r*.05);ctx.lineTo(r*.05,r*.35);ctx.lineTo(r*.45,r*.25);ctx.moveTo(r*.05,r*.35);ctx.lineTo(-r*.3,r*.55);ctx.stroke();
  ctx.restore();
}
function drawMolotov(e){
  const C=MOLOTOV;
  if(e.phase==='fly'){
    ctx.save();e.trail.forEach((p,i)=>{ctx.globalAlpha=(i+1)/e.trail.length*.35;ctx.fillStyle=fc('mid');ctx.beginPath();ctx.arc(p.x,p.y,2+i*.5,0,TAU);ctx.fill();});ctx.restore();
    ctx.save();ctx.translate(e.bx,e.by);ctx.rotate(e.spin);
    ctx.fillStyle='rgba(120,200,170,.9)';ctx.strokeStyle='#2f5f55';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,4,9,11,0,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle='#4d7f72';ctx.fillRect(-3.5,-14,7,10);ctx.strokeRect(-3.5,-14,7,10);
    ctx.fillStyle='#e9d9b8';ctx.fillRect(-2,-19,4,6);
    ctx.fillStyle=v25Rgba('#ffa03c',.8);ctx.beginPath();ctx.ellipse(0,8,6,5,0,0,TAU);ctx.fill();
    ctx.restore();
    // 口の布が燃えている
    const tip={x:e.bx+Math.sin(e.spin)*18,y:e.by-Math.cos(e.spin)*18},back=Math.atan2(-e.dy,-e.dx);
    v25Glow(tip.x,tip.y,16,16,.9);v25Flame(tip.x,tip.y,back-.5,26,8,1);
    return;
  }
  if(e.phase==='splash'){v25FireExplosion(e.splash.x,e.splash.y,C.splashR,e.t,C.splashLife,e.seed);return;}
  // 壁面全体が燃え上がる（炎の先は内側）
  const w=e.wall,[a,b]=w.line,len=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(10,Math.round(len/20)),inward=V25_INWARD[w.side],nx=Math.cos(inward),ny=Math.sin(inward);
  const grow=1-(1-Math.min(1,e.t/.2))**3,fade=e.t<=C.wallLife?1:Math.max(0,1-(e.t-C.wallLife)/C.fade),alpha=fade;
  if(alpha<=0)return;
  ctx.save();const g=ctx.createLinearGradient(a.x,a.y,a.x+nx*C.depth*1.2,a.y+ny*C.depth*1.2);
  g.addColorStop(0,v25Rgba('#ffaa50',.55));g.addColorStop(.5,v25Rgba('#ff7832',.22));g.addColorStop(1,v25Rgba('#f0552a',0));ctx.globalAlpha=alpha*grow;ctx.fillStyle=g;
  ctx.fillRect(Math.min(a.x,b.x,a.x+nx*C.depth*1.2),Math.min(a.y,b.y,a.y+ny*C.depth*1.2),Math.abs(b.x-a.x)+Math.abs(nx*C.depth*1.2),Math.abs(b.y-a.y)+Math.abs(ny*C.depth*1.2));ctx.restore();
  // 割れた場所から壁に沿って火が走る
  const run=Math.min(1,e.t/.3);
  for(let i=0;i<=n;i++){
    const f=i/n,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,dist=Math.hypot(x-w.at.x,y-w.at.y)/len;if(dist>run*1.05)continue;
    const r1=flareRand(e.seed,i),h=C.depth*(.8+.6*r1)*(1+.2*Math.sin(state.clock*16+i*1.3))*grow;
    v25Flame(x,y,inward+Math.sin(state.clock*10+i*2.3)*.12,h,C.depth*(.18+.08*flareRand(e.seed,i+40)),alpha*.95);
  }
  v25Glow(w.at.x,w.at.y,90,90,alpha*.8);
  for(let i=0;i<4;i++){const f=flareRand(e.seed,i+80+Math.floor(e.t*3)),x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f;v25Sparks(x,y,e.seed+i+Math.floor(e.t*3)*7,(e.t*3)%1,5,C.depth*1.4,inward,.7,alpha);}
}
function drawFireBlade(e){
  const C=FIRE_BLADE;
  // 衝撃波：三日月形。進行方向と逆へ炎がたなびく
  for(const w of e.waves){
    const fade=Math.min(1,w.age/.08),px=-w.dy,py=w.dx,H=C.waveHalf,back=Math.atan2(-w.dy,-w.dx);
    ctx.save();ctx.globalAlpha=.9*fade;
    const tipF={x:w.x+w.dx*46,y:w.y+w.dy*46},tipB={x:w.x+w.dx*8,y:w.y+w.dy*8},p1={x:w.x+px*H,y:w.y+py*H},p2={x:w.x-px*H,y:w.y-py*H};
    const g=ctx.createLinearGradient(w.x-w.dx*20,w.y-w.dy*20,tipF.x,tipF.y);g.addColorStop(0,v25Rgba('#e5502a',0));g.addColorStop(.5,fc('mid'));g.addColorStop(1,fc('core'));
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.quadraticCurveTo(tipF.x*2-(p1.x+p2.x)/2,tipF.y*2-(p1.y+p2.y)/2,p2.x,p2.y);ctx.quadraticCurveTo(tipB.x*2-(p1.x+p2.x)/2,tipB.y*2-(p1.y+p2.y)/2,p1.x,p1.y);ctx.fill();
    ctx.restore();
    for(let i=-5;i<=5;i++){const t=i/5.5,bend=(1-t*t)*38,x=w.x+px*H*t+w.dx*bend,y=w.y+py*H*t+w.dy*bend;v25Flame(x,y,back+t*.5,70+20*Math.sin(state.clock*25+i),16,.85*fade);}
  }
  if(e.phase==='done')return;
  let a;
  if(e.phase==='raise'){const k=e.t/C.wind;a=e.ang-e.dir*C.arc*(.6+.4*k);}else a=e.swingA;
  const fade=e.phase==='hold'?Math.max(0,1-e.t/C.hold):Math.min(1,(e.phase==='raise'?e.t/C.wind:1)*1.5);
  // 振りの残像：炎の扇
  ctx.save();
  for(const tr of e.trail){const k=1-tr.age/.22;ctx.globalAlpha=k*.3*fade;ctx.fillStyle=fc('mid');ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,C.reach+10,tr.a-.07,tr.a+.07);ctx.closePath();ctx.fill();}
  ctx.restore();
  // 刃にまとう炎：振る向きと逆へたなびく
  const r0=(e.owner?.r??20)+4,L=C.reach,trailA=a-e.dir*Math.PI/2;
  for(let i=0;i<10;i++){const t=.15+.85*i/9,x=e.x+Math.cos(a)*(r0+(L-r0)*t),y=e.y+Math.sin(a)*(r0+(L-r0)*t);v25Flame(x,y,trailA+Math.sin(state.clock*20+i)*.2,(30+40*t)*(1+.2*Math.sin(state.clock*30+i*1.7)),12+6*t,.85*fade);}
  // 炎の大剣
  ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);ctx.globalAlpha=fade;
  const g=ctx.createLinearGradient(r0,0,L,0);g.addColorStop(0,v25Tint('#7a2a14',V25_TINT));g.addColorStop(.25,fc('deep'));g.addColorStop(.7,fc('mid'));g.addColorStop(1,fc('core'));
  ctx.fillStyle=g;ctx.strokeStyle='#5a1e10';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(r0+26,-13);ctx.lineTo(L-28,-11);ctx.lineTo(L+6,0);ctx.lineTo(L-28,11);ctx.lineTo(r0+26,13);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=fc('core');ctx.globalAlpha=.85*fade;ctx.beginPath();ctx.moveTo(r0+30,-2.5);ctx.lineTo(L-20,-2);ctx.lineTo(L-2,0);ctx.lineTo(L-20,2);ctx.lineTo(r0+30,2.5);ctx.closePath();ctx.fill();
  ctx.globalAlpha=fade;ctx.fillStyle='#3a2a24';ctx.fillRect(r0+18,-24,8,48);ctx.fillStyle='#5c4033';ctx.fillRect(r0,-4,20,8);
  ctx.restore();
  v25Glow(e.x+Math.cos(a)*L,e.y+Math.sin(a)*L,26,26,.8*fade);
}
const v25DrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!V25_FRIENDSHIP_KINDS.includes(e.type))return v25DrawPrevious(e);
  V25_TINT=e.color; // 炎をキャラの色に
  try{
    if(e.type==='rampageMissile')return drawRampageMissile(e);
    if(e.type==='flameThrower')return drawFlameThrower(e);
    if(e.type==='burningMeteor')return drawBurningMeteor(e);
    if(e.type==='molotov')return drawMolotov(e);
    return drawFireBlade(e);
  }finally{V25_TINT=null;}
};

// ===========================================================================
// (6) v26b：エナジースパーク（12/09）
// ===========================================================================
// 手番キャラにエネルギーが集まり（charge 秒。v26c：発動キャラではなく手番キャラの位置に追従し、まわりに電撃が走って光球が膨らむ）、その後キャラを中心に半径 radius の大放電。
// 範囲内の敵へ1回ずつダメージ（威力そのまま）。放電の見た目は放射状の電撃・多重の衝撃波・白い閃光。色は発動キャラの色。定義は data.js の FRIENDSHIP_KINDS。
const ENERGY_SPARK={charge:1,radius:380,blast:.7,hits:3,gap:.05};
const esSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind!=='energySpark')return esSpawnPrevious(owner,f,carrier,damage);
  const mover=state.units[state.activeUnit]||owner;
  queueEffect({type:'energySpark',side:'ally',owner,ownerId:owner.id,mover,x:mover.x,y:mover.y,color:owner.color,damage,age:0,t:0,phase:'charge',seed:Math.random()*100});
  tone(300,.9,'sine',.025,0,1200);return true;
};
NEW_COMBOS.push('energySpark');
const esUpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(e.type!=='energySpark')return esUpdatePrevious(e,dt);
  const C=ENERGY_SPARK;e.t+=dt;
  if(e.phase==='charge'){
    const m=e.mover&&state.units.includes(e.mover)?e.mover:null;if(m){e.x=m.x;e.y=m.y;}
    if(e.t<C.charge)return true;
    e.phase='blast';e.t=C.gap;e.pulses=0;
  }
  if(e.pulses<C.hits&&e.t>=C.gap){
    e.pulses++;e.t=0;
    for(const en of v19Living())if(enemyGap(en,e,e)<=C.radius)damageEnemy(en,e.damage,true,{owner:e.owner,charge:.6,hit:{x:e.x,y:e.y,radius:C.radius}});
    ring(e.x,e.y,e.color,C.radius,.5);burst(e.x,e.y,'#ffffff',22,420);burst(e.x,e.y,e.color,22,360);
    state.shake=Math.max(state.shake||0,e.pulses===1?10:6);tone(90,.5,'sawtooth',.06,0,40);tone(1400,.25,'square',.02,0,300);
  }
  return e.pulses<C.hits||e.t<C.blast;
};
const esDrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(e.type!=='energySpark')return esDrawPrevious(e);
  const C=ENERGY_SPARK;
  energySparkFx(e,C.radius,e.phase==='charge'?Math.min(1,e.t/C.charge):Math.min(1,e.t/C.blast));
};
// エナジースパークの見た目（v33：アブソーブスパークでも使うため関数に分けた）。radius：放電の範囲、k：溜め（phase==='charge'）または放電（それ以外）の進み具合 0→1
function energySparkFx(e,radius,k){
  const frame=Math.floor(state.clock*24);
  ctx.save();ctx.beginPath();ctx.rect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip();ctx.lineCap='round';ctx.lineJoin='round';
  if(e.phase==='charge'){
    const R=18+k*34;
    // 範囲の予告（点線の円）
    ctx.globalAlpha=.25+.25*k;ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.setLineDash([8,10]);ctx.beginPath();ctx.arc(e.x,e.y,radius,0,TAU);ctx.stroke();ctx.setLineDash([]);
    // 集まってくる光の粒
    ctx.globalAlpha=1;ctx.fillStyle=e.color;
    for(let i=0;i<14;i++){const a=e.seed+i*TAU/14+e.t*2.4,d=(1-((e.t*1.6+i/14)%1))*(Math.min(radius,330)*.55)+R;ctx.beginPath();ctx.arc(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,2.4,0,TAU);ctx.fill();}
    // 光球
    const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,R*1.6);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,pfRgba(e.color,.7));g.addColorStop(1,pfRgba(e.color,0));
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y,R*1.6,0,TAU);ctx.fill();
    // まわりを走る電撃
    ctx.lineWidth=1.6+k;
    for(const odd of [0,1]){ctx.strokeStyle=odd?'#ffffff':e.color;ctx.beginPath();
      for(let i=odd;i<6+Math.round(k*6);i+=2){const a=e.seed+i*1.9+frame*.7,b=a+.9+plasmaRand(frame+i)*1.2;addSparkBolt(e.x+Math.cos(a)*R,e.y+Math.sin(a)*R,e.x+Math.cos(b)*R*1.4,e.y+Math.sin(b)*R*1.4,5+k*4,frame*1.3+i*5.1);}
      ctx.stroke();}
  }else{
    const p=k,alpha=1-p,R=radius;
    // 白い閃光
    const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,R);g.addColorStop(0,'rgba(255,255,255,'+(.9*alpha)+')');g.addColorStop(.45,pfRgba(e.color,.45*alpha));g.addColorStop(1,pfRgba(e.color,0));
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y,R*(.6+.4*Math.min(1,p*3)),0,TAU);ctx.fill();
    // 多重の衝撃波
    for(let i=0;i<3;i++){const rk=clamp(p*1.4-i*.15,0,1);if(rk<=0)continue;ctx.globalAlpha=(1-rk)*.9;ctx.strokeStyle=i===1?'#ffffff':e.color;ctx.lineWidth=6-i*1.5;ctx.beginPath();ctx.arc(e.x,e.y,R*(.2+.85*rk),0,TAU);ctx.stroke();}
    // 放射状の電撃（白と色の2本のパス）
    ctx.globalAlpha=alpha;ctx.lineWidth=2.4;
    for(const odd of [0,1]){ctx.strokeStyle=odd?'#ffffff':e.color;ctx.beginPath();
      for(let i=odd;i<16;i+=2){const a=e.seed+i*TAU/16+(plasmaRand(frame+i)-.5)*.3,r1=R*(.65+plasmaRand(frame*1.3+i)*.4);addSparkBolt(e.x+Math.cos(a)*R*.12,e.y+Math.sin(a)*R*.12,e.x+Math.cos(a)*r1,e.y+Math.sin(a)*r1,14,frame*2.7+i*3.3);}
      ctx.stroke();}
  }
  ctx.restore();
};

// ===========================================================================
// (7) v26d：ボムスロー／全敵レーザー／十字ウォールミサイル／グロウムーン（12/09）
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。色は全て発動キャラの色。
// ボムスロー：手番キャラが動いている間、発動キャラから手番キャラの今の位置へ interval 秒ごとにドロップボムを投げ続ける（最大 max 個）。
//   ボムは既存のドロップボム（attacks.js の dropBomb：放物線で飛んで着地で爆発）をそのまま使う。
const BOMB_THROW={interval:.45,max:12,radius:140,maxHits:3};
// 全敵レーザー：画面上の全ての敵へ、それぞれの敵を通って壁まで届く貫通レーザーを放つ。
// 12/14 ユーザー指定（v35）：レーザーを太く（width 20→44）、通常のレーザー友情と同じように3回（volleys）撃つ。
//   wait 秒の照準（細い点線）のあと interval 秒ごとに1回ずつ発射し、発射のたびに光って（flash）ダメージ。
const ALL_LASER={width:44,volleys:3,wait:.15,interval:.17,fade:4};
// 十字ウォールミサイル：上下左右の4方向へウォールミサイル（既存の trident の処理）。
// グロウムーン：近くの敵（ボス・中ボスがいればボス）へ三日月形の貫通衝撃波を飛ばす。壁では反射。
//   威力は1秒ごとに2倍（1→2→4→8→16→32倍、5秒で最大）。大きさも r0→r1 へ巨大化。同じ敵へは hitGap 秒に1回。life 秒で消える。
// 12/09 ユーザー指定：音波砲・レールガンのように発動した時点からチャージし、手番キャラの停止後に放つ（それまでは発動キャラの位置でチャージ）。壁では反射せず、画面の外へ完全に出たら消える。
const GROW_MOON={speed:380,r0:34,r1:240,grow:5,maxMult:32,hitGap:.5,life:5,trailGap:.05,trailMax:7}; // life：発射後に飛ぶ最長の秒数
const V26D_KINDS=['bombThrow','allLaser','growMoon'];
NEW_COMBOS.push(...V26D_KINDS);
function growMoonTarget(owner){
  const pool=v19Living(),bosses=pool.filter(en=>en.boss||en.midBoss);
  return v19Nearest(owner,bosses.length?bosses:pool);
}
const v26dSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind==='crossMissile'){
    const bullets=[0,Math.PI/2,Math.PI,-Math.PI/2].map(a=>({x:owner.x,y:owner.y,vx:Math.cos(a)*740,vy:Math.sin(a)*740,generation:0,hitIds:new Set()}));
    queueEffect({type:'trident',side:'ally',bullets,damage,color:owner.color,radius:f.radius??190,maxHits:f.maxHits??3,life:5,age:0,splits:0});
    tone(520,.12,'square',.02,0,260);return true;
  }
  if(!V26D_KINDS.includes(f.kind))return v26dSpawnPrevious(owner,f,carrier,damage);
  const e={type:f.kind,side:'ally',owner,ownerId:owner.id,carrier,x:owner.x,y:owner.y,color:owner.color,damage,age:0};
  if(f.kind==='bombThrow'){
    Object.assign(e,{wait:0,thrown:0,max:f.count??BOMB_THROW.max});
  }else if(f.kind==='allLaser'){
    const targets=v19Living();
    if(!targets.length){showFriendshipActivation(owner.x,owner.y,e.color,FRIENDSHIP_KINDS.allLaser.label);return true;}
    e.beams=targets.map(t=>{const a=Math.atan2(t.y-owner.y,t.x-owner.x);return {to:rayEnd(owner.x,owner.y,Math.cos(a),Math.sin(a))};});
    Object.assign(e,{fired:0,wait:ALL_LASER.wait,flash:0});
  }else{
    const a=v19Angle(carrier); // 向きは発射時（手番キャラの停止後）に決め直す
    Object.assign(e,{waiting:true,vx:Math.cos(a),vy:Math.sin(a),t:0,wait:0,hits:new Map(),trail:[],trailWait:0,step:0,r:GROW_MOON.r0,mult:1,glints:[],glintWait:0});
  }
  queueEffect(e);tone(640,.12,'triangle',.025,0,900);return true;
};
const v26dUpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!V26D_KINDS.includes(e.type))return v26dUpdatePrevious(e,dt);
  if(e.type==='bombThrow'){
    const mover=state.units[state.activeUnit],moving=state.phase==='moving'&&!state.unitStopped&&mover;
    if(!moving||e.thrown>=e.max)return false;
    e.wait-=dt;if(e.wait>0)return true;
    e.wait+=BOMB_THROW.interval;e.thrown++;
    queueEffect({type:'dropBomb',side:'ally',x:e.owner.x,y:e.owner.y,bombs:[{x:mover.x,y:mover.y,delay:0,elapsed:0}],radius:BOMB_THROW.radius,maxHits:BOMB_THROW.maxHits,damage:e.damage,color:e.color,age:0});
    tone(300,.05,'triangle',.015,0,500);return true;
  }
  if(e.type==='allLaser'){
    e.flash=Math.max(0,e.flash-dt*ALL_LASER.fade);
    if(e.fired>=ALL_LASER.volleys)return e.flash>0;
    e.wait-=dt;
    if(e.wait<=0){e.wait+=ALL_LASER.interval;e.fired++;e.flash=1;state.shake=Math.max(state.shake||0,1.5);
      for(const b of e.beams)damageAlongSegment(e,b.to,ALL_LASER.width,e.damage,.4);tone(1180-e.fired*90,.07,'sawtooth',.016,0,700);}
    return true;
  }
  // グロウムーン
  // チャージ（音波砲・レールガンと同じく、発動した時点から）：威力は1秒ごとに2倍、大きさも時間で大きくなる。発射後も5秒までは育ち続ける
  const C=GROW_MOON;e.t+=dt;
  const step=Math.min(Math.round(Math.log2(C.maxMult)),Math.floor(e.t));
  if(step>e.step){e.step=step;if(!e.waiting)ring(e.x,e.y,e.color,e.r+30,.4);else tone(500+step*120,.06,'triangle',.02,0,900);} // 倍率の数字は出さない（12/09 ユーザー指定）
  e.mult=2**e.step;e.r=C.r0+(C.r1-C.r0)*Math.min(1,e.t/C.grow);
  if(e.waiting){
    // 手番キャラが止まるまで、発動キャラの位置でチャージ
    e.x=e.owner.x;e.y=e.owner.y;e.wait+=dt;
    if(state.phase==='moving'&&!state.unitStopped)return true;
    const t=growMoonTarget(e),a=t?Math.atan2(t.y-e.y,t.x-e.x):Math.atan2(e.vy,e.vx);
    e.waiting=false;e.fly=0;e.vx=Math.cos(a)*C.speed;e.vy=Math.sin(a)*C.speed;tone(700,.16,'triangle',.03,0,1100);ring(e.x,e.y,e.color,e.r,.45);
  }
  e.fly+=dt;
  e.x+=e.vx*dt;e.y+=e.vy*dt;
  if(e.fly>=C.life||e.x<FIELD.left-e.r||e.x>FIELD.right+e.r||e.y<FIELD.top-e.r||e.y>FIELD.bottom+e.r)return false; // 反射せず、画面外へ出たら消える
  e.trailWait-=dt;if(e.trailWait<=0){e.trailWait+=C.trailGap;e.trail.unshift({x:e.x,y:e.y,r:e.r,a:Math.atan2(e.vy,e.vx)});if(e.trail.length>C.trailMax)e.trail.pop();}
  // きらめき（三日月の縁から生まれ、後ろへ流れて消える光の粒・星）
  e.glints??=[];for(const g of e.glints){g.x+=g.vx*dt;g.y+=g.vy*dt;g.life-=dt;}e.glints=e.glints.filter(g=>g.life>0);
  e.glintWait=(e.glintWait||0)-dt;
  while(e.glintWait<=0&&e.glints.length<GROW_MOON_FX.glintMax){
    e.glintWait+=GROW_MOON_FX.glintGap/(1+Math.min(1,e.t/C.grow));
    const h=Math.atan2(e.vy,e.vx),ph=h+(Math.random()*2.4-1.2),rr=e.r*(.8+Math.random()*.28),back=h+Math.PI+(Math.random()-.5)*.9,sp=40+Math.random()*70,life=.45+Math.random()*.5;
    e.glints.push({x:e.x+Math.cos(ph)*rr,y:e.y+Math.sin(ph)*rr,vx:Math.cos(back)*sp,vy:Math.sin(back)*sp,life,max:life,size:3+Math.random()*4+e.r*.02,star:Math.random()<.45});
  }
  // 当たり判定：三日月の中心より少し前の円（半径は三日月の大きさに比例）
  const a=Math.atan2(e.vy,e.vx),hx=e.x+Math.cos(a)*e.r*.25,hy=e.y+Math.sin(a)*e.r*.25;
  for(const en of v19Living()){
    if(enemyGap(en,{x:hx,y:hy},{x:hx,y:hy})>e.r*.8)continue;
    const last=e.hits.get(en.id);if(last!==undefined&&e.t-last<C.hitGap)continue;
    e.hits.set(en.id,e.t);damageEnemy(en,e.damage*e.mult,true,{owner:e.owner,charge:.4,hit:{x:hx,y:hy,radius:e.r*.8}});burst(en.x,en.y,e.color,6,180);
  }
  return true;
};
// 三日月のパス（向き +x が凸側）
function growMoonPath(r){
  ctx.beginPath();ctx.arc(0,0,r,-1.25,1.25);ctx.arc(-r*.42,0,r*.86,1.05,-1.05,true);ctx.closePath();
}
// グロウムーンの見た目（12/09 ユーザー指定：三日月型の透き通った綺麗なデザイン、キラキラ。色は持ち主の色）
const GROW_MOON_FX={glintGap:.05,glintMax:30};
// 4方向のきらめき（星形）
function growMoonStar(x,y,s){
  ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?s*.28:s;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}ctx.closePath();
}
function drawGrowMoon(e){
  const col=e.color;
  if(e.waiting){ // チャージ中（12/09 シンプルに）：発動キャラのまわりに細いチャージの輪（5秒で一周）と小さな三日月だけ
    const k=Math.min(1,e.t/GROW_MOON.grow),R=e.owner.r+14;
    ctx.save();ctx.translate(e.x,e.y);ctx.lineCap='round';
    ctx.strokeStyle=pfRgba(col,.25);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.stroke();
    ctx.strokeStyle=pfRgba(col,1);ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R,-Math.PI/2,-Math.PI/2+TAU*k);ctx.stroke();
    const a=-Math.PI/2+TAU*k;ctx.translate(Math.cos(a)*R,Math.sin(a)*R);ctx.rotate(a+Math.PI/2);
    ctx.fillStyle='#ffffff';ctx.strokeStyle=pfRgba(col,1);ctx.lineWidth=1.2;growMoonPath(7+k*4);ctx.fill();ctx.stroke();
    ctx.restore();return;
  }
  const fade=Math.min(1,(GROW_MOON.life-(e.fly||0))/.4),k=Math.min(1,e.t/GROW_MOON.grow),a=Math.atan2(e.vy,e.vx);
  // 残像：薄い三日月
  for(let i=e.trail.length-1;i>=1;i--){
    const p=e.trail[i],q=1-i/e.trail.length;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);
    ctx.globalAlpha=fade*.16*q;ctx.fillStyle=pfRgba(col,1);growMoonPath(p.r*(1-i*.02));ctx.fill();ctx.restore();
  }
  ctx.save();ctx.translate(e.x,e.y);ctx.rotate(a);
  // やわらかな外側の光（shadowBlur は使わず、少し大きい三日月を薄く重ねる）
  ctx.globalAlpha=fade*.18;ctx.fillStyle=pfRgba(col,1);growMoonPath(e.r*1.12);ctx.fill();
  ctx.globalAlpha=fade*.25;growMoonPath(e.r*1.05);ctx.fill();
  // 透き通った本体：内側はほぼ透明、外縁へ向かって色が濃くなり、縁は白く光る
  const g=ctx.createLinearGradient(-e.r*.45,0,e.r,0);g.addColorStop(0,pfRgba(col,.06));g.addColorStop(.5,pfRgba(col,.28));g.addColorStop(.82,pfRgba(col,.6));g.addColorStop(.95,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,1)');
  ctx.globalAlpha=fade;ctx.fillStyle=g;growMoonPath(e.r);ctx.fill();
  // 縁取り：外側の白いハイライト、内側の細い光の線
  ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=2+3*k;ctx.beginPath();ctx.arc(0,0,e.r*.97,-1.15,1.15);ctx.stroke();
  ctx.strokeStyle=pfRgba(col,.85);ctx.lineWidth=1.2;growMoonPath(e.r);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-e.r*.42,0,e.r*.86,-.95,.95);ctx.stroke();
  // 縁を流れるきらめき
  ctx.fillStyle='#ffffff';
  for(let i=0;i<4;i++){const t=state.clock*2.4+i*1.6,b=-1.1+((t*.37)%1)*2.2;ctx.globalAlpha=fade*(.45+.55*Math.abs(Math.sin(t*2)));growMoonStar(Math.cos(b)*e.r*.97,Math.sin(b)*e.r*.97,4+k*5);ctx.fill();}
  ctx.restore();
  // 後ろへ流れる光の粒と星
  ctx.save();
  for(const p of e.glints||[]){const q=p.life/p.max;ctx.globalAlpha=fade*q;
    if(p.star){ctx.fillStyle='#ffffff';growMoonStar(p.x,p.y,p.size*(.6+.4*q));ctx.fill();}
    else{ctx.fillStyle=pfRgba(col,.9);ctx.beginPath();ctx.arc(p.x,p.y,p.size*.35,0,TAU);ctx.fill();}}
  ctx.restore();
  // 倍率の数字は描かない（12/09 ユーザー指定）
}
const v26dDrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!V26D_KINDS.includes(e.type))return v26dDrawPrevious(e);
  if(e.type==='bombThrow')return; // 投げたボムは dropBomb として描かれる
  if(e.type==='allLaser'){
    // 通常のレーザー友情（rendering.js の laser）と同じ描き方：発射前は細い点線、発射のたびに太く光ってから細くなる（3回）
    const W=ALL_LASER.width,f=e.flash||0;
    ctx.save();ctx.lineCap='round';
    for(const b of e.beams){
      ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(b.to.x,b.to.y);
      if(!e.fired){ctx.globalAlpha=.4+Math.sin(e.age*40)*.12;ctx.strokeStyle=e.color;ctx.lineWidth=1.5;ctx.setLineDash([6,8]);ctx.stroke();ctx.setLineDash([]);continue;}
      const fading=e.fired>=ALL_LASER.volleys?f:1; // 3回目の後は消えていく
      ctx.globalAlpha=(.28+f*.72)*fading;drawFriendLaser(e.x,e.y,b.to.x,b.to.y,W*(.45+.55*f),W*.3*(.4+.6*f),e.color);
    }
    if(e.fired){ctx.globalAlpha=.4+f*.6;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(e.x,e.y,6+f*14,0,TAU);ctx.fill();}
    ctx.restore();return;
  }
  ctx.save();drawGrowMoon(e);ctx.restore();
};

// ===========================================================================
// (8) v26e：雷神の太鼓／風神の風車（12/09）・風神＆雷神のショットスキルの全画面電撃
// ===========================================================================
// 雷神の太鼓（感電友情・誘発可能）：発動キャラのまわりに三つ巴の鼓を4つ出す。そのショットの間、手番キャラが壁に触れる度に鼓が共鳴し、
// 「壁に触れた位置」と「発動キャラの位置」にスパーク型の爆発を起こす。発動キャラの位置の爆発は、爆発が起こる度に範囲が大きくなる。
// 爆発は味方の友情を誘発する（発動キャラ自身は除く）。感電は他の感電友情と同じ（v39：当たったら必ず感電）。
// wallRadius：壁に触れた位置の爆発（大きさは固定）。発動キャラの位置の爆発は baseRadius から爆発ごとに grow ずつ大きくなる。
// powerStep：手番キャラが壁に触れる度に、爆発の威力が+2%（加算。12/09 ユーザー指定）
const RAIJIN_DRUM={powerStep:.02,wallRadius:150,baseRadius:140,grow:50,maxRadius:440,maxHits:2,blastLife:.55,orbit:30,drum:15};
// 風神の風車：手番キャラに風車を付与。手番キャラの速度が trigger 以下になると風車が爆発（周囲にダメージ＋ホーミング12発）し、
// 手番キャラを加速させる（通常の加速＝2倍に、さらに add スピード）。速度の単位はキャラのスピード値と同じ
// （最大に引っ張った時の発射速度がスピード値×unit px/秒なので、px/秒 ÷ unit で換算）。
const FUJIN_WINDMILL={trigger:50,add:150, // add：12/09 ユーザー指定で300→150
  unit:11,radius:220,maxHits:3,homing:12,homingMult:.35};
// 風神＆雷神のショットスキル：停止後、画面全体に電撃を3回（威力420・感電属性）
const FUJIN_STORM={power:420,strikes:3,gap:.05,flash:.22,bolts:7}; // 12/09 ユーザー指定：素早く3回・キャラカラー・軽く
const V26E_KINDS=['raijinDrum','fujinWindmill','fujinStorm'];
NEW_COMBOS.push(...V26E_KINDS);
ELECTRIC_KINDS.add('raijinDrum');ELECTRIC_KINDS.add('fujinStorm');
// 見た目（12/09 ユーザー指定）：スパークウォール Lv.5・スパークコンテナ・エナジースパークと同じ描き方（rendering.js の addSparkBolt で
// 白と色の2本のパスにまとめ、フレームごとに plasmaRand で形を変える。shadowBlur・稲妻の点列の保存はしない）。
// 長い線は区切って addSparkBolt を繋ぐ（1区切り約70px）
function v26eLongBolt(x0,y0,x1,y1,jag,seed){
  const n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/70));let px=x0,py=y0;
  for(let i=1;i<=n;i++){const k=i/n,o=i===n?0:(plasmaRand(seed+i*2.9)-.5)*jag*2,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=x0+dx*k-dy/l*o,ny=y0+dy*k+dx/l*o;addSparkBolt(px,py,nx,ny,jag*.6,seed+i*5.3);px=nx;py=ny;}
}
// エナジースパークの爆発と同じ見た目の光球（白い閃光＋多重の衝撃波＋放射状の電撃）。p は 0→1 の進み具合
// 色（12/09 ユーザー指定）：オールキラーのような3色グラデーション（青・青緑・水色）。雷神の太鼓とショットスキルの電撃で共通
const RAIJIN_COLORS=['#2e6be6','#12ad9c','#5ccaf5'];
function v26eGrad(x0,y0,x1,y1,a=1){
  const g=ctx.createLinearGradient(x0,y0,x1,y1);RAIJIN_COLORS.forEach((c,i)=>g.addColorStop(i/2,pfRgba(c,a)));return g;
}
function v26eSparkBurst(x,y,R,p,seed,rays=12){
  const alpha=1-p,frame=Math.floor(state.clock*24),C=RAIJIN_COLORS,grad=v26eGrad(x-R,y-R,x+R,y+R);
  const g=ctx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,255,255,'+(.9*alpha)+')');g.addColorStop(.3,pfRgba(C[2],.5*alpha));g.addColorStop(.6,pfRgba(C[1],.35*alpha));g.addColorStop(1,pfRgba(C[0],0));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R*(.6+.4*Math.min(1,p*3)),0,TAU);ctx.fill();
  for(let i=0;i<3;i++){const rk=clamp(p*1.4-i*.15,0,1);if(rk<=0)continue;ctx.globalAlpha=(1-rk)*.9;ctx.strokeStyle=i===1?'#ffffff':grad;ctx.lineWidth=5-i*1.2;ctx.beginPath();ctx.arc(x,y,R*(.2+.85*rk),0,TAU);ctx.stroke();}
  ctx.globalAlpha=alpha;ctx.lineWidth=2.2;
  for(const odd of [0,1]){ctx.strokeStyle=odd?'#ffffff':grad;ctx.beginPath();
    for(let i=odd;i<rays;i+=2){const a=seed+i*TAU/rays+(plasmaRand(frame+i)-.5)*.3,r1=R*(.65+plasmaRand(frame*1.3+i)*.4);addSparkBolt(x+Math.cos(a)*R*.12,y+Math.sin(a)*R*.12,x+Math.cos(a)*r1,y+Math.sin(a)*r1,Math.max(6,R*.05),frame*2.7+i*3.3);}
    ctx.stroke();}
  ctx.globalAlpha=1;
}
// スパーク型の爆発：範囲内の敵へ中心に近いほど多段ヒット。味方の友情を誘発（exclude は除く）
function raijinSparkBlast(e,x,y,radius){
  for(const en of v19Living()){
    const gap=enemyGap(en,{x,y},{x,y});if(gap>radius)continue;
    const hits=Math.max(1,Math.min(RAIJIN_DRUM.maxHits,Math.ceil((1-gap/radius)*RAIJIN_DRUM.maxHits)));
    for(let h=0;h<hits&&en.alive;h++)damageEnemy(en,e.damage*(1+RAIJIN_DRUM.powerStep*e.resonance),true,{owner:e.owner,charge:.3,hit:{x,y,radius}});
  }
  for(const ally of state.units)if(ally!==e.owner&&!e.induced.has(ally.id)&&Math.hypot(ally.x-x,ally.y-y)<=radius+ally.r){e.induced.add(ally.id);friendshipBlast(ally);}
  e.blasts.push({x,y,r:radius,age:0,seed:Math.random()*TAU});
  state.shake=Math.max(state.shake,4);tone(1300,.08,'sawtooth',.025,0,240);
}
// 手番キャラが壁に触れた時（simulation.js の壁の処理から）。爆発は次の更新でまとめて起こす（感電の抽選単位・ダメージの持ち主を揃えるため）
function raijinDrumWallTouch(unit){
  for(const e of state.effects)if(e.type==='raijinDrum'&&!e.ending)e.pending.push({x:unit.x,y:unit.y});
}
const v26eSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(!V26E_KINDS.includes(f.kind))return v26eSpawnPrevious(owner,f,carrier,damage);
  const e={type:f.kind,side:'ally',owner,ownerId:owner.id,x:owner.x,y:owner.y,color:owner.color,damage,age:0};
  if(f.kind==='raijinDrum'){
    // 同じキャラの鼓がすでに出ていれば、新しく出さない
    if(state.effects.some(x=>x.type==='raijinDrum'&&x.owner===owner&&!x.ending))return true;
    Object.assign(e,{pending:[],resonance:0,blasts:[],induced:new Set(),pulse:0,ending:false,fade:0,spin:Math.random()*TAU});
  }else{
    const mover=state.units[state.activeUnit];
    if(!mover||state.phase!=='moving'||state.unitStopped){showFriendshipActivation(owner.x,owner.y,owner.color,FRIENDSHIP_KINDS.fujinWindmill.label);return true;}
    if(state.effects.some(x=>x.type==='fujinWindmill'&&x.target===mover&&x.armed))return true; // 風車は手番キャラに1つまで
    Object.assign(e,{target:mover,armed:true,spin:0,burstAge:-1,f});
  }
  queueEffect(e);tone(f.kind==='raijinDrum'?180:520,.14,'triangle',.03,0,f.kind==='raijinDrum'?90:900);return true;
};
const v26eUpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!V26E_KINDS.includes(e.type))return v26eUpdatePrevious(e,dt);
  if(e.type==='raijinDrum'){
    e.x=e.owner.x;e.y=e.owner.y;e.spin+=dt*1.4;e.pulse=Math.max(0,e.pulse-dt*3);
    while(e.pending.length){
      const p=e.pending.shift(),C=RAIJIN_DRUM;e.resonance++;e.pulse=1;
      raijinSparkBlast(e,p.x,p.y,C.wallRadius);
      raijinSparkBlast(e,e.x,e.y,Math.min(C.maxRadius,C.baseRadius+C.grow*(e.resonance-1)));
      floatingText(e.x,e.y-e.owner.r-30,'共鳴 '+e.resonance,e.color,13);
    }
    for(const b of e.blasts)b.age+=dt;e.blasts=e.blasts.filter(b=>b.age<RAIJIN_DRUM.blastLife);
    if(!e.ending&&(state.phase!=='moving'||state.unitStopped))e.ending=true;
    if(e.ending)e.fade+=dt;
    return !e.ending||e.fade<.4||e.blasts.length>0;
  }
  if(e.type==='fujinWindmill'){
    const m=e.target;e.x=m.x;e.y=m.y;e.spin+=dt*(6+Math.hypot(m.vx,m.vy)/200);
    if(!e.armed){e.burstAge+=dt;return e.burstAge<.6;}
    if(state.phase!=='moving'||state.unitStopped||m!==state.units[state.activeUnit])return false;
    if(Math.hypot(m.vx,m.vy)/FUJIN_WINDMILL.unit>FUJIN_WINDMILL.trigger)return true;
    // 風車が爆発：周囲へダメージ＋ホーミング12発、手番キャラを加速
    const C=FUJIN_WINDMILL;e.armed=false;e.burstAge=0;
    for(const en of v19Living()){
      const gap=enemyGap(en,m,m);if(gap>C.radius)continue;
      const hits=Math.max(1,Math.min(C.maxHits,Math.ceil((1-gap/C.radius)*C.maxHits)));
      for(let h=0;h<hits&&en.alive;h++)damageEnemy(en,e.damage,true,{owner:e.owner,charge:.3,hit:{x:m.x,y:m.y,radius:C.radius}});
    }
    const targets=friendshipVisualTargets(m);if(targets.length)spawnHoming('ally',m,targets,{count:C.homing,damage:e.damage*C.homingMult,color:e.color});
    const v=Math.hypot(m.vx,m.vy),d=v>.01?{vx:m.vx/v,vy:m.vy/v}:(()=>{const s=state.shotDirection||{vx:0,vy:-1},l=Math.hypot(s.vx,s.vy)||1;return {vx:s.vx/l,vy:s.vy/l};})();
    const speed=v*2+C.add*C.unit;m.vx=d.vx*speed;m.vy=d.vy*speed;
    ring(m.x,m.y,e.color,C.radius,.5);burst(m.x,m.y,e.color,18,260);floatingText(m.x,m.y-52,'WINDMILL BOOST',e.color,15);
    state.shake=Math.max(state.shake,4);tone(260,.25,'sawtooth',.03,0,1200);
    return true;
  }
  // 風神＆雷神のショットスキル：全画面電撃
  e.timer-=dt;e.flash=Math.max(0,e.flash-dt/FUJIN_STORM.flash);
  if(e.done<FUJIN_STORM.strikes&&e.timer<=0){
    e.timer+=FUJIN_STORM.gap;e.done++;e.flash=1;e.jitterAt=state.clock;e.bolts=fujinStormBolts(e);
    for(const en of v19Living()){
      const weak=weakPositions(en)[0];
      const hit=weak?weak:{x:en.x,y:en.y,radius:en.r};
      damageEnemy(en,e.damage,true,{owner:e.owner,charge:.3,hit:{x:hit.x,y:hit.y,radius:hit.r||en.r}});
    }
    state.shake=Math.max(state.shake,9);tone(90,.3,'sawtooth',.05,0,40);tone(1800,.12,'square',.03,0,300);
  }
  return e.done<FUJIN_STORM.strikes||e.flash>0;
};
// 画面全体を走る電撃：画面の端から端へ走る稲妻（端点だけ保存。形は描画時にフレームごとに変わる）＋敵それぞれの位置で光球
function fujinStormBolts(e){
  const edge=()=>{const s=Math.floor(Math.random()*4),t=Math.random();return s===0?{x:FIELD.left+t*(FIELD.right-FIELD.left),y:FIELD.top}:s===1?{x:FIELD.right,y:FIELD.top+t*(FIELD.bottom-FIELD.top)}:s===2?{x:FIELD.left+t*(FIELD.right-FIELD.left),y:FIELD.bottom}:{x:FIELD.left,y:FIELD.top+t*(FIELD.bottom-FIELD.top)};};
  const lines=[];
  for(let i=0;i<FUJIN_STORM.bolts;i++){const a=edge();let b=edge();for(let n=0;n<5&&Math.hypot(a.x-b.x,a.y-b.y)<300;n++)b=edge();lines.push([a.x,a.y,b.x,b.y,Math.random()*99]);}
  for(const en of v19Living())lines.push([en.x+(Math.random()-.5)*120,FIELD.top,en.x,en.y,Math.random()*99]);
  e.hitsAt=v19Living().map(en=>({x:en.x,y:en.y,r:en.r+60,seed:Math.random()*TAU}));
  return lines;
}
function spawnFujinStorm(unit){
  const damage=FUJIN_STORM.power*(effectiveAttack(unit)/1000)*(unit.chipFriendMultiplier||1)*(typeof friendBoost==='function'?friendBoost(unit):1);
  // 感電の抽選単位：このスキル1回の発動（3回の電撃で共通）
  queueEffect({type:'fujinStorm',side:'ally',owner:unit,ownerId:unit.id,x:unit.x,y:unit.y,color:unit.color,damage,age:0,timer:.15,done:0,flash:0,jitterAt:0,bolts:[],hitsAt:[],activation:state.activationSeq=(state.activationSeq||0)+1});
  floatingText(unit.x,unit.y-66,'THUNDER STORM',RAIJIN_COLORS[0],16);
}
// 三つ巴の印（半径 r）：頭の丸と、外周に沿って細くなる尾を3つ
function v26eTomoe(x,y,r,rot,color){
  const d=r*.46,a=r*.3,R=d+a,span=1.3,n=12;
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=color;
  for(let i=0;i<3;i++){
    ctx.rotate(TAU/3);ctx.beginPath();ctx.arc(0,-d,a,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(0,0,R,-Math.PI/2,-Math.PI/2+span);
    for(let k=n;k>=0;k--){const t=k/n,ang=-Math.PI/2+span*t,rr=(d-a)+(R-(d-a))*t*t;ctx.lineTo(Math.cos(ang)*rr,Math.sin(ang)*rr);}
    ctx.closePath();ctx.fill();
  }
  ctx.restore();
}
function drawRaijinDrum(e){
  const fade=e.ending?Math.max(0,1-e.fade/.4):1,C=RAIJIN_DRUM,orbit=e.owner.r+C.orbit;
  // 鼓をつなぐ輪
  ctx.save();ctx.globalAlpha=fade*(.35+.4*e.pulse);ctx.strokeStyle=v26eGrad(e.x-orbit,e.y-orbit,e.x+orbit,e.y+orbit);ctx.lineWidth=3+3*e.pulse;ctx.beginPath();ctx.arc(e.x,e.y,orbit,0,TAU);ctx.stroke();ctx.restore();
  for(let i=0;i<4;i++){
    const a=e.spin+i*TAU/4,x=e.x+Math.cos(a)*orbit,y=e.y+Math.sin(a)*orbit,r=C.drum*(1+.35*e.pulse);
    ctx.save();ctx.globalAlpha=fade;
    if(e.pulse>0){const frame=Math.floor(state.clock*24);ctx.globalAlpha=fade*e.pulse;ctx.lineWidth=2;for(const odd of [0,1]){ctx.strokeStyle=odd?'#ffffff':RAIJIN_COLORS[i%3];ctx.beginPath();addSparkBolt(x,y,e.x,e.y,5,frame*1.7+i*3+odd);ctx.stroke();}ctx.globalAlpha=fade;}
    ctx.fillStyle=v26eGrad(x-r,y-r,x+r,y+r);ctx.strokeStyle='#ffffff';ctx.lineWidth=2.4;
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke();
    ctx.fillStyle='#f2fbff';ctx.beginPath();ctx.arc(x,y,r*.78,0,TAU);ctx.fill();
    v26eTomoe(x,y,r*.74,-e.spin*2,v26eGrad(x-r,y-r,x+r,y+r));
    ctx.restore();
  }
  if(e.blasts.length){
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.rect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip();
    for(const b of e.blasts)v26eSparkBurst(b.x,b.y,b.r,b.age/C.blastLife,b.seed,b.r>200?16:12);
    ctx.restore();
  }
}
function drawFujinWindmill(e){
  const m=e.target;
  if(!e.armed){const p=e.burstAge/.6;ctx.save();ctx.globalAlpha=1-p;ctx.strokeStyle=pfRgba(e.color,1);ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(m.x,m.y,FUJIN_WINDMILL.radius*(.3+p*.8)+i*14,e.spin+i,e.spin+i+2.4);ctx.stroke();}ctx.restore();return;}
  // 手番キャラの上で回る4枚羽の風車
  ctx.save();ctx.translate(m.x,m.y-m.r-16);ctx.rotate(e.spin);
  for(let i=0;i<4;i++){ctx.rotate(TAU/4);ctx.fillStyle=i%2?pfRgba(e.color,1):'#ffffff';ctx.strokeStyle=pfRgba(e.color,1);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(13,-3);ctx.quadraticCurveTo(15,6,4,7);ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.fillStyle='#ffffff';ctx.strokeStyle=pfRgba(e.color,1);ctx.beginPath();ctx.arc(0,0,3,0,TAU);ctx.fill();ctx.stroke();
  ctx.restore();
  // 風の筋
  ctx.save();ctx.globalAlpha=.45;ctx.strokeStyle=pfRgba(e.color,1);ctx.lineWidth=1.6;for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(m.x,m.y,m.r+8+i*6,e.spin*.5+i*Math.PI,e.spin*.5+i*Math.PI+1.4);ctx.stroke();}ctx.restore();
}
function drawFujinStorm(e){
  if(e.flash<=0)return;
  const f=e.flash,frame=Math.floor(state.clock*24);
  ctx.save();ctx.beginPath();ctx.rect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip();ctx.lineCap='round';ctx.lineJoin='round';
  // 画面全体の閃光（青・青緑・水色のグラデーション）
  const grad=v26eGrad(FIELD.left,FIELD.top,FIELD.right,FIELD.bottom);
  ctx.globalAlpha=.28*f;ctx.fillStyle=grad;ctx.fillRect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);
  // 走る稲妻：太い光→グラデーション→白の芯（すべて1本のパスにまとめる）
  ctx.globalAlpha=Math.min(1,f*1.5);
  for(const [w,c] of [[9,v26eGrad(FIELD.left,FIELD.top,FIELD.right,FIELD.bottom,.35)],[4,grad],[1.8,'#ffffff']]){
    ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();
    for(const [x0,y0,x1,y1,sd] of e.bolts)v26eLongBolt(x0,y0,x1,y1,22,sd+frame*1.9);
    ctx.stroke();
  }
  // 敵の位置の光球
  for(const h of e.hitsAt)v26eSparkBurst(h.x,h.y,h.r,1-f,h.seed,10);
  ctx.restore();
}
const v26eDrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!V26E_KINDS.includes(e.type))return v26eDrawPrevious(e);
  ctx.save();
  if(e.type==='raijinDrum')drawRaijinDrum(e);else if(e.type==='fujinWindmill')drawFujinWindmill(e);else drawFujinStorm(e);
  ctx.restore();
};

// ===========================================================================
// (9) v26n：グリッターボール（12/10）
// ===========================================================================
// ユーザー指定：触れた壁の面数に応じて威力が増す光の玉。発動した時点では発動キャラの位置で待機し、手番キャラ（触れた味方）が停止したら
// その停止位置へ向かって放たれる。手番キャラが停止までに触れた壁の面数（state.wallSides、1〜4面）で威力が上がり、最大5倍。
// 12/10 ユーザー指定（参考画像あり）：敵に当たったらすぐに爆発（貫通しない）。爆発は大きな半透明の光の球。範囲内の敵それぞれに1回ダメージ。
// 12/10 追記：停止位置は投げる方向を決めるだけ（そこでは爆発しない）。敵に当たらなければそのまま飛んで画面外で消える。
// 爆発は従来の爆発（attacks.js の spawnExplosion。ウォールミサイル等と同じ見た目）。
// mults：触れた壁の面数 0〜4 の倍率（0面は等倍。4面で5倍）。玉の大きさ r0＋面数×rStep、爆発の半径 blast＋面数×blastStep
const GLITTER_BALL={mults:[1,2,3,4,5],speed:1100,r0:24,rStep:4,blast:150,blastStep:15,sparkleGap:.04,sparkleMax:24};
NEW_COMBOS.push('glitterBall');
function glitterRgb(hex){const h=String(hex).replace('#','').slice(0,6);return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0);}
const glitterRgba=(rgb,a,mix=0)=>'rgba('+rgb.map(v=>Math.round(v+(255-v)*mix)).join(',')+','+a+')'; // mix：白に寄せる割合
const v26nSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind!=='glitterBall')return v26nSpawnPrevious(owner,f,carrier,damage);
  queueEffect({type:'glitterBall',side:'ally',owner,ownerId:owner.id,carrier,x:owner.x,y:owner.y,color:owner.color,rgb:glitterRgb(owner.color),damage,age:0,
    waiting:true,walls:0,mult:1,r:GLITTER_BALL.r0,sparkles:[],sparkleWait:0,trail:[],pop:-1,seed:Math.random()*TAU});
  tone(880,.1,'triangle',.025,0,1400);return true;
};
// 爆発：従来の爆発（spawnExplosion）。範囲内の敵それぞれに1回ダメージ
function glitterExplode(e){
  const C=GLITTER_BALL;e.pop=0;e.trail=[];
  withDamageOwner(e.owner,()=>spawnExplosion('ally',{x:e.x,y:e.y},v19Living(),{radius:C.blast+e.walls*C.blastStep,maxHits:1,damage:e.damage*e.mult,color:e.color,noInduce:true})); // 味方の友情は誘発しない
  tone(1500,.1,'triangle',.02,0,2200);
}
const v26nUpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(e.type!=='glitterBall')return v26nUpdatePrevious(e,dt);
  const C=GLITTER_BALL;
  for(const g of e.sparkles){g.x+=g.vx*dt;g.y+=g.vy*dt;g.vx*=.95;g.vy*=.95;g.life-=dt;}e.sparkles=e.sparkles.filter(g=>g.life>0);
  if(e.pop>=0)return false; // 爆発は spawnExplosion の効果として描かれる
  e.sparkleWait-=dt;while(e.sparkleWait<=0&&e.sparkles.length<C.sparkleMax){e.sparkleWait+=C.sparkleGap;const a=Math.random()*TAU,rr=e.r*(.8+Math.random()*.5),sp=30+Math.random()*80,life=.3+Math.random()*.35;e.sparkles.push({x:e.x+Math.cos(a)*rr,y:e.y+Math.sin(a)*rr,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life,max:life,size:1.5+Math.random()*2.5});}
  if(e.waiting){
    // 手番キャラが止まるまで発動キャラの位置で待機。触れた壁の面数に合わせて大きく・明るくなる
    e.x=e.owner.x;e.y=e.owner.y;
    const walls=Math.min(4,state.wallSides?.size||0);
    if(walls>e.walls){e.walls=walls;ring(e.x,e.y,e.color,C.r0+walls*C.rStep+26,.35);tone(700+walls*160,.07,'triangle',.022,0,1300);}
    e.mult=C.mults[e.walls];e.r=C.r0+e.walls*C.rStep;
    if(state.phase==='moving'&&!state.unitStopped)return true;
    const mover=state.units[state.activeUnit]||e.carrier;
    e.waiting=false;
    const d=Math.hypot(mover.x-e.x,mover.y-e.y),a=d<1?v19Angle(e.carrier):Math.atan2(mover.y-e.y,mover.x-e.x); // 停止位置は向きの参照のみ
    e.vx=Math.cos(a)*C.speed;e.vy=Math.sin(a)*C.speed;
    tone(990,.16,'sine',.03,0,1700);
  }
  const step=C.speed*dt,ux=e.vx/C.speed,uy=e.vy/C.speed;
  // 細かく進めて、最初に触れた敵の位置で爆発（12/10 ユーザー指定：当たったらすぐ爆発）
  let moved=0;
  const steps=Math.ceil(step/8);
  for(let i=0;i<steps;i++){
    const d=Math.min(8,step-moved),from={x:e.x,y:e.y};e.x+=ux*d;e.y+=uy*d;moved+=d;
    if(v19Living().some(en=>enemyGap(en,from,e)<=e.r)){glitterExplode(e);return true;}
  }
  e.trail.unshift({x:e.x,y:e.y});if(e.trail.length>8)e.trail.pop();
  return !(e.x<FIELD.left-e.r||e.x>FIELD.right+e.r||e.y<FIELD.top-e.r||e.y>FIELD.bottom+e.r); // 敵に当たらなければ画面外で消える
};
// 見た目（12/10 ユーザーの参考画像）：玉＝白く輝く芯から光の筋が放射状に伸びる光球（持ち主の色）。
function glitterFlare(e,x,y,R,n,alpha){
  // 放射状の光の筋（細い三角形。長さが揺らぐ）
  const t=state.clock;
  for(let i=0;i<n;i++){
    const a=e.seed+i*TAU/n+t*.8,L=R*(1.05+.45*Math.abs(Math.sin(t*9+i*2.3))),w=R*.09;
    ctx.globalAlpha=alpha*(i%2?.55:.9);ctx.fillStyle=i%2?glitterRgba(e.rgb,1,.5):'#ffffff';
    ctx.beginPath();ctx.moveTo(x+Math.cos(a+Math.PI/2)*w,y+Math.sin(a+Math.PI/2)*w);ctx.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);ctx.lineTo(x+Math.cos(a-Math.PI/2)*w,y+Math.sin(a-Math.PI/2)*w);ctx.closePath();ctx.fill();
  }
}
function drawGlitterBall(e){
  const C=GLITTER_BALL,rgb=e.rgb,t=state.clock;
  for(const g of e.sparkles){const k=g.life/g.max;ctx.globalAlpha=k;ctx.fillStyle=k>.5?'#ffffff':e.color;ctx.beginPath();ctx.arc(g.x,g.y,g.size*k+.8,0,TAU);ctx.fill();}
  const R=e.r;
  for(let i=e.trail.length-1;i>=1;i--){const q=e.trail[i],k=1-i/e.trail.length;ctx.globalAlpha=k*.35;ctx.fillStyle=glitterRgba(rgb,1,.3);ctx.beginPath();ctx.arc(q.x,q.y,R*(.4+k*.5),0,TAU);ctx.fill();}
  // 外側のぼんやりした光
  const halo=ctx.createRadialGradient(e.x,e.y,R*.3,e.x,e.y,R*2.3);
  halo.addColorStop(0,glitterRgba(rgb,.55,.3));halo.addColorStop(1,glitterRgba(rgb,0,0));
  ctx.globalAlpha=.85+.15*Math.sin(t*12);ctx.fillStyle=halo;ctx.beginPath();ctx.arc(e.x,e.y,R*2.3,0,TAU);ctx.fill();
  // 光球本体（中心は白、外へ持ち主の色）
  const body=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,R);
  body.addColorStop(0,'#ffffff');body.addColorStop(.3,glitterRgba(rgb,1,.7));body.addColorStop(.75,glitterRgba(rgb,.9,.15));body.addColorStop(1,glitterRgba(rgb,.15,0));
  ctx.globalAlpha=1;ctx.fillStyle=body;ctx.beginPath();ctx.arc(e.x,e.y,R,0,TAU);ctx.fill();
  glitterFlare(e,e.x,e.y,R*.95,12,1);
  ctx.globalAlpha=1;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(e.x,e.y,R*.28,0,TAU);ctx.fill();
  // 触れた壁の面数ぶんの光の輪
  ctx.strokeStyle=glitterRgba(rgb,.8,.5);ctx.lineWidth=2;
  for(let i=0;i<e.walls;i++){ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(e.x,e.y,R*1.35+i*6,t*3+i,t*3+i+TAU*.65);ctx.stroke();}
  ctx.globalAlpha=1;
}
const v26nDrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(e.type!=='glitterBall')return v26nDrawPrevious(e);
  ctx.save();drawGlitterBall(e);ctx.restore();
};

// (10) v33 以降の友情コンボ（ハイエナジーサークル〜）は js/friendship3.js へ移動（v35・12/14 ユーザー指定）。新しい友情コンボは friendship3.js に追加する。
