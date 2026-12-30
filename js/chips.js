'use strict';
const CHIP_TYPES={};
const CHIP_SUFFIX=['加撃','加命','加速','加撃速','加命撃','加命速'];
const CHIP_GRADE_NAMES=['等級','M','L'];
for(const scope of ['self','shot','style']){
 const solo=scope==='self',names={self:'同族',shot:'同撃種',style:'同戦型'};
 const values=solo?[{atk:[200,250,300]},{hp:[1000,1200,1500]},{speed:[20,26,32]},{atk:[100,150,200],speed:[10,15,20]},{atk:[100,150,200],hp:[400,600,800]},{hp:[400,600,800],speed:[10,15,20]}]:[{atk:[100,120,150]},{hp:[400,600,800]},{speed:[8,16,24]},{atk:[60,80,100],speed:[6,8,12]},{atk:[60,80,100],hp:[200,300,500]},{hp:[200,300,500],speed:[6,8,12]}];
 values.forEach((stats,i)=>CHIP_TYPES[scope+i]={name:names[scope]+'・'+CHIP_SUFFIX[i],scope,stats});
}
CHIP_TYPES.friend={name:'友撃',scope:'self',stats:{friend:[.1,.15,.2]}};
CHIP_TYPES.mine={name:'採掘',scope:'self',stats:{mining:[.08,.12,.16]}};
CHIP_TYPES.shield={name:'防壁',scope:'self',stats:{shield:[100,200,400]}};
CHIP_TYPES.regen={name:'緩回復',scope:'self',stats:{regen:[60,120,180]}};
const chipSort=(a,b)=>{const keys=[...Object.keys(CHIP_TYPES),'expand'],[ak,at]=a.split(':'),[bk,bt]=b.split(':');return keys.indexOf(ak)-keys.indexOf(bk)||Number(at||0)-Number(bt||0);};
CHIP_TYPES.soul={name:'魂吸収',scope:'self',stats:{soul:[100,200,400]}};
CHIP_TYPES.weak={name:'弱点撃',scope:'self',stats:{weak:[.1,.15,.2]}};
let chipSave={bag:{},equipped:{},expansions:{},growth:{orbs:{},exp:{},team:0}}; // growth：育成（このファイルの後半）。orbs＝経験値オーブの所持数、exp＝キャラごとの累計経験値、team＝チームHPの累計経験値
function validChip(k){return typeof k==='string'&&/^[a-z]+\d?:[012]$/.test(k)&&!!CHIP_TYPES[k.split(':')[0]];}
function equippedChips(id){const v=chipSave.equipped[id];return Array.isArray(v)?v:typeof v==='string'?[v]:[];}
function chipSlots(id){return 1+(chipSave.expansions[id]||0);}
function chipUsed(k){return Object.keys(chipSave.equipped).reduce((n,id)=>n+equippedChips(id).filter(v=>v===k).length,0);}
try{const saved=JSON.parse(localStorage.getItem('geometric-chips-v1'));if(saved?.bag&&saved?.equipped){chipSave.progress=saved.progress;chipSave.gacha=saved.gacha;for(const part of ['orbs','exp'])for(const [id,n] of Object.entries(saved.growth?.[part]||{}))if((part==='orbs'?['small','medium','large','huge'].includes(id):CHAR_BY_ID[id])&&Number.isSafeInteger(n)&&n>0)chipSave.growth[part][id]=n;if(Number.isSafeInteger(saved.growth?.team)&&saved.growth.team>0)chipSave.growth.team=saved.growth.team;for(const [k,n] of Object.entries(saved.bag))if((validChip(k)||k==='expand')&&Number.isSafeInteger(n)&&n>0)chipSave.bag[k]=n;for(const [id,n] of Object.entries(saved.expansions||{}))if(CHAR_BY_ID[id]&&Number.isInteger(n)&&n>=0&&n<=3)chipSave.expansions[id]=n;for(const [id,v] of Object.entries(saved.equipped)){if(!CHAR_BY_ID[id])continue;chipSave.equipped[id]=[];for(const k of (Array.isArray(v)?v:[v]).slice(0,chipSlots(id)))chipSave.equipped[id].push(validChip(k)&&chipUsed(k)<(chipSave.bag[k]||0)?k:'');}}}catch{}
function chipName(k){if(k==='expand')return '拡張';if(!validChip(k))return '未装備';const [id,t]=k.split(':');return CHIP_TYPES[id].name+['',' M',' L'][+t];}
function chipDescription(k){if(k==='expand')return '消費して装備枠を1つ追加（最大4枠）';const [id,t]=k.split(':'),d=CHIP_TYPES[id];return Object.entries(d.stats).map(([s,v])=>({atk:'攻撃力',hp:'HP',speed:'スピード',friend:'友情威力',mining:'欠片ドロップ率',shield:'エリア開始時のバリア耐久',regen:'毎ターンのチーム回復',soul:'撃破時HP回復',weak:'弱点ダメージ'}[s])+'＋'+(['friend','mining','weak'].includes(s)?Math.round(v[t]*100)+'%':v[t])).join(' / ')+(id==='mine'?'（編成全員の採掘補正を合算し、友情の欠片・メダル・経験値オーブの抽選に適用）':id==='shield'?'（バリア／M持ちには無効）':'');}
function saveChips(){try{localStorage.setItem('geometric-chips-v1',JSON.stringify(chipSave));return true;}catch{return false;}}
function chipBonus(c,party){const best={};let regen=0;for(const id of party){const owner=CHAR_BY_ID[id];if(!owner)continue;for(const k of equippedChips(id)){if(!validChip(k))continue;const [kind,tier]=k.split(':'),d=CHIP_TYPES[kind];if(kind==='regen'){if(id===c.id)regen+=d.stats.regen[+tier];continue;}if(d.scope==='self'&&id!==c.id||d.scope==='shot'&&owner.shotType!==c.shotType||d.scope==='style'&&owner.battleStyle!==c.battleStyle)continue;best[kind]=Math.max(best[kind]??-1,+tier);}}const result={atk:0,hp:0,speed:0,friend:0,mining:0,shield:0,soul:0,weak:0,regen};for(const [k,t] of Object.entries(best))for(const [s,v] of Object.entries(CHIP_TYPES[k].stats))result[s]+=v[t];return result;}
// 初期ステータスにレベルの上昇を掛けてから、チップの分を足す
function chipCharacter(c,party,level=characterLevel(c.id)){const b=chipBonus(c,party),g=levelStats(c,level);return {...c,atk:g.atk+b.atk,hp:g.hp+b.hp,speed:g.speed+b.speed,chipFriendMultiplier:1+b.friend,chipMiningBonus:b.mining,chipBarrier:b.shield,chipRegen:b.regen,chipSoul:b.soul,chipWeak:b.weak};}
// Small stage-specific boosts affect type selection, never grade probabilities.
function chipDropWeights(stageId){const number=String(stageId).split('-')[1];return Object.keys(CHIP_TYPES).map(k=>[k,number==='4'&&k==='friend'?1.5:number==='5'&&k.startsWith('self')?1.3:1]);}
function rollChip(stageId,random=Math.random){if(random()<(String(stageId).split('-')[1]==='6'?.20:.12))return 'expand';const weights=chipDropWeights(stageId);let r=random()*weights.reduce((n,[k,w])=>n+w,0),kind=weights.at(-1)[0];for(const [k,w] of weights){r-=w;if(r<0){kind=k;break;}}const chapter=Math.max(1,Math.min(9,parseInt(stageId)||1)),grade=random(),l=.02+chapter*.015,m=.12+chapter*.025;return kind+':'+(grade<l?2:grade<l+m?1:0);}
function awardChips(){if(state.chipsAwarded)return state.chipDrops||[];state.chipsAwarded=true;const drops=[];if(state.stage.maker||!STAGE_BY_ID[state.stage.id]){state.chipDrops=drops;return drops;}for(let i=0;i<3;i++)if(Math.random()<.4){const k=rollChip(state.stage.id);chipSave.bag[k]=(chipSave.bag[k]||0)+1;drops.push(k);}drops.sort(chipSort);state.chipDrops=drops;state.chipSaveFailed=!saveChips();return drops;}
function equipChip(id,slot,k){if(!CHAR_BY_ID[id]||!Number.isInteger(slot)||slot<0||slot>=chipSlots(id))return false;const list=[...equippedChips(id)];if(k&&(!validChip(k)||chipUsed(k)-(list[slot]===k?1:0)>=(chipSave.bag[k]||0)))return false;list[slot]=k;const old=chipSave.equipped[id];chipSave.equipped[id]=list;if(!saveChips()){chipSave.equipped[id]=old;return false;}return true;}
function expandChipSlots(id){if(!CHAR_BY_ID[id]||chipSlots(id)>=4||!(chipSave.bag.expand>0))return false;const old=chipSave.expansions[id]||0;chipSave.expansions[id]=old+1;chipSave.bag.expand--;if(!saveChips()){chipSave.expansions[id]=old;chipSave.bag.expand++;return false;}return true;}
function chipEditor(c){let html='<section class="chip-editor"><h4>チップ <small>'+chipSlots(c.id)+' / 4枠</small></h4>';for(let slot=0;slot<chipSlots(c.id);slot++){const current=equippedChips(c.id)[slot];html+='<label>装備枠 '+(slot+1)+'<select data-chip-character="'+c.id+'" data-chip-slot="'+slot+'"><option value="">未装備</option>'+Object.entries(chipSave.bag).sort(([a],[b])=>chipSort(a,b)).filter(([k,n])=>validChip(k)&&(k===current||n>chipUsed(k))).map(([k,n])=>'<option value="'+k+'"'+(k===current?' selected':'')+'>'+chipName(k)+'（未装備 '+(n-chipUsed(k))+'）</option>').join('')+'</select></label><p>'+(current?chipDescription(current):'未装備')+'</p>';}
return html+'<button type="button" class="outline-button wide-button" data-expand-chip="'+c.id+'"'+(chipSlots(c.id)>=4||!(chipSave.bag.expand>0)?' disabled':'')+'>拡張を1個消費して枠を追加（所持 '+(chipSave.bag.expand||0)+'）</button><small>緩回復は全装備分を加算（同じキャラの複数枠も対象）。その他の同じ効果は最上位のみ適用。拡張は最大3回。</small></section>';}
document.addEventListener('change',event=>{const el=event.target;if(!el.matches('[data-chip-character]'))return;const ok=equipChip(el.dataset.chipCharacter,Number(el.dataset.chipSlot),el.value);renderCharacterDetail();setCharacterNote(ok?'':'装備を変更できませんでした。所持数または保存状態を確認してください。');});
document.addEventListener('click',event=>{const b=event.target.closest('[data-expand-chip]');if(!b||b.disabled)return;const ok=expandChipSlots(b.dataset.expandChip);renderCharacterDetail();setCharacterNote(ok?'':'拡張できませんでした。所持数・上限・保存状態を確認してください。');});

// ===========================================================================
// 育成（12/30）：経験値オーブでキャラのレベルを上げる。保存は chipSave.growth。画面はキャラ詳細画面（screens.js の renderCharacterDetail）。
// ・Lv.20まで：Lv.n → n+1 に LEVEL.step×n の経験値（200、400、…、3800。合計38000）。1レベルごとに初期ステータスのHP+1%、攻撃・スピード+0.5%。攻撃・スピードはLv.20でちょうど+10%（最後の1レベルだけ+1%）。
// ・Lv.20から：LEVEL.over（5000）ごとに+1、上限なし。表記は「Lv.20+○○」。HPのみ1ごとに+0.4%。
// レベルは 1〜20 がそのまま、21以上は 20+（＋の数）の通し番号で扱う。余った経験値は次のレベルへ持ち越す。
// ===========================================================================
const LEVEL={max:20,step:200,over:5000,hp:.01,power:.005,powerMax:.10,overHp:.004};
// 経験値オーブ。amount：1回のドロップの個数（均等）。rate：難易度1のドロップ率、perDifficulty：難易度が1上がるごとの加算
const EXP_ORBS=[
 {id:'small',name:'オーブ（小）',short:'小',exp:200,amount:[4,20],rate:.30,perDifficulty:.06},
 {id:'medium',name:'オーブ（中）',short:'中',exp:1000,amount:[2,10],rate:.15,perDifficulty:.045},
 {id:'large',name:'オーブ（大）',short:'大',exp:3000,amount:[1,6],rate:.05,perDifficulty:.025},
 {id:'huge',name:'オーブ（特大）',short:'特大',exp:6000,amount:[1,2],rate:.01,perDifficulty:.01}
];
const ORB_NORMAL_RATE=1.25;     // ノーマルステージのドロップ率の倍率（小・中・大のみ。同じ難易度の他のステージとの比）
const ORB_MINING_SCALE=1/.35;   // 採掘補正の合計1あたりの倍率の上昇（友情の欠片と同じ伸び方。採掘L1枚で約1.46倍）
const levelExp=level=>LEVEL.step*Math.min(level,LEVEL.max)*(Math.min(level,LEVEL.max)-1)/2+LEVEL.over*Math.max(0,level-LEVEL.max); // そのレベルに必要な累計経験値
function levelFromExp(exp){
 const top=levelExp(LEVEL.max);if(exp>=top)return LEVEL.max+Math.floor((exp-top)/LEVEL.over);
 let level=1;while(levelExp(level+1)<=exp)level++;return level;
}
const characterExp=id=>chipSave.growth.exp[id]||0;
const characterLevel=id=>levelFromExp(characterExp(id));
const levelText=level=>level<=LEVEL.max?'Lv.'+level:'Lv.'+LEVEL.max+'+'+(level-LEVEL.max);
function levelStats(c,level){
 const ups=Math.min(level,LEVEL.max)-1,hpRate=1+LEVEL.hp*ups+LEVEL.overHp*Math.max(0,level-LEVEL.max),rate=1+(level>=LEVEL.max?LEVEL.powerMax:LEVEL.power*ups);
 return {hp:Math.round(c.hp*hpRate),atk:Math.round(c.atk*rate),speed:Math.round(c.speed*rate)};
}
const ownedOrbs=id=>chipSave.growth.orbs[id]||0;
const orbExp=counts=>EXP_ORBS.reduce((n,o)=>n+(counts[o.id]||0)*o.exp,0);
// 手持ちのオーブで need 以上になる、余りが最も少ない組み合わせ（足りなければ null）。大きいオーブの経験値は小さいオーブの倍数なので、大きい順に詰めれば最少になる
function pickOrbs(need){
 const counts={},desc=[...EXP_ORBS].reverse();let left=need;
 for(const o of desc){counts[o.id]=Math.min(ownedOrbs(o.id),Math.floor(Math.max(0,left)/o.exp));left-=counts[o.id]*o.exp;}
 if(left<=0)return counts;
 const extra=EXP_ORBS.find(o=>counts[o.id]<ownedOrbs(o.id));if(!extra)return null;
 counts[extra.id]++;left-=extra.exp;
 for(const o of desc){if(o.exp>=extra.exp)continue;const back=Math.min(counts[o.id],Math.floor(-left/o.exp));counts[o.id]-=back;left+=back*o.exp;}
 return counts;
}
// チームHPの強化（編成画面の「チームHP」から）：Lv.0から始まり、Lv.n → n+1 に TEAM_GROWTH.step×(n+1) の経験値（500、1000、…、10000。合計105000）。
// 1レベルごとにチームのHP+500。Lv.20で終わり、それより上はない（余った経験値は消える）
const TEAM_GROWTH={max:20,step:500,hp:500};
const teamGrowthExp=level=>TEAM_GROWTH.step*level*(level+1)/2; // そのレベルに必要な累計経験値
function teamGrowthLevel(exp=chipSave.growth.team){let level=0;while(level<TEAM_GROWTH.max&&teamGrowthExp(level+1)<=exp)level++;return level;}
const teamHpBonus=(level=teamGrowthLevel())=>level*TEAM_GROWTH.hp;
// 育成欄の対象：キャラの id、または 'team'（チームHP）
const growthSubject=id=>id==='team'
 ?{exp:chipSave.growth.team,max:TEAM_GROWTH.max,need:teamGrowthExp,level:teamGrowthLevel,text:level=>'Lv.'+level}
 :{exp:characterExp(id),max:Infinity,need:levelExp,level:levelFromExp,text:levelText};
function useOrbs(id,counts){
 const list=EXP_ORBS.filter(o=>counts[o.id]),isTeam=id==='team';
 if(isTeam?teamGrowthLevel()>=TEAM_GROWTH.max:!CHAR_BY_ID[id]||!isCharacterUnlocked(id))return false;
 if(!list.length||list.some(o=>!Number.isSafeInteger(counts[o.id])||counts[o.id]<0||counts[o.id]>ownedOrbs(o.id)))return false;
 const previous=structuredClone(chipSave.growth),g=chipSave.growth;
 for(const o of list)g.orbs[o.id]-=counts[o.id];
 if(isTeam)g.team=Math.min(teamGrowthExp(TEAM_GROWTH.max),g.team+orbExp(counts));else g.exp[id]=characterExp(id)+orbExp(counts);
 if(saveChips())return true;
 chipSave.growth=previous;return false;
}
// クリア時のドロップ（progression.js の recordStageClear から）：4種類を別々に抽選。難易度（STAGE_DIFFICULTIES）が高いほど出やすく、ノーマルは小〜大が少し出やすい
function orbDropChance(orb,stage,units){
 const difficulty=STAGE_DIFFICULTIES[stage.id]||1,mining=(units||[]).reduce((n,u)=>n+Math.max(0,u.chipMiningBonus||0),0);
 return Math.min(1,(orb.rate+orb.perDifficulty*(difficulty-1))*(stage.category||orb.id==='huge'?1:ORB_NORMAL_RATE)*(1+mining*ORB_MINING_SCALE));
}
function rollClearOrbs(stage,units,random=Math.random){
 const drops={};
 for(const o of EXP_ORBS)if(random()<orbDropChance(o,stage,units)){const [lo,hi]=o.amount;drops[o.id]=lo+Math.min(hi-lo,Math.floor(random()*(hi-lo+1)));}
 return drops;
}
const addOrbs=drops=>{for(const [id,n] of Object.entries(drops))chipSave.growth.orbs[id]=ownedOrbs(id)+n;};
const orbDropText=drops=>EXP_ORBS.filter(o=>drops?.[o.id]).map(o=>o.short+' ×'+drops[o.id]).join('、')||'ドロップなし';

// 育成欄：オーブを1つずつ選ぶ方法と、目標レベルから自動で選ぶ方法。どちらも同じ選択（growthPick）を変え、「オーブを使う」で確定する
let growthPick={};
function growthEditor(id){
 growthPick={};
 return `<section class="chip-editor growth-editor" id="growth-editor" data-character="${id}"><h4>${id==='team'?'チームHPの強化':'育成'} <small id="growth-level"></small></h4>
  <div class="growth-next"><span class="stat-bar"><i id="growth-bar"></i></span><small id="growth-next"></small></div>
  <div class="growth-target"><label for="growth-target">目標レベル</label><strong id="growth-result"></strong>
   <div class="growth-slider"><button type="button" data-growth-target="-1" aria-label="目標レベルを1下げる">−</button><input type="range" id="growth-target" step="1"><button type="button" data-growth-target="1" aria-label="目標レベルを1上げる">＋</button></div></div>
  <ul class="growth-orbs">${EXP_ORBS.map(o=>`<li><span class="growth-orb is-${o.id}"></span><span>${o.name}<small>経験値 ${fmt(o.exp)} ／ 所持 <b data-orb-owned="${o.id}"></b></small></span>
   <span class="growth-count"><button type="button" data-orb-step="${o.id}:-1" aria-label="${o.name}を1個減らす">−</button><input type="number" inputmode="numeric" min="0" data-orb-count="${o.id}" aria-label="${o.name}を使う数"><button type="button" data-orb-step="${o.id}:1" aria-label="${o.name}を1個増やす">＋</button></span></li>`).join('')}</ul>
  <dl class="growth-stats">${(id==='team'?[['bonus','上昇'],['hp','チームHP']]:[['hp','HP'],['atk','攻撃'],['speed','スピード']]).map(([key,label])=>`<div><dt>${label}</dt><dd id="growth-${key}"></dd></div>`).join('')}</dl>
  <button type="button" class="primary-button wide-button" id="growth-use">オーブを使う<span id="growth-gain"></span></button></section>`;
}
// 欄の中身だけを書き換える（作り直さないので、スライダーのドラッグや入力中のフォーカスが切れない）
function syncGrowth(){
 const root=$('growth-editor');if(!root)return;
 const id=root.dataset.character,g=growthSubject(id),exp=g.exp,level=g.level(exp),gain=orbExp(growthPick),next=g.level(exp+gain),full=level>=g.max;
 const most=g.level(exp+orbExp(chipSave.growth.orbs)),from=g.need(level),to=g.need(level+1),slider=$('growth-target');
 root.classList.toggle('is-max',full); // MAX：選ぶ欄を隠す（styles.css）
 setText('growth-level',g.text(level)+(full?'（MAX）':''));$('growth-bar').style.width=(full?100:(exp-from)/(to-from)*100)+'%';
 setText('growth-next',full?'これ以上は上がりません':'次のレベルまで '+fmt(to-exp));
 slider.min=level;slider.max=Math.max(most,level+1);slider.value=next;slider.disabled=most<=level;slider.setAttribute('aria-valuetext',g.text(next));slider.style.setProperty('--fill',(next-level)/(slider.max-level)*100+'%');
 root.querySelector('[data-growth-target="-1"]').disabled=next<=level;root.querySelector('[data-growth-target="1"]').disabled=next>=most;
 setText('growth-result',full?'MAX':most<=level?'オーブが足りません':next>level?g.text(level)+' → '+g.text(next):g.text(level));
 for(const o of EXP_ORBS){
  const n=growthPick[o.id]||0,input=root.querySelector(`[data-orb-count="${o.id}"]`);
  root.querySelector(`[data-orb-owned="${o.id}"]`).textContent=fmt(ownedOrbs(o.id));
  const limit=orbPickLimit(g,o);input.max=limit;input.disabled=!limit&&!n;if(input.value===''||Number(input.value)!==n)input.value=n;
  root.querySelector(`[data-orb-step="${o.id}:-1"]`).disabled=n<=0;root.querySelector(`[data-orb-step="${o.id}:1"]`).disabled=n>=limit;
 }
 const change=(key,a,b,sign='')=>setText('growth-'+key,sign+fmt(a)+(b>a?' → '+sign+fmt(b):''));
 if(id==='team'){change('bonus',teamHpBonus(level),teamHpBonus(next),'+');change('hp',teamHp(team,level),teamHp(team,next));}
 else{const c=CHAR_BY_ID[id],party=team.includes(id)?team:[...team,id],before=chipCharacter(c,party,level),after=chipCharacter(c,party,next);
  for(const key of ['hp','atk','speed'])change(key,before[key],after[key]);}
 const lost=Math.max(0,exp+gain-g.need(g.max));
 $('growth-use').disabled=!gain;setText('growth-gain',gain?'経験値 +'+fmt(gain)+(lost?'（'+fmt(lost)+'は余って消えます）':''):'');
}
// 選べる数の上限：所持数。最大レベルがある時は、届いた分より多くは選べない
function orbPickLimit(g,orb){
 const others=orbExp({...growthPick,[orb.id]:0}),room=g.max===Infinity?Infinity:Math.max(0,Math.ceil((g.need(g.max)-g.exp-others)/orb.exp));
 return Math.min(ownedOrbs(orb.id),room);
}
function setGrowthTarget(level){
 const g=growthSubject($('growth-editor').dataset.character),exp=g.exp,base=g.level(exp),current=g.level(exp+orbExp(growthPick));
 const pick=n=>{const need=g.need(Math.min(n,g.max))-exp;return need>0?pickOrbs(need)||{}:{};};
 let next=pick(level);
 // 下げる時：小さいオーブがなく同じ組み合わせに戻る場合は、実際に下がるところまで進める
 while(level<current&&level>base&&g.level(exp+orbExp(next))>=current)next=pick(--level);
 growthPick=next;syncGrowth();
}
function setOrbCount(orb,n){growthPick[orb]=clamp(Math.floor(n)||0,0,orbPickLimit(growthSubject($('growth-editor').dataset.character),EXP_ORBS.find(o=>o.id===orb)));syncGrowth();}
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.id==='growth-target')setGrowthTarget(Number(el.value));
 else if(el.matches('[data-orb-count]')&&el.value!=='')setOrbCount(el.dataset.orbCount,Number(el.value));
});
document.addEventListener('change',event=>{if(event.target.matches('[data-orb-count]'))setOrbCount(event.target.dataset.orbCount,Number(event.target.value));});
document.addEventListener('click',event=>{
 const b=event.target.closest('#growth-editor button');if(!b||b.disabled)return;
 if(b.dataset.growthTarget)setGrowthTarget(Number($('growth-target').value)+Number(b.dataset.growthTarget));
 else if(b.dataset.orbStep){const [orb,step]=b.dataset.orbStep.split(':');setOrbCount(orb,(growthPick[orb]||0)+Number(step));}
 else if(b.id==='growth-use'){
  const id=$('growth-editor').dataset.character,before=growthSubject(id),from=before.level(before.exp),ok=useOrbs(id,growthPick),after=growthSubject(id),to=after.level(after.exp);
  if(id==='team'){growthPick={};renderFormation();}else renderCharacterDetail();
  (id==='team'?setTeamGrowthNote:setCharacterNote)(!ok?'オーブを使えませんでした。所持数または保存状態を確認してください。':to>from?before.text(from)+' から '+after.text(to)+' に上がりました。':'経験値が増えました。');
 }
});
