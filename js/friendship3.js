'use strict';
// 友情コンボ（追加分その3）。friendship2.js が長くなったため、v35（12/14 ユーザー指定）で新しく作ったファイル。
// これから新しく作る友情コンボはこのファイルに追加する（friendship2.js には追加しない）。index.html では friendship2.js の直後に読み込む。
// 基本の仕組みは friendship.js（spawnNewFriendship / updateNewFriendship / drawNewFriendship）。friendship2.js の共通関数（v19Living など）も使う。
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS、キャラへの割り当ては data.js の CHARACTERS / SECONDARIES。
// (10) は friendship2.js から移動（番号は friendship2.js の続き）。

// ===========================================================================
// (10) v33：ハイエナジーサークル／オートジャベリンバースト／スケーリングスパーク（旧アブソーブスパーク）／バウンドヒールボム（12/14）・ノストラダムスの星弾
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
//   interval 秒ごとに1発ずつ、手番キャラに一番近い敵へ放つ。どれだけ離れていても投げる（12/28 ユーザー指定。以前は300px以内だけ）（手番キャラの停止後は残りを順に放つ）。
//   弾は敵を貫通し（各敵1回）、最初に当たった敵の位置で1回だけ爆発（spawnExplosion：半径 blast・maxHits 段・味方の友情も誘発）。
//   12/14 ユーザー指定（v35）：発射間隔を長く（interval .14→.28、停止後 .09→.18）、その代わり爆発範囲を大きく（blast 175→250）。
const AUTO_JAVELIN={orbit:40,spin:4.2,interval:.28,stopInterval:.18,speed:1150,r:9,len:46,blast:250,maxHits:2,trail:6};
// スケーリングスパーク：発動キャラの位置で待機し、手番キャラの停止後に発動キャラを中心に放電（見た目はエナジースパーク）。
//   範囲＝base＋手番キャラとの距離×perDist（min〜max）。
//   v36（12/15 ユーザー指定）：アブソーブスパーク（absorbSpark）から名前と ID を変更（scalingSpark）。hits 回ヒット（gap 秒間隔で放電）。回復はなし。
//   新しいアブソーブスパークは (11)。
const SCALING_SPARK={base:120,perDist:.5,min:150,max:600,blast:.7,hits:3,gap:.05};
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
const V33_KINDS=['highEnergyCircle','autoJavelinBurst','scalingSpark','boundHealBomb','nosStars'];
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
  }else if(f.kind==='scalingSpark'){
    const mover=state.units[state.activeUnit]||carrier||owner;
    queueEffect({...base,mover,x:owner.x,y:owner.y,phase:'charge',t:0,radius:SCALING_SPARK.min,pulses:0});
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
    const stopped=state.phase!=='moving'||state.unitStopped||!m,living=aimTargets();
    const idle=e.javelins.filter(j=>j.state==='idle');
    idle.forEach((j,i)=>{if(!m)return;const a=e.spin+j.slot*TAU/j.count;j.x=m.x+Math.cos(a)*C.orbit;j.y=m.y+Math.sin(a)*C.orbit;j.ang=a+Math.PI/2;});
    e.wait-=dt;
    if(idle.length&&living.length&&e.wait<=0&&m){
      const near=living.reduce((best,en)=>{const g=enemyGap(en,m,m);return !best||g<best.g?{en,g}:best;},null);
      if(near){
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
  if(e.type==='scalingSpark'){
    const C=SCALING_SPARK;e.t+=dt;
    e.x=e.owner.x;e.y=e.owner.y;
    const m=e.mover&&state.units.includes(e.mover)?e.mover:null;
    if(e.phase==='charge'){
      if(m)e.radius=clamp(C.base+Math.hypot(m.x-e.x,m.y-e.y)*C.perDist,C.min,C.max);
      if(state.phase==='moving'&&!state.unitStopped&&m)return true;
      e.phase='blast';e.t=C.gap; // すぐに1回目の放電
    }
    // 放電：gap 秒ごとに hits 回。範囲内の敵へ毎回ダメージ（範囲は停止時に確定）
    if(e.pulses<C.hits&&e.t>=C.gap){
      e.pulses++;e.t=0;e.seed=Math.random()*TAU;
      for(const en of v19Living())if(enemyGap(en,e,e)<=e.radius)damageEnemy(en,e.damage,true,{owner:e.owner,charge:.6,hit:{x:e.x,y:e.y,radius:e.radius}});
      ring(e.x,e.y,e.color,e.radius,.5);burst(e.x,e.y,'#ffffff',16,420);burst(e.x,e.y,e.color,16,360);
      state.shake=Math.max(state.shake||0,e.pulses===1?9:6);tone(90+e.pulses*20,.4,'sawtooth',.05,0,40);tone(1400,.2,'square',.02,0,300);
    }
    return e.pulses<C.hits||e.t<C.blast;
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
  }else if(e.type==='scalingSpark'){
    const C=SCALING_SPARK;
    if(e.phase==='charge')energySparkFx(e,e.radius,Math.min(1,e.t/1));
    else if(e.pulses>0)energySparkFx(e,e.radius,Math.min(1,e.t/C.blast)); // 放電のたびに見た目も最初から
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

// ===========================================================================
// (11) v36：アブソーブスパーク（12/15）
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。色は発動キャラの色。見た目はエナジースパーク（energySparkFx）と同じ放電＋回復の光の粒。
// 発動キャラの位置で溜め、手番キャラの停止後に発動キャラを中心に放電。範囲（半径）＝このショットで手番キャラが触れた敵のうち、
// 発動キャラから最も遠い敵の中心までの距離（触れた敵がいない時は min）。範囲内の敵へ1回ずつダメージ。当たった敵の数×heal のHPを回復する。
// 手番キャラが触れた敵は simulation.js の onEnemyTouch → absorbSparkTouch で state.absorbTouched に記録（ショット開始時に controls.js の launch でリセット）。
const ABSORB_SPARK={min:60,blast:.7,heal:250,orb:.5,hits:3,gap:.05};
function absorbSparkTouch(unit,enemy){
  if(unit!==state.units[state.activeUnit])return;
  (state.absorbTouched??=new Map()).set(enemy.id,enemy);
}
// 範囲：発動キャラ（x,y）から、手番キャラが触れた敵の中心までの最も遠い距離
function absorbSparkRadius(x,y){
  let r=0;for(const en of (state.absorbTouched||new Map()).values())r=Math.max(r,Math.hypot(en.x-x,en.y-y));
  return Math.max(ABSORB_SPARK.min,r);
}
const absorbSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind!=='absorbSpark')return absorbSpawnPrevious(owner,f,carrier,damage);
  const mover=state.units[state.activeUnit]||carrier||owner;
  queueEffect({type:'absorbSpark',side:'ally',owner,ownerId:owner.id,mover,color:owner.color,damage,age:0,seed:Math.random()*TAU,x:owner.x,y:owner.y,phase:'charge',t:0,radius:absorbSparkRadius(owner.x,owner.y),orbs:[],pulses:0});
  tone(300,.6,'sine',.025,0,900);return true;
};
NEW_COMBOS.push('absorbSpark');
const absorbUpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(e.type!=='absorbSpark')return absorbUpdatePrevious(e,dt);
  const C=ABSORB_SPARK;e.t+=dt;
  e.x=e.owner.x;e.y=e.owner.y;
  const m=e.mover&&state.units.includes(e.mover)?e.mover:null;
  if(e.phase==='charge'){
    e.radius=absorbSparkRadius(e.x,e.y);
    if(state.phase==='moving'&&!state.unitStopped&&m)return true;
    e.phase='blast';e.t=C.gap;
  }
  if(e.pulses<C.hits&&e.t>=C.gap){
    e.pulses++;e.t=0;
    let hits=0;
    for(const en of v19Living())if(enemyGap(en,e,e)<=e.radius){
      hits++;damageEnemy(en,e.damage,true,{owner:e.owner,charge:.6,hit:{x:e.x,y:e.y,radius:e.radius}});
      if(e.pulses===1)e.orbs.push({x:en.x,y:en.y,t:0});
    }
    ring(e.x,e.y,e.color,e.radius,.5);burst(e.x,e.y,'#ffffff',22,420);burst(e.x,e.y,e.color,22,360);
    state.shake=Math.max(state.shake||0,e.pulses===1?9:6);tone(90,.5,'sawtooth',.06,0,40);tone(1400,.25,'square',.02,0,300);
    if(e.pulses===1&&hits)v33Heal(e.x,e.y,hits*C.heal,'ABSORB');
  }
  for(const o of e.orbs)o.t+=dt;
  return e.pulses<C.hits||e.t<Math.max(C.blast,C.orb+.1);
};
const absorbDrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(e.type!=='absorbSpark')return absorbDrawPrevious(e);
  const C=ABSORB_SPARK;
  if(e.phase==='charge'){energySparkFx(e,e.radius,Math.min(1,e.t/1));return;}
  energySparkFx(e,e.radius,Math.min(1,e.t/C.blast));
  // 当たった敵から発動キャラへ吸い込まれる光の粒（回復）
  ctx.save();
  for(const o of e.orbs){const k=Math.min(1,o.t/C.orb);if(k>=1)continue;const x=o.x+(e.x-o.x)*k*k,y=o.y+(e.y-o.y)*k*k;
    ctx.globalAlpha=1-k*.4;const g=ctx.createRadialGradient(x,y,0,x,y,14);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(120,235,160,.8)');g.addColorStop(1,'rgba(120,235,160,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,14,0,TAU);ctx.fill();}
  ctx.restore();
};

// ===========================================================================
// (12) v37：ハイアタッチレイX／フェロードロップボム／一閃（12/15）・スカーレットのショットスキルの炎のレーザー砲
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。色は全て発動キャラの色。
// ハイアタッチレイX（モンストのハイアタッチレイ6が元ネタ）：発動後、手番キャラが敵に触れる度に、触れた位置（敵の表面）にマーキング印を残す。
//   マークが count 個になった時、もしくは手番キャラが停止した時に、発動キャラから各マークへ湾曲するレイを1本ずつ放つ。
//   レイはアブソリュートクロスレイ（friendship.js の curvedCrossBeams）の片側1本をそのまま使う（マークで交差する向きを交互に変える）。
//   マークの位置で止まらず画面端まで抜け、通り道の敵へ1回ずつダメージ。マークは触れた敵について動く（倒れた時はその場に残る）。
//   手番キャラの接触は simulation.js の onEnemyTouch → highAttachTouch。
const HIGH_ATTACH_RAY={surface:.72,gap:.05,width:16,speed:3600};
// フェロードロップボム：止まっている味方（v39：発動キャラ・手番キャラ以外）の位置へドロップボムを1個ずつ投げる（attacks.js の dropBomb をそのまま使う。味方の友情も誘発）。
//   爆発範囲は通常のドロップボム（140）より少し大きい radius（data.js 側で上書き可）。味方がいない時は発動キャラの位置へ1個。
const FELLOW_DROP_BOMB={radius:190,maxHits:3,gap:.08};
// 一閃：発動キャラの位置に刀が現れ（appear 秒）、一番近い敵へ向かって高速（speed px/秒）で貫通しながら突っ込み、画面端まで抜ける。
//   通った敵へ1回ずつダメージ。抜けた後、経路上に残った一線が hold 秒後に閃き、線上の敵へもう一度（×slashMult）ダメージ（各敵1回）。
const ISSEN={appear:.24,speed:2900,width:34,len:104,hold:.14,flash:.12,fade:.55,slashMult:1};
// スカーレットのショットスキル（ultimate.js の ultimateOnStop → spawnScarletBlaze）：停止後、近くの敵へ向けてレーザー砲（威力 power × hits 回）。
//   レーザーは画面端まで届き、太さ width の範囲の全ての敵へ gap 秒ごとに hits 回ダメージ。
//   v38（12/15 ユーザー指定）：炎の要素を除去（炎の素材・火炎の色をやめ、キャラの色＋白芯の光線に）。
const SCARLET_BLAZE={power:380,hits:8,charge:.38,gap:.09,width:80,fade:.4};
const V37_KINDS=['highAttachRay','issen','scarletBlaze'];
NEW_COMBOS.push(...V37_KINDS);
const v37Nearest=(p)=>aimTargets().reduce((best,en)=>{const g=enemyGap(en,p,p);return !best||g<best.g?{en,g}:best;},null)?.en||null;
// ハイアタッチレイのマーキング（手番キャラが敵に触れた時。simulation.js の onEnemyTouch から）
function highAttachTouch(unit,enemy){
  for(const e of state.effects){
    if(e.type!=='highAttachRay'||e.phase!=='mark'||e.mover!==unit)continue;
    let dx=unit.x-enemy.x,dy=unit.y-enemy.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
    const off=Math.min(d,(enemy.r||30)*HIGH_ATTACH_RAY.surface);
    e.marks.push({enemy,ox:dx*off,oy:dy*off,x:enemy.x+dx*off,y:enemy.y+dy*off,t:0,spin:Math.random()*TAU});
    tone(1500,.05,'triangle',.015,0,2100);
    if(e.marks.length>=e.max)highAttachFire(e);
  }
}
const highAttachPoint=m=>{if(standing(m.enemy)){m.x=m.enemy.x+m.ox;m.y=m.enemy.y+m.oy;}return m;};
function highAttachFire(e){
  if(e.phase!=='mark')return;
  e.phase='fire';e.t=0;
  if(!e.marks.length)return;
  const o=e.owner,beams=[];
  e.marks.forEach((m,i)=>{const p=highAttachPoint(m),b=curvedCrossBeams(o,{x:p.x,y:p.y})[i%2];b.delay=i*HIGH_ATTACH_RAY.gap;beams.push(b);});
  // 湾曲するレイの処理と描画はアブソリュートクロスレイと共通
  queueEffect({type:'absoluteCross',side:'ally',x:o.x,y:o.y,damage:e.damage,color:e.color,age:0,ownerId:e.ownerId,beams,speed:HIGH_ATTACH_RAY.speed,width:HIGH_ATTACH_RAY.width,doneAge:0});
  ring(o.x,o.y,e.color,70,.4);floatingText(o.x,o.y-58,'ATTACH RAY ×'+e.marks.length,e.color,13);tone(760,.18,'sawtooth',.02,0,1500);
}
// スカーレットのレーザー砲（ultimate.js から）
function spawnScarletBlaze(unit){
  const target=v37Nearest(unit);if(!target)return;
  const C=SCARLET_BLAZE,ang=Math.atan2(target.y-unit.y,target.x-unit.x),end=rayEnd(unit.x,unit.y,Math.cos(ang),Math.sin(ang));
  const damage=C.power*(effectiveAttack(unit)/1000)*(unit.chipFriendMultiplier||1)*(typeof friendBoost==='function'?friendBoost(unit):1);
  queueEffect({type:'scarletBlaze',side:'ally',owner:unit,ownerId:unit.id,x:unit.x,y:unit.y,ang,end,len:Math.hypot(end.x-unit.x,end.y-unit.y),color:unit.color,damage,phase:'charge',t:0,ticks:0,wait:0,seed:Math.random()*100,age:0});
  floatingText(unit.x,unit.y-66,'SCARLET LASER',unit.color,15);tone(180,.4,'sawtooth',.03,0,90);
}
const v37SpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind==='fellowDropBomb'){
    const C=FELLOW_DROP_BOMB,mover=state.units[state.activeUnit],allies=state.units.filter(u=>u!==owner&&u!==mover&&!u.launching),spots=allies.length?allies:[owner]; // v39（12/15 ユーザー指定）：止まっている味方の位置のみ（手番キャラ・ランチャーで飛んでいる味方は除く）
    queueEffect({type:'dropBomb',side:'ally',x:owner.x,y:owner.y,bombs:spots.map((a,i)=>({x:a.x,y:a.y,delay:i*C.gap,elapsed:0})),radius:f.radius??C.radius,maxHits:f.maxHits??C.maxHits,damage,color:owner.color,age:0});
    return true;
  }
  if(!V37_KINDS.includes(f.kind))return v37SpawnPrevious(owner,f,carrier,damage);
  const base={type:f.kind,side:'ally',owner,ownerId:owner.id,color:owner.color,damage,age:0,t:0,seed:Math.random()*100};
  if(f.kind==='highAttachRay'){
    const mover=state.units[state.activeUnit]||carrier||owner;
    queueEffect({...base,x:owner.x,y:owner.y,mover,max:Math.max(1,f.count??6),marks:[],phase:'mark'});
    ring(mover.x,mover.y,owner.color,56,.35);tone(1200,.08,'triangle',.02,0,1600);
  }else if(f.kind==='issen'){
    const target=v37Nearest(owner);if(!target)return true;
    const ang=Math.atan2(target.y-owner.y,target.x-owner.x),end=rayEnd(owner.x,owner.y,Math.cos(ang),Math.sin(ang));
    queueEffect({...base,x:owner.x,y:owner.y,ang,end,total:Math.hypot(end.x-owner.x,end.y-owner.y)+ISSEN.len,head:0,phase:'appear',hits:new Set(),cuts:[],slashed:false});
    tone(2400,.12,'sine',.02,0,3200);
  }
  return true;
};
const v37UpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!V37_KINDS.includes(e.type))return v37UpdatePrevious(e,dt);
  e.t+=dt;
  if(e.type==='highAttachRay'){
    for(const m of e.marks){m.t+=dt;highAttachPoint(m);}
    if(e.phase==='mark'){
      const m=e.mover&&state.units.includes(e.mover)?e.mover:null;
      if(m&&state.phase==='moving'&&!state.unitStopped&&state.units[state.activeUnit]===m)return true;
      highAttachFire(e);
    }
    return e.t<.25; // 発射後はマークを少しだけ残して消す
  }
  if(e.type==='issen'){
    const C=ISSEN,dx=Math.cos(e.ang),dy=Math.sin(e.ang);
    if(e.phase==='appear'){if(e.t<C.appear)return true;e.phase='dash';e.t=0;e.head=C.len;tone(3000,.1,'square',.015,0,600);}
    if(e.phase==='dash'){
      const from={x:e.x+dx*e.head,y:e.y+dy*e.head},next=Math.min(e.total,e.head+C.speed*dt),to={x:e.x+dx*next,y:e.y+dy*next};
      for(const en of v19Living()){
        if(e.hits.has(en.id)||enemyGap(en,from,to)>C.width/2)continue;
        e.hits.add(en.id);damageEnemy(en,e.damage,true,{owner:e.owner,charge:.4,hit:{from,to,radius:C.width/2}});
        e.cuts.push({x:en.x,y:en.y,r:en.r||30,t:0});burst(en.x,en.y,'#ffffff',10,320);burst(en.x,en.y,e.color,8,260);
      }
      e.head=next;
      if(e.head>=e.total){e.phase='slash';e.t=0;}
      return true;
    }
    // 一線が閃く：線上の敵へもう一度（各敵1回）
    for(const c of e.cuts)c.t+=dt;
    if(!e.slashed&&e.t>=C.hold){
      e.slashed=true;const hit=new Set();
      for(const en of v19Living()){
        if(hit.has(en.id)||enemyGap(en,e,e.end)>C.width/2)continue;hit.add(en.id);
        damageEnemy(en,e.damage*C.slashMult,true,{owner:e.owner,charge:.4,hit:{from:{x:e.x,y:e.y},to:e.end,radius:C.width/2}});
        if(!e.cuts.some(c=>Math.hypot(c.x-en.x,c.y-en.y)<4))e.cuts.push({x:en.x,y:en.y,r:en.r||30,t:0});
      }
      state.shake=Math.max(state.shake||0,5);tone(1800,.22,'sawtooth',.03,0,200);tone(90,.3,'square',.03,0,50);
    }
    return e.t<C.hold+C.flash+C.fade;
  }
  if(e.type==='scarletBlaze'){
    const C=SCARLET_BLAZE;
    if(e.phase==='charge'){if(e.t<C.charge)return true;e.phase='fire';e.t=0;e.wait=0;state.shake=Math.max(state.shake||0,7);tone(70,.6,'sawtooth',.06,0,40);}
    if(e.phase==='fire'){
      e.wait-=dt;
      while(e.wait<=0&&e.ticks<C.hits){
        e.ticks++;e.wait+=C.gap;
        for(const en of v19Living())if(enemyGap(en,e,e.end)<=C.width/2)damageEnemy(en,e.damage,true,{owner:e.owner,charge:.2,hit:{from:{x:e.x,y:e.y},to:e.end,radius:C.width/2}});
        tone(120+e.ticks*20,.06,'sawtooth',.02,0,80);
      }
      if(e.ticks>=C.hits&&e.wait<=0){e.phase='fade';e.t=0;}
      return true;
    }
    return e.t<C.fade;
  }
  return false;
};
// 刀（先端が +x 方向）。刃は白銀、峰と縁は発動キャラの色、鍔は金、柄は黒地に色の菱形
function v37Katana(x,y,ang,L,color,alpha,scale=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(scale,scale);ctx.globalAlpha=Math.max(0,alpha);
  const g=ctx.createLinearGradient(0,-4,0,4);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#dfe7ef');g.addColorStop(1,'#9aa8b8');
  ctx.beginPath();ctx.moveTo(0,-3.2);ctx.quadraticCurveTo(L*.55,-6.5,L,-1.5);ctx.lineTo(L-16,3.6);ctx.quadraticCurveTo(L*.5,2.2,0,3.2);ctx.closePath();
  ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(6,-1.6);ctx.quadraticCurveTo(L*.55,-4.6,L-4,-1.4);ctx.stroke(); // 刃文の光
  ctx.fillStyle='#c9a13a';ctx.strokeStyle='#6d5418';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(-1,0,3.2,9.5,0,0,TAU);ctx.fill();ctx.stroke(); // 鍔
  ctx.fillStyle='#231a20';ctx.fillRect(-34,-3.4,32,6.8);
  ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<4;i++){const hx=-31+i*7.5;ctx.moveTo(hx,-3.4);ctx.lineTo(hx+3.75,0);ctx.lineTo(hx,3.4);ctx.moveTo(hx+3.75,0);ctx.lineTo(hx+7.5,-3.4);}ctx.stroke(); // 柄巻き
  ctx.fillStyle='#c9a13a';ctx.fillRect(-37,-3.8,3.4,7.6);
  ctx.restore();
}
// 一閃の線：両端が細く中央が太い鋭い線（外側に発動キャラの色の淡い光、中は白）
function v37Line(x1,y1,x2,y2,width,color,alpha){
  if(alpha<=0||width<=0)return;
  const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,mx=x1+dx*.55,my=y1+dy*.55;
  const blade=(hw)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(mx+nx*hw,my+ny*hw);ctx.lineTo(x2,y2);ctx.lineTo(mx-nx*hw,my-ny*hw);ctx.closePath();ctx.fill();};
  ctx.fillStyle=color;ctx.globalAlpha=alpha*.22;blade(width*2.6+3);ctx.globalAlpha=alpha*.55;blade(width*1.3+1);
  ctx.fillStyle='#ffffff';ctx.globalAlpha=alpha;blade(width*.55+.6);
}
const v37DrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!V37_KINDS.includes(e.type))return v37DrawPrevious(e);
  ctx.save();ctx.lineCap='round';
  try{
    if(e.type==='highAttachRay'){
      const k=e.phase==='mark'?1:clamp(1-e.t/.25,0,1);
      for(const m of e.marks){
        const a=Math.min(1,m.t/.12)*k,R=13+Math.max(0,1-m.t/.18)*14,sp=m.spin+m.t*3;
        ctx.globalAlpha=.35*a;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(m.x,m.y,R+4,0,TAU);ctx.fill();
        ctx.globalAlpha=a;ctx.strokeStyle=e.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,R,0,TAU);ctx.stroke();
        ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();
        for(let i=0;i<4;i++){const q=sp+i*Math.PI/2;ctx.moveTo(m.x+Math.cos(q)*(R-6),m.y+Math.sin(q)*(R-6));ctx.lineTo(m.x+Math.cos(q)*(R+7),m.y+Math.sin(q)*(R+7));}
        ctx.stroke();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(m.x,m.y,3,0,TAU);ctx.fill();
      }
      if(e.phase==='mark'){const o=e.owner;ctx.globalAlpha=.9;ctx.fillStyle=e.color;ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('MARK '+e.marks.length+'/'+e.max,o.x,o.y-50);}
      return;
    }
    if(e.type==='issen'){
      const C=ISSEN,dx=Math.cos(e.ang),dy=Math.sin(e.ang);
      if(e.phase==='appear'){
        const k=clamp(e.t/C.appear,0,1);
        ctx.globalAlpha=.5*(1-k);ctx.strokeStyle=e.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,20+k*34,0,TAU);ctx.stroke();
        v37Katana(e.x,e.y,e.ang,C.len,e.color,k,.6+.4*k);
        ctx.globalAlpha=k*.8;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(e.x+dx*C.len*k,e.y+dy*C.len*k,2+3*k,0,TAU);ctx.fill(); // 刃先のきらめき
        return;
      }
      if(e.phase==='dash'){
        const hx=e.x+dx*(e.head-C.len),hy=e.y+dy*(e.head-C.len); // 刀の根元（先端が e.head）
        v37Line(e.x,e.y,hx,hy,2.4,e.color,.95);
        for(let i=3;i>=1;i--)v37Katana(hx-dx*i*26,hy-dy*i*26,e.ang,C.len,e.color,.18*(4-i)/3); // 残像
        v37Katana(hx,hy,e.ang,C.len,e.color,1);
      }else{
        const t=e.t,flash=t<C.hold?0:Math.min(1,(t-C.hold)/C.flash),fade=t<C.hold+C.flash?1:clamp(1-(t-C.hold-C.flash)/C.fade,0,1);
        const w=t<C.hold?2.6:2.6+Math.sin(flash*Math.PI/2)*4.5*fade;
        v37Line(e.x,e.y,e.end.x,e.end.y,w,e.color,fade);
        // 閃いた瞬間の白い光（すぐ消える）
        if(flash>0&&flash<1){ctx.globalAlpha=(1-flash)*.5;ctx.strokeStyle='#ffffff';ctx.lineWidth=18*(1-flash)+2;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.end.x,e.end.y);ctx.stroke();}
        // 斬られた敵に十字の斬り跡
        for(const c of e.cuts){if(flash<=0)continue;const L=c.r*1.25*(.6+.4*flash);ctx.globalAlpha=fade;ctx.strokeStyle=e.color;ctx.lineWidth=5*fade;for(const q of [e.ang+.55,e.ang-.55]){ctx.beginPath();ctx.moveTo(c.x-Math.cos(q)*L,c.y-Math.sin(q)*L);ctx.lineTo(c.x+Math.cos(q)*L,c.y+Math.sin(q)*L);ctx.stroke();}
          ctx.strokeStyle='#ffffff';ctx.lineWidth=2.4*fade;for(const q of [e.ang+.55,e.ang-.55]){ctx.beginPath();ctx.moveTo(c.x-Math.cos(q)*L,c.y-Math.sin(q)*L);ctx.lineTo(c.x+Math.cos(q)*L,c.y+Math.sin(q)*L);ctx.stroke();}}
      }
      return;
    }
    if(e.type==='scarletBlaze'){
      const C=SCARLET_BLAZE,dx=Math.cos(e.ang),dy=Math.sin(e.ang),nx=-dy,ny=dx;
      if(e.phase==='charge'){
        // 発射前：キャラの色の光の粒が発動位置へ集まる
        const k=clamp(e.t/C.charge,0,1);
        ctx.globalAlpha=.25+.35*k;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(e.x,e.y,14+26*k,0,TAU);ctx.fill();
        ctx.globalAlpha=.9;ctx.strokeStyle=e.color;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(e.x,e.y,74-50*k,0,TAU);ctx.stroke();
        ctx.fillStyle='#ffffff';
        for(let i=0;i<10;i++){const a=i*TAU/10+e.t*5,r=80*(1-k)+16;ctx.globalAlpha=.5+.5*k;ctx.beginPath();ctx.arc(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,2.4+1.6*k,0,TAU);ctx.fill();}
        ctx.globalAlpha=k;ctx.beginPath();ctx.arc(e.x,e.y,6+8*k,0,TAU);ctx.fill();
        return;
      }
      const k=e.phase==='fire'?Math.min(1,e.t/.06):clamp(1-e.t/C.fade,0,1),W=C.width*(e.phase==='fire'?1:.4+.6*k),pulse=Math.sin(state.clock*38)*.06+1;
      const line=(w,color,a)=>{ctx.globalAlpha=a;ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.end.x,e.end.y);ctx.stroke();};
      ctx.lineCap='butt';
      line(W*1.45*pulse,e.color,.22*k);
      line(W*pulse,e.color,.75*k);
      line(W*.6,'rgba(255,255,255,.55)',k);
      line(W*.3,'#ffffff',k);
      // ビームの縁を流れる光の筋（キャラの色と白）
      const step=46,n=Math.max(2,Math.floor(e.len/step));
      for(let i=0;i<n;i++){
        const d=i*step+((state.clock*900)%step),px=e.x+dx*d,py=e.y+dy*d;
        for(const sd of [-1,1]){const r=flareRand(e.seed,i*2+(sd>0?1:0)),off=W*(.36+r*.22)*sd,L=14+r*22;
          ctx.globalAlpha=.85*k;ctx.strokeStyle=r>.5?'#ffffff':e.color;ctx.lineWidth=2+r*2;ctx.beginPath();ctx.moveTo(px+nx*off,py+ny*off);ctx.lineTo(px+nx*off+dx*L,py+ny*off+dy*L);ctx.stroke();}
      }
      // 発射口と着弾点の光
      ctx.globalAlpha=.4*k;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(e.x,e.y,W*.85,0,TAU);ctx.fill();
      ctx.globalAlpha=k;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(e.x,e.y,W*.42,0,TAU);ctx.fill();
      ctx.globalAlpha=.35*k;ctx.fillStyle=e.color;ctx.beginPath();ctx.arc(e.end.x,e.end.y,W*.7,0,TAU);ctx.fill();
      return;
    }
  }finally{ctx.restore();}
};
// ===========================================================================
// (13) v45：ハイリレーションカッター（12/17）・リレーションカッターの見た目（本家寄せ）
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。色は発動キャラの色（属性カッター）。
// ハイリレーションカッター（モンストのハイリレーションカッターが元ネタ）：発動キャラの位置から、手番キャラ以外の味方の位置へ編成順（発動キャラの次から。発動キャラ自身は最後）に向かって飛ぶ。
//   味方の位置で止まらずにその向きのまま壁まで直進し、壁で向きを変えて次の味方の位置へ（壁を経由して反射しながら巡る）。
//   v45b（12/17 ユーザー指定）：全ての味方を巡り終えたら最初の味方へ戻り、手番キャラが停止するまで巡回し続ける（停止したら消える）。
//   通り道の敵へ、各区間（壁から壁まで）につき1回ずつダメージ。向かえる味方がいない時は一番近い敵の方向へ飛ぶ。
//   通常のリレーションカッター（attacks.js。味方の位置で折り返して巡回）とは別の友情。
const HIGH_RELATION={speed:1500,radius:26,size:34,trail:16,fade:.3};
// カッターの見た目（通常・ハイ共通）：属性色に光る歯車の縁の付いた球と、その後ろで回る黒い湾曲した刃3枚、周りに渦巻く光。
const RELATION_CUTTER={size:28,spin:16,trail:15};
NEW_COMBOS.push('highRelation');
const relMix=(hex,t,to=255)=>{const c=satRgb(hex).split(',').map(Number);return 'rgb('+c.map(v=>Math.round(v+(to-v)*t)).join(',')+')';};
function drawRelationCutter(x,y,R,spin,color,alpha=1,high=false){
  if(alpha<=0)return;
  ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;ctx.lineCap='round';ctx.lineJoin='round';
  // 周りの渦巻く光
  const g=ctx.createRadialGradient(0,0,R*.3,0,0,R*2);g.addColorStop(0,pfRgba(color,.6));g.addColorStop(.45,pfRgba(color,.25));g.addColorStop(1,pfRgba(color,0));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*2,0,TAU);ctx.fill();
  for(let i=0;i<3;i++){
    const a=-spin*.55+i*TAU/3,rr=R*(high?1.62:1.5);
    ctx.strokeStyle=pfRgba(color,.75);ctx.lineWidth=R*.16;ctx.beginPath();ctx.arc(0,0,rr,a,a+1.25);ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=R*.05;ctx.beginPath();ctx.arc(0,0,rr,a+.25,a+.95);ctx.stroke();
    ctx.strokeStyle=pfRgba(color,.45);ctx.lineWidth=R*.08;ctx.beginPath();ctx.arc(0,0,rr*1.16,a+.6,a+1.6);ctx.stroke();
  }
  // 黒い湾曲した刃（3枚。ハイは縁が金）
  ctx.save();ctx.rotate(spin);
  for(let i=0;i<3;i++){
    ctx.save();ctx.rotate(i*TAU/3);
    ctx.beginPath();ctx.moveTo(R*.2,-R*.42);ctx.quadraticCurveTo(R*1.02,-R*.82,R*1.42,-R*.02);ctx.quadraticCurveTo(R*1.0,-R*.2,R*.5,R*.3);ctx.closePath();
    const bg=ctx.createLinearGradient(R*.2,-R*.5,R*1.3,0);bg.addColorStop(0,'#2c2440');bg.addColorStop(.6,'#15111f');bg.addColorStop(1,'#060509');
    ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle=high?'#f3cf4f':relMix(color,.35);ctx.lineWidth=R*.07;ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=R*.04;ctx.beginPath();ctx.moveTo(R*.45,-R*.52);ctx.quadraticCurveTo(R*1.0,-R*.72,R*1.3,-R*.12);ctx.stroke(); // 刃先の光
    ctx.restore();
  }
  ctx.restore();
  // 歯車の縁（球の外周のギザギザ）
  ctx.save();ctx.rotate(-spin*.4);
  const teeth=12,ro=R*.76,ri=R*.62;ctx.beginPath();
  for(let i=0;i<teeth*2;i++){const a0=i*Math.PI/teeth,r=i%2?ri:ro;ctx.lineTo(Math.cos(a0-.1)*r,Math.sin(a0-.1)*r);ctx.lineTo(Math.cos(a0+.1)*r,Math.sin(a0+.1)*r);}
  ctx.closePath();ctx.fillStyle=relMix(color,.45,0);ctx.fill();ctx.strokeStyle=relMix(color,.5);ctx.lineWidth=R*.05;ctx.stroke();
  ctx.restore();
  // 属性色に光る球
  const og=ctx.createRadialGradient(-R*.18,-R*.2,R*.04,0,0,R*.6);og.addColorStop(0,'#ffffff');og.addColorStop(.3,relMix(color,.55));og.addColorStop(.75,color);og.addColorStop(1,relMix(color,.35,0));
  ctx.fillStyle=og;ctx.beginPath();ctx.arc(0,0,R*.58,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=R*.05;ctx.beginPath();ctx.arc(0,0,R*.42,spin*.8,spin*.8+4.2);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.ellipse(-R*.2,-R*.24,R*.14,R*.08,-.6,0,TAU);ctx.fill();
  ctx.restore();
}
// 軌跡：属性色の光の帯（先端ほど太く明るい）
function drawRelationTrail(trail,color,width,alpha=1){
  if(trail.length<2||alpha<=0)return;
  ctx.save();ctx.lineCap='butt';ctx.lineJoin='round';
  for(let i=1;i<trail.length;i++){
    const k=i/trail.length,a=trail[i-1],b=trail[i];if(a.cut)continue;
    ctx.globalAlpha=alpha*k*.45;ctx.strokeStyle=color;ctx.lineWidth=width*k;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    ctx.globalAlpha=alpha*k*.7;ctx.strokeStyle='#ffffff';ctx.lineWidth=width*k*.25;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
  }
  ctx.restore();
}
const highRelationMoving=()=>state.phase==='moving'&&!state.unitStopped;
// 次の区間：今の位置から次の味方の位置へ向かい、その先の壁まで（最後の味方の次は最初の味方へ戻る）
function highRelationLeg(e){
  for(let n=0;n<=e.route.length;n++){
    if(e.index>=e.route.length){if(!e.route.length)break;e.index=0;e.cycles++;}
    const a=e.route[e.index++];if(!state.units.includes(a))continue;
    const dx=a.x-e.x,dy=a.y-e.y,d=Math.hypot(dx,dy);if(d<4)continue;
    e.end=rayEnd(e.x,e.y,dx/d,dy/d);e.target=a;e.hitIds=new Set();return true;
  }
  const t=v37Nearest(e);if(!t)return false; // 向かえる味方がいない時は一番近い敵の方向へ
  const dx=t.x-e.x,dy=t.y-e.y,d=Math.hypot(dx,dy)||1;e.end=rayEnd(e.x,e.y,dx/d,dy/d);e.target=null;e.hitIds=new Set();
  return Math.hypot(e.end.x-e.x,e.end.y-e.y)>1;
}
const v45SpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind!=='highRelation')return v45SpawnPrevious(owner,f,carrier,damage);
  const mover=state.units[state.activeUnit],start=Math.max(0,state.units.indexOf(owner)),n=state.units.length,route=[];
  for(let i=1;i<=n;i++){const u=state.units[(start+i)%n];if(u!==mover)route.push(u);} // 編成順で発動キャラの次から（発動キャラ自身は最後）
  const e={type:'highRelation',side:'ally',owner,ownerId:owner.id,color:owner.color,damage,age:0,x:owner.x,y:owner.y,route,index:0,cycles:0,hitIds:new Set(),trail:[],walls:[],end:null,phase:'fly',fade:0,spin:Math.random()*TAU};
  if(!highRelationLeg(e))return true;
  queueEffect(e);ring(owner.x,owner.y,owner.color,60,.35);tone(1350,.1,'triangle',.02,0,2200);
  return true;
};
const v45UpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(e.type!=='highRelation')return v45UpdatePrevious(e,dt);
  const C=HIGH_RELATION;e.spin+=dt*RELATION_CUTTER.spin;
  for(const w of e.walls)w.t+=dt;
  e.walls=e.walls.filter(w=>w.t<.4);
  if(e.phase!=='fade'&&!highRelationMoving())e.phase='fade'; // 手番キャラが停止したら消える
  if(e.phase==='fade'){e.fade+=dt;if(e.trail.length)e.trail.shift();return e.fade<C.fade;}
  let remaining=C.speed*dt;
  while(remaining>0&&e.end){
    const d=Math.hypot(e.end.x-e.x,e.end.y-e.y),travel=Math.min(d,remaining),from={x:e.x,y:e.y};
    if(d>1e-6){e.x+=(e.end.x-e.x)/d*travel;e.y+=(e.end.y-e.y)/d*travel;}
    remaining-=travel;
    for(const en of v19Living()){
      if(enemyGap(en,from,e)>C.radius)continue;
      const hit={from,to:{x:e.x,y:e.y},radius:C.radius};
      if(e.hitIds.has(en.id)){weakFollowUp(e.hitIds,en,e.damage,hit,{owner:e.owner});continue;}
      e.hitIds.add(en.id);damageEnemy(en,e.damage,true,{owner:e.owner,charge:.7,hit});weakFollowMark(e.hitIds,en,hit);
    }
    e.trail.push({x:e.x,y:e.y});if(e.trail.length>C.trail)e.trail.shift();
    if(travel>=d){ // 壁に着いた：次の味方へ向きを変える
      e.walls.push({x:e.x,y:e.y,t:0});e.turns=(e.turns||0)+1;burst(e.x,e.y,e.color,8,240);tone(1700,.05,'triangle',.015,0,2400);
      if(!highRelationLeg(e)){e.end=null;e.phase='fade';}
    }
  }
  return true;
};
const v45DrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(e.type!=='highRelation')return v45DrawPrevious(e);
  const C=HIGH_RELATION,k=e.phase==='fade'?clamp(1-e.fade/C.fade,0,1):1;
  // 壁で向きを変えた所の光
  ctx.save();
  for(const w of e.walls){const q=clamp(w.t/.35,0,1);if(q>=1)continue;ctx.globalAlpha=(1-q)*.8;ctx.strokeStyle=e.color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(w.x,w.y,14+q*30,0,TAU);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(w.x,w.y,8+q*20,0,TAU);ctx.stroke();}
  ctx.restore();
  drawRelationTrail(e.trail,e.color,C.size*1.1,k);
  drawRelationCutter(e.x,e.y,C.size,e.spin,e.color,k,true);
};
// ===========================================================================
// (14) v45：ツクモのショットスキル「分身」（12/17）
// ===========================================================================
// ultimate.js の ultimateEnemyTouch から setTsukumoClone（ツクモのショットで最初に敵に触れた時、その位置に分身をセット）。
// 分身は2ターン継続（セットしたターンと次のターン。ultimateNextTurn で untilTurn を過ぎたら消える。エリアを跨いでも消えない）。
// 手番キャラが分身に触れると、ツクモの友情コンボ（主・副）が分身の位置から発動する（各分身1ショット1回。触れた時に重なっていたキャラは一度離れてから）。
// コピーは通常どおり「触れた手番キャラの主友情」を分身の位置から撃つ。
const TSUKUMO_CLONE={r:27,turns:2};
function setTsukumoClone(unit){
  state.tsukumoClones??=[];
  state.tsukumoClones.push({owner:unit,x:unit.x,y:unit.y,r:TSUKUMO_CLONE.r,untilTurn:state.turn+TSUKUMO_CLONE.turns,usedTurn:null,inside:new Set([unit.id]),born:state.clock,flash:-9});
  ring(unit.x,unit.y,unit.color,64,.45);floatingText(unit.x,unit.y-70,'分身セット',unit.color,15);tone(980,.12,'triangle',.02,0,1500);
}
function touchTsukumoClones(unit){
  for(const c of state.tsukumoClones||[]){
    if(c.untilTurn<state.turn)continue;
    if(Math.hypot(unit.x-c.x,unit.y-c.y)>=unit.r+c.r){c.inside.delete(unit.id);continue;}
    if(c.inside.has(unit.id))continue;
    c.inside.add(unit.id);
    if(c.usedTurn===state.turn)continue;
    c.usedTurn=state.turn;c.flash=state.clock;
    const o=c.owner,proxy=Object.assign(Object.create(o),{x:c.x,y:c.y}); // 位置だけ分身に置き換えたツクモ
    chargeSkill(5);
    for(const f of [o.friendship,o.secondary].filter(Boolean))fireFriendship(proxy,f,unit);
  }
}
// 分身の描画：ツクモの半透明の写し＋足元の緑の紋（残りターンが少ないほど薄い）。使用済みのターンは輪が灰色
function drawTsukumoClones(){
  for(const c of state.tsukumoClones||[]){
    const o=c.owner,used=c.usedTurn===state.turn,born=clamp((state.clock-c.born)/.25,0,1),fl=Math.max(0,1-(state.clock-c.flash)/.4),t=state.clock;
    ctx.save();ctx.translate(c.x,c.y);
    ctx.globalAlpha=.55*born;ctx.strokeStyle=used?'#9aa0a8':o.color;ctx.lineWidth=2.4;ctx.setLineDash([7,5]);ctx.lineDashOffset=-t*20;ctx.beginPath();ctx.arc(0,0,c.r+9,0,TAU);ctx.stroke();ctx.setLineDash([]);
    ctx.save();ctx.rotate(t*.8);ctx.globalAlpha=.4*born;ctx.fillStyle=used?'#9aa0a8':o.color;
    for(let i=0;i<6;i++){const a=i*TAU/6;ctx.beginPath();ctx.ellipse(Math.cos(a)*(c.r+9),Math.sin(a)*(c.r+9),5,2.6,a,0,TAU);ctx.fill();}
    ctx.restore();
    const halo=ctx.createRadialGradient(0,0,c.r*.5,0,0,c.r+14);halo.addColorStop(0,'rgba(255,255,255,0)');halo.addColorStop(.6,pfRgba(o.color,.35));halo.addColorStop(1,pfRgba(o.color,0));
    ctx.globalAlpha=born;ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,c.r+14,0,TAU);ctx.fill();
    ctx.globalAlpha=(used?.32:.55)*born;
    if(!drawReplacementImage(o,54)){
      ctx.beginPath();ctx.arc(0,0,27,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=o.color;ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle=o.color;if(CHARACTER_OUTLINES[o.shape]){characterOutline(o.shape,18);ctx.fill();}
    }
    ctx.globalAlpha=born*.9;ctx.fillStyle=used?'#7d838c':o.color;ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('分身',0,c.r+22);
    if(fl>0){ctx.globalAlpha=fl;ctx.strokeStyle='#ffffff';ctx.lineWidth=4*fl;ctx.beginPath();ctx.arc(0,0,c.r+4+(1-fl)*24,0,TAU);ctx.stroke();}
    ctx.restore();
  }
}

// ===========================================================================
// (15) v59：キングランページ／ヘビースナイパーショット（12/23）
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。色はどちらも発動キャラの色（12/23 ユーザー指定）。
// キングランページ：近くの敵へ特殊なスピナーを回転させながら投げる。敵に当たるとその位置で止まり（当たらなければ壁で止まる）、
//   dirs 方向のうち毎回ランダムな方向（重複あり）へ、敵を貫通する線を shots 回放つ。1本につき経路上の各敵へ1回ダメージ。
//   敵に1体以上当たった線の本数を数え、撃ち終わるとスピナーが爆発（spawnExplosion・味方の友情も誘発）。爆発の威力＝友情の威力×blastRate×（1＋当たった本数）。
const KING_RAMPAGE={speed:820,r:36,bite:.5,windup:.18,dirs:64,shots:64,gap:.022,width:15,core:5,beam:.13,hold:.16,blast:230,blastRate:1,spin:11,fireSpin:24};
// ヘビースナイパーショット（スナイパーショットとは別物）：発動キャラの位置に対物ライフルが現れ、ボス（いなければ一番遠い敵）に照準を合わせる。
//   lock 秒で照準が合い、fire 秒で発射。弱点が出ている敵は弱点を狙う。狙った敵が先に倒れたら次の対象へ狙い直す。
//   弾は壁まで全ての敵を貫通し、敵の中を spacing px 進むごとに1回ヒット（最初の接触でも1回。1体につき minHits〜maxHits 回。雑魚敵は5回前後、大きいボスで12回。12/23 ユーザー指定）。
//   弾の跡は trail 秒残る：白熱→キャラの色の余熱→煙 の3枚の画像を伸ばして重ねるだけ（毎フレームのぼかしやグラデーションは使わない）。
const HEAVY_SNIPER={move:.9,lock:1.9,fire:2.5,speed:3600,radius:20,spacing:21,minHits:4,maxHits:12,trail:1.1,muzzle:138,trailWidth:62};
const V59_KINDS=['kingRampage','heavySniper'];
NEW_COMBOS.push(...V59_KINDS);
// 色を白（k>0）・黒（k<0）へ k の割合だけ寄せる
const v59Mix=(hex,k)=>'#'+[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16);return Math.round(k>0?v+(255-v)*k:v*(1+k)).toString(16).padStart(2,'0');}).join('');
// 照準の対象：ボス優先、いなければ全ての敵のうち、発動キャラから一番遠い敵
function heavySniperTarget(from){
  const living=aimTargets(),bosses=living.filter(en=>en.boss);
  return (bosses.length?bosses:living).reduce((best,en)=>!best||Math.hypot(en.x-from.x,en.y-from.y)>Math.hypot(best.x-from.x,best.y-from.y)?en:best,null);
}
const v59SpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(!V59_KINDS.includes(f.kind))return v59SpawnPrevious(owner,f,carrier,damage);
  const base={type:f.kind,side:'ally',owner,ownerId:owner.id,color:owner.color,damage,age:0,x:owner.x,y:owner.y};
  if(f.kind==='kingRampage'){
    const t=v37Nearest(owner);if(!t)return true;
    const d=Math.hypot(t.x-owner.x,t.y-owner.y)||1;
    queueEffect({...base,dx:(t.x-owner.x)/d,dy:(t.y-owner.y)/d,phase:'fly',t:0,wait:0,fired:0,hits:0,spin:0,beams:[],pop:0});
    tone(420,.25,'triangle',.03,0,1100);
  }else{
    const target=heavySniperTarget(owner);if(!target)return true;
    queueEffect({...base,target,aim:{x:target.x,y:target.y},from:null,phase:'aim',t:0,ang:Math.atan2(target.y-owner.y,target.x-owner.x),locked:false,contacts:new Map(),marks:[]});
    tone(180,.3,'square',.018,0,320);
  }
  return true;
};
function fireKingRampageLine(e){
  const C=KING_RAMPAGE,a=Math.floor(Math.random()*C.dirs)*TAU/C.dirs,from={x:e.x,y:e.y},to=rayEnd(e.x,e.y,Math.cos(a),Math.sin(a));
  let hit=false;
  for(const en of v19Living()){if(enemyGap(en,from,to)>C.width/2)continue;hit=true;damageEnemy(en,e.damage,true,{owner:e.owner,charge:.2,hit:{from,to,radius:C.width/2}});}
  if(hit){e.hits++;e.pop=1;}
  e.fired++;e.beams.push({x:to.x,y:to.y,t:0});
  if(e.fired%4===1)tone(700+e.fired*22,.05,'sawtooth',.012,0,260);
}
// ヘビースナイパーショットの弾：細かく進めて、敵の中を spacing px 進むごとにヒット
function moveHeavyBullet(e,dist){
  const C=HEAVY_SNIPER,b=e.bullet,left=Math.hypot(e.end.x-b.x,e.end.y-b.y),travel=Math.min(dist,left),steps=Math.max(1,Math.ceil(travel/7)),step=travel/steps,dx=Math.cos(e.ang),dy=Math.sin(e.ang);
  for(let i=0;i<steps;i++){
    b.x+=dx*step;b.y+=dy*step;
    for(const en of v19Living()){
      const inside=enemyGap(en,b,b)<=C.radius;let c=e.contacts.get(en.id);
      if(!inside){
        if(c)leaveHeavyBullet(e,en,c);
        continue;
      }
      if(c){c.d+=step;if(c.d<C.spacing||c.n>=C.maxHits)continue;c.d-=C.spacing;}
      else{c={d:0,n:0,last:{x:b.x,y:b.y},weak:false,out:false};e.contacts.set(en.id,c);}
      const hit={from:c.last,to:{x:b.x,y:b.y},radius:C.radius};c.weak=c.weak||hitsWeak(en,hit);c.last={x:b.x,y:b.y};c.n++;
      damageEnemy(en,e.damage,true,{owner:e.owner,charge:.5,hit});
      e.marks.push({x:b.x,y:b.y,s:.8+Math.random()*.5});
      state.shake=Math.max(state.shake||0,9);
    }
  }
  if(travel<left-1e-6)return false;
  for(const en of v19Living()){const c=e.contacts.get(en.id);if(c)leaveHeavyBullet(e,en,c);} // 壁際の敵の中で弾が止まった時
  return true;
}
// 弾が敵を抜けた時：端をかすめてヒットが minHits 回に足りなければ、残りをその場で当てる。
// まだ弱点に当たっていなくて最後のヒットの後に弱点を通っていたら、弱点ぶんを一度だけ追加（他の貫通する友情と同じ）
function leaveHeavyBullet(e,en,c){
  if(c.out)return;c.out=true;
  const C=HEAVY_SNIPER,b=e.bullet,hit={from:c.last,to:{x:b.x,y:b.y},radius:C.radius};
  if(!c.weak&&hitsWeak(en,hit))damageEnemy(en,e.damage,true,{owner:e.owner,charge:0,hit,weakBonusOnly:true});
  for(;c.n<C.minHits;c.n++)damageEnemy(en,e.damage,true,{owner:e.owner,charge:.5});
}
const v59UpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(!V59_KINDS.includes(e.type))return v59UpdatePrevious(e,dt);
  e.t+=dt;
  if(e.type==='kingRampage'){
    const C=KING_RAMPAGE;e.spin+=dt*(e.phase==='fire'?C.fireSpin:C.spin);e.pop=Math.max(0,e.pop-dt*9);
    for(const b of e.beams)b.t+=dt;
    if(e.beams.length&&e.beams[0].t>=C.beam)e.beams=e.beams.filter(b=>b.t<C.beam);
    if(e.phase==='fly'){
      const steps=Math.max(1,Math.ceil(C.speed*dt/8)),step=C.speed*dt/steps,F=v33Field();
      for(let i=0;i<steps&&e.phase==='fly';i++){
        e.x+=e.dx*step;e.y+=e.dy*step;
        const wall=e.x<=F.l+C.r||e.x>=F.r-C.r||e.y<=F.t+C.r||e.y>=F.b-C.r;
        if(v19Living().some(en=>enemyGap(en,e,e)<=C.r*C.bite)||wall&&e.t>.12){e.phase='windup';e.t=0;}
      }
      e.x=clamp(e.x,F.l+4,F.r-4);e.y=clamp(e.y,F.t+4,F.b-4);
      if(e.phase==='windup'){ring(e.x,e.y,e.color,62,.3);burst(e.x,e.y,'#cfd6dc',12,220);tone(240,.12,'square',.03,0,90);}
    }else if(e.phase==='windup'){if(e.t>=C.windup){e.phase='fire';e.wait=0;}}
    else if(e.phase==='fire'){
      e.wait-=dt;
      while(e.wait<=0&&e.fired<C.shots){e.wait+=C.gap;fireKingRampageLine(e);}
      state.shake=Math.max(state.shake||0,3);
      if(e.fired>=C.shots){e.phase='hold';e.t=0;}
    }else if(e.t>=C.hold){
      const mult=1+e.hits;
      withDamageOwner(e.owner,()=>spawnExplosion('ally',{x:e.x,y:e.y},v19Living(),{radius:C.blast,maxHits:1,damage:e.damage*C.blastRate*mult,color:e.color}));
      floatingText(e.x,e.y-52,'BLAST ×'+mult,e.color,14+Math.min(12,mult*.4));
      ring(e.x,e.y,e.color,C.blast,.45);burst(e.x,e.y,'#b8c0c8',22,420);burst(e.x,e.y,v59Mix(e.color,.4),18,360);
      state.shake=Math.max(state.shake||0,6+mult*.3);tone(110,.5,'sawtooth',.06,0,35);
      return false;
    }
    return true;
  }
  const C=HEAVY_SNIPER,o=e.owner;
  if(e.phase==='aim'){
    if(!targetable(e.target))e.target=heavySniperTarget(o);
    if(!e.target)return false;
    const p=weakPositions(e.target)[0]||e.target;e.aim={x:p.x,y:p.y};e.ang=Math.atan2(p.y-o.y,p.x-o.x);
    if(!e.locked&&e.t>=C.lock){e.locked=true;floatingText(p.x,p.y-52,'LOCK ON',e.color,15);ring(p.x,p.y,e.color,58,.3);tone(1500,.07,'square',.025,0,1500);}
    if(e.t>=C.fire){
      e.phase='shot';e.t=0;e.from={x:o.x,y:o.y};e.bullet={x:o.x,y:o.y};e.end=rayEnd(o.x,o.y,Math.cos(e.ang),Math.sin(e.ang));
      const mx=o.x+Math.cos(e.ang)*C.muzzle,my=o.y+Math.sin(e.ang)*C.muzzle;
      ring(mx,my,e.color,90,.35);burst(mx,my,v59Mix(e.color,.55),18,460);burst(mx,my,e.color,12,340);
      state.shake=Math.max(state.shake||0,16);tone(70,.6,'sawtooth',.08,0,28);tone(900,.16,'square',.04,0,120);
    }
    return true;
  }
  if(e.phase==='shot'&&moveHeavyBullet(e,C.speed*dt)){
    e.phase='trail';e.t=0;ring(e.end.x,e.end.y,e.color,80,.35);burst(e.end.x,e.end.y,v59Mix(e.color,.5),18,380);
  }
  return e.phase==='shot'||e.t<C.trail;
};
// 見た目 ---------------------------------------------------------------------
// どれも一度だけ描いた画像（発動キャラの色ごと）を、回す・伸ばす・薄くするだけで使い回す。
const V59_SPRITES=new Map();
function v59Sprite(key,w,h,paint){
  let c=V59_SPRITES.get(key);if(c)return c;
  if(V59_SPRITES.size>80)V59_SPRITES.clear();c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));V59_SPRITES.set(key,c);return c;
}
// スピナー（ユーザーの参考画像）：切り欠きと鋲のある灰色の金属リング＋発動キャラの色の照準模様の円盤
const kingSpinnerSprite=color=>v59Sprite('kingSpinner'+color,160,160,g=>{
  g.translate(80,80);
  const circle=r=>{g.beginPath();g.arc(0,0,r,0,TAU);};
  circle(74);g.fillStyle='#24272b';g.fill();
  const m=g.createLinearGradient(-60,-60,60,60);m.addColorStop(0,'#b9bdc1');m.addColorStop(.45,'#6d7277');m.addColorStop(1,'#3a3e43');
  circle(70);g.fillStyle=m;g.fill();
  for(let i=0;i<8;i++){g.save();g.rotate(i*TAU/8+Math.PI/8);g.fillStyle='#1d2023';g.fillRect(55,-9,18,18);g.fillStyle=i%2?'#e3e6e8':'#a4a9ad';g.fillRect(57,-6,13,12);g.restore();}
  circle(53);g.fillStyle=v59Mix(color,-.82);g.fill();
  const d=g.createRadialGradient(-10,-12,4,0,0,50);d.addColorStop(0,v59Mix(color,.72));d.addColorStop(.55,v59Mix(color,.3));d.addColorStop(1,v59Mix(color,-.25));
  circle(49);g.fillStyle=d;g.fill();
  g.strokeStyle=pfRgba(v59Mix(color,-.6),.85);g.lineWidth=3;for(const r of [40,26,12]){circle(r);g.stroke();}
  g.lineWidth=4;for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(17,0);g.lineTo(46,0);g.stroke();g.restore();}
  g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=3;g.beginPath();g.arc(0,0,45,Math.PI*1.05,Math.PI*1.5);g.stroke();
});
const v59GlowSprite=(key,stops)=>v59Sprite('v59glow'+key,96,96,g=>{const r=g.createRadialGradient(48,48,0,48,48,48);for(const [p,c] of stops)r.addColorStop(p,c);g.fillStyle=r;g.fillRect(0,0,96,96);});
// 対物ライフル（銃口が右向き）
const heavyRifleSprite=color=>v59Sprite('heavyRifle'+color,300,90,g=>{
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  g.lineJoin='round';
  g.fillStyle='#24272c';g.beginPath();g.moveTo(6,36);g.lineTo(70,34);g.lineTo(70,52);g.lineTo(30,64);g.lineTo(6,66);g.closePath();g.fill(); // 銃床
  box(60,30,104,24,'#3b4047');box(60,30,104,6,'#7b828b');box(66,42,92,5,color); // 機関部（帯は発動キャラの色）
  g.fillStyle='#24272c';g.beginPath();g.moveTo(84,54);g.lineTo(100,54);g.lineTo(92,82);g.lineTo(76,82);g.closePath();g.fill();box(116,54,26,22,'#1c1f23'); // 握り・弾倉
  box(160,34,112,12,'#4a5058');box(160,34,112,3,'#a9b0b8');for(let i=0;i<5;i++)box(170+i*14,38,7,4,'#1b1e22'); // 銃身
  box(268,28,28,24,'#2b2f35');box(274,28,4,24,'#8d949c');box(284,28,4,24,'#8d949c'); // マズルブレーキ
  box(88,10,62,14,'#1f2226');box(94,24,8,7,'#1f2226');box(134,24,8,7,'#1f2226');box(144,8,10,18,'#30353b');box(152,11,3,12,'#7fe3ff'); // スコープ
});
// 照準：外側（回る）と内側（十字）
const heavyReticleSprite=(part,color)=>v59Sprite('heavyReticle'+part+color,160,160,g=>{
  g.translate(80,80);const line=(w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke();},two=(w=5)=>{line(w+4,'rgba(255,255,255,.85)');line(w,color);};
  if(part==='outer')for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.beginPath();g.arc(0,0,66,.18,1.39);two();g.beginPath();g.moveTo(74,0);g.lineTo(56,-9);g.lineTo(56,9);g.closePath();g.fillStyle=color;g.fill();g.restore();}
  else{g.beginPath();g.arc(0,0,38,0,TAU);two(3);for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(12,0);g.lineTo(54,0);two(3);g.restore();}g.beginPath();g.arc(0,0,5,0,TAU);g.fillStyle=color;g.fill();}
});
// 弾の跡：heat=白熱 / ember=キャラの色の余熱 / smoke=煙。横に伸ばして使う
const heavyTrailSprite=(part,color)=>v59Sprite('heavyTrail'+part+color,512,96,g=>{
  const band=(h,stops)=>{const l=g.createLinearGradient(0,48-h,0,48+h);for(const [p,c] of stops){l.addColorStop(.5-p/2,c);if(p)l.addColorStop(.5+p/2,c);}g.fillStyle=l;g.fillRect(0,48-h,512,h*2);};
  if(part==='heat')band(40,[[1,pfRgba(color,0)],[.6,pfRgba(color,.6)],[.34,pfRgba(v59Mix(color,.35),.95)],[.2,v59Mix(color,.82)],[0,'#ffffff']]);
  else if(part==='ember')band(30,[[1,pfRgba(v59Mix(color,-.2),0)],[.55,pfRgba(v59Mix(color,-.2),.6)],[.22,pfRgba(color,.95)],[0,v59Mix(color,.6)]]);
  else for(let i=0;i<90;i++){const x=i*512/90,y=48+Math.sin(i*2.4)*15+Math.sin(i*.9)*6,r=13+(i*7)%15,s=g.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,'rgba(84,72,68,.34)');s.addColorStop(1,'rgba(84,72,68,0)');g.fillStyle=s;g.fillRect(x-r,y-r,r*2,r*2);}
});
const heavyBulletSprite=color=>v59Sprite('heavyBullet'+color,220,90,g=>{
  const c=g.createLinearGradient(0,0,200,0);c.addColorStop(0,pfRgba(color,0));c.addColorStop(.7,pfRgba(v59Mix(color,.35),.75));c.addColorStop(1,'#ffffff');
  g.fillStyle=c;g.beginPath();g.moveTo(214,45);g.quadraticCurveTo(170,14,0,4);g.lineTo(70,45);g.lineTo(0,86);g.quadraticCurveTo(170,76,214,45);g.fill(); // 衝撃波の円すい
  g.fillStyle=v59Mix(color,-.75);g.beginPath();g.moveTo(208,45);g.quadraticCurveTo(186,33,150,33);g.lineTo(134,33);g.lineTo(134,57);g.lineTo(150,57);g.quadraticCurveTo(186,57,208,45);g.fill();
  g.fillStyle=v59Mix(color,.65);g.beginPath();g.moveTo(208,45);g.quadraticCurveTo(186,36,160,37);g.lineTo(160,45);g.closePath();g.fill();
});
const heavyFlashSprite=color=>v59Sprite('heavyFlash'+color,240,200,g=>{
  g.translate(50,100);
  for(const [k,c] of [[1,pfRgba(color,.85)],[.72,v59Mix(color,.5)],[.44,'#ffffff']]){g.fillStyle=c;g.beginPath();
    for(const [a,l,w] of [[0,185,20],[-.95,105,13],[.95,105,13],[-2.2,62,11],[2.2,62,11],[-.42,120,11],[.42,120,11]]){const x=Math.cos(a),y=Math.sin(a);g.moveTo(-y*w*k,x*w*k);g.lineTo(x*l*k,y*l*k);g.lineTo(y*w*k,-x*w*k);g.closePath();}
    g.fill();g.beginPath();g.arc(0,0,26*k,0,TAU);g.fill();}
});
const v59Paste=(c,w,h)=>ctx.drawImage(c,-w/2,-h/2,w,h);
function drawKingRampage(e){
  const C=KING_RAMPAGE;
  for(const b of e.beams){const k=1-b.t/C.beam;ctx.globalAlpha=k;drawFriendLaser(e.x,e.y,b.x,b.y,C.width*(.45+.55*k),C.core*(.45+.55*k),e.color,12);}
  const swell=e.phase==='hold'?1+.35*e.t/C.hold:e.phase==='windup'?1.12-.12*e.t/C.windup:1,R=C.r*swell*(1+e.pop*.08);
  ctx.translate(e.x,e.y);
  ctx.globalAlpha=e.phase==='fly'?.5:.9;v59Paste(v59GlowSprite('king'+e.color,[[0,pfRgba(v59Mix(e.color,.7),.95)],[.5,pfRgba(e.color,.45)],[1,pfRgba(e.color,0)]]),R*4,R*4);
  ctx.globalAlpha=1;ctx.save();ctx.rotate(e.spin);v59Paste(kingSpinnerSprite(e.color),R*2.16,R*2.16);ctx.restore();
  if(e.phase==='hold'){ctx.globalAlpha=e.t/C.hold*.8;v59Paste(v59GlowSprite('white',[[0,'#ffffff'],[.6,'rgba(255,255,255,.8)'],[1,'rgba(255,255,255,0)']]),R*2.4,R*2.4);}
  if(e.fired){ // 当たった回数
    ctx.globalAlpha=1;ctx.font='900 '+Math.round(20+e.pop*5)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.strokeStyle=v59Mix(e.color,-.6);ctx.lineWidth=6;ctx.strokeText(e.hits,0,0);ctx.fillStyle='#ffffff';ctx.fillText(e.hits,0,0);
  }
}
function drawHeavySniper(e){
  const C=HEAVY_SNIPER,o=e.owner,shot=e.phase!=='aim',since=!shot?0:e.phase==='shot'?e.t:e.t+Math.hypot(e.end.x-e.from.x,e.end.y-e.from.y)/C.speed;
  if(shot){
    // 弾の跡（発射位置→弾の位置）。白熱→余熱→煙へ移り変わる
    const p=e.bullet,len=Math.hypot(p.x-e.from.x,p.y-e.from.y),k=e.phase==='shot'?0:clamp(e.t/C.trail,0,1),W=C.trailWidth;
    ctx.save();ctx.beginPath();ctx.rect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip();
    ctx.translate(e.from.x,e.from.y);ctx.rotate(e.ang);
    const x0=Math.min(len,C.muzzle),strip=(part,alpha,w)=>{if(alpha<=.01||len-x0<1)return;ctx.globalAlpha=alpha;ctx.drawImage(heavyTrailSprite(part,e.color),x0,-w/2,len-x0,w);};
    strip('smoke',Math.min(1,k*4)*(1-k),W*(1+k*.9));
    strip('ember',clamp(1.25-k*1.45,0,1),W*(.85-k*.35));
    strip('heat',clamp(1-k*3.2,0,1),W*(1.15-k));
    // 弾が突き抜けた空気の輪
    if(since<.4){const q=since/.4;ctx.strokeStyle='#ffffff';ctx.lineWidth=3*(1-q);ctx.globalAlpha=(1-q)*.8;for(let i=0;i<3;i++){const x=C.muzzle+60+i*120;if(x>len)break;ctx.beginPath();ctx.ellipse(x,0,(7+q*10),(16+q*(44-i*8)),0,0,TAU);ctx.stroke();}}
    if(e.phase==='shot'){ctx.globalAlpha=1;ctx.drawImage(heavyBulletSprite(e.color),len-104,-22,108,44);}
    ctx.restore();
    // 弾が通った所に残る熱を帯びた穴
    const hole=v59GlowSprite('hole'+e.color,[[0,pfRgba(v59Mix(e.color,-.85),.95)],[.2,pfRgba(v59Mix(e.color,-.75),.95)],[.3,v59Mix(e.color,.8)],[.45,pfRgba(v59Mix(e.color,.15),.9)],[1,pfRgba(e.color,0)]]);
    ctx.globalAlpha=clamp(1.2-k*1.3,0,1);for(const m of e.marks){const s=44*m.s*(1-k*.3);ctx.drawImage(hole,m.x-s/2,m.y-s/2,s,s);}
    // 発射の瞬間の閃光（画面全体・ごく短く）
    if(since<.12){ctx.globalAlpha=.4*(1-since/.12);ctx.fillStyle=v59Mix(e.color,.85);ctx.fillRect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);}
  }else{
    // 照準線
    const aimed=clamp(e.t/C.move,0,1),end=rayEnd(o.x,o.y,Math.cos(e.ang),Math.sin(e.ang));
    ctx.globalAlpha=aimed*(e.locked?.85:.4);ctx.strokeStyle=e.color;ctx.lineWidth=e.locked?2.4:1.4;ctx.setLineDash(e.locked?[]:[9,7]);ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(end.x,end.y);ctx.stroke();ctx.setLineDash([]);
    // 照準：発動キャラから対象へ滑り、大きい状態から絞り込む
    const m=1-Math.pow(1-aimed,3),x=o.x+(e.aim.x-o.x)*m,y=o.y+(e.aim.y-o.y)*m,z=clamp(e.t/C.lock,0,1),s=(150-70*z*z)*(e.locked?1+.12*Math.max(0,1-(e.t-C.lock)/.12):1);
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.min(1,e.t/.15);v59Paste(heavyReticleSprite('inner',e.color),s*.86,s*.86);ctx.rotate((1-z)*(1-z)*5);v59Paste(heavyReticleSprite('outer',e.color),s,s);ctx.restore();
  }
  // ライフル本体：発射の反動で後ろへ下がり、消えていく
  const gone=shot?clamp(1-(since-.45)/.3,0,1):Math.min(1,e.t/.2);
  if(gone>0){
    const kick=shot?22*Math.exp(-since*7):0,at=shot?e.from:o;
    ctx.save();ctx.translate(at.x,at.y);ctx.rotate(e.ang);if(Math.cos(e.ang)<0)ctx.scale(1,-1);
    ctx.globalAlpha=gone;ctx.drawImage(heavyRifleSprite(e.color),C.muzzle-158-kick,-21,160,48);
    if(shot&&since<.16){const q=since/.16;ctx.globalAlpha=1-q*q;const s=1+q*.35;ctx.drawImage(heavyFlashSprite(e.color),C.muzzle-30*s,-60*s,144*s,120*s);}
    ctx.restore();
  }
}
const v59DrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(!V59_KINDS.includes(e.type))return v59DrawPrevious(e);
  ctx.save();if(e.type==='kingRampage')drawKingRampage(e);else drawHeavySniper(e);ctx.restore();
};

// ===========================================================================
// (16) ヘルフレイム（閻魔大王・12/24）
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。色は発動キャラの色。火炎友情（battle.js の BURN_KINDS）。
// 一番近い敵の方向へ、横向きの火柱（フレアピラー・ブレイズピラーの炎を寝かせたもの）をレーザー砲のように画面端まで放ち続ける。
//   charge 秒の溜めの後、太さ width の範囲の全ての敵へ gap 秒ごとに hits 回ダメージ（貫通）。向きは発動した瞬間に決まり、途中で変わらない。
// 描画：炎の帯（外側・内側・白い芯）を発動キャラの色ごとに1枚ずつ作り、違う速さで横へ流して重ねるだけ（shadowBlur や毎フレームのグラデーションは使わない）。
const HELL_FLAME={charge:.35,hits:16,gap:.075,width:76,grow:.09,fade:.38,period:384,band:150,taper:110};
NEW_COMBOS.push('hellFlame');
const hellFlameSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind!=='hellFlame')return hellFlameSpawnPrevious(owner,f,carrier,damage);
  const target=v37Nearest(owner);if(!target)return true;
  const ang=Math.atan2(target.y-owner.y,target.x-owner.x),end=rayEnd(owner.x,owner.y,Math.cos(ang),Math.sin(ang));
  queueEffect({type:'hellFlame',side:'ally',owner,ownerId:owner.id,color:owner.color,damage,age:0,x:owner.x,y:owner.y,ang,end,len:Math.hypot(end.x-owner.x,end.y-owner.y),phase:'charge',t:0,flow:0,ticks:0,wait:0});
  tone(90,.35,'sawtooth',.03,0,260);
  return true;
};
const hellFlameUpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(e.type!=='hellFlame')return hellFlameUpdatePrevious(e,dt);
  const C=HELL_FLAME;e.t+=dt;
  if(e.phase==='charge'){if(e.t<C.charge)return true;e.phase='fire';e.t=0;state.shake=Math.max(state.shake||0,8);tone(60,1.3,'sawtooth',.06,0,42);}
  else e.flow+=dt;
  if(e.phase==='fire'){
    e.wait-=dt;
    while(e.wait<=0&&e.ticks<C.hits){
      e.ticks++;e.wait+=C.gap;
      for(const en of v19Living())if(enemyGap(en,e,e.end)<=C.width/2)damageEnemy(en,e.damage,true,{owner:e.owner,charge:.2,hit:{from:{x:e.x,y:e.y},to:e.end,radius:C.width/2}});
      state.shake=Math.max(state.shake||0,3);
      if(e.ticks%2)tone(150+(e.ticks%4)*25,.09,'sawtooth',.016,0,60);
    }
    if(e.ticks>=C.hits&&e.wait<=0){e.phase='fade';e.t=0;}
    return true;
  }
  return e.t<C.fade;
};
// 炎の舌（先が +x 方向の雫形。先へ行くほど透ける）
function hellTongue(g,x,y,a,l,w,color){
  g.save();g.translate(x,y);g.rotate(a);const fill=g.createLinearGradient(-l*.18,0,l,0);fill.addColorStop(0,pfRgba(color,.25));fill.addColorStop(.3,color);fill.addColorStop(.62,pfRgba(color,.85));fill.addColorStop(1,pfRgba(color,0));g.fillStyle=fill;g.beginPath();g.moveTo(-l*.18,0);
  g.bezierCurveTo(-l*.1,-w,l*.3,-w*1.05,l*.55,-w*.35);g.bezierCurveTo(l*.7,-w*.05,l*.85,w*.05,l,-w*.12);
  g.bezierCurveTo(l*.8,w*.5,l*.45,w*1.05,l*.1,w*.8);g.bezierCurveTo(-l*.1,w*.6,-l*.18,w*.3,-l*.18,0);g.fill();g.restore();
}
// 炎の帯。左右がつながる絵（period px で1周）。part：outer＝外側の揺らぐ炎／inner＝内側の明るい炎／core＝白い芯
const hellBandSprite=(part,color)=>v59Sprite('hellBand'+part+color,HELL_FLAME.period*2,HELL_FLAME.band*2,g=>{
  const P=HELL_FLAME.period,H=HELL_FLAME.band,W=HELL_FLAME.width,rnd=(i,k)=>flareRand(part.length+k*7,i);
  g.scale(2,2);g.translate(0,H/2);
  const wave=(x,s)=>Math.sin(x/P*TAU*3+s)*.5+Math.sin(x/P*TAU*7+s*2.3)*.3+Math.sin(x/P*TAU*13+s*1.7)*.2;
  const body=(half,sway,seed,fill)=>{g.fillStyle=fill;g.beginPath();for(let x=0;x<=P;x+=4)g.lineTo(x,-half-sway*wave(x,seed));for(let x=P;x>=0;x-=4)g.lineTo(x,half+sway*wave(x,seed+2.1));g.closePath();g.fill();};
  const tongues=(n,spread,lean,len,wide,colors,alpha)=>{for(let i=0;i<n;i++){
    const x=(i+rnd(i,1)*.9)*P/n,side=i%2?1:-1,y=side*spread*(.35+.65*rnd(i,2)),l=len*(.65+.7*rnd(i,3)),w=wide*(.7+.6*rnd(i,4)),a=side*lean*(.3+.7*rnd(i,5));
    g.globalAlpha=alpha*(.7+.3*rnd(i,6));for(const k of [-P,0,P])hellTongue(g,x+k,y,a,l,side*w,colors[i%colors.length]);}g.globalAlpha=1;};
  if(part==='outer'){
    const glow=g.createLinearGradient(0,-H/2,0,H/2);for(const [p,a] of [[0,0],[.2,.16],[.5,.6],[.8,.16],[1,0]])glow.addColorStop(p,pfRgba(color,a));g.fillStyle=glow;g.fillRect(0,-H/2,P,H);
    tongues(30,W*.4,.34,104,15,[v59Mix(color,-.5),v59Mix(color,-.3)],.85);
    body(W*.36,8,.4,pfRgba(v59Mix(color,-.22),.8));
    tongues(34,W*.35,.27,92,13,[color,v59Mix(color,.14),v59Mix(color,-.12)],.95);
  }else if(part==='inner'){
    body(W*.24,7,1.3,pfRgba(v59Mix(color,.2),.85));
    tongues(32,W*.24,.2,96,11,[v59Mix(color,.42),v59Mix(color,.3),v59Mix(color,.58)],.9);
  }else{
    body(W*.155,3.5,2.2,pfRgba(v59Mix(color,.72),.95));
    tongues(20,W*.12,.12,104,6.5,[v59Mix(color,.85)],.9);
    body(W*.085,2.2,.9,'#ffffff');
  }
});
// 砲口・着弾の炎：前（+x）へ広がる炎の舌の束
const hellBurstSprite=color=>v59Sprite('hellBurst'+color,320,320,g=>{
  g.translate(160,160);
  const r=g.createRadialGradient(0,0,0,0,0,150);r.addColorStop(0,pfRgba(v59Mix(color,.5),.9));r.addColorStop(.4,pfRgba(color,.5));r.addColorStop(1,pfRgba(color,0));g.fillStyle=r;g.fillRect(-160,-160,320,320);
  for(const [n,l,w,c] of [[15,135,20,v59Mix(color,-.35)],[15,112,17,color],[13,84,14,v59Mix(color,.42)],[11,56,12,'#ffffff']])for(let i=0;i<n;i++){const a=(i+.5-n/2)/n*TAU*.94;hellTongue(g,0,0,a,l*(1-.45*Math.abs(a)/Math.PI)*(.75+.5*flareRand(n+l,i)),w,c);}
});
function drawHellFlame(e){
  const C=HELL_FLAME,color=e.color,flick=Math.floor(e.age*24),burst=hellBurstSprite(color);
  const paste=(x,s,alpha,flip=1)=>{ctx.save();ctx.translate(x,0);ctx.scale(flip,flick%2?1:-1);ctx.globalAlpha=alpha;ctx.drawImage(burst,-s,-s,s*2,s*2);ctx.restore();};
  ctx.beginPath();ctx.rect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip();
  ctx.translate(e.x,e.y);ctx.rotate(e.ang);
  if(e.phase==='charge'){
    const k=clamp(e.t/C.charge,0,1);
    ctx.globalAlpha=.25+.35*k;ctx.strokeStyle=color;ctx.lineWidth=2+4*k;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(e.len,0);ctx.stroke();
    ctx.fillStyle=v59Mix(color,.35);for(let i=0;i<18;i++){const a=flareRand(5,i)*TAU,q=(flareRand(6,i)+e.t*2.6)%1,d=95*(1-q);ctx.globalAlpha=q*k;ctx.fillRect(Math.cos(a)*d-2,Math.sin(a)*d-2,4,4);}
    paste(0,24+44*k,k);return;
  }
  const fade=e.phase==='fade'?clamp(e.t/C.fade,0,1):0,L=e.len*(e.phase==='fire'?clamp(e.t/C.grow,.05,1):1),thick=(1-fade*fade*.75)*(1+.045*Math.sin(e.age*58)),alpha=1-fade*fade;
  // 帯を流す：砲口の近く（taper px まで）は細い輪切りにして、だんだん太くする
  const strip=(part,speed,h)=>{
    const image=hellBandSprite(part,color),P=C.period,off=e.flow*speed;ctx.globalAlpha=alpha;
    for(let x=0;x<L;){
      const u=((x-off)%P+P)%P,size=Math.min(L-x,P-u,x<C.taper?10:P),q=clamp(x/C.taper,0,1),tall=C.band*h*thick*(.34+.66*q*(2-q));
      const wide=Math.min(size+.6,P-u);ctx.drawImage(image,u*2,0,wide*2,C.band*2,x,-tall/2,wide,tall);x+=size;
    }
  };
  strip('outer',760,1);strip('inner',1080,1);strip('core',1500,1);
  // 火の粉
  ctx.globalAlpha=alpha*.9;for(let i=0;i<30;i++){const u=(flareRand(8,i)+e.flow*(.9+flareRand(9,i)))%1,y=(flareRand(10,i)-.5)*C.width*(1+u*.75);ctx.fillStyle=i%3?v59Mix(color,.3):'#ffffff';ctx.fillRect(u*L,y,9,2.4);}
  paste(0,74*(1-fade*.5),alpha);
  if(L<e.len)paste(L-34,92,alpha);else paste(L-6,82*(1-fade*.4),alpha*.95,-1); // 伸びていく先端／着弾
}
const hellFlameDrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(e.type!=='hellFlame')return hellFlameDrawPrevious(e);
  ctx.save();drawHellFlame(e);ctx.restore();
};

// ===========================================================================
// (17) 十字火炎瓶（妲己・12/28）
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。上下左右の4方向へ火炎瓶を1本ずつ投げる。
// 1本ずつが既存の「火炎瓶」（friendship2.js の (5) MOLOTOV）そのもの：動き・威力・火炎状態・見た目は全て共通。
NEW_COMBOS.push('crossMolotov');
const crossMolotovSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind!=='crossMolotov')return crossMolotovSpawnPrevious(owner,f,carrier,damage);
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]])queueEffect({type:'molotov',side:'ally',owner,ownerId:owner.id,carrier,x:owner.x,y:owner.y,color:owner.color,damage,age:0,phase:'fly',bx:owner.x,by:owner.y,dx,dy,spin:0,splash:null,wall:null,t:0,tick:0,trail:[],seed:Math.random()*100});
  tone(420,.18,'sawtooth',.025,0,220);return true;
};
// ===========================================================================
// (18) リコイルブレイド（サーティーン・12/30）
// ===========================================================================
// 定義（名前・説明）は data.js の FRIENDSHIP_KINDS。モンストのリコイルブレイドが元ネタ。
// 発動キャラの位置から一番遠い敵へ大きな刃を投げる。敵を貫通し、壁に当たるとその地点から一番遠い敵の方向へ向きを変える（12/30 ユーザー指定：一番近い敵→一番遠い敵、反射4回→6回）。
//   壁での反射は bounces 回まで。その次に壁へ着いたら反射せず、画面の外へ抜けて消える（手番キャラが止まっても最後まで飛ぶ）。
//   通り道の敵へ、各区間（壁から壁まで）につき1回ずつダメージ。後から弱点に重なったら弱点ぶんを追加。
//   radius は当たり判定・刃の見た目の半径。刃が大きいので、中心が壁線から margin の所まで来たら「壁に当たった」とする。
const RECOIL_BLADE={speed:1150,radius:88,margin:44,bounces:6,spin:15,appear:.12,ghosts:4,ghostGap:3};
NEW_COMBOS.push('recoilBlade');
const recoilClamp=p=>{const m=RECOIL_BLADE.margin;return {x:clamp(p.x,FIELD.left+m,FIELD.right-m),y:clamp(p.y,FIELD.top+m,FIELD.bottom-m)};};
const recoilFarthest=p=>aimTargets().reduce((best,en)=>{const d=Math.hypot(en.x-p.x,en.y-p.y);return !best||d>best.d?{en,d}:best;},null)?.en;
// 今の位置から目標へ向く。目標に重なっていて向きが決まらない時は false
function recoilAim(e,target){
  if(!target)return false;
  const p=recoilClamp(target),dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);if(d<8)return false;
  e.dx=dx/d;e.dy=dy/d;return true;
}
// 壁（margin ぶん内側）までの距離と、当たる向き
function recoilWall(e){
  const m=RECOIL_BLADE.margin;let t=Infinity,axis='x';
  const at=(axisName,pos,dir,lo,hi)=>{if(Math.abs(dir)<1e-6)return;const v=Math.max(0,((dir>0?hi-m:lo+m)-pos)/dir);if(v<t){t=v;axis=axisName;}};
  at('x',e.x,e.dx,FIELD.left,FIELD.right);at('y',e.y,e.dy,FIELD.top,FIELD.bottom);
  return {t,axis};
}
const recoilSpawnPrevious=spawnNewFriendship;
spawnNewFriendship=function(owner,f,carrier,damage){
  if(f.kind!=='recoilBlade')return recoilSpawnPrevious(owner,f,carrier,damage);
  const far=recoilFarthest(owner);
  const e={type:'recoilBlade',side:'ally',owner,ownerId:owner.id,color:owner.color,damage,age:0,t:0,x:owner.x,y:owner.y,dx:0,dy:-1,bounces:0,hitIds:new Set(),trail:[],spin:Math.random()*TAU,leaving:false};
  if(!far)return true;
  recoilAim(e,far);queueEffect(e);ring(owner.x,owner.y,owner.color,90,.4);tone(520,.22,'sawtooth',.02,0,1500);
  return true;
};
function recoilHit(e,from){
  const r=RECOIL_BLADE.radius;
  for(const en of v19Living()){
    if(enemyGap(en,from,e)>r)continue;
    const hit={from,to:{x:e.x,y:e.y},radius:r};
    if(e.hitIds.has(en.id)){weakFollowUp(e.hitIds,en,e.damage,hit,{owner:e.owner});continue;}
    e.hitIds.add(en.id);damageEnemy(en,e.damage,true,{owner:e.owner,charge:.7,hit});weakFollowMark(e.hitIds,en,hit);
  }
}
const recoilUpdatePrevious=updateNewFriendship;
updateNewFriendship=function(e,dt){
  if(e.type!=='recoilBlade')return recoilUpdatePrevious(e,dt);
  const C=RECOIL_BLADE;e.t+=dt;e.spin+=dt*C.spin;
  e.trail.push({x:e.x,y:e.y,spin:e.spin});if(e.trail.length>C.ghosts*C.ghostGap)e.trail.shift();
  let remaining=C.speed*dt;
  for(let guard=0;remaining>1e-6&&guard<8;guard++){
    const wall=e.leaving?{t:Infinity}:recoilWall(e),travel=Math.min(wall.t,remaining),from={x:e.x,y:e.y};
    e.x+=e.dx*travel;e.y+=e.dy*travel;remaining-=travel;recoilHit(e,from);
    if(travel<wall.t)break;
    if(e.bounces>=C.bounces){e.leaving=true;continue;}
    // 壁に当たった：その地点から一番遠い敵へ。重なっていて向きが決まらない・敵がいない時は、そのまま跳ね返る
    e.bounces++;e.hitIds=new Set();
    if(!recoilAim(e,recoilFarthest(e))){if(wall.axis==='x')e.dx*=-1;else e.dy*=-1;}
    burst(e.x,e.y,e.color,12,300);ring(e.x,e.y,e.color,C.radius,.3);tone(1500,.07,'triangle',.02,0,2300);
  }
  return !(e.leaving&&v19Outside(e,C.radius));
};
// 見た目：本家の画面を参考にした大きな円形の刃。外側が白く光る刃、内側が濃い色の輪、4か所が発動キャラの色に光る継ぎ目。
// 一度だけ描いた画像を回して使い回す（毎フレーム描き直さない）。
const recoilBladeSprite=color=>v59Sprite('recoilBlade'+color,360,360,g=>{
  g.translate(180,180);const R=140; // R＝刃の外周
  const arc=(r0,r1,a0,a1)=>{g.beginPath();g.arc(0,0,r1,a0,a1);g.arc(0,0,r0,a1,a0,true);g.closePath();};
  let l=g.createRadialGradient(0,0,R*.55,0,0,R*1.26);l.addColorStop(0,pfRgba(color,0));l.addColorStop(.32,pfRgba(color,.3));l.addColorStop(.62,pfRgba(color,.6));l.addColorStop(1,pfRgba(color,0));
  g.fillStyle=l;g.fillRect(-180,-180,360,360); // 輪の周りの光
  l=g.createRadialGradient(0,0,0,0,0,R*.72);l.addColorStop(0,pfRgba(color,.04));l.addColorStop(1,pfRgba(v59Mix(color,.5),.22));g.fillStyle=l;g.beginPath();g.arc(0,0,R*.72,0,TAU);g.fill();
  for(let i=0;i<4;i++){
    g.save();g.rotate(i*Math.PI/2);
    const a0=.13,a1=Math.PI/2-.13;
    // 刃：片側が外へ張り出した鎌のような形
    g.beginPath();g.arc(0,0,R*.94,a0,a1);g.lineTo(Math.cos(a1+.05)*R*1.13,Math.sin(a1+.05)*R*1.13);g.quadraticCurveTo(Math.cos(.95)*R*1.1,Math.sin(.95)*R*1.1,Math.cos(a0)*R*.96,Math.sin(a0)*R*.96);g.closePath();
    l=g.createRadialGradient(0,0,R*.9,0,0,R*1.12);l.addColorStop(0,v59Mix(color,.45));l.addColorStop(.5,'#ffffff');l.addColorStop(1,v59Mix(color,.72));g.fillStyle=l;g.fill();
    g.strokeStyle=v59Mix(color,-.35);g.lineWidth=2.5;g.lineJoin='round';g.stroke();
    // 輪
    arc(R*.7,R*.95,a0-.02,a1+.02);g.fillStyle=v59Mix(color,.78);g.fill();g.strokeStyle=v59Mix(color,-.45);g.lineWidth=2;g.stroke();
    arc(R*.75,R*.89,a0+.05,a1-.05);l=g.createRadialGradient(0,0,R*.75,0,0,R*.89);l.addColorStop(0,v59Mix(color,-.72));l.addColorStop(.55,v59Mix(color,-.38));l.addColorStop(1,v59Mix(color,-.75));g.fillStyle=l;g.fill();
    g.strokeStyle=pfRgba(v59Mix(color,.6),.8);g.lineWidth=2.5;g.beginPath();g.arc(0,0,R*.845,a0+.14,a0+.75);g.stroke();
    // 継ぎ目
    arc(R*.68,R*.98,-.1,.1);l=g.createRadialGradient(R*.83,0,2,R*.83,0,R*.2);l.addColorStop(0,'#ffffff');l.addColorStop(.45,v59Mix(color,.45));l.addColorStop(1,color);g.fillStyle=l;g.fill();
    g.strokeStyle=v59Mix(color,-.5);g.lineWidth=2;g.stroke();
    g.restore();
  }
});
const recoilDrawPrevious=drawNewFriendship;
drawNewFriendship=function(e){
  if(e.type!=='recoilBlade')return recoilDrawPrevious(e);
  const C=RECOIL_BLADE,sprite=recoilBladeSprite(e.color),W=C.radius*2*180/158*Math.min(1,.35+.65*e.t/C.appear); // 158＝画像の中の刃先の半径
  const paste=(p,alpha,s)=>{ctx.save();ctx.globalAlpha=alpha;ctx.translate(p.x,p.y);ctx.rotate(p.spin);v59Paste(sprite,W*s,W*s);ctx.restore();};
  for(let i=C.ghosts;i>0;i--){const p=e.trail[e.trail.length-i*C.ghostGap];if(p)paste(p,.34*(1-i/(C.ghosts+1)),1-i*.05);} // 残像
  paste(e,1,1);
};
