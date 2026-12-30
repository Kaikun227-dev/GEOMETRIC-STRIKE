'use strict';
// 敵ギミックのデータ処理。targets は敵の key 配列、all、nonRestriction、nonSkull（ドクロ持ち以外）、または {group}。
// 撃破後の残り（12/28 ユーザー指定）：ダメージでHPが0になった雑魚・中ボスは、LINGER 秒だけ盤面に残る（enemy.linger＝残り秒数。battle.js の damageEnemy で始まる）。
// 撃破の効果（ドクロ・クロスドクロ・撤退・得点など）はHPが0になった瞬間に1回だけ。alive はその時点で false になり、残っている間は体の当たり判定とダメージだけが続く。
const LINGER=1;
const standing=e=>!!e&&(e.alive||e.linger>0);
// 友情・爆風などが当たる敵：盤面に立っていて（撃破後の残りも含む）、透明でなく、剣持ち敵（ダメージ無効）でもない敵。
const targetable=e=>standing(e)&&!e.transparent&&!e.sword;
// 友情などが狙う敵：生きている敵を優先し、いなければ撃破後の残りを狙う。
function aimTargets(){const pool=state.enemies.filter(targetable),living=pool.filter(e=>e.alive);return living.length?living:pool;}
function createEnemyRuntime(enemy,index,wave){
  if(enemy.sword||enemy.restriction)enemy={...enemy,shape:'circle',sides:0}; // 剣持ち敵・制限敵（反射制限／貫通制限）の見た目は常に円（12/26 ユーザー指定）
  const attacks=(enemy.attacks||[]).map((a,j)=>({...a,...(a.kind==='move'||a.kind==='march'&&a.to?{route:[{x:enemy.x,y:enemy.y},...(a.path||[a.to])],index:0,dir:1}:{}),remaining:a.countdown??(enemy.countdown||2)+j,interval:a.interval??(enemy.boss?3+j:2+index%2)}));
  const openingTransparent=!!enemy.startTransparent;
  return {...enemy,id:`w${wave}e${index}`,key:enemy.key||`enemy-${index}`,maxHp:enemy.hp,alive:true,transparent:openingTransparent,initialTransparent:openingTransparent,stealthManaged:!!enemy.stealthManaged||openingTransparent,layers:enemy.layerGuard||0,flash:0,hitAt:-100,rotation:index*.2,weakStep:0,weakHitStep:0,
    ...(enemy.weakPoint?.angles?.length>1?{weakAngles:[...enemy.weakPoint.angles]}:{}),weakPoint:initialWeakPoint(enemy),attacks,countdown:attacks.length?Math.min(...attacks.map(a=>a.remaining)):0};
}
const CONVERGENCE_MULTIPLIERS=[3,6,40];
const CONVERGENCE_COLORS=['#477bd8','#ef8c21','#ed4147'];
function resetConvergenceWeakPoints(){
 for(const e of state.enemies)if(e.convergenceWeak){e.convergenceGone=new Set();e.convergenceLevel=e.convergenceWeak.startLevel??0;e.weakPoint={angle:e.convergenceWeak.angles[0],radius:15};}
}
function consumeConvergenceWeakPoint(enemy,hit){
 const w=weakPositions(enemy).find(w=>weakHitOverlaps(w,hit));if(!w)return;
 enemy.convergenceGone??=new Set();enemy.convergenceGone.add(w.convergenceIndex);
 enemy.convergenceLevel=Math.min(2,(enemy.convergenceLevel??enemy.convergenceWeak.startLevel??0)+1);
 if(enemy.convergenceGone.size===enemy.convergenceWeak.angles.length)enemy.weakPoint=null;
}
function initialWeakPoint(enemy){
  if(enemy.weakEnabled===false)return null;
  if(enemy.convergenceWeak)return {angle:enemy.convergenceWeak.angles[0],radius:15};
  if(enemy.internalWeak)return {internal:true,angle:0,radius:enemy.weakRadius??12};
  if(enemy.weakPoint){const {angles,...w}=enemy.weakPoint;return angles?.length?{...w,angle:angles[0]}:w;} // 複数の弱点（angles）は交互に出す（v22。weakAngles は createEnemyRuntime で設定）
  return enemy.boss?{angle:enemy.weakAngles?.[0]??enemy.weakAngle??Math.PI/2,radius:15}:null;
}
function enemyWeakMultiplier(enemy){return enemy.convergenceWeak?(enemy.convergenceWeak.multipliers??CONVERGENCE_MULTIPLIERS)[enemy.convergenceLevel??enemy.convergenceWeak.startLevel??0]:Math.max(1,enemy.weakMultiplier??state.waves[state.wave].weakMultiplier??state.stage.weakMultiplier??3);}
function currentPhotonMultiplier(){return Math.max(1,state.waves[state.wave].photonMultiplier??state.stage.photonMultiplier??2);}
function isRestrictedContact(unit,enemy){return !!enemy.restriction&&(isPiercing(unit)?enemy.restriction==='pierce':enemy.restriction==='reflect');}
function contactRetention(unit,enemy){return bubblyRelax(unit,isRestrictedContact(unit,enemy)?.10:enemyHitRetention(unit));}
function enemyRestrictionMultiplier(enemy,owner,friendship){
  if(!enemy.restriction)return 1;
  if(friendship)return .05;
  return owner&&!isRestrictedContact(owner,enemy)?10:.15;
}
function selectEffectTargets(selector){
  if(selector==='all')return state.enemies.slice();
  if(selector==='nonRestriction')return state.enemies.filter(e=>!e.restriction);
  if(selector==='nonSkull')return state.enemies.filter(e=>!e.skullEffects?.length);
  if(selector&&typeof selector==='object'&&!Array.isArray(selector))return state.enemies.filter(e=>e.crossSkull===selector.group);
  const keys=new Set(Array.isArray(selector)?selector:selector?[selector]:[]);
  return state.enemies.filter(e=>keys.has(e.key)||keys.has(e.id));
}
function allowSpawnExit(enemy){
  for(const u of state.units){u.enemyContacts?.delete(enemy.id);if(enemyOverlaps(u,enemy)){if(!u.spawnOverlaps)u.spawnOverlaps=new Set();u.spawnOverlaps.add(enemy.id);}}
}
function reviveEnemies(targets,hpRatio=1,restoreRetreat=true,limit=Infinity){
  let revived=0;
  for(const e of selectEffectTargets(targets)){
    if(e.alive||e.cannotRevive||revived>=limit)continue;revived++;e.alive=true;e.linger=0;e.layers=e.layerGuard||0;e.poisonTurns=0;e.burnTurns=0;if(!restoreRetreat)e.retreatWhenAlone=false;e.hp=Math.max(1,Math.round(e.maxHp*clamp(hpRatio,.01,1)));e.flash=.3;e.hitAt=-100;
    e.transparent=!!(e.initialTransparent??e.startTransparent);e.stealthManaged=!!e.stealthManaged||e.transparent||!!state.waves[state.wave].gimmicks?.transPanels?.length;
    for(const a of e.attacks)a.remaining=a.countdown??a.interval;e.countdown=e.attacks.length?Math.min(...e.attacks.map(a=>a.remaining)):0;
    allowSpawnExit(e);ring(e.x,e.y,'#68b9a3',e.r+38,.7);floatingText(e.x,e.y-e.r-25,'REVIVE','#449881',13);
  }
}
function clearAttackUp(e){e.attackUp=1;delete e.attackExpiresAt;}
function applyEnemyEffect(effect,source){
  if(!effect)return;
  if(effect.type==='toggleWeak'){
    for(const e of selectEffectTargets(effect.targets||'all')){
      if(!e.alive||!e.toggleWeakPoint)continue;
      e.weakPoint=e.weakPoint?null:{...e.toggleWeakPoint};
      floatingText(e.x,e.y-e.r-30,e.weakPoint?'WEAK ON':'WEAK OFF','#b48b27',13);
      ring(e.x,e.y,e.weakPoint?'#e1b327':'#8c83a6',e.r+20,.3);
    }return;
  }
  if(effect.type==='enableCounter'){
    source.counterEffects=source.timedCounterEffects||[];
    source.counterExpiresAt=state.turn+(effect.durationTurns??1)+1;
    floatingText(source.x,source.y-source.r-30,'反撃モード','#548dbb',15);return;
  }
  if(effect.type==='retreat'){
    for(const e of selectEffectTargets(effect.targets)){e.cannotRevive=true;if(!e.alive)continue;e.alive=false;e.hp=0;e.retreated=true;floatingText(e.x,e.y-45,'撤退','#7c92a8',17);ring(e.x,e.y,'#8da6c3',95,.6);resolveEnemyDefeat(e);}return;
  }
  if(effect.type==='reveal'){
    for(const e of selectEffectTargets(effect.targets)){e.transparent=false;e.startTransparent=false;e.stealthManaged=false;delete e.transparentExpiresAt;allowSpawnExit(e);}return;
  }
  // keep：ターン経過では解除しない透明化。durationTurns 指定時は期限まで持続する。
  if(effect.type==='transparent'){
    for(const e of effect.targets?selectEffectTargets(effect.targets):[source]){
      if(!e.alive)continue;e.transparent=true;
      if(effect.durationTurns!==undefined){
        e.stealthManaged=true;
        e.transparentExpiresAt=Math.max(e.transparentExpiresAt||0,state.turn+effect.durationTurns+1);
      }else if(effect.keep)e.stealthManaged=true;
    }return;
  }
  if(effect.type==='counterShot'){
    const target=state.units[state.activeUnit];
    ring(source.x,source.y,'#d96f6b',120,.4);burst(source.x,source.y,'#d96f6b',12,125);
    floatingText(source.x,source.y-source.r-34,'COUNTER SHOT','#c65e55',13);
    damageTeam(effect.damage??420,source.x,source.y,target);
    return;
  }
  if(effect.type==='heartPanel'){
    const p={r:26,...effect.panel};p.id=p.id||'heart-'+source.key;
    if(!state.heartPanels.some(q=>q.id===p.id)){state.heartPanels.push(p);ring(p.x,p.y,'#e68cad',80,.6);floatingText(p.x,p.y-38,'HEART PANEL','#cf628e',13);}
    return;
  }
  if(effect.type==='revive'){
    let targets=effect.targets;
    // 'others'：自分・ボス・中ボス以外の雑魚。倒れている敵からランダムに最大 limit 体を蘇生する。
    if(targets==='others')targets=state.enemies.filter(e=>e!==source&&!e.boss&&!e.midBoss&&!e.alive&&!(effect.skipRestricted&&e.restriction)).sort(()=>Math.random()-.5).map(e=>e.id);
    reviveEnemies(targets,effect.hpRatio,effect.restoreRetreat!==false,effect.limitMax?effect.limit+Math.floor(Math.random()*(effect.limitMax-effect.limit+1)):effect.limit??Infinity);return; // limitMax：limit〜limitMax 体のランダム（第39層）
  }
  // ホーミング：この敵の位置からホーミングを count 発（第32層の濃紫のドクロ）。1発の威力は通常の敵の攻撃と同じ計算
  if(effect.type==='homing'){
    ring(source.x,source.y,'#e88478',110,.5);floatingText(source.x,source.y-source.r-34,'HOMING ×'+(effect.count??12),'#c65e55',14);
    spawnHoming('enemy',source,state.units,{count:effect.count??12,damage:(370+state.wave*70)*(effect.mult??.16)*enemyDamageMultiplier(source),color:'#e88478',speed:380});return;
  }
  if(effect.type==='photons'){scatterPickups('photon',effect.count??6);return;}
  if(effect.type==='summon'){
    for(const key of effect.keys||[]){
      const old=state.enemies.find(e=>e.key===key);if(old){if(!effect.freshOnly&&!old.alive)reviveEnemies([key]);continue;}
      if(state.enemies.length>=64)continue;
      const def=(state.waves[state.wave].reserves||[]).find(e=>e.key===key);if(!def)continue;
      const e=createEnemyRuntime(def,state.enemies.length,state.wave);state.enemies.push(e);allowSpawnExit(e);
      ring(e.x,e.y,'#68b9a3',e.r+40,.7);floatingText(e.x,e.y-e.r-28,'SUMMON','#449881',13);
      for(const event of def.onSpawnEffects||[])applyEnemyEffect(event,e);
    }return;
  }
  if(effect.type==='moveWeak'){advanceWeakPoint(source);return;}
  for(const e of selectEffectTargets(effect.targets)){
    if(effect.type==='removeWeak'){
      e.weakPoint=null;
    }else if(effect.type==='defenseDown'){
      // 防御ダウンと防御アップは別々に持つ。後からかかった方で上書きする（等倍を挟まず、アップ中の敵もそのままダウンへ切り替わる）。
      const down=e.defDown??Math.max(1,e.defenseMultiplier||1);
      e.defUp=1;e.defDown=Math.max(down,effect.multiplier??2);
      // thisTurn：そのターンの間だけ（第26層のバルーンのドクロ。次の手番の開始時に解除）
      e.defenseMultiplier=e.defDown;if(effect.durationTurns||effect.thisTurn)e.defenseExpiresAt=Math.max(e.defenseExpiresAt||0,state.turn+(effect.thisTurn?0:effect.durationTurns)+1);
      if(e.alive){ring(e.x,e.y,'#2468d8',e.r+28,.6);floatingText(e.x,e.y-e.r-32,'DEF DOWN ×'+(effect.multiplier??2),'#2468d8',13);}
    }else if(effect.type==='defenseUp'){
      // 防御アップも同様：かかっている防御ダウンを外し、そのままアップへ切り替える。
      e.defDown=1;e.defUp=Math.max(e.defUp||1,effect.multiplier??2);delete e.defenseExpiresAt;
      e.defenseMultiplier=1/e.defUp;
      if(e.alive){ring(e.x,e.y,'#4f5e75',e.r+28,.6);floatingText(e.x,e.y-e.r-32,'DEF UP ×'+e.defUp,'#4a5a72',13);}
    }else if(effect.type==='attackUp'){
      // 敵の攻撃力アップ（第49層の紫のドクロ）：敵の攻撃のダメージが multiplier 倍。1ターン継続＝そのターンの敵の攻撃まで（次の手番の開始時に解除）。重ならない。表示は敵の左側
      if(!e.alive)continue;
      e.attackUp=Math.max(e.attackUp||1,effect.multiplier??2);e.attackExpiresAt=state.turn+(effect.durationTurns||1);
      ring(e.x,e.y,'#c8322b',e.r+28,.6);floatingText(e.x,e.y-e.r-32,'ATK UP ×'+e.attackUp,'#c8322b',13);
    }else if(effect.type==='clearAttackUp'){
      if(!(e.attackUp>1))continue;
      clearAttackUp(e);if(e.alive){ring(e.x,e.y,'#d9b21c',e.r+28,.6);floatingText(e.x,e.y-e.r-32,'ATK UP 解除','#a8860c',13);}
    }else if(effect.type==='grantWeak'){
      if(state.waves[state.wave].noWeakPoints??state.stage.noWeakPoints)continue;
      // 弱点が複数（angles が2つ以上）の時は同時に出さず、ターンごとに交互に出す（v22。controls.js の WEAK SHIFT と同じ weakAngles を使う）
      const angles=effect.angles?.length?[...effect.angles]:null;if(angles?.length>1)e.weakAngles=angles;
      e.weakPoint={angle:angles?.[0]??effect.angle??e.weakAngles?.[0]??Math.PI/2,internal:!!effect.internal,radius:effect.radius??(effect.internal?12:15)};e.weakStep=0;
      if(effect.multiplier!==undefined)e.weakMultiplier=effect.multiplier;
      if(e.alive){const w=weakPosition(e);ring(w.x,w.y,'#ddac32',35,.6);floatingText(e.x,e.y-e.r-30,'WEAK POINT','#b48b25',12);}
    }
  }
}
function setupEnemyGimmicks(){
  resetConvergenceWeakPoints();
  state.crossSkullsFired=new Set();state.weakRouteSteps=new Map();
  if(state.waves[state.wave].gimmicks?.transPanels?.length)for(const e of state.enemies)e.stealthManaged=true;
  if(state.waves[state.wave].noWeakPoints??state.stage.noWeakPoints)for(const e of state.enemies)e.weakPoint=null;
  for(const route of state.waves[state.wave].weakRoutes||[])setWeakRoute(route,0);
}
function setWeakRoute(route,start){
  if((state.waves[state.wave].noWeakPoints??state.stage.noWeakPoints)||!route.positions?.length)return;
  for(let offset=0;offset<route.positions.length;offset++){
    const index=(start+offset)%route.positions.length,p=route.positions[index],target=selectEffectTargets(p.target).find(e=>e.alive);
    if(!target)continue;
    for(const e of state.enemies)if(e.weakPoint?.routeId===route.id)e.weakPoint=null;
    target.weakPoint={angle:p.angle??Math.PI/2,internal:!!p.internal,radius:p.radius??12,offset:p.offset??0,routeId:route.id};
    state.weakRouteSteps.set(route.id,index);return;
  }
}
function advanceWeakPoint(enemy){
  if(!enemy?.weakPoint)return;
  if(enemy.weakPoint.routeId){
    const route=(state.waves[state.wave].weakRoutes||[]).find(r=>r.id===enemy.weakPoint.routeId);if(!route)return;
    setWeakRoute(route,(state.weakRouteSteps.get(route.id)||0)+1);
  }else if(enemy.weakMoveOnHit&&enemy.weakAngles?.length){
    enemy.weakHitStep=(enemy.weakHitStep+1)%enemy.weakAngles.length;enemy.weakPoint.angle=enemy.weakAngles[enemy.weakHitStep];
  }else return;
  ring(enemy.x,enemy.y,'#e1b327',enemy.r+30,.4);
}
function resolveEnemyDefeat(enemy){
  const bosses=state.enemies.filter(e=>e.boss);
  const retreatLeaders=bosses.length?bosses:state.enemies.filter(e=>e.midBoss);
  if(!enemy.alive&&!enemy.retreated&&enemy.retreatAllOnDefeat!==false&&retreatLeaders.includes(enemy)&&retreatLeaders.every(e=>!e.alive)){
    for(const remaining of state.enemies){
      if(!remaining.alive)continue;
      remaining.alive=false;
      remaining.hp=0;
      remaining.retreated=true;
      floatingText(remaining.x,remaining.y-45,'撤退','#7c92a8',17);
      ring(remaining.x,remaining.y,'#8da6c3',95,.6);
    }
    state.attackQueue=[];
    return;
  }
  for(const effect of enemy.skullEffects||[]){if(enemy.retreated&&effect.notOnRetreat)continue;applyEnemyEffect(effect,enemy);if(effect.once)enemy.skullEffects=enemy.skullEffects.filter(candidate=>candidate!==effect);}
  for(const group of state.waves[state.wave].crossSkulls||[]){
    if(state.crossSkullsFired.has(group.id))continue;
    const members=selectEffectTargets(group.members||{group:group.id});
    if(!members.length||members.some(e=>e.alive))continue;
    state.crossSkullsFired.add(group.id);
    floatingText(enemy.x,enemy.y-60,'CROSS SKULL','#84579f',16);
    for(const effect of group.effects||[])applyEnemyEffect(effect,enemy);
  }
}
// 剣持ち敵：直接触れたキャラ本人の攻撃力（直殴りのみ。友情コンボには乗らない）がそのターンだけ上がる。他の味方には付かない。複数の剣持ち敵に触れても上がるのは1キャラにつき1ターンに1回まで（12/30 ユーザー指定）。
// 剣持ち敵はダメージを受けてもHPが1残り、他の敵が全滅すると撤退する（retreatWhenAlone）。
const swordEnemyMultiplier=owner=>owner?.swordBoost||1; // 直殴りの倍率（battle.js の damageEnemy）
function resetSwordBoost(){for(const u of state.units)u.swordBoost=1;}
function touchSwordEnemy(unit,enemy){
  if(!enemy?.sword||swordEnemyMultiplier(unit)>1)return;
  unit.swordBoost=enemy.sword;
  floatingText(unit.x,unit.y-54,'SWORD ×'+enemy.sword,'#c47d12',18);floatingText(enemy.x,enemy.y-enemy.r-26,'ATK UP','#c47d12',13);
  ring(enemy.x,enemy.y,'#f0b23a',enemy.r+60,.6);ring(unit.x,unit.y,'#f4b73c',70,.5);burst(unit.x,unit.y,'#f4b73c',16,220);tone(760,.12,'sawtooth',.02,0,1200);
}
// レイヤーガード（S-6〜。モンストのマルチレイヤーガード）：enemy.layerGuard＝層の数。層が残っている間は受けるダメージが全て1になる（直殴り・友情・ギミック・毒）。
// キャラが直接触れる（手番キャラ・ランチャーで飛んでいるキャラの直殴り）たびに1層ずつ剥がれる。剥がした接触のダメージ（とその接触で撃ったレーザーベース）は1のまま。
// 層は次のターン（手番の開始時）に元の層数へ戻る（12/21 ユーザー指定。全て割れていなくても同様）。蘇生された時も最初の層数に戻る。表示は rendering.js 末尾の drawLayerGuard。
function layerGuarded(enemy){return (enemy?.layers||0)>0;}
function stripLayerGuard(enemy){
  if(!enemy?.alive||!layerGuarded(enemy))return;
  enemy.layers--;enemy.layerFlash=state.clock;
  ring(enemy.x,enemy.y,'#5fc3ee',enemy.r+30,.5);burst(enemy.x,enemy.y,'#a9e6ff',12,200);
  floatingText(enemy.x,enemy.y-enemy.r-46,enemy.layers?'LAYER −1（残り'+enemy.layers+'）':'LAYER BREAK','#2f8fc4',15);
  tone(enemy.layers?620:880,.1,'square',.02,0,enemy.layers?420:1320);
}
function restoreLayerGuards(){
  for(const e of state.enemies){
    if(!e.alive||!e.layerGuard||e.layers>=e.layerGuard)continue;
    e.layers=e.layerGuard;e.layerFlash=state.clock;
    if(!e.transparent){ring(e.x,e.y,'#5a7de0',e.r+28,.45);floatingText(e.x,e.y-e.r-46,'LAYER '+e.layers,'#3c5fd0',13);}
  }
}
// 剣持ち敵は倒せないが、弱点移動ルート上の弱点（routeId）に触れると、ダメージなしで弱点だけが次の敵へ移る。
function swordWeakHit(enemy,hit){
  if(!enemy?.sword||!enemy.weakPoint?.routeId||!hitsWeak(enemy,hit))return false;
  floatingText(enemy.x,enemy.y-enemy.r-38,'WEAK','#c79816',15);ring(weakPosition(enemy).x,weakPosition(enemy).y,'#e1b327',36,.3);
  advanceWeakPoint(enemy);return true;
}
// 透明パネル：踏むと、透明でない敵は透明に、透明の敵は透明でなくなる。各パネル1ショット1回。透明状態は次のターンへ持ち越す（リセットしない）。
function flipTransparency(panel){
  for(const e of state.enemies){
    e.stealthManaged=true;e.transparent=!e.transparent;
    if(!e.transparent)allowSpawnExit(e);
    if(e.alive){ring(e.x,e.y,e.transparent?'#9aa0d8':'#7f8ad0',e.r+34,.55);floatingText(e.x,e.y-e.r-30,e.transparent?'透明化':'出現','#6d75b8',12);}
  }
  ring(panel.x,panel.y,'#8c92d6',90,.5);burst(panel.x,panel.y,'#aeb4ec',14,190);tone(540,.08,'sine',.02,0,820);
}
// Retreat counts as defeat and fires skull effects, but gives no damage score.
function resolveRetreats(){
  if(state.resolvingRetreats)return;
  state.resolvingRetreats=true;
  const retreat=e=>{e.alive=false;e.hp=0;e.retreated=true;floatingText(e.x,e.y-45,'撤退','#7c92a8',17);ring(e.x,e.y,'#8da6c3',95,.6);resolveEnemyDefeat(e);};
  try{
    // HP共有の相手（ボス・中ボス）が全て倒れたら、共有していた敵は撤退する（retreatWhenShareDead）。
    for(const e of state.enemies){if(e.alive&&e.retreatWhenShareDead&&e.hpShare?.length&&!selectEffectTargets(e.hpShare).some(t=>t.alive))retreat(e);}
    if(!state.enemies.some(e=>e.alive&&!e.retreatWhenAlone))for(const e of state.enemies){if(e.alive&&e.retreatWhenAlone)retreat(e);}
  }
  finally{state.resolvingRetreats=false;}
}
// 敵移動・進撃移動：route（出発点＋移動先）を行ったり来たりする。次の位置は peekMove で確認できる（描画用）。
function peekMove(enemy){
  const a=enemy.attacks?.find(q=>q.route);return a?nextRoutePoint(a):null;
}
function nextRoutePoint(a){
  let dir=a.dir,next=a.index+dir;if(next>=a.route.length||next<0){dir*=-1;next=a.index+dir;}
  return {attack:a,index:next,dir,pos:a.route[next]};
}
function moveEnemy(enemy,attack){
  const m=nextRoutePoint(attack);
  attack.index=m.index;attack.dir=m.dir;
  ring(enemy.x,enemy.y,'#9aa3ad',enemy.r+20,.5);
  enemy.trail={x:enemy.x,y:enemy.y,age:0};
  enemy.x=m.pos.x;enemy.y=m.pos.y;allowSpawnExit(enemy);
  ring(enemy.x,enemy.y,'#7f8a97',enemy.r+30,.6);
}
function stageGimmickNamesRaw(stage){
  const names=new Set(),map={powerUpWalls:'パワーアップウォール',throughWalls:'スルーウォール',damageLines:'ダメージライン',mines:'地雷',photons:'エナジーフォトン',gravity:'重力バリア',blocks:'ブロック',walls:'ダメージウォール',warps:'ワープ',boosts:'加速パネル',winds:'ウィンド',powerAreas:'パワーエリア',hearts:'ハートパネル',slowWalls:'減速壁',slowFloors:'減速床',swords:'剣パネル',powerSwitches:'パワースイッチ',typePanels:'撃種変化パネル',transPanels:'透明パネル',containers:'フォトンコンテナ',barriers:'結界',typeBoosts:'撃種加速パネル',launchers:'ランチャーパネル',poisonFog:'ウィンド',sparkWalls:'スパークウォール',sparkContainers:'スパークコンテナ',vectorWalls:'ベクトルウォール',vanishBoxes:'バニッシュボックス',powerDownWalls:'減攻壁'}; // poisonFog（敵の攻撃・毒霧）はギミック上ウィンド扱い
  const addEffect=e=>{if(e.type==='transparent')names.add('透明化');if(e.type==='heartPanel')names.add('ハートパネル');if(e.type==='revive')names.add('蘇生');if(e.type==='photons')names.add('エナジーフォトン');if(e.type==='defenseDown')names.add('防御ダウン（'+(e.multiplier??2)+'倍）');if(e.type==='defenseUp')names.add('防御アップ（'+(e.multiplier??2)+'倍）');if(e.type==='attackUp')names.add('敵の攻撃力アップ（'+(e.multiplier??2)+'倍）');if(e.type==='grantWeak'){names.add('弱点付与');if(e.internal)names.add('内部弱点');}if(e.type==='moveWeak')names.add('弱点移動');};
  for(const wave of stage.waves){
    if(stage.underwater)names.add('水中');
    if(wave.allyTouchMultiplier??stage.allyTouchMultiplier)names.add('味方に触れると攻撃力アップ（'+(wave.allyTouchMultiplier??stage.allyTouchMultiplier)+'）');
    if([...wave.enemies,...(wave.reserves||[])].some(e=>e.damageLink))names.add('ダメージリンク');
    if([...wave.enemies,...(wave.reserves||[])].some(e=>e.attacks?.some(a=>a.kind==='flarePillar')))names.add('フレアピラー');
    if(wave.enemyTouchMultiplier??stage.enemyTouchMultiplier)names.add('敵に触れる度に攻撃力アップ（'+(wave.enemyTouchMultiplier??stage.enemyTouchMultiplier)+'）');
    if(wave.cube??stage.cube)names.add('キューブ状態');if(wave.touchPower??stage.touchPower)names.add('触れた味方の数に応じて攻撃力アップ');
    if(wave.laserMultipliers||stage.laserMultipliers)names.add('レーザージェネレーター');
    if(wave.powerChangeMultipliers||stage.powerChangeMultipliers)names.add('パワーチェンジウォール'); // パワーチェンジウォール（v31・第20層・青文字）
    if(wave.countBoost||stage.countBoost)names.add('カウントブーストウォール'); // カウントブーストウォール（v41・第25層・青文字）
    if(wave.batonMultiplier??stage.batonMultiplier)names.add('パワーバトン（'+(wave.batonMultiplier??stage.batonMultiplier)+'倍）'); // パワーバトン（第33層・青文字）
    if(wave.powerAreaShot??stage.powerAreaShot)names.add('パワーエリアショット（'+(wave.powerAreaShot??stage.powerAreaShot).multiplier+'倍）'); // パワーエリアショット（第34層・青文字）
    if(wave.ringMultipliers??stage.ringMultipliers)names.add('リング'); // リング（第38層・青文字）
    if(stage.noHeart)names.add('ハート無し'); // ハート無し（第32層・青文字）
    if(wave.slowPower??stage.slowPower)names.add('スピードが下がるにつれて攻撃力アップ');
    if(wave.allyTypeChange??stage.allyTypeChange)names.add('味方に触れると撃種が変化'); // 味方に触れると撃種が変化（v44・第28層・青文字）
    if(wave.noWeakPoints??stage.noWeakPoints)names.add('全敵弱点なし');if(wave.switchMultiplier||stage.switchMultiplier)names.add('パワースイッチ（'+(wave.switchMultiplier??stage.switchMultiplier)+'倍）');
    for(const [key,value] of Object.entries(wave.gimmicks||{}))if(value?.length&&map[key])names.add(map[key]);
    if(wave.crossSkulls?.length){names.add('クロスドクロ');for(const g of wave.crossSkulls)g.effects.forEach(addEffect);}
    if(wave.gimmicks?.cannonContainers?.length)names.add('キャノンコンテナ（'+(wave.cannonMultiplier??stage.cannonMultiplier??2)+'倍）');
    if(wave.gimmicks?.visionBases?.length)names.add('ビジョンベース（'+(wave.visionMultiplier??stage.visionMultiplier??1)+'倍）'); // ビジョンベース（第17層・青文字）
    if(wave.gimmicks?.laserBases?.length)names.add('一斉発射式レーザーベース（'+(wave.laserBaseMultiplier??stage.laserBaseMultiplier??1)+'倍）'); // 一斉発射式レーザーベース（S-6・青文字）
    if(wave.gimmicks?.wallCountContainers?.length)names.add('ウォールカウントコンテナ（'+(wave.wallCountMultiplier??stage.wallCountMultiplier??WALL_COUNT_DEFAULT_MULTIPLIER)+'倍）'); // ウォールカウントコンテナ（第43層・青文字）
    if(wave.weakRoutes?.length)names.add('弱点移動');
    const direct=wave.directMultiplier??stage.directMultiplier??1;
    if(direct!==1)names.add('直殴り倍率アップ（'+direct+'倍）');
    const weak=wave.weakMultiplier??stage.weakMultiplier??3,photon=wave.photonMultiplier??stage.photonMultiplier??2;
    if(weak!==3)names.add('弱点倍率アップ（'+weak+'倍）');if(photon!==2)names.add('フォトン倍率アップ（'+photon+'倍）');
    for(const e of [...wave.enemies,...(wave.reserves||[])]){
      if(e.retreatWhenAlone)names.add('撤退');if(e.counterEffects?.length||e.timedCounterEffects?.length){names.add('反撃モード');(e.counterEffects||e.timedCounterEffects).forEach(addEffect);}
      if(e.convergenceWeak)names.add('収束弱点');if(e.gravity)names.add('重力バリア');if(e.startTransparent)names.add('透明化');if(e.sword)names.add('剣持ち敵（'+e.sword+'倍）');if(e.hpShare?.length)names.add('HP共有');if(e.midBoss)names.add('中ボス');if(e.attacks?.some(a=>a.kind==='move'))names.add('敵移動');if(e.restriction)names.add(e.restriction==='reflect'?'反射制限':'貫通制限');if(e.layerGuard)names.add('レイヤーガード');if(e.directionAttack)names.add('ディレクションアタック'); // ディレクションアタック（第45層・青文字）
      if(!e.boss&&e.weakPoint&&!e.weakPoint.internal)names.add('雑魚敵に弱点');if(e.internalWeak||e.weakPoint?.internal)names.add('内部弱点');if(e.noWeak)names.add('一部のボスは弱点なし');if(e.weakMoveOnHit)names.add('弱点移動');
      if(e.skullEffects?.length){names.add('ドクロ');e.skullEffects.forEach(addEffect);}
      if(e.weakMultiplier&&e.weakMultiplier!==3)names.add('弱点倍率アップ（'+e.weakMultiplier+'倍）');
      for(const a of e.attacks||[]){if(a.kind==='revive')names.add('蘇生');if(map[a.kind])names.add(map[a.kind]);for(const event of a.effects||[])addEffect(event);}
    }
  }
  // パワーエリアの倍率が既定（4倍）でないステージは、倍率も表示する。
  if(names.has('パワーエリア')&&stage.powerAreaMultiplier&&stage.powerAreaMultiplier!==4){names.delete('パワーエリア');names.add('パワーエリア（'+stage.powerAreaMultiplier+'倍）');}
  for(const name of stage.extraGimmicks||[])names.add(name);
  return [...names].filter(n=>!(stage.hideGimmicks||[]).includes(n));
}
// ステージ選択画面のギミック表示：赤（危険）→青（強化）→灰色（その他）の順に並べ、色分けする。
// 防御アップは v16 から青文字（GIMMICK_TONE_BLUE）
const GIMMICK_TONE_RED=['ダメージウォール','重力バリア','地雷','ウィンド','減速壁','ダメージライン','フレアピラー','減速床','減攻壁','反射制限','貫通制限'];
const GIMMICK_DEFAULT_RED_ORDER=['ダメージウォール','重力バリア','ワープ','地雷','ウィンド','ブロック','減速壁','ダメージライン','フレアピラー','減速床','減攻壁','反射制限','貫通制限'];
const GIMMICK_TONE_GREEN=['直殴り倍率アップ','弱点倍率アップ','フォトン倍率アップ','防御ダウン'];
const GIMMICK_TONE_BLUE=['ディレクションアタック','ウォールカウントコンテナ','リング','バニッシュボックス','パワーバトン','パワーエリアショット','ハート無し','レイヤーガード','一斉発射式レーザーベース','カウントブーストウォール','パワーチェンジウォール','ビジョンベース','スパークウォール','スパークコンテナ','防御アップ','撃種加速パネル','透明パネル','フォトンコンテナ','剣持ち敵','エナジーフォトン','パワーエリア','パワースイッチ','剣パネル','結界','HP共有','レーザージェネレーター','キューブ状態','触れた味方の数に応じて攻撃力アップ','スピードが下がるにつれて攻撃力アップ','味方に触れると撃種が変化'];
// ディープ第7層のブロックは v19 調整（ユーザー指定）で青文字に。
const GIMMICK_RED_BLOCK_STAGES=['3-5','6-2','8-5','10-1','10-6','6-EX','11','13','20','24','26','31','41','45','49']; // '11'・'13'・'20'・'24'・'26'・'31'・'41'・'45'・'49'＝ディープ第11・13・20・24・26・31・41・45・49層
// ワープは原則として赤（危険）。対策が不要な 3-2・8-2 などと、ユーザー指定の第41層だけ青（強化）で表示する。
const GIMMICK_BLUE_WARP_STAGES=['3-2','8-2','10-EX','41'];
function gimmickTone(name,stage){
  if(stage?.id==='S-5'&&name.startsWith('フレアピラー'))return 'blue';
  if(name==='ブロック')return GIMMICK_RED_BLOCK_STAGES.includes(stage?.id)?'red':'blue';
  if(name==='ワープ')return GIMMICK_BLUE_WARP_STAGES.includes(stage?.id)?'blue':'red';
  if(GIMMICK_TONE_RED.some(n=>name.startsWith(n)))return 'red';
  if(GIMMICK_TONE_BLUE.some(n=>name.startsWith(n)))return 'blue';
  if(GIMMICK_TONE_GREEN.some(n=>name.startsWith(n)))return 'green';
  return 'blue';
}
function stageGimmickEntries(stage){
  const order={red:0,blue:1,green:2,gray:3};
  const priority=name=>{const index=(stage.gimmickOrder||[]).indexOf(name);return index<0?Infinity:index;};
  const defaultRedPriority=entry=>{if(entry.tone!=='red')return Infinity;const index=GIMMICK_DEFAULT_RED_ORDER.indexOf(entry.name);return index<0?Infinity:index;};
  const hidden=new Set('蘇生 召喚 雑魚敵に弱点 中ボス クロスドクロ ドクロ 敵移動 撤退 透明化 弱点付与'.split(' '));
  return stageGimmickNamesRaw(stage).filter(name=>!hidden.has(name)).map((name,i)=>({name,tone:gimmickTone(name,stage),i})).sort((a,b)=>order[a.tone]-order[b.tone]||priority(a.name)-priority(b.name)||defaultRedPriority(a)-defaultRedPriority(b)||a.i-b.i).map(({name,tone})=>({name,tone}));
}
function stageGimmickNames(stage){return stageGimmickEntries(stage).map(e=>e.name);}
// 接触リンクは1ショット限り。透明・撤退・撃破済みの敵は分配先から除外。
function damageLinkTargets(source){
 if(!source.damageLink||!state.damageLinks?.has(source.id))return [];
 return state.enemies.filter(e=>e.alive&&!e.transparent&&e.damageLink&&state.damageLinks.has(e.id));
}
// 同一位置への重複設置を避ける。範囲同士は重なり得るが、中心は離す。
function spawnFlarePillars(spec={}){
 state.flarePillars??=[];
 const count=spec.count??(spec.minCount!==undefined?spec.minCount+Math.floor(Math.random()*((spec.maxCount??spec.minCount)-spec.minCount+1)):3+Math.floor(Math.random()*3)),r=spec.radius??125;
 const units=[...state.units].sort(()=>Math.random()-.5),points=[];
 const add=p=>{if([...state.flarePillars,...points].some(q=>distance(p,q)<28))return false;points.push({...p,r,remaining:spec.pillarCount??1,damage:spec.flareDamage??15000});return true;};
 // aimed：キャラの位置を狙う柱の数（既定2）。残りはランダムな位置。
 for(const u of units){if(points.length>=Math.min(spec.aimed??2,count))break;add({x:u.x,y:u.y});}
 for(let n=0;points.length<count&&n<200;n++)add({x:FIELD.left+30+Math.random()*(FIELD.right-FIELD.left-60),y:FIELD.top+30+Math.random()*(FIELD.bottom-FIELD.top-60)});
 state.flarePillars.push(...points);
}
function tickFlarePillars(){
 const due=(state.flarePillars||[]).filter(p=>--p.remaining<=0);
 state.flarePillars=(state.flarePillars||[]).filter(p=>p.remaining>0);
 state.flareBursts??=[];
 due.forEach((p,i)=>state.flareBursts.push({...p,age:-i*.18,hit:false}));
}
function updateFlareBursts(dt){
 for(const p of state.flareBursts||[]){
  p.age+=dt;
  if(!p.hit&&p.age>=.3){
   p.hit=true;
   for(const u of state.units)if(!hasAbility(u,'afp')&&Math.hypot((u.x-p.x)/(p.r+u.r),(u.y-p.y)/(p.r*.8+u.r))<=1){damageTeam(p.damage,u.x,u.y,u,{gimmick:true});if(state.phase==='gameover')return;}
   state.shake=Math.max(state.shake,6);tone(85,.18,'sawtooth',.025,0,180);
  }
 }
 state.flareBursts=(state.flareBursts||[]).filter(p=>p.age<1.5);
}
