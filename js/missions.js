'use strict';
// ===========================================================================
// ミッション（v34。12/14 ユーザー指定でこのファイルで管理）：条件を達成すると報酬を受け取れる（編成画面の「ミッション」から）。
// index.html では progression.js の直後に読み込む（クリア記録 chipSave.progress を使うため）。
// ・repeat（重複取得可能）：クリア回数 need 回ごとに1回分の報酬。受け取らずに貯められる。
// ・once（挑戦系）：1回だけ。
// 保存：chipSave.progress.missions = {counts:{all,normal,deep,special}, done:{id:true}, claimed:{id:受け取った回数}}
// ミッション追加前のセーブは、クリア済みステージ1つにつき1回クリアしたとみなして回数を引き継ぐ（それ以上の回数は記録がないため不明）。
// 挑戦系の「全てのノーマルEXクリア」はクリア記録から判定するので遡って達成できる。編成条件のある挑戦系は記録がないため、v34以降のクリアから。
// ===========================================================================
const MISSIONS=[
 {id:'clear10',group:'repeat',text:'ステージを10回クリアしよう',count:'all',need:10,reward:{shards:100,orbs:{large:10}}},
 {id:'normal5',group:'repeat',text:'ノーマルステージを5回クリアしよう',count:'normal',need:5,reward:{stones:5}},
 {id:'deep5',group:'repeat',text:'ディープステージを5回クリアしよう',count:'deep',need:5,reward:{stones:10}},
 {id:'special5',group:'repeat',text:'スペシャルステージを5回クリアしよう',count:'special',need:5,reward:{stones:20}},
 {id:'myDeep',group:'once',text:'4枠全てマイキャラのみでディープステージを1回クリアしよう',reward:{stones:10}},
 {id:'noUltSpecial',group:'once',text:'アルティメットキャラなしでスペシャルステージを1回クリアしよう',reward:{stones:30}},
 {id:'allEx',group:'once',text:'全てのノーマルのEXステージをクリアしよう',reward:{stones:100},check:()=>STAGES.filter(s=>!s.category&&s.id.endsWith('-EX')).every(s=>isStageCleared(s.id))}
];
const MISSION_GROUPS={repeat:'重複取得可能',once:'挑戦'};
const missionCountKey=stage=>stage.category==='deep'?'deep':stage.category==='special'?'special':'normal';
{
 const raw=chipSave.progress.missions,saved=raw||{},count=n=>Number.isSafeInteger(n)&&n>0?n:0,counts={all:0,normal:0,deep:0,special:0};
 if(saved.counts)for(const k of Object.keys(counts))counts[k]=count(saved.counts[k]);
 else for(const id of chipSave.progress.cleared){counts.all++;counts[missionCountKey(STAGE_BY_ID[id])]++;} // ミッション追加前のセーブ：クリア済みステージ数から
 chipSave.progress.missions={counts,done:Object.fromEntries(MISSIONS.filter(m=>saved.done?.[m.id]===true).map(m=>[m.id,true])),
  claimed:Object.fromEntries(MISSIONS.filter(m=>count(saved.claimed?.[m.id])).map(m=>[m.id,count(saved.claimed[m.id])]))};
 if(!raw)saveChips();
}
function noteMissionClear(stage,units=[]){
 const m=chipSave.progress.missions;
 m.counts.all++;m.counts[missionCountKey(stage)]++;
 const ids=units.map(u=>u.charId);
 if(stage.category==='deep'&&ids.length===4&&ids.every(id=>MY_CHARACTER_IDS.includes(id)))m.done.myDeep=true;
 if(stage.category==='special'&&ids.length&&!ids.some(isUltimateCharacter))m.done.noUltSpecial=true;
}
// {value,need,times：達成回数,claimable：受け取れる回数}
function missionStatus(mission){
 const m=chipSave.progress.missions,claimed=m.claimed[mission.id]||0;
 if(mission.group==='repeat'){const value=m.counts[mission.count],times=Math.floor(value/mission.need);return {value,need:mission.need,times,claimable:Math.max(0,times-claimed),claimed};}
 const done=!!(m.done[mission.id]||mission.check?.());
 return {value:done?1:0,need:1,times:done?1:0,claimable:done&&!claimed?1:0,claimed};
}
const missionRewardText=r=>[r.stones&&'ストーン ×'+r.stones,r.shards&&'チップの欠片 ×'+r.shards,r.medals&&'メダル ×'+r.medals,...EXP_ORBS.map(o=>r.orbs?.[o.id]&&'経験値'+o.name+' ×'+r.orbs[o.id])].filter(Boolean).join(' ／ ');
// ids のミッションの受け取れる分を全て受け取る。戻り値：{stones,shards,medals,orbs,count}（保存失敗は null）
function claimMissions(ids=MISSIONS.map(m=>m.id)){
 const g=chipSave.gacha,m=chipSave.progress.missions,previousGacha=structuredClone(g),previousMissions=structuredClone(m),previousGrowth=structuredClone(chipSave.growth),got={stones:0,shards:0,medals:0,orbs:{},count:0};
 for(const mission of MISSIONS){
  if(!ids.includes(mission.id))continue;
  const n=missionStatus(mission).claimable;if(!n)continue;
  for(const k of ['stones','shards','medals'])got[k]+=(mission.reward[k]||0)*n;
  for(const [id,amount] of Object.entries(mission.reward.orbs||{}))got.orbs[id]=(got.orbs[id]||0)+amount*n;
  m.claimed[mission.id]=(m.claimed[mission.id]||0)+n;got.count+=n;
 }
 g.stones+=got.stones;g.shards+=got.shards;g.medals+=got.medals;addOrbs(got.orbs); // orbs：経験値オーブ（chips.js）
 if(got.count&&!saveChips()){chipSave.gacha=previousGacha;chipSave.progress.missions=previousMissions;chipSave.growth=previousGrowth;return null;}
 return got;
}
const pendingMissionCount=()=>MISSIONS.reduce((n,m)=>n+missionStatus(m).claimable,0);
function renderMissions(){
 const pending=pendingMissionCount();
 $('missions-wallet').innerHTML=gachaWalletHTML(`<button type="button" class="outline-button" id="missions-claim-all"${pending?'':' disabled'}>一括受け取り${pending?'（'+pending+'件）':''}</button>`);
 $('missions-body').innerHTML=Object.entries(MISSION_GROUPS).map(([group,label])=>`<section class="panel-block chipforge-form chip-exchange"><div class="section-label"><h3>${label}</h3><span class="tag">${group==='repeat'?'達成するたびに受け取れます（貯められます）':'1回のみ'}</span></div>
  <div class="chip-exchange-list">${MISSIONS.filter(m=>m.group===group).map(mission=>{const st=missionStatus(mission),progress=group==='repeat'?`${st.value%st.need} / ${st.need}（累計 ${st.value}回）`:st.times?'達成':'未達成';
   return `<div class="chip-exchange-item mission-item${st.claimable?' is-claimable':''}"><span class="roster-avatar medal-item-mark">${st.claimable?'！':st.times&&group==='once'?'✓':'◇'}</span><p><strong>${escapeHTML(mission.text)}</strong><small>報酬：${missionRewardText(mission.reward)} ／ ${progress}</small></p>
    <button type="button" class="${st.claimable?'primary-button':'outline-button'}" data-mission-claim="${mission.id}"${st.claimable?'':' disabled'}>${st.claimable?'受け取る'+(st.claimable>1?'（×'+st.claimable+'）':''):group==='once'&&st.claimed?'受け取り済み':'未達成'}</button></div>`;}).join('')}</div></section>`).join('');
}
function missionClaimMessage(got){return got===null?'保存できませんでした。もう一度お試しください。':got.count?'報酬を受け取りました：'+missionRewardText(got):'受け取れる報酬はありません。';}
$('formation-missions').addEventListener('click',()=>showScreen('missions'));
$('missions-back').addEventListener('click',()=>showScreen('formation'));
$('missions-wallet').addEventListener('click',event=>{if(!event.target.closest('#missions-claim-all'))return;const got=claimMissions();renderMissions();setText('missions-status',missionClaimMessage(got));});
$('missions-body').addEventListener('click',event=>{const b=event.target.closest('[data-mission-claim]');if(!b||b.disabled)return;const got=claimMissions([b.dataset.missionClaim]);renderMissions();setText('missions-status',missionClaimMessage(got));});
