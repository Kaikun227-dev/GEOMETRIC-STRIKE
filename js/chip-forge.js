'use strict';
// ===========================================================================
// チップ生成（v18）：ガチャで手に入るチップの欠片（chipSave.gacha.shards）を消費して好きなチップを作る。
// ガチャ本体・ストーン・チップ交換キャラの必要数（CHIP_EXCHANGE_COSTS）は js/gacha.js。
// v26f（ユーザー指定）：progression.js の末尾からこのファイルへ移動。progression.js の後に読み込む。
// v34：チップ生成でチップの欠片 MEDAL_SHARDS 個 → メダル1枚（forgeMedal）。メダルの設定とメダル交換画面は js/medal-exchange.js。
// ===========================================================================
const CHIP_FORGE_COST=[30,60,100];  // 等級 / M / L
function forgeChip(key){
 if(!validChip(key))return false;
 const cost=CHIP_FORGE_COST[+key.split(':')[1]],g=chipSave.gacha;
 if(g.shards<cost)return false;
 const previous=chipSave.bag[key];
 g.shards-=cost;chipSave.bag[key]=(previous||0)+1;
 if(saveChips())return true;
 g.shards+=cost;if(previous===undefined)delete chipSave.bag[key];else chipSave.bag[key]=previous;
 return false;
}
// メダル生成（v34）：チップの欠片 MEDAL_SHARDS 個でメダル1枚
function forgeMedal(){
 const g=chipSave.gacha;if(g.shards<MEDAL_SHARDS)return false;
 g.shards-=MEDAL_SHARDS;g.medals++;
 if(saveChips())return true;
 g.shards+=MEDAL_SHARDS;g.medals--;return false;
}
function medalForgeHTML(){
 const g=chipSave.gacha;
 return `<section class="panel-block chipforge-form"><div class="section-label"><h3>メダル交換</h3><span class="tag">欠片${MEDAL_SHARDS} → メダル1</span></div>
  <p class="chipforge-preview"><strong>メダル ×1</strong>メダル交換画面でキャラ・拡張・チップの欠片と交換できます。<small>所持 ${g.medals}</small></p>
  <button type="button" class="primary-button" id="chipforge-medal"${g.shards<MEDAL_SHARDS?' disabled':''}>欠片を${MEDAL_SHARDS}個使ってメダルと交換<span>所持 ${g.shards}</span></button></section>`;
}
// チップ交換（v26）：チップの欠片を消費してキャラを入手する（必要数は gacha.js の CHIP_EXCHANGE_COSTS）。1体につき1回。
function exchangeChipCharacter(id){
 if(!isChipExchangeCharacter(id)||isCharacterUnlocked(id))return false;
 const cost=CHIP_EXCHANGE_COSTS[id],g=chipSave.gacha;
 if(g.shards<cost)return false;
 g.shards-=cost;g.exchanged.push(id);
 if(saveChips())return true;
 g.shards+=cost;g.exchanged=g.exchanged.filter(x=>x!==id);
 return false;
}
function chipExchangeHTML(){
 const g=chipSave.gacha;
 return `<section class="panel-block chipforge-form chip-exchange"><div class="section-label"><h3>チップ交換（キャラ）</h3><span class="tag">チップの欠片で交換</span></div>
  <div class="chip-exchange-list">${Object.entries(CHIP_EXCHANGE_COSTS).map(([id,cost])=>{const c=CHAR_BY_ID[id];if(!c)return '';const owned=isCharacterUnlocked(id);
   return `<div class="chip-exchange-item"><span class="roster-avatar" style="${colorVars(c.color)}">${formationCharacterAvatarHTML(c)}</span><p><strong>${escapeHTML(c.kana)}${isUltimateCharacter(id)?'<b class="ult-badge">ULT</b>':''}</strong><small>${escapeHTML(c.type)}</small></p>
    <button type="button" class="${owned?'outline-button':'primary-button'}" data-chip-exchange="${id}"${owned||g.shards<cost?' disabled':''}>${owned?'交換済み':'欠片'+cost+'で交換'}</button></div>`;}).join('')}</div></section>`;
}
let forgeKind=Object.keys(CHIP_TYPES)[0],forgeTier=0;
function renderChipForge(){
 const g=chipSave.gacha,key=forgeKind+':'+forgeTier,cost=CHIP_FORGE_COST[forgeTier];
 const pending=uncollectedClearShardStages().length;
 $('chipforge-wallet').innerHTML=gachaWalletHTML(`<button type="button" class="outline-button" id="chipforge-collect"${pending?'':' disabled'}>チップの欠片を一括入手${pending?'（'+pending+'ステージ分）':''}</button>`);
 $('chipforge-body').innerHTML=`<section class="panel-block chipforge-form"><div class="section-label"><h3>生成するチップ</h3><span class="tag">${CHIP_GRADE_NAMES.map((n,t)=>n+' '+CHIP_FORGE_COST[t]).join(' ／ ')}</span></div>
  <div class="mycharacters-types"><label>種類<select id="chipforge-kind">${Object.entries(CHIP_TYPES).map(([k,d])=>`<option value="${k}"${k===forgeKind?' selected':''}>${escapeHTML(d.name)}</option>`).join('')}</select></label>
  <label>ランク<select id="chipforge-tier">${CHIP_GRADE_NAMES.map((n,t)=>`<option value="${t}"${t===forgeTier?' selected':''}>${n}（欠片 ${CHIP_FORGE_COST[t]}）</option>`).join('')}</select></label></div>
  <p class="chipforge-preview"><strong>${escapeHTML(chipName(key))}</strong>${escapeHTML(chipDescription(key))}<small>所持 ${chipSave.bag[key]||0}</small></p>
  <button type="button" class="primary-button" id="chipforge-make"${g.shards<cost?' disabled':''}>欠片を${cost}個使って生成<span>所持 ${g.shards}</span></button></section>${medalForgeHTML()}${chipExchangeHTML()}`;
}
$('formation-chipforge').addEventListener('click',()=>showScreen('chipforge'));
$('chipforge-back').addEventListener('click',()=>showScreen('formation'));
// チップの欠片の一括入手（v26k）：クリア済みで欠片を受け取っていないステージの分をまとめて受け取る（gacha.js の collectClearShards）
$('chipforge-wallet').addEventListener('click',event=>{
 if(!event.target.closest('#chipforge-collect'))return;
 const got=collectClearShards();renderChipForge();
 setText('chipforge-status',got>0?'クリア済みステージの分として、チップの欠片を'+got+'個受け取りました。':got<0?'保存できませんでした。もう一度お試しください。':'受け取れるチップの欠片はありません。');
});
$('chipforge-body').addEventListener('change',event=>{
 if(event.target.id==='chipforge-kind')forgeKind=event.target.value;
 else if(event.target.id==='chipforge-tier')forgeTier=Number(event.target.value);
 else return;
 renderChipForge();setText('chipforge-status','');
});
$('chipforge-body').addEventListener('click',event=>{
 const exchange=event.target.closest('[data-chip-exchange]');
 if(exchange){const id=exchange.dataset.chipExchange,ok=exchangeChipCharacter(id);renderChipForge();setText('chipforge-status',ok?CHAR_BY_ID[id].kana+'を入手しました。編成画面で編成できます。':'交換できませんでした。欠片の数または保存状態を確認してください。');return;}
 if(event.target.closest('#chipforge-medal')){const ok=forgeMedal();renderChipForge();setText('chipforge-status',ok?'メダルを1枚入手しました（所持 '+chipSave.gacha.medals+'）。':'交換できませんでした。欠片の数または保存状態を確認してください。');return;}
 if(!event.target.closest('#chipforge-make'))return;
 const key=forgeKind+':'+forgeTier,ok=forgeChip(key);renderChipForge();
 setText('chipforge-status',ok?chipName(key)+'を生成しました。':'生成できませんでした。欠片の数または保存状態を確認してください。');
});

