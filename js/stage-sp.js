'use strict';
// スペシャルステージ。共通ヘルパーは stages.js を先に読み込む。
// スペシャル：S-1。座標は設計図の600×760をフィールド内に変換。
const special1Layouts=[
 {name:'接触と共有の前哨',mid:[90,120],shares:[[220,130,1],[550,50,1],[425,250,0]],pink:[],high:[[55,430],[550,535]],restrict:[[168,487],[294,560],[419,487]],stars:[],purple:[],summon:[48,255],boost:[[295,460]],warp:[[70,340],[360,379],[160,342],[460,355],[258,346],[555,400]]},
 {name:'星核の反転',pink:[[425,90],[150,675]],high:[[48,407],[285,380],[550,340]],restrict:[[192,381],[380,381]],shares:[],stars:[[115,125,1],[490,640,0]],purple:[],summon:[575,70],boost:[[90,286],[503,477]],warp:[[300,184],[398,507],[380,264],[210,505],[215,272],[307,585]]},
 {name:'双核の連撃路',mid:[500,140],pink:[],high:[[358,202],[264,249],[50,494],[547,454]],restrict:[],shares:[[60,67,1],[545,560,1]],stars:[[271,672,0]],purple:[],summon:[35,721],boost:[[290,455]],warp:[[108,268],[513,685],[500,316],[122,603],[358,80],[396,484]]},
 {name:'反撃の蘇生双陣',pink:[[105,115],[290,373],[490,634]],high:[[46,429],[549,334]],restrict:[[490,249],[95,517]],shares:[],stars:[],purple:[[400,150,0,Math.PI],[194,605,1,0]],summon:[568,733],boost:[[156,252],[420,516]],warp:[[255,183],[340,583],[540,93],[171,378],[410,383],[50,630]]},
 {name:'七角の反転核',mid:[295,380],pink:[[197,91],[399,688]],high:[[358,47],[547,163],[49,587],[219,714]],restrict:[],shares:[[68,217,1],[529,545,1]],stars:[],purple:[],summon:[35,60],boost:[[462,92],[139,644]],warp:[[34,380],[423,381],[164,381],[556,381],[99,381],[490,381]]},
 {name:'反転王・下方の陣',boss:[112,647],pink:[[162,318],[370,589]],high:[[132,130],[222,524],[535,646]],restrict:[],shares:[[50,64,1],[558,339,1]],stars:[[522,180,0]],purple:[],summon:[592,50],boost:[[368,372]],warp:[[213,54],[479,501],[324,216],[340,711],[409,74],[69,487]]},
 {name:'反転王・対角の陣',boss:[490,170],pink:[[555,399],[55,495],[556,575]],high:[[380,62],[55,334],[240,719]],restrict:[],shares:[[80,70,1],[390,706,1]],stars:[],purple:[],summon:[42,709],boost:[[74,198],[556,487]],warp:[[185,94],[296,462],[171,359],[456,389],[315,261],[438,596]]},
 {name:'反転王・隠された終局',boss:[151,193],pink:[],high:[[64,62],[43,429],[554,363]],restrict:[[492,282],[98,515]],shares:[[300,396,1],[511,682,1]],stars:[],purple:[[197,140,1,0],[404,626,0,Math.PI]],summon:[574,91],boost:[[404,197],[192,586]],warp:[[155,358],[428,455],[484,98],[95,686],[369,275],[236,514]]}
];
const special1Point=([x,y])=>[28+x*.94,28+y*.90];
const stageS1={id:'S-1',category:'special',name:'反転する連撃の深淵',enemyTouchMultiplier:3,directMultiplier:20,weakMultiplier:12,
 waves:special1Layouts.map((a,i)=>{
  const target=a.mid?'mid':'boss',toggle=[{type:'toggleWeak',targets:'all'}];
  const weak=(on,external=false,angle=0)=>{const point={internal:!external,angle,radius:16};return {toggleWeakPoint:point,weakEnabled:!!on,...(on?{weakPoint:{...point}}:{})};};
  const mob=(key,j,point,hp,extra={})=>c8Mob(key,j,...special1Point(point),hp,{r:43,shape:'square',sides:4,weakEnabled:false,...extra});
  const enemies=a.pink.map((p,j)=>mob('mob-'+j,j,p,500000+i*50000,{shape:'polygon',sides:6}));
  enemies.push(...a.high.map((p,j)=>mob('high-'+j,j,p,1e12,{shape:'circle',sides:0,tint:'#367db1',cannotBeDefeated:true,retreatWhenAlone:true,counterEffects:toggle})));
  enemies.push(...a.restrict.map((p,j)=>({...c7Restrict('restrict-'+j,'reflect',j,...special1Point(p),[],200000+i*20000),attacks:[c7Attack('homing',{count:3,mult:.16,countdown:1,interval:2})]})));
  const shares=a.shares.map(([x,y,on],j)=>mob('share-'+j,j,[x,y],6400000+i*200000,{shape:'polygon',sides:6,tint:'#58893a',hpShare:[target],retreatWhenShareDead:true,...weak(on)}));
  const reserves=i===7?shares:[];if(i!==7)enemies.push(...shares);
  enemies.push(...a.stars.map(([x,y,on],j)=>mob('star-'+j,j,[x,y],10000000+i*200000,{shape:'starBattery',sides:8,r:78,tint:'#d4b535',...weak(on),attacks:[c7Attack('reflectCross',{mult:.15,countdown:1,interval:3}),c7Attack('meteor',{count:4,mult:.2,countdown:2,interval:3})]})));
  const purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  enemies.push(...a.purple.map(([x,y,on,angle],j)=>mob(purpleKeys[j],j,[x,y],8000000+i*150000,{shape:'polygon',sides:8,r:74,tint:'#a27bc5',counterEffects:toggle,...weak(on,true,angle),
   ...(i===7?{crossSkull:'reveal'}:{}),attacks:[{kind:'revive',targets:purpleKeys.filter(k=>k!==purpleKeys[j]),countdown:2,interval:2},c7Attack('spread',{ways:8,volleys:2,mult:.12,countdown:1,interval:2})]})));
  const revivalTargets=[...enemies.filter(e=>e.key.startsWith('mob-')||e.key.startsWith('share-')||e.key.startsWith('restrict-')).map(e=>e.key),...reserves.map(e=>e.key)];
  enemies.push(mob('summoner',0,a.summon,1e12,{r:18,tint:'#c7ae31',summoner:true,retreatWhenAlone:true,attacks:[{kind:'revive',targets:revivalTargets,countdown:4,interval:4}]}));
  if(a.mid||a.boss){
   const pattern=i===0?[
    c7Attack('spread',{ways:12,volleys:2,mult:.15,countdown:1,interval:2}),c7Attack('meteor',{count:6,mult:.2,countdown:2,interval:3}),c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:3,interval:3})
   ]:i===2?[
    c7Attack('pierce',{count:6,mult:.18,countdown:1,interval:2}),c7Attack('poisonBomb',{mult:.18,radius:200,maxHits:2,countdown:2,interval:3}),c7Attack('reflectCross',{mult:.15,countdown:3,interval:3})
   ]:i===4?[
    c7Attack('vibration',{radius:200,push:90,mult:.35,countdown:1,interval:2}),c7Attack('wayLaser',{count:12,hits:2,width:24,mult:.14,countdown:2,interval:3}),c7Attack('meteor',{count:6,mult:.2,countdown:3,interval:3})
   ]:i===5?[
    c7Attack('homing',{count:8,mult:.17,countdown:1,interval:2}),c7Attack('dropBomb',{count:4,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('reflectLaser',{bounces:3,mult:.18,countdown:3,interval:3})
   ]:i===6?[
    c7Attack('pierce',{count:8,mult:.18,countdown:1,interval:2}),c7Attack('poisonSpread',{ways:16,volleys:2,mult:.12,countdown:2,interval:3}),c7Attack('scramble',{mult:.14,countdown:3,interval:3})
   ]:[
    c7Attack('wayLaser',{count:16,hits:2,width:24,mult:.14,countdown:1,interval:3}),c7Attack('meteor',{count:8,mult:.2,countdown:2,interval:3}),c7Attack('poisonBomb',{mult:.18,radius:220,maxHits:2,countdown:3,interval:3})];
   if(i!==0)pattern.push({kind:'effect',countdown:3,interval:4,effects:[{type:'enableCounter',durationTurns:1}]});
   const extra={shape:'polygon',sides:i===0?5:7,r:a.boss?108:92,tint:i===0?'#367db1':'#666975',...(i===0?{weakEnabled:false}:{...weak(false),timedCounterEffects:toggle}),...(i===7?{startTransparent:true,stealthManaged:true}:{})};
   const pos=special1Point(a.mid||a.boss);
   enemies.push(a.mid?c7Mid('mid',...pos,i===0?24000000:36000000,[],pattern,extra):c7Boss('反転王',...pos,[48000000,64000000,86000000][i-5],'#565967',pattern,extra));
  }
  const crossSkulls=i===7?[{id:'reveal',members:purpleKeys,effects:[{type:'reveal',targets:['boss']},{type:'summon',keys:reserves.map(e=>e.key)}]}]:[];
  const w=a.warp.map(special1Point);
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,reserves,crossSkulls,
   gimmicks:{slowWalls:['top','right','bottom','left'].map(c6Slow),boosts:a.boost.map(p=>{const [x,y]=special1Point(p);return {x,y,r:28};}),warps:c7Warps([w[0],w[1]],[w[2],w[3]],[w[4],w[5]])}};
 })};
STAGES.push(stageS1);STAGE_BY_ID[stageS1.id]=stageS1;

// S-2：設計図座標600×760。各配列は [x,y,重力バリア半径]。
const special2Layouts=[
 {name:'連結する火種',pink:[[135,185,112],[355,110,112],[250,515,112],[485,435,112]],purple:[[60,395],[537,220]],blue:[[300,318]],gold:[],gray:[],dark:[]},
 {name:'星と噴炎の対陣',pink:[[175,68],[405,675]],purple:[],blue:[[305,369,112]],gold:[[102,414],[500,337]],gray:[],dark:[[540,60,190],[53,706,200]]},
 {name:'再生する三角炉',pink:[],purple:[[286,383]],blue:[],gold:[],gray:[[85,223,140],[495,223,140],[286,640,135]],dark:[]},
 {name:'重力の交差炉',mid:[290,360],pink:[],purple:[[55,63],[530,696,115]],blue:[[185,241,112],[395,485]],gold:[],gray:[],dark:[[395,258,195],[177,475,195]]},
 {name:'四星の硬化陣',pink:[],purple:[],blue:[[285,370,112]],gold:[[105,232],[495,125,190],[105,515],[485,645,180]],gray:[],dark:[]},
 {name:'噴炎王・連結',boss:[290,370,230],pink:[[48,388],[535,356]],purple:[],blue:[[65,82],[530,694]],gold:[],gray:[],dark:[]},
 {name:'噴炎王・星の封印',boss:[95,663],pink:[],purple:[],blue:[[350,320,112]],gold:[[83,124],[510,146,185],[83,381,180],[350,585],[515,585]],gray:[],dark:[[190,545,200]],reservePink:[[255,89],[550,425]]},
 {name:'噴炎王・終焉の炉',boss:[290,665,230],pink:[],purple:[[177,303,135],[417,303,135]],blue:[],gold:[],gray:[[297,122],[80,535],[520,535]],dark:[],reserveBlue:[[54,237],[547,237]],reserveDark:[[297,43,190],[302,507,190]]}
];
const stageS2={id:'S-2',category:'special',name:'蒼炎に繋がれた星炉',allyTouchMultiplier:20,directMultiplier:10,weakMultiplier:15,
 waves:special2Layouts.map((a,i)=>{
  const enemies=[],reserves=[],pinkKeys=[],purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  const mob=(key,p,hp,extra={})=>c8Mob(key,0,...special1Point(p),hp,{r:43,shape:'polygon',sides:6,tint:'#e68288',weakEnabled:false,damageLink:true,...(p[2]?{gravity:p[2]*.94}:{}),attacks:[c7Attack('homing',{count:4,mult:.17,countdown:1,interval:2})],...extra});
  const pink=(p,j)=>{const key='pink-'+j;pinkKeys.push(key);return mob(key,p,1000000+i*180000);};
  enemies.push(...a.pink.map(pink));reserves.push(...(a.reservePink||[]).map(pink));
  const blue=(p,j)=>mob('blue-'+j,p,1e12,{shape:'polygon',sides:5,tint:'#367eb8',cannotBeDefeated:true,retreatWhenAlone:true,weakEnabled:true,
   convergenceWeak:{angles:[0],internal:true,startLevel:2,multipliers:[50,50,50]},
   attacks:[{kind:'flarePillar',pillarCount:1,radius:155,flareDamage:1500,countdown:1,interval:1}]});
  enemies.push(...a.blue.map(blue));reserves.push(...(a.reserveBlue||[]).map(blue));
  const dark=(p,j)=>mob('dark-'+j,p,1e12,{r:30,shape:'square',sides:4,tint:'#7935a2',damageLink:true,cannotBeDefeated:true,retreatWhenAlone:true,attacks:[c7Attack('poisonSpread',{mult:.12,countdown:1,interval:2})]});
  enemies.push(...a.dark.map(dark));reserves.push(...(a.reserveDark||[]).map(dark));
  enemies.push(...a.purple.map((p,j)=>mob(purpleKeys[j],p,1700000+i*180000,{shape:'circle',sides:0,tint:'#b28adc',attacks:[{kind:'revive',targets:'others',limit:2,countdown:1,interval:1},c7Attack('spread',{mult:.11,countdown:2,interval:3})]})));
  enemies.push(...a.gold.map((p,j)=>mob('gold-'+j,p,4200000+i*400000,{r:76,shape:'starBattery',sides:8,tint:'#dfbd31',hardenThreshold:200000,attacks:[c8Mines(3,1,3),c7Attack('reflectCross',{bounces:2,mult:.15,countdown:2,interval:3})]})));
  enemies.push(...a.gray.map((p,j)=>mob('gray-'+j,p,12500000+i*300000,{r:54,tint:'#888a98',weakEnabled:true,internalWeak:true,attacks:[{kind:'revive',targets:purpleKeys,countdown:2,interval:2},c7Attack('homing',{count:8,mult:.18,countdown:1,interval:3})]})));
  if(a.mid||a.boss){
   const point=a.mid||a.boss,patterns=[
    [c7Attack('homing',{count:12,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{mult:.16,countdown:2,interval:3})],
    [c7Attack('dropBomb',{count:4,mult:.2,countdown:1,interval:3}),c7Attack('wayLaser',{count:12,mult:.15,countdown:2,interval:3})],
    [c7Attack('poisonSpread',{mult:0.06,countdown:1,interval:3}),c7Attack('meteor',{count:6,mult:.18,countdown:2,interval:2})],
    [c7Attack('pierce',{count:12,mult:.16,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:4,mult:.16,countdown:2,interval:3})]
   ][a.mid?0:i-4];
   const extra={r:a.boss?90:77,shape:a.boss?'polygon':'circle',sides:a.boss?8:0,weakEnabled:false,damageLink:true,...(point[2]?{gravity:point[2]*.94}:{}),...(i>=6?{startTransparent:true,stealthManaged:true}:{})};
   const attacks=[...patterns,c7Attack('allRangeBullet',{count:a.mid?100:200,countdown:4,interval:3}),c8Mines(8,1,3)];
   enemies.push(a.mid?c7Mid('mid',...special1Point(point),24000000,[],attacks,extra):c7Boss('蒼炎王',...special1Point(point),[44000000,68000000,82000000][i-5],'#d2b663',attacks,extra));
  }
  const crossSkulls=i>=6?[{id:'reveal',members:enemies.filter(e=>e.key.startsWith(i===6?'gold-':'gray-')).map(e=>e.key),effects:[{type:'retreat',targets:purpleKeys},{type:'reveal',targets:['boss']},{type:'summon',keys:reserves.map(e=>e.key)}]}]:[];
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,reserves,crossSkulls,gimmicks:{}};
 })};
STAGES.push(stageS2);STAGE_BY_ID[stageS2.id]=stageS2;


// ===========================================================================
// スペシャル S-3（旧 stage-sp3.js。v17で統合）
// ===========================================================================
// スペシャル：S-3（ランチャーパネル初登場）。
// ギミック：ダメージウォール（4面）・ワープ・反射制限・貫通制限・ランチャーパネル・撃種加速パネル・撃種変化パネル・HP共有・防御ダウン（3）・直殴り倍率アップ（5）。
// 座標はユーザーの設計図（画像のピクセル座標）をそのまま書き、各エリアの白枠（box）から盤面（FIELD 28〜592 × 28〜712）へ換算する。
// 設計図の記号：
//   赤い敵＝通常敵 / 紫の敵＝蘇生敵（2ターンごとに他の敵を2体蘇生） / 緑の敵＝HP共有敵（中ボス・ボスとHP共有し、毎ターン中ボス・ボスを透明化）
//   水色の丸＝反射制限 / 灰色の丸＝貫通制限 / 黄色の丸＝中ボス・ボスの弱点（複数はターンごとに交互、中央は内部弱点）
//   赤・青の四角＝撃種加速パネル / ピンクの四角＝ランチャーパネル / 青とオレンジの斜め四角＝撃種変化パネル
//   小さい丸（紫・青・紺）＝ワープ。同じ色の2つが1組（ワープの描画色の順：紫→青→紺）。
// 制限敵以外（通常・蘇生・HP共有・中ボス・ボス）は四角で描く。HP は仮の値（v15で全体を約4割に下方修正）。
const S3_BOX={L1:[7,10,586,750],R1:[755,10,585,750],L2:[9,8,587,750],R2:[758,8,585,750],L3:[5,5,586,752],R3:[752,5,586,752],L4:[9,10,587,752],R4:[758,10,585,752]};
const s3Point=(box,[x,y],r=0)=>{const [bx,by,bw,bh]=S3_BOX[box];
 return [clamp(28+(x-bx)/bw*564,28+r,592-r),clamp(28+(y-by)/bh*684,28+r,712-r)];};
const S3_UP=-Math.PI/2,S3_DOWN=Math.PI/2,S3_LEFT=Math.PI,S3_RIGHT=0;
// mob=通常敵, revive=蘇生敵, share=HP共有敵, reflect=反射制限（水色）, pierce=貫通制限（灰）, red/blue=撃種加速パネル, launch=ランチャー, type=撃種変化, warp=[紫ペア,青ペア,紺ペア]
const special3Layouts=[
 {name:'射出の序章',box:'L1',mob:[[296,115],[69,334],[532,334]],revive:[[72,115],[532,115]],share:[],reflect:[],pierce:[],
  red:[[183,244],[404,423]],blue:[[404,244],[183,423]],launch:[],type:[],warp:[[[183,536],[514,494]],[[287,328],[287,498]],[[72,475],[401,537]]]},
 {name:'反転するランチャー',box:'R1',mob:[[1039,378]],revive:[[1209,134],[847,647]],share:[],reflect:[[847,126],[1274,386]],pierce:[[817,376],[1209,645]],
  red:[[1039,272],[927,377]],blue:[[1157,377],[1039,481]],launch:[[1037,106],[905,518],[1170,522]],type:[],warp:[[[1290,58],[1043,702]],[[934,196],[1039,594]],[[790,47],[1125,196]]]},
 {name:'双撃の中核',box:'L2',mob:[],revive:[],share:[],reflect:[[94,92],[510,661]],pierce:[[510,92],[94,661]],
  mid:{at:[292,364],angles:[S3_UP,S3_DOWN]},
  red:[[172,241],[414,243]],blue:[[172,486],[414,486]],launch:[],type:[[56,365],[545,375]],warp:[[[203,81],[379,636]],[[379,81],[289,541]],[[293,175],[203,635]]]},
 {name:'翠の共有陣',box:'R2',mob:[[913,218],[916,538]],revive:[],share:[[870,108],[1225,283],[1225,484],[870,652]],reflect:[],pierce:[],
  mid:{at:[1132,383],angles:[S3_RIGHT]},
  red:[[1298,386]],blue:[[990,72],[990,678]],launch:[[1257,188],[813,379],[1257,603]],type:[[1094,50],[916,379],[1095,718]],warp:[[[1044,236],[1275,671]],[[1150,175],[1059,551]],[[1266,120],[1164,617]]]},
 {name:'制限の回廊',box:'L3',mob:[],revive:[],share:[],reflect:[[186,171],[411,308],[186,445],[411,582]],pierce:[[411,171],[186,308],[411,445],[186,582]],
  red:[[298,383]],blue:[[43,280],[548,480]],launch:[[546,243],[45,521]],type:[[45,156],[548,590]],warp:[[[298,72],[298,468]],[[297,186],[299,586]],[[298,303],[299,703]]]},
 {name:'射出王・三点の弱点',box:'R3',mob:[],revive:[],share:[[870,412],[1209,416]],reflect:[[837,126],[1239,684]],pierce:[[1240,130],[837,684]],
  boss:{at:[1045,222],angles:[S3_UP,S3_LEFT,S3_RIGHT]},
  red:[[932,527],[1164,527]],blue:[[1045,47]],launch:[],type:[[808,524],[1287,524]],warp:[[[798,272],[1293,272]],[[891,272],[1112,643]],[[1203,272],[972,641]]]},
 {name:'射出王・蘇生の包囲',box:'L4',mob:[],revive:[[499,131],[124,656]],share:[],reflect:[[224,131],[224,550]],pierce:[[82,329],[478,404]],
  boss:{at:[398,560],angles:[S3_RIGHT,S3_DOWN]},
  red:[[403,62],[563,560]],blue:[[68,564],[400,725]],launch:[[75,94],[545,274],[267,686]],type:[[371,272],[128,468]],warp:[[[185,276],[506,670]],[[248,352],[565,724]],[[103,163],[310,434]]]},
 {name:'射出王・内なる核',box:'R4',mob:[[871,96],[1217,656]],revive:[],share:[[1213,100],[875,646]],reflect:[[808,366]],pierce:[[1291,366]],
  boss:{at:[1055,362],internal:true},
  red:[[1278,204],[1203,367]],blue:[[903,363],[833,525]],launch:[[1056,176],[1053,578]],type:[[1053,65],[797,174],[1292,580],[1055,710]],warp:[[[1166,234],[939,483]],[[958,139],[1160,586]],[[1125,68],[968,660]]]}
];
const S3_SQUARE={shape:'square',sides:4};
const S3_ATTACKS=[
 [c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:2,mult:.16,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.18,countdown:3,interval:3})],
 [c7Attack('pierce',{count:6,mult:.17,countdown:1,interval:2}),c7Attack('dropBomb',{count:3,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('spread',{ways:16,volleys:2,mult:.12,countdown:3,interval:3})],
 [c7Attack('reflectLaser',{bounces:2,mult:.18,countdown:1,interval:2}),c7Attack('poisonSpread',{mult:.11,countdown:2,interval:3}),c7Attack('wayLaser',{count:12,hits:2,width:24,mult:.14,countdown:3,interval:3})],
 [c7Attack('homing',{count:8,mult:.17,countdown:1,interval:2}),c7Attack('plusLaser',{hits:2,mult:.18,countdown:2,interval:3}),c7Attack('meteor',{count:6,mult:.18,countdown:3,interval:3})],
 [c7Attack('wayLaser',{count:16,hits:2,width:24,mult:.14,countdown:1,interval:3}),c7Attack('dropBomb',{count:4,radius:100,mult:.18,countdown:2,interval:3}),c7Attack('poisonBomb',{mult:.18,radius:200,maxHits:2,countdown:3,interval:3})]
];
// ランページ（64方向のいずれかへ極太レーザーを順に。反射しない）：中ボス10本・ボス20本（v14）
// S-3はスクランブルに近いテンポで、約0.085秒ごとにレーザーを放つ。
const S3_RAMPAGE={mid:c7Attack('rampage',{count:10,gap:.085,countdown:2,interval:3}),boss:c7Attack('rampage',{count:20,gap:.045,countdown:2,interval:3})};
const stageS3={id:'S-3',category:'special',name:'射出する撃種の迷宮',directMultiplier:10,
 gimmickOrder:['ダメージウォール','ワープ','反射制限','貫通制限','ランチャーパネル','撃種加速パネル','撃種変化パネル','HP共有','防御ダウン（3倍）','直殴り倍率アップ（5倍）'],
 waves:special3Layouts.map((a,i)=>{
  const P=(p,r=0)=>s3Point(a.box,p,r);
  const enemies=[],shareKeys=a.share.map((_,j)=>'share-'+j),reviveKeys=a.revive.map((_,j)=>'revive-'+j),target=a.mid?'mid':a.boss?'boss':null;
  const mob=(key,n,p,hp,extra={})=>c8Mob(key,n,...P(p,42),hp,{...S3_SQUARE,r:42,weakEnabled:false,...extra});
  enemies.push(...a.mob.map((p,j)=>mob('mob-'+j,i+j,p,50000+i*25000,{tint:'#e2787a'})));
  enemies.push(...a.revive.map((p,j)=>mob('revive-'+j,j,p,80000+i*20000,{tint:'#b28adc',...(i===6?{crossSkull:'reviveSeal'}:{}),
   attacks:[{kind:'revive',targets:'others',skipRestricted:false,limit:2,countdown:2,interval:2},c7Attack('spread',{ways:8,volleys:1,mult:.12,countdown:1,interval:3})]})));
  // 制限敵自身の蘇生攻撃は外すが、紫の敵の蘇生対象には制限敵も含める。
  const restrict=(kind,list)=>list.map((p,j)=>{const e=c7Restrict(kind+'-'+j,kind,i+j,...P(p,38),[],70000);return {...e,attacks:e.attacks.filter(a=>a.kind!=='revive')};});
  enemies.push(...restrict('reflect',a.reflect),...restrict('pierce',a.pierce));
  // HP共有敵：受けたダメージを中ボス／ボスにも与える（透明化中でも届く）。毎ターン中ボス／ボスを透明化し直す。
  enemies.push(...a.share.map((p,j)=>mob(shareKeys[j],j,p,[100000,100000,160000,160000][Math.min(3,i-3)]||100000,{tint:'#58893a',
   hpShare:[target],shareThroughStealth:true,retreatWhenShareDead:true,crossSkull:'shareSeal',
   attacks:[{kind:'effect',countdown:1,interval:1,effects:[{type:'transparent',targets:[target],keep:true}]},c7Attack('homing',{count:3,mult:.15,countdown:2,interval:3})]})));
  // 中ボス・ボスは最初は透明ではない。HP共有敵の攻撃（毎ターン終了時の透明化）によってのみ透明になる（v14）
  const stealth={};
  const weak=b=>b.internal?{weakEnabled:true,internalWeak:true,weakRadius:16}:{weakEnabled:true,weakAngles:b.angles,weakPoint:{angle:b.angles[0],radius:16}};
  if(a.mid)enemies.push(c7Mid('mid',...P(a.mid.at,86),i===2?1240000:2540000,[a.mid.angles[0]],[...S3_ATTACKS[i===2?0:1],S3_RAMPAGE.mid],{...S3_SQUARE,r:86,tint:'#c44a4a',...weak(a.mid),...stealth}));
  if(a.boss)enemies.push(c7Boss('射出王',...P(a.boss.at,100),[3160000,4280000,5250000][i-5],'#8f3a12',[...S3_ATTACKS[i-3],S3_RAMPAGE.boss],{...S3_SQUARE,r:100,...weak(a.boss),...stealth}));
  const crossSkulls=[
   ...(shareKeys.length?[{id:'shareSeal',members:shareKeys,effects:[{type:'reveal',targets:[target]},{type:'defenseDown',targets:[target],multiplier:3}]}]:[]),
   ...(i===6?[{id:'reviveSeal',members:reviveKeys,effects:[{type:'defenseDown',targets:['boss'],multiplier:3}]}]:[])
  ];
  const panel=(list,extra={})=>list.map(p=>{const [x,y]=P(p,27);return {x,y,r:27,...extra};});
  const warps=a.warp.map(pair=>pair.map(p=>P(p,22)));
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,crossSkulls,
   gimmicks:{walls:['top','right','bottom','left'].map(s=>c6Wall(s)),warps:c7Warps(...warps),
    typeBoosts:[...panel(a.red,{color:'red'}),...panel(a.blue,{color:'blue'})],
    ...(a.launch.length?{launchers:panel(a.launch)}:{}),...(a.type.length?{typePanels:panel(a.type)}:{})}};
 })};
STAGES.push(stageS3);STAGE_BY_ID[stageS3.id]=stageS3;


// ===========================================================================
// スペシャル S-4（v23・スパークウォール／スパークコンテナ初登場）
// ===========================================================================
// ギミック：ウィンド・減速床・ブロック（青文字）・スパークウォール・スパークコンテナ・収束弱点・防御ダウン（5）・直殴り倍率アップ（20）。報酬：ストーン×30（progression.js）。
// 座標はユーザーの設計図（画像のピクセル座標）をそのまま書き、各エリアの枠（box）から盤面へ換算する（S-3 と同じ方式）。
// 敵の仕様（ユーザー指定・12/08）：敵は四角、青は6角形、黄色は8角形。
//   赤＝通常の雑魚 / 紫＝蘇生敵（2ターンごとに、紫を含む他の敵を2体蘇生。黄色は蘇生しない） / 青＝毎ターン毒霧（倒せない高HP。他の敵が全滅すると撤退）
//   黄色＝収束弱点（橙×3・赤×50）＋硬化（40,000,000以下のダメージは1） / 黄色の丸＝中ボス・ボスの弱点（2か所はターンごとに交互）
//   床＝減速床 / 水色の四角＝スパークコンテナ / 壁沿いの水色の帯＝スパークウォール / 灰色の点線円と矢印＝中ボス・ボスの移動先（4ターンごと）
// スパークの倍率：壁に触れた回数 0／1／2／3／4 → 2／4／8／24／72倍。中ボス・ボスは2ターンごとに毒霧。
// 道中3・ボス1：紫の敵が毎ターン中ボス／ボスを透明化。ボス2・ボス3：ボスは最初から透明。ボス3は黄色の敵も毎ターン透明化し、黄色を全て倒すと透明化が解ける。
// 道中3・ボス戦：紫の敵（いなければ黄色の敵）を全て倒すとクロスドクロで中ボス・ボスが姿を現し、防御が5倍ダウン。
// 中ボスは6方向、ボスは12方向のスパイラルレイ（敵版：各砲台から一番近い味方へビーム、1ヒット85）を撃つ。HP は仮の値。
const S4_BOX=[[8,8,586,750],[755,8,586,752],[6,10,587,751],[755,10,586,752],[7,14,586,750],[755,14,585,750],[8,10,586,752],[757,10,584,752]];
const s4Point=(i,[x,y],r=0)=>{const [bx,by,bw,bh]=S4_BOX[i];return [clamp(28+(x-bx)/bw*564,28+r,592-r),clamp(28+(y-by)/bh*684,28+r,712-r)];};
// 壁沿いの位置（top/bottom は x、left/right は y）を盤面の座標へ
const s4Along=(i,side,v)=>{const [bx,by,bw,bh]=S4_BOX[i];return side==='top'||side==='bottom'?clamp(28+(v-bx)/bw*564,28,592):clamp(28+(v-by)/bh*684,28,712);};
// red／purple／blue=[x,y]、yellow=[x,y,[弱点1],[弱点2]]（弱点は画像上の位置）、mid／boss={at,weak:[弱点の位置…],converge?,move?}
// floor=減速床、spark=スパークコンテナ、walls=[辺,開始,終了]（スパークウォール）、blocks=[左,上,右,下]
const special4Layouts=[
 {name:'火花の導線',red:[[293,355],[70,466]],purple:[[503,116]],blue:[[54,83]],yellow:[],
  floor:[[309,116],[129,286],[489,403],[54,552],[175,555],[301,555],[422,555],[548,555]],spark:[[398,250],[187,467]],walls:[],blocks:[]},
 {name:'風の環と火花の枠',red:[],purple:[[828,100],[1270,100],[828,689],[1270,697]],blue:[[1048,383]],yellow:[],
  floor:[[1048,250],[938,294],[1149,292],[894,383],[1202,384],[930,475],[1164,475],[1045,515]],spark:[],
  walls:[['top',1075,1341],['left',8,302],['right',467,760],['bottom',755,1021]],blocks:[]},
 {name:'雷核の追跡',red:[[295,279],[194,387],[397,387],[295,494]],purple:[[207,87],[393,700]],blue:[],yellow:[],
  mid:{at:[473,152],weak:[[473,73],[473,234]],move:[128,640]},
  floor:[[294,129],[178,275],[415,275],[63,386],[536,386],[178,493],[415,493],[295,664]],spark:[[296,386]],walls:[['top',303,593],['bottom',6,293]],blocks:[]},
 {name:'収束する双璧',red:[],purple:[[832,630],[1257,627]],blue:[[1045,718]],yellow:[[881,205,[881,125],[881,281]],[1229,368,[1229,288],[1229,446]]],
  floor:[[810,55],[1113,135],[1278,173],[1049,372],[834,484],[1277,517]],spark:[[1043,535]],walls:[['top',907,1188],['bottom',755,908],['bottom',1188,1341]],blocks:[[918,572,1172,631]]},
 {name:'四隅の火種',red:[],purple:[[302,186],[161,387],[443,387],[302,593]],blue:[[302,387]],yellow:[],
  floor:[[156,51],[442,51],[53,163],[548,163],[51,616],[548,618],[156,728],[442,728]],spark:[[43,50],[555,50],[43,727],[555,727]],walls:[],blocks:[]},
 {name:'火花王・上下の封印',red:[[830,267],[1263,267],[830,523],[1263,523]],purple:[[1045,95],[1045,675]],blue:[],yellow:[],
  boss:{at:[1045,387],weak:[[1045,293],[1045,480]]},
  floor:[[888,144],[1193,144],[811,395],[1279,395],[888,634],[1193,634]],spark:[[1044,225],[1044,549]],walls:[],blocks:[]},
 {name:'火花王・昇る雷核',red:[],purple:[],blue:[],yellow:[[155,235,[74,235],[231,235]],[440,535,[363,535],[517,535]]],
  boss:{at:[293,632],weak:[[194,632],[393,632]],move:[293,134]},
  floor:[[102,85],[514,182],[408,366],[169,414],[103,591],[487,661]],spark:[[557,47],[293,385],[44,723]],walls:[['left',10,332],['right',437,762]],blocks:[]},
 {name:'火花王・雷光の檻',red:[[1237,262],[874,564]],purple:[[902,413],[1203,411]],blue:[],yellow:[[1057,592,[1057,513],[1057,668]]],
  boss:{at:[1048,178],weak:[[980,102],[1125,248]],converge:true,move:[1225,632]},
  floor:[[848,113],[1249,119],[912,281],[1133,338],[826,649],[945,694],[1124,710],[1285,638]],spark:[[1052,414]],
  walls:[['top',957,1151],['bottom',957,1151],['left',10,762],['right',10,762]],blocks:[[767,320,820,507],[1282,321,1330,508]]}
];
// スパイラルレイ（敵）：中ボス6方向・ボス12方向。毒霧：青は毎ターン、中ボス・ボスは2ターンごと（ENEMY_ATTACKS.poisonFog：盤面全体・ウィンド扱い）
const S4_SPIRAL={mid:c7Attack('spiralRay',{count:6,countdown:1,interval:3}),boss:c7Attack('spiralRay',{count:12,countdown:1,interval:3})};
const s4Fog=(countdown,interval)=>c7Attack('poisonFog',{countdown,interval});
// 中ボス・ボスの攻撃パターンは移動を含めて4つまで（ユーザー指定 12/08）
const S4_MID_ATTACKS=[S4_SPIRAL.mid,s4Fog(2,2),c7Attack('homing',{count:12,mult:.17,countdown:2,interval:2})]; // ＋移動
const S4_BOSS_ATTACKS=[
 [S4_SPIRAL.boss,s4Fog(1,2),c7Attack('wayLaser',{count:16,hits:2,width:24,mult:.14,countdown:2,interval:3}),c7Attack('meteor',{count:5,mult:.19,countdown:3,interval:2})],
 [{...S4_SPIRAL.boss,countdown:2},s4Fog(1,2),c7Attack('pierce',{count:16,mult:.12,countdown:1,interval:2})], // ＋移動
 [S4_SPIRAL.boss,s4Fog(1,2),c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:2,interval:3})] // ＋移動
];
// 赤い雑魚の攻撃（並び順で入れ替えて変化をつける）
const S4_RED_ATTACKS=[
 c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),c7Attack('spread',{ways:8,volleys:2,mult:.13,countdown:2,interval:2}),
 c7Attack('pierce',{count:4,mult:.16,countdown:2,interval:3}),c7Attack('meteor',{count:3,mult:.17,countdown:1,interval:3}),c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:2,interval:3})
];
const S4_SQUARE={shape:'square',sides:4},S4_HEX={shape:'polygon',sides:6},S4_OCT={shape:'polygon',sides:8};
const S4_CONVERGE=angles=>({weakEnabled:true,convergenceWeak:{angles,startLevel:1,multipliers:[3,3,50]}}); // 1つ目（橙）×3・2つ目（赤）×50
const S4_STEALTH_AREAS=[2,5],S4_START_STEALTH_AREAS=[6,7]; // 道中3・ボス1＝紫が毎ターン透明化、ボス2・3＝最初から透明
const stageS4={id:'S-4',category:'special',name:'迸る火花の回廊',directMultiplier:20,sparkMultipliers:[2,4,8,24,72],
 gimmickOrder:['ウィンド','減速床','ブロック','スパークウォール','スパークコンテナ','収束弱点','防御ダウン（5倍）','直殴り倍率アップ（20倍）'],
 waves:special4Layouts.map((a,i)=>{
  const P=(p,r=0)=>s4Point(i,p,r),enemies=[],target=a.mid?'mid':a.boss?'boss':null;
  const angleOf=(center,p)=>{const c=P(center),w=P(p);return Math.atan2(w[1]-c[1],w[0]-c[0]);};
  const redKeys=a.red.map((_,j)=>'red-'+j),yellowKeys=a.yellow.map((_,j)=>'yellow-'+j),purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  const reviveTargets=[...redKeys,...purpleKeys]; // 黄色・青・中ボス・ボスは蘇生しない
  enemies.push(...a.red.map((p,j)=>c8Mob(redKeys[j],i+j,...P(p,42),500000,{...S4_SQUARE,r:42,tint:'#ef7b7f',weakEnabled:false,attacks:[S4_RED_ATTACKS[(i+j)%S4_RED_ATTACKS.length]]})));
  const keepBossHidden=()=>({kind:'effect',countdown:1,interval:1,effects:[{type:'transparent',targets:[target],keep:true}]});
  const stealthTurn=target&&S4_STEALTH_AREAS.includes(i)?[keepBossHidden()]:[];
  const yellowHides=!!target&&i===7; // ボス3：黄色が毎ターンボスを透明化（黄色を全て倒すと解除）
  const yellowStealthTurn=yellowHides?[keepBossHidden()]:[];
  enemies.push(...a.purple.map((p,j)=>c8Mob(purpleKeys[j],j,...P(p,42),1000000,{...S4_SQUARE,r:42,tint:'#c39af5',weakEnabled:false,
   attacks:[{kind:'revive',targets:reviveTargets.filter(k=>k!==purpleKeys[j]),limit:2,countdown:2,interval:2},...stealthTurn,
    c7Attack(j%2?'wayLaser':'spread',j%2?{count:8,mult:.13,countdown:1,interval:3}:{ways:10,volleys:1,mult:.13,countdown:1,interval:3})]})));
  enemies.push(...a.blue.map(([x,y],j)=>c8Mob('blue-'+j,j,...P([x,y],42),150000000000,{...S4_HEX,r:42,tint:'#2e75b6',weakEnabled:false,cannotBeDefeated:true,retreatWhenAlone:true,
   attacks:[s4Fog(1,1),c7Attack('homing',{count:3,mult:.15,countdown:2,interval:2})]})));
  enemies.push(...a.yellow.map(([x,y,w1,w2],j)=>c8Mob(yellowKeys[j],j,...P([x,y],70),80000000,{...S4_OCT,r:70,tint:'#f2cf1d',hardenThreshold:40000000,
   ...S4_CONVERGE([angleOf([x,y],w1),angleOf([x,y],w2)]),
   attacks:[...yellowStealthTurn,c7Attack(j%2?'meteor':'reflectCross',j%2?{count:4,mult:.18,countdown:1,interval:2}:{bounces:2,mult:.16,countdown:1,interval:2}),c7Attack('wayLaser',{count:8,mult:.14,countdown:2,interval:3})]})));
  const moveTo=b=>b.move?[{kind:'move',path:[{x:P(b.move,b===a.mid?76:88)[0],y:P(b.move,b===a.mid?76:88)[1]}],countdown:4,interval:4}]:[];
  const stealth=target&&S4_START_STEALTH_AREAS.includes(i)?{startTransparent:true,stealthManaged:true}:{};
  if(a.mid){const angles=a.mid.weak.map(w=>angleOf(a.mid.at,w));
   enemies.push(c7Mid('mid',...P(a.mid.at,76),180000000,angles,[...S4_MID_ATTACKS,...moveTo(a.mid)],{...S4_SQUARE,r:76,tint:'#4472c4',weakAngles:angles,weakPoint:{angle:angles[0],radius:15},...stealth}));}
  if(a.boss){const angles=a.boss.weak.map(w=>angleOf(a.boss.at,w));
   const weak=a.boss.converge?S4_CONVERGE(angles):{weakAngles:angles,weakPoint:{angle:angles[0],radius:15}};
   enemies.push(c7Boss('火花王',...P(a.boss.at,88),[280000000,360000000,4000000000][i-5],'#33c9cb',[...S4_BOSS_ATTACKS[i-5],...moveTo(a.boss)],{...S4_SQUARE,r:88,...weak,...stealth}));}
  // クロスドクロ：紫（いなければ黄色）を全て倒すと、中ボス・ボスが姿を現し防御5倍ダウン
  const skullKeys=purpleKeys.length?purpleKeys:yellowKeys;
  const crossSkulls=target&&skullKeys.length?[{id:'s4Defense',members:skullKeys,effects:[{type:'reveal',targets:[target]},{type:'defenseDown',targets:[target],multiplier:5}]}]:[];
  // 黄色が透明化しているエリアでは、黄色を全て倒すとボスが姿を現す（防御ダウンは紫のクロスドクロのまま）
  if(yellowHides&&skullKeys!==yellowKeys&&yellowKeys.length)crossSkulls.push({id:'s4YellowReveal',members:yellowKeys,effects:[{type:'reveal',targets:[target]}]});
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,crossSkulls,
   gimmicks:{slowFloors:a.floor.map(p=>{const [x,y]=P(p,32);return {x,y,r:32};}),
    ...(a.spark.length?{sparkContainers:a.spark.map(p=>{const [x,y]=P(p,30);return {x,y,r:30};})}:{}),
    ...(a.walls.length?{sparkWalls:a.walls.map(([side,start,end])=>({side,start:s4Along(i,side,start),end:s4Along(i,side,end)}))}:{}),
    ...(a.blocks.length?{blocks:a.blocks.map(([l,t,r,b])=>{const [x0,y0]=P([l,t]),[x1,y1]=P([r,b]);return {x:x0,y:y0,w:x1-x0,h:y1-y0};})}:{})}};
 })};
STAGES.push(stageS4);STAGE_BY_ID[stageS4.id]=stageS4;


// ===========================================================================
// スペシャル S-5（12/13・ユーザーの設計図8エリア）
// ===========================================================================
// ギミック：ダメージウォール（4面）・重力バリア・フレアピラー（赤文字）＋反撃モード・パワースイッチ（50）・剣持ち敵（50）・フォトンコンテナ・透明パネル・
//   ランチャーパネル・撃種変化パネル・加速パネル・防御アップ／ダウン（5）・直殴り倍率アップ（30）・フォトン倍率アップ（10）。
// 座標はユーザーの設計図（画像のピクセル座標）をそのまま書き、各エリアの枠（S5_BOX）から盤面へ換算する（S-3・S-4 と同じ方式）。
// 敵の仕様（ユーザー指定）：制限敵・剣持ち敵以外は全て四角。蘇生敵（薄紫）は2ターンごとに他の蘇生敵を1体蘇生。
//   灰色＝貫通制限（標準の c7Restrict）/ 水色の大きな円＝その敵の重力バリア / 黄色の丸＝弱点（中央＝内部弱点。2か所はターンごとに交互）/ 枠付き＝開幕時に透明
//   青（#2e75b6）＝道中2は反撃モードの敵、道中3・ボス3はフレアピラーの敵（どちらも倒せず、他の敵が全滅すると撤退）
// 雑魚敵のHPはエリアごとに設定する（ユーザー指定・S-5のみ）：各エリアの hp:{種類:HP} を書き換える。中ボス・ボスのHPも同じ hp に置いた。HP は仮の値。
const S5_BOX=[[11,12,586,750],[759,12,585,750],[14,7,586,750],[762,7,585,750],[5,12,586,750],[753,12,586,750],[13,10,586,750],[761,10,585,750]];
const s5Point=(i,[x,y],r=0)=>{const [bx,by,bw,bh]=S5_BOX[i];return [clamp(28+(x-bx)/bw*564,28+r,592-r),clamp(28+(y-by)/bh*684,28+r,712-r)];};
// 各エリアの配置。敵は [x,y,重力バリアの半径(盤面px・0でなし),開幕透明(1)]。
// revive=蘇生敵 / restrict=貫通制限 / red=通常の雑魚 / counter=反撃モードの青 / flare=フレアピラーの青 / sword=剣持ち敵
// orange=[x,y,弱点x,弱点y,重力] / dpurple・yellow・summoner＝オレンジを全て倒すと召喚される（道中5）
// mid／boss={at,weak:[弱点の位置…]|internal,grav,move?(移動先),hide?(開幕透明),skullWeak?(蘇生敵全滅で弱点付与)}
// containers=[x,y,回数]（フォトンコンテナ）/ switches=パワースイッチ（数字1＝1回触れると点灯）/ trans=透明パネル / launch=ランチャーパネル / types=撃種変化パネル / boosts=加速パネル
const special5Layouts=[
 {name:'光子の重力檻',hp:{revive:500000,restrict:200000},
  revive:[[304,134,104],[56,271,104],[551,270,104],[304,401,104]],restrict:[[57,54],[552,54],[176,338],[441,338]],
  containers:[[304,270,2],[304,521,2]]},
 {name:'反撃の双重力',hp:{red:2000000,mid:10000000},
  counter:[[1043,87,210],[1053,686,210]],red:[[1237,226],[856,565]],mid:{at:[1043,387],internal:true},
  types:[[846,198],[1239,594]]},
 {name:'灼柱と点灯の路',hp:{red:6000000,restrict:200000,mid:60000000},
  red:[[169,57,104],[60,155,104],[441,392],[276,639,104]],restrict:[[86,358],[192,424],[303,493]],flare:[[60,716]],
  mid:{at:[434,167],weak:[[534,170],[438,268]],grav:190,move:[437,601]},switches:[[158,536]]},
 {name:'剣と透明の回廊',hp:{red:6000000,mid:60000000},
  red:[[1301,184,104,1],[1214,404],[1301,606,104,1]],sword:[[950,85,104],[808,627,0,1]],
  mid:{at:[928,397],weak:[[830,401],[1026,401]],grav:196,hide:1},
  trans:[[837,68],[1090,404],[968,696]],types:[[1153,101],[794,402],[1207,693]],boosts:[[1308,404]]},
 {name:'射出と攻防の陣',hp:{restrict:200000,orange:1000000,dpurple:60000,yellow:60000,mid:24000000},
  restrict:[[298,256],[240,355],[353,355]],orange:[[79,357,158,356,158],[516,357,438,356,158]],dpurple:[[51,228]],yellow:[[545,233]],summoner:[561,721],
  mid:{at:[290,582],weak:[[289,675]]},launch:[[290,76],[290,733]],boosts:[[295,440]]},
 {name:'引力王・蘇生の環',hp:{revive:300000,restrict:200000,boss:6000000},
  revive:[[799,76,104],[898,523,104],[984,604,104],[1294,720,104]],restrict:[[1122,329],[804,418],[1105,718]],
  boss:{at:[1246,146],weak:[[1150,169],[1245,262]],grav:200,skullWeak:true},containers:[[895,612,4]]},
 {name:'引力王・二重の点灯',hp:{red:8000000,boss:150000000},
  red:[[458,62],[366,156],[550,156],[460,254],[151,533],[59,624],[243,624],[148,716]],
  boss:{at:[120,149],internal:true,grav:200,move:[462,618]},
  switches:[[410,360],[175,395]],launch:[[458,156],[150,625]],types:[[292,375]],boosts:[[296,39],[292,731]]},
 {name:'引力王・透明の終局',hp:{revive:200000,boss:40000000},
  revive:[[1235,71,104,1],[1235,226,104,1],[980,435,104],[1145,433,104]],
  boss:{at:[923,598],weak:[[829,598],[921,690]],hide:1},reserveFlare:[[1300,717]],
  trans:[[1235,147],[1063,433],[794,605],[921,735]]}
];
const S5_SQUARE={shape:'square',sides:4};
const S5_MID_R=104; // 中ボス・ボスの大きさ（12/13 ユーザー指定で中ボス84→104、ボス88→104。中心は設計図の円の中心、壁際では盤面内に収まるよう寄せる）
// 雑魚の攻撃（並び順でずらして変化をつける。弾数多め）
const S5_MOB_ATTACKS=[
 c7Attack('homing',{count:6,mult:.16,countdown:1,interval:2}),c7Attack('spread',{ways:12,volleys:2,mult:.13,countdown:2,interval:2}),
 c7Attack('pierce',{count:5,mult:.16,countdown:2,interval:3}),c7Attack('meteor',{count:3,mult:.17,countdown:1,interval:3}),
 c7Attack('reflectLaser',{bounces:2,mult:.17,countdown:2,interval:3}),c7Attack('wayLaser',{count:8,mult:.13,countdown:1,interval:3}),
 c7Attack('dropBomb',{count:3,radius:100,mult:.17,countdown:2,interval:3}),c7Attack('reflectCross',{bounces:2,mult:.15,countdown:1,interval:2})
];
const s5MobAttack=n=>S5_MOB_ATTACKS[n%S5_MOB_ATTACKS.length];
// フレアピラー：3ターンごと（初手は1ターン）に1本、キャラの位置へ。範囲は少し大きめ（160。第16層などの「中ぐらい」は125）
const S5_FLARE={kind:'flarePillar',count:1,aimed:1,radius:160,pillarCount:1,flareDamage:2000,countdown:1,interval:3};
// 中ボス・ボスの攻撃は移動を含めて必ず4つ（エリアごとに変える）
const S5_MID_ATTACKS={
 1:[c7Attack('homing',{count:10,mult:.17,countdown:1,interval:2}),c7Attack('wayLaser',{count:12,hits:2,width:24,mult:.14,countdown:2,interval:3}),c7Attack('dropBomb',{count:4,radius:110,mult:.18,countdown:3,interval:3}),c7Attack('crossLaser',{bounces:2,mult:.18,countdown:2,interval:2})],
 2:[c7Attack('spread',{ways:16,volleys:2,mult:.13,countdown:1,interval:2}),c7Attack('reflectLaser',{bounces:3,mult:.18,countdown:2,interval:3}),c7Attack('meteor',{count:5,mult:.18,countdown:3,interval:3})], // ＋移動（4ターンごと）
 3:[c7Attack('pierce',{count:10,mult:.15,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:3,mult:.16,countdown:2,interval:3}),c7Attack('poisonSpread',{ways:16,volleys:2,mult:.12,countdown:3,interval:3}),c7Attack('plusLaser',{hits:3,mult:.18,countdown:2,interval:2})],
 4:[c7Attack('meteor',{count:4,mult:.18,countdown:1,interval:3}),c7Attack('homing',{count:12,mult:.16,countdown:2,interval:2}),c7Attack('explosion',{radius:180,maxHits:3,mult:.2,countdown:3,interval:3}),c7Attack('wayLaser',{count:16,hits:2,width:24,mult:.13,countdown:2,interval:3})]
};
const S5_BOSS_ATTACKS={
 5:[c7Attack('spiralRay',{count:12,countdown:1,interval:3}),c7Attack('meteor',{count:6,mult:.19,countdown:2,interval:2}),c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:3,interval:3}),c7Attack('dropBomb',{count:5,radius:110,mult:.18,countdown:2,interval:3})],
 6:[c7Attack('spiralRay',{count:12,countdown:1,interval:2}),c7Attack('homing',{count:14,mult:.16,countdown:2,interval:3}),c7Attack('spread',{ways:24,volleys:2,mult:.12,countdown:2,interval:2})], // ＋移動（3ターンごと）
 7:[c7Attack('spiralRay',{count:12,countdown:1,interval:2}),c7Attack('poisonBomb',{mult:.19,radius:220,maxHits:2,countdown:2,interval:3}),c7Attack('wayLaser',{count:20,hits:2,width:24,mult:.13,countdown:3,interval:3}),c7Attack('pierce',{count:14,mult:.14,countdown:2,interval:2})]
};
const stageS5={id:'S-5',category:'special',name:'重力と剣光の聖域',directMultiplier:30,photonMultiplier:10,switchMultiplier:50,
 hideGimmicks:['パワースイッチ'],
 gimmickOrder:['ダメージウォール','重力バリア','フレアピラー','貫通制限','反撃モード','パワースイッチ（50倍）','剣持ち敵（50倍）','フォトンコンテナ','透明パネル','ランチャーパネル','撃種変化パネル','加速パネル','防御アップ（5倍）','防御ダウン（5倍）','直殴り倍率アップ（30倍）','フォトン倍率アップ（10倍）'],
 waves:special5Layouts.map((a,i)=>{
  const P=(p,r=0)=>s5Point(i,p,r),hp=a.hp||{},enemies=[],reserves=[],target=a.mid?'mid':a.boss?'boss':null;
  const angleOf=(center,p)=>{const c=P(center),w=P(p);return Math.atan2(w[1]-c[1],w[0]-c[0]);};
  const opt=(grav,hide)=>({...(grav?{gravity:grav}:{}),...(hide?{startTransparent:true}:{})});
  const mob=(key,n,[x,y,grav,hide],hpValue,extra={})=>c8Mob(key,n,...P([x,y],42),hpValue,{...S5_SQUARE,r:42,weakEnabled:false,attacks:[s5MobAttack(n)],...opt(grav,hide),...extra});
  const list=k=>a[k]||[],keys=(k,prefix)=>list(k).map((_,j)=>prefix+'-'+j);
  const reviveKeys=keys('revive','revive'),redKeys=keys('red','red');
  // 蘇生敵：2ターンごとに他の蘇生敵を1体蘇生
  enemies.push(...list('revive').map((p,j)=>mob(reviveKeys[j],i+j,p,hp.revive,{tint:'#c39af5',
   ...(a.boss?.skullWeak||list('reserveFlare').length?{crossSkull:a.boss?.skullWeak?'s5Weak':'s5Defense'}:{}),
   attacks:[{kind:'revive',targets:reviveKeys.filter(k=>k!==reviveKeys[j]),limit:1,countdown:2,interval:2},s5MobAttack(i+j+3)]})));
  // 貫通制限（灰色）：標準の c7Restrict。制限敵自身の蘇生は外す
  enemies.push(...list('restrict').map(([x,y],j)=>{const e=c7Restrict('restrict-'+j,'pierce',i+j,...P([x,y],38),[],hp.restrict);return {...e,attacks:e.attacks.filter(q=>q.kind!=='revive')};}));
  // 通常の雑魚。道中2は内部弱点つき（反撃モードの青が毎ターン消し、反撃で付け直す）
  const counterArea=list('counter').length>0;
  enemies.push(...list('red').map((p,j)=>mob(redKeys[j],i+j,p,hp.red,{tint:'#ef7b7f',...(counterArea?{weakEnabled:true,internalWeak:true,weakRadius:13}:{})})));
  // 剣持ち敵（50倍）：丸。ダメージを受けず、他の敵が全滅すると撤退
  enemies.push(...list('sword').map(([x,y,grav,hide],j)=>c8Mob('sword-'+j,j,...P([x,y],42),1000000000,{shape:'circle',r:42,tint:'#f2b51d',weakEnabled:false,sword:50,retreatWhenAlone:true,
   attacks:[c7Attack(j%2?'spread':'homing',j%2?{ways:10,volleys:1,mult:.13,countdown:2,interval:3}:{count:4,mult:.15,countdown:2,interval:3})],...opt(grav,hide)})));
  // 反撃モードの青（道中2）：被弾で他の敵へ内部弱点付与＋フォトン10個散布。毎ターン他の敵の弱点を消す
  const weakTargets=[...redKeys,...(target?[target]:[])];
  enemies.push(...list('counter').map(([x,y,grav],j)=>mob('counter-'+j,j,[x,y,grav],1e12,{tint:'#2e75b6',cannotBeDefeated:true,retreatWhenAlone:true,
   counterEffects:[{type:'grantWeak',targets:weakTargets,internal:true,radius:13},{type:'photons',count:10}],
   attacks:[{kind:'effect',countdown:1,interval:1,effects:[{type:'removeWeak',targets:weakTargets}]},c7Attack(j?'pierce':'spread',j?{count:6,mult:.15,countdown:2,interval:2}:{ways:12,volleys:2,mult:.13,countdown:2,interval:2})]})));
  // フレアピラーの青（道中3・ボス3）：倒せず、他の敵が全滅すると撤退
  const flare=(p,j)=>mob('flare-'+j,j,p,1e12,{tint:'#2e75b6',cannotBeDefeated:true,retreatWhenAlone:true,attacks:[S5_FLARE,c7Attack('homing',{count:4,mult:.15,countdown:2,interval:2})]});
  enemies.push(...list('flare').map(flare));reserves.push(...list('reserveFlare').map(flare));
  // 道中5：オレンジ（外側の弱点）を全て倒すと、クロスドクロで紫（防御アップ）・黄色（防御ダウン）・召喚敵を召喚（12/13 ユーザー指定）。召喚敵は毎ターン紫と黄色を蘇生
  const summonKeys=[...keys('dpurple','dpurple'),...keys('yellow','yellow'),...(a.summoner?['summoner']:[])];
  enemies.push(...list('orange').map(([x,y,wx,wy,grav],j)=>{const angle=angleOf([x,y],[wx,wy]);
   return c8Mob('orange-'+j,j,...P([x,y],70),hp.orange,{...S5_SQUARE,r:70,tint:'#ed7d31',gravity:grav,weakEnabled:true,weakPoint:{angle,radius:15},crossSkull:'s5Summon',
    attacks:[c7Attack(j?'wayLaser':'reflectCross',j?{count:10,mult:.14,countdown:1,interval:2}:{bounces:2,mult:.16,countdown:1,interval:2}),c7Attack(j?'meteor':'homing',j?{count:4,mult:.17,countdown:2,interval:3}:{count:6,mult:.16,countdown:2,interval:3})]});}));
  const skullMob=(key,n,[x,y],tint,type)=>({...mob(key,n,[x,y],hp[key.split('-')[0]],{r:36,tint,retreatWhenAlone:true,skullEffects:[{type,targets:[target],multiplier:5,notOnRetreat:true}]}),r:36});
  reserves.push(...list('dpurple').map((p,j)=>skullMob('dpurple-'+j,j+1,p,'#7030a0','defenseUp')),...list('yellow').map((p,j)=>skullMob('yellow-'+j,j+2,p,'#f2cf1d','defenseDown')));
  if(a.summoner)reserves.push(c8Mob('summoner',0,...P(a.summoner,18),1e12,{...S5_SQUARE,r:18,tint:'#c7ae31',weakEnabled:false,summoner:true,retreatWhenAlone:true,
   attacks:[{kind:'revive',targets:summonKeys.filter(k=>k!=='summoner'),countdown:1,interval:1}]}));
  // 中ボス・ボス
  const moveTo=(b,r,turns)=>b.move?[{kind:'move',path:[{x:P(b.move,r)[0],y:P(b.move,r)[1]}],countdown:turns,interval:turns}]:[];
  const weakOf=(b,r)=>b.internal?{weakEnabled:true,internalWeak:true,weakRadius:16}:b.skullWeak?{weakEnabled:false}:
   (()=>{const angles=b.weak.map(w=>angleOf(b.at,w));return {weakEnabled:true,weakAngles:angles,weakPoint:{angle:angles[0],radius:15}};})();
  if(a.mid){const angles=a.mid.internal?[0]:a.mid.weak.map(w=>angleOf(a.mid.at,w));
   enemies.push(c7Mid('mid',...P(a.mid.at,S5_MID_R),hp.mid,angles,[...S5_MID_ATTACKS[i],...moveTo(a.mid,S5_MID_R,4)],{...S5_SQUARE,r:S5_MID_R,tint:'#4472c4',...weakOf(a.mid,S5_MID_R),...opt(a.mid.grav,a.mid.hide)}));}
  if(a.boss)enemies.push(c7Boss('引力王',...P(a.boss.at,S5_MID_R),hp.boss,'#bf9000',[...S5_BOSS_ATTACKS[i],...moveTo(a.boss,S5_MID_R,3)],{...S5_SQUARE,r:S5_MID_R,...weakOf(a.boss,S5_MID_R),...opt(a.boss.grav,a.boss.hide)}));
  // クロスドクロ：道中5＝オレンジを全て倒すと紫・黄色・召喚敵を召喚。ボス1＝蘇生敵を全て倒すとボスに弱点付与（2か所は交互）。ボス3＝蘇生敵を全て倒すとボスの防御5倍ダウン＆青（フレアピラー）を召喚
  const crossSkulls=[];
  if(a.boss?.skullWeak)crossSkulls.push({id:'s5Weak',members:reviveKeys,effects:[{type:'grantWeak',targets:['boss'],angles:a.boss.weak.map(w=>angleOf(a.boss.at,w)),radius:15}]});
  if(list('orange').length)crossSkulls.push({id:'s5Summon',members:keys('orange','orange'),effects:[{type:'summon',keys:summonKeys}]});
  if(list('reserveFlare').length)crossSkulls.push({id:'s5Defense',members:reviveKeys,effects:[{type:'defenseDown',targets:['boss'],multiplier:5},{type:'summon',keys:reserves.map(e=>e.key)}]});
  const panel=(k,r=27)=>list(k).map(p=>{const [x,y]=P(p,r);return {x,y,r};});
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,reserves,crossSkulls,
   gimmicks:{walls:['top','right','bottom','left'].map(s=>c6Wall(s)),
    ...(a.containers?{containers:a.containers.map(([x,y,n])=>{const [px,py]=P([x,y],33);return {x:px,y:py,r:33,n};})}:{}),
    ...(a.switches?{powerSwitches:a.switches.map(p=>{const [x,y]=P(p,24);return {x,y,r:24,initial:1};})}:{}),
    ...(a.trans?{transPanels:panel('trans')}:{}),...(a.launch?{launchers:panel('launch')}:{}),
    ...(a.types?{typePanels:panel('types')}:{}),...(a.boosts?{boosts:panel('boosts')}:{})}};
 })};
STAGES.push(stageS5);STAGE_BY_ID[stageS5.id]=stageS5;


// ===========================================================================
// スペシャル S-6（12/21・ユーザーの設計図8エリア）
// ===========================================================================
// メインギミック：ウィンド（毒霧）・フレアピラー。ほかに一斉発射式レーザーベース（100倍）・レイヤーガード・ブロック・直殴り倍率アップ（10倍）・弱点倍率アップ（24倍）。
// 座標はユーザーの設計図（画像のピクセル座標）をそのまま書き、各エリアの枠（S6_BOX）から盤面へ換算する（S-3〜S-5 と同じ方式）。
// ボス1とボス2の配置は入れ替える（ユーザー指定：ボス1＝設計図の「ボス2」の配置、ボス2＝設計図の「ボス1」の配置）。
// 敵の仕様（ユーザー指定）：全ての敵は四角。
//   青（#2e75b6）＝開幕から常に透明。毎ターン毒霧とフレアピラー（範囲は大きめ・3〜6本・うち2本はキャラを狙う）。倒せず、他の敵が全滅すると撤退。
//   オレンジ敵・中ボス・ボスはレイヤーガード（1層。ボスのみ2層）。蘇生敵（薄紫）は毎ターン他の敵を2体蘇生。
//   ボス戦では蘇生敵（ボス1・2）もしくはオレンジ敵（ボス3）を全て倒すとクロスドクロでボスに弱点付与（2か所は交互）。
//   ボス3のボスだけ開幕から透明（オレンジ敵が透明化させ続け、オレンジ敵を全て倒すと出現）。
// HP は仮の値（S6_HP）。中ボス・ボスの攻撃は必ず4つ（エリアごとに変える）。
const S6_BOX=[[15,15,587,750],[763,15,587,750],[7,8,586,750],[755,8,587,750],[7,13,586,752],[7,7,587,753],[754,13,586,752],[755,7,586,753]];
const s6Point=(i,[x,y],r=0)=>{const [bx,by,bw,bh]=S6_BOX[i];return [clamp(28+(x-bx)/bw*564,28+r,592-r),clamp(28+(y-by)/bh*684,28+r,712-r)];};
// bases=レーザーベース / pink=雑魚 / revive=蘇生敵 / orange=[x,y,弱点x,弱点y] / blue=青 / blocks=[左,上,右,下]
// mid／boss={at,weak:[弱点の位置…]}（ボスの弱点はクロスドクロで付与される位置）
const special6Layouts=[
 {name:'砲台の目覚め',bases:[[307,83],[78,336],[529,336]],orange:[[303,346,305,430]],blue:[[303,722]]},
 {name:'毒霧の通り道',bases:[[812,63],[812,161],[1295,617],[1295,716]],pink:[[1296,263],[812,380],[1296,380],[812,502]],revive:[[1052,380]],blue:[[809,722]]},
 {name:'灼柱と蘇りの壁',bases:[[538,154],[515,267],[534,381],[511,494],[534,604]],revive:[[53,115],[312,260],[148,380],[311,505],[53,642]],blue:[[396,382]],blocks:[[395,103,459,663]]},
 {name:'中ボス・砲火の包囲',bases:[[1193,92],[952,164],[837,392],[952,602],[1193,673]],pink:[[1066,123],[889,270],[889,507],[1074,656]],revive:[[801,106]],blue:[[1294,713]],
  mid:{at:[1198,403],weak:[[1198,318],[1200,484]]}},
 {name:'双橙の斜線',bases:[[482,113],[357,290],[233,470],[109,656]],orange:[[93,248,181,248],[506,520,416,519]],blue:[[293,385]]},
 {name:'毒砲王・左右の砲門',bases:[[408,125],[163,188],[520,241],[75,531],[448,582],[188,647]],pink:[[204,50],[144,380],[448,388],[387,713]],revive:[[294,221],[295,543]],blue:[[545,50]],
  boss:{at:[296,383],weak:[[196,383],[397,388]]}},
 {name:'毒砲王・上下の砲門',bases:[[1051,65],[851,294],[1246,294],[940,592],[1156,592]],pink:[[800,55],[1294,55],[1050,590]],revive:[[800,463],[1294,470]],blue:[[1051,720]],blocks:[[967,487,1128,543]],
  boss:{at:[1050,230],weak:[[1050,128],[1050,334]]}},
 {name:'毒砲王・透明の終局',bases:[[834,60],[1184,136],[1049,250],[1285,391],[1049,484],[889,663]],orange:[[1048,88,1049,171],[841,387,932,383],[1255,675,1167,673]],blue:[[800,715]],
  boss:{at:[1050,655],weak:[[1050,553]]}}
];
const S6_SQUARE={shape:'square',sides:4};
const S6_R={mob:42,orange:76,mid:84,boss:96};
const S6_BASE_R=30; // レーザーベースの大きさ（ユーザー指定：ビジョンベースと同じぐらい）
const S6_HP={pink:1400000,revive:2100000,orange:56000000,mid:140000000,boss:[180000000,250000000,320000000]};
// 雑魚の攻撃（並び順でずらして変化をつける。弾数多め。バレット・ランページ・スパイラルは使わない。ランページは中ボス・ボスのみ）
const S6_MOB_ATTACKS=[
 c7Attack('homing',{count:8,mult:.16,countdown:1,interval:2}),c7Attack('spread',{ways:16,volleys:3,mult:.12,countdown:2,interval:2}),
 c7Attack('pierce',{count:6,mult:.15,countdown:2,interval:3}),c7Attack('meteor',{count:4,mult:.19,countdown:1,interval:3}),
 c7Attack('reflectLaser',{bounces:3,mult:.16,countdown:2,interval:2}),c7Attack('wayLaser',{count:10,mult:.13,countdown:1,interval:3}),
 c7Attack('dropBomb',{count:3,radius:110,mult:.17,countdown:2,interval:3}),c7Attack('reflectCross',{bounces:2,mult:.15,countdown:1,interval:2}),
 c7Attack('poisonSpread',{ways:12,volleys:1,mult:.12,countdown:3,interval:3}),c7Attack('explosion',{radius:150,maxHits:3,mult:.18,countdown:2,interval:3})
];
const s6MobAttack=n=>S6_MOB_ATTACKS[n%S6_MOB_ATTACKS.length];
// 青：毎ターン毒霧（盤面全体・ウィンド扱い）とフレアピラー（3〜6本・うち2本はキャラを狙う・範囲は大きめ）
const S6_FOG=c7Attack('poisonFog',{countdown:1,interval:1});
const S6_FLARE={kind:'flarePillar',minCount:3,maxCount:6,aimed:2,radius:170,pillarCount:1,flareDamage:2000,countdown:1,interval:1};
// 中ボス・ボスの攻撃は必ず4つ。うち1つはランページ（12/21 ユーザー指定：中ボス12本・ボス24本）
const S6_MID_ATTACKS=[c7Attack('wayLaser',{count:16,hits:2,width:24,mult:.14,countdown:1,interval:2}),c7Attack('dropBomb',{count:5,radius:120,mult:.19,countdown:2,interval:3}),c7Attack('rampage',{count:12,gap:.085,countdown:3,interval:3}),c7Attack('homing',{count:12,mult:.16,countdown:2,interval:2})];
const S6_BOSS_ATTACKS=[
 [c7Attack('pierce',{count:14,mult:.15,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:6,mult:.18,countdown:2,interval:3}),c7Attack('rampage',{count:24,gap:.085,countdown:3,interval:3}),c7Attack('explosion',{radius:190,maxHits:4,mult:.22,countdown:2,interval:3})],
 [c7Attack('meteor',{count:7,mult:.19,countdown:1,interval:3}),c7Attack('wayLaser',{count:16,hits:2,width:24,mult:.14,countdown:2,interval:2}),c7Attack('rampage',{count:24,gap:.085,countdown:3,interval:3}),c7Attack('dropBomb',{count:6,radius:130,mult:.21,countdown:2,interval:3})],
 [c7Attack('homing',{count:16,mult:.15,countdown:1,interval:2}),c7Attack('rampage',{count:24,gap:.085,countdown:2,interval:3}),c7Attack('poisonBomb',{mult:.2,radius:230,maxHits:2,countdown:3,interval:3}),c7Attack('vibration',{radius:220,push:90,mult:.21,countdown:2,interval:2})]
];
const stageS6={id:'S-6',category:'special',name:'毒霧と灼柱の砲台',directMultiplier:10,weakMultiplier:24,laserBaseMultiplier:100,laserBaseStep:.5,
 gimmickOrder:['ウィンド','フレアピラー','ブロック','レイヤーガード','一斉発射式レーザーベース（100倍）','直殴り倍率アップ（10倍）','弱点倍率アップ（24倍）'],
 waves:special6Layouts.map((a,i)=>{
  const P=(p,r=0)=>s6Point(i,p,r),enemies=[],target=a.mid?'mid':a.boss?'boss':null,list=k=>a[k]||[];
  const angleOf=(center,p)=>{const c=P(center),w=P(p);return Math.atan2(w[1]-c[1],w[0]-c[0]);};
  const reviveKeys=list('revive').map((_,j)=>'revive-'+j),orangeKeys=list('orange').map((_,j)=>'orange-'+j);
  // ボス戦のクロスドクロ：蘇生敵がいれば蘇生敵、いなければオレンジ敵を全て倒すとボスに弱点付与（ボス3は同時にボスが出現）
  const skullKeys=a.boss?(reviveKeys.length?reviveKeys:orangeKeys):[];
  const skull=key=>skullKeys.includes(key)?{crossSkull:'s6Weak'}:{};
  const mob=(key,n,p,hp,extra={})=>c8Mob(key,n,...P(p,S6_R.mob),hp,{...S6_SQUARE,r:S6_R.mob,weakEnabled:false,attacks:[s6MobAttack(n)],...skull(key),...extra});
  enemies.push(...list('pink').map((p,j)=>mob('pink-'+j,i+j,p,S6_HP.pink,{tint:'#ff7c80'})));
  // 蘇生敵：毎ターン、倒れている他の敵（ボス・中ボス以外）を2体蘇生
  enemies.push(...list('revive').map((p,j)=>mob(reviveKeys[j],i+j+4,p,S6_HP.revive,{tint:'#c39af5',
   attacks:[{kind:'revive',targets:'others',limit:2,countdown:1,interval:1},s6MobAttack(i+j+4)]})));
  // オレンジ敵：外側の弱点＋レイヤーガード（1層）
  enemies.push(...list('orange').map(([x,y,wx,wy],j)=>c8Mob(orangeKeys[j],j,...P([x,y],S6_R.orange),S6_HP.orange,{...S6_SQUARE,r:S6_R.orange,tint:'#ed7d31',layerGuard:1,
   weakEnabled:true,weakPoint:{angle:angleOf([x,y],[wx,wy]),radius:15},...skull(orangeKeys[j]),attacks:[s6MobAttack(i+j+1),s6MobAttack(i+j+6)]})));
  // 青：開幕から常に透明（stealthManaged でターン経過でも解除しない）
  enemies.push(...list('blue').map((p,j)=>c8Mob('blue-'+j,j,...P(p,S6_R.mob),1e12,{...S6_SQUARE,r:S6_R.mob,tint:'#2e75b6',weakEnabled:false,cannotBeDefeated:true,retreatWhenAlone:true,
   startTransparent:true,stealthManaged:true,attacks:[S6_FOG,S6_FLARE]})));
  if(a.mid){const angles=a.mid.weak.map(w=>angleOf(a.mid.at,w));
   enemies.push(c7Mid('mid',...P(a.mid.at,S6_R.mid),S6_HP.mid,angles,S6_MID_ATTACKS,{...S6_SQUARE,r:S6_R.mid,tint:'#4472c4',layerGuard:1}));}
  if(a.boss)enemies.push(c7Boss('毒砲王',...P(a.boss.at,S6_R.boss),S6_HP.boss[i-5],'#7030a0',S6_BOSS_ATTACKS[i-5],
   {...S6_SQUARE,r:S6_R.boss,layerGuard:2,weakEnabled:false,...(i===7?{startTransparent:true,stealthManaged:true}:{})}));
  const crossSkulls=skullKeys.length?[{id:'s6Weak',members:skullKeys,effects:[...(i===7?[{type:'reveal',targets:['boss']}]:[]),
   {type:'grantWeak',targets:['boss'],angles:a.boss.weak.map(w=>angleOf(a.boss.at,w)),radius:15}]}]:[];
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,crossSkulls,
   gimmicks:{laserBases:a.bases.map(p=>{const [x,y]=P(p,S6_BASE_R);return {x,y,r:S6_BASE_R};}),
    ...(a.blocks?{blocks:a.blocks.map(([l,t,r,b])=>{const [x0,y0]=P([l,t]),[x1,y1]=P([r,b]);return {x:x0,y:y0,w:x1-x0,h:y1-y0};})}:{})}};
 })};
STAGES.push(stageS6);STAGE_BY_ID[stageS6.id]=stageS6;


// ===========================================================================
// スペシャル S-???（12/24・ユーザーの設計図8エリア。隠しステージ）
// ===========================================================================
// 隠しステージ：「受け取り・コード」でコマンド WELCOMETOHELL を入力すると、ノイズの演出の後そのまま戦闘が始まる（js/rewards.js の REWARD_CODES）。
//   secretCode に書いたコードを一度も入力していない間は、ステージ一覧に出ず、挑戦もできない（js/progression.js の isStageListed・isStageUnlocked）。
// エリアごとに使うギミックが違う（道中1〜5は S-1〜S-4・S-6 がモチーフ）。全ての敵は四角（ユーザー指定）。設計図にないダメージウォール等は置かない。
// 倍率（ユーザー指定）：直殴り50・弱点20・ビジョンベース200・スパーク 3／6／9／18／72・収束弱点 橙20／赤80・レーザーベースは1本1倍から0.5倍ずつ（元の倍率は S-6 と同じ100）。
// 座標はユーザーの設計図（画像のピクセル座標）をそのまま書き、各エリアの枠（SX_BOX）から盤面へ換算する（S-3〜S-6 と同じ方式）。敵の大きさも設計図の円を測って合わせた。
// 敵の仕様（ユーザー指定）：蘇生敵（薄紫）は毎ターン他の敵を1体ずつ蘇生。HP共有敵（緑）は倒せる。中ボスの移動は4ターンごと。
//   道中1：青は反撃モード（発動で敵全体の弱点がオン⇔オフ）。中ボスも3ターンごとに1ターンだけ同じ反撃モード。召喚敵は4ターンごとにHP共有敵を蘇生。設計図の枠付きの弱点は開幕時にはない。
//   道中2：全ての敵がダメージリンク。中ボスはバレット200発（この中ボスだけの指定）。青の弱点は収束弱点（赤）。
//   道中3：HP共有敵が毎ターン中ボスを透明化。全て倒すとクロスドクロで中ボスが姿を現し、防御3倍ダウン。
//   道中4：蘇生敵が毎ターン、中ボスを2ターン透明化。
//   道中5：中ボスはレイヤーガード2層。
//   ボス1：青は反撃モード（発動でボスの防御3倍ダウン）。
//   ボス2：ビジョンベースとバニッシュボックス。ボスは収束弱点（橙）。
//   ボス3：蘇生敵を倒すとドクロで召喚敵と黄色敵2体を召喚。黄色を倒すとドクロでボスの防御3倍ダウン（倒したターンの後2ターン続く。第34・39層と同じ数え方）。召喚敵は毎ターン黄色を1体蘇生。
// HPはエリアごとに設定する（ユーザー指定・S-5 と同じ書き方）：各エリアの hp:{種類:HP} を書き換える。HP は仮の値。
const SX_BOX=[[8,11,586,750],[756,11,585,750],[11,5,586,750],[759,5,585,750],[11,17,586,750],[758,17,586,750],[11,14,586,750],[758,14,586,750]];
const sxPoint=(i,[x,y],r=0)=>{const [bx,by,bw,bh]=SX_BOX[i];return [clamp(28+(x-bx)/bw*564,28+r,592-r),clamp(28+(y-by)/bh*684,28+r,712-r)];};
// 壁沿いの位置（top/bottom は x、left/right は y）を盤面の座標へ
const sxAlong=(i,side,v)=>{const [bx,by,bw,bh]=SX_BOX[i];return side==='top'||side==='bottom'?clamp(28+(v-bx)/bw*564,28,592):clamp(28+(v-by)/bh*684,28,712);};
// pink=雑魚 / revive=蘇生敵 / share=HP共有敵 / blue=青 / orange=オレンジ敵 / yellow=黄色敵 / summoner=召喚敵。敵は [x,y] か [x,y,{weak:[弱点x,弱点y],off:開幕時は弱点なし}]
// mid／boss={at,weak:[弱点の位置…]|internal,converge:収束弱点の開始段階（1＝橙・2＝赤）,move:移動先}
// floor=減速床 / swords=剣パネル / types=撃種変化パネル / red・speedBlue=撃種加速パネル / launch=ランチャーパネル / spark=スパークコンテナ / sparkWalls・vector=[辺,開始,終了] / bases=レーザーベース / vision=ビジョンベース / vanish=[左,上,右,下]
const specialXLayouts=[
 {name:'反転する剣の獄門',hp:{share:9000000,orange:10000000,mid:45000000},
  blue:[[154,55],[375,385],[550,717]],orange:[[75,178,{weak:[150,178],off:1}]],share:[[72,297,{weak:[72,342]}],[484,279,{weak:[486,323],off:1}]],summoner:[564,277],
  mid:{at:[490,118],weak:[[384,119]]},
  floor:[[318,68],[296,297],[165,503],[473,503]],swords:[[243,129],[344,224],[186,281],[265,394],[507,411],[76,421]],types:[[59,57]]},
 {name:'連なる痛みの炉',hp:{pink:200000,revive:250000,mid:14000000},
  pink:[[873,311],[1128,527]],revive:[[1177,219]],blue:[[1295,631,{weak:[1295,587]}],[1204,718,{weak:[1157,720]}]],
  mid:{at:[863,123]},
  floor:[[1164,78],[1054,338],[1295,482],[851,551],[1031,705]],types:[[1298,721]]},
 {name:'射出される魂の檻',hp:{pink:1500000,share:1000000,mid:36000000},
  pink:[[402,140],[57,366],[551,366],[223,616]],share:[[123,667],[484,661]],
  mid:{at:[304,366],internal:true},
  floor:[[190,139],[509,228],[104,249],[455,461],[192,503],[418,583]],types:[[83,71],[537,69],[304,541]],
  red:[[150,366],[304,698]],speedBlue:[[310,73],[458,364]],launch:[[311,196],[78,543],[522,539]]},
 {name:'火花散る奈落',hp:{revive:1500000,mid:4500000000},
  revive:[[886,48],[1211,48],[1050,318]],
  mid:{at:[1050,645],weak:[[937,647],[1168,652]],move:[1053,119]},
  floor:[[836,275],[1272,275],[904,382],[1201,382],[993,483],[1109,481],[842,647],[1256,650]],
  spark:[[798,125],[1308,125]],sparkWalls:[['left',567,756],['right',567,756]]},
 {name:'砲門の業火',hp:{pink:1400000,mid:360000000},
  pink:[[549,61],[306,397],[55,724]],
  mid:{at:[488,517],weak:[[488,410],[488,624]],move:[123,277]},
  floor:[[209,108],[464,142],[350,256],[260,522],[161,658],[410,697]],bases:[[70,66],[330,119],[477,261],[151,522],[285,666],[539,714]]},
 {name:'閻魔大王・三方の裂け目',hp:{boss:240000000},
  blue:[[1042,181],[803,633],[1294,633]],
  boss:{at:[1043,381],weak:[[933,382],[1158,389],[1042,495]]},
  floor:[[904,114],[1179,110],[834,382],[1248,392],[1048,599],[1049,705]],vector:[['left',260,500],['right',260,500],['bottom',925,1160]]},
 {name:'閻魔大王・消えゆく幻影',hp:{pink:15000000,boss:14500000000},
  pink:[[530,74],[530,705]],
  boss:{at:[121,395],weak:[[121,288],[121,496]],converge:1},
  floor:[[194,117],[363,206],[518,269],[517,508],[363,573],[184,656]],vision:[[80,113],[342,390],[523,391],[71,665]],
  vanish:[[463,14,597,146],[11,265,255,376],[11,411,258,522],[463,633,597,764]]},
 {name:'閻魔大王・終わりなき輪廻',hp:{pink:600000,revive:15000000,yellow:300000,boss:138000000},
  pink:[[945,346],[898,622],[1295,622]],revive:[[803,465,{weak:[850,465]}]],reserveYellow:[[798,60],[993,418]],reserveSummoner:[1317,732],
  boss:{at:[1098,252],weak:[[1099,144],[1209,251]]},
  floor:[[931,99],[1242,109],[1249,446],[990,537],[1190,704]],launch:[[849,251],[1097,621]],vector:[['top',906,1344],['right',23,540]]}
];
const SX_SQUARE={shape:'square',sides:4};
const SX_R={mob:44,orange:68,yellow:31,summoner:18,mid:104,boss:105,floor:32,panel:27,sword:24,base:30,spark:37};
const SX_CONVERGE=[20,20,80]; // 収束弱点：青（未使用）／橙／赤
const SX_DEF_DOWN=3;
// 雑魚の攻撃（並び順でずらして変化をつける。弾数多め。バレット・ランページ・スパイラルは使わない。バレットは道中2の中ボスのみ）
const SX_MOB_ATTACKS=[
 c7Attack('homing',{count:9,mult:.16,countdown:1,interval:2}),c7Attack('spread',{ways:18,volleys:2,mult:.12,countdown:2,interval:2}),
 c7Attack('meteor',{count:4,mult:.18,countdown:1,interval:3}),c7Attack('wayLaser',{count:12,mult:.13,countdown:2,interval:3}),
 c7Attack('pierce',{count:7,mult:.15,countdown:1,interval:2}),c7Attack('crossLaser',{bounces:2,mult:.16,countdown:3,interval:3}),
 c7Attack('dropBomb',{count:3,radius:110,mult:.18,countdown:2,interval:3}),c7Attack('reflectLaser',{bounces:3,mult:.16,countdown:1,interval:2}),
 c7Attack('explosion',{radius:150,maxHits:3,mult:.18,countdown:2,interval:3}),c7Attack('poisonSpread',{ways:14,volleys:2,mult:.11,countdown:3,interval:3}),
 c7Attack('plusLaser',{hits:2,mult:.17,countdown:2,interval:2})
];
const sxMobAttack=n=>SX_MOB_ATTACKS[n%SX_MOB_ATTACKS.length];
// 中ボス・ボスの攻撃は必ず4つ（道中1は反撃モード、道中4・5は移動を含めて4つ）。エリアごとに変える
const SX_BIG_ATTACKS=[
 [c7Attack('spread',{ways:20,volleys:3,mult:.13,countdown:1,interval:2}),c7Attack('meteor',{count:7,mult:.19,countdown:2,interval:3}),c7Attack('reflectLaser',{bounces:3,mult:.19,countdown:2,interval:2}),
  {kind:'effect',countdown:3,interval:3,effects:[{type:'enableCounter',durationTurns:1}]}],
 [c7Attack('allRangeBullet',{count:200,countdown:2,interval:3}),c7Attack('homing',{count:14,mult:.17,countdown:1,interval:2}),c7Attack('dropBomb',{count:5,radius:120,mult:.19,countdown:3,interval:3}),c7Attack('crossLaser',{bounces:2,mult:.18,countdown:2,interval:2})],
 [c7Attack('pierce',{count:14,mult:.16,countdown:1,interval:2}),c7Attack('poisonSpread',{ways:20,volleys:2,mult:.12,countdown:2,interval:3}),c7Attack('wayLaser',{count:16,hits:2,width:24,mult:.14,countdown:3,interval:3}),c7Attack('explosion',{radius:180,maxHits:4,mult:.21,countdown:2,interval:2})],
 [c7Attack('homing',{count:16,mult:.17,countdown:1,interval:2}),c7Attack('poisonMeteor',{count:6,mult:.18,countdown:2,interval:3}),c7Attack('scramble',{mult:.19,countdown:3,interval:3})], // ＋移動
 [c7Attack('wayLaser',{count:18,hits:2,width:24,mult:.14,countdown:1,interval:2}),c7Attack('dropBomb',{count:6,radius:130,mult:.2,countdown:2,interval:3}),c7Attack('vibration',{radius:210,push:80,mult:.21,countdown:2,interval:2})], // ＋移動
 [c7Attack('homing',{count:18,mult:.16,countdown:1,interval:2}),c7Attack('wayLaser',{count:20,hits:2,width:24,mult:.14,countdown:2,interval:3}),c7Attack('poisonMeteor',{count:7,mult:.18,countdown:3,interval:3}),c7Attack('explosion',{radius:200,maxHits:4,mult:.22,countdown:2,interval:2})],
 [c7Attack('pierce',{count:18,mult:.16,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:4,mult:.19,countdown:2,interval:2}),c7Attack('meteor',{count:9,mult:.19,countdown:2,interval:3}),c7Attack('scramble',{mult:.2,countdown:3,interval:3})],
 [c7Attack('spread',{ways:28,volleys:3,mult:.12,countdown:1,interval:2}),c7Attack('dropBomb',{count:7,radius:130,mult:.21,countdown:2,interval:3}),c7Attack('poisonBomb',{mult:.2,radius:230,maxHits:2,countdown:3,interval:3}),c7Attack('reflectLaser',{bounces:4,mult:.2,countdown:2,interval:2})]
];
const stageSX={id:'S-???',category:'special',secretCode:'WELCOMETOHELL',name:'名も無き地獄',directMultiplier:50,weakMultiplier:20,visionMultiplier:200,sparkMultipliers:[3,6,9,18,72],laserBaseMultiplier:100,laserBaseStep:.5,
 gimmickOrder:['減速床','剣パネル','撃種変化パネル','撃種加速パネル','ランチャーパネル','ダメージリンク','HP共有','反撃モード','収束弱点','スパークウォール','スパークコンテナ','一斉発射式レーザーベース（100倍）','レイヤーガード','ベクトルウォール','ビジョンベース（200倍）','バニッシュボックス','防御ダウン（3倍）','直殴り倍率アップ（50倍）','弱点倍率アップ（20倍）'],
 waves:specialXLayouts.map((a,i)=>{
  const P=(p,r=0)=>sxPoint(i,p,r),list=k=>a[k]||[],keys=k=>list(k).map((_,j)=>k+'-'+j),target=a.mid?'mid':'boss',enemies=[],reserves=[];
  const angleOf=(center,p)=>{const c=P(center),w=P(p);return Math.atan2(w[1]-c[1],w[0]-c[0]);};
  const toggles=i===0,link=i===1?{damageLink:true}:{};
  // 外側の弱点1つ。道中1は反撃モードでオン⇔オフする（off＝開幕時は弱点なし）
  const weakOf=(p,w)=>{if(!w)return {weakEnabled:false};const point={internal:false,angle:angleOf(p,w.weak),radius:16};
   return {...(toggles?{toggleWeakPoint:point}:{}),...(w.off?{weakEnabled:false}:{weakEnabled:true,weakPoint:{...point}})};};
  const mob=(key,n,p,hp,extra={},r=SX_R.mob)=>c8Mob(key,n,...P(p,r),hp,{...SX_SQUARE,r,...weakOf(p,p[2]),attacks:[sxMobAttack(n)],...link,...extra});
  enemies.push(...list('pink').map((p,j)=>mob('pink-'+j,i*2+j,p,a.hp.pink,{tint:'#ff7c80'})));
  enemies.push(...list('orange').map((p,j)=>mob('orange-'+j,j,p,a.hp.orange,{tint:'#ed7d31',attacks:[sxMobAttack(5),sxMobAttack(2)]},SX_R.orange)));
  // HP共有敵：受けたダメージが中ボスにも入る。倒せる。道中3は毎ターン中ボスを透明化し（透明中もダメージは届く）、全て倒すとクロスドクロ
  const hides=i===2;
  enemies.push(...list('share').map((p,j)=>mob('share-'+j,j,p,a.hp.share,{tint:'#548235',hpShare:[target],retreatWhenShareDead:true,
   ...(hides?{shareThroughStealth:true,crossSkull:'sxShare'}:{}),
   attacks:[...(hides?[{kind:'effect',countdown:1,interval:1,effects:[{type:'transparent',targets:[target],keep:true}]}]:[]),sxMobAttack(i+j*3+3)]})));
  // 蘇生敵：毎ターン他の敵を1体ずつ蘇生。道中4は毎ターン中ボスを2ターン透明化
  const summonKeys=[...keys('reserveYellow').map(k=>k.replace('reserveYellow','yellow')),...(a.reserveSummoner?['summoner']:[])];
  enemies.push(...list('revive').map((p,j)=>mob('revive-'+j,i+j,p,a.hp.revive,{tint:'#cc99ff',...(summonKeys.length?{skullEffects:[{type:'summon',keys:summonKeys}]}:{}),
   attacks:[{kind:'revive',targets:'others',limit:1,countdown:1,interval:1},...(i===3?[{kind:'effect',countdown:1,interval:1,effects:[{type:'transparent',targets:[target],durationTurns:1}]}]:[]),sxMobAttack(i+j*2+4)]})));
  // 青：倒せず、他の敵が全滅すると撤退。道中1＝反撃で敵全体の弱点オン⇔オフ、道中2＝収束弱点（赤）、ボス1＝反撃でボスの防御ダウン
  const counter=i===0?{counterEffects:[{type:'toggleWeak',targets:'all'}]}:i===5?{counterEffects:[{type:'defenseDown',targets:['boss'],multiplier:SX_DEF_DOWN}]}:{};
  enemies.push(...list('blue').map((p,j)=>mob('blue-'+j,j,p,1e12,{tint:'#2e75b6',cannotBeDefeated:true,retreatWhenAlone:true,...counter,
   ...(p[2]?{convergenceWeak:{angles:[angleOf(p,p[2].weak)],startLevel:2,multipliers:SX_CONVERGE}}:{}),attacks:[sxMobAttack(i+j*4)]})));
  const summoner=(p,attack)=>mob('summoner',0,p,1e12,{tint:'#c7ae31',summoner:true,retreatWhenAlone:true,attacks:[attack]},SX_R.summoner);
  if(a.summoner)enemies.push(summoner(a.summoner,{kind:'revive',targets:keys('share'),countdown:4,interval:4}));
  // ボス3：蘇生敵のドクロで召喚される黄色敵と召喚敵
  reserves.push(...list('reserveYellow').map((p,j)=>mob('yellow-'+j,j,p,a.hp.yellow,{tint:'#f2cf1d',skullEffects:[{type:'defenseDown',targets:[target],multiplier:SX_DEF_DOWN,durationTurns:2,notOnRetreat:true}],attacks:[sxMobAttack(j*2+1)]},SX_R.yellow)));
  if(a.reserveSummoner)reserves.push(summoner(a.reserveSummoner,{kind:'revive',targets:summonKeys.filter(k=>k!=='summoner'),limit:1,countdown:1,interval:1}));
  // 中ボス・ボス（弱点が2つ以上ある時はターンごとに交互。収束弱点は2か所が同時に出て、触れた順に橙→赤）
  const b=a.mid||a.boss,r=a.mid?SX_R.mid:SX_R.boss,angles=(b.weak||[]).map(w=>angleOf(b.at,w)),point={internal:false,angle:angles[0],radius:16};
  const weak=b.internal?{weakEnabled:true,internalWeak:true,weakPoint:null,weakRadius:16}:!angles.length?{weakEnabled:false,weakPoint:null}:
   b.converge?{weakEnabled:true,convergenceWeak:{angles,startLevel:b.converge,multipliers:SX_CONVERGE}}:
   {weakEnabled:true,weakPoint:point,...(angles.length>1?{weakAngles:angles}:{}),...(toggles?{toggleWeakPoint:{...point},timedCounterEffects:[{type:'toggleWeak',targets:'all'}]}:{})};
  const move=b.move?(([x,y])=>[{kind:'move',path:[{x,y}],countdown:4,interval:4}])(P(b.move,r)):[];
  const extra={...SX_SQUARE,r,...weak,...link,...(i===4?{layerGuard:2}:{})},attacks=[...SX_BIG_ATTACKS[i],...move];
  enemies.push(a.mid?c7Mid('mid',...P(b.at,r),a.hp.mid,angles,attacks,{tint:'#4472c4',...extra}):c7Boss('閻魔大王',...P(b.at,r),a.hp.boss,'#7030a0',attacks,extra));
  const crossSkulls=hides?[{id:'sxShare',members:keys('share'),effects:[{type:'reveal',targets:[target]},{type:'defenseDown',targets:[target],multiplier:SX_DEF_DOWN}]}]:[];
  const spots=(k,r,more={})=>list(k).map(p=>{const [x,y]=P(p,r);return {x,y,r,...more};});
  const sides=k=>list(k).map(([side,start,end])=>({side,start:sxAlong(i,side,start),end:sxAlong(i,side,end)}));
  const gimmicks={slowFloors:spots('floor',SX_R.floor),swords:spots('swords',SX_R.sword),typePanels:spots('types',SX_R.panel),
   typeBoosts:[...spots('red',SX_R.panel,{color:'red'}),...spots('speedBlue',SX_R.panel,{color:'blue'})],launchers:spots('launch',SX_R.panel),
   sparkContainers:spots('spark',SX_R.spark),sparkWalls:sides('sparkWalls'),laserBases:spots('bases',SX_R.base),visionBases:spots('vision',SX_R.base),vectorWalls:sides('vector'),
   vanishBoxes:list('vanish').map(([l,t,rr,bb])=>{const [x0,y0]=P([l,t]),[x1,y1]=P([rr,bb]);return {x:x0,y:y0,w:x1-x0,h:y1-y0};})};
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,reserves,crossSkulls,
   gimmicks:Object.fromEntries(Object.entries(gimmicks).filter(([,v])=>v.length))}; // このエリアにないギミックのキーは書かない
 })};
STAGES.push(stageSX);STAGE_BY_ID[stageSX.id]=stageSX;
