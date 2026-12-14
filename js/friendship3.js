'use strict';
// 友情コンボ（追加分その3）。friendship2.js が長くなったため、v35（12/14 ユーザー指定）で新しく作ったファイル。
// これから新しく作る友情コンボはこのファイルに追加する（friendship2.js には追加しない）。index.html では friendship2.js の直後に読み込む。
// 基本の仕組みは friendship.js（spawnNewFriendship / updateNewFriendship / drawNewFriendship）。friendship2.js の共通関数（v19Living など）も使う。
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS、キャラへの割り当ては data.js の CHARACTERS / SECONDARIES。
// (10) は friendship2.js から移動（番号は friendship2.js の続き）。

// ===========================================================================
// (10) v33：ハイエナジーサークル／オートジャベリンバースト／アブソーブスパーク／バウンドヒールボム（12/14）・ノストラダムスの星弾
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。色は全て発動キャラの色。
// ハイエナジーサークル（モンストのハイエナジーサークルが元ネタ）：発動キャラの位置から光の輪が画面全体へ広がり、輪が通った敵へ1回ずつダメージ。
//   アルマゲドンと同じく、全ての敵とその弱点に当たる（ヒットの範囲を画面全体にして弱点判定）。
//   12/14 ユーザー指定（本家のように）：まず発動キャラのまわりに半径 r0 の輪が appear 秒で現れて hold 秒まで止まり、その後 expand 秒かけて
//   ゆっくり（出だしは遅く）画面の一番遠い角まで広がる。
const HIGH_ENERGY_CIRCLE={appear:.12,hold:.45,r0:110,expand:.95,fade:.35,width:26};
// 輪の半径（経過秒 t）
function highEnergyRadius(e,t){
  const C=HIGH_ENERGY_CIRCLE;if(t<=0)return 0;
  if(t<C.appear)return C.r0*(1-Math.pow(1-t/C.appear,2));
  if(t<C.hold)return C.r0;
  const k=Math.min(1,(t-C.hold)/C.expand),ease=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2; // 出だしはゆっくり
  return C.r0+(e.maxR-C.r0)*ease;
}
// オートジャベリンバースト（モンストのオートジャベリンバーストが元ネタ）：手番キャラ（触れた味方）のまわりに属性貫通爆破弾を最大 count 個付与。
//   手番キャラから seek px 以内に敵がいれば interval 秒ごとに1発ずつ、一番近い敵へ放つ（手番キャラの停止後は残りを順に放つ）。
//   弾は敵を貫通し（各敵1回）、最初に当たった敵の位置で1回だけ爆発（spawnExplosion：半径 blast・maxHits 段・味方の友情も誘発）。
//   12/14 ユーザー指定（v35）：発射間隔を長く（interval .14→.28、停止後 .09→.18）、その代わり爆発範囲を大きく（blast 175→250）。
const AUTO_JAVELIN={orbit:40,spin:4.2,seek:300,interval:.28,stopInterval:.18,speed:1150,r:9,len:46,blast:250,maxHits:2,trail:6};
// アブソーブスパーク：発動キャラの位置で待機し、手番キャラの停止後に発動キャラを中心に放電（見た目はエナジースパーク）。
//   範囲＝base＋手番キャラとの距離×perDist（min〜max）。当たった敵の数×heal のHPを回復。
const ABSORB_SPARK={base:120,perDist:.5,min:150,max:600,blast:.7,heal:200,orb:.5};
// バウンドヒールボム：ランダムな方向へ跳ねながら2回動くヒールボムを count 個投げる。味方に当たるとHP heal 回復（ダメージ・誘発なし）。
//   12/14 ユーザー指定：ドロップボム／クロスバウンドボムを参考に作り直し。見た目は同じ六角形のボム（導火線つき・着地点に点線の円・影）で、
//   1回目は発動キャラからドロップボムのように放物線で投げ（throwTime 秒・高さ throwHeight）、着地するとクロスバウンドボムのように
//   ランダムな方向へバウンド（2回目以降）（hopTime 秒・高さ hopHeight）。着地のたびに爆発（半径 burst）が起こり、範囲内の味方を回復。
//   12/14 追記（ユーザー指定）：爆発の見た目は既存の爆発（spawnExplosion。ダメージ0・誘発なし）、色は回復の緑 color。範囲を大きく（60→140）。
//   12/14 追記（ユーザー指定）：バウンドするたびに必ず爆発する（回復しても消えない）。回復は爆発の範囲内の味方へ、爆発1回ごとに heal。
//   飛んでいる途中の接触では回復しない。距離 dist は1回の移動距離。壁の手前で跳ね返る。
//   12/14 追記（ユーザー指定）：3回バウンド（hops:3。クロスバウンドボムの count と同じ数え方で、着地＝爆発が3回）。
const BOUND_HEAL_BOMB={hops:3,throwTime:.5,throwHeight:120,hopTime:.34,hopHeight:70,dist:[120,210],r:12,burst:140,heal:150,gap:.06,color:'#46c37b'};
// ノストラダムスのショットスキルの星弾（ultimate.js の fireNostraStars / recallNostraStars から）：貫通（各敵1回）で飛び、壁に刺さる。
//   12/14 ユーザー指定：停止後、刺さった星弾を一斉に（recallDelay 秒後）自身の位置へ向けて放つ。星弾はノストラダムスを貫通してそのまま直進し、
//   壁の外へ出たら fade 秒でフェードアウト。戻りでも通り道の敵へダメージ（各敵1回）。停止後に刺さった星弾もすぐに同じように戻る。
const NOSTRA_STAR={speed:950,returnSpeed:1100,r:11,recallDelay:.25,fade:.25,trail:7};
const V33_KINDS=['highEnergyCircle','autoJavelinBurst','absorbSpark','boundHealBomb','nosStars'];
NEW_COMBOS.push(...V33_KINDS);
const v33Field=()=>({l:FIELD.left,r:FIELD.right,t:FIELD.top,b:FIELD.bottom});
function v33Heal(x,y,amount,label,color='#2a9a56'){
  const heal=Math.min(amount,state.maxHp-state.hp);
  if(heal>0){state.hp+=heal;floatingText(x,y-48,label+' +'+heal,color,14);}
  ring(x,y,'#7fe0a0',46,.35);burst(x,y,'#9ff0b8',8,120);
  return heal;
}
const v33SpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(!V33_KINDS.includes(f.kind))return v33SpawnPrevious(owner,f,carrier,damage);
  const base={type:f.kind,side:'ally',owner,ownerId:owner.id,color:owner.color,damage,age:0,seed:Math.random()*TAU};
  if(f.kind==='highEnergyCircle'){
    const F=v33Field(),maxR=Math.max(...[[F.l,F.t],[F.r,F.t],[F.l,F.b],[F.r,F.b]].map(([x,y])=>Math.hypot(x-owner.x,y-owner.y)))+40;
    queueEffect({...base,x:owner.x,y:owner.y,maxR,r:0,hitIds:new Set(),sparks:Array.from({length:28},(_,i)=>({a:i*TAU/28+Math.random()*.2,off:(Math.random()-.5)*16,size:1.5+Math.random()*2}))});
    tone(520,.5,'sine',.035,0,1500);tone(260,.4,'triangle',.025,0,900);
  }else if(f.kind==='autoJavelinBurst'){
    const mover=state.units[state.activeUnit]||carrier||owner,count=f.count??6;
    queueEffect({...base,carrier:mover,spin:0,wait:.05,javelins:Array.from({length:count},(_,i)=>({slot:i,count,state:'idle',x:mover.x,y:mover.y,hits:new Set(),exploded:false,trail:[]}))});
    ring(mover.x,mover.y,owner.color,60,.4);tone(900,.12,'triangle',.025,0,1300);
  }else if(f.kind==='absorbSpark'){
    const mover=state.units[state.activeUnit]||carrier||owner;
    queueEffect({...base,mover,x:owner.x,y:owner.y,phase:'charge',t:0,radius:ABSORB_SPARK.min,orbs:[]});
    tone(300,.6,'sine',.025,0,900);
  }else if(f.kind==='boundHealBomb'){
    const C=BOUND_HEAL_BOMB,count=f.count??6;
    queueEffect({...base,bombs:Array.from({length:count},(_,i)=>v33NewHop({x:owner.x,y:owner.y,hop:0,delay:i*C.gap,used:false,fade:0,age:0}))});
    tone(660,.1,'triangle',.022,0,990);
  }
  return true;
};
// バウンドヒールボム：次の移動先を決める（ランダムな方向。壁で跳ね返る）
function v33NewHop(b){
  const C=BOUND_HEAL_BOMB,F=v33Field(),a=Math.random()*TAU,d=C.dist[0]+Math.random()*(C.dist[1]-C.dist[0]);
  let tx=b.x+Math.cos(a)*d,ty=b.y+Math.sin(a)*d;const m=C.r+4;
  if(tx<F.l+m)tx=2*(F.l+m)-tx;if(tx>F.r-m)tx=2*(F.r-m)-tx;if(ty<F.t+m)ty=2*(F.t+m)-ty;if(ty>F.b-m)ty=2*(F.b-m)-ty;
  b.fromX=b.x;b.fromY=b.y;b.toX=clamp(tx,F.l+m,F.r-m);b.toY=clamp(ty,F.t+m,F.b-m);b.t=0;b.z=0;
  b.dur=b.hop?C.hopTime:C.throwTime;b.height=b.hop?C.hopHeight:C.throwHeight;
  return b;
}
// ノストラダムスの星弾（ultimate.js から）。1ショットに1つの効果にまとめる
function nostraStarEffect(unit){
  const s=state.ult;
  if(s.nosStars&&state.effects.includes(s.nosStars))return s.nosStars;
  const multiplier=(effectiveAttack(unit)/1000)*(unit.chipFriendMultiplier||1)*(typeof friendBoost==='function'?friendBoost(unit):1);
  const damage=ULTIMATE_NOSTRA.power*multiplier,recallDamage=ULTIMATE_NOSTRA.recallPower*multiplier;
  s.nosStars={type:'nosStars',side:'ally',owner:unit,ownerId:unit.id,color:unit.color,damage,recallDamage,age:0,stars:[],recall:false,stuckOrder:0,recallWait:0};
  queueEffect(s.nosStars);return s.nosStars;
}
function fireNostraStars(unit,targets){
  const e=nostraStarEffect(unit);
  for(const t of targets){const a=Math.atan2(t.y-unit.y,t.x-unit.x);e.stars.push({x:unit.x,y:unit.y,ang:a,state:'fly',hits:new Set(),trail:[],spin:Math.random()*TAU,order:0});}
  floatingText(unit.x,unit.y-62,'STAR ×'+targets.length,unit.color,13);tone(1250,.07,'triangle',.02,0,1800);
}
function recallNostraStars(unit){
  const e=state.ult?.nosStars;if(!e||!state.effects.includes(e))return;
  e.recall=true;e.home=unit;e.recallWait=NOSTRA_STAR.recallDelay;
}
// 弾を細かく進めて、通り道の敵へ（各敵1回）ダメージ。返り値：進んだ後の位置
function v33PierceStep(e,b,dx,dy,dist,r,onHit,damage=e.damage){
  const steps=Math.max(1,Math.ceil(dist/10));
  for(let i=0;i<steps;i++){
    const from={x:b.x,y:b.y};b.x+=dx*dist/steps;b.y+=dy*dist/steps;
    for(const en of v19Living()){if(b.hits.has(en.id)||enemyGap(en,from,b)>r)continue;b.hits.add(en.id);
      damageEnemy(en,damage,true,{owner:e.owner,charge:.3,hit:{from,to:{x:b.x,y:b.y},radius:r}});if(onHit)onHit(en,from);}
  }
}
const v33UpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!V33_KINDS.includes(e.type))return v33UpdatePrevious(e,dt);
  e.age+=dt;
  if(e.type==='highEnergyCircle'){
    const C=HIGH_ENERGY_CIRCLE;e.r=highEnergyRadius(e,e.age);
    const diag=Math.hypot(FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);
    for(const en of v19Living()){if(e.hitIds.has(en.id)||Math.hypot(en.x-e.x,en.y-e.y)-en.r>e.r)continue;e.hitIds.add(en.id);
      damageEnemy(en,e.damage,true,{owner:e.owner,charge:.5,hit:{x:en.x,y:en.y,radius:diag}});} // 弱点も含めて当たる（アルマゲドンと同じ判定）
    return e.age<C.hold+C.expand+C.fade;
  }
  if(e.type==='autoJavelinBurst'){
    const C=AUTO_JAVELIN,m=e.carrier&&state.units.includes(e.carrier)?e.carrier:null;e.spin+=dt*C.spin;
    const stopped=state.phase!=='moving'||state.unitStopped||!m,living=v19Living();
    const idle=e.javelins.filter(j=>j.state==='idle');
    idle.forEach((j,i)=>{if(!m)return;const a=e.spin+j.slot*TAU/j.count;j.x=m.x+Math.cos(a)*C.orbit;j.y=m.y+Math.sin(a)*C.orbit;j.ang=a+Math.PI/2;});
    e.wait-=dt;
    if(idle.length&&living.length&&e.wait<=0&&m){
      const near=living.reduce((best,en)=>{const g=enemyGap(en,m,m);return !best||g<best.g?{en,g}:best;},null);
      if(near&&(stopped||near.g<=C.seek)){
        const j=idle[0];j.state='fly';j.ang=Math.atan2(near.en.y-j.y,near.en.x-j.x);e.wait=stopped?C.stopInterval:C.interval;
        tone(1100,.05,'square',.012,0,1700);
      }
    }
    for(const j of e.javelins){
      if(j.state!=='fly')continue;
      const dx=Math.cos(j.ang),dy=Math.sin(j.ang);
      v33PierceStep(e,j,dx,dy,C.speed*dt,C.r,(en,from)=>{
        if(j.exploded)return;j.exploded=true; // 各弾は最初の1回だけ爆発
        withDamageOwner(e.owner,()=>spawnExplosion('ally',{x:j.x,y:j.y},v19Living(),{radius:C.blast,maxHits:C.maxHits,damage:e.damage,color:e.color}));
      });
      j.trail.unshift({x:j.x,y:j.y});if(j.trail.length>C.trail)j.trail.pop();
      if(j.x<FIELD.left-60||j.x>FIELD.right+60||j.y<FIELD.top-60||j.y>FIELD.bottom+60)j.state='done';
    }
    // 敵がいない・手番キャラが止まって放つ先もない時は、残りの弾は消える
    if(!living.length||!m)for(const j of e.javelins)if(j.state==='idle')j.state='done';
    return e.javelins.some(j=>j.state!=='done');
  }
  if(e.type==='absorbSpark'){
    const C=ABSORB_SPARK;e.t+=dt;
    e.x=e.owner.x;e.y=e.owner.y;
    const m=e.mover&&state.units.includes(e.mover)?e.mover:null;
    if(e.phase==='charge'){
      if(m)e.radius=clamp(C.base+Math.hypot(m.x-e.x,m.y-e.y)*C.perDist,C.min,C.max);
      if(state.phase==='moving'&&!state.unitStopped&&m)return true;
      let hits=0;
      for(const en of v19Living())if(enemyGap(en,e,e)<=e.radius){hits++;damageEnemy(en,e.damage,true,{owner:e.owner,charge:.6,hit:{x:e.x,y:e.y,radius:e.radius}});e.orbs.push({x:en.x,y:en.y,t:0});}
      ring(e.x,e.y,e.color,e.radius,.5);burst(e.x,e.y,'#ffffff',22,420);burst(e.x,e.y,e.color,22,360);
      state.shake=Math.max(state.shake||0,9);tone(90,.5,'sawtooth',.06,0,40);tone(1400,.25,'square',.02,0,300);
      if(hits)v33Heal(e.x,e.y,hits*C.heal,'ABSORB');
      e.phase='blast';e.t=0;return true;
    }
    for(const o of e.orbs)o.t+=dt;
    return e.t<Math.max(C.blast,C.orb+.1);
  }
  if(e.type==='boundHealBomb'){
    const C=BOUND_HEAL_BOMB;let alive=false;
    for(const b of e.bombs){
      if(b.used){b.fade+=dt;if(b.fade<.3)alive=true;continue;}
      if(b.delay>0){b.delay-=dt;b.x=e.owner.x;b.y=e.owner.y;alive=true;continue;}
      b.age+=dt;alive=true;
      b.t+=dt/b.dur;const k=Math.min(1,b.t);b.x=b.fromX+(b.toX-b.fromX)*k;b.y=b.fromY+(b.toY-b.fromY)*k;b.z=Math.sin(k*Math.PI)*b.height;
      if(k>=1){
        // 着地（バウンド）のたびに爆発：既存の爆発の見た目（ダメージ0・味方の友情は誘発しない）。範囲内の味方1体ごとにHP回復
        spawnExplosion('ally',{x:b.x,y:b.y},[],{radius:C.burst,maxHits:1,damage:0,color:C.color,noInduce:true});
        for(const u of state.units)if(Math.hypot(u.x-b.x,u.y-b.y)<=C.burst+u.r){v33Heal(u.x,u.y,C.heal,'HEAL');tone(1320,.08,'sine',.02,0,1760);}
        b.hop++;if(b.hop<C.hops)v33NewHop(b);else{b.used=true;b.fade=0;}
      }
    }
    return alive;
  }
  if(e.type==='nosStars'){
    const C=NOSTRA_STAR,F=v33Field(),home=e.home&&state.units.includes(e.home)?e.home:e.owner;
    if(e.recall)e.recallWait-=dt;
    for(const s of e.stars){
      s.spin+=dt*(s.state==='stuck'?0:14);
      if(s.state==='fly'){
        v33PierceStep(e,s,Math.cos(s.ang),Math.sin(s.ang),C.speed*dt,C.r);
        if(s.x<=F.l+C.r||s.x>=F.r-C.r||s.y<=F.t+C.r||s.y>=F.b-C.r){ // 壁に刺さる
          s.x=clamp(s.x,F.l+C.r,F.r-C.r);s.y=clamp(s.y,F.t+C.r,F.b-C.r);s.state='stuck';s.order=++e.stuckOrder;s.trail=[];
          ring(s.x,s.y,e.color,24,.25);tone(1500,.04,'triangle',.012,0,1900);
        }
      }else if(s.state==='return'){
        // 自身の位置へ向けて直進し、ノストラダムスを貫通して壁の外へ。外に出たらフェードアウト
        v33PierceStep(e,s,Math.cos(s.ang),Math.sin(s.ang),C.returnSpeed*dt,C.r,null,e.recallDamage);
        if(!s.passed&&Math.hypot(home.x-s.x,home.y-s.y)<=home.r){s.passed=true;ring(home.x,home.y,e.color,34,.25);}
        if(s.x<F.l-C.r||s.x>F.r+C.r||s.y<F.t-C.r||s.y>F.b+C.r){s.fade=(s.fade||0)+dt;if(s.fade>=C.fade){s.state='done';continue;}}
      }
      if(s.state==='fly'||s.state==='return'){s.trail.unshift({x:s.x,y:s.y});if(s.trail.length>C.trail)s.trail.pop();}
    }
    // 停止後、刺さっている星弾を一斉に回収（自身の位置へ向けて放つ）
    if(e.recall&&e.recallWait<=0){
      let any=false;
      for(const s of e.stars)if(s.state==='stuck'){any=true;s.state='return';s.hits=new Set();s.ang=Math.atan2(home.y-s.y,home.x-s.x);s.fade=0;}
      if(any)tone(1250,.1,'triangle',.02,0,1800);
    }
    return e.stars.some(s=>s.state!=='done');
  }
  return false;
};
// 見た目 ---------------------------------------------------------------------
// 5角の星（外半径 R・内半径 R*inner）
function v33StarPath(x,y,R,rot,inner=.45){ctx.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5-Math.PI/2,r=i%2?R*inner:R;ctx[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r);}ctx.closePath();}
// 属性貫通爆破弾：ドリル状の穂先（持ち主の色と白の縞）＋金色の先端＋柄
function v33Javelin(x,y,ang,len,color){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  const L=len,W=len*.24;
  ctx.globalAlpha=.35;ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(-L*.1,0,L*.62,W*1.25,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
  ctx.strokeStyle='#5b4630';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-L*.62,0);ctx.lineTo(-L*.12,0);ctx.stroke();
  // 穂先（ドリル）
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(L*.5,0);ctx.lineTo(-L*.12,-W);ctx.lineTo(-L*.12,W);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;
  for(let i=0;i<3;i++){const t=(i+1)/4,x0=-L*.12+(L*.62)*t,w=W*(1-t);ctx.beginPath();ctx.moveTo(x0-W*.35,-w);ctx.lineTo(x0+W*.15,w);ctx.stroke();}
  ctx.fillStyle='#ffe08a';ctx.beginPath();ctx.moveTo(L*.56,0);ctx.lineTo(L*.32,-W*.32);ctx.lineTo(L*.32,W*.32);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#ffffff';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(L*.5,0);ctx.lineTo(-L*.12,-W);ctx.lineTo(-L*.12,W);ctx.closePath();ctx.stroke();
  ctx.restore();
}
const v33DrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!V33_KINDS.includes(e.type))return v33DrawPrevious(e);
  ctx.save();
  if(e.type==='highEnergyCircle'){
    const C=HIGH_ENERGY_CIRCLE,end=C.hold+C.expand,fade=e.age<end?1:Math.max(0,1-(e.age-end)/C.fade),R=Math.max(1,e.r);
    ctx.beginPath();ctx.rect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip();
    // 輪の内側のほのかな光
    const g=ctx.createRadialGradient(e.x,e.y,R*.55,e.x,e.y,R);g.addColorStop(0,pfRgba(e.color,0));g.addColorStop(1,pfRgba(e.color,.22*fade));
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y,R,0,TAU);ctx.fill();
    // 光の輪（太いぼかし→色→白い芯）。少し遅れて2本目の輪
    for(const [lag,scale] of [[0,1],[.07,.55]]){
      const r2=highEnergyRadius(e,e.age-lag);if(r2<4)continue;
      ctx.globalAlpha=.28*fade*scale;ctx.strokeStyle=e.color;ctx.lineWidth=C.width*2.2*scale;ctx.beginPath();ctx.arc(e.x,e.y,r2,0,TAU);ctx.stroke();
      ctx.globalAlpha=.75*fade*scale;ctx.lineWidth=C.width*scale;ctx.stroke();
      ctx.globalAlpha=.95*fade;ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(2,C.width*.32*scale);ctx.stroke();
    }
    // 輪に沿ったきらめき
    ctx.fillStyle='#ffffff';
    for(const s of e.sparks){ctx.globalAlpha=fade*(.5+.5*Math.sin(state.clock*18+s.a*7));ctx.beginPath();ctx.arc(e.x+Math.cos(s.a)*(R+s.off),e.y+Math.sin(s.a)*(R+s.off),s.size,0,TAU);ctx.fill();}
    // 発動直後の中心の閃光
    if(e.age<.3){const k=e.age/.3;ctx.globalAlpha=1-k;const c=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,90);c.addColorStop(0,'rgba(255,255,255,.95)');c.addColorStop(1,pfRgba(e.color,0));ctx.fillStyle=c;ctx.beginPath();ctx.arc(e.x,e.y,90,0,TAU);ctx.fill();}
  }else if(e.type==='autoJavelinBurst'){
    const C=AUTO_JAVELIN;
    for(const j of e.javelins){
      if(j.state==='done')continue;
      if(j.state==='fly')for(let i=j.trail.length-1;i>=1;i--){const q=j.trail[i],k=1-i/j.trail.length;ctx.globalAlpha=k*.45;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(q.x,q.y,C.r*k,0,TAU);ctx.fill();}
      ctx.globalAlpha=1;v33Javelin(j.x,j.y,j.state==='fly'?j.ang:j.ang,j.state==='fly'?C.len:C.len*.7,e.color);
    }
  }else if(e.type==='absorbSpark'){
    const C=ABSORB_SPARK;
    if(e.phase==='charge')energySparkFx(e,e.radius,Math.min(1,e.t/1));
    else{
      energySparkFx(e,e.radius,Math.min(1,e.t/C.blast));
      // 当たった敵から発動キャラへ吸い込まれる光の粒（回復）
      for(const o of e.orbs){const k=Math.min(1,o.t/C.orb);if(k>=1)continue;const x=o.x+(e.x-o.x)*k*k,y=o.y+(e.y-o.y)*k*k;
        ctx.globalAlpha=1-k*.4;const g=ctx.createRadialGradient(x,y,0,x,y,14);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(120,235,160,.8)');g.addColorStop(1,'rgba(120,235,160,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,14,0,TAU);ctx.fill();}
    }
  }else if(e.type==='boundHealBomb'){
    // ドロップボム／クロスバウンドボムと同じ作り：着地点の点線の円・影・六角形のボム＋導火線。中に白い十字（回復）
    const C=BOUND_HEAL_BOMB;ctx.lineCap='round';
    for(const b of e.bombs){
      if(b.delay>0)continue;
      const a=b.used?Math.max(0,1-b.fade/.3):1;if(a<=0)continue;
      if(!b.used){ctx.globalAlpha=.4;ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(b.toX,b.toY,C.burst*.3,0,TAU);ctx.stroke();ctx.setLineDash([]);}
      const z=b.z||0,y=b.y-z,R=C.r*(b.used?1+b.fade*2:1);
      ctx.globalAlpha=.25*a;ctx.fillStyle=e.color;ctx.beginPath();ctx.ellipse(b.x,b.y,9,4,0,0,TAU);ctx.fill();
      ctx.globalAlpha=a;ctx.fillStyle=e.color;polygon(b.x,y,R,6);ctx.fill();
      ctx.fillStyle='#ffffff';ctx.fillRect(b.x-R*.13,y-R*.5,R*.26,R);ctx.fillRect(b.x-R*.5,y-R*.13,R,R*.26);
      ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(b.x,y-R);ctx.lineTo(b.x+7,y-R-8);ctx.stroke();
      ctx.fillStyle='#bff7d0';ctx.beginPath();ctx.arc(b.x+7,y-R-8,2.5,0,TAU);ctx.fill();
    }
  }else if(e.type==='nosStars'){
    const C=NOSTRA_STAR;
    for(const s of e.stars){
      if(s.state==='done')continue;
      const fa=1-Math.min(1,(s.fade||0)/C.fade); // 壁の外でフェードアウト
      for(let i=s.trail.length-1;i>=1;i--){const q=s.trail[i],k=1-i/s.trail.length;ctx.globalAlpha=k*.5*fa;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(q.x,q.y,C.r*.7*k,0,TAU);ctx.fill();}
      ctx.globalAlpha=fa;
      const g=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,C.r*2.2);g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(1,pfRgba(e.color,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(s.x,s.y,C.r*2.2,0,TAU);ctx.fill();
      v33StarPath(s.x,s.y,C.r*1.25,s.spin);ctx.fillStyle=e.color;ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.stroke();
      v33StarPath(s.x,s.y,C.r*.55,s.spin);ctx.fillStyle='#fff6c8';ctx.fill();
    }
  }
  ctx.restore();
};
