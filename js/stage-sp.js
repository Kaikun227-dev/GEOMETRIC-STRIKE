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
 hint:'異なる敵に触れるたび直殴り攻撃力が+300％ずつ加算（1体で4倍、2体で7倍）。青い敵と紫の敵の反撃で弱点がON／OFF反転する。緑の敵は中ボス・ボスとHP共有。黄色の星型敵と紫の敵も倒せる。蘇生役は4ターンごとに雑魚・共有敵・制限敵を蘇生。ボス3は紫の敵を全て倒すと姿を現す。',
 waves:special1Layouts.map((a,i)=>{
  const target=a.mid?'mid':'boss',toggle=[{type:'toggleWeak',targets:'all'}];
  const weak=(on,external=false,angle=0)=>{const point={internal:!external,angle,radius:16};return {toggleWeakPoint:point,weakEnabled:!!on,...(on?{weakPoint:{...point}}:{})};};
  const mob=(key,j,point,hp,extra={})=>c8Mob(key,j,...special1Point(point),hp,{r:43,shape:'square',sides:4,weakEnabled:false,...extra});
  const enemies=a.pink.map((p,j)=>mob('mob-'+j,j,p,400000+i*50000,{shape:'polygon',sides:6}));
  enemies.push(...a.high.map((p,j)=>mob('high-'+j,j,p,1e12,{shape:'circle',sides:0,tint:'#367db1',cannotBeDefeated:true,retreatWhenAlone:true,counterEffects:toggle})));
  enemies.push(...a.restrict.map((p,j)=>({...c7Restrict('restrict-'+j,'reflect',j,...special1Point(p),[],200000+i*20000),attacks:[c7Attack('homing',{count:3,mult:.16,countdown:1,interval:2})]})));
  const shares=a.shares.map(([x,y,on],j)=>mob('share-'+j,j,[x,y],4000000+i*200000,{shape:'polygon',sides:6,tint:'#58893a',hpShare:[target],retreatWhenShareDead:true,...weak(on)}));
  const reserves=i===7?shares:[];if(i!==7)enemies.push(...shares);
  enemies.push(...a.stars.map(([x,y,on],j)=>mob('star-'+j,j,[x,y],8000000+i*200000,{shape:'starBattery',sides:8,r:78,tint:'#d4b535',...weak(on),attacks:[c7Attack('reflectCross',{mult:.15,countdown:1,interval:3}),c7Attack('meteor',{count:4,mult:.2,countdown:2,interval:3})]})));
  const purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  enemies.push(...a.purple.map(([x,y,on,angle],j)=>mob(purpleKeys[j],j,[x,y],6000000+i*150000,{shape:'polygon',sides:8,r:74,tint:'#a27bc5',counterEffects:toggle,...weak(on,true,angle),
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
   enemies.push(a.mid?c7Mid('mid',...pos,i===0?12000000:18000000,[],pattern,extra):c7Boss('反転王',...pos,[24000000,30000000,36000000][i-5],'#565967',pattern,extra));
  }
  const crossSkulls=i===7?[{id:'reveal',members:purpleKeys,effects:[{type:'reveal',targets:['boss']},{type:'summon',keys:reserves.map(e=>e.key)}]}]:[];
  const w=a.warp.map(special1Point);
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,reserves,crossSkulls,
   gimmicks:{slowWalls:['top','right','bottom','left'].map(c6Slow),boosts:a.boost.map(p=>{const [x,y]=special1Point(p);return {x,y,r:28};}),warps:c7Warps([w[0],w[1]],[w[2],w[3]],[w[4],w[5]])}};
 })};
STAGES.push(stageS1);STAGE_BY_ID[stageS1.id]=stageS1;STAGE_DIFFICULTIES['S-1']=6;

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
 hint:'味方に一度触れるとそのターンの直殴りが20倍。水色枠の敵に触れるとリンクし、ダメージをリンク中の敵に均等分配する。青い敵の赤い収束弱点は50倍。青い予告円は次の手番終了時に噴火（15000ダメージ）するので範囲外で停止しよう。黄色は硬化100000。ボス2・3は黄色／グレーの敵全滅で出現する。',
 waves:special2Layouts.map((a,i)=>{
  const enemies=[],reserves=[],pinkKeys=[],purpleKeys=a.purple.map((_,j)=>'purple-'+j);
  const mob=(key,p,hp,extra={})=>c8Mob(key,0,...special1Point(p),hp,{r:43,shape:'polygon',sides:6,tint:'#e68288',weakEnabled:false,damageLink:true,...(p[2]?{gravity:p[2]*.94}:{}),attacks:[c7Attack('homing',{count:4,mult:.17,countdown:1,interval:2})],...extra});
  const pink=(p,j)=>{const key='pink-'+j;pinkKeys.push(key);return mob(key,p,1000000+i*180000);};
  enemies.push(...a.pink.map(pink));reserves.push(...(a.reservePink||[]).map(pink));
  const blue=(p,j)=>mob('blue-'+j,p,1e12,{shape:'polygon',sides:5,tint:'#367eb8',cannotBeDefeated:true,retreatWhenAlone:true,weakEnabled:true,
   convergenceWeak:{angles:[0],internal:true,startLevel:2,multipliers:[50,50,50]},
   attacks:[{kind:'flarePillar',pillarCount:1,radius:125,flareDamage:1500,countdown:1,interval:1}]});
  enemies.push(...a.blue.map(blue));reserves.push(...(a.reserveBlue||[]).map(blue));
  const dark=(p,j)=>mob('dark-'+j,p,1e12,{r:30,shape:'square',sides:4,tint:'#7935a2',damageLink:true,cannotBeDefeated:true,retreatWhenAlone:true,attacks:[c7Attack('poisonSpread',{mult:.12,countdown:1,interval:2})]});
  enemies.push(...a.dark.map(dark));reserves.push(...(a.reserveDark||[]).map(dark));
  enemies.push(...a.purple.map((p,j)=>mob(purpleKeys[j],p,1700000+i*180000,{shape:'circle',sides:0,tint:'#b28adc',attacks:[{kind:'revive',targets:'others',limit:2,countdown:1,interval:1},c7Attack('spread',{mult:.11,countdown:2,interval:3})]})));
  enemies.push(...a.gold.map((p,j)=>mob('gold-'+j,p,4200000+i*400000,{r:76,shape:'starBattery',sides:8,tint:'#dfbd31',hardenThreshold:200000,attacks:[c8Mines(3,1,3),c7Attack('reflectCross',{bounces:2,mult:.15,countdown:2,interval:3})]})));
  enemies.push(...a.gray.map((p,j)=>mob('gray-'+j,p,12500000+i*300000,{r:54,tint:'#888a98',weakEnabled:true,internalWeak:true,attacks:[{kind:'revive',targets:purpleKeys,countdown:2,interval:2},c7Attack('homing',{count:8,mult:.18,countdown:1,interval:3})]})));
  if(a.mid||a.boss){
   const point=a.mid||a.boss,patterns=[
    [c7Attack('homing',{count:8,mult:.17,countdown:1,interval:2}),c7Attack('reflectCross',{mult:.16,countdown:2,interval:3})],
    [c7Attack('dropBomb',{count:4,mult:.2,countdown:1,interval:3}),c7Attack('wayLaser',{count:12,mult:.15,countdown:2,interval:3})],
    [c7Attack('poisonSpread',{mult:.1,countdown:1,interval:2}),c7Attack('meteor',{count:6,mult:.18,countdown:2,interval:3})],
    [c7Attack('pierce',{count:8,mult:.16,countdown:1,interval:2}),c7Attack('reflectCross',{bounces:4,mult:.16,countdown:2,interval:3})]
   ][a.mid?0:i-4];
   const extra={r:a.boss?90:77,shape:a.boss?'polygon':'circle',sides:a.boss?8:0,weakEnabled:false,damageLink:true,...(point[2]?{gravity:point[2]*.94}:{}),...(i>=6?{startTransparent:true,stealthManaged:true}:{})};
   const attacks=[...patterns,c7Attack('allRangeBullet',{count:a.mid?100:200,countdown:4,interval:3}),c8Mines(8,1,3)];
   enemies.push(a.mid?c7Mid('mid',...special1Point(point),34000000,[],attacks,extra):c7Boss('蒼炎王',...special1Point(point),[54000000,78000000,99900000][i-5],'#d2b663',attacks,extra));
  }
  const crossSkulls=i>=6?[{id:'reveal',members:enemies.filter(e=>e.key.startsWith(i===6?'gold-':'gray-')).map(e=>e.key),effects:[{type:'retreat',targets:purpleKeys},{type:'reveal',targets:['boss']},{type:'summon',keys:reserves.map(e=>e.key)}]}]:[];
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,reserves,crossSkulls,gimmicks:{}};
 })};
STAGES.push(stageS2);STAGE_BY_ID[stageS2.id]=stageS2;STAGE_DIFFICULTIES['S-2']=6;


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
 hint:'ランチャーパネル初登場：踏んだキャラは停止後に最後に踏んだランチャーパネルへ移動し、次のターン手番キャラと同時に反対方向へ発射される（1回だけ）。発射されたキャラも友情を発動でき、パネルを踏め、敵を殴れる。紫の敵は2ターンごとに制限敵を含む他の敵を2体蘇生。緑のHP共有敵を全て倒すとクロスドクロでボスの防御が3倍ダウン。ボス2は紫の蘇生敵を全て倒しても同じ防御ダウンが発動する。水色＝反射制限、灰色＝貫通制限。中ボス・ボスはランページ（周囲64方向のいずれかへ反射しない極太レーザーを順に放つ。中ボス10本・ボス20本）を使う。ダメージウォール4面・直殴り倍率5倍。',
 waves:special3Layouts.map((a,i)=>{
  const P=(p,r=0)=>s3Point(a.box,p,r);
  const enemies=[],shareKeys=a.share.map((_,j)=>'share-'+j),reviveKeys=a.revive.map((_,j)=>'revive-'+j),target=a.mid?'mid':a.boss?'boss':null;
  const mob=(key,n,p,hp,extra={})=>c8Mob(key,n,...P(p,42),hp,{...S3_SQUARE,r:42,weakEnabled:false,...extra});
  enemies.push(...a.mob.map((p,j)=>mob('mob-'+j,i+j,p,40000+i*25000,{tint:'#e2787a'})));
  enemies.push(...a.revive.map((p,j)=>mob('revive-'+j,j,p,60000+i*20000,{tint:'#b28adc',...(i===6?{crossSkull:'reviveSeal'}:{}),
   attacks:[{kind:'revive',targets:'others',skipRestricted:false,limit:2,countdown:2,interval:2},c7Attack('spread',{ways:8,volleys:1,mult:.12,countdown:1,interval:3})]})));
  // 制限敵自身の蘇生攻撃は外すが、紫の敵の蘇生対象には制限敵も含める。
  const restrict=(kind,list)=>list.map((p,j)=>{const e=c7Restrict(kind+'-'+j,kind,i+j,...P(p,38),[],70000);return {...e,attacks:e.attacks.filter(a=>a.kind!=='revive')};});
  enemies.push(...restrict('reflect',a.reflect),...restrict('pierce',a.pierce));
  // HP共有敵：受けたダメージを中ボス／ボスにも与える（透明化中でも届く）。毎ターン中ボス／ボスを透明化し直す。
  enemies.push(...a.share.map((p,j)=>mob(shareKeys[j],j,p,[60000,60000,80000,100000][Math.min(3,i-3)]||60000,{tint:'#58893a',
   hpShare:[target],shareThroughStealth:true,retreatWhenShareDead:true,crossSkull:'shareSeal',
   attacks:[{kind:'effect',countdown:1,interval:1,effects:[{type:'transparent',targets:[target],keep:true}]},c7Attack('homing',{count:3,mult:.15,countdown:2,interval:3})]})));
  // 中ボス・ボスは最初は透明ではない。HP共有敵の攻撃（毎ターン終了時の透明化）によってのみ透明になる（v14）
  const stealth={};
  const weak=b=>b.internal?{weakEnabled:true,internalWeak:true,weakRadius:16}:{weakEnabled:true,weakAngles:b.angles,weakPoint:{angle:b.angles[0],radius:16}};
  if(a.mid)enemies.push(c7Mid('mid',...P(a.mid.at,86),i===2?840000:1540000,[a.mid.angles[0]],[...S3_ATTACKS[i===2?0:1],S3_RAMPAGE.mid],{...S3_SQUARE,r:86,tint:'#c44a4a',...weak(a.mid),...stealth}));
  if(a.boss)enemies.push(c7Boss('射出王',...P(a.boss.at,100),[2160000,2680000,3250000][i-5],'#8f3a12',[...S3_ATTACKS[i-3],S3_RAMPAGE.boss],{...S3_SQUARE,r:100,...weak(a.boss),...stealth}));
  const crossSkulls=[
   ...(shareKeys.length?[{id:'shareSeal',members:shareKeys,effects:[{type:'reveal',targets:[target]},{type:'defenseDown',targets:[target],multiplier:3}]}]:[]),
   ...(i===6?[{id:'reviveSeal',members:reviveKeys,effects:[{type:'defenseDown',targets:['boss'],multiplier:3}]}]:[])
  ];
  const panel=(list,extra={})=>list.map(p=>{const [x,y]=P(p,27);return {x,y,r:27,...extra};});
  const warps=a.warp.map(pair=>pair.map(p=>P(p,22)));
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,crossSkulls,
   gimmicks:{walls:['top','right','bottom','left'].map(s=>c6Wall(s,600)),warps:c7Warps(...warps),
    typeBoosts:[...panel(a.red,{color:'red'}),...panel(a.blue,{color:'blue'})],
    ...(a.launch.length?{launchers:panel(a.launch)}:{}),...(a.type.length?{typePanels:panel(a.type)}:{})}};
 })};
STAGES.push(stageS3);STAGE_BY_ID[stageS3.id]=stageS3;STAGE_DIFFICULTIES['S-3']=6;
