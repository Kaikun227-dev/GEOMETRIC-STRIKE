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
  const enemies=a.m.map(([x,y,angle],j)=>c8Mob('mob-'+j,j,...deep1Point([x,y]),70000+i*15000,{...shapes[(i+j)%shapes.length],tint:colors[(i+j)%colors.length],r:45,weakEnabled:false}));
  enemies.push(...a.hard.map((p,j)=>c8Mob(keys[j],j,...deep1Point(p),100,{shape:'circle',r:26,tint:'#267fae',weakEnabled:false,hardenThreshold:10000,crossSkull:'weakSeal',attacks:[c7Attack('homing',{count:3,mult:.14,countdown:2,interval:3})]})));
  if(a.boss)enemies.push(c7Boss('第2層の守護者',...deep1Point(a.boss),i===3?1000000:1400000,'#8064a5',i===3?[
   c7Attack('pierce',{count:6,mult:.18,countdown:1,interval:2}),c7Attack('spread',{mult:.13,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.2,countdown:3,interval:3})
  ]:[c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:1,interval:3}),c7Attack('poisonSpread',{mult:.12,countdown:2,interval:3}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:3,interval:3})],{shape:'polygon',sides:5,r:98,weakEnabled:false}));
  const effects=a.m.map((p,j)=>({type:'grantWeak',targets:['mob-'+j],angle:p[2],radius:15}));
  if(a.boss)effects.push({type:'grantWeak',targets:['boss'],angle:a.angle,radius:16});
  return {name:i<3?'道中'+(i+1):'ボス'+(i-2),step:'DEPTH 2 / '+(i+1),...(a.boss?{bossPhase:i-2}:{}),enemies,
   crossSkulls:[{id:'weakSeal',members:keys,effects}],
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
// 道中2とボス戦は紫を全滅させるとクロスドクロで中ボス・ボスの防御が10倍ダウン。中ボス・ボスの弱点は図の黄色の位置（2か所はターンごとに交互）。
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
  const weakOf=sides=>({weakEnabled:true,weakAngles:sides.map(side=>c9Ang[side]),weakPoint:{angle:c9Ang[sides[0]],radius:16}});
  const enemies=a.cross.map(([x,y],j)=>c8Mob('cross-'+j,j,x,y,200000,{shape:'cruciform',sides:4,r:42,tint:'#c00000',weakEnabled:false,
   attacks:[c7Attack('plusLaser',{hits:2,width:84,mult:.18,countdown:1,interval:1})]}));
  enemies.push(...a.purple.map(([x,y],j)=>c8Mob(purpleKeys[j],j,x,y,800000,{...DEEP_SQUARE,r:42,tint:'#cc99ff',weakEnabled:false,...(holder?{crossSkull:'deep20Def'}:{}),
   attacks:[{kind:'revive',targets:'others',limit:2,countdown:2,interval:2},deep20MobAttack(i+j+2)]})));
  enemies.push(...a.pink.map(([x,y],j)=>c8Mob('pink-'+j,i+j,x,y,400000,{...DEEP_SQUARE,r:42,tint:'#ff7c80',weakEnabled:false,attacks:[deep20MobAttack(i+j)]})));
  enemies.push(...a.gray.map(([x,y],j)=>{const e=c7Restrict('gray-'+j,'pierce',i+j,x,y,[],10000);return {...e,attacks:e.attacks.filter(k=>k.kind!=='revive')};}));
  if(a.mid)enemies.push(c7Mid('mid',...a.mid.at,84000000,a.mid.weak.map(side=>c9Ang[side]),deep20Attacks.mid(),{...DEEP_SQUARE,r:80,tint:'#4472c4',...weakOf(a.mid.weak)}));
  if(a.boss)enemies.push(c7Boss('第20層の守護者',...a.boss.at,i===3?210000000:365000000,'#7030a0',deep20Attacks.boss[i-3](),{...DEEP_SQUARE,r:88,...weakOf(a.boss.weak)}));
  return deepArea(i,20,{enemies,...(holder?{crossSkulls:[{id:'deep20Def',members:purpleKeys,effects:[{type:'defenseDown',targets:[target],multiplier:DEEP20_DEF_DOWN}]}]}:{}),
   gimmicks:{blocks:a.blocks.map(([x,y,w,h])=>({x,y,w,h})),walls:a.walls.map(([side,start,end])=>({side,start,end,damage:1000}))}});
 })});
