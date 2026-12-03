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
   enemies.push(a.mid?c7Mid('mid',...special1Point(point),34000000,[],attacks,extra):c7Boss('蒼炎王',...special1Point(point),[54000000,76000000,84600000][i-5],'#d2b663',attacks,extra));
  }
  const crossSkulls=i>=6?[{id:'reveal',members:enemies.filter(e=>e.key.startsWith(i===6?'gold-':'gray-')).map(e=>e.key),effects:[{type:'retreat',targets:purpleKeys},{type:'reveal',targets:['boss']},{type:'summon',keys:reserves.map(e=>e.key)}]}]:[];
  return {name:a.name,step:'SPECIAL / '+(i+1),...(a.boss?{bossPhase:i-4}:{}),enemies,reserves,crossSkulls,gimmicks:{}};
 })};
STAGES.push(stageS2);STAGE_BY_ID[stageS2.id]=stageS2;STAGE_DIFFICULTIES['S-2']=6;

