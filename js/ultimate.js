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
    shot:{name:'疾風の剣',text:'敵に触れると稀に加速する（発動確率80%。発動するたびに確率が半分になる）'},
    support:{name:'盾の加護',text:'攻撃力（直殴り）が10%アップする'}},
  omega:{
    shot:{name:'オーバーブースト',text:'壁に触れると一度だけ加速する'}, // v22：「守護の継承（最初に触れた味方にバリア300）」から変更
    support:{name:'オーバードライブ',text:'HPが50%以上の時、スピードが30%アップする'}},
  neo:{
    shot:{name:'ネオフィールド',text:'ショット後、停止位置にパワーフィールドを展開する（3ターン継続）'}, // v39：1ターン → 3ターン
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
    shot:{name:'花冠の一撃',text:'HPが40/80%以上の時、初撃の攻撃のみが2/3倍になる'},
    support:{name:'咲き誇る闘志',text:'敵を倒す度に、そのターンの間攻撃力（直殴り）が5%アップする'}},
  // v26：無量大数のスキル（スキル名は Claude の仮決め）。v34（ユーザー指定）：不可思議へ移動（不可思議がアルティメット・メダル交換、無量大数は通常キャラに）
  mysterious:{
    shot:{name:'無限の障壁',text:'ショット終了後、自身にバリア（耐久値5000）を付与する'},
    support:{name:'無限の浄化',text:'毒、猛毒によるダメージを半減させる'}},
  // v26b：エル（解放条件なし）。スキル名は Claude の仮決め
  eru:{
    shot:{name:'疾風の翼',text:'壁に触れると稀に加速する（発動確率80%。発動するたびに確率が半分になる）'},
    support:{name:'光翼の加護',text:'攻撃力（直殴り）が250アップする'}},
  // v26c：マクスウェル（ガチャ産）。スキル名は Claude の仮決め
  maxwell:{
    shot:{name:'悪魔の気まぐれ',text:'敵に触れると稀に加速する（発動確率80%。発動するたびに確率が半分になる）'},
    support:{name:'熱の循環',text:'撃種が貫通のキャラは、毎ターン終了時にHPを300回復する'}},
  // v26d：エボニー＆アイボリー（チップ交換）。スキル名は Claude の仮決め
  eboivory:{
    shot:{name:'白黒の贈り物',text:'停止後、最初に触れた壁の位置にアイテム（加速ブーツ・剣・短縮時計のいずれか）を生成する'},
    support:{name:'双色の守護',text:'バリアを持つキャラの友情コンボのダメージが50%アップする'}},
  // v26e：風神＆雷神（S-4報酬）。スキル名は Claude の仮決め
  fujin:{
    shot:{name:'風雷招来',text:'感電状態の敵に触れると自身がバブリー状態になり、一度だけ加速する。停止後、画面全体に電撃を3回走らせて全ての敵にダメージを与える（威力420・感電属性）'},
    support:{name:'追い風',text:'敵に触れた時、1度だけ加速する'}},
  // v26n：メビウス（解放条件なし）。スキル名は Claude の仮決め
  mebius:{
    shot:{name:'無限の刃',text:'最初に敵に触れた際、自身はアイテム「剣」の効果を獲得する'},
    support:{name:'循環の力',text:'全ての壁に触れた時、攻撃力（直殴り）が20%アップする'}},
  // v33：ルシファー・ノストラダムス（ガチャ産）。スキル名は Claude の仮決め
  lucifer:{
    shot:{name:'堕天の翼',text:'ショット中、ギミックによる減速（重力バリア・減速壁・減速床・撃種加速パネルの減速）を無効化する'},
    support:{name:'明けの明星',text:'撃種が砲撃型のキャラのHPが2000アップする'}},
  nostradamus:{
    shot:{name:'星詠みの予言',text:'最初に壁に触れると攻撃力（直殴り）が200アップする。敵に初めて触れる度に、それまでに触れた全ての敵へ貫通する星弾（威力450）を放つ（星弾は壁に刺さる）。停止後、刺さった星弾を一斉に自身の位置へ向けて回収する（威力900）。星弾は自身を貫通して画面の外へ抜け、通り道の敵にもダメージを与える'},
    support:{name:'予言の導き',text:'地雷に触れると1度だけ加速する'}},
  // v35：アネモネ（ディープ第20層の初クリア報酬）。スキル名は Claude の仮決め
  anemone:{
    shot:{name:'花風の疾走',text:'中ボス、あるいはボスに触れると加速する（1ショットに最大2回）'},
    support:{name:'癒やしの花弁',text:'いずれかの状態異常（毒・感電・火炎）の敵に触れると、1度だけHPを1000回復する'}},
  // v35b：ナイトメア（チップ交換）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  nightmare:{
    shot:{name:'悪夢の疾駆',text:'敵に触れると稀に加速する（発動確率80%。発動するたびに確率が半分になる）'},
    support:{name:'夢魔の加護',text:'撃種が貫通のキャラのHPが2000アップする'}},
  // v37：カムイ・スカーレット（チップ交換）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  kamui:{
    shot:{name:'神威の刃',text:'壁に触れる度に、攻撃力（直殴り）が50アップする（最大6回・＋300）'},
    support:{name:'神威の加護',text:'攻撃力（直殴り）が10%アップする'}},
  scarlet:{
    shot:{name:'緋炎の砲火',text:'触れた敵を火炎状態にする。停止後、近くの敵に向かってレーザー砲を放つ（威力380×8）'}, // v38：レーザー砲から炎の要素を除去
    support:{name:'緋色の追い風',text:'全ての壁に触れると一度だけ加速する'}},
  // v38：ギルティ・カーミラ（ガチャ）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  gilty:{
    shot:{name:'断罪の剣',text:'壁に触れるとアイテム「剣」の効果を獲得する'},
    support:{name:'背水の罪',text:'HPが50%以下の時、攻撃力（直殴り）が25%アップする'}},
  carmilla:{
    shot:{name:'血華の爆裂',text:'敵に触れると一度だけ爆発（威力500）を起こす'},
    support:{name:'夜の眷属',text:'友情コンボの威力が15%アップする'}},
  // v39：アルファ（S-5 の初クリア報酬）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  alpha:{
    shot:{name:'アルファフィールド',text:'停止後、停止位置に友情フィールドを展開する（3ターン継続）'},
    support:{name:'始まりの疾風',text:'敵を倒すと1度だけ加速する'}},
  // v45：ビッグクランチ（ディープ第30層の初クリア報酬）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  bigcrunch:{
    shot:{name:'収縮する重力',text:'敵に触れる度に、攻撃力（直殴り）が50アップする（最大5回・＋250）'},
    support:{name:'終焉の還元',text:'弱点に触れる度にHPを200回復する'}},
  // v45：ツクモ（ガチャ）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  tsukumo:{
    shot:{name:'百鬼の写し身',text:'最初に敵に触れた時、その位置に分身をセットする。分身に触れると、ツクモの友情コンボが分身の位置から発動する（2ターン継続）'},
    support:{name:'九十九の加護',text:'撃種が反射のキャラの与えるダメージが20%アップする'}},
  // v59：カエサル（S-6 の初クリア報酬）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  caesar:{
    shot:{name:'覇王の進軍',text:'味方に触れると一度だけ加速する'},
    support:{name:'皇帝の号令',text:'このキャラに触れると一度だけ加速する'}},
  // v64：イゾルデ（ディープ第40層の初クリア報酬）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  isolde:{
    shot:{name:'癒し手の献身',text:'触れた味方の毒状態（猛毒も含む）を解除する。解除した場合、自身はアイテム「剣」の効果を獲得する'},
    support:{name:'白き手の庇護',text:'受けるダメージを10%軽減する'}},
  // テキーラ（ディープ第50層の初クリア報酬）・妲己（チップ交換）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  tekira:{
    shot:{name:'蒼蓮の疾走',text:'敵に触れると稀に加速する（発動確率80%。発動するたびに確率が半分になる）'},
    support:{name:'蒼蓮の清め',text:'このキャラに触れると、状態異常と攻撃力ダウン（減攻壁）を解除する'}},
  dakki:{
    shot:{name:'傾国の毒',text:'触れた敵を毒状態にする'},
    support:{name:'妖狐の結界',text:'ボスエリアに入った時、バリア（耐久値1500）を付与する'}},
  // サーティーン（ガチャ）。スキル内容はユーザー指定、スキル名は Claude の仮決め
  sath:{
    shot:{name:'死神の疾走',text:'各壁面に初めて触れる度に加速する（1ショットに最大4回）'},
    support:{name:'死神の泡',text:'このキャラに触れるとバブリー状態となり、一度だけ加速する'}},
};
const ULTIMATE_MEBIUS={atk:1.2}; // ショットスキルの剣は simulation.js のステージアイテム「剣」と同じ効果（そのキャラの次の手番が終わるまで）
const ULTIMATE_BOMB={power:320,radius:140,maxHits:3};
const ULTIMATE_SUPPORT_HEAL=500,ULTIMATE_WALL_HEAL=2000,ULTIMATE_ATK_UP=1.2,ULTIMATE_ATK_TOUCHES=3,ULTIMATE_BUBBLY_TURNS=4;
const ULTIMATE_AEGIS={chance:.8,support:1.1},ULTIMATE_OMEGA={speed:1.3,hpRatio:.5};
const ULTIMATE_NEO={heal:400,fieldTurns:3},ULTIMATE_MAESTRO={heart:.15},ULTIMATE_PHILO={power:666,support:1.2};
const ULTIMATE_ARCANA={heal:200,atkStep:.05,keepChance:.5};
// v19：マエストロ（新）・ヤクモ・マサムネ（マエストロの旧スキル）・プルメリア
const ULTIMATE_MAESTRO_NEW={barrier:500,allyHeal:100};
const ULTIMATE_YAKUMO={hpRatio:.3,barrier:1000};
const ULTIMATE_PLUMERIA={highRatio:.8,lowRatio:.4,highMult:3,lowMult:2,killStep:.05};
const ULTIMATE_INFINITY={barrier:5000,poison:.5};
const ULTIMATE_ERU={chance:.8,atk:250};
const ULTIMATE_MAXWELL={chance:.8,heal:300};
const ULTIMATE_EBOIVORY={friend:1.5};
// v33：ルシファー（サポート：砲撃型のHP+2000）・ノストラダムス（ショット：最初の壁で攻撃力+200、星弾の威力 power。星弾の処理・描画は friendship3.js の (10)（v35 で friendship2.js から移動））
const ULTIMATE_LUCIFER={hp:2000};
const ULTIMATE_NOSTRA={atk:200,power:450,recallPower:900};
// v35：アネモネ（ショット：中ボス・ボスに触れると加速（1ショットに最大 accel 回）／サポート：状態異常の敵に触れるとHP heal 回復（1ショットに1度））
const ULTIMATE_ANEMONE={accel:2,heal:1000};
// v35b：ナイトメア（ショット：敵に触れると稀に加速（マクスウェルと同じ確率）／サポート：アルティメット以外の貫通キャラのHP+hp）
const ULTIMATE_NIGHTMARE={chance:.8,hp:2000};
// v37：カムイ（ショット：壁に触れる度に攻撃力+atk、最大 max 回／サポート：アルティメット以外の攻撃力（直殴り）×support）
// スカーレット（ショット：触れた敵を火炎状態に。停止後の炎のレーザー砲は friendship3.js の (12) SCARLET_BLAZE / spawnScarletBlaze。サポートは全ての壁で1度だけ加速）
const ULTIMATE_KAMUI={atk:50,max:6,support:1.1};
// v38：ギルティ（ショット：壁に触れると剣（ステージアイテムと同じ効果）／サポート：HPが hpRatio 以下の時、アルティメット以外の攻撃力（直殴り）×atk）
// カーミラ（ショット：敵に触れると1ショットに1度だけ、触れた位置で爆発（威力 power・半径 radius）／サポート：アルティメット以外の友情×friend）
const ULTIMATE_GILTY={hpRatio:.5,atk:1.25};
const ULTIMATE_CARMILLA={power:500,radius:150,maxHits:1,friend:1.15};
// v39：アルファ（ショット：停止位置に友情フィールド（FRIEND_FIELD と同じ範囲・倍率）を fieldTurns ターン／サポート：アルティメット以外の手番キャラが敵を倒すと1ショットに1度だけ加速）
const ULTIMATE_ALPHA={fieldTurns:3};
// v45：ビッグクランチ（ショット：敵に触れる度に攻撃力+atk、最大 max 回／サポート：アルティメット以外の手番キャラが弱点に触れる度にHP heal 回復）
const ULTIMATE_BIGCRUNCH={atk:50,max:5,heal:200};
// v45：ツクモ（ショット：最初に敵に触れた位置に分身（処理・描画は friendship3.js の (14) TSUKUMO_CLONE）／サポート：アルティメット以外の反射キャラの与えるダメージ×support）
const ULTIMATE_TSUKUMO={support:1.2};
// v64：イゾルデ（サポート：アルティメット以外の味方が受ける全てのダメージ×taken）
const ULTIMATE_ISOLDE={taken:.9};
// テキーラ（ショット：敵に触れると稀に加速（マクスウェル・ナイトメアと同じ確率））・妲己（サポート：ボスエリア開始時にアルティメット以外の味方へバリア barrier）
const ULTIMATE_TEKIRA={chance:.8};
const ULTIMATE_DAKKI={barrier:1500};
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
  state.ult={eruChance:ULTIMATE_ERU.chance,maxwellChance:ULTIMATE_MAXWELL.chance,nightmareChance:ULTIMATE_NIGHTMARE.chance,tekiraChance:ULTIMATE_TEKIRA.chance,touched:new Set(),bombFired:false,wallHealed:false,supportHealed:false,supportAccel:false,aegisChance:ULTIMATE_AEGIS.chance,invincibleNote:0,lastAlly:null,yakumoAccel:false,omegaAccel:false,fujinAccel:false,fujinShotAccel:false,mebiusSword:false,mebiusAtk:false,nosAtk:false,nosTouched:new Set(),nosStars:null,nosMineAccel:false,anemoneAccel:0,anemoneHealed:false,giltySword:false,carmillaBlast:false,alphaAccel:false,plumeriaUsed:false};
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
  if(ultimateSkillOn(unit,'nightmare')&&!unit.launching&&Math.random()<s.nightmareChance){s.nightmareChance/=2;superAccelerate(unit);} // ナイトメアのショットスキル（v35b）
  if(ultimateSkillOn(unit,'tekira')&&!unit.launching&&Math.random()<s.tekiraChance){s.tekiraChance/=2;superAccelerate(unit);} // テキーラのショットスキル
  if(ultimateSkillOn(unit,'dakki')&&!unit.launching&&unit===activeMover())applyPoison(enemy); // 妲己のショットスキル：触れた敵を毒状態に
  if(ultimateSkillOn(unit,'philosophia')&&typeof applyPoison==='function')applyPoison(enemy);
  if(ultimateSkillOn(unit,'scarlet')&&!unit.launching&&unit===activeMover()&&typeof applyBurn==='function')applyBurn(enemy); // スカーレットのショットスキル（v37）：触れた敵を火炎状態に
  // カーミラのショットスキル（v38）：敵に触れると1ショットに1度だけ、触れた位置で爆発（味方の友情も誘発する通常の爆発）
  if(ultimateSkillOn(unit,'carmilla')&&!unit.launching&&unit===activeMover()&&!s.carmillaBlast){
    s.carmillaBlast=true;
    const C=ULTIMATE_CARMILLA,d=Math.hypot(unit.x-enemy.x,unit.y-enemy.y)||1,off=Math.min(d,enemy.r||30),p={x:enemy.x+(unit.x-enemy.x)/d*off,y:enemy.y+(unit.y-enemy.y)/d*off};
    const damage=C.power*(effectiveAttack(unit)/1000)*(unit.chipFriendMultiplier||1)*(typeof friendBoost==='function'?friendBoost(unit):1);
    withDamageOwner(unit,()=>spawnExplosion('ally',p,state.enemies.filter(e=>targetable(e)),{radius:C.radius,maxHits:C.maxHits,damage,color:unit.color}));
    floatingText(unit.x,unit.y-70,'BLOOD BURST',unit.color,15);
  }
  // 風神＆雷神（v26e）：ショットスキル＝感電状態の敵に触れると自身がバブリー（そのターン）＋1ショットに1度だけ加速（v31）。サポート＝敵に触れた時に1度だけ加速
  if(ultimateSkillOn(unit,'fujin')&&!unit.launching&&enemy.shockTurns>0){
    if(!unit.bubblyGift){unit.bubblyGift=true;floatingText(unit.x,unit.y-70,'BUBBLY','#3aa7d8',15);ring(unit.x,unit.y,'#7fd8ff',70,.45);}
    if(!s.fujinShotAccel){s.fujinShotAccel=true;superAccelerate(unit);}
  }
  if(supportActive('fujin')&&supportTarget(unit)&&!unit.launching&&unit===activeMover()&&!s.fujinAccel){s.fujinAccel=true;superAccelerate(unit);}
  if(ultimateSkillOn(unit,'mebius')&&!unit.launching&&unit===activeMover()&&!s.mebiusSword){ // メビウスのショットスキル（v26n）
    s.mebiusSword=true;unit.itemSword={turn:state.turn};floatingText(unit.x,unit.y-70,'SWORD ×'+STAGE_ITEMS.sword.mult,'#bc8130',15);ring(unit.x,unit.y,'#e0a84a',70,.45);
  }
  // ノストラダムスのショットスキル（v33）：敵に初めて触れる度に、それまでに触れた全ての敵（今の敵も含む）へ星弾を1発ずつ放つ
  if(ultimateSkillOn(unit,'nostradamus')&&!unit.launching&&unit===activeMover()&&!s.nosTouched.has(enemy.id)){
    s.nosTouched.add(enemy.id);
    const targets=state.enemies.filter(e=>standing(e)&&s.nosTouched.has(e.id));
    if(targets.length&&typeof fireNostraStars==='function')fireNostraStars(unit,targets);
  }
  // アネモネ（v35）：ショットスキル＝中ボス・ボスに触れる度に加速（1ショットに最大2回）。サポート＝アルティメット以外の手番キャラが状態異常の敵に触れると1度だけHP1000回復
  if(ultimateSkillOn(unit,'anemone')&&!unit.launching&&unit===activeMover()&&(enemy.boss||enemy.midBoss)&&(s.anemoneAccel||0)<ULTIMATE_ANEMONE.accel){s.anemoneAccel=(s.anemoneAccel||0)+1;superAccelerate(unit);}
  if(supportActive('anemone')&&supportTarget(unit)&&!unit.launching&&unit===activeMover()&&!s.anemoneHealed&&(enemy.poisonTurns>0||enemy.shockTurns>0||enemy.burnTurns>0)){s.anemoneHealed=true;ultimateHeal(unit,ULTIMATE_ANEMONE.heal,'ANEMONE HEAL','#3f74b8');}
  // ツクモのショットスキル（v45）：最初に敵に触れた時、その位置に分身をセット
  if(ultimateSkillOn(unit,'tsukumo')&&!unit.launching&&unit===activeMover()&&!s.tsukumoClone){s.tsukumoClone=true;if(typeof setTsukumoClone==='function')setTsukumoClone(unit);}
  // ビッグクランチのショットスキル（v45）：敵に触れる度に攻撃力+50（そのショット中、最大5回）
  if(ultimateSkillOn(unit,'bigcrunch')&&!unit.launching&&unit===activeMover()&&(s.crunchTouches||0)<ULTIMATE_BIGCRUNCH.max){s.crunchTouches=(s.crunchTouches||0)+1;floatingText(unit.x,unit.y-70,'ATK +'+ULTIMATE_BIGCRUNCH.atk*s.crunchTouches,unit.color,15);ring(unit.x,unit.y,unit.color,60,.35);}
  if(supportActive('eclipse')&&supportTarget(unit)&&!s.supportHealed){s.supportHealed=true;ultimateHeal(unit,ULTIMATE_SUPPORT_HEAL,'SUPPORT HEAL','#7a5cc0');}
}
// 弱点に触れた時（直殴りで弱点ダメージが入った瞬間。battle.js の damageEnemy から呼ばれる）
// アルカナのショットスキル：触れる度にHP200回復＋攻撃力5%アップ（そのショット中、加算で重ねがけ）
// ビッグクランチのサポート（v45）：アルティメット以外の手番キャラが弱点に触れる度にHP200回復
function ultimateWeakTouch(unit,enemy){
  if(supportActive('bigcrunch')&&supportTarget(unit)&&!unit.launching&&unit===activeMover())ultimateHeal(unit,ULTIMATE_BIGCRUNCH.heal,'CRUNCH HEAL','#7d3fc8');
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
  if(ultimateSkillOn(unit,'nostradamus')&&!unit.launching&&!s.nosAtk){s.nosAtk=true;floatingText(unit.x,unit.y-70,'ATK +'+ULTIMATE_NOSTRA.atk,unit.color,15);ring(unit.x,unit.y,unit.color,70,.45);} // ノストラダムスのショットスキル（v33）
  if(ultimateSkillOn(unit,'eru')&&!unit.launching&&Math.random()<s.eruChance){s.eruChance/=2;superAccelerate(unit);} // エルのショットスキル（v26b）
  if(ultimateSkillOn(unit,'omega')&&!s.omegaAccel){s.omegaAccel=true;superAccelerate(unit);} // オメガのショットスキル（v22）：壁に触れると1ショット1回加速
  // サーティーンのショットスキル：各壁面に初めて触れる度に加速（角で2面に同時に触れた時は、面の数だけ加速）
  if(ultimateSkillOn(unit,'sath')&&!unit.launching&&unit===activeMover())for(const n=state.wallSides?.size||0;(s.sathWalls||0)<n;){s.sathWalls=(s.sathWalls||0)+1;superAccelerate(unit);}
  if(ultimateSkillOn(unit,'blossom')&&!s.wallHealed){s.wallHealed=true;ultimateHeal(unit,ULTIMATE_WALL_HEAL,'BLOSSOM HEAL','#e0558a');}
  if(supportActive('mebius')&&supportTarget(unit)&&!unit.launching&&unit===activeMover()&&!s.mebiusAtk&&(state.wallSides?.size||0)>=4){ // メビウスのサポート（v26n）：そのショットの間、攻撃力+20%
    s.mebiusAtk=true;unit.ultAtkUp=(unit.ultAtkUp||1)*ULTIMATE_MEBIUS.atk;floatingText(unit.x,unit.y-84,'ATK +20%','#2f9a85',14);ring(unit.x,unit.y,'#3fb9a0',70,.45);
  }
  if(supportActive('blossom')&&supportTarget(unit)&&!s.supportAccel&&(state.wallSides?.size||0)>=4){s.supportAccel=true;superAccelerate(unit);}
  // カムイのショットスキル（v37）：壁に触れる度に攻撃力+50（そのショット中、最大6回）
  if(ultimateSkillOn(unit,'kamui')&&!unit.launching&&unit===activeMover()&&(s.kamuiWalls||0)<ULTIMATE_KAMUI.max){s.kamuiWalls=(s.kamuiWalls||0)+1;floatingText(unit.x,unit.y-70,'ATK +'+ULTIMATE_KAMUI.atk*s.kamuiWalls,unit.color,15);ring(unit.x,unit.y,unit.color,60,.35);}
  // ギルティのショットスキル（v38）：壁に触れるとアイテム「剣」の効果（そのキャラの次の手番が終わるまで。1ショットに1度）
  if(ultimateSkillOn(unit,'gilty')&&!unit.launching&&unit===activeMover()&&!s.giltySword){
    s.giltySword=true;unit.itemSword={turn:state.turn};floatingText(unit.x,unit.y-70,'SWORD ×'+STAGE_ITEMS.sword.mult,'#bc8130',15);ring(unit.x,unit.y,'#e0a84a',70,.45);
  }
  // スカーレットのサポート（v37）：アルティメット以外の手番キャラが全ての壁に触れると1度だけ加速
  if(supportActive('scarlet')&&supportTarget(unit)&&!unit.launching&&unit===activeMover()&&!s.scarletAccel&&(state.wallSides?.size||0)>=4){s.scarletAccel=true;superAccelerate(unit);}
}
function giveUltimateBarrier(ally,amount,color){
  if((ally.barrierHp||0)>=amount)return false;
  ally.barrierHp=amount;ring(ally.x,ally.y,color,48,.45);floatingText(ally.x,ally.y-46,'BARRIER '+amount,color,13);return true;
}
// 手番キャラが味方に触れる度（同じ味方に触れ直した時も含む）：マエストロのショットスキル用に「最後に触れた味方」を記録（v19）
function ultimateAllyContact(unit,ally){
  if(unit.launching||unit!==activeMover())return;
  ultState(unit).lastAlly=ally;
  if(isUltimateUnit(ally)&&ally.charId==='tekira'&&supportTarget(unit))ultimateCleanse(unit); // テキーラのサポート：触れ直した時も効く
}
// テキーラのサポート：毒・猛毒と、減攻壁の攻撃力ダウンを解除（解除した後にもう一度減攻壁に触れれば、またダウンする）
function ultimateCleanse(unit){
  const names=[];
  if(unit.poisonTurns>0){unit.poisonTurns=0;unit.poisonDamage=ALLY_POISON_DAMAGE;names.push('毒');}
  if(powerDowned(unit)){endPowerDown(unit);unit.powerDownLabel=false;names.push('攻撃力ダウン');}
  if(names.length){floatingText(unit.x,unit.y-unit.r-28,names.join('・')+' 解除','#2a62c9',14);ring(unit.x,unit.y,'#7fc4f0',unit.r+30,.45);}
}
// エリア開始時（simulation.js の setupArea から呼ばれる）：妲己のサポート。ボスのいるエリアに入ると、アルティメット以外の味方全員にバリア1500（既に1500以上のバリアがあればそのまま）
function ultimateAreaStart(){
  if(supportActive('dakki')&&state.enemies.some(e=>e.boss))for(const u of state.units)if(supportTarget(u))giveUltimateBarrier(u,ULTIMATE_DAKKI.barrier,'#a03cc0');
}
// そのショットで新しい味方に触れる度（v19）：ヤクモのショットスキル・マエストロのサポートスキル
function ultimateEachAllyTouch(unit,ally){
  if(unit.launching||unit!==activeMover())return;
  const s=ultState(unit);
  if(ultimateSkillOn(unit,'yakumo')&&!s.yakumoAccel&&state.units.length>1&&(state.touchedAllies?.size||0)>=state.units.length-1){s.yakumoAccel=true;superAccelerate(unit);floatingText(unit.x,unit.y-84,'ALL TOUCH','#d3a90f',13);}
  // カエサル（v59）：ショットスキル＝味方に触れると1ショットに1度だけ加速。サポート＝アルティメット以外の手番キャラがカエサルに触れると1ショットに1度だけ加速
  if(ultimateSkillOn(unit,'caesar')&&!s.caesarAccel){s.caesarAccel=true;superAccelerate(unit);}
  if(isUltimateUnit(ally)&&ally.charId==='caesar'&&supportTarget(unit)&&!s.caesarSupport){s.caesarSupport=true;superAccelerate(unit);}
  // サーティーンのサポート：アルティメット以外の手番キャラがサーティーンに触れると、バブリー状態（そのターンのみ）＋1ショットに1度だけ加速
  if(isUltimateUnit(ally)&&ally.charId==='sath'&&supportTarget(unit)&&!s.sathSupport){
    s.sathSupport=true;unit.bubblyGift=true;floatingText(unit.x,unit.y-70,'BUBBLY','#3aa7d8',15);ring(unit.x,unit.y,'#7fd8ff',70,.45);superAccelerate(unit);
  }
  // イゾルデのショットスキル（v64）：触れた味方の毒・猛毒を解除。解除できた時だけ自身がアイテム「剣」の効果を獲得（そのキャラの次の手番が終わるまで）
  if(ultimateSkillOn(unit,'isolde')&&ally.poisonTurns>0){
    ally.poisonTurns=0;ally.poisonDamage=ALLY_POISON_DAMAGE;floatingText(ally.x,ally.y-ally.r-28,'毒 解除','#3f9e6a',14);ring(ally.x,ally.y,'#8fe0b0',ally.r+18,.45);
    unit.itemSword={turn:state.turn};floatingText(unit.x,unit.y-70,'SWORD ×'+STAGE_ITEMS.sword.mult,'#bc8130',15);ring(unit.x,unit.y,'#e0a84a',70,.45);
  }
  if(supportActive('maestro')&&supportTarget(unit))ultimateHeal(unit,ULTIMATE_MAESTRO_NEW.allyHeal,'MAESTRO HEAL','#f579b3');
}
// チームがダメージを受けた後（v19）：ヤクモのサポート。HPが30%以下になった時、アルティメット以外の味方にバリア1000（30%を超えるまで再発動しない）
function ultimateTeamDamaged(){
  if(!supportActive('yakumo')||state.ultYakumoLow||state.hp>state.maxHp*ULTIMATE_YAKUMO.hpRatio)return;
  state.ultYakumoLow=true;let any=false;
  for(const u of state.units)if(supportTarget(u))any=giveUltimateBarrier(u,ULTIMATE_YAKUMO.barrier,'#d3a90f')||any;
  if(any){const m=activeMover()||state.units[0];floatingText(310,FIELD.top+70,'YAKUMO BARRIER','#b8900c',17);ring(m.x,m.y,'#f0d24a',90,.5);}
}
// アルファのサポート（v39）：アルティメット以外の手番キャラが（自身の攻撃で）敵を倒すと、1ショットに1度だけ加速
function ultimateAlphaKill(owner){
  if(!owner||!supportActive('alpha')||!supportTarget(owner)||owner.launching||owner!==activeMover()||state.phase!=='moving'||state.unitStopped)return;
  const s=ultState(owner);if(s.alphaAccel)return;
  s.alphaAccel=true;superAccelerate(owner);floatingText(owner.x,owner.y-84,'ALPHA BOOST','#2f4fa8',13);
}
// 敵を倒した時（v19）：プルメリアのサポート。倒した味方（アルティメット以外）の攻撃力（直殴り）+5%（加算で重ねがけ。12/08からそのターンのみ：次のターン開始時に ultimateNextTurn で0に戻す）
function ultimateEnemyDefeated(owner,enemy){
  ultimateAlphaKill(owner);
  if(!owner||!supportActive('plumeria')||!supportTarget(owner)||!state.units.includes(owner))return;
  owner.ultKillAtk=(owner.ultKillAtk||0)+ULTIMATE_PLUMERIA.killStep;
  floatingText(owner.x,owner.y-70,'ATK +'+Math.round(owner.ultKillAtk*100)+'%','#ec6f9c',13);
}
// 手番キャラの停止時
function ultimateOnStop(unit){
  if(ultimateSkillOn(unit,'maestro')){const ally=ultState(unit).lastAlly;if(ally&&ally!==unit)giveUltimateBarrier(ally,ULTIMATE_MAESTRO_NEW.barrier,'#f579b3');}
  if(ultimateSkillOn(unit,'eboivory')&&ultState(unit).firstWall){const w=ultState(unit).firstWall;spawnStageItemOnWall(w.side,w.along);}
  if(ultimateSkillOn(unit,'fujin'))spawnFujinStorm(unit);
  if(ultimateSkillOn(unit,'scarlet')&&typeof spawnScarletBlaze==='function')spawnScarletBlaze(unit); // スカーレットのショットスキル（v37）：レーザー砲（v38 で炎の要素を除去）
  if(ultimateSkillOn(unit,'nostradamus')&&typeof recallNostraStars==='function')recallNostraStars(unit); // ノストラダムスのショットスキル（v33）：刺さった星弾の回収 // 風神＆雷神のショットスキル（v26e）：全画面電撃3回
  if(ultimateSkillOn(unit,'mysterious'))giveUltimateBarrier(unit,ULTIMATE_INFINITY.barrier,'#7b5ce6'); // 不可思議のショットスキル（v26 無量大数 → v34 不可思議へ移動）
  if(ultimateSkillOn(unit,'alpha'))addPowerField(unit.x,unit.y,FRIEND_FIELD.radius,unit.color,state.turn+ULTIMATE_ALPHA.fieldTurns,'alpha','friend',true); // アルファのショットスキル（v39）：友情フィールド3ターン
  if(ultimateSkillOn(unit,'neo'))addPowerField(unit.x,unit.y,POWER_FIELD.radius,'#5aa0e8',state.turn+ULTIMATE_NEO.fieldTurns,'neo','power',true); // v39：3ターン継続（ULTIMATE_NEO.fieldTurns）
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
  state.tsukumoClones=(state.tsukumoClones||[]).filter(c=>c.untilTurn>=state.turn); // ツクモの分身（v45）
}
// ルシファーのショットスキル（v33）：自身のショット中はギミックによる減速を受けない（simulation.js の重力バリア・減速壁・減速床・撃種加速パネル）
function ultimateIgnoreSlow(unit,label=true){
  if(!ultimateSkillOn(unit,'lucifer')||unit.launching||unit!==activeMover())return false;
  if(label&&state.clock-(unit.noSlowNoteAt??-9)>.35){unit.noSlowNoteAt=state.clock;floatingText(unit.x,unit.y-40,'NO SLOW',unit.color,12);}
  return true;
}
// ルシファーのサポート（v33）：アルティメット以外の砲撃型のキャラのHP+2000（チームHPの合計に入る。battle.js の makeUnits から呼ばれる）
// ナイトメアのサポート（v35b）：アルティメット以外の貫通のキャラのHP+2000（ルシファーと重なれば両方加算）
function ultimateApplyHpBonus(units){
  const lucifer=units.some(u=>u.ultimate&&u.charId==='lucifer'),nightmare=units.some(u=>u.ultimate&&u.charId==='nightmare');
  for(const u of units){
    if(u.ultimate)continue;
    if(lucifer&&u.battleStyle==='artillery')u.hp+=ULTIMATE_LUCIFER.hp;
    if(nightmare&&isPiercing(u))u.hp+=ULTIMATE_NIGHTMARE.hp;
  }
  return units;
}
// ノストラダムスのサポート（v33）：アルティメット以外の手番キャラが地雷に触れると、1ショットに1度だけ加速（simulation.js の地雷の処理から呼ばれる）
function ultimateMineTouch(unit){
  if(!supportActive('nostradamus')||!supportTarget(unit)||unit.launching||unit!==activeMover())return;
  const s=ultState(unit);if(s.nosMineAccel)return;
  s.nosMineAccel=true;superAccelerate(unit);
}
// インフィニティのサポート（v26）：アルティメット以外の味方が受ける毒・猛毒の継続ダメージを半減（friendship.js の tickAllyPoison から呼ばれる）
const ultimatePoisonMultiplier=u=>supportActive('mysterious')&&supportTarget(u)?ULTIMATE_INFINITY.poison:1;
// イゾルデのサポート（v64）：アルティメット以外の味方が受けるダメージ×0.9（敵の攻撃・ギミック・毒の全て。battle.js の damageTeam から呼ばれる）
const ultimateDamageTaken=u=>supportActive('isolde')&&supportTarget(u)?ULTIMATE_ISOLDE.taken:1;
// ハートの出現確率（ソナタのサポート（v19 まではマエストロ、v21 まではマサムネ）：+15%）
const ultimateHeartBonus=()=>supportActive('sonata')?ULTIMATE_MAESTRO.heart:0;
// マサムネのサポート（v21 まではソナタ）：各エリア開始から4ターン、アルティメット以外の味方はバブリー状態
const ultimateSupportBubbly=u=>!!(u&&state&&supportTarget(u)&&supportActive('masamune')&&state.waveTurn<=ULTIMATE_BUBBLY_TURNS);

// パワーフィールド（友情コンボ・ネオのショットスキル）。untilTurn のターンが終わるまで残る。
// 友情フィールド（v26r）も同じ配列に kind:'friend' で入れる（描画・ターン管理は共通、効果の判定だけ別）。
function addPowerField(x,y,radius,color,untilTurn,source,kind='power',persistent=false){
  state.powerFields??=[];
  state.powerFields.push({x,y,r:radius,color,untilTurn,source,kind,persistent,born:state.clock});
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
  if(supportActive('eru')&&supportTarget(unit)){const a=effectiveAttack(unit);if(a>0)m*=(a+ULTIMATE_ERU.atk)/a;}
  if(ultimateSkillOn(unit,'nostradamus')&&state.ult?.nosAtk===true&&unit===activeMover()){const a=effectiveAttack(unit);if(a>0)m*=(a+ULTIMATE_NOSTRA.atk)/a;} // ノストラダムス（v33）：最初の壁で攻撃力+200（そのショット） // エルのサポート（v26b）：攻撃力＋250（直殴りのみ）
  if(supportActive('kamui')&&supportTarget(unit))m*=ULTIMATE_KAMUI.support; // カムイのサポート（v37）：攻撃力+10%
  if(ultimateSkillOn(unit,'kamui')&&state.ult?.kamuiWalls&&unit===activeMover()){const a=effectiveAttack(unit);if(a>0)m*=(a+ULTIMATE_KAMUI.atk*state.ult.kamuiWalls)/a;} // カムイ（v37）：壁に触れる度に攻撃力+50
  if(ultimateSkillOn(unit,'bigcrunch')&&state.ult?.crunchTouches&&unit===activeMover()){const a=effectiveAttack(unit);if(a>0)m*=(a+ULTIMATE_BIGCRUNCH.atk*state.ult.crunchTouches)/a;} // ビッグクランチ（v45）：敵に触れる度に攻撃力+50
  if(supportActive('gilty')&&supportTarget(unit)&&state.maxHp>0&&state.hp<=state.maxHp*ULTIMATE_GILTY.hpRatio)m*=ULTIMATE_GILTY.atk; // ギルティのサポート（v38）：HP50%以下で攻撃力+25%
  if(inPowerField(unit))m*=POWER_FIELD.mult;
  return m;
}
// 直殴り・友情の両方に乗る倍率（与えるダメージ）。友情で持ち主が不明な場合は、アルティメット以外の味方として扱う。
function ultimateDamageMultiplier(owner,enemy,friendship){
  return plumeriaFirstMultiplier(owner,enemy)*philosophiaSupportMultiplier(owner,enemy,friendship)*eboivorySupportMultiplier(owner,friendship)*carmillaSupportMultiplier(owner,friendship)*tsukumoSupportMultiplier(owner);
}
// ツクモのサポート（v45）：アルティメット以外の反射キャラの与えるダメージ（直殴り・友情）×1.2。持ち主が不明な友情には乗らない
const tsukumoSupportMultiplier=owner=>owner&&supportActive('tsukumo')&&supportTarget(owner)&&!isPiercing(owner)?ULTIMATE_TSUKUMO.support:1;
// カーミラのサポート（v38）：アルティメット以外の味方の友情×1.15（持ち主が不明な友情もアルティメット以外として扱う）
const carmillaSupportMultiplier=(owner,friendship)=>friendship&&supportActive('carmilla')&&(owner?supportTarget(owner):true)?ULTIMATE_CARMILLA.friend:1;
// エボニー＆アイボリーのサポート（v26d）：バリアを持つ味方（アルティメット以外）の友情のダメージ×1.5
const eboivorySupportMultiplier=(owner,friendship)=>friendship&&supportActive('eboivory')&&supportTarget(owner)&&(owner.barrierHp||0)>0?ULTIMATE_EBOIVORY.friend:1;
function philosophiaSupportMultiplier(owner,enemy,friendship){
  if(!supportActive('philosophia'))return 1;
  if(owner?supportTarget(owner)===false:!friendship)return 1;
  return enemy&&(enemy.poisonTurns>0||enemy.shockTurns>0)?ULTIMATE_PHILO.support:1;
}
// プルメリアのショットスキル（v19）：自身のショット中、そのショットで最初に触れた敵への初回ヒット（直殴り・自身の友情）がHP40%以上で2倍、80%以上で3倍
function plumeriaFirstMultiplier(owner,enemy){
  if(!enemy||!ultimateSkillOn(owner,'plumeria')||owner!==activeMover()||state.phase!=='moving'||state.firstTouchId==null||state.firstTouchId!==enemy.id)return 1;
  const s=ultState(owner);
  if(s.plumeriaUsed)return 1;
  s.plumeriaUsed=true;
  const r=state.maxHp>0?state.hp/state.maxHp:0;
  return r>=ULTIMATE_PLUMERIA.highRatio?ULTIMATE_PLUMERIA.highMult:r>=ULTIMATE_PLUMERIA.lowRatio?ULTIMATE_PLUMERIA.lowMult:1;
}