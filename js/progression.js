'use strict';
// Clear flags and first-clear rewards share one save with the inventory so they
// cannot be persisted separately (and grant a reward twice after a reload).
const CHARACTER_UNLOCKS = {eclipse:'5-EX', blossom:'6-EX', sonata:'7-EX', aegisblade:'8-EX', omega:'9-EX', neo:'10-EX', maestro:'S-1', philosophia:'S-2'};
MY_CHARACTER_IDS.forEach((id,i)=>CHARACTER_UNLOCKS[id]=(i+1)+'-EX');
const savedClears = chipSave.progress?.cleared;
const savedPhiloBonus = chipSave.progress?.specialWeakL === true;
const savedSpecialBonus = chipSave.progress?.specialFriendL === true;
chipSave.progress = {cleared: Array.isArray(savedClears) ? [...new Set(savedClears.filter(id => STAGE_BY_ID[id]))] : [], specialFriendL:savedSpecialBonus,specialWeakL:savedPhiloBonus};
function isStageCleared(id) { return chipSave.progress.cleared.includes(id); }
function chapterStages(chapter) { return STAGES.filter(s => !s.category && s.id.split('-')[0] === String(chapter) && !s.id.endsWith('-EX')); }
function chapterClearCount(chapter) { return chapterStages(chapter).filter(s => isStageCleared(s.id)).length; }
function totalClearCount() { return chipSave.progress.cleared.filter(id=>!STAGE_BY_ID[id]?.category).length; }
function isChapterUnlocked(chapter) {
  if(chapter==='S')return isChapterUnlocked(9);
  if(chapter==='D')return isChapterUnlocked(6);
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
function isCharacterUnlocked(id) { return !!CHAR_BY_ID[id] && (!CHARACTER_UNLOCKS[id] || isStageCleared(CHARACTER_UNLOCKS[id])); }
function stageReward(id) {
  if(id==='S-2'&&STAGE_BY_ID[id])return {expansions:0,character:'philosophia',chips:{'weak:2':3}};
  if(id==='S-1'&&STAGE_BY_ID[id])return {expansions:0,character:'maestro',chips:{'friend:2':3}};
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
const SPECIAL_CLEAR_BONUSES={'S-1':{key:'friend:2',marker:'specialFriendL'},'S-2':{key:'weak:2',marker:'specialWeakL'}};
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
 if(stage.maker||!isStageUnlocked(stage.id))return {first:false,saved:true};
 if(isStageCleared(stage.id))return {first:false,saved:grantSpecialClearBonus(stage.id)};
 const previousBag={...chipSave.bag},previousProgress=structuredClone(chipSave.progress),reward=stageReward(stage.id);
 chipSave.progress.cleared.push(stage.id);
 if(reward?.expansions)chipSave.bag.expand=(chipSave.bag.expand||0)+reward.expansions;
 if(reward?.chips){for(const [key,n] of Object.entries(reward.chips))chipSave.bag[key]=(chipSave.bag[key]||0)+n;chipSave.progress[SPECIAL_CLEAR_BONUSES[stage.id].marker]=true;}
 if(!saveChips()){chipSave.bag=previousBag;chipSave.progress=previousProgress;return {first:false,saved:false};}
 return {first:true,saved:true};
}

loadMyCharacters();

function isCategoryUnlocked(category){return category==='normal'||isChapterUnlocked(category==='special'?9:6);}
function stageUnlockText(stage){
 if(stage.category==='special')return '第9章解放とともに解放';
 if(stage.category==='deep')return !isChapterUnlocked(6)?'第6章解放とともに解放':'第'+(stage.floor-1)+'層クリアで解放';
 return 'この章の通常ステージを全てクリアで解放';
}
