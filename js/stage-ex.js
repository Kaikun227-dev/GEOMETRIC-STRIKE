'use strict';
// ディープステージ。id は層番号だけを使い、category でノーマルと区別する。
const deep1Layouts=[
 {mobs:[[100,150,44],[425,140,86],[370,385,44],[510,385,44],[90,485,44],[230,485,44],[270,100,26],[270,225,26],[560,225,26]]},
 {mobs:[[150,130,86],[450,630,86],[295,320,26],[230,375,26],[360,375,26],[295,430,26]]},
 {mobs:[[35,230,26],[35,320,26],[35,410,26],[35,500,26],[440,215,44],[440,500,44]],mid:[440,360],angles:[0]},
 {mobs:[[45,125,44],[45,280,44],[470,435,86],[125,635,86]],boss:[300,160],angles:[-Math.PI/2]},
 {mobs:[[50,90,44],[50,235,44],[150,375,86],[545,280,44],[545,435,44],[460,170,26],[515,130,26],[570,95,26],[240,735,26],[350,735,26]],boss:[145,620],angles:[Math.PI,Math.PI/2]}
];
const deep1Point=([x,y])=>[28+x*.94,28+y*.9];
const stageDeep1={id:'1',category:'deep',floor:1,name:'第1層',
 waves:deep1Layouts.map((a,i)=>{
  const enemies=a.mobs.map(([x,y,r],j)=>c8Mob('mob-'+j,j,...deep1Point([x,y]),r<30?4000:r>70?35000:11000,{shape:'square',sides:4,r:r*.94,weakEnabled:false,
   attacks:[c7Attack(j%2?'homing':'spread',j%2?{count:r>70?5:3,mult:.14,countdown:1+j%3,interval:3}:{ways:r>70?12:6,volleys:1,mult:.14,countdown:2+j%2,interval:3})]}));
  const attacks=i===2?[c7Attack('laser',{hits:2,mult:.2,countdown:2,interval:3}),c7Attack('meteor',{count:3,mult:.2,countdown:3,interval:3})]:i===3?[
   c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('plusLaser',{hits:2,mult:.18,countdown:3,interval:3})]:[
   c7Attack('spread',{ways:12,volleys:2,mult:.13,countdown:1,interval:3}),c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.2,countdown:3,interval:3})];
  if(a.mid)enemies.push(c7Mid('mid',...deep1Point(a.mid),140000,a.angles,attacks,{shape:'square',sides:4,r:82}));
  if(a.boss)enemies.push(c7Boss('第1層の守護者',...deep1Point(a.boss),i===3?225000:300000,'#c56768',attacks,{shape:'square',sides:4,r:96,weakAngles:a.angles,weakPoint:{angle:a.angles[0],radius:15}}));
  return {name:i<3?'道中'+(i+1):'ボス'+(i-2),step:'DEPTH 1 / '+(i+1),...(a.boss?{bossPhase:i-2}:{}),enemies,
   gimmicks:{walls:(i%2?['top','bottom']:['left','right']).map(side=>c6Wall(side))}};
 })};
STAGES.push(stageDeep1);STAGE_BY_ID[stageDeep1.id]=stageDeep1;

// 第2層：小型硬化敵の全滅で図の向きに弱点を付与する。
const deep2Layouts=[
 {m:[[155,205,-Math.PI/2],[440,95,-Math.PI/2],[545,295,-Math.PI/2],[45,370,-Math.PI/2]],hard:[[305,325]],warps:[[[45,115],[475,525]],[[445,235],[175,480]]]},
 {m:[[390,100,0],[545,100,Math.PI],[250,255,Math.PI/2],[250,415,-Math.PI/2],[60,620,0],[210,620,Math.PI]],hard:[[460,595],[460,690]],warps:[[[460,180],[130,560]],[[90,115],[525,500]]]},
 {m:[[215,305,0],[365,455,Math.PI]],hard:[[85,85],[495,85],[85,680],[495,680]],warps:[[[290,115],[200,445]],[[370,310],[280,650]]]},
 {m:[[60,100,Math.PI/2],[540,95,Math.PI/2],[255,320,-Math.PI/2],[350,320,-Math.PI/2],[300,495,Math.PI/2]],hard:[[75,565],[515,565]],boss:[300,100],angle:Math.PI/2,warps:[[[300,405],[300,695]],[[160,220],[445,220]]]},
 {m:[[45,145,0],[550,145,Math.PI],[45,325,0],[550,325,Math.PI],[155,725,Math.PI],[420,725,0]],hard:[[285,75],[285,240],[285,405]],boss:[285,595],angle:Math.PI/2,warps:[[[420,235],[58,615]],[[155,240],[540,615]]]}
];
const stageDeep2={id:'2',category:'deep',floor:2,name:'第2層',weakMultiplier:18,
 waves:deep2Layouts.map((a,i)=>{
  const keys=a.hard.map((_,j)=>'hard-'+j);
  const shapes=[{shape:'polygon',sides:3},{shape:'square',sides:4},{shape:'polygon',sides:6},{shape:'polygon',sides:8},{shape:'circle',sides:0}];
  const colors=['#c77e75','#9c80b2','#60a18b','#ba9650','#648fb7'];
  const effects=a.m.map((p,j)=>({type:'grantWeak',targets:['mob-'+j],angle:p[2],radius:15}));
  if(a.boss)effects.push({type:'grantWeak',targets:['boss'],angle:a.angle,radius:16});
  const enemies=a.m.map(([x,y,angle],j)=>c8Mob('mob-'+j,j,...deep1Point([x,y]),70000+i*15000,{...shapes[(i+j)%shapes.length],tint:colors[(i+j)%colors.length],r:45,weakEnabled:false}));
  enemies.push(...a.hard.map((p,j)=>c8Mob(keys[j],j,...deep1Point(p),100,{shape:'circle',r:26,tint:'#267fae',weakEnabled:false,hardenThreshold:10000,
   ...(keys.length===1?{skullEffects:effects}:{crossSkull:'weakSeal'}),attacks:[c7Attack('homing',{count:3,mult:.14,countdown:2,interval:3})]})));
  if(a.boss)enemies.push(c7Boss('第2層の守護者',...deep1Point(a.boss),i===3?1000000:1400000,'#8064a5',i===3?[
   c7Attack('pierce',{count:6,mult:.18,countdown:1,interval:2}),c7Attack('spread',{mult:.13,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.2,countdown:3,interval:3})
  ]:[c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:1,interval:3}),c7Attack('poisonSpread',{mult:.12,countdown:2,interval:3}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:3,interval:3})],{shape:'polygon',sides:5,r:98,weakEnabled:false}));
  return {name:i<3?'道中'+(i+1):'ボス'+(i-2),step:'DEPTH 2 / '+(i+1),...(a.boss?{bossPhase:i-2}:{}),enemies,
   ...(keys.length>1?{crossSkulls:[{id:'weakSeal',members:keys,effects}]}:{}),
   gimmicks:{warps:c7Warps(...a.warps.map(pair=>pair.map(deep1Point)))}};
 })};
STAGES.push(stageDeep2);STAGE_BY_ID[stageDeep2.id]=stageDeep2;

// 第3層：重力バリア・内部弱点・直殴り倍率3・味方に触れると攻撃力アップ（10）。
// 赤＝通常敵（内部弱点）、紫＝蘇生敵（2ターンごとに他の敵を2体蘇生、内部弱点）。中ボス・ボスは7角形。複数の弱点はターンごとに交互に出現。座標は図を盤面（620×740）へ換算した値。
const deep3Layouts=[
 {red:[[127,161],[492,161],[233,390],[371,390]],purple:[]},
 {red:[[250,113],[115,254],[532,508],[401,650]],purple:[[146,547]],mid:{at:[434,234],angles:[-Math.PI/2,Math.PI/2]}},
 {red:[[314,127],[495,252],[310,365],[127,499],[314,620]],purple:[[129,247],[492,493]]},
 {red:[[142,160],[480,165],[311,303],[134,424],[487,427]],purple:[],boss:{at:[314,601],angles:[Math.PI,0]}},
 {red:[[104,252],[510,244],[110,515],[516,507]],purple:[[307,124],[313,626]],boss:{at:[313,368],internal:true}}
];
const DEEP3_GRAVITY=104,DEEP3_BIG_GRAVITY=182;
const stageDeep3={id:'3',category:'deep',floor:3,name:'第3層',directMultiplier:5,allyTouchMultiplier:20,
 gimmickOrder:['重力バリア','内部弱点','直殴り倍率アップ（3倍）'],
 waves:deep3Layouts.map((a,i)=>{
  const hp=260000;
  const mob=(key,n,[x,y],extra)=>c8Mob(key,n,x,y,hp,{r:42,gravity:DEEP3_GRAVITY,weakEnabled:true,internalWeak:true,...extra});
  const enemies=a.red.map((p,j)=>mob('mob-'+j,j,p,{}));
  enemies.push(...a.purple.map((p,j)=>mob('revive-'+j,j,p,{tint:'#b28adc',attacks:[{kind:'revive',targets:'others',limit:2,countdown:2,interval:2},c7Attack('spread',{ways:8,volleys:1,mult:.12,countdown:1,interval:3})]})));
  const bossAttacks=[
   [c7Attack('homing',{count:8,mult:.16,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:2,mult:.16,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.18,countdown:3,interval:3})],
   [c7Attack('pierce',{count:6,mult:.18,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:3,interval:3})],
   [c7Attack('wayLaser',{count:12,mult:.15,countdown:1,interval:2}),c7Attack('poisonSpread',{mult:.11,countdown:2,interval:3}),c7Attack('meteor',{count:6,mult:.18,countdown:3,interval:3})]
  ];
  // 弱点が複数ある場合は、ターンごとに交互に出現する（weakAngles を毎ターン順番に切り替える）
  const outer=angles=>({weakEnabled:true,weakAngles:angles,weakPoint:{angle:angles[0],radius:15}});
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,1800000,[a.mid.angles[0]],bossAttacks[0],{shape:'polygon',sides:7,r:76,gravity:DEEP3_BIG_GRAVITY,...outer(a.mid.angles)}));
  if(a.boss)enemies.push(c7Boss('第3層の守護者',...a.boss.at,i===3?2600000:3200000,'#558b3a',bossAttacks[i-2],{shape:'polygon',sides:7,r:82,gravity:DEEP3_BIG_GRAVITY,
   ...(a.boss.internal?{weakEnabled:true,internalWeak:true,weakPoint:null}:outer(a.boss.angles))}));
  return {name:i<3?'道中'+(i+1):'ボス'+(i-2),step:'DEPTH 3 / '+(i+1),...(a.boss?{bossPhase:i-2}:{}),enemies};
 })};
STAGES.push(stageDeep3);STAGE_BY_ID[stageDeep3.id]=stageDeep3;

// 第4層：地雷・貫通制限・水中。灰色の貫通制限（貫通タイプでしかダメージが通らない）を全滅させると、クロスドクロで他の敵の防御ダウン（4倍）。ボスは四角。
// 座標は盤面（620×740）の値。seal=貫通制限、mob=通常敵、mines=地雷、mid=中ボス、boss=ボス。HP は仮の値。
const deep4Layouts=[
 {seal:[[150,160],[470,160]],mob:[[310,290],[150,430],[470,430]],mines:[[310,140],[90,300],[530,300],[230,500],[390,500]]},
 {seal:[[100,100],[520,100],[310,480]],mob:[[310,220],[160,370],[460,370]],mines:[[310,95],[200,280],[420,280],[310,380],[90,480],[530,480]]},
 {seal:[[310,90],[80,330],[540,330]],mob:[[160,470],[460,470]],mid:[310,290],mines:[[190,180],[430,180],[180,400],[440,400],[310,480]]},
 {seal:[[100,450],[310,480],[520,450]],mob:[[100,110],[520,110]],boss:[310,190],mines:[[90,290],[530,290],[200,360],[420,360],[310,380]]},
 {seal:[[85,90],[535,90],[85,480],[535,480]],mob:[[310,90],[310,480]],boss:[310,300],mines:[[170,200],[450,200],[170,400],[450,400],[90,290],[530,290]]}
];
const DEEP4_DEF_DOWN=4;
const stageDeep4={id:'4',category:'deep',floor:4,name:'第4層',underwater:true,
 gimmickOrder:['水中','地雷','貫通制限','防御ダウン（4倍）'],
 waves:deep4Layouts.map((a,i)=>{
  const keys=a.seal.map((_,j)=>'seal-'+j);
  const enemies=a.mob.map(([x,y],j)=>c8Mob('mob-'+j,i+j,x,y,60000+i*20000,{...c8MobShape(i+j),tint:c8MobTint(i+j),r:40}));
  enemies.push(...a.seal.map(([x,y],j)=>c8Mob(keys[j],j,x,y,5000,{shape:'circle',r:34,restriction:'pierce',crossSkull:'deepSeal',tint:'#8e9aab',weakEnabled:false,
   attacks:[c7Attack(j%2?'homing':'spread',j%2?{count:3,mult:.15,countdown:2,interval:3}:{ways:8,volleys:1,mult:.13,countdown:1,interval:3})]})));
  const bossAttacks=[
   [c7Attack('homing',{count:6,mult:.17,countdown:1,interval:2}),c7Attack('plusLaser',{hits:2,mult:.18,countdown:2,interval:3}),c7Attack('mines',{count:4,mult:0,countdown:3,interval:3})],
   [c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.2,countdown:3,interval:3})],
   [c7Attack('pierce',{count:6,mult:.18,countdown:1,interval:2}),c7Attack('poisonSpread',{mult:.12,countdown:2,interval:3}),c7Attack('crossLaser',{bounces:2,mult:.18,countdown:3,interval:3})]
  ];
  if(a.mid)enemies.push(c7Mid('mid',...a.mid,600000,[Math.PI/2],bossAttacks[0],{shape:'polygon',sides:5,r:74}));
  if(a.boss)enemies.push(c7Boss('第4層の守護者',...a.boss,i===3?800000:1200000,'#3f7fa8',bossAttacks[i-2],{shape:'square',sides:4,r:92,weakAngles:[Math.PI/2],weakPoint:{angle:Math.PI/2,radius:15}}));
  return {name:i<3?'道中'+(i+1):'ボス'+(i-2),step:'DEPTH 4 / '+(i+1),...(a.boss?{bossPhase:i-2}:{}),enemies,
   crossSkulls:[{id:'deepSeal',members:keys,effects:[{type:'defenseDown',targets:'nonRestriction',multiplier:DEEP4_DEF_DOWN}]}],
   gimmicks:{mines:a.mines.map(([x,y])=>({x,y,damage:1000}))}};
 })};
STAGES.push(stageDeep4);STAGE_BY_ID[stageDeep4.id]=stageDeep4;

// 第5層：減速壁（4面）・パワースイッチ（10倍）・結界。各エリアにパワースイッチを1つだけ置き、初期値は1（1回触れると点灯）。
// スイッチは結界（4回触れると壊れる）の中にある。ボスは6角形。bar=[左上x,左上y,幅,高さ]、sw=[x,y]。
// HP：スイッチ10倍は直殴りと友情の両方に乗るが、毎ショット踏み直しが必要で減速壁で手数も減る。点灯率7割前後を想定し、ボス2は約3ターン（6-5・8-6のスイッチ系と同じ考え方）。
const deep5Layouts=[
 {bar:[250,380,120,100],sw:[310,430],mob:[[130,140],[310,120],[490,140],[150,320],[470,320]]},
 {bar:[40,40,120,110],sw:[100,95],mob:[[470,140],[310,270],[150,400],[470,420],[300,480]]},
 {bar:[460,40,120,110],sw:[520,95],mob:[[110,130],[290,110],[120,460],[480,450]],mid:[300,290]},
 {bar:[250,40,120,100],sw:[310,90],mob:[[100,190],[520,190],[110,470],[510,470]],boss:[310,320]},
 {bar:[40,400,120,110],sw:[100,455],mob:[[90,110],[540,110],[480,460],[300,470]],boss:[330,220]}
];
const stageDeep5={id:'5',category:'deep',floor:5,name:'第5層',switchMultiplier:10,hideGimmicks:['パワースイッチ'],
 gimmickOrder:['減速壁','パワースイッチ（10倍）','結界'],
 waves:deep5Layouts.map((a,i)=>{
  const enemies=a.mob.map(([x,y],j)=>c8Mob('mob-'+j,i+j,x,y,120000+i*35000,{...c8MobShape(i+j),tint:c8MobTint(i+j+1),r:42}));
  const bossAttacks=[
   [c7Attack('homing',{count:8,mult:.16,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:2,mult:.16,countdown:2,interval:3}),c7Attack('explosion',{radius:150,mult:.2,countdown:3,interval:3})],
   [c7Attack('wayLaser',{count:12,mult:.15,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('meteor',{count:5,mult:.18,countdown:3,interval:3})],
   [c7Attack('pierce',{count:8,mult:.17,countdown:1,interval:2}),c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:2,interval:3}),c7Attack('plusLaser',{hits:3,mult:.2,countdown:3,interval:3})]
  ];
  if(a.mid)enemies.push(c7Mid('mid',...a.mid,1100000,[-Math.PI/2],bossAttacks[0],{shape:'polygon',sides:4,r:76}));
  if(a.boss)enemies.push(c7Boss('第5層の守護者',...a.boss,i===3?1500000:2000000,'#b0703a',bossAttacks[i-2],{shape:'polygon',sides:6,r:94,weakAngles:[i===3?-Math.PI/2:Math.PI/2],weakPoint:{angle:i===3?-Math.PI/2:Math.PI/2,radius:15}}));
  const [bx,by,bw,bh]=a.bar;
  return {name:i<3?'道中'+(i+1):'ボス'+(i-2),step:'DEPTH 5 / '+(i+1),...(a.boss?{bossPhase:i-2}:{}),enemies,
   gimmicks:{slowWalls:['left','right','top','bottom'].map(c6Slow),barriers:[{x:bx,y:by,w:bw,h:bh,n:1}],powerSwitches:[{x:a.sw[0],y:a.sw[1],r:24,initial:1}]}};
 })};
STAGES.push(stageDeep5);STAGE_BY_ID[stageDeep5.id]=stageDeep5;

// ===========================================================================
// ディープステージ 第6層〜第10層（旧 stage-deep2.js。v17で統合）
// ===========================================================================
// ディープステージ 第6層〜第10層。配置はこちらで設計（ギミックはユーザー指定）。第9層の青い敵50,000,000は撤退前提のため据え置き。
// HP の基準（v20）：各層の倍率（直殴り倍率・防御ダウン・フォトン・剣パネル・弱点倍率など）で実際に出せる1ターンの火力を見積もり、
// ボス1≒2.5ターン・ボス2≒3〜4ターン・雑魚≒0.3ターン分になるよう、深い層ほど少しずつ重くしている（第3・4・7層のユーザー調整値と同じ水準）。
// ボスの攻撃は層ごとのギミックに合わせて deep6Attacks〜deep10Attacks で個別に設定（[ボス1, ボス2]）。
// 座標は盤面（620×740）の値。味方の初期位置（y≒570〜640）と重ならないよう、敵・パネルは y≒530 より上に置く。
const DEEP_SQUARE={shape:'square',sides:4};
const deepArea=(i,floor,extra)=>({name:i<3?'道中'+(i+1):'ボス'+(i-2),step:'DEPTH '+floor+' / '+(i+1),...(i>=3?{bossPhase:i-2}:{}),...extra});
const pushDeep=(stage)=>{STAGES.push(stage);STAGE_BY_ID[stage.id]=stage;};

// ---- 第6層：ウィンド・防御ダウン（5）・防御アップ（5） ----
// 黄色敵を倒すと他の敵の防御ダウン5倍、濃い紫敵を倒すと他の敵の防御アップ5倍。蘇生役は黄・紫を毎ターン蘇生し、他の雑魚を全滅させると撤退する。
// 黄・紫・ボスは四角。ボス2のボスは移動する。
// 黄色は1ショットで倒せる低HP。濃い紫を倒すと防御アップが発動するため、倒す順番が重要。
// ドクロ（黄・紫）自身は防御変化を受けない（targets:'nonSkull'）。ドクロは蘇生後に倒しても毎回発動し、後から倒した方の効果で上書きする（ダウン5⇔アップ5へ直接切り替わる）。撤退時は発動しない。
const deep6Attacks=[
 [c7Attack('homing',{count:6,mult:.17,countdown:1,interval:2}),c7Attack('vibration',{radius:170,push:70,mult:.2,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.18,countdown:3,interval:3})],
 [c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:3,interval:3})]
];
const deep6Layouts=[
 {mob:[[150,170],[470,170],[310,330]],yellow:[[120,440]],purple:[[500,440]],summoner:[310,510],wind:[310,190,'pull']},
 {mob:[[310,110],[140,300],[480,300]],yellow:[[310,450]],purple:[[110,120],[510,120]],summoner:[310,515],wind:[310,300,'push']},
 {mob:[[160,130],[460,130],[310,460]],yellow:[[90,330],[530,330]],purple:[[310,260]],summoner:[310,70],wind:[310,380,'pull']},
 {mob:[[110,120],[510,120]],yellow:[[120,450]],purple:[[500,450],[310,480]],summoner:[310,70],boss:[310,250],wind:[310,110,'push']},
 {mob:[[110,480],[510,480]],yellow:[[90,110]],purple:[[530,110]],summoner:[310,70],boss:[310,250],move:[[150,380],[470,380]],wind:[310,470,'pull']} // v22：ボスの攻撃表示が蘇生役（召）に重なって見えなかったため、ボスの初期位置を下げた
];
pushDeep({id:'6',category:'deep',floor:6,name:'第6層',directMultiplier:3,
 gimmickOrder:['ウィンド','防御アップ（5倍）','防御ダウン（5倍）','直殴り倍率アップ（3倍）'],
 waves:deep6Layouts.map((a,i)=>{
  const mobKeys=a.mob.map((_,j)=>'mob-'+j),yellowKeys=a.yellow.map((_,j)=>'yellow-'+j),purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  const summonKeys=['summoner',...yellowKeys,...purpleKeys];
  const enemies=a.mob.map(([x,y],j)=>c8Mob(mobKeys[j],i+j,x,y,140000+i*12000,{...DEEP_SQUARE,tint:c8MobTint(i+j),r:40}));
  enemies.push(...a.yellow.map(([x,y],j)=>c8Mob(yellowKeys[j],j,x,y,6000,{...DEEP_SQUARE,r:33,tint:'#e3c23a',retreatWhenAlone:true,skullEffects:[{type:'defenseDown',targets:'nonSkull',multiplier:5,notOnRetreat:true}]})));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob(purpleKeys[j],j+1,x,y,6000,{...DEEP_SQUARE,r:33,tint:'#5a2d7a',retreatWhenAlone:true,skullEffects:[{type:'defenseUp',targets:'nonSkull',multiplier:5,notOnRetreat:true}]})));
  enemies.push(c8Mob('summoner',0,...a.summoner,1e12,{...DEEP_SQUARE,r:18,tint:'#c7ae31',summoner:true,retreatWhenAlone:true,
   attacks:[{kind:'revive',targets:[...yellowKeys,...purpleKeys],countdown:1,interval:1}]}));
  if(a.boss)enemies.push(c7Boss('第6層の守護者',...a.boss,i===3?1800000:2400000,'#a06a2c',[...deep6Attacks[i-3],...(a.move?[{kind:'move',path:a.move.map(([x,y])=>({x,y})),countdown:2,interval:2}]:[])],{...DEEP_SQUARE,r:90,weakAngles:[C7H],weakPoint:{angle:C7H,radius:15}}));
  return deepArea(i,6,{enemies,crossSkulls:[{id:'deep6SummonerRetreat',members:mobKeys,effects:[{type:'retreat',targets:summonKeys}]}],
   gimmicks:{winds:[windDevice(a.wind[0],a.wind[1],a.wind[2],260,120)]}});
 })});

// ---- 第7層：ブロック（大きめ・複数）・減速床（各エリア4〜7個、sf）・雑魚は全員蘇生敵 ----
// ボス戦では蘇生敵を全滅させるとクロスドクロでボスに弱点付与。ボスは8角形。HP（雑魚5,000・ボス190,000／260,000）はユーザー調整値。
// 攻撃はブロックで跳ね返る反射系と、減速床で止まった所を狙う毒・落下系。
const deep7Attacks=[
 [c7Attack('reflectCross',{bounces:2,mult:.17,countdown:1,interval:2}),c7Attack('homing',{count:6,mult:.16,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.18,countdown:3,interval:3})],
 [c7Attack('wayLaser',{count:12,mult:.15,countdown:1,interval:2}),c7Attack('poisonSpread',{mult:.12,countdown:2,interval:3}),c7Attack('crossLaser',{bounces:2,mult:.18,countdown:3,interval:3})]
];
const deep7Layouts=[
 {sf:[[310,200],[90,340],[530,340],[310,470]],blocks:[[60,250,180,40],[380,250,180,40]],mob:[[150,150],[470,150],[310,330],[150,430],[470,430]]},
 {sf:[[150,140],[470,140],[210,300],[410,300],[100,480]],blocks:[[200,180,220,40],[60,380,160,40],[400,380,160,40]],mob:[[310,100],[110,270],[510,270],[310,300],[310,470]]},
 {sf:[[240,110],[380,110],[80,330],[540,330],[235,260],[385,260]],blocks:[[150,80,40,220],[430,80,40,220],[230,400,160,40]],mob:[[80,150],[540,150],[310,180],[310,340],[110,470],[510,470]]},
 {sf:[[180,240],[440,240],[310,330],[90,200],[530,200],[230,510],[390,510]],blocks:[[40,320,200,40],[380,320,200,40]],mob:[[100,100],[520,100],[150,450],[470,450],[310,440]],boss:[310,170],weak:C7H},
 {sf:[[170,250],[450,250],[310,545],[90,510],[530,510]],blocks:[[60,150,40,200],[520,150,40,200],[200,450,220,36]],mob:[[310,90],[150,110],[470,110],[140,400],[460,400]],boss:[310,280],weak:-C7H}
];
pushDeep({id:'7',category:'deep',floor:7,name:'第7層',
 waves:deep7Layouts.map((a,i)=>{
  const keys=a.mob.map((_,j)=>'revive-'+j);
  const enemies=a.mob.map(([x,y],j)=>c8Mob(keys[j],i+j,x,y,6000,{...c8MobShape(i+j),tint:'#b28adc',r:40,
   attacks:[{kind:'revive',targets:'others',limit:1,countdown:2,interval:2},c7Attack(j%2?'homing':'spread',j%2?{count:3,mult:.15,countdown:1,interval:3}:{ways:8,volleys:1,mult:.13,countdown:1,interval:3})]}));
  if(a.boss)enemies.push(c7Boss('第7層の守護者',...a.boss,i===3?190000:260000,'#7d4fa8',deep7Attacks[i-3],{shape:'polygon',sides:8,r:92,weakEnabled:false}));
  return deepArea(i,7,{enemies,gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),slowFloors:a.sf.map(([x,y])=>({x,y,r:30}))},
   ...(a.boss?{crossSkulls:[{id:'reviveSeal',members:keys,effects:[{type:'grantWeak',targets:['boss'],angle:a.weak,radius:16}]}]}:{})});
 })});

// ---- 第8層：地雷・撃種加速パネル・フォトン倍率アップ（5） ----
// 水色の敵を全滅させるとクロスドクロで黄色敵を召喚。黄色敵は毎ターンフォトンをばら撒き、2ターン後（または他の敵がいなくなると）撤退する。
// フォトンは1エリア10個前後しか出ないため、HPはフォトン5倍を数発ずつ当てる前提で低め。ボスは地雷を撒き、撃種加速パネルを避けた動きを咎める。
const deep8Attacks=[
 [c7Attack('mines',{count:3,mult:0,countdown:1,interval:2}),c7Attack('homing',{count:6,mult:.18,countdown:2,interval:3}),c7Attack('plusLaser',{hits:2,mult:.18,countdown:3,interval:3})],
 [c7Attack('mines',{count:4,mult:0,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('pierce',{count:6,mult:.18,countdown:3,interval:3})]
];
const deep8Layouts=[
 {mob:[[150,150],[470,150],[310,300]],trig:[[120,420],[500,420]],yellow:[310,430],mines:[[310,180],[200,330],[420,330]],tb:[[90,280,'red'],[530,280,'blue']]},
 {mob:[[310,110],[130,250],[490,250],[310,420]],trig:[[90,470],[530,470]],yellow:[310,250],mines:[[220,150],[400,150],[220,360],[400,360]],tb:[[200,470,'red'],[420,470,'blue'],[310,190,'blue']]},
 {mob:[[110,130],[510,130],[310,240],[310,440]],trig:[[150,330],[470,330]],yellow:[310,340],mines:[[200,200],[420,200],[200,480],[420,480]],tb:[[90,430,'red'],[530,430,'blue'],[310,120,'red']]},
 {mob:[[100,110],[520,110]],trig:[[100,430],[520,430]],yellow:[310,420],boss:[310,200],mines:[[200,340],[420,340],[310,500]],tb:[[90,280,'blue'],[530,280,'red']]},
 {mob:[[200,480],[420,480]],trig:[[90,100],[530,100]],yellow:[310,110],boss:[310,300],mines:[[150,260],[470,260],[150,400],[470,400]],tb:[[310,470,'red'],[90,330,'blue'],[530,330,'blue'],[190,200,'red']]}
];
pushDeep({id:'8',category:'deep',floor:8,name:'第8層',photonMultiplier:25,
 gimmickOrder:['地雷','撃種加速パネル','エナジーフォトン','フォトン倍率アップ（25倍）'],
 waves:deep8Layouts.map((a,i)=>{
  const keys=a.trig.map((_,j)=>'trigger-'+j);
  const enemies=a.mob.map(([x,y],j)=>c8Mob('mob-'+j,i+j,x,y,20000+i*4000,{...c8MobShape(i+j),tint:c8MobTint(i+j),r:40}));
  enemies.push(...a.trig.map(([x,y],j)=>c8Mob(keys[j],j,x,y,2000,{shape:'circle',r:32,tint:'#4fb7cf',crossSkull:'photonCall',weakEnabled:false})));
  if(a.boss)enemies.push(c7Boss('第8層の守護者',...a.boss,i===3?380000:520000,'#c08a2a',deep8Attacks[i-3],{shape:'polygon',sides:5,r:90,weakAngles:[C7H],weakPoint:{angle:C7H,radius:15}}));
  const reserves=[{key:'feeder',x:a.yellow[0],y:a.yellow[1],r:28,hp:250000000,...DEEP_SQUARE,tint:'#e3c23a',retreatWhenAlone:true,
   attacks:[{kind:'photons',count:4,countdown:1,interval:1},{kind:'effect',effects:[{type:'retreat',targets:['feeder']}],countdown:99,interval:9}],onSpawnEffects:[{type:'photons',count:4}]}];
  return deepArea(i,8,{enemies,reserves,crossSkulls:[{id:'photonCall',members:keys,effects:[{type:'summon',keys:['feeder']}]}],
   gimmicks:{mines:a.mines.map(([x,y])=>({x,y,damage:1000})),typeBoosts:a.tb.map(([x,y,color])=>({x,y,r:26,color}))}});
 })});

// ---- 第9層：フレアピラー・弱点倍率アップ（6） ----
// 各エリアに高HPの青い敵（五角形）が1体。毎ターン1〜3本のピラーを出し、1ターン後に起動（範囲大きめ）。他の敵が全滅すると撤退。
// 雑魚とボスは四角。雑魚はいずれかの方向に弱点。HPは弱点6倍だけが倍率源（友情も弱点に当たる）という前提。
// ボスはピラーで動きを縛られた所へ貫通・範囲攻撃を重ねる。
const deep9Attacks=[
 [c7Attack('pierce',{count:6,mult:.19,countdown:1,interval:2}),c7Attack('meteor',{count:5,mult:.19,countdown:2,interval:3}),c7Attack('explosion',{radius:150,mult:.2,countdown:3,interval:3})],
 [c7Attack('wayLaser',{count:12,mult:.16,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:3,mult:.18,countdown:2,interval:3}),c7Attack('crossLaser',{bounces:2,mult:.2,countdown:3,interval:3})]
];
const deep9Layouts=[
 {blue:[310,130],mob:[[130,260,0],[490,260,C7P],[200,450,-C7H],[420,450,-C7H]]},
 {blue:[100,110],mob:[[310,150,C7H],[500,200,C7P],[200,330,0],[420,420,-C7H],[110,450,0]]},
 {blue:[520,450],mob:[[110,120,0],[310,120,C7H],[510,120,C7P],[200,300,C7H],[380,330,-C7H],[110,460,0]]},
 {blue:[520,110],mob:[[100,110,0],[110,460,-C7H],[470,470,-C7H]],boss:[300,270,C7H]},
 {blue:[100,450],mob:[[100,110,0],[530,330,C7P],[330,460,-C7H]],boss:[330,200,C7P]}
];
pushDeep({id:'9',category:'deep',floor:9,name:'第9層',weakMultiplier:6,
 waves:deep9Layouts.map((a,i)=>{
  const enemies=a.mob.map(([x,y,angle],j)=>c8Mob('mob-'+j,i+j,x,y,50000+i*6000,{...DEEP_SQUARE,tint:c8MobTint(i+j),r:40,weakEnabled:true,weakPoint:{angle,radius:15}}));
  enemies.push(c8Mob('pillar',0,...a.blue,50000000,{shape:'polygon',sides:5,r:50,tint:'#3d6fd0',weakEnabled:false,retreatWhenAlone:true,
   attacks:[{kind:'flarePillar',minCount:1,maxCount:3,radius:125,pillarCount:1,flareDamage:2500,countdown:1,interval:1}]}));
  if(a.boss)enemies.push(c7Boss('第9層の守護者',a.boss[0],a.boss[1],i===3?220000:400000,'#b0453a',deep9Attacks[i-3],{...DEEP_SQUARE,r:90,weakAngles:[a.boss[2]],weakPoint:{angle:a.boss[2],radius:15}}));
  return deepArea(i,9,{enemies});
 })});

// ---- 第10層：ダメージライン・貫通制限・反撃モード・剣パネル・ボス弱点（交互） ----
// 青い敵（4〜6体）は倒せず、他の敵が全滅すると撤退。青い敵の下には剣パネルが重なっている。
// 貫通制限を全滅させるとクロスドクロで黄色敵を召喚。黄色敵は反撃モードで、攻撃されると青い敵がそのターン透明になる（剣パネルを踏める）。通常雑魚を倒すと黄色敵は撤退する。
// ボス1は左右、ボス2は上下に弱点がターンごとに交互に出現する。HPは直殴り3倍＋剣パネル3枚前後（×4）を前提に設定。ボス戦の黄色敵は剣を使い続けられるよう道中より硬い。
// 最終層のボス2はランページ（全方位レーザー）を使う。
const deep10Attacks=[
 [c7Attack('reflectLaser',{bounces:2,mult:.19,countdown:1,interval:2}),c7Attack('homing',{count:8,mult:.17,countdown:2,interval:3}),c7Attack('crossLaser',{bounces:2,mult:.2,countdown:3,interval:3})],
 [c7Attack('pierce',{count:8,mult:.19,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:110,mult:.2,countdown:2,interval:3}),c7Attack('rampage',{count:12,gap:.07,mult:.18,countdown:3,interval:3})]
];
const deep10Layouts=[
 {blue:[[110,150],[510,150],[110,420],[510,420]],seal:[[310,110],[310,460]],mob:[[310,300]],yellow:[310,200],lines:[[180,220,180,360],[440,220,440,360],[150,390,470,390]]},
 {blue:[[90,110],[530,110],[90,330],[530,330],[310,480]],seal:[[200,200],[420,200]],mob:[[310,330]],yellow:[310,120],lines:[[200,420,420,420],[140,260,480,260]]},
 {blue:[[100,100],[310,100],[520,100],[100,470],[310,470],[520,470]],seal:[[160,290],[460,290]],mob:[[310,290]],yellow:[310,200],lines:[[60,200,220,200],[400,200,560,200],[220,380,400,380]]},
 {blue:[[90,100],[530,100],[90,470],[530,470]],seal:[[230,470],[390,470]],mob:[],yellow:[310,100],boss:[310,250],lines:[[150,380,470,380],[150,540,470,540]]},
 {blue:[[90,110],[530,110],[90,300],[530,300],[90,480],[530,480]],seal:[[310,110],[310,480]],mob:[],yellow:[310,640],boss:[310,300],lines:[[180,180,440,180],[180,220,440,430]]}
];
pushDeep({id:'10',category:'deep',floor:10,name:'第10層',directMultiplier:10,
 gimmickOrder:['ダメージライン','貫通制限','反撃モード','剣パネル','ボス弱点','直殴り倍率アップ（10倍）'],
 waves:deep10Layouts.map((a,i)=>{
  const blueKeys=a.blue.map((_,j)=>'blue-'+j),sealKeys=a.seal.map((_,j)=>'seal-'+j);
  const enemies=a.blue.map(([x,y],j)=>c8Mob(blueKeys[j],j,x,y,1e12,{...DEEP_SQUARE,r:40,tint:'#3d6fd0',cannotBeDefeated:true,retreatWhenAlone:true,
   attacks:[c7Attack(j%2?'homing':'spread',j%2?{count:2,mult:.13,countdown:2,interval:3}:{ways:6,volleys:1,mult:.12,countdown:2,interval:3})]}));
  enemies.push(...a.seal.map(([x,y],j)=>c8Mob(sealKeys[j],j,x,y,15000,{shape:'circle',r:34,restriction:'pierce',crossSkull:'yellowCall',tint:'#8e9aab',weakEnabled:false,
   attacks:[c7Attack('homing',{count:3,mult:.15,countdown:1,interval:3})]})));
  enemies.push(...a.mob.map(([x,y],j)=>c8Mob('mob-'+j,i+j,x,y,100000+i*8000,{...DEEP_SQUARE,r:40,tint:c8MobTint(i+j),skullEffects:[{type:'retreat',targets:['mirror']}]})));
  if(a.boss){const weakAngles=i===3?[0,Math.PI]:[-Math.PI/2,Math.PI/2];
   enemies.push(c7Boss('第10層の守護者',...a.boss,i===3?450000:600000,'#c0503a',deep10Attacks[i-3],{...DEEP_SQUARE,r:90,weakAngles,weakPoint:{angle:weakAngles[0],radius:15}}));}
  const reserves=[{key:'mirror',x:a.yellow[0],y:a.yellow[1],r:32,hp:i>=3?250000000:150000000,...DEEP_SQUARE,tint:'#e3c23a',retreatWhenAlone:true,counterEffects:[{type:'transparent',targets:blueKeys}],
   attacks:[c7Attack('spread',{ways:8,volleys:1,mult:.12,countdown:1,interval:2})]}];
  return deepArea(i,10,{enemies,reserves,crossSkulls:[{id:'yellowCall',members:sealKeys,effects:[{type:'summon',keys:['mirror']}]}],
   gimmicks:{damageLines:a.lines.map(([x1,y1,x2,y2])=>({...damageLine(x1,y1,x2,y2),damage:900})),swords:c7Swords(a.blue)}});
 })});

// ---- 第11層：重力バリア・ブロック（赤表示）・弱点移動・HP共有・弱点倍率アップ（12）・直殴り倍率アップ（10） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面フィールド 28〜592 × 28〜712 へ換算した値）。敵・中ボス・ボスはすべて四角。
// 弱点は route の順に敵から敵へ移り、弱点に直接当てると次へ移る（倒れている敵は飛ばす）。順番の点線・番号は画面に出さない（weakRoutes の hidden）。
// 灰色のブロックの上にも敵が乗っている（アンチブロックか友情で攻撃する）。ボス1の緑はHP共有敵：倒せない高HPで、受けたダメージをボスにも与える。
// 道中3の中ボスとボス2のボスは4ターンごとに倒れた雑魚を蘇生する。
// HP：直殴り10倍＋弱点12倍（弱点は1か所ずつ）で出せる1ターンの火力から、第6〜10層と同じ目安（雑魚≒0.3ターン・ボス1≒2.5ターン・ボス2≒3〜4ターン）。
// mob／share=[x,y]（share の3つ目が1なら重力バリアあり）、route=[キー,弱点の向き R/D/U/L]、blocks=[x,y,幅,高さ]。
const DEEP11_GRAVITY=104,DEEP11_BIG_GRAVITY=195;
const deep11Revive={kind:'revive',targets:'others',limit:99,countdown:4,interval:4};
const deep11Attacks=[
 [c7Attack('reflectCross',{bounces:2,mult:.18,countdown:1,interval:2}),c7Attack('homing',{count:8,mult:.17,countdown:2,interval:3}),c7Attack('meteor',{count:5,mult:.19,countdown:3,interval:3})],
 [c7Attack('pierce',{count:8,mult:.19,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:110,mult:.2,countdown:2,interval:3}),c7Attack('wayLaser',{count:12,mult:.16,countdown:3,interval:3}),{...deep11Revive}]
];
const deep11Layouts=[
 {mob:[[140,423],[234,393],[331,361],[435,331],[316,148],[201,148],[84,148]],route:[['mob-0','D'],['mob-1','D'],['mob-2','D'],['mob-3','D'],['mob-4','D'],['mob-5','D'],['mob-6','D']],
  blocks:[[28,28,471,204],[189,299,403,207]]},
 {mob:[[93,506],[525,384],[93,236],[531,101]],route:[['mob-0','R'],['mob-1','L'],['mob-2','R'],['mob-3','L']],blocks:[[28,28,172,374],[418,338,174,374]]},
 {mob:[[80,441],[551,274]],mid:[297,362],route:[['mob-0','D'],['mid','U'],['mob-1','U'],['mid','D']],blocks:[[110,28,482,139],[166,167,254,406],[29,573,481,139]]},
 {mob:[],share:[[547,112],[547,217,1],[547,320],[547,424,1],[547,529],[547,633,1]],boss:[117,382],
  route:[['share-0','L'],['share-1','L'],['share-2','L'],['share-3','L'],['share-4','L'],['share-5','L']],blocks:[[269,264,145,221],[414,28,178,684]]},
 {mob:[[305,561],[306,186]],boss:[301,374],route:[['mob-0','R'],['boss','R'],['mob-1','L'],['boss','L']],blocks:[[28,190,564,141],[28,413,564,140]]}
];
pushDeep({id:'11',category:'deep',floor:11,name:'第11層',directMultiplier:10,weakMultiplier:12,
 gimmickOrder:['重力バリア','ブロック','弱点移動','HP共有','弱点倍率アップ（12倍）','直殴り倍率アップ（10倍）'],
 waves:deep11Layouts.map((a,i)=>{
  const enemies=a.mob.map(([x,y],j)=>c8Mob('mob-'+j,i+j,x,y,110000+i*15000,{...DEEP_SQUARE,r:42,tint:'#e8787c',gravity:DEEP11_GRAVITY,weakEnabled:false}));
  enemies.push(...(a.share||[]).map(([x,y,g],j)=>c8Mob('share-'+j,j,x,y,3000000000,{...DEEP_SQUARE,r:42,tint:'#58893a',weakEnabled:false,attacks:[],
   hpShare:['boss'],retreatWhenShareDead:true,retreatWhenAlone:true,...(g?{gravity:DEEP11_GRAVITY}:{})})));
  const big={...DEEP_SQUARE,r:84,gravity:DEEP11_BIG_GRAVITY,weakEnabled:false,weakPoint:null,routeWeak:a.route.some(([key])=>key==='mid'||key==='boss')};
  if(a.mid)enemies.push(c7Mid('mid',...a.mid,700000,[],[c7Attack('homing',{count:6,mult:.17,countdown:1,interval:2}),c7Attack('meteor',{count:4,mult:.18,countdown:2,interval:3}),{...deep11Revive}],{...big,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第11層の守護者',...a.boss,i===3?1100000:1500000,'#e98ae8',deep11Attacks[i-3],big));
  return deepArea(i,11,{enemies,
   weakRoutes:[{id:'deep11',hidden:true,positions:a.route.map(([target,side])=>({target,angle:c9Ang[side],radius:15}))}],
   gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}});
 })});

// ---- 第12層：ダメージウォール（4面）・ウィンド（毒霧）・キャノンコンテナ（10倍）・弱点倍率アップ（40） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵・ボスはすべて四角。
// 赤＝硬化した雑魚（しきい値10,000、ユーザー指定）。キャノンコンテナの気弾（攻撃力×10）なら硬化を超えるので、キャノンで倒す。赤を全滅させるとクロスドクロで紫の敵と中ボス・ボスに弱点（図の黄色の位置）が付く。
// 青＝毎ターン毒霧（attacks.js の poisonFog。ウィンド扱い）。青は倒せない高HP（5000万）で、他の敵が全滅すると撤退する（ユーザー指定）。中ボス・ボスは2ターンごとに毒霧。ボスはスクランブルレーザーも使う。紫＝蘇生敵：2ターンごとに倒れている他の紫を1体蘇生する。
// HP：弱点40倍は直殴りと友情の両方に乗るため、第9層（弱点6倍）の約5倍を目安にした。赤はキャノン（攻撃力×10）2発前後。
// red／blue=[x,y]、purple=[x,y,弱点の向き R/D/U/L]、cannon=[x,y]、mid.weak／boss.weak=弱点の向き（v22：2か所を1ターンごとに交互に出す）。
// 道中3の中央下は中ボス（ユーザー指定 12/11：弱点は上のみ。赤を全滅させると他の敵と同じく弱点が付く）。HP は仮の値。
// 毒霧は盤面全体が範囲（ENEMY_ATTACKS.poisonFog の radius 900）。
const deep12Fog=interval=>c7Attack('poisonFog',{countdown:interval,interval});
const deep12Attacks=[
 [deep12Fog(2),c7Attack('homing',{count:8,mult:.18,countdown:1,interval:3}),c7Attack('reflectLaser',{bounces:2,mult:.2,countdown:3,interval:3}),c7Attack('scramble',{mult:.18,countdown:3,interval:3})],
 [deep12Fog(2),c7Attack('pierce',{count:8,mult:.19,countdown:1,interval:3}),c7Attack('meteor',{count:5,mult:.2,countdown:3,interval:3}),c7Attack('scramble',{mult:.18,countdown:3,interval:3})]
];
const deep12MidAttacks=[deep12Fog(2),c7Attack('spread',{ways:16,volleys:2,mult:.13,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:2,mult:.18,countdown:2,interval:3}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:3,interval:3})];
const deep12Layouts=[
 {red:[[169,189],[443,189]],blue:[[306,109]],purple:[[72,469,'R'],[548,468,'L']],cannon:[[304,308]]},
 {red:[[419,70],[525,269],[81,469],[183,666]],blue:[[295,371]],purple:[[144,172,'U'],[450,570,'D']],cannon:[[419,176],[183,562]]},
 {red:[[78,503],[539,503]],blue:[],purple:[[194,94,'R'],[407,94,'L'],[72,227,'R'],[548,227,'L']],cannon:[[297,487]],mid:{at:[296,622],weak:['U']}},
 {red:[[491,109],[313,319]],blue:[[548,668]],purple:[],cannon:[[392,211]],boss:{at:[186,546],weak:['L','D']}},
 {red:[[301,467],[72,523],[548,559]],blue:[[302,359]],purple:[[72,181,'D'],[548,183,'D']],cannon:[[301,541]],boss:{at:[301,181],weak:['U','D']}}
];
pushDeep({id:'12',category:'deep',floor:12,name:'第12層',weakMultiplier:40,cannonMultiplier:10,
 gimmickOrder:['ダメージウォール','ウィンド','キャノンコンテナ（10倍）','弱点倍率アップ（40倍）'],
 waves:deep12Layouts.map((a,i)=>{
  const redKeys=a.red.map((_,j)=>'red-'+j),purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  const enemies=a.red.map(([x,y],j)=>c8Mob(redKeys[j],j,x,y,25000,{...DEEP_SQUARE,r:40,tint:'#e8787c',weakEnabled:false,hardenThreshold:10000,
   attacks:[c7Attack(j%2?'homing':'spread',j%2?{count:3,mult:.15,countdown:2,interval:3}:{ways:8,volleys:1,mult:.13,countdown:2,interval:3})]}));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob('blue-'+j,j,x,y,50000000,{...DEEP_SQUARE,r:40,tint:'#2e75b6',weakEnabled:false,retreatWhenAlone:true,attacks:[deep12Fog(1)]})));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob(purpleKeys[j],j,x,y,180000+i*20000,{...DEEP_SQUARE,r:40,tint:'#c39af5',weakEnabled:false,
   attacks:[{kind:'revive',targets:purpleKeys.filter(k=>k!==purpleKeys[j]),limit:1,countdown:2,interval:2},c7Attack('spread',{ways:8,volleys:1,mult:.13,countdown:1,interval:3})]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,3200000,[],deep12MidAttacks,{...DEEP_SQUARE,r:76,tint:'#4472c4',weakEnabled:false,weakPoint:null}));
  if(a.boss)enemies.push(c7Boss('第12層の守護者',...a.boss.at,i===3?2600000:3400000,'#767171',deep12Attacks[i-3],{...DEEP_SQUARE,r:84,weakEnabled:false,weakPoint:null}));
  const effects=a.purple.map(([,,side],j)=>({type:'grantWeak',targets:[purpleKeys[j]],angle:c9Ang[side],radius:15}));
  if(a.mid)effects.push({type:'grantWeak',targets:['mid'],angle:c9Ang[a.mid.weak[0]],angles:a.mid.weak.map(side=>c9Ang[side]),radius:15});
  if(a.boss)effects.push({type:'grantWeak',targets:['boss'],angle:c9Ang[a.boss.weak[0]],angles:a.boss.weak.map(side=>c9Ang[side]),radius:16});
  return deepArea(i,12,{enemies,crossSkulls:[{id:'deep12Weak',members:redKeys,effects}],
   gimmicks:{walls:['left','right','top','bottom'].map(side=>c6Wall(side)),cannonContainers:a.cannon.map(([x,y])=>({x,y,r:33}))}});
 })});

// ---- 第13層：ブロック（赤表示）・フレアピラー・ランチャーパネル・加速パネル・反撃モード・内部弱点・防御ダウン（4）・直殴り倍率アップ（20） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵は8角形、青い敵だけ円。赤・中ボス・ボスは内部弱点。
// ランチャーパネルで発射されたキャラはアンチブロックが効かない（simulation.js の applyBlocks）。ブロックに囲まれた敵を、発射されたキャラのループヒットで削る想定。
// 青＝反撃モード：攻撃されると自身が透明になり、他の敵の防御を4倍ダウン（後から発動した防御変化で上書き）。毎ターン2〜4本のフレアピラー（S-2と同じ大きさ、1本はキャラを狙う）。
//   青は倒せない高HPで、他の敵が全滅すると撤退する（第12層の青と同じ扱い。仕様にないためこちらで決めた）。ボス2のボスは3ターンごとに点線円の位置と行き来する。
// HP：直殴り20倍×防御ダウン4倍（友情にも乗る）＋ブロック内のループヒットで出せる火力から、第6〜12層と同じ目安。
// red=[x,y]、blue=[x,y]、launch／boost=パネル[x,y]、blocks=[x,y,幅,高さ]、boss.move=移動先。
const deep13Attacks=[
 [c7Attack('homing',{count:8,mult:.18,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:110,mult:.2,countdown:2,interval:3}),c7Attack('wayLaser',{count:12,mult:.16,countdown:3,interval:3})],
 [c7Attack('pierce',{count:8,mult:.19,countdown:1,interval:2}),c7Attack('meteor',{count:5,mult:.2,countdown:2,interval:3}),c7Attack('crossLaser',{bounces:2,mult:.2,countdown:3,interval:3})]
];
const deep13Layouts=[
 {red:[[72,150],[546,161]],blue:[[310,441]],launch:[[70,72],[546,72]],boost:[],blocks:[[119,28,61,207],[438,28,61,207],[28,235,564,65]]},
 {red:[[72,86],[226,86],[395,86],[549,86],[90,552],[214,655]],blue:[[230,295]],launch:[[310,85],[497,364],[91,657]],boost:[[149,88],[472,86],[212,541]],
  blocks:[[28,135,564,66],[28,409,260,63],[288,409,60,303]]},
 {red:[[473,119],[75,411],[72,524]],blue:[[361,417]],mid:[158,147],launch:[[249,227],[542,518],[72,621]],boost:[[68,63],[253,63],[63,227]],
  blocks:[[301,28,60,247],[28,275,333,63],[137,396,59,260]]},
 {red:[],blue:[[159,378]],boss:{at:[500,373]},launch:[[498,94],[431,272],[542,497],[498,666]],boost:[[550,267],[441,494]],
  blocks:[[313,162,279,63],[315,225,60,313],[315,538,277,63]]},
 {red:[[151,208],[198,330],[429,396],[491,531]],blue:[[75,100],[545,633]],boss:{at:[471,132],move:[148,596]},launch:[[70,280],[395,202],[230,520],[543,436]],
  boost:[[387,58],[555,60],[554,197],[67,520],[63,677],[216,672]],blocks:[[28,417,244,63],[272,28,79,684],[351,242,241,63]]}
];
const DEEP13_OCTAGON={shape:'polygon',sides:8};
pushDeep({id:'13',category:'deep',floor:13,name:'第13層',directMultiplier:20,
 gimmickOrder:['ブロック','フレアピラー','ランチャーパネル','加速パネル','反撃モード','内部弱点','防御ダウン（4倍）','直殴り倍率アップ（20倍）'],
 waves:deep13Layouts.map((a,i)=>{
  const redKeys=a.red.map((_,j)=>'mob-'+j),blueKeys=a.blue.map((_,j)=>'blue-'+j);
  const others=[...redKeys,...(a.mid?['mid']:[]),...(a.boss?['boss']:[])];
  const internal={weakEnabled:true,internalWeak:true,weakPoint:null};
  const enemies=a.red.map(([x,y],j)=>c8Mob(redKeys[j],i+j,x,y,1000000+i*30000,{...DEEP13_OCTAGON,r:42,tint:'#e8787c',...internal}));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob(blueKeys[j],j,x,y,500000000,{shape:'circle',r:42,tint:'#2e75b6',weakEnabled:false,retreatWhenAlone:true,
   counterEffects:[{type:'transparent'},{type:'defenseDown',targets:others,multiplier:4}],
   attacks:[{kind:'flarePillar',minCount:2,maxCount:4,aimed:1,radius:125,pillarCount:1,flareDamage:1500,countdown:1,interval:1}]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid,5000000,[],[c7Attack('homing',{count:6,mult:.17,countdown:1,interval:2}),c7Attack('meteor',{count:4,mult:.18,countdown:2,interval:3})],{...DEEP13_OCTAGON,r:76,...internal}));
  if(a.boss)enemies.push(c7Boss('第13層の守護者',...a.boss.at,i===3?9000000:13000000,'#7030a0',
   [...deep13Attacks[i-3],...(a.boss.move?[{kind:'move',path:[{x:a.boss.move[0],y:a.boss.move[1]}],countdown:3,interval:3}]:[])],{...DEEP13_OCTAGON,r:84,...internal}));
  return deepArea(i,13,{enemies,gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),launchers:a.launch.map(([x,y])=>({x,y,r:27})),...(a.boost.length?{boosts:c7Boosts(a.boost)}:{})}});
 })});

// ---- 第14層：減速床・パワーアップウォール・フォトンコンテナ・全敵弱点なし・直殴り倍率アップ（10）・フォトン倍率アップ（40） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵はすべて四角。全員が硬化：赤い雑魚はしきい値400,000、灰色の敵とボスは10,000,000。
// パワーアップウォールは触れた枚数で 4／12／36倍（次の直殴り1回）。フォトン（コンテナの数字の数だけ取れる）付きの直殴りは40倍。ボス2のボスは4ターンごとに移動する。
// HP：硬化を超える一撃（直殴り10倍×フォトン40倍×ウォール）の回数で決めた。赤≒ウォール1〜2枚の一撃1回、灰色≒36倍の一撃2回前後、ボス1≒2.5ターン・ボス2≒3〜4ターン分。
// red／gray=[x,y]、cont=[x,y,数字]、floor=減速床[x,y]、walls=[辺,開始,終了]（top/bottom は x、left/right は y の範囲）。
const deep14Attacks=[
 [c7Attack('homing',{count:8,mult:.18,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:2,mult:.18,countdown:2,interval:3}),c7Attack('meteor',{count:5,mult:.2,countdown:3,interval:3})],
 [c7Attack('pierce',{count:8,mult:.19,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:110,mult:.2,countdown:2,interval:3}),c7Attack('wayLaser',{count:12,mult:.16,countdown:3,interval:3})]
];
const deep14Layouts=[
 {red:[[144,312],[474,318]],gray:[[309,351]],cont:[[308,436,1]],floor:[[97,425],[186,489],[306,535],[425,486],[528,435]],walls:[['top',28,592],['left',28,712],['right',28,712]]},
 {red:[[310,232]],gray:[[72,365],[546,370]],cont:[[310,61,1]],floor:[[137,166],[494,166],[181,365],[310,362],[428,361],[310,590]],walls:[['top',28,256],['top',364,592],['bottom',28,592]]},
 {red:[[310,365],[454,588]],gray:[[548,101],[72,206]],cont:[[557,226,1],[63,508,1]],floor:[[216,115],[408,193],[150,386],[485,353],[369,508],[203,623]],walls:[['top',28,348],['right',365,712],['bottom',28,592]]},
 {red:[[458,170],[274,447]],gray:[[469,580]],boss:{at:[162,574]},cont:[[64,422,1],[315,678,1]],floor:[[132,97],[521,100],[204,251],[369,261],[485,405],[166,436],[324,567],[496,671]],
  walls:[['left',28,390],['top',223,592],['right',28,712]]},
 {red:[[381,375],[514,375]],gray:[],boss:{at:[119,371],move:[481,623]},cont:[[263,375,2]],floor:[[198,117],[393,117],[110,231],[302,231],[497,231],[484,480],[347,530],[212,576],[100,617]],
  walls:[['left',28,269],['left',473,712],['right',28,712]]}
];
pushDeep({id:'14',category:'deep',floor:14,name:'第14層',noWeakPoints:true,directMultiplier:10,photonMultiplier:40,powerUpWallMultipliers:[4,12,36],
 gimmickOrder:['減速床','パワーアップウォール','フォトンコンテナ','全敵弱点なし','直殴り倍率アップ（10倍）','フォトン倍率アップ（40倍）'],
 waves:deep14Layouts.map((a,i)=>{
  const enemies=a.red.map(([x,y],j)=>c8Mob('mob-'+j,i+j,x,y,300000,{...DEEP_SQUARE,r:42,tint:'#e8787c',weakEnabled:false,hardenThreshold:200000}));
  enemies.push(...a.gray.map(([x,y],j)=>c8Mob('gray-'+j,j,x,y,10000000,{...DEEP_SQUARE,r:42,tint:'#7f7f7f',weakEnabled:false,hardenThreshold:9000000})));
  if(a.boss)enemies.push(c7Boss('第14層の守護者',...a.boss.at,i===3?50000000:85000000,'#ed7d31',
   [...deep14Attacks[i-3],...(a.boss.move?[{kind:'move',path:[{x:a.boss.move[0],y:a.boss.move[1]}],countdown:4,interval:4}]:[])],{...DEEP_SQUARE,r:80,weakEnabled:false,hardenThreshold:10000000}));
  return deepArea(i,14,{enemies,gimmicks:{slowFloors:a.floor.map(([x,y])=>({x,y,r:32})),containers:a.cont.map(([x,y,n])=>({x,y,r:33,n})),
   powerUpWalls:a.walls.map(([side,start,end])=>({side,start,end}))}});
 })});

// ---- 第15層：ワープ・ダメージライン・味方に触れると攻撃力アップ（50）・直殴り倍率アップ（30）・弱点倍率アップ（12） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵・中ボス・ボスはすべて四角。図の小さな色付きの円はワープ（同じ色どうしがつながる：紫・青・紺の順）。
// 雑魚は図の黄色の位置に最初から弱点を持つ。道中2とボス戦は雑魚を全滅させるとクロスドクロで中ボス・ボスに弱点が付く（ボス1は2か所をターンごとに交互）。
// HP：直殴り30倍×味方タッチ50倍×弱点12倍。味方に触れてから弱点に当てると1発で雑魚を倒せる強さを基準に、ボス1≒2.5ターン・ボス2≒3〜4ターン分（仮の値）。
// mob=[x,y,弱点の向き R/D/U/L]、block=[x,y,幅,高さ]、lines=[x1,y1,x2,y2]、warps=[[入口],[出口]]、mid／boss.weak=付与される弱点の向き。
const deep15MobAttack=n=>[
 ()=>c7Attack('spread',{ways:12,volleys:2,mult:.14,countdown:1,interval:2}),
 ()=>c7Attack('homing',{count:5,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:2,interval:3}),
 ()=>c7Attack('explosion',{radius:130,maxHits:3,mult:.2,countdown:1,interval:3}),
 ()=>c7Attack('wayLaser',{count:8,mult:.13,countdown:3,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.18,countdown:2,interval:3})
][n%6]();
const deep15Attacks={
 mid:()=>[c7Attack('homing',{count:10,mult:.17,countdown:1,interval:2}),c7Attack('wayLaser',{count:16,mult:.14,countdown:2,interval:3}),c7Attack('poisonSpread',{ways:20,volleys:2,mult:.11,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('reflectCross',{bounces:2,mult:.18,countdown:1,interval:2}),c7Attack('homing',{count:12,mult:.17,countdown:2,interval:3}),c7Attack('meteor',{count:6,mult:.19,countdown:3,interval:3}),c7Attack('spread',{ways:20,volleys:3,mult:.12,countdown:4,interval:4})],
  ()=>[c7Attack('pierce',{count:10,mult:.19,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('wayLaser',{count:16,mult:.15,countdown:3,interval:3}),c7Attack('explosion',{radius:170,maxHits:4,mult:.21,countdown:4,interval:4})]
 ]
};
const deep15Layouts=[
 {mob:[[72,248,'R'],[314,248,'L'],[310,429,'R'],[549,429,'L']],blocks:[[276,303,76,72]],lines:[[28,142,592,142],[28,512,592,512]],
  warps:[[[68,356],[387,322]],[[156,324],[463,367]],[[238,364],[553,329]]]},
 {mob:[[308,107,'D'],[308,429,'U'],[180,472,'R'],[431,472,'L']],mid:{at:[308,571],weak:['D']},blocks:[],lines:[[28,258,592,258]],
  warps:[[[192,338],[532,629]],[[504,125],[112,613]],[[124,110],[430,334]]]},
 {mob:[[72,363,'U'],[166,363,'D'],[259,363,'U'],[356,363,'D'],[452,363,'U'],[549,363,'D']],blocks:[[28,28,74,69],[520,642,72,70]],lines:[[120,28,120,675],[500,28,500,675]],
  warps:[[[399,73],[222,688]],[[67,259],[556,486]],[[267,204],[352,540]]]},
 {mob:[[72,553,'R'],[549,553,'L'],[151,673,'R'],[476,673,'L']],boss:{at:[435,172],weak:['U','R']},blocks:[],lines:[[28,53,592,53],[28,421,592,421]],
  warps:[[[490,352],[208,585]],[[132,124],[310,507]],[[287,276],[420,593]]]},
 {mob:[[188,148,'R'],[403,148,'L'],[492,148,'D'],[312,410,'D'],[493,410,'U'],[312,672,'U']],boss:{at:[177,456],weak:['L']},blocks:[[363,370,76,72]],lines:[[176,28,176,668],[446,28,446,668]],
  warps:[[[301,154],[533,656]],[[493,265],[102,646]],[[93,267],[317,548]]]}
];
pushDeep({id:'15',category:'deep',floor:15,name:'第15層',directMultiplier:30,weakMultiplier:12,allyTouchMultiplier:50,
 gimmickOrder:['ワープ','ダメージライン','味方に触れると攻撃力アップ（50）','直殴り倍率アップ（30倍）','弱点倍率アップ（12倍）'],
 waves:deep15Layouts.map((a,i)=>{
  const mobKeys=a.mob.map((_,j)=>'mob-'+j);
  const enemies=a.mob.map(([x,y,side],j)=>c8Mob(mobKeys[j],i+j,x,y,40000000,{...DEEP_SQUARE,r:42,tint:'#ff7c80',weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:15},
   ...(a.mid||a.boss?{crossSkull:'deep15Weak'}:{}),attacks:[deep15MobAttack(i+j)]}));
  const big={...DEEP_SQUARE,weakEnabled:false,weakPoint:null};
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,180000000,[],deep15Attacks.mid(),{...big,r:76}));
  if(a.boss)enemies.push(c7Boss('第15層の守護者',...a.boss.at,i===3?360000000:570000000,'#548235',deep15Attacks.boss[i-3](),{...big,r:88}));
  const holder=a.mid||a.boss,target=a.mid?'mid':'boss';
  return deepArea(i,15,{enemies,
   ...(holder?{crossSkulls:[{id:'deep15Weak',members:mobKeys,effects:[{type:'grantWeak',targets:[target],angle:c9Ang[holder.weak[0]],angles:holder.weak.map(side=>c9Ang[side]),radius:16}]}]}:{}),
   gimmicks:{warps:c7Warps(...a.warps),damageLines:a.lines.map(([x1,y1,x2,y2])=>({...damageLine(x1,y1,x2,y2),damage:1000})),
    ...(a.blocks.length?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{})}});
 })});

// ---- 第16層：減速壁（4面）・フレアピラー・スピードが下がるにつれて攻撃力アップ・撃種加速パネル・撃種変化パネル・防御ダウン（5）・直殴り倍率アップ（40） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵・中ボス・ボスはすべて四角。
// 新ギミック「スピードが下がるにつれて攻撃力アップ」（slowPower、処理は simulation.js の末尾）：直殴りの瞬間の速度で Lv.1 ×2／Lv.2 ×4／Lv.3 ×10。
// ピンク＝雑魚。全滅させるとクロスドクロで他の敵（青い敵を除く：オレンジの敵・中ボス・ボス）の防御が5倍ダウン。オレンジの敵・中ボス・ボスは図の黄色の位置に弱点（2か所ある時はターンごとに交互）。
// 青＝毎ターン2〜4本のフレアピラー（うち2本はキャラを狙う。大きさは S-2・第13層と同じ標準の半径125）。倒せない高HPで、他の敵が全滅すると撤退（第12・13層の青と同じ扱い。Claude の判断）。
// HP：直殴り40倍×速度の倍率（減速壁で Lv.2〜3 になりやすい）×防御ダウン5倍の火力から、第6〜15層と同じ目安（仮の値）。
// pink／blue／orange=[x,y]、tb=撃種加速パネル[x,y,最初の色]、tp=撃種変化パネル[x,y]、blocks=[x,y,幅,高さ]、weak=弱点の向き。
const deep16MobAttack=n=>[
 ()=>c7Attack('plusLaser',{hits:2,mult:.15,countdown:1,interval:3}),
 ()=>c7Attack('homing',{count:6,mult:.15,countdown:2,interval:2}),
 ()=>c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:2,interval:3}),
 ()=>c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:1,interval:3}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.15,countdown:3,interval:3}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:2,interval:2})
][n%6]();
const deep16Attacks={
 orange:[
  ()=>[c7Attack('crossLaser',{bounces:2,mult:.17,countdown:1,interval:2}),c7Attack('homing',{count:8,mult:.16,countdown:2,interval:3})],
  ()=>[c7Attack('meteor',{count:5,mult:.18,countdown:1,interval:2}),c7Attack('wayLaser',{count:12,mult:.14,countdown:2,interval:3})]
 ],
 mid:()=>[c7Attack('reflectLaser',{bounces:3,mult:.18,countdown:1,interval:2}),c7Attack('meteor',{count:6,mult:.18,countdown:2,interval:3}),c7Attack('spread',{ways:16,volleys:3,mult:.12,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('homing',{count:12,mult:.17,countdown:1,interval:2}),c7Attack('plusLaser',{hits:3,mult:.2,countdown:2,interval:3}),c7Attack('poisonSpread',{ways:20,volleys:2,mult:.11,countdown:3,interval:3}),c7Attack('explosion',{radius:160,maxHits:4,mult:.21,countdown:4,interval:4})],
  ()=>[c7Attack('pierce',{count:10,mult:.19,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:2,mult:.2,countdown:2,interval:3}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:3,interval:3}),c7Attack('wayLaser',{count:16,mult:.15,countdown:4,interval:4})]
 ]
};
const deep16Layouts=[
 {pink:[[214,199],[447,270],[171,415],[391,476]],blue:[[542,103]],orange:[{at:[309,346],weak:['L','R']}],tb:[[304,205,'blue'],[166,343,'red'],[447,343,'blue'],[304,480,'red']],tp:[],blocks:[]},
 {pink:[[85,119],[535,119]],blue:[[318,132]],orange:[{at:[312,360],weak:['D']}],tb:[[174,429,'red'],[451,429,'blue']],tp:[[318,644]],blocks:[[143,28,338,342]]},
 {pink:[[305,96],[401,165],[148,597],[244,667]],blue:[[73,374]],orange:[],mid:{at:[451,370],weak:['R']},tb:[[104,273,'blue'],[559,272,'red'],[104,470,'red'],[559,470,'blue']],tp:[[279,370]],blocks:[]},
 {pink:[[550,67],[198,231],[435,495],[74,673]],blue:[[547,673]],orange:[],boss:{at:[314,363],weak:['L','R']},tb:[[314,143,'blue'],[76,304,'red'],[548,439,'red'],[314,597,'blue']],tp:[],blocks:[]},
 {pink:[[72,134],[549,134],[131,567],[477,567]],blue:[[306,84]],orange:[],boss:{at:[306,569],weak:['D']},tb:[[146,433,'blue'],[467,433,'red']],tp:[[306,277]],blocks:[[220,426,172,52]]}
];
const DEEP16_DEF_DOWN=5;
pushDeep({id:'16',category:'deep',floor:16,name:'第16層',directMultiplier:40,slowPower:[2,4,10],
 gimmickOrder:['減速壁','フレアピラー','スピードが下がるにつれて攻撃力アップ','撃種加速パネル','撃種変化パネル','防御ダウン（5倍）','直殴り倍率アップ（40倍）'],
 waves:deep16Layouts.map((a,i)=>{
  const pinkKeys=a.pink.map((_,j)=>'mob-'+j),orangeKeys=a.orange.map((_,j)=>'orange-'+j);
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:15}});
  const enemies=a.pink.map(([x,y],j)=>c8Mob(pinkKeys[j],i+j,x,y,200000,{...DEEP_SQUARE,r:42,tint:'#ff7c80',weakEnabled:false,crossSkull:'deep16Def',attacks:[deep16MobAttack(i+j)]}));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob('blue-'+j,j,x,y,500000000000,{...DEEP_SQUARE,r:42,tint:'#2e75b6',weakEnabled:false,retreatWhenAlone:true,
   attacks:[{kind:'flarePillar',minCount:2,maxCount:4,aimed:2,radius:125,pillarCount:1,flareDamage:2000,countdown:1,interval:1}]})));
  enemies.push(...a.orange.map((o,j)=>c8Mob(orangeKeys[j],j,...o.at,60000000,{...DEEP_SQUARE,r:76,tint:'#ed7d31',...weakOf(o.weak),attacks:deep16Attacks.orange[i%2]()})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,18000000,a.mid.weak.map(side=>c9Ang[side]),deep16Attacks.mid(),{...DEEP_SQUARE,r:76,...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第16層の守護者',...a.boss.at,i===3?34000000:68000000,'#c00000',deep16Attacks.boss[i-3](),{...DEEP_SQUARE,r:88,...weakOf(a.boss.weak)}));
  const targets=[...orangeKeys,...(a.mid?['mid']:[]),...(a.boss?['boss']:[])];
  return deepArea(i,16,{enemies,crossSkulls:[{id:'deep16Def',members:pinkKeys,effects:[{type:'defenseDown',targets,multiplier:DEEP16_DEF_DOWN}]}],
   gimmicks:{slowWalls:['left','right','top','bottom'].map(c6Slow),typeBoosts:a.tb.map(([x,y,color])=>({x,y,r:27,color})),
    ...(a.tp.length?{typePanels:c7Type(a.tp)}:{}),...(a.blocks.length?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{})}});
 })});

// ---- 第17層：地雷・減速壁（4面）・ビジョンベース（20倍）・反射制限・内部弱点・直殴り倍率アップ（10）・弱点倍率アップ（12） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵（中ボスを含む）は円、ボスは8角形。灰色の台座がビジョンベース（新ギミック。処理は simulation.js の末尾）。
// ビジョンベース：手番キャラが踏むと、他の全てのベースから半透明の分身が同じ向き・同じ速さ・同じ撃種で発射される。分身はギミックを無視し、攻撃は直殴りの20倍（visionMultiplier）。
// 赤＝内部弱点の雑魚。紫＝蘇生敵（内部弱点）：2ターンごとに反射制限以外の倒れた敵を1体蘇生し、毎ターン地雷を4つ撒く。
// 水色＝反射制限（標準の c7Restrict）：3ターンごとに倒れた他の反射制限を全て蘇生する。中ボス・ボスは2ターンごとに地雷を6つ撒く。
// 道中2とボス戦は紫を全滅させるとクロスドクロで中ボス・ボスに弱点（中ボス＝上下、ボス1＝内部弱点、ボス2＝左右。2か所はターンごとに交互）。ボス2のボスは3ターンごとに点線円の位置と行き来する。
// 中ボス・ボスの攻撃パターンは4つ（地雷散布・移動を含む）。HP：直殴り10倍×弱点12倍と分身（×20）の火力から決めた仮の値。
// red／purple／cyan／base=[x,y]、mid／boss.weak=付与される弱点（'in'＝内部弱点）、boss.move=移動先。
const deep17MobAttack=n=>[
 ()=>c7Attack('spread',{ways:12,volleys:2,mult:.13,countdown:1,interval:2}),
 ()=>c7Attack('homing',{count:5,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('explosion',{radius:130,maxHits:3,mult:.19,countdown:1,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:1,interval:3})
][n%7]();
const deep17Mines=(count,interval)=>c7Attack('mines',{count,mult:0,countdown:interval,interval});
const deep17Attacks={
 mid:()=>[deep17Mines(6,2),c7Attack('homing',{count:10,mult:.17,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:2,mult:.19,countdown:2,interval:3}),c7Attack('explosion',{radius:150,maxHits:4,mult:.21,countdown:3,interval:3})],
 boss:[
  ()=>[deep17Mines(6,2),c7Attack('reflectCross',{bounces:3,mult:.18,countdown:1,interval:2}),c7Attack('meteor',{count:6,mult:.19,countdown:3,interval:3}),c7Attack('wayLaser',{count:16,mult:.15,countdown:3,interval:3})],
  (move)=>[deep17Mines(6,2),{kind:'move',path:[{x:move[0],y:move[1]}],countdown:3,interval:3},c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:2}),c7Attack('dropBomb',{count:5,radius:120,mult:.21,countdown:2,interval:3})]
 ]
};
const deep17Layouts=[
 {red:[[196,120],[398,120]],purple:[[303,270]],cyan:[[183,326],[412,327],[185,496],[410,497]],base:[[116,189],[487,189],[296,453]]},
 {red:[[522,520],[364,634]],purple:[[535,220],[320,378],[80,517]],cyan:[[359,162],[127,354],[387,497]],base:[[469,142],[380,299],[259,462],[145,597]],
  mid:{at:[152,143],weak:['U','D']}},
 {red:[[156,135],[464,283],[78,380],[462,448],[144,605]],purple:[[415,177],[517,177],[413,563],[516,563]],cyan:[[250,239],[368,370],[250,488]],
  base:[[440,77],[539,77],[176,381],[440,663],[539,663]]},
 {red:[[316,97],[119,181],[518,181]],purple:[[205,359],[436,359]],cyan:[[321,402],[527,616],[118,618]],base:[[319,224],[114,480],[513,480]],
  boss:{at:[323,597],weak:['in']}},
 {red:[],purple:[[278,263],[420,335],[205,395],[347,469]],cyan:[[233,114],[125,252],[507,476],[365,629]],base:[[101,101],[530,321],[309,369],[106,416],[511,629]],
  boss:{at:[430,160],weak:['L','R'],move:[163,573]}}
];
pushDeep({id:'17',category:'deep',floor:17,name:'第17層',directMultiplier:10,weakMultiplier:12,visionMultiplier:20,
 gimmickOrder:['地雷','減速壁','反射制限','ビジョンベース（20倍）','内部弱点','直殴り倍率アップ（10倍）','弱点倍率アップ（12倍）'],
 waves:deep17Layouts.map((a,i)=>{
  const redKeys=a.red.map((_,j)=>'red-'+j),purpleKeys=a.purple.map((_,j)=>'purple-'+j),cyanKeys=a.cyan.map((_,j)=>'cyan-'+j);
  const internal={weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:12};
  const enemies=a.red.map(([x,y],j)=>c8Mob(redKeys[j],i+j,x,y,2000000,{shape:'circle',r:42,tint:'#ff7c80',...internal,attacks:[deep17MobAttack(i+j)]}));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob(purpleKeys[j],j,x,y,5000000,{shape:'circle',r:42,tint:'#cc99ff',...internal,
   attacks:[{kind:'revive',targets:'others',limit:1,skipRestricted:true,countdown:2,interval:2},deep17Mines(6,1),deep17MobAttack(i+j+3)]})));
  enemies.push(...a.cyan.map(([x,y],j)=>c7Restrict(cyanKeys[j],'reflect',i+j,x,y,cyanKeys.filter(k=>k!==cyanKeys[j]),100000)));
  const big={weakEnabled:false,weakPoint:null};
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,24000000,[],deep17Attacks.mid(),{r:76,tint:'#4472c4',...big}));
  if(a.boss)enemies.push(c7Boss('第17層の守護者',...a.boss.at,i===3?36000000:57000000,'#33cccc',deep17Attacks.boss[i-3](a.boss.move),{...DEEP13_OCTAGON,r:88,...big}));
  const holder=a.mid||a.boss,target=a.mid?'mid':'boss';
  const grant=holder?(holder.weak[0]==='in'?{type:'grantWeak',targets:[target],internal:true,radius:12}
   :{type:'grantWeak',targets:[target],angle:c9Ang[holder.weak[0]],angles:holder.weak.map(side=>c9Ang[side]),radius:16}):null;
  return deepArea(i,17,{enemies,...(grant?{crossSkulls:[{id:'deep17Weak',members:purpleKeys,effects:[grant]}]}:{}),
   gimmicks:{slowWalls:['left','right','top','bottom'].map(c6Slow),visionBases:a.base.map(([x,y])=>({x,y,r:30}))}});
 })});

// ---- 第18層：重力バリア・ウィンド（毒霧）・スルーウォール・HP共有・ブロック・直殴り倍率アップ（40）・弱点倍率アップ（10） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵・中ボス・ボスはすべて四角。図の薄い青の円は重力バリア、水色の細い帯はスルーウォール。
// 赤＝雑魚（図の黄色の位置に最初から弱点）。緑＝HP共有敵：受けたダメージが中ボス（道中3）／ボス（ボス1）にも入る。倒せるが、中ボス・ボス1が3ターンごとに全て蘇生する。
// 青＝毎ターン毒霧（poisonFog。ウィンド扱い）。高HP（5億）で、他の敵が全て倒されると撤退する（ユーザー指定）。
// ボス2のボスは2か所の弱点（左・下）をターンごとに交互に出す。中ボス・ボスの攻撃パターンは4つ（蘇生を含む）。
// HP：直殴り40倍×弱点10倍の火力から決めた仮の値。
// red／green=[x,y,弱点の向き]、blue=[x,y]、blocks=[x,y,幅,高さ]、through=[辺,開始,終了]（top/bottom は x、left/right は y の範囲）。
const DEEP18_GRAVITY=104,DEEP18_BIG_GRAVITY=190;
const deep18Fog=interval=>c7Attack('poisonFog',{countdown:interval,interval});
const deep18MobAttack=n=>[
 ()=>c7Attack('crossLaser',{bounces:2,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:1,interval:3}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.15,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:3,interval:3})
][n%6]();
const deep18Revive=keys=>({kind:'revive',targets:keys,countdown:3,interval:3});
const deep18Attacks={
 mid:keys=>[deep18Revive(keys),c7Attack('scramble',{mult:.17,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:4,mult:.18,countdown:2,interval:3}),c7Attack('plusLaser',{hits:3,mult:.19,countdown:3,interval:3})],
 boss:[
  keys=>[deep18Revive(keys),c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('spread',{ways:20,volleys:3,mult:.12,countdown:3,interval:3})],
  ()=>[c7Attack('pierce',{count:12,mult:.19,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:3,mult:.2,countdown:2,interval:3}),c7Attack('meteor',{count:6,mult:.19,countdown:3,interval:3}),c7Attack('poisonSpread',{ways:20,volleys:2,mult:.11,countdown:4,interval:4})]
 ]
};
const deep18Layouts=[
 {red:[[549,136,'D'],[549,276,'U']],green:[],blue:[[399,207]],blocks:[[444,106,59,203]],through:[['left',134,282]]},
 {red:[[406,68,'R'],[552,68,'L'],[69,673,'R'],[216,673,'L']],green:[],blue:[[72,544]],blocks:[[386,109,206,45],[28,584,205,46]],through:[['top',86,197],['bottom',425,536]]},
 {red:[],green:[[542,278,'D'],[542,417,'U'],[234,667,'R'],[381,667,'L']],blue:[[549,672]],mid:{at:[110,147]},blocks:[[453,247,44,204],[201,589,204,37]],through:[['top',242,353],['left',292,406]]},
 {red:[],green:[[73,111,'D'],[73,250,'U'],[75,492,'D'],[75,632,'U']],blue:[[310,388]],boss:{at:[444,390],weak:['R']},blocks:[[120,80,43,204],[122,461,43,204]],
  through:[['right',125,239],['left',315,429],['right',540,654]]},
 {red:[],green:[],blue:[[166,215],[435,606]],boss:{at:[161,592],weak:['L','D'],gravity:DEEP18_BIG_GRAVITY},blocks:[],through:[['top',110,222],['right',549,663]]}
];
pushDeep({id:'18',category:'deep',floor:18,name:'第18層',directMultiplier:40,weakMultiplier:10,
 gimmickOrder:['重力バリア','ウィンド','ブロック','スルーウォール','HP共有','直殴り倍率アップ（40倍）','弱点倍率アップ（10倍）'],
 waves:deep18Layouts.map((a,i)=>{
  const greenKeys=a.green.map((_,j)=>'green-'+j),target=a.mid?'mid':'boss';
  const weak=side=>({weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:15}});
  const enemies=a.red.map(([x,y,side],j)=>c8Mob('red-'+j,i+j,x,y,2000000,{...DEEP_SQUARE,r:42,tint:'#f48286',gravity:DEEP18_GRAVITY,...weak(side),attacks:[deep18MobAttack(i+j)]}));
  enemies.push(...a.green.map(([x,y,side],j)=>c8Mob(greenKeys[j],j,x,y,3000000,{...DEEP_SQUARE,r:42,tint:'#548235',gravity:DEEP18_GRAVITY,...weak(side),
   hpShare:[target],retreatWhenShareDead:true,attacks:[deep18MobAttack(i+j+2)]})));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob('blue-'+j,j,x,y,5000000000,{...DEEP_SQUARE,r:42,tint:'#2e75b6',weakEnabled:false,retreatWhenAlone:true,attacks:[deep18Fog(1)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,24000000,[],deep18Attacks.mid(greenKeys),{...DEEP_SQUARE,r:76,tint:'#4472c4',weakEnabled:false,weakPoint:null}));
  if(a.boss){const angles=a.boss.weak.map(side=>c9Ang[side]);
   enemies.push(c7Boss('第18層の守護者',...a.boss.at,i===3?36000000:45000000,'#a9d18e',deep18Attacks.boss[i-3](greenKeys),
    {...DEEP_SQUARE,r:84,weakEnabled:true,weakPoint:{angle:angles[0],radius:16,...(angles.length>1?{angles}:{})},...(a.boss.gravity?{gravity:a.boss.gravity}:{})}));}
  return deepArea(i,18,{enemies,gimmicks:{throughWalls:a.through.map(([side,start,end])=>({side,start,end})),...(a.blocks.length?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{})}});
 })});

// ---- 第19層：地雷・フレアピラー・レーザージェネレーター・結界・内部弱点・直殴り倍率アップ（60）・弱点倍率アップ（20） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。蘇生敵・中ボス・ボスは円。翡翠色の枠は結界（すべて1回で破壊）。外周はレーザージェネレーター（5／10／20／50倍）。
// 紫＝蘇生敵（内部弱点）：2ターンごとに倒れた紫を全て蘇生し、毎ターン地雷を3つ撒く。中ボス・ボスは2ターンごとに地雷を8つ撒く。
// 青＝フレアピラーの敵（五角形・図にはなくユーザー指定で各エリアに1体）：毎ターン2〜4本（1本はキャラを狙う。大きさは中＝半径125）。倒せない高HPで、他の敵が全滅すると撤退。
// 道中3とボス戦は紫を全滅させるとクロスドクロで中ボス・ボスに弱点（中ボス＝上下、ボス1＝左右。2か所はターンごとに交互。ボス2＝内部弱点）。ボス2のボスは3ターンごとに点線円の位置と行き来し、ランページを使う（ユーザー指定）。
// 中ボス・ボスの攻撃パターンは4つ（地雷散布・移動を含む）。HP：直殴り60倍×弱点20倍とレーザーの火力から決めた仮の値。
// purple／blue=[x,y]、bar=結界[x,y,幅,高さ]、mid／boss.weak=付与される弱点（'in'＝内部弱点）、boss.move=移動先。
const deep19MobAttack=n=>[
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:1,interval:2}),
 ()=>c7Attack('explosion',{radius:140,maxHits:3,mult:.19,countdown:2,interval:3}),
 ()=>c7Attack('wayLaser',{count:8,mult:.14,countdown:2,interval:2}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.16,countdown:1,interval:3})
][n%7]();
const deep19Attacks={
 mid:()=>[deep17Mines(8,2),c7Attack('homing',{count:12,mult:.17,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:3,mult:.19,countdown:2,interval:3}),c7Attack('spread',{ways:20,volleys:3,mult:.12,countdown:3,interval:3})],
 boss:[
  ()=>[deep17Mines(8,2),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('meteor',{count:7,mult:.19,countdown:3,interval:3}),c7Attack('wayLaser',{count:16,mult:.15,countdown:2,interval:3})],
  (move)=>[deep17Mines(8,2),{kind:'move',path:[{x:move[0],y:move[1]}],countdown:3,interval:3},c7Attack('rampage',{count:12,gap:.07,mult:.18,countdown:2,interval:3}),c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:2})]
 ]
};
const deep19Layouts=[
 {purple:[[299,112],[136,311],[478,311],[299,485]],blue:[300,210],bar:[[28,28,564,150]]},
 {purple:[[186,136],[186,272],[427,469],[427,605]],blue:[320,340],bar:[[28,28,75,684],[520,28,72,684]]},
 {purple:[[119,130],[499,130],[299,330]],blue:[490,330],bar:[[28,565,564,147]],mid:{at:[297,552],weak:['U','D']}},
 {purple:[[101,118],[101,639],[517,369]],blue:[420,160],bar:[[28,28,159,684]],boss:{at:[188,369],weak:['L','R']}},
 {purple:[[132,189],[300,370],[474,544]],blue:[505,385],bar:[[28,28,564,62],[28,649,564,63]],boss:{at:[448,216],weak:['in'],move:[164,536]}}
];
pushDeep({id:'19',category:'deep',floor:19,name:'第19層',weakMultiplier:20,laserMultipliers:[5,10,20,50],
 gimmickOrder:['地雷','フレアピラー','レーザージェネレーター','結界','内部弱点','弱点倍率アップ（20倍）'],
 waves:deep19Layouts.map((a,i)=>{
  const purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  const holder=a.mid||a.boss,target=a.mid?'mid':'boss';
  const grant=holder?(holder.weak[0]==='in'?{type:'grantWeak',targets:[target],internal:true,radius:12}
    :{type:'grantWeak',targets:[target],angle:c9Ang[holder.weak[0]],angles:holder.weak.map(side=>c9Ang[side]),radius:16}):null;
  const internal={weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:12};
  const enemies=a.purple.map(([x,y],j)=>c8Mob(purpleKeys[j],j,x,y,4000000,{shape:'circle',r:42,tint:'#cc99ff',...internal,
    ...(grant?{crossSkull:'deep19Weak'}:{}),
   attacks:[{kind:'revive',targets:purpleKeys.filter(k=>k!==purpleKeys[j]),countdown:2,interval:2},deep17Mines(3,1),deep19MobAttack(i+j)]}));
  enemies.push(c8Mob('blue-0',0,...a.blue,300000000000,{shape:'polygon',sides:5,r:42,tint:'#2e75b6',weakEnabled:false,retreatWhenAlone:true,
   attacks:[{kind:'flarePillar',minCount:2,maxCount:4,aimed:1,radius:125,pillarCount:1,flareDamage:1500,countdown:1,interval:1}]}));
  const big={weakEnabled:false,weakPoint:null};
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,30000000,[],deep19Attacks.mid(),{r:80,tint:'#4472c4',...big}));
  if(a.boss)enemies.push(c7Boss('第19層の守護者',...a.boss.at,i===3?42000000:58000000,'#ab913e',deep19Attacks.boss[i-3](a.boss.move),{r:88,...big}));
  return deepArea(i,19,{enemies,...(grant?{crossSkulls:[{id:'deep19Weak',members:purpleKeys,effects:[grant]}]}:{}),
   gimmicks:{barriers:a.bar.map(([x,y,w,h])=>({x,y,w,h,n:1}))}});
 })});

// ---- 第20層：ダメージウォール・ブロック・貫通制限・パワーチェンジウォール・防御ダウン（10）・直殴り倍率アップ（25） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。貫通制限（灰）と十字敵は図どおりの形、それ以外の敵・中ボス・ボスは四角（ユーザー指定）。
// 外周はパワーチェンジウォール（新ギミック・処理は simulation.js 末尾）：触れた面ごとに Lv.1 ×1 → Lv.2 ×5 → Lv.3 ×20 → Lv.1…、味方全員の与えるダメージに乗る。
// 十字敵（赤）＝毎ターン太い十字レーザー。紫＝蘇生敵：2ターンごとに倒れた他の敵から2体を蘇生。貫通制限は標準の c7Restrict（蘇生は紫に任せるため自己蘇生なし）。
// 道中2とボス戦は紫を全滅させるとドクロ／クロスドクロで中ボス・ボスの防御が10倍ダウン。中ボス・ボスの弱点は図の黄色の位置（2か所はターンごとに交互）。
// ダメージウォール（600）は4面すべて（ユーザー指定 12/13）。HP：直殴り25倍×PCW（最大20倍）×防御ダウン10倍の火力から決めた仮の値。
// cross／purple／pink／gray=[x,y]、blocks=[x,y,幅,高さ]、mid／boss.weak=弱点の向き。
const deep20MobAttack=n=>[
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:1,interval:2}),
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:1,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:3,interval:3})
][n%6]();
const deep20Attacks={
 mid:()=>[c7Attack('homing',{count:12,mult:.17,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:2,interval:2}),c7Attack('wayLaser',{count:16,mult:.15,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('pierce',{count:12,mult:.19,countdown:1,interval:2}),c7Attack('spread',{ways:20,volleys:3,mult:.12,countdown:2,interval:3}),c7Attack('explosion',{radius:160,maxHits:4,mult:.21,countdown:3,interval:3}),c7Attack('meteor',{count:6,mult:.19,countdown:2,interval:2})],
  ()=>[c7Attack('crossLaser',{bounces:3,mult:.2,countdown:1,interval:2}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:3}),c7Attack('dropBomb',{count:5,radius:120,mult:.21,countdown:3,interval:3}),c7Attack('poisonMeteor',{count:5,mult:.18,countdown:2,interval:2})]
 ]
};
const DEEP20_WALLS=[['top',28,592],['bottom',28,592],['left',28,712],['right',28,712]]; // ダメージウォールは4面すべて（ユーザー指定 12/13）
const deep20Layouts=[
 {cross:[[463,70],[70,494]],purple:[[134,134]],pink:[[229,249],[318,349]],gray:[[417,228],[198,428],[434,468]],
  blocks:[[185,101,407,113],[28,345,407,116]],walls:DEEP20_WALLS},
 {cross:[],purple:[[182,165],[486,515]],pink:[[442,204],[303,370]],gray:[],mid:{at:[201,570],weak:['L','D']},
  blocks:[[28,193,288,361],[422,352,170,360]],walls:DEEP20_WALLS},
 {cross:[[151,234],[472,493]],purple:[[72,155],[229,155],[393,571],[550,571]],pink:[],gray:[],
  blocks:[[28,311,564,109]],walls:DEEP20_WALLS},
 {cross:[],purple:[[490,611]],pink:[[481,198],[304,386],[179,590]],gray:[[348,70],[71,460],[401,485]],boss:{at:[183,171],weak:['U','L']},
  blocks:[[191,28,102,257],[28,284,564,169],[331,453,106,259]],walls:DEEP20_WALLS},
 {cross:[[184,70],[430,70]],purple:[[309,231],[309,409]],pink:[[72,361],[548,361]],gray:[],boss:{at:[310,569],weak:['D']},
  blocks:[[124,28,117,409],[374,28,117,409],[28,437,564,217]],walls:DEEP20_WALLS}
];
const DEEP20_DEF_DOWN=10;
pushDeep({id:'20',category:'deep',floor:20,name:'第20層',directMultiplier:25,powerChangeMultipliers:[1,5,20],
 gimmickOrder:['ダメージウォール','ブロック','貫通制限','パワーチェンジウォール','防御ダウン（10倍）','直殴り倍率アップ（25倍）'],
 waves:deep20Layouts.map((a,i)=>{
  const purpleKeys=a.purple.map((_,j)=>'purple-'+j),holder=a.mid||a.boss,target=a.mid?'mid':'boss';
  const defenseDown={type:'defenseDown',targets:[target],multiplier:DEEP20_DEF_DOWN};
  const skull=holder?(purpleKeys.length===1?{skullEffects:[defenseDown]}:{crossSkull:'deep20Def'}):{};
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const enemies=a.cross.map(([x,y],j)=>c8Mob('cross-'+j,j,x,y,200000,{shape:'cruciform',sides:4,r:42,tint:'#c00000',weakEnabled:false,
   attacks:[c7Attack('plusLaser',{hits:2,width:84,mult:.18,countdown:1,interval:1})]}));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob(purpleKeys[j],j,x,y,800000,{...DEEP_SQUARE,r:42,tint:'#cc99ff',weakEnabled:false,...skull,
   attacks:[{kind:'revive',targets:'others',limit:2,countdown:2,interval:2},deep20MobAttack(i+j+2)]})));
  enemies.push(...a.pink.map(([x,y],j)=>c8Mob('pink-'+j,i+j,x,y,400000,{...DEEP_SQUARE,r:42,tint:'#ff7c80',weakEnabled:false,attacks:[deep20MobAttack(i+j)]})));
  enemies.push(...a.gray.map(([x,y],j)=>{const e=c7Restrict('gray-'+j,'pierce',i+j,x,y,[],10000);return {...e,attacks:e.attacks.filter(k=>k.kind!=='revive')};}));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,84000000,a.mid.weak.map(side=>c9Ang[side]),deep20Attacks.mid(),{...DEEP_SQUARE,r:80,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第20層の守護者',...a.boss.at,i===3?210000000:365000000,'#7030a0',deep20Attacks.boss[i-3](),{...DEEP_SQUARE,r:88,...weakOf(a.boss.weak)}));
  return deepArea(i,20,{enemies,...(holder&&purpleKeys.length>1?{crossSkulls:[{id:'deep20Def',members:purpleKeys,effects:[defenseDown]}]}:{}),
   gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),walls:a.walls.map(([side,start,end])=>({side,start,end,damage:1000}))}});
 })});

// ---- 第21層：ダメージウォール（4面）・ダメージライン・結界（2回）・パワーエリア（30）・直殴り倍率アップ（5） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵・中ボス・ボスはすべて四角（ユーザー指定）。
// 翡翠色の枠＝結界（すべて2回触れると壊れる）。パワーエリア（30倍）は結界と同じ位置・同じ大きさ（ユーザー指定）。
// ダメージライン：灰色の端＝銀（奇数ターン）、黄色の端＝金（偶数ターン）。既存の銀／金ラインの切り替えをそのまま使う。ダメージは1000。
// 赤＝雑魚（図の黄色の位置に最初から弱点）。紫＝蘇生敵：毎ターン、倒れた他の敵（蘇生敵以外も含む。中ボス・ボスは除く）から1体を蘇生（ユーザー指定 12/15）。
// 中ボス・ボスの弱点は図の黄色の位置（2か所はターンごとに交互）。ボス2のボスは3ターンごとに点線円の位置と行き来する。中ボス・ボスの攻撃パターンは4つ（移動を含む）。
// ダメージウォール（1000）は4面すべて（ユーザー指定）。HP：直殴り5倍×パワーエリア30倍×弱点の火力から決めた仮の値。
// pink=[x,y,弱点の向き]、purple=[x,y]、bar=結界／パワーエリア[x,y,幅,高さ]、lines=[x1,y1,x2,y2,色（省略＝銀）]、mid／boss.weak=弱点の向き、boss.move=移動先。
const deep21MobAttack=n=>[
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('explosion',{radius:140,maxHits:3,mult:.19,countdown:1,interval:3}),
 ()=>c7Attack('wayLaser',{count:8,mult:.14,countdown:3,interval:3}),
 ()=>c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:2,interval:3})
][n%6]();
const deep21Attacks={
 mid:()=>[c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('homing',{count:12,mult:.17,countdown:2,interval:3}),c7Attack('meteor',{count:5,mult:.19,countdown:3,interval:3}),c7Attack('vibration',{radius:190,push:80,mult:.2,countdown:2,interval:2})],
 boss:[
  ()=>[c7Attack('pierce',{count:12,mult:.19,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:2,interval:3}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:3,interval:3}),c7Attack('spread',{ways:20,volleys:3,mult:.12,countdown:2,interval:2})],
  (move)=>[{kind:'move',path:[{x:move[0],y:move[1]}],countdown:3,interval:3},c7Attack('crossLaser',{bounces:3,mult:.2,countdown:1,interval:2}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:3}),c7Attack('explosion',{radius:170,maxHits:4,mult:.21,countdown:3,interval:3})]
 ]
};
const deep21Layouts=[
 {pink:[[306,290,'D'],[549,370,'L']],purple:[[124,122]],bar:[[28,307,564,127]],
  lines:[[34,202,294,202,'gold'],[323,202,584,202],[36,480,298,480],[323,480,583,480,'gold']]},
 {pink:[[550,67,'L'],[438,138,'R'],[177,576,'D'],[79,670,'U']],purple:[[107,359],[519,359]],bar:[[296,28,296,247],[28,461,292,245]],
  lines:[[162,61,162,236,'gold'],[183,351,443,351],[468,448,468,623,'gold']]},
 {pink:[[299,66,'D'],[423,159,'L'],[184,580,'R'],[301,666,'U']],purple:[[145,369],[455,370]],mid:{at:[300,361],weak:['U','D']},bar:[[183,28,232,295],[186,417,231,295]],
  lines:[[36,362,585,362],[95,36,95,670,'gold'],[504,36,504,670,'gold']]},
 {pink:[[76,66,'D'],[104,218,'R'],[76,364,'U']],purple:[[438,202],[137,573]],boss:{at:[416,564],weak:['R','D']},bar:[[28,28,249,379],[277,407,315,305]],
  lines:[[211,36,211,361],[36,439,579,439,'gold']]},
 {pink:[[71,314,'U'],[161,314,'U'],[70,423,'D'],[160,423,'D']],purple:[[247,371],[549,375]],boss:{at:[392,204],weak:['L'],move:[392,538]},bar:[[28,94,380,226],[28,423,380,226]],
  lines:[[36,47,584,47],[36,685,584,685],[244,103,244,277,'gold'],[244,432,244,604,'gold'],[491,272,491,446,'gold']]}
];
pushDeep({id:'21',category:'deep',floor:21,name:'第21層',directMultiplier:5,powerAreaMultiplier:30,
 gimmickOrder:['ダメージウォール','ダメージライン','結界','パワーエリア（30倍）','直殴り倍率アップ（5倍）'],
 waves:deep21Layouts.map((a,i)=>{
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const enemies=a.pink.map(([x,y,side],j)=>c8Mob('pink-'+j,i+j,x,y,600000,{...DEEP_SQUARE,r:42,tint:'#ff7c80',weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:15},attacks:[deep21MobAttack(i+j)]}));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob('purple-'+j,j,x,y,600000,{...DEEP_SQUARE,r:42,tint:'#cc99ff',weakEnabled:false,
   attacks:[{kind:'revive',targets:'others',limit:1,countdown:1,interval:1},deep21MobAttack(i+j+3)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,6000000,a.mid.weak.map(side=>c9Ang[side]),deep21Attacks.mid(),{...DEEP_SQUARE,r:80,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第21層の守護者',...a.boss.at,i===3?10000000:18000000,'#c00000',deep21Attacks.boss[i-3](a.boss.move),{...DEEP_SQUARE,r:88,...weakOf(a.boss.weak)}));
  return deepArea(i,21,{enemies,gimmicks:{
   barriers:a.bar.map(([x,y,w,h])=>({x,y,w,h,n:2})),powerAreas:a.bar.map(([x,y,w,h])=>({x,y,w,h})),
   damageLines:a.lines.map(([x1,y1,x2,y2,color])=>({...damageLine(x1,y1,x2,y2,color||'silver'),damage:1000})),
   walls:DEEP20_WALLS.map(([side,start,end])=>({side,start,end,damage:1000}))}});
 })});

// ---- 第22層：ワープ・減速壁（4面）・透明化・透明パネル・触れた味方の数に応じて攻撃力アップ（3／9／27）・直殴り倍率アップ（15） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。敵・中ボス・ボスはすべて四角（ユーザー指定）。全ての敵が開幕時は透明。
// 小さい丸＝ワープ（紫・青・紺の同じ色どうしが1組）。薄紫の四角＝透明パネル（踏むと全ての敵の透明／不透明が入れ替わる）。減速壁は4面すべて（ユーザー指定）。
// 触れた味方の数に応じて手番キャラの攻撃力アップ：1体3倍・2体9倍・3体27倍（stage.touchPower に倍率の配列を渡す。直殴りのみ）。
// 青（#2e75b6）＝毎ターン、透明でない敵（自身を含む）を全て透明化する。倒せない高HPで、他の敵が全滅すると撤退する。
// 道中3〜ボス2の青は図になく、ユーザー指定（12/15）で道中3＝右上・ボス1＝右下・ボス2＝左下に1体ずつ置いた。
// 紫＝蘇生敵：3ターンごとに倒れた他の敵から2体を蘇生（ユーザー指定）。中ボス・ボスの弱点は図の黄色の位置（2か所はターンごとに交互）。
// HP：直殴り15倍×接触27倍の火力から決めた仮の値。
// pink／purple／blue／trans=[x,y]、warps=[紫の組,青の組,紺の組]（各[[x,y],[x,y]]）、mid／boss.weak=弱点の向き。
const deep22MobAttack=n=>[
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.15,countdown:2,interval:3}),
 ()=>c7Attack('explosion',{radius:130,maxHits:3,mult:.19,countdown:1,interval:2})
][n%6]();
const deep22Attacks={
 mid:()=>[c7Attack('scramble',{mult:.17,countdown:1,interval:2}),c7Attack('wayLaser',{count:16,mult:.15,countdown:2,interval:3}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:3,interval:3}),c7Attack('poisonMeteor',{count:5,mult:.18,countdown:2,interval:2})],
 boss:[
  ()=>[c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:3,mult:.2,countdown:2,interval:3}),c7Attack('explosion',{radius:170,maxHits:4,mult:.21,countdown:3,interval:3}),c7Attack('spread',{ways:20,volleys:3,mult:.12,countdown:2,interval:2})],
  ()=>[c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:2}),c7Attack('reflectLaser',{bounces:3,mult:.2,countdown:2,interval:2}),c7Attack('meteor',{count:7,mult:.19,countdown:3,interval:3}),c7Attack('vibration',{radius:200,push:80,mult:.21,countdown:2,interval:3})]
 ]
};
const deep22Layouts=[
 {pink:[[72,251],[162,300],[251,343],[359,343],[453,300],[548,251]],purple:[[307,453]],blue:[[307,673]],trans:[[308,106]],
  warps:[[[310,232],[543,463]],[[132,128],[310,562]],[[495,128],[88,463]]]},
 {pink:[[149,160],[314,277],[225,366],[403,366],[314,445],[512,412],[344,614]],purple:[[483,107],[123,565]],blue:[[549,673]],trans:[[314,366]],
  warps:[[[438,202],[194,496]],[[214,254],[483,575]],[[74,79],[409,474]]]},
 {pink:[[299,230],[153,564],[444,569]],purple:[],blue:[[549,71]],trans:[[299,686]],mid:{at:[299,557],weak:['D']},
  warps:[[[259,146],[182,652]],[[339,146],[415,654]],[[299,71],[299,423]]]},
 {pink:[[282,128],[549,371],[177,514],[359,514]],purple:[[120,331]],blue:[[549,560]],trans:[[268,514]],boss:{at:[120,128],weak:['D']},
  warps:[[[343,401],[491,642]],[[375,72],[164,257]],[[466,269],[214,633]]]},
 {pink:[[272,270],[183,358],[361,358],[272,438]],purple:[[118,112],[492,614]],blue:[[72,660]],trans:[[272,358]],boss:{at:[417,188],weak:['U','R']},
  warps:[[[66,473],[460,475]],[[310,67],[392,663]],[[159,224],[545,275]]]}
];
pushDeep({id:'22',category:'deep',floor:22,name:'第22層',directMultiplier:15,touchPower:[6,16,27],
 gimmickOrder:['ワープ','減速壁','透明パネル','触れた味方の数に応じて攻撃力アップ','直殴り倍率アップ（15倍）'],
 waves:deep22Layouts.map((a,i)=>{
  const hidden={startTransparent:true,stealthManaged:true};
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const enemies=a.pink.map(([x,y],j)=>c8Mob('pink-'+j,i+j,x,y,1500000,{...DEEP_SQUARE,r:42,tint:'#ff7c80',weakEnabled:false,...hidden,attacks:[deep22MobAttack(i+j)]}));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob('purple-'+j,j,x,y,2000000,{...DEEP_SQUARE,r:42,tint:'#cc99ff',weakEnabled:false,...hidden,
   attacks:[{kind:'revive',targets:'others',limit:2,countdown:3,interval:3},deep22MobAttack(i+j+2)]})));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob('blue-'+j,j,x,y,500000000000,{...DEEP_SQUARE,r:42,tint:'#2e75b6',weakEnabled:false,retreatWhenAlone:true,...hidden,
   attacks:[{kind:'effect',countdown:1,interval:1,effects:[{type:'transparent',targets:'all',keep:true}]},deep22MobAttack(i+j+4)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,15000000,a.mid.weak.map(side=>c9Ang[side]),deep22Attacks.mid(),{...DEEP_SQUARE,r:80,tint:'#4472c4',...hidden,...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第22層の守護者',...a.boss.at,i===3?21000000:32000000,'#5b9bd5',deep22Attacks.boss[i-3](),{...DEEP_SQUARE,r:88,...hidden,...weakOf(a.boss.weak)}));
  return deepArea(i,22,{enemies,gimmicks:{warps:c7Warps(...a.warps),transPanels:c8Panels(a.trans),slowWalls:['left','right','top','bottom'].map(c6Slow)}});
 })});

// ---- 第23層：地雷・ウィンド（毒霧）・反射制限・ビジョンベース（50）・反撃モード・内部弱点・防御アップ／ダウン（10）・弱点倍率アップ（24） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。蘇生敵・ボスは6角形、青は5角形（ユーザー指定）。中ボス・反射制限・十字敵は図どおりの形。灰色の二重丸＝ビジョンベース（50倍）。
// 青（#2e75b6）＝毎ターン地雷を8つ撒き、毒霧（ウィンド）を出し、他の敵の防御を10倍アップ。反撃モード：攻撃されると他の敵の防御が10倍ダウン（後からかかった方で上書き）。
//   青による防御の変化は制限敵（反射制限）には掛からない（ユーザー指定）。倒せない高HPで、他の敵が全滅すると撤退する。
// 紫＝蘇生敵（内部弱点）：2ターンごとに倒れた他の敵から2体を蘇生。十字敵（赤）＝毎ターン太い十字レーザーのみ。反射制限（水色）は標準の c7Restrict（蘇生は紫に任せるため自己蘇生なし）。
// ボスは2ターンごとに地雷を10個撒く（ユーザー指定）。道中3の中ボス（内部弱点）とボス2のボス（内部弱点）は3ターンごとに点線円の位置と行き来する。ボス1の弱点は左右交互。
// 中ボス・ボスの攻撃パターンは4つ（地雷散布・移動を含む）。HP：弱点24倍×防御ダウン10倍×ビジョンベース50倍の火力から決めた仮の値。
// cross／cyan／blue／purple／base=[x,y]、mid／boss.weak=弱点の向き（'in'＝内部弱点）、move=移動先。
const DEEP23_HEXAGON={shape:'polygon',sides:6};
const deep23MobAttack=n=>[
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('wayLaser',{count:8,mult:.14,countdown:2,interval:2}),
 ()=>c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:2,interval:3}),
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:3,interval:3})
][n%5]();
const deep23Attacks={
 mid:(move)=>[{kind:'move',path:[{x:move[0],y:move[1]}],countdown:3,interval:3},c7Attack('homing',{count:12,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:2,interval:3}),c7Attack('poisonMeteor',{count:5,mult:.18,countdown:2,interval:2})],
 boss:[
  ()=>[deep17Mines(10,2),c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:2}),c7Attack('explosion',{radius:170,maxHits:4,mult:.21,countdown:3,interval:3}),c7Attack('wayLaser',{count:16,mult:.15,countdown:2,interval:3})],
  (move)=>[deep17Mines(10,2),{kind:'move',path:[{x:move[0],y:move[1]}],countdown:3,interval:3},c7Attack('crossLaser',{bounces:3,mult:.2,countdown:1,interval:2}),c7Attack('meteor',{count:7,mult:.19,countdown:2,interval:3})]
 ]
};
const deep23Layouts=[
 {cross:[[73,72],[303,199],[297,468],[549,669]],cyan:[[307,89],[187,331],[421,330]],blue:[[303,328]],purple:[[471,199],[118,465]],base:[[82,336],[525,338]]},
 {cross:[[479,128],[300,320],[300,438],[111,611]],cyan:[[147,153],[407,243],[190,519],[479,590]],blue:[[71,68],[549,674]],purple:[[89,379],[523,381]],base:[[205,231],[402,511]]},
 {cross:[[72,70],[552,321],[73,668]],cyan:[[118,228],[233,362],[367,492]],blue:[[549,115],[305,675]],purple:[[502,570]],base:[[76,396],[174,87],[425,402]],
  mid:{at:[305,172],weak:['in'],move:[168,554]}},
 {cross:[[176,72],[72,216],[547,530],[426,668]],cyan:[[200,218],[430,528]],blue:[[437,67],[176,673]],purple:[[86,404],[534,335]],base:[[94,115],[502,193],[307,595]],
  boss:{at:[306,366],weak:['L','R']}},
 {cross:[[553,67],[71,283],[466,526]],cyan:[[120,127],[473,349],[132,471]],blue:[[304,349]],purple:[[307,675]],base:[[185,298],[509,211],[108,606]],
  boss:{at:[304,527],weak:['in'],move:[304,143]}}
];
const DEEP23_DEF=10;
pushDeep({id:'23',category:'deep',floor:23,name:'第23層',weakMultiplier:24,visionMultiplier:50,
 gimmickOrder:['地雷','ウィンド','反射制限','ビジョンベース（50倍）','反撃モード','内部弱点','防御アップ（10倍）','防御ダウン（10倍）','弱点倍率アップ（24倍）'],
 waves:deep23Layouts.map((a,i)=>{
  const crossKeys=a.cross.map((_,j)=>'cross-'+j),purpleKeys=a.purple.map((_,j)=>'purple-'+j),cyanKeys=a.cyan.map((_,j)=>'cyan-'+j);
  const holder=a.mid||a.boss,target=a.mid?'mid':'boss';
  const others=[...crossKeys,...purpleKeys,...(holder?[target]:[])]; // 青の防御変化の対象（制限敵と青自身は含まない）
  const internal={weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:12};
  const weakOf=w=>w[0]==='in'?internal:{weakEnabled:true,weakAngles:w.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[w[0]],radius:16}};
  const enemies=a.cross.map(([x,y],j)=>c8Mob(crossKeys[j],j,x,y,300000,{shape:'cruciform',sides:4,r:42,tint:'#c00000',weakEnabled:false,
   attacks:[c7Attack('plusLaser',{hits:2,width:84,mult:.18,countdown:1,interval:1})]}));
  enemies.push(...a.cyan.map(([x,y],j)=>{const e=c7Restrict(cyanKeys[j],'reflect',i+j,x,y,[],500);return {...e,attacks:e.attacks.filter(k=>k.kind!=='revive')};}));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob(purpleKeys[j],j,x,y,24000000,{...DEEP23_HEXAGON,r:42,tint:'#cc99ff',...internal,
   attacks:[{kind:'revive',targets:'others',limit:2,countdown:2,interval:2},deep23MobAttack(i+j)]})));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob('blue-'+j,j,x,y,5000000000,{shape:'polygon',sides:5,r:42,tint:'#2e75b6',weakEnabled:false,retreatWhenAlone:true,
   counterEffects:[{type:'defenseDown',targets:others,multiplier:DEEP23_DEF}],
   attacks:[deep17Mines(5,1),c7Attack('poisonFog',{countdown:1,interval:1}),{kind:'effect',countdown:1,interval:1,effects:[{type:'defenseUp',targets:others,multiplier:DEEP23_DEF}]}]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,90000000,[],deep23Attacks.mid(a.mid.move),{r:80,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第23層の守護者',...a.boss.at,i===3?150000000:260000000,'#548235',deep23Attacks.boss[i-3](a.boss.move),{...DEEP23_HEXAGON,r:88,...weakOf(a.boss.weak)}));
  return deepArea(i,23,{enemies,gimmicks:{visionBases:a.base.map(([x,y])=>({x,y,r:30}))}});
 })});

// ---- 第24層：ブロック（赤文字）・減速床・反射制限・パワースイッチ（1000） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。蘇生敵・中ボス・ボスは円（ユーザー指定）、反射制限（水色）は標準の c7Restrict、十字敵は十字形、それ以外の雑魚（赤）は四角。
// 黄色の楕円＝減速床。四角の数字＝パワースイッチ（青の「1」＝1回触れると点灯、灰色の「0」＝2回で点灯）。各エリア1つ。点灯すると友情の威力1000倍（既存のパワースイッチ）。
//   スイッチの多くはブロックの上にあるので、アンチブロックで取りに行く設計（図どおり）。
// 紫＝蘇生敵：毎ターン、倒れた他の敵から2体を蘇生（ユーザー指定。中ボス・ボスは除く）。十字敵（赤い十字）＝毎ターン太い十字レーザーのみ。反射制限は自己蘇生なし（蘇生は紫に任せる）。
// 中ボス・ボスの弱点は図の黄色の位置（2か所はターンごとに交互）。ボス1のボスは3ターンごとに点線円の位置と行き来する。中ボス・ボスの攻撃パターンは4つ（移動を含む）。
// HP：友情×1000（スイッチ点灯時）の火力から決めた仮の値。
// cross／purple／pink／cyan／floor=[x,y]、sw=[x,y,初期値]、blocks=[x,y,幅,高さ]、mid／boss.weak=弱点の向き、boss.move=移動先。
const deep24MobAttack=n=>[
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:1,interval:2}),
 ()=>c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:3,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:2,interval:3})
][n%6]();
const deep24Attacks={
 mid:()=>[c7Attack('wayLaser',{count:16,mult:.15,countdown:1,interval:2}),c7Attack('homing',{count:12,mult:.17,countdown:2,interval:3}),c7Attack('explosion',{radius:170,maxHits:4,mult:.2,countdown:3,interval:3}),c7Attack('poisonMeteor',{count:5,mult:.18,countdown:2,interval:2})],
 boss:[
  (move)=>[{kind:'move',path:[{x:move[0],y:move[1]}],countdown:3,interval:3},c7Attack('reflectCross',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('meteor',{count:7,mult:.19,countdown:2,interval:3}),c7Attack('spread',{ways:20,volleys:3,mult:.12,countdown:2,interval:2})],
  ()=>[c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:2}),c7Attack('dropBomb',{count:5,radius:120,mult:.21,countdown:2,interval:3}),c7Attack('crossLaser',{bounces:3,mult:.2,countdown:3,interval:3}),c7Attack('vibration',{radius:200,push:80,mult:.21,countdown:2,interval:2})]
 ]
};
const deep24Layouts=[
 {cross:[[128,95],[307,95],[485,95]],purple:[[217,95],[397,95]],pink:[[254,248],[352,248]],cyan:[[163,307],[450,307],[79,386],[520,386]],
  floor:[[306,331],[209,402],[406,402],[88,482],[528,482]],sw:[[307,404,1]],blocks:[[28,156,564,52],[151,450,312,64]]},
 {cross:[],purple:[[92,409],[528,411]],pink:[[299,362],[136,608],[467,608]],cyan:[[120,156],[478,156],[299,564]],mid:{at:[299,156],weak:['U','D']},
  floor:[[149,309],[457,307],[199,482],[411,478],[73,678],[545,680]],sw:[[299,676,1]],blocks:[[28,28,564,180],[222,620,154,92]]},
 {cross:[[73,244],[73,498]],purple:[[450,154],[545,383],[450,606]],pink:[[189,69],[307,328],[307,410],[182,676]],cyan:[],
  floor:[[256,190],[433,287],[175,373],[433,470],[238,567]],sw:[[67,371,0]],blocks:[[28,28,90,684]]},
 {cross:[[191,70],[72,195],[548,551],[427,662]],purple:[[105,350],[511,348]],pink:[],cyan:[[277,143],[177,236],[446,485],[336,600]],boss:{at:[172,592],weak:['L','R'],move:[459,150]},
  floor:[[81,85],[300,238],[407,291],[185,435],[298,497],[529,652]],sw:[[299,366,1]],blocks:[[456,28,136,223],[237,312,126,108],[28,488,134,224]]},
 {cross:[[71,300],[548,294]],purple:[[71,525],[549,525],[304,671]],pink:[[85,100],[505,95],[305,205]],cyan:[],boss:{at:[304,512],weak:['U','D']},
  floor:[[245,302],[366,302],[115,403],[509,406],[160,608],[451,608]],sw:[[305,98,0]],blocks:[[28,28,564,162],[212,383,182,329]]}
];
pushDeep({id:'24',category:'deep',floor:24,name:'第24層',switchMultiplier:1000,hideGimmicks:['パワースイッチ'],
 gimmickOrder:['ブロック','減速床','反射制限','パワースイッチ（1000倍）'],
 waves:deep24Layouts.map((a,i)=>{
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const enemies=a.cross.map(([x,y],j)=>c8Mob('cross-'+j,j,x,y,20000000,{shape:'cruciform',sides:4,r:42,tint:'#c00000',weakEnabled:false,
   attacks:[c7Attack('plusLaser',{hits:2,width:84,mult:.18,countdown:1,interval:1})]}));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob('purple-'+j,j,x,y,50000000,{r:42,tint:'#cc99ff',weakEnabled:false,
   attacks:[{kind:'revive',targets:'others',limit:2,countdown:1,interval:1},deep24MobAttack(i+j+3)]})));
  enemies.push(...a.pink.map(([x,y],j)=>c8Mob('pink-'+j,i+j,x,y,30000000,{...DEEP_SQUARE,r:42,tint:'#ff7c80',weakEnabled:false,attacks:[deep24MobAttack(i+j)]})));
  enemies.push(...a.cyan.map(([x,y],j)=>{const e=c7Restrict('cyan-'+j,'reflect',i+j,x,y,[],100000);return {...e,attacks:e.attacks.filter(k=>k.kind!=='revive')};}));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,300000000,a.mid.weak.map(side=>c9Ang[side]),deep24Attacks.mid(),{r:80,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第24層の守護者',...a.boss.at,i===3?500000000:750000000,'#bf9000',deep24Attacks.boss[i-3](a.boss.move),{r:88,...weakOf(a.boss.weak)}));
  return deepArea(i,24,{enemies,gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),slowFloors:a.floor.map(([x,y])=>({x,y,r:32})),
   powerSwitches:a.sw.map(([x,y,initial])=>({x,y,r:24,initial}))}});
 })});

// ---- 第25層：カウントブーストウォール（黄色＝各壁2回スタート）・重力バリア・減速床・貫通制限・直殴り倍率アップ（20） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。制限敵（灰＝貫通制限・標準の c7Restrict）以外は四角。
// 外周4面はカウントブーストウォール（新ギミック・処理は simulation.js 末尾）：各壁2回（黄色）まで。触れた合計回数で手番キャラの攻撃力アップ＝1触れ2倍・2触れ3倍…8触れ9倍（そのターンのみ）。
// 図の薄い青の円＝重力バリア（雑魚107・中ボス195・ボス220前後）。黄色の楕円＝減速床。制限敵以外の全ての敵が硬化状態（50000以下のダメージは1。制限敵は対象外＝ユーザー指定 12/16）。
// 紫＝蘇生敵：毎ターン、倒れた他の敵から2体を蘇生（制限敵・中ボス・ボスは除く）。中ボス・ボスの弱点は図の黄色の位置（2か所はターンごとに交互）。
// 中ボス・ボスの攻撃パターンは4つ。HP：直殴り20倍×カウントブースト（最大9倍）の火力から決めた仮の値。
// pink=[x,y]（重力バリアつき）、purple=[x,y]（重力バリアつき）、gray／floor=[x,y]、mid／boss={at,weak,g=重力バリアの半径}。
const DEEP25_GRAVITY=107,DEEP25_HARDEN=50000;
const deep25MobAttack=n=>[
 ()=>c7Attack('crossLaser',{bounces:2,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('explosion',{radius:130,maxHits:3,mult:.19,countdown:2,interval:2}),
 ()=>c7Attack('wayLaser',{count:8,mult:.14,countdown:1,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.15,countdown:2,interval:2})
][n%6]();
const deep25Attacks={
 mid:()=>[c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('spread',{ways:20,volleys:2,mult:.12,countdown:2,interval:2}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:3,interval:3}),c7Attack('homing',{count:12,mult:.17,countdown:2,interval:3})],
 boss:[
  ()=>[c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('wayLaser',{count:16,mult:.15,countdown:2,interval:3}),c7Attack('poisonMeteor',{count:6,mult:.18,countdown:3,interval:3}),c7Attack('explosion',{radius:170,maxHits:4,mult:.21,countdown:2,interval:2})],
  ()=>[c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.2,countdown:2,interval:2}),c7Attack('meteor',{count:7,mult:.19,countdown:3,interval:3}),c7Attack('vibration',{radius:200,push:80,mult:.21,countdown:2,interval:3})]
 ]
};
const deep25Layouts=[
 {pink:[[305,152],[155,332],[456,330]],purple:[],gray:[[79,408],[303,410],[536,408]],
  floor:[[159,92],[451,92],[83,207],[533,207],[226,246],[391,247],[304,325],[194,428],[407,428]]},
 {pink:[[154,131],[225,217],[128,379],[227,531],[147,608]],purple:[[488,388]],gray:[[378,132],[256,321],[256,431],[376,610]],
  floor:[[80,80],[270,103],[122,265],[366,384],[122,490],[508,227],[508,580],[80,669],[265,644]]},
 {pink:[],purple:[],gray:[[73,114],[548,374],[74,617]],mid:{at:[190,369],weak:['L','R'],g:195},
  floor:[[292,212],[78,251],[402,375],[78,489],[292,541],[480,114],[479,616]]},
 {pink:[[113,491],[111,623],[506,491],[505,623]],purple:[[313,380]],gray:[[118,68],[507,66],[310,546]],boss:{at:[312,182],weak:['U','D'],g:222},
  floor:[[114,180],[502,180],[187,325],[430,325],[196,564],[427,564],[315,648]]},
 {pink:[[271,126],[417,126]],purple:[],gray:[[73,126],[548,273],[195,370],[386,557]],boss:{at:[198,561],weak:['L','D'],g:219},
  floor:[[525,87],[340,206],[171,271],[335,421],[79,455],[527,559],[315,668]]}
];
pushDeep({id:'25',category:'deep',floor:25,name:'第25層',directMultiplier:20,countBoost:{count:2,multipliers:[2,3,4,5,6,7,8,9]},
 gimmickOrder:['重力バリア','減速床','貫通制限','カウントブーストウォール','直殴り倍率アップ（20倍）'],
 waves:deep25Layouts.map((a,i)=>{
  const hard={hardenThreshold:DEEP25_HARDEN};
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const enemies=a.pink.map(([x,y],j)=>c8Mob('pink-'+j,i+j,x,y,300000,{...DEEP_SQUARE,r:42,tint:'#ff7c80',weakEnabled:false,gravity:DEEP25_GRAVITY,...hard,attacks:[deep25MobAttack(i+j)]}));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob('purple-'+j,j,x,y,500000,{...DEEP_SQUARE,r:42,tint:'#cc99ff',weakEnabled:false,gravity:DEEP25_GRAVITY,...hard,
   attacks:[{kind:'revive',targets:'others',limit:2,skipRestricted:true,countdown:1,interval:1},deep25MobAttack(i+j+3)]})));
  enemies.push(...a.gray.map(([x,y],j)=>{const e=c7Restrict('gray-'+j,'pierce',i+j,x,y,[],100000);return {...e,attacks:e.attacks.filter(k=>k.kind!=='revive')};}));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,900000,a.mid.weak.map(side=>c9Ang[side]),deep25Attacks.mid(),{...DEEP_SQUARE,r:80,tint:'#4472c4',gravity:a.mid.g,...hard,...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第25層の守護者',...a.boss.at,i===3?1300000:17000000,'#7030a0',deep25Attacks.boss[i-3](),{...DEEP_SQUARE,r:88,gravity:a.boss.g,...hard,...weakOf(a.boss.weak)}));
  return deepArea(i,25,{enemies,gimmicks:{slowFloors:a.floor.map(([x,y])=>({x,y,r:32}))}});
 })});

// ---- 第26層：ブロック（赤文字）・減速壁（4面）・反射制限・ダメージリンク・ビジョンベース（40）・ドクロ（防御ダウン10）・弱点倍率アップ（10） ----
// モンストの「ディエスイレ（星墓）」の再現（ユーザー指定 12/16）。配置はユーザーのスクリーンショット5枚（道中1〜3・ボス1〜2）を盤面へ換算。ワープは入れない（ユーザー指定）。
// ブロックはアンチブロック前提の赤文字（本家どおり、スルトなどはブロックの上にいる）。減速壁は4面すべて。
// 敵の対応（ユーザー指定）：ハンシャイン＝雑魚（赤）、ゾンビ＝蘇生敵（紫）、スルト＝青敵、バルーン＝黄色敵。ぷよリン＝オレンジ敵（Claude の判断）。
// 形（ユーザー指定 12/16）：雑魚・蘇生敵は6角形、青は5角形、オレンジは四角、それ以外は円。
// ・ハンシャイン：普通の雑魚（12/16 ユーザー指定で反射制限を外した）。低HP。
// ・スルト（青）：内部弱点（12/16 ユーザー指定）。倒せない高HPで、他の敵が全滅すると撤退。ダメージリンクに入り、分身で弱点を叩くとリンク先へダメージが分配される。
// ・ダメージリンク：ハンシャイン・ゾンビ・スルト・道中2の中ボス・ボス1のボス（触れた敵どうしでダメージを等分）。道中2の中ボスとボス1のボスは弱点なし。
// ・ゾンビ（紫）：毎ターン、倒れた他の敵（中ボス・ボス以外）から1体を蘇生。
// ・バルーン（黄・ドクロ）：倒すとそのターンの間だけ、中ボス／ボスとぷよリン（オレンジ）の防御を10倍ダウン（オレンジは 12/16 ユーザー指定で追加）。ぷよリン（オレンジ）：大型の雑魚（回復は 12/16 ユーザー指定で削除）。
//   本家ではバルーンが画面外から復活するため、道中3（右上）とボス2（左下）に召喚敵（黄色の四角「召」・他のステージと同じ小ささ・倒せない高HP・撤退）を置き、毎ターン倒れたバルーンを全て蘇生する（12/16 ユーザー指定）。
// ボスと道中3の中ボスの弱点は内部弱点（12/16 ユーザー指定。ボス1は弱点なしのまま）。中ボス・ボスの攻撃は本家の4つ（毒メテオ・移動爆発・ロックオンレーザー・落雷）を元に、それぞれ別の組み合わせ。最初のターン数は画像の数字どおり。
// HP：分身（ビジョン40倍×弱点10倍）をリンク数で分けた火力・防御ダウン10倍×弱点10倍の直殴りから決めた仮の値。
// han／zombie／surt／balloon／puyo／base=[x,y]、mid／boss={at,weak（なし＝弱点なし）}、blocks=[x,y,幅,高さ]。
const DEEP26_DEF_DOWN=10,DEEP26_HEXAGON={shape:'polygon',sides:6};
const deep26MobAttack=n=>[
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.15,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('wayLaser',{count:8,mult:.14,countdown:1,interval:3}),
 ()=>c7Attack('explosion',{radius:130,maxHits:3,mult:.19,countdown:3,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:2,interval:2})
][n%6]();
const deep26Attacks={
 mid:[
  ()=>[c7Attack('poisonMeteor',{count:6,mult:.18,countdown:2,interval:3}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:1,interval:3}),c7Attack('reflectLaser',{bounces:3,mult:.2,countdown:3,interval:3}),c7Attack('meteor',{count:7,mult:.3,countdown:3,interval:2})],
  ()=>[c7Attack('scramble',{mult:.18,countdown:2,interval:3}),c7Attack('spread',{ways:20,volleys:3,mult:.12,countdown:1,interval:2}),c7Attack('homing',{count:12,mult:.17,countdown:2,interval:2}),c7Attack('explosion',{radius:190,maxHits:4,mult:.28,countdown:3,interval:3})]
 ],
 boss:[
  ()=>[c7Attack('poisonMeteor',{count:7,mult:.19,countdown:2,interval:3}),c7Attack('homing',{count:14,mult:.18,countdown:1,interval:3}),c7Attack('crossLaser',{bounces:3,mult:.21,countdown:3,interval:3}),c7Attack('explosion',{radius:210,maxHits:4,mult:.32,countdown:3,interval:2})],
  ()=>[c7Attack('scramble',{mult:.19,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:8,mult:.19,countdown:2,interval:3}),c7Attack('dropBomb',{count:5,radius:130,mult:.22,countdown:3,interval:3}),c7Attack('pierce',{count:14,mult:.3,countdown:3,interval:3})]
 ]
};
const deep26Layouts=[
 {han:[[175,139],[453,139],[310,247],[88,294],[528,294],[310,422]],zombie:[],surt:[[92,497],[528,497]],balloon:[],puyo:[],base:[[310,127],[310,525]],
  blocks:[[207,402,71,71],[346,402,71,71],[28,436,141,135],[451,436,141,135]]},
 {han:[[306,147],[302,660]],zombie:[[528,398]],surt:[[524,203],[524,597]],balloon:[],puyo:[],base:[[159,215],[159,589]],mid:{at:[171,390],weak:[]},
  blocks:[[207,123,67,569],[374,123,67,569],[28,374,179,72],[274,374,100,72],[441,374,151,72]]},
 {han:[],zombie:[],surt:[],balloon:[[199,263],[441,247],[441,549]],puyo:[[96,394],[354,652]],summon:[540,90],base:[[310,151],[524,398]],mid:{at:[111,628],weak:['in']},
  blocks:[[179,28,67,171],[28,231,353,75],[449,231,143,75],[381,28,68,684],[449,477,143,72]]},
 {han:[[96,171],[536,660]],zombie:[[528,366],[262,652]],surt:[[429,569]],balloon:[],puyo:[],base:[[461,195],[151,501]],boss:{at:[235,271],weak:[]},
  blocks:[[266,92,70,71],[72,322,425,72],[266,410,70,290],[362,497,131,139]]},
 {han:[],zombie:[],surt:[],balloon:[[330,131],[60,402],[294,398],[330,684]],puyo:[[441,239],[183,394],[441,573]],summon:[72,668],base:[[151,267],[151,517]],boss:{at:[497,390],weak:['in']},
  blocks:[[223,123,67,569],[437,123,68,569],[28,294,71,215],[99,362,124,72]]}
];
pushDeep({id:'26',category:'deep',floor:26,name:'第26層',visionMultiplier:80,weakMultiplier:10,
 gimmickOrder:['ブロック','減速壁','ダメージリンク','ビジョンベース（80倍）','防御ダウン（10倍）','弱点倍率アップ（10倍）'],
 waves:deep26Layouts.map((a,i)=>{
  const target=a.mid?'mid':'boss',link={damageLink:true};
  const internal={weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:12};
  const weakOf=w=>w[0]==='in'?internal:w.length?{weakEnabled:true,weakAngles:w.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[w[0]],radius:16}}:{weakEnabled:false,weakPoint:null,noWeak:true,...link};
  const enemies=a.han.map(([x,y],j)=>c8Mob('han-'+j,i+j,x,y,160000,{...DEEP26_HEXAGON,r:42,tint:'#ff7c80',weakEnabled:false,...link,attacks:[deep26MobAttack(i+j)]}));
  enemies.push(...a.zombie.map(([x,y],j)=>c8Mob('zombie-'+j,j,x,y,380000,{...DEEP26_HEXAGON,r:42,tint:'#cc99ff',weakEnabled:false,...link,
   attacks:[{kind:'revive',targets:'others',limit:1,countdown:1,interval:1},deep26MobAttack(i+j+2)]})));
  enemies.push(...a.surt.map(([x,y],j)=>c8Mob('surt-'+j,j,x,y,5000000000,{shape:'polygon',sides:5,r:46,tint:'#2e75b6',retreatWhenAlone:true,...link,...internal,attacks:[deep26MobAttack(i+j+4)]})));
  enemies.push(...a.balloon.map(([x,y],j)=>c8Mob('balloon-'+j,j,x,y,60000,{r:33,tint:'#e3c23a',weakEnabled:false,
   skullEffects:[{type:'defenseDown',targets:[target,...a.puyo.map((_,k)=>'puyo-'+k)],multiplier:DEEP26_DEF_DOWN,thisTurn:true,notOnRetreat:true}],attacks:[deep26MobAttack(i+j+1)]})));
  enemies.push(...a.puyo.map(([x,y],j)=>c8Mob('puyo-'+j,j,x,y,2400000,{...DEEP_SQUARE,r:50,tint:'#ed7d31',weakEnabled:false,attacks:[deep26MobAttack(i+j+3)]})));
  if(a.summon)enemies.push(c8Mob('summoner',0,...a.summon,1e12,{...DEEP_SQUARE,r:18,tint:'#c7ae31',summoner:true,retreatWhenAlone:true,weakEnabled:false,
   attacks:[{kind:'revive',targets:a.balloon.map((_,j)=>'balloon-'+j),countdown:1,interval:1}]}));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,i===1?1600000:42000000,a.mid.weak.map(side=>c9Ang[side]),deep26Attacks.mid[i-1](),{r:80,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第26層の守護者',...a.boss.at,i===3?3800000:72000000,'#c00000',deep26Attacks.boss[i-3](),{r:88,...weakOf(a.boss.weak)}));
  return deepArea(i,26,{enemies,gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),visionBases:a.base.map(([x,y])=>({x,y,r:30})),
   slowWalls:['left','right','top','bottom'].map(c6Slow)}});
 })});

// ---- 第27層：ダメージウォール（4面）・フレアピラー・反射制限・フォトンコンテナ・収束弱点・透明化・直殴り倍率アップ（30）・フォトン倍率アップ（50） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。ダメージウォール（1000）は4面すべて。
// 黄色の四角の数字＝フォトンコンテナ（数字＝毎ターンそのコンテナから取れるフォトンの数）。フォトン付きの直殴りは50倍。
// 収束弱点（ユーザー指定の倍率）：青3倍→橙6倍→赤100倍。弱点に当てるたびにその弱点は消え、残りの弱点が1段上の色になる（毎ターン元に戻る）。
//   リングの色＝開始の段階：赤い雑魚は内部の赤（100倍）、オレンジ敵・ボス1は橙、道中3の中ボス・ボス2は青から。収束弱点は仕組み上すべて同時に出る。
// 形（ユーザー指定）：青は5角形、雑魚・制限敵は円、オレンジ敵・中ボス・ボスは8角形。
// 青（#2e75b6）＝毎ターンフレアピラーを3〜6本（そのうち2本はキャラを狙う・範囲は大きめ）を放ち、自身を透明化する。倒せない高HPで、他の敵が全滅すると撤退する。
// 水色＝反射制限（標準の c7Restrict・自己蘇生なし）。ボス戦では雑魚（ボス1）・オレンジ敵（ボス2）がボスを透明化（開始時から透明。全て倒すとクロスドクロで出現）。
// 中ボス・ボスの攻撃パターンは4つ。HP：直殴り30倍×フォトン50倍×収束弱点（最大100倍）の火力から決めた仮の値。
// pink／cyan／blue=[x,y]、orange=[x,y,[弱点の向き…]]、cont=[x,y,数字]、mid／boss={at,weak=[弱点の向き（角度または R/D/U/L）…],start=収束の開始段階(0青/1橙/2赤)}。
const DEEP27_OCTAGON={shape:'polygon',sides:8},DEEP27_CONVERGE=[3,30,100];
const deep27MobAttack=n=>[
 ()=>c7Attack('homing',{count:6,mult:.17,countdown:1,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('explosion',{radius:140,maxHits:3,mult:.19,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:1,interval:2}),
 ()=>c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:3,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:2,interval:3})
][n%6]();
const deep27Flare=()=>({kind:'flarePillar',minCount:3,maxCount:6,aimed:2,radius:170,pillarCount:1,flareDamage:2000,countdown:1,interval:1});
const deep27Attacks={
 mid:()=>[c7Attack('wayLaser',{count:16,mult:.15,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:3,interval:3}),c7Attack('vibration',{radius:200,push:80,mult:.2,countdown:2,interval:2})],
 boss:[
  ()=>[c7Attack('homing',{count:12,mult:.09,countdown:2,interval:3}),c7Attack('poisonMeteor',{count:6,mult:.18,countdown:2,interval:3}),c7Attack('crossLaser',{bounces:3,mult:.2,countdown:3,interval:3}),c7Attack('explosion',{radius:180,maxHits:4,mult:.22,countdown:2,interval:2})],
  ()=>[c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:3}),c7Attack('scramble',{mult:.19,countdown:2,interval:3}),c7Attack('meteor',{count:7,mult:.19,countdown:3,interval:2}),c7Attack('dropBomb',{count:5,radius:130,mult:.22,countdown:2,interval:3})]
 ]
};
const deep27Layouts=[
 {pink:[],cyan:[],blue:[[311,83]],orange:[[392,262,['U','D']],[214,428,['L','R']]],cont:[[156,60,1],[467,59,1],[558,679,1]]},
 {pink:[[186,132],[367,393],[109,634]],cyan:[[330,210],[549,389],[203,517]],blue:[[549,108]],orange:[],cont:[[558,215,3],[62,386,3],[558,525,3]]},
 {pink:[],cyan:[[302,173],[101,354],[514,356],[302,549]],blue:[[297,674]],orange:[],cont:[[139,60,1],[302,60,1],[465,59,1],[213,680,1],[381,680,1]],
  mid:{at:[302,344],weak:['U','L','R'],start:0}},
 {pink:[[71,386],[346,673]],cyan:[[138,151],[248,489],[514,564]],blue:[[549,673]],orange:[],cont:[[558,60,1],[155,578,4]],
  boss:{at:[406,203],weak:[Math.atan2(-65,67),Math.atan2(68,-66)],start:1}},
 {pink:[],cyan:[],blue:[[549,374]],orange:[[474,167,['L','D']],[474,557,['U','L']]],cont:[[143,60,1],[456,370,2],[143,680,1]],
  boss:{at:[123,370],weak:['U','R','D'],start:0}}
];
pushDeep({id:'27',category:'deep',floor:27,name:'第27層',directMultiplier:30,photonMultiplier:50,
 gimmickOrder:['ダメージウォール','フレアピラー','反射制限','フォトンコンテナ','収束弱点','直殴り倍率アップ（30倍）','フォトン倍率アップ（50倍）'],
 waves:deep27Layouts.map((a,i)=>{
  const angle=w=>typeof w==='number'?w:c9Ang[w];
  const converge=(weak,start)=>({weakEnabled:true,convergenceWeak:{angles:weak.map(angle),startLevel:start,multipliers:DEEP27_CONVERGE}});
  const target=a.mid?'mid':a.boss?'boss':null;
  // ボス戦：雑魚（赤）とオレンジ敵がボスを透明化する。全て倒すとクロスドクロでボスが姿を現す。
  const hiders=a.boss?[...a.pink.map((_,j)=>'pink-'+j),...a.orange.map((_,j)=>'orange-'+j)]:[];
  const hide=key=>hiders.includes(key)?{crossSkull:'deep27Reveal'}:{};
  const enemies=a.pink.map(([x,y],j)=>c8Mob('pink-'+j,i+j,x,y,50000000,{r:42,tint:'#ff7c80',...hide('pink-'+j),
   weakEnabled:true,convergenceWeak:{angles:[0],internal:true,startLevel:2,multipliers:DEEP27_CONVERGE},attacks:[deep27MobAttack(i+j)]}));
  enemies.push(...a.cyan.map(([x,y],j)=>{const e=c7Restrict('cyan-'+j,'reflect',i+j,x,y,[],70000);return {...e,attacks:e.attacks.filter(k=>k.kind!=='revive')};}));
  enemies.push(...a.orange.map(([x,y,weak],j)=>c8Mob('orange-'+j,j,x,y,100000000,{...DEEP27_OCTAGON,r:72,tint:'#ed7d31',...hide('orange-'+j),...converge(weak,1),
   attacks:[deep27MobAttack(i+j+2),deep27MobAttack(i+j+5)]})));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob('blue-'+j,j,x,y,5000000000000,{shape:'polygon',sides:5,r:42,tint:'#2e75b6',weakEnabled:false,retreatWhenAlone:true,
   attacks:[deep27Flare(),{kind:'effect',countdown:1,interval:1,effects:[{type:'transparent',durationTurns:2}]}]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,300000000,[],deep27Attacks.mid(),{...DEEP27_OCTAGON,r:84,tint:'#4472c4',...converge(a.mid.weak,a.mid.start)}));
  if(a.boss)enemies.push(c7Boss('第27層の守護者',...a.boss.at,i===3?400000000:500000000,'#9dc3e6',deep27Attacks.boss[i-3](),
   {...DEEP27_OCTAGON,r:90,...converge(a.boss.weak,a.boss.start),...(hiders.length?{startTransparent:true,stealthManaged:true}:{})}));
  return deepArea(i,27,{enemies,...(hiders.length?{crossSkulls:[{id:'deep27Reveal',members:hiders,effects:[{type:'reveal',targets:[target]}]}]}:{}),
   gimmicks:{containers:a.cont.map(([x,y,n])=>({x,y,r:33,n})),walls:['top','right','bottom','left'].map(side=>c6Wall(side))}});
 })});

// ---- 第28層：地雷・ダメージライン・反射制限・貫通制限・味方に触れると撃種が変化・クロスドクロ（防御ダウン5）・直殴り倍率アップ（20） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。ダメージラインは図の灰色の端＝銀（金のラインがないので毎ターン有効）。ダメージは1000。
// 味方に触れると撃種が変化（新ギミック・青文字。処理は simulation.js 末尾）：手番キャラが味方に触れるたびに反射⇔貫通が入れ替わる（各味方1回まで）。
// 形（ユーザー指定）：蘇生敵・中ボス・ボスは四角。水色＝反射制限・灰色＝貫通制限（標準の c7Restrict。自己蘇生なし）。
// 紫＝蘇生敵：毎ターン、倒れた他の敵（中ボス・ボス以外）から2体を蘇生し、毎ターン地雷を撒く。中ボス・ボスも毎ターン地雷を撒く（攻撃パターン4つのうち1つ）。
// 道中3・ボス戦：紫を全て倒すとドクロ／クロスドクロで中ボス／ボスの防御ダウン（5倍）。
// 弱点：道中2の下の紫・ボス2は内部弱点（図の中央の黄色）。中ボス＝上下、ボス1＝左右（2か所はターンごとに交互）。ボス2は3ターンごとに点線円の位置と行き来する。
// HP：直殴り20倍×弱点×防御ダウン5倍の火力から決めた仮の値。
// cyan／gray=[x,y]、purple=[x,y,内部弱点か]、lines=[x1,y1,x2,y2]、mid／boss.weak=弱点の向き（'in'＝内部弱点）、boss.move=移動先。
const DEEP28_DEF_DOWN=5;
const deep28Mines=count=>c7Attack('mines',{count,mult:0,countdown:1,interval:1});
const deep28MobAttack=n=>[
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('explosion',{radius:130,maxHits:3,mult:.19,countdown:1,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:3,interval:3}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:2,interval:2})
][n%7]();
const deep28Attacks={
 mid:()=>[deep28Mines(8),c7Attack('wayLaser',{count:16,mult:.15,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:3,interval:3})],
 boss:[
  ()=>[deep28Mines(8),c7Attack('homing',{count:14,mult:.18,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:6,mult:.18,countdown:2,interval:3}),c7Attack('vibration',{radius:200,push:80,mult:.21,countdown:3,interval:3})],
  (move)=>[deep28Mines(10),{kind:'move',path:[{x:move[0],y:move[1]}],countdown:3,interval:3},c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:2}),c7Attack('explosion',{radius:180,maxHits:4,mult:.22,countdown:2,interval:2})]
 ]
};
const deep28Layouts=[
 {cyan:[[310,133],[102,413],[512,413]],gray:[[102,234],[512,234],[310,499]],purple:[[310,320,false]],lines:[[192,209,192,397],[421,209,421,397]]},
 {cyan:[[324,468],[162,577],[487,577]],gray:[[276,114],[536,114],[113,263],[409,263]],purple:[[113,114,false],[324,623,true]],lines:[[36,375,584,375]]},
 {cyan:[[498,92],[283,190],[73,300]],gray:[[97,94],[190,424],[287,668]],purple:[[445,383,false]],mid:{at:[446,577],weak:['U','D']},
  lines:[[36,36,36,684],[584,36,584,684]]},
 {cyan:[[420,96],[72,366],[420,644]],gray:[[137,70],[137,663]],purple:[[213,370,false]],boss:{at:[422,371],weak:['L','R']},
  lines:[[36,182,296,182],[313,514,584,514],[584,36,584,684]]},
 {cyan:[[539,246],[76,539]],gray:[[125,68],[360,103],[249,636],[501,668]],purple:[[393,328,false],[228,443,false]],boss:{at:[179,244],weak:['in'],move:[434,515]},
  lines:[[305,36,305,684],[36,386,584,386]]}
];
pushDeep({id:'28',category:'deep',floor:28,name:'第28層',directMultiplier:20,allyTypeChange:true,
 gimmickOrder:['地雷','ダメージライン','反射制限','貫通制限','味方に触れると撃種が変化','防御ダウン（5倍）','直殴り倍率アップ（20倍）'],
 waves:deep28Layouts.map((a,i)=>{
  const internal={weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:12};
  const weakOf=sides=>sides[0]==='in'?internal:{weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}};
  const target=a.mid?'mid':a.boss?'boss':null,purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  const defenseDown={type:'defenseDown',targets:[target],multiplier:DEEP28_DEF_DOWN};
  const skull=target?(purpleKeys.length===1?{skullEffects:[defenseDown]}:{crossSkull:'deep28Def'}):{};
  const restrict=(key,kind,n,x,y)=>({...c7Restrict(key,kind,n,x,y,[],100000),attacks:[deep28MobAttack(n)]});
  const enemies=a.cyan.map(([x,y],j)=>restrict('cyan-'+j,'reflect',i+j,x,y));
  enemies.push(...a.gray.map(([x,y],j)=>restrict('gray-'+j,'pierce',i+j+3,x,y)));
  enemies.push(...a.purple.map(([x,y,inner],j)=>c8Mob(purpleKeys[j],j,x,y,74000,{...DEEP_SQUARE,r:42,tint:'#cc99ff',...(inner?internal:{weakEnabled:false}),...skull,
   attacks:[{kind:'revive',targets:'others',limit:2,countdown:1,interval:1},deep28Mines(4),deep28MobAttack(i+j+5)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,2800000,a.mid.weak.map(side=>c9Ang[side]),deep28Attacks.mid(),{...DEEP_SQUARE,r:84,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第28層の守護者',...a.boss.at,i===3?4400000:6800000,'#70ad47',deep28Attacks.boss[i-3](a.boss.move),{...DEEP_SQUARE,r:88,...weakOf(a.boss.weak)}));
  return deepArea(i,28,{enemies,...(target&&purpleKeys.length>1?{crossSkulls:[{id:'deep28Def',members:purpleKeys,effects:[defenseDown]}]}:{}),
   gimmicks:{damageLines:a.lines.map(([x1,y1,x2,y2])=>({...damageLine(x1,y1,x2,y2),damage:1000}))}});
 })});

// ---- 第29層：ダメージライン・減速床・ブロック（青文字）・ベクトルウォール・加速パネル・HP共有・直殴り倍率アップ（40）・弱点倍率アップ（12） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。図のピンクの帯＝ベクトルウォール、薄い緑の四角＝加速パネル、黄色の楕円「床」＝減速床。
// ベクトルウォール（新ギミック。処理は simulation.js 末尾）：触れると壁に垂直（盤面の内側）へ向きが変わり、キャラの基本スピードの2倍に加速（各区間1ターン1回・本家どおり）。
// 形（ユーザー指定）：全ての敵は円。オレンジ敵・HP共有敵（深緑）の図の中央の黄色＝内部弱点。
// HP共有敵：受けたダメージが中ボス（道中3）／ボス（ボス2）にも入る。高HPのため倒せない（他の敵が全滅すると撤退）。
// ボス1：オレンジ敵を全て倒すとクロスドクロでボスに弱点（図の中央の黄色＝内部弱点）。ボス1のボスは3ターンごとに点線円の位置と行き来する。
// ダメージラインは図の灰色の端＝銀（毎ターン有効）。ダメージは1000。HP：直殴り40倍×弱点12倍の火力から決めた仮の値。
// orange／green／floor／boost=[x,y]、blocks=[x,y,幅,高さ]、lines=[x1,y1,x2,y2]、vec=[辺,開始,終了]、boss.move=移動先。
const deep29MobAttack=n=>[
 ()=>c7Attack('wayLaser',{count:8,mult:.14,countdown:1,interval:2}),
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:2,interval:3}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.15,countdown:1,interval:3}),
 ()=>c7Attack('poisonMeteor',{count:3,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:2,interval:2})
][n%6]();
const deep29Attacks={
 mid:()=>[c7Attack('crossLaser',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('homing',{count:12,mult:.17,countdown:2,interval:3}),c7Attack('poisonSpread',{ways:20,volleys:2,mult:.11,countdown:3,interval:3}),c7Attack('explosion',{radius:170,maxHits:4,mult:.21,countdown:2,interval:2})],
 boss:[
  (move)=>[{kind:'move',path:[{x:move[0],y:move[1]}],countdown:3,interval:3},c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('meteor',{count:7,mult:.19,countdown:2,interval:3}),c7Attack('scramble',{mult:.19,countdown:3,interval:3})],
  ()=>[c7Attack('pierce',{count:12,mult:.2,countdown:1,interval:2}),c7Attack('dropBomb',{count:5,radius:130,mult:.22,countdown:2,interval:3}),c7Attack('wayLaser',{count:16,mult:.15,countdown:3,interval:3}),c7Attack('vibration',{radius:210,push:80,mult:.21,countdown:2,interval:2})]
 ]
};
const deep29Layouts=[
 {orange:[[100,102],[520,102]],green:[],floor:[[221,188],[400,188],[306,341],[68,420],[545,420]],boost:[],blocks:[[28,193,102,45],[487,193,105,45]],
  lines:[[309,36,309,203],[36,269,584,269]],vec:[['top',28,194],['top',424,592]]},
 {orange:[[170,100],[450,100],[170,640],[450,640]],green:[],floor:[[311,105],[411,235],[193,236],[507,365],[103,371],[193,502],[431,502],[311,641]],boost:[],
  blocks:[[227,332,168,77]],lines:[[312,36,312,684]],vec:[['left',28,173],['right',28,173],['left',568,712],['right',568,712]]},
 {orange:[],green:[[550,72],[550,190],[70,540],[70,658]],mid:{at:[319,378]},floor:[[447,77],[447,187],[246,226],[141,346],[492,385],[411,510],[169,545],[169,655]],boost:[],
  blocks:[[487,251,105,46],[28,432,103,45]],lines:[[36,128,584,128],[36,600,584,600]],vec:[['top',489,592],['bottom',28,131]]},
 {orange:[[159,120],[472,120]],green:[],boss:{at:[472,617],move:[157,617]},floor:[[316,121],[158,273],[472,273],[158,421],[472,421]],boost:[[315,328]],
  blocks:[[285,511,59,201]],lines:[[36,482,584,482],[267,503,267,691],[367,503,367,691]],
  vec:[['top',28,592],['left',529,712],['right',529,712],['bottom',28,283],['bottom',346,592]]},
 {orange:[],green:[[117,144],[117,380],[238,380],[367,380],[493,380],[493,597]],boss:{at:[483,126]},floor:[[279,188],[119,262],[405,281],[222,488],[495,492],[362,551]],
  boost:[[255,92],[343,639]],blocks:[],lines:[[42,271,42,459],[571,271,571,459]],vec:[['top',54,201],['left',303,461],['right',303,461],['bottom',410,557]]}
];
pushDeep({id:'29',category:'deep',floor:29,name:'第29層',directMultiplier:40,weakMultiplier:12,
 gimmickOrder:['ダメージライン','減速床','ブロック','ベクトルウォール','加速パネル','HP共有','直殴り倍率アップ（40倍）','弱点倍率アップ（12倍）'],
 waves:deep29Layouts.map((a,i)=>{
  const internal={weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:12};
  const target=a.mid?'mid':'boss',orangeKeys=a.orange.map((_,j)=>'orange-'+j);
  const grantBoss=!!(a.boss&&a.orange.length); // ボス1：オレンジ敵を全て倒すとボスに弱点
  const enemies=a.orange.map(([x,y],j)=>c8Mob(orangeKeys[j],j,x,y,5000000,{r:72,tint:'#ed7d31',...internal,...(grantBoss?{crossSkull:'deep29Weak'}:{}),
   attacks:[deep29MobAttack(i+j),deep29MobAttack(i+j+3)]}));
  enemies.push(...a.green.map(([x,y],j)=>c8Mob('green-'+j,j,x,y,300000000000,{r:42,tint:'#548235',...internal,hpShare:[target],retreatWhenShareDead:true,retreatWhenAlone:true,
   attacks:[deep29MobAttack(i+j+1)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,23000000,[],deep29Attacks.mid(),{r:84,tint:'#4472c4',weakEnabled:false,weakPoint:null}));
  if(a.boss)enemies.push(c7Boss('第29層の守護者',...a.boss.at,i===3?19000000:37000000,'#bf9000',deep29Attacks.boss[i-3](a.boss.move),{r:88,weakEnabled:false,weakPoint:null}));
  return deepArea(i,29,{enemies,...(grantBoss?{crossSkulls:[{id:'deep29Weak',members:orangeKeys,effects:[{type:'grantWeak',targets:['boss'],internal:true,radius:12}]}]}:{}),
   gimmicks:{damageLines:a.lines.map(([x1,y1,x2,y2])=>({...damageLine(x1,y1,x2,y2),damage:1000})),slowFloors:a.floor.map(([x,y])=>({x,y,r:32})),
    ...(a.blocks.length?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{}),...(a.boost.length?{boosts:c7Boosts(a.boost)}:{}),
    vectorWalls:a.vec.map(([side,start,end])=>({side,start,end}))}});
 })});

// ---- 第30層：ダメージウォール（4面）・重力バリア・反射制限・スパークウォール・直殴り倍率アップ（30） ----
// 配置はユーザーの設計図どおり（図の白枠を盤面へ換算）。図の水色の帯＝スパークウォール（倍率はユーザー指定：Lv.1 2倍・Lv.2 4倍・Lv.3 8倍・Lv.4 20倍・Lv.5 40倍）。
// ダメージウォール（1000）は4面すべて。ただしスパークウォールの区間は除く（同じ壁が両方を兼ねないようにした・Claude の判断）。
// 形（ユーザー指定）：制限敵は円形、他の敵は8角形で描く。図の薄い青の円＝重力バリア（オレンジ敵180・中ボス215・ボス222前後）。
// 水色＝反射制限（標準の c7Restrict）：2ターンごとに倒れた他の反射制限から2体を蘇生しあう（ユーザー指定）。
// 弱点は図の黄色の位置。ボス2：オレンジ敵を全て倒すとクロスドクロでボスに弱点（上下・ターンごとに交互）。HP：直殴り30倍×スパーク（最大40倍）の火力から決めた仮の値。
// cyan=[x,y]、orange=[x,y,弱点の向き]、blocks=[x,y,幅,高さ]、spark=[辺,開始,終了]、mid／boss={at,weak（初めからの弱点）,grant（クロスドクロで付与）,g=重力バリアの半径}。
const DEEP30_ORANGE_GRAVITY=180;
const deep30MobAttack=n=>[
 ()=>c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:3,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('explosion',{radius:140,maxHits:3,mult:.19,countdown:3,interval:3}),
 ()=>c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('poisonBomb',{count:1,radius:200,maxHits:2,mult:.18,countdown:2,interval:3})
][n%6]();
const deep30Attacks={
 mid:()=>[c7Attack('spread',{ways:20,volleys:2,mult:.12,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:2,interval:3}),c7Attack('poisonMeteor',{count:5,mult:.18,countdown:3,interval:3}),c7Attack('vibration',{radius:200,push:80,mult:.2,countdown:2,interval:2})],
 boss:[
  ()=>[c7Attack('wayLaser',{count:16,mult:.15,countdown:1,interval:2}),c7Attack('homing',{count:14,mult:.18,countdown:2,interval:3}),c7Attack('dropBomb',{count:5,radius:130,mult:.22,countdown:3,interval:3}),c7Attack('crossLaser',{bounces:3,mult:.2,countdown:2,interval:2})],
  ()=>[c7Attack('scramble',{mult:.19,countdown:1,interval:2}),c7Attack('pierce',{count:12,mult:.2,countdown:2,interval:3}),c7Attack('meteor',{count:7,mult:.19,countdown:3,interval:2}),c7Attack('explosion',{radius:190,maxHits:4,mult:.22,countdown:2,interval:3})]
 ]
};
const deep30Layouts=[
 {cyan:[[104,110],[526,110],[311,534]],orange:[],mid:{at:[310,211],weak:['U'],g:215},blocks:[],spark:[['top',204,431]]},
 {cyan:[[358,94],[530,293],[101,449],[254,641]],orange:[[115,175,'U'],[453,640,'R']],blocks:[],spark:[['top',28,230],['right',551,712]]},
 {cyan:[[306,75],[89,207],[518,207],[306,385]],orange:[[110,608,'D'],[511,608,'D']],blocks:[[204,154,205,38]],spark:[['bottom',28,592]]},
 {cyan:[[530,112],[143,370],[530,661]],orange:[],boss:{at:[400,383],weak:['R'],g:222},blocks:[],spark:[['right',291,477]]},
 {cyan:[[414,120],[542,255],[92,513],[220,642]],orange:[[119,140,'R'],[465,623,'L']],boss:{at:[309,376],grant:['U','D'],g:222},blocks:[],spark:[['top',205,432],['bottom',201,428]]}
];
// ダメージウォール（4面）からスパークウォールの区間を除いた残りの区間
const deep30Walls=spark=>['top','right','bottom','left'].flatMap(side=>{
 const end=['top','bottom'].includes(side)?592:712,cuts=spark.filter(s=>s[0]===side).map(([,a,b])=>[a,b]).sort((p,q)=>p[0]-q[0]);
 const out=[];let from=28;for(const [a,b] of cuts){if(a>from)out.push([from,a]);from=Math.max(from,b);}if(from<end)out.push([from,end]);
 return out.map(([start,stop])=>({side,start,end:stop,damage:1000}));
});
pushDeep({id:'30',category:'deep',floor:30,name:'第30層',directMultiplier:30,sparkMultipliers:[2,4,8,20,40],
 gimmickOrder:['ダメージウォール','重力バリア','反射制限','スパークウォール','直殴り倍率アップ（30倍）'],
 waves:deep30Layouts.map((a,i)=>{
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const cyanKeys=a.cyan.map((_,j)=>'cyan-'+j),orangeKeys=a.orange.map((_,j)=>'orange-'+j),grant=a.boss?.grant;
  const enemies=a.cyan.map(([x,y],j)=>{const e=c7Restrict(cyanKeys[j],'reflect',i+j,x,y,[],100000,{shape:'circle',sides:0});
   return {...e,attacks:[{kind:'revive',targets:cyanKeys.filter(k=>k!==cyanKeys[j]),limit:2,countdown:2,interval:2},deep30MobAttack(i+j)]};});
  enemies.push(...a.orange.map(([x,y,side],j)=>c8Mob(orangeKeys[j],j,x,y,6000000,{...DEEP27_OCTAGON,r:72,tint:'#ed7d31',gravity:DEEP30_ORANGE_GRAVITY,...weakOf([side]),
   ...(grant?{crossSkull:'deep30Weak'}:{}),attacks:[deep30MobAttack(i+j+2),deep30MobAttack(i+j+4)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,14000000,a.mid.weak.map(side=>c9Ang[side]),deep30Attacks.mid(),{...DEEP27_OCTAGON,r:84,tint:'#4472c4',gravity:a.mid.g,...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第30層の守護者',...a.boss.at,i===3?22000000:30000000,'#7030a0',deep30Attacks.boss[i-3](),
   {...DEEP27_OCTAGON,r:90,gravity:a.boss.g,...(a.boss.weak?weakOf(a.boss.weak):{weakEnabled:false,weakPoint:null})}));
  return deepArea(i,30,{enemies,
   ...(grant?{crossSkulls:[{id:'deep30Weak',members:orangeKeys,effects:[{type:'grantWeak',targets:['boss'],angle:c9Ang[grant[0]],angles:grant.map(side=>c9Ang[side]),radius:16}]}]}:{}),
   gimmicks:{walls:deep30Walls(a.spark),sparkWalls:a.spark.map(([side,start,end])=>({side,start,end})),...(a.blocks.length?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{})}});
 })});

// ===========================================================================
// 第31・32層（12/22・ユーザーの設計図どおり。図の白枠を盤面へ換算）
// 敵の大きさは図の円をそのまま盤面へ換算（12/22 ユーザー指定。わざと小さくしている敵がある）：第31層の雑魚・青＝42、制限敵と第32層の雑魚・蘇生敵・濃紫＝33、中ボス・ボス＝83。
// ===========================================================================
const DEEP3132_R={mob:42,small:33,boss:83};
// ---- 第31層：ブロック（赤文字）・ウィンド（毒霧）・貫通制限・レイヤーガード・全敵弱点なし・直殴り倍率アップ（50） ----
// 制限敵（灰・貫通制限）以外は四角。全ての敵に弱点なし（noWeakPoints）。
// レイヤーガード：赤・中ボス＝2層、ボス＝3層。制限敵と青はなし（ユーザー指定）。層が残っている間は受けるダメージが全て1で、触れるたびに1層剥がれ、次のターンに元へ戻る。
// 青＝毎ターン毒霧（盤面全体・ウィンド扱い）。倒せず、他の敵が全滅すると撤退する（S-6 の青と同じ扱い）。
// 灰＝貫通制限：2ターンごとに、倒れた他の制限敵から2体を蘇生しあう（ユーザー指定）。
// 中ボス・ボス1は3ターンごとに点線円の位置と行き来する（攻撃パターン4つのうち1つ）。道中1は横幅いっぱいのブロックで上下が分かれている（図どおり）。
// HP：直殴り50倍で、層を剥がした後の接触だけが通る前提の仮の値。
// pink／gray／blue=[x,y]、mid／boss={at,move=移動先}、blocks=[x,y,幅,高さ]。
const DEEP31_HP={pink:200000,gray:100000,mid:1000000,boss:[1800000,2700000]};
const deep31MobAttack=n=>[
 ()=>c7Attack('homing',{count:8,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:3,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('poisonMeteor',{count:4,mult:.16,countdown:3,interval:3}),
 ()=>c7Attack('wayLaser',{count:10,mult:.14,countdown:1,interval:3}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:2,interval:2}),
 ()=>c7Attack('pierce',{count:6,mult:.16,countdown:1,interval:3})
][n%7]();
const deep31Move=([x,y])=>({kind:'move',path:[{x,y}],countdown:3,interval:3});
const deep31Attacks={
 mid:move=>[deep31Move(move),c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('dropBomb',{count:5,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:2,interval:2})],
 boss:[
  move=>[deep31Move(move),c7Attack('spread',{ways:24,volleys:3,mult:.12,countdown:1,interval:2}),c7Attack('meteor',{count:8,mult:.19,countdown:2,interval:3}),c7Attack('scramble',{mult:.19,countdown:2,interval:2})],
  ()=>[c7Attack('pierce',{count:14,mult:.19,countdown:1,interval:2}),c7Attack('wayLaser',{count:20,mult:.15,countdown:2,interval:2}),c7Attack('poisonBomb',{radius:230,maxHits:2,mult:.2,countdown:3,interval:3}),c7Attack('vibration',{radius:220,push:90,mult:.21,countdown:2,interval:3})]
 ]
};
const deep31Layouts=[
 {pink:[[265,69],[354,69],[307,203]],gray:[[150,306],[307,385],[560,558]],blue:[[307,456]],blocks:[[28,152,564,100]]},
 {pink:[[152,133],[72,296],[548,467],[449,597]],gray:[],blue:[[525,102]],blocks:[[295,28,186,391],[28,419,323,195]]},
 {pink:[[73,105],[214,135],[548,594]],gray:[[305,227],[63,327],[560,386]],blue:[[301,673]],mid:{at:[305,498],move:[451,156]},blocks:[[95,28,120,593],[278,293,314,196]]},
 {pink:[[546,69],[547,267],[72,467],[72,673]],gray:[],blue:[[299,382]],boss:{at:[444,577],move:[170,170]},blocks:[[28,28,252,194],[344,518,248,194]]},
 {pink:[[478,220],[478,299],[318,258],[548,596]],gray:[[63,401],[252,499],[445,589]],blue:[[189,69]],boss:{at:[189,258]},blocks:[[28,147,360,216],[129,497,360,215]]}
];
pushDeep({id:'31',category:'deep',floor:31,name:'第31層',directMultiplier:50,noWeakPoints:true,
 gimmickOrder:['ブロック','ウィンド','貫通制限','レイヤーガード','全敵弱点なし','直殴り倍率アップ（50倍）'],
 waves:deep31Layouts.map((a,i)=>{
  const noWeak={weakEnabled:false,weakPoint:null},grayKeys=a.gray.map((_,j)=>'gray-'+j);
  const enemies=a.pink.map(([x,y],j)=>c8Mob('pink-'+j,j,x,y,DEEP31_HP.pink,{...DEEP_SQUARE,r:DEEP3132_R.mob,tint:'#ff7c80',...noWeak,layerGuard:2,attacks:[deep31MobAttack(i*2+j)]}));
  enemies.push(...a.gray.map(([x,y],j)=>({...c7Restrict(grayKeys[j],'pierce',j,x,y,[],DEEP31_HP.gray,{r:DEEP3132_R.small}),
   attacks:[{kind:'revive',targets:grayKeys.filter(k=>k!==grayKeys[j]),limit:2,countdown:2,interval:2},deep31MobAttack(i*2+j+3)]})));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob('blue-'+j,j,x,y,1e12,{...DEEP_SQUARE,r:DEEP3132_R.mob,tint:'#2e75b6',...noWeak,cannotBeDefeated:true,retreatWhenAlone:true,
   attacks:[c7Attack('poisonFog',{countdown:1,interval:1})]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP31_HP.mid,[],deep31Attacks.mid(a.mid.move),{...DEEP_SQUARE,r:DEEP3132_R.boss,tint:'#4472c4',...noWeak,layerGuard:2}));
  if(a.boss)enemies.push(c7Boss('第31層の守護者',...a.boss.at,DEEP31_HP.boss[i-3],'#c00000',deep31Attacks.boss[i-3](a.boss.move),{...DEEP_SQUARE,r:DEEP3132_R.boss,...noWeak,layerGuard:3}));
  return deepArea(i,31,{enemies,gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}});
 })});

// ---- 第32層：重力バリア・減速壁（4面）・貫通制限・ハート無し・カウントブーストウォール（黄色＝各壁2回スタート）・ブロック（青文字）・ハートパネル・直殴り倍率アップ（80） ----
// 制限敵（灰・貫通制限）以外は四角。制限敵も含めて全ての敵が硬化状態（300000以下のダメージは1）。
// ハート無し（新ギミック・ステージキー noHeart:true）：ハートフルーツが湧かない。図のハートパネル（ピンクの四角）は使える。
// 外周の4面はカウントブーストウォールと減速壁を兼ねる。触れた合計回数で1触れ2倍・2触れ3倍…8触れ9倍（第25層と同じ）。
// 図の薄い青の円＝重力バリア（107。ボス2の下の濃紫だけ220）。
// 薄紫＝蘇生敵：毎ターン、倒れた他の敵（中ボス・ボス以外。制限敵・濃紫も含む）から2体を蘇生。
// 濃紫＝倒すとドクロでホーミング36発。他の敵が全滅すると撤退する（撤退の時は撃たない）。
// 中ボス・ボスの弱点は図の黄色の位置（2か所はターンごとに交互）。HP：直殴り80倍×カウントブーストの火力から決めた仮の値。
// pink／gray／light（薄紫）／dark（濃紫）=[x,y,重力バリアの半径（なし＝0）]、hearts=[x,y]、mid／boss={at,weak}、blocks=[x,y,幅,高さ]。
const DEEP32_G=107,DEEP32_HARDEN=300000,DEEP32_SKULL_SHOTS=36;
const DEEP32_HP={pink:2000000,light:4000000,dark:9000000,gray:6000000,mid:16000000,boss:[24000000,32000000]};
const deep32MobAttack=n=>[
 ()=>c7Attack('reflectCross',{bounces:2,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('homing',{count:8,mult:.16,countdown:1,interval:3}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:2,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:14,volleys:2,mult:.11,countdown:3,interval:3}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.17,countdown:1,interval:2}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.17,countdown:1,interval:3})
][n%7]();
const deep32Attacks={
 mid:()=>[c7Attack('wayLaser',{count:18,mult:.15,countdown:1,interval:2}),c7Attack('explosion',{radius:180,maxHits:4,mult:.21,countdown:2,interval:3}),c7Attack('poisonMeteor',{count:7,mult:.18,countdown:3,interval:3}),c7Attack('pierce',{count:12,mult:.18,countdown:2,interval:2})],
 boss:[
  ()=>[c7Attack('scramble',{mult:.19,countdown:1,interval:2}),c7Attack('spread',{ways:24,volleys:3,mult:.12,countdown:2,interval:2}),c7Attack('dropBomb',{count:6,radius:130,mult:.21,countdown:3,interval:3}),c7Attack('reflectLaser',{bounces:4,mult:.2,countdown:2,interval:3})],
  ()=>[c7Attack('homing',{count:18,mult:.17,countdown:1,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:2,interval:3}),c7Attack('vibration',{radius:220,push:90,mult:.21,countdown:3,interval:3}),c7Attack('crossLaser',{bounces:3,mult:.21,countdown:2,interval:2})]
 ]
};
const deep32Layouts=[
 {pink:[[305,201,DEEP32_G]],gray:[[305,61]],light:[[305,467,DEEP32_G]],dark:[[305,326]],hearts:[[217,154],[398,154]],blocks:[[213,232,185,62]]},
 {pink:[[61,384],[61,528,DEEP32_G],[557,186,DEEP32_G],[559,339]],gray:[[369,273,DEEP32_G],[245,445,DEEP32_G]],light:[[174,237,DEEP32_G]],dark:[[434,445]],hearts:[[306,101],[306,358]],
  blocks:[[140,272,71,225],[397,221,75,225]]},
 {pink:[],gray:[[306,570],[235,634],[377,638]],light:[[306,218,DEEP32_G]],dark:[[306,638]],mid:{at:[306,365],weak:['L','R']},hearts:[[448,259],[155,659]],
  blocks:[[269,251,71,226],[267,641,76,71]]},
 {pink:[[127,297,DEEP32_G],[481,295,DEEP32_G]],gray:[[302,327,DEEP32_G],[302,676,DEEP32_G]],light:[],dark:[[184,556]],boss:{at:[302,554],weak:['U','D']},hearts:[[302,188],[236,678]],
  blocks:[[165,191,66,154],[377,191,67,154]]},
 {pink:[],gray:[[63,331],[426,334]],light:[[183,331,DEEP32_G],[557,337,DEEP32_G]],dark:[[303,208],[305,679,220]],boss:{at:[305,331],weak:['L','R']},hearts:[[121,289],[467,656]],
  blocks:[[269,214,71,226],[267,641,76,71]]}
];
pushDeep({id:'32',category:'deep',floor:32,name:'第32層',directMultiplier:80,noHeart:true,countBoost:{count:2,multipliers:[2,3,4,5,6,7,8,9]},
 gimmickOrder:['重力バリア','減速壁','貫通制限','ハート無し','カウントブーストウォール','ブロック','ハートパネル','直殴り倍率アップ（80倍）'],
 waves:deep32Layouts.map((a,i)=>{
  const common=g=>({hardenThreshold:DEEP32_HARDEN,...(g?{gravity:g}:{})});
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const mob=(key,j,[x,y,g],hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,r:DEEP3132_R.small,weakEnabled:false,...common(g),...extra});
  const enemies=a.pink.map((p,j)=>mob('pink',j,p,DEEP32_HP.pink,{tint:'#ff7c80',attacks:[deep32MobAttack(i*2+j)]}));
  enemies.push(...a.light.map((p,j)=>mob('light',j,p,DEEP32_HP.light,{tint:'#cc99ff',attacks:[{kind:'revive',targets:'others',limit:2,countdown:1,interval:1},deep32MobAttack(i*2+j+2)]})));
  enemies.push(...a.dark.map((p,j)=>mob('dark',j,p,DEEP32_HP.dark,{tint:'#7030a0',retreatWhenAlone:true,skullEffects:[{type:'homing',count:DEEP32_SKULL_SHOTS,mult:.16,notOnRetreat:true}],
   attacks:[deep32MobAttack(i*2+j+4)]})));
  enemies.push(...a.gray.map(([x,y,g],j)=>({...c7Restrict('gray-'+j,'pierce',j,x,y,[],DEEP32_HP.gray,{r:DEEP3132_R.small,...common(g)}),attacks:[deep32MobAttack(i*2+j+5)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP32_HP.mid,a.mid.weak.map(side=>c9Ang[side]),deep32Attacks.mid(),{...DEEP_SQUARE,r:DEEP3132_R.boss,tint:'#4472c4',...common(),...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第32層の守護者',...a.boss.at,DEEP32_HP.boss[i-3],'#1f4e79',deep32Attacks.boss[i-3](),{...DEEP_SQUARE,r:DEEP3132_R.boss,...common(),...weakOf(a.boss.weak)}));
  return deepArea(i,32,{enemies,gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),hearts:a.hearts.map(([x,y])=>({x,y,r:26})),
   slowWalls:['left','right','top','bottom'].map(c6Slow)}});
 })});

// 第33・34層：敵の半径は図の円を盤面へ換算した値（図に合わせる・ユーザー指定）。
// ---- 第33層：ワープ・減速床・反射制限・パワーバトン（100）・直殴り倍率アップ（10）・弱点倍率アップ（6） ----
// 制限敵（水色・反射制限＝円）以外は6角形（ユーザー指定）。パワーバトンは simulation.js 末尾（ステージキー batonMultiplier）。
// 図の小さい紫・青・紺の円＝ワープ（同じ色どうしがつながる）、黄色の楕円「床」＝減速床。
// 中ボス・ボス2は内部弱点、ボス1は右と下の弱点（ターンごとに交互）。
// HP：バトン（100倍）を持ったキャラの直殴り・友情が通る前提の仮の値。
// pink／cyan／floor=[x,y]、warps=[紫の組,青の組,紺の組]（各[[x,y],[x,y]]）、mid／boss={at,weak（'in'＝内部弱点）}。
const DEEP33_R={mob:42,mid:90,boss:109},DEEP33_HEXAGON={shape:'polygon',sides:6};
const DEEP33_HP={pink:3000000,cyan:6000000,mid:32000000,boss:[65000000,74000000]};
const deep33MobAttack=n=>[
 ()=>c7Attack('homing',{count:8,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:1,interval:3}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:3,interval:2}),
 ()=>c7Attack('poisonSpread',{ways:14,volleys:2,mult:.11,countdown:2,interval:3}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.17,countdown:1,interval:2})
][n%7]();
const deep33Attacks={
 mid:()=>[c7Attack('scramble',{mult:.18,countdown:1,interval:2}),c7Attack('dropBomb',{count:5,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:2}),c7Attack('poisonBomb',{radius:220,maxHits:2,mult:.2,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('wayLaser',{count:20,mult:.15,countdown:1,interval:2}),c7Attack('meteor',{count:8,mult:.19,countdown:2,interval:3}),c7Attack('reflectLaser',{bounces:4,mult:.2,countdown:3,interval:3}),c7Attack('vibration',{radius:230,push:90,mult:.21,countdown:2,interval:2})],
  ()=>[c7Attack('pierce',{count:14,mult:.19,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:3,mult:.21,countdown:2,interval:2}),c7Attack('spread',{ways:26,volleys:3,mult:.12,countdown:3,interval:3}),c7Attack('explosion',{radius:210,maxHits:4,mult:.22,countdown:2,interval:3})]
 ]
};
const deep33Layouts=[
 {pink:[[187,68],[423,68]],cyan:[[306,68],[227,463],[375,463]],warps:[[[301,243],[301,463]],[[102,184],[408,329]],[[499,184],[186,329]]],
  floor:[[81,89],[529,89],[228,167],[360,166],[297,354],[89,441],[524,437]]},
 {pink:[[547,198],[305,370],[72,524]],cyan:[[211,68],[72,227],[547,513],[408,670]],warps:[[[86,59],[515,402]],[[168,297],[532,681]],[[418,101],[203,642]]],
  floor:[[111,122],[261,195],[429,265],[191,453],[338,535],[503,607]]},
 {pink:[[280,190],[102,363],[278,528]],cyan:[[531,127],[531,614]],mid:{at:[453,370],weak:['in']},warps:[[[148,222],[525,502]],[[337,84],[323,661]],[[525,233],[147,546]]],
  floor:[[105,89],[414,156],[246,281],[246,430],[414,573],[102,658]]},
 {pink:[[464,167],[547,489],[149,601],[359,670]],cyan:[[314,84],[86,312],[530,656]],boss:{at:[157,151],weak:['R','D']},warps:[[[362,227],[269,581]],[[210,324],[427,510]],[[530,89],[77,661]]],
  floor:[[540,283],[431,338],[320,399],[201,453],[88,508]]},
 {pink:[[187,68],[448,68],[251,310],[362,310]],cyan:[[318,68],[72,410],[548,410]],boss:{at:[301,603],weak:['in']},warps:[[[316,150],[310,439]],[[113,225],[537,502]],[[502,225],[65,502]]],
  floor:[[84,136],[532,135],[316,231],[206,403],[415,402],[113,618],[490,618]]}
];
pushDeep({id:'33',category:'deep',floor:33,name:'第33層',directMultiplier:10,weakMultiplier:6,batonMultiplier:100,
 gimmickOrder:['ワープ','減速床','反射制限','パワーバトン（100倍）','内部弱点','直殴り倍率アップ（10倍）','弱点倍率アップ（6倍）'],
 waves:deep33Layouts.map((a,i)=>{
  const weakOf=w=>w[0]==='in'?{weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:16}:{weakEnabled:true,weakAngles:w.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[w[0]],radius:16}};
  const enemies=a.pink.map(([x,y],j)=>c8Mob('pink-'+j,j,x,y,DEEP33_HP.pink,{...DEEP33_HEXAGON,r:DEEP33_R.mob,tint:'#ff7c80',weakEnabled:false,attacks:[deep33MobAttack(i*2+j)]}));
  enemies.push(...a.cyan.map(([x,y],j)=>({...c7Restrict('cyan-'+j,'reflect',j,x,y,[],DEEP33_HP.cyan,{r:DEEP33_R.mob}),attacks:[deep33MobAttack(i*2+j+4)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP33_HP.mid,[],deep33Attacks.mid(),{...DEEP33_HEXAGON,r:DEEP33_R.mid,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第33層の守護者',...a.boss.at,DEEP33_HP.boss[i-3],'#385723',deep33Attacks.boss[i-3](),{...DEEP33_HEXAGON,r:DEEP33_R.boss,...weakOf(a.boss.weak)}));
  return deepArea(i,33,{enemies,gimmicks:{warps:c7Warps(...a.warps),slowFloors:a.floor.map(([x,y])=>({x,y,r:32}))}});
 })});

// ---- 第34層：重力バリア・フレアピラー・パワーエリアショット（120）・ドクロ（防御ダウン5）・直殴り倍率アップ（30） ----
// 全ての敵が四角（ユーザー指定）。パワーエリアショットは simulation.js 末尾（ステージキー powerAreaShot）。エリアの大きさは中ぐらい＝半径115。
// 青＝毎ターンフレアピラー（図の大きい円＝重力バリア230）。倒せず、他の敵が全滅すると撤退する。
// 黄色＝倒すとドクロで中ボス・ボスの防御ダウン（5倍・2ターン継続）。撤退の時は発動しない。
// 召喚敵（召）＝毎ターン黄色敵を蘇生する。黄色敵がいないエリアでは何もしない（ユーザー指定）。黄色・召喚敵も、他の敵が全滅すると撤退する。
// 中ボスは上と左の弱点（ターンごとに交互）、ボス1は下、ボス2は上の弱点。
// HP：パワーエリア（120倍）の中からの攻撃が通る前提の仮の値。
// blue／yellow／summon=[x,y]、pink=[x,y,重力バリアの半径（なし＝0）]、mid／boss={at,weak}。
const DEEP34_R={mob:42,yellow:33,summon:24,mid:82,boss:88},DEEP34_G=107;
const DEEP34_HP={pink:3000000,yellow:100000,mid:94000000,boss:[144000000,200000000]};
const deep34Flare=()=>({kind:'flarePillar',minCount:3,maxCount:5,aimed:2,radius:140,pillarCount:1,flareDamage:1500,countdown:1,interval:1});
const deep34MobAttack=n=>[
 ()=>c7Attack('crossLaser',{bounces:2,mult:.17,countdown:1,interval:2}),
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:1,interval:3}),
 ()=>c7Attack('wayLaser',{count:12,mult:.14,countdown:2,interval:3}),
 ()=>c7Attack('pierce',{count:7,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('poisonMeteor',{count:4,mult:.16,countdown:3,interval:3})
][n%6]();
const deep34Attacks={
 mid:()=>[c7Attack('spread',{ways:24,volleys:2,mult:.13,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:2,interval:3}),c7Attack('meteor',{count:7,mult:.18,countdown:2,interval:2}),c7Attack('explosion',{radius:190,maxHits:4,mult:.21,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('homing',{count:18,mult:.17,countdown:1,interval:2}),c7Attack('scramble',{mult:.19,countdown:2,interval:3}),c7Attack('dropBomb',{count:6,radius:130,mult:.21,countdown:3,interval:3}),c7Attack('wayLaser',{count:20,mult:.15,countdown:2,interval:2})],
  ()=>[c7Attack('reflectLaser',{bounces:4,mult:.2,countdown:1,interval:2}),c7Attack('poisonSpread',{ways:22,volleys:3,mult:.11,countdown:2,interval:3}),c7Attack('vibration',{radius:230,push:90,mult:.21,countdown:3,interval:3}),c7Attack('pierce',{count:16,mult:.19,countdown:2,interval:2})]
 ]
};
const deep34Layouts=[
 {blue:[[75,70]],pink:[[520,88,DEEP34_G],[442,330,0],[548,497,0]],yellow:[],summon:[[357,423]]},
 {blue:[[546,665]],pink:[[428,507,0]],yellow:[[348,436]],summon:[[54,58],[320,192],[205,308]],mid:{at:[204,191],weak:['U','L'],g:158}},
 {blue:[[75,670]],pink:[[149,135,DEEP34_G],[233,215,DEEP34_G],[444,489,0],[444,670,0]],yellow:[],summon:[[360,457]]},
 {blue:[[546,70]],pink:[[207,175,0]],yellow:[[378,255]],summon:[[207,318],[336,521]],boss:{at:[207,520],weak:['D']}},
 {blue:[[550,75]],pink:[[245,507,DEEP34_G],[160,599,DEEP34_G]],yellow:[[366,244],[471,586]],summon:[[125,124],[181,345]],boss:{at:[233,226],weak:['U']}}
];
pushDeep({id:'34',category:'deep',floor:34,name:'第34層',directMultiplier:15,powerAreaShot:{multiplier:120,radius:115},
 gimmickOrder:['重力バリア','フレアピラー','パワーエリアショット（120倍）','防御ダウン（5倍）','直殴り倍率アップ（15倍）'],
 waves:deep34Layouts.map((a,i)=>{
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,r:DEEP34_R.mob,weakEnabled:false,...extra});
  const target=a.mid?'mid':'boss',yellowKeys=a.yellow.map((_,j)=>'yellow-'+j);
  const enemies=a.pink.map(([x,y,g],j)=>mob('pink',j,x,y,DEEP34_HP.pink,{tint:'#ff7c80',...(g?{gravity:g}:{}),attacks:[deep34MobAttack(i*2+j)]}));
  enemies.push(...a.yellow.map(([x,y],j)=>mob('yellow',j,x,y,DEEP34_HP.yellow,{r:DEEP34_R.yellow,tint:'#fadd06',retreatWhenAlone:true,
   skullEffects:[{type:'defenseDown',targets:[target],multiplier:5,durationTurns:2,notOnRetreat:true}],attacks:[deep34MobAttack(i*2+j+3)]})));
  enemies.push(...a.blue.map(([x,y],j)=>mob('blue',j,x,y,1e12,{tint:'#2e75b6',gravity:230,cannotBeDefeated:true,retreatWhenAlone:true,attacks:[deep34Flare()]})));
  enemies.push(...a.summon.map(([x,y],j)=>mob('summon',j,x,y,1e12,{r:DEEP34_R.summon,tint:'#c7ae31',summoner:true,retreatWhenAlone:true,
   attacks:yellowKeys.length?[{kind:'revive',targets:yellowKeys,countdown:1,interval:1}]:[]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP34_HP.mid,a.mid.weak.map(side=>c9Ang[side]),deep34Attacks.mid(),{...DEEP_SQUARE,r:DEEP34_R.mid,tint:'#4472c4',gravity:a.mid.g,...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第34層の守護者',...a.boss.at,DEEP34_HP.boss[i-3],'#bf9000',deep34Attacks.boss[i-3](),{...DEEP_SQUARE,r:DEEP34_R.boss,...weakOf(a.boss.weak)}));
  return deepArea(i,34,{enemies,gimmicks:{}});
 })});

// 第35〜37層（12/23・ユーザーの設計図どおり。敵の半径は図の円を盤面へ換算した値）。
// ---- 第35層：地雷・ウィンド（毒霧）・透明パネル・防御ダウン（3）・直殴り倍率アップ（25） ----
// 全ての敵が四角（ユーザー指定）。図の枠付きの敵＝開幕から透明。透明パネルを踏むと、全ての敵の透明／不透明が入れ替わる。
// 召喚敵（召）＝毎ターン地雷を6つ撒く。倒せず、他の敵が全滅すると撤退する。中ボス・ボス＝毎ターン毒霧（攻撃パターン4つのうち1つ）。どちらも弱点なし。
// 薄紫＝蘇生敵（図の黄色の位置に弱点）：毎ターン、倒れた他の蘇生敵から1体を蘇生。ボス戦では全て倒すとクロスドクロでボスの防御が3倍ダウン。
// HP：直殴り25倍（ボス戦は防御ダウン3倍も）の火力から決めた仮の値。
// pink=[x,y,透明]、purple=[x,y,弱点の向き,透明]、trans／summon=[x,y]、mid／boss={at}。
const DEEP35_R={mob:42,summon:24,mid:86,boss:107};
const DEEP35_HP={pink:80000,purple:150000,mid:800000,boss:[3600000,4500000]};
const deep35Fog=()=>c7Attack('poisonFog',{countdown:1,interval:1});
const deep35MobAttack=n=>[
 ()=>c7Attack('reflectLaser',{bounces:3,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:3,interval:3}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:1,interval:2}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('pierce',{count:7,mult:.16,countdown:1,interval:3})
][n%7]();
const deep35Attacks={
 mid:()=>[deep35Fog(),c7Attack('crossLaser',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('dropBomb',{count:5,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:2})],
 boss:[
  ()=>[deep35Fog(),c7Attack('wayLaser',{count:20,mult:.15,countdown:1,interval:2}),c7Attack('meteor',{count:8,mult:.19,countdown:2,interval:3}),c7Attack('scramble',{mult:.19,countdown:2,interval:2})],
  ()=>[deep35Fog(),c7Attack('pierce',{count:15,mult:.19,countdown:1,interval:2}),c7Attack('vibration',{radius:240,push:90,mult:.21,countdown:3,interval:3}),c7Attack('reflectCross',{bounces:4,mult:.2,countdown:2,interval:2})]
 ]
};
const deep35Layouts=[
 {pink:[[224,98],[370,98],[224,219],[370,219],[224,341,1],[370,341,1]],purple:[],trans:[[130,154],[467,154],[131,284],[467,284]],summon:[[568,58]]},
 {pink:[],purple:[[303,195,'U',1],[114,670,'U'],[303,670,'U',1],[491,670,'U']],trans:[[303,86],[221,281],[385,281]],summon:[[55,58]]},
 {pink:[],purple:[[309,180,'D',1],[112,361,'R',1],[505,361,'L',1],[309,545,'U',1]],trans:[[157,219],[456,219],[157,505],[456,505]],summon:[[565,677]],mid:{at:[309,361]}},
 {pink:[[309,417]],purple:[[72,365,'U',1],[545,365,'U',1],[309,513,'D']],trans:[[73,119],[545,119],[309,676]],summon:[[59,688]],boss:{at:[309,219]}},
 {pink:[[369,468,1],[369,589,1]],purple:[[73,156,'R',1],[244,156,'L']],trans:[[161,73],[506,104],[159,241],[562,627]],summon:[[564,58]],boss:{at:[209,541]}}
];
pushDeep({id:'35',category:'deep',floor:35,name:'第35層',directMultiplier:25,
 gimmickOrder:['地雷','ウィンド','透明パネル','ボス弱点なし','防御ダウン（3倍）','直殴り倍率アップ（25倍）'],extraGimmicks:['ボス弱点なし'],hideGimmicks:['一部のボスは弱点なし'],
 waves:deep35Layouts.map((a,i)=>{
  const purpleKeys=a.purple.map((_,j)=>'purple-'+j),noWeak={weakEnabled:false,weakPoint:null,noWeak:true};
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,r:DEEP35_R.mob,weakEnabled:false,...extra});
  const hide=on=>on?{startTransparent:true,stealthManaged:true}:{};
  const enemies=a.pink.map(([x,y,t],j)=>mob('pink',j,x,y,DEEP35_HP.pink,{tint:'#ff7c80',...hide(t),attacks:[deep35MobAttack(i*2+j)]}));
  enemies.push(...a.purple.map(([x,y,side,t],j)=>mob('purple',j,x,y,DEEP35_HP.purple,{tint:'#cc99ff',weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:15},...hide(t),...(a.boss?{crossSkull:'deep35Def'}:{}),
   attacks:[{kind:'revive',targets:purpleKeys.filter(k=>k!==purpleKeys[j]),limit:1,countdown:1,interval:1},deep35MobAttack(i*2+j+3)]})));
  enemies.push(...a.summon.map(([x,y],j)=>mob('summon',j,x,y,1e12,{r:DEEP35_R.summon,tint:'#c7ae31',summoner:true,cannotBeDefeated:true,retreatWhenAlone:true,attacks:[deep17Mines(6,1)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP35_HP.mid,[],deep35Attacks.mid(),{...DEEP_SQUARE,r:DEEP35_R.mid,tint:'#4472c4',...noWeak}));
  if(a.boss)enemies.push(c7Boss('第35層の守護者',...a.boss.at,DEEP35_HP.boss[i-3],'#7030a0',deep35Attacks.boss[i-3](),{...DEEP_SQUARE,r:DEEP35_R.boss,...noWeak}));
  return deepArea(i,35,{enemies,...(a.boss?{crossSkulls:[{id:'deep35Def',members:purpleKeys,effects:[{type:'defenseDown',targets:['boss'],multiplier:3}]}]}:{}),
   gimmicks:{transPanels:c8Panels(a.trans)}});
 })});

// ---- 第36層：ダメージライン・フレアピラー・ブロック（青文字）・パワーチェンジウォール（1／15／30）・直殴り倍率アップ（40）・弱点倍率アップ（6） ----
// 全ての敵が四角（ユーザー指定）。赤い十字敵だけは図どおり十字形で、毎ターン太い十字レーザーのみ放つ。
// 青＝常に透明。毎ターンフレアピラー2〜4本（1本はキャラを狙う・大きさは中＝半径125）。倒せず、他の敵が全滅すると撤退する。
// オレンジ・中ボス・ボスの弱点は図の黄色の位置（2か所はターンごとに交互）。ダメージラインの端は灰色＝銀（奇数ターン）。
// HP：直殴り40倍×PCW（最大30倍）×弱点の火力から決めた仮の値。
// blue／pink／cross=[x,y]、orange=[x,y,弱点の向き]、mid／boss={at,weak}、blocks=[x,y,幅,高さ]、lines=[x1,y1,x2,y2]。
const DEEP36_R={mob:42,orange:75,mid:79,boss:92};
const DEEP36_HP={pink:4000000,cross:5400000,orange:16000000,mid:84000000,boss:[143000000,225000000]};
const deep36Flare=()=>({kind:'flarePillar',minCount:2,maxCount:4,aimed:1,radius:125,pillarCount:1,flareDamage:1500,countdown:1,interval:1});
const deep36MobAttack=n=>[
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('poisonMeteor',{count:4,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:1,interval:3}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:2,interval:2})
][n%5]();
const deep36OrangeAttacks=n=>[
 ()=>[c7Attack('wayLaser',{count:14,mult:.15,countdown:1,interval:2}),c7Attack('meteor',{count:5,mult:.18,countdown:2,interval:3})],
 ()=>[c7Attack('homing',{count:12,mult:.16,countdown:2,interval:2}),c7Attack('explosion',{radius:180,maxHits:3,mult:.2,countdown:3,interval:3})],
 ()=>[c7Attack('reflectLaser',{bounces:3,mult:.18,countdown:1,interval:2}),c7Attack('spread',{ways:20,volleys:2,mult:.12,countdown:2,interval:3})]
][n%3]();
const deep36Attacks={
 mid:()=>[c7Attack('pierce',{count:12,mult:.18,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:2,interval:3}),c7Attack('poisonBomb',{radius:220,maxHits:2,mult:.2,countdown:3,interval:3}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:2})],
 boss:[
  ()=>[c7Attack('scramble',{mult:.19,countdown:1,interval:2}),c7Attack('dropBomb',{count:6,radius:130,mult:.21,countdown:2,interval:3}),c7Attack('spread',{ways:26,volleys:3,mult:.12,countdown:2,interval:2}),c7Attack('crossLaser',{bounces:3,mult:.21,countdown:3,interval:3})],
  ()=>[c7Attack('wayLaser',{count:22,mult:.15,countdown:1,interval:2}),c7Attack('homing',{count:18,mult:.17,countdown:2,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:3,interval:3}),c7Attack('explosion',{radius:210,maxHits:4,mult:.22,countdown:2,interval:3})]
 ]
};
const deep36Layouts=[
 {blue:[[310,70]],pink:[[73,134],[547,134],[326,257],[547,670]],cross:[],orange:[],blocks:[[28,28,564,65],[28,302,65,179]],lines:[[37,190,583,190],[37,503,583,503]]},
 {blue:[[548,670]],pink:[],cross:[[548,73],[123,203]],orange:[],mid:{at:[178,569],weak:['L','D']},blocks:[[28,28,182,56],[534,352,58,360]],lines:[[133,32,133,668],[488,32,488,668]]},
 {blue:[[74,70]],pink:[],cross:[],orange:[[515,103,'D'],[515,637,'U']],blocks:[[28,28,179,55],[206,657,126,55]],lines:[[397,36,397,674],[37,359,583,359]]},
 {blue:[[72,670]],pink:[[131,123],[219,214],[266,552]],cross:[],orange:[],boss:{at:[415,551],weak:['R','D']},blocks:[[527,160,65,177],[28,367,65,179],[28,657,195,55]],lines:[[37,353,583,353]]},
 {blue:[[257,670]],pink:[],cross:[[296,375],[73,666]],orange:[[107,111,'D']],boss:{at:[445,371],weak:['U','D']},blocks:[[28,28,105,54],[284,28,124,54],[529,177,63,380],[166,658,184,54]],lines:[[209,37,209,675]]}
];
pushDeep({id:'36',category:'deep',floor:36,name:'第36層',directMultiplier:40,weakMultiplier:6,powerChangeMultipliers:[1,8,40],
 gimmickOrder:['ダメージライン','フレアピラー','ブロック','パワーチェンジウォール','直殴り倍率アップ（40倍）','弱点倍率アップ（6倍）'],
 waves:deep36Layouts.map((a,i)=>{
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,r:DEEP36_R.mob,weakEnabled:false,...extra});
  const enemies=a.pink.map(([x,y],j)=>mob('pink',j,x,y,DEEP36_HP.pink,{tint:'#ff7c80',attacks:[deep36MobAttack(i*2+j)]}));
  enemies.push(...a.cross.map(([x,y],j)=>mob('cross',j,x,y,DEEP36_HP.cross,{shape:'cruciform',sides:4,tint:'#c00000',attacks:[c7Attack('plusLaser',{hits:2,width:84,mult:.18,countdown:1,interval:1})]})));
  enemies.push(...a.orange.map(([x,y,side],j)=>mob('orange',j,x,y,DEEP36_HP.orange,{r:DEEP36_R.orange,tint:'#ed7d31',weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:16},attacks:deep36OrangeAttacks(i+j)})));
  enemies.push(...a.blue.map(([x,y],j)=>mob('blue',j,x,y,1e12,{tint:'#2e75b6',startTransparent:true,stealthManaged:true,cannotBeDefeated:true,retreatWhenAlone:true,attacks:[deep36Flare()]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP36_HP.mid,a.mid.weak.map(side=>c9Ang[side]),deep36Attacks.mid(),{...DEEP_SQUARE,r:DEEP36_R.mid,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第36層の守護者',...a.boss.at,DEEP36_HP.boss[i-3],'#c00000',deep36Attacks.boss[i-3](),{...DEEP_SQUARE,r:DEEP36_R.boss,...weakOf(a.boss.weak)}));
  return deepArea(i,36,{enemies,gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),damageLines:a.lines.map(([x1,y1,x2,y2])=>({...damageLine(x1,y1,x2,y2),damage:1000}))}});
 })});

// ---- 第37層：ダメージウォール・減速壁（各2面・位置はエリアごとに変わる）・貫通制限・ブロック（青文字）・ランチャーパネル・弱点移動・直殴り倍率アップ（30）・弱点倍率アップ（10） ----
// 制限敵（灰・貫通制限＝円。自己蘇生なし）以外は四角（12/23 ユーザー指定）。図の制限敵の後ろの濃い灰色＝ブロック（第36層のブロックと同じ色）。ピンクの四角＝ランチャーパネル。
// 薄紫＝蘇生敵：毎ターン、倒れた他の敵（制限敵も含む。中ボス・ボス以外）から1体を蘇生。
// 道中3・ボス戦は蘇生敵を全て倒すとクロスドクロで中ボス・ボスに弱点を付与。弱点は図の番号の順（1が最初）で、弱点に当てるたびに次の位置へ移る。ボス2は図の弱点が1か所だけなので移動しない。
// HP：直殴り30倍×弱点10倍の火力から決めた仮の値。
// purple／gray／launch=[x,y]、mid／boss={at,weak=番号順の向き}、blocks=[x,y,幅,高さ]、wall＝ダメージウォールの2面（残りの2面が減速壁）。
const DEEP37_R={mob:42,mid:89,boss:92};
const DEEP37_HP={purple:120000,gray:120000,mid:5000000,boss:[8000000,9000000]};
const deep37MobAttack=n=>[
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('homing',{count:8,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:2,interval:3}),
 ()=>c7Attack('wayLaser',{count:10,mult:.14,countdown:3,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:14,volleys:2,mult:.11,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:1,interval:3})
][n%7]();
const deep37Attacks={
 mid:()=>[c7Attack('explosion',{radius:200,maxHits:4,mult:.21,countdown:2,interval:3}),c7Attack('wayLaser',{count:18,mult:.15,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:7,mult:.18,countdown:3,interval:3}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:2})],
 boss:[
  ()=>[c7Attack('reflectLaser',{bounces:4,mult:.2,countdown:1,interval:2}),c7Attack('dropBomb',{count:6,radius:130,mult:.21,countdown:2,interval:3}),c7Attack('spread',{ways:26,volleys:3,mult:.12,countdown:2,interval:2}),c7Attack('poisonBomb',{radius:230,maxHits:2,mult:.2,countdown:3,interval:3})],
  ()=>[c7Attack('homing',{count:18,mult:.17,countdown:1,interval:2}),c7Attack('scramble',{mult:.2,countdown:2,interval:2}),c7Attack('vibration',{radius:230,push:90,mult:.21,countdown:2,interval:3}),c7Attack('meteor',{count:9,mult:.19,countdown:3,interval:3})]
 ]
};
const deep37Layouts=[
 {purple:[[123,127],[476,127],[300,356]],gray:[],blocks:[],launch:[[301,132],[133,270],[473,270]],wall:['top','bottom']},
 {purple:[[500,146],[119,592]],gray:[[306,178],[306,257],[306,336],[306,416],[306,496],[306,575]],blocks:[[276,126,61,498]],launch:[[501,68],[120,669]],wall:['left','right']},
 {purple:[[120,121],[512,632]],gray:[[300,237],[300,504]],mid:{at:[300,370],weak:['L','R']},blocks:[[269,184,62,373]],launch:[[474,172],[151,569]],wall:['top','right']},
 {purple:[[309,127],[309,614]],gray:[[169,386],[449,386]],boss:{at:[309,386],weak:['D','U']},blocks:[[115,357,389,55]],launch:[[107,87],[419,211],[196,551],[524,650]],wall:['left','bottom']},
 {purple:[[308,378],[81,457],[538,457],[308,670]],gray:[],boss:{at:[310,187],weak:['U']},blocks:[],launch:[[310,62],[79,567],[543,567]],wall:['bottom','right']}
];
pushDeep({id:'37',category:'deep',floor:37,name:'第37層',directMultiplier:30,weakMultiplier:12,
 gimmickOrder:['ダメージウォール','減速壁','貫通制限','ブロック','ランチャーパネル','弱点移動','直殴り倍率アップ（30倍）','弱点倍率アップ（12倍）'],
 waves:deep37Layouts.map((a,i)=>{
  const purpleKeys=a.purple.map((_,j)=>'purple-'+j),holder=a.mid||a.boss,target=a.mid?'mid':'boss';
  const big={weakEnabled:false,weakPoint:null,...(holder?.weak.length>1?{weakMoveOnHit:true}:{})};
  const enemies=a.purple.map(([x,y],j)=>c8Mob(purpleKeys[j],j,x,y,DEEP37_HP.purple,{...DEEP_SQUARE,r:DEEP37_R.mob,tint:'#cc99ff',weakEnabled:false,...(holder?{crossSkull:'deep37Weak'}:{}),
   attacks:[{kind:'revive',targets:'others',limit:1,countdown:1,interval:1},deep37MobAttack(i*2+j)]}));
  enemies.push(...a.gray.map(([x,y],j)=>({...c7Restrict('gray-'+j,'pierce',j,x,y,[],DEEP37_HP.gray,{r:DEEP37_R.mob}),attacks:[deep37MobAttack(i+j+3)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP37_HP.mid,[],deep37Attacks.mid(),{...DEEP_SQUARE,r:DEEP37_R.mid,tint:'#4472c4',...big}));
  if(a.boss)enemies.push(c7Boss('第37層の守護者',...a.boss.at,DEEP37_HP.boss[i-3],'#1f4e79',deep37Attacks.boss[i-3](),{...DEEP_SQUARE,r:DEEP37_R.boss,...big}));
  const angles=holder?.weak.map(side=>c9Ang[side]);
  return deepArea(i,37,{enemies,...(holder?{crossSkulls:[{id:'deep37Weak',members:purpleKeys,effects:[{type:'grantWeak',targets:[target],angle:angles[0],angles,radius:16}]}]}:{}),
   gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),launchers:c8Panels(a.launch),walls:a.wall.map(side=>c6Wall(side)),slowWalls:['top','right','bottom','left'].filter(side=>!a.wall.includes(side)).map(c6Slow)}});
 })});

// 第38〜40層（12/23・ユーザーの設計図どおり。敵の半径は図の円を盤面へ換算した値）。
// ---- 第38層：地雷・減速壁（4面）・リング（青1／黄5／赤20）・ハート無し・ボス弱点なし・HP共有・防御ダウン（4）・直殴り倍率アップ（60） ----
// 全ての敵が四角（ユーザー指定）。中ボス・ボスは弱点なし。ピンクの四角＝回復パネル。
// 道中2・ボス戦は、雑魚（ピンク・オレンジ）を全て倒すとクロスドクロで緑（HP共有）を召喚。緑が受けたダメージは中ボス・ボスにもそのまま入る。緑は倒せる。
// 召喚敵（召）＝毎ターン地雷を5つ撒き、緑がいる間は緑の防御を4倍ダウンさせる。倒せず、他の敵が全滅すると撤退する。
// HP：直殴り60倍×リング（最大20倍）×緑の防御ダウンの火力から決めた仮の値。
// pink／green／heart／summon=[x,y]、orange=[x,y,弱点の向き]、mid／boss={at}。
const DEEP38_R={mob:42,orange:67,summon:24,mid:82,boss:112};
const DEEP38_HP={pink:6000000,orange:20000000,green:[40000000,45000000,50000000],mid:120000000,boss:[200000000,300000000]}; // green＝道中2／ボス1／ボス2
const deep38MobAttack=n=>[
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:3,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:3,interval:3}),
 ()=>c7Attack('pierce',{count:7,mult:.16,countdown:1,interval:3}),
 ()=>c7Attack('poisonMeteor',{count:4,mult:.16,countdown:2,interval:3})
][n%6]();
const deep38OrangeAttacks=n=>[
 ()=>[c7Attack('wayLaser',{count:14,mult:.15,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:115,mult:.19,countdown:2,interval:3})],
 ()=>[c7Attack('homing',{count:12,mult:.16,countdown:2,interval:2}),c7Attack('crossLaser',{bounces:2,mult:.18,countdown:1,interval:3})]
][n%2]();
const deep38Attacks={
 mid:()=>[c7Attack('meteor',{count:7,mult:.18,countdown:1,interval:2}),c7Attack('spread',{ways:24,volleys:2,mult:.13,countdown:2,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:2,interval:3}),c7Attack('poisonBomb',{radius:220,maxHits:2,mult:.2,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('homing',{count:18,mult:.17,countdown:1,interval:2}),c7Attack('dropBomb',{count:6,radius:130,mult:.21,countdown:2,interval:3}),c7Attack('wayLaser',{count:22,mult:.15,countdown:2,interval:2}),c7Attack('explosion',{radius:210,maxHits:4,mult:.22,countdown:3,interval:3})],
  ()=>[c7Attack('scramble',{mult:.2,countdown:1,interval:2}),c7Attack('pierce',{count:16,mult:.19,countdown:2,interval:2}),c7Attack('vibration',{radius:240,push:90,mult:.21,countdown:3,interval:3}),c7Attack('poisonSpread',{ways:22,volleys:3,mult:.11,countdown:2,interval:3})]
 ]
};
const deep38Layouts=[
 {pink:[],orange:[[524,95,'D'],[97,268,'R']],green:[],heart:[[388,380]],summon:[[525,243],[246,268]]},
 {pink:[[312,122],[312,258]],orange:[],green:[[131,525],[492,525]],heart:[[124,186],[492,186]],summon:[[313,678]],mid:{at:[312,524]}},
 {pink:[[302,172],[302,585]],orange:[[150,370,'R'],[455,370,'L']],green:[],heart:[[126,126],[479,598]],summon:[[303,369]]},
 {pink:[[130,468],[483,468],[130,625],[483,625]],orange:[],green:[[174,70],[462,316]],heart:[[308,418],[308,650]],summon:[[57,57],[564,57]],boss:{at:[308,211]}},
 {pink:[[470,444],[143,444],[307,615]],orange:[[310,95,'D']],green:[[310,241],[457,364],[171,553]],heart:[[114,220],[502,220]],summon:[[308,688]],boss:{at:[308,443]}}
];
pushDeep({id:'38',category:'deep',floor:38,name:'第38層',directMultiplier:60,noHeart:true,ringMultipliers:[1,10,30],
 gimmickOrder:['地雷','減速壁','リング','ハート無し','ボス弱点なし','防御ダウン（4倍）','直殴り倍率アップ（60倍）'],extraGimmicks:['ボス弱点なし'],hideGimmicks:['一部のボスは弱点なし'],
 waves:deep38Layouts.map((a,i)=>{
  const target=a.mid?'mid':'boss',noWeak={weakEnabled:false,weakPoint:null,noWeak:true},greenKeys=a.green.map((_,j)=>'green-'+j),skull=a.green.length?{crossSkull:'deep38Share'}:{};
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,r:DEEP38_R.mob,weakEnabled:false,...extra});
  const enemies=a.pink.map(([x,y],j)=>mob('pink',j,x,y,DEEP38_HP.pink,{tint:'#ff7c80',...skull,attacks:[deep38MobAttack(i*2+j)]}));
  enemies.push(...a.orange.map(([x,y,side],j)=>mob('orange',j,x,y,DEEP38_HP.orange,{r:DEEP38_R.orange,tint:'#ed7d31',weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:16},...skull,attacks:deep38OrangeAttacks(i+j)})));
  enemies.push(...a.summon.map(([x,y],j)=>mob('summon',j,x,y,1e12,{r:DEEP38_R.summon,tint:'#c7ae31',summoner:true,cannotBeDefeated:true,retreatWhenAlone:true,
   attacks:[deep17Mines(5,1),...(greenKeys.length?[{kind:'effect',needs:greenKeys,countdown:1,interval:1,effects:[{type:'defenseDown',targets:greenKeys,multiplier:4}]}]:[])]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP38_HP.mid,[],deep38Attacks.mid(),{...DEEP_SQUARE,r:DEEP38_R.mid,tint:'#4472c4',...noWeak}));
  if(a.boss)enemies.push(c7Boss('第38層の守護者',...a.boss.at,DEEP38_HP.boss[i-3],'#385723',deep38Attacks.boss[i-3](),{...DEEP_SQUARE,r:DEEP38_R.boss,...noWeak}));
  const members=[...a.pink.map((_,j)=>'pink-'+j),...a.orange.map((_,j)=>'orange-'+j)];
  return deepArea(i,38,{enemies,...(greenKeys.length?{crossSkulls:[{id:'deep38Share',members,effects:[{type:'summon',keys:greenKeys}]}],
   reserves:a.green.map(([x,y],j)=>mob('green',j,x,y,DEEP38_HP.green[a.mid?0:i-2],{tint:'#548235',hpShare:[target],retreatWhenShareDead:true,attacks:[deep38MobAttack(i+j+2)]}))}:{}),
   gimmicks:{slowWalls:['left','right','top','bottom'].map(c6Slow),hearts:a.heart.map(([x,y])=>({x,y,r:26}))}});
 })});

// ---- 第39層：ワープ・地雷・反射制限・バニッシュボックス・防御ダウン（5）・直殴り倍率アップ（40）・弱点倍率アップ（15） ----
// 制限敵（水色・反射制限＝円）以外は八角形、青だけ五角形（ユーザー指定）。
// 薄紫＝蘇生敵：2ターンごとに他の敵を1体ずつ蘇生（弱点は内部）。グレー＝毎ターン図の破線の位置と往復し、倒れた他のグレーを蘇生。
// 青＝常に透明。毎ターン地雷を6つ撒き、黄色がいるエリアでは倒れた黄色を1〜2体ずつ蘇生。倒せず、他の敵が全滅すると撤退する。
// 黄色＝ドクロ：倒すと中ボス・ボスの防御が5倍ダウン（倒したターン＋2ターン。第34層と同じ数え方）。
// ボス戦は蘇生敵（グレー・薄紫）を全て倒すとクロスドクロでボスに弱点（内部）を付与し、黄色と青を召喚する。
// HP：直殴り40倍×弱点15倍×防御ダウン5倍の火力から決めた仮の値。
// cyan／blue／purple／yellow=[x,y]、gray=[x,y,弱点の向き,移動先x,移動先y]、mid／boss={at}、vanish=[x,y,幅,高さ]、warps=[[入口],[出口]]。
const DEEP39_R={mob:42,gray:50,yellow:32,mid:76,boss:92};
const DEEP39_HP={cyan:200000,purple:750000,gray:[800000,800000],yellow:50000,mid:14000000,boss:[22000000,34000000]}; // gray＝道中2／ボス1（ボス戦は同じターンに2体とも倒す必要があるので低め）
const DEEP39_OCTAGON={shape:'polygon',sides:8};
const deep39MobAttack=n=>[
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:1,interval:2}),
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:3,interval:3}),
 ()=>c7Attack('wayLaser',{count:12,mult:.14,countdown:2,interval:3}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.17,countdown:1,interval:3})
][n%7]();
const deep39Attacks={
 mid:()=>[c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('explosion',{radius:200,maxHits:4,mult:.21,countdown:3,interval:3}),c7Attack('reflectLaser',{bounces:4,mult:.19,countdown:2,interval:2}),c7Attack('spread',{ways:24,volleys:2,mult:.13,countdown:2,interval:3})],
 boss:[
  ()=>[c7Attack('wayLaser',{count:22,mult:.15,countdown:1,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:2,interval:3}),c7Attack('scramble',{mult:.2,countdown:2,interval:2}),c7Attack('dropBomb',{count:6,radius:130,mult:.21,countdown:3,interval:3})],
  ()=>[c7Attack('pierce',{count:16,mult:.19,countdown:1,interval:2}),c7Attack('homing',{count:18,mult:.17,countdown:2,interval:2}),c7Attack('reflectCross',{bounces:4,mult:.2,countdown:3,interval:3}),c7Attack('poisonBomb',{radius:230,maxHits:2,mult:.2,countdown:2,interval:3})]
 ]
};
const deep39Layouts=[
 {cyan:[[305,103],[305,513]],blue:[[498,120]],purple:[[305,308]],gray:[],yellow:[],vanish:[[243,194,124,228],[107,284,124,64],[384,284,123,64]],warps:[[[182,104],[559,357]],[[61,370],[456,465]],[[469,204],[176,527]]]},
 {cyan:[],blue:[[306,83]],purple:[],gray:[[484,128,'U',138,128],[138,604,'D',484,604]],yellow:[],vanish:[[271,129,75,473],[353,241,148,52],[116,438,148,53]],warps:[[[400,76],[213,662]],[[549,270],[197,395]],[[411,348],[68,468]]]},
 {cyan:[[309,80],[92,650],[524,650]],blue:[[515,103]],purple:[],gray:[],yellow:[[310,211],[112,404],[499,405],[311,678]],mid:{at:[309,405]},vanish:[[275,28,68,285],[28,373,184,65],[407,373,185,65],[275,497,68,98]],warps:[[[219,319],[475,572]],[[393,313],[222,490]],[[141,229],[396,480]]]},
 {cyan:[[310,212],[310,492]],blue:[[309,666]],purple:[],gray:[[98,111,'R',98,642],[518,631,'L',518,119]],yellow:[[119,78],[482,666]],boss:{at:[310,352]},vanish:[[172,28,69,136],[28,342,170,65],[424,300,168,66],[368,576,68,136]],warps:[[[444,208],[166,494]],[[167,289],[454,422]],[[310,123],[313,578]]]},
 {cyan:[],blue:[[83,326]],purple:[[100,124],[524,125],[310,637]],gray:[],yellow:[[311,79],[78,662],[532,660]],boss:{at:[309,231]},vanish:[[274,28,76,96],[28,201,164,62],[425,200,167,62],[274,333,76,212]],warps:[[[63,394],[386,392]],[[147,395],[470,394]],[[231,398],[554,396]]]}
];
pushDeep({id:'39',category:'deep',floor:39,name:'第39層',directMultiplier:40,weakMultiplier:10,
 gimmickOrder:['ワープ','地雷','反射制限','バニッシュボックス','防御ダウン（5倍）','直殴り倍率アップ（40倍）','弱点倍率アップ（10倍）'],
 waves:deep39Layouts.map((a,i)=>{
  const target=a.mid?'mid':'boss',inner={weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:15},hold=a.boss?{crossSkull:'deep39Weak'}:{},yellowKeys=a.yellow.map((_,j)=>'yellow-'+j),grayKeys=a.gray.map((_,j)=>'gray-'+j);
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP39_OCTAGON,r:DEEP39_R.mob,weakEnabled:false,...extra});
  const enemies=a.cyan.map(([x,y],j)=>({...c7Restrict('cyan-'+j,'reflect',j,x,y,[],DEEP39_HP.cyan,{r:DEEP39_R.mob,tint:'#66ffff'}),attacks:[deep39MobAttack(i*2+j)]}));
  enemies.push(...a.purple.map(([x,y],j)=>mob('purple',j,x,y,DEEP39_HP.purple,{tint:'#cc99ff',...inner,...hold,attacks:[{kind:'revive',targets:'others',limit:1,countdown:2,interval:2},deep39MobAttack(i+j+2)]})));
  enemies.push(...a.gray.map(([x,y,side,mx,my],j)=>mob('gray',j,x,y,DEEP39_HP.gray[a.boss?1:0],{r:DEEP39_R.gray,tint:'#7f7f7f',weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:15},...hold,
   attacks:[{kind:'move',path:[{x:mx,y:my}],countdown:1,interval:1},{kind:'revive',targets:grayKeys.filter(k=>k!==grayKeys[j]),limit:1,countdown:1,interval:1},deep39MobAttack(i*2+j+1)]})));
  // 黄色と青：道中は最初から、ボス戦はクロスドクロの召喚で出る
  const helpers=a.yellow.map(([x,y],j)=>mob('yellow',j,x,y,DEEP39_HP.yellow,{r:DEEP39_R.yellow,tint:'#fadd06',retreatWhenAlone:true,
   skullEffects:[{type:'defenseDown',targets:[target],multiplier:5,durationTurns:2,notOnRetreat:true}],attacks:[deep39MobAttack(i*2+j+3)]}));
  helpers.push(...a.blue.map(([x,y],j)=>mob('blue',j,x,y,1e12,{sides:5,tint:'#2e75b6',startTransparent:true,stealthManaged:true,cannotBeDefeated:true,retreatWhenAlone:true,
   attacks:[deep17Mines(6,1),...(yellowKeys.length?[{kind:'revive',targets:yellowKeys,limit:1,limitMax:2,countdown:1,interval:1}]:[])]})));
  if(!a.boss)enemies.push(...helpers);
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP39_HP.mid,[],deep39Attacks.mid(),{...DEEP39_OCTAGON,r:DEEP39_R.mid,tint:'#4472c4',...inner}));
  if(a.boss)enemies.push(c7Boss('第39層の守護者',...a.boss.at,DEEP39_HP.boss[i-3],'#bf9000',deep39Attacks.boss[i-3](),{...DEEP39_OCTAGON,r:DEEP39_R.boss,weakEnabled:false,weakPoint:null}));
  return deepArea(i,39,{enemies,...(a.boss?{reserves:helpers,crossSkulls:[{id:'deep39Weak',members:[...grayKeys,...a.purple.map((_,j)=>'purple-'+j)],
    effects:[{type:'grantWeak',targets:['boss'],internal:true,radius:16},{type:'summon',keys:helpers.map(e=>e.key)}]}]}:{}),
   gimmicks:{warps:c7Warps(...a.warps),vanishBoxes:a.vanish.map(([x,y,w,h])=>({x,y,w,h}))}});
 })});

// ---- 第40層：重力バリア・減速床・反射制限・フォトンコンテナ・直殴り倍率アップ（20）・弱点倍率アップ（24）・フォトン倍率アップ（50） ----
// 全ての敵が円（ユーザー指定）。水色＝反射制限：2ターンごとに他の制限敵を1体ずつ蘇生。制限敵の攻撃パターンは蘇生と通常攻撃の2つ。ピンク＝普通の雑魚（弱点は内部）。図の「床」＝減速床、数字＝フォトンコンテナ。
// 道中3・ボス戦は雑魚を全て倒すとクロスドクロで中ボス・ボスに弱点を付与（図の黄色の位置。2か所はターンごとに交互）。ボス2では雑魚がボスを透明化し、クロスドクロ発動時に透明を解除する。
// HP：直殴り20倍×弱点24倍×フォトン50倍の火力から決めた仮の値。
// cyan／pink=[x,y,重力]、cont=[x,y,個数]、floor=[x,y]、mid／boss={at,weak:向きの配列か'in'（内部）,g:重力}。
const DEEP40_R={cyan:31,pink:42,mid:91,boss:101};
const DEEP40_HP={cyan:[5000000,5000000],pink:[30000000,30000000],mid:100000000,boss:[150000000,200000000]}; // cyan・pink＝道中1と2／クロスドクロを持つエリア
const deep40MobAttack=n=>[
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.17,countdown:1,interval:2}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:14,volleys:2,mult:.11,countdown:2,interval:3}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:1,interval:2}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:2,interval:3})
][n%7]();
const deep40Attacks={
 mid:()=>[c7Attack('wayLaser',{count:18,mult:.15,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:7,mult:.18,countdown:2,interval:3}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:2}),c7Attack('dropBomb',{count:5,radius:120,mult:.2,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('spread',{ways:26,volleys:3,mult:.12,countdown:1,interval:2}),c7Attack('reflectLaser',{bounces:4,mult:.2,countdown:2,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:2,interval:3}),c7Attack('vibration',{radius:240,push:90,mult:.21,countdown:3,interval:3})],
  ()=>[c7Attack('homing',{count:20,mult:.17,countdown:1,interval:2}),c7Attack('scramble',{mult:.2,countdown:2,interval:2}),c7Attack('explosion',{radius:220,maxHits:4,mult:.22,countdown:3,interval:3}),c7Attack('wayLaser',{count:24,mult:.15,countdown:2,interval:3})]
 ]
};
const deep40Layouts=[
 {cyan:[[62,69,1],[560,69],[62,410],[560,410,1]],pink:[],cont:[[309,338,6]],floor:[[309,261],[209,341],[411,341],[309,415]]},
 {cyan:[[417,114,1],[513,72],[200,629,1],[104,671]],pink:[[159,315,1],[159,436,1]],cont:[[312,182,3],[312,563,3]],floor:[[136,87],[312,274],[312,375],[312,474],[449,639]]},
 {cyan:[],pink:[[309,124],[309,345]],cont:[[131,598,4],[481,598,4]],floor:[[309,234],[104,375],[524,375],[309,483],[90,675],[526,675]],mid:{at:[307,621],weak:['U'],g:192}},
 {cyan:[[66,278,1],[66,348],[477,670],[555,670,1]],pink:[],cont:[[143,353,2],[269,454,2],[556,575,2]],floor:[[231,78],[300,336],[521,272],[92,451],[444,596],[194,625]],boss:{at:[399,131],weak:['L','D'],g:250}},
 {cyan:[],pink:[[106,91,1],[515,657,1]],cont:[[431,226,4],[163,514,4]],floor:[[324,198],[163,263],[484,321],[137,398],[452,462],[284,523]],boss:{at:[306,366],weak:'in'}}
];
pushDeep({id:'40',category:'deep',floor:40,name:'第40層',directMultiplier:20,weakMultiplier:24,photonMultiplier:50,
 gimmickOrder:['重力バリア','減速床','反射制限','フォトンコンテナ','直殴り倍率アップ（20倍）','弱点倍率アップ（24倍）','フォトン倍率アップ（50倍）'],
 waves:deep40Layouts.map((a,i)=>{
  const holder=a.mid||a.boss,skull=holder?{crossSkull:'deep40Weak'}:{},pull=on=>on?{gravity:DEEP11_GRAVITY}:{},cyanKeys=a.cyan.map((_,j)=>'cyan-'+j);
  const enemies=a.cyan.map(([x,y,g],j)=>({...c7Restrict(cyanKeys[j],'reflect',j,x,y,[],DEEP40_HP.cyan[holder?1:0],{r:DEEP40_R.cyan,tint:'#66ffff',...pull(g),...skull}),
   attacks:[{kind:'revive',targets:cyanKeys.filter(k=>k!==cyanKeys[j]),limit:1,countdown:2,interval:2},deep40MobAttack(i*2+j)]}));
  enemies.push(...a.pink.map(([x,y,g],j)=>c8Mob('pink-'+j,j,x,y,DEEP40_HP.pink[holder?1:0],{r:DEEP40_R.pink,tint:'#ff7c80',weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:15,...pull(g),...skull,
   attacks:i===4?[{kind:'effect',countdown:1,interval:1,effects:[{type:'transparent',targets:['boss'],keep:true}]},deep40MobAttack(i*2+j+3)]:[deep40MobAttack(i*2+j+3)]})));
  const big={weakEnabled:false,weakPoint:null,...(holder?.g?{gravity:holder.g}:{})};
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP40_HP.mid,[],deep40Attacks.mid(),{r:DEEP40_R.mid,tint:'#4472c4',...big}));
  if(a.boss)enemies.push(c7Boss('第40層の守護者',...a.boss.at,DEEP40_HP.boss[i-3],'#7030a0',deep40Attacks.boss[i-3](),{r:DEEP40_R.boss,...big}));
  const grant=holder&&{type:'grantWeak',targets:[a.mid?'mid':'boss'],radius:16,...(holder.weak==='in'?{internal:true}:{angle:c9Ang[holder.weak[0]],angles:holder.weak.map(side=>c9Ang[side])})};
  const crossEffects=i===4?[grant,{type:'reveal',targets:['boss']}]:[grant];
  return deepArea(i,40,{enemies,...(holder?{crossSkulls:[{id:'deep40Weak',members:[...cyanKeys,...a.pink.map((_,j)=>'pink-'+j)],effects:crossEffects}]}:{}),
   gimmicks:{containers:c8Containers(a.cont),slowFloors:a.floor.map(([x,y])=>({x,y,r:32}))}});
 })});

// ---- 第41層（12/26）：ダメージウォール（4面）・地雷・ブロック（赤文字）・ワープ（青文字）・剣持ち敵（50）・全敵弱点なし・直殴り倍率アップ（20） ----
// 新攻撃「進撃」「進撃移動」（data.js の ENEMY_ATTACKS.march、attacks.js の updateEnemyMarch）：図の赤丸の地点を順番に滑って巡り、着くたびに衝撃を出す。赤丸は描かない（ユーザー指定）。
// ボス1＝進撃（四隅を巡って元の位置へ戻る）。中ボス・ボス2＝進撃移動（最後に点線円へ移る。次は逆の順番で巡って元の位置へ帰る＝Claude の仮決め）。
// 剣敵（黄色）だけ円、他は全て四角（ユーザー指定）。全ての敵に弱点なし。剣敵＝触れるとそのターンの攻撃力50倍、毎ターン地雷を5つ撒く。
// 図の小さい青丸・紫丸＝ワープ（12/26 ユーザー指定。同じ色どうしがつながる）。
// HP：直殴り20倍×剣50倍の火力から決めた仮の値。
// pink／sword=[x,y]、warps=[[入口],[出口],色（0=紫、1=青）]、mid／boss={at,points=進撃の地点（図の番号順）,to=点線円}、blocks=[x,y,幅,高さ]。
const DEEP41_R={mob:43,mid:89,boss:115};
const DEEP41_HP={pink:2800000,mid:68000000,boss:[84000000,110000000]};
const deep41March=({points,to},countdown,interval)=>({kind:'march',points:points.map(([x,y])=>({x,y})),...(to?{to:{x:to[0],y:to[1]}}:{}),countdown,interval});
const deep41MobAttack=n=>[
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('wayLaser',{count:12,mult:.14,countdown:2,interval:3}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:1,interval:3}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:1,interval:2}),
 ()=>c7Attack('poisonSpread',{ways:14,volleys:2,mult:.11,countdown:2,interval:3})
][n%7]();
const deep41Attacks={
 mid:b=>[deep41March(b,2,3),c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:3,interval:3}),c7Attack('poisonMeteor',{count:6,mult:.18,countdown:2,interval:2})],
 boss:[
  b=>[deep41March(b,2,3),c7Attack('wayLaser',{count:22,mult:.15,countdown:1,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:3,interval:3}),c7Attack('scramble',{mult:.2,countdown:2,interval:2})],
  b=>[deep41March(b,2,3),c7Attack('pierce',{count:16,mult:.19,countdown:1,interval:2}),c7Attack('explosion',{radius:210,maxHits:4,mult:.22,countdown:3,interval:3}),c7Attack('homing',{count:20,mult:.17,countdown:2,interval:2})]
 ]
};
const deep41Layouts=[
 {pink:[[73,69],[73,288],[350,311],[350,406],[548,272],[548,367]],sword:[[142,367],[548,454]],warps:[],blocks:[[28,28,133,536],[459,28,133,537]]},
 {pink:[],sword:[[304,375]],warps:[[[163,693],[452,51],1]],mid:{at:[162,581],points:[[162,692],[49,581],[453,51],[565,162]],to:[452,163]},blocks:[[194,279,221,210]]},
 {pink:[[222,288],[310,288],[399,288],[222,370],[310,370],[399,370],[222,452],[310,452],[399,452]],sword:[[73,370],[548,370]],warps:[],blocks:[[28,248,150,243],[442,249,150,242]]},
 {pink:[[205,67],[411,67],[310,145]],sword:[[311,351]],warps:[[[308,51],[311,689],1]],boss:{at:[312,556],points:[[60,681],[59,57],[558,57],[558,682]]},blocks:[[235,83,150,331]]},
 {pink:[[511,196],[344,312],[275,433],[110,550]],sword:[[391,197],[232,553]],warps:[[[55,196],[564,553],1],[[204,54],[412,689],0]],boss:{at:[412,550],points:[[564,684],[65,54]],to:[204,197]},blocks:[[231,28,157,684]]}
];
pushDeep({id:'41',category:'deep',floor:41,name:'第41層',directMultiplier:20,noWeakPoints:true,
 gimmickOrder:['ダメージウォール','地雷','ブロック','ワープ','剣持ち敵（50倍）','全敵弱点なし','直殴り倍率アップ（20倍）'],
 waves:deep41Layouts.map((a,i)=>{
  const noWeak={weakEnabled:false,weakPoint:null},square={...DEEP_SQUARE,...noWeak};
  const enemies=a.pink.map(([x,y],j)=>c8Mob('pink-'+j,j,x,y,DEEP41_HP.pink,{...square,r:DEEP41_R.mob,tint:'#ff7c80',attacks:[deep41MobAttack(i*2+j)]}));
  enemies.push(...a.sword.map(([x,y],j)=>c8Sword('sword-'+j,x,y,50,{...noWeak,r:DEEP41_R.mob,attacks:[deep17Mines(5,1)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP41_HP.mid,[],deep41Attacks.mid(a.mid),{...square,r:DEEP41_R.mid,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第41層の守護者',...a.boss.at,DEEP41_HP.boss[i-3],'#c00000',deep41Attacks.boss[i-3](a.boss),{...square,r:DEEP41_R.boss}));
  return deepArea(i,41,{enemies,gimmicks:{walls:['left','right','top','bottom'].map(side=>c6Wall(side)),blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),warps:a.warps.map(([p,q,tone])=>({...c7Warps([p,q])[0],r:24,tone}))}});
 })});

// ---- 第42層（12/26）：重力バリア・地雷・貫通制限・スピードが下がるにつれて攻撃力アップ（4／12／36）・直殴り倍率アップ（30）・弱点倍率アップ（15） ----
// 貫通制限敵だけ円、他は全て四角（ユーザー指定）。青＝常に透明、毎ターン地雷を5つ撒く。薄紫＝毎ターン他の敵（制限敵を除く）を2体蘇生。召＝3ターンごとに制限敵を1体蘇生。青・召は倒せず、他の敵が全滅すると撤退。
// 中ボス・ボスは進撃：図の赤丸（番号順）を全て巡って元の位置へ戻る。
// 弱点は図の黄色の位置（2か所はターンごとに交互）。斜めに分かれた四角＝撃種変化パネル。
// HP：直殴り30倍×減速の倍率×弱点15倍の火力から決めた仮の値。
// pink／purple／gray／blue／summon／type=[x,y]、summonG=召喚敵の重力、mid／boss={at,weak:向きの配列か'in'（内部）,g:重力,points:進撃の地点}。
const DEEP42_R={mob:42,summon:24,mid:100,boss:106};
const DEEP42_HP={pink:400000,purple:350000,gray:200000,mid:[40000000,60000000],boss:[84000000,112000000]};
const deep42MobAttack=n=>[
 ()=>c7Attack('wayLaser',{count:12,mult:.14,countdown:1,interval:2}),
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:1,interval:2}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:2,interval:3}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.17,countdown:3,interval:3})
][n%7]();
const deep42Attacks={
 mid:[
  b=>[deep41March(b,2,3),c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:3,mult:.19,countdown:3,interval:3}),c7Attack('spread',{ways:24,volleys:2,mult:.13,countdown:2,interval:2})],
  b=>[deep41March(b,2,3),c7Attack('wayLaser',{count:18,mult:.15,countdown:1,interval:2}),c7Attack('meteor',{count:7,mult:.18,countdown:2,interval:3}),c7Attack('dropBomb',{count:5,radius:120,mult:.2,countdown:3,interval:3})]
 ],
 boss:[
  b=>[deep41March(b,2,3),c7Attack('pierce',{count:16,mult:.19,countdown:1,interval:2}),c7Attack('scramble',{mult:.2,countdown:2,interval:2}),c7Attack('poisonMeteor',{count:8,mult:.19,countdown:3,interval:3})],
  b=>[deep41March(b,2,3),c7Attack('homing',{count:20,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:4,mult:.2,countdown:2,interval:2}),c7Attack('explosion',{radius:210,maxHits:4,mult:.22,countdown:3,interval:3})]
 ]
};
const deep42Layouts=[
 {pink:[[310,69],[310,216]],purple:[[310,406]],gray:[[73,370],[545,370],[310,491]],blue:[[310,314]],summon:[],type:[]},
 {pink:[],purple:[],gray:[[500,72],[224,221],[74,513],[296,670]],blue:[[545,670]],summon:[[364,240],[364,503]],summonG:152,type:[],mid:{at:[487,375],weak:['U','D'],points:[[128,375],[212,375],[340,375]]}},
 {pink:[],purple:[],gray:[[303,251],[72,411],[547,415]],blue:[[303,371]],summon:[[308,60],[302,478]],type:[[303,170]],mid:{at:[302,612],weak:'in',g:219,points:[[66,62],[555,60],[303,170],[299,698]]}},
 {pink:[[120,364],[500,370]],purple:[[302,207],[302,523]],gray:[],blue:[[302,670]],summon:[],type:[],boss:{at:[300,363],weak:['L','R'],g:219,points:[[60,682],[58,58],[557,58],[557,683]]}},
 {pink:[],purple:[],gray:[[228,71],[547,335],[140,425],[324,607]],blue:[[83,75]],summon:[[533,72],[264,462]],type:[[444,195]],boss:{at:[136,606],weak:'in',points:[[568,54],[446,195],[338,350],[55,685]]}}
];
pushDeep({id:'42',category:'deep',floor:42,name:'第42層',directMultiplier:30,weakMultiplier:15,slowPower:[4,12,36],
 gimmickOrder:['重力バリア','地雷','貫通制限','スピードが下がるにつれて攻撃力アップ','直殴り倍率アップ（30倍）','弱点倍率アップ（15倍）'],
 waves:deep42Layouts.map((a,i)=>{
  const noWeak={weakEnabled:false,weakPoint:null},pull=g=>g?{gravity:g}:{},grayKeys=a.gray.map((_,j)=>'gray-'+j),helper={cannotBeDefeated:true,retreatWhenAlone:true};
  const weakOf=w=>w==='in'?{weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:16}:{weakEnabled:true,weakAngles:w.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[w[0]],radius:16}};
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,...noWeak,r:DEEP42_R.mob,...extra});
  const enemies=a.pink.map(([x,y],j)=>mob('pink',j,x,y,DEEP42_HP.pink,{tint:'#ff7c80',gravity:DEEP11_GRAVITY,attacks:[deep42MobAttack(i*2+j)]}));
  enemies.push(...a.purple.map(([x,y],j)=>mob('purple',j,x,y,DEEP42_HP.purple,{tint:'#cc99ff',gravity:DEEP11_GRAVITY,
   attacks:[{kind:'revive',targets:'others',limit:2,skipRestricted:true,countdown:1,interval:1},deep42MobAttack(i+j+3)]})));
  enemies.push(...a.gray.map(([x,y],j)=>({...c7Restrict(grayKeys[j],'pierce',j,x,y,[],DEEP42_HP.gray,{r:DEEP42_R.mob}),attacks:[deep42MobAttack(i*2+j+1)]})));
  enemies.push(...a.blue.map(([x,y],j)=>mob('blue',j,x,y,1e12,{tint:'#2e75b6',startTransparent:true,stealthManaged:true,...helper,attacks:[deep17Mines(5,1)]})));
  enemies.push(...a.summon.map(([x,y],j)=>mob('summon',j,x,y,1e12,{r:DEEP42_R.summon,tint:'#c7ae31',summoner:true,...pull(a.summonG),...helper,attacks:[{kind:'revive',targets:grayKeys,limit:1,countdown:3,interval:3}]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP42_HP.mid[i-1],[],deep42Attacks.mid[i-1](a.mid),{...DEEP_SQUARE,r:DEEP42_R.mid,tint:'#4472c4',...weakOf(a.mid.weak),...pull(a.mid.g)}));
  if(a.boss)enemies.push(c7Boss('第42層の守護者',...a.boss.at,DEEP42_HP.boss[i-3],'#1f3864',deep42Attacks.boss[i-3](a.boss),{...DEEP_SQUARE,r:DEEP42_R.boss,...weakOf(a.boss.weak),...pull(a.boss.g)}));
  return deepArea(i,42,{enemies,gimmicks:{...(a.type.length?{typePanels:a.type.map(([x,y])=>({x,y,r:29}))}:{})}});
 })});

// ---- 第43層（12/26）：重力バリア・ダメージライン（銀・1000）・反射制限・ウォールカウントコンテナ（5）・直殴り倍率アップ（40）・弱点倍率アップ（20） ----
// 新ギミック「ウォールカウントコンテナ」（simulation.js 末尾）：図の紺色の四角と数字。
// 雑魚は六角形（制限敵だけ円）、オレンジ・中ボス・ボスは八角形（ユーザー指定。中ボスも「ボス」に含めた）。薄紫＝毎ターン他の敵を1体蘇生。
// 道中3・ボス2は薄紫、ボス1はオレンジを全て倒すとクロスドクロで中ボス・ボスに弱点を付与（図の黄色の位置。複数はターンごとに交互）。
// HP：直殴り40倍×防御ダウン5倍×弱点20倍の火力から決めた仮の値。
// lines=[x1,y1,x2,y2]、cont=[x,y,カウント]、mid／boss={at,weak,g}。オレンジは内部弱点。
const DEEP43_R={mob:42,orange:81,mid:100,boss:113},DEEP43_ORANGE_GRAVITY=165;
const DEEP43_HP={cyan:300000,pink:300000,purple:400000,orange:10000000,mid:42000000,boss:[64000000,82000000]};
const DEEP43_HEX={shape:'polygon',sides:6},DEEP43_OCTAGON={shape:'polygon',sides:8};
const deep43MobAttack=n=>[
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:3,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:2,interval:3}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:1,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('wayLaser',{count:12,mult:.14,countdown:1,interval:2}),
 ()=>c7Attack('poisonSpread',{ways:14,volleys:2,mult:.11,countdown:3,interval:3})
][n%7]();
const deep43OrangeAttacks=n=>[
 ()=>[c7Attack('wayLaser',{count:16,mult:.15,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:115,mult:.19,countdown:2,interval:3})],
 ()=>[c7Attack('homing',{count:12,mult:.17,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:3,mult:.18,countdown:3,interval:3})],
 ()=>[c7Attack('spread',{ways:22,volleys:2,mult:.13,countdown:1,interval:2}),c7Attack('meteor',{count:5,mult:.18,countdown:2,interval:3})]
][n%3]();
const deep43Attacks={
 mid:()=>[c7Attack('pierce',{count:12,mult:.19,countdown:1,interval:2}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:2}),c7Attack('vibration',{radius:220,push:90,mult:.2,countdown:3,interval:3}),c7Attack('spread',{ways:24,volleys:2,mult:.13,countdown:2,interval:3})],
 boss:[
  ()=>[c7Attack('wayLaser',{count:22,mult:.15,countdown:1,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:2,interval:3}),c7Attack('reflectLaser',{bounces:4,mult:.2,countdown:2,interval:2}),c7Attack('dropBomb',{count:6,radius:130,mult:.19,countdown:3,interval:3})],
  ()=>[c7Attack('scramble',{mult:.2,countdown:1,interval:2}),c7Attack('homing',{count:20,mult:.12,countdown:2,interval:2}),c7Attack('explosion',{radius:220,maxHits:4,mult:.22,countdown:3,interval:3}),c7Attack('poisonMeteor',{count:8,mult:.19,countdown:2,interval:3})]
 ]
};
const deep43Layouts=[
 {pink:[[151,202],[458,202]],purple:[[308,125]],cyan:[[111,364],[501,364],[209,430],[403,430],[306,477]],orange:[],lines:[[28,288,592,288],[28,381,592,381]],cont:[[306,337,3]]},
 {pink:[],purple:[],cyan:[],orange:[[448,162],[309,373],[168,592]],lines:[[311,28,311,217],[187,370,447,370],[310,493,310,712]],cont:[[389,272,7],[250,485,4]]},
 {pink:[],purple:[[157,606],[460,606]],cyan:[[127,108],[310,70],[497,108],[180,375],[439,377]],orange:[],mid:{at:[310,217],weak:['L','R','D'],g:219},lines:[[28,52,592,52],[28,493,592,493]],cont:[[62,217,4],[558,217,4],[312,442,6]]},
 {pink:[],purple:[],cyan:[],orange:[[144,227],[454,577]],boss:{at:[470,164],weak:['L','D'],g:264},lines:[[199,28,199,712],[220,28,220,712],[241,28,241,712]],cont:[[327,337,4],[136,597,7]]},
 {pink:[[164,212],[436,207],[150,516],[457,521]],purple:[[303,124],[303,614]],cyan:[[114,96],[498,93],[109,645],[486,653]],orange:[],boss:{at:[303,370],weak:'in'},lines:[[28,146,592,146],[28,590,592,590]],cont:[[108,370,7],[512,370,4]]}
];
pushDeep({id:'43',category:'deep',floor:43,name:'第43層',directMultiplier:40,weakMultiplier:20,wallCountMultiplier:5,
 gimmickOrder:['重力バリア','ダメージライン','反射制限','ウォールカウントコンテナ（5倍）','直殴り倍率アップ（40倍）','弱点倍率アップ（20倍）'],
 waves:deep43Layouts.map((a,i)=>{
  const holder=a.mid||a.boss,skull=holder?{crossSkull:'deep43Weak'}:{},noWeak={weakEnabled:false,weakPoint:null};
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP43_HEX,...noWeak,r:DEEP43_R.mob,...extra});
  const enemies=a.cyan.map(([x,y],j)=>({...c7Restrict('cyan-'+j,'reflect',j,x,y,[],DEEP43_HP.cyan,{r:DEEP43_R.mob,tint:'#66ffff'}),attacks:[deep43MobAttack(i*2+j)]}));
  enemies.push(...a.pink.map(([x,y],j)=>mob('pink',j,x,y,DEEP43_HP.pink,{tint:'#ff7c80',gravity:DEEP11_GRAVITY,attacks:[deep43MobAttack(i+j+3)]})));
  enemies.push(...a.purple.map(([x,y],j)=>mob('purple',j,x,y,DEEP43_HP.purple,{tint:'#cc99ff',gravity:DEEP11_GRAVITY,...skull,attacks:[{kind:'revive',targets:'others',limit:2,countdown:2,interval:2},deep43MobAttack(i+j+1)]})));
  enemies.push(...a.orange.map(([x,y],j)=>mob('orange',j,x,y,DEEP43_HP.orange,{...DEEP43_OCTAGON,r:DEEP43_R.orange,tint:'#ed7d31',gravity:DEEP43_ORANGE_GRAVITY,weakEnabled:true,internalWeak:true,weakRadius:16,...skull,attacks:deep43OrangeAttacks(i+j)})));
  const big={...DEEP43_OCTAGON,...noWeak,...(holder?.g?{gravity:holder.g}:{})};
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP43_HP.mid,[],deep43Attacks.mid(),{...big,r:DEEP43_R.mid,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第43層の守護者',...a.boss.at,DEEP43_HP.boss[i-3],'#385723',deep43Attacks.boss[i-3](),{...big,r:DEEP43_R.boss}));
  const grant=holder&&{type:'grantWeak',targets:[a.mid?'mid':'boss'],radius:16,...(holder.weak==='in'?{internal:true}:{angle:c9Ang[holder.weak[0]],angles:holder.weak.map(side=>c9Ang[side])})};
  return deepArea(i,43,{enemies,...(holder?{crossSkulls:[{id:'deep43Weak',members:enemies.filter(e=>e.crossSkull).map(e=>e.key),effects:[grant]}]}:{}),
   gimmicks:{damageLines:a.lines.map(([x1,y1,x2,y2])=>({...damageLine(x1,y1,x2,y2),damage:1000})),wallCountContainers:a.cont.map(([x,y,n])=>({x,y,r:34,n}))}});
 })});

// ---- 第44層（12/26）：減速壁（4面）・フレアピラー・反射制限・HP共有・直殴り倍率アップ（60） ----
// 反射制限敵だけ円、他は全て四角（ユーザー指定）。弱点倍率は指定がないため既定の3倍。
// 薄紫（弱点あり）＝毎ターン他の薄紫を1体蘇生。青＝常に透明、毎ターンフレアピラーを3〜5本（うち2本はキャラを狙う）。倒せず、他の敵が全滅すると撤退。
// 緑＝HP共有。受けたダメージが中ボス（道中3）／ボス（ボス2）にも入り、倒せる。全て倒すとクロスドクロで中ボス・ボスに弱点を付与。
// 中ボス・ボス2＝進撃（図の赤丸を番号順に巡って元の位置へ戻る）、ボス1＝進撃移動（3ターンごと。点線円と行き来する）。
// HP：直殴り60倍と弱点3倍の火力から決めた仮の値。
// pink／cyan／blue／green／type（撃種変化パネル）／boost（加速パネル）=[x,y]、purple=[x,y,弱点の向き]、mid／boss={at,weak,points,to}。
const DEEP44_R={mob:42,mid:86,boss:111};
const DEEP44_HP={pink:250000,purple:300000,cyan:400000,green:600000,mid:12000000,boss:[8000000,18000000]};
const deep44Flare=()=>({kind:'flarePillar',minCount:3,maxCount:5,aimed:2,radius:125,pillarCount:1,flareDamage:2000,countdown:1,interval:1});
const deep44MobAttack=n=>[
 ()=>c7Attack('wayLaser',{count:12,mult:.14,countdown:1,interval:2}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:2,interval:3}),
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('poisonMeteor',{count:4,mult:.16,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('reflectLaser',{bounces:3,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('pierce',{count:7,mult:.16,countdown:3,interval:3})
][n%7]();
const deep44Attacks={
 mid:b=>[deep41March(b,2,3),c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('wayLaser',{count:18,mult:.15,countdown:2,interval:2}),c7Attack('explosion',{radius:180,maxHits:4,mult:.21,countdown:3,interval:3})],
 boss:[
  b=>[deep41March(b,3,3),c7Attack('scramble',{mult:.2,countdown:1,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:2,interval:2}),c7Attack('poisonSpread',{ways:22,volleys:3,mult:.11,countdown:2,interval:3})],
  b=>[deep41March(b,2,3),c7Attack('growBomb',{count:2,radius:320,mult:.7,countdown:1,interval:2}),c7Attack('pierce',{count:16,mult:.19,countdown:2,interval:2}),c7Attack('reflectCross',{bounces:4,mult:.2,countdown:3,interval:3})]
 ]
};
const deep44Layouts=[
 {pink:[],purple:[[206,242,'U'],[306,242,'U'],[407,242,'U']],cyan:[[86,375],[528,375]],green:[],blue:[[306,469]],type:[[87,275],[529,275]],boost:[],blocks:[[163,285,289,58]]},
 {pink:[[72,68],[224,68],[547,66],[546,199],[72,540],[71,673],[396,673],[547,673]],purple:[],cyan:[],green:[],blue:[[307,371]],type:[[148,72],[546,131],[71,604],[472,676]],boost:[],blocks:[]},
 {pink:[],purple:[],cyan:[[529,334],[86,335],[203,461],[414,461]],green:[[160,593],[460,594],[69,673],[247,673],[372,674],[547,674]],blue:[[84,75]],type:[[160,676],[459,676]],boost:[[310,347],[310,493]],blocks:[],
  mid:{at:[309,165],weak:'U',points:[[161,676],[459,676],[309,658]]}},
 {pink:[[246,144],[547,417],[549,551]],purple:[[75,219,'D'],[75,595,'U']],cyan:[],green:[],blue:[[316,664]],type:[[322,143],[71,406],[549,483]],boost:[],blocks:[],
  boss:{at:[477,141],weak:'L',points:[[169,179],[466,308],[52,406]],to:[219,406]}},
 {pink:[],purple:[],cyan:[[523,262],[330,392],[172,593]],green:[[72,64],[237,64],[403,64],[320,139],[157,143],[74,210],[157,285],[74,357]],blue:[[76,674]],type:[[155,64],[320,63],[72,138],[72,283]],boost:[[489,160],[265,234],[202,438]],blocks:[],
  boss:{at:[477,536],weak:'D',points:[[73,140],[156,64],[73,284],[321,64],[200,187],[558,689]]}}
];
pushDeep({id:'44',category:'deep',floor:44,name:'第44層',directMultiplier:60,
 gimmickOrder:['減速壁','フレアピラー','反射制限','ブロック','撃種変化パネル','加速パネル','HP共有','直殴り倍率アップ（60倍）'],
 waves:deep44Layouts.map((a,i)=>{
  const target=a.mid?'mid':'boss',noWeak={weakEnabled:false,weakPoint:null},purpleKeys=a.purple.map((_,j)=>'purple-'+j),greenKeys=a.green.map((_,j)=>'green-'+j);
  const weakAt=side=>({weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:16}});
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,...noWeak,r:DEEP44_R.mob,...extra});
  const enemies=a.pink.map(([x,y],j)=>mob('pink',j,x,y,DEEP44_HP.pink,{tint:'#ff7c80',attacks:[deep44MobAttack(i+j)]}));
  enemies.push(...a.purple.map(([x,y,side],j)=>mob('purple',j,x,y,DEEP44_HP.purple,{tint:'#cc99ff',...weakAt(side),attacks:[{kind:'revive',targets:purpleKeys,limit:1,countdown:1,interval:1},deep44MobAttack(i+j+4)]})));
  enemies.push(...a.cyan.map(([x,y],j)=>({...c7Restrict('cyan-'+j,'reflect',j,x,y,[],DEEP44_HP.cyan,{r:DEEP44_R.mob,tint:'#66ffff'}),attacks:[deep44MobAttack(i*2+j+1)]})));
  enemies.push(...a.green.map(([x,y],j)=>mob('green',j,x,y,DEEP44_HP.green,{tint:'#548235',hpShare:[target],retreatWhenShareDead:true,crossSkull:'deep44Weak',attacks:[deep44MobAttack(i+j+2)]})));
  enemies.push(...a.blue.map(([x,y],j)=>mob('blue',j,x,y,1e12,{tint:'#2e75b6',startTransparent:true,stealthManaged:true,cannotBeDefeated:true,retreatWhenAlone:true,attacks:[deep44Flare()]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP44_HP.mid,[],deep44Attacks.mid(a.mid),{...DEEP_SQUARE,...noWeak,r:DEEP44_R.mid,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第44層の守護者',...a.boss.at,DEEP44_HP.boss[i-3],'#bf9000',deep44Attacks.boss[i-3](a.boss),{...DEEP_SQUARE,...(greenKeys.length?noWeak:weakAt(a.boss.weak)),r:DEEP44_R.boss}));
  return deepArea(i,44,{enemies,...(greenKeys.length?{crossSkulls:[{id:'deep44Weak',members:greenKeys,effects:[{type:'grantWeak',targets:[target],angle:c9Ang[(a.mid||a.boss).weak],radius:16}]}]}:{}),
   gimmicks:{slowWalls:['left','right','top','bottom'].map(c6Slow),...(a.type.length?{typePanels:a.type.map(([x,y])=>({x,y,r:29}))}:{}),...(a.boost.length?{boosts:c7Boosts(a.boost)}:{}),...(a.blocks.length?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{})}});
 })});

// ---- 第45層（12/26）：ダメージウォール（4面）・ワープ・ブロック（赤文字）・ディレクションアタック・ハート無し・HP共有・防御ダウン（3）・直殴り倍率アップ（50）・弱点倍率アップ（12） ----
// 新ギミック「ディレクションアタック」（attacks.js の fireDirectionAttacks）：薄紫＝貫通弾16、青＝回復弾4、グレー＝極太レーザー6、中ボス・ボス・緑＝拡大爆破弾（ユーザー指定）。
// 全ての敵が四角。薄紫＝毎ターン他の薄紫を1体蘇生。召＝何もしない（ユーザー指定）。
// 緑＝HP共有。道中3・ボス戦でオレンジとグレーを全て倒すとクロスドクロで出現し、受けたダメージが中ボス・ボスにも入る。倒せる。青＝毎ターン緑の防御を3倍ダウン。
// 青・召は倒せず、他の敵が全滅すると撤退。中ボス・ボスの弱点は図の黄色の位置（ターンごとに順番に移る）。図の小さい丸＝ワープ（同じ色どうし）。
// HP：直殴り50倍×弱点12倍（緑は×防御ダウン3倍）の火力から決めた仮の値。
// orange／green=[x,y,弱点の向き]、purple／gray／blue／summon=[x,y]、warps=[[入口],[出口],色（0=紫、1=青、2=灰）]、blocks=[x,y,幅,高さ]、mid／boss={at,weak}。
const DEEP45_R={mob:42,summon:24,orange:75,gray:67,mid:101,boss:103};
const DEEP45_HP={purple:27000,orange:4000000,gray:500000,green:10000000,mid:18000000,boss:[26000000,37000000]};
const DEEP45_DIRECTION={purple:{kind:'pierce',count:16,mult:.16},blue:{kind:'healBullet',count:8,heal:400},gray:{kind:'laser',hits:6,width:96,mult:.9},bomb:{kind:'growBomb',radius:320,mult:.9}};
const deep45MobAttack=n=>[
 ()=>c7Attack('homing',{count:9,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.17,countdown:1,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('poisonSpread',{ways:14,volleys:2,mult:.11,countdown:3,interval:3}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:2,interval:2})
][n%6]();
const deep45BigAttacks=n=>[
 ()=>[c7Attack('wayLaser',{count:16,mult:.15,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:115,mult:.19,countdown:2,interval:3})],
 ()=>[c7Attack('reflectCross',{bounces:3,mult:.18,countdown:2,interval:2}),c7Attack('homing',{count:12,mult:.17,countdown:1,interval:3})],
 ()=>[c7Attack('plusLaser',{hits:2,mult:.18,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:5,mult:.17,countdown:3,interval:3})]
][n%3]();
const deep45Attacks={
 mid:()=>[c7Attack('meteor',{count:7,mult:.18,countdown:1,interval:2}),c7Attack('wayLaser',{count:20,mult:.15,countdown:2,interval:2}),c7Attack('homing',{count:14,mult:.17,countdown:2,interval:3}),c7Attack('poisonBomb',{radius:220,maxHits:2,mult:.2,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('pierce',{count:16,mult:.19,countdown:1,interval:2}),c7Attack('dropBomb',{count:6,radius:130,mult:.21,countdown:2,interval:3}),c7Attack('spread',{ways:26,volleys:3,mult:.13,countdown:2,interval:2}),c7Attack('reflectLaser',{bounces:4,mult:.2,countdown:3,interval:3})],
  ()=>[c7Attack('homing',{count:20,mult:.17,countdown:1,interval:2}),c7Attack('scramble',{mult:.2,countdown:2,interval:2}),c7Attack('vibration',{radius:240,push:90,mult:.21,countdown:3,interval:3}),c7Attack('poisonMeteor',{count:8,mult:.19,countdown:2,interval:3})]
 ]
};
const deep45Layouts=[
 {purple:[[405,404],[290,483],[72,666]],orange:[[301,240,'U']],gray:[],green:[],blue:[[304,67]],summon:[[204,236],[400,236],[305,335]],
  warps:[[[309,392],[531,676],0],[[533,78],[68,468],1],[[76,67],[560,422],2]],blocks:[[28,28,564,102],[28,320,564,103],[28,609,564,103]]},
 {purple:[[73,428],[226,428]],orange:[[355,475,'D']],gray:[[447,233]],green:[],blue:[[446,67],[355,672]],summon:[[356,314]],
  warps:[[[195,334],[470,382],0],[[100,74],[538,582],1],[[550,129],[148,517],2]],blocks:[[374,28,145,275],[84,125,188,151],[423,446,169,77],[28,654,564,58]]},
 {purple:[],orange:[[289,477,'D']],gray:[[446,145],[98,504]],green:[[460,551,'D']],blue:[[439,303],[291,673]],summon:[],mid:{at:[134,199],weak:['R','D']},
  warps:[[[246,356],[540,659],0],[[370,245],[88,654],1],[[224,76],[359,615],2]],blocks:[[272,28,320,69],[28,70,156,329],[348,299,180,69],[141,484,255,228]]},
 {purple:[[72,438],[175,614]],orange:[[323,570,'R']],gray:[[96,216]],green:[[398,373,'D'],[175,512,'L']],blue:[[548,570],[70,673]],summon:[],boss:{at:[398,217],weak:['U','R']},
  warps:[[[93,82],[457,414],0],[[228,297],[528,672],1],[[557,129],[79,561],2]],blocks:[[28,145,373,216],[521,275,71,437],[92,463,342,103]]},
 {purple:[[74,244],[298,343],[174,486]],orange:[],gray:[[96,95],[295,147]],green:[[395,323,'D'],[72,602,'R']],blue:[[475,68],[74,417]],summon:[[555,220],[76,512]],boss:{at:[395,537],weak:['U','R','D']},
  warps:[[[183,369],[554,663],0],[[408,216],[222,649],1],[[546,129],[168,197],2]],blocks:[[28,28,371,147],[200,288,164,120],[74,406,129,220],[468,276,124,342]]}
];
pushDeep({id:'45',category:'deep',floor:45,name:'第45層',directMultiplier:50,weakMultiplier:12,noHeart:true,
 gimmickOrder:['ダメージウォール','ワープ','ブロック','ディレクションアタック','ハート無し','HP共有','防御ダウン（3倍）','直殴り倍率アップ（50倍）','弱点倍率アップ（12倍）'],
 waves:deep45Layouts.map((a,i)=>{
  const target=a.mid?'mid':'boss',noWeak={weakEnabled:false,weakPoint:null},purpleKeys=a.purple.map((_,j)=>'purple-'+j),greenKeys=a.green.map((_,j)=>'green-'+j);
  const weakAt=side=>({weakEnabled:true,weakPoint:{angle:c9Ang[side],radius:16}}),direct=DEEP45_DIRECTION,helper={cannotBeDefeated:true,retreatWhenAlone:true},skull=greenKeys.length?{crossSkull:'deep45Share'}:{};
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,...noWeak,r:DEEP45_R.mob,...extra});
  const enemies=a.purple.map(([x,y],j)=>mob('purple',j,x,y,DEEP45_HP.purple,{tint:'#cc99ff',directionAttack:{...direct.purple},attacks:[{kind:'revive',targets:purpleKeys,limit:1,countdown:1,interval:1},deep45MobAttack(i+j)]}));
  enemies.push(...a.orange.map(([x,y,side],j)=>mob('orange',j,x,y,DEEP45_HP.orange,{r:DEEP45_R.orange,tint:'#ed7d31',...weakAt(side),...skull,attacks:deep45BigAttacks(i+j)})));
  enemies.push(...a.gray.map(([x,y],j)=>mob('gray',j,x,y,DEEP45_HP.gray,{r:DEEP45_R.gray,tint:'#595959',directionAttack:{...direct.gray},...skull,attacks:[deep45MobAttack(i+j+2)]})));
  enemies.push(...a.blue.map(([x,y],j)=>mob('blue',j,x,y,1e12,{tint:'#2e75b6',...helper,directionAttack:{...direct.blue},attacks:greenKeys.length?[{kind:'effect',needs:greenKeys,countdown:1,interval:1,effects:[{type:'defenseDown',targets:greenKeys,multiplier:3}]}]:[deep45MobAttack(i+j+3)]})));
  enemies.push(...a.summon.map(([x,y],j)=>mob('summon',j,x,y,1e12,{r:DEEP45_R.summon,tint:'#c7ae31',summoner:true,...helper,attacks:[]})));
  const big=weak=>({...DEEP_SQUARE,weakEnabled:true,weakAngles:weak.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[weak[0]],radius:16},directionAttack:{...direct.bomb}});
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP45_HP.mid,[],deep45Attacks.mid(),{...big(a.mid.weak),r:DEEP45_R.mid,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第45層の守護者',...a.boss.at,DEEP45_HP.boss[i-3],'#7030a0',deep45Attacks.boss[i-3](),{...big(a.boss.weak),r:DEEP45_R.boss}));
  const members=[...a.orange.map((_,j)=>'orange-'+j),...a.gray.map((_,j)=>'gray-'+j)];
  return deepArea(i,45,{enemies,...(greenKeys.length?{crossSkulls:[{id:'deep45Share',members,effects:[{type:'summon',keys:greenKeys}]}],
   reserves:a.green.map(([x,y,side],j)=>mob('green',j,x,y,DEEP45_HP.green,{tint:'#548235',...weakAt(side),hpShare:[target],retreatWhenShareDead:true,directionAttack:{...direct.bomb},attacks:[deep45MobAttack(i+j+4)]}))}:{}),
   gimmicks:{walls:['left','right','top','bottom'].map(side=>c6Wall(side)),blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),warps:a.warps.map(([p,q,tone])=>({...c7Warps([p,q])[0],r:24,tone}))}});
 })});

// ---- 第46層（12/28）：減攻壁（4面）・ブロック（青文字）・剣パネル・弱点移動・HP共有・直殴り倍率アップ（30）・弱点倍率アップ（30） ----
// 新ギミック「減攻壁」（simulation.js 末尾）。全ての敵が8角形（ユーザー指定）、召喚敵だけ小さな長方形。
// 弱点は図の番号の順（route）に敵から敵へ移り、弱点に当てると次へ移る（倒れている敵は飛ばす）。番号は画面に出さない。向きが 'in' のものは内部弱点（図で敵の中央に描かれている）。
// 薄紫＝蘇生敵：毎ターン他の薄紫を1体蘇生。緑（ボス1）＝HP共有。受けたダメージがボスにも入る。高HPで倒せない。
// 召＝何もしない（ユーザー指定）。倒せず、他の敵が全滅すると撤退。
// HP：直殴り30倍×弱点30倍と剣パネル1〜2枚の火力から決めた仮の値。
// purple／pink／orange／green／summon／swords=[x,y]、blocks=[x,y,幅,高さ]、mid／boss=[x,y]、route=[敵のキー,弱点の向き]（番号順）。
const DEEP46_OCTAGON={shape:'polygon',sides:8};
const DEEP46_R={mob:42,summon:18,orange:75,green:69,mid:98,boss:103};
const DEEP46_HP={purple:2000000,pink:2000000,orange:10000000,mid:17000000,boss:[25000000,32000000]};
const deep46MobAttack=n=>[
 ()=>c7Attack('pierce',{count:8,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('poisonSpread',{ways:16,volleys:2,mult:.11,countdown:2,interval:2}),
 ()=>c7Attack('reflectCross',{bounces:2,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('homing',{count:10,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:3,interval:3}),
 ()=>c7Attack('wayLaser',{count:14,mult:.14,countdown:1,interval:3}),
 ()=>c7Attack('spread',{ways:20,volleys:2,mult:.12,countdown:2,interval:3})
][n%7]();
const deep46OrangeAttacks=n=>[
 ()=>[c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:1,interval:2}),c7Attack('meteor',{count:5,mult:.18,countdown:2,interval:3})],
 ()=>[c7Attack('explosion',{radius:170,maxHits:3,mult:.2,countdown:2,interval:2}),c7Attack('homing',{count:14,mult:.16,countdown:1,interval:3})]
][n%2]();
const deep46Attacks={
 mid:()=>[c7Attack('spread',{ways:26,volleys:2,mult:.13,countdown:1,interval:2}),c7Attack('scramble',{mult:.19,countdown:2,interval:2}),c7Attack('dropBomb',{count:6,radius:120,mult:.2,countdown:2,interval:3}),c7Attack('vibration',{radius:220,push:90,mult:.2,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('homing',{count:20,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:4,mult:.2,countdown:2,interval:2}),c7Attack('poisonMeteor',{count:8,mult:.19,countdown:2,interval:3}),c7Attack('explosion',{radius:230,maxHits:4,mult:.22,countdown:3,interval:3})],
  ()=>[c7Attack('wayLaser',{count:26,mult:.15,countdown:1,interval:2}),c7Attack('growBomb',{count:2,radius:320,mult:.7,countdown:2,interval:3}),c7Attack('pierce',{count:18,mult:.19,countdown:2,interval:2}),c7Attack('meteor',{count:10,mult:.19,countdown:3,interval:3})]
 ]
};
const deep46Layouts=[
 {purple:[[415,103],[415,348],[415,592]],summon:[[548,224],[547,469]],swords:[[167,109],[103,225],[240,226],[167,349],[99,468],[236,468]],
  blocks:[[321,200,188,51],[321,444,188,51]],route:[['purple-0','in'],['purple-1','in'],['purple-2','in']]},
 {purple:[[318,70],[318,670]],orange:[[104,354],[515,354]],swords:[[112,94],[508,94],[112,200],[508,200],[112,542],[508,542],[112,647],[508,647]],
  route:[['orange-0','R'],['purple-0','in'],['orange-1','L'],['purple-1','in']]},
 {pink:[[74,375],[548,378]],mid:[311,371],summon:[[314,65],[310,676]],swords:[[314,175],[537,257],[84,495],[307,578]],
  blocks:[[138,288,62,150],[422,302,62,150]],route:[['mid','in'],['pink-0','in'],['pink-1','in']]},
 {pink:[[318,361]],green:[[316,641]],boss:[318,132],swords:[[112,94],[512,94],[112,200],[512,200],[112,542],[512,542],[112,647],[512,647]],
  route:[['boss','D'],['pink-0','in'],['green-0','in']]},
 {purple:[[412,592],[480,247],[118,119]],boss:[135,609],swords:[[473,111],[213,190],[317,313],[433,427]],
  blocks:[[103,412,66,66],[268,576,66,66]],route:[['boss','in'],['purple-0','in'],['purple-1','in'],['purple-2','in']]}
];
pushDeep({id:'46',category:'deep',floor:46,name:'第46層',directMultiplier:30,weakMultiplier:30,
 gimmickOrder:['減攻壁','ブロック','剣パネル','弱点移動','HP共有','直殴り倍率アップ（30倍）','弱点倍率アップ（30倍）'],
 waves:deep46Layouts.map((a,i)=>{
  const noWeak={weakEnabled:false,weakPoint:null},purpleKeys=(a.purple||[]).map((_,j)=>'purple-'+j),big={...DEEP46_OCTAGON,...noWeak,routeWeak:true};
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP46_OCTAGON,...noWeak,r:DEEP46_R.mob,...extra});
  const enemies=(a.purple||[]).map(([x,y],j)=>mob('purple',j,x,y,DEEP46_HP.purple,{tint:'#cc99ff',attacks:[{kind:'revive',targets:purpleKeys,limit:1,countdown:1,interval:2},deep46MobAttack(i*2+j)]}));
  enemies.push(...(a.pink||[]).map(([x,y],j)=>mob('pink',j,x,y,DEEP46_HP.pink,{tint:'#ff7c80',attacks:[deep46MobAttack(i+j+1)]})));
  enemies.push(...(a.orange||[]).map(([x,y],j)=>mob('orange',j,x,y,DEEP46_HP.orange,{r:DEEP46_R.orange,tint:'#ed7d31',attacks:deep46OrangeAttacks(j)})));
  enemies.push(...(a.green||[]).map(([x,y],j)=>mob('green',j,x,y,1e12,{r:DEEP46_R.green,tint:'#548235',hpShare:['boss'],retreatWhenShareDead:true,cannotBeDefeated:true,attacks:[deep46MobAttack(5)]})));
  enemies.push(...(a.summon||[]).map(([x,y],j)=>mob('summon',j,x,y,1e12,{shape:'rect',sides:4,r:DEEP46_R.summon,tint:'#c7ae31',summoner:true,cannotBeDefeated:true,retreatWhenAlone:true,attacks:[]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid,DEEP46_HP.mid,[],deep46Attacks.mid(),{...big,r:DEEP46_R.mid,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第46層の守護者',...a.boss,DEEP46_HP.boss[i-3],'#c00000',deep46Attacks.boss[i-3](),{...big,r:DEEP46_R.boss}));
  return deepArea(i,46,{enemies,
   weakRoutes:[{id:'deep46',hidden:true,positions:a.route.map(([target,side])=>side==='in'?{target,internal:true,radius:16,offset:0}:{target,angle:c9Ang[side],radius:16})}],
   gimmicks:{powerDownWalls:['left','right','top','bottom'].map(side=>({side,start:28,end:['top','bottom'].includes(side)?592:712})),swords:c7Swords(a.swords),...(a.blocks?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{})}});
 })});

// ---- 第47層（12/28）：減速壁（4面）・減速床・貫通制限・ブロック（青文字）・キャノンコンテナ（150）・ベクトルウォール・反撃モード・HP共有・防御ダウン（6）・直殴り倍率アップ（20）・弱点倍率アップ（40） ----
// 貫通制限敵は円、召喚敵は小さな長方形、他は全て四角（ユーザー指定）。
// 青＝反撃モード：攻撃されると他の敵全ての防御が6倍ダウン（そのターン中だけ。ユーザー指定）。緑（ボス2）＝HP共有。受けたダメージがボスにも入る。高HPで倒せない。
// 召＝毎ターン進撃移動だけをする（ユーザー指定）。図の赤丸を左の列→右の列の順に巡って点線円へ移り、次のターンは逆の順で戻る。ボス2の赤丸も召喚敵の通り道（ボスは動かない）。
// 青・召は倒せず、他の敵が全滅すると撤退。中ボス・ボス1は進撃（赤丸を番号順に巡って元の位置へ戻る）。
// 弱点は図の黄色の位置（2か所はターンごとに交互）。減速床は図にないので、敵と装置の間に各エリア7〜8個（配置は Claude）。
// HP：防御ダウン6倍の時に気弾（150倍）が弱点（40倍）に当たると1発約4000万になることから決めた仮の値（中ボス3発、ボス5〜6発）。
// pink／gray／blue／green／cannon／floor=[x,y]、orange／green=[x,y,弱点の向き…]、vec=[辺,開始,終了]、summon=進撃移動の{at,points,to}、mid／boss={at,weak,points}。
const DEEP47_R={mob:42,summon:18,orange:80,mid:95,boss:110};
const DEEP47_HP={pink:8000000,gray:100000,orange:320000000,mid:7400000000,boss:[9800000000,12400000000]};
const DEEP47_DEF_DOWN=6;
const deep47MobAttack=n=>[
 ()=>c7Attack('homing',{count:10,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.17,countdown:2,interval:2}),
 ()=>c7Attack('spread',{ways:20,volleys:2,mult:.12,countdown:1,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:2,interval:3}),
 ()=>c7Attack('reflectLaser',{bounces:3,mult:.17,countdown:1,interval:2}),
 ()=>c7Attack('poisonMeteor',{count:4,mult:.16,countdown:3,interval:3}),
 ()=>c7Attack('wayLaser',{count:14,mult:.14,countdown:2,interval:3})
][n%7]();
const deep47Attacks={
 orange:()=>[c7Attack('explosion',{radius:180,maxHits:3,mult:.2,countdown:1,interval:2}),c7Attack('wayLaser',{count:18,mult:.15,countdown:2,interval:3})],
 mid:b=>[deep41March(b,2,3),c7Attack('homing',{count:16,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.19,countdown:2,interval:2}),c7Attack('dropBomb',{count:6,radius:120,mult:.2,countdown:3,interval:3})],
 boss:[
  b=>[deep41March(b,2,3),c7Attack('pierce',{count:18,mult:.19,countdown:1,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:2,interval:3}),c7Attack('spread',{ways:28,volleys:3,mult:.13,countdown:3,interval:3})],
  ()=>[c7Attack('homing',{count:22,mult:.17,countdown:1,interval:2}),c7Attack('scramble',{mult:.2,countdown:2,interval:2}),c7Attack('poisonSpread',{ways:24,volleys:3,mult:.11,countdown:2,interval:3}),c7Attack('explosion',{radius:300,maxHits:4,mult:.22,countdown:3,interval:3})]
 ]
};
const deep47Layouts=[
 {gray:[[103,298],[216,330],[420,409],[522,435]],blue:[[318,370]],orange:[[503,129,'L','D']],cannon:[[353,130],[501,272]],vec:[['left',28,230],['bottom',426,592]],
  floor:[[110,120],[232,180],[395,265],[110,430],[265,490],[410,540],[530,610],[150,610]]},
 {gray:[[74,365],[547,363]],blue:[[548,186],[77,548]],cannon:[[307,218],[307,515]],vec:[['top',225,391],['bottom',225,391]],
  floor:[[120,110],[430,110],[180,230],[75,250],[539,480],[434,500],[184,620],[494,620]],mid:{at:[307,365],weak:['U','D'],points:[[307,685],[307,56]]}},
 {pink:[[73,85],[73,186],[73,282],[547,451],[547,551],[547,649]],blue:[[310,362]],cannon:[[557,314],[63,426]],vec:[['top',491,592],['bottom',28,129]],
  floor:[[190,110],[430,110],[310,220],[185,290],[435,440],[310,510],[190,620],[430,620]],
  summon:{at:[62,361],points:[[46,45],[45,207],[48,661],[576,685],[576,518],[575,83]],to:[558,380]}},
 {gray:[[406,122],[386,241],[190,414],[74,431]],blue:[[302,343]],cannon:[[479,431],[309,600]],vec:[['top',390,592],['left',488,712]],
  floor:[[110,110],[250,120],[120,250],[235,230],[535,200],[405,350],[215,520],[110,630]],boss:{at:[480,601],weak:['U','L'],points:[[87,78],[531,85],[82,661],[574,695]]}},
 {pink:[[74,177],[547,179]],green:[[75,70,'D'],[547,70,'D']],blue:[[309,326],[309,669]],cannon:[[73,357],[547,358]],vec:[['bottom',28,107],['bottom',513,592]],blocks:[[28,28,564,296]],
  floor:[[190,400],[430,400],[80,480],[540,480],[310,480],[190,580],[430,580]],
  summon:{at:[547,293],points:[[46,126],[308,45],[574,134],[57,671],[555,670]],to:[73,290]},boss:{at:[310,140],points:[]}}
];
pushDeep({id:'47',category:'deep',floor:47,name:'第47層',directMultiplier:20,weakMultiplier:40,cannonMultiplier:150,
 gimmickOrder:['減速壁','減速床','貫通制限','ブロック','キャノンコンテナ（150倍）','ベクトルウォール','反撃モード','HP共有','防御ダウン（6倍）','直殴り倍率アップ（20倍）','弱点倍率アップ（40倍）'],
 waves:deep47Layouts.map((a,i)=>{
  const noWeak={weakEnabled:false,weakPoint:null},helper={cannotBeDefeated:true,retreatWhenAlone:true};
  const weakOf=w=>w?.length?{weakEnabled:true,weakAngles:w.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[w[0]],radius:16}}:noWeak;
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,...noWeak,r:DEEP47_R.mob,...extra});
  const enemies=(a.pink||[]).map(([x,y],j)=>mob('pink',j,x,y,DEEP47_HP.pink,{tint:'#ff7c80',attacks:[deep47MobAttack(i+j)]}));
  enemies.push(...(a.gray||[]).map(([x,y],j)=>({...c7Restrict('gray-'+j,'pierce',j,x,y,[],DEEP47_HP.gray,{r:DEEP47_R.mob}),attacks:[deep47MobAttack(i*2+j+1)]})));
  enemies.push(...(a.orange||[]).map(([x,y,...w],j)=>mob('orange',j,x,y,DEEP47_HP.orange,{r:DEEP47_R.orange,tint:'#ed7d31',...weakOf(w),attacks:deep47Attacks.orange()})));
  enemies.push(...(a.green||[]).map(([x,y,...w],j)=>mob('green',j,x,y,1e12,{tint:'#548235',...weakOf(w),hpShare:['boss'],retreatWhenShareDead:true,cannotBeDefeated:true,attacks:[deep47MobAttack(j*3+3)]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP47_HP.mid,[],deep47Attacks.mid(a.mid),{...DEEP_SQUARE,...weakOf(a.mid.weak),r:DEEP47_R.mid,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第47層の守護者',...a.boss.at,DEEP47_HP.boss[i-3],'#1f3864',deep47Attacks.boss[i-3](a.boss),{...DEEP_SQUARE,...weakOf(a.boss.weak),r:DEEP47_R.boss}));
  const others=enemies.map(e=>e.key); // 反撃モードの対象：青・召以外の全ての敵
  enemies.push(...a.blue.map(([x,y],j)=>mob('blue',j,x,y,1e12,{tint:'#2e75b6',...helper,counterEffects:[{type:'defenseDown',targets:others,multiplier:DEEP47_DEF_DOWN,thisTurn:true}],attacks:[deep47MobAttack(i+j*2+4)]})));
  if(a.summon)enemies.push(mob('summon',0,...a.summon.at,1e12,{shape:'rect',r:DEEP47_R.summon,tint:'#c7ae31',summoner:true,...helper,attacks:[deep41March(a.summon,1,1)]}));
  return deepArea(i,47,{enemies,gimmicks:{slowWalls:['left','right','top','bottom'].map(c6Slow),slowFloors:a.floor.map(([x,y])=>({x,y,r:32})),
   cannonContainers:a.cannon.map(([x,y])=>({x,y,r:33})),vectorWalls:a.vec.map(([side,start,end])=>({side,start,end})),...(a.blocks?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{})}});
 })});

// ---- 第48層（12/28）：減攻壁（4面）・貫通制限・ブロック（青文字）・キューブ状態・ウォールカウントコンテナ（10）・全敵弱点なし・直殴り倍率アップ（70） ----
// 貫通制限敵は円、他は全て四角（ユーザー指定）。図の説明にある「青敵の反撃モード」は、どのエリアの図にも青敵がいないため入れていない。
// 中ボス・ボスは進撃：図の赤丸を番号順に巡って元の位置へ戻る。
// HP：直殴り70倍×ウォールカウント10倍の火力から決めた仮の値。
// pink／gray／orange=[x,y]、cont=[x,y,カウント]、blocks=[x,y,幅,高さ]、mid／boss={at,points}。
const DEEP48_R={mob:42,orange:66,mid:96,boss:114};
const DEEP48_HP={pink:2500000,gray:120000,orange:7000000,mid:25000000,boss:[40000000,60000000]};
const deep48MobAttack=n=>[
 ()=>c7Attack('spread',{ways:20,volleys:2,mult:.12,countdown:2,interval:2}),
 ()=>c7Attack('dropBomb',{count:3,radius:115,mult:.18,countdown:1,interval:3}),
 ()=>c7Attack('wayLaser',{count:14,mult:.14,countdown:1,interval:2}),
 ()=>c7Attack('poisonSpread',{ways:16,volleys:2,mult:.11,countdown:2,interval:3}),
 ()=>c7Attack('crossLaser',{bounces:2,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('homing',{count:10,mult:.16,countdown:1,interval:2}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:2,interval:3})
][n%7]();
const deep48OrangeAttacks=n=>[
 ()=>[c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.18,countdown:2,interval:3})],
 ()=>[c7Attack('pierce',{count:12,mult:.17,countdown:2,interval:2}),c7Attack('poisonMeteor',{count:5,mult:.17,countdown:1,interval:3})]
][n%2]();
const deep48Attacks={
 mid:b=>[deep41March(b,2,3),c7Attack('spread',{ways:26,volleys:2,mult:.13,countdown:1,interval:2}),c7Attack('meteor',{count:7,mult:.18,countdown:2,interval:2}),c7Attack('reflectLaser',{bounces:4,mult:.19,countdown:3,interval:3})],
 boss:[
  b=>[deep41March(b,2,3),c7Attack('wayLaser',{count:24,mult:.15,countdown:1,interval:2}),c7Attack('growBomb',{count:2,radius:320,mult:.7,countdown:2,interval:3}),c7Attack('homing',{count:18,mult:.17,countdown:2,interval:2})],
  b=>[deep41March(b,2,3),c7Attack('scramble',{mult:.2,countdown:1,interval:2}),c7Attack('dropBomb',{count:8,radius:130,mult:.21,countdown:2,interval:3}),c7Attack('pierce',{count:20,mult:.19,countdown:2,interval:2})]
 ]
};
const deep48Layouts=[
 {pink:[[326,136],[491,173],[75,350],[247,379]],gray:[],orange:[],cont:[[339,411,2]],blocks:[[28,28,255,260]]},
 {pink:[[311,114],[311,261]],gray:[[221,193],[402,193],[310,444]],orange:[[153,593],[462,593]],cont:[[62,371,4],[558,371,4]]},
 {pink:[],gray:[[301,297],[144,546],[461,546]],orange:[],cont:[[302,389,3],[63,678,5],[557,678,5]],mid:{at:[302,538],points:[[220,680],[365,681],[109,571],[493,574]]}},
 {pink:[[382,362],[547,362]],gray:[],orange:[],cont:[[218,191,4],[218,533,4]],blocks:[[257,232,87,260]],boss:{at:[218,362],points:[[67,257],[67,469],[218,117],[218,608],[464,362]]}},
 {pink:[],gray:[[387,71],[73,389],[422,451]],orange:[[469,589]],cont:[[557,62,6],[345,357,4],[62,678,6]],boss:{at:[195,191],points:[[47,191],[195,46],[129,624],[539,660],[494,134],[56,50]]}}
];
pushDeep({id:'48',category:'deep',floor:48,name:'第48層',directMultiplier:80,noWeakPoints:true,wallCountMultiplier:10,
 gimmickOrder:['減攻壁','貫通制限','ブロック','ウォールカウントコンテナ（10倍）','全敵弱点なし','直殴り倍率アップ（80倍）'],
 waves:deep48Layouts.map((a,i)=>{
  const noWeak={weakEnabled:false,weakPoint:null};
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,...noWeak,r:DEEP48_R.mob,...extra});
  const enemies=a.pink.map(([x,y],j)=>mob('pink',j,x,y,DEEP48_HP.pink,{tint:'#ff7c80',attacks:[deep48MobAttack(i*2+j)]}));
  enemies.push(...a.gray.map(([x,y],j)=>({...c7Restrict('gray-'+j,'pierce',j,x,y,[],DEEP48_HP.gray,{r:DEEP48_R.mob}),attacks:[deep48MobAttack(i+j+2)]})));
  enemies.push(...a.orange.map(([x,y],j)=>mob('orange',j,x,y,DEEP48_HP.orange,{r:DEEP48_R.orange,tint:'#ed7d31',attacks:deep48OrangeAttacks(i+j)})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,DEEP48_HP.mid,[],deep48Attacks.mid(a.mid),{...DEEP_SQUARE,...noWeak,r:DEEP48_R.mid,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第48層の守護者',...a.boss.at,DEEP48_HP.boss[i-3],'#385723',deep48Attacks.boss[i-3](a.boss),{...DEEP_SQUARE,...noWeak,r:DEEP48_R.boss}));
  return deepArea(i,48,{enemies,gimmicks:{powerDownWalls:['left','right','top','bottom'].map(side=>({side,start:28,end:['top','bottom'].includes(side)?592:712})),
   wallCountContainers:a.cont.map(([x,y,n])=>({x,y,r:34,n})),...(a.blocks?{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}:{})}});
 })});

// ---- 第49層（12/28）：重力バリア・ブロック（赤文字）・ウィンド（毒霧）・敵に触れる度に攻撃力アップ（5）・敵の攻撃力アップ（5）・直殴り倍率アップ（45） ----
// 召喚敵は小さな長方形、他は全て四角（ユーザー指定）。
// 紫＝ドクロ：倒すと他の敵の攻撃力が5倍になる（そのターンの敵の攻撃だけ。対象は雑魚・オレンジ・中ボス・ボス。ユーザー指定）。黄＝ドクロ：倒すと攻撃力アップを解除。
// 青＝常に透明。毎ターン毒霧を放ち、倒れている黄と紫を全て蘇生。召＝何もしない（ユーザー指定）。青・召は倒せない。青・召・黄・紫は、他の敵が全滅すると撤退（黄・紫は12/30 ユーザー指定）。
// 弱点は図に描かれていないため、どの敵にもない。重力バリアは図の円の大きさ。
// HP：直殴り45倍×敵に触れた数（3〜6体で10〜19倍）の火力から決めた仮の値。黄・紫は1ショットでまとめて倒せる低さ。
// yellow／purple／orange／pink／blue／summon=[x,y]、blocks=[x,y,幅,高さ]、mid／boss=[x,y]。
const DEEP49_R={mob:42,pink:49,skull:52,summon:18,orange:99,mid:96,boss:109};
const DEEP49_GRAVITY={skull:117,orange:208,mid:205,boss:231};
const DEEP49_HP={skull:200000,pink:3500000,orange:8000000,mid:25000000,boss:[45000000,65000000]};
const DEEP49_ATTACK_UP=5;
const deep49MobAttack=n=>[
 ()=>c7Attack('homing',{count:8,mult:.14,countdown:1,interval:2}),
 ()=>c7Attack('wayLaser',{count:12,mult:.13,countdown:2,interval:2}),
 ()=>c7Attack('dropBomb',{count:3,radius:110,mult:.16,countdown:1,interval:3}),
 ()=>c7Attack('reflectLaser',{bounces:3,mult:.15,countdown:2,interval:3}),
 ()=>c7Attack('spread',{ways:18,volleys:2,mult:.11,countdown:3,interval:3}),
 ()=>c7Attack('pierce',{count:7,mult:.15,countdown:2,interval:2})
][n%6]();
const deep49Attacks={
 orange:n=>[
  ()=>[c7Attack('crossLaser',{bounces:3,mult:.17,countdown:1,interval:2}),c7Attack('meteor',{count:5,mult:.17,countdown:2,interval:3})],
  ()=>[c7Attack('spread',{ways:22,volleys:2,mult:.12,countdown:2,interval:2}),c7Attack('explosion',{radius:210,maxHits:3,mult:.19,countdown:1,interval:3})]
 ][n%2](),
 mid:()=>[c7Attack('homing',{count:14,mult:.15,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.17,countdown:2,interval:3}),c7Attack('dropBomb',{count:5,radius:120,mult:.18,countdown:2,interval:2}),c7Attack('vibration',{radius:230,push:90,mult:.18,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('wayLaser',{count:22,mult:.14,countdown:1,interval:2}),c7Attack('homing',{count:16,mult:.15,countdown:2,interval:2}),c7Attack('poisonMeteor',{count:7,mult:.17,countdown:2,interval:3}),c7Attack('scramble',{mult:.18,countdown:3,interval:3})],
  ()=>[c7Attack('pierce',{count:16,mult:.17,countdown:1,interval:2}),c7Attack('meteor',{count:9,mult:.17,countdown:2,interval:3}),c7Attack('spread',{ways:28,volleys:3,mult:.12,countdown:2,interval:2}),c7Attack('explosion',{radius:290,maxHits:4,mult:.2,countdown:3,interval:3})]
 ]
};
const deep49Layouts=[
 {yellow:[[80,207],[538,207]],purple:[[309,421]],orange:[[309,207]],pink:[],blue:[[309,670]],summon:[],blocks:[[93,28,71,482],[447,28,71,482],[28,370,564,76],[28,510,564,77]]},
 {yellow:[[531,90],[81,654]],purple:[[312,355]],orange:[],pink:[[305,145],[83,185],[538,533],[317,573]],blue:[[71,70]],summon:[],blocks:[[28,206,564,76],[113,282,69,157],[441,282,70,157],[28,439,564,76]]},
 {yellow:[[80,246],[538,251]],purple:[[213,80],[402,80]],orange:[],pink:[],blue:[[311,670]],summon:[],mid:[311,531],blocks:[[188,28,238,684],[28,308,564,160]]},
 {yellow:[[86,83],[533,656]],purple:[[312,337]],orange:[[400,184]],pink:[],blue:[[78,181]],summon:[[574,188],[46,503]],boss:[231,504],blocks:[[28,241,564,211]]},
 {yellow:[[83,82],[537,82]],purple:[[303,434],[302,658]],orange:[],pink:[[133,551],[473,551]],blue:[[301,551]],summon:[],boss:[306,202],blocks:[[28,146,564,77],[28,295,564,78],[115,373,83,339],[409,373,83,339]]}
];
pushDeep({id:'49',category:'deep',floor:49,name:'第49層',directMultiplier:50,enemyTouchMultiplier:5,
 gimmickOrder:['重力バリア','ブロック','ウィンド','敵に触れる度に攻撃力アップ（5）','敵の攻撃力アップ（5倍）','直殴り倍率アップ（50倍）'],
 waves:deep49Layouts.map((a,i)=>{
  const noWeak={weakEnabled:false,weakPoint:null},helper={cannotBeDefeated:true,retreatWhenAlone:true};
  const keysOf=name=>a[name].map((_,j)=>name+'-'+j),skullKeys=[...keysOf('yellow'),...keysOf('purple')];
  const boosted=[...keysOf('pink'),...keysOf('orange'),...(a.mid?['mid']:[]),...(a.boss?['boss']:[])]; // 攻撃力アップの対象
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...DEEP_SQUARE,...noWeak,r:DEEP49_R.mob,...extra});
  const skull={r:DEEP49_R.skull,gravity:DEEP49_GRAVITY.skull,retreatWhenAlone:true}; // 黄・紫も撤退持ち（12/30 ユーザー指定）。撤退ではドクロは発動しない
  const enemies=a.pink.map(([x,y],j)=>mob('pink',j,x,y,DEEP49_HP.pink,{r:DEEP49_R.pink,tint:'#ff7c80',attacks:[deep49MobAttack(i+j)]}));
  enemies.push(...a.yellow.map(([x,y],j)=>mob('yellow',j,x,y,DEEP49_HP.skull,{...skull,tint:'#f2cf1d',skullEffects:[{type:'clearAttackUp',targets:boosted,notOnRetreat:true}],attacks:[deep49MobAttack(i+j+2)]})));
  enemies.push(...a.purple.map(([x,y],j)=>mob('purple',j,x,y,DEEP49_HP.skull,{...skull,tint:'#7030a0',skullEffects:[{type:'attackUp',targets:boosted,multiplier:DEEP49_ATTACK_UP,notOnRetreat:true}],attacks:[deep49MobAttack(i+j+4)]})));
  enemies.push(...a.orange.map(([x,y],j)=>mob('orange',j,x,y,DEEP49_HP.orange,{r:DEEP49_R.orange,tint:'#ed7d31',gravity:DEEP49_GRAVITY.orange,attacks:deep49Attacks.orange(i)})));
  enemies.push(...a.blue.map(([x,y],j)=>mob('blue',j,x,y,1e12,{tint:'#2e75b6',startTransparent:true,stealthManaged:true,...helper,attacks:[deep12Fog(1),{kind:'revive',targets:skullKeys,countdown:1,interval:1}]})));
  enemies.push(...a.summon.map(([x,y],j)=>mob('summon',j,x,y,1e12,{shape:'rect',r:DEEP49_R.summon,tint:'#c7ae31',summoner:true,...helper,attacks:[]})));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid,DEEP49_HP.mid,[],deep49Attacks.mid(),{...DEEP_SQUARE,...noWeak,r:DEEP49_R.mid,tint:'#4472c4',gravity:DEEP49_GRAVITY.mid}));
  if(a.boss)enemies.push(c7Boss('第49層の守護者',...a.boss,DEEP49_HP.boss[i-3],'#bf9000',deep49Attacks.boss[i-3](),{...DEEP_SQUARE,...noWeak,r:DEEP49_R.boss,gravity:DEEP49_GRAVITY.boss}));
  return deepArea(i,49,{enemies,gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}});
 })});

// ---- 第50層（12/28）：ワープ・地雷・減速床・反射制限・ブロック（青文字）・パワーチェンジウォール（1／8／24）・直殴り倍率アップ（30）・弱点倍率アップ（10） ----
// 召喚敵は小さな長方形、他は全て円（ユーザー指定）。図の小さい丸＝ワープ（同じ色どうし）、「床」＝減速床。
// 薄紫＝蘇生敵：毎ターン他の敵を2体蘇生。道中2・ボス戦は薄紫を全て倒すとクロスドクロで中ボス・ボスに弱点（図の中央の黄色＝内部弱点）を付与。桃は最初から内部弱点。
// 召＝毎ターン地雷を6つ撒く。倒せず、他の敵が全滅すると撤退。
// HP：直殴り30倍×PCW（最大24倍）×弱点10倍の火力から決めた仮の値。
// pink／purple／cyan／floor／summon=[x,y]、warps=[[入口],[出口],色（0=紫、1=青、2=灰）]、blocks=[x,y,幅,高さ]、mid／boss=[x,y]。
const DEEP50_R={mob:42,summon:18,mid:105,boss:109};
const DEEP50_HP={pink:3000000,purple:800000,cyan:100000,mid:85000000,boss:[140000000,200000000]};
const deep50MobAttack=n=>[
 ()=>c7Attack('wayLaser',{count:14,mult:.14,countdown:1,interval:2}),
 ()=>c7Attack('explosion',{radius:150,maxHits:3,mult:.19,countdown:2,interval:3}),
 ()=>c7Attack('homing',{count:10,mult:.16,countdown:2,interval:2}),
 ()=>c7Attack('poisonSpread',{ways:16,volleys:2,mult:.11,countdown:1,interval:3}),
 ()=>c7Attack('plusLaser',{hits:2,mult:.17,countdown:3,interval:3}),
 ()=>c7Attack('meteor',{count:4,mult:.17,countdown:1,interval:2}),
 ()=>c7Attack('spread',{ways:20,volleys:2,mult:.12,countdown:2,interval:3})
][n%7]();
const deep50Attacks={
 mid:()=>[c7Attack('pierce',{count:14,mult:.18,countdown:1,interval:2}),c7Attack('spread',{ways:26,volleys:2,mult:.13,countdown:2,interval:2}),c7Attack('poisonBomb',{radius:230,maxHits:2,mult:.2,countdown:2,interval:3}),c7Attack('crossLaser',{bounces:3,mult:.19,countdown:3,interval:3})],
 boss:[
  ()=>[c7Attack('homing',{count:20,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:4,mult:.2,countdown:2,interval:3}),c7Attack('dropBomb',{count:7,radius:130,mult:.21,countdown:2,interval:2}),c7Attack('growBomb',{count:2,radius:320,mult:.7,countdown:3,interval:3})],
  ()=>[c7Attack('scramble',{mult:.2,countdown:1,interval:2}),c7Attack('meteor',{count:10,mult:.19,countdown:2,interval:2}),c7Attack('wayLaser',{count:26,mult:.15,countdown:2,interval:3}),c7Attack('explosion',{radius:280,maxHits:4,mult:.22,countdown:3,interval:3})]
 ]
};
const deep50Layouts=[
 {pink:[[543,248],[73,395]],purple:[[145,169],[493,459]],cyan:[[383,107],[254,502]],summon:[59,57],floor:[[347,201],[207,269],[316,304],[440,308],[214,388],[353,399]],
  warps:[[[94,279],[536,354],0],[[267,119],[394,511],1],[[474,175],[151,459],2]],blocks:[[28,28,62,69]]},
 {pink:[[351,98],[97,370]],purple:[[186,175],[410,511]],cyan:[],summon:[352,358],mid:[487,284],floor:[[94,97],[465,119],[231,290],[519,446],[256,482],[112,583]],
  warps:[[[88,224],[312,587],0],[[543,78],[242,381],1],[[245,102],[515,633],2]],blocks:[[322,168,64,232],[212,656,199,56]]},
 {pink:[],purple:[[247,257],[354,462]],cyan:[[159,80],[214,169],[389,560],[434,659]],summon:[247,465],floor:[[478,72],[399,152],[301,356],[203,559],[143,659]],
  warps:[[[178,364],[293,637],0],[[513,205],[87,513],1],[[306,104],[417,362],2]],blocks:[[331,218,67,68],[214,431,67,68]]},
 {pink:[[318,336]],purple:[[140,129],[447,600]],cyan:[[464,336],[160,336]],summon:[243,460],boss:[141,603],floor:[[490,88],[265,181],[431,220],[96,249],[404,458],[321,655]],
  warps:[[[363,113],[548,677],0],[[230,272],[294,544],1],[[71,70],[548,203],2]],blocks:[[534,247,58,274],[28,431,246,60]]},
 {pink:[],purple:[[440,94],[151,585]],cyan:[[220,79],[78,283],[547,485],[393,670]],summon:[448,309],boss:[305,228],floor:[[333,72],[77,126],[531,306],[261,392],[94,477],[292,511],[449,570]],
  warps:[[[88,201],[532,656],0],[[428,396],[77,667],1],[[532,176],[163,357],2]],blocks:[[136,119,56,172],[419,165,56,172]]}
];
pushDeep({id:'50',category:'deep',floor:50,name:'第50層',directMultiplier:30,weakMultiplier:10,powerChangeMultipliers:[1,8,24],
 gimmickOrder:['ワープ','地雷','減速床','反射制限','ブロック','パワーチェンジウォール','内部弱点','直殴り倍率アップ（30倍）','弱点倍率アップ（10倍）'],
 waves:deep50Layouts.map((a,i)=>{
  const noWeak={weakEnabled:false,weakPoint:null},holder=a.mid?'mid':a.boss?'boss':null,skull=holder?{crossSkull:'deep50Weak'}:{};
  const mob=(key,j,x,y,hp,extra)=>c8Mob(key+'-'+j,j,x,y,hp,{...noWeak,r:DEEP50_R.mob,...extra});
  const enemies=a.pink.map(([x,y],j)=>mob('pink',j,x,y,DEEP50_HP.pink,{tint:'#ff7c80',weakEnabled:true,internalWeak:true,weakRadius:16,attacks:[deep50MobAttack(i+j)]}));
  enemies.push(...a.purple.map(([x,y],j)=>mob('purple',j,x,y,DEEP50_HP.purple,{tint:'#cc99ff',...skull,attacks:[{kind:'revive',targets:'others',limit:2,countdown:1,interval:1},deep50MobAttack(i+j*2+2)]})));
  enemies.push(...a.cyan.map(([x,y],j)=>({...c7Restrict('cyan-'+j,'reflect',j,x,y,[],DEEP50_HP.cyan,{r:DEEP50_R.mob,tint:'#66ffff'}),attacks:[deep50MobAttack(i*2+j+1)]})));
  enemies.push(mob('summon',0,...a.summon,1e12,{shape:'rect',sides:4,r:DEEP50_R.summon,tint:'#c7ae31',summoner:true,cannotBeDefeated:true,retreatWhenAlone:true,attacks:[deep17Mines(6,1)]}));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid,DEEP50_HP.mid,[],deep50Attacks.mid(),{...noWeak,r:DEEP50_R.mid,tint:'#4472c4'}));
  if(a.boss)enemies.push(c7Boss('第50層の守護者',...a.boss,DEEP50_HP.boss[i-3],'#7030a0',deep50Attacks.boss[i-3](),{...noWeak,r:DEEP50_R.boss}));
  return deepArea(i,50,{enemies,...(holder?{crossSkulls:[{id:'deep50Weak',members:a.purple.map((_,j)=>'purple-'+j),effects:[{type:'grantWeak',targets:[holder],internal:true,radius:16}]}]}:{}),
   gimmicks:{warps:a.warps.map(([p,q,tone])=>({...c7Warps([p,q])[0],r:24,tone})),slowFloors:a.floor.map(([x,y])=>({x,y,r:32})),blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h}))}});
 })});
