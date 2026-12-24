'use strict';
// ===========================================================================
// メダル・メダル交換（v34。12/14 ユーザー指定でこのファイルで管理）
// ・メダル：ストーン・チップの欠片と同じ資源（保存は chipSave.gacha.medals。初期化・旧セーブの引き継ぎは js/gacha.js）。
// ・入手：ディープ・スペシャルのクリア時にドロップ（rollClearMedals。progression.js の recordStageClear から）、
//   ステージの報酬欄の medals（progression.js の stageReward）。v36：チップ生成での欠片 → メダル変換は削除（ユーザー指定）。
// ・メダル交換画面：編成画面の「メダル交換」から。
// index.html では gacha.js の直前に読み込む（gacha.js のセーブ読み込みと progression.js の isCharacterUnlocked が isMedalExchangeCharacter を使うため）。
// 画面の処理（下半分）はボタンを押した時に動くので、gacha.js / progression.js の関数を使ってよい。
// ===========================================================================
// メダル（v34）：ストーン・チップの欠片と同じ資源。ディープ・スペシャルのクリア時に MEDAL_DROP_RATE の確率で1枚（採掘チップで上がる：採掘L（+16%）で10%）。
// メダル交換でメダル1枚 → チップの欠片 MEDAL_SHARDS 個／拡張1個／メダル交換キャラ。
// メダル交換キャラ：id: 必要なメダルの数（交換画面はこのファイルの下半分）
// v35：ラグナロク・ティルナノーグ・コキュートス・エルドラド・スケルツァンドを追加（数はユーザーの指定がなかったので、那由多などと同じ2枚に仮決め）
const MEDAL_EXCHANGE_COSTS={ragnarok:1,tirnanog:1,cocytus:1,eldorado:1,scherzando:1,nayuta:2,araya:2,serenity:2,infinity:2,mysterious:6,melancolin:2,ricochet:4,division:2,doubt:2,eliminator:2,ignore:2,unfair:2}; // v35b：メラン＆コリン（ガチャから移動・ユーザー指定で2枚）。v64：ディヴィジョン・ダウト・エリミネイター・イグノー・アンフェア（ユーザー指定で各2枚）
const isMedalExchangeCharacter=id=>Object.hasOwn(MEDAL_EXCHANGE_COSTS,id);
const MEDAL_SHARDS=100,MEDAL_EXPAND_COST=1;
const MEDAL_DROP_RATE=.05,MEDAL_MINING_SCALE=.05/.16; // 採掘補正（編成全員の合計）1あたりの上昇。採掘L1枚（.16）で+5% → 10%
const medalDropChance=units=>Math.min(1,MEDAL_DROP_RATE+(units||[]).reduce((n,u)=>n+Math.max(0,u.chipMiningBonus||0),0)*MEDAL_MINING_SCALE);
function rollClearMedals(stage,units,random=Math.random){return stage&&(stage.category==='deep'||stage.category==='special')&&random()<medalDropChance(units)?1:0;}

// ===========================================================================
// メダル交換（v34）：チップ生成のメダル版（チップは作れない）。メダルでチップの欠片・拡張・メダル交換キャラを入手する。
// 必要数はこのファイル前半の MEDAL_EXCHANGE_COSTS / MEDAL_SHARDS / MEDAL_EXPAND_COST。キャラは chipSave.gacha.medalExchanged に保存（1体につき1回）。
// ===========================================================================
function exchangeMedalItem(kind){
 const g=chipSave.gacha,cost=kind==='expand'?MEDAL_EXPAND_COST:1;
 if(g.medals<cost)return false;
 const previousBag={...chipSave.bag},previous=structuredClone(g);
 g.medals-=cost;
 if(kind==='expand')chipSave.bag.expand=(chipSave.bag.expand||0)+1;else g.shards+=MEDAL_SHARDS;
 if(saveChips())return true;
 chipSave.bag=previousBag;chipSave.gacha=previous;return false;
}
function exchangeMedalCharacter(id){
 if(!isMedalExchangeCharacter(id)||isCharacterUnlocked(id))return false;
 const cost=MEDAL_EXCHANGE_COSTS[id],g=chipSave.gacha;
 if(g.medals<cost)return false;
 g.medals-=cost;g.medalExchanged.push(id);
 if(saveChips())return true;
 g.medals+=cost;g.medalExchanged=g.medalExchanged.filter(x=>x!==id);
 return false;
}
function renderMedalExchange(){
 const g=chipSave.gacha;
 $('medal-wallet').innerHTML=gachaWalletHTML(`<span>拡張<strong>${fmt(chipSave.bag.expand||0)}</strong></span>`);
 const item=(kind,label,sub,cost)=>`<div class="chip-exchange-item"><span class="roster-avatar medal-item-mark">${kind==='expand'?'＋':'◆'}</span><p><strong>${label}</strong><small>${sub}</small></p>
  <button type="button" class="primary-button" data-medal-item="${kind}"${g.medals<cost?' disabled':''}>メダル${cost}枚で交換</button></div>`;
 $('medal-body').innerHTML=`<section class="panel-block chipforge-form chip-exchange"><div class="section-label"><h3>アイテム</h3><span class="tag">何回でも交換可能</span></div>
  <div class="chip-exchange-list">${item('shards','チップの欠片 ×'+MEDAL_SHARDS,'所持 '+fmt(g.shards),1)}${item('expand','拡張 ×1','チップの装備枠を1つ追加（所持 '+(chipSave.bag.expand||0)+'）',MEDAL_EXPAND_COST)}</div></section>
  <section class="panel-block chipforge-form chip-exchange"><div class="section-label"><h3>メダル交換（キャラ）</h3><span class="tag">各キャラ1回</span></div>
  <div class="chip-exchange-list">${Object.entries(MEDAL_EXCHANGE_COSTS).map(([id,cost])=>{const c=CHAR_BY_ID[id];if(!c)return '';const owned=isCharacterUnlocked(id);
   return `<div class="chip-exchange-item"><span class="roster-avatar" style="${colorVars(c.color)}">${formationCharacterAvatarHTML(c)}</span><p><strong>${escapeHTML(c.kana)}${isUltimateCharacter(id)?'<b class="ult-badge">ULT</b>':''}</strong><small>${escapeHTML(c.type)}</small></p>
    <button type="button" class="${owned?'outline-button':'primary-button'}" data-medal-exchange="${id}"${owned||g.medals<cost?' disabled':''}>${owned?'交換済み':'メダル'+cost+'枚で交換'}</button></div>`;}).join('')}</div></section>`;
}
$('formation-medal').addEventListener('click',()=>showScreen('medal'));
$('medal-back').addEventListener('click',()=>showScreen('formation'));
$('medal-body').addEventListener('click',event=>{
 const exchange=event.target.closest('[data-medal-exchange]');
 if(exchange){const id=exchange.dataset.medalExchange,ok=exchangeMedalCharacter(id);renderMedalExchange();setText('medal-status',ok?CHAR_BY_ID[id].kana+'を入手しました。編成画面で編成できます。':'交換できませんでした。メダルの数または保存状態を確認してください。');return;}
 const b=event.target.closest('[data-medal-item]');if(!b)return;
 const kind=b.dataset.medalItem,ok=exchangeMedalItem(kind);renderMedalExchange();
 setText('medal-status',ok?(kind==='expand'?'拡張を1個入手しました。':'チップの欠片を'+MEDAL_SHARDS+'個入手しました。'):'交換できませんでした。メダルの数または保存状態を確認してください。');
});
