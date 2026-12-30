'use strict';
// Clear flags and first-clear rewards share one save with the inventory so they
// cannot be persisted separately (and grant a reward twice after a reload).
const CHARACTER_UNLOCKS = {eclipse:'5-EX', blossom:'6-EX', sonata:'7-EX', aegisblade:'8-EX', omega:'9-EX', neo:'10-EX', maestro:'S-1', philosophia:'S-2', arcana:'S-3', plumeria:'10', fujin:'S-4', anemone:'20', alpha:'S-5', bigcrunch:'30', caesar:'S-6', isolde:'40', tekira:'50', enma:'S-???'}; // plumeria：ディープ第10層（id '10'）の初クリア報酬。anemone：ディープ第20層（id '20'）の初クリア報酬（v35）。bigcrunch：ディープ第30層（id '30'）の初クリア報酬（v45）。isolde：ディープ第40層（id '40'）の初クリア報酬（v64）。tekira：ディープ第50層（id '50'）の初クリア報酬
MY_CHARACTER_IDS.forEach((id,i)=>CHARACTER_UNLOCKS[id]=(i+1)+'-EX');
const savedClears = chipSave.progress?.cleared;
const savedPhiloBonus = chipSave.progress?.specialWeakL === true;
const savedSpecialBonus = chipSave.progress?.specialFriendL === true;
const savedSoulBonus = chipSave.progress?.specialSoulL === true;
chipSave.progress = {cleared: Array.isArray(savedClears) ? [...new Set(savedClears.filter(id => STAGE_BY_ID[id]))] : [], specialFriendL:savedSpecialBonus,specialWeakL:savedPhiloBonus,specialSoulL:savedSoulBonus, missions:chipSave.progress?.missions, rewards:chipSave.progress?.rewards}; // missions・rewards（受け取り・コード。v46）：js/missions.js で整える（v34）
function isStageCleared(id) { return chipSave.progress.cleared.includes(id); }
function chapterStages(chapter) { return STAGES.filter(s => !s.category && s.id.split('-')[0] === String(chapter) && !s.id.endsWith('-EX')); }
function chapterClearCount(chapter) { return chapterStages(chapter).filter(s => isStageCleared(s.id)).length; }
function totalClearCount() { return chipSave.progress.cleared.filter(id=>!STAGE_BY_ID[id]?.category).length; }
function isChapterUnlocked(chapter) {
  if(chapter==='S')return isChapterUnlocked(9);
  if(chapter==='D')return isChapterUnlocked(6);
  // ディープの10層ごとのタブ（D1, D2…）：ディープが開いていれば全てのタブを選べる（12/16 ユーザー指定。各層は従来どおり前の層クリアで解放）
  if(/^D\d+$/.test(chapter))return isChapterUnlocked(6);
  const n = Number(chapter);
  return Number.isInteger(n) && n >= 1 && n <= 10 && totalClearCount() >= (n - 1) * 4;
}
// 隠しステージ（secretCode のあるステージ）：「受け取り・コード」でそのコードを一度でも入力するまで、一覧にもステージメーカーの複製元にも出さない
function isStageListed(stage) { return !stage.secretCode || chipSave.progress.rewards?.codes?.[stage.secretCode] === true; }
function isStageUnlocked(id) {
  if (!STAGE_BY_ID[id]) return false;
  const stage=STAGE_BY_ID[id];
  if(stage.secretCode)return isStageListed(stage); // 章の解放に関係なく、コード入力だけで挑戦できる
  if(stage.category==='special')return isChapterUnlocked(9);
  if(stage.category==='deep')return isChapterUnlocked(6)&&(stage.floor===1||isStageCleared(String(stage.floor-1)));
  const chapter = id.split('-')[0];
  return isChapterUnlocked(chapter) && (!id.endsWith('-EX') || chapterClearCount(chapter) === chapterStages(chapter).length);
}
function isCharacterUnlocked(id) { return !!CHAR_BY_ID[id] && (isMedalExchangeCharacter(id) ? chipSave.gacha.medalExchanged.includes(id) : isChipExchangeCharacter(id) ? chipSave.gacha.exchanged.includes(id) : isGachaCharacter(id) ? (chipSave.gacha.owned[id]||0) > 0 : (!CHARACTER_UNLOCKS[id] || isStageCleared(CHARACTER_UNLOCKS[id]))); }
// 隠しステージの報酬キャラ（閻魔大王）はステージ名を出さず、ユーザー指定の言葉で示す
function characterUnlockText(id) { return STAGE_BY_ID[CHARACTER_UNLOCKS[id]]?.secretCode ? '地獄で私は待つ' : isMedalExchangeCharacter(id) ? 'メダル'+MEDAL_EXCHANGE_COSTS[id]+'枚で交換' : isChipExchangeCharacter(id) ? 'チップの欠片'+CHIP_EXCHANGE_COSTS[id]+'で交換' : isGachaCharacter(id) ? 'ガチャで入手' : STAGE_BY_ID[CHARACTER_UNLOCKS[id]]?.category==='deep' ? 'ディープ'+STAGE_BY_ID[CHARACTER_UNLOCKS[id]].name+'クリアで解放' : CHARACTER_UNLOCKS[id] + 'クリアで解放'; }
function stageReward(id) {
  // スペシャル（×10）・第10層（×50）の初クリアストーンはこの報酬欄とは別の共通枠（gacha.js の firstClearStones）
  if(id==='S-???'&&STAGE_BY_ID[id])return {expansions:0,character:'enma',stones:100,shards:500,medals:5}; // 12/24 ユーザー指定：隠しステージ。閻魔大王も
  if(id==='S-6'&&STAGE_BY_ID[id])return {expansions:0,character:'caesar'}; // v59：カエサル
  if(id==='S-5'&&STAGE_BY_ID[id])return {expansions:0,character:'alpha',medals:10}; // v39（12/15 ユーザー指定）：アルファ＋メダル10枚
  if(id==='S-4'&&STAGE_BY_ID[id])return {expansions:0,character:'fujin',stones:50}; // v23：ストーン×30 → 12/09 ユーザー指定で×50。v26e：風神＆雷神も
  if(id==='S-3'&&STAGE_BY_ID[id])return {expansions:0,character:'arcana',shards:300}; // 12/09 ユーザー指定：魂吸収L×3 → チップの欠片×300
  if(id==='S-2'&&STAGE_BY_ID[id])return {expansions:0,character:'philosophia',chips:{'weak:2':3}};
  if(id==='S-1'&&STAGE_BY_ID[id])return {expansions:0,character:'maestro',chips:{'friend:2':3}};
  // v34：報酬欄に medals:n を書くと初クリアでメダルn枚（クリア済みでもガチャ画面の「ストーンを一括習得」で受け取れる）
  if(['5','15','25','35','45'].includes(id)&&STAGE_BY_ID[id]?.category==='deep')return {expansions:0,medals:3}; // v42（12/16 ユーザー指定）：ディープ第5・15・25層の初クリアでメダル×3。第35層は12/23、第45層は12/28追加（クリア済みは一括習得で受け取り）
  if(id==='50'&&STAGE_BY_ID[id]?.category==='deep')return {expansions:0,character:'tekira'}; // テキーラ
  if(id==='40'&&STAGE_BY_ID[id]?.category==='deep')return {expansions:0,character:'isolde'}; // v64：イゾルデ
  if(id==='30'&&STAGE_BY_ID[id]?.category==='deep')return {expansions:0,character:'bigcrunch'}; // v45：ビッグクランチ
  if(id==='20'&&STAGE_BY_ID[id]?.category==='deep')return {expansions:0,character:'anemone'}; // v35：アネモネ
  if(id==='10'&&STAGE_BY_ID[id]?.category==='deep')return {expansions:0,character:'plumeria'}; // ストーン×50は12/10に共通の初クリアストーン枠へ移動（STONE_FIRST_CLEAR_DEEP10）
  if (!STAGE_BY_ID[id] || !id.endsWith('-EX')) return null;
  const chapter = Number(id.split('-')[0]);
  return {myCharacter:chapter<=4?MY_CHARACTER_IDS[chapter-1]:null,expansions: chapter <= 3 ? 2 : chapter <= 6 ? 3 : chapter <= 9 ? 4 : 5,
    character: Object.keys(CHARACTER_UNLOCKS).find(key => CHARACTER_UNLOCKS[key] === id)};
}
function stageRewardText(id) {
  const reward = stageReward(id);
  const stones=reward?.stones||0; // 共通の初クリアストーンは別の行（screens.js）に表示（12/10）
  return reward ? [reward.expansions ? `拡張 ×${reward.expansions}` : '', reward.character ? CHAR_BY_ID[reward.character].kana : '', reward.chips ? Object.entries(reward.chips).map(([key,n])=>chipName(key)+' ×'+n).join(' ／ ') : '', reward.myCharacter ? CHAR_BY_ID[reward.myCharacter].kana : '', stones ? `ストーン ×${stones}` : '', reward.shards ? `チップの欠片 ×${reward.shards}` : '', reward.medals ? `メダル ×${reward.medals}` : ''].filter(Boolean).join(' ／ ') : '';
}
// Clear flags, reward quantities and migration markers are saved atomically.
const SPECIAL_CLEAR_BONUSES={'S-1':{key:'friend:2',marker:'specialFriendL'},'S-2':{key:'weak:2',marker:'specialWeakL'}}; // S-3 の魂吸収L×3は12/09にチップの欠片×300へ変更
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
// units：クリアした編成（state.units）。メダルのドロップ（採掘補正）とミッションの判定に使う（v34）
function recordStageClear(stage,units=[]) {
 if(stage.maker||!isStageUnlocked(stage.id))return {first:false,saved:true,stones:0,shards:0,medals:0,orbs:{}};
 const stones=stageClearStones(stage),shards=rollClearShards(stage),medals=rollClearMedals(stage,units),orbs=rollClearOrbs(stage,units),previousGrowth=structuredClone(chipSave.growth); // orbs：経験値オーブ（chips.js）／shards：クリアごとのチップの欠片（v26。gacha.js）／medals：メダル（v34。gacha.js）
 if(isStageCleared(stage.id)){
  const previousMissions=structuredClone(chipSave.progress.missions);
  const marked=!chipSave.gacha.firstShards.includes(stage.id);if(marked)chipSave.gacha.firstShards.push(stage.id); // 一括入手（chip-forge.js）の対象から外す
  chipSave.gacha.stones+=stones;chipSave.gacha.shards+=shards;chipSave.gacha.medals+=medals;addOrbs(orbs);noteMissionClear(stage,units);
  if(!saveChips()){chipSave.gacha.stones-=stones;chipSave.gacha.shards-=shards;chipSave.gacha.medals-=medals;chipSave.progress.missions=previousMissions;chipSave.growth=previousGrowth;if(marked)chipSave.gacha.firstShards.pop();return {first:false,saved:false,stones:0,shards:0,medals:0,orbs:{}};}
  return {first:false,saved:grantSpecialClearBonus(stage.id),stones,shards,medals,orbs};
 }
 const previousBag={...chipSave.bag},previousProgress=structuredClone(chipSave.progress),previousGacha=structuredClone(chipSave.gacha),reward=stageReward(stage.id);
 chipSave.progress.cleared.push(stage.id);addOrbs(orbs);noteMissionClear(stage,units);
 const rewardStones=reward?.stones||0,rewardShards=reward?.shards||0,rewardMedals=reward?.medals||0,firstStones=firstClearStones(stage);
 chipSave.gacha.firstStones.push(stage.id);chipSave.gacha.firstShards.push(stage.id);chipSave.gacha.stonePaid[stage.id]=firstStones+rewardStones;if(rewardShards)chipSave.gacha.rewardShards.push(stage.id);if(rewardMedals)chipSave.gacha.rewardMedals.push(stage.id);chipSave.gacha.stones+=firstStones+stones+rewardStones;chipSave.gacha.shards+=shards+rewardShards;chipSave.gacha.medals+=medals+rewardMedals;
 if(reward?.expansions)chipSave.bag.expand=(chipSave.bag.expand||0)+reward.expansions;
 if(reward?.chips){for(const [key,n] of Object.entries(reward.chips))chipSave.bag[key]=(chipSave.bag[key]||0)+n;chipSave.progress[SPECIAL_CLEAR_BONUSES[stage.id].marker]=true;}
 if(!saveChips()){chipSave.bag=previousBag;chipSave.progress=previousProgress;chipSave.gacha=previousGacha;chipSave.growth=previousGrowth;return {first:false,saved:false,stones:0,shards:0,medals:0,orbs:{}};}
 return {first:true,saved:true,stones:firstStones+stones+rewardStones,shards:shards+rewardShards,medals:medals+rewardMedals,orbs};
}

loadMyCharacters();

function isCategoryUnlocked(category){return category==='normal'||isChapterUnlocked(category==='special'?9:6);}
function stageUnlockText(stage){
 if(stage.category==='special')return '第7章解放とともに解放';
 if(stage.category==='deep')return !isChapterUnlocked(6)?'第6章解放とともに解放':'第'+(stage.floor-1)+'層クリアで解放';
 return 'この章の通常ステージを全てクリアで解放';
}
// チップ生成画面（チップ生成・チップ交換）は js/chip-forge.js（v26f で移動）。

// ミッション（v34）は js/missions.js（クリア時の記録は recordStageClear から noteMissionClear を呼ぶ）。
