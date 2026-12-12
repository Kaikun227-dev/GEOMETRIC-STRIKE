'use strict';
// アルティメット（強化）
// EX・SPステージのクリア報酬キャラはアルティメット。ショットスキルとサポートスキルを持つ。
// ・ショットスキル：アルティメットキャラ自身のショット中のみ発動（ストライクバースト中は発動しない）。
// ・サポートスキル：アルティメットキャラ以外の味方に効果（アルティメットキャラ自身・他のアルティメットキャラには無効）。
// ・用語：「攻撃力」は直殴りのみに乗る。「与えるダメージ」は直殴りと友情の両方に乗る。
// 対象キャラは最初からアルティメット（チップの消費は不要）。
// chips.js の後に読み込む。戦闘中の処理は simulation.js / controls.js / battle.js から呼ばれる。
// 描画（パワーフィールド・十字架・無敵バリア）は friendship2.js の(3)。

const ULTIMATE_CHARACTERS={
  eclipse:{
    shot:{name:'廻の贈り物',text:'最初に敵に触れた際に、他の味方に向かってドロップボムを放つ（威力320）'},
    support:{name:'月影の癒やし',text:'敵に触れると一度だけHPを500回復する'}},
  blossom:{
    shot:{name:'花壁の癒やし',text:'壁に触れた際、一度だけHPを2000回復する'},
    support:{name:'花風の加速',text:'全ての壁に触れると加速する'}},
  sonata:{ // v22：サポートスキルをマサムネと交換
    shot:{name:'三重奏',text:'3体の敵に触れると攻撃力（直殴り）が20%アップする'},
    support:{name:'堅牢な願い',text:'ハートの出現確率が15%アップする'}},
  aegisblade:{
    shot:{name:'疾風の剣',text:'敵に触れると稀に加速する（発動確率60%。発動するたびに確率が半分になる）'},
    support:{name:'盾の加護',text:'攻撃力（直殴り）が10%アップする'}},
  omega:{
    shot:{name:'オーバーブースト',text:'壁に触れると一度だけ加速する'}, // v22：「守護の継承（最初に触れた味方にバリア300）」から変更
    support:{name:'オーバードライブ',text:'HPが50%以上の時、スピードが30%アップする'}},
  neo:{
    shot:{name:'ネオフィールド',text:'ショット後、停止位置にパワーフィールドを展開する（1ターン継続）'},
    support:{name:'ノーダメヒール',text:'ダメージを受けなかったキャラはHPを400回復する（毎ターン）'}},
  // マエストロ：v19 で新しいスキルに変更（旧スキルはマサムネへ）
  maestro:{
    shot:{name:'フェルマータ',text:'最後に触れた味方にバリア（耐久値500）を付与する'},
    support:{name:'癒やしの和音',text:'各味方に触れるとHPを100回復する'}},
  philosophia:{
    shot:{name:'毒撃の刑',text:'触れた敵に毒を付与する。停止後、毒状態の敵にスピナーを放ってダメージを与える（威力666）'},
    support:{name:'賢者の洞察',text:'何らかの状態異常を付与されている敵に与えるダメージが20%アップする'}},
  arcana:{ // v26b：表示名はスワン（id は arcana のまま）
    shot:{name:'秘儀の再生',text:'弱点に触れる度にHPを200回復し、攻撃力（直殴り）が5%アップする'},
    support:{name:'光子の加護',text:'フォトンを所持した状態で敵に触れた際、50%の確率でフォトンを消費しない'}},
  // v19：新アルティメット（ヤクモ・マサムネはガチャ産、プルメリアはディープ第10層の初クリア報酬：v21）
  yakumo:{
    shot:{name:'迅雷の巡り',text:'全ての味方に触れると加速する'},
    support:{name:'雷殻の守り',text:'HPが30%以下になった時、バリア（耐久値1000）を獲得する'}},
  masamune:{ // ショットスキルはマエストロの旧スキルを引用。サポートスキルは v22 でソナタと交換
    shot:{name:'約束の盾',text:'ショット中は無敵となる（移動中のみ無敵バリアが付与される）'},
    support:{name:'泡沫の調べ',text:'味方は各エリア開始時、4ターンの間バブリー状態となる'}},
  plumeria:{
    shot:{name:'花冠の一撃',text:'HPが40/80%以上の時、最初の敵に与えるダメージが2/3倍になる'},
    support:{name:'咲き誇る闘志',text:'敵を倒す度に、そのターンの間攻撃力（直殴り）が5%アップする'}},
  // v26：チップの欠片で交換するアルティメット（js/chip-forge.js のチップ交換）。スキル名は Claude の仮決め
  infinity:{
    shot:{name:'無限の障壁',text:'ショット終了後、自身にバリア（耐久値5000）を付与する'},
    support:{name:'無限の浄化',text:'毒、猛毒によるダメージを半減させる'}},
  // v26b：エル（解放条件なし）。スキル名は Claude の仮決め
  eru:{
    shot:{name:'疾風の翼',text:'壁に触れると稀に加速する（発動確率60%。発動するたびに確率が半分になる）'},
    support:{name:'光翼の加護',text:'攻撃力（直殴り）が250アップする'}},
  // v26c：マクスウェル（ガチャ産）。スキル名は Claude の仮決め
  maxwell:{
    shot:{name:'悪魔の気まぐれ',text:'敵に触れると稀に加速する（発動確率60%。発動するたびに確率が半分になる）'},
    support:{name:'熱の循環',text:'撃種が貫通のキャラは、毎ターン終了時にHPを300回復する'}},
  // v26d：エボニー＆アイボリー（チップ交換）。スキル名は Claude の仮決め
  eboivory:{
    shot:{name:'白黒の贈り物',text:'停止後、最初に触れた壁の位置にアイテム（加速ブーツ・剣・短縮時計のいずれか）を生成する'},
    support:{name:'双色の守護',text:'バリアを持つキャラの友情コンボのダメージが50%アップする'}},
  // v26e：風神＆雷神（S-4報酬）。スキル名は Claude の仮決め
  fujin:{
    shot:{name:'風雷招来',text:'感電状態の敵に触れると自身がバブリー状態になる。停止後、画面全体に電撃を3回走らせて全ての敵にダメージを与える（威力420・感電属性）'},
    support:{name:'追い風',text:'敵に触れた時、1度だけ加速する'}},
  // v26n：メビウス（解放条件なし）。スキル名は Claude の仮決め
  mebius:{
    shot:{name:'無限の刃',text:'最初に敵に触れた際、自身はアイテム「剣」の効果を獲得する'},
    support:{name:'循環の力',text:'全ての壁に触れた時、攻撃力（直殴り）が20%アップする'}},
};
const ULTIMATE_MEBIUS={atk:1.2}; // ショットスキルの剣は simulation.js のステージアイテム「剣」と同じ効果（そのキャラの次の手番が終わるまで）
const ULTIMATE_BOMB={power:320,radius:140,maxHits:3};
const ULTIMATE_SUPPORT_HEAL=500,ULTIMATE_WALL_HEAL=2000,ULTIMATE_ATK_UP=1.2,ULTIMATE_ATK_TOUCHES=3,ULTIMATE_BUBBLY_TURNS=4;
const ULTIMATE_AEGIS={chance:.6,support:1.1},ULTIMATE_OMEGA={speed:1.3,hpRatio:.5};
const ULTIMATE_NEO={heal:400},ULTIMATE_MAESTRO={heart:.15},ULTIMATE_PHILO={power:666,support:1.2};
const ULTIMATE_ARCANA={heal:200,atkStep:.05,keepChance:.5};
// v19：マエストロ（新）・ヤクモ・マサムネ（マエストロの旧スキル）・プルメリア
const ULTIMATE_MAESTRO_NEW={barrier:500,allyHeal:100};
const ULTIMATE_YAKUMO={hpRatio:.3,barrier:1000};
const ULTIMATE_PLUMERIA={highRatio:.8,lowRatio:.4,highMult:3,lowMult:2,killStep:.05};
const ULTIMATE_INFINITY={barrier:5000,poison:.5};
const ULTIMATE_ERU={chance:.6,atk:250};
const ULTIMATE_MAXWELL={chance:.6,heal:300};
const ULTIMATE_EBOIVORY={friend:1.5}; // ショットスキルはイージスブレイドと同じ（60%から発動ごとに半分） // ショットスキルの確率はイージスブレイドと同じ（60%から発動ごとに半分）
// 風神＆雷神（v26e）：ショットスキルの電撃は friendship2.js の FUJIN_STORM / spawnFujinStorm
const POWER_FIELD={radius:210,mult:1.5};
// 友情フィールド（v26r・友情コンボ）：パワーフィールドと同じ仕組みで、範囲内のキャラ（発動キャラ自身も含む）の友情の威力×1.5
const FRIEND_FIELD={radius:210,mult:1.5};

// 必要チップ数のシステムは廃止。対象キャラは最初からアルティメット（スキル解放済み）。
const isUltimateCharacter=id=>!!ULTIMATE_CHARACTERS[id];
const isUltimateUnit=u=>!!(u&&u.ultimate);

function ultimateEditor(c){
  const def=ULTIMATE_CHARACTERS[c.id];if(!def)return '';
  let html='<section class="ultimate-editor is-ultimate"><h4>アルティメット</h4>';
  html+='<p class="ultimate-skill"><span>ショットスキル</span><strong>'+escapeHTML(def.shot.name)+'</strong>'+escapeHTML(def.shot.text)+'<br><small>自身のショット時のみ。ストライクバーストでは発動しない。</small></p>';
  html+='<p class="ultimate-skill"><span>サポートスキル</span><strong>'+escapeHTML(def.support.name)+'</strong>'+escapeHTML(def.support.text)+'<br><small>アルティメットキャラ以外の味方に効果。</small></p>';
  return html+'</section>';
}

// ---------------------------------------------------------------------------
// 戦闘中の処理
// ---------------------------------------------------------------------------
const ultimateSkillOn=(unit,id)=>isUltimateUnit(unit)&&unit.charId===id&&!state.skillShot;
const supportActive=id=>!!state?.units?.some(u=>isUltimateUnit(u)&&u.charId===id);
const supportTarget=unit=>!!unit&&!isUltimateUnit(unit);
const activeMover=()=>state.units[state.activeUnit];
function ultimateHeal(unit,amount,label,color){const heal=Math.min(amount,state.maxHp-state.hp);if(heal>0){state.hp+=heal;floatingText(unit.x,unit.y-62,label+' +'+heal,color,14);ring(unit.x,unit.y,color,60,.4);}return heal;}

// ショット開始時：1ショットごとの状態をリセット（state.skillShot は確定済み）
function ultimateOnLaunch(unit){
  for(const u of state.units)u.ultAtkUp=1;
  state.ult={eruChance:ULTIMATE_ERU.chance,maxwellChance:ULTIMATE_MAXWELL.chance,touched:new Set(),bombFired:false,wallHealed:false,supportHealed:false,supportAccel:false,aegisChance:ULTIMATE_AEGIS.chance,invincibleNote:0,lastAlly:null,yakumoAccel:false,omegaAccel:false,fujinAccel:false,mebiusSword:false,mebiusAtk:false};
}
const ultState=unit=>state.ult||(ultimateOnLaunch(unit),state.ult);
// 発射速度の倍率（オメガのサポート：アルティメット以外の味方は、HP50%以上でスピード1.3倍）
function ultimateLaunchSpeed(unit){
  if(supportActive('omega')&&supportTarget(unit)&&state.hp>=state.maxHp*ULTIMATE_OMEGA.hpRatio){floatingText(unit.x,unit.y-66,'SPEED +30%',unit.color,15);ring(unit.x,unit.y,unit.color,70,.45);return ULTIMATE_OMEGA.speed;}
  return 1;
}
// 敵への接触時
function ultimateEnemyTouch(unit,enemy){
  const s=ultState(unit);
  if(ultimateSkillOn(unit,'eclipse')&&!s.bombFired&&!enemy.sword){
    s.bombFired=true;
    const allies=state.units.filter(u=>u!==unit),damage=ULTIMATE_BOMB.power*(effectiveAttack(unit)/1000)*(unit.chipFriendMultiplier||1)*(typeof friendBoost==='function'?friendBoost(unit):1);
    if(allies.length){
      queueEffect({type:'dropBomb',side:'ally',x:unit.x,y:unit.y,bombs:allies.map((a,i)=>({x:a.x,y:a.y,delay:i*.08,elapsed:0})),radius:ULTIMATE_BOMB.radius,maxHits:ULTIMATE_BOMB.maxHits,damage,color:unit.color,age:0,ultimate:true});
      floatingText(unit.x,unit.y-70,'ULTIMATE BOMB',unit.color,14);
    }
  }
  if(ultimateSkillOn(unit,'sonata')){
    s.touched.add(enemy.id);
    if(s.touched.size>=ULTIMATE_ATK_TOUCHES&&unit.ultAtkUp!==ULTIMATE_ATK_UP){unit.ultAtkUp=ULTIMATE_ATK_UP;floatingText(unit.x,unit.y-70,'ATK +20%',unit.color,15);ring(unit.x,unit.y,unit.color,70,.45);}
  }
  if(ultimateSkillOn(unit,'aegisblade')&&Math.random()<s.aegisChance){s.aegisChance/=2;superAccelerate(unit);}
  if(ultimateSkillOn(unit,'maxwell')&&!unit.launching&&Math.random()<s.maxwellChance){s.maxwellChance/=2;superAccelerate(unit);} // マクスウェルのショットスキル（v26c）
  if(ultimateSkillOn(unit,'philosophia')&&typeof applyPoison==='function')applyPoison(enemy);
  // 風神＆雷神（v26e）：ショットスキル＝感電状態の敵に触れると自身がバブリー（そのターン）。サポート＝敵に触れた時に1度だけ加速
  if(ultimateSkillOn(unit,'fujin')&&!unit.launching&&enemy.shockTurns>0&&!unit.bubblyGift){unit.bubblyGift=true;floatingText(unit.x,unit.y-70,'BUBBLY','#3aa7d8',15);ring(unit.x,unit.y,'#7fd8ff',70,.45);}
  if(supportActive('fujin')&&supportTarget(unit)&&!unit.launching&&unit===activeMover()&&!s.fujinAccel){s.fujinAccel=true;superAccelerate(unit);}
  if(ultimateSkillOn(unit,'mebius')&&!unit.launching&&unit===activeMover()&&!s.mebiusSword){ // メビウスのショットスキル（v26n）
    s.mebiusSword=true;unit.itemSword={turn:state.turn};floatingText(unit.x,unit.y-70,'SWORD ×'+STAGE_ITEMS.sword.mult,'#bc8130',15);ring(unit.x,unit.y,'#e0a84a',70,.45);
  }
  if(supportActive('eclipse')&&supportTarget(unit)&&!s.supportHealed){s.supportHealed=true;ultimateHeal(unit,ULTIMATE_SUPPORT_HEAL,'SUPPORT HEAL','#7a5cc0');}
}
// 弱点に触れた時（直殴りで弱点ダメージが入った瞬間。battle.js の damageEnemy から呼ばれる）
// アルカナのショットスキル：触れる度にHP200回復＋攻撃力5%アップ（そのショット中、加算で重ねがけ）
function ultimateWeakTouch(unit,enemy){
  if(!ultimateSkillOn(unit,'arcana')||unit.launching||unit!==activeMover())return;
  ultimateHeal(unit,ULTIMATE_ARCANA.heal,'SWAN HEAL','#5b4fd6');
  unit.ultAtkUp=(unit.ultAtkUp||1)+ULTIMATE_ARCANA.atkStep;
  floatingText(unit.x,unit.y-84,'ATK +'+Math.round((unit.ultAtkUp-1)*100)+'%',unit.color,14);
}
// フォトン消費時（アルカナのサポート：アルティメット以外の味方は50%の確率でフォトンを消費しない）。true なら消費しない
function ultimatePhotonKeep(unit){
  if(!supportActive('arcana')||!supportTarget(unit)||Math.random()>=ULTIMATE_ARCANA.keepChance)return false;
  floatingText(unit.x,unit.y-66,'PHOTON KEEP','#5b4fd6',13);ring(unit.x,unit.y,'#e2b53a',52,.35);
  return true;
}
// 壁への接触時（state.wallSides は更新済み）
function ultimateWallTouch(unit){
  const s=ultState(unit);
  if(ultimateSkillOn(unit,'eboivory')&&!unit.launching&&!s.firstWall){ // エボニー＆アイボリーのショットスキル（v26d）：最初に触れた壁の位置を覚える
    const d={left:unit.x-FIELD.left,right:FIELD.right-unit.x,top:unit.y-FIELD.top,bottom:FIELD.bottom-unit.y},side=Object.keys(d).reduce((a,b)=>d[a]<=d[b]?a:b);
    s.firstWall={side,along:side==='left'||side==='right'?unit.y:unit.x};
  }
  if(ultimateSkillOn(unit,'eru')&&!unit.launching&&Math.random()<s.eruChance){s.eruChance/=2;superAccelerate(unit);} // エルのショットスキル（v26b）
  if(ultimateSkillOn(unit,'omega')&&!s.omegaAccel){s.omegaAccel=true;superAccelerate(unit);} // オメガのショットスキル（v22）：壁に触れると1ショット1回加速
  if(ultimateSkillOn(unit,'blossom')&&!s.wallHealed){s.wallHealed=true;ultimateHeal(unit,ULTIMATE_WALL_HEAL,'BLOSSOM HEAL','#e0558a');}
  if(supportActive('mebius')&&supportTarget(unit)&&!unit.launching&&unit===activeMover()&&!s.mebiusAtk&&(state.wallSides?.size||0)>=4){ // メビウスのサポート（v26n）：そのショットの間、攻撃力+20%
    s.mebiusAtk=true;unit.ultAtkUp=(unit.ultAtkUp||1)*ULTIMATE_MEBIUS.atk;floatingText(unit.x,unit.y-84,'ATK +20%','#2f9a85',14);ring(unit.x,unit.y,'#3fb9a0',70,.45);
  }
  if(supportActive('blossom')&&supportTarget(unit)&&!s.supportAccel&&(state.wallSides?.size||0)>=4){s.supportAccel=true;superAccelerate(unit);}
}
function giveUltimateBarrier(ally,amount,color){
  if((ally.barrierHp||0)>=amount)return false;
  ally.barrierHp=amount;ring(ally.x,ally.y,color,48,.45);floatingText(ally.x,ally.y-46,'BARRIER '+amount,color,13);return true;
}
// 手番キャラが味方に触れる度（同じ味方に触れ直した時も含む）：マエストロのショットスキル用に「最後に触れた味方」を記録（v19）
function ultimateAllyContact(unit,ally){
  if(unit.launching||unit!==activeMover())return;
  ultState(unit).lastAlly=ally;
}
// そのショットで新しい味方に触れる度（v19）：ヤクモのショットスキル・マエストロのサポートスキル
function ultimateEachAllyTouch(unit,ally){
  if(unit.launching||unit!==activeMover())return;
  const s=ultState(unit);
  if(ultimateSkillOn(unit,'yakumo')&&!s.yakumoAccel&&state.units.length>1&&(state.touchedAllies?.size||0)>=state.units.length-1){s.yakumoAccel=true;superAccelerate(unit);floatingText(unit.x,unit.y-84,'ALL TOUCH','#d3a90f',13);}
  if(supportActive('maestro')&&supportTarget(unit))ultimateHeal(unit,ULTIMATE_MAESTRO_NEW.allyHeal,'MAESTRO HEAL','#f579b3');
}
// チームがダメージを受けた後（v19）：ヤクモのサポート。HPが30%以下になった時、アルティメット以外の味方にバリア1000（30%を超えるまで再発動しない）
function ultimateTeamDamaged(){
  if(!supportActive('yakumo')||state.ultYakumoLow||state.hp>state.maxHp*ULTIMATE_YAKUMO.hpRatio)return;
  state.ultYakumoLow=true;let any=false;
  for(const u of state.units)if(supportTarget(u))any=giveUltimateBarrier(u,ULTIMATE_YAKUMO.barrier,'#d3a90f')||any;
  if(any){const m=activeMover()||state.units[0];floatingText(310,FIELD.top+70,'YAKUMO BARRIER','#b8900c',17);ring(m.x,m.y,'#f0d24a',90,.5);}
}
// 敵を倒した時（v19）：プルメリアのサポート。倒した味方（アルティメット以外）の攻撃力（直殴り）+5%（加算で重ねがけ。12/08からそのターンのみ：次のターン開始時に ultimateNextTurn で0に戻す）
function ultimateEnemyDefeated(owner,enemy){
  if(!owner||!supportActive('plumeria')||!supportTarget(owner)||!state.units.includes(owner))return;
  owner.ultKillAtk=(owner.ultKillAtk||0)+ULTIMATE_PLUMERIA.killStep;
  floatingText(owner.x,owner.y-70,'ATK +'+Math.round(owner.ultKillAtk*100)+'%','#ec6f9c',13);
}
// 手番キャラの停止時
function ultimateOnStop(unit){
  if(ultimateSkillOn(unit,'maestro')){const ally=ultState(unit).lastAlly;if(ally&&ally!==unit)giveUltimateBarrier(ally,ULTIMATE_MAESTRO_NEW.barrier,'#f579b3');}
  if(ultimateSkillOn(unit,'eboivory')&&ultState(unit).firstWall){const w=ultState(unit).firstWall;spawnStageItemOnWall(w.side,w.along);}
  if(ultimateSkillOn(unit,'fujin'))spawnFujinStorm(unit); // 風神＆雷神のショットスキル（v26e）：全画面電撃3回
  if(ultimateSkillOn(unit,'infinity'))giveUltimateBarrier(unit,ULTIMATE_INFINITY.barrier,'#7b5ce6'); // インフィニティのショットスキル（v26）
  if(ultimateSkillOn(unit,'neo'))addPowerField(unit.x,unit.y,POWER_FIELD.radius,'#5aa0e8',state.turn+1,'neo');
  if(ultimateSkillOn(unit,'philosophia')){
    const targets=state.enemies.filter(e=>e.alive&&!e.transparent&&e.poisonTurns>0);
    if(targets.length){
      const damage=ULTIMATE_PHILO.power*(effectiveAttack(unit)/1000)*(unit.chipFriendMultiplier||1)*(typeof friendBoost==='function'?friendBoost(unit):1);
      queueEffect({type:'ultSpinner',side:'ally',owner:unit,x:unit.x,y:unit.y,color:unit.color,damage,age:0,
        spinners:targets.map((t,i)=>({target:t,x:unit.x,y:unit.y,ang:Math.atan2(t.y-unit.y,t.x-unit.x),delay:i*.08,t:0,hits:0,spin:Math.random()*TAU,trail:[],done:false,fade:0}))});
      floatingText(unit.x,unit.y-66,'SPINNER','#8a3fb8',15);
    }
  }
}
// 無敵（マサムネ（v19 まではマエストロ）：自身のショットで移動中は、チームがダメージを受けない）
function ultimateInvincible(){
  if(!state||state.phase!=='moving'||state.unitStopped)return false;
  const u=activeMover();if(!ultimateSkillOn(u,'masamune'))return false;
  const s=ultState(u);if(state.clock-s.invincibleNote>.4){s.invincibleNote=state.clock;floatingText(u.x,u.y-58,'無敵',u.color,15);ring(u.x,u.y,u.color,54,.3);}
  return true;
}
// ダメージを受けたキャラの記録（ネオのサポート）
function ultimateMarkDamaged(target){if(target)target.ultDamaged=true;}
// 次のターン開始時：ネオのサポート回復、期限切れのパワーフィールドを消す
function ultimateNextTurn(){
  if(state.hp>state.maxHp*ULTIMATE_YAKUMO.hpRatio)state.ultYakumoLow=false;
  if(supportActive('neo'))for(const u of state.units){if(!supportTarget(u)||u.ultDamaged)continue;ultimateHeal(u,ULTIMATE_NEO.heal,'NEO HEAL','#3f8fd8');}
  // マクスウェルのサポート（v26c）：アルティメット以外の貫通の味方1体につきHP300回復（ターンの切り替わり＝ターン終了時）
  if(supportActive('maxwell'))for(const u of state.units)if(supportTarget(u)&&isPiercing(u))ultimateHeal(u,ULTIMATE_MAXWELL.heal,'MAXWELL HEAL','#2f8f7a');
  for(const u of state.units){u.ultDamaged=false;u.ultKillAtk=0;} // ultKillAtk：プルメリアのサポートはそのターンのみ
  state.powerFields=(state.powerFields||[]).filter(f=>f.untilTurn>=state.turn);
}
// インフィニティのサポート（v26）：アルティメット以外の味方が受ける毒・猛毒の継続ダメージを半減（friendship.js の tickAllyPoison から呼ばれる）
const ultimatePoisonMultiplier=u=>supportActive('infinity')&&supportTarget(u)?ULTIMATE_INFINITY.poison:1;
// ハートの出現確率（ソナタのサポート（v19 まではマエストロ、v21 まではマサムネ）：+15%）
const ultimateHeartBonus=()=>supportActive('sonata')?ULTIMATE_MAESTRO.heart:0;
// マサムネのサポート（v21 まではソナタ）：各エリア開始から4ターン、アルティメット以外の味方はバブリー状態
const ultimateSupportBubbly=u=>!!(u&&state&&supportTarget(u)&&supportActive('masamune')&&state.waveTurn<=ULTIMATE_BUBBLY_TURNS);

// パワーフィールド（友情コンボ・ネオのショットスキル）。untilTurn のターンが終わるまで残る。
// 友情フィールド（v26r）も同じ配列に kind:'friend' で入れる（描画・ターン管理は共通、効果の判定だけ別）。
function addPowerField(x,y,radius,color,untilTurn,source,kind='power'){
  state.powerFields??=[];
  state.powerFields.push({x,y,r:radius,color,untilTurn,source,kind,born:state.clock});
  ring(x,y,color,radius,.6);floatingText(x,y-radius*.35,kind==='friend'?'FRIEND FIELD':'POWER FIELD',color,14);
}
const inFieldOf=(unit,kind)=>!!unit&&(state.powerFields||[]).some(f=>(f.kind||'power')===kind&&Math.hypot(unit.x-f.x,unit.y-f.y)<=f.r+unit.r*.5);
const inPowerField=unit=>inFieldOf(unit,'power');
// 友情フィールドの倍率：友情の持ち主がヒットの時点で範囲内にいれば×1.5（重なっても1回だけ。battle.js の damageEnemy から呼ばれる）
const friendFieldMultiplier=owner=>inFieldOf(owner,'friend')?FRIEND_FIELD.mult:1;
// 直殴りのみに乗る倍率（攻撃力）
function ultimateDirectMultiplier(unit){
  let m=(unit.ultAtkUp||1)+(unit.ultKillAtk||0); // ultKillAtk：プルメリアのサポート（加算）
  if(supportActive('aegisblade')&&supportTarget(unit))m*=ULTIMATE_AEGIS.support;
  if(supportActive('eru')&&supportTarget(unit)){const a=effectiveAttack(unit);if(a>0)m*=(a+ULTIMATE_ERU.atk)/a;} // エルのサポート（v26b）：攻撃力＋250（直殴りのみ）
  if(inPowerField(unit))m*=POWER_FIELD.mult;
  return m;
}
// 直殴り・友情の両方に乗る倍率（与えるダメージ）。友情で持ち主が不明な場合は、アルティメット以外の味方として扱う。
function ultimateDamageMultiplier(owner,enemy,friendship){
  return plumeriaFirstMultiplier(owner,enemy)*philosophiaSupportMultiplier(owner,enemy,friendship)*eboivorySupportMultiplier(owner,friendship);
}
// エボニー＆アイボリーのサポート（v26d）：バリアを持つ味方（アルティメット以外）の友情のダメージ×1.5
const eboivorySupportMultiplier=(owner,friendship)=>friendship&&supportActive('eboivory')&&supportTarget(owner)&&(owner.barrierHp||0)>0?ULTIMATE_EBOIVORY.friend:1;
function philosophiaSupportMultiplier(owner,enemy,friendship){
  if(!supportActive('philosophia'))return 1;
  if(owner?supportTarget(owner)===false:!friendship)return 1;
  return enemy&&(enemy.poisonTurns>0||enemy.shockTurns>0)?ULTIMATE_PHILO.support:1;
}
// プルメリアのショットスキル（v19）：自身のショット中、そのショットで最初に触れた敵へ与えるダメージ（直殴り・自身の友情）がHP40%以上で2倍、80%以上で3倍
function plumeriaFirstMultiplier(owner,enemy){
  if(!enemy||!ultimateSkillOn(owner,'plumeria')||owner!==activeMover()||state.phase!=='moving'||state.firstTouchId==null||state.firstTouchId!==enemy.id)return 1;
  const r=state.maxHp>0?state.hp/state.maxHp:0;
  return r>=ULTIMATE_PLUMERIA.highRatio?ULTIMATE_PLUMERIA.highMult:r>=ULTIMATE_PLUMERIA.lowRatio?ULTIMATE_PLUMERIA.lowMult:1;
}
