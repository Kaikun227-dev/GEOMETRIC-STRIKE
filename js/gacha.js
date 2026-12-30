'use strict';
// ガチャ（v18）：ストーン・排出テーブル・ガチャ産キャラ・ピックアップ・天井・ガチャ画面をこのファイルで管理する。
// index.html では progression.js の直前に読み込む（progression.js の読み込み中に isCharacterUnlocked が呼ばれ、ガチャのセーブが先に必要なため）。
// progression.js からは isGachaCharacter / stageClearStones / STONE_FIRST_CLEAR を使い、
// チップ生成（js/chip-forge.js）は chipSave.gacha.shards と gachaWalletHTML を使う。

// ---------------------------------------------------------------------------
// 設定・保存
// ---------------------------------------------------------------------------
// ガチャ・ストーンの保存（v18）。チップ・クリア記録と同じセーブに入れ、報酬の二重取りや部分保存を防ぐ。
// ガチャは Vol. ごとに分かれ、引いた Vol. のキャラだけが出る（12/30 ユーザー指定）。Vol. の ids に id を足すだけで排出対象・ピックアップ候補・編成の並び（通常の次。Vol. と ids の順）に反映され、その Vol. の中でキャラ枠24%を等分する。
// 次に追加するガチャキャラは Vol.3（ユーザー予告）：{id:'vol3',label:'Vol.3',ids:[...]} をここに足せば、画面の切り替えボタンも増える。
const GACHA_VOLUMES=[
 {id:'vol1',label:'Vol.1',ids:['courser','himiko','yakumo','masamune','basara','arsene','arca','eru','chihaya','babylon','solomon','mebius','kirinji','pandora','excalibur','lucifer','jikiru','amida','pola','sath']}, // マギア〜エル、ちはや〜ルシファー、ジキル＆ハイド〜サーティーン
 {id:'vol2',label:'Vol.2',ids:['kanon','benzaiten','gabriel','nostradamus','holmes','onyankopon','satori','gilty','gekirin','mose','ebisu','carmilla','robin','shinnou','jack','tsukumo','renaissance','jugem','schrodinger','maxwell']} // ルネサンス〜マクスウェル、カノン〜ツクモ
];
const GACHA_CHARACTER_IDS=GACHA_VOLUMES.flatMap(v=>v.ids); // v26c：バサラ〜マクスウェルを追加。v33：キリンジ〜ノストラダムスを追加。v34：アムネディア・不可思議をメダル交換へ移し、その枠に卑弥呼・ルネサンスを追加。v35（12/14 ユーザー指定）：クロノス〜シタデルの12体を通常キャラに降格（ガチャから除外）。v35b：メラン＆コリンをメダル交換へ移し、その枠にソロモン。シャーロック・ホームズ・オニャンコポンを追加。v38：サトリ・ギルティ・ゲキリン・モーセ・えびす・カーミラを追加。v45：ロビンフッド・神農・ジャックザリッパー・ツクモを追加。12/30：ジキル＆ハイド・アミダ・ポラリス・サーティーンを追加
const gachaVolumeById=id=>GACHA_VOLUMES.find(v=>v.id===id)||GACHA_VOLUMES[0];
const GACHA_COST=5;                 // 1回あたりのストーン（10回で50）
const GACHA_PITY=50;                // 50回ごとに、その回に引いた Vol. のピックアップ（なければその Vol. の全キャラ）から1体確定。回数は全 Vol. 共通
const GACHA_PICKUP_MAX=4;           // Vol. ごとの上限
const GACHA_PICKUP_WEIGHT=3;        // キャラ枠24%の中で、ピックアップ1体はそれ以外の3倍出やすい
const GACHA_TABLE=[
 {kind:'shard',label:'チップの欠片',rate:.38},
 {kind:'chip0',label:'各種チップ（等級）',rate:.20,tier:0},
 {kind:'chip1',label:'各種チップ（M）',rate:.12,tier:1},
 {kind:'chip2',label:'各種チップ（L）',rate:.06,tier:2},
 {kind:'character',label:'各種キャラ',rate:.24}
];
const CHIP_SHARD_RANGE=[3,8];       // チップの欠片1回分の個数（均等）
const GACHA_DUPLICATE_SHARDS=50;    // 入手済みのキャラが出たら、チップの欠片この個数に変換
const GACHA_DUPLICATE_ORBS={large:1}; // さらに経験値オーブ（大）を1個（12/30 ユーザー指定。オーブは chips.js）
const gachaDuplicateText=item=>'欠片×'+item.amount+'・オーブ（大）×'+GACHA_DUPLICATE_ORBS.large;
const STONE_FIRST_CLEAR=5;          // 全ステージ共通の初クリア報酬
const STONE_FIRST_CLEAR_SPECIAL=10; // スペシャルステージの初クリア報酬（12/09 ユーザー指定で5→10）
const STONE_FIRST_CLEAR_DEEP10=50;  // ディープ第10層の初クリア報酬（12/10 ユーザー指定。報酬欄ではなくこちらで50個）
const firstClearStones=stage=>stage?.category==='special'?STONE_FIRST_CLEAR_SPECIAL:stage?.category==='deep'&&stage.floor===10?STONE_FIRST_CLEAR_DEEP10:STONE_FIRST_CLEAR;
// クリアごとの報酬（初クリア時も初クリア報酬と別に貰える）：ノーマル第8〜10章（EX含む）1個、スペシャル5個（12/13 ユーザー指定で2→5）。
function stageClearStones(stage){
 if(stage.category==='special')return 5;
 const chapter=parseInt(stage.id);
 return !stage.category&&chapter>=8&&chapter<=10?1:0;
}
// クリアごとのチップの欠片（v26。初クリアでも毎回）：通常1〜10個。ノーマル第7章以降（EX含む）・スペシャル・ディープ第11層以降は3〜12個（均等）。
const CLEAR_SHARD_RANGE=[1,10],CLEAR_SHARD_RANGE_HIGH=[3,12];
function stageClearShardRange(stage){
 const high=stage.category==='special'||stage.category==='deep'&&stage.floor>=11||!stage.category&&parseInt(stage.id)>=7;
 return high?CLEAR_SHARD_RANGE_HIGH:CLEAR_SHARD_RANGE;
}
function rollClearShards(stage,random=Math.random){const [lo,hi]=stageClearShardRange(stage);return lo+Math.min(hi-lo,Math.floor(random()*(hi-lo+1)));}
// チップ交換キャラ（v26）：チップの欠片で交換して入手する（交換画面は js/chip-forge.js のチップ生成画面）。id: 必要な欠片の数
const CHIP_EXCHANGE_COSTS={sanzu:200,eris:200,laplace:200,anastasia:200,mirai:200,montecristo:200,mito:200,diablos:200,pirika:200,tartarus:200,klimt:200,luna:200,eboivory:500,nightmare:500,kamui:500,scarlet:500,vanitas:200,watatsumi:200,iroha:200,dakki:500}; // v26d の5体は Claude の仮決め（通常200・アルティメット500）。v34：無量大数はメダル交換へ。v35b：水戸光圀200・ナイトメア500（ユーザーの指定がなかったので同じ基準で仮決め）。v37：ディアボロス〜ルナ200・カムイ／スカーレット（アルティメット）500（同じ基準で仮決め）。12/28：ヴァニタス・ワタツミ・イロハ200、妲己（アルティメット）500（同じ基準で仮決め）
const isChipExchangeCharacter=id=>Object.hasOwn(CHIP_EXCHANGE_COSTS,id);
// メダル（v34）の設定・ドロップ・メダル交換キャラは js/medal-exchange.js（このファイルの直前に読み込む）。保存は下の chipSave.gacha.medals / medalExchanged / rewardMedals。
{
 const saved=chipSave.gacha||{},count=n=>Number.isSafeInteger(n)&&n>0?n:0;
 // v34：メダル交換キャラになったキャラを、以前ガチャ（アムネディア・不可思議）やチップ交換（無量大数）で入手済みなら入手済みのまま引き継ぐ
 const medalOwned=[...(Array.isArray(saved.medalExchanged)?saved.medalExchanged:[]),...Object.keys(saved.owned||{}).filter(id=>count(saved.owned[id])),...(Array.isArray(saved.exchanged)?saved.exchanged:[])];
 chipSave.gacha={stones:count(saved.stones),shards:count(saved.shards),pulls:count(saved.pulls),pity:count(saved.pity)%GACHA_PITY,
  owned:Object.fromEntries(Object.entries(saved.owned||{}).filter(([id,n])=>GACHA_CHARACTER_IDS.includes(id)&&count(n))),
  pickup:GACHA_VOLUMES.flatMap(v=>[...new Set(Array.isArray(saved.pickup)?saved.pickup:[])].filter(id=>v.ids.includes(id)).slice(0,GACHA_PICKUP_MAX)), // 全 Vol. の分をまとめて1つの配列に保存
  firstStones:[...new Set(Array.isArray(saved.firstStones)?saved.firstStones:[])].filter(id=>STAGE_BY_ID[id]),
  // v26m：ステージごとに受け取り済みのストーン（共通の初クリア分＋報酬欄の分）。数が後から増えたら一括習得で差分を受け取れる
  stonePaid:Object.fromEntries(Object.entries(saved.stonePaid||{}).filter(([id,n])=>STAGE_BY_ID[id]&&count(n))),
  rewardShards:[...new Set(Array.isArray(saved.rewardShards)?saved.rewardShards:[])].filter(id=>STAGE_BY_ID[id]), // v26m：報酬欄のチップの欠片を受け取ったステージ
  firstShards:[...new Set(Array.isArray(saved.firstShards)?saved.firstShards:[])].filter(id=>STAGE_BY_ID[id]), // v26k：クリア時のチップの欠片を受け取ったステージ（一括入手用）
  exchanged:[...new Set(Array.isArray(saved.exchanged)?saved.exchanged:[])].filter(isChipExchangeCharacter), // v26：チップ交換で入手したキャラ
  medals:count(saved.medals), // v34：メダル
  medalExchanged:[...new Set(medalOwned)].filter(isMedalExchangeCharacter), // v34：メダル交換で入手したキャラ
  rewardMedals:[...new Set(Array.isArray(saved.rewardMedals)?saved.rewardMedals:[])].filter(id=>STAGE_BY_ID[id])}; // v34：報酬欄のメダルを受け取ったステージ
}
const isGachaCharacter=id=>GACHA_CHARACTER_IDS.includes(id);

// ---------------------------------------------------------------------------
// 抽選・ストーン
// ---------------------------------------------------------------------------
const gachaRateText=r=>(r*100).toFixed(3).replace(/\.?0+$/,'')+'%';
const gachaPickupOf=volume=>chipSave.gacha.pickup.filter(id=>volume.ids.includes(id));
function gachaCharacterRates(volume=gachaVolume,pickup=gachaPickupOf(volume)){
 const rate=GACHA_TABLE.find(t=>t.kind==='character').rate,weight=id=>pickup.includes(id)?GACHA_PICKUP_WEIGHT:1,total=volume.ids.reduce((n,id)=>n+weight(id),0);
 return volume.ids.map(id=>({id,rate:rate*weight(id)/total,pickup:pickup.includes(id)}));
}
function pickGachaEntry(entries,random){let r=random()*entries.reduce((n,e)=>n+e.rate,0);for(const e of entries){r-=e.rate;if(r<0)return e;}return entries.at(-1);}
const pickGachaIndex=(length,random)=>Math.min(length-1,Math.floor(random()*length));
// 1回分の抽選（天井カウントもここで進める）。保存はしない。
function rollGachaItem(random=Math.random,volume=gachaVolume){
 const g=chipSave.gacha;g.pulls++;g.pity++;
 if(g.pity>=GACHA_PITY){g.pity=0;const pickup=gachaPickupOf(volume),pool=pickup.length?pickup:volume.ids;return {type:'character',id:pool[pickGachaIndex(pool.length,random)],pity:true};}
 const entry=pickGachaEntry(GACHA_TABLE,random);
 if(entry.kind==='shard')return {type:'shard',amount:CHIP_SHARD_RANGE[0]+pickGachaIndex(CHIP_SHARD_RANGE[1]-CHIP_SHARD_RANGE[0]+1,random)};
 if(entry.kind==='character')return {type:'character',id:pickGachaEntry(gachaCharacterRates(volume),random).id};
 const kinds=Object.keys(CHIP_TYPES);return {type:'chip',key:kinds[pickGachaIndex(kinds.length,random)]+':'+entry.tier};
}
function pullGacha(count,random=Math.random,volume=gachaVolume){
 const g=chipSave.gacha,cost=count*GACHA_COST;
 if(!Number.isInteger(count)||count<1)return {error:'回数が正しくありません。'};
 if(g.stones<cost)return {error:'ストーンが足りません（必要 '+cost+' ／ 所持 '+g.stones+'）。'};
 const previousBag={...chipSave.bag},previousGacha=structuredClone(g),previousGrowth=structuredClone(chipSave.growth),results=[];
 g.stones-=cost;
 for(let i=0;i<count;i++){
  const item=rollGachaItem(random,volume);
  if(item.type==='shard')g.shards+=item.amount;
  else if(item.type==='chip')chipSave.bag[item.key]=(chipSave.bag[item.key]||0)+1;
  else if(g.owned[item.id]){item.duplicate=true;item.amount=GACHA_DUPLICATE_SHARDS;g.shards+=item.amount;addOrbs(GACHA_DUPLICATE_ORBS);}
  else g.owned[item.id]=1;
  results.push(item);
 }
 if(!saveChips()){chipSave.bag=previousBag;chipSave.gacha=previousGacha;chipSave.growth=previousGrowth;return {error:'保存できませんでした。ストーンは消費していません。'};}
 return {results};
}
// volume のピックアップを ids に入れ替える（他の Vol. の分はそのまま）
function setGachaPickup(ids,volume=gachaVolume){
 const next=[...new Set(ids)].filter(id=>volume.ids.includes(id));
 if(next.length>GACHA_PICKUP_MAX)return false;
 const previous=chipSave.gacha.pickup;chipSave.gacha.pickup=[...previous.filter(id=>!volume.ids.includes(id)),...next];
 if(!saveChips()){chipSave.gacha.pickup=previous;return false;}
 return true;
}
// ストーンの一括習得（v26m 拡張）：クリア済みステージの「共通の初クリアストーン＋報酬欄のストーン」のうち未受け取りの分と、
// 報酬欄のチップの欠片（S-3 など）を受け取る。報酬が後から増えた・新設されたステージも差分だけ受け取れる。
// 記録（stonePaid）がない古いセーブは、初クリアストーン受け取り済みなら当時の5個、S-4 は当時の報酬30個を受け取り済みとみなす。
const LEGACY_REWARD_STONES={'S-4':30};
const stoneDue=id=>firstClearStones(STAGE_BY_ID[id])+(stageReward(id)?.stones||0);
function stonePaid(id){
 const g=chipSave.gacha;if(Object.hasOwn(g.stonePaid,id))return g.stonePaid[id];
 return g.firstStones.includes(id)?STONE_FIRST_CLEAR+(LEGACY_REWARD_STONES[id]||0):0;
}
const pendingStageStones=id=>Math.max(0,stoneDue(id)-stonePaid(id));
const pendingRewardShards=id=>chipSave.gacha.rewardShards.includes(id)?0:stageReward(id)?.shards||0;
const pendingRewardMedals=id=>chipSave.gacha.rewardMedals.includes(id)?0:stageReward(id)?.medals||0; // v34：報酬欄のメダル
function uncollectedFirstClearStages(){return chipSave.progress.cleared.filter(id=>STAGE_BY_ID[id]&&(pendingStageStones(id)>0||pendingRewardShards(id)>0||pendingRewardMedals(id)>0));}
const pendingFirstClearStones=()=>uncollectedFirstClearStages().reduce((n,id)=>n+pendingStageStones(id),0);
const pendingFirstClearShards=()=>uncollectedFirstClearStages().reduce((n,id)=>n+pendingRewardShards(id),0);
const pendingFirstClearMedals=()=>uncollectedFirstClearStages().reduce((n,id)=>n+pendingRewardMedals(id),0);
// 戻り値：{stones,shards,medals}（なければ0、保存失敗は-1）
function collectFirstClearStones(){
 const ids=uncollectedFirstClearStages();if(!ids.length)return 0;
 const g=chipSave.gacha,previous=structuredClone(g),stones=pendingFirstClearStones(),shards=pendingFirstClearShards(),medals=pendingFirstClearMedals();
 for(const id of ids){
  g.stonePaid[id]=Math.max(stonePaid(id),stoneDue(id));
  if(!g.firstStones.includes(id))g.firstStones.push(id);
  if(pendingRewardShards(id))g.rewardShards.push(id);
  if(pendingRewardMedals(id))g.rewardMedals.push(id);
 }
 g.stones+=stones;g.shards+=shards;g.medals+=medals;
 if(!saveChips()){chipSave.gacha=previous;return -1;}
 return {stones,shards,medals};
}
// チップの欠片の一括入手（v26k・チップ生成画面）：クリア済みなのにクリア時のチップの欠片を受け取っていないステージ
// （チップの欠片の追加前にクリアしたステージなど）1つにつき、クリア時と同じ数（rollClearShards）を受け取る。各ステージ1回だけ。
function uncollectedClearShardStages(){return chipSave.progress.cleared.filter(id=>STAGE_BY_ID[id]&&!chipSave.gacha.firstShards.includes(id));}
function collectClearShards(){
 const ids=uncollectedClearShardStages();if(!ids.length)return 0;
 const previous=structuredClone(chipSave.gacha),got=ids.reduce((n,id)=>n+rollClearShards(STAGE_BY_ID[id]),0);
 chipSave.gacha.firstShards.push(...ids);chipSave.gacha.shards+=got;
 if(!saveChips()){chipSave.gacha=previous;return -1;}
 return got;
}

// ---------------------------------------------------------------------------
// 画面
// ---------------------------------------------------------------------------
let gachaTab='pull',gachaResults=[],gachaVolume=GACHA_VOLUMES[0];
const gachaVolumesHTML=()=>`<div class="mycharacters-tabs gacha-volumes" role="group" aria-label="ガチャの種類">${GACHA_VOLUMES.map(v=>`<button type="button" class="outline-button" data-gacha-volume="${v.id}" aria-pressed="${v===gachaVolume}">${v.label}</button>`).join('')}</div>`;
function gachaWalletHTML(extra=''){
 const g=chipSave.gacha;
 return `<span>ストーン<strong>${fmt(g.stones)}</strong></span><span>チップの欠片<strong>${fmt(g.shards)}</strong></span><span>メダル<strong>${fmt(g.medals)}</strong></span>${extra}`;
}
function gachaCharacterChip(c){return `<span class="roster-avatar" style="${colorVars(c.color)}">${formationCharacterAvatarHTML(c)}</span>`;} // v26c：画像差し替え（共通ステージ設定）を反映
function gachaItemHTML(item){
 if(item.type==='shard')return `<li class="gacha-item is-shard"><span class="gacha-item-mark">◆</span><span>チップの欠片<small>×${item.amount}</small></span></li>`;
 if(item.type==='chip'){const tier=+item.key.split(':')[1];return `<li class="gacha-item is-chip tier-${tier}"><span class="gacha-item-mark">${CHIP_GRADE_NAMES[tier]}</span><span>${escapeHTML(chipName(item.key))}<small>${escapeHTML(chipDescription(item.key))}</small></span></li>`;}
 const c=CHAR_BY_ID[item.id];
 return `<li class="gacha-item is-character" style="${colorVars(c.color)}">${gachaCharacterChip(c)}<span>${escapeHTML(c.name)}<small>${escapeHTML(c.kana)}${item.pity?' ／ 天井':''}${item.duplicate?' ／ 入手済み → '+gachaDuplicateText(item):' ／ NEW'}</small></span></li>`;
}
function gachaPullHTML(){
 const g=chipSave.gacha,pickup=gachaPickupOf(gachaVolume);
 return `<div class="gacha-actions">${[1,10].map(n=>`<button type="button" class="primary-button" data-gacha-pull="${n}"${g.stones<n*GACHA_COST?' disabled':''}>${n}回引く<span>ストーン ${n*GACHA_COST}</span></button>`).join('')}</div>
  ${gachaResults.length?`<section class="panel-block gacha-results"><div class="section-label"><h3>前回の結果</h3><span class="tag">${gachaResults.length}回</span></div><ol>${gachaResults.map(gachaItemHTML).join('')}</ol></section>`:''}
  <section class="panel-block gacha-pickup"><div class="section-label"><h3>${gachaVolume.label} ピックアップ</h3><span class="tag">選択中 ${pickup.length} / ${GACHA_PICKUP_MAX}</span></div>
  <p class="screen-sub">選んだキャラはキャラ枠（${gachaRateText(GACHA_TABLE.find(t=>t.kind==='character').rate)}）の中で出やすくなります。${GACHA_PITY}回ごとにピックアップから1体確定（未選択なら${gachaVolume.label}の全キャラからランダム）。</p>
  <div class="gacha-pickup-list">${gachaVolume.ids.map(id=>{const c=CHAR_BY_ID[id],on=pickup.includes(id),owned=g.owned[id]||0;return `<label class="gacha-pickup-card${on?' is-on':''}" style="${colorVars(c.color)}"><input type="checkbox" data-gacha-pickup="${id}"${on?' checked':''}${!on&&pickup.length>=GACHA_PICKUP_MAX?' disabled':''}>${gachaCharacterChip(c)}<span>${escapeHTML(c.name)}<small>${escapeHTML(c.kana)} ／ ${owned?'入手済み':'未所持'}</small></span></label>`;}).join('')}</div></section>`;
}
function gachaRatesHTML(){
 const kinds=Object.keys(CHIP_TYPES),chars=gachaCharacterRates();
 return `<section class="panel-block gacha-rates"><div class="section-label"><h3>排出率</h3><span class="tag">1回 ストーン${GACHA_COST}</span></div>
  <table><thead><tr><th>種類</th><th>確率</th><th>内容</th></tr></thead><tbody>${GACHA_TABLE.map(t=>`<tr><th>${t.label}</th><td>${gachaRateText(t.rate)}</td><td>${t.kind==='shard'?CHIP_SHARD_RANGE[0]+'〜'+CHIP_SHARD_RANGE[1]+'個（各個数は均等）':t.kind==='character'?gachaVolume.ids.length+'体（ピックアップ分を下に表示）':kinds.length+'種類から均等（各 '+gachaRateText(t.rate/kinds.length)+'）'}</td></tr>`).join('')}</tbody></table>
  <p class="screen-sub">${GACHA_PITY}回引くごとに、その回はピックアップから1体確定（ピックアップなしなら${gachaVolume.label}の全キャラから均等）。天井までの回数は10連をまたいで数え、全てのVol.で共通です。入手済みのキャラが出た場合（天井を含む）は、チップの欠片×${GACHA_DUPLICATE_SHARDS}と経験値オーブ（大）×${GACHA_DUPLICATE_ORBS.large}に変換されます。</p></section>
  <section class="panel-block gacha-rates"><div class="section-label"><h3>${gachaVolume.label} キャラ</h3><span class="tag">ピックアップは他の${GACHA_PICKUP_WEIGHT}倍</span></div>
  <table><tbody>${chars.map(({id,rate,pickup})=>{const c=CHAR_BY_ID[id];return `<tr><th>${gachaCharacterChip(c)} ${escapeHTML(c.name)} <small>${escapeHTML(c.kana)}</small>${pickup?' <b class="gacha-badge">PICK UP</b>':''}</th><td>${gachaRateText(rate)}</td></tr>`;}).join('')}</tbody></table></section>
  <section class="panel-block gacha-rates"><div class="section-label"><h3>チップ</h3><span class="tag">${kinds.length}種類</span></div>
  <table><thead><tr><th>チップ</th>${[0,1,2].map(t=>'<th>'+CHIP_GRADE_NAMES[t]+'</th>').join('')}</tr></thead><tbody>${kinds.map(k=>`<tr><th>${escapeHTML(CHIP_TYPES[k].name)}</th>${[0,1,2].map(t=>'<td>'+gachaRateText(GACHA_TABLE.find(e=>e.tier===t).rate/kinds.length)+'</td>').join('')}</tr>`).join('')}</tbody></table></section>`;
}
// 演出：結果の最高レアに合わせた色で結晶が光り、カードが1枚ずつめくれる。タップ／スキップで即表示。
const gachaRarity=item=>item.type==='character'?4:item.type==='chip'?1+Number(item.key.split(':')[1]):0;
const GACHA_RARITY_CLASS=['shard','grade','m','l','character'];
function gachaCardHTML(item,i){
 const rarity=GACHA_RARITY_CLASS[gachaRarity(item)],c=item.type==='character'?CHAR_BY_ID[item.id]:null;
 const icon=c?`<span class="gacha-card-avatar">${formationCharacterAvatarHTML(c,'big')}</span>`:`<span class="gacha-card-mark">${item.type==='shard'?'◆':CHIP_GRADE_NAMES[+item.key.split(':')[1]]}</span>`;
 const name=c?escapeHTML(c.name):item.type==='shard'?'チップの欠片':escapeHTML(chipName(item.key));
 const sub=c?escapeHTML(c.kana)+(item.duplicate?' ／ 入手済み → '+gachaDuplicateText(item):' ／ NEW')+(item.pity?' ／ 天井':''):item.type==='shard'?'×'+item.amount:'チップ';
 return `<li class="gacha-card is-${rarity}" style="--i:${i};${c?colorVars(c.color):''}"><span class="gacha-card-inner">${icon}<strong>${name}</strong><small>${sub}</small></span></li>`;
}
let gachaShowTimer=null;
function revealGacha(){clearTimeout(gachaShowTimer);$('gacha-show').classList.remove('is-summoning');$('gacha-show').classList.add('is-revealed');}
function playGachaShow(results){
 const top=Math.max(...results.map(gachaRarity)),show=$('gacha-show');
 show.className='gacha-show is-summoning top-'+GACHA_RARITY_CLASS[top];
 show.innerHTML=`<h2 id="gacha-dialog-title" class="gacha-show-title">${gachaVolume.label} ${results.length}回ガチャ</h2>
  <div class="gacha-summon" aria-hidden="true"><span class="gacha-rays"></span><span class="gacha-crystal"></span><span class="gacha-ring"></span></div>
  <ol class="gacha-cards${results.length>1?' is-multi':''}">${results.map(gachaCardHTML).join('')}</ol>
  <div class="gacha-show-actions"><button type="button" class="outline-button" data-gacha-skip>スキップ</button><button type="button" class="primary-button" data-gacha-close>閉じる</button></div>`;
 $('gacha-dialog').showModal();
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 if(reduce){revealGacha();show.classList.add('is-skipped');return;}
 gachaShowTimer=setTimeout(revealGacha,top>=4?2200:top>=3?1700:1300);
}
$('gacha-dialog').addEventListener('click',event=>{
 const show=$('gacha-show');
 if(event.target.closest('[data-gacha-close]')){$('gacha-dialog').close();return;}
 if(event.target.closest('[data-gacha-skip]')||show.classList.contains('is-summoning')){revealGacha();show.classList.add('is-skipped');}
});
$('gacha-dialog').addEventListener('close',()=>clearTimeout(gachaShowTimer));
function renderGacha(){
 const pending=uncollectedFirstClearStages().length;
 $('gacha-wallet').innerHTML=gachaWalletHTML(`<span>天井まで<strong>あと${GACHA_PITY-chipSave.gacha.pity}回</strong></span><button type="button" class="outline-button" id="gacha-collect"${pending?'':' disabled'}>ストーンを一括習得${pending?'（+'+[pendingFirstClearStones()&&'ストーン'+pendingFirstClearStones(),pendingFirstClearShards()&&'欠片'+pendingFirstClearShards(),pendingFirstClearMedals()&&'メダル'+pendingFirstClearMedals()].filter(Boolean).join('・')+'）':''}</button>`);
 $('gacha-tabs').innerHTML=[['pull','ガチャ'],['rates','確率詳細']].map(([key,label])=>`<button type="button" class="outline-button" data-gacha-tab="${key}" aria-pressed="${key===gachaTab}">${label}</button>`).join('');
 $('gacha-body').innerHTML=gachaVolumesHTML()+(gachaTab==='rates'?gachaRatesHTML():gachaPullHTML());
}
$('formation-gacha').addEventListener('click',()=>showScreen('gacha'));
$('gacha-back').addEventListener('click',()=>showScreen('formation'));
$('gacha-tabs').addEventListener('click',event=>{const b=event.target.closest('[data-gacha-tab]');if(!b)return;gachaTab=b.dataset.gachaTab;renderGacha();setText('gacha-status','');});
$('gacha-wallet').addEventListener('click',event=>{
 if(!event.target.closest('#gacha-collect'))return;
 const got=collectFirstClearStones();renderGacha();
 setText('gacha-status',got?.stones||got?.shards||got?.medals?'クリア済みステージの初クリア報酬として、'+[got.stones&&'ストーンを'+got.stones+'個',got.shards&&'チップの欠片を'+got.shards+'個',got.medals&&'メダルを'+got.medals+'枚'].filter(Boolean).join('、')+'受け取りました。':got<0?'保存できませんでした。もう一度お試しください。':'受け取れるストーンはありません。');
});
$('gacha-body').addEventListener('change',event=>{
 const box=event.target.closest('[data-gacha-pickup]');if(!box)return;
 const ids=[...$('gacha-body').querySelectorAll('[data-gacha-pickup]:checked')].map(el=>el.dataset.gachaPickup);
 const ok=setGachaPickup(ids);renderGacha();
 setText('gacha-status',ok?'':'ピックアップを変更できませんでした（最大'+GACHA_PICKUP_MAX+'体）。');
});
$('gacha-body').addEventListener('click',event=>{
 const vol=event.target.closest('[data-gacha-volume]');
 if(vol){gachaVolume=gachaVolumeById(vol.dataset.gachaVolume);gachaResults=[];renderGacha();setText('gacha-status','');$('gacha-body').querySelector('[data-gacha-volume="'+gachaVolume.id+'"]').focus();return;}
 const b=event.target.closest('[data-gacha-pull]');if(!b||b.disabled)return;
 const result=pullGacha(Number(b.dataset.gachaPull));
 if(result.results)gachaResults=result.results;
 renderGacha();
 if(result.results)playGachaShow(result.results);
 setText('gacha-status',result.error||(result.results.some(item=>item.type==='character'&&!item.duplicate)?'新しいキャラを入手しました。編成に加えられます。':''));
});
