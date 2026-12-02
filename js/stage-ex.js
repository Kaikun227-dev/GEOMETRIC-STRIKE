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
 hint:'大小の敵の間を狙って突破しよう。各エリアの2面にダメージウォールが展開される。',
 waves:deep1Layouts.map((a,i)=>{
  const enemies=a.mobs.map(([x,y,r],j)=>c8Mob('mob-'+j,j,...deep1Point([x,y]),r<30?4000:r>70?35000:11000,{shape:'square',sides:4,r:r*.94,weakEnabled:false,
   attacks:[c7Attack(j%2?'homing':'spread',j%2?{count:r>70?5:3,mult:.14,countdown:1+j%3,interval:3}:{ways:r>70?12:6,volleys:1,mult:.14,countdown:2+j%2,interval:3})]}));
  const attacks=i===2?[c7Attack('laser',{hits:2,mult:.2,countdown:2,interval:3}),c7Attack('meteor',{count:3,mult:.2,countdown:3,interval:3})]:i===3?[
   c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),c7Attack('dropBomb',{count:2,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('plusLaser',{hits:2,mult:.18,countdown:3,interval:3})]:[
   c7Attack('spread',{ways:12,volleys:2,mult:.13,countdown:1,interval:3}),c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.2,countdown:3,interval:3})];
  if(a.mid)enemies.push(c7Mid('mid',...deep1Point(a.mid),140000,a.angles,attacks,{shape:'square',sides:4,r:82}));
  if(a.boss)enemies.push(c7Boss('第1層の守護者',...deep1Point(a.boss),i===3?225000:300000,'#c56768',attacks,{shape:'square',sides:4,r:96,weakAngles:a.angles,weakPoint:{angle:a.angles[0],radius:15}}));
  return {name:i<3?'道中'+(i+1):'ボス'+(i-2),step:'DEPTH 1 / '+(i+1),...(a.boss?{bossPhase:i-2}:{}),enemies,
   gimmicks:{walls:(i%2?['top','bottom']:['left','right']).map(side=>c6Wall(side,600))}};
 })};
STAGES.push(stageDeep1);STAGE_BY_ID[stageDeep1.id]=stageDeep1;STAGE_DIFFICULTIES[stageDeep1.id]=3;

// 第2層：小型硬化敵の全滅で図の向きに弱点を付与する。
const deep2Layouts=[
 {m:[[155,205,-Math.PI/2],[440,95,-Math.PI/2],[545,295,-Math.PI/2],[45,370,-Math.PI/2]],hard:[[305,325]],warps:[[[45,115],[475,525]],[[445,235],[175,480]]]},
 {m:[[390,100,0],[545,100,Math.PI],[250,255,Math.PI/2],[250,415,-Math.PI/2],[60,620,0],[210,620,Math.PI]],hard:[[460,595],[460,690]],warps:[[[460,180],[130,560]],[[90,115],[525,500]]]},
 {m:[[215,305,0],[365,455,Math.PI]],hard:[[85,85],[495,85],[85,680],[495,680]],warps:[[[290,115],[200,445]],[[370,310],[280,650]]]},
 {m:[[60,100,Math.PI/2],[540,95,Math.PI/2],[255,320,-Math.PI/2],[350,320,-Math.PI/2],[300,495,Math.PI/2]],hard:[[75,565],[515,565]],boss:[300,100],angle:Math.PI/2,warps:[[[300,405],[300,695]],[[160,220],[445,220]]]},
 {m:[[45,145,0],[550,145,Math.PI],[45,325,0],[550,325,Math.PI],[155,725,Math.PI],[420,725,0]],hard:[[285,75],[285,240],[285,405]],boss:[285,595],angle:Math.PI/2,warps:[[[420,235],[58,615]],[[155,240],[540,615]]]}
];
const stageDeep2={id:'2',category:'deep',floor:2,name:'第2層',weakMultiplier:18,
 hint:'小さい青い敵はHP100・硬化しきい値10000。10000を超える一撃や毒で倒し、全滅させて他の敵の弱点を開こう。弱点倍率は18倍。',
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
STAGES.push(stageDeep2);STAGE_BY_ID[stageDeep2.id]=stageDeep2;STAGE_DIFFICULTIES[stageDeep2.id]=3;
