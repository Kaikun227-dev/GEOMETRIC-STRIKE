'use strict';
// ギミック・衝突・移動・シミュレーション更新
// index.html の defer スクリプト順で読み込む。共有する定義は README.md を参照。
  // ---------------------------------------------------------------------------
  // SIMULATION
  // ---------------------------------------------------------------------------
  function superOnce(unit,id,action){
if(state.phase!=='moving'||!(unit.launching||(!state.unitStopped&&unit===state.units[state.activeUnit]))||!hasAbility(unit,id))return;
unit.superUsed??=new Set();if(unit.superUsed.has(id))return;unit.superUsed.add(id);action();
}
// ヒットストップ（12/28 ユーザー指定）：キャラが加速するたびに、戦闘全体を一瞬止める（update の先頭で消化）。
// 加速させる処理を足した時は、種類を問わずその場所で hitStop() を呼ぶ。
const HIT_STOP=.09;
function hitStop(){state.hitStop=HIT_STOP;}
function superAccelerate(unit){unit.vx*=2.0;unit.vy*=2.0;hitStop();ring(unit.x,unit.y,'#56e8bb',85,.45);floatingText(unit.x,unit.y-45,'SUPER SPEED','#36ab89',13);}
function powerUpWallMultiplier(unit){
  const count=unit?.powerUpWalls?.size||0;
  const multipliers=state.waves[state.wave].powerUpWallMultipliers??state.stage.powerUpWallMultipliers??[5,20,50];
  return count ? multipliers[Math.min(count,multipliers.length)-1] : 1;
}
function touchPowerUpWalls(unit,sides){
  const walls=state.waves[state.wave].gimmicks?.powerUpWalls||[];
  unit.powerUpWalls??=new Set();
  unit.usedPowerUpWalls??=new Set();
  walls.forEach((wall,index)=>{
    const position=['top','bottom'].includes(wall.side)?unit.x:unit.y;
    if(!sides.includes(wall.side)||position<wall.start||position>wall.end||unit.usedPowerUpWalls.has(index))return;
    unit.usedPowerUpWalls.add(index);
    unit.powerUpWalls.add(index);
    const mult=powerUpWallMultiplier(unit);
    floatingText(unit.x,unit.y-45,'POWER ×'+mult,'#d29827',15);
    ring(unit.x,unit.y,'#efbb48',45,.3);
  });
}
  function setupArea(){
    state.damageLinks=new Set();state.flarePillars=[];state.flareBursts=[];
    state.powerFields=(state.powerFields||[]).filter(f=>!!f.persistent);
    state.tsukumoClones??=[];
    for(const u of state.units){u.barrierHp=hasAbility(u,'barrierM')?5000:hasAbility(u,'barrier')?2000:(u.chipBarrier||0);u.weakAttack=0;u.lineStacks=0;u.superWallAttack=0;u.superUsed=new Set();}
    const g=state.waves[state.wave].gimmicks||{};
    state.heartPanels=(g.hearts||[]).map((p,i)=>({...p,id:p.id||'heart-'+i}));
    state.heartFruits=[];state.heartFruitSeq=0;state.stageItems=[];state.stageItemSeq=0;
    setupBarriers(g);setupTypeBoosts(g);setupLaunchers(g);state.laserGens=[];
    state.swordPanelsUsed=new Set();state.swordBonus=0;state.typePanelsUsed=new Set();state.touchedAllies=new Set();for(const u of state.units){const base=CHAR_BY_ID[u.charId]?.shotType;if(base)u.shotType=base;}state.powerSwitchActive=false;state.powerSwitchContacts=new Set();state.powerSwitches=(g.powerSwitches||[]).map((p,i)=>({...p,state:p.initial??i%3,locked:false}));state.slowWallContacts=new Map();state.slowFloorContacts=new Map();state.slowFloorFlashes=new Map();state.slowFloorUsed=new Map();
    for(const u of state.units)u.heartContacts=new Set();
    for(const unit of state.units){unit.powerUpWalls=new Set();unit.usedPowerUpWalls=new Set();unit.enemyPowerContacts=new Set();}
    state.atkUp=1;state.firstTouchId=state.secondTouchId=null;state.wallSides=new Set();for(const u of state.units)u.bubblyGift=false;
    resetSwordBoost();state.transPanelsUsed=new Set();state.containerLeft=(g.containers||[]).map(c=>c.n);
    setupEnemyGimmicks();
    state.winds=(g.winds||[]).map(w=>({...w,remaining:w.countdown??1,active:false}));
    state.pickups=[...(g.mines||[]).map(p=>({...p,kind:'mine'})),...(g.photons||[]).map(p=>({...p,kind:'photon'}))];
    state.areaContainers=[...(g.containers||[]),...(g.cannonContainers||[]).map(c=>({...c,cannon:true})),...(g.sparkContainers||[]).map(c=>({...c,spark:true})),...(g.wallCountContainers||[]).map((c,index)=>({...c,wallCount:true,index}))];
    resetSparkShot();resetVisionShot();state.laserBase=null;resetLaserBaseShot();resetPowerChangeShot();resetCountBoostTurn();resetVectorWallShot();resetPowerDownShot();
    setupRings();setupVanishBoxes(g);setupWallCounts(g); // ウォールカウントコンテナ（このファイル末尾）／ リング（色はエリアをまたいで続く）／バニッシュボックス（このファイル末尾）
    ultimateAreaStart(); // 妲己のサポート：ボスエリアのバリア（ultimate.js）
    setupPowerBaton();resetPowerAreaShot(); // パワーバトン（持ち主はエリアをまたいで続く）／パワーエリアショット（このファイル末尾）
    for(const u of state.units){u.photons=hasAbility(u,'pm')?4:0;u.boostTime=0;u.inGravity=false;u.blockGrace=new Set((g.blocks||[]).map((b,i)=>overlapsBlock(u,b)?i:-1).filter(i=>i>=0));u.containerGrace=new Set(state.areaContainers.map((c,i)=>overlapsBlock(u,containerRect(c))?i:-1).filter(i=>i>=0));}
  }
  // Wind devices pulse during the enemy turn, one device at a time.
  function beginWindTurn(){
    const devices=[];
    for(const w of state.winds||[]){if(--w.remaining<=0){w.remaining=w.interval??2;devices.push(w);}}
    if(devices.length)queueEffect({type:'wind',side:'enemy',devices,index:0,elapsed:0,targets:null,age:0});
  }
  function moveByWind(unit,dx,dy){
    const length=Math.hypot(dx,dy);if(length<.00001)return false;
    const from={x:unit.x,y:unit.y},to={x:clamp(unit.x+dx,FIELD.left+unit.r,FIELD.right-unit.r),y:clamp(unit.y+dy,FIELD.top+unit.r,FIELD.bottom-unit.r)};
    let fraction=1,blocked=to.x!==unit.x+dx||to.y!==unit.y+dy;
    for(const e of state.enemies){
      if(!e.alive||e.transparent)continue;const radius=enemyCollisionRadius(e)+unit.r;
      if(distance(from,e)<radius&&distance(to,e)>distance(from,e))continue; // Existing area-spawn overlap may be exited.
      const hit=segmentCircleHit(from,to,e,radius);
      if(hit!==null&&hit<=fraction){fraction=Math.max(0,hit-.01/length);blocked=true;}
    }
    if(!hasAbility(unit,'ab'))for(const b of state.waves[state.wave].gimmicks?.blocks||[]){
      if(overlapsBlock(unit,b))continue;
      const hit=rayBlock(from.x,from.y,to.x-from.x,to.y-from.y,b,unit.r);
      if(hit&&hit.t<=fraction){fraction=Math.max(0,hit.t-.01/length);blocked=true;}
    }
    for(const b of activeVanishBoxes()){ // バニッシュボックス（このファイル末尾）
      if(overlapsBlock(unit,b))continue;
      const hit=rayBlock(from.x,from.y,to.x-from.x,to.y-from.y,b,unit.r);
      if(hit&&hit.t<=fraction){fraction=Math.max(0,hit.t-.01/length);blocked=true;}
    }
    unit.x=from.x+(to.x-from.x)*fraction;unit.y=from.y+(to.y-from.y)*fraction;
    unit.vx=0;unit.vy=0;
    applyDamageWalls(unit);
    applyHeartPanels(unit);
    applyHeartFruits(unit);
    return blocked;
  }
  function updateWind(effect,dt){
    const w=effect.devices[effect.index];if(!w)return false;
    if(!effect.targets){
      w.active=true;effect.elapsed=0;
      effect.targets=state.units.filter(u=>distance(u,w)<=w.radius).map(u=>{
        if(hasAbility(u,'santiWind')){u.superWind=true;ring(u.x,u.y,'#65e8ce',65,.5);floatingText(u.x,u.y-58,'SPEED ×1.5','#36ab89',13);}if(hasAbility(u,'antiWind')){floatingText(u.x,u.y-42,'ANTI WIND','#438f99',11);return null;}
        const dx=u.x-w.x,dy=u.y-w.y,d=Math.hypot(dx,dy),sign=w.mode==='pull'?-1:1;
        return {u,dx:(d>.001?dx/d:0)*sign,dy:(d>.001?dy/d:1)*sign,limit:w.mode==='pull'?Math.min(w.force??145,Math.max(0,d-30)):w.force??145,moved:0,stopped:false};
      }).filter(Boolean);
      ring(w.x,w.y,w.mode==='pull'?'#589bad':'#8a8ac6',w.radius,.75);
    }
    const duration=.75;effect.elapsed+=dt;
    for(const t of effect.targets){
      if(t.stopped)continue;let step=Math.min(t.limit-t.moved,t.limit*dt/duration);
      while(step>.00001){const d=Math.min(4,step);t.stopped=moveByWind(t.u,t.dx*d,t.dy*d);t.moved+=d;step-=d;if(t.stopped||state.phase==='gameover')break;}
      if(state.phase==='gameover'){w.active=false;return false;}
    }
    if(effect.elapsed>=duration){w.active=false;effect.targets=null;effect.index++;return effect.index<effect.devices.length;}
    return true;
  }
  function scatterPickups(kind,count,wall=false){
    for(let i=0;i<count&&state.pickups.length<(wall?48:32);i++)for(let attempt=0;attempt<40;attempt++){
      const p={x:65+Math.random()*490,y:85+Math.random()*540,kind};
      if(wall){const edge=Math.floor(Math.random()*4);if(edge<2){p.x=edge===0?58:562;p.y=75+Math.random()*580;}else{p.y=edge===2?60:680;p.x=75+Math.random()*470;}}
      if(state.stage.id==='2-EX'&&kind==='mine'&&(state.enemies.some(e=>e.alive&&distance(e,p)<e.r*(e.shape==='square'?Math.SQRT2:1)+28)||(state.waves[state.wave].gimmicks?.warps||[]).some(w=>[w.a,w.b].some(q=>distance(p,q)<(w.r||22)+28))))continue;
      if(state.enemies.some(e=>e.alive&&distance(e,p)<e.r+28)||state.pickups.some(q=>distance(p,q)<36)||activeVanishBoxes().some(b=>overlapsBlock({...p,r:16},b))||state.units.some(u=>distance(u,p)<u.r+25))continue;
      state.pickups.push(p);ring(p.x,p.y,kind==='mine'?'#e56565':'#d3a128',35,.4);break;
    }
  }
  function consumePhoton(unit){
    if(!(unit.photons>0))return 1;
    const multiplier=currentPhotonMultiplier();if(!ultimatePhotonKeep(unit))unit.photons--;floatingText(unit.x,unit.y-48,'PHOTON ×'+multiplier,'#b88a16',14);return multiplier;
  }
  // ブロック／コンテナの衝突：狙い線（rayBlock）と同じ「半径ぶん膨らませた四角形」で判定し、法線は常に面に垂直（角でも斜めに飛ばない）。
  // 侵入した面は、各軸で「面を越えてからの経過時間」が短い方（＝直前に越えた面）で決める。
  function boxNormal(unit,b){
    const r=unit.r,l=unit.x-(b.x-r),rt=(b.x+b.w+r)-unit.x,tp=unit.y-(b.y-r),bt=(b.y+b.h+r)-unit.y;
    if(l<=0||rt<=0||tp<=0||bt<=0)return null;
    const px=Math.min(l,rt),sx=l<rt?-1:1,py=Math.min(tp,bt),sy=tp<bt?-1:1;
    const ex=Math.abs(unit.vx)>1e-6?px/Math.abs(unit.vx):Infinity,ey=Math.abs(unit.vy)>1e-6?py/Math.abs(unit.vy):Infinity;
    const useX=ex===ey?px<=py:ex<ey;
    return useX?{nx:sx,ny:0,push:px+.05}:{nx:0,ny:sy,push:py+.05};
  }
  function overlapsBlock(u,b){return Math.hypot(u.x-clamp(u.x,b.x,b.x+b.w),u.y-clamp(u.y,b.y,b.y+b.h))<u.r;}
  function applyBlocks(unit,launched=false){
    if(hasAbility(unit,'ab')&&!launched)return;
    const blocks=state.waves[state.wave].gimmicks?.blocks||[];
    for(let i=0;i<blocks.length;i++){
      const b=blocks[i];if(unit.blockGrace?.has(i)){if(!overlapsBlock(unit,b))unit.blockGrace.delete(i);else continue;}
      const hit=boxNormal(unit,b);if(!hit)continue;const {nx,ny,push}=hit;
      unit.x+=nx*push;unit.y+=ny*push;const dot=unit.vx*nx+unit.vy*ny;if(dot<0){unit.vx-=2*dot*nx;unit.vy-=2*dot*ny;burst(unit.x,unit.y,'#8c9dab',3,45);unit.enemyContacts?.clear();} // ループヒット：ブロックで跳ね返ったら、重なっている敵にもう一度当たる
    }
  }
  function rayBlock(x,y,vx,vy,b,r){
    const loX=b.x-r,hiX=b.x+b.w+r,loY=b.y-r,hiY=b.y+b.h+r;
    if(x>=loX&&x<=hiX&&y>=loY&&y<=hiY)return null;
    let near=-Infinity,far=Infinity,nx=0,ny=0;
    for(const [p,v,lo,hi,ax,ay] of [[x,vx,loX,hiX,1,0],[y,vy,loY,hiY,0,1]]){
      if(Math.abs(v)<1e-9){if(p<lo||p>hi)return null;continue;}
      const a=(lo-p)/v,c=(hi-p)/v,t=Math.min(a,c);if(t>near){near=t;nx=ax*(v>0?-1:1);ny=ay*(v>0?-1:1);}far=Math.min(far,Math.max(a,c));if(near>far)return null;
    }
    return near>=0&&far>=near?{t:near,nx,ny}:null;
  }
  // A panel heals once on entry; leaving it rearms that panel for this ally.
  // キャラ側のパネル系（撃種変化・透明・剣・加速・回復・パワースイッチ）の当たり判定：キャラの中心付近の小さな円だけがパネル（四角）に触れたとき反応する。
  // ブロック・壁・敵・フォトンコンテナとの当たり判定は従来どおりキャラ全体の大きさ。
  const PANEL_TOUCH_RATIO=.35;
  const panelTouch=(unit,p)=>Math.hypot(Math.max(0,Math.abs(unit.x-p.x)-p.r),Math.max(0,Math.abs(unit.y-p.y)-p.r))<=unit.r*PANEL_TOUCH_RATIO;
  // パネルを踏めるキャラ：手番キャラと、ランチャーパネルから発射中のキャラ（このファイル末尾のランチャーパネルの処理）。
  const isPanelStepper=unit=>unit===state.units[state.activeUnit]||!!unit.launching;
  // 1ショット1回のパネルの使用済みキー。発射中のキャラは手番キャラとは別に数える（描画の使用済み表示は手番キャラの分だけ）。
  // ただし加速パネル・撃種加速パネル・撃種変化パネルは v22 から共通キー（パネル番号）：発射中のキャラが踏んでも使用済みになり、手番キャラも含めそのショットではもう反応しない。
  const panelUseKey=(unit,i)=>unit.launching?'L'+unit.id+':'+i:i;
  function applyHeartPanels(unit){
    if(state.phase==='gameover'||state.phase==='victory')return;
    if(!unit.heartContacts)unit.heartContacts=new Set();
    for(const p of state.heartPanels||[]){
      const inside=panelTouch(unit,p);
      if(!inside){unit.heartContacts.delete(p.id);continue;}
      if(unit.heartContacts.has(p.id))continue;
      unit.heartContacts.add(p.id);const healed=Math.min(500,state.maxHp-state.hp);state.hp+=healed;
      if(healed>0){floatingText(p.x,p.y-35,'HP +'+healed,'#cf628e',15);ring(p.x,p.y,'#e68cad',65,.4);}
    }
  }
  // ---------------------------------------------------------------------------
  // HEART FRUIT — 自ターン終了時に上下左右いずれかの壁沿いへ出現。取らないと毎ターン lv.1→2→3 に成長。
  // ---------------------------------------------------------------------------
  function heartFruitChance(){
    const ratio=state.maxHp>0?state.hp/state.maxHp:1;
    for(const [limit,chance] of HEART_FRUIT.lowHpChances)if(ratio<=limit)return chance+ultimateHeartBonus();
    return HEART_FRUIT.spawnChance+ultimateHeartBonus();
  }
  // 壁に接する位置（side と壁沿いの座標 along から中心を求める。成長で半径が変わっても壁に接したまま）
  function heartFruitPlace(f){
    const r=HEART_FRUIT.radius[f.level-1];f.r=r;
    if(f.side==='left'){f.x=FIELD.left+r;f.y=f.along;}
    else if(f.side==='right'){f.x=FIELD.right-r;f.y=f.along;}
    else if(f.side==='top'){f.x=f.along;f.y=FIELD.top+r;}
    else{f.x=f.along;f.y=FIELD.bottom-r;}
  }
  function spawnHeartFruit(){
    if(heartFruitDisabled())return null;
    const fruits=state.heartFruits;
    if(fruits.length>=HEART_FRUIT.maxCount)return null;
    const m=HEART_FRUIT.wallMargin,sides=['top','bottom','left','right'];
    for(let attempt=0;attempt<20;attempt++){
      const side=sides[Math.floor(Math.random()*sides.length)],horizontal=side==='top'||side==='bottom';
      const lo=(horizontal?FIELD.left:FIELD.top)+m,hi=(horizontal?FIELD.right:FIELD.bottom)-m;
      const f={id:++state.heartFruitSeq,level:1,side,along:lo+Math.random()*(hi-lo)};
      heartFruitPlace(f);
      // 他のハートフルーツ・味方と重ならない位置だけ採用
      if(fruits.some(o=>distance(o,f)<o.r+f.r+16))continue;
      if(state.units.some(u=>distance(u,f)<u.r+f.r+6))continue;
      fruits.push(f);
      ring(f.x,f.y,'#ef8fb0',55,.6);burst(f.x,f.y,'#f2a3bf',8,90);
      floatingText(f.x+(f.side==='left'?34:f.side==='right'?-34:0),f.y+(f.side==='top'?36:f.side==='bottom'?-36:-30),'HEART FRUIT','#cf628e',12);
      return f;
    }
    return null;
  }
  function growHeartFruits(){
    for(const f of state.heartFruits){
      if(f.level>=HEART_FRUIT.heal.length)continue;
      f.level++;heartFruitPlace(f);
      ring(f.x,f.y,f.level>=3?'#e6b422':'#ef8fb0',60,.55);burst(f.x,f.y,f.level>=3?'#f0cf5c':'#f2a3bf',8,100);
      floatingText(f.x+(f.side==='left'?30:f.side==='right'?-30:0),f.y+(f.side==='top'?32:f.side==='bottom'?-32:-28),'Lv.'+f.level,'#cf628e',13);
    }
  }
  // 自ターン終了時：既存のハートフルーツを成長させてから、生成を抽選する（今回生成した実は成長しない）。
  function endOfTurnHeartFruits(){
    if(heartFruitDisabled())return;
    if(!state.heartFruits)state.heartFruits=[];
    const roll=Math.random(); // 抽選は成長演出より先に引く（演出の乱数に左右されない）
    growHeartFruits();
    if(state.heartFruits.length<HEART_FRUIT.maxCount&&roll<heartFruitChance())spawnHeartFruit();
  }
  function applyHeartFruits(unit){
    applyStageItems(unit); // ステージアイテム（加速ブーツ・剣・短縮時計）もハートフルーツと同じタイミングで取る（v26）
    if(state.phase==='gameover'||state.phase==='victory'||!state.heartFruits?.length)return;
    for(const f of state.heartFruits.slice()){
      if(distance(unit,f)>unit.r+f.r)continue;
      state.heartFruits.splice(state.heartFruits.indexOf(f),1);
      const healed=Math.min(HEART_FRUIT.heal[f.level-1],Math.max(0,state.maxHp-state.hp));state.hp+=healed;
      floatingText(f.x+(f.side==='left'?34:f.side==='right'?-34:0),f.y+(f.side==='top'?40:f.side==='bottom'?-40:-34),healed>0?'HP +'+fmt(healed):'HP MAX','#cf628e',17);
      ring(f.x,f.y,'#ef8fb0',80,.5);burst(f.x,f.y,f.level>=3?'#f0cf5c':'#f2a3bf',14,150);
      tone(660,.12,'sine',.035,0,880);tone(880,.16,'sine',.03,.08,1100);
    }
  }
  // ---------------------------------------------------------------------------
  // STAGE ITEMS（v26）— 加速ブーツ・剣・短縮時計。自ターン終了時に種類ごとに独立して抽選（各15%）し、壁沿いへ出現。
  // ハートフルーツ・他のアイテムと確率を取り合わない。チームHPで確率は変わらない。同じ種類は同時に1個まで。取るまで残る（エリアが変わると消える）。
  // 設定は data.js の STAGE_ITEMS。
  // ---------------------------------------------------------------------------
  const STAGE_ITEM_KINDS=['boots','sword','clock'];
  const stageItemTextPos=f=>({x:f.x+(f.side==='left'?34:f.side==='right'?-34:0),y:f.y+(f.side==='top'?40:f.side==='bottom'?-40:-34)});
  function stageItemAt(kind,side,along){
    const r=STAGE_ITEMS.radius;
    return {id:++state.stageItemSeq,kind,side,r,x:side==='left'?FIELD.left+r:side==='right'?FIELD.right-r:along,y:side==='top'?FIELD.top+r:side==='bottom'?FIELD.bottom-r:along};
  }
  function placeStageItem(f){
    const def=STAGE_ITEMS[f.kind];state.stageItems.push(f);
    ring(f.x,f.y,def.color,55,.6);burst(f.x,f.y,def.color,8,90);
    const t=stageItemTextPos(f);floatingText(t.x,t.y,def.label,def.color,12);
    return f;
  }
  function spawnStageItem(kind){
    state.stageItems??=[];
    const m=STAGE_ITEMS.wallMargin,sides=['top','bottom','left','right'];
    for(let attempt=0;attempt<20;attempt++){
      const side=sides[Math.floor(Math.random()*sides.length)],horizontal=side==='top'||side==='bottom';
      const lo=(horizontal?FIELD.left:FIELD.top)+m,hi=(horizontal?FIELD.right:FIELD.bottom)-m;
      const f=stageItemAt(kind,side,lo+Math.random()*(hi-lo));
      // ハートフルーツ・他のアイテム・味方と重ならない位置だけ採用
      if([...(state.heartFruits||[]),...state.stageItems].some(o=>distance(o,f)<o.r+f.r+16))continue;
      if(state.units.some(u=>distance(u,f)<u.r+f.r+6))continue;
      return placeStageItem(f);
    }
    return null;
  }
  // 指定した壁の位置にアイテムを置く（v26d：エボニー＆アイボリーのショットスキル）。種類は場に無いものから選び、全部あればランダム。
  function spawnStageItemOnWall(side,along){
    state.stageItems??=[];
    const m=STAGE_ITEMS.wallMargin,horizontal=side==='top'||side==='bottom';
    along=clamp(along,(horizontal?FIELD.left:FIELD.top)+m,(horizontal?FIELD.right:FIELD.bottom)-m);
    const missing=STAGE_ITEM_KINDS.filter(k=>!state.stageItems.some(f=>f.kind===k)),pool=missing.length?missing:STAGE_ITEM_KINDS;
    return placeStageItem(stageItemAt(pool[Math.floor(Math.random()*pool.length)],side,along));
  }
  function endOfTurnStageItems(){
    state.stageItems??=[];
    const rolls=STAGE_ITEM_KINDS.map(()=>Math.random()); // 抽選は種類ごとに独立
    STAGE_ITEM_KINDS.forEach((kind,i)=>{if(rolls[i]<STAGE_ITEMS[kind].chance&&!state.stageItems.some(f=>f.kind===kind))spawnStageItem(kind);});
  }
  function applyStageItems(unit){
    if(state.phase==='gameover'||state.phase==='victory'||!state.stageItems?.length)return;
    for(const f of state.stageItems.slice()){
      if(distance(unit,f)>unit.r+f.r)continue;
      state.stageItems.splice(state.stageItems.indexOf(f),1);
      const def=STAGE_ITEMS[f.kind],t=stageItemTextPos(f);
      if(f.kind==='boots'){
        unit.vx*=def.speed;unit.vy*=def.speed;hitStop();unit.boostTime=1.1;
        floatingText(t.x,t.y,'SPEED UP','#249a69',16);
      }else if(f.kind==='sword'){
        unit.itemSword={turn:state.turn}; // そのキャラの次の手番が終わるまで（取り直すと期限を更新。重複しない）
        floatingText(t.x,t.y,'ATK ×'+def.mult,'#bc8130',16);
      }else{
        const before=state.skillCharge;state.skillCharge=clamp(state.skillCharge+def.charge,0,100);
        floatingText(t.x,t.y,'BURST +'+Math.round(state.skillCharge-before)+'%','#2f6bc0',16);
      }
      ring(f.x,f.y,def.color,80,.5);burst(f.x,f.y,def.color,14,150);tone(720,.1,'triangle',.03,0,980);
    }
  }
  // 剣：取ったキャラの直殴り・友情の倍率（battle.js の damageEnemy から呼ばれる）
  const stageItemSwordMultiplier=owner=>owner?.itemSword?STAGE_ITEMS.sword.mult:1;
  // 手番終了時（controls.js）：取ったターンより後の、そのキャラ自身の手番が終わったら剣の効果を消す
  function expireStageItemSword(unit){
    if(unit?.itemSword&&state.turn>unit.itemSword.turn){unit.itemSword=null;floatingText(unit.x,unit.y-50,'SWORD END','#a7742a',12);}
  }
  function activeLineColor(lines){
    return state.waveTurn%2===0 && lines.some(line=>line.color==='gold') ? 'gold' : 'silver';
  }
  function applyDamageLines(unit){
    const lines=state.waves[state.wave].gimmicks?.damageLines;
    if(!lines?.length)return;
    const superLine=hasAbility(unit,'sadl');
    if(!superLine && hasAbility(unit,'adl'))return;
    const color=activeLineColor(lines);
    unit.lineContacts??=new Set();
    for(const line of lines){
      const touching=line.color===color && segmentDistance(unit,line.a,line.b)<=unit.r+3;
      if(!touching){unit.lineContacts.delete(line);continue;}
      if(unit.lineContacts.has(line))continue;
      unit.lineContacts.add(line);
      if(superLine){
        if((unit.lineStacks||0)<6){
          unit.lineStacks=(unit.lineStacks||0)+1;
          floatingText(unit.x,unit.y-45,'ATK +'+50*unit.lineStacks,'#db587c',14);
        }
        continue;
      }
      damageTeam(line.damage??1000,unit.x,unit.y,unit,{gimmick:true});
      if(state.phase==='gameover')return;
    }
  }
  function applyGimmicks(unit,dt){
    applyDamageLines(unit);
    if(state.phase==='gameover')return;
    applyHeartPanels(unit);
    applyHeartFruits(unit);
    applySwordPanels(unit);
    applyTypePanels(unit);
    applyTransPanels(unit);
    applyPowerSwitches(unit);
    applySlowFloors(unit);
    unit.boostTime=Math.max(0,(unit.boostTime||0)-dt);
    if(state.enemies.some(e=>e.alive&&!e.transparent&&e.gravity&&distance(unit,e)<e.gravity+unit.r))superOnce(unit,'sagb',()=>superAccelerate(unit));
    const gravityNear=!hasAbility(unit,'agb')&&state.enemies.some(e=>e.alive&&!e.transparent&&e.gravity&&distance(unit,e)<e.gravity+unit.r);
    const inGravity=gravityNear&&!ultimateIgnoreSlow(unit,!unit.gravityIgnored); // ルシファーのショットスキル（v33）：重力バリアの減速を受けない（表示は入った時だけ）
    unit.gravityIgnored=gravityNear&&!inGravity;
    if(inGravity){const drag=unit.inGravity?Math.exp(-2.8*dt):.48;unit.vx*=drag;unit.vy*=drag;if(!unit.inGravity)floatingText(unit.x,unit.y-40,'GRAVITY','#6574be',12);}
    unit.inGravity=inGravity;
    for(const p of state.pickups||[]){
      if(p.taken||distance(unit,p)>unit.r+12)continue;
      if(p.kind==='photon'&&unit.photons>=4)continue;
      p.taken=true;
      if(p.kind==='mine')ultimateMineTouch(unit); // ノストラダムスのサポート（v33）：地雷に触れると1度だけ加速
      if(p.kind==='mine'&&hasAbility(unit,'ms')){if(hasAbility(unit,'sms')){queueEffect({type:'mineFlash',x:p.x,y:p.y,age:0,life:.55,radius:150});ring(p.x,p.y,'#ffb94f',150,.5);burst(p.x,p.y,'#ffb94f',24,190);for(const enemy of state.enemies)if(standing(enemy)&&distance(p,enemy)<=150+enemy.r)damageEnemy(enemy,effectiveAttack(unit),true,{owner:unit,hit:{x:p.x,y:p.y,radius:150}});}ring(p.x,p.y,'#6ba6a0',35,.25);floatingText(p.x,p.y-25,'MINE CLEAR','#5a8f89',11);}
      else if(p.kind==='photon'){unit.photons=Math.min(4,(unit.photons||0)+1);ring(p.x,p.y,'#d3a128',45,.3);floatingText(p.x,p.y-25,'PHOTON '+unit.photons+'/4','#b88a16',12);}
      else {ring(p.x,p.y,'#e56565',85,.4);burst(p.x,p.y,'#e56565',20,180);damageTeam(p.damage??1000,unit.x,unit.y,unit,{gimmick:true});if(state.phase==='gameover')break;}
    }
    state.pickups=(state.pickups||[]).filter(p=>!p.taken);
    if(state.phase==='gameover')return;
    const g=state.waves[state.wave].gimmicks||{};
    unit.warpCooldown=Math.max(0,(unit.warpCooldown||0)-dt);
    if(!state.boostPanelsUsed)state.boostPanelsUsed=new Set();
    touchTypeBoosts(unit);touchLaunchers(unit);
    (g.boosts||[]).forEach((p,i)=>{if(panelTouch(unit,p)&&!state.boostPanelsUsed.has(i)){
      state.boostPanelsUsed.add(i);const speed=Math.hypot(unit.vx,unit.vy)||1;const boosted=speed*2;unit.vx*=2;unit.vy*=2;hitStop();unit.boostTime=1.1;ring(p.x,p.y,'#35bf86',100,.5);burst(p.x,p.y,'#35bf86',18,240);floatingText(p.x,p.y-35,'BOOST '+Math.round(boosted),'#249a69',16);
    }});
    for(const pair of g.warps||[])if([pair.a,pair.b].some(p=>distance(unit,p)<=pair.r))superOnce(unit,'saw',()=>{const heal=Math.min(1500,state.maxHp-state.hp);state.hp+=heal;ring(unit.x,unit.y,'#45d99b',70,.5);floatingText(unit.x,unit.y-40,'HEAL +'+heal,'#35b981',14);});
    if(unit.warpCooldown>0||hasAbility(unit,'aw'))return;
    for(const pair of g.warps||[]){
      for(const [entry,exit] of [[pair.a,pair.b],[pair.b,pair.a]]){
        if(distance(unit,entry)>pair.r)continue;
        const speed=Math.hypot(unit.vx,unit.vy)||1;
        unit.x=clamp(exit.x+unit.vx/speed*(pair.r+unit.r+4),FIELD.left+unit.r,FIELD.right-unit.r);
        unit.y=clamp(exit.y+unit.vy/speed*(pair.r+unit.r+4),FIELD.top+unit.r,FIELD.bottom-unit.r);
        unit.warpCooldown=.4;if(unit.launching)unit.launchTrail=[];else state.trail=[];ring(entry.x,entry.y,'#9a75de',65,.4);ring(exit.x,exit.y,'#9a75de',65,.4);
        // 反射は事前に押し出さず、直後の敵衝突処理で押し出し・反射・ダメージを処理する。
        for(let k=0;isPiercing(unit)&&k<4;k++){let moved=false;
          for(const e of state.enemies){if(!standing(e)||e.transparent)continue;const info=contactEnemy(unit,e);if(info){unit.x+=info.nx*info.push;unit.y+=info.ny*info.push;moved=true;}}
          unit.x=clamp(unit.x,FIELD.left+unit.r,FIELD.right-unit.r);unit.y=clamp(unit.y,FIELD.top+unit.r,FIELD.bottom-unit.r);
          if(!moved)break;}
        unit.spawnOverlaps=new Set(state.enemies.filter(e=>standing(e)&&!e.transparent&&enemyOverlaps(unit,e)).map(e=>e.id));return;
      }
    }
  }
  function applySwordPanels(unit){
    if(state.phase!=='moving'||!isPanelStepper(unit))return;
    state.swordPanelsUsed??=new Set();
    (state.waves[state.wave].gimmicks?.swords||[]).forEach((p,i)=>{
      if(state.swordPanelsUsed.has(panelUseKey(unit,i))||!panelTouch(unit,p))return;
      state.swordPanelsUsed.add(panelUseKey(unit,i));state.swordBonus=(state.swordBonus||0)+1;
      floatingText(p.x,p.y-34,'ATK ×'+(1+state.swordBonus),'#bc8130',16);ring(p.x,p.y,'#e3ad50',65,.4);
    });
  }
  // 撃種変化パネル：踏むと反射⇔貫通が入れ替わる。1ショットにつき各パネル1回まで（剣パネルと同じ）。次の手番開始時に元へ戻る。
  function applyTypePanels(unit){
    if(state.phase!=='moving'||!isPanelStepper(unit))return;
    state.typePanelsUsed??=new Set();
    (state.waves[state.wave].gimmicks?.typePanels||[]).forEach((p,i)=>{
      if(state.typePanelsUsed.has(i)||!panelTouch(unit,p))return;
      state.typePanelsUsed.add(i);
      unit.shotType=isPiercing(unit)?'reflect':'pierce';
      floatingText(p.x,p.y-36,'撃種変化 → '+(unit.shotType==='pierce'?'貫通':'反射'),'#3f5fae',15);ring(p.x,p.y,'#6f8fd0',70,.45);burst(p.x,p.y,'#e8985a',14,200);tone(620,.06,'sine',.02);
    });
  }
  // 透明パネル：踏むと全ての敵の透明／不透明が入れ替わる。各パネル1ショット1回（次の手番開始で使用済み表示を戻す）。透明状態そのものは持ち越す。
  function applyTransPanels(unit){
    if(state.phase!=='moving'||!isPanelStepper(unit))return;
    state.transPanelsUsed??=new Set();
    (state.waves[state.wave].gimmicks?.transPanels||[]).forEach((p,i)=>{
      if(state.transPanelsUsed.has(panelUseKey(unit,i))||!panelTouch(unit,p))return;
      state.transPanelsUsed.add(panelUseKey(unit,i));flipTransparency(p);
    });
  }
  // フォトンコンテナ：正方形の当たり判定を持つ固い箱。反射するたびにフォトンを1つ獲得（各キャラ最大4個）。
  // 獲得できる回数は箱の数字まで。フォトンが満タンの接触は回数を消費せず、回数は次の手番開始時（ターン終了時）に元へ戻る。
  const containerRect=c=>({x:c.x-c.r,y:c.y-c.r,w:c.r*2,h:c.r*2});
  function applyContainers(unit){
    const cs=state.areaContainers||[];if(!cs.length)return;
    state.containerLeft??=cs.map(c=>c.n);
    for(let i=0;i<cs.length;i++){
      const c=cs[i],b=containerRect(c);
      if(unit.containerGrace?.has(i)){if(!overlapsBlock(unit,b))unit.containerGrace.delete(i);else continue;}
      const hit=boxNormal(unit,b);if(!hit)continue;const {nx,ny,push}=hit;
      unit.x+=nx*push;unit.y+=ny*push;
      const dot=unit.vx*nx+unit.vy*ny;if(dot>=0)continue;
      if(c.wallCount)stopWallCount(unit,c.index); // ウォールカウントコンテナ：触れるとこのターンのカウントが止まる（このファイル末尾）
      if(c.spark)sparkContainerHit(unit,i,c); // スパークコンテナ：コンテナの中心で爆発（このファイル末尾）
      if(c.cannon){
        const speed=Math.hypot(unit.vx,unit.vy);
        queueEffect({type:'cannonOrb',side:'ally',color:unit.color,ownerId:unit.id,x:c.x,y:c.y,vx:unit.vx/speed*280,vy:unit.vy/speed*280,
          damage:effectiveAttack(unit)*(state.waves[state.wave].cannonMultiplier??state.stage.cannonMultiplier??2),age:0});
      }
      unit.vx-=2*dot*nx;unit.vy-=2*dot*ny;burst(unit.x,unit.y,'#e8c14a',3,45);
      if(!c.cannon&&(state.containerLeft[i]||0)>0&&(unit.photons||0)<4){
        unit.photons=(unit.photons||0)+1;state.containerLeft[i]--;
        floatingText(c.x,c.y-c.r-14,'PHOTON '+unit.photons+'/4','#b88a16',13);ring(c.x,c.y,'#d3a128',c.r+30,.35);tone(880,.05,'sine',.02,0,1180);
      }
    }
  }
  // ---------------------------------------------------------------------------
  // 結界（BARRIER）：ステージ上の四角い枠。外殻に当たり判定があり、触れると壁と同じく反射する。
  //   ・枠の外にいる味方は枠の中へ入れず、枠の中にいる味方は閉じ込められて内側の面で反射する。
  //   ・規定の回数（枠の数字）だけ触れると破壊され、そのショットのあいだは自由に通れる。
  //   ・結界と触れた回数は毎ターン（次の手番開始時）にリセットされ、元の姿へ戻る。
  //   ・友情の弾・爆風や敵の攻撃は結界を通過する。アンチブロックでも結界は通過できない。
  //   ・ショット開始時に外殻と重なっている味方は、完全に外へ出る（または中へ入る）まで外殻との衝突を保留する。
  // ---------------------------------------------------------------------------
  const BARRIER_COLOR='#2de0cf';
  function setupBarriers(g){state.barriers=(g.barriers||[]).map((b,i)=>({...b,id:i,left:b.n,broken:false,flash:0}));}
  function resetBarriers(){
    for(const b of state.barriers||[]){
      if(b.broken){ring(b.x+b.w/2,b.y+b.h/2,BARRIER_COLOR,Math.min(120,Math.max(b.w,b.h)/2+20),.5);}
      b.left=b.n;b.broken=false;b.flash=0;
    }
  }
  // 味方と結界の位置関係：'in'=完全に内側、'out'=完全に外側、'edge'=外殻をまたいでいる
  function barrierRelation(u,b){
    const r=u.r;
    if(u.x-r>b.x&&u.x+r<b.x+b.w&&u.y-r>b.y&&u.y+r<b.y+b.h)return 'in';
    return overlapsBlock(u,b)?'edge':'out';
  }
  function barrierTouch(b,unit){
    b.left--;b.flash=.22;
    ring(unit.x,unit.y,BARRIER_COLOR,46,.3);burst(unit.x,unit.y,'#5ff0dc',6,90);tone(520,.06,'sine',.02,0,700);
    if(b.left<=0){
      b.broken=true;const cx=b.x+b.w/2,cy=b.y+b.h/2;
      ring(cx,cy,BARRIER_COLOR,Math.min(160,Math.max(b.w,b.h)/2+30),.6);burst(cx,cy,'#7ff5e4',26,230);
      floatingText(cx,Math.max(FIELD.top+16,b.y+14),'BARRIER BREAK','#16a595',14);tone(330,.18,'triangle',.035,0,120);
      state.shake=Math.max(state.shake,3);
    }
  }
  function applyBarriers(unit){
    const list=state.barriers;if(!list?.length)return;
    if(!unit.barrierMode)unit.barrierMode=list.map(b=>barrierRelation(unit,b));
    for(let i=0;i<list.length;i++){
      const b=list[i];if(b.broken)continue;
      let mode=unit.barrierMode[i];
      if(mode==='edge'){const rel=barrierRelation(unit,b);if(rel==='edge')continue;unit.barrierMode[i]=mode=rel;}
      if(mode==='out'){
        const hit=boxNormal(unit,b);if(!hit)continue;
        unit.x+=hit.nx*hit.push;unit.y+=hit.ny*hit.push;
        const dot=unit.vx*hit.nx+unit.vy*hit.ny;if(dot>=0)continue;
        unit.vx-=2*dot*hit.nx;unit.vy-=2*dot*hit.ny;barrierTouch(b,unit);
      }else{
        const lo={x:b.x+unit.r,y:b.y+unit.r},hi={x:b.x+b.w-unit.r,y:b.y+b.h-unit.r};let touched=false;
        if(unit.x<lo.x){unit.x=lo.x;unit.vx=Math.abs(unit.vx);touched=true;}
        if(unit.x>hi.x){unit.x=hi.x;unit.vx=-Math.abs(unit.vx);touched=true;}
        if(unit.y<lo.y){unit.y=lo.y;unit.vy=Math.abs(unit.vy);touched=true;}
        if(unit.y>hi.y){unit.y=hi.y;unit.vy=-Math.abs(unit.vy);touched=true;}
        if(touched)barrierTouch(b,unit);
      }
    }
  }
  // ---------------------------------------------------------------------------
  // レーザージェネレーター（LASER GENERATOR）
  //   ・ステージの laserMultipliers または共通設定がある場合に有効（共通設定は指定ステージを除く）。上下左右の各辺で、手番キャラが最初に触れた壁に設置（辺ごとに1基）。
  //   ・手番キャラが停止すると、設置された全基が壁に垂直なレーザーを3回一斉に発射する。設置数がレベル（1〜4）。
  //   ・威力＝手番キャラの攻撃力×攻撃力アップ×ウォールブースト×ステージ倍率（レベル別）。キラー等の敵別倍率は命中時に適用し、フォトンは適用しない。
  //   ・設置は毎ショット。発射後（または次の手番開始時）に消える。
  // ---------------------------------------------------------------------------
  const laserStage=()=>!!(state.waves[state.wave].laserMultipliers??state.stage.laserMultipliers??commonLaserGeneratorActive());
  function laserMultipliers(){return state.waves[state.wave].laserMultipliers||state.stage.laserMultipliers||LASER_GENERATOR.defaultMultipliers;}
  function laserLevelInfo(level){const m=laserMultipliers(),i=Math.max(1,Math.min(4,level))-1;return {mult:m[Math.min(i,m.length-1)]??1,thickness:LASER_GENERATOR.thickness[i]};}
  function laserBeam(g){
    return {from:{x:g.x,y:g.y},to:{x:g.side==='left'?FIELD.right:g.side==='right'?FIELD.left:g.x,y:g.side==='top'?FIELD.bottom:g.side==='bottom'?FIELD.top:g.y}};
  }
  function placeLaserGen(side,unit){
    if(!laserStage()||state.laserGens.some(g=>g.side===side))return;
    const horizontal=side==='top'||side==='bottom';
    const along=horizontal?clamp(unit.x,FIELD.left+14,FIELD.right-14):clamp(unit.y,FIELD.top+14,FIELD.bottom-14);
    const g={side,x:side==='left'?FIELD.left:side==='right'?FIELD.right:along,y:side==='top'?FIELD.top:side==='bottom'?FIELD.bottom:along,color:unit.color};
    state.laserGens.push(g);
    const lv=state.laserGens.length,info=laserLevelInfo(lv);
    ring(g.x,g.y,'#f08a3c',62,.5);burst(g.x,g.y,'#f6b36a',10,140);
    floatingText(g.x+(side==='left'?64:side==='right'?-64:0),g.y+(side==='top'?40:side==='bottom'?-40:-4),'LASER GEN Lv.'+lv+' ×'+info.mult,'#d6702a',13);
    tone(420+lv*110,.1,'square',.022,0,720+lv*110);
  }
  function fireLaserGens(){
    const gens=state.laserGens||[];if(!gens.length)return;
    state.laserGens=[];
    if(!state.enemies.some(e=>e.alive))return;
    const unit=state.units[state.activeUnit],level=gens.length,info=laserLevelInfo(level);
    queueEffect({type:'laserGen',side:'ally',ownerId:unit.id,gens:gens.map(g=>({...g})),level,mult:info.mult,thickness:info.thickness,
      damage:Math.round(effectiveAttack(unit)*(state.atkUp||1)*info.mult*LASER_GENERATOR.damagePerPower),color:unit.color,fired:0,wait:LASER_GENERATOR.chargeDelay,interval:LASER_GENERATOR.interval,flash:0});
    floatingText(310,FIELD.top+64,'LASER Lv.'+level+' ×'+info.mult+' ×'+LASER_GENERATOR.volleys,'#d6702a',17);
    tone(300,.35,'sawtooth',.03,0,900);
  }
  function applyPowerSwitches(unit){
    const switches=state.powerSwitches||[];if(!switches.length)return;
    state.powerSwitchContacts??=new Set();
    switches.forEach((p,i)=>{
      const inside=panelTouch(unit,p),key=String(i);
      if(!inside){state.powerSwitchContacts.delete(key);return;}
      if(state.powerSwitchContacts.has(key)||p.locked||state.powerSwitchActive)return;
      state.powerSwitchContacts.add(key);p.state=(p.state+1)%3;
      ring(p.x,p.y,['#8f9aa4','#6ca8c1','#d5a647'][p.state],58,.35);floatingText(p.x,p.y-32,'SWITCH '+p.state,['#77818c','#478ba8','#aa7c2c'][p.state],14);
      if(switches.every(q=>q.state===2)){state.powerSwitchActive=true;for(const q of switches){q.state=2;q.locked=true;}const m=state.waves[state.wave].switchMultiplier??state.stage.switchMultiplier??10;floatingText(310,FIELD.top+45,'POWER SWITCH ×'+m,'#b78327',19);ring(310,330,'#dfb454',260,.75);}
    });
  }
  function resetPowerSwitches(){
    if(state.powerSwitchActive)for(const [i,p] of (state.powerSwitches||[]).entries()){p.state=p.initial??i%3;p.locked=false;}
    state.powerSwitchActive=false;state.powerSwitchContacts=new Set();
  }
  // 減速床（v19・新メインギミック）：黄色の電撃をまとう楕円に近い円。触れると減速する（減速壁より強い）。
  // 一度触れた減速床はそのターン（ショット）の間は効果がなくなり、暗い見た目になる（v19 調整。state.slowFloorUsed：床番号→使ったターン）。
  // アンチ減速床で無効、超アンチ減速床は無効＋1ショット1回加速。アンチ持ちが触れても床の状態はそのまま（使用済みにならない。v22 変更）。
  // ステージデータ：gimmicks.slowFloors:[{x,y,r,retention?}]（retention＝接触後に残る速度の割合。既定 SLOW_FLOOR.retention）
  const SLOW_FLOOR={retention:.1,squash:.84,touch:.55};
  const slowFloorTouch=(unit,p)=>Math.hypot((unit.x-p.x)/(p.r+unit.r*SLOW_FLOOR.touch),(unit.y-p.y)/(p.r*SLOW_FLOOR.squash+unit.r*SLOW_FLOOR.touch))<=1;
  const slowFloorUsed=i=>state.slowFloorUsed?.get(i)===state.turn;
  function applySlowFloors(unit){
    const floors=state.waves[state.wave].gimmicks?.slowFloors;if(!floors?.length)return;
    state.slowFloorContacts??=new Map();
    floors.forEach((p,i)=>{
      const key=unit.id+':'+i;
      if(!slowFloorTouch(unit,p)){state.slowFloorContacts.delete(key);return;}
      if(state.slowFloorContacts.has(key))return;
      state.slowFloorContacts.set(key,state.clock);
      if(slowFloorUsed(i))return; // このターンはもう使われた床
      superOnce(unit,'sasf',()=>superAccelerate(unit));
      if(hasAbility(unit,'asf')){floatingText(unit.x,unit.y-38,'ANTI SLOW','#a68a12',11);return;} // アンチ持ちは床の状態を変えない（v22）
      if(ultimateIgnoreSlow(unit))return; // ルシファーのショットスキル（v33）：アンチ減速床と同じ扱い（床は使われない）
      (state.slowFloorUsed??=new Map()).set(i,state.turn);(state.slowFloorFlashes??=new Map()).set(i,state.clock);
      const rr=bubblyRelax(unit,p.retention??SLOW_FLOOR.retention);unit.vx*=rr;unit.vy*=rr;
      ring(p.x,p.y,'#f3d33a',p.r+26,.4);burst(p.x,p.y,'#ffe35a',10,170);floatingText(unit.x,unit.y-38,'SLOW FLOOR','#b8960c',12);tone(180,.12,'sawtooth',.02,0,90);
    });
  }
  function applySlowWalls(unit){
    state.slowWallContacts??=new Map();
    for(const w of state.waves[state.wave].gimmicks?.slowWalls||[]){
      const vertical=['left','right'].includes(w.side),pos=vertical?unit.y:unit.x;
      const on=w.side==='left'?unit.x<=FIELD.left+unit.r+.01:w.side==='right'?unit.x>=FIELD.right-unit.r-.01:w.side==='top'?unit.y<=FIELD.top+unit.r+.01:unit.y>=FIELD.bottom-unit.r-.01;
      const key=unit.id+':'+w.side;
      if(!on||pos<w.start||pos>w.end){state.slowWallContacts.delete(key);continue;}
      superOnce(unit,'sasw',()=>superAccelerate(unit));
      if(hasAbility(unit,'asw')||state.slowWallContacts.has(key))continue;
      if(ultimateIgnoreSlow(unit)){state.slowWallContacts.set(key,true);continue;} // ルシファーのショットスキル（v33）
      state.slowWallContacts.set(key,true);{const rr=bubblyRelax(unit,w.retention??.35);unit.vx*=rr;unit.vy*=rr;}
      floatingText(unit.x,unit.y-38,'SLOW WALL','#478fcc',12);
    }
  }
  function applyDamageWalls(unit){
    
    const walls=state.waves[state.wave].gimmicks?.walls||[];
    if(!state.hazardContacts)state.hazardContacts={};
    for(const w of walls){
      const vertical=w.side==='left'||w.side==='right',position=vertical?unit.y:unit.x;
      const onWall=w.side==='left'?unit.x<=FIELD.left+unit.r+.01:w.side==='right'?unit.x>=FIELD.right-unit.r-.01:w.side==='top'?unit.y<=FIELD.top+unit.r+.01:unit.y>=FIELD.bottom-unit.r-.01;
      if(onWall&&position>=w.start&&position<=w.end&&state.clock-(state.hazardContacts[unit.id+':'+w.side]??-100)>.18){
        superOnce(unit,'sadw',()=>{unit.superWallAttack=(unit.superWallAttack||0)+200;floatingText(unit.x,unit.y-45,'ATK +200','#ed8b39',14);});
        if(hasAbility(unit,'adw'))continue;
        state.hazardContacts[unit.id+':'+w.side]=state.clock;damageTeam(w.damage,unit.x,unit.y,unit,{gimmick:true});if(state.phase==='gameover')return;
      }
    }
  }
  // 円で近似する場面（風の遮蔽・円との交差判定）用の目安半径。判定の本体は enemyGap / contactEnemy。
  function enemyCollisionRadius(enemy) { return enemy.r * (enemyHitSquare(enemy) ? 1.1 : enemy.shape === 'circle' ? 1 : enemy.sides === 3 ? .85 : enemyIsSquare(enemy) ? .85 : .94); }
  // ---- 敵の当たり判定：見た目どおりの外形（円／四角／多角形／十字など）で判定する ----
  const ENEMY_RECT_WIDTH=.85;
  // 外形の頂点（描画の enemyPath と同じ。揺れは無視）。円は null。
  function enemyOutline(enemy){
    if(enemy.shape==='circle')return null;
    const r=enemy.r;
    if(enemy.shape==='rect')return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[x*r*ENEMY_RECT_WIDTH,y*r]); // 長方形（召喚敵）：縦が半径どおり、横は少し狭い
    if(enemy.shape==='cruciform'){const a=.38;return [[-a,-1],[a,-1],[a,-a],[1,-a],[1,a],[a,a],[a,1],[-a,1],[-a,a],[-1,a],[-1,-a],[-a,-a]].map(([x,y])=>[x*r,y*r]);}
    if(enemy.shape==='starBattery')return Array.from({length:16},(_,i)=>{const ang=-Math.PI/2+i*TAU/16,k=i%2?.58:1;return [Math.cos(ang)*r*k,Math.sin(ang)*r*k];});
    const n=enemy.sides|0;if(n<3)return null;
    const rot=-Math.PI/2+(n===4?Math.PI/4:0);
    return Array.from({length:n},(_,i)=>[Math.cos(rot+i*TAU/n)*r,Math.sin(rot+i*TAU/n)*r]);
  }
  // 貫通制限敵の当たり判定は、見た目（円）のまま四角にする（12/22 ユーザー指定）。四角は円にぴったり外接する正方形（半辺＝半径）。
  // 剣持ち敵も同じ（12/26 ユーザー指定・全ステージ共通。見た目は常に円＝createEnemyRuntime）。
  // 召喚敵も常に四角（12/30 ユーザー指定・全ステージ共通）。正方形で描く召喚敵は描いた四角のまま、それ以外の形は半辺＝半径の正方形。
  const enemyDrawnSquare=e=>e.shape!=='circle'&&e.shape!=='rect'&&e.shape!=='cruciform'&&e.shape!=='starBattery'&&e.sides===4;
  const enemyHitSquare=e=>e.restriction==='pierce'||!!e.sword||!!e.summoner&&!enemyDrawnSquare(e);
  const enemyIsSquare=e=>enemyHitSquare(e)||enemyDrawnSquare(e);
  const enemyWorldPoly=e=>enemyHitSquare(e)?[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>({x:e.x+x*e.r,y:e.y+y*e.r})):enemyOutline(e)?.map(([x,y])=>({x:e.x+x,y:e.y+y}));
  function nearestOnSegment(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return {x:a.x+t*dx,y:a.y+t*dy};}
  function pointInPoly(p,pts){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a.y>p.y)!==(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;}return inside;}
  function segmentsCross(a,b,c,d){const o=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0;}
  // 線分(a,b)と敵の外形との距離。触れていれば0以下。円は「中心との距離−半径」。a===b なら点との距離。
  function enemyGap(enemy,a,b){
    const pts=enemyWorldPoly(enemy);
    if(!pts)return segmentDistance(enemy,a,b)-enemy.r;
    if(pointInPoly(a,pts)||pointInPoly(b,pts))return 0;
    let best=Infinity;
    for(let i=0;i<pts.length;i++){const c=pts[i],d=pts[(i+1)%pts.length];
      if(segmentsCross(a,b,c,d))return 0;
      best=Math.min(best,segmentDistance(a,c,d),segmentDistance(b,c,d),segmentDistance(c,a,b),segmentDistance(d,a,b));}
    return best;
  }
  // 手番キャラ（円）と敵の接触。接触していなければ null。接触なら押し出し法線(nx,ny)と押し出し量(push)。
  //   円＝中心間距離／四角＝ブロックと同じ「半径ぶん膨らませた四角形」（面に垂直に反射）／それ以外の多角形＝外形との最近点。
  function contactEnemy(unit,enemy){
    const pts=enemyWorldPoly(enemy);
    if(!pts){
      const dx=unit.x-enemy.x,dy=unit.y-enemy.y,sep=Math.hypot(dx,dy),min=unit.r+enemy.r;if(sep>=min)return null;
      return {nx:sep>.001?dx/sep:0,ny:sep>.001?dy/sep:1,push:min-sep+.3};
    }
    if(enemyIsSquare(enemy)){const h=enemy.r*(enemyHitSquare(enemy)?1:Math.SQRT1_2);return boxNormal(unit,{x:enemy.x-h,y:enemy.y-h,w:h*2,h:h*2});}
    let best=Infinity,bx=0,by=0;
    for(let i=0;i<pts.length;i++){const q=nearestOnSegment(unit,pts[i],pts[(i+1)%pts.length]),d2=(q.x-unit.x)**2+(q.y-unit.y)**2;if(d2<best){best=d2;bx=q.x;by=q.y;}}
    const d=Math.sqrt(best),inside=pointInPoly(unit,pts);if(!inside&&d>=unit.r)return null;
    if(inside){const L=d||1;return {nx:(bx-unit.x)/L,ny:(by-unit.y)/L,push:d+unit.r+.3};}
    return {nx:(unit.x-bx)/d,ny:(unit.y-by)/d,push:unit.r-d+.3};
  }
  const enemyOverlaps=(unit,enemy)=>contactEnemy(unit,enemy)!==null;


  // ウォールブースト：そのショットで触れた壁の面数（1〜4）に応じて直殴りのパワーが上がる。友情コンボには乗らない。
  const wallBoostMultiplier=unit=>{
    const count=state.wallSides?.size||0;
    if(count<1||powerDowned(unit))return 1;
    if(hasAbility(unit,'wbM'))return WALL_BOOST_M_TABLE[count-1]||1;
    return hasAbility(unit,'wb')?(WALL_BOOST_TABLE[count-1]||1):1;
  };
  // 敵への接触時：ファーストキラー・セカンドキラー用の「最初／2番目に触れた敵」の記録、ドレインの回復。
  function onEnemyTouch(unit,enemy){
    if(enemy.damageLink&&!enemy.transparent){state.damageLinks??=new Set();if(!state.damageLinks.has(enemy.id)){state.damageLinks.add(enemy.id);ring(enemy.x,enemy.y,'#6edbea',enemy.r+15,.3);}}
    const touchMultiplier=state.waves[state.wave].enemyTouchMultiplier??state.stage.enemyTouchMultiplier??0;
    if(touchMultiplier>0){
      unit.enemyPowerContacts??=new Set();
      if(!unit.enemyPowerContacts.has(enemy.id)){
        unit.enemyPowerContacts.add(enemy.id);
        floatingText(unit.x,unit.y-56,'ATK ×'+enemyTouchMultiplier(unit),'#347cbb',17);
        ring(unit.x,unit.y,'#63b8e5',58,.35);
      }
    }
    sakuraTouch(unit,enemy);
    if(typeof multiLockTouch==='function')multiLockTouch(unit,enemy); // マルチロックミサイルのロック
    if(typeof absorbSparkTouch==='function')absorbSparkTouch(unit,enemy); // アブソーブスパークの範囲（手番キャラが触れた敵。friendship3.js の (11)）
    if(typeof highAttachTouch==='function')highAttachTouch(unit,enemy); // ハイアタッチレイのマーキング（手番キャラが触れた位置。friendship3.js の (12)）
    for(const e of state.effects)if(e.type==='markedPierce'&&e.phase==='wait'&&e.carrier===unit)e.marks.set(enemy.id,enemy);
    if(!enemy.sword){if(state.firstTouchId==null)state.firstTouchId=enemy.id;else if(state.secondTouchId==null&&enemy.id!==state.firstTouchId)state.secondTouchId=enemy.id;}
    if(hasAbility(unit,'drain')){const heal=Math.min(DRAIN_HEAL,state.maxHp-state.hp);if(heal>0){state.hp+=heal;floatingText(unit.x,unit.y-35,'DRAIN +'+heal,'#2a9a56',14);}}
    ultimateEnemyTouch(unit,enemy);
  }
  function directHitDamage(unit,photonMultiplier){
    const speed=Math.hypot(unit.vx,unit.vy),baseDamage=390+Math.min(speed,1100)*.24;
    let styleMultiplier=unit.battleStyle==='balance'?1.2:1;
    if(unit.battleStyle==='power'&&!state.powerHitUsed){state.powerHitUsed=true;styleMultiplier=2;floatingText(unit.x,unit.y-38,'POWER ×2',unit.color,14);}
    const switchMultiplier=powerSwitchMultiplier();
    const waterBoost=state.waterPower?3:1;state.waterPower=false;
    return waterMultiplier()*waterBoost*baseDamage*(state.waves[state.wave].directMultiplier??state.stage.directMultiplier??1)*(effectiveAttack(unit)/1000)*(state.skillShot&&!unit.launching?STRIKE_BURST.direct:1)*styleMultiplier*(1+(state.swordBonus||0))*(state.atkUp||1)*wallBoostMultiplier(unit)*switchMultiplier*ultimateDirectMultiplier(unit)*slowPowerMultiplier(unit)*(photonMultiplier??consumePhoton(unit));
  }
  // キューブ状態：手番以外の味方は正方形の当たり判定を持つ（移動中の味方は反射し、友情は接触で発動）。
  function cubeActive(){return !!(state.waves[state.wave].cube??state.stage.cube??stageSettings.cube);}
  const cubeHalf=ally=>ally.r+3;
  // 同じ四角形の衝突結果を味方接触と反射の両方に使う。
  function cubeContact(unit,ally){
    const h=cubeHalf(ally);
    return boxNormal(unit,{x:ally.x-h,y:ally.y-h,w:h*2,h:h*2});
  }
  function cubeBounce(unit,ally,hit){
    unit.x+=hit.nx*hit.push;unit.y+=hit.ny*hit.push;
    const dot=unit.vx*hit.nx+unit.vy*hit.ny;
    if(dot<0){const r=reflectVelocity(unit.vx,unit.vy,hit.nx,hit.ny);unit.vx=r.x*.92;unit.vy=r.y*.92;burst(unit.x,unit.y,ally.color,3,40);tone(520,.04,'sine',.015);}
  }
  function touchAlly(unit,ally){
    state.touchedAllies??=new Set();
    ultimateAllyContact(unit,ally); // 最後に触れた味方（マエストロ・v19）
    turnRings(unit,ally); // リング：触れるたびに両方の色が変わる（このファイル末尾）
    if(state.touchedAllies.has(ally.id))return;
    state.touchedAllies.add(ally.id);
    ultimateEachAllyTouch(unit,ally); // ヤクモ・マエストロ（v19）
    const allyBoost=state.waves[state.wave].allyTouchMultiplier??state.stage.allyTouchMultiplier;
    if(allyBoost&&allyTouchCount()===1){floatingText(unit.x,unit.y-55,'ATK ×'+allyBoost,'#368fc6',18);ring(unit.x,unit.y,'#6edbea',70,.5);}
    if(touchPowerActive()){const m=touchPowerMultiplier();floatingText(unit.x,unit.y-52,'TOUCH ×'+m,'#2f6fd1',16);ring(unit.x,unit.y,'#5b8fe0',62,.45);}
    allyTypeChangeTouch(unit,ally); // 味方に触れると撃種が変化（このファイル末尾）
    passPowerBaton(unit,ally); // パワーバトンの受け渡し（このファイル末尾）
  }
  // 反対側へ同じ座標・速度で抜ける。進入方向を検査し、出口での即時再転送を防ぐ。
  function applyThroughWalls(unit){
    for(const w of state.waves[state.wave].gimmicks?.throughWalls||[]){
      const vertical=w.side==='left'||w.side==='right',along=vertical?unit.y:unit.x;
      if(along<w.start||along>w.end)continue;
      const entered=w.side==='left'?unit.vx<0&&unit.x<=FIELD.left+unit.r:w.side==='right'?unit.vx>0&&unit.x>=FIELD.right-unit.r:w.side==='top'?unit.vy<0&&unit.y<=FIELD.top+unit.r:unit.vy>0&&unit.y>=FIELD.bottom-unit.r;
      if(!entered)continue;
      applyDamageWalls(unit);if(state.phase==='gameover')return;
      ring(unit.x,unit.y,'#74e7ff',45,.35);
      if(vertical)unit.x=w.side==='left'?FIELD.right-unit.r-.5:FIELD.left+unit.r+.5;
      else unit.y=w.side==='top'?FIELD.bottom-unit.r-.5:FIELD.top+unit.r+.5;
      unit.spawnOverlaps=new Set();unit.enemyContacts?.clear();state.trail=[];
      ring(unit.x,unit.y,'#74e7ff',45,.35);
    }
  }
  function updatePhysics(dt) { stepUnitPhysics(state.units[state.activeUnit], dt, false); }
  // 1体ぶんの移動・衝突。launched=true はランチャーパネルから発射中のキャラ（手番キャラと同時に動く。このファイル末尾）。
  // 発射中のキャラも友情の誘発・パネル・敵への直殴りは手番キャラと同じだが、壁の回数系（ウォールブースト等）・戦型の加速・軌跡・停止時の処理は手番キャラだけ。
  function stepUnitPhysics(unit, dt, launched) {
    const initialSpeed = Math.hypot(unit.vx, unit.vy);
    const steps = Math.max(1, Math.ceil(Math.max(initialSpeed * (unit.battleStyle === 'speed' && !state.speedBoostUsed ? 2 : 1), 3200) * dt / 7));
    const step = dt / steps;
    for (let i = 0; i < steps; i++) {
      unit.x += unit.vx * step;
      unit.y += unit.vy * step;
      applyGimmicks(unit,step);
      if(!launched)touchVisionBases(unit); // ビジョンベース（このファイル末尾）
      if(!launched)touchLaserBases(unit); // 一斉発射式レーザーベース（このファイル末尾）
      applyBlocks(unit,launched);
      applyVanishBoxes(unit,launched); // バニッシュボックス（このファイル末尾）
      applyContainers(unit);
      applyBarriers(unit);
      if(state.phase==='gameover')return;
      applyThroughWalls(unit);if(state.phase==='gameover')return;
      let wallHit = false;const hitSides=[];
      if (unit.x < FIELD.left + unit.r) { unit.x = FIELD.left + unit.r; unit.vx = Math.abs(unit.vx); wallHit = true; hitSides.push('left'); }
      if (unit.x > FIELD.right - unit.r) { unit.x = FIELD.right - unit.r; unit.vx = -Math.abs(unit.vx); wallHit = true; hitSides.push('right'); }
      if (unit.y < FIELD.top + unit.r) { unit.y = FIELD.top + unit.r; unit.vy = Math.abs(unit.vy); wallHit = true; hitSides.push('top'); }
      if (unit.y > FIELD.bottom - unit.r) { unit.y = FIELD.bottom - unit.r; unit.vy = -Math.abs(unit.vy); wallHit = true; hitSides.push('bottom'); }
      // ループヒット（v44b・ユーザー指定 12/17）：貫通で敵の中にいるまま壁で跳ね返ったら、その敵にもう一度当たる（本家と同じ）。
      //   貫通の接触は「敵から抜けるまで1回」なので、壁（とブロック）で跳ね返った時点で接触の記録を消して、次の判定で新しいヒットにする。
      if (wallHit) unit.enemyContacts?.clear();
      if (wallHit && launched) {
        applyDamageWalls(unit);touchPowerDownWalls(unit,hitSides);applyHeartPanels(unit);
        if(state.phase==='gameover')return;
        burst(unit.x, unit.y, unit.color, 4, 65);
      } else if (wallHit) {
        touchPowerUpWalls(unit,hitSides);
        state.wallSides??=new Set();const sidesBefore=state.wallSides.size;for(const sd of hitSides)state.wallSides.add(sd);
        if((hasAbility(unit,'wb')||hasAbility(unit,'wbM'))&&state.wallSides.size>sidesBefore){
          const table=hasAbility(unit,'wbM')?WALL_BOOST_M_TABLE:WALL_BOOST_TABLE;
          floatingText(unit.x,unit.y-52,'WALL ×'+table[state.wallSides.size-1],unit.color,14);
        }
        ultimateWallTouch(unit);
        noteWallTouch(unit);
        raijinDrumWallTouch(unit); // 雷神の太鼓：鼓の共鳴（friendship2.js の (8)）
        sparkWallHit(unit,hitSides); // スパークウォール：爆発するか、壁タッチ回数（レベル）を進める（このファイル末尾）
        for(const side of hitSides)placeLaserGen(side,unit);
        touchPowerChangeWalls(unit,hitSides); // パワーチェンジウォール（このファイル末尾）
        touchWallCounts(unit,hitSides); // ウォールカウントコンテナ（このファイル末尾）
        touchCountBoostWalls(unit,hitSides); // カウントブーストウォール（このファイル末尾）
        applyDamageWalls(unit);
        touchPowerDownWalls(unit,hitSides); // 減攻壁（このファイル末尾）。攻撃力アップを打ち消すので、壁で攻撃力が上がる処理より後
    applyHeartPanels(unit);
    applyHeartFruits(unit);
        if(state.phase==='gameover')return;
        if (unit.battleStyle === 'speed' && !state.speedBoostUsed) {
          state.speedBoostUsed = true;
          const current = Math.hypot(unit.vx, unit.vy) || 1;
          const boosted = current * 2;
          unit.vx *= boosted / current; unit.vy *= boosted / current;hitStop();
          floatingText(unit.x, unit.y - 38, 'SPEED UP', unit.color, 14); ring(unit.x,unit.y,unit.color,75,.45);
        }
        touchVectorWalls(unit,hitSides); // ベクトルウォール（このファイル末尾）。速度は「基本スピードの3倍」に固定するので、スピード型の壁加速より後に処理する
        burst(unit.x, unit.y, unit.color, 4, 65);
        tone(450, 0.04, 'sine', 0.017);
      }
      applySlowWalls(unit);
      for (const enemy of state.enemies) {
        if (!standing(enemy)||enemy.transparent) continue;
        const info=contactEnemy(unit,enemy);
        if (unit.spawnOverlaps?.has(enemy.id)) {
          if (!info||!isPiercing(unit)) unit.spawnOverlaps.delete(enemy.id);
          else continue;
        }
        if (!info) {unit.enemyContacts?.delete(enemy.id);continue;}
        const hit={x:unit.x,y:unit.y,radius:unit.r};
        if(unit.battleStyle==='power'&&!unit.weakAttack&&hitsWeak(enemy,hit)&&(!enemy.weakPoint?.internal||isPiercing(unit))){unit.weakAttack=150;floatingText(unit.x,unit.y-48,'ATK +150','#df984a',15);}
        if(isPiercing(unit)){
          if(!unit.enemyContacts)unit.enemyContacts=new Map();
          let contact=unit.enemyContacts.get(enemy.id);
          if(!contact){
            onEnemyTouch(unit,enemy);
            const retention=contactRetention(unit,enemy);unit.vx*=retention;unit.vy*=retention;
            if(enemy.sword)touchSwordEnemy(unit,enemy);
            const baseAmount=directHitDamage(unit,1),amount=baseAmount*consumePhoton(unit);contact={amount:baseAmount,attack:effectiveAttack(unit),weak:hitsWeak(enemy,hit)};
            unit.enemyContacts.set(enemy.id,contact);
            damageEnemy(enemy,amount,false,{hit,owner:unit});
            touchLaserBaseEnemy(unit,enemy,info,launched);stripLayerGuard(enemy); // 一斉発射式レーザーベース（このファイル末尾）→ レイヤーガード（enemy-gimmicks.js）
          }else if(enemy.convergenceWeak&&hitsWeak(enemy,hit)){
            damageEnemy(enemy,contact.amount*(effectiveAttack(unit)/contact.attack)*consumePhoton(unit),false,{hit,owner:unit,charge:0});
          }else if(!enemy.convergenceWeak&&!contact.weak&&hitsWeak(enemy,hit)){
            // 弱点追加分は胴体のフォトン倍率を引き継がず、残りのフォトンを別に1個消費する。追加減速はしない。
            contact.weak=true;damageEnemy(enemy,contact.amount*(effectiveAttack(unit)/contact.attack)*consumePhoton(unit),false,{hit,owner:unit,weakBonusOnly:true,charge:0});
          }
          continue;
        }
        const {nx,ny}=info,dot=unit.vx*nx+unit.vy*ny;
        unit.x+=nx*info.push;unit.y+=ny*info.push;
        if(dot<0){
          const reflected=reflectVelocity(unit.vx,unit.vy,nx,ny),retention=contactRetention(unit,enemy);
          unit.vx=reflected.x*retention;unit.vy=reflected.y*retention;
          enemy.hitAt=state.clock;state.lastHitEnemyId=enemy.id;onEnemyTouch(unit,enemy);
          if(enemy.sword)touchSwordEnemy(unit,enemy);
          damageEnemy(enemy,directHitDamage(unit),false,{hit:{x:unit.x,y:unit.y,radius:unit.r},owner:unit});
          touchLaserBaseEnemy(unit,enemy,info,launched);stripLayerGuard(enemy);
          state.shake=Math.max(state.shake,state.skillShot?4:1.5);
        }
      }
      const cubes=cubeActive();
      for (const ally of state.units) {
        if (ally.id === unit.id) continue;
        if(!state.friendshipContacts)state.friendshipContacts=new Set();
        const hit=cubes?cubeContact(unit,ally):null;
        const touching=cubes?Boolean(hit):distance(unit,ally)<unit.r+ally.r;
        if(launched){
          // 発射中のキャラが触れた味方も友情を発動する（各キャラ1ショット1回の上限は手番キャラと共通）
          unit.launchContacts??=new Set();
          if(touching){if(!unit.launchContacts.has(ally.id)){unit.launchContacts.add(ally.id);friendshipBlast(ally,unit);}}else unit.launchContacts.delete(ally.id);
          if(hit)cubeBounce(unit,ally,hit);
          continue;
        }
        if(touching){if(!state.friendshipContacts.has(ally.id)){state.friendshipContacts.add(ally.id);touchAlly(unit,ally);friendshipBlast(ally);if(hasAbility(unit,'heal')){if(!state.healedAllies)state.healedAllies=new Set();if(!state.healedAllies.has(ally.id)){state.healedAllies.add(ally.id);const heal=Math.min(300,state.maxHp-state.hp);state.hp+=heal;if(heal)floatingText(unit.x,unit.y-35,'HEAL +'+heal,'#35b981',13);}}}}else state.friendshipContacts.delete(ally.id);
        // キューブ状態：手番以外の味方は正方形の当たり判定を持ち、移動中の味方は反射する（友情は上で発動済み）
        if(hit)cubeBounce(unit,ally,hit);
      }
      if(!launched&&typeof touchTsukumoClones==='function')touchTsukumoClones(unit); // ツクモの分身（v45・friendship3.js の (14)）
      unit.x = clamp(unit.x, FIELD.left + unit.r, FIELD.right - unit.r);
      unit.y = clamp(unit.y, FIELD.top + unit.r, FIELD.bottom - unit.r);
    }
    if(launched){
      const friction=Math.exp(-(unit.boostTime>0?0.12:0.73)*dt);unit.vx*=friction;unit.vy*=friction;
      (unit.launchTrail??=[]).push({x:unit.x,y:unit.y,life:.25,max:.25});
      if(Math.hypot(unit.vx,unit.vy)<64||!state.enemies.some(standing)){unit.vx=0;unit.vy=0;unit.launching=false;unit.launchStopped=true;}
      return;
    }
    if(Math.hypot(unit.vx,unit.vy)>.01)state.shotDirection={vx:unit.vx,vy:unit.vy};
    const friction = Math.exp(-(unit.boostTime>0 ? 0.12 : state.skillShot ? STRIKE_BURST.friction : 0.73) * dt);
    unit.vx *= friction;
    unit.vy *= friction;
    state.trail.push({ x: unit.x, y: unit.y, life: 0.25, max: 0.25 });
    if(isBubbly(unit)&&Math.random()<.2)burst(unit.x,unit.y,'#8ddcf5',1,40); // バブリー状態の泡
    // ショットの時間に上限はない（12/28 ユーザー指定）：減速して自然に止まるか、敵が全ていなくなるまで動き続ける
    if (Math.hypot(unit.vx, unit.vy) < 64 || !state.enemies.some(standing)) {
      unit.vx = 0;
      unit.vy = 0;
      state.unitStopped = true;unit.superWind=false;
      fireLaserGens();
      ultimateOnStop(unit);
    }
  }

  // 撃破後の残り（enemy-gimmicks.js の LINGER）
  function updateLinger(enemy, dt) {
    if (!(enemy.linger > 0)) return;
    enemy.linger -= dt;
    if (enemy.linger <= 0) burst(enemy.x, enemy.y, '#ef8277', 12, 150);
  }
  // HPバーの減った分の影（12/28 ユーザー指定）：最後に減ってから delay 秒待ち、今のHPまで縮む（rate＝1秒あたりの速さ）。描画は rendering.js の drawHpBar
  const HP_TRAIL = { delay: .4, rate: 5 };
  function updateHpTrail(enemy, dt) {
    if (enemy.hpTrail === undefined || enemy.hp >= enemy.hpTrail) { enemy.hpTrail = enemy.hpSeen = enemy.hp; return; }
    if (enemy.hp !== enemy.hpSeen) { enemy.hpSeen = enemy.hp; enemy.hpTrailWait = HP_TRAIL.delay; }
    if ((enemy.hpTrailWait -= dt) > 0) return;
    enemy.hpTrail += (enemy.hp - enemy.hpTrail) * (1 - Math.exp(-HP_TRAIL.rate * dt));
    if (enemy.hpTrail - enemy.hp < enemy.maxHp * .003) enemy.hpTrail = enemy.hp;
  }

  function update(dt) {
    if (state.paused) return;
    if (state.hitStop > 0) { state.hitStop -= dt; return; } // 加速のヒットストップ
    state.clock += dt;
    updateFlareBursts(dt);
    if(state.phase==='gameover')return;
    if(state.retreatGhost){state.retreatGhost.age+=dt;if(state.retreatGhost.age>=1.1)state.retreatGhost=null;}
    state.shake = Math.max(0, state.shake - dt * 22);
    state.screenShake = Math.max(0, (state.screenShake || 0) - dt * 26); // 画面全体の揺れ（進撃の振動）
    state.skillFlash = Math.max(0, state.skillFlash - dt);
    state.comboTime = Math.max(0, state.comboTime - dt);
    if (state.notice) {
      state.notice.remaining -= dt;
      if (state.notice.remaining <= 0) state.notice = null;
    }
    for (const enemy of state.enemies) { enemy.flash = Math.max(0, enemy.flash - dt); updateLinger(enemy, dt); updateHpTrail(enemy, dt); }
    for (const b of state.barriers || []) b.flash = Math.max(0, b.flash - dt);
    for (const particle of state.particles) {
      particle.life -= dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vx *= Math.exp(-2 * dt);
      particle.vy *= Math.exp(-2 * dt);
      particle.rotation += dt * 2;
    }
    for (const label of state.floats) {
      label.life -= dt;
      // 敵のダメージ表記（加算表示）は敵の頭上に固定して追従。それ以外は上へ流れる。
      if(label.counter){const e=label.enemy;if(standing(e)){label.x=e.x;label.y=e.y-e.r-14;}label.pop=Math.max(0,label.pop-dt/DAMAGE_COUNTER.pop);}
      else label.y -= 36 * dt;
    }
    for (const item of [...state.rings, ...state.beams, ...state.trail]) item.life -= dt;
    state.particles = state.particles.filter(item => item.life > 0);
    state.floats = state.floats.filter(item => item.life > 0);
    state.rings = state.rings.filter(item => item.life > 0);
    state.beams = state.beams.filter(item => item.life > 0);
    state.trail = state.trail.filter(item => item.life > 0);
    updatePowerBaton(dt);
    if (state.phase === 'moving') {
      updatePowerAreaShot(dt); // パワーエリアショットの弾（このファイル末尾）。同じ瞬間に当たった時も先にエリアが開くように、キャラより先に動かす
      if (!state.unitStopped) updatePhysics(dt);
      if (state.phase === 'moving') updateLaunchedUnits(dt);
      updateVisionClones(dt); // ビジョンベースの分身（このファイル末尾）
      updateEffects(dt);
      // 友情コンボの演出（レーザー・ホーミング・爆発）が終わるまで次へ進まない。ランチャーから発射中のキャラが止まるまでも待つ。
      if (state.unitStopped && !launchedUnitsMoving() && !visionClonesMoving() && (!state.effects.length || (state.stopTime > 12 && !state.effects.some(e=>['sonicCannon','blazePillar','carpetBomb'].includes(e.type))))) {
        state.effects = [];
        finishShot();
      } else if (state.unitStopped && state.phase === 'moving') state.stopTime += dt;
    } else if(state.phase==='flare'){
      if(!(state.flareBursts||[]).some(p=>!p.hit))finishShotAfterFlares();
    } else if (state.phase === 'enemy') {
      updateEffects(dt);
      if (!state.effects.length && state.phase === 'enemy') {
        state.phaseTimer -= dt;
        if (state.phaseTimer <= 0) {
          if (state.attackQueue.length) {
            const ready = state.attackQueue.splice(0);
            for (const { enemy, attack } of ready) { if (state.phase !== 'enemy') break; enemyAttack(enemy, attack); }
            for (const enemy of state.enemies) enemy.countdown = Math.min(...enemy.attacks.map(a => a.remaining));
            state.phaseTimer = 0.38;
          }
          else readyNextTurn();
        }
      }
    } else if (state.phase === 'wave') {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) enterWave();
    } else if (state.phase === 'victory' && state.phaseTimer > 0) {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) endGame(true);
    }
    uiAccumulator += dt;
    if (uiAccumulator > 0.1) { uiAccumulator = 0; updateUI(); }
  }
// 水深はステージ全体で保持。友情の威力計算からは参照しない。
function waterMultiplier(){return state.stage.underwater?[.7,.55,.4][(state.waterLevel||1)-1]:1;}
function changeWaterDepth(){
 if(!state.stage.underwater)return;state.waterPower=false;
 if(Math.random()<.5){const old=state.waterLevel||1,others=[1,2,3].filter(n=>n!==old);state.waterLevel=others[Math.floor(Math.random()*2)];floatingText(310,90,'水深 Lv.'+state.waterLevel,'#42b8ff',20);}
}

function waterSpeedMultiplier(){return state.stage.underwater?[.5,.3,.1][(state.waterLevel||1)-1]:1;}

// 接触による衛星型ジャベリンの追加
const previousJavelinTouch=onEnemyTouch;
onEnemyTouch=function(unit,enemy){previousJavelinTouch(unit,enemy);for(const e of state.effects)if(e.type==='javelinOrbit'&&e.carrier===unit&&e.phase==='orbit')e.count=Math.min(8,e.count+1);};

// ===========================================================================
// パネル系ギミックの処理：撃種加速パネル（旧 panels.js）・ランチャーパネル（旧 launcher.js）。描画は rendering.js の末尾。v17で統合
// ===========================================================================
// パネル系ギミックの描画（加速パネル・ハートパネル・剣パネル・撃種加速パネル）と、撃種加速パネルの効果。
// デザイン：枠なしの四角（未使用は薄いグレー・使用済みは濃いグレー）に、色付きで光るアイコン（v12/v14）。
// rendering.js / simulation.js / controls.js から呼び出す。描画部分は rendering.js の末尾。
//
// 撃種加速パネル（typeBoosts）：赤＝反射タイプを加速（2倍）・貫通タイプを減速、青＝貫通タイプを加速・反射タイプを減速。
// 1ショットで各パネル1回まで反応。踏まれたパネルは次のターンの開始時に色（赤⇔青）が切り替わる。
// slow：撃種が合わない時の速度の残り割合。v16 で減速壁（retention .35＝65%減速、バブリーで緩和）と同じ値に変更（以前は .5＝50%減速）。
const TYPE_BOOST={accel:2,slow:.35,colors:{red:{main:'#e0504a',dark:'#8f2422',light:'#ffd3cf',type:'reflect',label:'反射↑'},blue:{main:'#3d7fe0',dark:'#1d3f86',light:'#d3e4ff',type:'pierce',label:'貫通↑'}}};

function setupTypeBoosts(g){state.typeBoosts=(g.typeBoosts||[]).map((p,i)=>({...p,id:i,color:p.color==='blue'?'blue':'red',stepped:false,flash:0}));state.typeBoostUsed=new Set();}
function resetTypeBoostShot(){state.typeBoostUsed=new Set();}
// 次のターン開始時：踏まれたパネルだけ色が切り替わる
function flipTypeBoosts(){for(const p of state.typeBoosts||[]){if(!p.stepped)continue;p.stepped=false;p.color=p.color==='red'?'blue':'red';p.flash=.6;ring(p.x,p.y,TYPE_BOOST.colors[p.color].main,60,.45);}}
function touchTypeBoosts(unit){
  state.typeBoostUsed??=new Set();
  for(const p of state.typeBoosts||[]){
    if(state.typeBoostUsed.has(p.id)||!panelTouch(unit,p))continue;
    state.typeBoostUsed.add(p.id);p.stepped=true;
    const c=TYPE_BOOST.colors[p.color],match=(unit.shotType==='pierce'?'pierce':'reflect')===c.type;
    if(match){unit.vx*=TYPE_BOOST.accel;unit.vy*=TYPE_BOOST.accel;hitStop();unit.boostTime=1.1;ring(p.x,p.y,c.main,100,.5);burst(p.x,p.y,c.main,18,240);floatingText(p.x,p.y-35,'TYPE BOOST','#'+(p.color==='red'?'c43a35':'2c62c0'),15);}
    else if(ultimateIgnoreSlow(unit))ring(p.x,p.y,'#7d8794',50,.3); // ルシファーのショットスキル（v33）：撃種が合わなくても減速しない
    else{const rr=bubblyRelax(unit,TYPE_BOOST.slow);unit.vx*=rr;unit.vy*=rr;ring(p.x,p.y,'#7d8794',70,.4);floatingText(p.x,p.y-35,'SLOW','#66707c',14);}
  }
}


// ランチャーパネル（gimmicks.launchers）。S-3で初登場。描画は rendering.js の末尾。
//
// ・ショット中にキャラが踏んだランチャーパネルを記録し、停止後（ターン終了時）にそのキャラを「最後に踏んだパネル」へ移動させる。
//   同じパネルに乗ったまま／続けて踏み直しても変化はない（パネルに入った瞬間だけ反応）。
// ・次のターン、手番キャラが発射されると同時に、パネルの上のキャラも手番キャラと反対方向へ発射される（パネルから動くのは1回だけ）。
//   速さは手番キャラと同じ引っぱりの強さで、発射されるキャラ自身のスピードを使う。
// ・発射されたキャラは手番キャラと同じように、味方に触れて友情を発動でき、パネルを踏め、敵を殴れる。アンチブロックも発射中は無効。
//   加速パネル・撃種加速パネル・撃種変化パネルは発射中のキャラが踏んでも使用済みになる（手番キャラと共通。v22）。
//   ただしランチャーパネルだけは踏まない（触れても反応しない。v14）。
// ・ショット中は「最後に踏んだランチャーパネル」に印（回転する破線の枠）を付ける（v14／v15で枠だけに）。台座は他のパネルと同じ薄いグレー（v15）。
// 移動・衝突は simulation.js の stepUnitPhysics(unit,dt,true) を共用する。
const LAUNCHER_GLOW={main:'#ff6fd2',deep:'#b83a99',core:'#fff0fb',label:'#bf3f9c'};

const currentLaunchers=()=>state.waves?.[state.wave]?.gimmicks?.launchers||[];

function setupLaunchers(){
  for(const u of state.units||[]){u.launchReady=null;u.launcherTarget=null;u.launching=false;u.launchStopped=false;u.launchTrail=[];u.launcherInside=new Set();}
}

// ショット中：パネルに入った瞬間だけ「最後に踏んだパネル」を更新する
function touchLaunchers(unit){
  const panels=currentLaunchers();
  if(!panels.length||state.phase!=='moving')return;
  // 発射されたキャラはランチャーパネルを踏まない（v14）
  if(unit.launching||unit!==state.units[state.activeUnit]||state.unitStopped)return;
  unit.launcherInside??=new Set();
  panels.forEach((p,i)=>{
    if(!panelTouch(unit,p)){unit.launcherInside.delete(i);return;}
    if(unit.launcherInside.has(i))return;
    unit.launcherInside.add(i);
    if(unit.launcherTarget===i)return; // 同じパネルを何度踏んでも効果は変わらない
    unit.launcherTarget=i;
    ring(p.x,p.y,LAUNCHER_GLOW.main,70,.45);burst(p.x,p.y,LAUNCHER_GLOW.main,12,180);
    floatingText(p.x,p.y-36,'LAUNCHER','#c4409f',14);tone(700,.06,'sine',.02,0,980);
  });
}

// 手番キャラの発射時：待機中のキャラを反対方向へ発射する（nx,ny は手番キャラの発射方向の単位ベクトル）
function launcherOnLaunch(active,nx,ny){
  const panels=currentLaunchers();
  for(const u of state.units){
    u.launcherTarget=null;u.launchStopped=false;u.launching=false;
    u.launcherInside=new Set(panels.map((p,i)=>panelTouch(u,p)?i:-1).filter(i=>i>=0));
  }
  for(const u of state.units){
    if(u.launchReady==null)continue;
    const from=panels[u.launchReady];u.launchReady=null;
    if(u===active||!from)continue; // 手番が回ってきたキャラは通常どおり自分で撃つ
    const speed=LAUNCH_SPEED*(u.speed*dashMultiplier(u)/100)*waterSpeedMultiplier();
    u.vx=-nx*speed;u.vy=-ny*speed;
    u.launching=true;u.launchTrail=[];u.warpCooldown=0;u.boostTime=0;
    u.enemyContacts=new Map();u.superUsed=new Set();u.lineContacts=new Set();u.heartContacts??=new Set();
    u.launchContacts=new Set(state.units.filter(a=>a!==u&&distance(a,u)<a.r+u.r).map(a=>a.id));
    u.spawnOverlaps=new Set(state.enemies.filter(e=>standing(e)&&!e.transparent&&enemyOverlaps(u,e)).map(e=>e.id));
    ring(u.x,u.y,LAUNCHER_GLOW.main,110,.55);burst(u.x,u.y,LAUNCHER_GLOW.main,18,230);
    floatingText(u.x,u.y-44,'LAUNCH!','#c4409f',17);tone(360,.14,'triangle',.03,0,900);
  }
}

function launchedUnitsMoving(){return (state.units||[]).some(u=>u.launching);}

function updateLaunchedUnits(dt){
  for(const u of state.units){
    if(u.launchTrail?.length){for(const t of u.launchTrail)t.life-=dt;u.launchTrail=u.launchTrail.filter(t=>t.life>0);}
    if(u.launching&&state.phase==='moving')stepUnitPhysics(u,dt,true);
  }
}

// ショット終了時（停止後）：ランチャーパネルを踏んだキャラをそのパネルへ移動し、次のターンの発射を予約する
function launcherOnShotEnd(){
  const panels=currentLaunchers(),alive=state.enemies.some(e=>e.alive);
  for(const u of state.units){
    const wasLaunched=u.launching||u.launchStopped;
    if(u.launching){u.launching=false;u.vx=0;u.vy=0;}
    u.launchStopped=false;u.launchTrail=[];
    const target=u.launcherTarget;u.launcherTarget=null;
    const p=target!=null?panels[target]:null;
    if(p&&alive){
      u.x=p.x;u.y=p.y;u.vx=0;u.vy=0;u.launchReady=target;
      u.spawnOverlaps=new Set(state.enemies.filter(e=>standing(e)&&!e.transparent&&enemyOverlaps(u,e)).map(e=>e.id));
      ring(p.x,p.y,LAUNCHER_GLOW.main,85,.6);burst(p.x,p.y,LAUNCHER_GLOW.main,14,160);
      floatingText(p.x,p.y-40,'発射待機','#c4409f',14);
    }else if(wasLaunched)separateFromAllies(u);
  }
}

// ===========================================================================
// スパークウォール／スパークコンテナ（v23・S-4〜。定数は data.js の SPARK_WALL、描画は rendering.js 末尾）
//   ・外周の壁に触れた回数（state.spark.count）でレベルが上がる（0回=Lv.1 … 4回以上=Lv.5）。レベルは全スパークウォール・スパークコンテナで共有。
//   ・未使用のスパークウォールの区間に触れると、接触点で爆発（区間ごとに1ショット1回）。スパークコンテナに触れると、コンテナの中心で爆発（コンテナごとに1ショット1回）。
//   ・爆発したらカウントを0に戻す（スパーク専用のカウンタ。他の壁カウントには影響しない）。爆発させた接触は壁タッチ回数に数えない。
//   ・使用済みの区間は通常の壁として扱い、タッチ回数に数える。コンテナへの反射は壁ではないので数えない。
//   ・手番キャラだけが対象（ランチャーで発射されたキャラは通常の壁・固い箱として扱う）。ショット開始時（と次の手番の準備時）にリセット。
// ===========================================================================
function resetSparkShot(){state.spark={count:0,used:new Set(),usedContainers:new Set()};}
function sparkLevel(){return Math.min(SPARK_WALL.maxTouches,state.spark?.count||0)+1;}
function sparkLevelInfo(level=sparkLevel()){
  const m=state.waves[state.wave].sparkMultipliers||state.stage.sparkMultipliers||SPARK_WALL.defaultMultipliers,i=level-1;
  return {level,mult:m[Math.min(i,m.length-1)]??1,radius:(state.waves[state.wave].sparkRadii||state.stage.sparkRadii||SPARK_WALL.radii)[i]};
}
const currentSparkWalls=()=>state.waves?.[state.wave]?.gimmicks?.sparkWalls||[];
function sparkWallHit(unit,hitSides){
  if(unit.launching)return;
  const walls=currentSparkWalls(),hasContainers=(state.areaContainers||[]).some(c=>c.spark);
  if(!walls.length&&!hasContainers)return;
  state.spark??={count:0,used:new Set(),usedContainers:new Set()};
  for(const side of hitSides){
    const along=side==='left'||side==='right'?unit.y:unit.x;
    const index=walls.findIndex((w,i)=>w.side===side&&!state.spark.used.has(i)&&along>=w.start&&along<=w.end);
    if(index<0)continue;
    state.spark.used.add(index);
    const p={x:side==='left'?FIELD.left:side==='right'?FIELD.right:unit.x,y:side==='top'?FIELD.top:side==='bottom'?FIELD.bottom:unit.y};
    sparkExplode(unit,p);
    return; // 爆発させた接触は壁タッチ回数に数えない
  }
  const before=sparkLevel();state.spark.count++;const after=sparkLevel();
  if(after>before){
    const info=sparkLevelInfo(after);
    floatingText(clamp(unit.x,FIELD.left+70,FIELD.right-70),clamp(unit.y-66,FIELD.top+20,FIELD.bottom-20),'SPARK Lv.'+after+' ×'+info.mult,sparkColor(after),13);
    tone(520+after*90,.07,'square',.016,0,820+after*90);
  }
}
function sparkContainerHit(unit,index,c){
  if(unit.launching)return;
  state.spark??={count:0,used:new Set(),usedContainers:new Set()};
  if(state.spark.usedContainers.has(index))return; // 使用済みはただの固い箱
  state.spark.usedContainers.add(index);
  sparkExplode(unit,{x:c.x,y:c.y});
}
function sparkColor(level){return level>=5?SPARK_WALL.maxColors[0]:SPARK_WALL.colors[level-1];}
function sparkExplode(unit,p){
  // 直殴り倍率（ステージの directMultiplier）も乗せる（ユーザー指定 12/08）
  const info=sparkLevelInfo(),direct=state.waves[state.wave].directMultiplier??state.stage.directMultiplier??1;
  const damage=Math.round(effectiveAttack(unit)*(state.atkUp||1)*info.mult*direct);
  state.spark.count=0; // 残りのスパークウォール・コンテナのレベルをリセット
  queueEffect({type:'sparkBlast',side:'ally',ownerId:unit.id,x:p.x,y:p.y,radius:info.radius,level:info.level,age:0,life:SPARK_WALL.blastLife,seed:Math.random()*TAU});
  withDamageOwner(unit,()=>{
    for(const en of state.enemies.filter(targetable))if(enemyGap(en,p,p)<=info.radius)damageEnemy(en,damage,true,{owner:unit,charge:1.2,hit:{x:p.x,y:p.y,radius:info.radius}});
  });
  floatingText(p.x+(p.x<=FIELD.left+1?70:p.x>=FIELD.right-1?-70:0),p.y+(p.y<=FIELD.top+1?44:p.y>=FIELD.bottom-1?-44:-30),'SPARK Lv.'+info.level+' ×'+info.mult,sparkColor(info.level),info.level>=5?19:15);
  state.shake=Math.max(state.shake,3+info.level*1.6);
  tone(160-info.level*12,.3+info.level*.05,'sawtooth',.03+info.level*.005,0,60);
}

// ===========================================================================
// スピードが下がるにつれて攻撃力アップ（新ギミック・ディープ第16層、ギミック欄は青文字）
// 直殴りの瞬間のキャラの速度で段階が決まり、その段階の倍率が直殴り（攻撃力）に乗る。友情コンボには乗らない。
// 速度はキャラのスピード表記と同じ単位（px/秒 ÷ 11。引っ張り最大の発射速度＝スピード×11 px/秒）。
//   300以上＝なし、180〜299＝Lv.1、80〜179＝Lv.2、79以下＝Lv.3。倍率はステージ（またはエリア）の slowPower=[Lv.1,Lv.2,Lv.3]（第16層は 2／4／10倍）。
// 手番キャラもランチャーで発射されたキャラも、それぞれ自分の速度で判定する。表示は rendering.js 末尾の drawSlowPowerBadge。
// ===========================================================================
const SLOW_POWER={speedUnit:11,thresholds:[300,180,80],colors:['#5b9be0','#2f6fd1','#1c3fa8']};
function slowPowerTable(){const w=state.waves?.[state.wave];return w?.slowPower??state.stage?.slowPower??null;}
function unitSpeedValue(unit){return Math.hypot(unit.vx||0,unit.vy||0)/SLOW_POWER.speedUnit;}
function slowPowerLevel(unit){
  if(!slowPowerTable()||!unit)return 0;
  const speed=unitSpeedValue(unit),[t1,t2,t3]=SLOW_POWER.thresholds;
  return speed>=t1?0:speed>=t2?1:speed>=t3?2:3;
}
function slowPowerMultiplier(unit){const level=slowPowerLevel(unit);return level&&!powerDowned(unit)?slowPowerTable()[level-1]??1:1;}

// ===========================================================================
// ビジョンベース（新ギミック・ディープ第17層、ギミック欄は青文字）
// ・手番のキャラがベースを踏むと、踏んだベース以外の全てのベースから、半透明の分身が「踏んだ瞬間の進行方向」へ発射される。
//   踏んだベースからは出ない。速さは踏んだキャラの基本速度（最大パワーの初速。ダッシュは含む）の1.2倍（ユーザー指定 12/15。VISION_BASE.speedScale）。撃種（反射／貫通）も踏んだキャラと同じ。
//   踏めるのは1ターンにどれか1つだけ（ユーザー指定 12/12。入った瞬間だけ反応。発射時に乗っていたベースは、一度出てから入り直すと反応）。ランチャーで発射されたキャラは踏まない。
//   踏んだベースはそのターンの間、使用済みとして暗く表示する（次のターンに戻る）。
// ・分身はギミックの影響を受けない（ブロック・重力バリア・地雷・減速壁・ダメージウォール・スルーウォール・パネル・ワープなどを無視し、盤面の端でだけ反射）。
//   味方には触れず友情は誘発しない。敵に触れた時の減速はとても小さい（VISION_BASE.retention。反射制限・貫通制限の減速も受けない）。
// ・分身の攻撃は踏んだキャラの直殴りと同じ計算（ステージの直殴り倍率・弱点・キラーなどを含む）に、ステージの visionMultiplier（第17層は20倍）を掛けたもの。
// ・分身は止まると消える（時間切れで消える機能はユーザー指定 12/15 で削除）。ショットは分身が全て消えるまで終わらない。
// 描画は rendering.js 末尾の drawVisionBase／drawVisionClones。ステージ側は gimmicks.visionBases=[{x,y,r}] とステージ（またはエリア）の visionMultiplier。
// ===========================================================================
const VISION_BASE={speedScale:1.2,r:30,retention:.97,minSpeed:64,maxClones:24,fade:.35,color:'#3d8fe8',light:'#bfe4ff'};
const currentVisionBases=()=>state.waves?.[state.wave]?.gimmicks?.visionBases||[];
function visionMultiplier(){const w=state.waves?.[state.wave];return w?.visionMultiplier??state.stage?.visionMultiplier??1;}
// ショット開始・ターン開始・エリア開始で呼ぶ。発射時に手番キャラが乗っているベースは「入った」扱いにしない（一度出てから入り直すと反応）。
function resetVisionShot(){
  const active=state.units?.[state.activeUnit];
  state.vision={used:new Set(),inside:new Set(active?currentVisionBases().map((p,i)=>panelTouch(active,{...p,r:p.r??VISION_BASE.r})?i:-1).filter(i=>i>=0):[])};
  state.visionClones=[];
}
function touchVisionBases(unit){
  const bases=currentVisionBases();
  if(!bases.length||state.phase!=='moving'||unit.launching||unit!==state.units[state.activeUnit]||state.unitStopped)return;
  if(!state.vision)resetVisionShot();
  bases.forEach((p,i)=>{
    if(!panelTouch(unit,{...p,r:p.r??VISION_BASE.r})){state.vision.inside.delete(i);return;}
    if(state.vision.inside.has(i))return;
    state.vision.inside.add(i);
    if(state.vision.used.size)return; // 1ターンに踏めるのはどれか1つだけ（ユーザー指定 12/12）
    state.vision.used.add(i);
    fireVisionClones(unit,i);
  });
}
// 分身の速さ：踏んだキャラの基本速度（最大パワーで撃った時の初速。ダッシュの倍率は含む）× VISION_BASE.speedScale
function visionCloneSpeed(unit){return (390+710)*((unit.speed||100)*dashMultiplier(unit)/100)*VISION_BASE.speedScale;}
function fireVisionClones(unit,index){
  const speed=Math.hypot(unit.vx,unit.vy);if(speed<1)return;
  const cloneSpeed=visionCloneSpeed(unit),cvx=unit.vx/speed*cloneSpeed,cvy=unit.vy/speed*cloneSpeed;
  const bases=currentVisionBases(),stepped=bases[index];
  state.visionClones??=[];
  ring(stepped.x,stepped.y,VISION_BASE.color,70,.45);burst(stepped.x,stepped.y,VISION_BASE.light,14,200);
  floatingText(stepped.x,stepped.y-40,'VISION ×'+visionMultiplier(),'#2f6fd1',15);tone(820,.08,'sine',.022,0,1240);
  bases.forEach((b,j)=>{
    if(j===index||state.visionClones.filter(c=>!c.done).length>=VISION_BASE.maxClones)return;
    const clone={owner:unit,x:b.x,y:b.y,r:unit.r,vx:cvx,vy:cvy,shotType:unit.shotType,color:unit.color,age:0,done:false,fade:0,trail:[],contacts:new Map()};
    clone.overlaps=new Set(state.enemies.filter(e=>standing(e)&&!e.transparent&&contactEnemy(clone,e)).map(e=>e.id));
    state.visionClones.push(clone);
    ring(b.x,b.y,VISION_BASE.light,60,.4);
  });
}
// 分身の攻撃：踏んだキャラの直殴りと同じ計算（戦型パワーの1回目・水中の壁反発などショット1回限りの効果は消費しない）× ビジョンベース倍率
function visionCloneDamage(clone){
  const o=clone.owner,speed=Math.hypot(clone.vx,clone.vy),base=390+Math.min(speed,1100)*.24;
  const direct=state.waves[state.wave].directMultiplier??state.stage.directMultiplier??1;
  return waterMultiplier()*base*direct*(effectiveAttack(o)/1000)*(o.battleStyle==='balance'?1.2:1)*(1+(state.swordBonus||0))*(state.atkUp||1)*ultimateDirectMultiplier(o)*visionMultiplier();
}
function visionClonesMoving(){return (state.visionClones||[]).some(c=>!c.done);}
function stepVisionClone(c,dt){
  c.age+=dt;
  const steps=Math.max(1,Math.ceil(Math.max(Math.hypot(c.vx,c.vy),3200)*dt/7)),step=dt/steps;
  for(let i=0;i<steps;i++){
    c.x+=c.vx*step;c.y+=c.vy*step;
    if(c.x<FIELD.left+c.r){c.x=FIELD.left+c.r;c.vx=Math.abs(c.vx);}
    if(c.x>FIELD.right-c.r){c.x=FIELD.right-c.r;c.vx=-Math.abs(c.vx);}
    if(c.y<FIELD.top+c.r){c.y=FIELD.top+c.r;c.vy=Math.abs(c.vy);}
    if(c.y>FIELD.bottom-c.r){c.y=FIELD.bottom-c.r;c.vy=-Math.abs(c.vy);}
    for(const enemy of state.enemies){
      if(!standing(enemy)||enemy.transparent)continue;
      const info=contactEnemy(c,enemy);
      if(c.overlaps.has(enemy.id)){if(!info||!isPiercing(c))c.overlaps.delete(enemy.id);else continue;}
      if(!info){c.contacts.delete(enemy.id);continue;}
      const hit={x:c.x,y:c.y,radius:c.r};
      if(isPiercing(c)){
        const contact=c.contacts.get(enemy.id);
        if(!contact){
          c.vx*=VISION_BASE.retention;c.vy*=VISION_BASE.retention;
          const amount=visionCloneDamage(c);c.contacts.set(enemy.id,{amount,weak:hitsWeak(enemy,hit)});
          damageEnemy(enemy,amount,false,{hit,owner:c.owner,charge:1,visionClone:true});
        }else if(!contact.weak&&hitsWeak(enemy,hit)){
          contact.weak=true;damageEnemy(enemy,contact.amount,false,{hit,owner:c.owner,weakBonusOnly:true,charge:0,visionClone:true});
        }
        continue;
      }
      const dot=c.vx*info.nx+c.vy*info.ny;
      c.x+=info.nx*info.push;c.y+=info.ny*info.push;
      if(dot<0){
        const r=reflectVelocity(c.vx,c.vy,info.nx,info.ny);c.vx=r.x*VISION_BASE.retention;c.vy=r.y*VISION_BASE.retention;
        damageEnemy(enemy,visionCloneDamage(c),false,{hit,owner:c.owner,charge:1,visionClone:true});
      }
    }
    c.x=clamp(c.x,FIELD.left+c.r,FIELD.right-c.r);c.y=clamp(c.y,FIELD.top+c.r,FIELD.bottom-c.r);
    if(state.phase!=='moving')return;
  }
  const friction=Math.exp(-.73*dt);c.vx*=friction;c.vy*=friction;
  c.trail.push({x:c.x,y:c.y,life:.22});
  if(Math.hypot(c.vx,c.vy)<VISION_BASE.minSpeed||!state.enemies.some(standing)){c.done=true;c.vx=0;c.vy=0;}
}
function updateVisionClones(dt){
  if(!state.visionClones?.length)return;
  for(const c of state.visionClones){
    for(const t of c.trail)t.life-=dt;c.trail=c.trail.filter(t=>t.life>0);
    if(c.done){c.fade+=dt;continue;}
    if(state.phase==='moving')stepVisionClone(c,dt);
  }
  state.visionClones=state.visionClones.filter(c=>!c.done||c.fade<VISION_BASE.fade);
}

// ===========================================================================
// パワーチェンジウォール（v31・第20層〜。描画は rendering.js 末尾の drawPowerChangeWalls）
//   ・ステージ（またはエリア）の powerChangeMultipliers=[Lv.1,Lv.2,Lv.3 の倍率] があると、外周の4面すべてがパワーチェンジウォールになる（レーザージェネレーターと同じ「壁そのものが特殊」な型）。
//   ・手番キャラが壁に触れるたびに攻撃力アップの Lv が1つ上がる（Lv.1→2→3）。Lv.3 で触れると Lv.1 に戻る。
//   ・倍率は味方全員の与えるダメージ（直殴り＋友情＋レーザー等）に乗る（battle.js damageEnemy）。HP共有などの反映分には重ねない。
//   ・触れた壁面の数で変わる：同じショットで同じ面に何度触れても変化しない。1手番で変化するのは最大4回。
//   ・Lv はエリアを移っても引き継ぐ（バトル開始時は Lv.1）。ランチャーで発射されたキャラは対象外（手番キャラのみ・Claude の判断）。
// ===========================================================================
const POWER_CHANGE_WALL={maxChanges:4,colors:['#3d8fe8','#e2a81c','#e0473d'],light:['#bfe0ff','#ffe9a3','#ffc0b8']};
function powerChangeMultipliers(){const w=state.waves?.[state.wave];return w?.powerChangeMultipliers??state.stage?.powerChangeMultipliers??null;}
const powerChangeStage=()=>!!powerChangeMultipliers();
function powerChangeLevel(){return state.powerChange?.level||1;}
// 与えるダメージの倍率（パワーチェンジウォールのないステージでは1）
function powerChangeMultiplier(){const m=powerChangeMultipliers();if(!m)return 1;const lv=powerChangeLevel();return m[Math.min(lv,m.length)-1]??1;}
// ショット開始・次の手番の準備・エリア開始で呼ぶ（Lv はそのまま、触れた面と変化回数だけを戻す）
function resetPowerChangeShot(){
  state.powerChange??={level:1};
  state.powerChange.sides=new Set();state.powerChange.changes=0;state.powerChange.flashAt??={};
}
function touchPowerChangeWalls(unit,hitSides){
  if(!powerChangeStage()||unit.launching||unit!==state.units[state.activeUnit])return;
  if(!state.powerChange?.sides)resetPowerChangeShot();
  const pc=state.powerChange;
  for(const side of hitSides){
    if(pc.sides.has(side)||pc.changes>=POWER_CHANGE_WALL.maxChanges)continue;
    pc.sides.add(side);pc.changes++;
    pc.level=pc.level>=3?1:pc.level+1;pc.flashAt[side]=state.clock; // 描画で触れた面を少し光らせる
    const color=POWER_CHANGE_WALL.colors[pc.level-1];
    floatingText(unit.x,unit.y-48,'POWER Lv.'+pc.level+' ×'+powerChangeMultiplier(),color,15);
    ring(unit.x,unit.y,color,62,.4);
    tone(pc.level===1?360:420+pc.level*120,.08,'triangle',.022,0,pc.level===1?240:620+pc.level*140);
  }
}

// ===========================================================================
// カウントブーストウォール（v41・第25層〜。モンスト本家のカウントブーストウォールが元ネタ。描画は rendering.js 末尾の drawCountBoostWalls）
//   ・ステージ（またはエリア）の countBoost={count:各壁の上限回数, multipliers:[1触れ,2触れ,…の倍率]} があると、外周の4面すべてがカウントブーストウォールになる。
//   ・手番キャラが壁に触れるたびに、そのターンの攻撃力（直殴りのみ）がアップする。倍率は触れた合計回数で決まる（第25層：1触れ2倍・2触れ3倍…8触れ9倍）。
//   ・各壁は上限回数まで数える（同じ壁に何度触れてもよい）。残り回数で壁の色が変わり（青4→緑3→黄2→ピンク1）、上限に達した壁は暗いグレーになる（ユーザー指定 12/16）。
//   ・攻撃力アップはそのターンのみ。壁の色と回数は次のターン（ショット開始・次の手番・エリア開始）に元に戻る。
//   ・ランチャーで発射されたキャラは対象外（手番キャラのみ・Claude の判断）。同じ壁の連続判定を防ぐため、同じ面は0.12秒あけて数える。
// ===========================================================================
const COUNT_BOOST_WALL={cooldown:.12,
 colors:['#4a4e57','#f0569a','#f2c21b','#38c25a','#2f7ee8'],   // 残り回数 0（暗いグレー＝上限到達。12/16 ユーザー指定で黒から変更）・1 ピンク・2 黄・3 緑・4 青
 light:['#6d727c','#ffc2dc','#fff0a8','#bff0c8','#bcd8ff']};
function countBoostSettings(){const w=state.waves?.[state.wave];return w?.countBoost??state.stage?.countBoost??null;}
const countBoostStage=()=>!!countBoostSettings();
const countBoostColor=left=>COUNT_BOOST_WALL.colors[Math.max(0,Math.min(left,COUNT_BOOST_WALL.colors.length-1))];
const countBoostLight=left=>COUNT_BOOST_WALL.light[Math.max(0,Math.min(left,COUNT_BOOST_WALL.light.length-1))];
// ショット開始・次の手番の準備・エリア開始で呼ぶ（触れた回数と各壁の残り回数を元に戻す）
function resetCountBoostTurn(){
  const cb=countBoostSettings(),n=cb?.count??2;
  state.countBoost={touches:0,left:{top:n,bottom:n,left:n,right:n},at:{},flashAt:{}};
}
// 手番キャラの攻撃力（直殴り）の倍率。触れていなければ1。
function countBoostMultiplier(owner=state.units?.[state.activeUnit]){
  const cb=countBoostSettings();if(!cb||!state.countBoost?.touches)return 1;
  if(owner&&owner!==state.units[state.activeUnit])return 1;
  const m=cb.multipliers||[];return m[Math.min(state.countBoost.touches,m.length)-1]??1;
}
function touchCountBoostWalls(unit,hitSides){
  if(!countBoostStage()||unit.launching||unit!==state.units[state.activeUnit])return;
  if(!state.countBoost)resetCountBoostTurn();
  const cb=state.countBoost,clock=state.clock||0;
  for(const side of hitSides){
    if(clock-(cb.at[side]??-99)<COUNT_BOOST_WALL.cooldown)continue;
    cb.at[side]=clock;
    if(!(cb.left[side]>0))continue; // 上限に達した（暗いグレーの）壁は数えない
    cb.left[side]--;cb.touches++;cb.flashAt[side]=clock;
    const color=countBoostColor(cb.left[side]+1);
    floatingText(unit.x,unit.y-48,'攻撃力アップ！ ×'+countBoostMultiplier(unit),cb.left[side]?color:'#e0473d',15);
    ring(unit.x,unit.y,color,62,.4);
    tone(480+Math.min(cb.touches,8)*70,.07,'triangle',.022,0,700+Math.min(cb.touches,8)*90);
  }
}

// ===========================================================================
// 味方に触れると撃種が変化（v44・第28層〜。モンスト本家の同名ギミックが元ネタ。ギミック欄は青文字）
//   ・ステージ（またはエリア）の allyTypeChange:true で有効。手番キャラが味方に触れると、反射⇔貫通が入れ替わる。
//   ・各味方につき1ショット1回まで（同じ味方に何度触れても1回。state.touchedAllies の初回接触だけで判定）。
//   ・入れ替わった撃種は次の手番の準備・エリア開始で元の撃種に戻る（撃種変化パネルと同じ）。
// ===========================================================================
function allyTypeChangeActive(){const w=state.waves?.[state.wave];return !!(w?.allyTypeChange??state.stage?.allyTypeChange);}
function allyTypeChangeTouch(unit,ally){
  if(!allyTypeChangeActive()||unit.launching||unit!==state.units[state.activeUnit])return;
  unit.shotType=isPiercing(unit)?'reflect':'pierce';
  const pierce=unit.shotType==='pierce';
  floatingText(unit.x,unit.y-60,'撃種変化 → '+(pierce?'貫通':'反射'),'#3f5fae',16);
  ring(unit.x,unit.y,pierce?'#e8985a':'#6f8fd0',66,.45);ring(ally.x,ally.y,'#8fb0ee',44,.35);
  tone(pierce?680:560,.07,'sine',.022,0,pierce?900:420);
}

// ===========================================================================
// ベクトルウォール（v44・第29層〜。モンスト本家のベクトルウォールが元ネタ。描画は rendering.js 末尾の drawVectorWalls）
//   ・壁の区間 gimmicks.vectorWalls=[{side,start,end}]（top/bottom は x、left/right は y の範囲）。
//   ・手番キャラが触れると、その壁に垂直（90°・盤面の内側）へ向きが変わり、キャラの基本スピード（スピード×11 px/秒＝引っ張り最大の発射速度）の3倍になる。
//     加速は「今の速度の2倍」ではなく「基本スピードの2倍」（ユーザー指定 12/17）。v45（12/17 ユーザー指定）：2倍 → 3倍。
//   ・本家どおり各区間1ターン1回まで（使用済みの区間は通常の壁。ショット開始・次の手番・エリア開始で戻る）。
//   ・ランチャーで発射されたキャラは対象外（手番キャラのみ・Claude の判断）。
// ===========================================================================
const VECTOR_WALL={speedRate:3,colors:{main:'#ff4fc8',light:'#ffc4ef',deep:'#a3127a',used:'#7a7f88'}};
const currentVectorWalls=()=>state.waves?.[state.wave]?.gimmicks?.vectorWalls||[];
function resetVectorWallShot(){state.vectorUsed=new Set();state.vectorFlash={};}
function vectorBaseSpeed(unit){return (390+710)*((unit.speed||100)/100);}
function touchVectorWalls(unit,hitSides){
  const walls=currentVectorWalls();
  if(!walls.length||unit.launching||unit!==state.units[state.activeUnit])return;
  if(!state.vectorUsed)resetVectorWallShot();
  for(const side of hitSides){
    const along=side==='left'||side==='right'?unit.y:unit.x;
    const index=walls.findIndex((w,i)=>w.side===side&&!state.vectorUsed.has(i)&&along>=w.start&&along<=w.end);
    if(index<0)continue;
    state.vectorUsed.add(index);state.vectorFlash[index]=state.clock;
    const speed=vectorBaseSpeed(unit)*VECTOR_WALL.speedRate;
    const n={left:[1,0],right:[-1,0],top:[0,1],bottom:[0,-1]}[side];
    if(speed>Math.hypot(unit.vx,unit.vy))hitStop();
    unit.vx=n[0]*speed;unit.vy=n[1]*speed;
    floatingText(clamp(unit.x,FIELD.left+60,FIELD.right-60),clamp(unit.y-50,FIELD.top+24,FIELD.bottom-24),'VECTOR '+Math.round(speed/11),'#d0279f',16);
    ring(unit.x,unit.y,VECTOR_WALL.colors.main,80,.45);burst(unit.x,unit.y,VECTOR_WALL.colors.main,16,260);
    tone(620,.09,'sawtooth',.02,0,1240);
    return;
  }
}

// ===========================================================================
// 一斉発射式レーザーベース（新ギミック・S-6、ギミック欄は青文字。見た目はモンストの回転式レーザーベースを参考）
// ・手番キャラが踏むと、そのベースが稼働状態になる（入った瞬間だけ反応。発射時に乗っていたベースは一度出てから入り直すと反応）。踏んでいないベースは撃たない。
//   ランチャーで発射されたキャラは踏まない。
// ・稼働中に手番キャラが敵に直接触れると、稼働中の全ベースから「殴った位置（敵の表面の接触点）」へ向けてレーザーを1本ずつ放つ。
//   レーザーは殴った位置を通って盤面の端まで届き、線上の敵すべてに当たる（弱点を通れば弱点倍率）。
// ・1つのベースから撃てるのは最大4回（LASER_BASE.maxShots）。4回撃つと使用済み（暗い表示）になり、稼働数に数えない。
// ・威力＝手番キャラの攻撃力×攻撃力アップ×ステージの laserBaseMultiplier（S-6 は100）×稼働数の倍率。
//   稼働数の倍率：1つ＝1倍、2つ＝1.5倍、3つ＝2倍…（ステージの laserBaseStep。既定0.5ずつ）。レーザーの太さも稼働数で太くなる。
//   レーザージェネレーターと同じく友情扱いのダメージ（キラー等は命中時に適用・フォトンは適用しない・制限敵の軽減なし）。
// ・稼働状態と使用回数は毎ショット（手番ごと）にリセットする（Claude の判断。ビジョンベースと同じ）。
// 描画は rendering.js 末尾の drawLaserBase。ステージ側は gimmicks.laserBases=[{x,y,r}] とステージ（またはエリア）の laserBaseMultiplier・laserBaseStep。
// ===========================================================================
const LASER_BASE={r:30,maxShots:4,step:.5,thickness:[18,12,96],color:'#e0473d',light:'#ffb59a'}; // thickness=[1つの時の太さ, 1つ増えるごとの太さ, 上限]
const currentLaserBases=()=>state.waves?.[state.wave]?.gimmicks?.laserBases||[];
function laserBaseMultiplier(){const w=state.waves?.[state.wave];return w?.laserBaseMultiplier??state.stage?.laserBaseMultiplier??1;}
function laserBaseScale(count){const w=state.waves?.[state.wave],step=w?.laserBaseStep??state.stage?.laserBaseStep??LASER_BASE.step;return 1+step*Math.max(0,count-1);}
function laserBaseThickness(count){const [base,add,max]=LASER_BASE.thickness;return Math.min(max,base+add*Math.max(0,count-1));}
// 稼働中（踏まれていて、まだ4回撃っていない）のベース番号
function activeLaserBases(){const b=state.laserBase;return b?[...b.active].filter(i=>(b.shots.get(i)||0)<LASER_BASE.maxShots):[];}
function resetLaserBaseShot(){
  const active=state.units?.[state.activeUnit],bases=currentLaserBases();
  // 砲身の向き（aim）はショットが変わっても残す：最後に撃った方向を向いたまま。エリアが変わると最初の上向きに戻る（12/23 ユーザー指定で回転を廃止）
  state.laserBase={active:new Set(),shots:new Map(),aim:state.laserBase?.aim||new Map(),inside:new Set(active?bases.map((p,i)=>panelTouch(active,{...p,r:p.r??LASER_BASE.r})?i:-1).filter(i=>i>=0):[])};
}
// レーザーベースの色：手番キャラのキャラカラー（12/21 ユーザー指定）。light はそれを白に寄せた色（光の粒用）
function laserBaseColor(){const c=state.units?.[state.activeUnit]?.color;return /^#[0-9a-f]{6}$/i.test(c||'')?c:LASER_BASE.color;}
function laserBaseLight(){const c=laserBaseColor(),v=[1,3,5].map(k=>Math.round(parseInt(c.slice(k,k+2),16)*.45+255*.55));return '#'+v.map(n=>n.toString(16).padStart(2,'0')).join('');}
function touchLaserBases(unit){
  const bases=currentLaserBases();
  if(!bases.length||state.phase!=='moving'||unit.launching||unit!==state.units[state.activeUnit]||state.unitStopped)return;
  if(!state.laserBase)resetLaserBaseShot();
  bases.forEach((p,i)=>{
    if(!panelTouch(unit,{...p,r:p.r??LASER_BASE.r})){state.laserBase.inside.delete(i);return;}
    if(state.laserBase.inside.has(i))return;
    state.laserBase.inside.add(i);
    if(state.laserBase.active.has(i))return;
    state.laserBase.active.add(i);
    const n=activeLaserBases().length;
    ring(p.x,p.y,laserBaseColor(),64,.45);burst(p.x,p.y,laserBaseLight(),12,180);
    floatingText(p.x,p.y-42,'LASER BASE '+n+'基 ×'+(+laserBaseScale(n).toFixed(2)),laserBaseColor(),14);tone(520+n*60,.09,'square',.02,0,980+n*60);
  });
}
// 手番キャラが敵に直接触れた時：稼働中の全ベースから接触点へ向けてレーザーを放つ（敵へのダメージはその場で与える）
function touchLaserBaseEnemy(unit,enemy,info,launched){
  if(launched||unit!==state.units[state.activeUnit]||!state.laserBase)return;
  const firing=activeLaserBases();if(!firing.length)return;
  const bases=currentLaserBases(),count=firing.length,scale=laserBaseScale(count),thickness=laserBaseThickness(count);
  const point={x:unit.x-info.nx*unit.r,y:unit.y-info.ny*unit.r};
  const damage=Math.round(effectiveAttack(unit)*(state.atkUp||1)*laserBaseMultiplier()*scale);
  for(const i of firing){
    const b=bases[i],dx=point.x-b.x,dy=point.y-b.y;if(Math.hypot(dx,dy)<1)continue;
    state.laserBase.shots.set(i,(state.laserBase.shots.get(i)||0)+1);state.laserBase.aim.set(i,Math.atan2(dy,dx));
    const from={x:b.x+dx/Math.hypot(dx,dy)*(b.r??LASER_BASE.r),y:b.y+dy/Math.hypot(dx,dy)*(b.r??LASER_BASE.r)},to=rayEnd(b.x,b.y,dx,dy);
    for(const e of state.enemies){
      if(!targetable(e)||enemyGap(e,from,to)>thickness/2)continue;
      damageEnemy(e,damage,true,{charge:.6,laserGenerator:true,owner:unit,hit:{from,to,radius:thickness/2}});
    }
    state.beams.push({x1:from.x,y1:from.y,x2:to.x,y2:to.y,color:laserBaseColor(),width:thickness,coreWidth:thickness*.3,life:.3,max:.3,laserBase:true});
    burst(b.x,b.y,laserBaseLight(),6,120);
    if((state.laserBase.shots.get(i)||0)>=LASER_BASE.maxShots)floatingText(b.x,b.y-40,'使用済み','#6b6f76',12);
  }
  floatingText(point.x,point.y-30,'LASER ×'+count,laserBaseColor(),14);state.shake=Math.max(state.shake,2+count*.5);tone(300+count*40,.16,'sawtooth',.026,0,120);
}

// ===========================================================================
// パワーバトン（新ギミック・第33層、ギミック欄は青文字。モンスト本家の同名ギミックが元ネタ）
//   ・ステージ（またはエリア）の batonMultiplier（倍率）があると有効。第33層は100倍。
//   ・ステージ開幕に頭上からバトンが降ってきて、最初の手番キャラが持つ。持てるのは1体だけで、エリアが進んでも持ち主はそのまま。
//   ・持っているキャラの与えるダメージ（直殴り・友情コンボの両方）が倍率ぶん上がる。判定は battle.js の damageEnemy（batonMultiplier）。
//   ・手番キャラが味方に触れると、その味方へ渡す。手番キャラが持っていない時は、持ち主に触れると受け取る（本家と同じ）。
//     手番キャラがバトンを持つターンは1回、持っていないターンは2回まで受け渡せる（ユーザー指定）。
//     渡すのは友情コンボが発動する直前なので、受け取った味方の友情コンボから倍率が乗る。
//   ・ランチャーで発射されたキャラは受け渡しをしない（Claude の判断）。
// 描画は rendering.js 末尾の drawBatonCrest（持ち主の飾り）／drawPowerBaton（降ってくる・渡している途中のバトン）。
// ===========================================================================
const POWER_BATON={fallDelay:.35,fall:.75,pass:.28,colors:{main:'#ffb92e',light:'#fff1b8',deep:'#b8700a'}};
function batonStageMultiplier(){const w=state.waves?.[state.wave];return w?.batonMultiplier??state.stage?.batonMultiplier??0;}
function setupPowerBaton(){
  if(!batonStageMultiplier()){state.powerBaton=null;return;}
  if(state.powerBaton)resetPowerBatonTurn(state.units[state.activeUnit]);
  else state.powerBaton={holder:state.units[state.activeUnit].id,passes:0,limit:1,fall:-POWER_BATON.fallDelay,pass:null};
}
function resetPowerBatonTurn(unit=state.units[state.activeUnit]){if(state.powerBaton){state.powerBaton.passes=0;state.powerBaton.limit=holdsBaton(unit)?1:2;}}
function holdsBaton(unit){return !!unit&&!!state.powerBaton&&state.powerBaton.holder===unit.id;}
function batonMultiplier(owner){return holdsBaton(owner)&&!powerDowned(owner)?batonStageMultiplier():1;}
function passPowerBaton(unit,ally){
  const b=state.powerBaton;
  if(!b||(b.passes||0)>=b.limit||unit.launching||unit!==state.units[state.activeUnit])return;
  const from=holdsBaton(unit)?unit:holdsBaton(ally)?ally:null;if(!from)return;
  const to=from===unit?ally:unit;
  b.passes=(b.passes||0)+1;b.holder=to.id;b.fall=null;b.pass={x:from.x,y:from.y,age:0};
  ring(from.x,from.y,POWER_BATON.colors.light,46,.3);
  floatingText(to.x,to.y-64,'パワーバトン ×'+batonStageMultiplier(),'#d98a00',16);
  tone(620,.1,'triangle',.028,0,1240);
}
function updatePowerBaton(dt){
  const b=state.powerBaton;if(!b)return;
  if(b.pass&&(b.pass.age+=dt)>=POWER_BATON.pass){b.pass=null;const u=state.units.find(holdsBaton);if(u){ring(u.x,u.y,POWER_BATON.colors.main,72,.4);burst(u.x,u.y,POWER_BATON.colors.main,14,190);}}
  if(b.fall!==null&&(b.fall+=dt)>=POWER_BATON.fall){
    b.fall=null;const u=state.units.find(holdsBaton);if(!u)return;
    ring(u.x,u.y,POWER_BATON.colors.main,95,.55);burst(u.x,u.y,POWER_BATON.colors.main,22,240);
    floatingText(u.x,u.y-64,'パワーバトン ×'+batonStageMultiplier(),'#d98a00',17);tone(480,.18,'triangle',.03,0,1080);
  }
}

// ===========================================================================
// パワーエリアショット（新ギミック・第34層、ギミック欄は青文字。モンスト本家のエレメントショットが元ネタ）
//   ・ステージ（またはエリア）の powerAreaShot={multiplier:倍率, radius:エリアの半径} で有効。第34層は120倍・半径115（中ぐらい）。
//   ・引っぱると、キャラの矢印とは別にパワーエリアショットの矢印が出る。向きは引っぱりの長さで変わる：
//     短い＝キャラの矢印の右90° → 長くするほど時計回りに後ろ（反対側）を通って → 最大＝左90°（本家と同じ、反対側の半円の範囲）。
//   ・発射と同時にパワーボールがその向きへ飛び、壁で反射する。最初に触れた敵の、触れた位置を中心に円形のパワーエリアが開く（1ショット1回）。敵に当たらなければ開かない。
//     重力バリア・減速などのギミックの影響は受けず、ブロックは通り抜ける。透明化中の敵には当たらない（Claude の判断）。
//   ・キャラの中心がエリアの中にある間、そのキャラの与えるダメージ（直殴り・友情コンボの両方）が倍率ぶん上がる（既存のパワーエリアと同じ判定。battle.js の powerAreaMultiplier）。
//   ・エリアはそのショットの間だけ（敵のターンに入ると消える）。
// 描画は rendering.js 末尾の drawPowerAreaShot（エリアと弾）／drawPowerShotArrow（矢印）。
// ===========================================================================
const POWER_AREA_SHOT={ball:13,speed:3000,radius:115,arrowFrom:.12,arrowTo:.94,grow:.22,fade:.35,colors:{main:'#ff9d2e',light:'#ffe9a8',deep:'#c4560e'}};
function powerAreaShotSettings(){const w=state.waves?.[state.wave];return w?.powerAreaShot??state.stage?.powerAreaShot??null;}
function resetPowerAreaShot(){state.powerShot=null;}
// 矢印の向き（ラジアン）。dx,dy＝キャラが飛ぶ向き、power＝引っぱりの長さ（0〜1）
function powerShotAngle(dx,dy,power){
  const k=clamp((power-POWER_AREA_SHOT.arrowFrom)/(POWER_AREA_SHOT.arrowTo-POWER_AREA_SHOT.arrowFrom),0,1);
  return Math.atan2(dy,dx)+Math.PI/2+Math.PI*k;
}
function firePowerAreaShot(unit,dx,dy,power){
  if(!powerAreaShotSettings()){state.powerShot=null;return;}
  const a=powerShotAngle(dx,dy,power),v=POWER_AREA_SHOT.speed;
  state.powerShot={ball:{x:unit.x,y:unit.y,r:POWER_AREA_SHOT.ball,vx:Math.cos(a)*v,vy:Math.sin(a)*v,trail:[]},area:null};
  ring(unit.x,unit.y,POWER_AREA_SHOT.colors.main,58,.3);tone(760,.08,'sine',.02,0,1180);
}
function updatePowerAreaShot(dt){
  const s=state.powerShot;if(!s)return;
  if(s.area)s.area.age+=dt;
  const b=s.ball;if(!b)return;
  const steps=Math.max(1,Math.ceil(POWER_AREA_SHOT.speed*dt/8)),step=dt/steps;
  for(let i=0;i<steps;i++){
    b.x+=b.vx*step;b.y+=b.vy*step;
    if(i%3===0){b.trail.push({x:b.x,y:b.y});if(b.trail.length>14)b.trail.shift();}
    if(b.x<FIELD.left+b.r||b.x>FIELD.right-b.r){b.vx*=-1;b.x=clamp(b.x,FIELD.left+b.r,FIELD.right-b.r);ring(b.x,b.y,POWER_AREA_SHOT.colors.light,24,.2);}
    if(b.y<FIELD.top+b.r||b.y>FIELD.bottom-b.r){b.vy*=-1;b.y=clamp(b.y,FIELD.top+b.r,FIELD.bottom-b.r);ring(b.x,b.y,POWER_AREA_SHOT.colors.light,24,.2);}
    if(state.enemies.some(e=>standing(e)&&!e.transparent&&contactEnemy(b,e))){
      const set=powerAreaShotSettings(),r=set.radius??POWER_AREA_SHOT.radius;
      s.ball=null;s.area={x:b.x,y:b.y,r,age:0};
      ring(b.x,b.y,POWER_AREA_SHOT.colors.main,r+22,.45);burst(b.x,b.y,POWER_AREA_SHOT.colors.main,24,300);
      floatingText(b.x,clamp(b.y-r-8,FIELD.top+20,FIELD.bottom),'POWER AREA ×'+set.multiplier,'#d9700f',16);tone(320,.22,'triangle',.032,0,900);
      return;
    }
  }
}
// ショットが終わったら、弾もエリアも消える（薄れていく間は倍率なし）
function endPowerAreaShot(){const s=state.powerShot;if(!s)return;s.ball=null;if(s.area)s.area.endedAt=state.clock;}
function powerShotAreaAt(unit){const a=state.powerShot?.area;return !!a&&a.endedAt===undefined&&Math.hypot(unit.x-a.x,unit.y-a.y)<=a.r;}

// ===========================================================================
// リング（12/23・第38層〜。モンスト本家の「リング」が元ネタ。描画は rendering.js 末尾の drawRing）
//   ・ステージ（またはエリア）の ringMultipliers=[青,黄,赤 の倍率] があると、味方全員にリングが付く（開幕は全員青）。
//   ・手番キャラが味方に触れるたびに、触れた側・触れられた側の両方のリングが 青→黄→赤→青… と変わる（本家と同じ）。回数の上限はなく、同じ味方でも離れてから触れ直せば変わる。
//   ・倍率はリングの持ち主が与えるダメージ（直殴り・友情コンボ）に乗る（battle.js damageEnemy）。友情は色が変わった後の倍率。
//   ・色は次のターン・次のエリアへ引き継ぐ（Claude の判断）。
// ===========================================================================
const RING_COLORS=['#3d8bff','#ffc928','#ff4637'];
function ringMultipliers(){const w=state.waves?.[state.wave];return w?.ringMultipliers??state.stage?.ringMultipliers??null;}
function ringMultiplier(owner){const m=ringMultipliers();return m&&owner&&!powerDowned(owner)?m[owner.ring||0]??1:1;}
function setupRings(){for(const u of state.units)u.ring=ringMultipliers()?u.ring||0:0;}
function turnRings(unit,ally){
  const m=ringMultipliers();if(!m)return;
  for(const u of [unit,ally]){
    u.ring=((u.ring||0)+1)%m.length;u.ringAt=state.clock;
    floatingText(u.x,u.y-50,'RING ×'+m[u.ring],RING_COLORS[u.ring],15);ring(u.x,u.y,RING_COLORS[u.ring],58,.35);
  }
  tone([360,520,700][unit.ring],.08,'triangle',.022,0,[260,700,980][unit.ring]);
}

// ===========================================================================
// バニッシュボックス（12/23・第39層〜。モンスト本家の同名ギミックが元ネタ。描画は rendering.js 末尾の drawVanishBoxes）
//   ・gimmicks.vanishBoxes=[{x,y,w,h}]。ブロックと同じ当たり判定で跳ね返る。アンチブロックでもすり抜けない（Claude の判断）。
//   ・手番キャラが触れた順番が最後だったボックスが、次のターンの間だけ消え、その次のターンに戻る。何も触れなければ何も消えない。
//   ・触れた判定は各ボックス1ターンに1回だけ（2回目以降に触れても順番は変わらない）。最後に触れたボックスは赤く光る。
//   ・消えたボックスが戻る時に重なっているキャラは、一度外へ出るまでぶつからない（ブロックと同じ扱い）。
//   state.vanish={boxes, touched:触れたボックスの番号（触れた順）, gone:このターン消えている番号, at:触れた・切り替わった時刻}
// ===========================================================================
function setupVanishBoxes(g){state.vanish={boxes:g.vanishBoxes||[],touched:[],gone:null,at:-10};resetVanishGrace();}
function resetVanishGrace(){for(const u of state.units)u.vanishGrace=new Set(state.vanish.boxes.map((b,i)=>overlapsBlock(u,b)?i:-1).filter(i=>i>=0));}
function activeVanishBoxes(){const v=state.vanish;return v?v.boxes.filter((_,i)=>i!==v.gone):[];}
function nextVanishTurn(){
  const v=state.vanish;if(!v?.boxes.length)return;
  v.gone=v.touched.at(-1)??null;v.touched=[];v.at=state.clock;resetVanishGrace();
  if(v.gone!==null){const b=v.boxes[v.gone];floatingText(b.x+b.w/2,b.y+b.h/2,'VANISH','#e0535c',14);}
}
function applyVanishBoxes(unit,launched=false){
  const v=state.vanish;if(!v?.boxes.length)return;
  for(let i=0;i<v.boxes.length;i++){
    if(i===v.gone)continue;const b=v.boxes[i];
    if(unit.vanishGrace?.has(i)){if(!overlapsBlock(unit,b))unit.vanishGrace.delete(i);else continue;}
    const hit=boxNormal(unit,b);if(!hit)continue;
    unit.x+=hit.nx*hit.push;unit.y+=hit.ny*hit.push;
    const dot=unit.vx*hit.nx+unit.vy*hit.ny;if(dot>=0)continue;
    unit.vx-=2*dot*hit.nx;unit.vy-=2*dot*hit.ny;unit.enemyContacts?.clear(); // ループヒット：ブロックと同じ
    burst(unit.x,unit.y,'#c9ced8',3,45);
    if(launched||v.touched.includes(i))continue;
    v.touched.push(i);v.at=state.clock;tone(300,.07,'square',.014,0,190);
  }
}

// ===========================================================================
// ウォールカウントコンテナ（12/26・第43層〜。モンスト本家の「ウォールカウントアタック」が元ネタ。描画は rendering.js 末尾の drawWallCountContainers）
//   ・gimmicks.wallCountContainers=[{x,y,r,n}]。フォトンコンテナと同じ四角い当たり判定で跳ね返る。
//   ・手番キャラが各壁に初めて触れるたびに、全てのコンテナのカウントが1減る（1ターンに各壁1回＝最大4）。
//   ・0になった瞬間、エリア全体の敵の防御がダウンする。倍率はステージ（またはエリア）の wallCountMultiplier。効果はそのターンの間（Claude の仮決め）。
//   ・0になる前に手番キャラがコンテナに触れると、そのコンテナだけ、そのターンのカウントが止まる。
//   ・減ったカウントは次のターンも続く。0になったものは次のターンに元のカウントへ戻る。
//   state.wallCount={full:元のカウント, left:残り, stopped:止まっているコンテナの番号, sides:このターンに触れた壁, at:最後に減った時刻}
// ===========================================================================
const WALL_COUNT_DEFAULT_MULTIPLIER=5;
function wallCountMultiplier(){const w=state.waves?.[state.wave];return w?.wallCountMultiplier??state.stage?.wallCountMultiplier??WALL_COUNT_DEFAULT_MULTIPLIER;}
function setupWallCounts(g){const full=(g.wallCountContainers||[]).map(c=>c.n);state.wallCount={full,left:[...full],stopped:new Set(),sides:new Set(),at:-10};}
function nextWallCountTurn(){
  const w=state.wallCount;if(!w?.full.length)return;
  w.left=w.left.map((n,i)=>n>0?n:w.full[i]);w.stopped=new Set();w.sides=new Set();
}
function touchWallCounts(unit,hitSides){
  const w=state.wallCount;if(!w?.full.length)return;
  for(const side of hitSides){
    if(w.sides.has(side))continue;w.sides.add(side);
    let changed=false,zero=false;
    w.left.forEach((n,i)=>{if(n<=0||w.stopped.has(i))return;w.left[i]=n-1;changed=true;if(n===1)zero=true;});
    if(changed){w.at=state.clock;tone(620+w.sides.size*90,.06,'triangle',.02,0,820+w.sides.size*90);}
    if(zero){
      applyEnemyEffect({type:'defenseDown',targets:'all',multiplier:wallCountMultiplier(),thisTurn:true},unit);
      state.shake=Math.max(state.shake,5);tone(180,.3,'sawtooth',.03,0,90);
    }
  }
}
function stopWallCount(unit,index){
  const w=state.wallCount;if(!w||unit.launching||unit!==state.units[state.activeUnit]||w.stopped.has(index)||!(w.left[index]>0))return;
  w.stopped.add(index);tone(240,.09,'square',.016,0,150);
}

// ===========================================================================
// 減攻壁（12/28・第46層〜。ギミック欄は赤文字。壁の描画は rendering.js の drawHazardWall）
//   ・壁の区間 gimmicks.powerDownWalls=[{side,start,end}]（ダメージウォール・減速壁と同じ書き方）。
//   ・触れたキャラの与えるダメージ（直殴り・友情）が −90% になる。1回で下がりきり、何度触れてもそれ以上は下がらない。
//   ・触れるたびに、そのキャラにかかっている攻撃力アップを打ち消す（clearAttackBoosts）。触れた後に踏んだ剣パネルなどは、次に触れるまで有効。
//   ・持っているだけで続く攻撃力アップ（パワーバトン・リング・パワーチェンジウォール・ウォールブースト・スピード低下）は、ダウン中は乗らない。
//   ・効果はそのキャラの次の手番が回ってくるまで続く（endPowerDown。エリアをまたいでも続く）。ランチャーで発射されたキャラも対象。
//   ・「−90%」の表示（powerDownLabel）は触れたショットの間だけ。その後は紫の輪だけが残る。
//   ・アンチ（apdw）で無効。超アンチ（sapdw）は無効＋そのショット中の攻撃力＋100＋1回加速（どちらも1ショット1回）。
// ===========================================================================
const POWER_DOWN_WALL={rate:.1,attack:100,color:'#8a3fd1',deep:'#3d1470'};
const powerDowned=unit=>!!unit?.powerDown;
const powerDownMultiplier=owner=>powerDowned(owner)?POWER_DOWN_WALL.rate:1;
function resetPowerDownShot(){state.allyTouchLost=0;for(const u of state.units)u.powerDownLabel=false;}
function endPowerDown(unit){unit.powerDown=false;}
function clearAttackBoosts(unit){
  unit.weakAttack=unit.superWallAttack=unit.lineStacks=0;unit.itemSword=null;unit.swordBoost=1;unit.ultAtkUp=1;unit.ultKillAtk=0;
  unit.powerUpWalls?.clear();unit.enemyPowerContacts?.clear();
  if(unit.launching||unit!==state.units[state.activeUnit])return; // 以下は手番キャラの攻撃力アップ
  state.swordBonus=0;state.atkUp=1;state.waterPower=false;state.allyTouchLost=state.touchedAllies?.size||0;
  if(state.countBoost)state.countBoost.touches=0;
  if(state.ult){state.ult.kamuiWalls=state.ult.crunchTouches=0;if(state.ult.nosAtk)state.ult.nosAtk='lost';}
}
function touchPowerDownWalls(unit,hitSides){
  for(const w of state.waves[state.wave].gimmicks?.powerDownWalls||[]){
    const along=w.side==='left'||w.side==='right'?unit.y:unit.x;
    if(!hitSides.includes(w.side)||along<w.start||along>w.end)continue;
    superOnce(unit,'sapdw',()=>{unit.superWallAttack=(unit.superWallAttack||0)+POWER_DOWN_WALL.attack;superAccelerate(unit);floatingText(unit.x,unit.y-62,'ATK +'+POWER_DOWN_WALL.attack,POWER_DOWN_WALL.color,14);});
    if(hasAbility(unit,'apdw'))return;
    clearAttackBoosts(unit);
    if(!unit.powerDownLabel){unit.powerDown=unit.powerDownLabel=true;floatingText(unit.x,unit.y-48,'POWER DOWN −90%',POWER_DOWN_WALL.color,15);tone(300,.16,'sawtooth',.02,0,110);}
    ring(unit.x,unit.y,POWER_DOWN_WALL.color,58,.4);
    return;
  }
}
