'use strict';
// ===========================================================================
// 受け取り・コード（v46。12/18 ユーザー指定でこのファイルで管理）：編成画面の「受け取り・コード」から。
// index.html では missions.js の直後に読み込む（報酬の表示 missionRewardText・missionClaimMessage を使うため）。
// ・REWARD_GIFTS：アップデート・お詫びなどで配る報酬。各1回のみ。追加は {id,text,reward} を足すだけ。reward の書き方はコードと同じ（id は保存に使うので後から変えない）。
// ・REWARD_CODES：コード入力。各コード1回のみ。キーがコード（大文字・半角）、reward は {stones,shards,medals,orbs:{small,medium,large,huge}}。
//   報酬以外に何か起こすコードは run() を書く（保存の前に呼ぶ。メッセージを返すと表示に追加。保存に失敗したら chipSave を元に戻す）。
//   stage を書いたコードは、ノイズの演出（noise の文字を出す）の後そのままそのステージの戦闘を始める（隠しステージ。12/24）。このコードだけは何度でも入力できる。
//   入力は全角→半角・小文字→大文字にして空白を除いてから照合する。
// 保存：chipSave.progress.rewards = {claimed:{id:true}, codes:{コード:true}}（定義から消したものも記録は残す＝再追加しても二重に受け取れない）
// ===========================================================================
const REWARD_GIFTS=[
 {id:'rewardsOpen',text:'「受け取り・コード画面」開設記念',reward:{stones:10}},
 {id:'gachaRateApology',text:'ガチャの排出率の修正によるお詫び',reward:{stones:50}},
 {id:'31~40update',text:'V1.46アップデート。第31層～第40層追加しました',reward:{stones:10}},
 {id:'41~50update',text:'V1.52アップデート。第41層～第50層追加しました',reward:{stones:10}},
 {id:'growthOpen',text:'育成を実装。手始めにオーブをプレゼント',reward:{orbs:{medium:30,large:5}}}
];
const REWARD_CODES={
 STRIKEGIFT:{reward:{stones:200}},
 GACHASTONE:{reward:{stones:50}},
 CHIP:{reward:{shards:500}},
 MEDAL:{reward:{medals:5}},
 ORB:{reward:{orbs:{large:20}}},
 WELCOMETOHELL:{stage:'S-???',noise:'WELCOME TO HELL'}
};
{
 const saved=chipSave.progress.rewards||{},flags=o=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).filter(([,v])=>v===true));
 chipSave.progress.rewards={claimed:flags(saved.claimed),codes:flags(saved.codes)};
}
const normalizeRewardCode=text=>String(text).normalize('NFKC').replace(/\s+/g,'').toUpperCase();
const pendingRewardCount=()=>REWARD_GIFTS.filter(r=>!chipSave.progress.rewards.claimed[r.id]).length;
// reward を付与し mark() で受け取り済みを記録して保存。戻り値：mark() が返したメッセージ（保存失敗は null）
function grantReward(reward,mark){
 const before=structuredClone(chipSave),g=chipSave.gacha;
 g.stones+=reward.stones||0;g.shards+=reward.shards||0;g.medals+=reward.medals||0;addOrbs(reward.orbs||{});
 const note=mark()||'';
 if(!saveChips()){Object.assign(chipSave,before);return null;}
 return note;
}
// ids の受け取りを全て受け取る。戻り値：{stones,shards,medals,orbs,count}（保存失敗は null）
function claimRewardGifts(ids=REWARD_GIFTS.map(r=>r.id)){
 const claimed=chipSave.progress.rewards.claimed,list=REWARD_GIFTS.filter(r=>ids.includes(r.id)&&!claimed[r.id]),got={stones:0,shards:0,medals:0,orbs:{},count:list.length};
 for(const r of list){
  for(const k of ['stones','shards','medals'])got[k]+=r.reward[k]||0;
  for(const [id,n] of Object.entries(r.reward.orbs||{}))got.orbs[id]=(got.orbs[id]||0)+n;
 }
 if(!list.length)return got;
 return grantReward(got,()=>{for(const r of list)claimed[r.id]=true;})===null?null:got;
}
// 戻り値：表示するメッセージ。ok：使用できたか。stage：続けて始めるステージ
function redeemRewardCode(text){
 const code=normalizeRewardCode(text),entry=Object.hasOwn(REWARD_CODES,code)?REWARD_CODES[code]:null;
 if(!code)return {ok:false,message:'コードを入力してください。'};
 if(!entry)return {ok:false,message:'コードが正しくありません。'};
 if(entry.stage){
  if(!chipSave.progress.rewards.codes[code]&&grantReward({},()=>{chipSave.progress.rewards.codes[code]=true;})===null)return {ok:false,message:'保存できませんでした。もう一度お試しください。'};
  return {ok:true,message:'',stage:entry.stage,noise:entry.noise};
 }
 if(chipSave.progress.rewards.codes[code])return {ok:false,message:`コード「${code}」は使用済みです。`};
 const reward=entry.reward||{},note=grantReward(reward,()=>{chipSave.progress.rewards.codes[code]=true;return entry.run?.();});
 if(note===null)return {ok:false,message:'保存できませんでした。もう一度お試しください。'};
 const rewardText=missionRewardText(reward);
 return {ok:true,message:`コード「${code}」を使用しました`+(rewardText?'：'+rewardText:'。')+(note?' '+note:'')};
}
function renderRewards(){
 const pending=pendingRewardCount(),r=chipSave.progress.rewards,used=Object.keys(r.codes);
 $('rewards-wallet').innerHTML=gachaWalletHTML(`<button type="button" class="outline-button" id="rewards-claim-all"${pending?'':' disabled'}>一括受け取り${pending?'（'+pending+'件）':''}</button>`);
 $('rewards-body').innerHTML=`<section class="panel-block chipforge-form chip-exchange"><div class="section-label"><h3>受け取り</h3><span class="tag">1回のみ</span></div>
  <div class="chip-exchange-list">${REWARD_GIFTS.map(gift=>{const got=!!r.claimed[gift.id];
   return `<div class="chip-exchange-item mission-item${got?'':' is-claimable'}"><span class="roster-avatar medal-item-mark">${got?'✓':'！'}</span><p><strong>${escapeHTML(gift.text)}</strong><small>報酬：${missionRewardText(gift.reward)}</small></p>
    <button type="button" class="${got?'outline-button':'primary-button'}" data-reward-claim="${gift.id}"${got?' disabled':''}>${got?'受け取り済み':'受け取る'}</button></div>`;}).join('')}</div></section>
  <section class="panel-block chipforge-form chip-exchange"><div class="section-label"><h3>コード入力</h3><span class="tag">各コード1回のみ</span></div>
  <form class="reward-code-form" id="rewards-code-form"><input id="rewards-code-input" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="コードを入力" aria-label="コード"><button type="submit" class="primary-button">使用する</button></form>
  <p class="reward-code-used">${used.length?'使用済みのコード：'+used.map(c=>'<code>'+escapeHTML(c)+'</code>').join(' '):'使用済みのコードはありません。'}</p></section>`;
}
$('formation-rewards').addEventListener('click',()=>showScreen('rewards'));
$('rewards-back').addEventListener('click',()=>showScreen('formation'));
$('rewards-wallet').addEventListener('click',event=>{if(!event.target.closest('#rewards-claim-all'))return;const got=claimRewardGifts();renderRewards();setText('rewards-status',missionClaimMessage(got));});
$('rewards-body').addEventListener('click',event=>{const b=event.target.closest('[data-reward-claim]');if(!b||b.disabled)return;const got=claimRewardGifts([b.dataset.rewardClaim]);renderRewards();setText('rewards-status',missionClaimMessage(got));});
$('rewards-body').addEventListener('submit',event=>{
 if(event.target.id!=='rewards-code-form')return;
 event.preventDefault();
 const value=$('rewards-code-input').value,result=redeemRewardCode(value);
 renderRewards();setText('rewards-status',result.message);
 if(result.stage){unlockAudio();playCodeNoise(result.noise,()=>startBattle(result.stage));return;}
 const input=$('rewards-code-input');if(!result.ok)input.value=value;input.focus();
});
// ノイズの演出（隠しステージのコード）：画面全体を覆い、終わりに begin() で戦闘を始めてから消える。演出中は操作を受け付けない。
// 負荷対策：小さな砂嵐の画像を4枚だけ先に作り、1秒に15回、向きと位置を変えて貼り替える（毎フレームは描かない）。光の点滅は使わない。
const CODE_NOISE={time:2600,fade:500,step:66,tiles:4,w:160,h:120};
let codeNoiseOn=false;
function playCodeNoise(words,begin){
 if(codeNoiseOn)return;
 codeNoiseOn=true;
 const {w,h}=CODE_NOISE,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const tiles=Array.from({length:CODE_NOISE.tiles},()=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),image=g.createImageData(w,h),d=image.data;
  for(let i=0;i<d.length;i+=4){const v=Math.random()**2*150;d[i]=v;d[i+1]=v*.5;d[i+2]=v*.55;d[i+3]=255;}
  g.putImageData(image,0,0);return c;
 });
 const layer=document.createElement('div'),view=document.createElement('canvas'),text=document.createElement('p');
 layer.className='code-noise';layer.setAttribute('role','alert');view.width=w;view.height=h;view.setAttribute('aria-hidden','true');
 text.textContent=words;layer.append(view,text);document.body.append(layer);
 const block=event=>{event.preventDefault();event.stopImmediatePropagation();},blocked=['keydown','keyup','pointerdown','mousedown','touchstart','click','wheel'];
 for(const type of blocked)window.addEventListener(type,block,{capture:true,passive:false});
 document.activeElement?.blur?.();
 const g=view.getContext('2d');let tick=0;
 const draw=()=>{
  const flip=tick%2?-1:1;
  g.setTransform(flip,0,0,1,flip<0?w:0,0);g.drawImage(tiles[tick%tiles.length],0,0);g.setTransform(1,0,0,1,0,0);
  // 横にずれる帯（テレビの乱れ）
  for(let i=0;i<3;i++){const y=Math.floor(Math.random()*h),bh=2+Math.floor(Math.random()*9);g.drawImage(tiles[(tick+1)%tiles.length],0,y,w,bh,Math.random()*30-15,y,w,bh);g.fillStyle='rgba(120,0,14,.35)';g.fillRect(0,y,w,bh);}
  layer.style.setProperty('--shift',(Math.random()*10-5).toFixed(1)+'px');tick++;
 };
 draw();
 const timer=still?0:setInterval(draw,CODE_NOISE.step);
 for(let i=0;i<6;i++)tone(70+i*9,.42,'sawtooth',.03,i*.4,34);
 setTimeout(()=>{
  try{begin();}finally{
   clearInterval(timer);layer.classList.add('is-leaving');
   setTimeout(()=>{for(const type of blocked)window.removeEventListener(type,block,{capture:true});layer.remove();codeNoiseOn=false;},CODE_NOISE.fade);
  }
 },CODE_NOISE.time);
}
