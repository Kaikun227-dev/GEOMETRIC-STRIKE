'use strict';
// Clear flags and first-clear rewards share one save with the inventory so they
// cannot be persisted separately (and grant a reward twice after a reload).
const CHARACTER_UNLOCKS = {eclipse:'5-EX', blossom:'6-EX', sonata:'7-EX', aegisblade:'8-EX', omega:'9-EX', neo:'10-EX', maestro:'S-1', philosophia:'S-2', arcana:'S-3', plumeria:'10'}; // plumeria：ディープ第10層（id '10'）の初クリア報酬
MY_CHARACTER_IDS.forEach((id,i)=>CHARACTER_UNLOCKS[id]=(i+1)+'-EX');
const savedClears = chipSave.progress?.cleared;
const savedPhiloBonus = chipSave.progress?.specialWeakL === true;
const savedSpecialBonus = chipSave.progress?.specialFriendL === true;
const savedSoulBonus = chipSave.progress?.specialSoulL === true;
chipSave.progress = {cleared: Array.isArray(savedClears) ? [...new Set(savedClears.filter(id => STAGE_BY_ID[id]))] : [], specialFriendL:savedSpecialBonus,specialWeakL:savedPhiloBonus,specialSoulL:savedSoulBonus};
function isStageCleared(id) { return chipSave.progress.cleared.includes(id); }
function chapterStages(chapter) { return STAGES.filter(s => !s.category && s.id.split('-')[0] === String(chapter) && !s.id.endsWith('-EX')); }
function chapterClearCount(chapter) { return chapterStages(chapter).filter(s => isStageCleared(s.id)).length; }
function totalClearCount() { return chipSave.progress.cleared.filter(id=>!STAGE_BY_ID[id]?.category).length; }
function isChapterUnlocked(chapter) {
  if(chapter==='S')return isChapterUnlocked(9);
  if(chapter==='D')return isChapterUnlocked(6);
  // ディープの10層ごとのタブ（D1, D2…）：D2 以降は直前のタブの最後の層（第10層・第20層…）クリアで開く
  if(/^D\d+$/.test(chapter)){const g=Number(chapter.slice(1));return isChapterUnlocked(6)&&(g===1||isStageCleared(String((g-1)*10)));}
  const n = Number(chapter);
  return Number.isInteger(n) && n >= 1 && n <= 10 && totalClearCount() >= (n - 1) * 4;
}
function isStageUnlocked(id) {
  if (!STAGE_BY_ID[id]) return false;
  const stage=STAGE_BY_ID[id];
  if(stage.category==='special')return isChapterUnlocked(9);
  if(stage.category==='deep')return isChapterUnlocked(6)&&(stage.floor===1||isStageCleared(String(stage.floor-1)));
  const chapter = id.split('-')[0];
  return isChapterUnlocked(chapter) && (!id.endsWith('-EX') || chapterClearCount(chapter) === chapterStages(chapter).length);
}
function isCharacterUnlocked(id) { return !!CHAR_BY_ID[id] && (isGachaCharacter(id) ? (chipSave.gacha.owned[id]||0) > 0 : (!CHARACTER_UNLOCKS[id] || isStageCleared(CHARACTER_UNLOCKS[id]))); }
function characterUnlockText(id) { return isGachaCharacter(id) ? 'ガチャで入手' : STAGE_BY_ID[CHARACTER_UNLOCKS[id]]?.category==='deep' ? 'ディープ'+STAGE_BY_ID[CHARACTER_UNLOCKS[id]].name+'クリアで解放' : CHARACTER_UNLOCKS[id] + 'クリアで解放'; }
function stageReward(id) {
  if(id==='S-3'&&STAGE_BY_ID[id])return {expansions:0,character:'arcana',chips:{'soul:2':3}};
  if(id==='S-2'&&STAGE_BY_ID[id])return {expansions:0,character:'philosophia',chips:{'weak:2':3}};
  if(id==='S-1'&&STAGE_BY_ID[id])return {expansions:0,character:'maestro',chips:{'friend:2':3}};
  if(id==='10'&&STAGE_BY_ID[id]?.category==='deep')return {expansions:0,character:'plumeria'};
  if (!STAGE_BY_ID[id] || !id.endsWith('-EX')) return null;
  const chapter = Number(id.split('-')[0]);
  return {myCharacter:chapter<=4?MY_CHARACTER_IDS[chapter-1]:null,expansions: chapter <= 3 ? 2 : chapter <= 6 ? 3 : chapter <= 9 ? 4 : 5,
    character: Object.keys(CHARACTER_UNLOCKS).find(key => CHARACTER_UNLOCKS[key] === id)};
}
function stageRewardText(id) {
  const reward = stageReward(id);
  return reward ? [reward.expansions ? `拡張 ×${reward.expansions}` : '', reward.character ? CHAR_BY_ID[reward.character].kana : '', reward.chips ? Object.entries(reward.chips).map(([key,n])=>chipName(key)+' ×'+n).join(' ／ ') : '', reward.myCharacter ? CHAR_BY_ID[reward.myCharacter].kana : ''].filter(Boolean).join(' ／ ') : '';
}
// Clear flags, reward quantities and migration markers are saved atomically.
const SPECIAL_CLEAR_BONUSES={'S-1':{key:'friend:2',marker:'specialFriendL'},'S-2':{key:'weak:2',marker:'specialWeakL'},'S-3':{key:'soul:2',marker:'specialSoulL'}};
function grantSpecialClearBonus(id='S-1') {
 const bonus=SPECIAL_CLEAR_BONUSES[id];
 if(!bonus||!isStageCleared(id)||chipSave.progress[bonus.marker])return true;
 const previous=chipSave.bag[bonus.key];
 chipSave.bag[bonus.key]=(previous||0)+3;chipSave.progress[bonus.marker]=true;
 if(saveChips())return true;
 if(previous===undefined)delete chipSave.bag[bonus.key];else chipSave.bag[bonus.key]=previous;
 chipSave.progress[bonus.marker]=false;return false;
}
for(const id of Object.keys(SPECIAL_CLEAR_BONUSES))grantSpecialClearBonus(id);
function recordStageClear(stage) {
 if(stage.maker||!isStageUnlocked(stage.id))return {first:false,saved:true,stones:0};
 const stones=stageClearStones(stage);
 if(isStageCleared(stage.id)){
  if(stones){chipSave.gacha.stones+=stones;if(!saveChips()){chipSave.gacha.stones-=stones;return {first:false,saved:false,stones:0};}}
  return {first:false,saved:grantSpecialClearBonus(stage.id),stones};
 }
 const previousBag={...chipSave.bag},previousProgress=structuredClone(chipSave.progress),previousGacha=structuredClone(chipSave.gacha),reward=stageReward(stage.id);
 chipSave.progress.cleared.push(stage.id);
 chipSave.gacha.firstStones.push(stage.id);chipSave.gacha.stones+=STONE_FIRST_CLEAR+stones;
 if(reward?.expansions)chipSave.bag.expand=(chipSave.bag.expand||0)+reward.expansions;
 if(reward?.chips){for(const [key,n] of Object.entries(reward.chips))chipSave.bag[key]=(chipSave.bag[key]||0)+n;chipSave.progress[SPECIAL_CLEAR_BONUSES[stage.id].marker]=true;}
 if(!saveChips()){chipSave.bag=previousBag;chipSave.progress=previousProgress;chipSave.gacha=previousGacha;return {first:false,saved:false,stones:0};}
 return {first:true,saved:true,stones:STONE_FIRST_CLEAR+stones};
}

loadMyCharacters();

function isCategoryUnlocked(category){return category==='normal'||isChapterUnlocked(category==='special'?9:6);}
function stageUnlockText(stage){
 if(stage.category==='special')return '第7章解放とともに解放';
 if(stage.category==='deep')return !isChapterUnlocked(6)?'第6章解放とともに解放':'第'+(stage.floor-1)+'層クリアで解放';
 return 'この章の通常ステージを全てクリアで解放';
}

// ===========================================================================
// チップ生成（v18）：ガチャで手に入るチップの欠片（chipSave.gacha.shards）を消費して好きなチップを作る。
// ガチャ本体・ストーンは js/gacha.js。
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
let forgeKind=Object.keys(CHIP_TYPES)[0],forgeTier=0;
function renderChipForge(){
 const g=chipSave.gacha,key=forgeKind+':'+forgeTier,cost=CHIP_FORGE_COST[forgeTier];
 $('chipforge-wallet').innerHTML=gachaWalletHTML();
 $('chipforge-body').innerHTML=`<section class="panel-block chipforge-form"><div class="section-label"><h3>生成するチップ</h3><span class="tag">${CHIP_GRADE_NAMES.map((n,t)=>n+' '+CHIP_FORGE_COST[t]).join(' ／ ')}</span></div>
  <div class="mycharacters-types"><label>種類<select id="chipforge-kind">${Object.entries(CHIP_TYPES).map(([k,d])=>`<option value="${k}"${k===forgeKind?' selected':''}>${escapeHTML(d.name)}</option>`).join('')}</select></label>
  <label>ランク<select id="chipforge-tier">${CHIP_GRADE_NAMES.map((n,t)=>`<option value="${t}"${t===forgeTier?' selected':''}>${n}（欠片 ${CHIP_FORGE_COST[t]}）</option>`).join('')}</select></label></div>
  <p class="chipforge-preview"><strong>${escapeHTML(chipName(key))}</strong>${escapeHTML(chipDescription(key))}<small>所持 ${chipSave.bag[key]||0}</small></p>
  <button type="button" class="primary-button" id="chipforge-make"${g.shards<cost?' disabled':''}>欠片を${cost}個使って生成<span>所持 ${g.shards}</span></button></section>`;
}
$('formation-chipforge').addEventListener('click',()=>showScreen('chipforge'));
$('chipforge-back').addEventListener('click',()=>showScreen('formation'));
$('chipforge-body').addEventListener('change',event=>{
 if(event.target.id==='chipforge-kind')forgeKind=event.target.value;
 else if(event.target.id==='chipforge-tier')forgeTier=Number(event.target.value);
 else return;
 renderChipForge();setText('chipforge-status','');
});
$('chipforge-body').addEventListener('click',event=>{
 if(!event.target.closest('#chipforge-make'))return;
 const key=forgeKind+':'+forgeTier,ok=forgeChip(key);renderChipForge();
 setText('chipforge-status',ok?chipName(key)+'を生成しました。':'生成できませんでした。欠片の数または保存状態を確認してください。');
});
