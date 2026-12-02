'use strict';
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
