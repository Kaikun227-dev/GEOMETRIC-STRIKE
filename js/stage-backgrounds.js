'use strict';
// ステージ背景（12/22 に rendering.js・battle.js から移した専用ファイル。背景の追加・修正はここだけで行う）
// index.html の defer スクリプト順で、battle.js より前に読み込む（battle.js が BACKGROUND_THEME_KEYS を使うため）。
//
// 背景の足し方：① STAGE_BACKGROUNDS に キー:{name:'選択肢の名前',ui:{枠・四隅・文字の色}} を足す（設定の選択肢・ランダム・保存は自動で対応）
//               ② STAGE_BG_PAINTERS の同じキーに base(g,rnd) で絵を描く。動かさず1枚の静止画として描く。ボス戦から別の絵にする時は boss(g,rnd) と bossUi も書く
//
// ステージ共通設定「背景」で選ぶ（白・黒以外）。設定「固定の背景」がオンなら、js/stage-settings.js の STAGE_FIXED_BACKGROUNDS に書いたステージはその背景を優先する（12/22）。
//   starTomb＝モンストの破界の星墓を参考にした青白い石の広間（12/22 作り直し、氷の棘なし）／nebula＝銀河の帯と星雲の見える宇宙／
//   dreamcore＝市松の床にプールと空へ開く扉のある子供部屋のドリームコア（真上から見た屋内。12/23 作り直し）／backrooms＝黄ばんだ壁紙と蛍光灯のバックルーム／mecha＝鋼板・配管・回路の機械空間／
//   hell＝Vampire Survivors の1665号室を模した暗い地獄の部屋（赤く光るひび割れと火の粉）／glacier＝南極・北極の氷河／forest＝森林／
//   sky＝青空の雲の上／kinki＝モンストの禁忌の獄を模した封印の岩窟／wafu＝和風の木造の板の間／
//   モンストのステージが元ネタ（12/21）：church＝古い教会（フィロソフィア）／cyber＝サイバー（ダウト）／geoTemple＝幾何学な神殿（パラドクス）／
//   ruins＝朽ちた都市（12/22 改名。旧・荒廃した都市。カウシーディヤ）。nebula はイデア、mecha はアンフェアのステージ風に作り直した。
//   追加（12/21）：requiem＝鎮魂場（レクイエム）／nocturne＝夜想空間（ノクターン）／garden＝庭園（セレナーデ）／nightTown＝夜の繁華街（クシミタマ）／sea＝海中／lab＝薄暗い怪しいラボ。
//   12/22：暗い宇宙（space）を削除し、shiningCity＝輝く街（ロヴァー）を追加。
//   追加6種の壁は bgWallBand で描く（厚みは BG_NEW_WALL。少し厚めで、髑髏・花・サンゴは縁を波打たせる）。シンプルホワイト／ブラックもキャッシュする。
//   12/22 追加：abyss＝禁忌の深淵（阿頼耶）／tombDepths＝星墓の深層（インゼムニア）／graffiti＝ラクガキストリート（イグノー）／mirror＝鏡面（ディスモルフォ）。
//   12/22 追加：volcano＝火山（ジパング）／disco＝ディスコ（ティファレト）／mine＝鉱山（新規）。kinki は禁忌の獄の画面を参考に作り直した。
//   12/22 追加（新規）：mansion＝廃墟の御屋敷／casino＝カジノ／darkCastle＝闇の城。
//   12/23 追加：temple＝寺院（サマ）／tatami＝畳屋敷（クシャーンティ）／graveyard＝墓地（ペディオ）／crimson＝紅の電脳（テラ）／paddy＝田んぼとあぜ道（新規）／hospital＝夜の廃病院（新規）。
//   12/26 追加：treasure＝財宝の隠し場所（カルニベ）／collapse＝崩壊する宇宙（ディクエクス）／lilyGarden＝百合園（ペジテバラ）。壁は bgMirror で左右対称に描く。
//   12/28 追加：cutting＝裁断所（ディヴィジョン）／feast＝食の祭壇（アビニベーシャ）／prison＝監獄（プレデビオル）／invaded＝侵食された街（ハービセル）。lilyGarden はドット絵ふうの bgDot、この4つは treasure／collapse と同じ描き絵ふう（bgMirror と bgPaint）で描く。
//   12/28 追加（2回目）：nursery＝子供部屋（ママゴアシ）／origami＝折り紙広場（ハナレコグニ）／cave＝崩れた洞穴（カカゴセデク）／needles＝針止め場（ユビレギリ）／deepPrison＝深層牢獄（ドケソコトリ）。描き方は treasure 以降と同じ。
//   church はボス戦から boss の絵（崩れて闇に浮かぶ教会）に切り替わる（stageBgPart）。
// 12/22：背景アニメーションは廃止。塵・花びら・光・炎なども含めて背景ごとに1枚の静止画として一度だけ描き、毎フレームは貼り付けるだけ（stageStillImage）。
// ui＝その背景の上に描く枠・四隅・文字の色。
// ===========================================================================
const STAGE_BACKGROUNDS={
 starTomb:{name:'星墓の遺跡',ui:{frame:'#5f6b78',corner:'#4d5864',text:'#4a5664'}},
 nebula:{name:'銀河と星雲',ui:{frame:'#3a2a6a',corner:'#8a5ac8',text:'#a99ae0'}},
 dreamcore:{name:'ドリームコア',ui:{frame:'#d9b8d6',corner:'#c79cc3',text:'#a47aa6'}},
 backrooms:{name:'バックルーム',ui:{frame:'#8f7d3a',corner:'#7a6a2c',text:'#6e5f28'}},
 mecha:{name:'機械の空間',ui:{frame:'#4a3a50',corner:'#c9a24a',text:'#a08aa8'}},
 hell:{name:'地獄の部屋',ui:{frame:'#4a1014',corner:'#7a1a1e',text:'#a0484a'}},
 glacier:{name:'氷河',ui:{frame:'#7fb4d8',corner:'#5a95c2',text:'#3f78a6'}},
 forest:{name:'森林',ui:{frame:'#2a4a20',corner:'#5a3e22',text:'#a8c98a'}},
 sky:{name:'雲の上の青空',ui:{frame:'#ffffff',corner:'#cfe6ff',text:'#2f6fb8'}},
 kinki:{name:'禁忌の獄',ui:{frame:'#54465e',corner:'#d8ac5c',text:'#b8a6b8'}},
 wafu:{name:'和風の木造',ui:{frame:'#3e2614',corner:'#8a5a30',text:'#6b4424'}},
 church:{name:'古い教会',ui:{frame:'#a89c84',corner:'#8a7d62',text:'#7a6e58'},bossUi:{frame:'#4a5678',corner:'#d8a850',text:'#a8b6dc'}}, // bossUi＝ボス戦から切り替わる絵（painter の boss）の色
 cyber:{name:'サイバー',ui:{frame:'#0a3f9a',corner:'#7fe8ff',text:'#e0f8ff'}},
 geoTemple:{name:'幾何学な神殿',ui:{frame:'#5a6385',corner:'#2c4fa8',text:'#4a5272'}},
 ruins:{name:'朽ちた都市',ui:{frame:'#3f6a34',corner:'#c9a43a',text:'#3f6a30'}},
 requiem:{name:'鎮魂場',ui:{frame:'#3a1418',corner:'#c8202c',text:'#c88a7a'}},
 nocturne:{name:'夜想空間',ui:{frame:'#1a2a6a',corner:'#d8b860',text:'#b8c8f0'}},
 garden:{name:'庭園',ui:{frame:'#3f5a2a',corner:'#9a7ad0',text:'#e8f0d0'}},
 nightTown:{name:'夜の繁華街',ui:{frame:'#3a1a14',corner:'#e0a040',text:'#f0c890'}},
 sea:{name:'海中',ui:{frame:'#0a6a8a',corner:'#ff8a6a',text:'#e0fbff'}},
 lab:{name:'ラボ',ui:{frame:'#2a3230',corner:'#e0c020',text:'#a8c8a0'}},
 shiningCity:{name:'輝く街',ui:{frame:'#1c5a48',corner:'#f0d860',text:'#d8f0b0'}},
 abyss:{name:'禁忌の深淵',ui:{frame:'#1b6a78',corner:'#62e2ea',text:'#a4e4ea'}},
 tombDepths:{name:'星墓の深層',ui:{frame:'#8a888f',corner:'#d4d2da',text:'#c4c2ca'}},
 graffiti:{name:'ラクガキストリート',ui:{frame:'#7a5a34',corner:'#e8643c',text:'#5a3e20'}},
 mirror:{name:'鏡面',ui:{frame:'#6a92c0',corner:'#c8a03c',text:'#40628e'}},
 volcano:{name:'火山',ui:{frame:'#6a2a14',corner:'#ffb040',text:'#ffd8a0'}},
 disco:{name:'ディスコ',ui:{frame:'#c890f0',corner:'#fff0b0',text:'#ffffff'}},
 mine:{name:'鉱山',ui:{frame:'#3a4660',corner:'#e0a850',text:'#a8bcdc'}},
 mansion:{name:'廃墟の御屋敷',ui:{frame:'#4e4238',corner:'#b8965a',text:'#b8c4cc'}},
 casino:{name:'カジノ',ui:{frame:'#7a5a24',corner:'#f0c860',text:'#f4dca0'}},
 darkCastle:{name:'闇の城',ui:{frame:'#43345e',corner:'#c23a54',text:'#b4a4d4'}},
 temple:{name:'寺院',ui:{frame:'#b48a3c',corner:'#2a56bc',text:'#4a607e'}},
 tatami:{name:'畳屋敷',ui:{frame:'#4a3a22',corner:'#c89a4a',text:'#c8b488'}},
 graveyard:{name:'墓地',ui:{frame:'#5a4a78',corner:'#a88ad0',text:'#b8b0cc'}},
 crimson:{name:'紅の電脳',ui:{frame:'#a82430',corner:'#ff6a4a',text:'#ff9a88'}},
 paddy:{name:'田んぼとあぜ道',ui:{frame:'#3a4a2a',corner:'#f0a050',text:'#ffe0b0'}},
 hospital:{name:'夜の廃病院',ui:{frame:'#3a4a4c',corner:'#7a9a98',text:'#8aa4a4'}},
 treasure:{name:'財宝の隠し場所',ui:{frame:'#6a3222',corner:'#f0bc4c',text:'#e8c48a'}},
 collapse:{name:'崩壊する宇宙',ui:{frame:'#6a4418',corner:'#d8ec5a',text:'#f0dc9a'}},
 lilyGarden:{name:'百合園',ui:{frame:'#6e6480',corner:'#e6d2f2',text:'#f2eaf6'}},
 cutting:{name:'裁断所',ui:{frame:'#7a1a20',corner:'#f0606a',text:'#e8a8a4'}},
 feast:{name:'食の祭壇',ui:{frame:'#6a2a1c',corner:'#e89a3c',text:'#f0c890'}},
 prison:{name:'監獄',ui:{frame:'#2c4a40',corner:'#6ae8a0',text:'#a0c8b0'}},
 invaded:{name:'侵食された街',ui:{frame:'#2c4a7a',corner:'#8ac0e0',text:'#c0d8ec'}},
 nursery:{name:'子供部屋',ui:{frame:'#6a2440',corner:'#e8b84c',text:'#f0b4c0'}},
 origami:{name:'折り紙広場',ui:{frame:'#2c4488',corner:'#8ab4f0',text:'#c4d8f4'}},
 cave:{name:'崩れた洞穴',ui:{frame:'#2c4a38',corner:'#c4a662',text:'#b4c8a0'}},
 needles:{name:'針止め場',ui:{frame:'#5a4a70',corner:'#e0ac48',text:'#e8dcc0'}},
 deepPrison:{name:'深層牢獄',ui:{frame:'#5a2050',corner:'#f06aa8',text:'#e4a8cc'}}
};
// 設定で選べる背景（battle.js の保存・設定で使う）。random＝バトルごとに白・黒以外の背景から1つ選ぶ
const BACKGROUND_THEME_KEYS=['white','black','random',...Object.keys(STAGE_BACKGROUNDS)];
// ステージ共通設定「背景」の選択肢（index.html の3つの後ろに、上の表の順で並べる）
for(const [key,{name}] of Object.entries(STAGE_BACKGROUNDS))$('stage-setting-background')?.add(new Option(name,key));
function currentBackgroundTheme(){
 const fixed=stageSettings.fixedBackground&&!state.stage?.maker&&STAGE_FIXED_BACKGROUNDS[state.stage?.id];
 const own=state.stage?.maker&&state.stage.background; // ステージメーカーで選んだ背景（12/28）
 const set=BACKGROUND_THEME_KEYS.includes(own)?own:BACKGROUND_THEME_KEYS.includes(fixed)?fixed:stageSettings.backgroundColor; // 固定の背景があれば「背景」の設定より優先（12/22）
 if(set==='random'){ // ランダム：バトルごとに1つ選んで state に覚える（シンプルホワイト・ブラックは除く）
  if(!state.randomBackground){const keys=Object.keys(STAGE_BG_PAINTERS).filter(k=>k!=='white'&&k!=='black');state.randomBackground=keys[Math.floor(Math.random()*keys.length)];}
  return state.randomBackground;}
 return set||'white';
}
const STAGE_BG_CACHE=new Map();
function bgRandom(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
const bgLayerRandom=key=>bgRandom([...key].reduce((a,ch)=>a*31+ch.charCodeAt(0),7));
// 背景の絵を一度だけ描いてキャッシュする（2倍解像度）。光の層（glow）も base の中で重ねるので、テーマごとに1枚だけ
function stageBgLayer(theme,part='base'){
 const key=theme+':'+part;if(STAGE_BG_CACHE.has(key))return STAGE_BG_CACHE.get(key);
 const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const g=c.getContext('2d');g.scale(2,2);
 STAGE_BG_PAINTERS[theme]?.[part](g,bgLayerRandom(key));
 STAGE_BG_CACHE.set(key,c);return c;
}
// ステージメーカーの盤面に敷く画像（12/28）。theme は背景のキー、または 'water'（水中）。1枚の画像にして使い回し、描画用の大きなキャンバスは最後に使った1枚だけ残す（続けてテストプレイする時に描き直さない）
const STAGE_BG_URLS=new Map();let stageBgMakerKey='';
function stageBackgroundUrl(theme,part,done){
 if(!STAGE_BG_PAINTERS[theme]?.[part])part='base';
 const key=theme+':'+part;if(STAGE_BG_URLS.has(key)){done(STAGE_BG_URLS.get(key));return;}
 let c;
 if(theme==='water'){c=document.createElement('canvas');c.width=WIDTH;c.height=HEIGHT;paintUnderwater(c.getContext('2d'),1);}
 else{if(!STAGE_BG_CACHE.has(key)){STAGE_BG_CACHE.delete(stageBgMakerKey);stageBgMakerKey=key;}c=stageBgLayer(theme,part);}
 c.toBlob(blob=>{if(!STAGE_BG_URLS.has(key))STAGE_BG_URLS.set(key,URL.createObjectURL(blob));done(STAGE_BG_URLS.get(key));},'image/jpeg',.9);
}
// 今のエリアで使う絵（12/22）：painter に boss がある背景（古い教会）は、ボスの出るエリアに入ってからは boss の絵。ボスを倒した後もそのまま
const stageBgPart=theme=>STAGE_BG_PAINTERS[theme]?.boss&&state.waves.slice(0,state.wave+1).some(wave=>wave.enemies.some(enemy=>enemy.boss))?'boss':'base';
// バトルで使う静止画（12/22）：背景・枠・四隅・文字を画面と同じ大きさの1枚にまとめる。テーマ・エリア・ボスの有無・水深・画面サイズが変わった時だけ作り直し、毎フレームはこの1枚を貼るだけ
let stageStill=null,stageStillKey='';
function stageStillImage(){
 const water=state.stage.underwater?state.waterLevel||1:0,theme=water?'':currentBackgroundTheme(),boss=state.enemies.some(enemy=>enemy.boss);
 const key=[water,theme,state.wave,boss,canvas.width,canvas.height].join();
 if(stageStill&&key===stageStillKey)return stageStill;
 stageStill=stageStill||document.createElement('canvas');stageStill.width=canvas.width;stageStill.height=canvas.height;stageStillKey=key;
 const g=stageStill.getContext('2d');g.scale(canvas.width/WIDTH,canvas.height/HEIGHT);g.imageSmoothingQuality='high';
 if(water)paintUnderwater(g,water);else{paintStageFrame(g,theme,boss);if(STAGE_BG_PAINTERS[theme]?.boss)stageBgLayer(theme,'boss');} // ボス戦用の絵も最初に作っておき、ボス戦に入った時に引っかからないようにする
 return stageStill;
}
// 静止画の中身：背景の絵・枠・四隅（g は静止画用のキャンバス）
function paintStageFrame(g, theme, boss) {
  const part = stageBgPart(theme), ui = STAGE_BACKGROUNDS[theme]?.[part === 'boss' ? 'bossUi' : 'ui'];
  g.drawImage(stageBgLayer(STAGE_BG_PAINTERS[theme] ? theme : 'white', part), 0, 0, WIDTH, HEIGHT);
  g.strokeStyle = ui?.frame||'#d9e2e8';
  g.lineWidth = 2;
  g.strokeRect(FIELD.left, FIELD.top, FIELD.right - FIELD.left, FIELD.bottom - FIELD.top);
  g.strokeStyle = ui?.corner||'#c6d4dd';
  [[28, 28, 1, 1], [592, 28, -1, 1], [28, 712, 1, -1], [592, 712, -1, -1]].forEach(([x, y, dx, dy]) => {
    g.beginPath(); g.moveTo(x, y + 16 * dy); g.lineTo(x, y); g.lineTo(x + 16 * dx, y); g.stroke();
  });
}
// 水中ステージの静止画（12/22 光の筋と泡の動きを廃止し、絵に描き込む）
function paintUnderwater(g,lv){
 const pal=[['#79e1ed','#258ebd','#0b416e'],['#328fb9','#155b88','#082a50'],['#164967','#0b2b4e','#030f28']][lv-1],q=bgRandom(1300);
 const wg=g.createLinearGradient(0,0,WIDTH,HEIGHT);wg.addColorStop(0,pal[0]);wg.addColorStop(.48,pal[1]);wg.addColorStop(1,pal[2]);g.fillStyle=wg;g.fillRect(0,0,WIDTH,HEIGHT);
 bgSoft(g,7,()=>{for(let i=0;i<6;i++){const x=50+i*100+q()*20,sg=g.createLinearGradient(0,0,0,HEIGHT);sg.addColorStop(0,'rgba(167,237,255,.11)');sg.addColorStop(1,'rgba(167,237,255,.01)');g.fillStyle=sg;bgPoly(g,[[x,-20],[x+25,-20],[x+150,HEIGHT],[x+55,HEIGHT]]);g.fill();}});
 for(let i=0;i<22;i++){const x=45+(i*79)%530,y=40+q()*660,r=2+q()*3.4;g.strokeStyle='rgba(177,239,255,.22)';g.lineWidth=1;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();bgMist(g,x-r*.3,y-r*.3,r*.6,'#e0faff',.4);}
 g.strokeStyle=pal[0];g.lineWidth=6;g.strokeRect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);g.strokeStyle='#b8f1ff';g.lineWidth=1;g.strokeRect(FIELD.left+4,FIELD.top+4,FIELD.right-FIELD.left-8,FIELD.bottom-FIELD.top-8);
 g.fillStyle='#a9e9ff';g.font='bold 14px sans-serif';g.textAlign='left';g.fillText('水中 Lv.'+lv+'  /  速度 −'+[50,70,90][lv-1]+'%・パワー −'+[30,45,60][lv-1]+'%',45,55);
}
// 文字のフォントが後から読み込まれた時と、画面の復帰でキャンバスの中身が失われた時は作り直す
document.fonts?.addEventListener?.('loadingdone',()=>{stageStillKey='';pausedDrawn=false;});
canvas.addEventListener('contextrestored',()=>{STAGE_BG_CACHE.clear();clearGlowSprites();stageStillKey='';pausedDrawn=false;});
// 共通の小物
function bgStars(g,rnd,n,{minR=.3,maxR=1.3,colors=['#ffffff','#dfe8ff','#fff1d6','#cfe0ff'],alpha=[.35,1]}={}){
 for(let i=0;i<n;i++){const r=minR+(maxR-minR)*rnd()**3;g.globalAlpha=alpha[0]+(alpha[1]-alpha[0])*rnd();g.fillStyle=colors[Math.floor(rnd()*colors.length)];g.beginPath();g.arc(rnd()*WIDTH,rnd()*HEIGHT,r,0,TAU);g.fill();}
 g.globalAlpha=1;
}
function bgGlowStar(g,x,y,r,color){
 const h=g.createRadialGradient(x,y,0,x,y,r*6);h.addColorStop(0,color);h.addColorStop(.25,color.length===7?color+'66':color);h.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=h;g.beginPath();g.arc(x,y,r*6,0,TAU);g.fill();
 g.strokeStyle=color;g.globalAlpha=.55;g.lineWidth=.8;g.beginPath();g.moveTo(x-r*7,y);g.lineTo(x+r*7,y);g.moveTo(x,y-r*7);g.lineTo(x,y+r*7);g.stroke();g.globalAlpha=1;
 g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
}
function bgBlob(g,x,y,r,color,alpha,mist=false){const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,color);h.addColorStop(1,mist?color+'00':'rgba(0,0,0,0)');g.globalAlpha=alpha;g.fillStyle=h;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.globalAlpha=1;}
// 明るい色のもや：外側を同じ色の透明にして、くすませない（color は #rrggbb）
const bgMist=(g,x,y,r,color,alpha)=>bgBlob(g,x,y,r,color,alpha,true);
function bgVignette(g,color,inner=.45){const v=g.createRadialGradient(WIDTH/2,HEIGHT/2,Math.min(WIDTH,HEIGHT)*inner,WIDTH/2,HEIGHT/2,Math.hypot(WIDTH,HEIGHT)/2);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,color);g.fillStyle=v;g.fillRect(0,0,WIDTH,HEIGHT);}
// 影と明るい面のついた石のかけら（星墓の瓦礫・森の石）
function stoneChunk(g,rnd,x,y,r,color){const n=5+Math.floor(rnd()*3),pts=[];for(let k=0;k<n;k++){const a=k*TAU/n+rnd()*.6,rr=r*(.6+rnd()*.5);pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}
 const path=(ox,oy)=>{g.beginPath();pts.forEach(([px,py],i)=>i?g.lineTo(px+ox,py+oy):g.moveTo(px+ox,py+oy));g.closePath();};
 path(r*.25,r*.3);g.fillStyle='rgba(30,38,48,.4)';g.fill();path(0,0);g.fillStyle=color;g.fill();g.strokeStyle='rgba(50,60,74,.6)';g.lineWidth=1;g.stroke();
 g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(pts[0][0],pts[0][1]);g.lineTo(x,y);g.lineTo(pts[n-1][0],pts[n-1][1]);g.closePath();g.fill();}
// 真上から見た雲の群れ（雲の上の背景）：下に落ちる影、丸い塊の本体、上側の明るい面
const SKY_CLOUD_PARTS=[[0,0,34],[30,-14,26],[-30,-8,26],[52,8,22],[-50,10,20],[16,22,28],[-16,24,24],[0,-30,22],[38,30,18]];
function skyCloudTop(g,rnd,x,y,s){const parts=[],n=14+Math.floor(rnd()*10),ang=rnd()*TAU,len=40+rnd()*50; // 細長くうねる塊。縁は小さな粒でカリフラワー状に
 for(let i=0;i<n;i++){const t=rnd()*2-1,w=(1-Math.abs(t))*30+6;parts.push([x+(Math.cos(ang)*t*len+(rnd()-.5)*w*1.4)*s,y+(Math.sin(ang)*t*len+(rnd()-.5)*w*1.4)*s,(8+rnd()*22*(1-Math.abs(t)*.6))*s]);}
 for(let i=0;i<n;i++){const [px,py,r]=parts[i],a=rnd()*TAU;parts.push([px+Math.cos(a)*r*.9,py+Math.sin(a)*r*.9,r*(.3+rnd()*.25)]);}
 g.fillStyle='rgba(18,55,125,.22)';for(const [px,py,r] of parts){g.beginPath();g.arc(px+12*s,py+16*s,r*1.05,0,TAU);g.fill();}
 for(const [px,py,r] of parts){g.fillStyle='#c4d7ec';g.beginPath();g.arc(px,py,r,0,TAU);g.fill();}
 for(const [px,py,r] of parts){const h=g.createRadialGradient(px-r*.35,py-r*.4,0,px-r*.15,py-r*.2,r*.95);h.addColorStop(0,'#ffffff');h.addColorStop(.75,'#f1f7fd');h.addColorStop(1,'rgba(241,247,253,0)');g.fillStyle=h;g.beginPath();g.arc(px,py,r,0,TAU);g.fill();}}
// ---- 凝った背景用の共通の道具（12/21）----
const BG_WALL=28; // 盤面の壁（FIELD の外周 28px）。
// 追加6種の壁の厚み（12/21：壁にぴったり合わせず、既存の背景のように少し厚めの自然な壁にする）
const BG_NEW_WALL={requiem:28,nocturne:40,garden:44,nightTown:28,sea:46,lab:42}; // 鎮魂場・夜の繁華街はフィールドの壁（28px）に合わせる（12/21 ユーザー指定）
const bgRgb=(r,g,b,a=1)=>'rgba('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+','+a+')';
// 全体に細かな粒子（質感）を足す。キャッシュ用キャンバスに一度だけ
function bgGrain(g,rnd,amp=10){const c=g.canvas,id=g.getImageData(0,0,c.width,c.height),d=id.data;for(let i=0;i<d.length;i+=4){const n=(rnd()-.5)*amp;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}g.putImageData(id,0,0);}
// ぼかして描く（柔らかい影・光）。filter 非対応の環境ではそのまま描かれる
function bgSoft(g,blur,fn){g.save();g.filter='blur('+blur+'px)';fn();g.restore();}
// 形の数が多い時のぼかし（12/22）：別のキャンバスに fn(h) で全部描いてから、まとめて1回だけぼかして重ねる（bgSoft は図形1つごとにぼかすので遅い）
function bgSoftLayer(g,blur,fn){const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);fn(h);g.save();g.filter='blur('+blur+'px)';g.drawImage(c,0,0,WIDTH,HEIGHT);g.restore();}
// 壁の帯（外周 w。既定は BG_WALL）だけに描く。paint(W) は帯の中に切り抜かれて描かれ、内側の縁には床へ落ちる影と細いハイライトを付ける
function bgWallBand(g,paint,{shade='rgba(0,0,0,.45)',hi='rgba(255,255,255,.25)',w=BG_WALL,wave=0,soft=0}={}){const W=w;
 // 内側の縁：wave>0 なら波打つ（積み上げた髑髏・花・サンゴなどの自然な縁）
 const edge=(c,inset=W)=>{if(!wave){c.rect(inset,inset,WIDTH-inset*2,HEIGHT-inset*2);return;}const pts=[],off=(u)=>inset+wave*(Math.sin(u*.09)*.6+Math.sin(u*.23+1.7)*.4);
  for(let x=inset;x<=WIDTH-inset;x+=6)pts.push([x,off(x)]);for(let y=inset;y<=HEIGHT-inset;y+=6)pts.push([WIDTH-off(y+500),y]);for(let x=WIDTH-inset;x>=inset;x-=6)pts.push([x,HEIGHT-off(x+900)]);for(let y=HEIGHT-inset;y>=inset;y-=6)pts.push([off(y+1300),y]);
  pts.forEach(([a,b],k)=>k?c.lineTo(a,b):c.moveTo(a,b));c.closePath();};
 // soft>0：壁を床へぼかして溶け込ませる（壁の前の床を写しておき、内側ほど濃いぼかしの形で上から戻す）。影・縁の線は付けない
 if(soft){const cv=g.canvas,sc=cv.width/WIDTH,fl=document.createElement('canvas');fl.width=cv.width;fl.height=cv.height;const f=fl.getContext('2d');f.drawImage(cv,0,0);
  f.save();f.globalCompositeOperation='destination-in';f.filter='blur('+(soft*sc*.6)+'px)';f.scale(sc,sc);f.beginPath();edge(f,W+soft*.2);f.fill();f.restore();
  g.save();g.beginPath();g.rect(0,0,WIDTH,HEIGHT);edge(g,W+soft*1.6);g.clip('evenodd');paint(W);g.restore();
  g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(fl,0,0);g.restore();return;}
 g.save();g.beginPath();g.rect(0,0,WIDTH,HEIGHT);edge(g);g.clip('evenodd');paint(W);g.restore();
 if(shade){g.save();g.beginPath();edge(g);g.clip();g.filter='blur(3px)';g.strokeStyle=shade;g.lineWidth=8;g.beginPath();edge(g);g.stroke();g.restore();}
 if(hi){g.strokeStyle=hi;g.lineWidth=1.5;g.beginPath();edge(g);g.stroke();}}
// 多角形のパス
function bgPoly(g,pts){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();}
// なめらかな乱数の面（12/23。雲・土・しみ・草むらのむら）：返り値の関数 n(x,y,重ねる回数) は 0〜1
function bgNoise(rnd){const T=Float32Array.from({length:65536},rnd),one=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),i0=i&255,i1=i+1&255,j0=(j&255)<<8,j1=(j+1&255)<<8,p=T[i0|j0],q=T[i0|j1];return (p+(T[i1|j0]-p)*a)*(1-b)+(q+(T[i1|j1]-q)*a)*b;};
 return (x,y,o=4)=>{let v=0,a=.5,t=0;for(let k=0;k<o;k++){v+=one(x,y)*a;t+=a;a*=.5;x=x*2.03+17.3;y=y*2.03+9.1;}return v/t;};}
// 1画素ごとに塗る（12/23）：fn(x,y) が返す [r,g,b,a] を y0〜y1 の範囲に置く
function bgPixels(g,fn,y0=0,y1=HEIGHT){const c=document.createElement('canvas');c.width=WIDTH;c.height=y1-y0;const l=c.getContext('2d'),id=l.createImageData(WIDTH,y1-y0),d=id.data;let k=0;
 for(let y=y0;y<y1;y++)for(let x=0;x<WIDTH;x++){const o=fn(x,y);d[k++]=o[0];d[k++]=o[1];d[k++]=o[2];d[k++]=o[3]===undefined?255:o[3]*255;}
 l.putImageData(id,0,0);g.save();g.imageSmoothingQuality='high';g.drawImage(c,0,y0);g.restore();}
const bgStep=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const bgMix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
// 段階のある色：stops＝[[位置,[r,g,b]],…]
const bgRamp=(stops,t)=>{for(let i=1;i<stops.length;i++)if(t<=stops[i][0])return bgMix(stops[i-1][1],stops[i][1],Math.max(0,(t-stops[i-1][0])/(stops[i][0]-stops[i-1][0])));return stops[stops.length-1][1];};
// 四角い石の形に欠けた範囲（星墓の崩れた床・輝く街の光る穴）：(cx,cy) を中心にした、ふぞろいな楕円の中のます目 "列,行" の集まり
function bgPixelCells(rnd,cx,cy,rx,ry,s){const cells=new Set(),p=[rnd()*TAU,rnd()*TAU,rnd()*TAU];
 for(let j=Math.floor((cy-ry*1.4)/s);j<=(cy+ry*1.4)/s;j++)for(let i=Math.floor((cx-rx*1.4)/s);i<=(cx+rx*1.4)/s;i++){const dx=((i+.5)*s-cx)/rx,dy=((j+.5)*s-cy)/ry,a=Math.atan2(dy,dx);if(Math.hypot(dx,dy)<.95+Math.sin(a*2+p[0])*.1+Math.sin(a*3+p[1])*.09+Math.sin(a*7+p[2])*.06+(rnd()-.5)*.12)cells.add(i+','+j);}
 return cells;}
// その範囲を paint で塗り、上と右の縁の内側に影（段差）、縁に明るい線を付ける
function bgPixelPatch(g,cells,s,paint,{shade,rim,depth}){const list=[...cells].map(k=>k.split(',').map(Number)),has=(i,j)=>cells.has(i+','+j);
 g.save();g.beginPath();for(const [i,j] of list)g.rect(i*s,j*s,s+.2,s+.2);g.clip();paint();
 bgSoft(g,2,()=>{g.fillStyle=shade;for(const [i,j] of list){if(!has(i,j-1))g.fillRect(i*s-1,j*s-2,s+2,depth+2);if(!has(i+1,j))g.fillRect((i+1)*s-depth*.6,j*s-1,depth*.6+2,s+2);}});g.restore();
 g.strokeStyle=rim;g.lineWidth=1.3;g.beginPath();for(const [i,j] of list){const x=i*s,y=j*s;if(!has(i,j-1)){g.moveTo(x,y);g.lineTo(x+s,y);}if(!has(i,j+1)){g.moveTo(x,y+s);g.lineTo(x+s,y+s);}if(!has(i-1,j)){g.moveTo(x,y);g.lineTo(x,y+s);}if(!has(i+1,j)){g.moveTo(x+s,y);g.lineTo(x+s,y+s);}}g.stroke();}
// 四方の壁を同じ書き方で描く（12/22）：fn(len,side) は x＝壁に沿った向き・y＝壁から内側への向きの座標で呼ばれる。side＝0上・1下・2左・3右
function bgSides(g,fn,sides=[0,1,2,3]){for(const s of sides){g.save();if(s===1)g.transform(1,0,0,-1,0,HEIGHT);else if(s===2)g.transform(0,1,1,0,0,0);else if(s===3)g.transform(0,1,-1,0,WIDTH,0);fn(s<2?WIDTH:HEIGHT,s);g.restore();}}
// ひび割れた面（12/22。岩床・石の床）：cell くらいの大きさの不ぞろいな区画に分け、1画素ごとに shade(境目までの距離, 区画ごとの乱数, x, y) が返す [r,g,b,a] で塗る。warp＝境目のゆがみ
function bgCells(g,rnd,cell,warp,shade){const w=WIDTH,h=HEIGHT,nx=Math.ceil(w/cell)+4,ny=Math.ceil(h/cell)+4,pts=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)pts.push([(i-1.5+rnd()*.95)*cell,(j-1.5+rnd()*.95)*cell,rnd()]);
 const c=document.createElement('canvas');c.width=w;c.height=h;const l=c.getContext('2d'),id=l.createImageData(w,h),d=id.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x+(Math.sin(y*.05+x*.02)+Math.sin(y*.17)*.4+Math.sin(x*.31+y*.23)*.2)*warp,v=y+(Math.sin(x*.045-y*.02+1)+Math.sin(x*.19+2)*.4+Math.sin(y*.29-x*.27)*.2)*warp,ci=Math.floor(u/cell)+1,cj=Math.floor(v/cell)+1;let a=1e9,b=1e9,q=0;
  for(let j=Math.max(0,cj-1);j<=Math.min(ny-1,cj+2);j++)for(let i=Math.max(0,ci-1);i<=Math.min(nx-1,ci+2);i++){const p=pts[j*nx+i],t=(p[0]-u)**2+(p[1]-v)**2;if(t<a){b=a;a=t;q=p[2];}else if(t<b)b=t;}
  const o=shade(Math.sqrt(b)-Math.sqrt(a),q,x,y),k=y*w+x<<2;d[k]=o[0];d[k+1]=o[1];d[k+2]=o[2];d[k+3]=o[3]*255;}
 l.putImageData(id,0,0);g.save();g.imageSmoothingQuality='high';g.drawImage(c,0,0,WIDTH,HEIGHT);g.restore();}
// 奥の壁の高さ（12/28 ユーザー指定：上の壁は少しはみ出すくらい、盤面で約50まで）。壁の絵は奥を約100の高さで描き、貼る時に上端 a を切って a〜b を 0〜d に縮める。b より下は手前まで自然につながる
const BG_TOP={a:26,b:98,d:50},bgTopY=(y,{a,b,d}=BG_TOP)=>y<b?(y-a)*d/(b-a):d+(y-b)*(HEIGHT-d)/(HEIGHT-b);
function bgTopDraw(g,c,{a,b,d}=BG_TOP){const k=c.height/HEIGHT;g.drawImage(c,0,a*k,c.width,(b-a)*k,0,0,WIDTH,d);g.drawImage(c,0,b*k,c.width,(HEIGHT-b)*k,0,d,WIDTH,HEIGHT-d);}
// 左右対称の壁（12/26）：左半分（x＝0〜WIDTH/2 が基準）を fn(h) で描き、右半分へ裏返して貼る
function bgMirror(g,fn,rnd,daub=0,top=BG_TOP){const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);fn(h);
 if(daub){h.save();h.globalCompositeOperation='source-atop';for(let i=0;i<9000;i++){const s=rnd()*4|0,u=rnd()*(s<2?310:HEIGHT),v=rnd()*84;h.globalAlpha=daub*rnd();h.fillStyle=rnd()<.55?'#0c0410':'#ffe8c8';h.beginPath();h.ellipse(s<2?u:v,s===0?v:s===1?HEIGHT-v:u,.6+rnd()*3.6,.5+rnd()*1.3,rnd()*TAU,0,TAU);h.fill();}h.restore();} // daub＞0：絵の具のかすれを重ねる
 for(const d of [1,-1]){g.save();g.beginPath();g.rect(d>0?0:WIDTH/2,0,WIDTH/2,HEIGHT);g.clip();if(d<0){g.translate(WIDTH,0);g.scale(-1,1);}bgTopDraw(g,c,top);g.restore();}}
// なめらかに閉じた形（点の並びから）・太さが変わる帯（背骨の点と太さ w(t)）の Path2D
function bgLoop(p){const P=new Path2D(),n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];P.moveTo(...m(p[n-1],p[0]));for(let i=0;i<n;i++)P.quadraticCurveTo(...p[i],...m(p[i],p[(i+1)%n]));P.closePath();return P;}
function bgPolyPath(p){const P=new Path2D();p.forEach(([x,y],i)=>i?P.lineTo(x,y):P.moveTo(x,y));P.closePath();return P;}
function bgSpine(p,k=8){const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let j=0;j<k;j++){const t=j/k;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)));}}o.push(p[p.length-1]);return o;}
function bgRibbon(p,w){const s=bgSpine(p),n=s.length-1,l=[],r=[];s.forEach(([x,y],i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(n,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,q=w(i/n);l.push([x-(b[1]-a[1])/d*q,y+(b[0]-a[0])/d*q]);r.unshift([x+(b[1]-a[1])/d*q,y-(b[0]-a[0])/d*q]);});return bgPolyPath(l.concat(r));}
// 描き絵ふうの塊：[線,影,地,光] の4色。左上に光、右下に d だけ影
function bgCel(g,P,[line,lo,mid,hi],d=4,w=1.3){const rim=(x,y,c)=>{const q=new Path2D();q.rect(-2000,-2000,4000,4000);q.addPath(P);g.save();g.translate(x,y);g.fillStyle=c;g.fill(q,'evenodd');g.restore();};g.save();g.save();g.clip(P);g.fillStyle=mid;g.fill(P);rim(d*.45,d*.5,hi);rim(-d*.8,-d,lo);g.restore();if(w){g.strokeStyle=line;g.lineWidth=w;g.lineJoin='round';g.stroke(P);}g.restore();}
// ドット絵ふうの層（12/28）：盤面と同じ細かさの小さな絵に fn(h) で描き、ふちをくっきりさせてから拡大して貼る。mirror＝左半分を右へ裏返す、alpha＝濃さ、crisp＝0 ならふちを半透明のまま残す
function bgDot(g,fn,{mirror=0,alpha=1,crisp=1}={}){const c=document.createElement('canvas');c.width=WIDTH;c.height=HEIGHT;const h=c.getContext('2d',{willReadFrequently:true});fn(h);
 if(crisp){const im=h.getImageData(0,0,WIDTH,HEIGHT),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>120?255:0;h.putImageData(im,0,0);}
 g.save();g.imageSmoothingEnabled=false;g.globalAlpha=alpha;if(!mirror)g.drawImage(c,0,0);else for(const d of [1,-1]){g.save();g.beginPath();g.rect(d>0?0:WIDTH/2,0,WIDTH/2,HEIGHT);g.clip();if(d<0){g.translate(WIDTH,0);g.scale(-1,1);}g.imageSmoothingEnabled=true;bgTopDraw(g,c);g.restore();}g.restore();}
// 形 P の中に筆のかすれを散らす（ざらついた影と光）。box＝[x,y,幅,高さ]
function bgStipple(h,P,[x,y,w,q],n,colors,rnd,s=1.2){h.save();h.clip(P);for(let i=0;i<n;i++){h.globalAlpha=.25+rnd()*.5;h.fillStyle=colors[rnd()*colors.length|0];h.beginPath();h.ellipse(x+rnd()*w,y+rnd()*q,s*(.6+rnd()*2),s*(.4+rnd()*.7),rnd()*TAU,0,TAU);h.fill();}h.restore();}
// 描き絵ふうの塊（bgCel）に、なめらかに濃くなる影と光を重ねたもの
function bgPaint(g,P,c,d=4,w=1.3){bgCel(g,P,c,d*.8,0);const rim=(x,y,col,a)=>{const q=new Path2D();q.rect(-2000,-2000,4000,4000);q.addPath(P);g.save();g.translate(x,y);g.globalAlpha*=a;g.fillStyle=col;g.fill(q,'evenodd');g.restore();};g.save();g.clip(P);for(let k=1;k<5;k++){rim(-d*.62*k,-d*.8*k,c[0],.16);rim(d*.3*k,d*.36*k,c[3],.13);}g.restore();if(w){g.strokeStyle=c[0];g.lineWidth=w*1.15;g.lineJoin='round';g.stroke(P);}}
// 濃さをそろえて重ねる床の絵：fn(h) で描いてから alpha の濃さで1回だけ重ねる
function bgFlat(g,alpha,blur,fn){g.save();g.globalAlpha=alpha;bgSoftLayer(g,blur,fn);g.restore();}
// ふちがとがった毛・草・わらになる閉じた形。len＝毛の長さ、lean＝毛をそろえて流す向き [x,y]
function bgShag(p,len,rnd,lean=[0,0],step=2){const s=bgSpine([p[p.length-1],...p,p[0],p[1]],10).slice(10,-10),n=s.length,o=[];let A=0;for(let i=0;i<n;i++){const a=s[i],b=s[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1];}const f=A>0?1:-1;
 for(let i=0;i<n;i+=step){const a=s[i],b=s[(i+step)%n],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,l=len*(.45+rnd()*.8);o.push(a,[(a[0]+b[0])/2+(b[1]-a[1])/d*f*l+lean[0]*l,(a[1]+b[1])/2-(b[0]-a[0])/d*f*l+lean[1]*l]);}return bgPolyPath(o);}
// 筆あとの起伏：床の絵の上に、なだらかな影と光を重ねて平らに見えないようにする。s＝起伏の細かさ、k＝強さ、lo・hi＝影と光の色
function bgRelief(g,n,s=.045,k=1,lo=[6,2,8],hi=[255,232,206]){bgPixels(g,(x,y)=>{const a=n(x*s+.1,y*s+.1,4)-n(x*s,y*s,4),b=n(x*.009+50,y*.009,4)-.5,f=n(x*.42,y*.42,2)-.5,v=(-a*2.6+b*.9+f*.28)*k;return v<0?[...lo,Math.min(.5,-v)]:[...hi,Math.min(.2,v*.42)];});}
// なめらかな濃淡：床の絵の上に、大きくゆるやかな影と光だけを重ねる。bgRelief の細かい起伏がザラザラに見える床で使う（12/28 ユーザー指定）
function bgShade(g,n,k=1,lo=[6,2,8],hi=[255,232,206]){bgPixels(g,(x,y)=>{const v=(n(x*.006+50,y*.006,2)-.5)*k;return v<0?[...lo,Math.min(.4,-v)]:[...hi,Math.min(.14,v*.36)];});}
// 細い線をたくさん描く時の軽い描き方：add(色,太さ,P=>…) で受けた線を、色と太さごとに every 本ずつまとめて1回で描く（毛・草・わら用。1本ずつ描くと最初の表示が重い・12/28）
function bgHairs(h,fn,every=300){const M=new Map();let c=0;const flush=()=>{for(const [k,P] of M){const [col,w]=k.split('|');h.strokeStyle=col;h.lineWidth=+w;h.stroke(P);}M.clear();c=0;};fn((col,w,mk)=>{const k=col+'|'+(Math.round(w*2.5)/2.5).toFixed(1);let P=M.get(k);if(!P)M.set(k,P=new Path2D());mk(P);if(++c>=every)flush();});flush();}
// よった縄・ひも・針金：点の並び p に沿って太さ w で描き、斜めのより目を入れる（12/28）
function bgRope(h,p,w,c,tw=1.7){const s=bgSpine(p,10),P=new Path2D();s.forEach(([x,y],i)=>i?P.lineTo(x,y):P.moveTo(x,y));h.save();h.lineCap='round';h.lineJoin='round';for(const [o,q,e] of [[0,w*2+2,c[0]],[0,w*2,c[1]],[-w*.2,w*1.35,c[2]],[-w*.46,w*.5,c[3]]]){h.save();h.translate(o*.6,o);h.strokeStyle=e;h.lineWidth=q;h.stroke(P);h.restore();}if(tw){h.strokeStyle=c[0];h.globalAlpha*=.7;h.lineWidth=Math.max(.6,w*.3);h.lineCap='butt';h.beginPath();let d=0;for(let i=1;i<s.length;i++){const [a,b]=s[i-1],[x,y]=s[i],l=Math.hypot(x-a,y-b)||1;d+=l;if(d>w*tw){d=0;const u=(x-a)/l,v=(y-b)/l;h.moveTo(x-u*w*.6+v*w*.9,y-v*w*.6-u*w*.9);h.lineTo(x+u*w*.6-v*w*.9,y+v*w*.6+u*w*.9);}}h.stroke();}h.restore();}
// 鎖：点の並び p に沿って、正面向きと横向きの輪を交互に並べる。s＝輪の大きさ（12/28）
function bgChain(h,p,s,c){const q=bgSpine(p,24),L=[];let d=s;for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[x,y]=q[i];d+=Math.hypot(x-a,y-b);if(d>=s*1.5){d=0;L.push([x,y,Math.atan2(y-b,x-a)]);}}
 const R=(o,e,w)=>{h.strokeStyle=e;h.lineWidth=w;h.beginPath();h.ellipse(0,0,s*1.05,s*.66,0,o,o+(w<s*.3?1.9:TAU));h.stroke();};for(const f of [0,1])L.forEach(([x,y,a],i)=>{if((i&1)!==f)return;h.save();h.translate(x,y);h.rotate(a);h.lineCap='round';if(f)for(const [e,w,o] of [[c[0],s*.74,0],[c[1],s*.5,0],[c[2],s*.34,-s*.05],[c[3],s*.12,-s*.12]]){h.strokeStyle=e;h.lineWidth=w;h.beginPath();h.moveTo(-s*.72,o);h.lineTo(s*.72,o);h.stroke();}else{R(0,c[0],s*.62);R(0,c[1],s*.42);h.save();h.translate(-s*.04,-s*.06);R(0,c[2],s*.3);h.translate(-s*.03,-s*.05);R(3.5,c[3],s*.12);h.restore();}h.restore();});}
// 四つの先がとがったきらめき（12/28）
function bgTwinkle(h,x,y,r,c){h.fillStyle=c;h.beginPath();for(let k=0;k<4;k++){const a=k*Math.PI/2,b=a+Math.PI/4;h.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);h.quadraticCurveTo(x+Math.cos(a)*r*.16,y+Math.sin(a)*r*.16,x+Math.cos(b)*r*.2,y+Math.sin(b)*r*.2);}h.closePath();h.fill();}
// 金属の歯車：tone＝'iron'（黒鉄）/'brass'（真鍮）/'dark'（奥の影）。左上から光が当たる
const METAL_GEAR_TONES={iron:['#8a8494','#4a4452','#24202a','#c9c2d2'],brass:['#f3d68a','#b8903c','#5e4416','#fff0c0'],dark:['#3a3242','#262030','#16121c','#4e4458']};
function metalGear(g,x,y,r,teeth,rot,tone='iron',spokes=5){const [hi,mid,lo,rim]=METAL_GEAR_TONES[tone]||METAL_GEAR_TONES.iron;
 g.save();g.translate(x,y);
 if(tone!=='dark'){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(r*.08,r*.12,r*1.02,0,TAU);g.fill();}
 g.rotate(rot);g.beginPath();for(let k=0;k<teeth*2;k++){const a=k*Math.PI/teeth,rr=k%2?r*.86:r,w=Math.PI/teeth*.42;g.lineTo(Math.cos(a-w)*rr,Math.sin(a-w)*rr);g.lineTo(Math.cos(a+w)*rr,Math.sin(a+w)*rr);}g.closePath();
 for(let k=0;k<spokes;k++){const a=k*TAU/spokes+Math.PI/spokes;g.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62);g.arc(0,0,r*.62,a,a+TAU/spokes*.62);g.arc(0,0,r*.3,a+TAU/spokes*.62,a,true);g.closePath();}
 g.rotate(-rot);const mg=g.createLinearGradient(-r,-r,r,r);mg.addColorStop(0,hi);mg.addColorStop(.5,mid);mg.addColorStop(1,lo);g.fillStyle=mg;g.fill('evenodd');g.rotate(rot);
 g.strokeStyle=lo;g.lineWidth=Math.max(1,r*.03);g.stroke();
 g.strokeStyle=rim;g.globalAlpha=.55;g.lineWidth=Math.max(1,r*.035);g.beginPath();g.arc(0,0,r*.8,Math.PI*1.05,Math.PI*1.6);g.stroke();g.beginPath();g.arc(0,0,r*.66,Math.PI*1.05,Math.PI*1.6);g.stroke();g.globalAlpha=1;
 const hub=g.createRadialGradient(-r*.06,-r*.06,0,0,0,r*.24);hub.addColorStop(0,hi);hub.addColorStop(1,lo);g.fillStyle=hub;g.beginPath();g.arc(0,0,r*.22,0,TAU);g.fill();g.fillStyle=lo;g.beginPath();g.arc(0,0,r*.08,0,TAU);g.fill();
 g.restore();}
// ---- 1枚絵に溶け込ませる小物（12/22 背景アニメーションを廃止し、動いていた塵・花びら・光などを絵の中に描き込む）----
// 光の層（STAGE_BG_PAINTERS の glow）を濃さ alpha で絵に重ねる。x,y,dw,dh はずらす量と広げる量
function bgGlowLayer(g,theme,alpha,mode='source-over',x=0,y=0,dw=0,dh=0){
 const c=document.createElement('canvas');c.width=g.canvas.width;c.height=g.canvas.height;const l=c.getContext('2d');l.scale(2,2);
 STAGE_BG_PAINTERS[theme].glow(l,bgLayerRandom(theme+':glow'));
 g.save();g.globalCompositeOperation=mode;g.globalAlpha=alpha;g.drawImage(c,x,y,WIDTH+dw,HEIGHT+dh);g.restore();}
// にじむ光の粒（塵・星・火の粉）
function bgMote(g,x,y,r,color,alpha){bgMist(g,x,y,r*4.5,color,alpha*.35);bgMist(g,x,y,r*1.5,color,alpha);}
// 床に落ちた花びら・葉（下に柔らかい影、半分に明るい面と葉脈）
function bgFallen(g,x,y,s,rot,color,fat=.5){g.save();g.translate(x,y);
 const petal=()=>{g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(-s*.1,-s*fat*1.7,s,0);g.quadraticCurveTo(-s*.1,s*fat*1.7,-s,0);};
 g.save();g.translate(1.4,2);g.rotate(rot);g.fillStyle='rgba(20,14,10,.17)';for(const k of [1.18,1,.8]){g.save();g.scale(k,k);petal();g.fill();g.restore();}g.restore();
 g.rotate(rot);g.globalAlpha=.92;g.fillStyle=color;petal();g.fill();g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(-s*.1,-s*fat*1.7,s,0);g.closePath();g.fill();
 g.strokeStyle='rgba(60,40,30,.28)';g.lineWidth=.5;g.beginPath();g.moveTo(-s,0);g.lineTo(s*.8,0);g.stroke();g.restore();}
// 羽を開いて休む蝶（下に影）
function bgButterfly(g,x,y,rot,color){const wings=()=>{for(const d of [-1,1]){g.beginPath();g.ellipse(d*4.4,-2.2,5.2,4,d*-.5,0,TAU);g.fill();g.beginPath();g.ellipse(d*3.4,3,3.6,2.8,d*.5,0,TAU);g.fill();}};
 g.save();g.translate(x+3,y+5);g.rotate(rot);g.fillStyle='rgba(16,24,12,.16)';for(const k of [1.12,1,.86]){g.save();g.scale(k,k);wings();g.restore();}g.restore();
 g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=color;wings();g.fillStyle='rgba(60,40,70,.3)';for(const d of [-1,1]){g.beginPath();g.arc(d*6.4,-3.2,1.2,0,TAU);g.fill();}g.fillStyle='#2e2230';g.beginPath();g.ellipse(0,0,.9,4.2,0,0,TAU);g.fill();g.restore();}
// 遠くの流れ星（尾が細く消える）。x,y＝先端
function bgStreak(g,x,y,len,ang,alpha){const x0=x-Math.cos(ang)*len,y0=y-Math.sin(ang)*len,lg=g.createLinearGradient(x0,y0,x,y);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(255,255,255,'+alpha+')');g.save();g.strokeStyle=lg;g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x,y);g.stroke();g.restore();bgMist(g,x,y,5,'#ffffff',alpha);}
// シンプルホワイト／ブラック（元の背景。12/21 から一度だけ描いてキャッシュ）
function bgSimple(g,special){
      const gray=22,grayColor=v=>'rgb('+[v,v,v].join(',')+')';
      g.fillStyle = special?grayColor(gray):'#f7f9fb';
      g.fillRect(0, 0, WIDTH, HEIGHT);
      const wash = g.createRadialGradient(310, 320, 20, 310, 340, 460);
      wash.addColorStop(0, special?grayColor(Math.min(255,gray+10)):'#ffffff');
      wash.addColorStop(1, special?grayColor(gray):'#f4f7fa');
      g.fillStyle = wash;
      g.fillRect(0, 0, WIDTH, HEIGHT);
      g.fillStyle = special?'rgba(128,128,128,.28)':'#dfe6eb';
      for (let x = 28; x <= WIDTH; x += 24) {
        for (let y = 28; y <= HEIGHT; y += 24) {
          g.beginPath(); g.arc(x, y, 0.8, 0, TAU); g.fill();
        }
      }
      g.strokeStyle = special?'rgba(128,128,128,.23)':'#e8edf1';
      g.lineWidth = 1;
      [104, 190, 268].forEach(radius => {
        g.beginPath(); g.arc(310, 352, radius, 0, TAU); g.stroke();
      });
      g.setLineDash([4, 8]);
      g.beginPath(); g.moveTo(310, 76); g.lineTo(310, 632); g.moveTo(44, 352); g.lineTo(576, 352); g.stroke();
      g.setLineDash([]);
      bgPoly(g,[[324,352],[310,366],[296,352],[310,338]]); // polygon(310,352,14,4,0) と同じ菱形
      g.stroke();
}
const STAGE_BG_PAINTERS={
 white:{base(g){bgSimple(g,false);}},
 black:{base(g){bgSimple(g,true);}},
 // 星墓の遺跡（12/22 作り直し。モンストの破界の星墓の画面を参考に）：大小の四角い石がかみ合う青白い石の広間を真上から見た絵。
 //   細い溝の模様と浮き上がった石板、階段状に崩れ落ちた床と底の古い石組み、崩れた四角い石の塊、丸い台座、倒れた柱、壁ぎわの枯れ木。
 //   左右は四角い石が突き出す深い側壁と斜めの梁、奥は石段。氷の棘（ダメージウォール相当）は描かない
 starTomb:{
  base(g,rnd){
   const L=78,R=WIDTH-78,T0=58,B0=HEIGHT-34;
   const gr=g.createLinearGradient(0,0,0,HEIGHT);gr.addColorStop(0,'#aebecb');gr.addColorStop(.5,'#bccbd6');gr.addColorStop(1,'#a9bac8');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   // 床：大きさのちがう四角い石がかみ合う（分け方を不ぞろいにして、碁盤の目に見せない）
   const tile=(x,y,w,h)=>{const s=Math.max(w,h);if(s>34+rnd()*74&&s>26){const c=.3+rnd()*.4,u=5;if(w>h){const a=Math.round(w*c/u)*u||u;tile(x,y,a,h);tile(x+a,y,w-a,h);}else{const a=Math.round(h*c/u)*u||u;tile(x,y,w,a);tile(x,y+a,w,h-a);}return;}
    const v=rnd();g.fillStyle=v<.5?'rgba(255,255,255,'+(v*.22)+')':'rgba(70,96,120,'+((v-.5)*.2)+')';g.fillRect(x,y,w,h);
    const line=(x1,y1,x2,y2)=>{g.strokeStyle=rnd()<.14?'rgba(70,150,190,.55)':'rgba(88,112,134,.5)';g.lineWidth=.9;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.8;g.beginPath();g.moveTo(x1+1,y1+1);g.lineTo(x2+1,y2+1);g.stroke();};
    if(rnd()<.62)line(x,y,x+w*(.4+rnd()*.6),y);if(rnd()<.62)line(x,y,x,y+h*(.4+rnd()*.6));
    if(rnd()<.2&&w>22&&h>22){const a=x+w*.35,b=y+h*.4,k=5+rnd()*5;line(a,b,a+k,b);line(a,b,a,b+k);line(a+k,b,a+k,b+k);}};
   for(let y=T0-10;y<HEIGHT;y+=116)for(let x=L-6;x<R;x+=117)tile(x,y,117,116);
   for(let i=0;i<34;i++)bgMist(g,L+rnd()*(R-L),T0+rnd()*(B0-T0),24+rnd()*60,rnd()<.5?'#e6f0f6':'#7f96aa',.13); // 石のくすみ
   // 崩れ落ちた床：縁は四角い石の形に欠け、底に古い石組みが見える
   const pit=(cx,cy,rx,ry)=>{const cells=bgPixelCells(rnd,cx,cy,rx,ry,9);
    bgPixelPatch(g,cells,9,()=>{g.fillStyle='#6f7f8c';g.fillRect(cx-rx*2,cy-ry*2,rx*4,ry*4);
     for(let y=cy-ry*1.6,row=0;y<cy+ry*1.6;y+=11,row++)for(let x=cx-rx*1.6-(row%2)*9;x<cx+rx*1.6;){const w=12+rnd()*16,v=rnd()*22;g.fillStyle=bgRgb(96+v,111+v,124+v);g.fillRect(x+.6,y+.6,w-1.2,9.8);g.fillStyle='rgba(220,235,245,.12)';g.fillRect(x+.6,y+.6,w-1.2,1.4);x+=w;}
     for(let i=0;i<8;i++)bgBlob(g,cx+(rnd()-.5)*rx*2,cy+(rnd()-.5)*ry*2,16+rnd()*rx*.5,'#46545f',.35);},{shade:'rgba(34,46,58,.55)',rim:'#eaf2f7',depth:9});};
   pit(292,352,132,112);pit(456,582,46,34);pit(150,604,30,22);pit(488,168,34,24);
   // 浮き上がった石板：上面が明るく、手前と左に厚みの影
   const slab=(x,y,w,h,z,dark=0)=>{bgSoft(g,4,()=>{g.fillStyle='rgba(40,58,76,.38)';g.fillRect(x-z*.9,y+z*.6,w+z*.3,h+z);});
    g.fillStyle='#7c90a1';g.fillRect(x,y+h,w,z);bgPoly(g,[[x,y],[x-z*.5,y+z*.5],[x-z*.5,y+h+z],[x,y+h+z]]);g.fillStyle='#8c9fae';g.fill();
    const s=g.createLinearGradient(x+w,y,x,y+h);s.addColorStop(0,dark?'#a9bac7':'#dbe6ed');s.addColorStop(1,dark?'#93a6b5':'#bccbd7');g.fillStyle=s;g.fillRect(x,y,w,h);
    g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);
    for(let k=0;k<3;k++){g.fillStyle='rgba(110,132,152,.12)';g.fillRect(x+3+rnd()*(w*.6),y+3+rnd()*(h*.6),w*.12+rnd()*w*.2,2+rnd()*h*.12);}};
   for(const [x,y,w,h,z,d] of [[118,96,58,42,4,1],[196,82,30,30,4],[400,84,44,38,5],[452,236,40,46,4,1],[96,420,34,34,5],[112,494,62,54,6],[196,520,40,34,4,1],[398,470,62,60,6],[332,612,72,60,7],[420,646,40,34,4,1],[226,640,46,34,4],[492,402,28,52,4],[96,250,24,42,4,1],[270,170,26,22,4],[494,540,30,30,4]])slab(x,y,w,h,z,d);
   // 崩れた四角い石の塊（右上）：小さな立方体が積み重なる
   const cubes=[];for(let i=0;i<74;i++){const a=rnd()*TAU,d=Math.sqrt(rnd());cubes.push([440+Math.cos(a)*d*62,274+Math.sin(a)*d*38,8+rnd()*13,6+rnd()*9]);}
   bgSoft(g,7,()=>{g.fillStyle='rgba(40,58,76,.4)';g.beginPath();g.ellipse(438,290,72,42,0,0,TAU);g.fill();});
   cubes.sort((a,b)=>a[1]-b[1]).forEach(([x,y,s,z])=>{const v=rnd()*44;x=Math.round(x/4)*4;y=Math.round(y/4)*4;g.fillStyle='rgba(40,58,76,.22)';g.fillRect(x-2.5,y+3,s+2,s+z);g.fillStyle=bgRgb(84+v*.4,103+v*.4,120+v*.4);g.fillRect(x,y,s,s+z);g.fillStyle=bgRgb(148+v,167+v,182+v);g.fillRect(x,y,s,s);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x,y,s,1.2);g.fillRect(x+s-1.2,y,1.2,s);});
   for(let i=0;i<26;i++){const a=rnd()*TAU,d=60+rnd()*52;stoneChunk(g,rnd,436+Math.cos(a)*d,280+Math.sin(a)*d*.62,2.5+rnd()*6,'#c3d0da');}
   // 丸い台座（左上）：積んだ輪と欠け
   const dx=188,dy=196;bgSoft(g,6,()=>{g.fillStyle='rgba(40,58,76,.45)';g.beginPath();g.arc(dx-5,dy+7,47,0,TAU);g.fill();});
   for(const [r,c1,c2] of [[45,'#a7b8c5','#7f93a4'],[35,'#c3d1db','#93a6b5'],[24,'#8496a5','#b4c4cf'],[16,'#c9d7e0','#a9bac7']]){const s=g.createLinearGradient(dx+r,dy-r,dx-r,dy+r);s.addColorStop(0,c1);s.addColorStop(1,c2);g.fillStyle=s;g.beginPath();g.arc(dx,dy,r,0,TAU);g.fill();g.strokeStyle='rgba(66,86,104,.5)';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();g.arc(dx,dy,r-1.2,-1.4,.3);g.stroke();}
   g.strokeStyle='rgba(66,86,104,.45)';g.lineWidth=1;for(let k=0;k<15;k++){const a=k*TAU/15+.1;for(const [p,q,o] of [[35,45,0],[24,35,.2]]){g.beginPath();g.moveTo(dx+Math.cos(a+o)*p,dy+Math.sin(a+o)*p);g.lineTo(dx+Math.cos(a+o)*q,dy+Math.sin(a+o)*q);g.stroke();}}
   for(let i=0;i<9;i++)stoneChunk(g,rnd,dx+26+rnd()*26,dy+24+rnd()*26,3+rnd()*6,'#cbd7e0');
   // 倒れた柱と、穴へ落ちた板石
   const beam=(x,y,len,w,ang,z,col)=>{g.save();g.translate(x,y);g.rotate(ang);bgSoft(g,4,()=>{g.fillStyle='rgba(34,48,62,.5)';g.fillRect(-len/2-3,-w/2+z,len+4,w+z*.6);});
    g.fillStyle='#76899a';g.fillRect(-len/2,w/2-1,len,z);const s=g.createLinearGradient(0,-w/2,0,w/2);s.addColorStop(0,col[0]);s.addColorStop(1,col[1]);g.fillStyle=s;g.beginPath();g.moveTo(-len/2,-w/2);for(let k=1;k<=6;k++)g.lineTo(len/2-(k%2)*5,-w/2+w*k/6);g.lineTo(-len/2+4,w/2);g.lineTo(-len/2-3,w*.1);g.closePath();g.fill();
    g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1;g.beginPath();g.moveTo(-len/2,-w/2+.6);g.lineTo(len/2-4,-w/2+.6);g.stroke();g.strokeStyle='rgba(66,86,104,.5)';for(let k=1;k<4;k++){g.beginPath();g.moveTo(-len/2+len*k/4,-w/2);g.lineTo(-len/2+len*k/4+3,w/2);g.stroke();}g.restore();};
   beam(250,316,78,16,-.75,5,['#a3b3bf','#8496a4']);beam(352,398,66,14,1.1,5,['#9babb8','#7d8f9d']);beam(438,612,104,24,-.42,8,['#d3dfe7','#a5b7c4']);beam(122,366,58,12,.7,4,['#c6d3dc','#9bacb9']);
   for(let i=0;i<46;i++){const e=rnd()<.6,x=e?(rnd()<.5?L+4+rnd()*26:R-4-rnd()*26):L+rnd()*(R-L),y=T0+20+rnd()*(B0-T0-40);stoneChunk(g,rnd,x,y,1.8+rnd()**2*8,'#c6d2dc');}
   // 左右の深い側壁：暗い奥、床の縁石、突き出した四角い石と斜めの梁（右は左右反転）
   for(const side of [0,1]){g.save();if(side){g.translate(WIDTH,0);g.scale(-1,1);}
    const wg=g.createLinearGradient(0,0,L,0);wg.addColorStop(0,'#6c7d8c');wg.addColorStop(.45,'#4b5967');wg.addColorStop(1,'#5d6d7b');g.fillStyle=wg;g.fillRect(0,0,L-8,HEIGHT);
    for(let i=0;i<70;i++){g.fillStyle=rnd()<.5?'rgba(150,170,186,.12)':'rgba(24,34,44,.16)';g.fillRect(rnd()*(L-14),rnd()*HEIGHT,8+rnd()*24,4+rnd()*20);}
    for(let y=-90;y<HEIGHT;y+=112){const j=(rnd()-.5)*10,yy=y+j; // 梁→石の順に重ねる
     for(const [o,c1,c2] of [[0,'#8796a3','#3f4c58'],[34,'#6e7e8c','#36424d']]){bgPoly(g,[[16,yy+o+16],[L-10,yy+o+92],[L-10,yy+o+110],[16,yy+o+40]]);const s=g.createLinearGradient(16,0,L-10,0);s.addColorStop(0,c1);s.addColorStop(1,c2);g.fillStyle=s;g.fill();g.strokeStyle='rgba(210,226,236,.4)';g.lineWidth=1.2;g.beginPath();g.moveTo(16,yy+o+16);g.lineTo(L-10,yy+o+92);g.stroke();}
     g.fillStyle='rgba(20,30,40,.35)';g.fillRect(0,yy+34,40,24);
     g.fillStyle='#74879a';g.fillRect(0,yy+28,33,17);g.fillStyle='#8fa1b0';bgPoly(g,[[33,yy-6],[38,yy],[38,yy+40],[33,yy+45]]);g.fill();
     const s=g.createLinearGradient(0,yy-6,33,yy+28);s.addColorStop(0,'#e4edf2');s.addColorStop(1,'#b7c7d3');g.fillStyle=s;g.fillRect(0,yy-6,33,35);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1;g.strokeRect(.5,yy-5.5,32,34);
     g.strokeStyle='rgba(110,132,152,.5)';g.strokeRect(6,yy+2,16+rnd()*6,14+rnd()*6);
     g.fillStyle='#99aab8';g.fillRect(0,yy+60,16,18);g.fillStyle='#64778a';g.fillRect(0,yy+78,16,8);}
    const cg=g.createLinearGradient(L-10,0,L+2,0);cg.addColorStop(0,'#8a9cab');cg.addColorStop(.35,'#d5e0e8');cg.addColorStop(1,'#a3b5c2');g.fillStyle=cg;g.fillRect(L-10,0,12,HEIGHT); // 床の縁石
    for(let y=rnd()*30;y<HEIGHT;y+=34+rnd()*40){g.fillStyle='rgba(66,86,104,.6)';g.fillRect(L-10,y,12,1.2);if(rnd()<.3){g.fillStyle='#566675';g.fillRect(L-10,y+3,5+rnd()*7,5+rnd()*9);}}
    const sh=g.createLinearGradient(L+2,0,L+20,0);sh.addColorStop(0,'rgba(50,70,90,.3)');sh.addColorStop(1,'rgba(50,70,90,0)');g.fillStyle=sh;g.fillRect(L+2,0,18,HEIGHT);g.restore();}
   // 奥の壁と石段
   const tg=g.createLinearGradient(0,0,0,T0);tg.addColorStop(0,'#5b6b7a');tg.addColorStop(1,'#8fa1b0');g.fillStyle=tg;g.fillRect(0,0,WIDTH,T0);
   for(let x=0;x<WIDTH;){const w=26+rnd()*34,h=T0-4-rnd()*16,v=rnd()*20;g.fillStyle=bgRgb(126+v,144+v,159+v);g.fillRect(x+1,0,w-2,h);g.fillStyle='rgba(226,238,245,.5)';g.fillRect(x+1,h-3,w-2,3);g.fillStyle='rgba(40,56,70,.45)';g.fillRect(x+w-3,0,3,h);g.strokeStyle='rgba(60,78,94,.4)';g.lineWidth=1;g.strokeRect(x+6,6,w-14,h*.5);x+=w;}
   g.fillStyle='#5f7080';g.fillRect(238,0,144,T0+6);for(let k=0;k<6;k++){const y=k*11,m=k*3,v=k*9;g.fillStyle=bgRgb(150+v,168+v,182+v);g.fillRect(246-m/2,y,128+m,10);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(246-m/2,y+8.4,128+m,1.4);g.fillStyle='rgba(50,68,84,.4)';g.fillRect(246-m/2,y,128+m,2);}
   for(const x of [222,378]){const s=g.createLinearGradient(x,0,x+20,0);s.addColorStop(0,'#dce6ed');s.addColorStop(1,'#94a7b6');g.fillStyle=s;g.fillRect(x,0,20,T0+12);g.fillStyle='#6d8092';g.fillRect(x,T0+12,20,7);g.strokeStyle='rgba(66,86,104,.5)';g.lineWidth=1;g.strokeRect(x+4,6,12,T0-6);}
   const ts=g.createLinearGradient(0,T0,0,T0+22);ts.addColorStop(0,'rgba(44,62,80,.45)');ts.addColorStop(1,'rgba(44,62,80,0)');g.fillStyle=ts;g.fillRect(L,T0,162,22);g.fillRect(382,T0,R-382,22);
   // 手前の低い壁と、隅に積もる白い石片
   const bg2=g.createLinearGradient(0,B0,0,HEIGHT);bg2.addColorStop(0,'#e2ebf1');bg2.addColorStop(.3,'#b4c5d1');bg2.addColorStop(1,'#7f93a4');g.fillStyle=bg2;g.fillRect(0,B0,WIDTH,HEIGHT-B0);g.fillStyle='rgba(60,80,98,.5)';for(let x=0;x<WIDTH;x+=30+rnd()*46)g.fillRect(x,B0+2,1.2,HEIGHT-B0);
   for(const s of [0,1])for(let i=0;i<30;i++){const x=rnd()**1.6*104,y=HEIGHT-rnd()**1.5*(112-x*.8);stoneChunk(g,rnd,s?WIDTH-x:x,y,6+rnd()*16,rnd()<.6?'#e6eef3':'#c4d2dd');}
   // 右の壁から伸びる白い枯れ木
   const twig=(x,y,a,l,w,d)=>{const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;for(const [o,c,ww] of [[3,'rgba(40,58,76,.28)',w+1],[0,'#8ea2b2',w],[-.7,'#e0eaf0',w*.45]]){g.strokeStyle=c;g.lineWidth=ww;g.lineCap='round';g.beginPath();g.moveTo(x-o,y+o);g.lineTo(x1-o,y1+o);g.stroke();}if(d>0){twig(x1,y1,a-.35-rnd()*.35,l*.74,w*.68,d-1);twig(x1,y1,a+.3+rnd()*.4,l*.66,w*.62,d-1);}};
   twig(R+30,344,-2.5,30,8,4);twig(L-20,548,-.5,24,6,3);
   // 奥から差す淡い光と、漂う光の粒
   const q=bgRandom(1201);g.save();g.globalCompositeOperation='soft-light';bgMist(g,WIDTH*.52,HEIGHT*.4,330,'#ffffff',.6);g.restore();
   for(let i=0;i<34;i++)bgMote(g,L+q()*(R-L),q()*HEIGHT,.6+q()*.9,i%3?'#ffffff':'#c8ecff',.35+q()*.45);
   bgGrain(g,rnd,6);bgVignette(g,'rgba(34,50,68,.42)',.5);
  }
 },
 // 銀河と星雲（モンストのイデアのステージを参考に作り込み・12/21）：深い藍の宇宙に何層もの星、紫・桃・青の星雲の筋と暗黒帯、
 //   上端に渦を巻いて輝く銀河の中心、中央にブラックホール（まわりの光が吸い込まれていく筋。環は 12/22 に削除）、四方を縁取る陰影つきの紫の小惑星、左下に輪のある惑星。
 //   遠くに流れ星
 nebula:{
  base(g,rnd){
   const gr=g.createRadialGradient(WIDTH/2,HEIGHT*.45,30,WIDTH/2,HEIGHT/2,600);gr.addColorStop(0,'#1d2a7a');gr.addColorStop(.55,'#101a58');gr.addColorStop(1,'#060b2c');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   bgStars(g,rnd,1400,{minR:.2,maxR:.7,alpha:[.15,.6]});
   // 星雲の筋（ランダムウォークに沿って柔らかい光を重ねる）
   g.save();g.globalCompositeOperation='lighter';
   const cloud=(x,y,dir,n,col,size)=>{for(let k=0;k<n;k++){dir+=(rnd()-.5)*.5;x+=Math.cos(dir)*size*.35;y+=Math.sin(dir)*size*.35;bgMist(g,x+(rnd()-.5)*size*.6,y+(rnd()-.5)*size*.6,size*(.5+rnd()*.7),col,.07+rnd()*.08);}};
   cloud(-40,HEIGHT*.7,-.5,60,'#9a4cff',70);cloud(WIDTH+40,HEIGHT*.25,Math.PI+.4,55,'#ff4fb8',60);cloud(WIDTH*.2,-30,1.2,40,'#3c7aff',70);cloud(WIDTH*.8,HEIGHT+30,-1.9,40,'#7a5cff',64);
   g.restore();
   for(let i=0;i<40;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;bgBlob(g,x,y,14+rnd()*30,'#05061a',.35);} // 暗黒帯
   bgStars(g,rnd,500,{minR:.4,maxR:1.4,colors:['#ffffff','#dfe8ff','#ffe6f6','#cfd8ff','#fff1d6'],alpha:[.4,1]});
   // 上端の銀河の中心（渦巻きの腕）
   g.save();g.globalCompositeOperation='lighter';const gx=WIDTH/2,gy=-10;
   for(let arm=0;arm<2;arm++)for(let i=0;i<900;i++){const tt=rnd()*3.6,a=arm*Math.PI+tt*1.25,r=18+tt*62,sc=(rnd()-.5)*(10+tt*12);const x=gx+Math.cos(a)*r*1.6+sc,y=gy+Math.sin(a)*r*.55+sc*.4;if(y<-5)continue;g.globalAlpha=.25+rnd()*.5;g.fillStyle=rnd()<.6?'#e8d6ff':'#b48cff';g.fillRect(x,y,1.4,1.4);}
   g.globalAlpha=1;bgMist(g,gx,gy,300,'#8a5cff',.45);bgMist(g,gx,gy,150,'#e6d2ff',.7);bgMist(g,gx,gy,60,'#ffffff',.95);g.restore();
   // 中央のブラックホール：黒い球と、強く光る縁（12/22 降着円盤の環は無し）
   const bx=WIDTH*.5,by=HEIGHT*.47;bgBlob(g,bx,by,170,'#01020a',.55);
   g.save();g.globalCompositeOperation='lighter';const halo=g.createRadialGradient(bx,by,32,bx,by,62);halo.addColorStop(0,'rgba(214,188,255,.62)');halo.addColorStop(.2,'rgba(176,140,255,.3)');halo.addColorStop(1,'rgba(120,110,255,0)');g.fillStyle=halo;g.beginPath();g.arc(bx,by,62,0,TAU);g.fill();g.restore();
   g.fillStyle='#000006';g.beginPath();g.arc(bx,by,34,0,TAU);g.fill();
   g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(200,170,255,.42)';g.lineWidth=7;g.beginPath();g.arc(bx,by,38,0,TAU);g.stroke();g.strokeStyle='rgba(238,222,255,.95)';g.lineWidth=2.6;g.beginPath();g.arc(bx,by,35.6,0,TAU);g.stroke();const shine=g.createLinearGradient(0,by-40,0,by+12);shine.addColorStop(0,'rgba(222,196,255,.6)');shine.addColorStop(1,'rgba(200,170,255,0)');g.strokeStyle=shine;g.lineWidth=6;g.beginPath();g.arc(bx,by,40,0,TAU);g.stroke();g.restore(); // 強く光る縁（12/22 初期の縁に戻した）
   // 輝星
   for(let i=0;i<8;i++)bgGlowStar(g,rnd()*WIDTH,90+rnd()*(HEIGHT-180),1+rnd()*.9,rnd()<.6?'#cfe0ff':'#f0d8ff');
   // 陰影つきの小惑星（銀河側から紫の縁の光）
   const rock=(x,y,r)=>{const n=7+Math.floor(rnd()*3),pts=[];for(let k=0;k<n;k++){const a=k*TAU/n+rnd()*.5,rr=r*(.72+rnd()*.36);pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}
    bgPoly(g,pts);const la=Math.atan2(-10-y,WIDTH/2-x),rg=g.createRadialGradient(x+Math.cos(la)*r*.5,y+Math.sin(la)*r*.5,1,x,y,r*1.15);rg.addColorStop(0,'#d8a2e6');rg.addColorStop(.45,'#7a4a96');rg.addColorStop(1,'#1e0f2c');g.fillStyle=rg;g.fill();
    g.strokeStyle='rgba(250,210,255,.5)';g.lineWidth=1.2;g.beginPath();g.arc(x,y,r*.85,la-.7,la+.7);g.stroke();
    for(let k=0;k<3;k++){const cx=x+(rnd()-.5)*r,cy=y+(rnd()-.5)*r,cr=r*(.1+rnd()*.12);g.fillStyle='rgba(30,10,45,.5)';g.beginPath();g.arc(cx,cy,cr,0,TAU);g.fill();g.strokeStyle='rgba(220,180,240,.35)';g.lineWidth=.8;g.beginPath();g.arc(cx,cy,cr,la-.8,la+.8);g.stroke();}};
   for(let i=0;i<90;i++){const s=Math.floor(rnd()*4);let x,y;if(s===0){x=rnd()*WIDTH;y=rnd()*46;}else if(s===1){x=rnd()*42;y=rnd()*HEIGHT;}else if(s===2){x=WIDTH-rnd()*42;y=rnd()*HEIGHT;}else{x=rnd()*WIDTH;y=HEIGHT-rnd()*28;}
    if(s===0&&Math.abs(x-WIDTH/2)<110)continue;if(s===3&&rnd()<.5)continue;rock(x,y,5+rnd()**2*20);}
   // 左下の輪のある惑星
   const px=WIDTH*.22,py=HEIGHT*.84,pr=32;g.save();g.translate(px,py);g.rotate(-.35);g.strokeStyle='rgba(200,190,230,.5)';g.lineWidth=5;g.beginPath();g.ellipse(0,0,pr*1.9,pr*.45,0,Math.PI,TAU);g.stroke();g.restore();
   const pg=g.createRadialGradient(px-12,py-14,3,px,py,pr);pg.addColorStop(0,'#d8dcf0');pg.addColorStop(.6,'#7a80a8');pg.addColorStop(1,'#272a46');g.fillStyle=pg;g.beginPath();g.arc(px,py,pr,0,TAU);g.fill();
   for(let k=0;k<5;k++){g.strokeStyle='rgba(60,64,100,.35)';g.lineWidth=2;g.beginPath();g.arc(px,py,pr,-.2+k*.25,.3+k*.25);g.stroke();}
   g.save();g.translate(px,py);g.rotate(-.35);g.strokeStyle='rgba(220,210,245,.75)';g.lineWidth=5;g.beginPath();g.ellipse(0,0,pr*1.9,pr*.45,0,0,Math.PI);g.stroke();g.restore();bgMist(g,px,py,pr*1.6,'#9a8cff',.25);
   // 明るい星・銀河の中心の輝き・遠くの流れ星
   const q=bgRandom(1203);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<36;i++){const s=i*43.1;if(Math.hypot((s*29.7)%WIDTH-bx,(s*71.3)%HEIGHT-by)<44)continue;bgMote(g,(s*29.7)%WIDTH,(s*71.3)%HEIGHT,.7+q()*.5,i%4?'#ffffff':'#e0c8ff',.3+q()*.55);}
   bgMist(g,WIDTH/2,0,160,'#d8b8ff',.3);
   g.restore();bgStreak(g,WIDTH*.7,HEIGHT*.6,72,.5,.4);
   bgGrain(g,rnd,6);
   bgVignette(g,'rgba(0,0,10,.5)',.45);
  }
 },
 // ドリームコア（12/23 作り直し、真上から見た屋内）：見覚えがあるのに、どこなのか思い出せない子供部屋。桃色の市松の床に、部屋の中なのに水の澄んだプール、
 //   ふたを開けると青空が広がる床の扉、床から生えた芝生と花、虹の帯、砂嵐の光をこぼすテレビ、置き去りの積み木とぬいぐるみ。窓のない部屋に差す昼の光。
 //   古いデジカメやビデオのにじみとざらつきを重ねる。壁は雲の壁紙と、行き先のわからない色ちがいの扉（目玉ときのこは描かない。カイの指定）
 dreamcore:{
  base(g,rnd){
   const n=bgNoise(rnd),S=40;
   // 床：桃色と乳白色の市松のタイル。わずかなつやと、薄い汚れ
   bgPixels(g,(x,y)=>{const i=Math.floor((x+10)/S),j=Math.floor((y+10)/S),u=(x+10)%S,v=(y+10)%S,e=Math.min(u,v,S-u,S-v),a=n(x*.008,y*.008,4),b=n(x*.06,y*.06,3);let c=(i+j)&1?[226,164,200]:[238,232,240];const k=.95+n(i*3.7+.5,j*5.3+.5,1)*.07+(b-.5)*.07;c=[c[0]*k,c[1]*k,c[2]*k];c=bgMix(c,[176,160,206],bgStep(.5,.8,a)*.34);if(e<1)c=bgMix(c,[176,128,164],.6);else if(u<2.2||v<2.2)c=bgMix(c,[255,255,255],.4);return c;});
   // 虹の帯：手前の扉から床の扉まで続く
   {const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);['#f58ca4','#f9b48c','#f6e08e','#9fdca8','#8cc8f0','#b2a0ea'].forEach((col,i)=>{const o=(i-2.5)*9;h.strokeStyle=col;h.lineWidth=9.4;h.beginPath();h.moveTo(310+o,HEIGHT);h.lineTo(310+o,560);h.arc(410,560,100-o,Math.PI,Math.PI*1.5);h.lineTo(480,460+o);h.stroke();});
    const im=h.getImageData(0,0,c.width,c.height),d=im.data,w=c.width;for(let y=0,k=3;y<c.height;y++)for(let x=0;x<w;x++,k+=4)if(d[k])d[k]*=1-bgStep(.5,.74,n(x*.03,y*.03,4))*.75;h.putImageData(im,0,0);g.save();g.globalAlpha=.72;g.drawImage(c,0,0,WIDTH,HEIGHT);g.restore();}
   const shade=(blur,fn)=>bgSoftLayer(g,blur,h=>{h.fillStyle='rgba(84,52,120,.55)';fn(h);});
   // 部屋の中のプール：白いふちのタイル、ゆらめく水、手すり
   {const x=62,y=66,w=246,h=196,box=(c,o,r)=>{c.beginPath();c.roundRect(x-o,y-o,w+o*2,h+o*2,r);};
    box(g,13,30);const s=g.createLinearGradient(x,y,x+w,y+h);s.addColorStop(0,'#ffffff');s.addColorStop(1,'#d6dcf0');g.fillStyle=s;g.fill();g.strokeStyle='rgba(130,120,180,.55)';g.lineWidth=1.2;g.stroke();g.save();box(g,13,30);g.clip();g.strokeStyle='rgba(150,150,200,.4)';g.lineWidth=.9;g.beginPath();for(let k=x-13;k<x+w+13;k+=13){g.moveTo(k,y-13);g.lineTo(k,y+h+13);}for(let k=y-13;k<y+h+13;k+=13){g.moveTo(x-13,k);g.lineTo(x+w+13,k);}g.stroke();g.restore();
    g.save();box(g,0,20);g.clip();bgPixels(g,(px,py)=>{const wx=n(px*.03,py*.03,2)*22,wy=n(px*.03+30,py*.03,2)*22,t=n((px+wx)*.034,(py+wy)*.034,2),r=n((px-wy)*.05+60,(py+wx)*.05,2),q=Math.max(0,1-Math.abs(t-.5)*13)*.7+Math.max(0,1-Math.abs(r-.5)*13)*.45,d=bgStep(x,x+w,px)*.55+bgStep(y,y+h,py)*.45,gx=(px+wx*.55)%15,gy=(py+wy*.55)%15;let c=bgMix([150,236,232],[58,170,206],d);if(gx<1.3||gy<1.3)c=bgMix(c,[222,252,250],.35);return bgMix(c,[246,255,252],Math.min(.85,q*.75));},y-2,y+h+2);
    bgSoft(g,6,()=>{g.strokeStyle='rgba(20,70,130,.65)';g.lineWidth=16;g.beginPath();g.moveTo(x-4,y+h);g.lineTo(x-4,y-4);g.lineTo(x+w,y-4);g.stroke();});g.fillStyle='rgba(236,246,250,.7)';for(let k=0;k<4;k++){g.fillRect(x+w-14-k*11,y+58,10,80);g.fillStyle='rgba(206,240,244,'+(.52-k*.13)+')';}g.restore();
    box(g,0,20);g.strokeStyle='rgba(70,130,180,.65)';g.lineWidth=1.6;g.stroke();
    for(const yy of [y+48,y+148])for(const [c,lw,o] of [['rgba(60,70,120,.45)',5,3],['#8a94b4',4.6,0],['#f4f8ff',2,-.8]]){g.strokeStyle=c;g.lineWidth=lw;g.lineCap='round';g.beginPath();g.moveTo(x+w-26+o,yy+o);g.quadraticCurveTo(x+w-6+o,yy-7+o,x+w+13+o,yy+o);g.stroke();}
    // 浮き輪とあひる
    const fx=132,fy=176;g.save();bgSoft(g,4,()=>{g.strokeStyle='rgba(20,80,120,.5)';g.lineWidth=15;g.beginPath();g.arc(fx+7,fy+11,25,0,TAU);g.stroke();});for(let k=0;k<8;k++){g.strokeStyle=k%2?'#ffffff':'#ff9ab4';g.lineWidth=16;g.lineCap='butt';g.beginPath();g.arc(fx,fy,25,k*TAU/8+.2,(k+1)*TAU/8+.22);g.stroke();}g.strokeStyle='rgba(150,70,120,.35)';g.lineWidth=2;g.beginPath();g.arc(fx,fy,32.6,0,TAU);g.stroke();g.beginPath();g.arc(fx,fy,17.4,0,TAU);g.stroke();bgSoft(g,1.4,()=>{g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=3.4;g.beginPath();g.arc(fx,fy,26.5,3.5,4.9);g.stroke();});
    g.translate(224,112);g.rotate(.5);bgSoft(g,3,()=>{g.fillStyle='rgba(20,80,120,.5)';g.beginPath();g.ellipse(4,7,14,10,0,0,TAU);g.fill();});const q=g.createRadialGradient(-3,-4,1,0,0,15);q.addColorStop(0,'#fff6b0');q.addColorStop(1,'#eebc3a');g.fillStyle=q;g.strokeStyle='rgba(150,96,20,.6)';g.lineWidth=.9;g.beginPath();g.ellipse(-1,0,13,9.4,0,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(-12,-3);g.lineTo(-18,0);g.lineTo(-12,3);g.fill();for(const f of [-1,1]){g.beginPath();g.ellipse(-3,f*6.4,6.4,3,f*.2,0,TAU);g.fill();g.stroke();}g.fillStyle='#f08a3a';g.beginPath();g.ellipse(17,0,4,3,0,0,TAU);g.fill();g.fillStyle=q;g.beginPath();g.arc(10,0,6.6,0,TAU);g.fill();g.stroke();g.fillStyle='#3a2a30';for(const f of [-1,1]){g.beginPath();g.arc(12.6,f*3.6,1,0,TAU);g.fill();}g.restore();}
   // 床の扉：開けると、下には青空
   {const x=446,y=382,w=104,h=164;shade(7,c=>{c.fillRect(x+w+2,y+4,86,h+10);});g.fillStyle='#ffffff';g.fillRect(x-9,y-9,w+18,h+18);g.strokeStyle='rgba(130,110,180,.6)';g.lineWidth=1.2;g.strokeRect(x-9,y-9,w+18,h+18);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    bgPixels(g,(px,py)=>{const v=n(px*.017+3,py*.021,6),d=bgStep(.52,.64,v),l=bgStep(-.05,.08,v-n((px-7)*.017+3,(py-9)*.021,4));return bgMix(bgMix([66,146,232],[158,212,250],(py-y)/h),bgMix([190,200,238],[255,255,255],l),d);},y,y+h);
    g.fillStyle='#e4d4e8';bgPoly(g,[[x,y],[x+w,y],[x+w,y+13],[x+9,y+13],[x+9,y+h],[x,y+h]]);g.fill();g.fillStyle='rgba(120,90,160,.35)';bgPoly(g,[[x,y],[x+9,y+13],[x+9,y+h],[x,y+h]]);g.fill();bgSoft(g,5,()=>{g.strokeStyle='rgba(30,40,110,.5)';g.lineWidth=9;g.beginPath();g.moveTo(x+9,y+h);g.lineTo(x+9,y+13);g.lineTo(x+w,y+13);g.stroke();});g.restore();
    // 開いた扉の板（右に倒れている）
    const X=x+w+6,D=34;const s=g.createLinearGradient(X,0,X+D,0);s.addColorStop(0,'#cfc4e2');s.addColorStop(1,'#fffaff');g.fillStyle=s;bgPoly(g,[[X,y-2],[X+D,y-9],[X+D,y+h+13],[X,y+h+2]]);g.fill();g.strokeStyle='#a99cc8';g.lineWidth=1.1;g.stroke();for(const [a,b] of [[.07,.44],[.53,.93]]){bgPoly(g,[[X+8,y+h*a],[X+D-7,y+h*a-3],[X+D-7,y+h*b+3],[X+8,y+h*b]]);g.fillStyle='rgba(176,160,210,.4)';g.fill();g.stroke();}g.fillStyle='#eebc50';g.beginPath();g.arc(X+D-5,y+h*.485,2.8,0,TAU);g.fill();
    for(let k=0;k<15;k++){const a=rnd()*TAU;bgMist(g,x+w/2+Math.cos(a)*w*.56,y+h/2+Math.sin(a)*h*.56,8+rnd()*13,'#ffffff',.36);}g.save();g.globalCompositeOperation='lighter';bgMist(g,x+w/2,y+h/2,150,'#7cc0ff',.13);g.restore();}
   // 床から生えた芝生と花
   {const cx=132,cy=590,edge=(a,k=1)=>{const q=k*(1+Math.sin(a*3+1)*.1+Math.sin(a*5)*.07);return [cx+Math.cos(a)*86*q,cy+Math.sin(a)*70*q];},P=k=>Array.from({length:60},(_,i)=>edge(i*TAU/60,k));bgSoft(g,5,()=>{g.fillStyle='rgba(70,60,110,.5)';bgPoly(g,P(1.06).map(([x,y])=>[x+4,y+6]));g.fill();});g.save();bgPoly(g,P(1));g.clip();bgPixels(g,(x,y)=>bgMix([84,170,82],[156,218,104],n(x*.03,y*.03,3)*.7+n(x*.4,y*.4,2)*.5-.1),500,680);g.restore();
    for(let i=0;i<1500;i++){const a=rnd()*TAU,q=Math.sqrt(rnd())*1.05,[x,y]=edge(a,q),b=-Math.PI/2+(rnd()-.5)*2.6,l=4+rnd()*7;g.strokeStyle=['#5cae50','#7ec862','#b2e27c','#469a4c'][i%4];g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(b)*l*.4,y+Math.sin(b)*l*.7,x+Math.cos(b)*l,y+Math.sin(b)*l);g.stroke();}
    for(let i=0;i<44;i++){const [x,y]=edge(rnd()*TAU,Math.sqrt(rnd())*.93),r=2.6+rnd()*2.4,c=['#ffffff','#ffd0e2','#fff2a8','#d6d0ff'][i%4];g.fillStyle='rgba(30,80,50,.4)';g.beginPath();g.arc(x+1.4,y+2,r*1.2,0,TAU);g.fill();g.fillStyle=c;for(let k=0;k<6;k++){const a=k*TAU/6+i;g.beginPath();g.ellipse(x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.75,r*.62,r*.42,a,0,TAU);g.fill();}g.fillStyle='#f2b83e';g.beginPath();g.arc(x,y,r*.4,0,TAU);g.fill();}}
   // 砂嵐の光をこぼすテレビ（真上から）
   {const x=486,y=128;shade(7,c=>{c.fillRect(x-44,y-28,104,76);});g.save();g.globalCompositeOperation='lighter';bgSoft(g,12,()=>{const s=g.createLinearGradient(0,y+26,0,y+136);s.addColorStop(0,'rgba(120,170,255,.4)');s.addColorStop(1,'rgba(120,170,255,0)');g.fillStyle=s;bgPoly(g,[[x-38,y+26],[x+38,y+26],[x+88,y+136],[x-88,y+136]]);g.fill();});g.restore();
    const s=g.createLinearGradient(x-50,y-34,x+50,y+26);s.addColorStop(0,'#f8f0f6');s.addColorStop(1,'#b4a6c4');g.fillStyle=s;g.strokeStyle='rgba(90,76,120,.65)';g.lineWidth=1.3;bgPoly(g,[[x-30,y-42],[x+30,y-42],[x+48,y-14],[x-48,y-14]]);g.fill();g.stroke();g.beginPath();g.roundRect(x-50,y-15,100,40,5);g.fill();g.stroke();g.fillStyle='rgba(90,76,120,.4)';for(let k=0;k<7;k++)g.fillRect(x-24+k*7.4,y-35,3.4,15);g.fillStyle='#e8f2ff';g.beginPath();g.roundRect(x-42,y+24,84,6,3);g.fill();g.fillStyle='#584c6c';g.fillRect(x-50,y+20,100,3.4);
    g.strokeStyle='#8a8098';g.lineWidth=2;g.beginPath();g.moveTo(x-3,y-2);g.lineTo(x-46,y-34);g.moveTo(x+3,y-2);g.lineTo(x+54,y-26);g.stroke();g.fillStyle='#6a6078';g.beginPath();g.ellipse(x,y-1,9,5.4,0,0,TAU);g.fill();g.strokeStyle='rgba(80,66,100,.8)';g.lineWidth=1.8;g.beginPath();g.moveTo(x,y-42);g.bezierCurveTo(x+4,y-66,x+50,y-50,x+44,y-90);g.stroke();}
   // 小さな丸テーブルといす、描きかけの絵とクレヨン
   {const x=390,y=276;shade(6,c=>{for(const [u,v,r] of [[x+6,y+9,43]]){c.beginPath();c.arc(u,v,r,0,TAU);c.fill();}for(const [u,v,a] of [[x-50,y+31,.35],[x+58,y-12,-.4]]){c.save();c.translate(u,v);c.rotate(a);c.fillRect(-15,-14,30,29);c.restore();}});for(const [u,v,c1,c2,a] of [[x-57,y+23,'#c4e4f6','#84b2da',.35],[x+53,y-22,'#f8e6b4','#dcb468',-.4]]){g.save();g.translate(u,v);g.rotate(a);const s=g.createLinearGradient(-14,-14,14,14);s.addColorStop(0,c1);s.addColorStop(1,c2);g.fillStyle=s;g.beginPath();g.roundRect(-15,-14,29,28,5);g.fill();g.strokeStyle='rgba(90,76,130,.5)';g.lineWidth=1;g.stroke();g.beginPath();g.roundRect(-11,-10,21,20,3);g.stroke();g.fillStyle=c2;g.beginPath();g.roundRect(a>0?-18:12,-15,6,30,3);g.fill();g.stroke();g.restore();}
    const s=g.createRadialGradient(x-14,y-18,4,x,y,46);s.addColorStop(0,'#ffffff');s.addColorStop(1,'#e0d4f0');g.fillStyle=s;g.beginPath();g.arc(x,y,42,0,TAU);g.fill();g.strokeStyle='#c0b0dc';g.lineWidth=2.4;g.stroke();g.save();g.translate(x-5,y+3);g.rotate(-.22);g.fillStyle='rgba(90,70,130,.3)';g.fillRect(-18,-13,40,31);g.fillStyle='#fffdf6';g.fillRect(-21,-16,40,31);g.lineCap='round';g.lineWidth=1.5;for(const [c,p] of [['#f2a03c',[[-12,-8],[-11.9,-8]]],['#e87090',[[-4,8],[-4,-1],[4,-8],[12,-1],[12,8],[-4,8]]],['#6cbc6c',[[-19,11],[-10,9],[0,11],[10,9],[17,11]]],['#6a9ce0',[[2,8],[2,3],[6,3],[6,8]]]]){g.strokeStyle=c;g.lineWidth=c==='#f2a03c'?7:1.5;g.beginPath();p.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.stroke();}g.restore();
    for(const [u,v,a,c] of [[20,-14,.7,'#e86a84'],[26,-3,1.3,'#5c9ce0'],[17,19,-.4,'#f0c040'],[-18,-27,.2,'#7cc47c']]){g.save();g.translate(x+u,y+v);g.rotate(a);g.fillStyle='rgba(80,60,120,.35)';g.fillRect(-7,0,16,4.4);g.fillStyle=c;g.fillRect(-8,-2,13,4);bgPoly(g,[[5,-2],[9,0],[5,2]]);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-8,-2,13,1.2);g.restore();}}
   // 積み木・あおむけのくま
   const cube=(x,y,a,s,c,t)=>{g.save();g.translate(x,y);g.rotate(a);bgSoft(g,3.4,()=>{g.fillStyle='rgba(84,52,120,.6)';g.fillRect(-s*.4,-s*.35,s*1.05,s*1.05);});g.fillStyle='#fff8ee';g.beginPath();g.roundRect(-s/2,-s/2,s,s,2.4);g.fill();g.strokeStyle=c;g.lineWidth=s*.14;g.strokeRect(-s*.4,-s*.4,s*.8,s*.8);g.fillStyle=c;g.font='bold '+s*.56+'px "Arial", sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,s*.04);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-s/2,-s/2,s,s*.12);g.restore();};
   for(const [x,y,a,s,c,t] of [[222,352,.3,25,'#ee7c98','D'],[196,374,-.5,25,'#6aa8e6','R'],[232,388,.95,25,'#eab44c','E'],[92,424,.2,25,'#7cc486','A'],[410,652,-.3,25,'#a48ae0','M'],[530,646,.6,22,'#ee7c98','?']])cube(x,y,a,s,c,t);
   {g.save();g.translate(136,478);g.rotate(-.55);const el=(x,y,a,b,t=0)=>{g.beginPath();g.ellipse(x,y,a,b,t,0,TAU);g.fill();g.stroke();};bgSoft(g,5,()=>{g.fillStyle='rgba(84,52,120,.6)';g.beginPath();g.ellipse(5,10,27,36,0,0,TAU);g.fill();});const s=g.createRadialGradient(-8,-14,3,0,0,42);s.addColorStop(0,'#f6dcc6');s.addColorStop(1,'#c08e80');g.fillStyle=s;g.strokeStyle='rgba(116,70,76,.65)';g.lineWidth=1.2;el(-15,24,8.4,11,.5);el(15,24,8.4,11,-.5);el(-22,2,6.4,13,.95);el(22,2,6.4,13,-.95);el(0,8,18,20);el(-12,-31,7,7);el(12,-31,7,7);el(0,-20,18,16);g.fillStyle='#fdf0e2';el(0,-14,8,6);el(0,10,11,12.4);el(-16,29,4.6,5);el(16,29,4.6,5);g.fillStyle='#5a3a44';g.beginPath();g.ellipse(0,-16.6,2.8,2,0,0,TAU);g.fill();for(const f of [-1,1]){g.beginPath();g.arc(f*7.4,-22,2,0,TAU);g.fill();}g.beginPath();g.moveTo(0,-15);g.lineTo(0,-12);g.stroke();g.fillStyle='#ee8aa6';bgPoly(g,[[0,-3],[-10,-8],[-10,2]]);g.fill();bgPoly(g,[[0,-3],[10,-8],[10,2]]);g.fill();g.beginPath();g.arc(0,-3,2.6,0,TAU);g.fill();g.restore();}
   // 窓がないのに床に落ちる、窓の形の光
   g.save();g.globalCompositeOperation='lighter';bgSoftLayer(g,3.4,h=>{for(const [x,y] of [[212,424],[388,96]])for(let i=0;i<2;i++)for(let j=0;j<3;j++){const u=(a,b)=>[x+a*54-b*20,y+b*46+a*9],a0=i+.06,b0=j+.06;bgPoly(h,[u(a0,b0),u(a0+.88,b0),u(a0+.88,b0+.88),u(a0,b0+.88)]);h.fillStyle='rgba(255,226,170,.2)';h.fill();}});bgMist(g,320,360,330,'#fff0f6',.05);g.restore();
   // 壁：雲の壁紙と白い幅木、色ちがいの扉
   const W0=36;bgWallBand(g,W=>{bgSides(g,(len,side)=>{const s=g.createLinearGradient(0,0,0,W);s.addColorStop(0,'#74aee6');s.addColorStop(1,'#b0d6f8');g.fillStyle=s;g.fillRect(0,0,len,W);for(let x=16,k=0;x<len;x+=39,k++)for(const [c,o] of [['rgba(70,100,176,.3)',1.8],['#ffffff',0]]){g.fillStyle=c;for(const [u,v,r] of [[-8,2,4.4],[-3,-2,6],[4,-1,5.2],[9,3,4],[1,3,5]]){g.beginPath();g.arc(x+u+o*.6,12+(k%2)*6+(side===1?-1:1)*v+o,r,0,TAU);g.fill();}}
     const q=g.createLinearGradient(0,W-9,0,W);q.addColorStop(0,'#ffffff');q.addColorStop(1,'#d8cee8');g.fillStyle=q;g.fillRect(0,W-9,len,9);g.fillStyle='rgba(120,100,170,.4)';g.fillRect(0,W-9.6,len,1);});},{w:W0,shade:'rgba(90,60,130,.55)',hi:'rgba(255,255,255,.8)'});
   const door=(x,c1,c2,open)=>{const w=31;g.fillStyle='#ffffff';g.fillRect(x-w-5,0,w*2+10,W0+2);g.strokeStyle='rgba(120,100,170,.55)';g.lineWidth=1;g.strokeRect(x-w-5,-2,w*2+10,W0+4);if(open){const s=g.createLinearGradient(0,0,0,W0);s.addColorStop(0,'#fffef0');s.addColorStop(1,'#ffe6b8');g.fillStyle=s;g.fillRect(x-w,0,w*2,W0+2);g.save();g.globalCompositeOperation='lighter';bgSoft(g,7,()=>{const l=g.createLinearGradient(0,W0,0,W0+78);l.addColorStop(0,'rgba(255,230,170,.6)');l.addColorStop(1,'rgba(255,220,180,0)');g.fillStyle=l;bgPoly(g,[[x-w,W0],[x+w,W0],[x+w+26,W0+78],[x-w-26,W0+78]]);g.fill();});g.restore();g.fillStyle=c1;bgPoly(g,[[x-w,0],[x-w+7,0],[x-w+11,W0+20],[x-w+3,W0+20]]);g.fill();g.strokeStyle=c2;g.stroke();return;}
    const s=g.createLinearGradient(0,0,0,W0);s.addColorStop(0,c2);s.addColorStop(1,c1);g.fillStyle=s;g.fillRect(x-w,0,w*2,W0+1);g.strokeStyle='rgba(255,255,255,.65)';g.lineWidth=1.4;for(const f of [-1,1])g.strokeRect(x+f*15-10.5,5,21,W0-12);g.fillStyle='#f4c85c';g.beginPath();g.arc(x+w-5,W0-8,2.8,0,TAU);g.fill();};
   bgSides(g,(len,side)=>{const D=[[[150,'#ffc2d4','#ea8cac'],[410,'#fff0b0','#e6c468',1]],[[310,'#c4e8c8','#84c496'],[500,'#d6ccf8','#a494dc']],[[330,'#c8e4ff','#88b4e8'],[660,'#ffd8b8','#eca47c']],[[250,'#d6ccf8','#a494dc'],[610,'#ffc2d4','#ea8cac']]][side];for(const d of D)door(...d);});
   // 光のにじみ・色ずれ・粗い画素・走査線：古いデジカメとビデオの写り
   {const copy=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(g.canvas,0,0,w,h);return c;};
    const low=copy(WIDTH*.62|0,HEIGHT*.62|0);g.save();g.globalAlpha=.55;g.drawImage(low,0,0,WIDTH,HEIGHT);g.restore();
    const soft=copy(WIDTH/2,HEIGHT/2);g.save();g.globalCompositeOperation='screen';g.globalAlpha=.14;g.filter='blur(18px)';g.drawImage(soft,0,0,WIDTH,HEIGHT);g.restore();
    const tint=col=>{const c=copy(WIDTH*2,HEIGHT*2),q=c.getContext('2d');q.globalCompositeOperation='multiply';q.fillStyle=col;q.fillRect(0,0,c.width,c.height);return c;},r=tint('#ff0000'),b=tint('#00ffff');g.fillStyle='#000';g.fillRect(0,0,WIDTH,HEIGHT);g.save();g.globalCompositeOperation='lighter';g.drawImage(r,-1.6,0,WIDTH+1.6,HEIGHT);g.drawImage(b,0,0,WIDTH+1.6,HEIGHT);g.restore();}
   g.fillStyle='rgba(222,150,214,.12)';g.fillRect(0,0,WIDTH,HEIGHT);g.fillStyle='rgba(60,40,100,.05)';for(let y=0;y<HEIGHT;y+=3)g.fillRect(0,y,WIDTH,1.1);
   bgVignette(g,'rgba(104,66,146,.5)',.44);bgGrain(g,rnd,16);
  }
 },
 // バックルーム：黄ばんだカーペット（しみ・ざらつき）、ジグザグ模様の壁紙の縁、蛍光灯の明かり（灯具は描かず光だけ）
 backrooms:{
  base(g,rnd){
   g.fillStyle='#c2ad62';g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<9000;i++){g.fillStyle=rnd()<.5?'rgba(120,100,40,.18)':'rgba(255,240,170,.14)';g.fillRect(rnd()*WIDTH,rnd()*HEIGHT,1.2,1.2);}
   for(let i=0;i<12;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*80,'#6b5a24',.22); // しみ
   const band=(x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#d8c779';g.fillRect(x,y,w,h);g.strokeStyle='rgba(150,130,60,.55)';g.lineWidth=1.2;
    for(let yy=y-10;yy<y+h+10;yy+=10){g.beginPath();for(let xx=x;xx<=x+w;xx+=8)g.lineTo(xx,yy+((xx-x)/8%2?4:0));g.stroke();}g.restore();};
   band(0,0,WIDTH,24);band(0,HEIGHT-24,WIDTH,24);band(0,0,24,HEIGHT);band(WIDTH-24,0,24,HEIGHT);
   for(const [x,y] of STAGE_BG_BACKROOM_LIGHTS){bgMist(g,x,y,150,'#fff6c8',.42);bgMist(g,x,y,60,'#fffbe6',.35);} // 蛍光灯の明かりだけ（灯具は描かない：天井に見えないように。12/21 ユーザー指定）
   g.fillStyle='rgba(255,248,208,.04)';g.fillRect(0,0,WIDTH,HEIGHT); // 部屋全体の明かり
   bgVignette(g,'rgba(70,58,20,.45)',.5);
  }
 },
 // 機械の空間（モンストのアンフェアのステージを参考に作り込み・12/21）：紫がかった暗がりに奥から手前へ重なる歯車（奥ほど暗くぼやける）、
 //   蒸気の配管とバルブ、上の縁は真鍮の円盤と歯車の機構、左右は桃色の珠の鎖と真鍮の歯車、光る桃色の結晶。
 //   上から差す埃っぽい光。手前に噛み合う歯車、配管からもれる蒸気、光る結晶
 mecha:{
  base(g,rnd){
   const gr=g.createRadialGradient(WIDTH/2,HEIGHT*.4,40,WIDTH/2,HEIGHT/2,560);gr.addColorStop(0,'#3e3248');gr.addColorStop(1,'#140f1a');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   bgSoft(g,3,()=>{for(let i=0;i<9;i++){const r=70+rnd()*110;metalGear(g,rnd()*WIDTH,rnd()*HEIGHT,r,12+Math.floor(r/10),rnd()*TAU,'dark',6);}});
   for(let i=0;i<10;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,90+rnd()*120,'#5a4a68',.22);
   // 蒸気の配管とバルブ
   const pipe=(pts,w)=>{g.lineCap='round';g.lineJoin='round';for(const [col,lw] of [['rgba(10,6,14,.6)',w+6],['#4a3e52',w],['#8a7a92',w*.35]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();pts.forEach(([a,b],k)=>k?g.lineTo(a,b):g.moveTo(a,b));g.stroke();}
    for(const [a,b] of pts){g.fillStyle='#b8943e';g.beginPath();g.arc(a,b,w*.75,0,TAU);g.fill();g.fillStyle='#6a5020';g.beginPath();g.arc(a,b,w*.35,0,TAU);g.fill();}};
   pipe([[50,HEIGHT],[50,HEIGHT*.62],[150,HEIGHT*.62],[150,HEIGHT*.45]],14);pipe([[WIDTH-50,0],[WIDTH-50,HEIGHT*.3],[WIDTH-160,HEIGHT*.3],[WIDTH-160,HEIGHT*.18]],12);pipe([[WIDTH-60,HEIGHT],[WIDTH-60,HEIGHT*.8],[WIDTH-200,HEIGHT*.8]],10);
   for(const [x,y] of MECHA_VENTS){g.fillStyle='#2a2030';g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.strokeStyle='#b8943e';g.lineWidth=2;g.stroke();}
   // 中ほどの歯車（静止）
   for(let i=0;i<6;i++){const r=26+rnd()*30;metalGear(g,60+rnd()*(WIDTH-120),80+rnd()*(HEIGHT-160),r,10+Math.floor(r/6),rnd()*TAU,'iron',5);}
   for(let i=0;i<12;i++)stoneChunk(g,rnd,60+rnd()*(WIDTH-120),60+rnd()*(HEIGHT-120),4+rnd()*8,'#6a5a72');
   // 噛み合う大きな歯車と、配管からもれる蒸気
   metalGear(g,WIDTH*.17,HEIGHT*.28,58,16,0,'iron',5);metalGear(g,WIDTH*.17+93,HEIGHT*.28+28,40,11,.14,'brass',4);
   metalGear(g,WIDTH*.82,HEIGHT*.62,70,18,0,'iron',6);metalGear(g,WIDTH*.82-90,HEIGHT*.62+58,40,10,0,'brass',4);
   const q=bgRandom(1206);bgSoft(g,5,()=>{for(const [x,y] of MECHA_VENTS)for(let i=0;i<12;i++){const p=i/12,r=5+p*24;g.globalAlpha=.22*(1-p);g.fillStyle='#e0d4e8';g.beginPath();g.arc(x+Math.sin(p*5+x)*9*p+(q()-.5)*10*p,y-6-p*92,r,0,TAU);g.fill();}});
   // 上から差す埃っぽい光
   bgSoft(g,16,()=>{for(const x of [WIDTH*.3,WIDTH*.62]){const lg=g.createLinearGradient(x,0,x+120,HEIGHT*.8);lg.addColorStop(0,'rgba(255,220,240,.18)');lg.addColorStop(1,'rgba(255,220,240,0)');g.fillStyle=lg;bgPoly(g,[[x-30,0],[x+30,0],[x+150,HEIGHT*.8],[x+60,HEIGHT*.8]]);g.fill();}});
   // 上の縁：真鍮の機構
   const tg=g.createLinearGradient(0,0,0,BG_WALL);tg.addColorStop(0,'#0e0a12');tg.addColorStop(1,'rgba(42,32,48,.6)');g.fillStyle=tg;g.fillRect(0,0,WIDTH,BG_WALL);
   for(let x=40;x<WIDTH;x+=120){g.fillStyle='#6a5020';g.fillRect(x+34,0,7,BG_WALL);g.save();g.translate(x,14);g.scale(1,.34);const dg=g.createRadialGradient(-12,-14,4,0,0,38);dg.addColorStop(0,'#fff0c0');dg.addColorStop(.4,'#d8b058');dg.addColorStop(1,'#5e4416');g.fillStyle=dg;g.beginPath();g.arc(0,0,38,0,TAU);g.fill();g.strokeStyle='#3a2a0c';g.lineWidth=3;g.stroke();g.fillStyle='#1a1420';g.beginPath();g.arc(0,0,20,0,TAU);g.fill();g.strokeStyle='#b8943e';g.lineWidth=2;g.beginPath();g.arc(0,0,28,0,TAU);g.stroke();g.restore();
    metalGear(g,x+78,14,12,10,rnd(),'brass',4);}
   // 左右：真鍮の歯車・桃色の珠の鎖
   for(const side of [0,1]){const x=side?WIDTH-11:11,wg=g.createLinearGradient(side?WIDTH-BG_WALL:0,0,side?WIDTH:BG_WALL,0);wg.addColorStop(side?1:0,'#0e0a12');wg.addColorStop(side?0:1,'rgba(42,32,48,.6)');g.fillStyle=wg;g.fillRect(side?WIDTH-BG_WALL:0,0,BG_WALL,HEIGHT);
    for(let y=70;y<HEIGHT;y+=96)metalGear(g,x,y,11,9,rnd(),'brass',3);
    for(let y=8;y<HEIGHT;y+=11){const bx=x+(side?-12:12),bg2=g.createRadialGradient(bx-1.5,y-1.5,.5,bx,y,4.2);bg2.addColorStop(0,'#fff0fa');bg2.addColorStop(.5,(y/11|0)%2?'#e6a8d6':'#c47ab4');bg2.addColorStop(1,'#6a2a5c');g.fillStyle=bg2;g.beginPath();g.arc(bx,y,4,0,TAU);g.fill();}}
   bgGlowLayer(g,'mecha',.85); // 光る桃色の結晶
   bgMist(g,WIDTH/2,HEIGHT,300,'#3a2e44',.5); // 下の霧
   bgGrain(g,rnd,9);
   bgVignette(g,'rgba(6,3,10,.6)',.42);
  },
  glow(g,rnd){ // 光る桃色の結晶
   const crystal=(x,y,s,ang)=>{bgMist(g,x,y-s*.4,s*1.4,'#ff8ad8',.4);for(let k=0;k<4;k++){const a=ang+(k-1.5)*.38,h=s*(1-.2*Math.abs(k-1.5));g.save();g.translate(x,y);g.rotate(a);const cg=g.createLinearGradient(-5,0,5,0);cg.addColorStop(0,'#fff0fc');cg.addColorStop(.5,'#f0a0e0');cg.addColorStop(1,'#9a4ab8');g.fillStyle=cg;bgPoly(g,[[0,-h],[5.5,-h*.72],[5.5,0],[-5.5,0],[-5.5,-h*.72]]);g.fill();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.8;g.beginPath();g.moveTo(0,-h);g.lineTo(0,0);g.stroke();g.restore();}};
   for(const [x,y,a,sz] of [[15,150,.4,22],[WIDTH-15,310,-.4,22],[15,530,.4,22],[WIDTH-15,650,-.4,22],[WIDTH*.28,26,0,20],[WIDTH*.76,26,0,20],[WIDTH*.5,HEIGHT-4,0,20]])crystal(x,y,sz,a);
  }
 },
 // 地獄の部屋：暗い紅の石床、赤く光るひび割れ（glow 層）、赤い霧、火の粉
 hell:{
  base(g,rnd){
   g.fillStyle='#0f0304';g.fillRect(0,0,WIDTH,HEIGHT);
   const T=64;for(let y=0;y<HEIGHT;y+=T)for(let x=(y/T%2)*-32;x<WIDTH;x+=T){const v=18+Math.floor(rnd()*14);g.fillStyle='rgb('+(v+14)+','+Math.floor(v*.35)+','+Math.floor(v*.4)+')';g.fillRect(x+2,y+2,T-4,T-4);
    g.strokeStyle='rgba(90,16,20,.65)';g.lineWidth=1;g.strokeRect(x+2.5,y+2.5,T-5,T-5);}
   for(let i=0;i<10;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,80+rnd()*120,'#5a0a10',.35);
   bgBlob(g,WIDTH/2,HEIGHT/2,380,'#3a0508',.35);
   bgGlowLayer(g,'hell',.95); // 赤く光るひび割れ
   const q=bgRandom(1207);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<40;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.7+q()*1.2,i%3?'#ff7a2a':'#ffd27a',.4+q()*.5);g.restore(); // 火の粉
   bgVignette(g,'rgba(0,0,0,.75)',.35);
  },
  glow(g,rnd){
   g.lineJoin='round';g.lineCap='round';
   // ひび：中心から2〜3本に枝分かれするギザギザの短い割れ目
   const crack=(x,y,dir,len,w)=>{g.beginPath();g.moveTo(x,y);for(let k=0;k<len;k++){dir+=(rnd()-.5)*1.1;x+=Math.cos(dir)*(7+rnd()*7);y+=Math.sin(dir)*(7+rnd()*7);g.lineTo(x,y);}
    g.strokeStyle='#ff3a1a';g.shadowColor='#ff2a10';g.shadowBlur=9;g.lineWidth=w;g.stroke();g.shadowBlur=0;g.strokeStyle='#ffc070';g.lineWidth=w*.35;g.stroke();};
   for(let i=0;i<18;i++){const x=40+rnd()*(WIDTH-80),y=40+rnd()*(HEIGHT-80),n=2+Math.floor(rnd()*2),d0=rnd()*TAU;
    for(let k=0;k<n;k++)crack(x,y,d0+k*TAU/n+(rnd()-.5)*.6,3+Math.floor(rnd()*4),1.8);bgBlob(g,x,y,14,'#ff5a20',.5);}
  }
 },
 // 氷河：南極・北極のような青白い氷床。割れ目（クレバス）、厚い氷の下の深い青、吹きだまりの雪、きらめき。毎フレーム小雪
 glacier:{
  base(g,rnd){
   const gr=g.createLinearGradient(0,0,WIDTH,HEIGHT);gr.addColorStop(0,'#dff1fb');gr.addColorStop(.5,'#bfe0f2');gr.addColorStop(1,'#a6d0ea');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<16;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,60+rnd()*120,'#4f9fd2',.18); // 氷の下の深い青
   // 氷板の継ぎ目（細いひび）
   const crack=(x,y,dir,n,w,col)=>{g.beginPath();g.moveTo(x,y);for(let k=0;k<n;k++){dir+=(rnd()-.5)*.7;x+=Math.cos(dir)*(14+rnd()*16);y+=Math.sin(dir)*(14+rnd()*16);g.lineTo(x,y);}g.strokeStyle=col;g.lineWidth=w;g.stroke();
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=w*.5;g.save();g.translate(1.2,1);g.stroke();g.restore();};
   g.lineJoin='round';for(let i=0;i<16;i++)crack(rnd()*WIDTH,rnd()*HEIGHT,rnd()*TAU,6+Math.floor(rnd()*10),1.3,'rgba(70,130,180,.6)');
   // クレバス（深い裂け目）2本
   const crevasse=(pts,w)=>{const L=[],R=[];for(let i=0;i<pts.length;i++){const [x,y]=pts[i],[nx,ny]=pts[Math.min(i+1,pts.length-1)],[px,py]=pts[Math.max(i-1,0)],dx=nx-px,dy=ny-py,d=Math.hypot(dx,dy)||1,ww=w*Math.sin(Math.PI*i/(pts.length-1))*(0.6+rnd()*.5);L.push([x-dy/d*ww,y+dx/d*ww]);R.push([x+dy/d*ww,y-dx/d*ww]);}
    g.beginPath();L.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));R.reverse().forEach(([x,y])=>g.lineTo(x,y));g.closePath();
    const cg=g.createLinearGradient(pts[0][0],pts[0][1]-w,pts[0][0],pts[0][1]+w);cg.addColorStop(0,'#0e3f78');cg.addColorStop(.5,'#1d6bb0');cg.addColorStop(1,'#7cc3ec');g.fillStyle=cg;g.fill();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.6;g.stroke();};
   const path=(x,y,dir,n)=>{const p=[[x,y]];for(let k=0;k<n;k++){dir+=(rnd()-.5)*.5;x+=Math.cos(dir)*30;y+=Math.sin(dir)*30;p.push([x,y]);}return p;};
   crevasse(path(60,HEIGHT*.28,.25,9),11);crevasse(path(WIDTH-60,HEIGHT*.74,Math.PI+.2,8),9);
   // 吹きだまりの雪（縁に厚く、中は点々と）
   for(let i=0;i<46;i++){const s=Math.floor(rnd()*4),x=s<2?(s?WIDTH-rnd()*40:rnd()*40):rnd()*WIDTH,y=s>=2?(s===3?HEIGHT-rnd()*40:rnd()*40):rnd()*HEIGHT;bgMist(g,x,y,26+rnd()*40,'#ffffff',.55);}
   for(let i=0;i<14;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,20+rnd()*50,'#ffffff',.45);
   for(let i=0;i<110;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT,r=.8+rnd()*1.6;g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
   const q=bgRandom(1208);for(let i=0;i<40;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.8+q()*1.3,'#ffffff',.45+q()*.4); // 舞い降りた粉雪
   for(let i=0;i<10;i++){const x=q()*WIDTH,y=q()*HEIGHT,l=2.5+q()*3;bgMist(g,x,y,l*2.5,'#ffffff',.5);g.globalAlpha=.8;g.strokeStyle='#ffffff';g.lineWidth=.8;g.beginPath();g.moveTo(x-l,y);g.lineTo(x+l,y);g.moveTo(x,y-l);g.lineTo(x,y+l);g.stroke();g.globalAlpha=1;} // 氷のきらめき
   bgVignette(g,'rgba(40,90,140,.35)',.5);
  }
 },
 // 森林：苔と草の地面、くねる土の小道、石と切り株、四方を囲む木々の樹冠（上から見た形）。木漏れ日（glow 層）と落ち葉
 forest:{
  base(g,rnd){
   g.fillStyle='#355d27';g.fillRect(0,0,WIDTH,HEIGHT);
   const greens=['#2e5322','#3f6d2c','#4b7d33','#5a8a3a','#2a4a20'];for(let i=0;i<140;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,20+rnd()*60,greens[Math.floor(rnd()*greens.length)],.45);
   // 土の小道
   g.lineCap='round';g.lineJoin='round';const road=()=>{g.beginPath();g.moveTo(WIDTH*.42,-20);g.bezierCurveTo(WIDTH*.15,HEIGHT*.3,WIDTH*.85,HEIGHT*.55,WIDTH*.55,HEIGHT+20);};
   road();g.strokeStyle='rgba(70,52,28,.55)';g.lineWidth=74;g.stroke();road();g.strokeStyle='#8a6b42';g.lineWidth=58;g.stroke();road();g.strokeStyle='rgba(168,136,92,.55)';g.lineWidth=26;g.stroke();
   for(let i=0;i<600;i++){g.fillStyle=rnd()<.5?'rgba(40,30,15,.35)':'rgba(200,170,120,.3)';g.fillRect(rnd()*WIDTH,rnd()*HEIGHT,1.4,1.4);}
   // 草むら・花・落ち葉
   for(let i=0;i<260;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;g.strokeStyle=rnd()<.5?'#6fa046':'#86b955';g.lineWidth=1.2;g.beginPath();for(let k=0;k<3;k++){g.moveTo(x+k*2-2,y);g.lineTo(x+k*3-3+(rnd()-.5)*3,y-5-rnd()*5);}g.stroke();}
   const flowers=['#fff4f8','#ffe36a','#d9a8ff','#ffffff'];for(let i=0;i<50;i++){g.fillStyle=flowers[Math.floor(rnd()*4)];g.beginPath();g.arc(rnd()*WIDTH,rnd()*HEIGHT,1.6+rnd(),0,TAU);g.fill();}
   for(let i=0;i<90;i++){g.save();g.translate(rnd()*WIDTH,rnd()*HEIGHT);g.rotate(rnd()*TAU);g.fillStyle=['#9a6a2a','#b8862f','#6d5320'][Math.floor(rnd()*3)];g.globalAlpha=.8;g.beginPath();g.ellipse(0,0,4,2,0,0,TAU);g.fill();g.restore();}
   for(let i=0;i<9;i++)stoneChunk(g,rnd,60+rnd()*(WIDTH-120),60+rnd()*(HEIGHT-120),6+rnd()*10,'#8f9688');
   const stump=(x,y,r)=>{g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.arc(x+4,y+5,r,0,TAU);g.fill();g.fillStyle='#6b4a28';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='#c79a62';g.beginPath();g.arc(x,y,r*.8,0,TAU);g.fill();
    g.strokeStyle='rgba(110,74,38,.7)';g.lineWidth=1;for(let k=1;k<4;k++){g.beginPath();g.arc(x,y,r*.8*k/4,0,TAU);g.stroke();}};
   stump(WIDTH*.78,HEIGHT*.22,16);stump(WIDTH*.2,HEIGHT*.7,13);
   const q=bgRandom(1209);for(let i=0;i<18;i++)bgFallen(g,50+q()*(WIDTH-100),50+q()*(HEIGHT-100),4+q()*1.4,q()*TAU,i%3?'#7cb342':'#c9a33a'); // 落ちたばかりの葉
   // 樹冠（縁を囲む）
   const crown=(x,y,r)=>{g.fillStyle='rgba(0,20,0,.35)';g.beginPath();g.arc(x+8,y+10,r,0,TAU);g.fill();
    for(let k=0;k<7;k++){const a=k*TAU/7+rnd(),d=r*.45;const cg=g.createRadialGradient(x+Math.cos(a)*d-r*.15,y+Math.sin(a)*d-r*.2,2,x+Math.cos(a)*d,y+Math.sin(a)*d,r*.6);cg.addColorStop(0,'#5f9a3c');cg.addColorStop(1,'#1f4418');g.fillStyle=cg;g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*.6,0,TAU);g.fill();}
    const cg=g.createRadialGradient(x-r*.2,y-r*.25,2,x,y,r*.6);cg.addColorStop(0,'#6fae45');cg.addColorStop(1,'#25501c');g.fillStyle=cg;g.beginPath();g.arc(x,y,r*.6,0,TAU);g.fill();};
   for(let x=0;x<=WIDTH;x+=60+rnd()*30){crown(x,-6+rnd()*14,40+rnd()*18);crown(x+20,HEIGHT+6-rnd()*14,40+rnd()*18);}
   for(let y=60;y<=HEIGHT-60;y+=60+rnd()*30){crown(-8+rnd()*12,y,38+rnd()*18);crown(WIDTH+8-rnd()*12,y+20,38+rnd()*18);}
   bgGlowLayer(g,'forest',.65); // 木漏れ日
   bgVignette(g,'rgba(8,24,6,.55)',.45);
  },
  glow(g,rnd){for(let i=0;i<22;i++)bgMist(g,60+rnd()*(WIDTH-120),60+rnd()*(HEIGHT-120),24+rnd()*50,'#fff6b0',.35);}
 },
 // 雲の上（真上から見下ろす）：はるか下に霞む青い大気と薄い下層雲、その上に影を落とすもこもこの雲の群れ、
 //   全体にかかる青白いオゾン層のような光のベール。高い所に薄雲がかかる
 sky:{
  base(g,rnd){
   const gr=g.createRadialGradient(WIDTH*.45,HEIGHT*.45,40,WIDTH/2,HEIGHT/2,520);gr.addColorStop(0,'#5aa6ec');gr.addColorStop(.6,'#3f86d8');gr.addColorStop(1,'#2a63b8');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<26;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*80,'#d8ecff',.14); // はるか下の薄い下層雲
   for(let i=0;i<10;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,60+rnd()*90,'#1f4f9c',.18);  // 下層の影
   // 雲の群れ（真上から）：影→本体の順
   const clusters=[];for(let i=0;i<6;i++)clusters.push([rnd()*WIDTH,rnd()*HEIGHT,.7+rnd()*.7]);
   for(const [x,y,s] of [[-10,60,1.3],[WIDTH+10,HEIGHT-90,1.4],[WIDTH*.15,HEIGHT+10,1.1],[WIDTH*.85,-10,1.1]])clusters.push([x,y,s]);
   for(const [x,y,s] of clusters)skyCloudTop(g,rnd,x,y,s);
   bgMist(g,WIDTH*.18,HEIGHT*.12,260,'#fff8e0',.25); // 日の照り返し
   // 高い所の薄雲（輪郭をぼかした一つながりの形）
   const q=bgRandom(1210);bgSoft(g,9,()=>{for(const [x,y,k] of [[WIDTH*.42,HEIGHT*.6,.8],[WIDTH*.16,HEIGHT*.8,.95],[WIDTH*.72,HEIGHT*.44,.7],[WIDTH*.66,HEIGHT*.9,.85]]){g.save();g.translate(x,y);g.rotate(-.35+q()*.2);g.scale(1.9*k,.6*k);g.fillStyle='rgba(255,255,255,.2)';g.beginPath();for(const [dx,dy,r] of SKY_CLOUD_PARTS){g.moveTo(dx+r,dy);g.arc(dx,dy,r,0,TAU);}g.fill();g.restore();}});
   g.fillStyle='rgba(166,236,255,.06)';g.fillRect(0,0,WIDTH,HEIGHT);
   // オゾン層のような青白いベール
   for(let i=0;i<6;i++){g.save();g.translate(WIDTH/2,HEIGHT/2);g.rotate(-.5+rnd()*.3);const v=g.createLinearGradient(0,-60,0,60);v.addColorStop(0,'rgba(150,230,255,0)');v.addColorStop(.5,'rgba(150,230,255,.16)');v.addColorStop(1,'rgba(150,230,255,0)');
    g.fillStyle=v;g.translate(0,(rnd()-.5)*HEIGHT);g.fillRect(-WIDTH,-60,WIDTH*2,120);g.restore();}
   bgVignette(g,'rgba(10,40,110,.45)',.45);
  }
 },
 // 禁忌の獄（12/22 作り直し。モンストの禁忌の獄の画面を参考に）：光の届かない岩窟の底。くすんだ苔に縁どられた黒紫の岩床に、
 //   埋もれた木の板と小さな赤い草、黒く沈むくぼみ。壁は節くれだった岩と根が絡み、金色の細い枝と白い花がかすかに光る。封印の陣・鎖・御札・鬼火はなくした
 kinki:{
  base(g,rnd){
   const damp=(x,y)=>.5+.5*Math.sin(x*.016+y*.007)*Math.sin(y*.014-x*.005+.8);
   bgCells(g,rnd,54,13,(e,v,x,y)=>{const s=damp(x,y),m=Math.exp(-Math.abs(e-3.4)*.42)*Math.max(0,s*1.25-.3),c=e<1.6?.5:.82+Math.min(1,e/12)*.22,b=v*11;return [(37+b)*c+m*46,(33+b*.9)*c+m*42,(50+b*1.15)*c+m*14,1];}); // 岩の継ぎ目に沿うくすんだ苔
   bgCells(g,rnd,17,5,(e,v,x,y)=>[v<.5?8:94,v<.5?6:86,v<.5?16:108,e<1.2?.2:.05+.05*v]);
   for(let i=0;i<34;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*80,['#4c4358','#100c18','#4a4630'][i%3],.16);
   for(let i=0;i<360;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;if(damp(x,y)<.5)continue;bgBlob(g,x,y,3+rnd()*9,'#77704a',.12+rnd()*.12);} // 苔のかたまり
   // 黒く沈むくぼみ：縁だけがわずかに明るい
   for(const [cx,cy,r] of [[318,318,84],[150,520,50],[470,560,44],[452,168,38]]){const p=[];for(let k=0;k<30;k++){const a=k*TAU/30,q=r*(.8+rnd()*.3+Math.sin(a*3+r)*.1);p.push([cx+Math.cos(a)*q*1.18,cy+Math.sin(a)*q*.8]);}
    g.save();bgPoly(g,p);g.clip();g.fillStyle='rgba(10,8,17,.78)';g.fillRect(0,0,WIDTH,HEIGHT);for(let i=0;i<r*.6;i++){const x=cx+(rnd()-.5)*r*2.2,y=cy+(rnd()-.5)*r*1.5,q=4+rnd()*11;g.fillStyle='rgba(66,58,82,'+(.12+rnd()*.2)+')';g.beginPath();g.ellipse(x,y,q,q*.68,rnd()*3,0,TAU);g.fill();g.strokeStyle='rgba(2,2,6,.5)';g.lineWidth=1;g.stroke();}bgSoft(g,6,()=>{g.strokeStyle='rgba(2,1,6,.85)';g.lineWidth=15;bgPoly(g,p);g.stroke();});g.restore();g.strokeStyle='rgba(140,130,150,.2)';g.lineWidth=1.3;bgPoly(g,p);g.stroke();}
   // 埋もれた古い木の板
   for(const [x,y,l,w,a] of [[226,196,96,36,-.78],[190,262,88,40,.42],[468,256,66,30,-.3],[420,452,74,28,.6],[258,602,86,30,-.2],[128,404,50,22,1.1]]){const p=[[-l/2,-w/2+3],[-l*.3,-w/2],[l*.42,-w/2+1],[l/2-4,-w*.18],[l/2,w*.12],[l*.44,w/2],[-l*.2,w/2-2],[-l/2+5,w/2]];g.save();g.translate(x,y);g.rotate(a);bgSoft(g,4,()=>{g.save();g.translate(3,6);g.fillStyle='rgba(2,1,6,.65)';bgPoly(g,p);g.fill();g.restore();});bgPoly(g,p);const s=g.createLinearGradient(0,-w/2,0,w/2);s.addColorStop(0,'#5a5058');s.addColorStop(1,'#322b36');g.fillStyle=s;g.fill();g.save();g.clip();for(let k=0;k<13;k++){const yy=-w/2+rnd()*w;g.strokeStyle=rnd()<.6?'rgba(12,8,16,.5)':'rgba(190,176,170,.14)';g.lineWidth=.7+rnd();g.beginPath();g.moveTo(-l/2,yy);g.bezierCurveTo(-l*.2,yy+rnd()*5-2.5,l*.2,yy+rnd()*5-2.5,l/2,yy);g.stroke();}for(let k=0;k<4;k++)bgBlob(g,(rnd()-.5)*l,(rnd()-.5)*w,6+rnd()*12,k%2?'#6d6744':'#0c0912',.4);g.restore();g.strokeStyle='rgba(178,164,170,.28)';g.lineWidth=1;bgPoly(g,p);g.stroke();g.restore();}
   // 小石（ところどころ砂色）・ひび・小さな草（赤い芽）
   for(let i=0;i<60;i++)stoneChunk(g,rnd,50+rnd()*(WIDTH-100),50+rnd()*(HEIGHT-100),1.6+rnd()**3*8,rnd()<.2?'#8d7c62':rnd()<.5?'#4b4357':'#393245');
   g.strokeStyle='rgba(4,2,8,.6)';g.lineWidth=1.2;for(let i=0;i<20;i++){let x=rnd()*WIDTH,y=rnd()*HEIGHT,a=rnd()*TAU;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){a+=(rnd()-.5)*1.2;x+=Math.cos(a)*(6+rnd()*12);y+=Math.sin(a)*(6+rnd()*12);g.lineTo(x,y);}g.stroke();}
   const sprig=(x,y,s,red)=>{g.lineCap='round';for(let k=0;k<4;k++){const a=-Math.PI/2+(k-1.5)*.5+(rnd()-.5)*.3,l=s*(.7+rnd()*.6),x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;g.strokeStyle=red?'#5b3a3c':'#8a7a58';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.4,y-l*.5,x1,y1);g.stroke();g.fillStyle=red?(rnd()<.5?'#a4473f':'#7c3436'):'#b09a6a';g.beginPath();g.ellipse(x1,y1,s*.2,s*.12,a,0,TAU);g.fill();}};
   for(const [cx,cy] of [[98,176],[146,156],[430,610],[486,636],[100,596],[520,420],[372,128],[210,470]])for(let k=0;k<4;k++)sprig(cx+(rnd()-.5)*40,cy+(rnd()-.5)*34,6+rnd()*5,rnd()<.8);
   for(const [x,y] of [[158,640],[516,300],[396,516]])sprig(x,y,14,false);
   // 壁：節くれだった岩が重なり、根が絡む。縁に金色の淡い光
   const lily=(x,y,s,a0)=>{g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,s*4,'#ffdf9a',.26);g.restore();g.save();g.translate(x,y);g.rotate(a0);for(let k=0;k<6;k++){g.save();g.rotate(k*TAU/6);const l=g.createLinearGradient(0,0,s*1.5,0);l.addColorStop(0,'#f0c268');l.addColorStop(.35,'#fff4dc');l.addColorStop(1,'#d9c4b4');g.fillStyle=l;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.7,-s*.58,s*1.5,0);g.quadraticCurveTo(s*.7,s*.58,0,0);g.fill();g.strokeStyle='rgba(80,50,50,.45)';g.lineWidth=.5;g.stroke();g.restore();}g.fillStyle='#e8a83c';g.beginPath();g.arc(0,0,s*.26,0,TAU);g.fill();g.restore();};
   bgSides(g,(len,side)=>{const D=side===0?42:side===1?50:46;bgSoft(g,10,()=>{g.fillStyle='rgba(3,1,8,.8)';g.fillRect(-10,-10,len+20,D+8);});const s=g.createLinearGradient(0,0,0,D);s.addColorStop(0,'#0a0710');s.addColorStop(1,'#2a2030');g.fillStyle=s;g.fillRect(0,0,len,D-12);
    // 岩：大きいものを奥から順に。丸い節・割れた面・下側の影
    const R=[];for(let x=-6;x<len+10;x+=13+rnd()*10)for(let k=0;k<3;k++)R.push([x+rnd()*12,D-10-k*14+rnd()*8,10+rnd()*11,k]);R.sort((a,b)=>b[1]-a[1]);
    for(const [x,y,r] of R){const n=9,p=[];for(let k=0;k<n;k++){const a=k*TAU/n+rnd()*.3,q=r*(.76+rnd()*.34);p.push([x+Math.cos(a)*q*.86,y+Math.sin(a)*q]);}const c=g.createRadialGradient(x-r*.2,y+r*.5,r*.1,x,y,r*1.2);c.addColorStop(0,'#6c5b62');c.addColorStop(.35,'#453a4a');c.addColorStop(1,'#150f1c');g.fillStyle='rgba(4,2,8,.6)';bgPoly(g,p.map(([a,b])=>[a+1,b+4]));g.fill();bgPoly(g,p);g.fillStyle=c;g.fill();g.strokeStyle='rgba(8,4,12,.75)';g.lineWidth=1.3;g.stroke();
     g.strokeStyle='rgba(214,176,112,'+(.08+rnd()*.24)+')';g.lineWidth=1;g.beginPath();g.arc(x,y,r*.74,.5+rnd()*.4,1.7+rnd()*.9);g.stroke();g.strokeStyle='rgba(6,3,10,.5)';g.beginPath();g.moveTo(x-r*.5,y-r*.2);g.quadraticCurveTo(x,y+r*(rnd()-.3)*.6,x+r*.5,y+r*.1);g.stroke();}
    // 根：岩をまたいで這う
    g.lineCap='round';for(let i=0;i<len/52;i++){let x=rnd()*len,y=4+rnd()*8;const p=[[x,y]];let a=(rnd()<.5?.35:Math.PI-.35);for(let k=0;k<9;k++){a+=(rnd()-.5)*.9;x+=Math.cos(a)*9;y=Math.min(D+3,y+Math.abs(Math.sin(a))*5.4);p.push([x,y]);}for(const [w,c,o] of [[6,'rgba(4,2,8,.75)',1.6],[4,'#34272e',0],[1.3,'rgba(196,158,110,.44)',1]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([a1,b1],k)=>k?g.lineTo(a1,b1+o):g.moveTo(a1,b1+o));g.stroke();}}
    // 金色の細い枝：渦を巻き、先に小さな花
    for(let x=24+rnd()*20;x<len-10;x+=58+rnd()*46){const y=D-14+rnd()*8,k=rnd()<.5?-1:1,r=6+rnd()*5;g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y+4,26,'#d89a3a',.17);g.restore();g.strokeStyle='#d8ac5c';g.lineWidth=1.3;g.beginPath();g.moveTo(x-k*16,y-14);g.quadraticCurveTo(x-k*4,y-2,x,y);for(let t=0;t<4.6;t+=.3)g.lineTo(x+k*Math.sin(t)*r*(1-t/6),y+(1-Math.cos(t))*r*(1-t/7));g.stroke();g.lineWidth=1;g.beginPath();g.moveTo(x-k*6,y-5);g.lineTo(x-k*12,y+9);g.lineTo(x-k*17,y+13);g.moveTo(x-k*12,y+9);g.lineTo(x-k*8,y+16);g.stroke();for(const [a,b] of [[x-k*17,y+13],[x-k*8,y+16]]){g.fillStyle='#ffe6a6';for(let q=0;q<5;q++){g.beginPath();g.arc(a+Math.cos(q*TAU/5)*2,b+Math.sin(q*TAU/5)*2,1.5,0,TAU);g.fill();}}}
    const e=g.createLinearGradient(0,D,0,D+22);e.addColorStop(0,'rgba(4,2,8,.4)');e.addColorStop(1,'rgba(4,2,8,0)');g.fillStyle=e;g.fillRect(0,D,len,22);},[2,3,0,1]);
   for(const [x,y,s] of [[28,238,7],[WIDTH-28,238,6.4],[27,508,7],[WIDTH-29,506,7.4],[40,524,4.4],[WIDTH-42,254,4.4],[118,HEIGHT-34,5.4],[500,HEIGHT-33,6],[250,24,5],[388,25,5.6],[90,26,4.6],[538,28,4.6]])lily(x,y,s,rnd()*TAU);
   // 手前の岩に生える淡い黄の結晶
   for(const cx of [66,196,286,366,436,566])for(let k=0;k<5;k++){const x=cx+(k-2)*6+(rnd()-.5)*4,h=8+rnd()*13,a=(k-2)*.2;g.save();g.translate(x,HEIGHT-24);g.rotate(a);const s=g.createLinearGradient(0,0,0,-h);s.addColorStop(0,'#7a5c34');s.addColorStop(1,'#ffeeb4');g.fillStyle=s;bgPoly(g,[[-2.6,0],[-2.2,-h*.7],[0,-h],[2.2,-h*.7],[2.6,0]]);g.fill();g.restore();if(k===2){g.save();g.globalCompositeOperation='lighter';bgMist(g,x,HEIGHT-34,30,'#f0c060',.2);g.restore();}}
   const q=bgRandom(1211);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<30;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.6+q()*.8,i%3?'#ffd88a':'#b49aff',.22+q()*.4);bgMist(g,WIDTH/2,HEIGHT*.44,290,'#5a4a86',.14);g.restore();
   bgGrain(g,rnd,9);bgVignette(g,'rgba(4,1,10,.5)',.46);
  }
 },
 // 和風（木造）：飴色の板張りの床（木目・節・釘）、四方の太い木の縁と柱、行灯のあかり。床に散った桜の花びら
 wafu:{
  base(g,rnd){
   const P=46;for(let x=-8,i=0;x<WIDTH;x+=P,i++){let y=-rnd()*200;while(y<HEIGHT){const len=180+rnd()*220,v=rnd()*22;
     const pg=g.createLinearGradient(x,0,x+P,0);pg.addColorStop(0,'rgb('+Math.floor(170+v)+','+Math.floor(120+v*.8)+','+Math.floor(70+v*.5)+')');pg.addColorStop(1,'rgb('+Math.floor(150+v)+','+Math.floor(104+v*.8)+','+Math.floor(60+v*.5)+')');g.fillStyle=pg;g.fillRect(x,y,P,len);
     g.strokeStyle='rgba(110,70,35,.35)';g.lineWidth=1;for(let k=0;k<5;k++){const gx=x+6+k*8+rnd()*4;g.beginPath();g.moveTo(gx,y);for(let yy=y;yy<y+len;yy+=12)g.lineTo(gx+Math.sin((yy+k*30+i*50)*.035)*2.5,yy);g.stroke();} // 木目
     if(rnd()<.35){const kx=x+10+rnd()*(P-20),ky=y+20+rnd()*(len-40);g.fillStyle='rgba(95,58,25,.55)';g.beginPath();g.ellipse(kx,ky,4,6,0,0,TAU);g.fill();g.strokeStyle='rgba(95,58,25,.35)';g.beginPath();g.ellipse(kx,ky,7,11,0,0,TAU);g.stroke();} // 節
     g.fillStyle='rgba(60,36,16,.7)';g.fillRect(x,y,P,1.6);g.fillRect(x+P-1.5,y,1.5,len); // 継ぎ目
     g.fillStyle='#4a3a2c';for(const nx of [x+8,x+P-9]){g.beginPath();g.arc(nx,y+7,1.6,0,TAU);g.fill();}
     y+=len;}}
   g.fillStyle='rgba(255,236,200,.12)';g.fillRect(0,0,WIDTH,HEIGHT); // 磨かれた艶
   bgMist(g,WIDTH/2,HEIGHT/2,300,'#ffe2b0',.22);
   const q=bgRandom(1212);for(let i=0;i<20;i++)bgFallen(g,34+q()*(WIDTH-68),34+q()*(HEIGHT-68),3.6+q()*1.2,q()*TAU,i%3?'#ffc4d6':'#ffe0ea',.55); // 床に散った桜の花びら
   // 四方の縁（太い木枠）と柱
   const beam=(x,y,w,h,vertical)=>{const bg=vertical?g.createLinearGradient(x,0,x+w,0):g.createLinearGradient(0,y,0,y+h);bg.addColorStop(0,'#3e2614');bg.addColorStop(.5,'#6b4424');bg.addColorStop(1,'#2e1c0e');g.fillStyle=bg;g.fillRect(x,y,w,h);};
   beam(0,0,WIDTH,22,false);beam(0,HEIGHT-22,WIDTH,22,false);beam(0,0,22,HEIGHT,true);beam(WIDTH-22,0,22,HEIGHT,true);
   const post=(x,y)=>{g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-14,y-12,32,32);const pg=g.createLinearGradient(x-16,0,x+16,0);pg.addColorStop(0,'#4a2e18');pg.addColorStop(.5,'#8a5a30');pg.addColorStop(1,'#3a2412');g.fillStyle=pg;g.fillRect(x-16,y-16,32,32);
    g.strokeStyle='#24160a';g.lineWidth=1.5;g.strokeRect(x-16,y-16,32,32);g.strokeStyle='rgba(255,220,170,.25)';g.strokeRect(x-12,y-12,24,24);};
   for(const [x,y] of [[18,18],[WIDTH-18,18],[18,HEIGHT-18],[WIDTH-18,HEIGHT-18],[18,HEIGHT/2],[WIDTH-18,HEIGHT/2],[WIDTH/2,18],[WIDTH/2,HEIGHT-18]])post(x,y);
   // 行灯（四隅寄り）
   for(const [x,y] of STAGE_BG_WAFU_LAMPS){bgMist(g,x,y,120,'#ffcf7a',.35);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-11,y-9,24,24);g.fillStyle='#3a2412';g.fillRect(x-14,y-14,28,28);g.fillStyle='#fff0c8';g.fillRect(x-11,y-11,22,22);
    g.strokeStyle='#5a3a1e';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y-11);g.lineTo(x,y+11);g.moveTo(x-11,y);g.lineTo(x+11,y);g.stroke();}
   for(const [x,y] of STAGE_BG_WAFU_LAMPS)bgMist(g,x,y,90,'#ffc86e',.16);
   bgVignette(g,'rgba(40,20,6,.5)',.5);
  }
 },
 // 古い教会（モンストのフィロソフィアのステージを参考に作り込み・12/21）：大理石の床（石目・磨きの艶・目地の陰）、中央の花窓のような象嵌、
 //   壁はフィールドの壁の位置の古い石積みと柱（境目は床へぼかす。12/21 書き直し）。画面の外の高窓から光が差し、上の壁と柱は床へ斜めに柔らかい影を落とし、ステンドグラスの色つきの光が床に映る。
 //   崩れた柱の胴・瓦礫、左右と上から垂れる蔦と白い花。光の筋に塵が浮かび、床に花びらが散る
 church:{
  base(g,rnd){
   const top=BG_WALL,T=62,ox=(WIDTH-Math.ceil(WIDTH/T)*T)/2,oy=(HEIGHT-Math.ceil(HEIGHT/T)*T)/2;
   g.fillStyle='#bfb39b';g.fillRect(0,0,WIDTH,HEIGHT);
   for(let j=0,y=oy;y<HEIGHT;y+=T,j++)for(let i=0,x=ox;x<WIDTH;x+=T,i++){const v=rnd()*18-9,b=[224+v,214+v,196+v];
    const tg=g.createLinearGradient(x,y,x+T,y+T);tg.addColorStop(0,bgRgb(b[0]+10,b[1]+10,b[2]+8));tg.addColorStop(1,bgRgb(b[0]-12,b[1]-12,b[2]-14));g.fillStyle=tg;g.fillRect(x+1.5,y+1.5,T-3,T-3);
    g.save();g.beginPath();g.rect(x+1.5,y+1.5,T-3,T-3);g.clip();
    for(let k=0;k<2;k++){g.strokeStyle='rgba(150,128,96,'+(.12+rnd()*.14)+')';g.lineWidth=.6+rnd()*.8;g.beginPath();g.moveTo(x-5,y+rnd()*T);g.bezierCurveTo(x+T*.3,y+rnd()*T,x+T*.7,y+rnd()*T,x+T+5,y+rnd()*T);g.stroke();} // 石目
    g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.moveTo(x,y);g.lineTo(x+T*.55,y);g.lineTo(x,y+T*.55);g.closePath();g.fill(); // 艶
    if((i+j)%2===0){const cx=x+T/2,cy=y+T/2;bgPoly(g,[[cx,cy-15],[cx+11,cy],[cx,cy+15],[cx-11,cy]]);g.fillStyle='rgba(120,98,66,.28)';g.fill();g.strokeStyle='rgba(176,140,80,.7)';g.lineWidth=1;g.stroke();
     bgPoly(g,[[cx,cy-6],[cx+4.5,cy],[cx,cy+6],[cx-4.5,cy]]);g.fillStyle='rgba(236,226,206,.9)';g.fill();}
    g.restore();}
   g.strokeStyle='rgba(96,80,58,.5)';g.lineWidth=2.2;for(let x=ox;x<=WIDTH;x+=T){g.beginPath();g.moveTo(x,0);g.lineTo(x,HEIGHT);g.stroke();}for(let y=oy;y<HEIGHT;y+=T){g.beginPath();g.moveTo(0,y);g.lineTo(WIDTH,y);g.stroke();}
   // 中央の花窓のような象嵌
   const cx=WIDTH/2,cy=HEIGHT/2;
   g.save();g.beginPath();g.arc(cx,cy,252,0,TAU);g.arc(cx,cy,222,0,TAU,true);g.clip('evenodd');for(let k=0;k<32;k++){const a=k*TAU/32;g.fillStyle=k%2?'#cbbd9f':'#e6dcc6';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,260,a,a+TAU/32);g.closePath();g.fill();}g.restore();
   for(const [r,w,c] of [[253,2.5,'#a8834a'],[221,2.5,'#a8834a'],[248,1,'rgba(255,240,200,.7)'],[180,1.5,'#a8834a'],[60,2,'#a8834a']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();}
   for(let k=0;k<12;k++){const a=k*TAU/12,a2=a+TAU/24;
    const petal=(ang,r0,r1,w,fill)=>{g.save();g.translate(cx,cy);g.rotate(ang);g.beginPath();g.moveTo(r0,0);g.quadraticCurveTo((r0+r1)/2,-w,r1,0);g.quadraticCurveTo((r0+r1)/2,w,r0,0);g.fillStyle=fill;g.fill();g.strokeStyle='rgba(150,116,66,.8)';g.lineWidth=1.2;g.stroke();g.restore();};
    petal(a,58,178,30,'rgba(240,232,214,.95)');petal(a2,70,150,16,'rgba(184,166,130,.9)');
    g.fillStyle='#b8955a';g.beginPath();g.arc(cx+Math.cos(a)*200,cy+Math.sin(a)*200,6,0,TAU);g.fill();g.fillStyle='#efe1bd';g.beginPath();g.arc(cx+Math.cos(a)*200-1.5,cy+Math.sin(a)*200-1.5,2.2,0,TAU);g.fill();}
   const med=g.createRadialGradient(cx-12,cy-12,4,cx,cy,58);med.addColorStop(0,'#f2e8d2');med.addColorStop(1,'#c4b08a');g.fillStyle=med;g.beginPath();g.arc(cx,cy,58,0,TAU);g.fill();
   g.beginPath();for(let k=0;k<16;k++){const a=k*TAU/16-Math.PI/2,r=k%2?18:46;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.closePath();g.fillStyle='rgba(176,138,72,.55)';g.fill();g.strokeStyle='#8f6c34';g.lineWidth=1.2;g.stroke();
   // 経年：しみ・欠け・ひび
   for(let i=0;i<14;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*70,'#7a6648',.14);
   for(let i=0;i<20;i++){let x=rnd()*WIDTH,y=rnd()*HEIGHT;const pts=[[x,y]];for(let k=0;k<6;k++){x+=(rnd()-.5)*36;y+=(rnd()-.5)*28;pts.push([x,y]);}
    g.strokeStyle='rgba(80,64,44,.55)';g.lineWidth=1.1;g.beginPath();pts.forEach(([a,b],k)=>k?g.lineTo(a,b):g.moveTo(a,b));g.stroke();g.strokeStyle='rgba(255,250,236,.4)';g.lineWidth=.8;g.beginPath();pts.forEach(([a,b],k)=>k?g.lineTo(a+.9,b+.9):g.moveTo(a+.9,b+.9));g.stroke();}
   const q=bgRandom(1213);for(let i=0;i<14;i++)bgFallen(g,45+q()*(WIDTH-90),45+q()*(HEIGHT-90),3.4+q()*1.2,q()*TAU,i%2?'#f8f9ff':'#e4eaff'); // 床に散った白い花びら
   // 崩れた柱の胴（横倒し）と瓦礫
   const drum=(x,y,len,r,ang)=>{g.save();g.translate(x,y);g.rotate(ang);bgSoft(g,4,()=>{g.fillStyle='rgba(50,40,26,.4)';g.fillRect(-len/2+6,-r+8,len,r*2);});
    const dg=g.createLinearGradient(0,-r,0,r);dg.addColorStop(0,'#f3ecdc');dg.addColorStop(.45,'#d8cdb6');dg.addColorStop(1,'#9c8f74');g.fillStyle=dg;g.fillRect(-len/2,-r,len,r*2);
    g.strokeStyle='rgba(120,104,80,.5)';g.lineWidth=1;for(let k=-r+5;k<r;k+=6){g.beginPath();g.moveTo(-len/2,k);g.lineTo(len/2,k);g.stroke();}
    g.fillStyle='#e9e0cc';g.beginPath();g.ellipse(len/2,0,6,r,0,0,TAU);g.fill();g.strokeStyle='#8a7c60';g.stroke();g.restore();};
   drum(WIDTH*.14,HEIGHT*.86,92,17,-.35);drum(WIDTH*.86,HEIGHT*.18,70,14,1.9);
   for(let i=0;i<34;i++){const e=rnd()<.65;stoneChunk(g,rnd,e?(rnd()<.5?40+rnd()*70:WIDTH-40-rnd()*70):rnd()*WIDTH,top+16+rnd()*(HEIGHT-top*2-32),3+rnd()**2*13,'#ddd3bf');}
   // 上の高窓（画面の外）から差す光：上の壁と柱が床へ斜めに落とす柔らかい影、ステンドグラスの色の光、光の筋
   const wins=[100,240,WIDTH-240,WIDTH-100],glass=['#3a5aa8','#a83a4a','#c8a03a','#3a8a6a','#6a4aa8'],cols=[30,170,WIDTH/2,WIDTH-170,WIDTH-30];
   bgSoft(g,9,()=>{g.fillStyle='rgba(54,42,26,.3)';bgPoly(g,[[0,0],[WIDTH,0],[WIDTH,top+44],[0,top+62]]);g.fill();
    g.fillStyle='rgba(54,42,26,.2)';for(const x of cols)bgPoly(g,[[x-14,top],[x+14,top],[x+14+190,top+400],[x-14+190,top+400]]),g.fill();});
   bgSoft(g,10,()=>{g.globalCompositeOperation='lighter';for(const x of wins){for(let k=0;k<5;k++){g.fillStyle=glass[k];g.globalAlpha=.1;const ox2=x-24+k*12;bgPoly(g,[[ox2+40,top+40],[ox2+52,top+40],[ox2+52+130,top+290],[ox2+40+130,top+290]]);g.fill();}}g.globalAlpha=1;});
   bgSoft(g,14,()=>{for(const x of wins){const rg=g.createLinearGradient(x,top,x+200,top+420);rg.addColorStop(0,'rgba(255,246,214,.32)');rg.addColorStop(1,'rgba(255,246,214,0)');g.fillStyle=rg;bgPoly(g,[[x-24,0],[x+24,0],[x+24+220,top+430],[x-24+220,top+430]]);g.fill();}});
   g.save();g.globalCompositeOperation='lighter';for(let i=0;i<44;i++){const p=q();bgMote(g,wins[i%4]+p*215+(q()-.5)*40,BG_WALL+p*420,.6+q()*.7,'#fff0c8',(.2+q()*.4)*Math.sin(p*Math.PI));}g.restore(); // 光の筋に浮かぶ塵
   // 壁（フィールドの壁の位置＝外周28px。境目の線は描かず床へぼかす）：古い石積みと柱頭の飾り
   bgWallBand(g,(W)=>{const wg=g.createLinearGradient(0,0,0,HEIGHT);wg.addColorStop(0,'#a89c84');wg.addColorStop(1,'#b8ad96');g.fillStyle=wg;g.fillRect(0,0,WIDTH,HEIGHT);
    g.strokeStyle='rgba(110,96,72,.32)';g.lineWidth=1;for(let y=0;y<HEIGHT;y+=14)for(let x=((y/14|0)%2)*21-21;x<WIDTH;x+=42){if(y>W&&y<HEIGHT-W-14&&x>W&&x<WIDTH-W-42)continue;const v=rnd()*16-8;g.fillStyle=bgRgb(190+v,180+v,160+v,.55);g.fillRect(x+1,y+1,40,12);g.strokeRect(x+.5,y+.5,41,13);}
    for(const x of cols){const pg=g.createLinearGradient(x-14,0,x+14,0);pg.addColorStop(0,'#8f8470');pg.addColorStop(.35,'#f1eadb');pg.addColorStop(.7,'#c9bea8');pg.addColorStop(1,'#7e735e');g.fillStyle=pg;g.fillRect(x-14,0,28,W);const cg=g.createLinearGradient(0,W-10,0,W);cg.addColorStop(0,'#efe6d4');cg.addColorStop(1,'#9c907a');g.fillStyle=cg;g.fillRect(x-19,W-10,38,10);
     g.fillStyle=pg;g.fillRect(x-14,HEIGHT-W,28,W);}
    for(const side of [0,1])for(const y of [HEIGHT*.25,HEIGHT*.5,HEIGHT*.75]){const x=side?WIDTH-W:0,pg=g.createLinearGradient(0,y-14,0,y+14);pg.addColorStop(0,'#8f8470');pg.addColorStop(.4,'#f1eadb');pg.addColorStop(1,'#7e735e');g.fillStyle=pg;g.fillRect(x,y-14,W,28);}
   },{soft:8});
   // 蔦と白い花（左右と上から垂れる）
   const leaf=(x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);const lg=g.createLinearGradient(-s,0,s,0);lg.addColorStop(0,'#2c4a26');lg.addColorStop(1,'#6c9a4e');g.fillStyle=lg;g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.7,s,0);g.quadraticCurveTo(0,s*.7,-s,0);g.fill();g.strokeStyle='rgba(20,40,16,.5)';g.lineWidth=.6;g.beginPath();g.moveTo(-s,0);g.lineTo(s,0);g.stroke();g.restore();};
   const flower=(x,y,s,c)=>{for(let p=0;p<5;p++){const a=p*TAU/5;g.save();g.translate(x+Math.cos(a)*s*.9,y+Math.sin(a)*s*.9);g.rotate(a);const fg=g.createRadialGradient(-s*.3,0,0,0,0,s);fg.addColorStop(0,'#ffffff');fg.addColorStop(1,c);g.fillStyle=fg;g.beginPath();g.ellipse(0,0,s,s*.62,0,0,TAU);g.fill();g.restore();}g.fillStyle='#e6c44a';g.beginPath();g.arc(x,y,s*.38,0,TAU);g.fill();};
   const vine=(pts)=>{g.strokeStyle='#3a5a2e';g.lineWidth=2;g.beginPath();pts.forEach(([a,b],k)=>k?g.lineTo(a,b):g.moveTo(a,b));g.stroke();pts.forEach(([a,b],k)=>{for(let q=0;q<3;q++)leaf(a+(rnd()-.5)*16,b+(rnd()-.5)*12,5+rnd()*5,rnd()*TAU);if(rnd()<.35)flower(a+(rnd()-.5)*14,b+(rnd()-.5)*10,3.2+rnd()*2,rnd()<.6?'#e4ebff':'#b8c6f6');});};
   for(const side of [0,1]){const pts=[];for(let y=-10;y<HEIGHT+10;y+=9)pts.push([side?WIDTH-6-Math.abs(Math.sin(y*.03))*18-rnd()*6:6+Math.abs(Math.sin(y*.03))*18+rnd()*6,y]);vine(pts);}
   for(const x0 of [60,300,470]){const pts=[];let x=x0;for(let y=0;y<top+30+rnd()*60;y+=9){x+=(rnd()-.5)*6;pts.push([x,y]);}vine(pts);}
   bgGrain(g,rnd,9);
   bgVignette(g,'rgba(70,54,32,.38)',.5);
  },
  // ボス戦から（12/22）：教会が崩れ落ち、闇に浮かぶ残骸になる。欠けた丸い床に、花窓の模様だけが暗く残る。
  //   傾いて浮かぶ階段と壁のかけら、ひびの入った石の地面、闇を渡る金の光の糸と紫紺の帯
  boss(g,rnd){
   const cx=WIDTH/2,cy=HEIGHT*.47;
   const gr=g.createRadialGradient(cx,cy,60,cx,cy,560);gr.addColorStop(0,'#101c38');gr.addColorStop(.5,'#0a1126');gr.addColorStop(1,'#04060f');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<34;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,60+rnd()*120,['#24407a','#3a2a6c','#1c4a5e','#03050d'][i%4],.16);
   bgStars(g,rnd,170,{minR:.3,maxR:1,colors:['#c8d8ff','#a8a0e0','#ffffff'],alpha:[.15,.6]});
   // 浮かぶ床のかけら：厚みのある割れた石。paint で上面の模様を描く
   const slab=(p,z,c,paint)=>{const low=p.map(([x,y])=>[x,y+z]);bgSoft(g,12,()=>{g.fillStyle='rgba(0,0,6,.7)';bgPoly(g,p.map(([x,y])=>[x+4,y+z*2]));g.fill();});
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if(b[0]>=a[0])continue;const v=(rnd()-.5)*8;bgPoly(g,[a,b,low[(i+1)%p.length],low[i]]);g.fillStyle=bgRgb(24+v,29+v,44+v);g.fill();g.strokeStyle='rgba(2,4,12,.6)';g.lineWidth=.8;g.stroke();} // 手前の断面
    g.save();bgPoly(g,p);g.clip();g.fillStyle=c;g.fillRect(-WIDTH,-HEIGHT,WIDTH*3,HEIGHT*3);paint();g.restore();bgPoly(g,p);g.strokeStyle='rgba(134,152,196,.5)';g.lineWidth=1.2;g.stroke();};
   const ring=(x,y,r,n,j)=>{const p=[];for(let k=0;k<n;k++){const a=k*TAU/n,q=r*(1-rnd()*j);p.push([x+Math.cos(a)*q,y+Math.sin(a)*q]);}return p;};
   // ひびの入った石の地面（四すみに残る）
   const ground=(p)=>slab(p,20,'#1d2130',()=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);
    for(let y=y0-10,r=0;y<y1;y+=24,r++)for(let x=x0-(r%2)*18-10;x<x1;){const w=22+rnd()*26,v=rnd()*17;bgPoly(g,[[x+1.5+rnd()*3,y+1+rnd()*3],[x+w-1-rnd()*3,y+1+rnd()*3],[x+w-1-rnd()*3,y+22-rnd()*3],[x+1+rnd()*3,y+22-rnd()*3]]);g.fillStyle=bgRgb(30+v,34+v,49+v*1.1);g.fill();g.strokeStyle='rgba(140,156,196,.1)';g.lineWidth=.9;g.stroke();x+=w;}
    for(let i=0;i<6;i++)bgBlob(g,x0+rnd()*(x1-x0),y0+rnd()*(y1-y0),30+rnd()*50,'#05070f',.5);});
   const jag=(pts)=>{const o=[];pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length],n=Math.max(1,Math.hypot(b[0]-a[0],b[1]-a[1])/15|0);for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n+(rnd()-.5)*10,a[1]+(b[1]-a[1])*k/n+(rnd()-.5)*10]);});return o;};
   ground(jag([[-30,-30],[250,-30],[214,58],[130,84],[84,170],[70,256],[-30,300]]));ground(jag([[390,-30],[660,-30],[660,310],[566,282],[540,170],[486,96],[410,52]]));
   ground(jag([[-30,470],[66,494],[88,566],[150,622],[168,690],[236,770],[-30,780]]));ground(jag([[660,440],[572,478],[556,560],[600,640],[588,780],[660,780]]));
   // 闇を渡る光：金の糸の束と、紫紺の帯
   g.save();g.globalCompositeOperation='lighter';g.lineCap='round';const threads=(x0,y0,x1,y1,w,n,c)=>{for(let i=0;i<n;i++){const o=(rnd()-.5)*w,q=.1+rnd()*.42,s=g.createLinearGradient(x0,y0,x1,y1);s.addColorStop(0,'rgba('+c+',0)');s.addColorStop(.3,'rgba('+c+','+q+')');s.addColorStop(1,'rgba('+c+',0)');g.strokeStyle=s;g.lineWidth=.6+rnd()*1.7;g.setLineDash(rnd()<.5?[2+rnd()*16,2+rnd()*8]:[]);g.beginPath();g.moveTo(x0+o*.5,y0-o*.3);g.quadraticCurveTo((x0+x1)/2+o,(y0+y1)/2-o*.5,x1+o*1.5,y1-o*.8);g.stroke();}g.setLineDash([]);};
   const ribbons=()=>{threads(338,10,560,356,54,46,'255,170,66');threads(-10,238,150,404,40,30,'255,204,96');threads(626,474,470,720,42,30,'255,180,80');
    for(const [x,y,rx,ry,a,b,e,c] of [[430,214,150,84,.5,-1.5,1.2,'78,92,255'],[424,224,158,92,.52,-1.3,1,'190,84,255'],[70,330,118,54,-.5,-.4,1.9,'96,110,255'],[562,560,110,60,-.9,.3,2.7,'210,90,220'],[556,566,118,64,-.88,.5,2.4,'84,180,255']])for(const [w,q] of [[9,.1],[4,.22],[1.2,.6]]){g.strokeStyle='rgba('+c+','+q+')';g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,a,b,e);g.stroke();}};ribbons();g.restore();
   // 傾いて浮かぶ階段：手すりと段。上ほど闇に沈む
   const stairs=(x,y,w,n,a,st)=>{g.save();g.translate(x,y);g.rotate(a);bgSoft(g,9,()=>{g.fillStyle='rgba(0,0,6,.6)';g.fillRect(-w/2-8,-4,w+22,n*st+20);});g.fillStyle='#141828';g.fillRect(-w/2-9,0,w+18,n*st+12);for(let k=0;k<n;k++){const t=k/n,s=g.createLinearGradient(0,k*st,0,(k+1)*st);s.addColorStop(0,bgRgb(62+t*30,72+t*34,104+t*38));s.addColorStop(.55,bgRgb(38+t*18,45+t*20,68+t*24));s.addColorStop(1,'#0b0e1a');g.fillStyle=s;const c=rnd()<.24?rnd()*w*.3:0;g.fillRect(-w/2+(rnd()<.5?c:0),k*st,w-c,st-1);}
    for(const s of [-1,1]){const h=g.createLinearGradient(s*(w/2+1),0,s*(w/2+10),0);h.addColorStop(0,'#5a678e');h.addColorStop(1,'#272d45');g.fillStyle=h;g.fillRect(s>0?w/2+1:-w/2-10,-4,9,n*st+14);for(let k=0;k<n*st;k+=30){g.fillStyle='#7a88b2';g.fillRect(s>0?w/2-1:-w/2-12,k-3,13,9);g.fillStyle='rgba(6,8,18,.6)';g.fillRect(s>0?w/2-1:-w/2-12,k+6,13,2.4);}}g.restore();};
   stairs(196,36,62,15,.5,11);
   // 欠けた丸い床：同心円の石と、暗く残った花窓の象嵌（教会の床の模様）
   const R=212,disc=ring(cx,cy,R,74,.05).map(([x,y],k)=>{const bite=[[8,3,.16],[17,6,.3],[37,3,.12],[50,4,.2],[69,2.5,.1]].reduce((m,[c,w,d])=>Math.max(m,Math.abs(k-c)<w?d*(1-Math.abs(k-c)/w)+(k%2)*.05:0),0);return [cx+(x-cx)*(1-bite),cy+(y-cy)*(1-bite)];});
   slab(disc,30,'#232a40',()=>{let r0=0;for(const [r1,n] of [[58,1],[96,14],[134,20],[170,28],[216,36]]){for(let k=0;k<n;k++){const a=k*TAU/n+r1*.01,b=a+TAU/n,v=rnd()*15,s=g.createRadialGradient(cx-60,cy-80,20,cx,cy,240);s.addColorStop(0,bgRgb(62+v,72+v,102+v));s.addColorStop(1,bgRgb(28+v*.7,34+v*.7,53+v*.7));g.fillStyle=s;g.beginPath();g.arc(cx,cy,r1,a,b);g.arc(cx,cy,r0,b,a,true);g.closePath();g.fill();g.strokeStyle='rgba(6,9,20,.75)';g.lineWidth=1.5;g.stroke();}r0=r1;}
    for(let k=0;k<12;k++)for(const [o,a0,a1,w,c] of [[0,52,152,24,'rgba(128,142,184,.3)'],[TAU/24,62,128,13,'rgba(168,140,88,.26)']]){g.save();g.translate(cx,cy);g.rotate(k*TAU/12+o);g.beginPath();g.moveTo(a0,0);g.quadraticCurveTo((a0+a1)/2,-w,a1,0);g.quadraticCurveTo((a0+a1)/2,w,a0,0);g.fillStyle=c;g.fill();g.strokeStyle='rgba(176,146,92,.42)';g.lineWidth=1;g.stroke();g.restore();}
    g.beginPath();for(let k=0;k<16;k++){const a=k*TAU/16-Math.PI/2,r=k%2?16:42;g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}g.closePath();g.fillStyle='rgba(176,142,80,.32)';g.fill();g.strokeStyle='rgba(206,172,104,.5)';g.stroke();for(const r of [53,158,184]){g.strokeStyle='rgba(186,154,94,.36)';g.lineWidth=1.4;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();}
    for(let i=0;i<9;i++)bgBlob(g,cx+(rnd()-.5)*340,cy+(rnd()-.5)*340,40+rnd()*50,'#070a16',.42);
    // 縁から中央へ走る割れ目（底の闇が見える）
    for(const [a0,l,w] of [[1.42,150,8],[2.7,96,5],[4.25,164,9],[5.72,120,6]]){const L=[],Rr=[];let a=a0;for(let r=R+6;r>R-l;r-=9){a+=(rnd()-.5)*.085;const h=w*(r-(R-l))/l;L.push([cx+Math.cos(a)*r-Math.sin(a)*h,cy+Math.sin(a)*r+Math.cos(a)*h]);Rr.push([cx+Math.cos(a)*r+Math.sin(a)*h,cy+Math.sin(a)*r-Math.cos(a)*h]);}bgPoly(g,[...L,...Rr.reverse()]);g.fillStyle='#05070f';g.fill();g.strokeStyle='rgba(140,158,204,.36)';g.lineWidth=1;g.stroke();}});
   // 倒れて浮かぶ壁：狭間のある胸壁と柱の列（右下）
   {g.save();g.translate(428,636);g.rotate(.2);bgSoft(g,9,()=>{g.fillStyle='rgba(0,0,6,.62)';g.fillRect(-88,-30,190,98);});g.fillStyle='#1c2338';g.fillRect(-90,40,184,16);const s=g.createLinearGradient(-90,-40,60,50);s.addColorStop(0,'#566589');s.addColorStop(1,'#2b3450');g.fillStyle=s;g.fillRect(-90,-28,184,70);for(let x=-90;x<90;x+=31){g.fillStyle='#647399';g.fillRect(x,-42,19,16);g.fillStyle='rgba(190,206,240,.4)';g.fillRect(x,-42,19,1.6);}
    for(let x=-80;x<86;x+=24){g.fillStyle='#121726';g.beginPath();g.moveTo(x,34);g.lineTo(x,2);g.arc(x+7,2,7,Math.PI,TAU);g.lineTo(x+14,34);g.closePath();g.fill();g.strokeStyle='rgba(168,184,222,.36)';g.lineWidth=1;g.stroke();}g.strokeStyle='rgba(12,16,30,.6)';for(let y=-20;y<0;y+=9){g.beginPath();g.moveTo(-90,y);g.lineTo(94,y);g.stroke();}g.fillStyle='rgba(196,212,246,.42)';g.fillRect(-90,-28,184,1.6);g.restore();}
   // 折れた柱・ステンドグラスのかけら・がれき
   const col=(x,y,l,r,a)=>{g.save();g.translate(x,y);g.rotate(a);bgSoft(g,6,()=>{g.fillStyle='rgba(0,0,6,.6)';g.fillRect(-l/2+3,-r+7,l,r*2);});const s=g.createLinearGradient(0,-r,0,r);s.addColorStop(0,'#7282a8');s.addColorStop(.4,'#414c6c');s.addColorStop(1,'#141929');g.fillStyle=s;g.beginPath();g.moveTo(-l/2,-r);for(let k=1;k<=6;k++)g.lineTo(l/2-(k%2)*6+rnd()*4,-r+r*2*k/6);g.lineTo(-l/2,r);g.closePath();g.fill();g.strokeStyle='rgba(8,11,22,.5)';g.lineWidth=1;for(let k=-r+4;k<r;k+=5){g.beginPath();g.moveTo(-l/2,k);g.lineTo(l/2-6,k);g.stroke();}g.fillStyle='#55638a';g.fillRect(-l/2-6,-r-3,8,r*2+6);g.restore();};
   col(118,536,82,12,-.62);col(520,232,64,11,1.02);
   for(let i=0;i<44;i++){const a=rnd()*TAU,d=R*(.98+rnd()*.5);stoneChunk(g,rnd,cx+Math.cos(a)*d*1.1,cy+Math.sin(a)*d*1.25,2.5+rnd()**2*11,rnd()<.5?'#434e6e':'#333c57');}
   const GL=['#3a6ad8','#c8384e','#d8a83a','#36a078','#7a4ac8'];for(let i=0;i<30;i++){const a=rnd()*TAU,d=40+rnd()*230,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*1.2,s=2.5+rnd()*5,c=GL[i%5];g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,s*3.4,c,.24);g.restore();g.save();g.translate(x,y);g.rotate(rnd()*TAU);bgPoly(g,[[-s,-s*.5],[s*.4,-s*.8],[s,s*.3],[-s*.3,s*.7]]);g.globalAlpha=.72;g.fillStyle=c;g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=.7;g.stroke();g.restore();}
   // 四方の壁：崩れて黒い影になった教会の石積みと尖った窓。枯れた蔦がからむ
   bgSides(g,(len,side)=>{const p=[];for(let x=-12;x<=len+12;x+=9+rnd()*10)p.push([x,25+Math.sin(x*.03+side*2)*8+(rnd()-.5)*13]);const path=()=>{g.beginPath();g.moveTo(-14,-6);p.forEach(([x,y])=>g.lineTo(x,y));g.lineTo(len+14,-6);g.closePath();};
    bgSoft(g,9,()=>{g.save();g.translate(0,8);g.fillStyle='rgba(0,0,6,.75)';path();g.fill();g.restore();});const s=g.createLinearGradient(0,0,0,38);s.addColorStop(0,'#0c0f1b');s.addColorStop(1,'#343d58');g.fillStyle=s;path();g.fill();
    g.save();path();g.clip();for(let y=0,r=0;y<44;y+=11,r++)for(let x=-(r%2)*15;x<len;x+=30){const v=rnd()*18;g.fillStyle=bgRgb(24+v,29+v,44+v*1.1,.75);g.fillRect(x+.8,y+.8,28.4,9.4);g.fillStyle='rgba(160,176,216,.1)';g.fillRect(x+.8,y+.8,28.4,1);}g.restore();
    g.strokeStyle='rgba(142,160,206,.5)';g.lineWidth=1.2;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
    for(let k=0;k<3;k++){let x=rnd()*len,y=0,a=1.1+rnd()*.9;g.strokeStyle='rgba(12,12,18,.9)';g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);for(let i=0;i<8;i++){a+=(rnd()-.5)*.8;x+=Math.cos(a)*8;y+=Math.abs(Math.sin(a))*6;g.lineTo(x,y);}g.stroke();for(let i=0;i<7;i++){const lx=x+(rnd()-.5)*30,ly=y-rnd()*34;g.save();g.translate(lx,ly);g.rotate(rnd()*TAU);g.fillStyle=rnd()<.5?'#2a2c30':'#3c3a34';g.beginPath();g.ellipse(0,0,5,2.2,0,0,TAU);g.fill();g.restore();}}});
   const q=bgRandom(1228);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<54;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.6+q()*.9,['#ffc46a','#8aa0ff','#c08aff'][i%3],.3+q()*.5);g.globalAlpha=.34;ribbons();g.restore();
   bgGrain(g,rnd,8);bgVignette(g,'rgba(0,0,8,.55)',.46);
  }
 },
 // サイバー（モンストのダウトのステージを参考に作り込み・12/21）：奥へ続く光る格子の床と天井（遠近）、地平の電子の街並み、
 //   金属の鉄塔とトラス、半透明のホログラムの表示板、16進の文字列、赤青にずれたグリッチのブロック、左右の壁のランプ。
 //   文字の雨、グリッチの横ずれ、走査線の光
 cyber:{
  base(g,rnd){
   const vx=WIDTH/2,vy=HEIGHT*.42;
   const bg=g.createRadialGradient(vx,vy,10,vx,vy,620);bg.addColorStop(0,'#7fe6ff');bg.addColorStop(.18,'#2fb4f4');bg.addColorStop(.6,'#1270d6');bg.addColorStop(1,'#0a2f8e');g.fillStyle=bg;g.fillRect(0,0,WIDTH,HEIGHT);
   // 遠近の格子（床と天井）
   g.lineWidth=1.2;for(let k=1;k<26;k++){const f=(k/26)**2.2,yb=vy+(HEIGHT+40-vy)*f,yt=vy-(vy+40)*f;g.strokeStyle='rgba(190,245,255,'+(.08+f*.4)+')';g.beginPath();g.moveTo(0,yb);g.lineTo(WIDTH,yb);g.stroke();g.strokeStyle='rgba(190,245,255,'+(.05+f*.22)+')';g.beginPath();g.moveTo(0,yt);g.lineTo(WIDTH,yt);g.stroke();}
   for(let k=-16;k<=16;k++){const xb=vx+k*70;g.strokeStyle='rgba(190,245,255,.28)';g.beginPath();g.moveTo(vx+k*2,vy);g.lineTo(xb,HEIGHT+40);g.stroke();g.strokeStyle='rgba(190,245,255,.14)';g.beginPath();g.moveTo(vx+k*2,vy);g.lineTo(xb,-40);g.stroke();}
   bgMist(g,vx,vy,240,'#e8fdff',.55); // 地平の光
   // 地平の電子の街並み
   for(let i=0;i<46;i++){const w=8+rnd()*22,h=12+rnd()**2*90,x=rnd()*WIDTH;const sg=g.createLinearGradient(0,vy-h,0,vy);sg.addColorStop(0,'rgba(20,90,200,.65)');sg.addColorStop(1,'rgba(20,90,200,.1)');g.fillStyle=sg;g.fillRect(x,vy-h,w,h);
    for(let yy=vy-h+4;yy<vy-3;yy+=5)for(let xx=x+2;xx<x+w-2;xx+=4)if(rnd()<.35){g.fillStyle='rgba(210,250,255,.7)';g.fillRect(xx,yy,2,2);}}
   // 粗いノイズ
   for(let i=0;i<9000;i++){const r=rnd();g.fillStyle=r<.5?'rgba(255,255,255,.12)':r<.92?'rgba(8,40,130,.16)':'rgba(140,240,255,.35)';g.fillRect(Math.floor(rnd()*WIDTH/2)*2,Math.floor(rnd()*HEIGHT/2)*2,2,2);}
   // 金属のトラス
   const truss=(y,h)=>{const tg=g.createLinearGradient(0,y,0,y+h);tg.addColorStop(0,'#9fdcff');tg.addColorStop(.5,'#2a6cc0');tg.addColorStop(1,'#0c3684');
    g.strokeStyle=tg;g.lineWidth=4;g.beginPath();g.moveTo(0,y);g.lineTo(WIDTH,y);g.moveTo(0,y+h);g.lineTo(WIDTH,y+h);for(let x=0;x<WIDTH;x+=h){g.moveTo(x,y);g.lineTo(x+h,y+h);g.moveTo(x+h,y);g.lineTo(x,y+h);g.moveTo(x,y);g.lineTo(x,y+h);}g.stroke();
    g.strokeStyle='rgba(230,250,255,.6)';g.lineWidth=1;g.beginPath();g.moveTo(0,y-1.5);g.lineTo(WIDTH,y-1.5);g.stroke();};
   bgSoft(g,4,()=>{g.globalAlpha=.4;g.fillStyle='#04184a';g.fillRect(0,HEIGHT*.25+8,WIDTH,30);g.fillRect(0,HEIGHT*.7+8,WIDTH,30);g.globalAlpha=1;});
   truss(HEIGHT*.25,26);truss(HEIGHT*.7,26);
   // 鉄塔
   const tower=(x,y,h,w)=>{const L=t=>[x-w*.22-(w*.78)*t,y+h*t],R=t=>[x+w*.22+(w*.78)*t,y+h*t];
    for(const [col,lw] of [['rgba(4,24,80,.55)',6],['#2a74cc',3],['rgba(200,240,255,.55)',1]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.moveTo(...L(0));g.lineTo(...L(1));g.moveTo(...R(0));g.lineTo(...R(1));
     for(let k=0;k<7;k++){const a=k/7,b=(k+1)/7;g.moveTo(...L(a));g.lineTo(...R(b));g.moveTo(...R(a));g.lineTo(...L(b));g.moveTo(...L(a));g.lineTo(...R(a));}
     g.moveTo(x-w*.9,y+h*.18);g.lineTo(x+w*.9,y+h*.18);g.moveTo(x-w*.7,y+h*.08);g.lineTo(x+w*.7,y+h*.08);g.stroke();}};
   tower(WIDTH*.24,HEIGHT*.04,HEIGHT*.4,64);tower(WIDTH*.78,HEIGHT*.47,HEIGHT*.5,74);
   // ホログラムの表示板
   const holo=(x,y,w,h)=>{g.fillStyle='rgba(180,245,255,.14)';g.fillRect(x,y,w,h);g.strokeStyle='rgba(220,252,255,.8)';g.lineWidth=1.2;g.strokeRect(x+.5,y+.5,w,h);g.fillStyle='rgba(220,252,255,.55)';g.fillRect(x,y,w,7);
    g.fillStyle='rgba(220,252,255,.7)';for(let k=0;k<4;k++)g.fillRect(x+6,y+14+k*7,(w-12)*(.3+rnd()*.7),2.5);
    g.strokeStyle='rgba(255,140,220,.75)';g.beginPath();for(let k=0;k<=10;k++)g.lineTo(x+6+(w-12)*k/10,y+h-8-rnd()*(h*.35));g.stroke();
    for(const [cx2,cy2] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]){g.fillStyle='#e8fdff';g.fillRect(cx2-2,cy2-2,4,4);}};
   for(let i=0;i<6;i++)holo(40+rnd()*(WIDTH-170),40+rnd()*(HEIGHT-140),70+rnd()*60,50+rnd()*30);
   // 16進の文字列
   g.font='9px monospace';g.fillStyle='rgba(225,252,255,.35)';for(let i=0;i<40;i++){let str='';for(let k=0;k<4;k++)str+=Math.floor(rnd()*256).toString(16).padStart(2,'0').toUpperCase()+' ';g.fillText(str,rnd()*WIDTH,rnd()*HEIGHT);}
   // 赤青にずれたグリッチのブロック
   for(let i=0;i<12;i++){let x=rnd()*WIDTH,y=rnd()*HEIGHT;const n=2+Math.floor(rnd()*5);for(let k=0;k<n;k++){const w=10+rnd()*70,h=4+rnd()*12;
    g.fillStyle='rgba(255,60,200,.5)';g.fillRect(x-3,y,w,h);g.fillStyle='rgba(60,255,255,.5)';g.fillRect(x+3,y,w,h);g.fillStyle=rnd()<.7?'rgba(245,252,255,.92)':'rgba(170,230,255,.8)';g.fillRect(x,y,w,h);
    if(rnd()<.5){g.fillStyle='rgba(20,60,150,.6)';for(let q=0;q<3;q++)g.fillRect(x+rnd()*w,y+1,2+rnd()*6,h-2);}x+=(rnd()-.4)*40;y+=h+rnd()*4;}}
   // 降り注ぐ文字の列・横ずれのグリッチ・走査線の光
   const q=bgRandom(1214);g.save();g.globalCompositeOperation='lighter';g.font='10px monospace';g.fillStyle='#c8f8ff';for(let i=0;i<12;i++){const x=40+q()*(WIDTH-80),y=60+q()*(HEIGHT-60);for(let k=0;k<9;k++){g.globalAlpha=.5*(1-k/9);g.fillText(Math.floor(q()*16).toString(16).toUpperCase(),x,y-k*12);}}g.restore();
   for(let i=0;i<5;i++){const y=Math.floor(60+q()*(HEIGHT-120)),h=3+Math.floor(q()*10),sh=(q()-.5)*30;g.save();g.globalAlpha=.6;g.drawImage(g.canvas,0,y*2,WIDTH*2,h*2,sh,y,WIDTH,h);g.globalAlpha=.22;g.fillStyle='#ff4ad0';g.fillRect(0,y,WIDTH,1);g.fillStyle='#5ff6ff';g.fillRect(0,y+h,WIDTH,1);g.restore();}
   const sg=g.createLinearGradient(0,HEIGHT*.56,0,HEIGHT*.66);sg.addColorStop(0,'rgba(200,245,255,0)');sg.addColorStop(.5,'rgba(200,245,255,.12)');sg.addColorStop(1,'rgba(200,245,255,0)');g.fillStyle=sg;g.fillRect(0,HEIGHT*.56,WIDTH,HEIGHT*.1);
   // 左右の壁
   for(const side of [0,1]){const x=side?WIDTH-28:0;const wg=g.createLinearGradient(x,0,x+28,0);wg.addColorStop(side?1:0,'#061f66');wg.addColorStop(side?0:1,'#1a5cc0');g.fillStyle=wg;g.fillRect(x,0,28,HEIGHT);
    for(let y=0;y<HEIGHT;y+=70){g.fillStyle='rgba(4,20,70,.55)';g.fillRect(x+4,y+4,20,62);g.strokeStyle='rgba(140,230,255,.55)';g.lineWidth=1;g.strokeRect(x+4.5,y+4.5,19,61);for(let k=0;k<4;k++){g.fillStyle='rgba(140,230,255,.4)';g.fillRect(x+8,y+40+k*5,12,2);}}}
   bgGlowLayer(g,'cyber',.75); // 壁のランプ
   bgGrain(g,rnd,8);
   bgVignette(g,'rgba(2,14,60,.5)',.45);
  },
  glow(g,rnd){ // 左右の壁のランプ（12/21 回路の光の線と玉は削除）
   for(const side of [0,1])for(let y=35;y<HEIGHT;y+=70){const x=side?WIDTH-14:14;bgMist(g,x,y,26,'#7fe8ff',.85);g.fillStyle='#e8fbff';g.beginPath();g.arc(x,y,4.5,0,TAU);g.fill();}
  }
 },
 // 幾何学な神殿（モンストのパラドクスのステージを参考に作り込み・12/21）：だまし絵のような立方体の敷き詰め（3色の菱形）の床、
 //   中央の紺の石の円壇に金の線の「ありえない三角形」と目盛りの輪、四隅の立方体の柱（金の柱頭）、左右に上下のつながらない階段。
 //   宙に浮かぶ立方体と、金の輪のきらめき
 geoTemple:{
  base(g,rnd){
   const s=26,h=s*Math.sqrt(3)/2; // 菱形の敷き詰め（立方体が並んで見える）
   const light=(x,y)=>1-.25*Math.hypot(x-WIDTH*.35,y-HEIGHT*.2)/700;
   for(let row=-1,y=-s;y<HEIGHT+s;y+=s*1.5,row++)for(let x=-h*2+(row%2?h:0);x<WIDTH+h*2;x+=h*2){const L=light(x,y),v=rnd()*8;
    const top=[[x,y-s],[x+h,y-s/2],[x,y],[x-h,y-s/2]],left=[[x-h,y-s/2],[x,y],[x,y+s],[x-h,y+s/2]],right=[[x+h,y-s/2],[x,y],[x,y+s],[x+h,y+s/2]];
    bgPoly(g,top);g.fillStyle=bgRgb((222+v)*L,(226+v)*L,(240+v)*L);g.fill();bgPoly(g,left);g.fillStyle=bgRgb((184+v)*L,(190+v)*L,(214+v)*L);g.fill();bgPoly(g,right);g.fillStyle=bgRgb((142+v)*L,(150+v)*L,(184+v)*L);g.fill();
    g.strokeStyle='rgba(50,60,100,.25)';g.lineWidth=.8;for(const f of [top,left,right]){bgPoly(g,f);g.stroke();}}
   // 中央の円壇
   const cx=WIDTH/2,cy=HEIGHT*.52,R=210;
   bgSoft(g,10,()=>{g.fillStyle='rgba(10,16,50,.5)';g.beginPath();g.ellipse(cx+10,cy+16,R,R,0,0,TAU);g.fill();});
   const dg=g.createRadialGradient(cx-60,cy-70,20,cx,cy,R);dg.addColorStop(0,'#3a4f9a');dg.addColorStop(.7,'#1f2d66');dg.addColorStop(1,'#141c46');g.fillStyle=dg;g.beginPath();g.arc(cx,cy,R,0,TAU);g.fill();
   g.strokeStyle='#d6b25e';g.lineWidth=3;g.beginPath();g.arc(cx,cy,R-4,0,TAU);g.stroke();g.lineWidth=1.2;g.beginPath();g.arc(cx,cy,R-14,0,TAU);g.stroke();g.beginPath();g.arc(cx,cy,R-64,0,TAU);g.stroke();
   for(let k=0;k<72;k++){const a=k*TAU/72,r1=R-14,r2=r1-(k%6?7:16);g.lineWidth=k%6?1:2;g.beginPath();g.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);g.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);g.stroke();}
   for(let k=0;k<6;k++){const a=k*TAU/6-Math.PI/2,x=cx+Math.cos(a)*(R-40),y=cy+Math.sin(a)*(R-40);bgPoly(g,[[x,y-9],[x+8,y],[x,y+9],[x-8,y]]);g.fillStyle='#d6b25e';g.fill();}
   const reflect=g.createLinearGradient(cx-R,cy-R,cx+R,cy+R);reflect.addColorStop(0,'rgba(255,255,255,.16)');reflect.addColorStop(.35,'rgba(255,255,255,0)');g.fillStyle=reflect;g.beginPath();g.arc(cx,cy,R,0,TAU);g.fill();
   // 四隅の立方体の柱
   const pillar=(x,y,w,hgt)=>{bgSoft(g,6,()=>{g.fillStyle='rgba(10,16,50,.45)';bgPoly(g,[[x-w,y],[x+w,y],[x+w+40,y+50],[x-w+40,y+50]]);g.fill();});
    bgPoly(g,[[x-w,y-hgt],[x,y-hgt+w*.58],[x,y+w*.58],[x-w,y]]);g.fillStyle='#9aa2c4';g.fill();bgPoly(g,[[x+w,y-hgt],[x,y-hgt+w*.58],[x,y+w*.58],[x+w,y]]);g.fillStyle='#5f6892';g.fill();
    bgPoly(g,[[x,y-hgt-w*.58],[x+w,y-hgt],[x,y-hgt+w*.58],[x-w,y-hgt]]);g.fillStyle='#e9d08a';g.fill();g.strokeStyle='#8a6a26';g.lineWidth=1;g.stroke();
    g.strokeStyle='rgba(230,200,120,.8)';g.lineWidth=2;g.beginPath();g.moveTo(x-w,y-hgt+12);g.lineTo(x,y-hgt+12+w*.58);g.lineTo(x+w,y-hgt+12);g.stroke();};
   pillar(70,150,24,90);pillar(WIDTH-70,150,24,90);pillar(70,HEIGHT-60,24,90);pillar(WIDTH-70,HEIGHT-60,24,90);
   // 左右のつながらない階段（だまし絵）
   const stairs=(x0,y0,dir,n)=>{for(let k=0;k<n;k++){const x=x0+dir*k*12,y=y0-k*16;bgPoly(g,[[x,y],[x+dir*24,y-7],[x+dir*24,y+9],[x,y+16]]);g.fillStyle='#7d86ad';g.fill();bgPoly(g,[[x,y],[x+dir*24,y-7],[x+dir*36,y-16+3],[x+dir*12,y-9]]);g.fillStyle='#e0e4f0';g.fill();g.strokeStyle='rgba(40,50,90,.4)';g.lineWidth=.8;g.stroke();}};
   stairs(14,HEIGHT*.48,1,7);stairs(WIDTH-14,HEIGHT*.78,-1,7);stairs(14,HEIGHT*.9,1,5);stairs(WIDTH-14,HEIGHT*.36,-1,6);
   // 浮かぶ立方体の影
   for(const [x,y,s2] of GEO_FLOATERS){bgSoft(g,5,()=>{g.fillStyle='rgba(10,16,50,.35)';g.beginPath();g.ellipse(x+18,y+46,s2*1.1,s2*.45,0,0,TAU);g.fill();});}
   for(let k=0;k<30;k++){const px=rnd()*WIDTH,py=rnd()*HEIGHT,sz=3+rnd()*6;bgPoly(g,[[px,py-sz],[px+sz,py+sz*.6],[px-sz*.4,py+sz*.3]]);g.fillStyle=rnd()<.5?'#2c4fa8':'#d6b25e';g.globalAlpha=.75;g.fill();g.globalAlpha=1;}
   bgGlowLayer(g,'geoTemple',.8); // 円壇の金の三角形
   for(const [x,y,s] of GEO_FLOATERS){const h=s*.58; // 宙に浮かぶ立方体
    bgPoly(g,[[x,y-s],[x+s,y-s+h],[x,y-s+h*2],[x-s,y-s+h]]);g.fillStyle='#eef1fa';g.fill();bgPoly(g,[[x-s,y-s+h],[x,y-s+h*2],[x,y+h*2],[x-s,y+h]]);g.fillStyle='#9aa2c4';g.fill();bgPoly(g,[[x+s,y-s+h],[x,y-s+h*2],[x,y+h*2],[x+s,y+h]]);g.fillStyle='#2c4fa8';g.fill();
    g.strokeStyle='rgba(214,178,94,.9)';g.lineWidth=1;bgPoly(g,[[x,y-s],[x+s,y-s+h],[x+s,y+h],[x,y+h*2],[x-s,y+h],[x-s,y-s+h]]);g.stroke();}
   const q=bgRandom(1215);g.save();g.globalCompositeOperation='lighter';for(let k=0;k<10;k++){const a=(k+.2+q()*.6)*TAU/10,x=cx+Math.cos(a)*(R-4-(k%2)*60),y=cy+Math.sin(a)*(R-4-(k%2)*60),l=3+q()*3;bgMist(g,x,y,l*2.6,'#ffe0a0',.5);g.globalAlpha=.7;g.strokeStyle='#ffe9b0';g.lineWidth=.9;g.beginPath();g.moveTo(x-l,y);g.lineTo(x+l,y);g.moveTo(x,y-l);g.lineTo(x,y+l);g.stroke();}g.restore(); // 金の輪のきらめき
   bgMist(g,WIDTH*.3,HEIGHT*.1,300,'#ffffff',.22);
   bgGrain(g,rnd,7);
   bgVignette(g,'rgba(20,26,70,.45)',.5);
  },
  glow(g,rnd){ // 円壇の金の「ありえない三角形」
   const cx=WIDTH/2,cy=HEIGHT*.52,r=96;g.shadowColor='#ffd870';g.shadowBlur=12;g.lineJoin='round';
   const P=k=>{const a=-Math.PI/2+k*TAU/3;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];},w=22;
   for(let k=0;k<3;k++){const [ax,ay]=P(k),[bx,by]=P(k+1),[qx,qy]=P(k+2);const ix=(ax+bx+qx)/3,iy=(ay+by+qy)/3;
    const inA=[ax+(ix-ax)*.42,ay+(iy-ay)*.42],inB=[bx+(ix-bx)*.42,by+(iy-by)*.42];
    bgPoly(g,[[ax,ay],[bx,by],inB,[inA[0]+(bx-ax)*.18,inA[1]+(by-ay)*.18]]);g.fillStyle=['rgba(214,178,94,.55)','rgba(170,138,64,.55)','rgba(240,214,140,.55)'][k];g.fill();g.strokeStyle='#ffe29a';g.lineWidth=2;g.stroke();}
   g.shadowBlur=0;
  }
 },
 // 朽ちた都市（モンストのカウシーディヤのステージを参考に作り込み・12/21）：ひびだらけのアスファルト（かすれた車線と横断歩道・補修跡・マンホール）、
 //   道を割って持ち上げる大きな木の根と割れたアスファルトの板、水たまり（空が映る）、苔と草むら、両側の歩道と縁石、
 //   苔むして錆びた放置車と倒れた道路標識、蔦に覆われた建物の縁。木々の葉の影が落ち、木漏れ日が差し、落ち葉と羽を休める蝶
 ruins:{
  base(g,rnd){
   const L=78,R=WIDTH-78;
   const ag=g.createLinearGradient(0,0,WIDTH,HEIGHT);ag.addColorStop(0,'#a8bea4');ag.addColorStop(1,'#93aa8f');g.fillStyle=ag;g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<14;i++){const x=L+rnd()*(R-L-80),y=rnd()*HEIGHT;g.fillStyle='rgba(60,72,58,.22)';g.fillRect(x,y,40+rnd()*90,24+rnd()*60);} // 補修跡
   for(let i=0;i<7000;i++){g.fillStyle=rnd()<.5?'rgba(40,50,38,.25)':'rgba(220,235,210,.18)';g.fillRect(rnd()*WIDTH,rnd()*HEIGHT,1.4,1.4);}
   // かすれた車線・横断歩道
   const worn=(x,y,w,h,col)=>{for(let yy=y;yy<y+h;yy+=3){if(rnd()<.25)continue;g.fillStyle=col.replace('A',(.35+rnd()*.45).toFixed(2));g.fillRect(x+(rnd()-.5),yy,w,3);}};
   worn(WIDTH/2-8,0,5,HEIGHT,'rgba(232,196,72,A)');worn(WIDTH/2+3,0,5,HEIGHT,'rgba(232,196,72,A)');
   for(const x of [WIDTH*.33,WIDTH*.67])for(let y=-20;y<HEIGHT;y+=70)worn(x-4,y,8,38,'rgba(240,246,236,A)');
   for(let x=L+10;x<R-10;x+=30)worn(x,HEIGHT*.9,16,44,'rgba(240,246,236,A)');
   // マンホール
   const mx=WIDTH*.62,my=HEIGHT*.18;g.fillStyle='#4a5248';g.beginPath();g.arc(mx,my,22,0,TAU);g.fill();g.strokeStyle='#2e342c';g.lineWidth=2;g.stroke();g.strokeStyle='rgba(150,160,140,.6)';g.lineWidth=1;for(let k=-16;k<=16;k+=5){const w=Math.sqrt(400-k*k);g.beginPath();g.moveTo(mx-w,my+k);g.lineTo(mx+w,my+k);g.stroke();}
   // ひびの網
   const crack=(x,y,dir,n)=>{const pts=[[x,y]];for(let k=0;k<n;k++){dir+=(rnd()-.5)*1.2;x+=Math.cos(dir)*(8+rnd()*12);y+=Math.sin(dir)*(8+rnd()*12);pts.push([x,y]);}
    g.strokeStyle='rgba(30,38,28,.7)';g.lineWidth=1.4;g.beginPath();pts.forEach(([a,b],k)=>k?g.lineTo(a,b):g.moveTo(a,b));g.stroke();g.strokeStyle='rgba(210,225,200,.35)';g.lineWidth=.8;g.beginPath();pts.forEach(([a,b],k)=>k?g.lineTo(a+1,b+1):g.moveTo(a+1,b+1));g.stroke();
    for(const [a,b] of pts)if(rnd()<.25){g.strokeStyle=rnd()<.5?'#6f9e4a':'#8cbc5a';g.lineWidth=1.2;g.beginPath();for(let q=0;q<4;q++){g.moveTo(a,b);g.lineTo(a+(rnd()-.5)*8,b-3-rnd()*7);}g.stroke();}};
   for(let i=0;i<26;i++)crack(L+rnd()*(R-L),rnd()*HEIGHT,rnd()*TAU,5+Math.floor(rnd()*8));
   // 水たまり
   const puddle=(x,y,r)=>{const n=10,pts=[];for(let k=0;k<n;k++){const a=k*TAU/n,rr=r*(.7+rnd()*.4);pts.push([x+Math.cos(a)*rr*1.4,y+Math.sin(a)*rr*.8]);}
    bgPoly(g,pts);const pg=g.createLinearGradient(x,y-r,x,y+r);pg.addColorStop(0,'#bfe6f4');pg.addColorStop(.5,'#7fb6d0');pg.addColorStop(1,'#4e7c8e');g.fillStyle=pg;g.fill();g.strokeStyle='rgba(40,50,38,.7)';g.lineWidth=2;g.stroke();
    g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(x-r*.3,y-r*.2,r*.5,r*.12,-.1,0,TAU);g.fill();bgMist(g,x+r*.5,y+r*.2,r*.6,'#3f6a34',.5);};
   puddle(WIDTH*.42,HEIGHT*.4,26);puddle(WIDTH*.7,HEIGHT*.76,20);puddle(WIDTH*.24,HEIGHT*.62,16);
   // 苔
   for(let i=0;i<24;i++)bgBlob(g,L+rnd()*(R-L),rnd()*HEIGHT,24+rnd()*70,'#6fa04e',.4);
   // 木の根（樹皮の筋）と持ち上がったアスファルトの板
   const plate=(x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);bgSoft(g,3,()=>{g.fillStyle='rgba(20,30,18,.5)';bgPoly(g,[[-s+4,-s*.6+5],[s+4,-s*.4+5],[s*.8+4,s*.6+5],[-s*.7+4,s*.5+5]]);g.fill();});
    bgPoly(g,[[-s,-s*.6],[s,-s*.4],[s*.8,s*.6],[-s*.7,s*.5]]);const pg=g.createLinearGradient(-s,-s,s,s);pg.addColorStop(0,'#b4c6ae');pg.addColorStop(1,'#71866c');g.fillStyle=pg;g.fill();g.strokeStyle='rgba(30,40,28,.7)';g.lineWidth=1.2;g.stroke();g.restore();};
   const root=(x,y,dir,len,w,depth)=>{const pts=[[x,y]];for(let k=0;k<len;k++){dir+=(rnd()-.5)*.5;x+=Math.cos(dir)*16;y+=Math.sin(dir)*16;pts.push([x,y]);}
    for(let k=1;k<len;k+=2)if(rnd()<.6)plate(pts[k][0]+(rnd()-.5)*w*2,pts[k][1]+(rnd()-.5)*w*2,8+rnd()*10,rnd()*TAU);
    const seg=(c,f,lift,ox=0,oy=0)=>{for(let k=1;k<pts.length;k++){g.strokeStyle=c;g.lineWidth=w*(1-k/(pts.length+1))*f+lift;g.beginPath();g.moveTo(pts[k-1][0]+ox,pts[k-1][1]+oy);g.lineTo(pts[k][0]+ox,pts[k][1]+oy);g.stroke();}};
    bgSoft(g,5,()=>seg('rgba(20,28,16,.55)',1,4,6,8));seg('#5a3620',1,0);seg('#83552f',.7,0,-1,-1);seg('#a9744a',.32,0,-2,-2);
    g.strokeStyle='rgba(50,30,16,.55)';g.lineWidth=1;for(let k=1;k<pts.length;k++){const ww=w*(1-k/(pts.length+1))*.4;g.beginPath();g.moveTo(pts[k-1][0]+ww,pts[k-1][1]-ww*.5);g.lineTo(pts[k][0]+ww,pts[k][1]-ww*.5);g.stroke();}
    for(let k=2;k<len;k+=3)if(rnd()<.5)bgBlob(g,pts[k][0],pts[k][1],w*.7,'#5f9c45',.6);
    if(depth>0)for(let k=2;k<len-1;k+=3)if(rnd()<.7)root(pts[k][0],pts[k][1],dir+(rnd()<.5?1:-1)*(.5+rnd()*.6),Math.max(3,Math.floor(len*.55)),w*(1-k/(len+1))*.7,depth-1);};
   g.lineCap='round';g.lineJoin='round';root(-10,HEIGHT*.27,.3,19,32,2);root(WIDTH+10,HEIGHT*.58,Math.PI-.25,16,30,2);root(WIDTH*.42,HEIGHT+10,-1.25,9,20,1);
   // 両側の歩道と縁石
   for(const side of [0,1]){const x0=side?R:34,w=44;g.save();g.beginPath();g.rect(x0,0,w,HEIGHT);g.clip();g.fillStyle='#b7bfae';g.fillRect(x0,0,w,HEIGHT);
    for(let y=0,k=0;y<HEIGHT;y+=22,k++)for(let x=x0+(k%2)*11-11;x<x0+w;x+=22){const v=rnd()*16;g.fillStyle=bgRgb(186+v,192+v,176+v);g.fillRect(x+1,y+1,20,20);if(rnd()<.18){g.fillStyle='#6f9e4a';g.fillRect(x,y+20,22,2);}}
    g.restore();const cg=g.createLinearGradient(side?R-8:x0+w,0,side?R:x0+w+8,0);cg.addColorStop(0,side?'rgba(30,40,28,.5)':'#e6ead8');cg.addColorStop(1,side?'#e6ead8':'rgba(30,40,28,.5)');g.fillStyle=cg;g.fillRect(side?R-8:x0+w,0,8,HEIGHT);}
   // 放置車（苔と錆）
   g.save();g.translate(WIDTH*.27,HEIGHT*.8);g.rotate(-.16);bgSoft(g,5,()=>{g.fillStyle='rgba(20,30,18,.55)';g.fillRect(-18,-40,52,96);});
   const body=g.createLinearGradient(-24,0,24,0);body.addColorStop(0,'#b89420');body.addColorStop(.3,'#f2d24a');body.addColorStop(.7,'#e0bc32');body.addColorStop(1,'#8a6c14');g.fillStyle=body;
   g.beginPath();g.moveTo(-24,-38);g.arcTo(24,-48,24,48,12);g.arcTo(24,48,-24,48,12);g.arcTo(-24,48,-24,-48,12);g.arcTo(-24,-48,24,-48,12);g.closePath();g.fill();g.strokeStyle='#5a4610';g.lineWidth=1.5;g.stroke();
   const glass=g.createLinearGradient(0,-26,0,-8);glass.addColorStop(0,'#9fc4c8');glass.addColorStop(1,'#3e5a58');g.fillStyle=glass;g.fillRect(-18,-26,36,16);g.fillRect(-17,20,34,11);
   g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.8;g.beginPath();g.moveTo(-6,-20);g.lineTo(-12,-12);g.moveTo(-6,-20);g.lineTo(4,-24);g.moveTo(-6,-20);g.lineTo(2,-11);g.stroke();
   g.fillStyle='#f5de70';g.fillRect(-16,-8,32,26);for(let k=0;k<4;k++)bgBlob(g,(rnd()-.5)*30,(rnd()-.5)*60,8+rnd()*8,'#8a4a1a',.55);bgBlob(g,4,6,22,'#5f9c45',.75);bgBlob(g,-8,-30,10,'#6fa04e',.6);
   g.fillStyle='#fff6c0';g.fillRect(-20,-47,8,4);g.fillRect(12,-47,8,4);g.restore();
   // 倒れた道路標識
   g.save();g.translate(WIDTH*.74,HEIGHT*.3);g.rotate(.9);bgSoft(g,3,()=>{g.fillStyle='rgba(20,30,18,.5)';g.fillRect(-2,6,90,6);});g.fillStyle='#8a9088';g.fillRect(0,-2,90,5);
   g.fillStyle='#e8eef2';g.beginPath();g.arc(98,0,15,0,TAU);g.fill();g.strokeStyle='#c83a3a';g.lineWidth=4;g.beginPath();g.arc(98,0,12,0,TAU);g.stroke();g.fillStyle='#2a3a8a';g.fillRect(91,-2,14,4);bgBlob(g,98,4,10,'#6fa04e',.5);g.restore();
   const q=bgRandom(1216);for(let i=0;i<20;i++)bgFallen(g,L+10+q()*(R-L-20),20+q()*(HEIGHT-40),4+q()*1.4,q()*TAU,i%3?'#7cb342':'#c9a33a'); // 道に落ちた葉
   // 茂み
   const bush=(x,y,r)=>{bgSoft(g,3,()=>{g.fillStyle='rgba(20,40,16,.45)';g.beginPath();g.arc(x+5,y+7,r,0,TAU);g.fill();});for(let k=0;k<7;k++){const a=k*TAU/7,d=r*.45;const bg2=g.createRadialGradient(x+Math.cos(a)*d-r*.15,y+Math.sin(a)*d-r*.2,1,x+Math.cos(a)*d,y+Math.sin(a)*d,r*.62);bg2.addColorStop(0,'#8cc464');bg2.addColorStop(1,'#3f7a30');g.fillStyle=bg2;g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*.62,0,TAU);g.fill();}
    for(let k=0;k<4;k++){g.fillStyle=rnd()<.5?'#fff2f6':'#ffe36a';g.beginPath();g.arc(x+(rnd()-.5)*r*1.4,y+(rnd()-.5)*r*1.4,1.8,0,TAU);g.fill();}};
   for(let i=0;i<9;i++)bush(L+20+rnd()*(R-L-40),40+rnd()*(HEIGHT-80),10+rnd()*13);
   bgButterfly(g,WIDTH*.36,HEIGHT*.34,.5,'#ffd84a');bgButterfly(g,WIDTH*.6,HEIGHT*.66,-.7,'#f0f4ff'); // 羽を休める蝶
   // 蔦に覆われた建物の縁と窓
   for(const side of [0,1]){const x=side?WIDTH-34:0;const wg=g.createLinearGradient(x,0,x+34,0);wg.addColorStop(side?1:0,'#3c4a3a');wg.addColorStop(side?0:1,'#68786a');g.fillStyle=wg;g.fillRect(x,0,34,HEIGHT);
    for(let y=8;y<HEIGHT;y+=62){g.fillStyle='#1e2a20';g.fillRect(x+6,y,22,40);g.fillStyle='rgba(160,200,210,.35)';bgPoly(g,[[x+6,y],[x+20,y],[x+9,y+18],[x+6,y+24]]);g.fill();g.strokeStyle='#9aa89a';g.lineWidth=2;g.strokeRect(x+6,y,22,40);}
    for(let y=0;y<HEIGHT;y+=8){const bx=side?x+rnd()*16:x+34-rnd()*16;g.fillStyle=['#4f8a3a','#5f9c45','#3f7a30','#78b358'][Math.floor(rnd()*4)];g.beginPath();g.ellipse(bx,y,5+rnd()*6,4+rnd()*4,rnd()*TAU,0,TAU);g.fill();}}
   // 木々の葉の影（上から落ちる）
   bgSoft(g,9,()=>{g.fillStyle='rgba(16,34,14,.22)';for(let i=0;i<26;i++){const e=rnd()<.7,x=e?(rnd()<.5?rnd()*150:WIDTH-rnd()*150):rnd()*WIDTH,y=rnd()*HEIGHT;g.beginPath();g.arc(x,y,20+rnd()*50,0,TAU);g.fill();}});
   bgGlowLayer(g,'ruins',.5,'lighter'); // 木漏れ日
   bgGrain(g,rnd,10);
   bgVignette(g,'rgba(16,34,14,.45)',.48);
  },
  glow(g,rnd){for(let i=0;i<26;i++)bgMist(g,90+rnd()*(WIDTH-180),40+rnd()*(HEIGHT-80),16+rnd()*40,'#fff6c0',.42);}
 },
 // 鎮魂場（モンストのレクイエムのステージを参考に・12/21）：黒い石の広間、中央奥に皆既日食（コロナ・ダイヤモンドリング・紅炎）、
 //   壁は黒い石の縁に間をあけて並ぶ蝋燭だけ（12/22 髑髏とかぼちゃを削除し、蝋燭も減らした）。蝋燭の炎がまわりを照らし、赤い火の粉と散った花びら
 requiem:{
  base(g,rnd){
   const gr=g.createRadialGradient(WIDTH/2,HEIGHT*.42,40,WIDTH/2,HEIGHT/2,560);gr.addColorStop(0,'#2a0d10');gr.addColorStop(.6,'#120607');gr.addColorStop(1,'#060203');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<120;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT,r=16+rnd()*30,n=6;g.beginPath();for(let k=0;k<n;k++){const a=k*TAU/n+rnd()*.4,rr=r*(.75+rnd()*.3);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fillStyle=bgRgb(24+rnd()*14,10+rnd()*6,12+rnd()*6,.6);g.fill();g.strokeStyle='rgba(90,20,24,.25)';g.lineWidth=1;g.stroke();}
   // 皆既日食：赤く染まった空、白く広がるコロナの流線、細く光る縁とダイヤモンドリング、縁の赤い紅炎
   const ex=WIDTH/2,ey=HEIGHT*.42,er=80;g.save();g.globalCompositeOperation='lighter';bgMist(g,ex,ey,er*3.4,'#a01018',.45);bgMist(g,ex,ey,er*2,'#ff9a70',.28);
   bgSoft(g,5,()=>{for(let k=0;k<160;k++){const a=rnd()*TAU,l=er*(1.15+rnd()**2*1.5),x1=ex+Math.cos(a)*er,y1=ey+Math.sin(a)*er,x2=ex+Math.cos(a+(rnd()-.5)*.08)*l,y2=ey+Math.sin(a+(rnd()-.5)*.08)*l;
    const lg=g.createLinearGradient(x1,y1,x2,y2);lg.addColorStop(0,'rgba(255,244,230,.55)');lg.addColorStop(1,'rgba(255,190,150,0)');g.strokeStyle=lg;g.lineWidth=1+rnd()*3.5;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();}});
   bgSoft(g,6,()=>{g.strokeStyle='rgba(255,250,240,.9)';g.lineWidth=10;g.beginPath();g.arc(ex,ey,er+2,0,TAU);g.stroke();});
   g.restore();
   const md=g.createRadialGradient(ex-er*.25,ey-er*.25,er*.1,ex,ey,er);md.addColorStop(0,'#120a0c');md.addColorStop(1,'#030102');g.fillStyle=md;g.beginPath();g.arc(ex,ey,er,0,TAU);g.fill();
   g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.6;g.beginPath();g.arc(ex,ey,er+.5,0,TAU);g.stroke();
   g.save();g.globalCompositeOperation='lighter';for(let k=0;k<6;k++){const a=rnd()*TAU;for(let q=0;q<3;q++)bgMist(g,ex+Math.cos(a+q*.03)*(er+2+q*2),ey+Math.sin(a+q*.03)*(er+2+q*2),3+rnd()*3,'#ff3a2a',.8);}
   const da=-Math.PI*.22,dx=ex+Math.cos(da)*er,dy=ey+Math.sin(da)*er;bgMist(g,dx,dy,30,'#ffffff',.9);bgMist(g,dx,dy,10,'#ffffff',1);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.2;g.beginPath();g.moveTo(dx-34,dy);g.lineTo(dx+34,dy);g.moveTo(dx,dy-34);g.lineTo(dx,dy+34);g.stroke();g.restore();
   // コロナの外側の淡い光（月の円盤にはかけない）
   const q=bgRandom(1217);g.save();g.beginPath();g.rect(0,0,WIDTH,HEIGHT);g.arc(ex,ey,er+1,0,TAU,true);g.clip('evenodd');g.globalCompositeOperation='lighter';const hg=g.createRadialGradient(ex,ey,er,ex,ey,170);hg.addColorStop(0,'rgba(255,200,170,.22)');hg.addColorStop(1,'rgba(255,60,40,0)');g.fillStyle=hg;g.fillRect(ex-170,ey-170,340,340);
   for(let i=0;i<36;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.7+q()*1,i%3?'#ff4a2a':'#ffb070',.35+q()*.5);g.restore(); // 火の粉
   // 散った薔薇の花びら
   for(let i=0;i<40;i++){g.save();g.translate(rnd()*WIDTH,rnd()*HEIGHT);g.rotate(rnd()*TAU);g.fillStyle=rnd()<.7?'#7a0c14':'#b01e2a';g.globalAlpha=.7;g.beginPath();g.ellipse(0,0,4,2.4,0,0,TAU);g.fill();g.restore();}
   // 壁：黒い石の縁に、大小の蝋燭が間をあけて並ぶ（12/22 敷き詰めていたのを約5分の1に減らした）。床には蝋燭の明かりがこぼれる
   const W=BG_NEW_WALL.requiem,candles=[];
   bgWallBand(g,()=>{g.fillStyle='#0b0405';g.fillRect(0,0,WIDTH,HEIGHT);for(let i=0;i<260;i++){const e=rnd()*4|0,u=rnd(),d=rnd()*W,x=e<2?u*WIDTH:e===2?d:WIDTH-d,y=e>1?u*HEIGHT:e?HEIGHT-d:d,v=rnd()*16;bgPoly(g,[[x-9-rnd()*5,y-3],[x-2,y-8-rnd()*4],[x+9+rnd()*5,y-2],[x+5,y+7],[x-6,y+6]]);g.fillStyle=bgRgb(24+v,11+v*.5,12+v*.5);g.fill();g.strokeStyle='rgba(120,44,34,.28)';g.lineWidth=.8;g.stroke();}},{w:W,soft:8});
   for(const side of [0,1,2,3])for(let u=16;u<(side<2?WIDTH:HEIGHT)-10;u+=15+rnd()*17){const d=8+rnd()*13,p=side===0?[u,d+13]:side===1?[u,HEIGHT-d+6]:side===2?[d,u+8]:[WIDTH-d,u+8];candles.push([...p,rnd()]);if(rnd()<.3)candles.push([p[0]+(rnd()<.5?-9:9),p[1]+(rnd()-.5)*8,rnd()]);}
   candles.sort((a,b)=>a[1]-b[1]);
   g.save();g.globalCompositeOperation='lighter';for(let u=20;u<WIDTH;u+=40){bgMist(g,u,W,64,'#ff7a3a',.1);bgMist(g,u,HEIGHT-W,64,'#ff7a3a',.1);}for(let u=20;u<HEIGHT;u+=40){bgMist(g,W,u,64,'#ff7a3a',.1);bgMist(g,WIDTH-W,u,64,'#ff7a3a',.1);}g.restore();
   bgSoft(g,4,()=>{g.fillStyle='#120405';g.beginPath();for(const [x,y] of candles){g.moveTo(x+8,y+2);g.arc(x,y+2,8,0,TAU);}g.fill();});
   const WAX=[['#ff8a5a','#b01a22','#4a060c'],['#ffb27a','#c83028','#5c0c10'],['#fff0d0','#d8b48a','#6e4630'],['#f08a6a','#8a1018','#36040a']];
   for(const [x,y,v] of candles){const w=3.4+v*2.1,h=10+((v*7.3)%1)*8,c=WAX[v<.38?0:v<.62?1:v<.8?2:3],cg=g.createLinearGradient(x-w,0,x+w,0);cg.addColorStop(0,c[2]);cg.addColorStop(.42,c[1]);cg.addColorStop(1,c[2]);
    g.fillStyle=cg;g.beginPath();g.moveTo(x-w,y-h);g.lineTo(x-w,y);g.quadraticCurveTo(x,y+w*.9,x+w,y);g.lineTo(x+w,y-h);g.closePath();g.fill();
    const lit=g.createLinearGradient(0,y-h,0,y);lit.addColorStop(0,'rgba(255,170,90,.4)');lit.addColorStop(.6,'rgba(255,120,60,0)');g.fillStyle=lit;g.fillRect(x-w,y-h,w*2,h); // 炎に透ける蝋
    g.fillStyle=c[0];g.beginPath();g.ellipse(x,y-h,w,w*.42,0,0,TAU);g.fill();if(v>.3){g.fillStyle=c[1];g.beginPath();g.roundRect(x-w+.4+v*w,y-h,1.6,3+v*5,.8);g.fill();} // 溶けた口と垂れた蝋
    const f=.8+((v*13.7)%1)*.5,ty=y-h;g.save();g.globalCompositeOperation='lighter';bgMist(g,x,ty-3,14*f,'#ff5a18',.09);bgMist(g,x,ty-3,5*f,'#ff9838',.34);g.restore();
    g.fillStyle='#ffdc8a';g.beginPath();g.moveTo(x,ty-8*f);g.quadraticCurveTo(x+2.5,ty-2.6,x,ty-.4);g.quadraticCurveTo(x-2.5,ty-2.6,x,ty-8*f);g.fill();g.fillStyle='#fffbe8';g.beginPath();g.ellipse(x,ty-2.6,.9,1.7*f,0,0,TAU);g.fill();}
   bgGrain(g,rnd,8);bgVignette(g,'rgba(0,0,0,.6)',.4);
  }
 },
 // 夜想空間（モンストのノクターンのステージを参考に・12/21）：深い群青の夜空に流れる星の川、桃・緑・黄・紫・青緑の星雲と暗い塵の筋、小さな月と薄雲、
 //   壁は分からないほど淡く、端ほど金の星・三日月・青い真珠が多くなる。星の川がきらめき、泡と遠くの流れ星が浮かぶ
 nocturne:{
  base(g,rnd){
   const gr=g.createLinearGradient(0,0,WIDTH,HEIGHT);gr.addColorStop(0,'#0e1e6e');gr.addColorStop(.5,'#1a3aa0');gr.addColorStop(1,'#0c1a5a');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   bgStars(g,rnd,900,{minR:.2,maxR:1,alpha:[.2,.8]});
   // 星の川（くねる帯に沿って光の粒）
   g.save();g.globalCompositeOperation='lighter';const river=y=>WIDTH*.5+Math.sin(y*.008)*90+Math.sin(y*.021)*30;
   for(let y=-20;y<HEIGHT+20;y+=6){bgMist(g,river(y),y,60,'#5ab8ff',.05);}
   for(let i=0;i<7000;i++){const y=rnd()*HEIGHT,d=((rnd()+rnd()+rnd())/3-.5)*170;g.globalAlpha=.25+rnd()*.6;g.fillStyle=rnd()<.2?'#ffe8a8':rnd()<.5?'#bfe8ff':'#ffffff';g.fillRect(river(y)+d,y,rnd()<.9?1.2:2,rnd()<.9?1.2:2);}
   g.globalAlpha=1;
   // 色とりどりの星雲（桃・緑・黄・紫・青緑）：小さなもやを重ねて形にし、芯を明るく
   for(const [x,y,r,col,core] of [[WIDTH*.2,HEIGHT*.15,150,'#ff5ab4','#ffc0e4'],[WIDTH*.86,HEIGHT*.84,170,'#ff5ab4','#ffd0ec'],[WIDTH*.84,HEIGHT*.2,130,'#4aff9a','#d0ffe0'],[WIDTH*.14,HEIGHT*.6,130,'#ffd84a','#fff4c0'],
    [WIDTH*.66,HEIGHT*.55,120,'#9a6aff','#e0d0ff'],[WIDTH*.32,HEIGHT*.9,110,'#3ae8d0','#d0fff8'],[WIDTH*.5,HEIGHT*.08,90,'#ffe07a','#fffbe0'],[WIDTH*.9,HEIGHT*.5,90,'#7aff6a','#e8ffe0']]){
    for(let k=0;k<16;k++){const a=rnd()*TAU,d=rnd()*r*.7;bgMist(g,x+Math.cos(a)*d*1.2,y+Math.sin(a)*d*.8,r*(.2+rnd()*.4),col,.1+rnd()*.12);}
    bgMist(g,x,y,r*.32,core,.22);for(let k=0;k<40;k++){const a=rnd()*TAU,d=rnd()*r*.6;g.fillStyle=core;g.globalAlpha=.4+rnd()*.5;g.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,1.3,1.3);}g.globalAlpha=1;}
   g.restore();
   // 星雲を横切る暗い塵の筋
   bgSoft(g,8,()=>{for(let i=0;i<6;i++){g.strokeStyle='rgba(4,8,40,.35)';g.lineWidth=6+rnd()*10;g.lineCap='round';const x=rnd()*WIDTH,y=rnd()*HEIGHT;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+(rnd()-.5)*200,y+(rnd()-.5)*200,x+(rnd()-.5)*240,y+(rnd()-.5)*240,x+(rnd()-.5)*260,y+(rnd()-.5)*260);g.stroke();}});
   g.save();g.globalCompositeOperation='lighter';
   g.restore();
   // 星の川のきらめき・明るい星・遠くの流れ星
   const q=bgRandom(1218);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<60;i++){const y=q()*HEIGHT;bgMote(g,river(y)+(q()+q()-1)*85,y,.7+q()*.8,i%3?'#ffffff':'#ffe8a8',.35+q()*.5);}
   for(let i=0;i<26;i++){const s=i*53.3;bgMote(g,(s*29.7)%WIDTH,(s*71.3)%HEIGHT,.6+q()*.5,'#ffffff',.4+q()*.5);}g.restore();bgStreak(g,WIDTH*.42,HEIGHT*.3,78,.5,.5);
   // 薄雲
   for(let i=0;i<5;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;for(let k=0;k<6;k++)bgMist(g,x+(rnd()-.5)*80,y+(rnd()-.5)*30,20+rnd()*26,'#cfe0ff',.18);}
   // 小さな月
   for(const [x,y,r] of [[WIDTH*.72,HEIGHT*.3,16],[WIDTH*.3,HEIGHT*.72,11]]){const mg=g.createRadialGradient(x-r*.4,y-r*.4,1,x,y,r);mg.addColorStop(0,'#fff8e0');mg.addColorStop(1,'#a8b0d8');g.fillStyle=mg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();bgMist(g,x,y,r*3,'#cfe0ff',.3);}
   for(let i=0;i<10;i++)bgGlowStar(g,rnd()*WIDTH,rnd()*HEIGHT,1+rnd(),rnd()<.5?'#ffffff':'#ffe8a8');
   for(let i=0;i<12;i++){const x=60+q()*(WIDTH-120),y=60+q()*(HEIGHT-120),r=3+q()*6,b=g.createRadialGradient(x-r*.3,y-r*.3,r*.2,x,y,r);b.addColorStop(0,'rgba(207,234,255,.02)');b.addColorStop(.75,'rgba(207,234,255,.1)');b.addColorStop(1,'rgba(207,234,255,.5)');g.fillStyle=b;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();bgMist(g,x-r*.35,y-r*.35,r*.4,'#ffffff',.8);} // 夢の泡
   // 壁（床へぼかして溶け込ませる）：濃紺に金の星・三日月・青い真珠
   bgWallBand(g,(W)=>{g.fillStyle='rgba(6,12,60,.45)';g.fillRect(0,0,WIDTH,HEIGHT);
    const star=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();};
    const moon=(x,y,r)=>{g.fillStyle='#ffe07a';g.beginPath();g.arc(x,y,r,-Math.PI*.35,Math.PI*1.05);g.arc(x+r*.45,y-r*.2,r*.85,Math.PI*.98,-Math.PI*.28,true);g.closePath();g.fill();};
    const pearl=(x,y,r)=>{const pg=g.createRadialGradient(x-r*.35,y-r*.35,.5,x,y,r);pg.addColorStop(0,'#ffffff');pg.addColorStop(.4,'#7fd0ff');pg.addColorStop(1,'#1a4ab0');g.fillStyle=pg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
    for(let i=0;i<300;i++){const sd=Math.floor(rnd()*4),u=rnd(),d=4+rnd()**1.6*(W+10);let x,y;if(sd===0){x=u*WIDTH;y=d;}else if(sd===1){x=u*WIDTH;y=HEIGHT-d;}else if(sd===2){x=d;y=u*HEIGHT;}else{x=WIDTH-d;y=u*HEIGHT;}
     const r=rnd();if(r<.4)star(x,y,3+rnd()*4,rnd()<.6?'#ffd860':'#ffffff');else if(r<.75)pearl(x,y,2+rnd()*3.5);else if(r<.85)moon(x,y,4+rnd()*3);else{g.fillStyle='#5ad0ff';bgPoly(g,[[x,y-6],[x+3,y],[x,y+6],[x-3,y]]);g.fill();}}
   },{w:BG_NEW_WALL.nocturne,soft:24});
   bgGrain(g,rnd,6);bgVignette(g,'rgba(2,6,40,.45)',.45);
  }
 },
 // 庭園（モンストのセレナーデのステージを参考に・12/21）：苔むした暗い土と芝に紫の小花が一面に咲き、飛び石の小道とクローバー、
 //   壁は白・桃・橙・紫の花壇と茂み（床へ溶け込む）。散った花びら、羽を休める蝶、光の粒
 garden:{
  base(g,rnd){
   g.fillStyle='#3a4a26';g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<160;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,20+rnd()*60,['#4a5a2c','#2e3a1e','#55663a','#5a4a2c'][Math.floor(rnd()*4)],.4);
   for(let i=0;i<8000;i++){g.fillStyle=rnd()<.5?'rgba(20,30,10,.3)':'rgba(150,180,90,.25)';g.fillRect(rnd()*WIDTH,rnd()*HEIGHT,1.3,1.3);}
   for(let i=0;i<500;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;g.strokeStyle=rnd()<.5?'#6f9a3e':'#8ab44e';g.lineWidth=1;g.beginPath();for(let k=0;k<3;k++){g.moveTo(x+k*1.5,y);g.lineTo(x+k*2-2+(rnd()-.5)*3,y-4-rnd()*4);}g.stroke();}
   // 飛び石の小道
   for(let i=0;i<9;i++){const t=i/8,x=WIDTH*.5+Math.sin(t*5)*110,y=60+t*(HEIGHT-120);g.save();g.translate(x,y);g.rotate(rnd());bgSoft(g,3,()=>{g.fillStyle='rgba(10,16,6,.5)';g.beginPath();g.ellipse(3,4,24,16,0,0,TAU);g.fill();});
    const sg=g.createRadialGradient(-6,-6,2,0,0,24);sg.addColorStop(0,'#c8c8b4');sg.addColorStop(1,'#6e6e5c');g.fillStyle=sg;g.beginPath();g.ellipse(0,0,22,15,0,0,TAU);g.fill();bgBlob(g,6,4,10,'#6f8a3e',.5);g.restore();}
   // クローバー
   for(let i=0;i<40;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;g.fillStyle=rnd()<.5?'#6fa04a':'#5a8a3a';for(let k=0;k<3;k++){const a=k*TAU/3;g.beginPath();g.arc(x+Math.cos(a)*3,y+Math.sin(a)*3,3,0,TAU);g.fill();}}
   // 紫の小花
   const flower=(x,y,s,c1,c2)=>{for(let p=0;p<5;p++){const a=p*TAU/5;const fg=g.createRadialGradient(x+Math.cos(a)*s*.9-s*.2,y+Math.sin(a)*s*.9-s*.2,0,x+Math.cos(a)*s*.9,y+Math.sin(a)*s*.9,s*.75);fg.addColorStop(0,c1);fg.addColorStop(1,c2);g.fillStyle=fg;g.beginPath();g.arc(x+Math.cos(a)*s*.9,y+Math.sin(a)*s*.9,s*.7,0,TAU);g.fill();}g.fillStyle='#ffe36a';g.beginPath();g.arc(x,y,s*.35,0,TAU);g.fill();};
   for(let i=0;i<320;i++)flower(rnd()*WIDTH,rnd()*HEIGHT,1.8+rnd()*1.8,'#e8c8ff','#8a4ad0');
   const q=bgRandom(1219);for(let i=0;i<22;i++)bgFallen(g,50+q()*(WIDTH-100),50+q()*(HEIGHT-100),3.4+q()*1.2,q()*TAU,['#e8c8ff','#ffd0e8','#ffffff'][i%3]); // 散った花びら
   bgButterfly(g,WIDTH*.3,HEIGHT*.36,.6,'#ffffff');bgButterfly(g,WIDTH*.72,HEIGHT*.7,-.5,'#d8b0ff'); // 羽を休める蝶
   for(let i=0;i<30;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*40,'#fff4c0',.08); // 木漏れ日
   // 壁：花壇と茂み（床へぼかして溶け込ませる）
   bgWallBand(g,(W)=>{g.fillStyle='#2a4a22';g.fillRect(0,0,WIDTH,HEIGHT);
    for(let i=0;i<500;i++){const sd=Math.floor(rnd()*4),u=rnd();let x,y;if(sd===0){x=u*WIDTH;y=rnd()*W;}else if(sd===1){x=u*WIDTH;y=HEIGHT-rnd()*W;}else if(sd===2){x=rnd()*W;y=u*HEIGHT;}else{x=WIDTH-rnd()*W;y=u*HEIGHT;}
     g.fillStyle=['#3f6a30','#4f8a3a','#2e5226'][Math.floor(rnd()*3)];g.beginPath();g.ellipse(x,y,5+rnd()*4,3+rnd()*2,rnd()*TAU,0,TAU);g.fill();}
    const cols=[['#ffffff','#d8d8e8'],['#ffd0e8','#e070a8'],['#ffd8a0','#e8902a'],['#e8c8ff','#8a4ad0'],['#fff4a0','#e0b020']];
    for(let i=0;i<660;i++){const sd=Math.floor(rnd()*4),u=rnd();let x,y;if(sd===0){x=u*WIDTH;y=10+rnd()*(W-10);}else if(sd===1){x=u*WIDTH;y=HEIGHT-10-rnd()*(W-10);}else if(sd===2){x=10+rnd()*(W-10);y=u*HEIGHT;}else{x=WIDTH-10-rnd()*(W-10);y=u*HEIGHT;}const [c1,c2]=cols[Math.floor(rnd()*cols.length)];flower(x,y,2.2+rnd()*2,c1,c2);}
   },{w:BG_NEW_WALL.garden,wave:6,soft:12});
   g.save();g.globalCompositeOperation='lighter';for(let i=0;i<26;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.8+q()*.7,'#fff4b0',.3+q()*.4);g.restore(); // 光の粒
   bgGrain(g,rnd,9);bgVignette(g,'rgba(10,20,6,.45)',.45);
  }
 },
 // 夜の繁華街（モンストのクシミタマのステージを参考に・12/21）：雨上がりの濡れた石畳（菱形の敷石・金の目地）にネオンと提灯の光が映り込み、
 //   中央に金の菱形の飾り、壁は明かりの灯る店の並び（窓・のれん・ネオン看板）と赤い提灯の列。ネオンと提灯の光がにじみ、濡れた石畳に光の粒が散る
 nightTown:{
  base(g,rnd){
   g.fillStyle='#1c1410';g.fillRect(0,0,WIDTH,HEIGHT);
   const T=40;g.save();g.translate(WIDTH/2,HEIGHT/2);g.rotate(Math.PI/4);for(let y=-560;y<560;y+=T)for(let x=-560;x<560;x+=T){const v=rnd()*14;g.fillStyle=bgRgb(68+v,52+v*.8,36+v*.6);g.fillRect(x+1.5,y+1.5,T-3,T-3);g.fillStyle='rgba(255,230,180,.06)';g.fillRect(x+1.5,y+1.5,T-3,3);}g.restore();
   g.strokeStyle='rgba(200,160,80,.35)';g.lineWidth=1.2;g.save();g.translate(WIDTH/2,HEIGHT/2);g.rotate(Math.PI/4);for(let k=-560;k<=560;k+=T){g.beginPath();g.moveTo(k,-560);g.lineTo(k,560);g.moveTo(-560,k);g.lineTo(560,k);g.stroke();}g.restore();
   // 中央の金の菱形
   const cx=WIDTH/2,cy=HEIGHT/2;for(let k=4;k>=1;k--){const r=k*44;bgPoly(g,[[cx,cy-r],[cx+r,cy],[cx,cy+r],[cx-r,cy]]);g.fillStyle=k%2?'rgba(120,90,40,.55)':'rgba(70,52,30,.55)';g.fill();g.strokeStyle='rgba(230,190,100,.7)';g.lineWidth=2;g.stroke();}
   // 水たまりと映り込み（ネオン・提灯）
   for(let i=0;i<8;i++){const x=70+rnd()*(WIDTH-140),y=70+rnd()*(HEIGHT-140),r=14+rnd()*24;g.save();g.beginPath();g.ellipse(x,y,r*1.6,r*.7,rnd()*.4,0,TAU);g.clip();const pg=g.createRadialGradient(x,y,0,x,y,r*1.6);pg.addColorStop(0,'rgba(60,50,80,.45)');pg.addColorStop(.8,'rgba(40,34,56,.3)');pg.addColorStop(1,'rgba(255,220,170,.25)');g.fillStyle=pg;g.fillRect(x-r*2,y-r,r*4,r*2);
    for(let k=0;k<3;k++){const col=['#ff4ab0','#4ae0ff','#ffb04a'][Math.floor(rnd()*3)];const lg=g.createLinearGradient(0,y-r,0,y+r);lg.addColorStop(0,col);lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.globalAlpha=.4;g.fillRect(x-r+rnd()*r*1.5,y-r,4+rnd()*8,r*2);}g.globalAlpha=1;g.restore();}
   g.save();g.globalCompositeOperation='lighter';for(const [x,y,col] of NIGHT_NEONS)bgMist(g,x<BG_NEW_WALL.nightTown?BG_NEW_WALL.nightTown+30:x>WIDTH-BG_NEW_WALL.nightTown?WIDTH-BG_NEW_WALL.nightTown-30:x,y<BG_NEW_WALL.nightTown?BG_NEW_WALL.nightTown+30:y>HEIGHT-BG_NEW_WALL.nightTown?HEIGHT-BG_NEW_WALL.nightTown-30:y,70,col,.16);
   for(const [x,y] of NIGHT_LANTERNS){const m=BG_NEW_WALL.nightTown+8;bgMist(g,clamp(x,m,WIDTH-m),clamp(y,m,HEIGHT-m),40,'#ff6a40',.13);}g.restore(); // 床にこぼれる提灯の明かり
   // 壁（床へぼかして溶け込ませる）：店の並び（窓・のれん・ネオン看板）
   bgWallBand(g,(W)=>{g.fillStyle='#120c0a';g.fillRect(0,0,WIDTH,HEIGHT);
    const shop=(x,y,w,h,vertical)=>{const v=rnd()*20;g.fillStyle=bgRgb(40+v,28+v*.7,22+v*.5);g.fillRect(x+1,y+1,w-2,h-2);
     const n=vertical?Math.floor(h/12):Math.floor(w/12);for(let k=0;k<n;k++){if(rnd()<.35)continue;const lit=rnd()<.8;g.fillStyle=lit?(rnd()<.7?'#ffd890':'#ffb060'):'#2a2420';if(vertical)g.fillRect(x+4+rnd()*(w-14),y+4+k*12,8,6);else g.fillRect(x+4+k*12,y+4+rnd()*(h-14),6,8);}
     if(rnd()<.6){g.fillStyle=['#a8182a','#1a3a8a','#e8e0d0'][Math.floor(rnd()*3)];if(vertical)g.fillRect(x+(x<WIDTH/2?w-6:0),y+h*.3,6,h*.4);else g.fillRect(x+w*.3,y+(y<HEIGHT/2?h-6:0),w*.4,6);}};
    for(let x=0;x<WIDTH;){const w=40+rnd()*40;shop(x,0,w,W,false);shop(x+10,HEIGHT-W,w,W,false);x+=w;}for(let y=0;y<HEIGHT;){const h=40+rnd()*40;shop(0,y,W,h,true);shop(WIDTH-W,y+10,W,h,true);y+=h;}
    for(const [x,y,col] of NIGHT_NEONS){g.strokeStyle=col;g.lineWidth=2;g.shadowColor=col;g.shadowBlur=6;g.strokeRect(x-8,y-5,16,10);g.shadowBlur=0;}
   },{w:BG_NEW_WALL.nightTown,soft:6});
   // 提灯：店の軒先（壁の帯の中央）に並べ、ネオン看板と重ねない。紐でつなぎ、下に小さな房
   g.strokeStyle='rgba(20,12,8,.95)';g.lineWidth=1.3;for(const y of [NIGHT_WALL_MID-9,HEIGHT-NIGHT_WALL_MID-9]){g.beginPath();for(let x=0;x<=WIDTH;x+=8)g.lineTo(x,y+Math.sin(x*.1)*1.2);g.stroke();}for(const x of [NIGHT_WALL_MID,WIDTH-NIGHT_WALL_MID]){g.beginPath();g.moveTo(x,NIGHT_WALL_MID);g.lineTo(x,HEIGHT-NIGHT_WALL_MID);g.stroke();}
   for(const [x,y] of NIGHT_LANTERNS){g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(x+1.5,y+2.5,8,8.6,0,0,TAU);g.fill();const lg=g.createRadialGradient(x-1.5,y-1,1,x,y,8.6);lg.addColorStop(0,'#fff0b8');lg.addColorStop(.35,'#ff8a4a');lg.addColorStop(.75,'#d8301e');lg.addColorStop(1,'#8a1410');g.fillStyle=lg;g.beginPath();g.ellipse(x,y,7.4,7.8,0,0,TAU);g.fill();
    g.strokeStyle='rgba(110,14,8,.55)';g.lineWidth=.8;for(const k of [-4,-1.4,1.4,4]){g.beginPath();g.ellipse(x,y+k,Math.sqrt(1-(k/7.8)**2)*7.4,1.3,0,0,Math.PI);g.stroke();}
    g.fillStyle='#2a160c';g.fillRect(x-3.6,y-9,7.2,2.2);g.fillRect(x-3.6,y+6.8,7.2,2.2);g.fillStyle='#f0c050';g.fillRect(x-.6,y+9,1.2,3.4);}
   // ネオンと提灯のにじむ光、濡れた石畳に散る光の粒
   const q=bgRandom(1220);g.save();g.globalCompositeOperation='lighter';for(const [x,y,col] of NIGHT_NEONS)bgMist(g,x,y,26,col,.42);for(const [x,y] of NIGHT_LANTERNS)bgMist(g,x,y,24,'#ff8a50',.38);
   for(let i=0;i<26;i++){const x=q()*WIDTH,y=q()*HEIGHT,c=['#ff9ad0','#9ae8ff','#ffd890'][i%3];bgMist(g,x,y,5+q()*8,c,.16);bgMote(g,x,y,.8+q()*.5,c,.25+q()*.25);}g.restore();
   bgGrain(g,rnd,9);bgVignette(g,'rgba(4,2,8,.55)',.42);
  }
 },
 // 海中（真上から見下ろす・12/21）：澄んだ青緑の水を通して見える海底。白い砂地、深い溝、岩と苔、
 //   真上から見たサンゴ（枝・テーブル・脳サンゴ）、イソギンチャク、海草、ヒトデ。壁は岩とサンゴの密な礁（床へ自然に溶け込む）。
 //   光の網、影を落とす小魚の群れ、泡
 sea:{
  base(g,rnd){
   g.fillStyle='#efe9d2';g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<16;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,60+rnd()*120,rnd()<.5?'#fbf8ec':'#d8ccaa',.4); // 砂の明暗
   for(let i=0;i<5000;i++){g.fillStyle=rnd()<.5?'rgba(255,255,240,.35)':'rgba(120,100,60,.2)';g.fillRect(rnd()*WIDTH,rnd()*HEIGHT,1.2,1.2);}
   // 深い溝（水が濃く見える）
   bgSoft(g,22,()=>{for(let i=0;i<5;i++){g.fillStyle='rgba(0,70,130,.35)';g.beginPath();g.ellipse(rnd()*WIDTH,rnd()*HEIGHT,60+rnd()*90,30+rnd()*50,rnd()*TAU,0,TAU);g.fill();}});
   // 水の色（澄んだ青緑。端ほど深い）：砂地に掛け合わせ、サンゴの色は鮮やかに残す
   g.save();g.globalCompositeOperation='multiply';const wg=g.createRadialGradient(WIDTH/2,HEIGHT/2,80,WIDTH/2,HEIGHT/2,480);wg.addColorStop(0,'#90eef8');wg.addColorStop(.7,'#60d4f0');wg.addColorStop(1,'#3098dc');g.fillStyle=wg;g.fillRect(0,0,WIDTH,HEIGHT);g.restore();
   const shadow=(fn)=>bgSoft(g,5,()=>{g.save();g.translate(6,8);g.fillStyle='rgba(0,40,60,.35)';fn();g.restore();});
   const rock=(x,y,r)=>{const n=7,pts=[];for(let k=0;k<n;k++){const a=k*TAU/n+rnd()*.5,rr=r*(.7+rnd()*.4);pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}
    shadow(()=>{bgPoly(g,pts);g.fill();});const rg=g.createRadialGradient(x-r*.3,y-r*.35,1,x,y,r*1.1);rg.addColorStop(0,'#9aa898');rg.addColorStop(.6,'#5e6e66');rg.addColorStop(1,'#34423e');g.fillStyle=rg;bgPoly(g,pts);g.fill();
    for(let k=0;k<4;k++)bgBlob(g,x+(rnd()-.5)*r,y+(rnd()-.5)*r,r*.4,'#4a8a3a',.45);};
   const branch=(x,y,r,col,tip)=>{shadow(()=>{g.beginPath();g.arc(x,y,r*.8,0,TAU);g.fill();});g.lineCap='round';
    const br=(x0,y0,a,l,w,d)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();if(d>0){br(x1,y1,a-.45-rnd()*.2,l*.7,w*.75,d-1);br(x1,y1,a+.45+rnd()*.2,l*.7,w*.75,d-1);}else{g.fillStyle=tip;g.beginPath();g.arc(x1,y1,w*.7,0,TAU);g.fill();}};
    for(let k=0;k<6;k++)br(x,y,k*TAU/6+rnd()*.4,r*.42,r*.16,2);};
   const table=(x,y,r,col)=>{shadow(()=>{g.beginPath();g.ellipse(x,y,r,r*.85,0,0,TAU);g.fill();});const tg=g.createRadialGradient(x,y,1,x,y,r);tg.addColorStop(0,col);tg.addColorStop(.8,col);tg.addColorStop(1,'rgba(255,255,255,.7)');g.fillStyle=tg;g.beginPath();g.ellipse(x,y,r,r*.85,rnd(),0,TAU);g.fill();
    g.strokeStyle='rgba(0,0,0,.15)';g.lineWidth=1;for(let k=0;k<24;k++){const a=k*TAU/24;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.8);g.stroke();}};
   const brain=(x,y,r)=>{shadow(()=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fill();});const bg2=g.createRadialGradient(x-r*.3,y-r*.3,1,x,y,r);bg2.addColorStop(0,'#e8e0a0');bg2.addColorStop(1,'#8a8a48');g.fillStyle=bg2;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    g.save();g.beginPath();g.arc(x,y,r-1,0,TAU);g.clip();g.strokeStyle='rgba(80,70,30,.55)';g.lineWidth=1.3;for(let k=-r;k<r;k+=4){g.beginPath();for(let q=-r;q<=r;q+=3)g.lineTo(x+q,y+k+Math.sin(q*.5+k)*2);g.stroke();}g.restore();};
   const anemone=(x,y,r,col)=>{for(let k=0;k<22;k++){const a=k*TAU/22+rnd()*.2,l=r*(.7+rnd()*.4);g.strokeStyle=col;g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.5)*l*.6,y+Math.sin(a+.5)*l*.6,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();g.fillStyle='#fff0f8';g.beginPath();g.arc(x+Math.cos(a)*l,y+Math.sin(a)*l,1.3,0,TAU);g.fill();}g.fillStyle='#ffe0a0';g.beginPath();g.arc(x,y,r*.2,0,TAU);g.fill();};
   const grass=(x,y,r)=>{for(let k=0;k<40;k++){const a=rnd()*TAU,d=rnd()*r,l=6+rnd()*8,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d,b=rnd()*TAU;g.strokeStyle=rnd()<.5?'#3f9a4a':'#6ac05a';g.lineWidth=2;g.beginPath();g.moveTo(px,py);g.quadraticCurveTo(px+Math.cos(b)*l*.5+2,py+Math.sin(b)*l*.5,px+Math.cos(b)*l,py+Math.sin(b)*l);g.stroke();}};
   const starfish=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();const a0=rnd()*TAU;for(let k=0;k<10;k++){const a=a0+k*Math.PI/5,rr=k%2?r*.4:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<5;k++){const a=a0+k*TAU/5;g.beginPath();g.arc(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,1,0,TAU);g.fill();}};
   const CC=[['#ff6a8a','#ffe0ea'],['#ff9a4a','#fff0c0'],['#c86aff','#f0e0ff'],['#ffd04a','#fffbe0'],['#4ad0c0','#e0fffa']];
   const inField=()=>[60+rnd()*(WIDTH-120),60+rnd()*(HEIGHT-120)];
   // 床の上の礁（まばらに）
   for(let i=0;i<7;i++){const [x,y]=inField();grass(x,y,24+rnd()*20);}
   for(let i=0;i<6;i++){const [x,y]=inField();rock(x,y,12+rnd()*14);}
   for(let i=0;i<5;i++){const [x,y]=inField(),[c1,c2]=CC[Math.floor(rnd()*CC.length)];branch(x,y,18+rnd()*12,c1,c2);}
   for(let i=0;i<3;i++){const [x,y]=inField();table(x,y,20+rnd()*12,['#5aa88a','#8a9a5a','#4a90a8'][i%3]);}
   for(let i=0;i<3;i++){const [x,y]=inField();brain(x,y,10+rnd()*8);}
   for(let i=0;i<4;i++){const [x,y]=inField();anemone(x,y,10+rnd()*5,['#ff8ad8','#8affd0','#ffb04a'][i%3]);}
   for(let i=0;i<6;i++){const [x,y]=inField();starfish(x,y,6+rnd()*4,['#ff6a3a','#ffb03a','#e04a8a'][i%3]);}
   // 壁：岩とサンゴの密な礁（床へ溶け込む）
   bgWallBand(g,(W)=>{
    const pick=()=>{const sd=Math.floor(rnd()*4),u=rnd(),d=rnd()*W*1.1;if(sd===0)return [u*WIDTH,d];if(sd===1)return [u*WIDTH,HEIGHT-d];if(sd===2)return [d,u*HEIGHT];return [WIDTH-d,u*HEIGHT];};
    for(let i=0;i<90;i++){const [x,y]=pick();rock(x,y,10+rnd()*14);}
    for(let i=0;i<30;i++){const [x,y]=pick();grass(x,y,14+rnd()*10);}
    for(let i=0;i<26;i++){const [x,y]=pick();table(x,y,12+rnd()*12,['#5aa88a','#8a9a5a','#4a90a8','#a8705a'][i%4]);}
    for(let i=0;i<60;i++){const [x,y]=pick(),[c1,c2]=CC[Math.floor(rnd()*CC.length)];branch(x,y,12+rnd()*12,c1,c2);}
    for(let i=0;i<20;i++){const [x,y]=pick();brain(x,y,7+rnd()*7);}
    for(let i=0;i<30;i++){const [x,y]=pick();anemone(x,y,7+rnd()*5,['#ff8ad8','#8affd0','#ffb04a','#c86aff'][i%4]);}
   },{w:BG_NEW_WALL.sea,soft:16});
   // 真上から見た小魚の群れ（海底に影を落とす）と泡
   const q=bgRandom(1221);[[WIDTH*.3,HEIGHT*.3,.5,'#ffd04a'],[WIDTH*.7,HEIGHT*.44,2.5,'#ff8a4a'],[WIDTH*.36,HEIGHT*.76,-.4,'#6ae8ff']].forEach(([cx,cy,dir,col])=>{const fish=[];for(let k=0;k<11;k++)fish.push([((k*37)%5-2)*13+(q()-.5)*8,((k*53)%4-1.5)*12+(q()-.5)*7,dir+(q()-.5)*.35]);
    for(const pass of [0,1])for(const [ox,oy,a] of fish){g.save();g.translate(cx+ox*Math.cos(dir)-oy*Math.sin(dir)+(pass?0:10),cy+ox*Math.sin(dir)+oy*Math.cos(dir)+(pass?0:14));g.rotate(a);g.fillStyle=pass?col:'rgba(0,50,70,.24)';g.globalAlpha=pass?.88:1;g.beginPath();g.ellipse(0,0,6.5,2.6,0,0,TAU);g.fill();g.beginPath();g.moveTo(-5.5,0);g.lineTo(-10,-3.5);g.lineTo(-10,3.5);g.closePath();g.fill();
     if(pass){g.globalAlpha=.45;g.fillStyle='#ffffff';g.beginPath();g.ellipse(.5,-.8,4,.8,0,0,TAU);g.fill();}g.restore();}});
   for(let i=0;i<9;i++){const x=60+q()*(WIDTH-120),y=60+q()*(HEIGHT-120);for(let k=0;k<3;k++){const r=1.2+q()*2.6,px=x+(q()-.5)*16,py=y+(q()-.5)*16;g.strokeStyle='rgba(232,255,255,.6)';g.lineWidth=.9;g.beginPath();g.arc(px,py,r,0,TAU);g.stroke();bgMist(g,px-r*.3,py-r*.3,r*.5,'#ffffff',.8);}}
   g.fillStyle='rgba(0,140,200,.12)';g.fillRect(0,0,WIDTH,HEIGHT); // 全体にうっすら水の色
   bgGlowLayer(g,'sea',.3,'lighter'); // 水面を通った光の網（12/22 水の表現はこの1枚だけ。砂紋の線と2枚重ねをやめた）
   bgGrain(g,rnd,6);
  },
  glow(g,rnd){ // 光の網（コースティクス）：ゆるく歪ませた網目の境目だけを明るくする。線どうしは重ならない
   const S=2,w=WIDTH/S,h=HEIGHT/S,cell=31,nx=Math.ceil(w/cell)+4,ny=Math.ceil(h/cell)+4,pts=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)pts.push([(i-1.5+rnd()*.9)*cell,(j-1.5+rnd()*.9)*cell]);
   const c=document.createElement('canvas');c.width=w;c.height=h;const l=c.getContext('2d'),id=l.createImageData(w,h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x+Math.sin(y*.06)*5+Math.sin(x*.045+y*.03)*4,v=y+Math.sin(x*.055+1)*5+Math.sin(y*.04-x*.03)*4,ci=Math.floor(u/cell)+1,cj=Math.floor(v/cell)+1;let a=1e9,b=1e9;
    for(let j=Math.max(0,cj-2);j<=Math.min(ny-1,cj+2);j++)for(let i=Math.max(0,ci-2);i<=Math.min(nx-1,ci+2);i++){const p=pts[j*nx+i],d=Math.hypot(p[0]-u,p[1]-v);if(d<a){b=a;a=d;}else if(d<b)b=d;}
    const e=b-a,k=y*w+x<<2;id.data[k]=226;id.data[k+1]=255;id.data[k+2]=255;id.data[k+3]=255*(.6+.4*Math.sin(x*.05+y*.02+1)*Math.sin(y*.045-x*.015))*(.7*Math.exp(-e*.95)+.3*Math.exp(-e*.2));}
   l.putImageData(id,0,0);g.imageSmoothingQuality='high';g.drawImage(c,0,0,WIDTH,HEIGHT);
  }
 },
 // ラボ：薄暗く危険そうな怪しい実験施設。鉄板と排水の格子の床、かすれた警告線とバイオハザードの印、緑に光る薬液のこぼれ、床を這うケーブル、
 //   丸い標本槽（上から）。壁は配管・計器・換気口と黄黒の警告ストライプ。赤い警告灯の光がにじみ、薬液が泡立ち、切れたケーブルが火花を散らす
 lab:{
  base(g,rnd){
   g.fillStyle='#1a1f22';g.fillRect(0,0,WIDTH,HEIGHT);
   const P=80;for(let y=0;y<HEIGHT;y+=P)for(let x=0;x<WIDTH;x+=P){const v=rnd()*10;const pg=g.createLinearGradient(x,y,x+P,y+P);pg.addColorStop(0,bgRgb(52+v,58+v,60+v));pg.addColorStop(1,bgRgb(34+v,38+v,40+v));g.fillStyle=pg;g.fillRect(x+1,y+1,P-2,P-2);
    g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1.5;g.strokeRect(x+1,y+1,P-2,P-2);g.fillStyle='#5a6266';for(const [a,b] of [[6,6],[P-6,6],[6,P-6],[P-6,P-6]]){g.beginPath();g.arc(x+a,y+b,2,0,TAU);g.fill();}
    if(rnd()<.18){g.fillStyle='#0c0f10';g.fillRect(x+16,y+16,P-32,P-32);g.strokeStyle='#4a5256';g.lineWidth=2;for(let k=x+20;k<x+P-16;k+=6){g.beginPath();g.moveTo(k,y+16);g.lineTo(k,y+P-16);g.stroke();}}
    for(let k=0;k<3;k++){g.strokeStyle='rgba(200,210,215,.06)';g.lineWidth=1;g.beginPath();const sx=x+rnd()*P,sy=y+rnd()*P;g.moveTo(sx,sy);g.lineTo(sx+(rnd()-.5)*40,sy+(rnd()-.5)*40);g.stroke();}}
   for(let i=0;i<12;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*60,'#2a1a10',.4); // 錆としみ
   // かすれた警告線
   const hazard=(x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha=.55;g.fillStyle='#d8b020';g.fillRect(x,y,w,h);g.fillStyle='#16191d';for(let k=-h;k<w+h;k+=18){bgPoly(g,[[x+k,y+h],[x+k+9,y],[x+k+18,y],[x+k+9,y+h]]);g.fill();}g.restore();for(let k=0;k<20;k++){g.fillStyle='rgba(26,31,34,.7)';g.fillRect(x+rnd()*w,y+rnd()*h,4+rnd()*10,2+rnd()*4);}};
   hazard(BG_NEW_WALL.lab+30,HEIGHT*.3,WIDTH-BG_NEW_WALL.lab*2-60,10);hazard(BG_NEW_WALL.lab+30,HEIGHT*.72,WIDTH-BG_NEW_WALL.lab*2-60,10);
   // バイオハザードの印
   const bio=(x,y,r)=>{g.save();g.globalAlpha=.4;g.strokeStyle='#d8b020';g.lineWidth=r*.16;for(let k=0;k<3;k++){const a=-Math.PI/2+k*TAU/3;g.beginPath();g.arc(x+Math.cos(a)*r*.45,y+Math.sin(a)*r*.45,r*.42,0,TAU);g.stroke();}g.beginPath();g.arc(x,y,r*.62,0,TAU);g.stroke();g.restore();};
   bio(WIDTH*.5,HEIGHT*.5,70);bio(WIDTH*.2,HEIGHT*.86,26);bio(WIDTH*.8,HEIGHT*.14,26);
   // 床を這うケーブル
   for(let i=0;i<5;i++){const y0=rnd()*HEIGHT;g.strokeStyle=['#1a1a1a','#3a1414','#14203a'][i%3];g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(0,y0);g.bezierCurveTo(WIDTH*.3,y0+(rnd()-.5)*200,WIDTH*.6,y0+(rnd()-.5)*200,WIDTH,y0+(rnd()-.5)*100);g.stroke();g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.stroke();}
   // 緑に光る薬液のこぼれ
   for(const [x,y,r] of LAB_SPILLS){const n=12,pts=[];for(let k=0;k<n;k++){const a=k*TAU/n,rr=r*(.6+rnd()*.5);pts.push([x+Math.cos(a)*rr*1.3,y+Math.sin(a)*rr]);}bgPoly(g,pts);const sg=g.createRadialGradient(x,y,2,x,y,r*1.2);sg.addColorStop(0,'#c8ff6a');sg.addColorStop(.6,'#5ad02a');sg.addColorStop(1,'#1a5a10');g.fillStyle=sg;g.fill();g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,r*2.4,'#6aff3a',.25);g.restore();}
   // 薬液の照り返しと泡、切れたケーブルの火花
   const q=bgRandom(1222);g.save();g.globalCompositeOperation='lighter';for(const [x,y,r] of LAB_SPILLS){bgMist(g,x,y,r*2,'#78ff50',.24);for(let k=0;k<6;k++){g.strokeStyle='rgba(216,255,154,.65)';g.lineWidth=.9;g.beginPath();g.arc(x+(q()-.5)*r*1.1,y+(q()-.5)*r*.8,1+q()*2.4,0,TAU);g.stroke();}}
   const kx=WIDTH*.79,ky=HEIGHT*.4;bgMist(g,kx,ky,34,'#ffc860',.3);bgMist(g,kx,ky,7,'#fff6d0',.9);g.strokeStyle='#fff0a0';for(let k=0;k<11;k++){const a=-2.4+q()*2.6,l=7+q()*18;g.globalAlpha=.35+q()*.5;g.lineWidth=.6+q()*.6;g.beginPath();g.moveTo(kx+Math.cos(a)*3,ky+Math.sin(a)*3);g.quadraticCurveTo(kx+Math.cos(a)*l*.6,ky+Math.sin(a)*l*.6,kx+Math.cos(a)*l,ky+Math.sin(a)*l+l*.22);g.stroke();}g.restore();
   g.lineCap='round';for(const [c,w] of [['#0c0d0e',5],['#3a1414',3.4]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(WIDTH,ky+44);g.bezierCurveTo(WIDTH-40,ky+46,kx+42,ky+30,kx+3,ky+2);g.stroke();}
   // 丸い標本槽（上から）
   for(const [x,y] of [[BG_NEW_WALL.lab+46,BG_NEW_WALL.lab+46],[WIDTH-BG_NEW_WALL.lab-46,HEIGHT-BG_NEW_WALL.lab-46]]){bgSoft(g,5,()=>{g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.arc(x+6,y+8,40,0,TAU);g.fill();});
    const rg=g.createLinearGradient(x-40,y-40,x+40,y+40);rg.addColorStop(0,'#9aa4a8');rg.addColorStop(1,'#3a4246');g.fillStyle=rg;g.beginPath();g.arc(x,y,40,0,TAU);g.fill();
    const lg=g.createRadialGradient(x-8,y-8,2,x,y,32);lg.addColorStop(0,'#c8ffb0');lg.addColorStop(.6,'#3ab04a');lg.addColorStop(1,'#0a3a14');g.fillStyle=lg;g.beginPath();g.arc(x,y,32,0,TAU);g.fill();
    g.fillStyle='rgba(10,30,14,.7)';g.beginPath();g.ellipse(x+2,y+2,10,16,.4,0,TAU);g.fill();g.beginPath();g.arc(x-3,y-12,7,0,TAU);g.fill(); // 中の影
    g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.beginPath();g.arc(x,y,30,Math.PI*1.1,Math.PI*1.5);g.stroke();for(let k=0;k<8;k++){const a=k*TAU/8;g.fillStyle='#2a3236';g.beginPath();g.arc(x+Math.cos(a)*36,y+Math.sin(a)*36,2.2,0,TAU);g.fill();}}
   // 割れたガラス片
   for(let i=0;i<24;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT,s=2+rnd()*5;bgPoly(g,[[x,y-s],[x+s*.8,y+s*.4],[x-s*.5,y+s*.6]]);g.fillStyle='rgba(200,230,240,.35)';g.fill();}
   // 壁（床へぼかして溶け込ませる）：配管・計器・換気口と警告ストライプ
   bgWallBand(g,(W)=>{g.fillStyle='#24292c';g.fillRect(0,0,WIDTH,HEIGHT);
    for(const side of [0,1]){const y=side?HEIGHT-W:0,x=side?WIDTH-W:0;
     for(const yy of [y+5,y+16,y+27]){const pg=g.createLinearGradient(0,yy,0,yy+7);pg.addColorStop(0,'#7a8488');pg.addColorStop(.5,'#c0c8cc');pg.addColorStop(1,'#3a4246');g.fillStyle=pg;g.fillRect(0,yy,WIDTH,7);}
     for(const xx of [x+5,x+16,x+27]){const pg=g.createLinearGradient(xx,0,xx+7,0);pg.addColorStop(0,'#7a8488');pg.addColorStop(.5,'#c0c8cc');pg.addColorStop(1,'#3a4246');g.fillStyle=pg;g.fillRect(xx,0,7,HEIGHT);}}
    for(let x=40;x<WIDTH-30;x+=70)for(const y of [0,HEIGHT-W]){g.fillStyle='#4a5256';g.fillRect(x-4,y,8,W);g.fillStyle='#1a1f22';g.beginPath();g.arc(x+20,y+W/2,8,0,TAU);g.fill();g.strokeStyle='#8a9498';g.lineWidth=1.5;g.stroke();g.strokeStyle='#e04a3a';g.beginPath();g.moveTo(x+20,y+W/2);g.lineTo(x+25,y+W/2-4);g.stroke();}
    for(let y=60;y<HEIGHT-30;y+=90)for(const x of [0,WIDTH-W]){g.fillStyle='#14181a';g.fillRect(x+3,y,W-6,30);g.strokeStyle='#5a6266';g.lineWidth=1;for(let k=y+4;k<y+28;k+=5){g.beginPath();g.moveTo(x+5,k);g.lineTo(x+W-5,k);g.stroke();}}
    const stripe=(x,y,w,h)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#e0b820';g.fillRect(x,y,w,h);g.fillStyle='#16191d';for(let k=-30;k<Math.max(w,h)+30;k+=14){if(w>h)bgPoly(g,[[x+k,y+h],[x+k+7,y],[x+k+14,y],[x+k+7,y+h]]);else bgPoly(g,[[x,y+k],[x+w,y+k+7],[x+w,y+k+14],[x,y+k+7]]);g.fill();}g.restore();};
    stripe(0,W-5,WIDTH,5);stripe(0,HEIGHT-W,WIDTH,5);stripe(W-5,0,5,HEIGHT);stripe(WIDTH-W,0,5,HEIGHT);
    for(const [x,y] of LAB_ALARMS){g.fillStyle='#3a0a0a';g.beginPath();g.arc(x,y,8,0,TAU);g.fill();g.fillStyle='#a01a1a';g.beginPath();g.arc(x,y,5.5,0,TAU);g.fill();}
   },{w:BG_NEW_WALL.lab,soft:8});
   bgGrain(g,rnd,11);bgVignette(g,'rgba(0,0,0,.72)',.36);
   g.save();g.globalCompositeOperation='lighter';for(const [x,y] of LAB_ALARMS){bgMist(g,x,y,150,'#ff2a1a',.2);bgMist(g,x,y,42,'#ff3a28',.3);bgMist(g,x,y,14,'#ff8a70',.85);}g.restore(); // 警告灯の赤い光が壁と床ににじむ
  }
 },
 // 輝く街（12/22。モンストのロヴァーのステージを参考に）：緑のれんがの街道と、欠けた所からあふれる黄金の光（下に黄金のれんが道がのぞく）。
 //   青銅色の縁石、壊れた木箱と車輪、散らばる紙。左右は黄緑の街灯・ガラスの丸い灯り・光る窓が並ぶ翠の街。黒地に黄緑の縁の壁は、縁が四角い粒にほどける
 shiningCity:{
  base(g,rnd){
   const L=92,R=WIDTH-92,BH=30;
   g.fillStyle='#17372f';g.fillRect(0,0,WIDTH,HEIGHT);
   // 街道の両わきの石畳（暗い翠）
   for(let y=0,row=0;y<HEIGHT;y+=37,row++)for(let x=-(row%2)*22;x<WIDTH;x+=44){const v=rnd()*16;g.fillStyle=bgRgb(24+v*.5,62+v,54+v*.8);g.fillRect(x+1,y+1,42,35);g.fillStyle='rgba(150,230,190,.06)';g.fillRect(x+1,y+1,42,2);}
   // れんがの街道：角の丸い緑のれんが。一部だけ金や明るい緑の縁
   const brick=(x,y,w,h,c,edge)=>{g.beginPath();g.roundRect(x+1.5,y+1.5,w-3,h-3,5);const s=g.createLinearGradient(x,y,x,y+h);s.addColorStop(0,bgRgb(c[0]+14,c[1]+16,c[2]+14));s.addColorStop(1,bgRgb(...c));g.fillStyle=s;g.fill();g.strokeStyle=edge;g.lineWidth=1.1;g.stroke();};
   const courses=(fn)=>{for(let y=-4,row=0;y<HEIGHT;y+=BH,row++){let x=L-(row%2)*26;while(x<R){const w=52;fn(Math.max(x,L),y,Math.min(x+w,R)-Math.max(x,L));x+=w;}}};
   g.fillStyle='#1d4a3d';g.fillRect(L,0,R-L,HEIGHT);
   courses((x,y,w)=>{if(w<8)return;const v=rnd()*22,r=rnd();brick(x,y,w,BH,r<.07?[70,96,92]:[36+v*.7,88+v,70+v*.7],r>.86?'rgba(214,190,90,.6)':r>.7?'rgba(140,220,180,.5)':'rgba(12,42,34,.8)');});
   for(let i=0;i<30;i++)bgMist(g,L+rnd()*(R-L),rnd()*HEIGHT,30+rnd()*70,rnd()<.45?'#6ed0a0':'#0a2a22',.13);
   // 欠けた所：四角い粒の縁から黄金の光があふれ、下に黄金のれんが道がのぞく
   const gold=(cells,cx,cy,r,a=.4)=>{g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,cy,r*1.9,'#d8c040',a*.5);g.restore();
    bgPixelPatch(g,cells,8,()=>{const s=g.createLinearGradient(cx-r,cy-r,cx+r,cy+r);s.addColorStop(0,'#efe6a0');s.addColorStop(.5,'#d6b850');s.addColorStop(1,'#b8963a');g.fillStyle=s;g.fillRect(0,0,WIDTH,HEIGHT);
     for(let y=-4,row=0;y<HEIGHT;y+=15,row++)for(let x=(row%2)*-13;x<WIDTH;x+=26){if(Math.abs(y-cy)>r*1.6)break;const v=rnd();if(v<.55)continue;g.fillStyle=v<.8?'rgba(255,250,200,.4)':'rgba(130,96,30,.28)';g.fillRect(x+.8,y+.8,24.4,13.4);}
     bgMist(g,cx,cy,r,'#fffbd8',.4);},{shade:'rgba(86,64,10,.5)',rim:'#fff7b0',depth:4});
    for(let i=0;i<cells.size*.1+5;i++){const [a0,b0]=[...cells][Math.floor(rnd()*cells.size)].split(',').map(Number),s=3+rnd()*5,x=a0*8+(rnd()-.5)*46,y=b0*8+(rnd()-.5)*46;g.fillStyle='rgba(250,236,140,'+(.35+rnd()*.5)+')';g.fillRect(x,y,s,s);}}; // ほどけて飛ぶ粒
   // 街道を斜めに横切る大きな黄金の帯
   const band=new Set();for(let k=0;k<=10;k++){const t=k/10,x=104+t*400,y=118+t*250+Math.sin(t*5)*26;for(const c of bgPixelCells(rnd,x,y,46-t*8,34-t*6,8))band.add(c);}
   for(const c of band){const x=+c.split(',')[0]*8;if(x<L-14||x>R+6)band.delete(c);}
   gold(band,304,240,230,.5);
   const left=new Set();for(let i=0;i<34;i++){const t=rnd(),row=Math.round((118+t*250+(rnd()-.5)*76+4)/BH),x=L-(row%2)*26+Math.round((40+t*350+(rnd()-.5)*80)/52)*52,y=row*BH-4;if(x<L||x+52>R||left.has(x+','+y))continue;left.add(x+','+y);const v=rnd()*12;g.fillStyle='rgba(60,44,8,.35)';g.beginPath();g.roundRect(x+3,y+5,49,BH-3,5);g.fill();if(rnd()<.3){brick(x,y,52,BH,[176,150,72],'rgba(255,240,170,.8)');}else brick(x,y,52,BH,[30+v,66+v,54+v],'rgba(12,36,28,.9)');} // 光の中に残ったれんが
   for(const [x,y,rx,ry] of [[176,560,54,40],[430,96,28,14],[424,622,38,12],[214,448,26,11],[470,470,22,16]])gold(bgPixelCells(rnd,x,y,rx,ry,8),x,y,Math.max(rx,ry));
   // 壊れた木箱・車輪・板（真上やや手前から）
   const plank=(x,y,len,w,a,c='#7a6a34')=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(8,24,16,.4)';g.fillRect(-len/2+3,-w/2+4,len,w);const s=g.createLinearGradient(0,-w/2,0,w/2);s.addColorStop(0,'#a8944c');s.addColorStop(.25,c);s.addColorStop(1,'#4c4220');g.fillStyle=s;g.beginPath();g.moveTo(-len/2,-w/2);g.lineTo(len/2,-w/2+1);g.lineTo(len/2-4,0);g.lineTo(len/2+2,w/2);g.lineTo(-len/2+3,w/2);g.closePath();g.fill();g.strokeStyle='rgba(30,26,10,.6)';g.lineWidth=.9;g.stroke();g.beginPath();g.moveTo(-len/2+6,0);g.lineTo(len/2-8,-w*.1);g.stroke();g.fillStyle='#2c2810';for(const k of [-1,1]){g.beginPath();g.arc(k*(len/2-7),0,1.1,0,TAU);g.fill();}g.restore();};
   const pebble=(x,y,r)=>stoneChunk(g,rnd,x,y,r,'#3f6256');
   {const x=172,y=556;bgSoft(g,6,()=>{g.fillStyle='rgba(8,24,16,.5)';g.beginPath();g.ellipse(x,y+14,50,28,0,0,TAU);g.fill();});
    bgPoly(g,[[x-42,y-10],[x+4,y-32],[x+46,y-8],[x-2,y+16]]);g.fillStyle='#262410';g.fill(); // 箱の中
    for(const [p,q0] of [[[x-42,y-10],[x+4,y-32]],[[x+4,y-32],[x+46,y-8]]])plank((p[0]+q0[0])/2,(p[1]+q0[1])/2,52,8,Math.atan2(q0[1]-p[1],q0[0]-p[0]));
    for(let k=0;k<3;k++){for(const [p,q0] of [[[x-42,y-10],[x-2,y+16]],[[x-2,y+16],[x+46,y-8]]]){const a=Math.atan2(q0[1]-p[1],q0[0]-p[0]);plank((p[0]+q0[0])/2,(p[1]+q0[1])/2+4+k*10,Math.hypot(q0[0]-p[0],q0[1]-p[1])+2,9,a,k%2?'#6c5c2c':'#7f6f38');}}
    plank(x+6,y-10,46,8,-1.1);plank(x-10,y-16,40,7,.7);plank(x+76,y+28,54,9,.8);plank(x-60,y+24,36,8,-.7);plank(x+50,y-46,60,9,.06);
    for(let i=0;i<9;i++)pebble(x+(rnd()-.5)*150,y+(rnd()-.2)*70,3+rnd()*8);}
   {const x=446,y=142,r=34;const wheel=(ox,oy,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x+ox,y+oy,r,r*.86,.3,0,TAU);g.stroke();g.lineWidth=w*.6;for(let k=0;k<8;k++){if(k===5)continue;const a=k*TAU/8+.2;g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(a)*r,y+oy+Math.sin(a)*r*.86);g.stroke();}};
    wheel(4,7,'rgba(8,24,16,.45)',6);wheel(0,0,'#54491f',6.5);wheel(-.8,-.8,'#97833f',3.2);g.fillStyle='#6c5c2c';g.beginPath();g.arc(x,y,6.5,0,TAU);g.fill();g.strokeStyle='#b8a35a';g.lineWidth=1.4;g.stroke();
    plank(x-58,y+16,54,9,-.5);plank(x-34,y+46,44,8,.35);plank(x+34,y+42,34,8,1.2);for(let i=0;i<8;i++)pebble(x+(rnd()-.5)*140,y+20+rnd()*46,3+rnd()*7);}
   // 散らばる紙
   for(const [cx,cy] of [[420,556],[132,380],[290,664]])for(let i=0;i<5;i++){const x=cx+(rnd()-.5)*78,y=cy+(rnd()-.5)*50,s=8+rnd()*8;g.save();g.translate(x,y);g.rotate(rnd()*TAU);g.fillStyle='rgba(6,24,18,.3)';g.fillRect(-s+2,-s*.7+3,s*2,s*1.4);bgPoly(g,[[-s,-s*.7],[s*.7,-s*.7],[s,-s*.3],[s*.9,s*.7],[-s*.3,s*.6],[-s,s*.75]]);g.fillStyle=rnd()<.5?'#8fa07c':'#7a8c6e';g.fill();g.strokeStyle='rgba(40,60,44,.5)';g.lineWidth=.8;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(-s*.7,k*s*.22);g.lineTo(s*(.2+rnd()*.4),k*s*.22);g.stroke();}g.restore();}
   // 青銅色の縁石
   for(const x of [L-15,R+1]){const s=g.createLinearGradient(x,0,x+14,0);s.addColorStop(0,'#1c5a4a');s.addColorStop(.35,'#5aa88a');s.addColorStop(.6,'#357a64');s.addColorStop(1,'#123c32');g.fillStyle='rgba(4,20,14,.45)';g.fillRect(x-3,0,20,HEIGHT);g.fillStyle=s;g.fillRect(x,0,14,HEIGHT);
    for(let y=60;y<HEIGHT;y+=150){g.fillStyle='#0c2a22';g.fillRect(x,y,14,2);g.fillStyle='rgba(170,240,205,.6)';g.fillRect(x,y+2,14,1.2);for(let k=0;k<3;k++){g.fillStyle='#143c32';bgPoly(g,[[x+(k%2?14:0),y-14-k*9],[x+(k%2?8:6),y-8-k*9],[x+(k%2?14:0),y-3-k*9]]);g.fill();}}
    for(let k=0;k<60;k++){g.fillStyle=rnd()<.5?'rgba(160,240,200,.22)':'rgba(6,30,22,.3)';g.fillRect(x+rnd()*13,rnd()*HEIGHT,1+rnd()*3,2+rnd()*10);}}
   // 左右の翠の街：黒地に黄緑の縁、光る窓、丸いガラスの灯り、黄緑の街灯（右は左右反転）
   for(const side of [0,1]){g.save();if(side){g.translate(WIDTH,0);g.scale(-1,1);}
    const prof=[];for(let y=0;y<HEIGHT;y+=8)prof.push(30+Math.round((Math.sin(y*.031+side*2)*7+(rnd()-.5)*9)/6)*6);
    g.beginPath();g.moveTo(0,0);prof.forEach((w,i)=>{g.lineTo(w,i*8);g.lineTo(w,i*8+8);});g.lineTo(0,HEIGHT);g.closePath();const s=g.createLinearGradient(0,0,44,0);s.addColorStop(0,'#0e3a30');s.addColorStop(1,'#061812');
    g.save();g.shadowColor='#6aff6a';g.shadowBlur=12;g.fillStyle=s;g.fill();g.restore();g.strokeStyle='rgba(130,240,90,.75)';g.lineWidth=1.3;g.stroke();
    for(let y=-20;y<HEIGHT;y+=148){ // 建物：緑の柱・光る窓・色の灯り
     for(let k=0;k<4;k++){const h=54+rnd()*26,x=2+k*7.5,c=['#2f7a2c','#4c9a34','#235c2a','#6ab83c'][k];const p=g.createLinearGradient(x,0,x+6.5,0);p.addColorStop(0,c);p.addColorStop(.4,'#7cc048');p.addColorStop(1,'#123a1a');g.fillStyle=p;g.fillRect(x,y+36+k*5,6.5,h);g.fillStyle='#0a2014';g.fillRect(x,y+36+k*5+h,6.5,3);}
     g.save();g.globalCompositeOperation='lighter';for(const [yy,h,c] of [[y+20,26,'#ff9a2a'],[y+128,20,'#3ad8ff'],[y+104,16,'#ffd24a']]){g.fillStyle=c;g.globalAlpha=.75;g.fillRect(4+rnd()*3,yy,4,h);g.globalAlpha=1;bgMist(g,7,yy+h/2,22,c,.35);}g.restore();
     const oy=y+16,ox=15;bgBlob(g,ox,oy+3,20,'#02100c',.6);const o=g.createRadialGradient(ox-5,oy-6,1,ox,oy,15);o.addColorStop(0,'#f0fff8');o.addColorStop(.35,'#7ae0c0');o.addColorStop(.8,'#1f7a6a');o.addColorStop(1,'#0c3a34');g.fillStyle=o;g.beginPath();g.arc(ox,oy,14,0,TAU);g.fill();g.strokeStyle='#b8d870';g.lineWidth=1.8;g.stroke();
     for(const [lx,ly,r] of [[30,y+74,8],[24,y+112,6],[34,y+44,5.5]]){g.strokeStyle='#0a1c12';g.lineWidth=2;g.beginPath();g.moveTo(4,ly+10);g.quadraticCurveTo(lx-8,ly+12,lx,ly);g.stroke();
      g.save();g.globalCompositeOperation='lighter';bgMist(g,lx,ly,r*6,'#a8f03a',.24);g.restore();const b=g.createRadialGradient(lx-r*.3,ly-r*.3,.5,lx,ly,r);b.addColorStop(0,'#fdffe0');b.addColorStop(.5,'#d8f860');b.addColorStop(1,'#7ac020');g.fillStyle=b;g.beginPath();for(let k=0;k<24;k++){const a=k*TAU/24,rr=k%3?r:r*1.5;g.lineTo(lx+Math.cos(a)*rr,ly+Math.sin(a)*rr);}g.closePath();g.fill();}}
    for(let i=0;i<34;i++){const x=34+rnd()**2*36,s0=2+rnd()*4;g.fillStyle=rnd()<.7?'rgba(8,30,22,.9)':'rgba(150,240,90,.7)';g.fillRect(x,rnd()*HEIGHT,s0,s0);}g.restore();}
   // 奥と手前：霞んだ翠の塔の並び
   for(const bottom of [0,1]){g.save();if(bottom){const sky=g.createLinearGradient(0,HEIGHT,0,HEIGHT-34);sky.addColorStop(0,'rgba(196,246,176,.95)');sky.addColorStop(1,'rgba(90,180,130,0)');g.fillStyle=sky;g.fillRect(0,HEIGHT-34,WIDTH,34);g.translate(0,HEIGHT);}else{const sky=g.createLinearGradient(0,0,0,34);sky.addColorStop(0,'#5cb488');sky.addColorStop(1,'#d2f6b4');g.fillStyle=sky;g.fillRect(0,0,WIDTH,34);g.translate(0,34);}g.scale(1,-1);
    for(let x=-6;x<WIDTH;){const w=12+rnd()*22,h=12+rnd()*15,c=rnd()<.5?'#1c5a44':'#2c7a58';g.fillStyle=c;bgPoly(g,[[x,0],[x,h*.7],[x+w*.32,h*.8],[x+w*.5,h+6],[x+w*.68,h*.8],[x+w,h*.7],[x+w,0]]);g.fill();g.strokeStyle='rgba(190,255,150,.55)';g.lineWidth=.9;g.stroke();for(let k=0;k<3;k++)if(rnd()<.7){g.fillStyle=rnd()<.7?'#f4ff9a':'#ffd060';g.fillRect(x+w*.25+k*w*.2,3+rnd()*h*.4,2,3);}x+=w+1;}g.restore();}
   {const s=g.createLinearGradient(0,32,0,60);s.addColorStop(0,'rgba(3,20,14,.55)');s.addColorStop(1,'rgba(3,20,14,0)');g.fillStyle=s;g.fillRect(0,38,WIDTH,22);const e=g.createLinearGradient(0,32,0,39);e.addColorStop(0,'#7cc8a4');e.addColorStop(1,'#1c5a4a');g.fillStyle=e;g.fillRect(0,32,WIDTH,7);} // 奥の街並みの手前の縁石
   // 石畳にこぼれる灯り、きらめく光の粒
   g.save();g.globalCompositeOperation='lighter';for(let y=40;y<HEIGHT;y+=148)for(const x of [62,WIDTH-62])bgMist(g,x,y+14,74,'#8adc4a',.16);
   for(const [x,y,s] of [[248,92,12],[400,436,9],[232,610,8],[356,520,11],[144,230,8],[486,300,9]]){bgMist(g,x,y,s*3.4,'#f0f8b0',.42);g.fillStyle='rgba(248,252,206,.85)';g.beginPath();for(let k=0;k<16;k++){const a=k*TAU/16,rr=k%2?s*.42:(k%4?s*.72:s*1.15);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();}
   const q=bgRandom(1223);for(let i=0;i<40;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.6+q()*.9,i%3?'#e8ffa0':'#ffe890',.35+q()*.5);g.restore();
   bgGrain(g,rnd,8);bgVignette(g,'rgba(2,16,12,.5)',.46);
  }
 },
 // 禁忌の深淵（12/22。モンストの阿頼耶のステージを参考に）：青黒い岩床に青緑のひびが走る深い底。斜めに走る暗い谷（縁が光り、底に丸石）、
 //   ふり注ぐ光のかけら。壁は青緑の光がしぶきのように這い上がる岩と、ところどころに咲く白い花
 abyss:{
  base(g,rnd){
   const lit=(x,y)=>.5+.5*Math.sin(x*.013+y*.009+.6)*Math.sin(y*.012-x*.006+1.2);
   bgCells(g,rnd,58,9,(e,v,x,y)=>{const s=lit(x,y),l=Math.exp(-e*.55)*(.12+.6*s*s),b=Math.min(1,e/9),k=.72+.4*s;return [(24+v*9+b*6)*k+l*56,(42+v*11+b*8)*k+l*136,(54+v*11+b*9)*k+l*146,1];});
   bgCells(g,rnd,23,6,(e,v,x,y)=>{const s=lit(x+140,y-60),l=Math.exp(-e*1.1);return e<4?[110+80*s,205+30*s,215+30*s,l*(.05+.4*s*s*s)]:[v<.5?0:120,v<.5?10:190,v<.5?20:200,.045];});
   for(let i=0;i<26;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,40+rnd()*90,rnd()<.4?'#3fa3ae':'#05131a',.12);
   // 光る縁：濃さと太さをゆらし、ところどころ途切れさせる（一様なネオンの線に見せない）
   const veil=(q,c,al)=>{const p=rnd()*9;g.lineCap='butt';for(let i=1;i<q.length;i++){const n=.5+.5*Math.sin(i*.31+p)*Math.sin(i*.117+p*2)+(rnd()-.5)*.4;if(n<.16)continue;g.strokeStyle='rgba('+c+','+Math.min(1,al*n)+')';g.lineWidth=.6+n*1.5;g.beginPath();g.moveTo(...q[i-1]);g.lineTo(...q[i]);g.stroke();}};
   // 斜めの谷：ぎざぎざの縁が光り、底に暗い丸石が沈む
   const gorge=(x0,y0,x1,y1,w)=>{const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,a=[],b=[],p=rnd()*9;for(let t=0;t<=L;t+=7){const m=Math.sin(t*.012+p)*26,h=w*(.7+.3*Math.sin(t*.021+p*2)),j=()=>(rnd()-.5)*9;const cx=x0+ux*t-uy*m,cy=y0+uy*t+ux*m,ha=h+j(),hb=h+j();a.push([cx-uy*ha,cy+ux*ha]);b.push([cx+uy*hb,cy-ux*hb]);}
    const all=[...a,...[...b].reverse()],line=(q)=>{g.beginPath();q.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
    g.save();bgPoly(g,all);g.clip();g.fillStyle='rgba(7,18,26,.86)';g.fillRect(0,0,WIDTH,HEIGHT);
    for(let i=0;i<L*w/95;i++){const t=rnd()*L,o=(rnd()-.5)*2.4*w,x=x0+ux*t-uy*(o+Math.sin(t*.012+p)*26),y=y0+uy*t+ux*(o+Math.sin(t*.012+p)*26),r=3+rnd()**2*11,v=rnd()*14,s=g.createRadialGradient(x-r*.3,y-r*.4,.5,x,y,r*1.1);s.addColorStop(0,bgRgb(34+v,58+v,72+v));s.addColorStop(.7,bgRgb(17+v*.6,32+v*.6,42+v*.6));s.addColorStop(1,'#081219');g.fillStyle=s;g.beginPath();g.ellipse(x,y,r,r*(.62+rnd()*.3),rnd()*3,0,TAU);g.fill();}
    bgSoft(g,7,()=>{g.strokeStyle='rgba(2,8,14,.85)';g.lineWidth=20;line(b);g.lineWidth=9;line(a);});g.restore();
    g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';bgSoft(g,8,()=>{g.strokeStyle='rgba(40,170,188,.34)';g.lineWidth=12;line(a);g.strokeStyle='rgba(40,170,188,.2)';line(b);});veil(a,'110,222,230',.62);veil(b,'100,206,216',.36);g.restore();};
   gorge(-30,300,420,-40,44);gorge(150,780,660,300,56);gorge(-40,640,130,470,20);
   // ふり注ぐ光のかけら：細い平行四辺形。先ほど明るい
   g.save();g.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const x=50+rnd()*(WIDTH-100),y=50+rnd()*(HEIGHT-100),l=14+rnd()*30,w=2+rnd()*5,a=1.02+rnd()*.12,dx=Math.cos(a)*l,dy=Math.sin(a)*l,s=g.createLinearGradient(x,y,x+dx,y+dy),q=.22+rnd()*.5;s.addColorStop(0,'rgba(60,200,215,0)');s.addColorStop(.8,'rgba(90,232,240,'+q+')');s.addColorStop(1,'rgba(190,255,255,'+q+')');g.fillStyle=s;bgPoly(g,[[x,y],[x+w,y-w*.4],[x+dx+w,y+dy-w*.4],[x+dx,y+dy]]);g.fill();if(rnd()<.35)bgMist(g,x+dx,y+dy,16,'#4ae0e8',.28);}g.restore();
   // 壁：奥から3枚重ねた岩の峰。峰の縁から青緑の光がしぶきのように立つ
   bgSides(g,(len,side)=>{const D=side===0?52:side===1?54:50;
    bgSoft(g,9,()=>{g.fillStyle='rgba(2,10,16,.7)';g.fillRect(-10,-10,len+20,D+6);});
    for(let k=0;k<3;k++){const d=D-k*14,p=rnd()*9,pts=[];for(let x=-12;x<=len+12;x+=5+rnd()*6)pts.push([x,d*(.72+.16*Math.sin(x*.045+p)+.1*Math.sin(x*.13+p*2))+(rnd()-.4)*9]);
     const path=()=>{g.beginPath();g.moveTo(-14,-4);pts.forEach(([x,y])=>g.lineTo(x,y));g.lineTo(len+14,-4);g.closePath();};
     // 縁から立つ光のしぶき
     g.save();g.globalCompositeOperation='lighter';for(const [x,y] of pts){const n=.5+.5*Math.sin(x*.026+k*2+side*1.7);if(rnd()>.25+n*.5)continue;const h=5+rnd()**2*(8+n*26),b=(rnd()-.5)*16,s=g.createLinearGradient(x,y-4,x+b,y+h);s.addColorStop(0,'rgba(48,176,192,'+(.2+n*.42)+')');s.addColorStop(1,'rgba(40,170,220,0)');g.fillStyle=s;g.beginPath();g.moveTo(x-4,y-5);g.quadraticCurveTo(x-3+b*.2,y+h*.6,x+b,y+h);g.quadraticCurveTo(x+4+b*.5,y+h*.35,x+5,y-5);g.closePath();g.fill();}g.restore();
     const s=g.createLinearGradient(0,0,0,d);s.addColorStop(0,'#040d13');s.addColorStop(.6,['#0f2e3a','#0c2530','#081a23'][k]);s.addColorStop(1,['#1b4d5a','#173f4b','#12303b'][k]);g.fillStyle=s;path();g.fill();
     g.save();path();g.clip();for(let i=0;i<len/5;i++){const x=rnd()*len,y=rnd()*d,r=4+rnd()*14;bgPoly(g,[[x,y+r],[x+r*.8,y-r*.2],[x+r*.1,y-r]]);g.fillStyle='rgba(110,196,206,'+(.05+rnd()*.13)+')';g.fill();bgPoly(g,[[x,y+r],[x-r*.8,y-r*.1],[x+r*.1,y-r]]);g.fillStyle='rgba(0,6,10,.4)';g.fill();}g.restore();
     g.save();g.globalCompositeOperation='lighter';g.lineJoin='round';bgSoft(g,5,()=>{g.strokeStyle='rgba(36,160,178,.32)';g.lineWidth=7;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();});veil(pts,'132,230,236',.8-k*.24);
     // 岩に巻きつく光の曲線
     g.lineCap='round';for(let i=0;i<len/52;i++){const x=rnd()*len,y=6+rnd()*(d*.6),r=4+rnd()*8,a=rnd()*TAU;g.strokeStyle='rgba(80,205,218,'+(.12+rnd()*.26)+')';g.lineWidth=.9+rnd()*1.6;g.beginPath();g.arc(x,y,r,a,a+2+rnd()*1.8);g.arc(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4,r*.5,a+3.4,a+5);g.stroke();}g.restore();}});
   // 白い花
   const lily=(x,y,s,a0)=>{g.save();g.translate(x,y);g.rotate(a0);bgMist(g,0,0,s*3.4,'#bff6ff',.3);for(let k=0;k<6;k++){g.save();g.rotate(k*TAU/6);const l=g.createLinearGradient(0,0,s*1.5,0);l.addColorStop(0,'#ffe9a8');l.addColorStop(.3,'#fffdf4');l.addColorStop(1,'#cfe6ee');g.fillStyle=l;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*.7,-s*.62,s*1.5,0);g.quadraticCurveTo(s*.7,s*.62,0,0);g.fill();g.strokeStyle='rgba(60,110,120,.4)';g.lineWidth=.5;g.stroke();g.restore();}g.fillStyle='#f2c44a';g.beginPath();g.arc(0,0,s*.26,0,TAU);g.fill();g.restore();};
   for(const [x,y,s] of [[30,452,6],[21,470,4.2],[WIDTH-29,214,5],[WIDTH-30,498,6.4],[WIDTH-18,514,4.4],[196,28,4.6],[438,24,5.4],[128,HEIGHT-30,5],[506,HEIGHT-28,5.6],[520,HEIGHT-18,3.8],[26,142,4.4]])lily(x,y,s,rnd()*TAU);
   const q=bgRandom(1224);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<46;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.6+q()*.9,i%4?'#6af0f0':'#e8ffff',.3+q()*.5);bgMist(g,WIDTH/2,HEIGHT*.45,300,'#2a8a98',.13);g.restore();
   bgGrain(g,rnd,8);bgVignette(g,'rgba(0,6,12,.5)',.48);
  }
 },
 // 星墓の深層（12/22。モンストのインゼムニアのステージを参考に）：色のない石の床が四角い粒に崩れていく、星墓のいちばん深い所。
 //   濃淡さまざまな四角い石板と、底の見えない四角い穴、白と黒の残骸、がれきの帯。壁は星墓の遺跡と同じ造り（突き出した四角い石・斜めの梁・縁石・石段）を、暗く崩れかけた姿にした
 tombDepths:{
  base(g,rnd){
   const gr=g.createLinearGradient(0,0,WIDTH*.3,HEIGHT);gr.addColorStop(0,'#5c5b5e');gr.addColorStop(.5,'#4f4e51');gr.addColorStop(1,'#434245');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<40;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,40+rnd()*100,rnd()<.5?'#77757a':'#28272b',.2);
   const sq=(x,y,w,h,c,z=0)=>{x=Math.round(x/3)*3;y=Math.round(y/3)*3;if(z>0){g.fillStyle='rgba(8,8,12,.34)';g.fillRect(x+z,y+z*1.3,w,h);}const s=g.createLinearGradient(x,y,x+w,y+h);s.addColorStop(0,bgRgb(c+12,c+11,c+13));s.addColorStop(1,bgRgb(c-10,c-11,c-8));g.fillStyle=s;g.fillRect(x,y,w,h);if(z>0){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x,y,w,1);g.fillRect(x,y,1,h);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y+h-1,w,1);}};
   const at=()=>[30+rnd()*(WIDTH-60),30+rnd()*(HEIGHT-60)];
   for(let i=0;i<26;i++){const [x,y]=at(),s=48+rnd()*64;g.globalAlpha=.5;sq(x-s/2,y-s/2,s,s*(.6+rnd()*.6),58+rnd()*44);}g.globalAlpha=1;
   // 直角に折れる細い溝
   for(let i=0;i<130;i++){let [x,y]=at();x=Math.round(x/6)*6;y=Math.round(y/6)*6;const a=8+rnd()*40,b=6+rnd()*26,sx=rnd()<.5?-1:1,sy=rnd()<.5?-1:1;for(const [o,c] of [[0,'rgba(20,20,24,.55)'],[1,'rgba(255,255,255,.1)']]){g.strokeStyle=c;g.lineWidth=1;g.beginPath();g.moveTo(x+o,y+o);g.lineTo(x+sx*a+o,y+o);g.lineTo(x+sx*a+o,y+sy*b+o);g.stroke();}}
   // 底の見えない四角い穴：内側に段があり、奥ほど暗い
   const PITS=[[262,176,84,78],[452,330,92,104],[110,132,62,44],[346,636,76,62],[96,520,54,60],[470,560,40,36],[204,412,42,40]],clear=(x,y,s)=>PITS.every(([a,b,w,h])=>x+s<a+5||x>a+w-5||y+s<b+5||y>b+h-5);
   const pit=([x,y,w,h])=>{g.fillStyle='#2b2a2e';g.fillRect(x,y,w,h);for(let k=1;k<5;k++){const m=k*Math.min(w,h)*.085;g.fillStyle=['#232226','#1b1a1e','#131216','#0b0a0e'][k-1];g.fillRect(x+m*.8,y+m*1.5,w-m*1.7,h-m*1.9);}
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();bgSoft(g,4,()=>{g.fillStyle='rgba(0,0,0,.75)';g.fillRect(x-4,y-6,w+8,13);g.fillRect(x-6,y-4,11,h+8);});g.restore();
    g.strokeStyle='rgba(200,198,206,.34)';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y+h+.6);g.lineTo(x+w+.6,y+h+.6);g.lineTo(x+w+.6,y);g.stroke();g.strokeStyle='rgba(8,8,10,.7)';g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y);g.lineTo(x+w,y);g.stroke();
    for(let i=0;i<(w+h)/11;i++){const s=3+rnd()*9,e=rnd()*4|0,u=rnd();sq(e===0?x-s*.6:e===1?x+w-s*.4:x+u*w,e===2?y-s*.6:e===3?y+h-s*.4:y+u*h,s,s,70+rnd()*55,1.4);}}; // 崩れかけの縁
   PITS.forEach(pit);
   // 浮き上がった四角い石板（大小・濃淡。ところどころ錆びた色）
   for(let i=0;i<150;i++){const [x,y]=at(),s=8+rnd()**1.5*34,c=rnd();if(!clear(x,y,s*1.3))continue;sq(x,y,s,s*(.6+rnd()*.8),c<.4?40+rnd()*22:62+rnd()*62);}
   for(let i=0;i<210;i++){const [x,y]=at(),s=4+rnd()**3*38,c=rnd();if(!clear(x,y,s*1.3))continue;sq(x,y,s,s*(rnd()<.7?1:.6+rnd()*.7),c<.5?78+rnd()*34:c<.8?108+rnd()*48:30+rnd()*18,.8+s*.03);if(s>17&&rnd()<.3){g.strokeStyle='rgba(20,20,24,.25)';g.lineWidth=1;g.strokeRect(Math.round(x/3)*3+3.5,Math.round(y/3)*3+3.5,s-8,s*.5);}}
   for(let i=0;i<14;i++){const [x,y]=at(),s=8+rnd()*22;g.fillStyle='rgba(126,104,84,.3)';g.fillRect(Math.round(x/3)*3,Math.round(y/3)*3,s,s);}
   // ひび
   g.strokeStyle='rgba(14,14,18,.6)';g.lineWidth=1.1;for(let i=0;i<22;i++){let [x,y]=at(),a=rnd()*TAU;g.beginPath();g.moveTo(x,y);for(let k=0;k<7;k++){a+=(rnd()-.5)*1.3;x+=Math.cos(a)*(6+rnd()*13);y+=Math.sin(a)*(6+rnd()*13);g.lineTo(x,y);}g.stroke();}
   // がれきの帯と、割れた大きな石板
   for(const [cx,cy,rx,ry,n] of [[310,470,130,20,80],[150,660,66,20,34],[500,214,56,18,30]]){bgSoft(g,9,()=>{g.fillStyle='rgba(8,8,12,.4)';g.beginPath();g.ellipse(cx,cy+5,rx,ry+6,0,0,TAU);g.fill();});for(let i=0;i<n;i++){const a=rnd()*TAU,d=Math.sqrt(rnd());stoneChunk(g,rnd,cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry,2.5+rnd()**2*9,rnd()<.5?'#8b8a8e':'#6c6b70');}}
   for(const [x,y,s,a] of [[196,300,36,.4],[410,508,28,-.5]]){g.save();g.translate(x,y);g.rotate(a);const p=[[-s,-s*.42],[-s*.2,-s*.66],[-s*.08,-s*.56],[s*.72,-s*.74],[s*1.02,s*.3],[s*.4,s*.46],[s*.3,s*.6],[-s*.76,s*.52]];bgSoft(g,5,()=>{g.save();g.translate(4,8);g.fillStyle='rgba(6,6,10,.55)';bgPoly(g,p);g.fill();g.restore();});g.save();g.translate(1,6);g.fillStyle='#3a393d';bgPoly(g,p);g.fill();g.restore();const l=g.createLinearGradient(-s,-s,s,s);l.addColorStop(0,'#a3a1a7');l.addColorStop(1,'#68676c');g.fillStyle=l;bgPoly(g,p);g.fill();g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(30,30,34,.5)';g.beginPath();g.moveTo(-s*.08,-s*.56);g.lineTo(s*.06,-s*.1);g.lineTo(-s*.1,s*.14);g.lineTo(s*.02,s*.55);g.moveTo(s*.06,-s*.1);g.lineTo(s*.5,s*.02);g.lineTo(s*.98,-s*.02);g.stroke();g.restore();}
   // 白と黒の残骸：とがった破片と折れた骨組みが四角い粒にほどける
   const wreck=(x,y,s,white,dir)=>{const c=white?['#e9e8ec','#b5b4ba','#7f7e85']:['#232227','#131217','#3b3a41'],parts=[];for(let k=0;k<15;k++){const t=rnd(),a=dir+(rnd()-.5)*2.1,d=(t-.4)*s*1.7,px=Math.cos(dir)*d+(rnd()-.5)*s*.5,py=Math.sin(dir)*d+(rnd()-.5)*s*.5,l=s*(.24+rnd()*.55),w=l*(.12+rnd()*.24);parts.push([px,py,a,l,w,c[rnd()*3|0]]);}
    const one=([px,py,a,l,w],ox,oy)=>{const ca=Math.cos(a),sa=Math.sin(a);g.moveTo(x+px-ca*l*.5+ox,y+py-sa*l*.5+oy);g.lineTo(x+px-sa*w+ox,y+py+ca*w+oy);g.lineTo(x+px+ca*l*.7+ox,y+py+sa*l*.7+oy);g.lineTo(x+px+sa*w*.7+ox,y+py-ca*w*.7+oy);g.closePath();};
    bgSoft(g,3,()=>{g.fillStyle='rgba(4,4,8,.5)';g.beginPath();for(const p of parts)one(p,4,7);g.fill();});
    g.strokeStyle=c[1];g.lineWidth=1.5;for(let k=0;k<4;k++){const a=dir+(rnd()-.5)*1.2,ox=(rnd()-.5)*s*.4,oy=(rnd()-.5)*s*.4;g.beginPath();g.moveTo(x+ox-Math.cos(a)*s*.7,y+oy-Math.sin(a)*s*.7);g.lineTo(x+ox+Math.cos(a)*s*.8,y+oy+Math.sin(a)*s*.8);g.stroke();}
    for(const p of parts){g.beginPath();one(p,0,0);g.fillStyle=p[5];g.fill();g.strokeStyle=white?'rgba(40,40,46,.4)':'rgba(180,178,190,.24)';g.lineWidth=.7;g.stroke();}
    for(let k=0;k<20;k++){const a=rnd()*TAU,d=s*(.5+rnd()*.8),q=1.5+rnd()*4.5;g.fillStyle=c[rnd()*3|0];g.globalAlpha=.85;g.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,q,q);}g.globalAlpha=1;};
   wreck(178,196,25,false,2.2);wreck(414,150,26,true,1.9);wreck(526,472,26,false,1.2);wreck(120,356,24,true,-.7);wreck(394,592,30,true,1.4);wreck(96,620,27,false,2.3);wreck(520,652,26,true,.5);wreck(300,80,20,false,.6);
   // 左右の壁（12/22 作り直し。星墓の遺跡の側壁と同じ造りの、もっと暗く崩れたもの）：深い溝、奥へ渡る斜めの梁、突き出した四角い石、床の縁石。石は端から四角い粒にほどける
   const cube=(x,y,w,h,z,c)=>{g.fillStyle='rgba(0,0,0,.42)';g.fillRect(x-3,y-2,w+8,h+z+7);g.fillStyle=bgRgb(c*.42,c*.42,c*.45);g.fillRect(x,y+h-1,w,z);g.fillStyle=bgRgb(c*.6,c*.6,c*.63);bgPoly(g,[[x+w,y],[x+w+z*.5,y+z*.4],[x+w+z*.5,y+h+z],[x+w,y+h+z]]);g.fill();const s=g.createLinearGradient(x,y,x+w,y+h);s.addColorStop(0,bgRgb(c*.82,c*.82,c*.85));s.addColorStop(1,bgRgb(c*1.12,c*1.11,c*1.15));g.fillStyle=s;g.fillRect(x,y,w,h);
    g.strokeStyle='rgba(255,255,255,.26)';g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);g.strokeStyle='rgba(12,12,16,.4)';g.strokeRect(x+w*.2,y+h*.22,w*.45,h*.42);if(rnd()<.6){g.beginPath();g.moveTo(x+w*rnd(),y);g.lineTo(x+w*(.3+rnd()*.4),y+h*.5);g.lineTo(x+w*rnd(),y+h);g.stroke();}
    for(let k=0;k<7;k++){const q=2+rnd()*5;g.fillStyle=rnd()<.5?'#1c1b20':bgRgb(c*.95,c*.95,c);g.fillRect(x+rnd()*w,y+h-3+rnd()*(z+7),q,q);}};
   bgSides(g,(len,side)=>{const D=66,s=g.createLinearGradient(0,0,0,D);s.addColorStop(0,'#2c2b30');s.addColorStop(.45,'#151418');s.addColorStop(1,'#242328');g.fillStyle=s;g.fillRect(0,0,len,D-6);
    for(let i=0;i<90;i++){g.fillStyle=rnd()<.45?'rgba(170,168,180,.07)':'rgba(0,0,0,.28)';g.fillRect(rnd()*len,rnd()*(D-12),4+rnd()*22,8+rnd()*20);}
    for(let x=-80;x<len;x+=106){const j=(rnd()-.5)*12;for(const [o,c1,c2] of [[4,'#6d6b72','#2a292e'],[36,'#504f55','#1d1c21']]){const a=x+j+o;bgPoly(g,[[a+14,12],[a+36,12],[a+100,D-9],[a+82,D-9]]);const b=g.createLinearGradient(0,12,0,D);b.addColorStop(0,c1);b.addColorStop(1,c2);g.fillStyle=b;g.fill();g.strokeStyle='rgba(214,212,224,.28)';g.lineWidth=1.1;g.beginPath();g.moveTo(a+14,12);g.lineTo(a+82,D-9);g.stroke();}
     cube(x+j-6,-4,38+rnd()*8,30+rnd()*7,13,118+rnd()*22);if(rnd()<.8)cube(x+j+56,-4,18+rnd()*8,15+rnd()*7,7,84+rnd()*22);}
    const e=g.createLinearGradient(0,D-11,0,D+2);e.addColorStop(0,'#4a494e');e.addColorStop(.3,'#8f8d94');e.addColorStop(.85,'#7a797f');e.addColorStop(.9,'#c2c0c8');e.addColorStop(1,'#5a595e');g.fillStyle=e;g.fillRect(0,D-11,len,12); // 縁石
    for(let x=rnd()*20;x<len;x+=26+rnd()*36){g.fillStyle='rgba(10,10,14,.75)';g.fillRect(x,D-11,1.4,12);if(rnd()<.42){const w=6+rnd()*12;g.fillStyle='#1b1a1e';g.fillRect(x+2,D-11+rnd()*5,w,7+rnd()*6);}}
    for(let i=0;i<len/8;i++){const z=2+rnd()**2*9;sq(rnd()*len,D-4+rnd()**2*28,z,z,rnd()<.45?36:88+rnd()*46,1);}
    const h=g.createLinearGradient(0,D+1,0,D+20);h.addColorStop(0,'rgba(6,6,10,.5)');h.addColorStop(1,'rgba(6,6,10,0)');g.fillStyle=h;g.fillRect(0,D+1,len,19);},[2,3]);
   // 奥と手前：高さのちがう四角い石の並びと、中央の崩れかけた石段
   bgSides(g,(len,side)=>{const D=side?38:52,s=g.createLinearGradient(0,0,0,D);s.addColorStop(0,'#141317');s.addColorStop(1,'#2e2d32');g.fillStyle=s;g.fillRect(0,0,len,D-4);
    for(let x=-4;x<len;){const w=24+rnd()*34,h=D-6-rnd()*18,c=78+rnd()*38;const b=g.createLinearGradient(0,0,0,h);b.addColorStop(0,bgRgb(c*.5,c*.5,c*.53));b.addColorStop(1,bgRgb(c,c,c*1.03));g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x+3,0,w,h+5);g.fillStyle=b;g.fillRect(x+1,0,w-2,h);g.fillStyle='rgba(240,238,250,.34)';g.fillRect(x+1,h-2,w-2,1.6);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+w-4,0,3,h);g.strokeStyle='rgba(10,10,14,.42)';g.lineWidth=1;g.strokeRect(x+6,5,w-14,h*.45);for(let k=0;k<4;k++){const q=2+rnd()*6;g.fillStyle=rnd()<.6?'#17161a':bgRgb(c,c,c);g.fillRect(x+rnd()*w,h-4+rnd()*8,q,q);}x+=w;}
    if(!side){const m=len/2;g.fillStyle='#0f0e12';g.fillRect(m-74,0,148,D+7);for(let k=0;k<6;k++){const y=k*10,o=k*3,v=k*10,cut=rnd()<.5?rnd()*34:0;g.fillStyle=bgRgb(56+v,56+v,60+v);g.fillRect(m-64-o+cut,y,128+o*2-cut,9);g.fillStyle='rgba(236,234,246,.3)';g.fillRect(m-64-o+cut,y+7.6,128+o*2-cut,1.4);}for(const x of [m-90,m+72])cube(x,-3,18,D-4,10,122);}
    const e=g.createLinearGradient(0,D,0,D+18);e.addColorStop(0,'rgba(6,6,10,.5)');e.addColorStop(1,'rgba(6,6,10,0)');g.fillStyle=e;g.fillRect(0,D-2,len,20);},[0,1]);
   // 上から落ちるかすかな光と、浮かぶ四角い粒
   bgSoft(g,22,()=>{const s=g.createLinearGradient(200,0,330,HEIGHT*.8);s.addColorStop(0,'rgba(236,236,250,.2)');s.addColorStop(1,'rgba(236,236,250,0)');g.fillStyle=s;bgPoly(g,[[170,20],[270,20],[470,HEIGHT*.82],[230,HEIGHT*.82]]);g.fill();});
   const q=bgRandom(1225);for(let i=0;i<60;i++){const s=1.4+q()**2*5,x=50+q()*(WIDTH-100),y=50+q()*(HEIGHT-100);g.fillStyle='rgba(6,6,10,.35)';g.fillRect(x+4,y+7,s,s);g.fillStyle=q()<.6?'rgba(226,224,234,.75)':'rgba(24,23,28,.85)';g.fillRect(x,y,s,s);}
   bgGrain(g,rnd,10);bgVignette(g,'rgba(4,4,8,.58)',.42);
  }
 },
 // ラクガキストリート（12/22。モンストのイグノーのステージを参考に）：色とりどりの板と段ボールを継ぎはぎした道いっぱいの落書き。
 //   スプレーの文字・矢印・星・小さな怪物・しぶきと垂れた塗料。壁は破れた紙と布の切れ端、スプレー缶とテープ、奥は落書きの怪物が並ぶ幕と旗
 graffiti:{
  base(g,rnd){
   const P=['#e2c898','#c9804e','#e8d6ae','#86ada0','#d8b478','#9c9a58','#dcc08c','#8a6a4c','#e6cfa0','#c4945c'];
   // 色の板：縦のはぎ合わせ。塗料のかすれと木目
   g.fillStyle='#d2b27c';g.fillRect(0,0,WIDTH,HEIGHT);
   for(let x=0,i=0;x<WIDTH;i++){const w=30+rnd()*44;g.fillStyle=P[i%P.length];g.fillRect(x,0,w,HEIGHT);g.save();g.beginPath();g.rect(x,0,w,HEIGHT);g.clip();
    for(let k=0;k<22;k++){g.strokeStyle=rnd()<.5?'rgba(70,44,20,.13)':'rgba(255,246,220,.2)';g.lineWidth=.6+rnd()*1.6;const a=x+rnd()*w,y=rnd()*HEIGHT;g.beginPath();g.moveTo(a,y);g.bezierCurveTo(a+rnd()*6-3,y+60,a+rnd()*6-3,y+120,a+rnd()*4-2,y+150+rnd()*160);g.stroke();}
    for(let k=0;k<26;k++){g.fillStyle='rgba(224,196,146,'+(.2+rnd()*.4)+')';g.fillRect(x+rnd()*w,rnd()*HEIGHT,2+rnd()*9,3+rnd()*26);}g.restore();
    g.fillStyle='rgba(50,28,10,.42)';g.fillRect(x+w-1.4,0,1.6,HEIGHT);g.fillStyle='rgba(255,244,214,.3)';g.fillRect(x+w+.4,0,1,HEIGHT);x+=w;}
   // 貼り重ねた段ボール：ちぎれた縁と影、波の筋
   const card=(cx,cy,w,h,a,c)=>{const p=[];for(const [x0,y0,x1,y1] of [[-w,-h,w,-h],[w,-h,w,h],[w,h,-w,h],[-w,h,-w,-h]]){const n=Math.hypot(x1-x0,y1-y0)/9|0;for(let k=0;k<n;k++)p.push([x0+(x1-x0)*k/n+(rnd()-.5)*5,y0+(y1-y0)*k/n+(rnd()-.5)*5]);}
    g.save();g.translate(cx,cy);g.rotate(a);bgSoft(g,5,()=>{g.save();g.translate(3,6);g.fillStyle='rgba(52,28,10,.4)';bgPoly(g,p);g.fill();g.restore();});bgPoly(g,p);const s=g.createLinearGradient(-w,-h,w,h);s.addColorStop(0,c[0]);s.addColorStop(1,c[1]);g.fillStyle=s;g.fill();g.strokeStyle='rgba(255,240,206,.65)';g.lineWidth=1.6;g.stroke();g.save();g.clip();g.strokeStyle='rgba(110,70,30,.13)';g.lineWidth=1.3;for(let x=-w;x<w;x+=6){g.beginPath();g.moveTo(x,-h-6);g.lineTo(x,h+6);g.stroke();}for(let k=0;k<8;k++)bgMist(g,(rnd()-.5)*w*2,(rnd()-.5)*h*2,20+rnd()*40,rnd()<.5?'#8a5a2a':'#fff0cc',.13);g.restore();g.restore();};
   const K=[['#e0be86','#c89e62'],['#d8b076','#bd9054'],['#ead2a2','#d2b07a'],['#c89c62','#a87c46']];
   for(const [x,y,w,h,a,c] of [[300,350,150,96,-.08,2],[150,200,92,62,.12,0],[468,196,86,70,-.16,1],[130,520,80,84,.07,3],[440,540,118,74,.1,0],[300,640,120,44,-.05,1],[330,120,70,38,.05,2]])card(x,y,w,h,a,K[c]);
   // --- 落書きの道具 ---
   // スプレー：にじむ縁と飛んだ粒
   const speck=(x,y,r,c,n)=>{g.fillStyle=c;for(let i=0;i<n;i++){const a=rnd()*TAU,d=r*(.8+rnd()**2*.9),s=.5+rnd()*1.3;g.globalAlpha=.25+rnd()*.5;g.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d,s,s);}g.globalAlpha=1;};
   const splat=(x,y,r,c,drip=1)=>{g.fillStyle=c;g.globalAlpha=.86;g.beginPath();const n=11+(rnd()*5|0);for(let k=0;k<n;k++){const a=k*TAU/n,rr=r*(.62+rnd()*.5),b=a+TAU/n*.5;g.quadraticCurveTo(x+Math.cos(a)*rr*1.25,y+Math.sin(a)*rr*1.25,x+Math.cos(b)*r*.6,y+Math.sin(b)*r*.6);}g.closePath();g.fill();for(let k=0;k<7;k++){const a=rnd()*TAU,d=r*(1.1+rnd()*.7);g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*(.05+rnd()*.13),0,TAU);g.fill();}
    if(drip)for(let k=0;k<3;k++){const dx=x+(rnd()-.5)*r*1.1,l=r*(.7+rnd()*1.1);g.beginPath();g.roundRect(dx-1.7,y,3.4,l,1.7);g.fill();g.beginPath();g.arc(dx,y+l,2.6,0,TAU);g.fill();}g.globalAlpha=1;speck(x,y,r,c,40);};
   // 手描きの線：同じ形を少しずらして2度なぞる
   const doodle=(fn,line='#4a2e1c',w=2.4)=>{g.lineJoin=g.lineCap='round';g.strokeStyle=line;for(const [o,k] of [[0,1],[.9,.5]]){g.save();g.translate(o,-o*.7);g.lineWidth=w*k;fn();g.stroke();g.restore();}};
   const star=(x,y,r,c,edge,a0=0)=>{const path=()=>{g.beginPath();for(let k=0;k<10;k++){const a=a0-Math.PI/2+k*Math.PI/5,q=k%2?r*.5:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();};g.lineJoin='round';path();g.strokeStyle=edge;g.lineWidth=5;g.stroke();g.fillStyle=c;g.fill();doodle(path,'rgba(74,46,28,.55)',1.1);};
   const arrow=(x,y,l,w,a,c,edge)=>{const p=[[-l,-w*.35],[l*.25,-w*.42],[l*.18,-w],[l,0],[l*.2,w*1.05],[l*.27,w*.4],[-l*.94,w*.42],[-l*.8,0]];g.save();g.translate(x,y);g.rotate(a);g.save();g.translate(4,5);g.fillStyle='rgba(58,30,14,.42)';bgPoly(g,p);g.fill();g.restore();bgPoly(g,p);g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle='rgba(255,255,255,.2)';g.fillRect(-l,-w*.4,l*2,w*.26);g.restore();doodle(()=>bgPoly(g,p),edge,2);g.restore();};
   // スプレーの文字：一文字ずつ傾け、太い縁取りと影
   const tag=(t,x,y,size,a,c1,c2,edge)=>{g.save();g.translate(x,y);g.rotate(a);g.font='900 '+size+'px "Arial Black", Impact, "Space Grotesk", sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const ws=[...t].map(ch=>g.measureText(ch).width*.9),W=ws.reduce((p,q)=>p+q,0);let u=-W/2;const L=[...t].map((ch,i)=>{const o=[ch,u+ws[i]/2,(rnd()-.5)*size*.2,(rnd()-.5)*.3];u+=ws[i];return o;});
    const each=fn=>{for(const [ch,cx,cy,r] of L){g.save();g.translate(cx,cy);g.rotate(r);fn(ch);g.restore();}};
    g.save();g.translate(size*.08,size*.1);g.strokeStyle=edge;g.lineWidth=size*.26;each(ch=>g.strokeText(ch,0,0));g.restore();g.strokeStyle='#fff3d8';g.lineWidth=size*.2;each(ch=>g.strokeText(ch,0,0));g.strokeStyle=edge;g.lineWidth=size*.09;each(ch=>g.strokeText(ch,0,0));const s=g.createLinearGradient(0,-size*.45,0,size*.45);s.addColorStop(0,c1);s.addColorStop(1,c2);g.fillStyle=s;each(ch=>g.fillText(ch,0,0));g.restore();};
   // 小さな怪物：でこぼこの体・大きさのちがう目・ギザギザの口
   const critter=(x,y,r,c,kind)=>{const n=12,p=[];for(let k=0;k<n;k++){const a=k*TAU/n-Math.PI/2,q=r*(.86+rnd()*.26);p.push([Math.cos(a)*q,Math.sin(a)*q*(kind===1?1.15:.9)]);}
    const body=()=>{g.beginPath();p.forEach((v,k)=>{const b=p[(k+1)%n];if(!k)g.moveTo((v[0]+p[n-1][0])/2,(v[1]+p[n-1][1])/2);g.quadraticCurveTo(v[0],v[1],(v[0]+b[0])/2,(v[1]+b[1])/2);});g.closePath();};
    g.save();g.translate(x,y);g.rotate((rnd()-.5)*.3);if(kind===0)doodle(()=>{g.beginPath();for(const s of [-1,1]){g.moveTo(s*r*.4,-r*.7);g.lineTo(s*r*.62,-r*1.3);g.lineTo(s*r*.8,-r*.45);}},'#4a2e1c',2.2);if(kind===2)doodle(()=>{g.beginPath();for(const s of [-1,1]){g.moveTo(s*r*.25,-r*.8);g.quadraticCurveTo(s*r*.3,-r*1.3,s*r*.62,-r*1.35);}},'#4a2e1c',2);
    body();g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle='rgba(60,30,30,.16)';g.beginPath();g.ellipse(r*.2,r*.7,r*1.1,r*.55,0,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.ellipse(-r*.35,-r*.5,r*.4,r*.2,-.5,0,TAU);g.fill();g.restore();doodle(body,'#4a2e1c',2.2);
    for(const [ex,ey,er] of kind===1?[[0,-r*.2,r*.36]]:[[-r*.36,-r*.18,r*.25],[r*.32,-r*.14,r*.2]]){g.fillStyle='#fff8e6';g.beginPath();g.arc(ex,ey,er,0,TAU);g.fill();g.strokeStyle='#4a2e1c';g.lineWidth=1.6;g.stroke();g.fillStyle='#3a2216';g.beginPath();g.arc(ex+er*.2,ey+er*.15,er*.45,0,TAU);g.fill();}
    doodle(()=>{g.beginPath();g.moveTo(-r*.45,r*.32);for(let k=1;k<=6;k++)g.lineTo(-r*.45+k*r*.15,r*(k%2?.48:.32));},'#4a2e1c',1.7);if(kind===1)doodle(()=>{g.beginPath();for(const s of [-1,1]){g.moveTo(s*r*.8,r*.2);g.lineTo(s*r*1.25,-r*.1);g.moveTo(s*r*.3,r*1.05);g.lineTo(s*r*.35,r*1.4);}},'#4a2e1c',2);g.restore();};
   const crown=(x,y,s,c)=>{const p=[[-s,s*.6],[-s*1.1,-s*.5],[-s*.45,s*.02],[0,-s*.8],[s*.45,s*.02],[s*1.1,-s*.5],[s,s*.6]];g.save();g.translate(x,y);g.rotate(-.12);bgPoly(g,p);g.fillStyle=c;g.fill();doodle(()=>bgPoly(g,p),'#4a2e1c',2.1);g.restore();};
   const heart=(x,y,s,c)=>{const path=()=>{g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*1.7,y-s*.2,x-s*.8,y-s*1.2,x,y-s*.35);g.bezierCurveTo(x+s*.8,y-s*1.2,x+s*1.7,y-s*.2,x,y+s);};path();g.fillStyle=c;g.fill();doodle(path,'#4a2e1c',1.9);};
   const zig=(pts,c,w)=>{g.lineJoin='round';g.lineCap='round';g.strokeStyle=c;g.globalAlpha=.3;g.lineWidth=w*1.35;for(const a of [0,1]){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.globalAlpha=.8;g.lineWidth=w;}g.globalAlpha=1;for(const [x,y] of pts)speck(x,y,w*.8,c,22);};
   const swirl=(x,y,r,c,w)=>doodle(()=>{g.beginPath();for(let t=0;t<17;t+=.3)g.lineTo(x+Math.cos(t)*r*t/17,y+Math.sin(t)*r*t/17);},c,w);
   const sun=(x,y,r,c)=>{g.fillStyle=c;g.globalAlpha=.85;g.beginPath();for(let k=0;k<28;k++){const a=k*TAU/28,q=k%2?r:r*1.32;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fill();g.globalAlpha=1;doodle(()=>{g.beginPath();g.arc(x,y,r*.74,0,TAU);g.moveTo(x-r*.2,y-r*.22);g.lineTo(x-r*.24,y-r*.05);g.moveTo(x+r*.24,y-r*.22);g.lineTo(x+r*.22,y-r*.05);g.moveTo(x+r*.34,y+r*.16);g.arc(x,y+r*.1,r*.35,.15,Math.PI-.15);},'#6a4520',1.8);};
   // --- 落書きを置く ---
   splat(118,320,30,'#2f8f8a');splat(500,420,36,'#d8543a');splat(246,560,26,'#6a4a92');splat(402,96,22,'#e0a42c');splat(214,112,18,'#3c6ea8');splat(536,632,28,'#4f9a4a');splat(76,640,24,'#d8543a');splat(368,450,17,'#2f8f8a',0);
   zig([[70,430],[150,396],[112,458],[212,424]],'#b2c93c',17);zig([[388,652],[468,596],[452,664],[548,618]],'#3fa7a2',14);zig([[404,262],[462,232],[446,284],[540,250]],'#e8853a',13);
   arrow(196,276,64,28,.62,'#b4442e','#4a1e14');arrow(452,356,50,22,2.5,'#5a8fa6','#1e3a48');arrow(330,574,46,21,-.5,'#d9a032','#5a3a10');arrow(84,176,38,18,-1.1,'#6a5a9a','#2a2248');
   tag('GEO',334,330,66,-.1,'#ffd95a','#ee7f34','#3b2036');tag('STRIKE!',334,390,42,-.07,'#8fe0d0','#2f8fa0','#2b2340');tag('BANG',138,560,36,.14,'#ff9a8a','#cf3f4a','#3b1a26');tag('YO!',508,142,40,.18,'#c6e65a','#5f9a34','#2a3318');tag('POP',430,506,30,-.2,'#f4b8e0','#9a5cb8','#36204a');
   critter(146,214,28,'#c98ab8',0);critter(476,206,30,'#7fb0a0',1);critter(210,476,24,'#e3a24e',2);critter(468,570,30,'#8c86c4',0);critter(308,190,20,'#d8705c',2);critter(286,664,21,'#8fb457',1);critter(550,348,20,'#e2c04a',2);critter(76,512,20,'#6fa0c4',2);
   sun(268,86,26,'#f0c23c');sun(536,524,21,'#eea03a');
   for(const [x,y,r,c,a] of [[106,102,18,'#e8dcc4',.2],[380,240,15,'#f2d24a',-.2],[196,646,19,'#e8dcc4',.35],[548,268,14,'#d8543a',.1],[390,620,14,'#7fc0b4',-.3],[92,384,13,'#f2d24a',.4],[262,268,11,'#8c86c4',0]])star(x,y,r,c,'#fff6e2',a);
   crown(146,176,13,'#f2c53c');crown(334,284,15,'#f2c53c');heart(246,404,12,'#d8485a');heart(516,466,10,'#e87a9a');heart(180,372,9,'#e87a9a');
   swirl(414,170,19,'#3a5a8a',2.2);swirl(172,606,17,'#b4442e',2.1);swirl(502,302,13,'#4a2e1c',1.8);
   for(const [x,y,s] of [[238,158,1],[418,414,.9],[120,452,.8]])doodle(()=>{g.beginPath();for(let k=0;k<6;k++){const a=k*TAU/6;g.moveTo(x+Math.cos(a)*11*s+5*s,y+Math.sin(a)*11*s);g.arc(x+Math.cos(a)*11*s,y+Math.sin(a)*11*s,5.4*s,0,TAU);}g.moveTo(x+5*s,y);g.arc(x,y,5*s,0,TAU);},'#8a3a5a',1.7); // 花
   for(let i=0;i<22;i++){const x=60+rnd()*(WIDTH-120),y=70+rnd()*(HEIGHT-130),s=3+rnd()*5;doodle(()=>{g.beginPath();if(i%3===0){g.moveTo(x-s,y-s);g.lineTo(x+s,y+s);g.moveTo(x+s,y-s);g.lineTo(x-s,y+s);}else if(i%3===1)g.arc(x,y,s,0,TAU);else{g.moveTo(x-s*1.6,y);g.quadraticCurveTo(x-s*.8,y-s*1.6,x,y);g.quadraticCurveTo(x+s*.8,y+s*1.6,x+s*1.6,y);}},['#4a2e1c','#b4442e','#2f6f7a','#fff3d8'][i%4],1.6);} // ×・○・波線
   for(let i=0;i<60;i++){g.fillStyle=['#2f8f8a','#d8543a','#e0a42c','#6a4a92','#4a2e1c'][i%5];g.globalAlpha=.5+rnd()*.4;g.beginPath();g.arc(rnd()*WIDTH,rnd()*HEIGHT,.8+rnd()**2*5,0,TAU);g.fill();}g.globalAlpha=1;
   // 日に焼けて色あせた感じ：床になじませて、駒を見やすくする
   g.fillStyle='rgba(222,192,140,.36)';g.fillRect(0,0,WIDTH,HEIGHT);for(let i=0;i<26;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*80,rnd()<.6?'#ecd6a8':'#8a5a30',.14);
   for(let i=0;i<5200;i++){g.fillStyle=rnd()<.6?'rgba(236,212,164,.34)':'rgba(86,54,24,.13)';g.fillRect(rnd()*WIDTH,rnd()*HEIGHT,1+rnd()*1.6,1+rnd()*1.6);} // 塗料のかすれ
   // 壁：紺の板の上に、破れた紙と布の切れ端が幾重にも重なる
   bgSides(g,(len,side)=>{bgSoft(g,8,()=>{g.fillStyle='rgba(48,26,10,.55)';g.fillRect(-10,-10,len+20,44);});g.fillStyle='#2a3048';g.fillRect(0,0,len,30);for(let x=0;x<len;x+=38){g.fillStyle=(x/38)%2?'#343b56':'#262b42';g.fillRect(x,0,37,30);}
    const C=[['#f0d488','#b88a3a'],['#e6c06a','#9a6e2a'],['#f6e6bc','#c6a468'],['#8d8a8c','#55525c'],['#c98a4a','#80502a'],['#5a6488','#2f3654']];
    for(let k=0;k<3;k++)for(let x=-14;x<len+10;x+=9+rnd()*13){const h=(side===0?20:26)+rnd()**2*24-k*5,w=7+rnd()*11,b=(rnd()-.5)*30,c=C[rnd()<.72?rnd()*3|0:3+rnd()*3|0],p=[[x-w,-4],[x+w,-4],[x+w*.5+b*.5,h*.55],[x+b*.9+3,h*.72],[x+b,h],[x+b*.55-4,h*.62],[x-w*.7,h*.4]];
     g.save();g.translate(2.4,3.4);g.fillStyle='rgba(40,20,8,.34)';bgPoly(g,p);g.fill();g.restore();const s=g.createLinearGradient(x-w,0,x+w+b,h);s.addColorStop(0,c[1]);s.addColorStop(.45,c[0]);s.addColorStop(1,c[0]);bgPoly(g,p);g.fillStyle=s;g.fill();g.strokeStyle='rgba(74,42,16,.4)';g.lineWidth=.8;g.stroke();g.strokeStyle='rgba(255,250,226,.55)';g.lineWidth=1;g.beginPath();g.moveTo(x-w*.7,h*.4);g.lineTo(x+b*.55-4,h*.62);g.lineTo(x+b,h);g.stroke();
     if(rnd()<.18){g.fillStyle=['#d8543a','#2f8f8a','#e0a42c'][rnd()*3|0];g.globalAlpha=.7;g.beginPath();g.arc(x,h*.35,3+rnd()*4,0,TAU);g.fill();g.globalAlpha=1;}}},[2,3,1]);
   // スプレー缶とテープ
   const can=(x,y,a,c)=>{g.save();g.translate(x,y);g.rotate(a);bgSoft(g,3,()=>{g.fillStyle='rgba(40,20,8,.5)';g.fillRect(-15,-5,32,16);});const cyl=(x0,w,h,m)=>{const s=g.createLinearGradient(0,-h,0,h);s.addColorStop(0,m[0]);s.addColorStop(.3,m[1]);s.addColorStop(1,m[2]);g.fillStyle=s;g.beginPath();g.roundRect(x0,-h,w,h*2,1.6);g.fill();};cyl(-16,24,7.6,[c,'#fff4e0',c]);g.fillStyle=c;g.globalAlpha=.62;g.fillRect(-16,-7.6,24,15.2);g.globalAlpha=1;cyl(-18,3,8,['#8c8a90','#f4f4f8','#5a5860']);cyl(8,3,7.8,['#8c8a90','#f4f4f8','#5a5860']);cyl(11,4,4.6,['#77757c','#e4e4ea','#4c4a52']);cyl(15,4.4,2.8,['#d8d0c0','#ffffff','#a09a8c']);g.strokeStyle='rgba(40,20,10,.55)';g.lineWidth=.9;g.strokeRect(-16,-7.6,24,15.2);g.fillStyle='#fff6e2';g.beginPath();g.arc(-4,0,3.4,0,TAU);g.fill();g.restore();};
   for(const [x,y,a,c] of [[96,HEIGHT-17,.06,'#d8543a'],[136,HEIGHT-14,3.0,'#2f8f8a'],[472,HEIGHT-16,-.1,'#e0a42c'],[520,HEIGHT-15,3.3,'#6a4a92'],[17,236,1.5,'#3c6ea8'],[WIDTH-16,452,1.64,'#4f9a4a'],[WIDTH-17,128,-1.5,'#d8543a'],[15,584,-1.6,'#e0a42c']])can(x,y,a,c);
   const tape=(x,y,r,c)=>{g.fillStyle='rgba(40,20,8,.4)';g.beginPath();g.arc(x+2,y+4,r,0,TAU);g.fill();const s=g.createLinearGradient(x-r,y-r,x+r,y+r);s.addColorStop(0,'#fff0c8');s.addColorStop(1,c);g.fillStyle=s;g.beginPath();g.arc(x,y,r,0,TAU);g.arc(x,y,r*.55,0,TAU,true);g.fill('evenodd');g.strokeStyle='rgba(70,40,14,.6)';g.lineWidth=1;g.stroke();g.beginPath();g.arc(x,y,r*.78,0,TAU);g.stroke();};
   tape(306,HEIGHT-15,12,'#c98a3a');tape(331,HEIGHT-13,9,'#b4442e');tape(18,384,11,'#5a8fa6');tape(WIDTH-17,300,10,'#c98a3a');
   // 奥の幕：紺の布に落書きの怪物が並び、波打つ布と三角の旗がかかる
   {const H=34;bgSoft(g,8,()=>{g.fillStyle='rgba(48,26,10,.6)';g.fillRect(-10,-10,WIDTH+20,H+18);});const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'#1b2138');s.addColorStop(1,'#39415e');g.fillStyle=s;g.fillRect(0,0,WIDTH,H);
    const cs=['#d8606a','#7fb0a0','#e3a24e','#8c86c4','#8fb457','#6fa0c4'];for(let i=0,x=20;x<WIDTH;i++,x+=36){if(Math.abs(x-WIDTH/2)<34)continue;critter(x,23+(i%2)*4,11+(i%3)*1.6,cs[i%6],i%3);}
    g.fillStyle='#e8963a';g.beginPath();g.arc(WIDTH/2,31,25,Math.PI,TAU);g.fill();g.fillStyle='#ffd36a';g.beginPath();g.arc(WIDTH/2,31,19,Math.PI,TAU);g.fill();critter(WIDTH/2,23,12,'#f4ead0',2);
    g.fillStyle='#6a4426';g.fillRect(0,H-3,WIDTH,5);g.fillStyle='rgba(255,226,170,.5)';g.fillRect(0,H-3,WIDTH,1.4);
    for(let x=-20;x<WIDTH;x+=104){const p=()=>{g.beginPath();g.moveTo(x,-2);g.quadraticCurveTo(x+52,34,x+104,-2);g.lineTo(x+104,-8);g.lineTo(x,-8);g.closePath();};g.save();g.translate(0,4);g.fillStyle='rgba(14,10,24,.4)';p();g.fill();g.restore();const c=g.createLinearGradient(0,0,0,18);c.addColorStop(0,'#a87c40');c.addColorStop(1,'#ecd096');g.fillStyle=c;p();g.fill();g.strokeStyle='rgba(90,56,20,.5)';g.lineWidth=1;for(const k of [.3,.5,.7]){g.beginPath();g.moveTo(x+104*k,-2);g.quadraticCurveTo(x+52+(k-.5)*70,8,x+52+(k-.5)*30,15);g.stroke();}}
    for(let x=6,i=0;x<WIDTH;x+=23,i++){const y=H+1;g.fillStyle='rgba(40,20,8,.32)';bgPoly(g,[[x+2,y+2],[x+19,y+2],[x+10,y+11]]);g.fill();g.fillStyle=['#d8543a','#f0d488','#2f8f8a','#e0a42c','#6a5a9a'][i%5];bgPoly(g,[[x,y],[x+17,y],[x+8.5,y+9]]);g.fill();g.fillStyle='rgba(255,255,255,.2)';bgPoly(g,[[x,y],[x+8,y],[x+8.5,y+9]]);g.fill();}}
   bgMist(g,WIDTH/2,HEIGHT*.42,330,'#fff2cc',.2);
   bgGrain(g,rnd,11);bgVignette(g,'rgba(64,32,10,.45)',.48);
  }
 },
 // 鏡面（12/22。モンストのディスモルフォのステージを参考に）：青白くかすむ大きな鏡の床。まわりの青い葉がぼんやり映り、
 //   床のあちこちが小さく割れて、下に深い青の世界がのぞく（12/23：左上の大きな穴をやめ、小さな割れを散らした）。鏡のかけらとひび。壁は藍の葉・金の花・白い鳥
 mirror:{
  base(g,rnd){
   const gr=g.createLinearGradient(WIDTH*.1,0,WIDTH*.9,HEIGHT);gr.addColorStop(0,'#c3d5e6');gr.addColorStop(.35,'#e6eff7');gr.addColorStop(.62,'#c8d9e8');gr.addColorStop(1,'#a3bcd4');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<30;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,50+rnd()*110,rnd()<.55?'#f7fbff':'#8aa8c8',.2);
   // 映り込み：壁の葉と花がぼやけて映る。中央には空の明かり
   bgSoft(g,13,()=>{for(const c of ['rgba(44,82,158,.34)','rgba(92,134,196,.3)','rgba(190,160,70,.3)']){g.fillStyle=c;g.beginPath();for(let i=0;i<(c[5]==='1'?16:58);i++){const s=rnd()*4|0,u=rnd(),d=48+rnd()**1.6*72,x=s<2?u*WIDTH:s===2?d:WIDTH-d,y=s>1?u*HEIGHT:s?HEIGHT-d:d,r=7+rnd()*17;g.moveTo(x+r,y);g.ellipse(x,y,r,r*(.5+rnd()*.7),0,0,TAU);}g.fill();}});
   bgSoft(g,18,()=>{g.fillStyle='rgba(255,255,255,.5)';g.beginPath();for(const [x,w,k] of [[40,60,.5],[150,26,.5],[330,96,.5],[470,20,.5],[560,44,.5]]){g.moveTo(x,HEIGHT+20);g.lineTo(x+w,HEIGHT+20);g.lineTo(x+w+HEIGHT*k,-20);g.lineTo(x+HEIGHT*k,-20);g.closePath();}g.fill();}); // 斜めの艶
   bgSoft(g,2.4,()=>{g.strokeStyle='rgba(70,104,158,.2)';g.lineWidth=2.2;g.lineCap='round';g.beginPath();const tw=(x,y,a,l,d)=>{const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;g.moveTo(x,y);g.lineTo(x1,y1);if(d>0){tw(x1,y1,a-.3-rnd()*.3,l*.74,d-1);tw(x1,y1,a+.25+rnd()*.35,l*.74,d-1);}};tw(WIDTH-40,610,-2.6,58,5);tw(60,640,-.7,50,5);tw(560,70,2.3,46,4);g.stroke();}); // 映った枝
   // ひび：一点から放射状に走り、輪の形の割れ目でつながる。割れた面ごとに映り方が少しちがう
   const crack=(cx,cy,R,n,rings,skip=0)=>{const ray=[];for(let k=0;k<n;k++){let a=k*TAU/n+(rnd()-.5)*TAU/n*.7;const l=R*(.45+rnd()*.6),p=[];for(let i=0;i<=rings+2;i++){const r=skip+(l-skip)*i/(rings+2);a+=(rnd()-.5)*.09;p.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]);}ray.push(p);}
    for(let k=0;k<n;k++)for(let i=0;i<=rings;i++){const a=ray[k],b=ray[(k+1)%n],v=rnd();bgPoly(g,[a[i],a[i+1],b[i+1],b[i]]);g.fillStyle=v<.5?'rgba(255,255,255,'+(v*.7*(1-i/(rings+2)))+')':'rgba(64,102,156,'+((v-.5)*.5*(1-i/(rings+2)))+')';g.fill();}
    const net=()=>{g.beginPath();for(const p of ray)p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));for(let i=1;i<=rings;i++)for(let k=0;k<n;k++){if((k*7+i*5)%4===0)continue;g.moveTo(...ray[k][i]);g.lineTo(...ray[(k+1)%n][i]);}};
    g.lineJoin='round';g.save();g.translate(1,1.3);net();g.strokeStyle='rgba(58,90,138,.42)';g.lineWidth=1;g.stroke();g.restore();net();g.strokeStyle='rgba(255,255,255,.88)';g.lineWidth=1.1;g.stroke();};
   crack(462,478,150,15,3);crack(520,150,86,11,2);crack(120,610,74,10,2);
   // 小さく割れた穴：とがった縁の下に深い青の世界（[x,y,大きさ]）
   const holes=[[150,150,19],[528,282,16],[196,452,17],[352,318,14]];
   for(const [hx,hy,R] of holes){
    crack(hx,hy,R*3.4,10+(rnd()*4|0),2,R*.8);
    const edge=[],sx=.95+rnd()*.35,sy=.8+rnd()*.25;for(let a=rnd()*.4,end=a+TAU-.25;a<end;a+=.3+rnd()*.34){const q=R*(rnd()<.34?1.4+rnd()*.5:.72+rnd()*.34);edge.push([hx+Math.cos(a)*q*sx,hy+Math.sin(a)*q*sy]);}
    g.save();bgPoly(g,edge);g.clip();const dg=g.createLinearGradient(hx-R,hy-R,hx+R*.7,hy+R*1.3);dg.addColorStop(0,'#071542');dg.addColorStop(.55,'#1748b4');dg.addColorStop(1,'#0a2468');g.fillStyle=dg;g.fillRect(hx-R*3,hy-R*3,R*6,R*6);
    g.save();g.globalCompositeOperation='lighter';bgMist(g,hx+R*.25,hy+R*.35,R,'#2f8cff',.5);g.restore();
    for(let i=0;i<4;i++)bgMote(g,hx+(rnd()-.5)*R*1.5,hy+(rnd()-.5)*R*1.3,.5+rnd()*.6,'#bfe4ff',.5+rnd()*.4);
    bgSoft(g,3,()=>{g.strokeStyle='rgba(2,6,30,.8)';g.lineWidth=R*.28;bgPoly(g,edge);g.stroke();});g.restore();
    g.lineJoin='round';bgPoly(g,edge);g.strokeStyle='#7fb2e4';g.lineWidth=2;g.stroke();bgPoly(g,edge.map(([x,y])=>[x+.5,y+.7]));g.strokeStyle='#f6fbff';g.lineWidth=.9;g.stroke(); // 鏡の厚み
   }
   // 飛び散った鏡のかけら
   const shard=(x,y,r,a)=>{const n=3+(rnd()*3|0),p=[];for(let k=0;k<n;k++){const b=a+k*TAU/n+(rnd()-.5)*.7,q=r*(.5+rnd()*.8);p.push([Math.cos(b)*q*1.4,Math.sin(b)*q*.8]);}g.save();g.translate(x,y);g.save();g.translate(r*.14+1.5,r*.24+2.5);g.fillStyle='rgba(38,66,116,.3)';bgPoly(g,p);g.fill();g.restore();
    const s=g.createLinearGradient(-r,-r,r,r),v=rnd();s.addColorStop(0,'#ffffff');s.addColorStop(.42,v<.5?'#c0dcf4':'#dfecf8');s.addColorStop(.5,v<.5?'#5f9be0':'#9cc0e4');s.addColorStop(1,'#e6f2fc');bgPoly(g,p);g.fillStyle=s;g.fill();g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(66,104,160,.45)';g.lineWidth=.7;g.beginPath();g.moveTo(...p[0]);g.lineTo(...p[1]);g.stroke();g.restore();};
   for(const [hx,hy,R] of holes)for(let i=0;i<5;i++){const a=rnd()*TAU,d=R*(1.3+rnd()*1.3);shard(hx+Math.cos(a)*d*1.1,hy+Math.sin(a)*d,2+rnd()**2*8,rnd()*TAU);}
   for(let i=0;i<16;i++)shard(462+(rnd()-.5)*190,478+(rnd()-.5)*170,2+rnd()**2*9,rnd()*TAU);
   // はがれ落ちた金箔
   for(const [x,y] of [[404,330],[150,470],[380,640],[534,382],[268,560],[440,250]])for(let k=0;k<9;k++){const px=x+(rnd()-.5)*46,py=y+(rnd()-.5)*34,r=1.4+rnd()**2*6,a=rnd()*TAU,p=[0,1,2,3,4].map(i=>[px+Math.cos(a+i*TAU/5)*r*(.5+rnd()*.7),py+Math.sin(a+i*TAU/5)*r*(.4+rnd()*.5)]),v=g.createLinearGradient(px-r,py-r,px+r,py+r);v.addColorStop(0,'#fff0b0');v.addColorStop(.5,'#d8b048');v.addColorStop(1,'#9c7a24');g.fillStyle='rgba(50,70,110,.25)';bgPoly(g,p.map(([u,w])=>[u+1,w+2]));g.fill();g.fillStyle=v;bgPoly(g,p);g.fill();}
   // 壁：藍と青の葉が幾重にも重なる
   const leaf=(x,y,l,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(6,16,48,.32)';g.beginPath();g.ellipse(l*.55+2,3,l*.56,l*.24,0,0,TAU);g.fill();const s=g.createLinearGradient(0,0,l*1.1,0);s.addColorStop(0,c[0]);s.addColorStop(.6,c[1]);s.addColorStop(1,c[2]);const half=k=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.2,k*l*.42,l*.7,k*l*.4,l*1.12,0);g.closePath();};g.fillStyle=s;half(-1);g.fill();half(1);g.fill();half(1);g.fillStyle='rgba(6,16,60,.24)';g.fill();
    g.strokeStyle='rgba(214,232,255,.55)';g.lineWidth=.7;g.beginPath();g.moveTo(0,0);g.lineTo(l*1.08,0);for(let k=1;k<5;k++){const u=l*k*.2;g.moveTo(u,0);g.lineTo(u+l*.13,-l*.2);g.moveTo(u,0);g.lineTo(u+l*.13,l*.2);}g.stroke();g.restore();};
   const LV=[['#0d1c50','#1c3a86','#3560b4'],['#142a6c','#2a56ae','#6a9ade'],['#0a1640','#16306e','#2a4c96'],['#3c5c96','#86aad8','#dfeafa'],['#1a2450','#3a4a8a','#8a92c8']];
   bgSides(g,(len,side)=>{const D=46;bgSoft(g,8,()=>{g.fillStyle='rgba(18,40,92,.6)';g.fillRect(-10,-10,len+20,D+2);});const s=g.createLinearGradient(0,0,0,D);s.addColorStop(0,'#081236');s.addColorStop(1,'#1a3474');g.fillStyle=s;g.fillRect(0,0,len,D-10);
    for(let k=0;k<3;k++){const y0=(side<2?20:27)-k*12;for(let x=-10;x<len+10;x+=9+rnd()*7){const r=rnd(),c=LV[r<.34?0:r<.62?1:r<.8?2:r<.9?3:4];leaf(x,y0+(rnd()-.5)*9,15+rnd()*12,Math.PI/2+(rnd()-.5)*2.3,c);}}
    g.strokeStyle='#c8a040';g.lineWidth=1.5;g.lineCap='round';for(let x=20+rnd()*30;x<len;x+=62+rnd()*44){const r=6+rnd()*5,y=24+rnd()*14;g.beginPath();for(let t=0;t<5.4;t+=.3)g.lineTo(x+Math.cos(t)*r*(1-t/7),y+Math.sin(t)*r*(1-t/7));g.stroke();g.beginPath();g.moveTo(x+r,y);g.quadraticCurveTo(x+r*1.6,y-r*1.4,x+r*2.7,y-r*1.1);g.stroke();}}); // 金の蔓
   // 金の花（四隅は大きく）
   const bloom=(x,y,r)=>{bgSoft(g,4,()=>{g.fillStyle='rgba(8,16,44,.5)';g.beginPath();g.arc(x+2,y+5,r*1.02,0,TAU);g.fill();});for(const [n,q,c1,c2] of [[11,1,'#8a6414','#e2bc4a'],[9,.76,'#a07820','#f4d874'],[7,.52,'#b48a2a','#ffeaa0']]){const o=rnd()*TAU;for(let k=0;k<n;k++){const a=o+k*TAU/n;g.save();g.translate(x,y);g.rotate(a);const l=r*q,s=g.createLinearGradient(0,0,l,0);s.addColorStop(0,c1);s.addColorStop(1,c2);g.fillStyle=s;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.3,-l*.42,l*.95,-l*.4,l*.94,-l*.06);g.lineTo(l*.86,0);g.lineTo(l*.96,l*.07);g.bezierCurveTo(l*.95,l*.4,l*.3,l*.42,0,0);g.fill();g.strokeStyle='rgba(92,62,8,.5)';g.lineWidth=.7;g.stroke();g.restore();}}
    const s=g.createRadialGradient(x-1,y-1,0,x,y,r*.24);s.addColorStop(0,'#fff4c0');s.addColorStop(1,'#a07218');g.fillStyle=s;g.beginPath();g.arc(x,y,r*.22,0,TAU);g.fill();};
   for(const [x,y,r] of [[15,15,27],[WIDTH-15,15,26],[15,HEIGHT-15,28],[WIDTH-15,HEIGHT-15,27],[50,9,14],[WIDTH-52,10,15],[10,56,14],[WIDTH-10,54,13],[52,HEIGHT-9,15],[WIDTH-50,HEIGHT-9,14],[WIDTH/2,12,24],[WIDTH/2-32,8,13],[WIDTH/2+32,9,13],[14,300,14],[WIDTH-14,438,15],[WIDTH/2+20,HEIGHT-13,14],[14,520,11],[WIDTH-13,232,12],[176,11,11],[438,HEIGHT-12,11],[198,HEIGHT-12,12]])bloom(x,y,r);
   // 白い鳥（羽を広げて壁ぎわにとまる）
   const dove=(x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);const wing=k=>{g.beginPath();g.moveTo(-s*.1,0);g.bezierCurveTo(s*.1,k*s*.7,-s*.2,k*s*1.35,-s*.75,k*s*1.55);for(let i=0;i<4;i++)g.lineTo(-s*(.72-i*.06),k*s*(1.2-i*.3)),g.lineTo(-s*(.86-i*.05),k*s*(1.08-i*.28));g.lineTo(-s*.5,0);g.closePath();},body=()=>{g.beginPath();g.moveTo(s*.72,0);g.quadraticCurveTo(s*.4,-s*.3,-s*.4,-s*.18);g.lineTo(-s*1.15,-s*.34);g.lineTo(-s*1.02,0);g.lineTo(-s*1.15,s*.34);g.lineTo(-s*.4,s*.18);g.quadraticCurveTo(s*.4,s*.3,s*.72,0);};
    g.save();g.translate(2,4);g.fillStyle='rgba(8,20,60,.4)';wing(1);g.fill();wing(-1);g.fill();body();g.fill();g.restore();const w=g.createLinearGradient(0,-s*1.5,0,s*1.5);w.addColorStop(0,'#d4e2f4');w.addColorStop(.5,'#ffffff');w.addColorStop(1,'#c4d6ee');g.fillStyle=w;for(const k of [1,-1]){wing(k);g.fill();g.strokeStyle='rgba(84,116,170,.5)';g.lineWidth=.8;g.stroke();}g.fillStyle='#ffffff';body();g.fill();g.strokeStyle='rgba(84,116,170,.45)';g.stroke();g.fillStyle='#c8a040';bgPoly(g,[[s*.7,-s*.07],[s*.94,0],[s*.7,s*.07]]);g.fill();g.fillStyle='#223';g.beginPath();g.arc(s*.5,-s*.08,s*.05,0,TAU);g.fill();g.restore();};
   dove(34,168,17,-.5);dove(WIDTH-32,330,17,2.6);dove(132,HEIGHT-32,15,-1.1);dove(WIDTH-130,30,14,2.1);dove(30,404,14,.6);dove(WIDTH-34,560,15,3.6);
   const q=bgRandom(1227);for(let i=0;i<8;i++){const x=70+q()*(WIDTH-140),y=300+q()*(HEIGHT-370);bgFallen(g,x,y,5+q()*2,q()*TAU,i%2?'#ffffff':'#dfeaf8',.3);} // 落ちた羽
   g.save();g.globalCompositeOperation='lighter';for(let i=0;i<34;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.6+q()*.7,i%3?'#ffffff':'#ffe6a0',.3+q()*.4);g.restore();
   bgGrain(g,rnd,6);bgVignette(g,'rgba(30,60,120,.34)',.5);
  }
 },
 // 火山（12/22。モンストのジパングのステージを参考に）：焼けた大地の割れ目から溶岩がのぞく火口。奥の火口だまりが大地を照らし、手前ほど黒く冷えた岩になる。
 //   壁は溶岩の海に浮かぶ灰色の大岩と、岩にしがみつく松、灯籠の明かり
 volcano:{
  base(g,rnd){
   const lx=WIDTH*.52,ly=HEIGHT*.27,heat=(x,y)=>Math.max(0,Math.min(1,1.12-Math.hypot((x-lx)*.92,y-ly)/470+Math.sin(x*.017+y*.011)*.1));
   bgCells(g,rnd,86,15,(e,v,x,y)=>{const h=heat(x,y),n=.5+.5*Math.sin(x*.021-y*.016+1)*Math.sin(y*.019+x*.008),c=.8+Math.min(1,e/16)*.2,b=v*13,l=Math.exp(-e*(1.1-h*.55))*Math.max(0,h*.75+n*.7-.44);return [(54+h*92+b)*c+l*215,(41+h*34+b*.8)*c+l*150,(38+h*4+b*.7)*c+l*30,1];}); // 大きな割れ目：熱いほど明るい
   bgCells(g,rnd,30,8,(e,v,x,y)=>{const h=heat(x,y),n=.5+.5*Math.sin(x*.03+y*.02)*Math.sin(y*.027-x*.012+2),l=Math.exp(-e*1.3)*Math.max(0,h*n*1.7-.42);return l>.05?[255,150+90*l,40,Math.min(.85,l)]:[v<.5?20:255,v<.5?10:160,v<.5?8:90,e<1.3?.12:.045];});
   for(let i=0;i<40;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;bgMist(g,x,y,30+rnd()*80,rnd()<heat(x,y)?'#d8642a':'#1c1414',.13);}
   for(let i=0;i<240;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;bgBlob(g,x,y,2+rnd()*7,rnd()<.6?'#1a100e':'#ffb070',.1+rnd()*.12);}
   // 火口だまり：煮えたぎる溶岩。黒い皮が浮き、縁は赤熱した岩
   const ring=(r,j,p)=>{const o=[];for(let k=0;k<46;k++){const a=k*TAU/46,q=r*(1+Math.sin(a*3+p)*.09+Math.sin(a*7+p*2)*.05+(rnd()-.5)*j);o.push([lx+Math.cos(a)*q*1.3,ly+Math.sin(a)*q*.86]);}return o;};
   g.save();g.globalCompositeOperation='lighter';bgMist(g,lx,ly,300,'#ff6a1a',.34);bgMist(g,lx,ly,190,'#ff9a2a',.3);g.restore();
   const rim=ring(92,.1,1),lava=ring(78,.07,1.1);bgSoft(g,7,()=>{g.fillStyle='rgba(28,8,4,.6)';bgPoly(g,rim.map(([x,y])=>[x,y+6]));g.fill();});bgPoly(g,rim);const rg=g.createRadialGradient(lx,ly,56,lx,ly,128);rg.addColorStop(0,'#e0571c');rg.addColorStop(1,'#4c2018');g.fillStyle=rg;g.fill();g.strokeStyle='rgba(255,170,90,.42)';g.lineWidth=1.4;g.stroke();
   g.save();bgPoly(g,lava);g.clip();const lg=g.createRadialGradient(lx,ly,6,lx,ly,112);lg.addColorStop(0,'#fff6b8');lg.addColorStop(.35,'#ffd044');lg.addColorStop(.72,'#ff8a1c');lg.addColorStop(1,'#d23c0c');g.fillStyle=lg;g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<26;i++){const a=rnd()*TAU,d=26+rnd()*74,x=lx+Math.cos(a)*d*1.25,y=ly+Math.sin(a)*d*.82,r=5+rnd()*13,p=[];for(let k=0;k<7;k++){const b=k*TAU/7+rnd()*.4;p.push([x+Math.cos(b)*r*1.4*(.6+rnd()*.5),y+Math.sin(b)*r*.7*(.6+rnd()*.5)]);}bgPoly(g,p);g.fillStyle='rgba(120,34,10,'+(.24+rnd()*.42)+')';g.fill();g.strokeStyle='rgba(255,236,140,.55)';g.lineWidth=1.1;g.stroke();}
   for(let i=0;i<13;i++){const a=rnd()*TAU,d=rnd()*62,x=lx+Math.cos(a)*d*1.2,y=ly+Math.sin(a)*d*.8,r=2+rnd()*5;g.strokeStyle='rgba(255,252,214,.8)';g.lineWidth=1.1;g.beginPath();g.ellipse(x,y,r,r*.7,0,0,TAU);g.stroke();bgMist(g,x,y,r,'#ffffff',.5);}
   bgSoft(g,5,()=>{g.strokeStyle='rgba(110,18,2,.7)';g.lineWidth=11;bgPoly(g,lava);g.stroke();});g.restore();
   // 火口から走る溶岩の筋：枝分かれし、先ほど細く赤い
   const vein=(x,y,a,l,w)=>{const p=[[x,y]];let b=a;for(let k=0;k<l;k++){b+=(rnd()-.5)*.95;b+=(a-b)*.25;x+=Math.cos(b)*(7+rnd()*8);y+=Math.sin(b)*(7+rnd()*8);p.push([x,y]);if(w>1.6&&k>1&&rnd()<.24)vein(x,y,b+(rnd()<.5?-.8:.8),Math.max(3,l-k-2)*.7,w*.55);}V.push([p,w]);},V=[];
   for(let k=0;k<13;k++){const a=k*TAU/13+(rnd()-.5)*.3;vein(lx+Math.cos(a)*108,ly+Math.sin(a)*72,a,9+rnd()*9,3+rnd()*1.7);}for(const [x,y,a,l] of [[120,560,.4,9],[470,600,2.7,10],[300,650,-.5,7],[86,420,1.3,7],[540,500,1.9,7]])vein(x,y,a,l,2.6);
   const run=(w,c,m)=>{g.strokeStyle=c;g.lineCap=g.lineJoin='round';for(const [p,b] of V)for(let i=1;i<p.length;i++){g.lineWidth=Math.max(.5,b*w*(1-i/p.length*.75));g.beginPath();g.moveTo(...p[i-1]);g.lineTo(...p[i]);g.stroke();}};
   run(2.7,'rgba(30,8,4,.55)');g.save();g.globalCompositeOperation='lighter';const gl=document.createElement('canvas');gl.width=WIDTH;gl.height=HEIGHT;{const o=g,G=gl.getContext('2d');G.strokeStyle='rgba(255,96,20,.8)';G.lineCap='round';for(const [p,b] of V){G.lineWidth=b*2.6;G.beginPath();p.forEach(([x,y],i)=>i?G.lineTo(x,y):G.moveTo(x,y));G.stroke();}bgSoft(o,7,()=>o.drawImage(gl,0,0));}g.restore();run(1.25,'#ff7a1c');run(.6,'#ffe27a');
   // 転がる岩と、冷えて固まった溶岩の板
   for(let i=0;i<38;i++){const x=70+rnd()*(WIDTH-140),y=70+rnd()*(HEIGHT-140);if(Math.hypot((x-lx)/1.3,(y-ly)/.86)<106)continue;stoneChunk(g,rnd,x,y,2.5+rnd()**2.4*13,rnd()<.5?'#5a4640':'#463834');}
   for(const [x,y,s] of [[170,488,30],[452,470,26],[338,560,34],[112,300,20],[508,340,18]]){const p=[];for(let k=0;k<8;k++){const a=k*TAU/8+rnd()*.3;p.push([x+Math.cos(a)*s*(.8+rnd()*.35),y+Math.sin(a)*s*(.52+rnd()*.25)]);}bgSoft(g,4,()=>{g.fillStyle='rgba(14,4,2,.6)';bgPoly(g,p.map(([a,b])=>[a+2,b+6]));g.fill();});g.fillStyle='#2a1b18';bgPoly(g,p.map(([a,b])=>[a,b+5]));g.fill();const c=g.createLinearGradient(x,y-s*.7,x,y+s*.7);c.addColorStop(0,'#8a5844');c.addColorStop(1,'#47322c');bgPoly(g,p);g.fillStyle=c;g.fill();g.strokeStyle='rgba(255,176,110,.4)';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(20,8,6,.5)';for(const k of [.35,.62,.84]){bgPoly(g,p.map(([a,b])=>[x+(a-x)*k,y+(b-y)*k]));g.stroke();}} // しわの寄った溶岩
   // 壁：溶岩の海に浮かぶ灰色の大岩
   const rock=(x,y,r,z,c)=>{const n=8,p=[];for(let k=0;k<n;k++){const a=k*TAU/n+rnd()*.35;p.push([x+Math.cos(a)*r*(.78+rnd()*.3)*1.1,y+Math.sin(a)*r*(.68+rnd()*.28)]);}g.fillStyle='rgba(30,8,4,.3)';for(const o of [3,6]){bgPoly(g,p.map(([a,b])=>[a+o*.7,b+z+o]));g.fill();}const b=g.createLinearGradient(0,y,0,y+r+z);b.addColorStop(0,'#5a4a42');b.addColorStop(1,'#a8441c');g.fillStyle=b;bgPoly(g,p.map(([a,q])=>[a,q+z]));g.fill();for(let k=0;k<n;k++){const q=p[k],w=p[(k+1)%n];if(w[0]<q[0]){bgPoly(g,[q,w,[w[0],w[1]+z],[q[0],q[1]+z]]);g.fillStyle=b;g.fill();g.strokeStyle='rgba(24,10,8,.5)';g.lineWidth=.8;g.stroke();}}
    const s=g.createLinearGradient(x-r,y-r,x+r,y+r);s.addColorStop(0,bgRgb(c+38,c+32,c+26));s.addColorStop(1,bgRgb(c-14,c-22,c-28));bgPoly(g,p);g.fillStyle=s;g.fill();g.strokeStyle='rgba(255,240,216,.4)';g.lineWidth=1;g.stroke();g.save();bgPoly(g,p);g.clip();for(let k=0;k<4;k++){const a=rnd()*TAU;bgPoly(g,[[x,y],[x+Math.cos(a)*r*1.3,y+Math.sin(a)*r*1.3],[x+Math.cos(a+.7)*r*1.3,y+Math.sin(a+.7)*r*1.3]]);g.fillStyle=k%2?'rgba(255,255,240,.1)':'rgba(40,24,20,.17)';g.fill();}g.strokeStyle='rgba(50,34,30,.45)';g.beginPath();g.moveTo(x-r,y+r*(rnd()-.5)*.5);g.lineTo(x-r*.1,y+(rnd()-.5)*r*.4);g.lineTo(x+r,y+(rnd()-.5)*r*.7);g.stroke();if(rnd()<.35)bgBlob(g,x-r*.4,y-r*.3,r*.7,'#66703a',.5);g.restore();};
   bgSides(g,(len,side)=>{const D=48,s=g.createLinearGradient(0,0,0,D+14);s.addColorStop(0,'#8a2408');s.addColorStop(.55,'#ff7418');s.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=s;g.fillRect(0,0,len,D+14);for(let i=0;i<len/7;i++){const x=rnd()*len,y=rnd()*D;g.strokeStyle=rnd()<.5?'rgba(255,226,110,.6)':'rgba(120,24,6,.5)';g.lineWidth=1+rnd()*1.6;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y+5,x+20,y+(rnd()-.5)*7);g.stroke();}});
   const ST=[];for(const side of [0,1,2,3])for(let k=0;k<2;k++)for(let u=-6;u<(side<2?WIDTH:HEIGHT)+10;u+=30+rnd()*17){const d=(k?33:9)+rnd()*9;ST.push([...(side===0?[u,d]:side===1?[u,HEIGHT-d]:side===2?[d,u]:[WIDTH-d,u]),(k?12:20)+rnd()*9]);}ST.sort((a,b)=>a[1]-b[1]).forEach(([x,y,r])=>rock(x,y,r,5+r*.35,132+rnd()*34));
   // 松：曲がった幹と、層になった葉（岩の上から見下ろす）
   const pine=(x,y,s,f)=>{g.save();g.translate(x,y);g.scale(f,1);bgSoft(g,4,()=>{g.fillStyle='rgba(24,8,4,.5)';g.beginPath();g.ellipse(6*s,9*s,24*s,14*s,0,0,TAU);g.fill();});g.lineCap='round';for(const [w,c] of [[6,'#24140e'],[3.4,'#6d4630'],[1.1,'#b07a50']]){g.strokeStyle=c;g.lineWidth=w*s;g.beginPath();g.moveTo(-14*s,14*s);g.quadraticCurveTo(-10*s,0,0,0);g.quadraticCurveTo(10*s,0,18*s,-12*s);g.moveTo(-2*s,0);g.quadraticCurveTo(-8*s,-8*s,-5*s,-16*s);g.stroke();}
    for(const [a,b,r] of [[-8,-14,11],[8,-4,10],[20,-13,12],[2,-20,9],[-14,-4,8]]){for(const [o,c] of [[2.4,'#152612'],[0,'#33562a'],[-1.6,'#5d8a3c']]){g.strokeStyle=c;g.lineWidth=1.2*s;for(let k=0;k<20;k++){const t=k*TAU/20+rnd()*.3,q=r*s*(o>0?1:o<0?.66:.9);g.beginPath();g.moveTo(a*s,b*s+o*s);g.lineTo(a*s+Math.cos(t)*q*1.2,b*s+o*s+Math.sin(t)*q*.7);g.stroke();}}}g.restore();};
   pine(38,126,1,1);pine(WIDTH-40,216,.95,-1);pine(36,470,.9,1);pine(WIDTH-38,584,1.05,-1);pine(170,30,.75,1);pine(462,28,.8,-1);pine(86,HEIGHT-24,.85,1);
   // 灯籠：石の笠と火袋の明かり
   const toro=(x,y,s)=>{g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y+4*s,46*s,'#ffb040',.4);g.restore();g.fillStyle='rgba(20,8,4,.5)';g.beginPath();g.ellipse(x+2,y+20*s,12*s,5*s,0,0,TAU);g.fill();const st=(p,a,b)=>{const c=g.createLinearGradient(x-12*s,0,x+12*s,0);c.addColorStop(0,a);c.addColorStop(.4,b);c.addColorStop(1,'#4c403c');bgPoly(g,p.map(([u,v])=>[x+u*s,y+v*s]));g.fillStyle=c;g.fill();g.strokeStyle='rgba(30,16,12,.65)';g.lineWidth=.9;g.stroke();};
    st([[-9,20],[9,20],[6,15],[-6,15]],'#77685f','#b8a89a');st([[-3.4,15],[3.4,15],[3.4,9],[-3.4,9]],'#6d5f57','#a89888');st([[-8,10],[8,10],[7,7],[-7,7]],'#77685f','#b8a89a');g.fillStyle='#ffcf62';g.fillRect(x-5.4*s,y-2*s,10.8*s,9*s);g.fillStyle='#fff6cc';g.fillRect(x-2.6*s,y,5.2*s,6*s);g.strokeStyle='#4c3a30';g.lineWidth=1.3*s;g.strokeRect(x-5.4*s,y-2*s,10.8*s,9*s);g.beginPath();g.moveTo(x,y-2*s);g.lineTo(x,y+7*s);g.stroke();st([[-13,-1],[13,-1],[6,-8],[2,-11],[-2,-11],[-6,-8]],'#8a7a6e','#d0c0ae');};
   for(const [x,y,s] of [[30,304,1],[WIDTH-30,384,1],[30,632,.95],[WIDTH-32,86,.95],[250,HEIGHT-30,.95],[370,HEIGHT-30,.95],[310,16,1]])toro(x,y,s);
   // 舞う火の粉と陽炎のかすみ
   const q=bgRandom(1230);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<90;i++){const x=q()*WIDTH,y=q()*HEIGHT;bgMote(g,x,y,.6+q()*1.1,i%3?'#ff8a2a':'#ffe08a',.35+q()*.55);}bgMist(g,lx,ly,130,'#fff0a0',.2);g.restore();
   bgSoft(g,16,()=>{g.fillStyle='rgba(60,38,34,.26)';g.beginPath();for(const [x,y,a,b] of [[130,210,90,22],[500,430,84,20],[250,500,110,20],[430,652,90,20]]){g.moveTo(x+a,y);g.ellipse(x,y,a,b,-.15,0,TAU);}g.fill();});
   bgGrain(g,rnd,9);bgVignette(g,'rgba(24,4,0,.5)',.48);
  }
 },
 // ディスコ（12/22。モンストのティファレトのステージを参考に）：真上から見た鏡のダンスホール。鏡のタイルが同心円に並ぶ床、淡い水色の丸い舞台と、
 //   中央に鱗のように重なる青い光の水晶。四すみと壁の大きなミラーボールから白い光の筋がのび、床に光の粒が散る
 disco:{
  base(g,rnd){
   const cx=WIDTH/2,cy=HEIGHT*.5;g.fillStyle='#4c446a';g.fillRect(0,0,WIDTH,HEIGHT);
   // 鏡のタイルの床：外ほど大きい。向きのちがいで明るさと色が変わる
   const mirror=(x,y,v)=>{const w=.5+.5*Math.sin(x*.012-y*.009+1.4);return v<.09?[236,240,255]:v<.17?[222,170+30*w,236]:v<.25?[150,196,240]:[92+v*74+w*22,84+v*66+w*12,126+v*70+w*16];};
   for(let i=0,r=40;r<560;i++){const h=10+r*.052,n=Math.max(16,Math.round(TAU*r/(h*1.32)));for(let k=0;k<n;k++){const a=(k+(i%2)*.5)*TAU/n,b=a+TAU/n,mx=cx+Math.cos((a+b)/2)*r,my=cy+Math.sin((a+b)/2)*r;if(mx<-40||mx>WIDTH+40||my<-40||my>HEIGHT+40)continue;const c=mirror(mx,my,rnd()),p=[[cx+Math.cos(a)*(r+.8),cy+Math.sin(a)*(r+.8)],[cx+Math.cos(b)*(r+.8),cy+Math.sin(b)*(r+.8)],[cx+Math.cos(b)*(r+h-.8),cy+Math.sin(b)*(r+h-.8)],[cx+Math.cos(a)*(r+h-.8),cy+Math.sin(a)*(r+h-.8)]],s=g.createLinearGradient(p[0][0],p[0][1],p[2][0],p[2][1]);s.addColorStop(0,bgRgb(c[0]+20,c[1]+20,c[2]+20));s.addColorStop(1,bgRgb(c[0]-16,c[1]-16,c[2]-10));bgPoly(g,p);g.fillStyle=s;g.fill();}r+=h;}
   for(let i=0;i<22;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,60+rnd()*90,['#c86af0','#5a8af0','#2a1e4a'][i%3],.17);
   // 丸い舞台：雲形の張り出しと、厚みのある水色の輪
   const plate=(fn,c1,c2)=>{bgSoft(g,8,()=>{g.save();g.translate(3,9);g.fillStyle='rgba(24,14,60,.5)';fn();g.fill('evenodd');g.restore();});g.save();g.translate(0,5);g.fillStyle='#7f9ed0';fn();g.fill('evenodd');g.restore();const s=g.createLinearGradient(cx-200,cy-240,cx+200,cy+240);s.addColorStop(0,c1);s.addColorStop(1,c2);g.fillStyle=s;fn();g.fill('evenodd');g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.4;g.stroke();};
   for(const [x,y,r] of [[cx,cy-206,72],[cx-176,cy+142,56],[cx+176,cy+142,56],[cx-190,cy-96,34],[cx+190,cy-96,34],[cx,cy+214,44]])plate(()=>{g.beginPath();g.arc(x,y,r,0,TAU);},'#aecbea','#7fa3d2');
   plate(()=>{g.beginPath();g.arc(cx,cy,208,0,TAU);g.arc(cx,cy,150,0,TAU,true);},'#cfe2f3','#8fb2dc');
   for(const [r,w,c] of [[200,1.4,'rgba(120,150,210,.5)'],[158,1.4,'rgba(120,150,210,.5)'],[179,8,'rgba(255,255,255,.2)']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();}
   for(let k=0;k<36;k++){const a=k*TAU/36,x=cx+Math.cos(a)*179,y=cy+Math.sin(a)*179,c=['#ff9ae0','#8ae8ff','#fff0a0'][k%3];g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,11,c,.3);g.restore();g.fillStyle='#ffffff';g.beginPath();g.arc(x,y,3,0,TAU);g.fill();g.strokeStyle=c;g.lineWidth=1.5;g.stroke();} // 縁の電球
   {g.save();g.beginPath();g.arc(cx,cy,150,0,TAU);g.clip();g.fillStyle='rgba(30,18,66,.44)';g.fillRect(cx-150,cy-150,300,300);bgSoft(g,9,()=>{g.strokeStyle='rgba(16,8,46,.75)';g.lineWidth=22;g.beginPath();g.arc(cx,cy,152,0,TAU);g.stroke();});g.restore();}
   // 青い光の水晶：鱗のような花びらが外から内へ重なる
   g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,cy,165,'#3ab0ff',.5);g.restore();
   for(let k=0,r=122;r>6;k++,r-=12.5){const n=Math.max(5,Math.round(TAU*r/21));for(let i=0;i<n;i++){const a=(i+(k%2)*.5)*TAU/n,l=25,t=1-r/122,v=rnd();g.save();g.translate(cx+Math.cos(a)*(r-10),cy+Math.sin(a)*(r-10));g.rotate(a);const s=g.createLinearGradient(-4,0,l,0);s.addColorStop(0,bgRgb(38+t*90,110+t*80,214));s.addColorStop(.6,v<.24?'#b48cf4':bgRgb(86+t*100,186+t*44,250));s.addColorStop(1,'#eafcff');g.beginPath();g.moveTo(-6,-10);g.quadraticCurveTo(l*.72,-12.5,l,0);g.quadraticCurveTo(l*.72,12.5,-6,10);g.closePath();g.globalAlpha=.86;g.fillStyle=s;g.fill();g.globalAlpha=1;g.strokeStyle='rgba(236,252,255,.75)';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(20,60,170,.34)';g.beginPath();g.moveTo(-4,0);g.lineTo(l*.6,0);g.stroke();if(v>.72){g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(l*.56,-3.6,3.4,1.5,.5,0,TAU);g.fill();}g.restore();}}
   g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,cy,58,'#c0f0ff',.34);bgMist(g,cx,cy,18,'#ffffff',.5);g.restore();
   // 壁：小さな鏡のタイル。内側は光る縁取り
   bgSides(g,(len,side)=>{const D=36;bgSoft(g,8,()=>{g.fillStyle='rgba(20,10,54,.6)';g.fillRect(-10,-10,len+20,D+16);});g.fillStyle='#46589a';g.fillRect(0,0,len,D);
    for(let y=0;y<D;y+=9)for(let x=0;x<len;x+=9){const v=rnd(),w=.5+.5*Math.sin(x*.03+y*.1+side);g.fillStyle=v<.26?'#f4faff':v<.36?'#f0b4f0':bgRgb(92+v*96+w*34,120+v*92+w*30,196+v*50);g.fillRect(x+.6,y+.6,7.8,7.8);g.fillStyle='rgba(255,255,255,.28)';bgPoly(g,[[x+.6,y+.6],[x+8.4,y+.6],[x+.6,y+8.4]]);g.fill();}
    const s=g.createLinearGradient(0,0,0,D);s.addColorStop(0,'rgba(30,16,84,.55)');s.addColorStop(1,'rgba(30,16,84,0)');g.fillStyle=s;g.fillRect(0,0,len,D);
    g.save();g.globalCompositeOperation='lighter';bgSoft(g,5,()=>{g.strokeStyle='rgba(214,120,255,.75)';g.lineWidth=8;g.beginPath();g.moveTo(0,D+1);g.lineTo(len,D+1);g.stroke();});g.restore();g.fillStyle='#f4e4ff';g.fillRect(0,D,len,2.4);g.fillStyle='#8a6ad0';g.fillRect(0,D+2.4,len,1.6);});
   // 奥の紫水晶の幕、手前の両すみの水晶
   {bgSoft(g,6,()=>{g.fillStyle='rgba(24,8,60,.6)';g.fillRect(cx-58,0,116,56);});for(let k=0;k<13;k++){const x=cx-54+k*9,h=38+Math.abs(k-6)*2.6+rnd()*8,s=g.createLinearGradient(x,0,x+9,h);s.addColorStop(0,'#7a3ad0');s.addColorStop(.5,k%2?'#dca6ff':'#a86af4');s.addColorStop(1,'#fbeaff');g.fillStyle=s;bgPoly(g,[[x,0],[x+9,0],[x+9,h-7],[x+4.5,h],[x,h-7]]);g.fill();g.strokeStyle='rgba(255,240,255,.6)';g.lineWidth=.8;g.stroke();}g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,24,86,'#c06aff',.4);g.restore();}
   for(const f of [1,-1])for(let k=0;k<7;k++){const a=-Math.PI/2+.12+k*.22,l=70-Math.abs(k-3)*9+rnd()*12,s=g.createLinearGradient(0,0,l,0);s.addColorStop(0,'#5a2ab8');s.addColorStop(.6,k%2?'#c890ff':'#9a5af0');s.addColorStop(1,'#ffeaff');g.save();g.translate(f>0?-6:WIDTH+6,HEIGHT+6);g.scale(f,1);g.rotate(a);g.fillStyle=s;bgPoly(g,[[0,-7],[l*.8,-6],[l,0],[l*.8,6],[0,7]]);g.fill();g.fillStyle='rgba(255,255,255,.24)';bgPoly(g,[[0,-7],[l*.8,-6],[l,0],[0,-1]]);g.fill();g.strokeStyle='rgba(255,236,255,.65)';g.lineWidth=.8;g.stroke();g.restore();}
   // 光の筋：ミラーボールから床へ。先ほど広がって消える
   const balls=[[8,8,50,'p'],[WIDTH-8,8,50,'p'],[2,300,34,'b'],[WIDTH-2,430,36,'b'],[4,520,26,'p'],[WIDTH-4,196,26,'p'],[cx,HEIGHT+4,38,'p']];
   g.save();g.globalCompositeOperation='lighter';bgSoft(g,3,()=>{const ray=(x,y,a,l,w,c)=>{const s=g.createLinearGradient(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l);s.addColorStop(0,'rgba('+c+',.3)');s.addColorStop(1,'rgba('+c+',0)');g.fillStyle=s;bgPoly(g,[[x,y],[x+Math.cos(a-w)*l,y+Math.sin(a-w)*l],[x+Math.cos(a+w)*l,y+Math.sin(a+w)*l]]);g.fill();};
    for(const [x,y,,t] of balls){const m=Math.atan2(cy-y,cx-x);for(const [o,w] of [[-.42,.035],[-.12,.05],[.2,.04],[.5,.03]])ray(x,y,m+o+(rnd()-.5)*.1,250+rnd()*190,w,t==='p'?'255,226,250':'214,240,255');}});g.restore();
   // ミラーボール：球に沿って並ぶ鏡のタイル
   const ball=(x,y,r,t)=>{bgSoft(g,6,()=>{g.fillStyle='rgba(20,8,56,.6)';g.beginPath();g.arc(x+3,y+6,r+2,0,TAU);g.fill();});g.fillStyle=t==='p'?'#7a3a8a':'#2c4a96';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();const m=Math.round(r/3.1);for(let j=0;j<m;j++){const u0=-Math.PI/2+j*Math.PI/m,u1=u0+Math.PI/m,n=Math.max(4,Math.round(m*1.5*Math.cos((u0+u1)/2)));for(let k=0;k<n;k++){const w0=-Math.PI/2+k*Math.PI/n,w1=w0+Math.PI/n,P=(u,w)=>[x+Math.sin(w)*Math.cos(u)*r*.98,y+Math.sin(u)*r*.98],um=(u0+u1)/2,wm=(w0+w1)/2,L=Math.max(0,Math.sin(wm)*Math.cos(um)*-.45-Math.sin(um)*.5+Math.cos(wm)*Math.cos(um)*.66),v=rnd(),b=70+L*120+v*46;g.fillStyle=v>.88?'#ffffff':t==='p'?bgRgb(b+66,b*.72+18,b+44):bgRgb(b*.72,b+14,b+72);const e=.012;bgPoly(g,[P(u0+e,w0+e),P(u0+e,w1-e),P(u1-e,w1-e),P(u1-e,w0+e)]);g.fill();}}
    const s=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);s.addColorStop(0,'rgba(255,255,255,.55)');s.addColorStop(.45,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(24,6,70,.5)');g.fillStyle=s;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='#f0dc9a';g.lineWidth=1.8;g.beginPath();g.arc(x,y,r+1,0,TAU);g.stroke();g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,r*2,t==='p'?'#ff8af0':'#6ac0ff',.26);g.restore();};
   for(const b of balls)ball(...b);
   // 床に散る光の粒（ミラーボールの反射）と、きらめき
   const q=bgRandom(1231);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<96;i++){const x=q()*WIDTH,y=q()*HEIGHT,a=Math.atan2(y-cy,x-cx),r=3+q()*5,c=['#ffffff','#ffb4f0','#a0e4ff','#fff0b0'][i%4];g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=.16+q()*.3;g.fillStyle=c;g.beginPath();g.ellipse(0,0,r*1.35,r*.72,0,0,TAU);g.fill();g.restore();}
   for(const [x,y,s] of [[36,30,13],[WIDTH-34,36,12],[24,288,9],[WIDTH-20,416,10],[cx-30,cy-36,8],[cx+44,cy+22,9],[cx+12,HEIGHT-18,9]]){g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.3;g.beginPath();g.moveTo(x-s,y);g.lineTo(x+s,y);g.moveTo(x,y-s);g.lineTo(x,y+s);g.stroke();bgMist(g,x,y,s*.9,'#ffffff',.9);}g.restore();
   bgGrain(g,rnd,6);bgVignette(g,'rgba(30,8,70,.42)',.5);
  }
 },
 // 鉱山（12/22 完全新規）：地の底の採掘場。暗い岩の床を古いトロッコの線路が曲がりながら渡り、岩の裂け目に青と紫の水晶が静かに光る。
 //   光をためた小さな地下水、鉱石を積んだトロッコ、金の鉱脈。壁は坑木で支えた岩肌と水晶の群れ、ランタンの小さな灯り。暗さの中に光だけが浮かぶ
 mine:{
  base(g,rnd){
   const glow=[[92,150,'#4ab8ff'],[528,268,'#a070ff'],[86,560,'#8a62ff'],[522,622,'#3ad0e8'],[430,96,'#4ab8ff'],[196,664,'#3ad0e8']],near=(x,y)=>glow.reduce((m,[a,b])=>Math.max(m,1-Math.hypot(x-a,y-b)/190),0);
   bgCells(g,rnd,50,11,(e,v,x,y)=>{const h=near(x,y),c=.62+Math.min(1,e/11)*.38,b=v*13;return [(33+b)*c+h*3,(35+b)*c+h*16,(46+b*1.1)*c+h*32,1];});
   bgCells(g,rnd,19,5,(e,v)=>[v<.5?4:120,v<.5?6:130,v<.5?12:160,e<1.3?.2:.03+.05*v]);
   for(let i=0;i<34;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,34+rnd()*80,['#4a5068','#07080f','#3c3540'][i%3],.17);
   // 金の鉱脈：岩の割れ目に細くのびる
   for(const [x0,y0,a0,n] of [[330,70,2.1,17],[556,430,2.6,15],[60,330,.3,13],[350,690,-.9,12]]){let x=x0,y=y0,a=a0;const p=[[x,y]];for(let k=0;k<n;k++){a+=(rnd()-.5)*.95;a+=(a0-a)*.2;x+=Math.cos(a)*(7+rnd()*8);y+=Math.sin(a)*(7+rnd()*8);p.push([x,y]);}for(const [w,c,o] of [[4.4,'rgba(6,5,10,.7)',1],[2,'#7e5c26',0],[.9,'#dcb25c',-.5]]){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();p.forEach(([u,v],k)=>k?g.lineTo(u,v+o):g.moveTo(u,v+o));g.stroke();}for(const [u,v] of p)for(let k=0;k<2;k++){const s=1+rnd()*2.6;g.save();g.translate(u+(rnd()-.5)*13,v+(rnd()-.5)*13);g.rotate(rnd()*TAU);g.fillStyle=rnd()<.4?'#ffe6a0':'#b88a3c';bgPoly(g,[[-s,0],[0,-s*.8],[s,0],[0,s*.8]]);g.fill();g.restore();}}
   // 地下水：底から青く光る澄んだ水
   const pool=(cx,cy,rx,ry,c1,c2)=>{const p=[];for(let k=0;k<34;k++){const a=k*TAU/34,q=1+Math.sin(a*3+cx)*.1+Math.sin(a*5+cy)*.07+(rnd()-.5)*.09;p.push([cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q]);}g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,cy,rx*2,c1,.2);g.restore();bgPoly(g,p.map(([x,y])=>[cx+(x-cx)*1.1,cy+(y-cy)*1.12-1]));g.fillStyle='#171a26';g.fill();g.strokeStyle='rgba(150,180,220,.22)';g.lineWidth=1.2;g.stroke();
    g.save();bgPoly(g,p);g.clip();const s=g.createRadialGradient(cx,cy+ry*.2,4,cx,cy,rx);s.addColorStop(0,c1);s.addColorStop(.5,c2);s.addColorStop(1,'#071422');g.fillStyle=s;g.fillRect(0,0,WIDTH,HEIGHT);for(let k=0;k<rx*.4;k++){const a=rnd()*TAU,d=Math.sqrt(rnd()),r=3+rnd()*7;g.fillStyle='rgba(6,20,36,.24)';g.beginPath();g.ellipse(cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry,r,r*.6,rnd()*3,0,TAU);g.fill();}for(let k=1;k<4;k++){g.strokeStyle='rgba(206,244,255,'+(.34-k*.07)+')';g.lineWidth=1;g.beginPath();g.ellipse(cx-rx*.2,cy-ry*.1,rx*.16*k,ry*.2*k,0,0,TAU);g.stroke();}bgSoft(g,5,()=>{g.strokeStyle='rgba(2,8,18,.85)';g.lineWidth=12;bgPoly(g,p);g.stroke();});g.restore();
    g.strokeStyle='rgba(170,226,250,.42)';g.lineWidth=1.1;bgPoly(g,p);g.stroke();for(let k=0;k<15;k++){const a=rnd()*TAU,q=1.08+rnd()*.12;stoneChunk(g,rnd,cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q,3+rnd()*6,'#454a5e');}};
   pool(182,238,64,42,'#4fc4e4','#1f6e9c');pool(446,524,50,32,'#7a86ea','#3a3f9a');
   // 線路：砂利・枕木・さびた2本の鉄。左下から右上へ大きく曲がる
   const P=(t)=>{const u=1-t,B=[[118,790],[128,470],[500,456],[470,-50]];return [0,1].map(i=>u*u*u*B[0][i]+3*u*u*t*B[1][i]+3*u*t*t*B[2][i]+t*t*t*B[3][i]);},T=[];let len=0,pr=P(0);for(let i=0;i<=600;i++){const c=P(i/600);len+=Math.hypot(c[0]-pr[0],c[1]-pr[1]);T.push([...c,len]);pr=c;}
   const at=s=>{let i=T.findIndex(q=>q[2]>=s);if(i<1)i=1;const a=T[i-1],b=T[Math.min(i+1,600)];return [a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])];},off=(o,step=8)=>{const r=[];for(let s=0;s<len;s+=step){const [x,y,a]=at(s);r.push([x-Math.sin(a)*o,y+Math.cos(a)*o]);}return r;},line=(q,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='butt';g.lineJoin='round';g.beginPath();q.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
   bgSoft(g,7,()=>line(off(0),'rgba(5,5,10,.55)',58));for(let i=0;i<620;i++){const [x,y,a]=at(rnd()*len),o=(rnd()+rnd()-1)*31,r=1.4+rnd()*3.4,v=rnd()*28;g.fillStyle=bgRgb(38+v,38+v,48+v);g.beginPath();g.ellipse(x-Math.sin(a)*o,y+Math.cos(a)*o,r,r*.75,rnd()*3,0,TAU);g.fill();}
   for(let s=6;s<len;s+=21){const [x,y,a]=at(s);if(rnd()<.07)continue;g.save();g.translate(x,y);g.rotate(a+(rnd()-.5)*.1);const l=26+rnd()*4;g.fillStyle='rgba(2,2,6,.6)';g.fillRect(-4,-l+2,11,l*2);const c=g.createLinearGradient(-5,0,5,0);c.addColorStop(0,'#6b5138');c.addColorStop(.4,'#4c3828');c.addColorStop(1,'#261a14');g.fillStyle=c;g.fillRect(-5,-l,10,l*2);g.strokeStyle='rgba(16,8,6,.5)';g.lineWidth=.8;for(const o of [-2,1.4]){g.beginPath();g.moveTo(o,-l);g.lineTo(o+(rnd()-.5)*2,l);g.stroke();}g.fillStyle='rgba(190,150,104,.24)';g.fillRect(-5,-l,1.2,l*2);for(const o of [-16,16]){g.fillStyle='#1a1616';g.fillRect(-4,o-5,8,10);}g.restore();}
   for(const o of [-16,16]){const q=off(o,5);line(q.map(([x,y])=>[x+2,y+3]),'rgba(2,2,6,.6)',6);line(q,'#3a2c2a',5.4);line(q,'#7d6f72',3);line(q.map(([x,y])=>[x-.7,y-.7]),'rgba(206,220,240,.6)',1);}
   // 水晶の群れ：根元の岩から放射状に立つ六角の柱
   const PAL={'#4ab8ff':['#0e3a78','#2f8ce0','#c4ecff'],'#a070ff':['#33207a','#8a5ae8','#ead8ff'],'#8a62ff':['#2a1c74','#7850e0','#e0d2ff'],'#3ad0e8':['#0c4a62','#26a6c4','#c8fbff']};
   const crystal=(x,y,l,w,a,c)=>{g.save();g.translate(x,y);g.rotate(a);const tip=l*.82,s=g.createLinearGradient(0,0,l,0);s.addColorStop(0,c[0]);s.addColorStop(.55,c[1]);s.addColorStop(1,c[2]);bgPoly(g,[[0,-w*.7],[tip,-w],[l,-w*.1],[tip,w],[0,w*.7]]);g.fillStyle=s;g.fill();g.fillStyle='rgba(255,255,255,.24)';bgPoly(g,[[0,-w*.7],[tip,-w],[l,-w*.1],[tip*.96,-w*.2],[0,-w*.12]]);g.fill();g.fillStyle='rgba(6,4,40,.3)';bgPoly(g,[[0,w*.34],[tip*.96,w*.42],[l,-w*.1],[tip,w],[0,w*.7]]);g.fill();g.strokeStyle='rgba(236,250,255,.6)';g.lineWidth=.8;bgPoly(g,[[0,-w*.7],[tip,-w],[l,-w*.1],[tip,w],[0,w*.7]]);g.stroke();g.restore();};
   const cluster=(x,y,s,col,dir=null,n=11)=>{const c=PAL[col];g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,s*3.6,col,.3);bgMist(g,x,y,s*1.9,col,.26);g.restore();bgBlob(g,x,y+3,s*1.15,'#04050c',.7);const L=[];for(let k=0;k<n;k++){const a=dir===null?k*TAU/n+(rnd()-.5)*.4:dir+(k/(n-1)-.5)*2.5+(rnd()-.5)*.2;L.push([a,s*(.55+rnd()*.72)*(dir===null?1:1.25-Math.abs(k/(n-1)-.5)),s*(.1+rnd()*.09)]);}L.sort((a,b)=>b[1]-a[1]).forEach(([a,l,w])=>crystal(x+Math.cos(a)*s*.1,y+Math.sin(a)*s*.1,l,w,a,c));for(let k=0;k<4;k++)crystal(x+(rnd()-.5)*s*.3,y+(rnd()-.5)*s*.3,s*(.3+rnd()*.25),s*.11,(dir??0)+(rnd()-.5)*(dir===null?TAU:1.6),c);for(let k=0;k<7;k++){const a=rnd()*TAU,d=s*(.3+rnd()*.6);stoneChunk(g,rnd,x+Math.cos(a)*d*.8,y+Math.sin(a)*d*.8,2+rnd()*s*.14,'#3a3e50');}bgMistL(x,y,s*.7,c[2]);};
   const bgMistL=(x,y,r,c)=>{g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,r,c,.3);g.restore();};
   for(const [x,y,s,c] of [[262,392,17,'#4ab8ff'],[372,226,14,'#a070ff'],[300,604,18,'#8a62ff'],[118,430,13,'#3ad0e8'],[524,398,13,'#4ab8ff'],[238,120,12,'#3ad0e8']])cluster(x,y,s,c);
   // 石・こぼれた鉱石・つるはし
   for(let i=0;i<64;i++)stoneChunk(g,rnd,54+rnd()*(WIDTH-108),54+rnd()*(HEIGHT-108),1.8+rnd()**2.6*12,rnd()<.5?'#474c60':'#363a4a');
   {g.save();g.translate(384,352);g.rotate(.7);g.fillStyle='rgba(2,2,6,.6)';g.fillRect(-28,1,62,6);const s=g.createLinearGradient(0,-3,0,3);s.addColorStop(0,'#a07a50');s.addColorStop(1,'#4c3422');g.fillStyle=s;g.beginPath();g.roundRect(-30,-2.6,62,5.2,2);g.fill();const m=()=>{g.beginPath();g.moveTo(-31,-29);g.quadraticCurveTo(-17,0,-31,29);g.quadraticCurveTo(-25,16,-22,3);g.lineTo(-22,-3);g.quadraticCurveTo(-25,-16,-31,-29);g.closePath();};g.save();g.translate(3,4);g.fillStyle='rgba(2,2,6,.6)';m();g.fill();g.restore();const h=g.createLinearGradient(-32,0,-20,0);h.addColorStop(0,'#c0c8d8');h.addColorStop(1,'#565c70');g.fillStyle=h;m();g.fill();g.strokeStyle='rgba(236,244,255,.5)';g.lineWidth=.8;g.stroke();g.restore();}
   // トロッコ：真上から。鉄の箱に光る鉱石を山積み
   const cart=(d,col)=>{const [x,y,a]=at(d);g.save();g.translate(x,y);g.rotate(a);bgSoft(g,6,()=>{g.fillStyle='rgba(2,2,8,.75)';g.fillRect(-34,-20,74,48);});for(const u of [-22,22])for(const v of [-22,22]){g.fillStyle='#16151c';g.beginPath();g.roundRect(u-8,v-4,16,8,3);g.fill();g.fillStyle='#6d7080';g.fillRect(u-6,v-1,12,1.6);}
    const s=g.createLinearGradient(0,-22,0,22);s.addColorStop(0,'#8b8f9e');s.addColorStop(.5,'#535766');s.addColorStop(1,'#2b2d38');g.fillStyle=s;g.beginPath();g.roundRect(-36,-22,72,44,5);g.fill();g.strokeStyle='rgba(214,224,244,.5)';g.lineWidth=1.1;g.stroke();g.fillStyle='#0c0d14';g.beginPath();g.roundRect(-30,-16.5,60,33,3);g.fill();g.fillStyle='rgba(150,84,50,.35)';for(let k=0;k<8;k++)g.fillRect(-35+rnd()*68,rnd()<.5?-22:17,4+rnd()*8,5);for(const u of [-32.5,32.5])for(const v of [-18,0,18]){g.fillStyle='#d0d6e4';g.beginPath();g.arc(u,v,1.3,0,TAU);g.fill();}g.fillStyle='#3c3f4c';g.fillRect(36,-3,9,6);g.fillRect(-45,-3,9,6);
    g.save();g.beginPath();g.roundRect(-31,-18,62,36,3);g.clip();for(let k=0;k<30;k++)stoneChunk(g,rnd,-26+rnd()*52,-13+rnd()*26,4+rnd()*5,rnd()<.6?'#545a70':'#7a6440');const c=PAL[col];for(let k=0;k<13;k++)crystal(-22+rnd()*44,-10+rnd()*20,8+rnd()*10,2.4+rnd()*2,rnd()*TAU,c);g.restore();g.restore();g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,64,col,.34);g.restore();};
   cart(len*.6,'#4ab8ff');
   // 壁：掘りあとの残る岩肌。内側へ向かって段になる
   bgSides(g,(len2,side)=>{const D=side===0?46:side===1?44:48;bgSoft(g,11,()=>{g.fillStyle='rgba(2,2,8,.8)';g.fillRect(-10,-10,len2+20,D+10);});
    for(let k=0;k<3;k++){const d=D-k*13,p=[];for(let x=-12;x<=len2+12;x+=8+rnd()*11)p.push([x,d*(.86+.1*Math.sin(x*.035+side+k))+(rnd()-.5)*9]);const path=()=>{g.beginPath();g.moveTo(-14,-6);p.forEach(([x,y])=>g.lineTo(x,y));g.lineTo(len2+14,-6);g.closePath();};const s=g.createLinearGradient(0,0,0,d);s.addColorStop(0,'#0a0b12');s.addColorStop(1,['#383c4e','#2a2d3c','#1c1f2a'][k]);g.save();g.translate(0,4);g.fillStyle='rgba(0,0,4,.5)';path();g.fill();g.restore();g.fillStyle=s;path();g.fill();
     g.save();path();g.clip();for(let i=0;i<len2/7;i++){const x=rnd()*len2,y=rnd()*d,r=5+rnd()*12;bgPoly(g,[[x-r*.8,y],[x,y-r*.8],[x+r*.7,y-r*.1],[x+r*.1,y+r*.8]]);g.fillStyle=rnd()<.5?'rgba(150,164,200,.07)':'rgba(0,0,6,.3)';g.fill();}g.restore();g.strokeStyle='rgba(158,176,216,'+(.34-k*.09)+')';g.lineWidth=1.1;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
    // 坑木：柱と横木（鉄の金具とボルト）
    const wood=(x,y,w,h,v)=>{g.fillStyle='rgba(0,0,4,.6)';g.fillRect(x+3,y+4,w,h);const s=v?g.createLinearGradient(x,0,x+w,0):g.createLinearGradient(0,y,0,y+h);s.addColorStop(0,'#3a2819');s.addColorStop(.35,'#7c5a38');s.addColorStop(1,'#2e1e14');g.fillStyle=s;g.fillRect(x,y,w,h);g.strokeStyle='rgba(18,10,6,.5)';g.lineWidth=.8;for(let k=1;k<4;k++){g.beginPath();if(v){g.moveTo(x+w*k/4,y);g.lineTo(x+w*k/4+(rnd()-.5)*2,y+h);}else{g.moveTo(x,y+h*k/4);g.bezierCurveTo(x+w*.3,y+h*k/4+rnd()*3-1.5,x+w*.6,y+h*k/4+rnd()*3-1.5,x+w,y+h*k/4);}g.stroke();}};
    wood(-4,10,len2+8,11,0);for(let x=side<2?58:66;x<len2-20;x+=side<2?126:122){wood(x-7,-2,14,D+2,1);g.fillStyle='#4c505e';g.fillRect(x-9,9,18,13);g.strokeStyle='rgba(200,210,230,.4)';g.strokeRect(x-8.5,9.5,17,12);for(const u of [-5,5]){g.fillStyle='#b4bccc';g.beginPath();g.arc(x+u,15.5,1.6,0,TAU);g.fill();}}},[2,3,0,1]);
   // 壁の水晶と、坑木にかかるランタン
   for(const [x,y,s,c,d] of [[20,150,42,'#4ab8ff',0],[WIDTH-20,268,44,'#a070ff',Math.PI],[20,566,42,'#8a62ff',0],[WIDTH-20,628,38,'#3ad0e8',Math.PI],[416,16,36,'#4ab8ff',Math.PI/2],[214,HEIGHT-16,34,'#3ad0e8',-Math.PI/2],[24,344,23,'#3ad0e8',0],[WIDTH-24,470,22,'#4ab8ff',Math.PI],[150,18,22,'#a070ff',Math.PI/2],[470,HEIGHT-18,24,'#8a62ff',-Math.PI/2]])cluster(x,y,s,c,d,9);
   for(const [x,y] of [[40,254],[WIDTH-40,132],[40,672],[WIDTH-40,554],[310,34],[340,HEIGHT-36]]){g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,82,'#ff9a3a',.22);bgMist(g,x,y,30,'#ffbe62',.42);g.restore();g.strokeStyle='#2a2422';g.lineWidth=1.8;g.beginPath();g.arc(x,y-8,5,Math.PI,TAU);g.stroke();g.fillStyle='#3a3230';g.fillRect(x-6,y-9,12,3.4);g.fillRect(x-6.6,y+7,13.2,3.6);const s=g.createRadialGradient(x,y,0,x,y,8);s.addColorStop(0,'#fffbe0');s.addColorStop(.5,'#ffc860');s.addColorStop(1,'#c8701e');g.fillStyle=s;g.beginPath();g.roundRect(x-5,y-6,10,13,2.4);g.fill();g.strokeStyle='#2a2422';g.lineWidth=1;for(const u of [-5,0,5]){g.beginPath();g.moveTo(x+u,y-6);g.lineTo(x+u,y+7);g.stroke();}}
   // 水晶の光を受けて漂う塵
   const q=bgRandom(1232);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<72;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.5+q()*.9,['#8adcff','#c4a4ff','#9af4ff','#ffd890'][i%4],.28+q()*.5);g.restore();
   bgGrain(g,rnd,8);bgVignette(g,'rgba(1,1,8,.5)',.46);
  }
 },
 // 廃墟の御屋敷（12/22 新規）：主のいなくなった洋館の大広間を真上から。寄せ木の床は剥がれて一部が抜け落ち、破れた深紅の絨毯が奥の大階段へ続く。
 //   落ちたシャンデリア、傾いた肖像画、蜘蛛の巣、窓から入りこんだ蔦。割れた高窓から青白い月明かりが床へ斜めに差す
 mansion:{
  base(g,rnd){
   g.fillStyle='#1c1614';g.fillRect(0,0,WIDTH,HEIGHT);
   const noise=(x,y)=>.5+.5*Math.sin(x*.013+y*.009+.6)*Math.cos(y*.015-x*.006);
   // 寄せ木の床：矢羽根（ヘリンボーン）に組んだ板。ところどころ剥がれて下地が見える
   {const W=13,n=4;g.save();g.translate(WIDTH/2,HEIGHT/2);g.rotate(Math.PI/4);
    const plank=(i,j,v)=>{const w=v?W:W*n,h=v?W*n:W,x=i*W,y=j*W,mx=(x+w/2),my=(y+h/2),wx=WIDTH/2+(mx-my)*Math.SQRT1_2,wy=HEIGHT/2+(mx+my)*Math.SQRT1_2;if(wx<-40||wx>WIDTH+40||wy<-40||wy>HEIGHT+40)return;
     const d=noise(wx,wy),q=rnd();if(q<.035+(d>.86?.16:0)){g.fillStyle='#0d0a0b';g.fillRect(x,y,w,h);g.fillStyle='rgba(120,96,76,.2)';g.fillRect(x,y+h-1.4,w,1.4);return;}
     const b=rnd()*26-10+(v?7:-3),s=v?g.createLinearGradient(x,y,x+w,y):g.createLinearGradient(x,y,x,y+h);s.addColorStop(0,bgRgb(88+b-d*22,68+b*.9-d*13,54+b*.8-d*3));s.addColorStop(1,bgRgb(64+b-d*20,48+b*.9-d*11,40+b*.8-d*2));g.fillStyle=s;g.fillRect(x+.5,y+.5,w-1,h-1);
     g.strokeStyle='rgba(16,9,8,.34)';g.lineWidth=.7;g.beginPath();for(let k=0;k<3;k++){const o=2+rnd()*(W-4);if(v){g.moveTo(x+o,y+2);g.quadraticCurveTo(x+o+rnd()*3-1.5,y+h/2,x+o,y+h-2);}else{g.moveTo(x+2,y+o);g.quadraticCurveTo(x+w/2,y+o+rnd()*3-1.5,x+w-2,y+o);}}g.stroke();
     g.fillStyle='rgba(226,200,170,.13)';if(v)g.fillRect(x+.5,y+.5,1,h-1);else g.fillRect(x+.5,y+.5,w-1,1);};
    for(let j=-52;j<52;j++)for(let i=-52;i<52;i++){const d=((i-j)%(2*n)+2*n)%(2*n);if(d===0)plank(i,j,0);else if(d===2*n-1)plank(i,j,1);}g.restore();}
   for(let i=0;i<46;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*80,['#0c0a10','#4a4a44','#1a2026'][i%3],.2); // 湿気のしみと埃
   // 抜け落ちた床：折れた板の縁、下に梁と暗がり
   const hole=(cx,cy,rx,ry)=>{const p=[];for(let k=0;k<44;k++){const a=k*TAU/44,q=.8+rnd()*.3+Math.sin(a*3+cx)*.09;p.push([cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q]);}
    g.save();bgPoly(g,p);g.clip();g.fillStyle='#07060a';g.fillRect(0,0,WIDTH,HEIGHT);
    for(let x=cx-rx-10;x<cx+rx+10;x+=34){const s=g.createLinearGradient(x,0,x+13,0);s.addColorStop(0,'#40322a');s.addColorStop(1,'#1c1513');g.fillStyle=s;g.fillRect(x,cy-ry*1.3,13,ry*2.6);g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=1;g.strokeRect(x,cy-ry*1.3,13,ry*2.6);}
    bgBlob(g,cx,cy+ry*.2,rx*.95,'#030206',.8);bgSoft(g,7,()=>{g.translate(4,9);g.strokeStyle='rgba(0,0,0,.95)';g.lineWidth=22;bgPoly(g,p);g.stroke();});g.restore();
    for(let k=0;k<44;k++){if(rnd()<.35)continue;const [x,y]=p[k],a=(rnd()<.5?1:-1)*Math.PI/4+(Math.cos(k*TAU/44)>0?Math.PI:0),l=9+rnd()*17;g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(-4,3,l+3,9);const b=rnd()*24;g.fillStyle=bgRgb(80+b,61+b,48+b);bgPoly(g,[[-6,-5],[l,-5+rnd()*3],[l-5,-1],[l+3,1.5],[l-3,5],[-6,5]]);g.fill();g.strokeStyle='rgba(12,7,6,.7)';g.lineWidth=.9;g.stroke();g.restore();}};
   hole(492,300,66,50);hole(112,592,46,34);
   // 奥の大階段
   const cx=WIDTH/2;{bgSoft(g,12,()=>{g.fillStyle='rgba(0,0,0,.75)';g.fillRect(cx-142,0,284,142);});for(let k=0;k<8;k++){const y=k*16,w=112+k*3.4,s=g.createLinearGradient(0,y,0,y+16);s.addColorStop(0,bgRgb(38+k*6,28+k*5,25+k*4.5));s.addColorStop(.72,bgRgb(66+k*6,50+k*5,42+k*4.5));s.addColorStop(.8,bgRgb(112+k*5,90+k*4,74+k*4));s.addColorStop(1,'#1a1210');g.fillStyle=s;g.fillRect(cx-w,y,w*2,16);}
    for(const f of [-1,1]){const s=g.createLinearGradient(cx+f*112,0,cx+f*152,0);s.addColorStop(0,'#5e4434');s.addColorStop(.5,'#3c2a22');s.addColorStop(1,'#1e1412');g.fillStyle=s;bgPoly(g,[[cx+f*112,0],[cx+f*132,0],[cx+f*158,128],[cx+f*138,128]]);g.fill();g.strokeStyle='rgba(210,170,120,.3)';g.lineWidth=1;g.stroke();for(let k=0;k<8;k++){if(f>0&&(k===3||k===6))continue;const x=cx+f*(122+k*3.2),y=8+k*15;g.fillStyle='#120b0a';g.beginPath();g.arc(x+1,y+2,5.4,0,TAU);g.fill();g.fillStyle='#7c5c42';g.beginPath();g.arc(x,y,4.4,0,TAU);g.fill();g.fillStyle='rgba(240,210,160,.4)';g.beginPath();g.arc(x-1.3,y-1.3,1.5,0,TAU);g.fill();}
     const x=cx+f*150,y=132;bgSoft(g,4,()=>{g.fillStyle='rgba(0,0,0,.7)';g.beginPath();g.arc(x+3,y+5,15,0,TAU);g.fill();});for(const [r,c] of [[14,'#3a2820'],[11,'#6d4e38'],[7,'#4a3428'],[4.4,'#94704e']]){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}}}
   // 破れた深紅の絨毯：別のキャンバスに織り柄まで描いてから、虫食いとほつれをくり抜く
   {const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);const w=76,x0=cx-w,x1=cx+w,s=h.createLinearGradient(x0,0,x1,0);s.addColorStop(0,'#541820');s.addColorStop(.5,'#74252c');s.addColorStop(1,'#4c151d');h.fillStyle=s;h.fillRect(x0,-4,w*2,694);
    for(const [o,lw,col] of [[7,3,'#a5814a'],[15,1.2,'#8a6a3e'],[24,2,'#a5814a']]){h.strokeStyle=col;h.lineWidth=lw;h.strokeRect(x0+o,-30,w*2-o*2,720-o);}
    h.fillStyle='#8f7042';for(let y=4;y<684;y+=15)for(const x of [x0+19.5,x1-19.5]){bgPoly(h,[[x,y-4],[x+2.6,y],[x,y+4],[x-2.6,y]]);h.fill();}
    h.lineWidth=1.5;h.strokeStyle='rgba(178,136,80,.72)';for(let y=60;y<680;y+=108){for(let k=0;k<8;k++){h.save();h.translate(cx,y);h.rotate(k*TAU/8);h.beginPath();h.moveTo(0,5);h.quadraticCurveTo(k%2?7:10,k%2?13:18,0,k%2?24:36);h.quadraticCurveTo(k%2?-7:-10,k%2?13:18,0,5);h.stroke();h.restore();}h.beginPath();h.arc(cx,y,5,0,TAU);h.stroke();for(const f of [-1,1]){h.beginPath();h.moveTo(cx,y+38);h.bezierCurveTo(cx+f*42,y+38,cx+f*46,y+70,cx+f*22,y+66);h.bezierCurveTo(cx+f*8,y+62,cx+f*18,y+48,cx+f*28,y+54);h.stroke();}}
    for(let y=0;y<690;y+=2){h.fillStyle='rgba(12,2,6,'+(.05+rnd()*.1)+')';h.fillRect(x0,y,w*2,1);}
    for(let k=0;k<44;k++)bgBlob(h,x0+rnd()*w*2,120+rnd()*570,12+rnd()*38,k%3?'#1a0a0e':'#6e6456',.34);
    h.globalCompositeOperation='destination-out';h.fillStyle='#000';const tear=(x,y,rx,ry)=>{const p=[];for(let k=0;k<26;k++){const a=k*TAU/26,q=.62+rnd()*.6;p.push([x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q]);}bgPoly(h,p);h.fill();};
    tear(x1-4,250,34,40);tear(x0+4,428,38,26);tear(cx+22,548,26,19);tear(x0,640,42,30);tear(x1+4,676,46,34);tear(cx-34,206,15,11);tear(cx-6,696,30,18);for(let i=0;i<34;i++)tear(rnd()<.6?(rnd()<.5?x0:x1):x0+rnd()*w*2,130+rnd()*560,2+rnd()*8,2+rnd()*7);
    h.globalCompositeOperation='source-atop';for(let k=0;k<8;k++){const y=k*16;h.fillStyle='rgba(8,2,4,.62)';h.fillRect(x0,y+13,w*2,3.4);h.fillStyle='rgba(255,200,170,.12)';h.fillRect(x0,y+10.6,w*2,2.2);}h.globalCompositeOperation='source-over';
    g.save();g.filter='brightness(0) blur(5px)';g.globalAlpha=.75;g.drawImage(c,3,6,WIDTH,HEIGHT);g.restore();g.drawImage(c,0,0,WIDTH,HEIGHT);
    g.strokeStyle='rgba(112,40,42,.7)';g.lineWidth=.8;g.beginPath();for(const [x,y,n] of [[x1-32,250,12],[x0+36,428,12],[cx+22,560,9],[x0+34,640,10],[x1-36,668,12]])for(let k=0;k<n;k++){const a=rnd()*TAU,q=4+rnd()*9;g.moveTo(x+(rnd()-.5)*10,y+(rnd()-.5)*40);g.quadraticCurveTo(x+rnd()*10-5,y+rnd()*30-15,x+Math.cos(a)*q,y+(rnd()-.5)*40+Math.sin(a)*q);}g.stroke();}
   // 壁：腰板と、剥がれた深緑の壁紙。額縁と割れた高窓
   const win=[];
   bgSides(g,(len,side)=>{const D=side===1?40:44;bgSoft(g,10,()=>{g.fillStyle='rgba(2,1,4,.85)';if(side===0){g.fillRect(-10,-10,cx-140,D+14);g.fillRect(cx+150,-10,cx,D+14);}else g.fillRect(-10,-10,len+20,D+14);});
    g.save();if(side===0){g.beginPath();g.rect(0,0,cx-134,80);g.rect(cx+134,0,cx,80);g.clip();}
    const s=g.createLinearGradient(0,0,0,D-14);s.addColorStop(0,'#16201d');s.addColorStop(1,'#2d3d36');g.fillStyle=s;g.fillRect(0,0,len,D-14);
    g.strokeStyle='rgba(150,160,120,.22)';g.lineWidth=1;for(let x=8;x<len;x+=22)for(let y=6,k=0;y<D-14;y+=13,k++){const u=x+(k%2)*11;g.beginPath();g.moveTo(u,y-6);g.quadraticCurveTo(u+6,y,u,y+6);g.quadraticCurveTo(u-6,y,u,y-6);g.moveTo(u-6,y+4);g.quadraticCurveTo(u,y-2,u+6,y+4);g.stroke();}
    for(let k=0;k<len/70;k++){const x=rnd()*len,y=rnd()*(D-20),w2=9+rnd()*22,p=[];for(let q=0;q<9;q++){const a=q*TAU/9;p.push([x+Math.cos(a)*w2*(.6+rnd()*.5),y+Math.sin(a)*12*(.6+rnd()*.5)]);}bgPoly(g,p);g.fillStyle='#51483e';g.fill();g.strokeStyle='rgba(190,190,160,.35)';g.lineWidth=1;g.stroke();} // 剥がれて下地が出た所
    const w0=D-14,t=g.createLinearGradient(0,w0,0,D);t.addColorStop(0,'#8a6748');t.addColorStop(.2,'#4e3729');t.addColorStop(.8,'#3a281f');t.addColorStop(1,'#17100e');g.fillStyle=t;g.fillRect(0,w0,len,14);for(let x=4;x<len;x+=30){g.strokeStyle='rgba(10,5,4,.7)';g.lineWidth=1.2;g.strokeRect(x,w0+4,24,6.5);g.fillStyle='rgba(230,190,140,.16)';g.fillRect(x+1,w0+9,22,1);}
    g.restore();
    // 高窓（左）と肖像画（右・奥・手前）
    if(side===2)for(const x of [150,330,510])win.push(x);
   });
   for(const y of win){const h=92;g.save();g.translate(0,y);g.fillStyle='#120c0b';g.fillRect(0,-h/2-6,35,h+12);const s=g.createLinearGradient(0,0,32,0);s.addColorStop(0,'#cfe4f6');s.addColorStop(1,'#6f93b8');g.fillStyle=s;g.fillRect(2,-h/2,29,h);
    for(let k=0;k<5;k++){if(k===1||(y===330&&k===3)){const yy=-h/2+k*h/5;g.fillStyle='#0b1420';for(const o of [0,15]){const c=[9.5+o,yy+9],q=[];for(let m=0;m<13;m++){const a=m*TAU/13,l=m%2?3+rnd()*2:6.5+rnd()*4;q.push([c[0]+Math.max(-7,Math.min(7,Math.cos(a)*l)),c[1]+Math.sin(a)*l]);}bgPoly(g,q);g.fill();g.strokeStyle='rgba(240,250,255,.6)';g.lineWidth=.6;g.stroke();}}}
    g.strokeStyle='#241813';g.lineWidth=3;for(let k=0;k<=5;k++){g.beginPath();g.moveTo(1,-h/2+k*h/5);g.lineTo(32,-h/2+k*h/5);g.stroke();}g.beginPath();g.moveTo(16,-h/2);g.lineTo(16,h/2);g.stroke();g.strokeStyle='#5c4434';g.lineWidth=4;g.strokeRect(1,-h/2-3,33,h+6);g.restore();}
   const portrait=(x,y,w,h,a,kind)=>{g.save();g.translate(x,y);g.rotate(a);bgSoft(g,4,()=>{g.fillStyle='rgba(0,0,0,.75)';g.fillRect(-w/2+3,-h/2+5,w,h);});const s=g.createLinearGradient(-w/2,-h/2,w/2,h/2);s.addColorStop(0,'#c8a058');s.addColorStop(.45,'#6c4e26');s.addColorStop(.6,'#a8843f');s.addColorStop(1,'#4c3518');g.fillStyle=s;g.fillRect(-w/2,-h/2,w,h);g.fillStyle='#17120f';g.fillRect(-w/2+4,-h/2+4,w-8,h-8);g.save();g.beginPath();g.rect(-w/2+4.5,-h/2+4.5,w-9,h-9);g.clip();bgMist(g,0,0,h*.5,'#4b4030',.8);
    if(kind){g.fillStyle='#1b1518';g.beginPath();g.ellipse(0,h*.36,w*.32,h*.3,0,0,TAU);g.fill();g.fillStyle='#8f7c68';g.beginPath();g.ellipse(0,-h*.05,w*.13,h*.15,0,0,TAU);g.fill();g.fillStyle='#2a1c18';g.beginPath();g.ellipse(0,-h*.13,w*.16,h*.1,0,0,TAU);g.fill();}else{g.fillStyle='#2b3632';g.fillRect(-w/2,0,w,h/2);g.fillStyle='#5d6257';bgPoly(g,[[-w*.3,h*.05],[-w*.05,-h*.2],[w*.1,0],[w*.25,-h*.1],[w*.45,h*.06]]);g.fill();}
    g.strokeStyle='rgba(6,4,4,.9)';g.lineWidth=1.6;g.lineWidth=1;g.beginPath();g.moveTo(w*.14,-h*.42);g.lineTo(w*.24,-h*.05);g.lineTo(w*.12,h*.12);g.lineTo(w*.26,h*.42);g.stroke();g.restore();g.strokeStyle='rgba(255,226,160,.4)';g.lineWidth=.8;g.strokeRect(-w/2+3.6,-h/2+3.6,w-7.2,h-7.2);g.restore();};
   portrait(92,18,44,33,.05,0);portrait(526,19,34,38,-.09,1);portrait(WIDTH-18,160,32,44,.07,1);portrait(WIDTH-17,440,32,58,-.04,0);portrait(WIDTH-20,566,30,40,.2,1);
   // 手前の両開きの扉
   {const y=HEIGHT-38;g.fillStyle='#0f0a09';g.fillRect(cx-66,y,132,40);for(const f of [-1,1]){const x=f<0?cx-61:cx+1,s=g.createLinearGradient(0,y,0,HEIGHT);s.addColorStop(0,'#6a4a34');s.addColorStop(1,'#2c1c15');g.fillStyle=s;g.fillRect(x,y+4,60,36);g.strokeStyle='rgba(12,6,5,.8)';g.lineWidth=1.6;g.strokeRect(x+7,y+10,20,24);g.strokeRect(x+33,y+10,20,24);g.fillStyle='#c79c52';g.beginPath();g.arc(cx+f*6,y+20,2.8,0,TAU);g.fill();}g.strokeStyle='#8a6748';g.lineWidth=3;g.strokeRect(cx-65,y+1,130,42);}
   // 落ちたシャンデリア：曲がった真鍮の輪と燭台、散った水晶の飾り
   {const x=196,y=418;bgSoft(g,8,()=>{g.strokeStyle='rgba(0,0,0,.8)';g.lineWidth=11;for(const r of [62,32]){g.beginPath();g.ellipse(x+6,y+11,r,r*.84,.3,0,TAU);g.stroke();}});
    const ring=(r,w)=>{for(const [c,lw,o] of [['#1c120a',w+2.6,1],['#7a5a2c',w,0],['#d8b468',w*.3,-w*.2]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.ellipse(x+o,y+o,r,r*.84,.3,0,TAU);g.stroke();}};
    for(let k=0;k<8;k++){const a=.3+k*TAU/8,x1=x+Math.cos(a)*62,y1=y+Math.sin(a)*54;for(const [c,w] of [['#1c120a',5.4],['#8d6a36',3.2],['#e2c078',.9]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+Math.cos(a+.7)*24,y+Math.sin(a+.7)*22,x+Math.cos(a-.4)*46,y+Math.sin(a-.4)*40,x1,y1);g.stroke();}}
    ring(62,6);ring(32,4.4);
    for(let k=0;k<8;k++){const a=.3+k*TAU/8,q=k===2||k===5?1.26:1.06,x1=x+Math.cos(a)*62*q,y1=y+Math.sin(a)*54*q;g.fillStyle='#1a100a';g.beginPath();g.arc(x1+1.5,y1+2.5,8,0,TAU);g.fill();g.fillStyle='#96703a';g.beginPath();g.arc(x1,y1,7,0,TAU);g.fill();g.fillStyle='#4a3418';g.beginPath();g.arc(x1,y1,4.8,0,TAU);g.fill();if(k%3){g.save();g.translate(x1,y1);g.rotate(a+rnd()-.5);const s=g.createLinearGradient(0,-3,0,3);s.addColorStop(0,'#e8dec4');s.addColorStop(1,'#9a8c74');g.fillStyle=s;g.fillRect(0,-3,15,6);g.fillStyle='#3a2a20';g.fillRect(14,-.6,4,1.2);g.restore();}}
    for(const [r,c] of [[12,'#1c120a'],[10,'#8d6a36'],[6,'#4a3418'],[3,'#ecca82']]){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
    for(let k=0;k<70;k++){const a=rnd()*TAU,q=20+rnd()**.7*82,u=x+Math.cos(a)*q,v=y+Math.sin(a)*q*.86,s=1.6+rnd()*3.6;g.save();g.translate(u,v);g.rotate(rnd()*TAU);g.fillStyle='rgba(0,0,0,.45)';bgPoly(g,[[1,-s*1.5+2],[s+1,2],[1,s*1.5+2],[-s+1,2]]);g.fill();g.fillStyle='rgba(150,190,220,.7)';bgPoly(g,[[0,-s*1.5],[s*.8,0],[0,s*1.5],[-s*.8,0]]);g.fill();g.fillStyle='rgba(244,252,255,.85)';bgPoly(g,[[0,-s*1.5],[s*.8,0],[0,0]]);g.fill();g.restore();}
    g.strokeStyle='#54412a';g.lineWidth=2.4;g.setLineDash([5,3]);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+34,y-54,x+6,y-86,x+52,y-104);g.stroke();g.setLineDash([]);}
   // 倒れた椅子・本・紙・漆喰のかけら
   const chair=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);bgSoft(g,5,()=>{g.fillStyle='rgba(0,0,0,.75)';g.fillRect(-20,-14,52,42);});g.lineCap='round';for(const [x0,y0,x1,y1] of [[-17,-15,-36,-20],[-17,15,-38,17],[17,-15,42,-19],[17,15,42,18],[42,-19,42,18],[34,-17,34,16]])for(const [c,w] of [['#120a08',6],['#6a4830',4],['rgba(230,186,130,.4)',1]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();}const s=g.createLinearGradient(-18,-18,18,18);s.addColorStop(0,'#6e2c34');s.addColorStop(1,'#3a141b');g.fillStyle='#2a1a14';g.beginPath();g.roundRect(-20,-19,40,38,5);g.fill();g.fillStyle=s;g.beginPath();g.roundRect(-16,-15,32,30,6);g.fill();g.strokeStyle='#a07c44';g.lineWidth=1;g.stroke();g.strokeStyle='rgba(210,200,180,.6)';g.beginPath();g.moveTo(-6,-9);g.lineTo(2,0);g.lineTo(-2,8);g.stroke();g.restore();};
   chair(482,520,.7);
   const book=(x,y,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(-9,-11,22,28);g.fillStyle=c;g.fillRect(-11,-14,22,28);g.fillStyle='#b8ab8e';g.fillRect(9,-13,2.4,26);g.strokeStyle='rgba(216,176,96,.7)';g.lineWidth=.9;g.strokeRect(-8,-11,14,22);g.restore();};
   book(540,470,.4,'#34473e');book(528,496,-.5,'#5a2a26');book(100,300,.9,'#2c3850');
   for(let i=0;i<9;i++){const x=60+rnd()*500,y=150+rnd()*530;g.save();g.translate(x,y);g.rotate(rnd()*TAU);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(-6,-7,15,19);g.fillStyle=rnd()<.5?'#857a64':'#6f6656';bgPoly(g,[[-8,-10],[6,-10],[8,-7],[8,10],[-3,10],[-8,6]]);g.fill();g.strokeStyle='rgba(50,36,28,.4)';g.lineWidth=.7;for(let k=0;k<5;k++){g.beginPath();g.moveTo(-5,-6+k*3);g.lineTo(4+rnd()*2,-6+k*3);g.stroke();}g.restore();}
   for(let i=0;i<130;i++)stoneChunk(g,rnd,48+rnd()*(WIDTH-96),130+rnd()*(HEIGHT-180),1.2+rnd()**3*8,rnd()<.3?'#6a645a':'#4c433a');
   // 窓から入りこんだ蔦
   const ivy=(x,y,a,n)=>{const p=[[x,y]];for(let k=0;k<n;k++){a+=(rnd()-.5)*.7;x+=Math.cos(a)*8;y+=Math.sin(a)*8;p.push([x,y]);}for(const [c,w,o] of [['rgba(0,0,0,.55)',3.4,2],['#3a3a22',2,0]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([u,v],k)=>k?g.lineTo(u+o,v+o):g.moveTo(u+o,v+o));g.stroke();}
    for(const [u,v] of p)for(let q=0;q<2;q++){const s=3.4+rnd()*4;g.save();g.translate(u+(rnd()-.5)*13,v+(rnd()-.5)*13);g.rotate(rnd()*TAU);g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(1.5,2.5,s,s*.8,0,0,TAU);g.fill();g.fillStyle=['#33492c','#41583a','#5b5f34','#27392a'][Math.floor(rnd()*4)];g.beginPath();g.moveTo(s*1.2,0);g.lineTo(s*.2,-s*.9);g.lineTo(-s*.2,-s*.45);g.lineTo(-s,-s*.5);g.lineTo(-s*.7,0);g.lineTo(-s,s*.5);g.lineTo(-s*.2,s*.45);g.lineTo(s*.2,s*.9);g.closePath();g.fill();g.strokeStyle='rgba(180,200,150,.3)';g.lineWidth=.6;g.beginPath();g.moveTo(-s*.6,0);g.lineTo(s,0);g.stroke();g.restore();}};
   for(const [x,y,a,n] of [[10,190,.5,12],[6,200,1.3,13],[8,296,-.7,10],[8,540,.8,15],[10,556,1.5,14],[14,720,-.5,13],[WIDTH-6,650,-2.4,12],[WIDTH-6,680,-1.8,13],[WIDTH-30,HEIGHT-10,Math.PI+.3,14],[WIDTH-20,30,2.3,11],[430,250,2.4,7]])ivy(x,y,a,n);
   // 月明かり：窓の形のまま床へ斜めに落ちる
   g.save();g.globalCompositeOperation='lighter';bgSoftLayer(g,2.4,h=>{for(const y of win){const u=(a,b)=>[52+a*250,y-46+b*92+a*110+a*b*22];for(let i=0;i<5;i++)for(let j=0;j<2;j++){if(i===1&&j)continue;const a0=.1+j*.44,a1=a0+.4,b0=i/5+.015,b1=(i+1)/5-.015,q=(1-a0*.55);bgPoly(h,[u(a0,b0),u(a1,b0),u(a1,b1),u(a0,b1)]);h.fillStyle='rgba(112,156,206,'+(.3*q)+')';h.fill();}}});
    bgSoft(g,14,()=>{for(const y of win){const s=g.createLinearGradient(30,y,320,y+130);s.addColorStop(0,'rgba(140,184,232,.3)');s.addColorStop(1,'rgba(140,184,232,0)');bgPoly(g,[[30,y-44],[330,y+58],[330,y+190],[30,y+46]]);g.fillStyle=s;g.fill();}});for(const y of win)bgMist(g,20,y,84,'#8ab8ea',.34);g.restore();
   // 蜘蛛の巣：四すみと階段の手すり
   const web=(x,y,a0,a1,r,o)=>{g.save();g.strokeStyle='rgba(214,224,232,'+o+')';g.lineWidth=.8;const n=7,A=[];for(let k=0;k<n;k++)A.push([a0+(a1-a0)*k/(n-1),r*(.8+rnd()*.3)]);g.beginPath();for(const [a,q] of A){g.moveTo(x,y);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}for(let m=1;m<8;m++)for(let k=0;k<n-1;k++){if(rnd()<.12)continue;const q=m/8,[a,ra]=A[k],[b,rb]=A[k+1],mx=(a+b)/2;g.moveTo(x+Math.cos(a)*ra*q,y+Math.sin(a)*ra*q);g.quadraticCurveTo(x+Math.cos(mx)*(ra+rb)/2*q*.86,y+Math.sin(mx)*(ra+rb)/2*q*.86,x+Math.cos(b)*rb*q,y+Math.sin(b)*rb*q);}g.stroke();g.restore();};
   web(2,2,0,Math.PI/2,112,.42);web(WIDTH-2,2,Math.PI/2,Math.PI,98,.42);web(WIDTH-2,HEIGHT-2,Math.PI,Math.PI*1.5,120,.4);web(2,HEIGHT-2,-Math.PI/2,0,94,.34);web(cx+158,44,-.1,1.4,58,.34);web(WIDTH-32,300,Math.PI*.6,Math.PI*1.3,54,.3);
   // 消え残った燭台の灯りと、月明かりに浮く埃
   g.save();g.globalCompositeOperation='lighter';for(const x of [cx-150,cx+150]){bgMist(g,x,126,74,'#ff9a4a',.3);bgMist(g,x,126,20,'#ffd890',.6);}g.restore();for(const x of [cx-150,cx+150]){g.fillStyle='#fff4d0';g.beginPath();g.ellipse(x,125,2.4,4.6,0,0,TAU);g.fill();}
   const q=bgRandom(1241);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<80;i++){const x=40+q()*330;bgMote(g,x,110+q()*600,.4+q()*.8,'#bcd8f4',.2+q()*.42);}g.restore();
   bgGrain(g,rnd,9);bgVignette(g,'rgba(3,3,10,.6)',.42);
  }
 },
 // カジノ（12/22 新規）：真上から見た夜の豪華なカジノ。金の唐草とスートを織り込んだ葡萄酒色の絨毯の中央に大きなルーレット盤、
 //   手前に賭け枠の並ぶ緑の羅紗の台、奥に扇に開いたトランプの台。チップの山とサイコロが散り、壁は電球の並ぶ黒漆と金の飾り、スロットマシンとスートのネオン
 casino:{
  base(g,rnd){
   const cx=WIDTH/2,cy=300,GOLD=(x0,y0,x1,y1)=>{const s=g.createLinearGradient(x0,y0,x1,y1);s.addColorStop(0,'#fbe6a4');s.addColorStop(.3,'#c08a36');s.addColorStop(.55,'#f0cc74');s.addColorStop(.8,'#8a5a1e');s.addColorStop(1,'#dcae58');return s;};
   const suit=(x,y,s,k,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.beginPath();
    if(k===0||k===1){if(k===1)g.scale(1,-1);g.moveTo(0,.95);g.bezierCurveTo(-.5,.45,-1,.15,-1,-.32);g.bezierCurveTo(-1,-.85,-.25,-.95,0,-.42);g.bezierCurveTo(.25,-.95,1,-.85,1,-.32);g.bezierCurveTo(1,.15,.5,.45,0,.95);if(k===1){g.moveTo(0,.1);g.lineTo(-.34,-1);g.lineTo(.34,-1);g.closePath();}}
    else if(k===2){g.moveTo(0,-1);g.quadraticCurveTo(.25,-.4,.72,0);g.quadraticCurveTo(.25,.4,0,1);g.quadraticCurveTo(-.25,.4,-.72,0);g.quadraticCurveTo(-.25,-.4,0,-1);}
    else{g.arc(0,-.48,.42,0,TAU);g.moveTo(-.06,.2);g.arc(-.48,.2,.42,0,TAU);g.moveTo(.9,.2);g.arc(.48,.2,.42,0,TAU);g.moveTo(0,-.2);g.lineTo(-.32,1);g.lineTo(.32,1);g.closePath();}g.restore();};
   // 絨毯：葡萄酒色の地に、金の唐草の菱形とスート
   {const s=g.createRadialGradient(cx,cy,40,cx,cy,520);s.addColorStop(0,'#5e1428');s.addColorStop(.6,'#3f0d20');s.addColorStop(1,'#22060f');g.fillStyle=s;g.fillRect(0,0,WIDTH,HEIGHT);
    const L=62;let n=0;g.lineCap='round';for(let j=-1;j<14;j++)for(let i=-1;i<12;i++){const x=i*L+(j%2?L/2:0),y=j*L;n++;
     g.fillStyle=(i+j)%2?'rgba(20,2,14,.24)':'rgba(150,40,60,.12)';bgPoly(g,[[x,y-L],[x+L/2,y],[x,y+L],[x-L/2,y]]);g.fill();
     for(const [c,w] of [['rgba(18,2,8,.5)',3.4],['rgba(196,146,70,.55)',1.5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const a of [1,-1])for(const b of [1,-1]){g.moveTo(x,y+b*(L-9));g.bezierCurveTo(x+a*4,y+b*(L-26),x+a*20,y+b*22,x+a*(L/2-5),y+b*4);g.moveTo(x+a*8,y+b*28);g.bezierCurveTo(x+a*2,y+b*22,x+a*3,y+b*34,x+a*10,y+b*36);}g.stroke();}
     g.fillStyle='rgba(18,2,8,.5)';suit(x+.8,y+1.4,9,(i+j+40)%4);g.fill();g.fillStyle=(i+j)%2?'rgba(214,164,84,.62)':'rgba(176,44,60,.75)';suit(x,y,9,(i+j+40)%4);g.fill();g.strokeStyle='rgba(224,178,100,.5)';g.lineWidth=.7;g.stroke();}
    for(let y=0;y<HEIGHT;y+=2){g.fillStyle='rgba(10,0,6,'+(.04+rnd()*.09)+')';g.fillRect(0,y,WIDTH,1);}
    for(let i=0;i<24;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,40+rnd()*80,i%2?'#14020c':'#7a2030',.15);}
   // 羅紗の台：木の縁、革の肘置き、緑の布
   const table=(path,x0,y0,x1,y1)=>{bgSoft(g,12,()=>{g.save();g.translate(5,14);g.fillStyle='rgba(6,0,6,.8)';path(3);g.fill();g.restore();});path(0);const w=g.createLinearGradient(x0,y0,x1,y1);w.addColorStop(0,'#7c4426');w.addColorStop(.5,'#4c2414');w.addColorStop(1,'#29110a');g.fillStyle=w;g.fill();g.strokeStyle='rgba(255,200,140,.4)';g.lineWidth=1.2;g.stroke();path(-10);g.strokeStyle=GOLD(x0,y0,x1,y1);g.lineWidth=2.6;g.stroke();path(-12);const f=g.createRadialGradient((x0+x1)/2,(y0+y1)/2,10,(x0+x1)/2,(y0+y1)/2,(x1-x0)*.55);f.addColorStop(0,'#1c7a52');f.addColorStop(1,'#0b3f2e');g.fillStyle=f;g.fill();g.save();g.clip();g.fillStyle='rgba(190,255,214,.055)';for(let i=0;i<1500;i++)g.fillRect(x0+rnd()*(x1-x0),y0+rnd()*(y1-y0),1.3,.6);bgSoft(g,5,()=>{g.strokeStyle='rgba(0,14,8,.7)';g.lineWidth=12;path(-10);g.stroke();});g.restore();};
   // 奥のカードの台（半円）
   const top=d=>{g.beginPath();g.moveTo(cx-170-d,44-d);g.lineTo(cx+170+d,44-d);g.bezierCurveTo(cx+160+d,122+d,cx+80,150+d,cx,150+d);g.bezierCurveTo(cx-80,150+d,cx-160-d,122+d,cx-170-d,44-d);g.closePath();};
   // 手前の賭け枠の台
   const X0=92,X1=528,Y0=514,Y1=664,low=d=>{g.beginPath();g.roundRect(X0-d,Y0-d,X1-X0+d*2,Y1-Y0+d*2,26+d);};
   table(low,X0,Y0,X1,Y1);
   {const x0=X0+44,y0=Y0+24,cw=27.5,ch=25,N=[1,0,1,0,1,0,1,0,1,1,0,1,0,1,0,1,0,1,1,0,1,0,1,0,1,0,1,1,0,1,0,1,0,1,0,1];g.strokeStyle='rgba(240,222,160,.75)';g.lineWidth=1.1;g.textAlign='center';g.textBaseline='middle';
    g.beginPath();g.moveTo(x0,y0);g.lineTo(x0-14,y0);g.quadraticCurveTo(x0-30,y0+ch*1.5,x0-14,y0+ch*3);g.lineTo(x0,y0+ch*3);g.closePath();g.fillStyle='#157a48';g.fill();g.stroke();g.fillStyle='#f0e4b8';g.font='bold 13px Georgia,serif';g.fillText('0',x0-11,y0+ch*1.5);
    for(let i=0;i<12;i++)for(let j=0;j<3;j++){const num=i*3+(3-j),x=x0+i*cw,y=y0+j*ch,red=N[num-1];g.strokeRect(x,y,cw,ch);g.fillStyle=red?'#a3202e':'#17141a';g.beginPath();g.ellipse(x+cw/2,y+ch/2,10.6,9.4,0,0,TAU);g.fill();g.fillStyle='rgba(240,228,200,.8)';g.font='bold 10px Georgia,serif';g.fillText(num,x+cw/2,y+ch/2+.5);}
    for(let i=0;i<3;i++){const x=x0+i*cw*4,y=y0+ch*3;g.strokeRect(x,y,cw*4,15);g.fillStyle='rgba(240,222,160,.85)';g.font='bold 8px Georgia,serif';g.fillText(['1st 12','2nd 12','3rd 12'][i],x+cw*2,y+8);}
    for(let i=0;i<6;i++){const x=x0+i*cw*2,y=y0+ch*3+15;g.strokeRect(x,y,cw*2,17);if(i===2||i===3){g.fillStyle=i===2?'#a3202e':'#17141a';bgPoly(g,[[x+cw,y+2.5],[x+cw+16,y+8.5],[x+cw,y+14.5],[x+cw-16,y+8.5]]);g.fill();}else{g.fillStyle='rgba(240,222,160,.85)';g.fillText(['1-18','EVEN','','','ODD','19-36'][i],x+cw,y+9);}}
    for(let j=0;j<3;j++){g.strokeRect(x0+cw*12,y0+j*ch,20,ch);g.fillStyle='rgba(240,222,160,.85)';g.fillText('2:1',x0+cw*12+10,y0+j*ch+ch/2);}g.textBaseline='alphabetic';}
   table(top,cx-170,44,cx+170,150);
   g.save();g.strokeStyle='rgba(240,222,160,.6)';g.lineWidth=1.3;g.beginPath();g.arc(cx,-60,176,.32*Math.PI,.68*Math.PI);g.stroke();g.beginPath();g.arc(cx,-60,190,.32*Math.PI,.68*Math.PI);g.stroke();g.restore();
   const card=(x,y,a,r,k,s=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.fillStyle='rgba(0,8,4,.5)';g.beginPath();g.roundRect(-10,-15,24,34,3);g.fill();const f=g.createLinearGradient(-12,-17,12,17);f.addColorStop(0,'#e2d8c4');f.addColorStop(1,'#b0a48e');g.beginPath();g.roundRect(-12,-17,24,34,3);if(!r){g.fillStyle='#7a1828';g.fill();g.strokeStyle='#e8c878';g.lineWidth=1.3;g.stroke();g.strokeStyle='rgba(240,206,130,.65)';g.lineWidth=.8;g.strokeRect(-9,-14,18,28);g.beginPath();for(let q=-14;q<14;q+=5.6){g.moveTo(-9,q);g.lineTo(9,q+5.6);g.moveTo(9,q);g.lineTo(-9,q+5.6);}g.stroke();g.restore();return;}g.fillStyle=f;g.fill();g.strokeStyle='rgba(50,30,20,.6)';g.lineWidth=.7;g.stroke();const c=k===0||k===2?'#a81e2c':'#1c181e';g.fillStyle=c;g.textAlign='center';g.font='bold 9px Georgia,serif';g.fillText(r,-7,-7.5);suit(-7,-2.6,2.6,k);g.fill();suit(2,3,6.6,k);g.fill();g.restore();};
   ['10','J','Q','K','A'].forEach((r,i)=>{const a=(i-2)*.24;card(cx+Math.sin(a)*92-2,196-Math.cos(a)*92,a,r,1);});
   card(cx-122,74,-.25,'A',0,.92);card(cx-102,76,-.05,'7',2,.92);card(cx+104,72,.12,'',0,.92);card(cx+124,76,.3,'',0,.92);
   // チップ：縁に筋の入った円。積み重なり
   const CH=['#a3202e','#1c3f8c','#1d6b46','#26202a','#6a2a8a','#b88a34'],chip=(x,y,r,c,a)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#e8dcc4';for(let k=0;k<6;k++){g.rotate(TAU/6);g.beginPath();g.arc(0,0,r,-.2,.2);g.arc(0,0,r*.72,.2,-.2,true);g.fill();}g.restore();g.strokeStyle='rgba(255,236,190,.75)';g.lineWidth=.8;g.beginPath();g.arc(x,y,r*.64,0,TAU);g.stroke();const s=g.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);s.addColorStop(0,'rgba(255,255,255,.3)');s.addColorStop(.6,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=s;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='rgba(10,2,8,.6)';g.lineWidth=.9;g.stroke();},
    stack=(x,y,n,c,r=9.5)=>{bgSoft(g,3,()=>{g.fillStyle='rgba(0,0,0,.65)';g.beginPath();g.ellipse(x+3+n*.5,y+5,r+2,r+1,0,0,TAU);g.fill();});for(let k=0;k<n;k++){g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(x+1,y-k*2.4+1.6,r,0,TAU);g.fill();chip(x+(rnd()-.5)*1.2,y-k*2.4,r,CH[c],rnd()*TAU);}};
   for(const [x,y,n,c] of [[196,560,3,1],[334,585,4,0],[416,548,2,3],[272,634,3,4],[494,540,5,5],[496,566,4,0],[508,634,3,1],[cx-64,66,5,1],[cx-42,62,4,0],[cx+40,64,5,3],[cx+62,68,3,5],[cx-20,128,2,4]])stack(x,y,n,c);
   for(let i=0;i<9;i++){const x=54+rnd()*512,y=180+rnd()*520,d=Math.hypot(x-cx,y-cy);if(d<178||(y>490&&y<690&&x>76&&x<544))continue;stack(x,y,1,Math.floor(rnd()*6),8.6);}
   for(const [x,y,a,r,k] of [[78,452,-.6,'9',3],[548,470,.5,'5',0],[92,214,.8,'',0],[540,176,-.4,'K',2],[70,694,.3,'J',1]])card(x,y,a,r,k,1);
   // ルーレット盤：木の椀、金の輪、37の番号、傾いた内側の円すいと十字の取っ手
   bgSoft(g,16,()=>{g.fillStyle='rgba(4,0,6,.85)';g.beginPath();g.arc(cx+7,cy+16,164,0,TAU);g.fill();});
   const disc=(r,f)=>{g.fillStyle=f;g.beginPath();g.arc(cx,cy,r,0,TAU);g.fill();},rg=(r,L)=>{const s=g.createRadialGradient(cx,cy,0,cx,cy,r);L.forEach(([o,c])=>s.addColorStop(o,c));return s;},goldRing=(r,w)=>{const s=g.createConicGradient(.6,cx,cy);['#fbe6a4','#a8742a','#f6d88a','#7c5018','#e8bc62','#9c6a24','#fbe6a4'].forEach((c,i)=>s.addColorStop(i/6,c));g.strokeStyle='rgba(20,6,2,.8)';g.lineWidth=w+2;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();g.strokeStyle=s;g.lineWidth=w;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();};
   disc(162,rg(162,[[0,'#2a100a'],[.78,'#4c2012'],[.86,'#8c4a26'],[.93,'#5e2c16'],[1,'#33140a']]));g.save();g.beginPath();g.arc(cx,cy,161,0,TAU);g.clip();for(let k=0;k<260;k++){const a=rnd()*TAU,r=126+rnd()*36;g.strokeStyle=rnd()<.5?'rgba(20,6,2,.32)':'rgba(240,170,110,.15)';g.lineWidth=.8;g.beginPath();g.arc(cx,cy,r,a,a+.2+rnd()*.5);g.stroke();}g.restore();goldRing(161,3);
   for(let k=0;k<8;k++){const a=k*TAU/8+.2,x=cx+Math.cos(a)*146,y=cy+Math.sin(a)*146;g.save();g.translate(x,y);g.rotate(a+(k%2?Math.PI/2:0));g.fillStyle='rgba(10,2,0,.6)';bgPoly(g,[[-9,2],[1,-2],[11,2],[1,7]]);g.fill();g.fillStyle=GOLD(-9,-4,9,4);bgPoly(g,[[-10,0],[0,-4.4],[10,0],[0,4.4]]);g.fill();g.fillStyle='rgba(255,250,220,.6)';bgPoly(g,[[-10,0],[0,-4.4],[0,0]]);g.fill();g.restore();}
   goldRing(130,4);
   const W=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];g.textAlign='center';g.textBaseline='middle';
   W.forEach((n,i)=>{const a0=i*TAU/37-Math.PI/2,a1=a0+TAU/37,c=n===0?['#1f9a5c','#0c5a34']:i%2?['#c22a3a','#74101e']:['#2e2832','#0e0a12'];for(const [r0,r1,d] of [[104,128,0],[82,103,1]]){const s=g.createRadialGradient(cx,cy,r0,cx,cy,r1);s.addColorStop(0,c[d]);s.addColorStop(1,c[d?1:0]);g.fillStyle=s;g.beginPath();g.arc(cx,cy,r1,a0,a1);g.arc(cx,cy,r0,a1,a0,true);g.closePath();g.fill();}
    g.strokeStyle='#d8aa54';g.lineWidth=1.2;g.beginPath();g.moveTo(cx+Math.cos(a0)*82,cy+Math.sin(a0)*82);g.lineTo(cx+Math.cos(a0)*128,cy+Math.sin(a0)*128);g.stroke();g.save();g.translate(cx+Math.cos((a0+a1)/2)*116,cy+Math.sin((a0+a1)/2)*116);g.rotate((a0+a1)/2+Math.PI/2);g.fillStyle='#fff6e0';g.font='bold 11.5px Georgia,serif';g.fillText(n,0,0);g.restore();});g.textBaseline='alphabetic';
   g.save();g.beginPath();g.arc(cx,cy,103,0,TAU);g.arc(cx,cy,82,0,TAU,true);g.clip('evenodd');bgSoft(g,4,()=>{g.strokeStyle='rgba(0,0,0,.7)';g.lineWidth=9;g.beginPath();g.arc(cx-2,cy-3,104,0,TAU);g.stroke();});g.restore();
   goldRing(103.5,2.4);goldRing(82,3);disc(80,rg(80,[[0,'#a0572e'],[.5,'#6c3218'],[1,'#34140a']]));
   for(let k=0;k<16;k++){const a=k*TAU/16;g.fillStyle=k%2?'rgba(20,4,0,.26)':'rgba(255,190,120,.1)';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,79,a,a+TAU/16);g.closePath();g.fill();g.strokeStyle='rgba(232,184,96,.4)';g.lineWidth=.9;g.beginPath();g.moveTo(cx+Math.cos(a)*30,cy+Math.sin(a)*30);g.lineTo(cx+Math.cos(a)*78,cy+Math.sin(a)*78);g.stroke();}
   goldRing(56,1.6);for(let k=0;k<4;k++){const a=k*Math.PI/2+.42;g.save();g.translate(cx,cy);g.rotate(a);g.fillStyle='rgba(8,0,0,.55)';bgPoly(g,[[0,-2],[50,2],[50,10],[0,10]]);g.fill();g.fillStyle=GOLD(0,-5,0,6);bgPoly(g,[[0,-6],[44,-3],[44,3],[0,6]]);g.fill();const s=g.createRadialGradient(46,-3,1,48,0,9);s.addColorStop(0,'#fff6cc');s.addColorStop(.45,'#d8a444');s.addColorStop(1,'#6e4414');g.fillStyle=s;g.beginPath();g.arc(48,0,8.4,0,TAU);g.fill();g.restore();}
   for(const [r,a,b] of [[24,'#fbe6a4','#7c5018'],[16,'#f4d27c','#9c6a24'],[9,'#fff8dc','#c08a36']]){const s=g.createRadialGradient(cx-r*.35,cy-r*.45,1,cx,cy,r);s.addColorStop(0,a);s.addColorStop(1,b);disc(r+1,'rgba(20,6,0,.6)');disc(r,s);}
   {const a=2.12,x=cx+Math.cos(a)*92,y=cy+Math.sin(a)*92;g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.arc(x+2,y+3,6,0,TAU);g.fill();const s=g.createRadialGradient(x-2,y-2,.5,x,y,6);s.addColorStop(0,'#ffffff');s.addColorStop(1,'#b8bcc8');g.fillStyle=s;g.beginPath();g.arc(x,y,5.6,0,TAU);g.fill();}
   g.save();g.globalCompositeOperation='lighter';g.beginPath();g.arc(cx,cy,160,0,TAU);g.clip();bgSoft(g,10,()=>{g.fillStyle='rgba(255,226,170,.13)';for(const a of [-2.3,.84]){g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,166,a-.24,a+.24);g.closePath();g.fill();}});g.restore();
   // サイコロ：赤く透ける角の丸い立方体
   const die=(x,y,a,n)=>{g.save();g.translate(x,y);g.rotate(a);bgSoft(g,4,()=>{g.fillStyle='rgba(0,0,0,.75)';g.fillRect(-9,-6,26,26);});g.fillStyle='#6c0e1c';g.beginPath();g.roundRect(-11,-8,24,24,4);g.fill();const s=g.createLinearGradient(-12,-12,12,12);s.addColorStop(0,'#f0566a');s.addColorStop(1,'#a8142a');g.fillStyle=s;g.beginPath();g.roundRect(-12,-12,23,23,4);g.fill();g.strokeStyle='rgba(255,214,214,.6)';g.lineWidth=.9;g.stroke();g.fillStyle='#fff4ee';for(const [u,v] of {5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[1,1],[-1,1],[1,-1],[-1,0],[1,0]],3:[[-1,-1],[0,0],[1,1]]}[n]){g.beginPath();g.arc(-.5+u*6,-.5+v*6,2.1,0,TAU);g.fill();}g.restore();};
   die(88,398,.4,6);die(114,424,-.3,5);die(538,398,.7,3);
   g.fillStyle='rgba(16,2,14,.2)';g.fillRect(0,0,WIDTH,HEIGHT);g.fillStyle='rgba(6,10,14,.2)';low(-12);g.fill(); // 数字や札が敵の表示とまぎれないよう、床の上を少し沈める
   // 壁：黒漆に金の扇模様、電球の並ぶ縁
   const bulbs=[];
   bgSides(g,(len,side)=>{const D=36;bgSoft(g,11,()=>{g.fillStyle='rgba(4,0,8,.85)';g.fillRect(-10,-10,len+20,D+16);});const s=g.createLinearGradient(0,0,0,D);s.addColorStop(0,'#0b0710');s.addColorStop(.6,'#24121f');s.addColorStop(1,'#120911');g.fillStyle=s;g.fillRect(0,0,len,D);
    g.save();g.beginPath();g.rect(0,0,len,D-9);g.clip();for(let x=0,k=0;x<len+30;x+=31,k++){for(const r of [24,18.5,13,7.5]){g.strokeStyle='rgba(214,164,80,'+(r>20?.75:.42)+')';g.lineWidth=r>20?1.5:.9;g.beginPath();g.arc(x,D-9,r,Math.PI,TAU);g.stroke();}for(let q=1;q<6;q++){const a=Math.PI+q*Math.PI/6;g.strokeStyle='rgba(214,164,80,.24)';g.beginPath();g.moveTo(x+Math.cos(a)*8,D-9+Math.sin(a)*8);g.lineTo(x+Math.cos(a)*24,D-9+Math.sin(a)*24);g.stroke();}}g.restore();
    const b=g.createLinearGradient(0,D-10,0,D+1);b.addColorStop(0,'#fbe6a4');b.addColorStop(.3,'#a8742a');b.addColorStop(.6,'#e8bc62');b.addColorStop(1,'#5c380e');g.fillStyle=b;g.fillRect(D-10,D-10,len-D*2+20,11);
    g.save();for(let x=D+6;x<len-D;x+=17.2){g.fillStyle='#4c2a08';g.beginPath();g.arc(x,D-4.5,4,0,TAU);g.fill();g.fillStyle='#fff2c0';g.beginPath();g.arc(x,D-4.5,2.7,0,TAU);g.fill();g.globalCompositeOperation='lighter';bgMist(g,x,D-4.5,15,'#ffb048',.42);g.globalCompositeOperation='source-over';}g.restore();});
   // 奥のスロットマシン（左右）と、手前の赤い綱
   for(const m of [84,WIDTH-84]){const y=2,w=84;bgSoft(g,7,()=>{g.fillStyle='rgba(0,0,0,.8)';g.fillRect(m-w/2-2,y,w+8,40);});g.fillStyle=GOLD(m-w/2,0,m+w/2,60);g.beginPath();g.roundRect(m-w/2,y-12,w,48,8);g.fill();g.fillStyle='#6a1222';g.beginPath();g.roundRect(m-w/2+4,y-8,w-8,40,6);g.fill();g.fillStyle='#ffe8a0';g.font='bold 8px Georgia,serif';g.textAlign='center';g.fillText('JACKPOT',m,y+6);for(let k=0;k<3;k++){const x=m-33+k*23,s=g.createLinearGradient(0,y+9,0,y+29);s.addColorStop(0,'#6c6458');s.addColorStop(.35,'#efe6d4');s.addColorStop(.65,'#efe6d4');s.addColorStop(1,'#6c6458');g.fillStyle=s;g.fillRect(x,y+9,20,20);g.strokeStyle='#c08a36';g.lineWidth=1.4;g.strokeRect(x,y+9,20,20);g.fillStyle='#c01c30';g.font='bold 17px Georgia,serif';g.fillText('7',x+10,y+25);}g.save();g.globalCompositeOperation='lighter';bgMist(g,m,16,60,'#ff9a4a',.3);g.restore();}
   {const y=HEIGHT-44;for(const f of [-1,1]){const xs=[f>0?WIDTH-60:60,f>0?WIDTH-140:140,f>0?WIDTH-220:220];for(let k=0;k<2;k++)for(const [c,w,o] of [['rgba(0,0,0,.6)',7,5],['#5c0e1c',6,0],['#c23a4e',1.8,-1.4]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(xs[k],y+o);g.quadraticCurveTo((xs[k]+xs[k+1])/2,y+20+o,xs[k+1],y+o);g.stroke();}for(const x of xs){g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.arc(x+2,y+4,8,0,TAU);g.fill();const s=g.createRadialGradient(x-2.4,y-2.6,.5,x,y,7.4);s.addColorStop(0,'#fff6cc');s.addColorStop(.5,'#d8a444');s.addColorStop(1,'#6e4414');g.fillStyle=s;g.beginPath();g.arc(x,y,7.2,0,TAU);g.fill();}}}
   // 壁のスートのネオン
   const neon=(x,y,s,k,c)=>{g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,s*4.4,c,.34);bgSoft(g,4,()=>{g.strokeStyle=c;g.lineWidth=5;suit(x,y,s,k);g.stroke();});g.restore();g.fillStyle='#0d060c';suit(x,y,s,k);g.fill();g.strokeStyle=c;g.lineWidth=3;suit(x,y,s,k);g.stroke();g.strokeStyle='#fff6f0';g.lineWidth=1.1;suit(x,y,s,k);g.stroke();};
   for(const [x,y,k,c] of [[15,160,0,'#ff3a5a'],[15,330,1,'#4ab8ff'],[15,500,2,'#ff3a5a'],[15,650,3,'#4ab8ff'],[WIDTH-15,160,3,'#4ab8ff'],[WIDTH-15,330,2,'#ff3a5a'],[WIDTH-15,500,1,'#4ab8ff'],[WIDTH-15,650,0,'#ff3a5a']])neon(x,y,11,k,c);
   {const s=GOLD(cx-60,HEIGHT-34,cx+60,HEIGHT);g.fillStyle='rgba(0,0,0,.7)';g.beginPath();g.roundRect(cx-64,HEIGHT-37,132,44,9);g.fill();g.fillStyle=s;g.beginPath();g.roundRect(cx-64,HEIGHT-40,128,48,9);g.fill();g.fillStyle='#1c0a14';g.beginPath();g.roundRect(cx-60,HEIGHT-36,120,44,7);g.fill();g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,HEIGHT-16,80,'#ff4a6a',.3);g.restore();g.textAlign='center';g.font='bold 23px Georgia,serif';g.strokeStyle='#ff4a6a';g.lineWidth=3;g.lineJoin='round';g.strokeText('CASINO',cx,HEIGHT-9);g.fillStyle='#fff0dc';g.fillText('CASINO',cx,HEIGHT-9);}
   // 上から落ちる照明と、金色のきらめき
   g.save();g.globalCompositeOperation='lighter';for(const [x,y,r,a] of [[cx,cy,230,.13],[cx,600,210,.1],[cx,96,170,.1]])bgMist(g,x,y,r,'#ffcf8a',a);const q=bgRandom(1242);for(let i=0;i<54;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.5+q()*.9,i%3?'#ffd890':'#ff9ab0',.2+q()*.42);g.restore();
   bgGrain(g,rnd,7);bgVignette(g,'rgba(6,0,10,.55)',.46);
  }
 },
 // 闇の城（12/22 新規）：夜に沈む魔王の城の玉座の間を真上から。黒曜石の敷石を深紅の絨毯が貫き、奥の壇に黒い棘の玉座。
 //   両側は束ね柱と、紫と紅のステンドグラスの尖頭窓。窓の色が床に落ち、紫の炎の燭台、鎖、黒薔薇の茨が暗がりに浮かぶ。床の中央に銀の星の紋章
 darkCastle:{
  base(g,rnd){
   const cx=WIDTH/2;g.fillStyle='#0b0912';g.fillRect(0,0,WIDTH,HEIGHT);
   const silver=(x0,y0,x1,y1)=>{const s=g.createLinearGradient(x0,y0,x1,y1);s.addColorStop(0,'#c8c4dc');s.addColorStop(.35,'#5c5674');s.addColorStop(.6,'#a49ec0');s.addColorStop(1,'#393450');return s;};
   // 敷石：磨かれた黒と暗い紫の大きな石。角を落とし、間に小さな菱形
   {const L=62;for(let j=-1;j<13;j++)for(let i=-1;i<11;i++){const x=i*L+(WIDTH%L)/2-L/2+31,y=j*L-10,v=rnd(),b=(i+j)%2?6+v*9:v*8,p=[[x+13,y+1],[x+L-13,y+1],[x+L-1,y+13],[x+L-1,y+L-13],[x+L-13,y+L-1],[x+13,y+L-1],[x+1,y+L-13],[x+1,y+13]],s=g.createLinearGradient(x,y,x+L,y+L);s.addColorStop(0,bgRgb(44+b*1.5,40+b,60+b*2));s.addColorStop(.5,bgRgb(27+b*1.4,24+b,39+b*1.8));s.addColorStop(1,bgRgb(17+b,15+b*.8,27+b*1.4));bgPoly(g,p);g.fillStyle=s;g.fill();
     g.save();g.clip();g.lineWidth=.9;for(let k=0;k<3;k++){let u=x+rnd()*L,w=y+rnd()*L,a=rnd()*TAU;g.strokeStyle=rnd()<.6?'rgba(150,140,196,.13)':'rgba(2,1,6,.5)';g.beginPath();g.moveTo(u,w);for(let q=0;q<6;q++){a+=(rnd()-.5)*1.3;u+=Math.cos(a)*11;w+=Math.sin(a)*11;g.lineTo(u,w);}g.stroke();}g.restore();
     g.strokeStyle='rgba(4,2,9,.9)';g.lineWidth=2;g.stroke();g.strokeStyle='rgba(176,166,220,.24)';g.lineWidth=1;g.beginPath();g.moveTo(x+2.5,y+L-14);g.lineTo(x+2.5,y+14);g.lineTo(x+14,y+2.5);g.lineTo(x+L-14,y+2.5);g.stroke();
     const d=9.4;bgPoly(g,[[x,y-d],[x+d,y],[x,y+d],[x-d,y]]);g.fillStyle='#35223c';g.fill();g.strokeStyle='rgba(168,150,208,.34)';g.lineWidth=.9;g.stroke();bgPoly(g,[[x,y-4],[x+4,y],[x,y+4],[x-4,y]]);g.fillStyle='#6c2338';g.fill();}}
   for(let i=0;i<34;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,40+rnd()*90,['#05030a','#2c2348','#3a1a30'][i%3],.2);
   // 紫の光がもれるひび割れ
   for(const [x0,y0,a0,n] of [[60,320,.4,13],[566,452,2.7,15],[96,628,-.5,12],[520,196,2.2,11],[470,676,-2.5,10]]){const p=[[x0,y0]];let x=x0,y=y0,a=a0;const br=[];for(let k=0;k<n;k++){a+=(rnd()-.5)*1.1+(a0-a)*.25;x+=Math.cos(a)*10;y+=Math.sin(a)*10;p.push([x,y]);if(rnd()<.35)br.push([x,y,a+(rnd()<.5?1:-1)*.9]);}const path=()=>{g.beginPath();p.forEach(([u,v],k)=>k?g.lineTo(u,v):g.moveTo(u,v));for(const [u,v,b] of br){g.moveTo(u,v);g.lineTo(u+Math.cos(b)*9,v+Math.sin(b)*9);g.lineTo(u+Math.cos(b+.5)*17,v+Math.sin(b+.5)*17);}};
    g.save();g.globalCompositeOperation='lighter';bgSoft(g,5,()=>{g.strokeStyle='rgba(130,70,230,.6)';g.lineWidth=7;path();g.stroke();});g.restore();g.lineJoin='round';g.strokeStyle='#07040d';g.lineWidth=3.4;path();g.stroke();g.strokeStyle='#8a5ce6';g.lineWidth=1.2;path();g.stroke();}
   // 深紅の絨毯：黒と銀の縁、蔦と百合の紋の織り
   const X=62;{bgSoft(g,8,()=>{g.fillStyle='rgba(0,0,0,.85)';g.fillRect(cx-X-3,90,X*2+10,HEIGHT);});const s=g.createLinearGradient(cx-X,0,cx+X,0);s.addColorStop(0,'#40101c');s.addColorStop(.5,'#6a1626');s.addColorStop(1,'#380c18');g.fillStyle=s;g.fillRect(cx-X,60,X*2,HEIGHT);for(const f of [-1,1]){g.fillStyle='#120a14';g.fillRect(f>0?cx+X-15:cx-X,60,15,HEIGHT);g.fillStyle='#8c84a8';g.fillRect(cx+f*(X-2)-.8,60,1.6,HEIGHT);g.fillRect(cx+f*(X-15)-.7,60,1.4,HEIGHT);g.strokeStyle='rgba(168,158,200,.6)';g.lineWidth=1;g.beginPath();for(let y=66;y<HEIGHT;y+=2)g.lineTo(cx+f*(X-8.5)+Math.sin(y*.21)*3.4,y);g.stroke();}
    const lis=(y)=>{g.save();g.translate(cx,y);for(const f of [-1,1]){g.beginPath();g.moveTo(0,9);g.bezierCurveTo(f*4,0,f*20,-4,f*18,-15);g.bezierCurveTo(f*16,-22,f*8,-18,f*11,-13);g.bezierCurveTo(f*12,-6,f*3,-2,0,9);g.fill();}g.beginPath();g.moveTo(0,-32);g.bezierCurveTo(10,-18,6,-8,0,6);g.bezierCurveTo(-6,-8,-10,-18,0,-32);g.fill();g.fillRect(-9,7,18,3);bgPoly(g,[[0,11],[5,17],[0,27],[-5,17]]);g.fill();g.restore();};
    for(let y=180;y<HEIGHT+20;y+=92){g.fillStyle='rgba(10,2,8,.5)';lis(y+1.6);g.fillStyle='rgba(178,142,96,.55)';lis(y);g.strokeStyle='rgba(178,142,96,.32)';g.lineWidth=1.1;g.beginPath();g.moveTo(cx,y-52);g.quadraticCurveTo(cx+40,y-46,cx+38,y-4);g.quadraticCurveTo(cx+36,y+30,cx,y+40);g.quadraticCurveTo(cx-36,y+30,cx-38,y-4);g.quadraticCurveTo(cx-40,y-46,cx,y-52);g.stroke();}
    for(let y=60;y<HEIGHT;y+=2){g.fillStyle='rgba(8,0,6,'+(.05+rnd()*.12)+')';g.fillRect(cx-X,y,X*2,1);}for(let k=0;k<16;k++)bgBlob(g,cx+(rnd()-.5)*X*2,140+rnd()*580,14+rnd()*30,'#12040c',.35);}
   // 床の中央の紋章：黒曜石の円盤に、銀の八つ角の星と三日月
   {const cy=392,R=104;bgSoft(g,8,()=>{g.fillStyle='rgba(0,0,0,.75)';g.beginPath();g.arc(cx+2,cy+5,R+4,0,TAU);g.fill();});const s=g.createRadialGradient(cx-30,cy-40,8,cx,cy,R);s.addColorStop(0,'#332c48');s.addColorStop(.6,'#1b1628');s.addColorStop(1,'#0e0b17');g.fillStyle=s;g.beginPath();g.arc(cx,cy,R,0,TAU);g.fill();
    const ring=(r,w)=>{const c=g.createConicGradient(.8,cx,cy);['#c8c4dc','#4c4664','#9c96b8','#383250','#b4aecc','#565070','#c8c4dc'].forEach((q,i)=>c.addColorStop(i/6,q));g.strokeStyle='rgba(2,1,6,.9)';g.lineWidth=w+2;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();};ring(R,4);ring(R-19,1.6);
    for(let k=0;k<32;k++){const a=k*TAU/32,x=cx+Math.cos(a)*(R-10),y=cy+Math.sin(a)*(R-10);g.save();g.translate(x,y);g.rotate(a);g.fillStyle=k%4?'rgba(150,142,184,.6)':'#a02a44';bgPoly(g,k%4?[[-4,0],[0,-1.8],[4,0],[0,1.8]]:[[-6,0],[0,-4.4],[6,0],[0,4.4]]);g.fill();g.restore();}
    const star=(n,r0,r1,o,A,B)=>{for(let k=0;k<n;k++){const a=k*TAU/n+o,h=Math.PI/n;for(const f of [-1,1]){bgPoly(g,[[cx,cy],[cx+Math.cos(a)*r0,cy+Math.sin(a)*r0],[cx+Math.cos(a+f*h)*r1,cy+Math.sin(a+f*h)*r1]]);const d=Math.cos(a+f*h*.5+2.3),t=.5+.5*d;g.fillStyle=bgRgb(A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t);g.fill();g.strokeStyle='rgba(6,3,12,.8)';g.lineWidth=.9;g.stroke();}}};
    star(8,62,24,Math.PI/8,[42,18,32],[108,34,56]);star(4,80,22,Math.PI/4,[40,36,58],[104,98,132]);star(4,84,19,0,[62,57,84],[176,170,204]);
    g.fillStyle='#0c0914';g.beginPath();g.arc(cx,cy,17,0,TAU);g.fill();g.strokeStyle=silver(cx-17,cy-17,cx+17,cy+17);g.lineWidth=2.4;g.stroke();const j=g.createRadialGradient(cx-4,cy-5,1,cx,cy,12);j.addColorStop(0,'#ff9ab0');j.addColorStop(.35,'#c01e46');j.addColorStop(1,'#3a0614');g.fillStyle=j;g.beginPath();g.arc(cx,cy,11.5,0,TAU);g.fill();g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,cy,60,'#e02a5a',.26);g.restore();}
   // 奥の壇と石段
   for(let k=0;k<4;k++){const w=196-k*20,h=118-k*17,s=g.createLinearGradient(0,h-18,0,h+6);s.addColorStop(0,bgRgb(34+k*6,30+k*5,50+k*8));s.addColorStop(.7,bgRgb(54+k*8,49+k*7,76+k*9));s.addColorStop(.78,bgRgb(116+k*8,108+k*8,146+k*8));s.addColorStop(1,'#0a0812');const path=o=>{g.beginPath();g.moveTo(cx-w,-10);g.lineTo(cx-w,h-32+o);g.quadraticCurveTo(cx-w+4,h+o,cx-w+42,h+o);g.lineTo(cx+w-42,h+o);g.quadraticCurveTo(cx+w-4,h+o,cx+w,h-32+o);g.lineTo(cx+w,-10);g.closePath();};bgSoft(g,6,()=>{g.fillStyle='rgba(0,0,0,.8)';path(9);g.fill();});g.fillStyle='#0c0914';path(6);g.fill();g.fillStyle=s;path(0);g.fill();g.strokeStyle='rgba(176,168,212,.42)';g.lineWidth=1.1;g.stroke();
    g.fillStyle='#5a1422';g.fillRect(cx-46,h-19,92,20);g.fillStyle='rgba(255,170,170,.16)';g.fillRect(cx-46,h-4,92,2);g.fillStyle='#12070d';g.fillRect(cx-46,h+1,92,5);for(const f of [-1,1]){g.fillStyle='#8c84a8';g.fillRect(cx+f*44-.8,h-19,1.6,20);}}
   g.fillStyle='#501220';g.fillRect(cx-46,0,92,50);
   // 玉座：黒鉄の棘が扇のように立つ高い背もたれ、深紅の座
   {const y=46;bgSoft(g,9,()=>{g.fillStyle='rgba(0,0,0,.9)';g.beginPath();g.ellipse(cx+3,y+4,50,34,0,0,TAU);g.fill();});
    g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,18,120,'#7a3ae0',.42);g.restore();
    for(let k=-6;k<=6;k++){const a=k*.24,l=64-Math.abs(k)*3.4+(k%2?-9:0),s=g.createLinearGradient(-5,0,5,0);s.addColorStop(0,'#8a82a8');s.addColorStop(.35,'#3a3450');s.addColorStop(1,'#0c0914');g.save();g.translate(cx+k*5,y);g.rotate(a);g.fillStyle=s;bgPoly(g,[[-5.4,0],[-4,-l*.6],[0,-l],[4,-l*.6],[5.4,0]]);g.fill();g.strokeStyle='rgba(4,2,8,.9)';g.lineWidth=1;g.stroke();g.restore();}
    const s=g.createLinearGradient(0,y-34,0,y+20);s.addColorStop(0,'#2a243c');s.addColorStop(1,'#0e0b17');g.fillStyle=s;bgPoly(g,[[cx-26,y+18],[cx-29,y-16],[cx-16,y-34],[cx,y-42],[cx+16,y-34],[cx+29,y-16],[cx+26,y+18]]);g.fill();g.strokeStyle='#9a92b8';g.lineWidth=1.4;g.stroke();
    const c=g.createLinearGradient(0,y-30,0,y+14);c.addColorStop(0,'#9c2038');c.addColorStop(1,'#4a0c1a');g.fillStyle=c;bgPoly(g,[[cx-18,y+4],[cx-20,y-14],[cx-10,y-27],[cx,y-33],[cx+10,y-27],[cx+20,y-14],[cx+18,y+4]]);g.fill();g.strokeStyle='rgba(20,2,8,.6)';g.lineWidth=1;for(const [u,v] of [[-9,-14],[9,-14],[0,-21],[0,-7]]){g.fillStyle='#c8a868';g.beginPath();g.arc(cx+u,y+v,1.6,0,TAU);g.fill();}
    g.fillStyle='#701628';g.beginPath();g.roundRect(cx-20,y+2,40,17,5);g.fill();g.fillStyle='rgba(255,170,180,.2)';g.fillRect(cx-17,y+4,34,2);for(const f of [-1,1]){g.fillStyle=silver(cx+f*24-6,y-6,cx+f*24+6,y+24);g.beginPath();g.roundRect(cx+f*26-5.5,y-8,11,32,4);g.fill();g.strokeStyle='#07050c';g.lineWidth=1;g.stroke();const j=g.createRadialGradient(cx+f*26-1.5,y+19,.5,cx+f*26,y+20,5);j.addColorStop(0,'#ffb0c4');j.addColorStop(1,'#80102c');g.fillStyle=j;g.beginPath();g.arc(cx+f*26,y+20,4.2,0,TAU);g.fill();}
    const j=g.createRadialGradient(cx-2,y-41,.5,cx,y-39,8);j.addColorStop(0,'#f0c8ff');j.addColorStop(.4,'#a044f0');j.addColorStop(1,'#2c0a5a');g.fillStyle=j;bgPoly(g,[[cx,y-49],[cx+7,y-39],[cx,y-29],[cx-7,y-39]]);g.fill();g.save();g.globalCompositeOperation='lighter';bgMist(g,cx,y-39,30,'#b060ff',.55);g.restore();}
   // 四方の壁：切り石の層と、胸壁の影
   bgSides(g,(len,side)=>{const D=side===0?26:side===1?36:44;bgSoft(g,12,()=>{g.fillStyle='rgba(0,0,0,.9)';if(side===0){g.fillRect(-10,-10,cx-186,D+14);g.fillRect(cx+196,-10,cx,D+14);}else g.fillRect(-10,-10,len+20,D+14);});g.save();if(side===0){g.beginPath();g.rect(0,0,cx-196,D+6);g.rect(cx+196,0,cx,D+6);g.clip();}g.fillStyle='#07050d';g.fillRect(0,0,len,D);
    for(let r=0,y=0;y<D-6;r++,y+=12){for(let x=-rnd()*20;x<len;){const w=22+rnd()*18,v=rnd()*12+y*.55,s=g.createLinearGradient(0,y,0,y+12);s.addColorStop(0,bgRgb(28+v,25+v*.9,42+v*1.3));s.addColorStop(1,bgRgb(15+v*.7,13+v*.6,25+v));g.fillStyle=s;g.fillRect(x+.8,y+.8,w-1.6,10.6);g.fillStyle='rgba(180,170,220,.13)';g.fillRect(x+1,y+10.4,w-2,1);x+=w;}}
    const s=g.createLinearGradient(0,D-7,0,D+3);s.addColorStop(0,'#1c1829');s.addColorStop(.7,'#6a638a');s.addColorStop(1,'#181422');g.fillStyle=s;g.fillRect(0,D-7,len,9);for(let x=6;x<len;x+=24){g.fillStyle='rgba(6,4,10,.75)';g.fillRect(x,D-7,1.4,9);}g.restore();},[2,3,0,1]);
   // 尖頭窓：紫と紅のステンドグラス。床にその色が落ちる
   const YS=[176,340,504],GL=['#8a3cf0','#d02c5a','#4a5cf0','#c85af0','#7a1c50'],panes=[];
   const glass=(f,y)=>{const x0=f>0?0:WIDTH,h=48,u=t=>x0+f*t;g.save();bgPoly(g,[[u(2),y-h],[u(26),y-h+4],[u(38),y],[u(26),y+h-4],[u(2),y+h]]);g.fillStyle='#07050c';g.fill();g.strokeStyle='#7c7498';g.lineWidth=4;g.stroke();g.clip();
    for(let i=0;i<8;i++)for(let k=0;k<3;k++){const c=GL[(i*2+k*3+(y/164|0))%5],a=y-h+i*h/4;g.fillStyle=c;g.globalAlpha=.72+rnd()*.28;bgPoly(g,[[u(k*13),a+(k%2)*5],[u(k*13+13),a+((k+1)%2)*5],[u(k*13+13),a+h/4+((k+1)%2)*5],[u(k*13),a+h/4+(k%2)*5]]);g.fill();g.globalAlpha=1;g.strokeStyle='#0a0711';g.lineWidth=1.8;g.stroke();}
    g.fillStyle='#e8d8ff';g.beginPath();g.arc(u(15),y,9.5,0,TAU);g.fill();g.fillStyle='#4a1a8a';g.beginPath();g.arc(u(18.4),y-2,7.6,0,TAU);g.fill();g.strokeStyle='#0a0711';g.lineWidth=2;g.beginPath();g.arc(u(15),y,11,0,TAU);g.stroke();g.restore();g.save();g.globalCompositeOperation='lighter';bgMist(g,u(16),y,76,'#8a4af0',.34);g.restore();};
   for(const y of YS)for(const f of [1,-1])glass(f,y);
   g.save();g.globalCompositeOperation='lighter';bgSoftLayer(g,3.2,h=>{for(const y of YS)for(const f of [1,-1]){const x0=f>0?0:WIDTH,P=(a,b)=>[x0+f*(58+a*150),y-40+b*80+a*66+(b-.5)*a*34];for(let i=0;i<6;i++)for(let k=0;k<4;k++){const a0=k/4+.012,a1=(k+1)/4-.012,b0=i/6+.012,b1=(i+1)/6-.012;if(k===3&&(i===0||i===5))continue;const c=GL[(i*2+k*3+(y/164|0))%5];h.globalAlpha=.3*(1-a0*.62);h.fillStyle=c;bgPoly(h,[P(a0,b0),P(a1,b0),P(a1,b1),P(a0,b1)]);h.fill();}}});
    bgSoftLayer(g,16,h=>{for(const y of YS)for(const f of [1,-1]){const x0=f>0?30:WIDTH-30,s=h.createLinearGradient(x0,y,x0+f*200,y+70);s.addColorStop(0,'rgba(140,90,240,.3)');s.addColorStop(1,'rgba(140,90,240,0)');h.fillStyle=s;bgPoly(h,[[x0,y-40],[x0+f*210,y+10],[x0+f*210,y+130],[x0,y+40]]);h.fill();}});g.restore();
   // 束ね柱：上から見た丸い柱の束と台座
   const pillar=(x,y)=>{bgSoft(g,9,()=>{g.fillStyle='rgba(0,0,0,.9)';g.beginPath();g.arc(x+4,y+9,29,0,TAU);g.fill();});const oct=r=>{const p=[];for(let k=0;k<8;k++)p.push([x+Math.cos((k+.5)*TAU/8)*r,y+Math.sin((k+.5)*TAU/8)*r]);bgPoly(g,p);};for(const [r,a,b] of [[29,'#4a4464','#15111f'],[24.5,'#6c6590','#241f35']]){const s=g.createLinearGradient(x-r,y-r,x+r,y+r);s.addColorStop(0,a);s.addColorStop(1,b);oct(r);g.fillStyle=s;g.fill();g.strokeStyle='#07050c';g.lineWidth=1.4;g.stroke();}
    const col=(u,v,r)=>{const s=g.createRadialGradient(u-r*.4,v-r*.45,r*.1,u,v,r);s.addColorStop(0,'#a39cc4');s.addColorStop(.4,'#4e4868');s.addColorStop(1,'#13101d');g.fillStyle=s;g.beginPath();g.arc(u,v,r,0,TAU);g.fill();g.strokeStyle='#07050c';g.lineWidth=1;g.stroke();};for(let k=0;k<8;k++){const a=k*TAU/8;col(x+Math.cos(a)*14,y+Math.sin(a)*14,5.8);}col(x,y,12);g.strokeStyle='rgba(200,190,236,.4)';g.lineWidth=1;g.beginPath();g.arc(x,y,7.5,0,TAU);g.stroke();};
   const PY=[94,258,422,586,712];
   // 柱をつなぐ鎖
   const chain=(x0,y0,x1,y1,sag)=>{const P=t=>[x0+(x1-x0)*t+sag*4*t*(1-t),y0+(y1-y0)*t],n=Math.round(Math.hypot(x1-x0,y1-y0)/6.4);for(const o of [1,0])for(let k=0;k<=n;k++){const [x,y]=P(k/n),[u,v]=P(Math.min(1,k/n+.01)),a=Math.atan2(v-y,u-x)||Math.PI/2;g.save();g.translate(x+o*3,y+o*5);g.rotate(a);g.strokeStyle=o?'rgba(0,0,0,.5)':k%2?'#8a83a6':'#55506e';g.lineWidth=k%2?1.7:2.4;g.beginPath();if(k%2)g.ellipse(0,0,4.6,2.6,0,0,TAU);else{g.moveTo(-4,0);g.lineTo(4,0);}g.stroke();g.restore();}};
   for(let k=0;k<4;k++){chain(42,PY[k]+20,42,PY[k+1]-20,30);chain(WIDTH-42,PY[k]+20,WIDTH-42,PY[k+1]-20,-30);}
   for(const y of PY){pillar(24,y);pillar(WIDTH-24,y);}
   // 紫の炎の燭台：壇の左右と絨毯のわき
   const brazier=(x,y,s)=>{bgSoft(g,6,()=>{g.fillStyle='rgba(0,0,0,.85)';g.beginPath();g.arc(x+3,y+6,15*s,0,TAU);g.fill();});for(let k=0;k<6;k++){const a=k*TAU/6+.3;g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#4a4464';bgPoly(g,[[8*s,-3*s],[19*s,0],[8*s,3*s]]);g.fill();g.strokeStyle='#07050c';g.lineWidth=.9;g.stroke();g.restore();}for(const [r,a,b] of [[13,'#8a83a8','#1c1829'],[9.5,'#1a1028','#0a0612']]){const c=g.createLinearGradient(x-r*s,y-r*s,x+r*s,y+r*s);c.addColorStop(0,a);c.addColorStop(1,b);g.fillStyle=c;g.beginPath();g.arc(x,y,r*s,0,TAU);g.fill();}
    g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,78*s,'#7a34f0',.42);bgMist(g,x,y,26*s,'#b070ff',.6);for(let k=0;k<7;k++){const a=k*TAU/7+x,r=4.4*s,l=(11+rnd()*6)*s;g.save();g.translate(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6-2*s);g.rotate(Math.cos(a)*.5);const c=g.createLinearGradient(0,3*s,0,-l);c.addColorStop(0,'rgba(240,214,255,.9)');c.addColorStop(.4,'rgba(170,84,255,.75)');c.addColorStop(1,'rgba(90,30,220,0)');g.fillStyle=c;g.beginPath();g.moveTo(0,4*s);g.quadraticCurveTo(-5*s,-l*.2,0,-l);g.quadraticCurveTo(5*s,-l*.2,0,4*s);g.fill();g.restore();}bgMist(g,x,y,7*s,'#ffffff',.85);g.restore();};
   for(const f of [-1,1]){brazier(cx+f*150,66,1.05);brazier(cx+f*88,232,.78);brazier(cx+f*88,556,.78);}
   // 手前の城門：鉄の格子
   {const y=HEIGHT-40;g.fillStyle='#07050c';g.fillRect(cx-72,y,144,42);for(let x=cx-66;x<=cx+66;x+=12){const s=g.createLinearGradient(x-2.4,0,x+2.4,0);s.addColorStop(0,'#8a83a6');s.addColorStop(1,'#2a253a');g.fillStyle=s;g.fillRect(x-2.2,y+8,4.4,34);bgPoly(g,[[x-4,y+10],[x,y-3],[x+4,y+10]]);g.fill();}for(const o of [16,30]){g.fillStyle='#48425e';g.fillRect(cx-72,y+o,144,4);g.fillStyle='rgba(210,200,240,.35)';g.fillRect(cx-72,y+o,144,1);}for(const f of [-1,1])pillar(cx+f*88,HEIGHT-14);}
   // 黒薔薇の茨：四すみから這い出る
   const thorn=(x,y,a,n)=>{const p=[[x,y]];for(let k=0;k<n;k++){a+=(rnd()-.5)*.62;x+=Math.cos(a)*9;y+=Math.sin(a)*9;p.push([x,y]);}const path=o=>{g.beginPath();p.forEach(([u,v],k)=>k?g.lineTo(u+o,v+o*1.4):g.moveTo(u,v));};g.lineCap=g.lineJoin='round';for(const [c,w,o] of [['rgba(0,0,0,.65)',5,2.6],['#1b1420',3.8,0],['rgba(136,112,156,.6)',1,-.6]]){g.strokeStyle=c;g.lineWidth=w;path(o);g.stroke();}
    p.forEach(([u,v],k)=>{if(!k)return;const b=Math.atan2(v-p[k-1][1],u-p[k-1][0])+(k%2?1:-1)*1.2;g.fillStyle='#3a2c42';bgPoly(g,[[u-2,v-1],[u+Math.cos(b)*8,v+Math.sin(b)*8],[u+2,v+1]]);g.fill();if(k%4===2){const c=b+.6,q=9;g.save();g.translate(u+Math.cos(c)*8,v+Math.sin(c)*8);g.rotate(c);g.fillStyle='#232b2c';g.beginPath();g.moveTo(-q,0);g.quadraticCurveTo(0,-q*.8,q,0);g.quadraticCurveTo(0,q*.8,-q,0);g.fill();g.strokeStyle='rgba(120,140,140,.4)';g.lineWidth=.7;g.beginPath();g.moveTo(-q,0);g.lineTo(q,0);g.stroke();g.restore();}});return p;},
    rose=(x,y,r)=>{bgSoft(g,3,()=>{g.fillStyle='rgba(0,0,0,.7)';g.beginPath();g.arc(x+2,y+4,r,0,TAU);g.fill();});for(let m=0;m<4;m++){const q=r*(1-m*.24),n=6-m;for(let k=0;k<n;k++){const a=k*TAU/n+m*.7+x,s=g.createRadialGradient(x,y,q*.2,x,y,q*1.1);s.addColorStop(0,'#1c060e');s.addColorStop(.7,m%2?'#5c1428':'#46102a');s.addColorStop(1,'#96324e');g.fillStyle=s;g.beginPath();g.arc(x+Math.cos(a)*q*.5,y+Math.sin(a)*q*.5,q*.54,0,TAU);g.fill();g.strokeStyle='rgba(8,1,6,.6)';g.lineWidth=.8;g.stroke();}}};
   for(const [x,y,a,n] of [[-4,650,.15,14],[-4,690,-.35,15],[30,HEIGHT+4,-.7,13],[WIDTH+4,650,Math.PI-.1,14],[WIDTH+4,700,Math.PI+.4,15],[WIDTH-40,HEIGHT+4,Math.PI+.8,12],[-4,30,.6,12],[WIDTH+4,30,Math.PI-.6,12]]){const p=thorn(x,y,a,n);for(const k of [Math.floor(n*.45),n])if(p[k])rose(p[k][0],p[k][1],k===n?9.5:7.5);}
   for(let i=0;i<34;i++){const x=rnd()<.5?50+rnd()*170:WIDTH-50-rnd()*170;bgFallen(g,x,440+rnd()*260,3+rnd()*2.4,rnd()*TAU,rnd()<.5?'#7a1e38':'#4a1230');} // 散った花びら
   for(let i=0;i<46;i++)stoneChunk(g,rnd,54+rnd()*(WIDTH-108),130+rnd()*560,1.2+rnd()**3*7,'#4a4462');
   // 床を這う霧と、紫の火の粉
   g.save();g.globalCompositeOperation='lighter';bgSoftLayer(g,18,h=>{for(let i=0;i<11;i++){h.fillStyle='rgba(116,92,190,'+(.05+rnd()*.06)+')';h.beginPath();h.ellipse(rnd()*WIDTH,200+rnd()*520,90+rnd()*110,14+rnd()*22,(rnd()-.5)*.4,0,TAU);h.fill();}});const q=bgRandom(1243);for(let i=0;i<70;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.45+q()*.9,i%4?'#b684ff':'#ff6a8c',.24+q()*.46);g.restore();
   bgGrain(g,rnd,8);bgVignette(g,'rgba(2,0,8,.58)',.46);
  }
 },
 // 寺院（12/23。モンストのサマのステージが元ネタ）：薄い青灰色の和紙のような床に、坐禅を組む僧（顔は墨で塗りつぶされている）・五重塔・梵鐘・蓮を描いた大きな丸絵と墨のしみ。
 //   壁は群青の漆に金の雲と唐草、真珠と青い丸紋。奥の中央に宝珠
 temple:{
  base(g,rnd){
   const n=bgNoise(rnd);
   bgPixels(g,(x,y)=>{const a=n(x*.006,y*.006,4),b=n(x*.09,y*.09,3),f=n(x*.5,y*.06+x*.02,2),k=(a-.5)*30+(b-.5)*26+(f-.5)*10;return [184+k,199+k*.96,212+k*.9];});
   g.lineWidth=.7;for(let i=0;i<520;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT,a=rnd()*TAU,l=6+rnd()*18;g.strokeStyle=i%3?'rgba(240,248,252,.3)':'rgba(96,116,136,.22)';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+rnd()*8-4,y+Math.sin(a)*l*.5+rnd()*8-4,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
   // 渦を巻く雲
   const cloud=(h,x,y,s,c,line,f=1)=>{h.save();h.translate(x,y);h.scale(s*f,s);h.fillStyle=c;h.beginPath();for(const [dx,dy,r] of [[-26,4,10],[-13,-5,13],[5,-10,15],[21,-1,12],[33,6,7],[4,6,12]]){h.moveTo(dx+r,dy);h.arc(dx,dy,r,0,TAU);}h.fill();h.fillRect(-28,4,62,10);h.strokeStyle=line;h.lineWidth=1.8;h.lineCap='round';for(const [dx,dy,r,q] of [[-13,-4,9,1],[6,-9,10.5,1],[22,0,8,-1]]){h.beginPath();for(let k=0;k<=22;k++){const a=-2.6+k*.36*q,e=r*(1-k/27);h.lineTo(dx+Math.cos(a)*e,dy+Math.sin(a)*e);}h.stroke();}h.restore();};
   const monk=(h,s)=>{h.save();h.scale(s,s);h.fillStyle='#c9b3a2';h.beginPath();h.arc(0,-22,33,0,TAU);h.fill();h.strokeStyle='#e8d6bf';h.lineWidth=2.4;h.beginPath();h.arc(0,-22,33,0,TAU);h.stroke();
    h.fillStyle='#ece6e0';h.beginPath();h.ellipse(0,55,58,15,0,0,TAU);h.fill();h.fillStyle='#3b3a46';h.beginPath();h.moveTo(-15,-6);h.bezierCurveTo(-42,2,-44,26,-40,42);h.bezierCurveTo(-64,46,-62,62,-34,62);h.lineTo(34,62);h.bezierCurveTo(62,62,64,46,40,42);h.bezierCurveTo(44,26,42,2,15,-6);h.closePath();h.fill();
    h.fillStyle='#c9703c';h.beginPath();h.moveTo(-15,-5);h.lineTo(1,-5);h.lineTo(24,42);h.lineTo(6,56);h.bezierCurveTo(0,28,-10,12,-24,2);h.closePath();h.fill();h.strokeStyle='#8a4524';h.lineWidth=1.2;h.stroke();for(let k=1;k<4;k++){h.beginPath();h.moveTo(-18+k*6,-3);h.quadraticCurveTo(-2+k*6,24,8+k*4,52-k*3);h.stroke();}
    h.strokeStyle='#6d6b7c';h.lineWidth=1.4;for(const f of [-1,1]){h.beginPath();h.moveTo(f*17,0);h.quadraticCurveTo(f*32,18,f*30,40);h.moveTo(f*36,46);h.quadraticCurveTo(f*20,54,f*4,56);h.moveTo(f*50,54);h.quadraticCurveTo(f*30,62,f*8,60);h.stroke();}
    h.fillStyle='#dcb596';h.beginPath();h.ellipse(0,45,12,6.4,0,0,TAU);h.fill();h.strokeStyle='#8a6046';h.lineWidth=1.1;h.beginPath();h.arc(0,43,4.6,Math.PI,TAU);h.stroke();h.fillStyle='#d8ae8e';h.fillRect(-6,-13,12,11);h.beginPath();h.ellipse(0,-25,14,17,0,0,TAU);h.fill();for(const f of [-1,1]){h.beginPath();h.ellipse(f*14,-23,3,6.5,0,0,TAU);h.fill();}h.fillStyle='rgba(28,28,40,.9)';h.beginPath();for(let k=0;k<=36;k++){const a=k*TAU/36,q=1+Math.sin(a*5+1)*.06+Math.sin(a*9)*.05;h.lineTo(Math.cos(a)*17*q,-27+Math.sin(a)*20*q);}h.fill();for(const [x,y,l,w] of [[-9,-14,26,5],[1,-12,44,7],[9,-14,20,4],[13,-22,14,3.4],[-14,-22,12,3]]){h.beginPath();h.moveTo(x-w,y);h.quadraticCurveTo(x-w*.3,y+l*.5,x-w*.45,y+l);h.arc(x,y+l,w*.45,Math.PI,0,true);h.quadraticCurveTo(x+w*.3,y+l*.5,x+w,y);h.fill();}h.restore();};
   const pagoda=h=>{h.fillStyle='#4a5470';for(let k=0;k<5;k++){const y=44-k*21,w=36-k*4.4;h.fillStyle=k%2?'#b8735a':'#a8634e';h.fillRect(-w*.56,y-15,w*1.12,16);h.fillStyle='#e8dcc8';for(let i=-1;i<2;i++)h.fillRect(i*w*.34-2.4,y-11,4.8,10);h.fillStyle='#48526e';h.beginPath();h.moveTo(-w-5,y-12);h.quadraticCurveTo(-w*.6,y-17,-w*.5,y-25);h.lineTo(w*.5,y-25);h.quadraticCurveTo(w*.6,y-17,w+5,y-12);h.quadraticCurveTo(0,y-17,-w-5,y-12);h.fill();}h.strokeStyle='#48526e';h.lineWidth=2;h.beginPath();h.moveTo(0,-64);h.lineTo(0,-88);h.stroke();for(let k=0;k<4;k++){h.beginPath();h.moveTo(-3.6+k*.5,-69-k*4);h.lineTo(3.6-k*.5,-69-k*4);h.stroke();}h.fillStyle='#8a8f9c';h.fillRect(-46,45,92,7);};
   const bell=h=>{h.strokeStyle='#3e5a5e';h.lineWidth=5;h.beginPath();h.arc(0,-44,8,Math.PI,TAU);h.stroke();const s=h.createLinearGradient(-32,0,32,0);s.addColorStop(0,'#7fa39c');s.addColorStop(.5,'#5a827e');s.addColorStop(1,'#3c5c60');h.fillStyle=s;h.beginPath();h.moveTo(-26,40);h.bezierCurveTo(-28,-8,-28,-44,0,-44);h.bezierCurveTo(28,-44,28,-8,26,40);h.lineTo(31,46);h.lineTo(-31,46);h.closePath();h.fill();h.strokeStyle='#2e484c';h.lineWidth=1.4;h.stroke();for(const y of [-18,10,32]){h.beginPath();h.moveTo(-27,y);h.quadraticCurveTo(0,y+5,27,y);h.stroke();}h.beginPath();h.moveTo(-3,-14);h.lineTo(-3,32);h.moveTo(3,-14);h.lineTo(3,32);h.stroke();h.fillStyle='#a8c8bc';for(const f of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){h.beginPath();h.arc(f*(9+i*5.4),-36+j*5+i*1.4,1.5,0,TAU);h.fill();}h.fillStyle='#d8b878';h.beginPath();h.arc(0,20,6.5,0,TAU);h.fill();h.stroke();};
   const lotus=h=>{for(const [r,l,k0,c] of [[34,40,9,'#b8809a'],[26,34,7,'#d8a4b8'],[15,28,5,'#f0ccd6']])for(let k=0;k<k0;k++){const a=-Math.PI/2+(k-(k0-1)/2)*(2.5/(k0-1));h.save();h.translate(0,22);h.rotate(a+Math.PI/2);h.fillStyle=c;h.strokeStyle='#8a5670';h.lineWidth=1;h.beginPath();h.moveTo(0,0);h.bezierCurveTo(-13,-l*.5,-9,-l*1.1,0,-l*1.55);h.bezierCurveTo(9,-l*1.1,13,-l*.5,0,0);h.fill();h.stroke();h.restore();}h.fillStyle='#5e8a7c';h.beginPath();h.ellipse(0,30,46,12,0,0,TAU);h.fill();h.strokeStyle='#3e6458';h.stroke();};
   // 床の丸絵：別のキャンバスに描き、紙になじませて重ねる
   const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);
   const emblem=(x,y,r,draw,s,tone)=>{h.save();h.translate(x,y);h.beginPath();h.arc(0,0,r,0,TAU);h.save();h.clip();const q=h.createLinearGradient(0,-r,0,r);q.addColorStop(0,tone[0]);q.addColorStop(.55,tone[1]);q.addColorStop(1,tone[2]);h.fillStyle=q;h.fillRect(-r,-r,r*2,r*2);const k=r/100;
     cloud(h,-58*k,-52*k,.95*k,'#a4ccc8','#5f94a0');cloud(h,56*k,-60*k,.85*k,'#b8d8d0','#6a9ea6',-1);cloud(h,70*k,-6*k,.9*k,'#e2a27c','#b06a48');cloud(h,-74*k,8*k,.9*k,'#e6b08c','#b87450',-1);
     h.save();h.translate(0,(s===1?5:4)*k);h.scale(k*s*(s===1?1:1.12),k*s*(s===1?1:1.12));draw(h);h.restore();cloud(h,-66*k,80*k,(s===1?.8:1.05)*k,'#eef0ec','#8aa4ae');cloud(h,68*k,82*k,(s===1?.8:1.05)*k,'#e4ecea','#8aa4ae',-1);h.restore();
     for(const [o,w,cc] of [[-4.5*k-1,8*k,'#5c8fae'],[-10.5*k-1,1.5,'#3c6a8c'],[-.5,1.4,'#3c6488'],[-4.5*k-2,1.3,'rgba(214,238,246,.65)']]){h.strokeStyle=cc;h.lineWidth=w;h.beginPath();h.arc(0,0,r+o,0,TAU);h.stroke();}h.restore();};
   const T1=['#b4d2d6','#dcd2cc','#e6c4b0'],T2=['#c4cede','#d6ccd2','#dab4a8'],T3=['#c8dcd4','#d2d8d2','#c8c8cc'];
   emblem(310,150,102,h=>monk(h,1),1,T1);emblem(66,372,104,h=>monk(h,1),1,T2);emblem(554,372,104,h=>monk(h,1),1,T1);emblem(310,634,102,h=>monk(h,1),1,T2);emblem(126,170,56,pagoda,1.02,T3);emblem(494,170,56,bell,1.18,T3);emblem(126,582,56,bell,1.18,T3);emblem(494,582,56,pagoda,1.02,T3);emblem(310,388,62,lotus,1.25,T3);
   // かすれ：紙の目に合わせて絵の具を薄くする
   {const id=h.getImageData(0,0,c.width,c.height),d=id.data,w=c.width;for(let y=0,k=3;y<c.height;y++)for(let x=0;x<w;x++,k+=4){if(!d[k])continue;const v=n(x*.022,y*.022,3),q=(x*7+y*13)%5;d[k]*=1-bgStep(.5,.76,v)*.6-(q?0:.1);}h.putImageData(id,0,0);}
   g.save();g.globalAlpha=.66;g.drawImage(c,0,0,WIDTH,HEIGHT);g.restore();
   // 墨のしみと飛び散り
   for(const [x,y,r] of [[214,252,17],[404,262,29],[196,478,15],[430,486,20],[258,520,8],[366,316,8],[80,506,12],[544,508,10],[330,274,6],[232,96,9],[396,560,10]]){const blot=(q,a)=>{g.fillStyle='rgba(42,44,58,'+a+')';g.beginPath();for(let k=0;k<=40;k++){const t=k*TAU/40,e=q*(.86+n(x+Math.cos(t)*1.4,y+Math.sin(t)*1.4,3)*.5-.14+Math.sin(t*3+x)*.07);g.lineTo(x+Math.cos(t)*e*1.12,y+Math.sin(t)*e*.94);}g.fill();};bgSoft(g,3,()=>blot(r*1.25,.24));blot(r,.42);bgSoft(g,2.5,()=>blot(r*.7,.34));for(let k=0;k<12;k++){const a=rnd()*TAU,q=r*(1.15+rnd()*1.2),s=.6+rnd()**2*r*.17;g.fillStyle='rgba(42,44,58,.45)';g.beginPath();g.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,s*1.3,s,a,0,TAU);g.fill();}}
   g.save();g.globalCompositeOperation='lighter';bgMist(g,310,360,330,'#dff2ff',.17);g.restore();
   // 壁：群青の漆・青海波・金の縁
   const gold=(d,x,y,r)=>{const s=d.createRadialGradient(x-r*.4,y-r*.5,r*.1,x,y,r*1.1);s.addColorStop(0,'#fff0b8');s.addColorStop(.35,'#dcb258');s.addColorStop(.8,'#97702a');s.addColorStop(1,'#5a3e12');return s;};
   bgWallBand(g,W=>{const s=g.createLinearGradient(0,0,WIDTH,HEIGHT);s.addColorStop(0,'#1c3c9a');s.addColorStop(.5,'#2a56bc');s.addColorStop(1,'#152c78');g.fillStyle=s;g.fillRect(0,0,WIDTH,HEIGHT);g.lineWidth=.9;for(let j=0,y=0;y<HEIGHT+14;y+=7,j++)for(let x=(j%2)*13;x<WIDTH+14;x+=26){if(x>W+14&&x<WIDTH-W-14&&y>W+14&&y<HEIGHT-W-4)continue;for(const r of [12,8,4]){g.strokeStyle='rgba(140,180,250,'+(r===12?.34:.2)+')';g.beginPath();g.arc(x,y,r,Math.PI,TAU);g.stroke();}}
    bgSides(g,len=>{const q=g.createLinearGradient(0,0,0,W);q.addColorStop(0,'rgba(5,10,46,.62)');q.addColorStop(.5,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(5,10,46,.35)');g.fillStyle=q;g.fillRect(0,0,len,W);});
    for(const [o,w,cc] of [[W-4,8,'#4a3210'],[W-4,6,'#b48a3c'],[W-5.4,1.6,'#ffe9a8'],[W-1.6,1,'#6d4d1a'],[2.4,3.4,'#8a6628'],[2,1,'#f0d088']]){g.strokeStyle=cc;g.lineWidth=w;g.strokeRect(o,o,WIDTH-o*2,HEIGHT-o*2);}},{w:36,shade:'rgba(20,28,60,.6)',hi:'rgba(255,240,190,.6)'});
   // 真珠・青い丸紋・金の雲
   const pearl=(x,y,r,cc=['#ffffff','#e6dcc8','#a08e78'])=>{g.fillStyle='rgba(8,10,40,.5)';g.beginPath();g.arc(x+1.4,y+2.2,r*1.05,0,TAU);g.fill();const s=g.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r);s.addColorStop(0,cc[0]);s.addColorStop(.5,cc[1]);s.addColorStop(1,cc[2]);g.fillStyle=s;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
   const medal=(x,y,r)=>{g.fillStyle='rgba(8,10,40,.55)';g.beginPath();g.arc(x+2,y+3,r+3,0,TAU);g.fill();g.fillStyle=gold(g,x,y,r+3);g.beginPath();g.arc(x,y,r+3,0,TAU);g.fill();g.strokeStyle='#4a3210';g.lineWidth=1;g.stroke();const s=g.createRadialGradient(x-r*.3,y-r*.4,1,x,y,r);s.addColorStop(0,'#d8f0fc');s.addColorStop(.6,'#7ab4dc');s.addColorStop(1,'#34649e');g.fillStyle=s;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='rgba(24,60,120,.8)';g.lineWidth=1.1;for(let k=0;k<8;k++){const a=k*TAU/8;g.beginPath();g.ellipse(x+Math.cos(a)*r*.44,y+Math.sin(a)*r*.44,r*.36,r*.17,a,0,TAU);g.stroke();}g.beginPath();g.arc(x,y,r*.16,0,TAU);g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(x-r*.3,y-r*.5,r*.4,r*.2,-.5,0,TAU);g.fill();};
   const kumo=(x,y,s,a=0,f=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s*f,s);const L=[[-30,5,9],[-16,-2,12],[2,-7,15],[20,0,12],[34,7,7]];g.fillStyle='rgba(6,8,34,.55)';for(const [u,v,r] of L){g.beginPath();g.arc(u+2,v+4,r+1.6,0,TAU);g.fill();}for(const [u,v,r] of L){g.fillStyle='#4a3210';g.beginPath();g.arc(u,v,r+1.5,0,TAU);g.fill();}for(const [u,v,r] of L){g.fillStyle=gold(g,u,v,r);g.beginPath();g.arc(u,v,r,0,TAU);g.fill();}g.lineCap='round';for(const [o,cc,w] of [[0,'#5a3e12',2.2],[-.7,'#ffeeb0',.8]]){g.strokeStyle=cc;g.lineWidth=w;for(const [u,v,r] of L){g.beginPath();for(let k=0;k<=24;k++){const t=-2.4+k*.36,e=r*.82*(1-k/28);g.lineTo(u+o+Math.cos(t)*e,v+o+Math.sin(t)*e);}g.stroke();}}g.restore();};
   for(const y of [196,304,436,544])for(const x of [15,WIDTH-15])medal(x,y,11.5);for(const x of [178,442]){medal(x,15,11.5);medal(x,HEIGHT-15,11.5);}
   for(const y of [250,370,490])for(const [x,f] of [[17,1],[WIDTH-17,-1]]){kumo(x,y,.5,f*Math.PI/2);pearl(x,y-24,4.6);pearl(x,y+24,4.6);}
   for(const x of [118,226,394,502])for(const y of [15,HEIGHT-15])pearl(x,y,6.4);
   for(const [x,y,fx,fy] of [[0,0,1,1],[WIDTH,0,-1,1],[0,HEIGHT,1,-1],[WIDTH,HEIGHT,-1,-1]]){g.save();g.translate(x,y);g.scale(fx,fy);kumo(62,17,.95);kumo(17,66,.95,Math.PI/2,-1);kumo(28,27,1.12,-Math.PI/4+Math.PI);g.restore();pearl(x+fx*31,y+fy*30,8.5);pearl(x+fx*96,y+fy*17,5);pearl(x+fx*17,y+fy*104,5);}
   for(const y of [0,HEIGHT]){const f=y?-1:1;g.save();g.translate(310,y);g.scale(1,f);kumo(-36,18,.9);kumo(36,18,.9,0,-1);kumo(0,31,.62,Math.PI);g.restore();const oy=y+f*19;pearl(310,oy,15,['#fff6fa','#f0a0c0','#5c9c84']);g.fillStyle='rgba(120,220,150,.4)';g.beginPath();g.arc(310,oy,14,.15,Math.PI-.15);g.fill();g.strokeStyle='#e8c878';g.lineWidth=2.2;g.beginPath();g.arc(310,oy,16,0,TAU);g.stroke();g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(305,oy-6,4.6,2.8,-.5,0,TAU);g.fill();}
   bgVignette(g,'rgba(40,52,100,.3)',.5);bgGrain(g,rnd,8);
  }
 },
 // 畳屋敷（12/23。モンストのクシャーンティのステージが元ネタ）：長く使われずに傷んだ古い畳敷きの大広間。黒ずんだ紺の縁、破れた穴、床に散ったお札と鉄の鍵。
 //   壁は朽ちた黒い木組みで、奥と手前にろうそくが並び、左右に古い提灯がともる（顔は描かない。カイの指定）
 tatami:{
  base(g,rnd){
   const n=bgNoise(rnd),X=[20,165,310,455,600],seams=[[214,520],[96,404,690],[262,566],[150,452]],half=6.5;
   // 畳の目：い草の細い筋と、焼け・しみ・すり切れ
   bgPixels(g,(x,y)=>{let k=0;while(k<3&&x>=X[k+1])k++;const j=seams[k].filter(v=>y>v).length,id=k*5+j,tone=n(id*7.3+.5,id*3.1+.5,1),a=n(x*.009+id*4,y*.007,4),b=n(x*.045,y*.022,3),f=n(x*.7+id*9,y*.03,2),r=((y*.5|0)&1?1:-1)*5+Math.sin(x*1.55)*5,lane=Math.sin((x-X[k])/145*Math.PI);
    let q=.62+tone*.2+(a-.5)*.62+(b-.5)*.34+lane*.12;const c=[146*q+r+(f-.5)*20,128*q+r*.95+(f-.5)*19,82*q+r*.7+(f-.5)*12];return bgMix(c,[62,50,36],bgStep(.58,.8,b*.5+a*.5)*.62);});
   for(let i=0;i<900;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT,l=5+rnd()*22;g.strokeStyle=i%2?'rgba(226,206,146,.13)':'rgba(34,26,16,.2)';g.lineWidth=.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*3-1.5,y+l);g.stroke();}
   // 継ぎ目と紺の縁
   seams.forEach((v,k)=>{for(const y of v){bgSoft(g,2.5,()=>{g.fillStyle='rgba(16,10,6,.75)';g.fillRect(X[k],y-2.5,145,6);});g.fillStyle='#17100b';g.fillRect(X[k],y-.9,145,1.8);g.fillStyle='rgba(230,208,150,.26)';g.fillRect(X[k],y+1.1,145,.9);}});
   for(const x of X){bgSoft(g,3,()=>{g.fillStyle='rgba(12,8,6,.7)';g.fillRect(x-half-1.5,0,half*2+5,HEIGHT);});const s=g.createLinearGradient(x-half,0,x+half,0);s.addColorStop(0,'#222c40');s.addColorStop(.45,'#33405a');s.addColorStop(1,'#1a2233');g.fillStyle=s;g.fillRect(x-half,0,half*2,HEIGHT);g.fillStyle='#0c0f18';g.fillRect(x-.8,0,1.6,HEIGHT);
    for(let y=3;y<HEIGHT;y+=9){g.strokeStyle='rgba(140,152,182,.24)';g.lineWidth=.8;for(const o of [-3.6,3.6]){bgPoly(g,[[x+o,y-2.6],[x+o+2,y],[x+o,y+2.6],[x+o-2,y]]);g.stroke();}}for(let y=0;y<HEIGHT;y+=2){g.fillStyle='rgba(6,6,12,'+rnd()*.24+')';g.fillRect(x-half,y,half*2,1);}
    for(let i=0;i<9;i++){const y=60+rnd()*620,l=8+rnd()*30;g.fillStyle='rgba(150,128,82,.5)';bgPoly(g,[[x-half,y],[x-half+1+rnd()*4,y+l*.4],[x-half,y+l]]);g.fill();}}
   // 破れた穴：めくれたい草と、下の床板の暗がり
   const hole=(cx,cy,rx,ry,a)=>{g.save();g.translate(cx,cy);g.rotate(a);const p=[];for(let k=0;k<36;k++){const t=k*TAU/36,q=.72+rnd()*.42;p.push([Math.cos(t)*rx*q,Math.sin(t)*ry*q]);}bgSoft(g,6,()=>{g.fillStyle='rgba(18,12,8,.7)';bgPoly(g,p.map(([x,y])=>[x*1.16,y*1.3]));g.fill();});
    for(let k=0;k<190;k++){const t=rnd()*TAU,q=.86+rnd()*.3,x=Math.cos(t)*rx*q,y=Math.sin(t)*ry*q,l=4+rnd()*11,b=t+(rnd()-.5)*1.3;g.strokeStyle=['#c8b078','#96804e','#5c4a2c'][k%3];g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(b)*l*.6,y+Math.sin(b)*l*.6-1.5,x+Math.cos(b+.4)*l,y+Math.sin(b+.4)*l);g.stroke();}
    bgPoly(g,p);g.save();g.clip();g.fillStyle='#0b0806';g.fillRect(-rx*2,-ry*2,rx*4,ry*4);for(let k=-3;k<4;k++){const s=g.createLinearGradient(k*17,0,k*17+15,0);s.addColorStop(0,'#33261a');s.addColorStop(1,'#1c140d');g.fillStyle=s;g.fillRect(k*17,-ry*2,15,ry*4);}bgBlob(g,0,0,rx,'#050302',.62);bgSoft(g,4,()=>{g.translate(2,5);g.strokeStyle='rgba(0,0,0,.95)';g.lineWidth=11;bgPoly(g,p);g.stroke();});g.restore();
    for(let k=0;k<76;k++){const [x,y]=p[Math.floor(rnd()*36)],l=.18+rnd()*.4,o=rnd()*7-3.5;g.strokeStyle=['#d6be84','#8e7846','#bfa568'][k%3];g.lineWidth=.8;g.beginPath();g.moveTo(x+o,y);g.quadraticCurveTo(x*(1-l*.5)+o,y*(1-l*.5)-2,x*(1-l)+o*1.6,y*(1-l)+2);g.stroke();}g.restore();};
   hole(410,318,54,19,-.2);hole(122,604,34,17,.3);hole(510,640,22,11,-.5);hole(232,150,18,8,.15);
   // 引っかき傷
   for(const [x,y,a,m,l] of [[240,470,1.2,4,74],[506,206,2,4,60],[96,300,.9,3,52],[356,600,1.9,3,46]])for(let k=0;k<m;k++){g.save();g.translate(x+k*8,y+k*3);g.rotate(a+(k-1.5)*.03);for(const [c,w,o] of [['rgba(238,214,150,.3)',.9,1.4],['rgba(20,12,8,.8)',1.9,0]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(0,o);g.quadraticCurveTo(l*.5,o+3,l*(.8+rnd()*.3),o);g.stroke();}g.restore();}
   // お札：古びた和紙に墨の文字と朱の印
   const ofuda=(x,y,a,s,t)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);const p=[[-10,-22],[10,-22],[10,t>.5?14:22],[4,t>.5?18:22],[-1,t>.5?12:22],[-10,22]];bgPoly(g,p);const q=g.createLinearGradient(-10,-22,10,22);q.addColorStop(0,'#c2b083');q.addColorStop(1,'#8a7850');g.fillStyle=q;g.fill();g.strokeStyle='rgba(60,42,22,.6)';g.lineWidth=.8;g.stroke();g.save();bgPoly(g,p);g.clip();g.strokeStyle='rgba(28,20,18,.82)';g.lineCap='round';g.lineWidth=1.7;g.beginPath();g.moveTo(-5,-17);g.lineTo(5,-17.6);g.moveTo(0,-19);g.lineTo(0,-7);g.moveTo(-4.6,-12);g.lineTo(4.6,-12.6);g.moveTo(-5,-6);g.quadraticCurveTo(-1,-5,-5.4,1);g.moveTo(1,-7);g.quadraticCurveTo(5.4,-3,5.4,1);g.moveTo(0,-2);g.bezierCurveTo(6,3,-7,5,0,9);g.bezierCurveTo(5,12,-4,14,0,19);g.stroke();g.strokeStyle='rgba(150,40,28,.8)';g.lineWidth=1.1;g.strokeRect(-4.4,3,8.8,8.4);g.fillStyle='rgba(60,40,20,.3)';g.beginPath();g.arc(7,17,9,0,TAU);g.fill();g.restore();g.restore();};
   const papers=[[92,132,.35,.94],[120,160,-.7,.9],[70,214,1.15,.9],[250,232,-.3,1],[268,262,.85,.86],[86,404,.22,1],[64,430,-.95,.84],[214,372,1.35,.9],[374,424,.5,1],[404,446,-.4,.84],[532,300,-.25,.96],[552,332,.8,.9],[376,122,1.05,.86],[496,118,-.5,.92],[232,578,-.85,.94],[404,552,.2,.9],[428,682,1.2,.84],[196,672,.4,.94],[536,474,.6,.98],[288,646,-.18,.8]];
   bgSoftLayer(g,2.4,h=>{h.fillStyle='rgba(10,6,4,.7)';for(const [x,y,a,s] of papers){h.save();h.translate(x,y);h.rotate(a);h.scale(s,s);h.fillRect(-9,-20,21,45);h.restore();}});
   for(const [x,y,a,s] of papers)ofuda(x,y,a,s,rnd());
   // 鉄の輪と鎖と鍵
   const key=(g,x,y,a,s,shade)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);const draw=(ink,o,w)=>{g.save();g.translate(o,o*1.4);g.strokeStyle=ink;g.lineWidth=w;g.beginPath();g.arc(0,-52,11,0,TAU);g.stroke();for(let k=0;k<4;k++){g.beginPath();g.ellipse(Math.sin(k)*2,-36+k*9,k%2?1.8:3.6,5.6,0,0,TAU);g.stroke();}g.beginPath();g.arc(0,8,7,0,TAU);g.stroke();g.beginPath();g.moveTo(0,15);g.lineTo(0,47);g.moveTo(0,36);g.lineTo(8,36);g.moveTo(0,44);g.lineTo(9.5,44);g.stroke();g.restore();};if(shade)draw('rgba(8,5,3,.8)',3,5);else{draw('#15120f',0,4.6);draw('#4c443c',0,2.6);draw('rgba(214,190,150,.5)',-.6,.7);}g.restore();};
   const keys=[[182,300,.35,.9],[472,392,-.45,1],[300,500,2.4,.9],[80,516,-.3,.82],[446,196,.9,.82],[562,574,.25,.86]];bgSoftLayer(g,2.6,h=>{for(const k of keys)key(h,...k,true);});for(const k of keys)key(g,...k);
   // 藁くずとほこり
   for(let i=0;i<230;i++){const x=40+rnd()*540,y=40+rnd()*660,a=rnd()*TAU,l=3+rnd()*9;g.strokeStyle=i%3?'rgba(206,182,120,.5)':'rgba(30,20,12,.55)';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
   // 灯りの届かない左右と、ろうそくの暖かい光
   for(const f of [0,1]){const s=g.createLinearGradient(f?WIDTH:0,0,f?WIDTH-210:210,0);s.addColorStop(0,'rgba(5,3,4,.93)');s.addColorStop(.3,'rgba(6,4,5,.66)');s.addColorStop(1,'rgba(8,5,5,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,HEIGHT);}
   for(const [y0,y1] of [[0,170],[HEIGHT,HEIGHT-120]]){const s=g.createLinearGradient(0,y0,0,y1);s.addColorStop(0,'rgba(6,4,4,.8)');s.addColorStop(1,'rgba(8,5,4,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,HEIGHT);}
   g.save();g.globalCompositeOperation='lighter';for(const [x,y,r,a] of [[310,60,270,.34],[200,HEIGHT-10,200,.24],[430,HEIGHT-10,200,.24],[310,330,300,.1]])bgMist(g,x,y,r,'#e09a48',a);g.restore();
   // 壁：朽ちた黒い板と梁、藁
   const T=46;bgWallBand(g,W=>{g.fillStyle='#120c08';g.fillRect(0,0,WIDTH,HEIGHT);bgSides(g,(len,side)=>{for(let x=-6;x<len;){const w=12+rnd()*20,b=rnd()*16,s=g.createLinearGradient(x,0,x+w,0);s.addColorStop(0,bgRgb(54+b,38+b*.8,25+b*.6));s.addColorStop(.7,bgRgb(34+b,24+b*.8,16+b*.6));s.addColorStop(1,'#0c0805');g.fillStyle=s;const e=W-2-rnd()*7;bgPoly(g,[[x,0],[x+w-1,0],[x+w-1,e-rnd()*4],[x+w*.6,e+2],[x+w*.35,e-4],[x,e]]);g.fill();g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=.8;g.beginPath();for(let k=0;k<3;k++){const o=x+2+rnd()*(w-4);g.moveTo(o,0);g.quadraticCurveTo(o+rnd()*3-1.5,W*.5,o,e-3);}g.stroke();x+=w;}
     for(const y of [6,27]){const s=g.createLinearGradient(0,y,0,y+10);s.addColorStop(0,'#7a5a38');s.addColorStop(.3,'#4a3420');s.addColorStop(1,'#1a110a');g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,y+8,len,6);g.fillStyle=s;g.fillRect(0,y,len,10);for(let x=20;x<len;x+=46+rnd()*20){g.fillStyle='#0c0805';g.beginPath();g.arc(x,y+5,2.2,0,TAU);g.fill();g.fillStyle='rgba(230,190,130,.4)';g.beginPath();g.arc(x-.6,y+4.3,.8,0,TAU);g.fill();}}
     for(let k=0;k<len/46;k++){const x=rnd()*len,a=(rnd()-.5)*1.5;g.save();g.translate(x,20);g.rotate(a);const s=g.createLinearGradient(0,-5,0,6);s.addColorStop(0,'#6a4c30');s.addColorStop(1,'#20150c');g.fillStyle='rgba(0,0,0,.6)';g.fillRect(-20,0,44,9);g.fillStyle=s;bgPoly(g,[[-24,-5],[18,-5],[25,-1],[19,1],[23,5],[-22,6],[-18,1]]);g.fill();g.restore();}});},{w:T,wave:5,shade:'rgba(0,0,0,.9)',hi:''});
   bgSides(g,len=>{for(let k=0;k<len*1.1;k++){const x=rnd()*len,y=T-5+rnd()*5,a=Math.PI/2+(rnd()-.5)*1.7,l=3+rnd()*9;g.strokeStyle=k%3?'rgba(120,94,52,.55)':'rgba(16,10,6,.9)';g.lineWidth=.9;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}});
   // 左右の壁：針金の輪と古い提灯
   for(const [x,y,r] of [[24,236,19],[WIDTH-22,300,20],[23,506,20],[WIDTH-24,570,18]]){for(const [c,w,o] of [['rgba(0,0,0,.7)',4,2],['#4a3c2c',2.4,0],['rgba(210,170,110,.5)',.7,-.6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x+o,y+o,r,0,TAU);g.stroke();g.beginPath();g.arc(x+o,y+o,r*.3,0,TAU);for(let k=0;k<8;k++){const a=k*TAU/8+.2;g.moveTo(x+o+Math.cos(a)*r*.3,y+o+Math.sin(a)*r*.3);g.lineTo(x+o+Math.cos(a)*r*1.1,y+o+Math.sin(a)*r*1.1);}g.stroke();}}
   const lantern=(x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);bgSoft(g,5,()=>{g.fillStyle='rgba(0,0,0,.8)';g.beginPath();g.ellipse(3,5,18,23,0,0,TAU);g.fill();});const q=g.createRadialGradient(-2,2,2,0,0,24);q.addColorStop(0,'#c09a62');q.addColorStop(.55,'#7e5c36');q.addColorStop(1,'#2e1e12');g.fillStyle=q;g.beginPath();g.ellipse(0,0,16,20,0,0,TAU);g.fill();g.strokeStyle='rgba(18,9,5,.6)';g.lineWidth=1;for(const y of [-14,-9,-4,1,6,11,15]){const w=16*Math.sqrt(1-(y/20)**2);g.beginPath();g.ellipse(0,y,w,2.2,0,0,Math.PI);g.stroke();}for(const y of [-20,18]){g.fillStyle='#17100b';g.beginPath();g.roundRect(-8,y-2,16,5,1.5);g.fill();g.fillStyle='rgba(200,150,90,.35)';g.fillRect(-7,y-1.4,14,.9);}
     g.save();g.globalCompositeOperation='lighter';g.scale(.8,1);bgMist(g,0,1,19,'#ffb860',.55);bgMist(g,0,3,9,'#ffe6b0',.5);g.restore();g.strokeStyle='rgba(60,32,14,.4)';g.lineWidth=.8;for(const y of [-11.5,-6.5,-1.5,3.5,8.5]){const w=16*Math.sqrt(1-(y/20)**2);g.beginPath();g.ellipse(0,y,w,2.2,0,0,Math.PI);g.stroke();}g.restore();g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,36*s,'#ff9a3a',.34);g.restore();};
   for(const [x,y,s,a] of [[24,168,.86,.12],[25,330,1,-.1],[23,424,.84,.14],[25,594,.96,-.12],[WIDTH-24,146,.9,-.1],[WIDTH-25,226,.8,.14],[WIDTH-24,390,1,.08],[WIDTH-24,486,.84,-.14],[WIDTH-25,646,.9,.1]])lantern(x,y,s,a);
   // 奥と手前に並ぶろうそく
   const candle=(x,y,s)=>{g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.ellipse(x+2,y+2,8*s,3*s,0,0,TAU);g.fill();g.fillStyle='#5e4630';g.beginPath();g.ellipse(x,y,7.6*s,2.8*s,0,0,TAU);g.fill();const q=g.createLinearGradient(x-4*s,0,x+4*s,0);q.addColorStop(0,'#fff0c8');q.addColorStop(.5,'#e4c890');q.addColorStop(1,'#94744a');g.fillStyle=q;g.beginPath();g.roundRect(x-3.8*s,y-17*s,7.6*s,17*s,1.6);g.fill();g.beginPath();g.ellipse(x+3*s,y-9*s,1.5*s,5*s,0,0,TAU);g.fill();g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y-24*s,46*s,'#ff9a3c',.42);bgMist(g,x,y-23*s,13*s,'#ffd890',.8);g.restore();g.fillStyle='#fff6d4';g.beginPath();g.moveTo(x,y-32*s);g.bezierCurveTo(x+4.6*s,y-23*s,x+2.6*s,y-18*s,x,y-18*s);g.bezierCurveTo(x-2.6*s,y-18*s,x-4.6*s,y-23*s,x,y-32*s);g.fill();};
   {const s=g.createLinearGradient(0,38,0,54);s.addColorStop(0,'#7a5836');s.addColorStop(.35,'#432e1c');s.addColorStop(1,'#140d08');bgSoft(g,5,()=>{g.fillStyle='rgba(0,0,0,.8)';g.fillRect(182,48,258,13);});g.fillStyle=s;bgPoly(g,[[180,40],[440,38],[446,50],[300,53],[176,52]]);g.fill();}
   for(let k=0;k<7;k++)candle(214+k*32,k%2?41:44,k===3?1.12:.92);for(const x of [84,122,160,212,404,456,498,536])candle(x,HEIGHT-10-(x%3)*2,.86);
   // 手前の中央：古い車輪
   {const x=310,y=HEIGHT+6;for(const [c,w,o] of [['rgba(0,0,0,.75)',9,3],['#33251a',7,0],['#6a4c30',3.2,-.6],['rgba(236,186,116,.5)',.8,-3]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x+o,y+o,44,Math.PI,TAU);g.stroke();g.lineWidth=w*.6;g.beginPath();for(let k=1;k<8;k++){const a=Math.PI+k*Math.PI/8;g.moveTo(x+o+Math.cos(a)*12,y+o+Math.sin(a)*12);g.lineTo(x+o+Math.cos(a)*44,y+o+Math.sin(a)*44);}g.stroke();g.beginPath();g.arc(x+o,y+o,12,Math.PI,TAU);g.stroke();}}
   {const q=bgRandom(1251);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<60;i++)bgMote(g,60+q()*500,50+q()*640,.4+q()*.8,'#ffcf8a',.16+q()*.36);g.restore();}
   bgGrain(g,rnd,10);bgVignette(g,'rgba(4,2,3,.6)',.46);
  }
 },
 // 墓地（12/23。モンストのペディオのステージが元ネタ）：紫の夜空と大きな満月の下に広がる、灰緑のぬかるんだ墓地。傾いた墓石と十字架、枯れ木、鉄の柵。
 //   左右と手前には、忘れられたぬいぐるみや骨の幽霊が半透明に積み重なり、紫のもやが漂う
 graveyard:{
  base(g,rnd){
   const n=bgNoise(rnd),H=92;
   // 地面：岩とぬかるみの起伏に、左上からの月明かり
   bgPixels(g,(x,y)=>{const w=n(x*.01,y*.01,2)*.9,h=(u,v)=>n(u*.034+w,v*.044+w,5),e=h(x,y),l=Math.max(-.5,Math.min(.55,(e-h(x-1.8,y-2.4))*5.2)),m=n(x*.006+5,y*.006,3),q=bgStep(.38,.6,e);let c=bgMix([48,54,50],[96,104,90],q*.75+m*.3);c=bgMix(c,[84,72,100],bgStep(.45,.75,m)*.5+bgStep(420,740,y)*.22);const wet=bgStep(.41,.33,e);c=bgMix(c,[52,48,74],wet*.65);const k=1+l*(1-wet*.5);return [c[0]*k,c[1]*k,c[2]*k];},H-26);
   const ground=document.createElement('canvas');ground.width=WIDTH*2;ground.height=HEIGHT*2;{const q=ground.getContext('2d');q.drawImage(g.canvas,0,0);q.globalCompositeOperation='destination-in';const s=q.createLinearGradient(0,(H+4)*2,0,(H+30)*2);s.addColorStop(0,'rgba(0,0,0,0)');s.addColorStop(1,'#000');q.fillStyle=s;q.fillRect(0,0,WIDTH*2,HEIGHT*2);}
   bgCells(g,rnd,26,3.4,(d,q,x,y)=>{const v=n(x*.02,y*.02,3),a=bgStep(.5,.66,v)*bgStep(H+24,H+90,y);if(!a)return [0,0,0,0];return d<2.4?[18,20,24,.6*a]:d<4.4?[176,184,170,.16*a]:[q>.5?120:40,q>.5?128:44,q>.5?116:48,.1*a];});
   // 夜空と雲と満月
   bgPixels(g,(x,y)=>{const c=bgRamp([[0,[62,40,104]],[.55,[122,76,150]],[1,[196,128,176]]],y/H),v=n(x*.012,y*.032+3,5),d=bgStep(.44,.62,v),l=bgStep(-.05,.08,v-n((x-6)*.012,(y-7)*.032+3,4)),r=1-bgStep(30,230,Math.hypot(x-310,y-40)),cl=bgMix(bgMix([92,58,128],[232,164,204],l),[255,226,240],r*.45*l);return [...bgMix(bgMix(c,[206,168,220],r*.6),cl,d*.86),1-bgStep(H-8,H+4,y)];},0,H+6);
   g.save();g.beginPath();g.rect(0,0,WIDTH,H+2);g.clip();bgStars(g,bgRandom(77),40,{maxR:1,alpha:[.3,.8]});g.save();g.globalCompositeOperation='lighter';bgMist(g,310,34,180,'#c8a0f0',.55);g.restore();const mo=g.createRadialGradient(298,20,6,310,34,46);mo.addColorStop(0,'#fffaf4');mo.addColorStop(.7,'#f0dff2');mo.addColorStop(1,'#cdb2e2');g.fillStyle=mo;g.beginPath();g.arc(310,34,45,0,TAU);g.fill();for(const [x,y,r] of [[296,24,9],[326,44,12],[322,16,5],[294,50,6],[338,26,4],[308,60,5]])bgMist(g,x,y,r,'#a88cc4',.28);
    bgSoft(g,2,()=>{for(let k=0;k<16;k++){g.fillStyle=k%2?'rgba(236,180,214,.5)':'rgba(130,86,164,.55)';g.beginPath();g.ellipse(246+k*9+rnd()*8,72+rnd()*8,16+rnd()*12,3.5+rnd()*3,0,0,TAU);g.fill();}});g.restore();
   // 地平線：岩・墓標・枯れ木・鉄柵の影
   const tree=(x,y,l,a,w,d=0)=>{const x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.25)*l*.5,y+Math.sin(a+.25)*l*.5,x1,y1);g.stroke();if(d<5)for(const f of d<1?[-.5,.1,.6]:[-.55,.48])tree(x1,y1,l*(.62+rnd()*.16),a+f+(rnd()-.5)*.4,w*.62,d+1);};
   for(const [c,o,s] of [['#5e4482',0,.7],['#33284e',7,1]]){g.fillStyle=c;g.beginPath();g.moveTo(0,H+16);for(let x=0;x<=WIDTH;x+=5)g.lineTo(x,H-6+o-n(x*.03+o,2+o,3)*24*s+Math.abs(x-310)*-.012);g.lineTo(WIDTH,H+16);g.fill();
    for(let k=0;k<26;k++){const x=8+k*24+rnd()*12,y=H+o-4,h=(9+rnd()*13)*s,w=(5+rnd()*4)*s,a=(rnd()-.5)*.3;if(o&&Math.abs(x-310)<52)continue;g.save();g.translate(x,y);g.rotate(a);if(k%3===0){g.fillRect(-1.5*s,-h*1.3,3*s,h*1.5);g.fillRect(-5*s,-h,10*s,2.8*s);}else{g.beginPath();g.moveTo(-w,4);g.lineTo(-w,-h*.6);g.arc(0,-h*.6,w,Math.PI,0);g.lineTo(w,4);g.fill();}g.restore();}}
   g.lineCap='round';g.strokeStyle='#2a2142';tree(74,H+12,30,-Math.PI/2+.1,6.5);tree(548,H+12,32,-Math.PI/2-.16,7);tree(166,H+8,16,-1.8,3);g.lineCap='butt';g.drawImage(ground,0,0,WIDTH,HEIGHT); // 地面を地平線の影へなじませて重ねる
   {const s=g.createLinearGradient(0,H-24,0,H+80);s.addColorStop(0,'rgba(182,140,204,0)');s.addColorStop(.3,'rgba(172,134,196,.5)');s.addColorStop(.55,'rgba(128,104,150,.3)');s.addColorStop(1,'rgba(100,90,120,0)');g.fillStyle=s;g.fillRect(0,H-24,WIDTH,104);}
   // 小石と枯れ草
   for(let i=0;i<230;i++){const y=H+18+rnd()**.8*620;stoneChunk(g,rnd,30+rnd()*560,y,1.3+rnd()**3*8*(y/500),['#62685e','#4c5250','#6c6476'][i%3]);}
   for(let i=0;i<120;i++){const x=30+rnd()*560,y=H+34+rnd()*590,s=.5+y/HEIGHT*.8;for(let k=0;k<6;k++){const a=-Math.PI/2+(rnd()-.5)*1.5,l=(5+rnd()*9)*s;g.strokeStyle=['#6e7a5a','#3a4436','#8a8a74'][k%3];g.lineWidth=.9;g.beginPath();g.moveTo(x+k*1.3,y);g.quadraticCurveTo(x+k*1.3+Math.cos(a)*l*.4,y-l*.6,x+k*1.3+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}}
   // 墓石：欠けと苔、手前の盛り土
   const grave=(x,y,s,a,kind,al=1)=>{g.save();g.globalAlpha=al;g.translate(x,y);g.scale(s,s);bgSoft(g,6,()=>{g.fillStyle='rgba(8,8,18,.75)';bgPoly(g,[[-20,2],[22,2],[50,26],[14,30]]);g.fill();});
    const m=g.createRadialGradient(-6,14,2,0,20,38);m.addColorStop(0,'#6c6860');m.addColorStop(1,'#33353a');g.fillStyle=m;g.beginPath();g.ellipse(0,18,29,14,0,0,TAU);g.fill();for(let k=0;k<26;k++){const t=rnd()*TAU,q=rnd();stoneChunk(g,rnd,Math.cos(t)*27*q,18+Math.sin(t)*12*q,1+rnd()*2.6,k%2?'#777268':'#4a4a4c');}
    g.save();g.rotate(a);const face=()=>{g.beginPath();if(kind===1){for(const [u,v] of [[-5,6],[-5,-24],[-19,-24],[-19,-35],[-5,-35],[-5,-52],[6,-52],[6,-35],[19,-35],[19,-24],[6,-24],[6,6]])g.lineTo(u,v);}else if(kind===2){g.moveTo(-17,6);g.lineTo(-17,-40);g.lineTo(-6,-46);g.lineTo(2,-40);g.lineTo(8,-47);g.lineTo(17,-38);g.lineTo(17,6);}else{g.moveTo(-18,6);g.lineTo(-18,-28);g.bezierCurveTo(-18,-56,18,-56,18,-28);g.lineTo(18,6);}g.closePath();};
    g.save();g.translate(5,1.5);face();g.fillStyle='#24242e';g.fill();g.restore();face();const s2=g.createLinearGradient(-18,-50,18,6);s2.addColorStop(0,'#b0acbc');s2.addColorStop(.45,'#7c7a86');s2.addColorStop(1,'#4a4a54');g.fillStyle=s2;g.fill();g.save();g.clip();for(let k=0;k<16;k++)bgMist(g,-18+rnd()*36,-50+rnd()*56,4+rnd()*9,k%3?'#33343e':'#d0cadc',.3);for(let k=0;k<9;k++)bgMist(g,-18+rnd()*36,-4+rnd()*10,5+rnd()*6,'#5c7048',.7);
    if(kind!==1){g.strokeStyle='rgba(34,32,44,.75)';g.lineWidth=1.5;g.beginPath();g.moveTo(-9,-33);g.lineTo(9,-33);g.moveTo(-10,-26);g.lineTo(10,-26);g.moveTo(-7,-19);g.lineTo(6,-19);g.stroke();g.strokeStyle='rgba(226,220,236,.4)';g.lineWidth=.6;g.beginPath();g.moveTo(-9,-31.8);g.lineTo(9,-31.8);g.moveTo(-10,-24.8);g.lineTo(10,-24.8);g.stroke();}
    g.strokeStyle='rgba(18,16,28,.85)';g.lineWidth=1.1;g.beginPath();g.moveTo(kind===1?5:16,-40);g.lineTo(6,-30);g.lineTo(9,-18);g.lineTo(-1,-8);g.stroke();g.restore();face();g.strokeStyle='rgba(20,18,30,.85)';g.lineWidth=1.3;g.stroke();g.strokeStyle='rgba(240,232,250,.55)';g.lineWidth=1;g.beginPath();if(kind){g.moveTo(kind===1?-4:-16,-36);g.lineTo(kind===1?-4:-16,2);}else{g.moveTo(-16.6,0);g.lineTo(-16.6,-28);g.bezierCurveTo(-16.6,-44,-8,-49,0,-49);}g.stroke();g.restore();g.restore();};
   for(const [x,y,s,a,k,al] of [[118,164,.66,-.12,0],[204,150,.56,.08,1],[418,152,.58,-.08,2],[506,168,.7,.13,1],[92,268,.86,.09,1],[534,284,.9,-.1,0],[200,300,.74,-.05,2,.85],[424,322,.76,.1,0,.85],[80,420,.98,-.14,2],[546,434,1.02,.09,1],[300,446,.84,-.1,1,.8],[92,588,1.1,.07,0],[212,604,.96,.16,0,.85],[430,590,.98,-.12,2,.85],[536,604,1.12,.05,0]])grave(x,y,s,a,k,al||1);
   // 忘れられたものの幽霊：ぬいぐるみのくま・うさぎ・ペンギン・頭蓋骨
   const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);
   const el=(x,y,a,b,t=0)=>{h.beginPath();h.ellipse(x,y,a,b,t,0,TAU);h.fill();h.stroke();},X=(x,y,r)=>{h.beginPath();h.moveTo(x-r,y-r);h.lineTo(x+r,y+r);h.moveTo(x+r,y-r);h.lineTo(x-r,y+r);h.stroke();};
   const ghost=(x,y,s,a,k)=>{h.save();h.translate(x,y);h.rotate(a);h.scale(s,s);h.lineWidth=1.4;h.strokeStyle='#3c2c5e';const base=['#a894c8','#c0a8cc','#8c9cc8','#d6cede'][k],q=h.createRadialGradient(-5,-10,2,0,2,30);q.addColorStop(0,'#efe6fa');q.addColorStop(.45,base);q.addColorStop(1,'#5e4a88');h.fillStyle=q;
    if(k===0){el(-13,17,6,8,.5);el(13,17,6,8,-.5);el(0,11,13,13);el(-15,5,5,9,.7);el(15,5,5,9,-.7);el(-10,-20,5.4,5.4);el(10,-20,5.4,5.4);el(0,-10,14,12.5);h.fillStyle='#d8ccea';el(0,-6,6,4.6);h.fillStyle='#2c2048';h.beginPath();h.ellipse(0,-8,2.2,1.6,0,0,TAU);h.fill();X(-6,-12,2);h.beginPath();h.arc(6,-12,1.9,0,TAU);h.fill();h.beginPath();h.moveTo(-7,4);h.lineTo(-3,16);h.moveTo(-8,8);h.lineTo(-3,7);h.moveTo(-7,12);h.lineTo(-2,11);h.stroke();}
    else if(k===1){el(-6,-28,4,12,-.12);el(9,-25,4,12,.55);el(0,11,12,13);el(-9,22,7,4.4);el(9,22,7,4.4);el(0,-10,12.5,11.5);h.fillStyle='#2c2048';X(-5,-11,2);X(5,-11,2);h.beginPath();h.moveTo(-3,-5);h.lineTo(0,-3);h.lineTo(3,-5);h.stroke();}
    else if(k===2){el(0,2,14,21);h.fillStyle='#ece6f8';el(1,6,9.5,14);el(1,-10,9,7);h.fillStyle='#e0b070';h.beginPath();h.moveTo(-2,-9);h.lineTo(9,-6);h.lineTo(-1,-4);h.closePath();h.fill();h.stroke();h.fillStyle='#2c2048';h.beginPath();h.arc(-3,-12,1.7,0,TAU);h.arc(6,-12,1.7,0,TAU);h.fill();h.fillStyle=q;el(-14,5,3.4,10,.3);el(14,5,3.4,10,-.3);h.fillStyle='#e8c860';bgPoly(h,[[-8,-18],[-9,-27],[-4,-22],[0,-29],[4,-22],[9,-27],[8,-18]]);h.fill();h.stroke();}
    else{el(0,-4,14,13);h.beginPath();h.roundRect(-8,5,16,9,3);h.fill();h.stroke();h.fillStyle='#2c2048';h.beginPath();h.ellipse(-5.4,-3,3.6,4.4,0,0,TAU);h.ellipse(5.4,-3,3.6,4.4,0,0,TAU);h.fill();bgPoly(h,[[0,2],[-1.8,5.4],[1.8,5.4]]);h.fill();h.beginPath();for(let i=-2;i<3;i++){h.moveTo(i*2.8,8);h.lineTo(i*2.8,13);}h.stroke();}h.restore();};
   const bone=(x,y,a,l)=>{h.save();h.translate(x,y);h.rotate(a);h.strokeStyle='#3c2c5e';h.lineWidth=1.2;h.fillStyle='#d0c4e2';h.beginPath();h.roundRect(-l,-2.4,l*2,4.8,2);for(const f of [-1,1])for(const o of [-1,1]){h.moveTo(f*l+4,o*2.8);h.arc(f*l,o*2.8,3.6,0,TAU);}h.fill();h.stroke();h.restore();};
   for(const f of [0,1])for(let y=116,k=f*2;y<HEIGHT;y+=27,k++){const x=f?WIDTH-15:15,o=k%2?9:-3;if(k%3===1)bone(x+(f?-1:1)*(o+11),y+12,rnd()*TAU,8);ghost(x+(f?-o:o),y,.78+rnd()*.22,(rnd()-.5)*.7,[0,2,1,3,0,1,2][k%7]);}
   for(let x=52,k=0;x<WIDTH-44;x+=34,k++){if(k%3===2)bone(x+15,HEIGHT-9,rnd()*TAU,8);ghost(x,HEIGHT-14-(k%2)*7,.76+rnd()*.24,(rnd()-.5)*.6,[1,0,2,3,0,2,1][k%7]);}
   g.save();g.filter='blur(9px)';g.globalAlpha=.85;g.drawImage(c,0,0,WIDTH,HEIGHT);g.restore();g.save();g.globalAlpha=.72;g.drawImage(c,0,0,WIDTH,HEIGHT);g.restore();
   for(const f of [0,1]){const s=g.createLinearGradient(f?WIDTH:0,0,f?WIDTH-60:60,0);s.addColorStop(0,'rgba(38,22,66,.6)');s.addColorStop(1,'rgba(38,22,66,0)');g.fillStyle=s;g.fillRect(0,H,WIDTH,HEIGHT);}
   // 紫のもやと鬼火、月の光
   for(let i=0;i<34;i++){const e=i%3,x=e?(e===1?rnd()*110:WIDTH-rnd()*110):rnd()*WIDTH,y=e?120+rnd()*600:HEIGHT-rnd()*90;g.save();g.translate(x,y);g.scale(1.9,.62);bgMist(g,0,0,40+rnd()*46,i%2?'#9a70c8':'#6a5a9a',.24);g.restore();}
   g.save();g.globalCompositeOperation='lighter';bgSoft(g,22,()=>{const s=g.createLinearGradient(0,60,0,560);s.addColorStop(0,'rgba(196,176,236,.34)');s.addColorStop(1,'rgba(160,150,210,0)');g.fillStyle=s;bgPoly(g,[[268,70],[352,70],[500,600],[120,600]]);g.fill();});
   for(const [x,y,s] of [[150,226,1],[470,234,.9],[256,384,.8],[368,520,1],[154,500,.9],[482,524,.8]]){bgMist(g,x,y,40*s,'#8a5cf0',.34);bgMist(g,x,y+2,13*s,'#d8b8ff',.7);g.fillStyle='rgba(244,232,255,.85)';g.beginPath();g.moveTo(x+3*s,y-17*s);g.bezierCurveTo(x+1*s,y-8*s,x+7*s,y-4*s,x+4.6*s,y+3*s);g.arc(x,y+3*s,4.6*s,0,Math.PI);g.bezierCurveTo(x-5*s,y-4*s,x+1*s,y-8*s,x+3*s,y-17*s);g.fill();}g.restore();
   bgGrain(g,rnd,9);bgVignette(g,'rgba(18,8,40,.5)',.48);
  }
 },
 // 紅の電脳（12/23。モンストのテラのステージが元ネタ）：深紅の鋼板の床に、赤い格子・回路・壊れて四角く崩れたデータの粒、星座のようにつながる光の輪。
 //   中央をだいだい色の通信の帯が貫く。壁は赤黒い機械で、「8」の形に並ぶ赤い灯・歯車・ケーブル、奥と手前に桃色と黄色の四角いパネル
 crimson:{
  base(g,rnd){
   const n=bgNoise(rnd);
   bgPixels(g,(x,y)=>{const a=n(x*.01,y*.01,4),b=n(x*.4,y*.05,2),d=n(x*.06,y*.06,3),k=.62+(a-.5)*.9+(b-.5)*.22+(d-.5)*.35;return [92*k+6,24*k+3,30*k+5];});
   // 鋼板の継ぎ目・鋲・すり傷
   const PX=[0,96,214,406,524,620],PY=[0,112,236,360,484,608,740];for(let i=0;i<5;i++)for(let j=0;j<6;j++){const x=PX[i],y=PY[j],w=PX[i+1]-x,h=PY[j+1]-y,s=g.createLinearGradient(x,y,x+w,y+h);s.addColorStop(0,'rgba(255,120,110,'+(.04+rnd()*.07)+')');s.addColorStop(1,'rgba(10,0,4,'+(.1+rnd()*.2)+')');g.fillStyle=s;g.fillRect(x,y,w,h);g.strokeStyle='rgba(8,1,4,.85)';g.lineWidth=2.4;g.strokeRect(x,y,w,h);g.strokeStyle='rgba(255,130,120,.2)';g.lineWidth=1;g.beginPath();g.moveTo(x+2,y+h-2);g.lineTo(x+2,y+2);g.lineTo(x+w-2,y+2);g.stroke();
    for(const [u,v] of [[9,9],[w-9,9],[9,h-9],[w-9,h-9],[9,h/2],[w-9,h/2]]){g.fillStyle='#17060a';g.beginPath();g.arc(x+u,y+v,3,0,TAU);g.fill();g.fillStyle='rgba(230,110,100,.5)';g.beginPath();g.arc(x+u-.8,y+v-.8,1.1,0,TAU);g.fill();}}
   for(let i=0;i<150;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT,a=-.5+rnd()*.3,l=5+rnd()*34;g.strokeStyle=i%2?'rgba(255,170,160,.1)':'rgba(6,0,3,.34)';g.lineWidth=.6+rnd()*.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}
   // 細かい格子：むらのある所だけ光る
   bgPixels(g,(x,y)=>{const v=bgStep(.48,.72,n(x*.008+7,y*.008,3));if(!v)return [0,0,0,0];const t=(x%8===0||y%8===0)?.3:(x%8===4&&y%8===4)?.42:0;return [255,70,64,t*v];});
   // 中央の通信の帯
   {const s=g.createLinearGradient(236,0,384,0);for(const [t,a] of [[0,0],[.16,.24],[.5,.36],[.84,.24],[1,0]])s.addColorStop(t,'rgba(236,104,30,'+a+')');g.save();g.globalCompositeOperation='lighter';g.fillStyle=s;g.fillRect(236,0,148,HEIGHT);bgSoftLayer(g,1.2,g=>{for(let i=0;i<46;i++){const x=252+rnd()*116,y=rnd()*HEIGHT,l=20+rnd()*110;g.fillStyle='rgba(255,'+(150+rnd()*80|0)+',90,'+(.06+rnd()*.17)+')';g.fillRect(x,y,.8+rnd()*2,l);}});for(const x of [254,366]){bgSoft(g,5,()=>{g.fillStyle='rgba(255,150,60,.34)';g.fillRect(x-3,0,6,HEIGHT);});g.fillStyle='rgba(255,212,150,.4)';g.fillRect(x-.7,0,1.4,HEIGHT);}
    for(let y=4;y<HEIGHT;y+=9)for(let x=262;x<362;x+=9){const v=n(x*.05,y*.02,2);if(v>.5){g.fillStyle='rgba(255,190,110,'+(v-.5)*1.5+')';g.fillRect(x,y,1.6,1.6);}}g.restore();}
   // 回路：直角と斜めに折れる線と端子
   const glow=(col,blur,fn)=>{g.save();g.globalCompositeOperation='lighter';bgSoftLayer(g,blur,h=>{h.strokeStyle=h.fillStyle=col;fn(h);});g.strokeStyle=g.fillStyle=col;fn(g);g.restore();};
   const trace=(x,y,d,segs)=>{const p=[[x,y]];for(const l of segs){x+=[1,1,0,-1,-1,-1,0,1][d]*l;y+=[0,1,1,1,0,-1,-1,-1][d]*l;p.push([x,y]);d=(d+(rnd()<.5?1:7))%8;}return p;},paths=[];
   for(const [x,y,d] of [[28,150,0],[28,170,0],[28,190,0],[28,452,0],[28,470,0],[592,250,4],[592,268,4],[592,286,4],[592,566,4],[592,584,4],[130,712,6],[148,712,6],[470,28,2],[488,28,2],[506,28,2],[120,28,2]])paths.push(trace(x,y,d,[30+rnd()*50,14+rnd()*24,26+rnd()*56,12+rnd()*22,20+rnd()*46]));
   glow('rgba(255,62,52,.36)',3,g=>{g.lineWidth=1.3;for(const p of paths){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();const [x,y]=p[p.length-1];g.beginPath();g.arc(x,y,3.2,0,TAU);g.stroke();g.beginPath();g.arc(x,y,1.3,0,TAU);g.fill();}});
   // 半導体の部品
   for(const [x,y,w,h,a] of [[112,300,50,50,0],[508,392,44,60,0],[150,586,58,34,0],[482,160,40,40,0]]){g.save();g.translate(x,y);bgSoft(g,5,()=>{g.fillStyle='rgba(4,0,2,.8)';g.fillRect(-w/2+3,-h/2+5,w,h);});g.fillStyle='#8a5a50';for(let k=-w/2+5;k<w/2-3;k+=7){g.fillRect(k,-h/2-4,3,h+8);}for(let k=-h/2+5;k<h/2-3;k+=7)g.fillRect(-w/2-4,k,w+8,3);const s=g.createLinearGradient(-w/2,-h/2,w/2,h/2);s.addColorStop(0,'#3a161c');s.addColorStop(1,'#14060a');g.fillStyle=s;g.fillRect(-w/2,-h/2,w,h);g.strokeStyle='rgba(255,120,110,.4)';g.lineWidth=.9;g.strokeRect(-w/2+.5,-h/2+.5,w-1,h-1);g.strokeStyle='rgba(255,90,76,.55)';g.strokeRect(-w/2+7,-h/2+7,w-14,h-14);g.fillStyle='rgba(255,130,110,.5)';g.beginPath();g.arc(-w/2+4,-h/2+4,1.3,0,TAU);g.fill();for(let k=0;k<3;k++)g.fillRect(-w/2+11,-h/2+12+k*5,(w-22)*(.5+rnd()*.5),1.6);g.restore();}
   // 四角く崩れたデータ：黒く抜けた画素と、赤く光る画素
   const glitch=(cx,cy,rx,ry,m)=>{const S=9,cells=[];for(let i=0;i<m;i++){const a=rnd()*TAU,q=rnd()**.7;cells.push([Math.round((cx+Math.cos(a)*rx*q)/S)*S,Math.round((cy+Math.sin(a)*ry*q)/S)*S,rnd()<.22?2:1,rnd()]);}
    for(const [x,y,k,t] of cells)if(t<.42){g.fillStyle='rgba(16,2,6,.8)';g.fillRect(x,y,S*k,S*k);g.fillStyle='rgba(255,90,80,.3)';g.fillRect(x,y+S*k-1,S*k,1);}
    glow('rgba(255,54,50,.5)',4,g=>{g.lineWidth=1.1;for(const [x,y,k,t] of cells)if(t>=.42&&t<.8)g.strokeRect(x+.5,y+.5,S*k-1,S*k-1);});glow('rgba(255,92,72,.5)',5,g=>{for(const [x,y,k,t] of cells)if(t>=.8&&k<2)g.fillRect(x,y,S,S);});};
   glitch(168,452,96,60,58);glitch(486,570,84,78,54);glitch(470,274,60,44,24);glitch(112,176,56,40,22);glitch(330,664,120,26,24);
   // 星座のようにつながる輪
   const orbit=(pts,col)=>glow(col,4,g=>{g.lineWidth=2;for(const [x,y,r] of pts){g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.lineWidth=.8;g.beginPath();g.arc(x,y,r*.6,.4,4);g.stroke();g.lineWidth=2;}g.lineWidth=1.5;g.beginPath();for(let i=1;i<pts.length;i++){const [x0,y0,r0]=pts[i-1],[x1,y1,r1]=pts[i],a=Math.atan2(y1-y0,x1-x0);g.moveTo(x0+Math.cos(a)*r0,y0+Math.sin(a)*r0);g.lineTo(x1-Math.cos(a)*r1,y1-Math.sin(a)*r1);}g.stroke();});
   orbit([[84,412,13],[124,352,17],[196,384,9],[206,470,14]],'rgba(255,108,58,.62)');orbit([[430,470,11],[488,440,17],[556,480,12],[540,548,15],[462,566,8]],'rgba(255,84,74,.55)');orbit([[430,128,9],[404,208,14],[470,224,8]],'rgba(255,128,70,.5)');orbit([[196,96,10],[156,232,8]],'rgba(255,96,80,.42)');
   // 割れた三角の破片
   for(let i=0;i<44;i++){const f=i%2,x=f?56+rnd()*150:414+rnd()*150,y=596+rnd()*104-(rnd()<.2?320:0),r=3+rnd()**2*13,a=rnd()*TAU;const p=[0,1,2].map(k=>[x+Math.cos(a+k*2.1+rnd()*.4)*r,y+Math.sin(a+k*2.1+rnd()*.4)*r]);bgPoly(g,p);g.fillStyle=['rgba(255,150,170,.24)','rgba(255,90,80,.24)','rgba(255,196,150,.2)'][i%3];g.fill();g.strokeStyle='rgba(255,186,176,.46)';g.lineWidth=.8;g.stroke();}
   // 流れる文字列と走査線の乱れ
   g.save();g.globalCompositeOperation='lighter';g.font='6px "Space Grotesk", monospace';g.textAlign='left';for(const x of [52,226,394,560])for(let k=0,y=70+rnd()*90;y<680;y+=8,k++){const v=n(x,y*.012,2);if(v>.5){g.fillStyle='rgba(255,110,90,'+Math.min(.6,(v-.5)*3)+')';g.fillText('01A7F3C9E5B2D8'[Math.floor(rnd()*14)],x,y);}}
   for(let i=0;i<20;i++){g.fillStyle='rgba(255,'+(60+rnd()*70|0)+',60,'+(.05+rnd()*.1)+')';g.fillRect(rnd()*420,rnd()*HEIGHT,80+rnd()*260,1+rnd()*3);}g.restore();
   // 床に垂れた太いケーブル
   for(const [p,w] of [[[[30,250],[120,230],[70,330],[180,320],[150,270]],6],[[[20,560],[110,520],[90,640],[180,650],[230,710]],7],[[[600,330],[520,320],[560,380],[430,360],[450,310]],6],[[[600,660],[520,690],[540,600],[590,610],[600,540]],5]])for(const [c,k,o] of [['rgba(0,0,0,.55)',1.6,4],['#0c0406',1.1,0],['#3a1218',.7,-.4],['rgba(255,130,110,.4)',.14,-1.4]]){g.strokeStyle=c;g.lineWidth=w*k;g.lineCap='round';g.beginPath();g.moveTo(p[0][0]+o,p[0][1]+o);g.bezierCurveTo(p[1][0]+o,p[1][1]+o,p[2][0]+o,p[2][1]+o,(p[2][0]+p[3][0])/2+o,(p[2][1]+p[3][1])/2+o);g.quadraticCurveTo(p[3][0]+o,p[3][1]+o,p[4][0]+o,p[4][1]+o);g.stroke();}
   g.lineCap='butt';
   // 壁：赤黒い機械の板
   const T=42;bgWallBand(g,W=>{g.fillStyle='#16060a';g.fillRect(0,0,WIDTH,HEIGHT);bgSides(g,(len,side)=>{for(let x=0;x<len;){const w=22+rnd()*46,b=rnd()*22,s=g.createLinearGradient(0,0,0,W);s.addColorStop(0,bgRgb(30+b,10+b*.3,14+b*.3));s.addColorStop(.55,bgRgb(74+b,22+b*.3,26+b*.3));s.addColorStop(1,bgRgb(34+b,10,14));g.fillStyle=s;g.fillRect(x,0,w,W);g.strokeStyle='rgba(6,0,2,.9)';g.lineWidth=2;g.strokeRect(x,0,w,W);g.fillStyle='rgba(255,140,120,.16)';g.fillRect(x+2,2,w-4,1);if(rnd()<.55)for(let k=0;k<4;k++){g.fillStyle='rgba(4,0,2,.75)';g.fillRect(x+6,9+k*6,w-12,3);g.fillStyle='rgba(255,110,96,.18)';g.fillRect(x+6,12+k*6,w-12,.8);}x+=w;}
     for(const [y,w] of [[7,6],[W-9,7]]){const s=g.createLinearGradient(0,y-w/2,0,y+w/2);s.addColorStop(0,'#8a3a3a');s.addColorStop(.4,'#4e161c');s.addColorStop(1,'#1a060a');g.fillStyle=s;g.fillRect(0,y-w/2,len,w);for(let x=30;x<len;x+=74){g.fillStyle='#2a0c10';g.fillRect(x,y-w/2-1.6,9,w+3.2);g.fillStyle='rgba(255,160,140,.35)';g.fillRect(x,y-w/2-1.6,9,1);}}});},{w:T,shade:'rgba(4,0,2,.9)',hi:'rgba(255,96,84,.6)'});
   // 奥と手前：桃色と黄色の四角いパネル
   for(const e of [0,1])for(let x=66,k=0;x<WIDTH-66;k++){const w=[26,14,34,18,44,12][k%6],y0=e?HEIGHT-36:4;for(let j=0;j<3;j++){const v=rnd(),h=10,y=y0+j*11;if(v<.2)continue;const col=v<.48?'#ff7ab0':v<.62?'#ffcf5a':v<.8?'#c03a5e':'#7a2038';g.fillStyle=col;g.globalAlpha=.86;g.fillRect(x+1,y,w-2,h);g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.32)';g.fillRect(x+1,y,w-2,1.4);g.fillStyle='rgba(40,0,14,.4)';g.fillRect(x+1,y+h-2,w-2,2);if(rnd()<.35){g.fillStyle='rgba(50,4,24,.55)';g.fillRect(x+4,y+3,Math.max(3,w*.35),4);}}x+=w;}
   g.save();g.globalCompositeOperation='lighter';for(const y of [20,HEIGHT-20])for(let x=90;x<WIDTH-60;x+=88)bgMist(g,x,y,56,'#ff5a80',.2);g.restore();
   // 奥と手前の中央：金色のコイル
   for(const e of [0,1]){g.save();g.translate(310,e?HEIGHT:0);g.scale(1,e?-1:1);bgSoft(g,5,()=>{g.fillStyle='rgba(0,0,0,.8)';g.fillRect(-46,0,92,48);});const s=g.createLinearGradient(0,0,0,44);s.addColorStop(0,'#2a0c10');s.addColorStop(.6,'#5a1c20');s.addColorStop(1,'#1c080a');g.fillStyle=s;bgPoly(g,[[-48,0],[48,0],[38,42],[-38,42]]);g.fill();g.strokeStyle='#a83c3a';g.lineWidth=1.4;g.stroke();for(let k=0;k<9;k++){const x=-30+k*7.5,q=g.createLinearGradient(x,0,x+6,0);q.addColorStop(0,'#ffe09a');q.addColorStop(.5,'#d0902e');q.addColorStop(1,'#5e350e');g.fillStyle=q;g.beginPath();g.roundRect(x,8,6,25,3);g.fill();}g.restore();}
   // 歯車と「8」の灯
   {const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);for(const [x,y,r,t] of [[14,246,22,'iron'],[WIDTH-14,216,24,'dark'],[13,520,24,'dark'],[WIDTH-14,500,22,'iron'],[12,276,13,'dark'],[WIDTH-12,530,13,'dark']])metalGear(h,x,y,r,14,rnd()*3,t,5);h.globalCompositeOperation='source-atop';h.fillStyle='rgba(150,30,34,.45)';h.fillRect(0,0,WIDTH,HEIGHT);g.drawImage(c,0,0,WIDTH,HEIGHT);}
   for(const y of [122,366,632])for(const x of [21,WIDTH-21]){bgSoft(g,4,()=>{g.fillStyle='rgba(0,0,0,.85)';g.fillRect(x-17,y-29,36,62);});const s=g.createLinearGradient(x-16,y-28,x+16,y+28);s.addColorStop(0,'#6a2226');s.addColorStop(1,'#1c080b');g.fillStyle=s;g.beginPath();g.roundRect(x-16,y-29,32,58,6);g.fill();g.strokeStyle='#a8403e';g.lineWidth=1.2;g.stroke();for(const f of [-1,1]){const cy=y+f*12.6;g.fillStyle='#120306';g.beginPath();g.arc(x,cy,12,0,TAU);g.fill();g.save();g.globalCompositeOperation='lighter';bgMist(g,x,cy,44,'#ff2a1e',.36);bgSoft(g,2.4,()=>{g.strokeStyle='#ff3a28';g.lineWidth=4.6;g.beginPath();g.arc(x,cy,8.4,0,TAU);g.stroke();});g.restore();g.strokeStyle='#ff5a40';g.lineWidth=3.2;g.beginPath();g.arc(x,cy,8.4,0,TAU);g.stroke();g.strokeStyle='#ffd2b4';g.lineWidth=1.1;g.beginPath();g.arc(x,cy,8.4,0,TAU);g.stroke();g.fillStyle='#ff8a60';g.beginPath();g.arc(x,cy,2.2,0,TAU);g.fill();}}
   {const q=bgRandom(1261);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<70;i++){const x=46+q()*528,y=46+q()*650,s=1+q()*2.2;bgMist(g,x,y,s*5,'#ff6a40',.3);g.fillStyle='rgba(255,'+(150+q()*80|0)+',120,'+(.4+q()*.5)+')';g.fillRect(x-s/2,y-s/2,s,s);}g.restore();}
   bgGrain(g,rnd,8);bgVignette(g,'rgba(12,0,4,.6)',.44);
  }
 },
 // 田んぼとあぜ道（12/23 新規、同日に真上から見た構図へ作り直し。妖怪ウォッチの「えんえんあぜ道」をイメージ）：夕暮れの青田のまんなかを一本のあぜ道がまっすぐ通る。
 //   奥の壁に夕焼け空・沈む太陽・山なみ・電柱・明かりのついた電話ボックス。同じ形の田に、同じ案山子が立ち、まっすぐ手前へ影を落とす。
 //   道の足あとは途中で消える。鳥居・お地蔵さま・ランドセルは描かない（12/23 カイの指定）。左右と手前の壁は石積みと草の土手、彼岸花（彼岸花は壁だけ。カイの指定）
 paddy:{
  base(g,rnd){
   const n=bgNoise(rnd),TOP=58,W0=30,SX=310,SY=45;
   const cxAt=y=>310+Math.sin(y*.013+.4)*5,RW=43,BK=62,rows=[[74,262],[282,470],[490,702]],L0=48,R0=WIDTH-48; // 道の中心・道の半幅・土手の外側／田の上下と左右の端
   const skyc=(x,y)=>{const v=n(x*.0075,y*.0105+2,5),c=bgStep(.42,.64,v);return bgMix([98,84,146],[248,150,128],c);};
   // 地面：土の道、草の土手、水を張った田（夕焼け雲が映る）を1画素ずつ
   bgPixels(g,(x,y)=>{const cx=cxAt(y),u=x-cx,au=Math.abs(u),b=n(x*.34,y*.34,2),p=n(x*.03,y*.03,4),grass=()=>bgMix([48,78,36],[134,150,62],p*.65+b*.6-.12);let c;
    if(au<RW+4){const w=n(x*.05,y*.028,3),e=au+(w-.5)*10;c=bgMix([116,80,58],[182,136,94],p*.75+b*.35-.05);c=bgMix(c,[80,54,44],bgStep(9,2,Math.abs(e-24))*.36);const m=Math.max(bgStep(11,4,au+(w-.5)*13),bgStep(RW-6,RW+2,e));return bgMix(c,grass(),m*.92);}
    const left=u<0,x0=left?L0:cx+BK,x1=left?cx-BK:R0,r=rows.find(([a,z])=>y>a-3&&y<z+3),wob=(n(x*.09,y*.09,2)-.5)*5;
    if(r&&x>x0-3&&x<x1+3){const dx=Math.min(x-x0,x1-x)+wob,dt=y-r[0]+wob,db=r[1]-y+wob,d=Math.min(dx,dt,db);if(d>0){const rp=(n(x*.11,y*.2,2)-.5)*16;c=bgMix(skyc(x+rp,y+rp),[44,62,72],.36);c=bgMix(c,[32,52,54],n(x*.02+9,y*.02,3)*.42);c=bgMix(c,[255,214,180],bgStep(.62,.74,n(x*.02+n(x*.05,y*.05,2)*2,y*.16,2))*.24);c=bgMix(c,[14,22,26],Math.max(bgStep(15,0,dt)*.8,bgStep(5,0,d)*.6));return c;}c=grass();return bgMix(c,[70,52,38],bgStep(-3,0,d)*.8);}
    return grass();});
   // 道の小石と、途中で消える小さな足あと
   for(let i=0;i<230;i++){const y=TOP+8+rnd()*(HEIGHT-TOP-30),x=cxAt(y)+(rnd()*2-1)*RW*.88,e=.8+rnd()**3*3.6;g.fillStyle='rgba(50,30,26,.5)';g.beginPath();g.ellipse(x+e*.2,y+e*.7,e*1.1,e*.8,0,0,TAU);g.fill();g.fillStyle=['#b48e6c','#8c7060','#a89480'][i%3];g.beginPath();g.ellipse(x,y,e,e*.8,rnd()*3,0,TAU);g.fill();g.fillStyle='rgba(255,220,176,.5)';g.beginPath();g.ellipse(x-e*.1,y-e*.35,e*.5,e*.22,0,0,TAU);g.fill();}
   for(let k=0;k<13;k++){const y=676-k*25,x=cxAt(y)+22+(k%2?6:-6);g.save();g.translate(x,y);g.rotate((k%2?.14:-.14));for(const [c,o] of [['rgba(255,214,160,.3)',1.1],['rgba(58,34,28,.62)',0]]){g.fillStyle=c;g.beginPath();g.ellipse(0,o-2.4,3.4,4.6,0,0,TAU);g.fill();g.beginPath();g.ellipse(0,o+4.6,2.6,3,0,0,TAU);g.fill();}g.restore();}
   // 影の向き：奥の夕日から手前へ、どれも同じ真下（12/23 カイの指定で、物ごとに向きがずれないようにした）
   const away=()=>[0,1];
   // 稲：真上から見た株。葉が四方へ開く
   {const L=[];for(const [a,z] of rows)for(const f of [0,1])for(let j=0,m=Math.round((z-a-20)/21);j<=m;j++){const y=a+12+j*(z-a-22)/m,cx=cxAt(y),x0=(f?cx+BK:L0)+12,x1=(f?R0:cx-BK)-12,k=Math.round((x1-x0)/20);for(let i=0;i<=k;i++)L.push([x0+(x1-x0)*i/k+(rnd()-.5)*3,y+(rnd()-.5)*3]);}
    bgSoftLayer(g,1.6,h=>{h.fillStyle='rgba(14,22,30,.5)';for(const [x,y] of L){const [u,v]=away(x,y);h.beginPath();h.ellipse(x+u*6,y+v*7,6,9,Math.atan2(v,u)-Math.PI/2,0,TAU);h.fill();}});
    for(const [x,y] of L){const t=n(x*.012,y*.012,3),r=(9.6+t*4.6),a0=rnd()*TAU;for(let k=0;k<15;k++){const a=a0+k*TAU/15*1.62+(rnd()-.5)*.4,l=r*(.62+rnd()*.5),q=k<6?0:k<11?1:2,s=.35+.65*Math.max(0,-Math.sin(a));g.fillStyle=[bgRgb(46+t*24,82+t*26,40),bgRgb(80+t*34+s*18,118+t*34+s*10,50),bgRgb(140+t*40+s*34,152+t*30+s*18,72)][q];const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l,nx=-Math.sin(a)*1.45,ny=Math.cos(a)*1.45,mx=x+Math.cos(a+.25)*l*.55,my=y+Math.sin(a+.25)*l*.55;g.beginPath();g.moveTo(x-nx,y-ny);g.quadraticCurveTo(mx-nx,my-ny,X,Y);g.quadraticCurveTo(mx+nx,my+ny,x+nx,y+ny);g.fill();}}}
   // 土手の草
   const tuft=(x,y,s)=>{for(let k=0;k<5;k++){const a=rnd()*TAU,l=s*(.6+rnd()*.7);g.strokeStyle=['#5e7e36','#2f4c28','#9a9a44','#40602e','#76903e'][k];g.lineWidth=1.15;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.4)*l*.5,y+Math.sin(a+.4)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}};
   for(let i=0;i<620;i++){const y=TOP+6+rnd()*(HEIGHT-TOP-30),f=rnd()<.5?-1:1;tuft(cxAt(y)+f*(RW+rnd()*(BK-RW)),y,4+rnd()*4);}
   for(const y0 of [66,272,480,711])for(let i=0;i<120;i++){const x=34+rnd()*552;if(Math.abs(x-310)<BK)continue;tuft(x,y0+(rnd()-.5)*15,3.6+rnd()*4);}
   for(let i=0;i<300;i++)tuft(rnd()<.5?31+rnd()*16:WIDTH-31-rnd()*16,TOP+rnd()*(HEIGHT-TOP-24),4+rnd()*4);
   // 案山子：真上から見た菅笠と、横に広げた両そで。長い影は人の形
   const kakashi=(x,y)=>{g.save();g.translate(x,y);bgSoft(g,1.8,()=>{g.fillStyle='rgba(14,16,34,.62)';g.beginPath();for(const p of [[[-3,0],[3,0],[3,24],[-3,24]],[[-17,20],[17,20],[13,42],[43,44],[42,57],[-42,57],[-43,44],[-13,42]],[[-6,56],[6,56],[7,72],[-7,72]],[[-19,69],[19,69],[0,86]]]){p.forEach(([u,v],k)=>k?g.lineTo(u,v):g.moveTo(u,v));g.closePath();}g.fill();});
     const s=g.createLinearGradient(0,-10,0,12);s.addColorStop(0,'#5a6a94');s.addColorStop(1,'#20283e');g.strokeStyle='#c8a452';g.lineWidth=1.6;g.beginPath();for(const f of [-1,1])for(let k=0;k<6;k++){g.moveTo(f*40,-3+k*1.4);g.lineTo(f*(50+k%3*2),-7+k*3);}g.stroke();g.fillStyle=s;g.strokeStyle='#141a2a';g.lineWidth=1.3;bgPoly(g,[[-43,-7],[-14,-9],[14,-9],[43,-6],[42,8],[14,10],[-14,10],[-42,8]]);g.fill();g.stroke();g.strokeStyle='rgba(170,186,222,.4)';g.lineWidth=1;g.beginPath();for(const o of [-34,-26,26,34]){g.moveTo(o,-6);g.lineTo(o,7);}g.stroke();
     bgSoft(g,2.4,()=>{g.fillStyle='rgba(10,12,22,.6)';g.beginPath();g.arc(1,4,16,0,TAU);g.fill();});const h=g.createRadialGradient(-2,-5,1,0,0,17);h.addColorStop(0,'#f4d894');h.addColorStop(.6,'#bf9448');h.addColorStop(1,'#7a5626');g.fillStyle=h;g.beginPath();for(let k=0;k<=48;k++){const q=k*TAU/48,r=15.6+(k%2)*1.1+rnd()*.7;g.lineTo(Math.cos(q)*r,Math.sin(q)*r);}g.fill();g.strokeStyle='rgba(80,52,20,.6)';g.lineWidth=.8;g.beginPath();for(let k=0;k<24;k++){const q=k*TAU/24;g.moveTo(Math.cos(q)*2,Math.sin(q)*2);g.lineTo(Math.cos(q)*15,Math.sin(q)*15);}for(const r of [5,10]){g.moveTo(r,0);g.arc(0,0,r,0,TAU);}g.stroke();g.fillStyle='#8a6430';g.beginPath();g.arc(0,0,2.4,0,TAU);g.fill();g.restore();};
   rows.forEach(([a],k)=>kakashi(k===1?134:486,a+56)); // 真ん中の1体だけ左の田
   // 彼岸花：真上から見た赤い花火の形
   const higan=(x,y,s)=>{const [u,v]=away(x,y);g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(16,14,24,.4)';g.beginPath();g.ellipse(u*6,v*8,7,9,0,0,TAU);g.fill();const o=rnd()*TAU;for(const [c,w,r,m] of [['#7e101c',2.4,8.6,14],['#e2323a',1.5,8.4,14],['rgba(255,166,140,.8)',.55,7.4,14]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let k=0;k<m;k++){const a=o+k*TAU/m;g.moveTo(0,0);g.quadraticCurveTo(Math.cos(a+.3)*r*.7,Math.sin(a+.3)*r*.7,Math.cos(a)*r,Math.sin(a)*r);}g.stroke();}g.strokeStyle='rgba(248,96,84,.9)';g.lineWidth=.6;g.beginPath();for(let k=0;k<11;k++){const a=o+.2+k*TAU/11;g.moveTo(0,0);g.quadraticCurveTo(Math.cos(a-.2)*8,Math.sin(a-.2)*8,Math.cos(a)*13,Math.sin(a)*13);}g.stroke();g.fillStyle='#f8c070';g.beginPath();g.arc(0,0,1.3,0,TAU);g.fill();g.restore();};
   // 赤とんぼ
   for(const [x,y,a,s] of [[172,182,.5,.9],[402,222,-.7,.9],[120,420,.2,.95],[540,436,-2.3,.95],[262,560,.9,.9],[196,632,-1.2,1]]){const [u,v]=away(x,y);for(const sh of [1,0]){g.save();g.translate(x+sh*u*9,y+sh*v*13);g.rotate(a);g.scale(s*.8,s*.8);if(sh)g.globalAlpha=.4;g.fillStyle=sh?'#10141e':'rgba(255,240,226,.62)';for(const [p,t] of [[-1,.24],[4,-.24]])for(const f of [-1,1]){g.beginPath();g.ellipse(p,f*6.4,2,6.6,f*t,0,TAU);g.fill();}g.strokeStyle=sh?'#10141e':'#d83a30';g.lineWidth=2.1;g.lineCap='round';g.beginPath();g.moveTo(5,0);g.lineTo(-11,0);g.stroke();g.fillStyle=sh?'#10141e':'#7a1c1c';g.beginPath();g.arc(6.4,0,2.2,0,TAU);g.fill();g.restore();}}g.lineCap='butt';
   // 左右と手前の壁：苔むした石積みと草
   const wall=(len,W)=>{g.fillStyle='#2c3226';g.fillRect(0,0,len,W);for(let j=0;j<2;j++)for(let x=-rnd()*14;x<len;){const w=15+rnd()*15,y=3+j*12.5,h=11.5,b=rnd()*26,p=[[x+2,y+1],[x+w*.5,y],[x+w-2,y+1.4],[x+w-1,y+h-2],[x+w*.6,y+h],[x+1.4,y+h-1.4]].map(([u,v])=>[u+rnd()*1.6,v+rnd()*1.6]),s=g.createLinearGradient(0,y,0,y+h);s.addColorStop(0,bgRgb(84+b,82+b,80+b*.8));s.addColorStop(1,bgRgb(126+b,112+b,96+b*.8));bgPoly(g,p);g.fillStyle=s;g.fill();g.strokeStyle='rgba(18,20,18,.75)';g.lineWidth=1;g.stroke();if(rnd()<.6)bgMist(g,x+rnd()*w,y+rnd()*h,4+rnd()*7,'#5a7038',.7);x+=w;}};
   bgWallBand(g,W=>bgSides(g,len=>wall(len,W),[1,2,3]),{w:W0,shade:'rgba(10,14,20,.7)',hi:''});
   bgSides(g,(len,side)=>{for(let i=0;i<len*.9;i++){const x=rnd()*len,q=rnd()<.6,y=q?W0-3+rnd()*4:rnd()*5;if(side>1&&x<TOP)continue;const a=(q?Math.PI/2:Math.PI/2)+(rnd()-.5)*1.7,l=5+rnd()*9;g.strokeStyle=['#33502a','#5c7c38','#22361f','#8c8e40'][i%4];g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.3,y+Math.sin(a)*l*.7,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}},[1,2,3]);
   for(let i=0;i<26;i++){const s=1+i%3,p=60+rnd()*(s===1?500:620);if(s===1)higan(p,HEIGHT-W0+3-rnd()*8,.75+rnd()*.3);else if(p>TOP+20)higan(s===2?W0-3-rnd()*8:WIDTH-W0+3+rnd()*8,p,.75+rnd()*.3);}
   // 奥の壁：夕焼け空と沈む太陽、山なみ
   {const c=document.createElement('canvas');c.width=WIDTH*2;c.height=(TOP+8)*2;const q=c.getContext('2d');q.drawImage(g.canvas,0,0);
    bgPixels(g,(x,y)=>{const r=1-bgStep(10,260,Math.hypot((x-SX)*.8,(y-SY)*1.4)),c0=bgRamp([[0,[66,50,112]],[.4,[166,84,122]],[.75,[250,142,98]],[1,[255,196,120]]],y/TOP),v=n(x*.009,y*.05+3,5),d=bgStep(.46,.62,v),l=bgStep(-.02,.08,n(x*.009,(y+4)*.05+3,5)-v+.03);return bgMix(bgMix(c0,[236,120,96],r*.45),bgMix([255,190,130],[132,68,112],l),d*.8);},0,TOP);
    g.save();g.beginPath();g.rect(0,0,WIDTH,TOP);g.clip();g.save();g.globalCompositeOperation='lighter';bgMist(g,SX,SY,110,'#ff7a3a',.22);g.restore();const s=g.createLinearGradient(0,SY-38,0,SY+14);s.addColorStop(0,'#fff0b0');s.addColorStop(.5,'#ffd070');s.addColorStop(1,'#ff8a40');g.fillStyle=s;g.beginPath();g.arc(SX,SY,38,0,TAU);g.fill();
    for(const [col,o,f,a,b] of [['#a05a78',-3,.012,24,3],['#5e3e62',4,.02,18,11],['#33283e',9,.05,13,21]]){g.fillStyle=col;g.beginPath();g.moveTo(0,TOP);for(let x=0;x<=WIDTH+3;x+=3){const e=Math.min(1,Math.max(0,Math.abs(x-SX)-26)/150);g.lineTo(x,TOP+o-6-n(x*f,b,4)*a*(.06+e*1.35));}g.lineTo(WIDTH+3,TOP);g.fill();}
    g.strokeStyle='#2c1e30';for(const [x,y,s2] of [[474,12,.8],[492,19,.6],[206,12,.6]]){g.lineWidth=2.2*s2;g.beginPath();g.moveTo(x-11*s2,y-3*s2);g.quadraticCurveTo(x-5*s2,y-7*s2,x,y);g.quadraticCurveTo(x+5*s2,y-7*s2,x+12*s2,y-4*s2);g.stroke();}g.restore();
    for(let i=0;i<420;i++){const x=rnd()*WIDTH,y=TOP+rnd()*7;if(Math.abs(x-310)<RW)continue;const a=-Math.PI/2+(rnd()-.5)*1.1,l=6+rnd()*10;g.strokeStyle=['#22301f','#3c5a2c','#6a7a34','#2c4426'][i%4];g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}}
   // 電柱と電線（奥の壁）
   g.strokeStyle='#2a1e2c';for(const [x,h] of [[70,50],[166,42],[466,42],[566,50]]){g.lineWidth=h*.07;g.beginPath();g.moveTo(x,TOP+2);g.lineTo(x,TOP-h);g.stroke();g.lineWidth=1.8;for(const o of [6,12]){g.beginPath();g.moveTo(x-9,TOP-h+o);g.lineTo(x+9,TOP-h+o);g.stroke();}}g.lineWidth=.8;for(const o of [6,12])for(const [x0,h0,x1,h1] of [[-20,56,70,50],[70,50,166,42],[166,42,466,42],[466,42,566,50],[566,50,640,56]]){g.beginPath();g.moveTo(x0,TOP-h0+o-1);g.quadraticCurveTo((x0+x1)/2,TOP-(h0+h1)/2+o+8,x1,TOP-h1+o-1);g.stroke();}
   // 明かりのついた電話ボックス（奥の壁の右）
   {const x=408,y=TOP+14,w=16,h=56;bgSoft(g,4,()=>{g.fillStyle='rgba(14,16,22,.7)';bgPoly(g,[[x-w,y-2],[x+w,y-2],[x+w,y+30],[x-w,y+30]]);g.fill();});const s=g.createLinearGradient(0,y-h,0,y);s.addColorStop(0,'#eafbe2');s.addColorStop(.6,'#a8d8b8');s.addColorStop(1,'#66907c');g.fillStyle=s;g.fillRect(x-w,y-h,w*2,h);g.fillStyle='#2e6a40';g.beginPath();g.roundRect(x-6,y-h*.7,12,16,2);g.fill();g.fillStyle='#143020';g.fillRect(x-3.6,y-h*.7+2.6,7.2,4.4);g.fillRect(x-8.4,y-h*.7+1,2.2,12);g.fillStyle='rgba(50,80,66,.7)';g.fillRect(x-w,y-h*.38,w*2,2);g.fillStyle='rgba(255,255,255,.45)';bgPoly(g,[[x-w+2,y-h+8],[x-w+8,y-h+8],[x-w+2,y-h*.5]]);g.fill();g.strokeStyle='#46525a';g.lineWidth=2.4;g.strokeRect(x-w,y-h,w*2,h);g.fillStyle='#3c4a50';g.fillRect(x-w-3,y-h-5,w*2+6,7);g.fillStyle='#d8f8d8';g.fillRect(x-w+2,y-h-3.4,w*2-4,3);g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y-h*.5,52,'#8cf0b8',.3);g.save();g.translate(x,y+8);g.scale(1,.45);bgMist(g,0,0,52,'#8cf0b8',.4);g.restore();g.restore();}
   // 低い夕日の光：手前まで暖かい色が届く
   g.save();g.globalCompositeOperation='lighter';{const s=g.createLinearGradient(0,TOP,0,HEIGHT);s.addColorStop(0,'rgba(255,150,70,.26)');s.addColorStop(1,'rgba(255,140,80,.13)');g.fillStyle=s;g.fillRect(0,TOP,WIDTH,HEIGHT);}bgSoft(g,14,()=>{const s=g.createLinearGradient(0,TOP,0,360);s.addColorStop(0,'rgba(255,190,110,.36)');s.addColorStop(1,'rgba(255,170,100,0)');g.fillStyle=s;bgPoly(g,[[286,TOP+8],[334,TOP+8],[372,360],[248,360]]);g.fill();});g.restore();
   g.save();g.globalCompositeOperation='multiply';{const s=g.createLinearGradient(0,120,0,HEIGHT);s.addColorStop(0,'#ffffff');s.addColorStop(1,'#eadbe2');g.fillStyle=s;g.fillRect(0,120,WIDTH,HEIGHT);}g.restore();
   bgGrain(g,rnd,8);bgVignette(g,'rgba(40,20,44,.26)',.55);
  }
 },
 // 夜の廃病院（12/23 新規）：明かりがひとつもない真夜中の廃病院。はがれて汚れた青緑の床に、かすれた案内の線、倒れた車いす・点滴台・錆びたベッド・散らばったカルテとレントゲン写真。
 //   壁は割れたタイルとはがれた塗装、閉ざされた扉と板を打った真っ暗な窓（窓の明かりや照明は描かない。カイの指定）
 hospital:{
  base(g,rnd){
   const n=bgNoise(rnd),S=40,seed=Array.from({length:400},rnd),id=(i,j)=>seed[((i*31+j*17)%400+400)%400];
   const lost=(i,j)=>id(i,j)>.93||n(i*.42+3,j*.42,2)>.735;
   // 床のタイル：はがれた所は下地のコンクリート。しみ・黒かび・水気
   bgPixels(g,(x,y)=>{const i=Math.floor((x+10)/S),j=Math.floor((y+10)/S),u=(x+10)%S,v=(y+10)%S,e=Math.min(u,v,S-u,S-v),a=n(x*.007,y*.007,4),b=n(x*.05,y*.05,4),f=n(x*.45,y*.45,2);
    if(lost(i,j)){const m=n(x*.13,y*.13,4),d=Math.max(u<6&&!lost(i-1,j)?1-u/6:0,v<7&&!lost(i,j-1)?1-v/7:0);let c=bgMix([44,48,48],[92,96,92],m*.8+f*.25-.05);return bgMix(c,[8,12,14],d*.85);}
    const w=(i+j)&1,k=.84+id(j,i)*.2+(b-.5)*.34+(f-.5)*.12;let c=w?[104*k,132*k,126*k]:[78*k,106*k,104*k];c=bgMix(c,[70,58,40],bgStep(.52,.76,a*.55+b*.45)*.66);c=bgMix(c,[20,28,26],bgStep(.6,.8,n(x*.016+40,y*.016,5))*.8);if(e<1.1)c=bgMix(c,[14,20,22],.82);else if(u<2.4||v<2.4)c=bgMix(c,[190,214,208],.16);return c;});
   // かすれた案内の線（赤・青・黄）と矢印
   {const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);h.lineJoin='round';h.lineWidth=6;[['#a8443c',0],['#3e6ea4',11],['#b89a3c',22]].forEach(([col,o])=>{h.strokeStyle=col;h.beginPath();h.moveTo(278+o,HEIGHT);h.lineTo(278+o,o===0?404:o===11?-10:392+22);if(o===0)h.lineTo(-10,404);if(o===22)h.lineTo(WIDTH+10,414);h.stroke();});h.fillStyle='#c8d4d0';for(const [x,y,a] of [[196,404,Math.PI],[430,414,0],[289,250,-Math.PI/2],[289,600,-Math.PI/2]]){h.save();h.translate(x,y);h.rotate(a);bgPoly(h,[[-13,-3.6],[3,-3.6],[3,-10],[17,0],[3,10],[3,3.6],[-13,3.6]]);h.fill();h.restore();}
    const im=h.getImageData(0,0,c.width,c.height),d=im.data,w=c.width;for(let y=0,k=3;y<c.height;y++)for(let x=0;x<w;x++,k+=4){if(!d[k])continue;const X=x/2,Y=y/2;d[k]*=lost(Math.floor((X+10)/S),Math.floor((Y+10)/S))?0:(1-bgStep(.42,.62,n(X*.05,Y*.05,4))*.9);}h.putImageData(im,0,0);g.save();g.globalAlpha=.55;g.drawImage(c,0,0,WIDTH,HEIGHT);g.restore();}
   // ひび・はがれかけたタイル・引きずった跡
   const crack=(x,y,a,m)=>{const p=[[x,y]];for(let k=0;k<m;k++){a+=(rnd()-.5)*1.1;x+=Math.cos(a)*(6+rnd()*9);y+=Math.sin(a)*(6+rnd()*9);p.push([x,y]);if(k>1&&rnd()<.24&&m>4)crack(x,y,a+(rnd()<.5?-1:1),m>>1);}for(const [c,w,o] of [['rgba(200,220,214,.2)',1,1],['rgba(6,10,12,.85)',1.3,0]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([u,v],k)=>k?g.lineTo(u+o,v+o):g.moveTo(u+o,v+o));g.stroke();}};
   for(const [x,y,a] of [[60,210,.4],[360,150,1.8],[540,420,2.6],[210,520,-.7],[420,640,-1.4],[150,90,1.1],[330,340,.2],[90,470,.1]])crack(x,y,a,9+rnd()*6|0);
   for(let k=0;k<17;k++){const x=50+rnd()*520,y=50+rnd()*640,s=8+rnd()*13;g.save();g.translate(x,y);g.rotate(rnd()*TAU);bgSoft(g,2,()=>{g.fillStyle='rgba(2,6,8,.7)';g.fillRect(-s/2+1.5,-s/2+2.5,s,s);});bgPoly(g,[[-s/2,-s/2],[s/2,-s/2],[s/2,s*.2],[s*.1,s/2],[-s/2,s*.4]]);const q=g.createLinearGradient(-s/2,-s/2,s/2,s/2);q.addColorStop(0,'#8aa8a2');q.addColorStop(1,'#46605e');g.fillStyle=q;g.fill();g.strokeStyle='rgba(12,18,20,.8)';g.lineWidth=.9;g.stroke();g.restore();}
   bgSoftLayer(g,1.6,g=>{g.lineCap='round';for(const [p,c] of [[[430,190,450,300,380,420,410,560],'rgba(12,14,14,.4)'],[[462,186,484,300,414,424,444,566],'rgba(12,14,14,.4)'],[[120,330,190,300,250,350,330,310],'rgba(66,26,20,.34)']]){g.strokeStyle=c;for(let k=0;k<3;k++){g.lineWidth=3+rnd()*2;g.beginPath();g.moveTo(p[0]+k*2,p[1]);g.bezierCurveTo(p[2]+k*2,p[3],p[4]+k*3,p[5],p[6]+k*2,p[7]);g.stroke();}}});
   // 水たまり：天井のしずくがたまった、にぶい照り返し
   for(const [x,y,rx,ry] of [[214,232,48,24],[502,516,56,30],[112,650,38,18],[388,486,24,12]]){const p=[];for(let k=0;k<40;k++){const a=k*TAU/40,q=.8+n(x+Math.cos(a)*1.3,y+Math.sin(a)*1.3,3)*.5-.1;p.push([x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q]);}g.save();bgPoly(g,p);g.clip();const s=g.createLinearGradient(x-rx,y-ry,x+rx*.6,y+ry);s.addColorStop(0,'rgba(120,156,166,.55)');s.addColorStop(.4,'rgba(30,48,56,.72)');s.addColorStop(1,'rgba(8,16,22,.85)');g.fillStyle=s;g.fillRect(x-rx*2,y-ry*2,rx*4,ry*4);for(const r of [.2,.36,.55]){g.strokeStyle='rgba(180,212,216,.2)';g.lineWidth=.9;g.beginPath();g.ellipse(x+rx*.2,y,rx*r,ry*r,0,0,TAU);g.stroke();}g.restore();bgPoly(g,p);g.strokeStyle='rgba(180,208,208,.24)';g.lineWidth=1;g.stroke();}
   const rod=(pts,w,c=['#0b1012','#66777a','#b8c8c8'])=>{g.lineCap='round';g.lineJoin='round';for(const [col,k,o] of [[c[0],1.7,0],[c[1],1,0],[c[2],.28,-.25]]){g.strokeStyle=col;g.lineWidth=w*k;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x+o*w,y+o*w):g.moveTo(x+o*w,y+o*w));g.stroke();}g.lineCap='butt';};
   const wheel=(x,y,r,ry=r)=>{for(const [c,w] of [['#06090a',5],['#2c3436',3.4],['rgba(170,190,190,.45)',.8]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,r,ry,0,0,TAU);g.stroke();}g.strokeStyle='rgba(150,170,170,.55)';g.lineWidth=.7;g.beginPath();for(let k=0;k<14;k++){const a=k*TAU/14;g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*ry);}g.stroke();g.fillStyle='#7c8c8c';g.beginPath();g.arc(x,y,2.6,0,TAU);g.fill();};
   // 錆びたベッド：破れて綿の出たマットレス、めくれたシーツ
   const bed=(x,y,a,s,sheet)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);bgSoft(g,9,()=>{g.fillStyle='rgba(0,3,5,.85)';g.fillRect(-38,-74,90,166);});for(const [u,v] of [[-38,-74],[38,-74],[-38,78],[38,78]]){g.fillStyle='#0a0e10';g.beginPath();g.arc(u,v,6,0,TAU);g.fill();g.fillStyle='#566466';g.beginPath();g.arc(u,v,3,0,TAU);g.fill();}
    const q=g.createLinearGradient(-34,-70,34,74);q.addColorStop(0,'#a8aa98');q.addColorStop(.5,'#83867a');q.addColorStop(1,'#565c56');g.fillStyle=q;g.beginPath();g.roundRect(-34,-70,68,144,7);g.fill();g.save();g.clip();g.fillStyle='rgba(60,90,104,.26)';for(let k=-30;k<34;k+=9)g.fillRect(k,-70,3,146);for(let k=0;k<12;k++)bgMist(g,-34+rnd()*68,-70+rnd()*144,8+rnd()*17,['#4a3622','#2c3230','#5e3420'][k%3],.5);
    if(sheet){g.fillStyle='rgba(6,10,12,.5)';bgPoly(g,[[-36,6],[8,-4],[38,14],[38,80],[-36,80]]);g.fill();const s2=g.createLinearGradient(-34,0,34,76);s2.addColorStop(0,'#b4c0bc');s2.addColorStop(1,'#6a7876');g.fillStyle=s2;bgPoly(g,[[-36,10],[-12,4],[6,0],[22,9],[38,18],[38,80],[-36,80]]);g.fill();g.strokeStyle='rgba(40,54,56,.5)';g.lineWidth=1.3;for(let k=0;k<7;k++){g.beginPath();g.moveTo(-32+k*10,12+rnd()*8);g.bezierCurveTo(-26+k*9,30,-36+k*12,46,-30+k*10+rnd()*8,76);g.stroke();}}g.restore();
    g.strokeStyle='rgba(16,22,22,.8)';g.lineWidth=1.2;g.beginPath();g.roundRect(-34,-70,68,144,7);g.stroke();const pq=g.createLinearGradient(0,-66,0,-38);pq.addColorStop(0,'#c2c8bc');pq.addColorStop(1,'#7c847c');g.fillStyle='rgba(6,10,12,.5)';g.beginPath();g.roundRect(-24,-62,52,28,9);g.fill();g.fillStyle=pq;g.beginPath();g.roundRect(-27,-66,52,28,9);g.fill();bgMist(g,6,-50,14,'#5a4430',.5);
    g.fillStyle='#d2d0be';for(let k=0;k<12;k++){g.beginPath();g.arc(16+rnd()*13,-20+rnd()*15,2+rnd()*3.4,0,TAU);g.fill();}g.strokeStyle='rgba(20,22,20,.8)';g.lineWidth=1.3;g.beginPath();g.moveTo(10,-22);g.lineTo(18,-14);g.lineTo(15,-6);g.lineTo(30,-1);g.stroke();
    const R=['#0c0f10','#7a5a44','#b89a80'];rod([[-38,-76],[-38,80]],3.2,R);rod([[38,-76],[38,80]],3.2,R);for(const v of [-78,82]){rod([[-38,v],[38,v]],4.4,R);for(let k=-2;k<3;k++)rod([[k*13,v],[k*13,v+(v<0?7:-7)]],2,R);}g.restore();};
   bed(100,190,.07,.92,1);bed(522,214,-.24,.92,0);
   // 倒れた車いす
   {g.save();g.translate(176,436);g.rotate(-.5);bgSoft(g,8,()=>{g.fillStyle='rgba(0,3,5,.85)';g.beginPath();g.ellipse(6,9,54,40,0,0,TAU);g.fill();});wheel(-14,-27,24,7);const q=g.createLinearGradient(-22,-20,24,24);q.addColorStop(0,'#3c5660');q.addColorStop(1,'#17242a');g.fillStyle=q;bgPoly(g,[[-22,-20],[20,-20],[22,20],[-22,20]]);g.fill();g.strokeStyle='rgba(150,180,186,.35)';g.lineWidth=1;g.stroke();g.fillStyle=q;bgPoly(g,[[-52,-21],[-24,-20],[-24,20],[-54,21]]);g.fill();g.stroke();g.strokeStyle='rgba(6,10,12,.9)';g.lineWidth=1.8;g.beginPath();g.moveTo(-46,-9);g.lineTo(-37,2);g.lineTo(-42,13);g.stroke();rod([[-60,-23],[24,-23],[40,-19]],3);rod([[-60,23],[24,23],[40,19]],3);rod([[-24,-23],[-24,23]],2.4);rod([[22,-23],[22,23]],2.4);for(const v of [-14,14]){rod([[40,v*1.35],[52,v*1.3]],2.4);g.fillStyle='#4c5a5c';g.fillRect(48,v-8,11,16);g.strokeStyle='#0b1012';g.lineWidth=1.2;g.strokeRect(48,v-8,11,16);}wheel(-12,33,27,24);wheel(32,-29,8,3.4);wheel(33,29,8,6);g.restore();}
   // 倒れた点滴台と、床に伸びた管
   {bgSoft(g,4,()=>{g.strokeStyle='rgba(0,3,5,.8)';g.lineWidth=7;g.beginPath();g.moveTo(352,596);g.lineTo(478,664);g.stroke();});for(let k=0;k<5;k++){const a=.5+k*TAU/5;rod([[482,666],[482+Math.cos(a)*24,666+Math.sin(a)*21]],3.2);g.fillStyle='#0a0e10';g.beginPath();g.arc(482+Math.cos(a)*25,666+Math.sin(a)*22,3.6,0,TAU);g.fill();}rod([[482,666],[350,594]],3.6);rod([[350,594],[338,604],[334,596]],2.2);rod([[350,594],[354,580],[346,576]],2.2);
    g.strokeStyle='rgba(190,214,214,.55)';g.lineWidth=1.6;g.beginPath();g.moveTo(330,618);g.bezierCurveTo(300,650,360,680,322,690);g.bezierCurveTo(270,700,262,640,232,664);g.stroke();g.save();g.translate(328,604);g.rotate(.5);g.fillStyle='rgba(0,4,6,.6)';g.beginPath();g.roundRect(-9,-12,24,34,5);g.fill();g.fillStyle='rgba(158,190,192,.62)';g.beginPath();g.roundRect(-12,-16,24,34,5);g.fill();g.strokeStyle='rgba(220,240,240,.5)';g.lineWidth=1;g.stroke();g.fillStyle='rgba(76,60,34,.6)';g.fillRect(-10,4,20,12);g.fillStyle='rgba(230,240,236,.55)';g.fillRect(-8,-10,16,9);g.restore();}
   // 散らばったカルテ・レントゲン写真
   for(let i=0;i<24;i++){const x=54+rnd()*512,y=70+rnd()*610;g.save();g.translate(x,y);g.rotate(rnd()*TAU);g.fillStyle='rgba(2,6,8,.55)';g.fillRect(-9,-12,24,31);const q=g.createLinearGradient(-11,-15,11,15);q.addColorStop(0,i%3?'#a6aea6':'#98a08e');q.addColorStop(1,'#6c7672');g.fillStyle=q;bgPoly(g,[[-11,-15],[11,-15],[11,11],[7,15],[-11,14]]);g.fill();g.strokeStyle='rgba(30,42,46,.6)';g.lineWidth=.8;g.beginPath();for(let k=0;k<7;k++){g.moveTo(-8,-10+k*3.4);g.lineTo(-2+rnd()*10,-10+k*3.4);}g.stroke();if(i%4===0){g.strokeStyle='rgba(130,50,44,.7)';g.strokeRect(2,5,6,5);}bgMist(g,rnd()*16-8,rnd()*20-10,8,'#4e3e28',.5);g.restore();}
   for(const [x,y,a] of [[258,470,.3],[438,352,-.4],[360,214,.9]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(0,3,5,.7)';g.fillRect(-16,-20,38,46);g.fillStyle='#0e1a24';g.fillRect(-19,-24,38,46);g.strokeStyle='rgba(150,190,206,.45)';g.lineWidth=.9;g.strokeRect(-18.5,-23.5,37,45);bgMist(g,0,-2,19,'#3c5c70',.7);g.strokeStyle='rgba(176,212,224,.62)';g.lineWidth=1.7;g.beginPath();g.moveTo(0,-18);g.lineTo(0,18);for(let k=0;k<6;k++)for(const f of [-1,1]){g.moveTo(f*1.5,-13+k*5);g.quadraticCurveTo(f*14,-15+k*5,f*(12.5-Math.abs(k-2.5)),-5+k*5);}g.stroke();g.restore();}
   // 薬びん・錠剤・割れたガラス
   for(const [x,y,a,c] of [[232,320,1.2,'#6a4424'],[250,336,-.4,'#3c5c54'],[396,548,.6,'#6a4424'],[84,548,2.1,'#7c8a86'],[556,356,.3,'#6a4424']]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(0,3,5,.6)';g.fillRect(-8,-3,20,11);const q=g.createLinearGradient(0,-5,0,5);q.addColorStop(0,'#c8d0c4');q.addColorStop(.3,c);q.addColorStop(1,'#141a1a');g.fillStyle=q;g.beginPath();g.roundRect(-10,-5.4,17,10.8,2.4);g.fill();g.fillRect(6,-3,5,6);g.fillStyle='#a2aca6';g.fillRect(-6,-4.4,8,8.8);g.restore();for(let k=0;k<9;k++){const u=x+Math.cos(a)*(16+rnd()*16)+rnd()*12-6,v=y+Math.sin(a)*(16+rnd()*16)+rnd()*12-6;g.fillStyle='rgba(0,3,5,.55)';g.beginPath();g.arc(u+.8,v+1.2,2.1,0,TAU);g.fill();g.fillStyle=k%3?'#b6c0ba':'#96645a';g.beginPath();g.arc(u,v,1.9,0,TAU);g.fill();}}
   for(let i=0;i<120;i++){const e=rnd()<.6,x=e?(rnd()<.5?44+rnd()*66:510+rnd()*66):50+rnd()*520,y=50+rnd()*640,s=1.2+rnd()**2*7,p=[0,1,2].map(k=>{const a=k*2.1+rnd();return [x+Math.cos(a)*s,y+Math.sin(a)*s*.8];});g.fillStyle='rgba(0,3,5,.45)';bgPoly(g,p.map(([u,v])=>[u+1,v+1.6]));g.fill();g.fillStyle=i%3?'rgba(120,150,154,.5)':'rgba(190,214,214,.55)';bgPoly(g,p);g.fill();}
   for(let i=0;i<120;i++)stoneChunk(g,rnd,46+rnd()*528,50+rnd()*640,1+rnd()**3*6,i%2?'#5c6666':'#7a8480');
   // 夜の暗さ：青黒く沈め、中ほどだけ目が慣れたように見せる
   g.save();g.globalCompositeOperation='multiply';{const s=g.createRadialGradient(310,390,60,310,390,470);s.addColorStop(0,'#b8cad2');s.addColorStop(.5,'#7c929e');s.addColorStop(1,'#26343e');g.fillStyle=s;g.fillRect(0,0,WIDTH,HEIGHT);}g.restore();
   // 壁：上は塗装のはがれた漆喰、下は欠けた白緑のタイル。閉じた扉と、板を打った暗い窓
   const T=42;bgWallBand(g,W=>{g.fillStyle='#1c2626';g.fillRect(0,0,WIDTH,HEIGHT);bgSides(g,(len,side)=>{const s=g.createLinearGradient(0,0,0,W);s.addColorStop(0,'#121a1c');s.addColorStop(.45,'#34454a');s.addColorStop(.5,'#2a3a3c');s.addColorStop(1,'#40565a');g.fillStyle=s;g.fillRect(0,0,len,W);for(let k=0;k<len/16;k++){const x=rnd()*len,y=rnd()*20,r=4+rnd()*13,p=[];for(let q=0;q<9;q++){const a=q*TAU/9;p.push([x+Math.cos(a)*r*(.6+rnd()*.6),Math.min(20,y+Math.sin(a)*r*.6*(.6+rnd()*.6))]);}bgPoly(g,p);g.fillStyle=k%2?'#4c4a42':'#1a2224';g.fill();g.strokeStyle='rgba(150,176,176,.28)';g.lineWidth=.8;g.stroke();}
     for(let j=0;j<2;j++)for(let x=(j%2)*6-6;x<len;x+=12){const q=rnd(),y=22+j*10;if(q<.13){g.fillStyle='#121a1c';g.fillRect(x,y,12,10);continue;}const b=rnd()*22;g.fillStyle=bgRgb(66+b,90+b,90+b);g.fillRect(x+.6,y+.6,10.8,8.8);g.fillStyle='rgba(200,226,222,.16)';g.fillRect(x+.6,y+.6,10.8,1.2);if(q>.86){g.strokeStyle='rgba(8,14,16,.8)';g.lineWidth=.8;g.beginPath();g.moveTo(x+2,y+1);g.lineTo(x+6,y+5);g.lineTo(x+4,y+9);g.stroke();}}
     for(let k=0;k<len/24;k++){const x=rnd()*len;const q=g.createLinearGradient(0,4,0,W);q.addColorStop(0,'rgba(48,30,16,0)');q.addColorStop(.4,'rgba(50,32,18,.6)');q.addColorStop(1,'rgba(20,16,12,.1)');g.fillStyle=q;g.fillRect(x,4,1.5+rnd()*4,W-4);}
     g.fillStyle='rgba(0,4,6,.6)';g.fillRect(0,18.5,len,5);const h=g.createLinearGradient(0,15,0,20);h.addColorStop(0,'#8a7a62');h.addColorStop(1,'#33302a');g.fillStyle=h;g.fillRect(0,15.4,len,4);});},{w:T,shade:'rgba(0,3,6,.92)',hi:'rgba(140,170,172,.3)'});
   const door=(len,x,w,open)=>{g.fillStyle='#0a0f11';g.fillRect(x-w-5,0,w*2+10,T+1);g.strokeStyle='#56676a';g.lineWidth=3;g.strokeRect(x-w-3.5,-4,w*2+7,T+3);for(const f of [-1,1]){const u=f<0?x-w:x+1,o=open&&f>0?w*.62:0;const s=g.createLinearGradient(0,0,0,T);s.addColorStop(0,'#2c3e42');s.addColorStop(1,'#4e666a');g.fillStyle=s;g.fillRect(u+o,2,w-1-o,T-4);g.strokeStyle='rgba(6,10,12,.9)';g.lineWidth=1;g.strokeRect(u+o,2,w-1-o,T-4);if(!o){g.fillStyle='#05090b';g.fillRect(u+w*.28,7,w*.44,13);g.strokeStyle='rgba(120,146,148,.45)';g.strokeRect(u+w*.28,7,w*.44,13);}g.fillStyle='rgba(110,64,40,.45)';g.fillRect(u+o+2,T-11,w-6-o,6);g.fillStyle='#8c9c98';g.fillRect(f<0?u+w-7:u+o+3,24,3,8);}};
   const window_=(x,w)=>{g.fillStyle='#04070a';g.fillRect(x-w,2,w*2,30);g.strokeStyle='#4c5c5e';g.lineWidth=3;g.strokeRect(x-w,2,w*2,30);g.lineWidth=2;g.beginPath();g.moveTo(x,2);g.lineTo(x,32);g.stroke();g.fillStyle='rgba(96,124,132,.2)';for(let k=0;k<5;k++){const u=x-w+4+rnd()*(w*2-12);bgPoly(g,[[u,3],[u+7+rnd()*8,3],[u+rnd()*8,12+rnd()*13]]);g.fill();}for(const [a,o] of [[.13,9],[-.16,22]]){g.save();g.translate(x,o);g.rotate(a);g.fillStyle='rgba(0,2,4,.8)';g.fillRect(-w-4,-1,w*2+8,9);const s=g.createLinearGradient(0,-4,0,5);s.addColorStop(0,'#6a5844');s.addColorStop(1,'#2a221a');g.fillStyle=s;g.fillRect(-w-6,-4,w*2+12,8.4);g.strokeStyle='rgba(10,8,6,.7)';g.lineWidth=.7;g.beginPath();g.moveTo(-w,-1);g.quadraticCurveTo(0,1,w,-1);g.stroke();for(const f of [-1,1]){g.fillStyle='#a0a8a4';g.beginPath();g.arc(f*(w+1),0,1.3,0,TAU);g.fill();}g.restore();}};
   bgSides(g,(len,side)=>{if(side===0){door(len,310,46,1);window_(120,36);window_(500,36);}else if(side===1){door(len,310,50,0);window_(150,30);}else if(side===2){window_(196,34);door(len,356,36,0);window_(560,34);}else{door(len,150,34,0);window_(330,34);door(len,520,36,1);}});
   // 扉の横の札・落ちかけた非常口の札（消えている）
   for(const [x,y,a] of [[244,12,0],[382,12,.12],[22,300,Math.PI/2],[WIDTH-22,208,-Math.PI/2]]){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(0,3,5,.8)';g.fillRect(-12,-5,27,14);g.fillStyle='#7a8a86';g.fillRect(-14,-7,27,13);g.fillStyle='#22302f';g.fillRect(-11,-4,8,7);for(let k=0;k<2;k++)g.fillRect(-1,-3.4+k*4,11,1.8);g.restore();}
   {g.save();g.translate(310,51);g.rotate(.14);g.strokeStyle='rgba(120,140,140,.6)';g.lineWidth=1;g.beginPath();g.moveTo(-22,-7);g.lineTo(-22,-20);g.stroke();bgSoft(g,3,()=>{g.fillStyle='rgba(0,3,5,.9)';g.fillRect(-25,-4,54,19);});g.fillStyle='#24443a';g.fillRect(-28,-8,54,18);g.strokeStyle='#56706a';g.lineWidth=1.4;g.strokeRect(-28,-8,54,18);g.strokeStyle='#7c9a90';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(-15,-1);g.lineTo(-19,5);g.moveTo(-15,-1);g.lineTo(-10,5);g.moveTo(-15,-2);g.lineTo(-9,-1);g.stroke();g.fillStyle='#7c9a90';g.beginPath();g.arc(-13.4,-4.4,1.9,0,TAU);g.fill();g.fillRect(-3,-3,22,2.4);g.fillRect(-3,2,15,2.4);g.lineCap='butt';g.restore();}
   // 破れて垂れたカーテン（右奥）と蜘蛛の巣
   {rod([[430,46],[592,60]],3);for(let k=0;k<13;k++){const x=438+k*11.6,y=47+k*1.02;if(k===5||k===9)continue;const l=26+n(k*.7,3,2)*74*(k>9?.5:1),s=g.createLinearGradient(x,0,x+11,0);s.addColorStop(0,'rgba(92,116,112,.88)');s.addColorStop(.5,'rgba(56,76,76,.88)');s.addColorStop(1,'rgba(28,42,44,.88)');g.fillStyle=s;bgPoly(g,[[x,y],[x+11.6,y+1],[x+12,y+l*.8],[x+8,y+l],[x+5,y+l*.86],[x+1,y+l*1.06]]);g.fill();}}
   const web=(x,y,a0,a1,r)=>{g.strokeStyle='rgba(170,194,198,.3)';g.lineWidth=.7;g.beginPath();const A=[0,1,2,3,4,5].map(k=>[a0+(a1-a0)*k/5,r*(.8+rnd()*.3)]);for(const [a,q] of A){g.moveTo(x,y);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}for(let m=1;m<8;m++)for(let k=0;k<5;k++){const q=m/8,[a,p]=A[k],[b,t]=A[k+1],c=(a+b)/2;g.moveTo(x+Math.cos(a)*p*q,y+Math.sin(a)*p*q);g.quadraticCurveTo(x+Math.cos(c)*(p+t)*.43*q,y+Math.sin(c)*(p+t)*.43*q,x+Math.cos(b)*t*q,y+Math.sin(b)*t*q);}g.stroke();};
   web(2,2,0,Math.PI/2,104);web(WIDTH-2,HEIGHT-2,Math.PI,Math.PI*1.5,112);web(2,HEIGHT-2,-Math.PI/2,0,84);
   for(let i=0;i<14;i++){g.save();g.translate(rnd()*WIDTH,rnd()*HEIGHT);g.scale(2.2,.7);bgMist(g,0,0,60+rnd()*50,i%2?'#6c8c96':'#0a1418',.12);g.restore();} // 冷えた空気のよどみ
   bgGrain(g,rnd,11);bgVignette(g,'rgba(0,4,10,.62)',.4);
  }
 },
 // 財宝の隠し場所（モンストのカルニベのステージを参考に・12/26 描き直し）：灰色のなめらかな岩床に、浅いくぼみ・さび色の爪あと・くすんだ金のしみ。
 //   壁は左右対称。奥に木の柱と石の戸、そこへ垂れる赤い竜の胴、溶けた金と金貨の山。左右は金の爪の赤い翼と骨、手前は赤い角と赤黒い肉の岩、照らされた頭蓋骨
 treasure:{
  base(g,rnd){
   const n=bgNoise(rnd),cr=[];for(let i=0;i<34;i++)cr.push([rnd()*WIDTH,60+rnd()*640,3+rnd()**2.4*24,rnd()]);
   // 床：起伏の少ない灰色。中央の奥が明るい
   bgPixels(g,(x,y)=>{const a=n(x*.008,y*.008,5),b=n(x*.045,y*.045,4),f=n(x*.4,y*.4,2)-.5,l=n(x*.045+.09,y*.045+.09,4)-b,m=Math.exp(-(((x-318)/210)**2)-((y-250)/330)**2);let c=bgMix([49,47,53],[84,80,79],bgStep(.3,.75,a)*.55+m*.52);const k=1-l*.9+f*.07+(b-.5)*.1;return [c[0]*k,c[1]*k,c[2]*k];});
   // 暗い水たまりのような広いくぼみ
   bgSoftLayer(g,5,h=>{for(const [x,y,rx,ry] of [[150,236,92,54],[402,440,86,52],[236,600,60,30]]){const p=[];for(let k=0;k<18;k++){const a=k*TAU/18,q=.8+n(x+Math.cos(a),y+Math.sin(a),2)*.4;p.push([x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q]);}h.fillStyle='rgba(34,33,40,.5)';h.fill(bgLoop(p));}});
   // 月面のような浅い輪
   bgSoftLayer(g,1.3,h=>{for(const [x,y,r,s] of cr){const ring=(e,c,w,a0,a1)=>{h.strokeStyle=c;h.lineWidth=w;h.beginPath();for(let a=a0;a<=a1;a+=.16){const q=(r+e)*(.72+n(x+Math.cos(a)*1.4,y+Math.sin(a)*1.4,2)*.56);h.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*(.74+s*.2));}h.stroke();};h.globalAlpha=.35+s*.4;h.fillStyle='rgba(26,24,30,.24)';h.beginPath();h.ellipse(x,y,r*.95,r*.8,0,0,TAU);h.fill();ring(0,'rgba(22,20,26,.7)',1.6+r*.1,2.5,5.6);ring(1.5,'rgba(156,150,144,.4)',1.1+r*.05,-.5,2.1);h.globalAlpha=1;}for(let k=0;k<9;k++){let x=rnd()*WIDTH,y=80+rnd()*600,a=rnd()*TAU;h.strokeStyle='rgba(26,24,30,.4)';h.lineWidth=1;h.beginPath();h.moveTo(x,y);for(let i=0;i<16;i++){a+=(rnd()-.5)*1.1;x+=Math.cos(a)*9;y+=Math.sin(a)*9;h.lineTo(x,y);}h.stroke();}});
   // さび色の爪あと：ぎざぎざにえぐれて、先が細く消える
   const gash=(x,y,l,a,w,b)=>{g.save();g.translate(x,y);g.rotate(a);const p=[],q=[];for(let i=0;i<=22;i++){const t=i/22,u=-l/2+l*t,o=Math.sin(t*Math.PI)*b,e=w*Math.sin(Math.PI*(t*.94+.03)**.8);p.push([u,o-e*(.6+rnd()*.7)]);q.unshift([u,o+e*(.6+rnd()*.7)]);}const P=bgPolyPath(p.concat(q));const s=g.createLinearGradient(-l/2,0,l/2,0);s.addColorStop(0,'rgba(74,48,42,.35)');s.addColorStop(.35,'rgba(140,82,56,.9)');s.addColorStop(.7,'rgba(112,66,50,.8)');s.addColorStop(1,'rgba(62,46,46,.1)');g.fillStyle=s;g.fill(P);g.save();g.clip(P);for(let i=0;i<l*1.1;i++){const u=-l/2+rnd()*l,v=Math.sin((u/l+.5)*Math.PI)*b+(rnd()*2-1)*w;g.fillStyle=v<Math.sin((u/l+.5)*Math.PI)*b?'rgba(26,14,16,.34)':'rgba(176,112,74,.26)';g.beginPath();g.ellipse(u,v,1.4+rnd()*4,.8+rnd()*1.4,(rnd()-.5)*.9,0,TAU);g.fill();}bgSoft(g,2,()=>{g.strokeStyle='rgba(12,6,10,.75)';g.lineWidth=5;g.save();g.translate(0,-w*.2);g.stroke(P);g.restore();});g.restore();g.strokeStyle='rgba(150,142,136,.22)';g.lineWidth=.8;g.save();g.translate(.8,1.2);g.stroke(P);g.restore();g.restore();};
   for(const [x,y,l,a,w,b] of [[394,212,150,-.95,7,-14],[426,232,120,-1,5,-10],[470,250,60,-1.1,5,-5],[116,330,100,.66,6,-10],[138,366,62,.7,4,-6],[456,540,146,.5,7,14],[430,570,96,.55,5,8],[338,606,150,-.9,7,-14],[372,628,110,-.95,5,-10],[196,520,70,-.7,5,-6],[502,356,58,1.2,5,6]])gash(x,y,l,a,w,b);
   // くすんだ金のしみ
   const GEM={g:['#12381f','#1c5a32','#2f9a52','#7fdc8c'],b:['#0e2c4a','#1c5484','#2f8ac0','#9adcf4'],p:['#2c1450','#4e2a88','#8052c4','#cfa8f4'],r:['#4a0c14','#8a1c26','#cc3a3a','#ff9a8a']};
   const gem=(h,x,y,s,k,a=0)=>{h.save();h.translate(x,y);h.rotate(a);const c=GEM[k],P=bgPolyPath([[-s*.7,-s*.5],[s*.1,-s],[s*.8,-s*.4],[s*.7,s*.6],[-s*.1,s],[-s*.8,s*.4]]);h.fillStyle=c[2];h.fill(P);h.fillStyle=c[3];h.fill(bgPolyPath([[-s*.7,-s*.5],[s*.1,-s],[s*.05,-s*.1]]));h.fill(bgPolyPath([[-s*.7,-s*.5],[s*.05,-s*.1],[-s*.8,s*.4]]));h.fillStyle=c[1];h.fill(bgPolyPath([[s*.05,-s*.1],[s*.8,-s*.4],[s*.7,s*.6],[-s*.1,s]]));h.strokeStyle=c[0];h.lineWidth=1;h.stroke(P);h.restore();};
   const stain=(x,y,rx,ry,q)=>{const p=[];for(let k=0;k<16;k++){const a=k*TAU/16,r=.62+n(x*.3+Math.cos(a)*1.7,y*.3+Math.sin(a)*1.7+q,2)*.76;p.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r]);}return bgLoop(p);};
   for(const L of [[[154,180,24,20,0]],[[404,664,24,15,3]],[[470,664,20,18,1],[466,692,20,26,2],[446,718,34,20,5]],[[344,106,20,13,4]],[[96,528,17,14,6]]]){const P=new Path2D();for(const l of L)P.addPath(stain(...l));g.strokeStyle='rgba(38,30,20,.8)';g.lineWidth=3;g.stroke(P);g.fillStyle='rgba(96,80,46,.82)';g.fill(P);g.save();g.clip(P);for(let i=0;i<150;i++){const [x,y,rx,ry]=L[i%L.length];g.fillStyle=rnd()<.5?'rgba(140,114,62,.2)':'rgba(56,42,22,.2)';g.beginPath();g.ellipse(x+(rnd()*2-1)*rx,y+(rnd()*2-1)*ry,2+rnd()*7,1+rnd()*4,rnd()*3,0,TAU);g.fill();}g.restore();}
   gem(g,466,686,5,'g',.4);gem(g,446,722,4.4,'p');gem(g,152,184,4,'g',1);
   for(let i=0;i<16;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,60+rnd()*80,['#17141c','#5e5450'][i&1],.12);
   // ---- 壁（左半分を描いて裏返す）----
   const RED=['#2a1016','#6e2228','#a5383a','#cc6050'],MAR=['#1c0c12','#36151e','#582430','#7c3a40'],GOLD=['#4a2c0c','#94601a','#c98f2c','#f0cc62'],DULL=['#2e2618','#5c4a28','#8c7640','#b8a468'],WOOD=['#2a1e12','#54401f','#7e6236','#a08450'],BLUE=['#14202e','#22506c','#3a7a9c','#64a8c4'],BONE=['#2c2226','#5c5054','#8c7e7c','#c0b4a8'];
   bgSoftLayer(g,10,h=>{h.fillStyle='rgba(14,8,12,.78)';h.fillRect(0,0,WIDTH,42);h.fillRect(0,HEIGHT-44,WIDTH,44);h.fillRect(0,0,30,HEIGHT);h.fillRect(WIDTH-30,0,30,HEIGHT);});
   bgMirror(g,h=>{
    const coin=(x,y,r,c=DULL,t=1)=>{h.fillStyle='rgba(12,8,8,.5)';h.beginPath();h.ellipse(x+1,y+2.4,r*1.05,r*t*1.05,0,0,TAU);h.fill();h.fillStyle=c[1];h.beginPath();h.ellipse(x,y+1.6,r,r*t,0,0,TAU);h.fill();h.strokeStyle=c[0];h.lineWidth=.9;h.stroke();h.fillStyle=c[2];h.beginPath();h.ellipse(x,y,r,r*t,0,0,TAU);h.fill();h.strokeStyle=c[3];h.lineWidth=1;h.beginPath();h.ellipse(x,y,r*.92,r*t*.92,0,2.8,5.2);h.stroke();h.strokeStyle=c[1];h.lineWidth=1.2;h.beginPath();h.ellipse(x,y,r*.6,r*t*.6,0,0,TAU);h.stroke();};
    const rib=(p,w,c,d=3,l=1.2)=>bgCel(h,bgRibbon(p,w),c,d,l);
    const melt=(x,y,s,tail=0)=>{const p=[[x-s,y-s*.4],[x-s*.4,y-s],[x+s*.5,y-s*.9],[x+s,y-s*.2],[x+s*1.1,y+s*.5],[x+s*.4,y+s*.9]];if(tail)p.push([x+s*.35,y+s*.9+tail*.6],[x+s*.15,y+s+tail],[x-s*.15,y+s*.8+tail*.4]);p.push([x-s*.5,y+s*.95],[x-s*1.1,y+s*.5]);bgCel(h,bgLoop(p),GOLD,s*.32,1.4);h.fillStyle='rgba(255,238,160,.8)';h.beginPath();h.ellipse(x-s*.35,y-s*.45,s*.24,s*.12,-.6,0,TAU);h.fill();};
    const scratch=(m,x,y,w,q)=>{h.strokeStyle='rgba(60,14,22,.6)';h.lineWidth=.9;for(let i=0;i<m;i++){const a=x+rnd()*w,b=y+rnd()*q,t=rnd()*TAU,l=5+rnd()*10;h.beginPath();h.moveTo(a,b);h.quadraticCurveTo(a+Math.cos(t)*l*.5+2,b+Math.sin(t)*l*.5,a+Math.cos(t)*l,b+Math.sin(t)*l);h.stroke();}};
    const beads=(p,w,c,rim)=>{const s=bgSpine(p,5);s.forEach(([x,y],i)=>{const t=i/(s.length-1),r=w(t),a=s[Math.min(s.length-1,i+1)],b=s[Math.max(0,i-1)],P=new Path2D();P.ellipse(x,y,r*.62,r,Math.atan2(a[1]-b[1],a[0]-b[0]),0,TAU);bgCel(h,P,c,r*.34,1);if(rim&&i%2===0){h.strokeStyle=rim;h.lineWidth=1.3;h.beginPath();h.ellipse(x,y,r*.5,r*.88,Math.atan2(a[1]-b[1],a[0]-b[0]),2.2,4.2);h.stroke();}});};
    // 奥：石壁・木の柱・戸
    {const s=h.createLinearGradient(0,0,0,70);s.addColorStop(0,'#120c10');s.addColorStop(1,'#3e383c');h.fillStyle=s;h.fillRect(0,-4,312,70);for(let i=0;i<40;i++){h.fillStyle=rnd()<.5?'rgba(120,112,112,.1)':'rgba(8,4,8,.25)';h.beginPath();h.ellipse(rnd()*310,20+rnd()*44,8+rnd()*12,3+rnd()*5,0,0,TAU);h.fill();}
     h.fillStyle='#4a3a28';h.fillRect(258,8,54,56);{const d=h.createLinearGradient(0,10,0,64);d.addColorStop(0,'rgba(10,6,8,.8)');d.addColorStop(1,'rgba(150,112,66,.32)');h.fillStyle=d;h.fillRect(258,8,54,56);}h.strokeStyle='rgba(170,150,112,.6)';h.lineWidth=1.2;h.beginPath();for(const [a,b,c,d] of [[262,58,272,46],[272,46,262,34],[272,46,290,46],[290,46,298,58],[290,46,298,34],[298,58,314,58],[298,34,314,34],[262,34,268,24]]){h.moveTo(a,b);h.lineTo(c,d);}h.stroke();
     const wood=(x,y,w,b,v)=>{const P=new Path2D();P.rect(x,y,w,b);bgCel(h,P,WOOD,3,1.3);h.strokeStyle='rgba(46,30,14,.6)';h.lineWidth=.9;h.beginPath();if(v)for(let k=1;k<3;k++){h.moveTo(x+w*k/3,y+rnd()*8);h.lineTo(x+w*k/3+rnd()*2,y+b);}else for(let k=y+9;k<y+b;k+=9){h.moveTo(x,k);h.lineTo(x+w,k+rnd()*2-1);}h.stroke();const d=h.createLinearGradient(0,y,0,y+b);d.addColorStop(0,'rgba(12,6,10,.75)');d.addColorStop(.7,'rgba(12,6,10,0)');h.fillStyle=d;h.fillRect(x-1,y-1,w+2,b+1);};wood(120,2,60,62,0);wood(194,2,15,62,1);wood(242,2,17,62,1);
     h.fillStyle='rgba(12,8,12,.6)';h.fillRect(0,64,312,5);}
    // 奥の宝：紫の蛇のような尾・金貨の山・宝石・槍
    rib([[70,34],[94,44],[116,38],[132,30],[134,46],[130,56]],t=>7*(1-t*.75),['#1c0e1a','#3a1c34','#5c3050','#80506e']);
    {const p=[];for(let k=0;k<=10;k++)p.push([34+k*9,74-Math.sin(k/10*Math.PI)*30-rnd()*4]);bgCel(h,bgPolyPath([[30,80],...p,[130,80]]),['#4a2c0c','#7e5216','#a8752a','#cc9c44'],6,1.4);gem(h,62,42,11,'b',.3);gem(h,90,44,7,'g',.8);for(let i=0;i<54;i++){const x=38+rnd()*86,t=1-Math.abs(x-80)/50;coin(x,77-rnd()*24*Math.max(.1,t),4.4,rnd()<.5?GOLD:DULL,.55);}gem(h,70,66,5,'g',.2);gem(h,46,58,4,'r');gem(h,102,64,4.6,'g',1);}
    for(const [x,y,a,b] of [[132,-6,154,74],[146,-6,170,76],[72,40,92,84],[82,44,104,86]]){rib([[x,y],[(x+a)/2+2,(y+b)/2],[a,b]],t=>1.9*(1-t*.6),['#1e0a12','#4e1a26','#7c2e38','#a85450'],1,.9);for(let k=1;k<6;k++){const t=k/6;h.fillStyle='#8c3a40';h.beginPath();h.arc(x+(a-x)*t,y+(b-y)*t,2.4,0,TAU);h.fill();}}
    beads([[224,-6],[222,24],[225,50],[226,84]],t=>12*(1-t*.86)+1,['#1e0a14','#4a1828','#782c3c','#a45058']);
    // 奥から垂れる赤い竜の胴
    {const P=new Path2D();P.arc(312,-12,72,0,Math.PI);P.arc(312,-12,34,Math.PI,0,true);P.closePath();bgCel(h,P,RED,7,1.6);h.save();h.clip(P);const s=h.createRadialGradient(312,-12,40,312,-12,74);s.addColorStop(0,'rgba(40,8,16,.55)');s.addColorStop(.5,'rgba(40,8,16,0)');s.addColorStop(.86,'rgba(200,104,44,0)');s.addColorStop(1,'rgba(216,132,52,.8)');h.fillStyle=s;h.fillRect(230,-20,90,90);scratch(16,240,0,70,54);h.restore();}
    {const P=bgLoop([[52,-14],[146,-14],[142,8],[124,28],[98,34],[70,26],[54,8]]);bgCel(h,P,RED,8,1.6);h.save();h.clip(P);const s=h.createLinearGradient(0,-8,0,30);s.addColorStop(0,'rgba(20,4,10,.7)');s.addColorStop(1,'rgba(20,4,10,0)');h.fillStyle=s;h.fillRect(40,-14,110,50);scratch(16,60,0,76,30);h.restore();melt(108,8,8,16);}
    melt(168,4,14,28);melt(136,72,6);melt(190,71,10);
    // 左の壁：赤い翼・青い膜・金の爪・骨と枝・金貨
    {const p=[[-10,60]];for(let y=60;y<=700;y+=16)p.push([15+8*Math.sin(y*.05)+rnd()*8,y]);p.push([-10,700]);bgCel(h,bgPolyPath(p),MAR,5,1.4);}
    for(const [y,k] of [[128,1],[338,1],[548,.92]]){h.save();h.translate(0,y);h.scale(1,k);
     // 枝と肋骨
     for(const [p,w] of [[[[2,96],[24,112],[34,140],[26,176],[6,196]],3.4],[[[0,150],[22,146],[46,128]],2.4],[[[10,120],[26,152],[44,178]],2.2],[[[4,176],[22,164],[34,150]],2.4]])rib(p,t=>w*(1-t*.7)+.5,['#160a12','#331524','#542438','#74404e'],1.4,1);
     rib([[-4,-52],[16,-46],[32,-34],[42,-12]],t=>3.2*(1-t*.6),BONE,1.4,1.1);rib([[4,-66],[22,-60],[50,-62]],t=>2.4*(1-t*.75),BONE,1.2,1);
     for(const [x,q,c] of [[42,-24,DULL],[40,128,DULL],[42,150,GOLD],[36,168,DULL],[47,170,DULL],[40,180,DULL]])coin(x,q,7.4,c,.92);
     // 翼
     rib([[14,8],[26,30],[34,54],[52,70],[60,80]],t=>7.6*(1-t*.86)+.4,DULL.map((c,i)=>['#3a2410','#7a5a22','#b08a3c','#dcbc6c'][i]),2.6,1.3);
     const W=bgLoop([[-12,-8],[12,-10],[18,8],[28,34],[38,64],[40,92],[20,98],[6,112],[-12,112]]);bgCel(h,W,['#220c14','#5a1e30','#8c3040','#b85850'],5,1.5);h.save();h.clip(W);bgCel(h,bgPolyPath([[-12,6],[6,14],[14,40],[8,66],[-12,82]]),BLUE,3,1);h.strokeStyle='rgba(206,96,72,.75)';h.lineWidth=2;for(let i=0;i<9;i++){const x=8+i*3;h.beginPath();h.moveTo(x,6+i*6);h.quadraticCurveTo(x+3,30+i*5,x+4+rnd()*4,46+i*6);h.stroke();}h.strokeStyle='rgba(50,12,34,.6)';h.lineWidth=1.4;for(let i=0;i<8;i++){const x=10+i*3.4;h.beginPath();h.moveTo(x,14+i*6);h.quadraticCurveTo(x+4,40+i*5,x+3,60+i*6);h.stroke();}{const s=h.createLinearGradient(0,60,0,112);s.addColorStop(0,'rgba(30,10,24,0)');s.addColorStop(1,'rgba(30,10,24,.7)');h.fillStyle=s;h.fillRect(-12,60,60,56);}h.restore();
     const CL=['#3a2410','#7a5a22','#b08a3c','#dcbc6c'];rib([[28,42],[38,64],[50,84],[62,102]],t=>6.4*(1-t*.88)+.4,CL,2.4,1.3);rib([[40,72],[50,72],[60,64]],t=>3.6*(1-t*.85)+.3,CL,1.4,1.1);rib([[8,88],[20,104],[28,122],[30,140]],t=>8*(1-t*.9)+.3,CL,2.6,1.3);rib([[22,102],[34,102],[42,96]],t=>3.6*(1-t*.85)+.3,CL,1.4,1.1);
     // 金の縁の節
     beads([[4,-40],[12,-26],[16,-10],[20,4]],t=>13-t*5,['#22080e','#5c1c26','#8c323a','#b8504a'],'#e0b050');h.restore();}
    // 手前：赤黒い肉の岩と赤い角
    {const p=[[-6,746]];for(let x=0;x<=314;x+=9)p.push([x,712-6*Math.sin(x*.06+1)-rnd()*7]);p.push([314,746]);bgCel(h,bgLoop(p),['#180a10','#341420','#4e1e2a','#72343a'],5,1.5);for(let i=0;i<120;i++){const x=50+rnd()*262,y=712+rnd()*28,r=3+rnd()*5,P=new Path2D();P.arc(x,y,r,0,TAU);bgCel(h,P,['#200c14','#3a1622','#5a2430',rnd()<.25?'#d06a50':'#7a3a40'],r*.5,.9);}}
    const horn=(P,x,y,w)=>{bgCel(h,P,['#2a0e14','#74242a','#ae3c3c','#d66e58'],6,1.7);h.save();h.clip(P);scratch(18,x,y,w,46);h.restore();};
    h.fillStyle='#2c6a8c';h.fill(bgPolyPath([[140,704],[156,700],[128,746],[112,746]]));horn(bgLoop([[84,752],[88,726],[104,702],[126,690],[148,690],[160,706],[146,706],[136,720],[128,752]]),84,690,70);
    h.fillStyle='#2c6a8c';h.fill(bgPolyPath([[262,700],[278,696],[268,712]]));horn(bgLoop([[238,756],[228,732],[230,706],[244,690],[264,686],[280,694],[284,706],[270,702],[262,716],[270,738],[290,756]]),230,686,56);
    melt(78,704,9);melt(172,706,14,24);melt(116,732,8,10);gem(h,62,706,8,'b',.2);gem(h,194,712,5,'g',.5);gem(h,222,700,6,'p');gem(h,206,722,4,'p',1);
    // 隅の頭蓋骨と骨（橙に照らされる）
    beads([[6,628],[20,646],[26,664],[24,684]],t=>12-t*2,['#220a0c','#5a2418','#8e4424','#c87a30'],'#f0c050');
    const skull=(x,y,s,a)=>{h.save();h.translate(x,y);h.rotate(a);h.scale(s,s);const P=bgLoop([[-14,-4],[-12,-18],[2,-22],[14,-16],[15,-2],[11,8],[9,18],[-5,19],[-9,9]]);bgCel(h,P,['#260c0a','#6a2a14','#b8601e','#f4c040'],6,1.5);h.fillStyle='#2a0c0c';for(const [u,v,r] of [[-3,-3,4.4],[8,-2,3.8]]){h.beginPath();h.ellipse(u,v,r,r*1.1,0,0,TAU);h.fill();}h.fill(bgPolyPath([[3,4],[6,9],[1,9]]));h.strokeStyle='#3a120c';h.lineWidth=1;h.beginPath();for(const u of [-3,0,3,6]){h.moveTo(u,13);h.lineTo(u,19);}h.stroke();h.restore();};
    skull(34,706,1.3,-.05);for(const [a,b,c,d] of [[10,738,62,728],[18,728,66,742]])rib([[a,b],[(a+c)/2,(b+d)/2+2],[c,d]],t=>3-Math.sin(t*Math.PI)*1.2,['#2a100c','#7a3a1a','#b8702a','#f0c050'],1.4,1);
    // 奥の隅の骸骨：肋骨と腕
    for(let k=0;k<5;k++)rib([[6,24+k*8],[22,20+k*8],[36,26+k*8],[38,34+k*7]],t=>2.8*(1-t*.5),['#22080c','#6a2420','#a84a34',k%2?'#e0803c':'#d8a040'],1.2,1);rib([[4,8],[26,16],[60,14],[70,22]],t=>3.4-t*1.4,['#22080c','#6a2420','#a84a34','#f0b848'],1.4,1.1);rib([[-2,2],[14,4],[40,2],[56,-4]],t=>3.2,['#22080c','#6a2420','#8c3a2c','#e8b040'],1.4,1.1);rib([[0,96],[20,82],[34,60],[46,44]],t=>3.2-t*1.4,BONE,1.4,1.1);
    // 手前と奥の端は暗く落とす
    for(const [a,b,k] of [[0,34,.62],[HEIGHT,HEIGHT-20,.55]]){const s=h.createLinearGradient(0,a,0,b);s.addColorStop(0,'rgba(8,2,6,'+k+')');s.addColorStop(1,'rgba(8,2,6,0)');h.globalCompositeOperation='source-atop';h.fillStyle=s;h.fillRect(0,Math.min(a,b),312,Math.abs(a-b));}h.globalCompositeOperation='source-over';
   },rnd,.1);
   bgGrain(g,rnd,6);bgVignette(g,'rgba(10,4,10,.34)',.5);
  }
 },
 // 崩壊する宇宙（モンストのディクエクスのステージを参考に・12/26 描き直し）：中央が黒く、左右に黄褐色のもやがかかる宇宙。火花の群れ・にじむ光の玉・細い緑の二重らせん・砕けた黄色い星。
 //   壁は左右対称。奥に緑の半球の星と両側へ飛び散る黄色い飛沫、隅に若葉のつぼみと赤い岩。左右は黄色い結晶を抱いた石と緑の結晶、燃えて落ちる隕石。手前は赤く焼けた星と緑の小さな星
 collapse:{
  base(g,rnd){
   const n=bgNoise(rnd);
   bgPixels(g,(x,y)=>{const e=Math.abs(x-310)/310,a=n(x*.006,y*.0045,5),b=n(x*.02+30,y*.014,5),f=n(x*.5,y*.5,2)-.5,k=bgStep(.18,.98,e+(a-.5)*.62);let c=bgMix([15,11,15],[86,62,24],k);c=bgMix(c,[52,40,38],bgStep(.52,.74,b)*.6*(1-k*.5));c=bgMix(c,[5,3,7],bgStep(.5,.3,b)*.6*(1-k*.6));return [c[0]+f*7,c[1]+f*6,c[2]+f*6];});
   // うすいもやと、消えかけの大きな泡
   g.save();g.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const s=rnd()<.5?rnd()*150:WIDTH-rnd()*150;bgMist(g,s,rnd()*HEIGHT,50+rnd()*90,i%3?'#8a6420':'#6e5a4a',.08);}
   bgStars(g,rnd,420,{maxR:.9,colors:['#ffe9b0','#ffffff','#c8b8a0'],alpha:[.12,.7]});g.restore();
   for(const [x,y,r] of [[150,92,46],[206,86,30],[470,92,46],[414,84,30],[106,618,34],[514,620,34]]){g.strokeStyle='rgba(214,196,150,.13)';g.lineWidth=1.2;g.beginPath();g.arc(x,y,r,.1,Math.PI-.1);g.stroke();}
   // 二重らせん：奥にうっすら
   const helix=(x0,y0,x1,y1,amp,turns,al)=>{const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L,at=(t,f)=>{const o=Math.sin(t*turns*TAU+f)*amp,b=Math.sin(t*3.1)*16;return [x0+ux*L*t-uy*(o+b),y0+uy*L*t+ux*(o+b)];};
    for(let i=0;i<L/5;i++){const t=i/(L/5),a=at(t,0),b=at(t,Math.PI);if(Math.abs(Math.sin(t*turns*TAU))<.2)continue;g.strokeStyle='rgba(120,190,110,'+(.22*al*Math.sin(t*Math.PI)**.6)+')';g.lineWidth=.9;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();}
    for(const f of [0,Math.PI])for(let i=0;i<200;i++){const t=i/200,a=at(t,f),b=at(t+1/200,f),k=al*Math.sin(Math.PI*Math.min(1,t+.02))**.6;g.strokeStyle='rgba(110,196,120,'+(.6*k)+')';g.lineWidth=1.3;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();if(i%6===0){g.fillStyle='rgba(180,236,140,'+(.6*k)+')';g.beginPath();g.arc(...a,1.3,0,TAU);g.fill();}}};
   helix(52,318,566,176,12,12,.8);helix(300,548,570,470,8,7,.42);
   for(const [x,y,r,a] of [[424,232,6,.4],[340,268,4,.35],[108,300,4,.3],[250,250,5,.28],[480,404,5,.3],[196,640,5,.28],[372,150,3,.4]]){g.fillStyle='rgba(120,176,96,'+a+')';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
   // にじむ光の玉（輪のある円盤）
   for(const [x,y,r] of [[374,112,26],[362,612,26],[300,388,20],[150,452,15],[470,320,14]])for(const [q,a] of [[1,.1],[.72,.1],[.42,.16],[.18,.22]]){g.fillStyle='rgba(206,184,130,'+a+')';g.beginPath();g.arc(x,y,r*q,0,TAU);g.fill();}
   // 火花の群れ：小さな金の点と短い尾
   const sparks=(x,y,s,a)=>{g.save();g.globalCompositeOperation='lighter';bgMist(g,x,y,s*1.6,'#c87a2a',.3);for(let i=0;i<7;i++){const u=x+(rnd()-.5)*s*1.7,v=y+(rnd()-.5)*s*1.1,l=4+rnd()*13,q=a+(rnd()-.5)*.35,c=g.createLinearGradient(u,v,u-Math.cos(q)*l,v-Math.sin(q)*l);c.addColorStop(0,'rgba(255,232,170,.95)');c.addColorStop(1,'rgba(255,150,50,0)');g.strokeStyle=c;g.lineWidth=1.3;g.beginPath();g.moveTo(u,v);g.lineTo(u-Math.cos(q)*l,v-Math.sin(q)*l);g.stroke();bgMote(g,u,v,.8+rnd()*.7,'#ffe2a0',.8);}g.restore();};
   for(const [x,y,a] of [[166,138,2.4],[438,158,2.5],[190,258,2.3],[430,484,.8],[160,628,2.4],[444,640,2.5],[452,524,1.1],[330,206,2.4],[268,690,2.6],[520,250,.9]])sparks(x,y,13,a);
   g.save();g.globalCompositeOperation='lighter';for(const [x,y,r] of [[554,284,15],[62,530,16],[556,560,11],[96,214,9],[404,356,8]]){bgMist(g,x,y,r*1.7,'#ff7a2a',.4);bgMist(g,x,y,r*.7,'#ffb060',.6);}g.restore();
   // 砕けた黄色い星と、まわりへ飛ぶ結晶
   const facet=(h,x,y,s,a,c,k=6)=>{const p=[];for(let i=0;i<k;i++){const q=i*TAU/k+rnd()*.5;p.push([Math.cos(q)*s*(.75+rnd()*.35),Math.sin(q)*s*(.62+rnd()*.34)]);}const m=[-s*.12+rnd()*s*.2,-s*.12];h.save();h.translate(x,y);h.rotate(a);for(let i=0;i<k;i++){const u=p[i],v=p[(i+1)%k],l=Math.cos(Math.atan2(u[1]+v[1],u[0]+v[0])+a+2.2);h.fillStyle=h.strokeStyle=l>.35?c[3]:l>-.35?c[2]:c[1];h.lineWidth=.5;const P=bgPolyPath([u,v,m]);h.fill(P);h.stroke(P);}h.strokeStyle=c[0];h.lineWidth=1.1;h.stroke(bgPolyPath(p));h.restore();};
   const YEL=['#4e4408','#8a7a12','#c8b820','#f0ea6a'];
   {const X=210,Y=476;g.save();g.globalCompositeOperation='lighter';bgSoft(g,7,()=>{g.fillStyle='rgba(120,108,16,.5)';bgPoly(g,[[X-58,Y-8],[X-20,Y-50],[X+36,Y-46],[X+66,Y+8],[X+18,Y+30],[X-22,Y+62],[X-50,Y+28]]);g.fill();});bgMist(g,X,Y,60,'#a8a018',.4);bgMist(g,X,Y,26,'#e8f020',.85);for(let i=0;i<420;i++){const a=rnd()*TAU,d=8+Math.abs(rnd()+rnd()-1)*34;g.fillStyle=rnd()<.6?'#e8f03a':'#fffcb0';g.globalAlpha=.8-d/60;g.fillRect(X+Math.cos(a)*d,Y+Math.sin(a)*d,1.4,1.4);}g.globalAlpha=1;bgMist(g,X,Y,11,'#fbffb0',.9);g.restore();for(const [u,v,s] of [[-22,-64,11],[36,-52,8],[-62,-48,5],[-30,-22,7],[54,10,14],[8,26,7],[-54,62,12],[42,62,9],[-72,8,4],[70,-26,4]])facet(g,X+u,Y+v,s,rnd()*TAU,YEL);}
   // ---- 壁（左半分を描いて裏返す）----
   const ROCK=['#3a1a18','#7c3a30','#b45e48','#dc8a68'],ORG=['#5a2412','#a0522a','#cc7a3c','#eeb060'],GRN=['#1e3a0c','#4c8a1e','#7cc030','#c8ee70'],TEAL=['#0e3e34','#1e7a5c','#46b888','#a8f0c0'],SLATE=['#26242e','#4a4a5a','#74768a','#b4b8c8'],LIME=['#5c6c14','#a0b428','#d4e25c','#fbfbc8'],WHITE=['#7c8038','#c8cc88','#f2f2cc','#ffffff'];
   bgMirror(g,h=>{
    const light=(x,y,r,c,a)=>{h.save();h.globalCompositeOperation='lighter';bgMist(h,x,y,r,c,a);h.restore();},dot=(x,y,r)=>{light(x,y,r*3.4,'#fff6b0',.55);h.fillStyle='#fffef0';h.beginPath();h.arc(x,y,r,0,TAU);h.fill();},bead=(x,y,r)=>{light(x,y,r*2.2,'#a8e030',.4);const s=h.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);s.addColorStop(0,'#e4ff8a');s.addColorStop(1,'#88c02a');h.fillStyle=s;h.beginPath();h.arc(x,y,r,0,TAU);h.fill();};
    const poly=(p,c,d=4,w=1.2)=>bgCel(h,bgPolyPath(p),c,d,w),jag=(x,y,l,a,w,c)=>{h.save();h.translate(x,y);h.rotate(a);const p=[],q=[],m=Math.max(5,l/7|0);for(let i=0;i<=m;i++){const t=i/m,e=w*(1-t)**.7;p.push([l*t+(rnd()-.5)*5,-e*(.35+rnd()*1.3)-.3]);q.unshift([l*t+(rnd()-.5)*5,e*(.35+rnd()*1.3)+.3]);}h.fillStyle=c;h.fill(bgPolyPath(p.concat(q)));h.restore();};
    // 緑の結晶の立方体（少しずれた輪郭線つき）
    const cube=(x,y,s,a=0,c=GRN)=>{light(x,y,s*2.6,'#7ac030',.24);facet(h,x,y,s,a,c,6);h.strokeStyle='rgba(222,250,160,.8)';h.lineWidth=1;h.beginPath();for(let i=0;i<6;i++){const q=i*TAU/6+a;h.lineTo(x+s*.3+Math.cos(q)*s*1.12,y+s*.12+Math.sin(q)*s);}h.closePath();h.stroke();};
    // 若葉のつぼみ：重なるうろこ状の葉
    const budd=(x,y,s,a)=>{h.save();h.translate(x,y);h.rotate(a);for(let r=4;r>=0;r--)for(let k=0;k<4-(r%2);k++){const u=(k-(3-(r%2))/2)*s*.46*(1-Math.abs(r-1.6)*.14),v=(r-2)*s*.34;bgCel(h,bgPolyPath(bgSpine([[u,v-s*.5],[u-s*.3,v-s*.22],[u-s*.24,v+s*.2],[u,v+s*.6]],5).concat(bgSpine([[u,v+s*.6],[u+s*.24,v+s*.2],[u+s*.3,v-s*.22],[u,v-s*.5]],5))),r%2?GRN:['#24460e','#5a9a24','#94cc3c','#dcf68c'],s*.1,.9);}h.restore();};
    // 赤い岩の枝：橙の楕円の穴と細い割れ目
    const rock=(p,w,ov)=>{const P=bgRibbon(p,t=>w(t)*(1+(n(t*9,w(0),2)-.5)*.5));bgCel(h,P,ROCK,5,1.3);h.save();h.clip(P);for(let i=0;i<90;i++){const s=p[rnd()*p.length|0];h.fillStyle=rnd()<.5?'rgba(40,10,12,.26)':'rgba(246,164,120,.2)';h.beginPath();h.ellipse(s[0]+(rnd()-.5)*70,s[1]+(rnd()-.5)*50,3+rnd()*12,1+rnd()*2.4,.35+(rnd()-.5)*.5,0,TAU);h.fill();}h.restore();for(const [x,y,s,a] of ov){const P2=new Path2D();P2.ellipse(x,y,s*1.5,s*.86,a,0,TAU);h.fillStyle='#2a100e';h.save();h.translate(1,1.5);h.scale(1,1);h.fill(P2);h.restore();const P3=new Path2D();P3.ellipse(x,y,s*1.2,s*.64,a,0,TAU);bgCel(h,P3,ORG,s*.35,1);}};
    const bolt=(x,y,s,a)=>{h.save();h.translate(x,y);h.rotate(a);h.scale(s,s);h.fillStyle='rgba(250,176,160,.85)';h.fill(bgPolyPath([[0,-8],[4,-1],[1.5,-.6],[5,8],[-3,.8],[-.4,.4]]));h.restore();};
    // 奥：紫の雨のような点線
    for(let i=0;i<150;i++){const x=110+rnd()*190,y=14+rnd()*66;h.fillStyle='rgba(140,120,220,'+(.15+rnd()*.35)+')';h.fillRect(x,y,1,2+rnd()*3);}
    {const s=h.createLinearGradient(0,0,0,60);s.addColorStop(0,'rgba(24,12,16,.95)');s.addColorStop(1,'rgba(24,12,16,0)');h.fillStyle=s;h.fillRect(0,0,312,60);}
    rock([[-10,96],[44,82],[92,56],[140,34],[196,-6]],t=>16-t*3,[[106,44,7,-.5],[156,16,8,-.4],[130,30,4,-.5]]);rock([[-10,20],[40,8],[100,-4],[170,-10]],t=>15,[[70,8,6,.1]]);
    for(const [x,y,s,a] of [[206,14,1.7,-1],[222,28,1.3,-1.2],[238,8,1.4,-.8],[196,32,1,-1.3]])bolt(x,y,s,a);
    // 黄土色のちぎれた膜
    {const p=[[34,34],[60,42],[96,46],[92,58],[82,60],[78,72],[68,68],[60,76],[50,66],[40,62]];bgCel(h,bgPolyPath(p),['#4a3410','#8a6a22','#c09a38','#ecd070'],4,1.2);}
    // 半球の星から横へ飛び散る黄色い飛沫
    light(250,58,70,'#f0e040',.3);for(const [x,y,l,a,w,c] of [[262,60,160,Math.PI+.03,12,'#c8c03a'],[260,56,150,Math.PI+.05,9,'#e6de62'],[262,66,42,2.8,7,'#e8d444'],[262,44,54,Math.PI+.5,8,'#f8c83c'],[266,72,26,2.3,5,'#f4e860'],[254,56,60,Math.PI-.02,6,'#f6f2b0'],[100,48,60,-2.3,4,'#e4dc50'],[96,50,34,2.4,5,'#d8d048']])jag(x,y,l,a,w,c);
    for(let i=0;i<26;i++){const x=120+rnd()*150,y=52+(rnd()-.5)*46;h.fillStyle=['#f0b040','#f6ee80','#8ac83c','#74e0a8'][i%4];h.beginPath();h.ellipse(x,y,1.2+rnd()*2.6,1+rnd()*2,rnd()*3,0,TAU);h.fill();}
    for(const [x,y,s,a] of [[118,30,8,.3],[176,38,9,.5],[150,60,6,.2],[122,60,4,1],[188,58,6,.1],[164,80,4,.4],[214,86,4,0],[94,42,6,1.2],[234,72,6,.2],[198,79,3.4,0]])facet(h,x,y,s,a,x>225?TEAL:GRN,6);
    // 緑の半球の星：割れた茶色の殻・赤い縁・水色の大気
    {const X=310,Y=8,R=62;light(X,Y+20,120,'#58e0a0',.3);for(let k=0;k<11;k++){const a=1.95+k*.14;jag(X+Math.cos(a)*(R-3),Y+Math.sin(a)*(R-3),7+rnd()*17,a+(rnd()-.5)*.3,5,a>2.75?'#e84a30':'#e4cc48');}h.save();h.beginPath();h.arc(X,Y,R,0,TAU);h.clip();const s=h.createRadialGradient(X,Y+8,8,X,Y,R);s.addColorStop(0,'#c8f8a8');s.addColorStop(.62,'#6ed89a');s.addColorStop(.82,'#7ce0c0');s.addColorStop(.92,'#a8ecf4');s.addColorStop(1,'#58b0d0');h.fillStyle=s;h.fillRect(X-R,Y-R,R*2,R*2);for(let i=0;i<120;i++){const x=X-R+rnd()*R,y=Y+rnd()*R;h.fillStyle=rnd()<.5?'rgba(226,255,206,.3)':'rgba(40,150,110,.22)';h.fillRect(x,y,2+rnd()*4,2+rnd()*4);}h.strokeStyle='rgba(255,255,255,.75)';h.lineWidth=2;h.beginPath();h.arc(X,Y,R-7,1.75,2.6);h.stroke();
     const e=[[X-R-4,-10]],e2=[];for(let x=X-R;x<=X+4;x+=5)e.push([x,26+(x-X+R)*.12+(rnd()-.5)*16]);e.push([X+4,-10]);h.fillStyle='#3e9e6a';h.save();h.translate(0,6);h.fill(bgPolyPath(e));h.restore();h.fillStyle='#e8502c';h.save();h.translate(0,2);h.fill(bgPolyPath(e));h.restore();bgCel(h,bgPolyPath(e),['#5a1c14','#2c1816','#4a2c26','#7a4a38'],4,1);h.strokeStyle='#ffb0a0';h.lineWidth=1.6;h.beginPath();h.moveTo(284,-2);h.lineTo(290,8);h.lineTo(287,12);h.lineTo(297,22);h.stroke();h.restore();for(const [x,y] of [[272,40],[284,60],[254,58],[300,36]])dot(x,y,3);}
    budd(56,20,28,.5);budd(24,16,14,-.4);
    // 左の壁：黄色い結晶を抱いた石。下へ光の粒が垂れる
    {const s=h.createLinearGradient(0,0,46,0);s.addColorStop(0,'rgba(34,24,30,.9)');s.addColorStop(1,'rgba(34,24,30,0)');h.fillStyle=s;h.fillRect(0,90,46,620);}
    const geode=(y,k)=>{h.save();h.translate(0,y);h.scale(k,k);light(18,6,74,'#e8e040',.36);
     for(const [x,q,s,a] of [[46,-30,7,.2],[50,34,9,.6],[36,60,8,.1]])cube(x,q,s,a);
     bgCel(h,bgLoop([[-14,-34],[10,-42],[30,-34],[42,-16],[38,6],[44,24],[34,44],[40,66],[28,84],[14,72],[8,54],[-14,50]]),LIME,7,1.4);bgCel(h,bgLoop([[-14,-30],[6,-36],[18,-24],[12,-4],[16,14],[-14,24]]),WHITE,5,1);
     for(const [x,q,r] of [[34,30,5],[24,58,4],[32,70,3]])bgCel(h,bgLoop([[x-r,q-r*1.6],[x+r,q-r*1.4],[x+r,q+r*1.5],[x-r,q+r*1.7]]),ORG,2,.8);
     bgCel(h,bgLoop([[-12,-20],[10,-26],[28,-16],[32,2],[24,18],[6,24],[-12,20]]),['#2a1c0a','#3c2810','#5e421a','#7e5c26'],4,1.2);poly([[-10,-10],[4,-16],[16,-12],[22,0],[14,14],[0,18],[-10,14]],['#6a4a08','#c08a14','#f0ba20','#ffe868'],4,1.2);poly([[4,-16],[16,-12],[12,-2],[2,-4]],['#a87a10','#f0c83c','#ffe868','#fff6b8'],2,.7);poly([[2,2],[12,2],[8,14],[0,12]],['#a87a10','#c89018','#e8a81c','#ffd848'],2,.7);
     poly([[6,-52],[22,-60],[34,-46],[32,-32],[18,-34]],SLATE,4,1.2);poly([[30,-34],[42,-32],[44,-16],[34,-12]],SLATE,3,1.1);poly([[36,4],[46,8],[44,20],[36,18]],SLATE,3,1);
     h.strokeStyle='#dcea78';h.lineWidth=2.6;h.beginPath();h.arc(34,-14,13,Math.PI*1.1,Math.PI*1.9);h.stroke();dot(6,-52,5);dot(2,-34,3.4);dot(18,40,4.4);dot(44,-46,3);dot(-2,56,3);
     // 垂れる光の粒
     h.strokeStyle='#e0b840';h.lineWidth=3;h.beginPath();h.moveTo(30,78);h.quadraticCurveTo(36,88,32,98);h.stroke();for(const [x,q,r] of [[32,98,5],[37,112,3.8],[26,122,3],[34,138,4.4],[20,132,2.6],[30,156,2.6]])bead(x,q,r);for(const [x,q,r] of [[46,104,2.2],[52,84,1.6],[14,104,1.8]])dot(x,q,r);h.restore();};
    // 燃えて落ちる隕石
    const met=(x,y,s,a)=>{h.save();h.translate(x,y);h.rotate(a);light(0,0,s*2.6,'#e8742a',.32);for(const [o,l,c] of [[-.55,3,'rgba(230,140,50,.7)'],[.1,3.8,'rgba(255,206,110,.85)'],[.6,2.6,'rgba(214,110,44,.7)']])h.fillStyle=c,h.fill(bgPolyPath([[-s*.4,(o-.3)*s],[s*l,o*s*.5+s*.1],[-s*.4,(o+.34)*s]]));h.rotate(-a);facet(h,0,0,s,1,['#1e0a0a','#3c1a18','#6a2e24','#b0603a'],7);h.restore();};
    const leafy=(x,y)=>{h.save();h.translate(x,y);h.globalAlpha=.75;bgCel(h,bgPolyPath([[0,-26],[9,-6],[6,18],[-3,26],[-9,4]]),['#5a5030','#7a6c40','#a8965a','#d8c88a'],4,1);h.strokeStyle='rgba(180,190,110,.7)';h.lineWidth=1.2;h.beginPath();h.moveTo(2,-24);h.lineTo(26,2);h.lineTo(22,24);h.stroke();h.restore();};
    leafy(20,296);leafy(20,532);geode(148,.9);geode(388,.9);
    for(const [x,y,s] of [[14,322,9],[32,336,11],[12,350,8],[34,306,6],[14,558,8],[30,570,10],[12,584,7]])met(x,y,s,-.75);
    // 左下：黄緑の大きな石と、水色・紫の結晶
    light(20,640,80,'#d8d040',.3);bgCel(h,bgLoop([[-14,592],[14,598],[34,612],[44,632],[38,652],[48,676],[40,706],[14,720],[-14,716]]),LIME,8,1.4);bgCel(h,bgLoop([[-12,618],[14,622],[24,640],[18,662],[24,684],[-12,690]]),['#3a2610','#5a3e1c','#86602c','#b08a48'],5,1.2);for(let i=0;i<7;i++)jag(-8,652+rnd()*20-10,20+rnd()*14,(rnd()-.5)*1.4,4,i%2?'#4a3014':'#c09a50');
    poly([[8,606],[26,602],[34,616],[20,626],[6,622]],['#0e4a58','#2a90a0','#5cc8d0','#b8f4f0'],4,1.1);poly([[2,626],[18,626],[24,640],[10,646],[-4,640]],['#2a1a5a','#5a3ca0','#8a68cc','#c8b0f4'],4,1.1);poly([[12,648],[24,646],[28,656],[16,662]],['#2a1a5a','#6a4cb0','#a080dc','#d8c4f8'],3,1);dot(46,612,3.4);dot(52,640,3);dot(48,662,4);bgCel(h,bgLoop([[42,668],[56,664],[62,674],[52,686],[42,682]]),LIME,3,1);
    // 手前：赤い岩・緑の小さな星・焼けた星
    {const s=h.createLinearGradient(0,HEIGHT,0,HEIGHT-52);s.addColorStop(0,'rgba(22,10,14,.95)');s.addColorStop(1,'rgba(22,10,14,0)');h.fillStyle=s;h.fillRect(0,HEIGHT-52,312,52);}
    rock([[70,752],[130,732],[196,722],[250,730],[320,744]],t=>13+Math.sin(t*9)*3,[[142,732,7,-.2],[182,718,8,-.2],[214,728,5,.2]]);for(const [x,y,s] of [[168,706,5],[204,702,4],[232,706,9],[240,722,6]]){const P=new Path2D();P.ellipse(x,y,s*1.4,s,-.3,0,TAU);bgCel(h,P,ORG,s*.4,1);}for(const [x,y,s,a] of [[252,700,1.4,.6],[262,716,1.5,.9],[222,738,1.3,1.2],[190,738,1.2,1]])bolt(x,y,s,a);
    {const X=116,Y=706,P=new Path2D();light(X,Y,44,'#48c890',.4);P.arc(X,Y,18,0,TAU);bgCel(h,P,TEAL,6,1.2);h.strokeStyle='rgba(220,255,236,.8)';h.lineWidth=1.4;h.beginPath();h.arc(X,Y,14,3.4,4.8);h.stroke();for(let i=0;i<14;i++){const d=16+rnd()*24;h.fillStyle=i%3?'#6ad8a0':'#d8ffe0';h.beginPath();h.arc(X+d,Y-6+(rnd()-.5)*22*(1-d/70)-d*.12,1+rnd()*3,0,TAU);h.fill();}}
    {const X=310,Y=752,R=54;light(X,Y-20,96,'#f05a28',.4);for(let k=0;k<12;k++){const a=Math.PI+.06+k*.13;jag(X+Math.cos(a)*(R-3),Y+Math.sin(a)*(R-3),9+rnd()*17,a,5,k%3?'#e8582c':'#f8b43c');}const P=new Path2D();P.arc(X,Y,R,0,TAU);bgCel(h,P,ROCK,8,1.4);h.save();h.clip(P);for(let i=0;i<60;i++){h.fillStyle=rnd()<.5?'rgba(60,14,14,.3)':'rgba(250,150,90,.25)';h.beginPath();h.ellipse(X-rnd()*R,Y-rnd()*R,4+rnd()*8,1.5+rnd()*3,rnd()*3,0,TAU);h.fill();}h.strokeStyle='#ffd8b0';h.lineWidth=1.8;h.beginPath();h.moveTo(268,736);h.lineTo(276,726);h.lineTo(274,718);h.lineTo(284,712);h.stroke();h.restore();}
    budd(72,728,22,.4);budd(94,738,12,.9);budd(50,740,14,-.3);
   },rnd,.12);
   // 壁のそばを漂う光の粒
   const q=bgRandom(1251);g.save();g.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const s=q()<.5;bgMote(g,s?44+q()*50:WIDTH-44-q()*50,90+q()*600,.6+q()*1.2,['#e8f08a','#c8e85a','#fff6d0','#ff9a50'][i%4],.3+q()*.5);}for(let i=0;i<26;i++)bgMote(g,q()*WIDTH,q()*HEIGHT,.4+q()*.6,'#ffd890',.25+q()*.4);g.restore();
   bgGrain(g,rnd,6);bgVignette(g,'rgba(4,1,2,.26)',.55);
  }
 },
 // 百合園（モンストのペジテバラのステージを参考に・12/26、12/28 描き直し）：灰茶色の石の庭。中央に時計の文字盤のような淡い円い石組み、まわりに歯車の跡・枯れ枝・割れた敷石、透ける丸い実、手前の隅に暗い草むら。
 //   壁は左右対称で、草花がすきまなく茂る：白い石板、青紫の花房、橙の花、白百合、薄紫の大きなつぼみ、真珠のような実、つる。石像は描かない（ユーザー指定）
 lilyGarden:{
  base(g,rnd){
   const n=bgNoise(rnd),CX=310,CY=392;
   bgPixels(g,(x,y)=>{const dx=x-CX,dy=y-CY,d=Math.hypot(dx,dy),A=((Math.atan2(dy,dx)/TAU+1)%1),a=n(x*.009,y*.009,5),f=n(x*.5,y*.5,2)-.5,e=Math.hypot(dx/330,(y-360)/400);let c=bgRamp([[0,[196,181,163]],[.45,[172,157,143]],[.8,[128,115,106]],[1.15,[84,75,73]]],e+(a-.5)*.22);
    const ln=(r,w)=>1-bgStep(w*.4,w,Math.abs(d-r)),sg=(m,o)=>{const t=(A*m+o)%1,u=Math.min(t,1-t)*TAU/m*d;return 1-bgStep(.5,1.5,u);};let k=0;
    if(d<48)k+=.035;else if(d<52)k+=.085;else if(d<98)k-=.045;else if(d<144)k-=.015;k-=.07*Math.max(ln(98,1.5),ln(144,1.5))+.09*ln(209,1.3)+.07*ln(268,1.2);if(d>52&&d<98)k+=.06*sg(10,.25);if(d>144&&d<209)k-=.06*sg(12,.5);if(d>209)k-=.08*sg(4,0);
    {const q=((A*12)%1-.5)*TAU/12*121,o=Math.hypot(d-121,q);if(o<11.5)k-=o<10?.055:.1;if(Math.abs(d-121)<1&&o>11)k-=.07;}
    k+=f*.045+((x+y)&1?.007:-.007);return [c[0]*(1+k),c[1]*(1+k),c[2]*(1+k)];});
   // 割れた敷石：すみほど細かく割れる。細い線だけ
   {const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const h=c.getContext('2d');h.scale(2,2);
    bgCells(h,rnd,40,5,(e,v,x,y)=>{const d=Math.hypot(x-CX,y-CY),k=bgStep(190,300,d+(n(x*.012,y*.012,3)-.5)*170);return e<1.5?[62,52,48,.62*k]:e<3?[214,200,182,.14*k]:[52,44,44,v*.1*k];});g.drawImage(c,0,0,WIDTH,HEIGHT);}
   const LEAF=['#2a2c24','#48503a','#6c7650','#98a070'],DARK=['#1e1b20','#332f35','#4a4648','#656056'],VIO=['#2c2650','#463c78','#6a5e9e','#a298c8'],LAV=['#4a4058','#746684','#a094b0','#ccc0d6'],WHT=['#8c7c60','#dccca4','#f8ecd0','#fffaea'],ORA=['#64382c','#a4604a','#c88468','#e8b498'],PINK=['#75606c','#b89ba6','#dfc8ce','#f8ecec'],STONE=['#4a4256','#80748c','#aa9db0','#d8ccd6'],BARK=['#2a2230','#4a3d4e','#6c5a70','#94809a'];
   const leaf=(h,x,y,l,a,c,w=.3)=>{h.save();h.translate(x,y);h.rotate(a);bgCel(h,bgPolyPath(bgSpine([[0,0],[l*.42,-l*w],[l,0]],5).concat(bgSpine([[l,0],[l*.42,l*w],[0,0]],5))),c,l*.1,.9);h.strokeStyle=c[0];h.globalAlpha*=.6;h.lineWidth=.7;h.beginPath();h.moveTo(0,0);h.lineTo(l*.86,0);h.stroke();h.restore();};
   const star=(h,x,y,s,a,c,k=5,w=.36,eye='#f0cc6a')=>{h.save();h.translate(x,y);h.rotate(a);for(let i=0;i<k;i++){h.save();h.rotate(i*TAU/k);bgCel(h,bgPolyPath(bgSpine([[s*.1,0],[s*.52,-s*w],[s,0]],5).concat(bgSpine([[s,0],[s*.52,s*w],[s*.1,0]],5))),c,s*.12,.8);h.strokeStyle=c[1];h.lineWidth=.6;h.beginPath();h.moveTo(s*.1,0);h.lineTo(s*.7,0);h.stroke();h.restore();}h.fillStyle=eye;h.beginPath();h.arc(0,0,s*.17,0,TAU);h.fill();h.restore();};
   // 白百合：上を向いて開く。花びらの重なりと橙のしべ
   const lily=(h,x,y,s,a,c=WHT)=>{h.save();h.translate(x,y);h.rotate(a);const pt=(r,l,w)=>{h.save();h.rotate(r);bgCel(h,bgPolyPath(bgSpine([[0,s*.1],[-s*w,-s*.38*l],[-s*w*.55,-s*.76*l],[0,-s*l]],5).concat(bgSpine([[0,-s*l],[s*w*.7,-s*.72*l],[s*w,-s*.36*l],[0,s*.1]],5))),c,s*.12,1);h.strokeStyle=c[1];h.lineWidth=.8;h.beginPath();h.moveTo(0,0);h.lineTo(0,-s*.76*l);h.stroke();h.restore();};for(const [r,l,w] of [[-.42,1.02,.2],[.46,1.04,.2],[0,1.08,.24],[-1.1,1,.2],[1.12,1,.2],[-1.8,.7,.17],[1.84,.7,.17]])pt(r,l,w);h.fillStyle='rgba(150,170,80,.75)';h.beginPath();h.ellipse(0,-s*.06,s*.16,s*.2,0,0,TAU);h.fill();for(let i=0;i<5;i++){const q=(i-2)*.34,l=s*(.5+rnd()*.14);h.strokeStyle='#dcdc9a';h.lineWidth=1;h.beginPath();h.moveTo(0,-s*.05);h.lineTo(Math.sin(q)*l,-Math.cos(q)*l);h.stroke();h.fillStyle='#c8782c';h.beginPath();h.ellipse(Math.sin(q)*l,-Math.cos(q)*l,s*.07,s*.04,q,0,TAU);h.fill();}h.restore();};
   // 真珠のような丸い実（先に小さな白い芽）
   const pearl=(h,x,y,r,a=-.6,c=PINK)=>{bgMist(h,x,y,r*2.1,'#fff0ea',.3);h.strokeStyle='#a89c98';h.lineWidth=1.8;h.beginPath();h.moveTo(x+Math.sin(a)*r,y-Math.cos(a)*r);h.lineTo(x+Math.sin(a)*r*1.5,y-Math.cos(a)*r*1.5);h.stroke();star(h,x+Math.sin(a)*r*1.62,y-Math.cos(a)*r*1.62,r*.46,a,WHT,4,.4,'#ffffff');const P=new Path2D();P.arc(x,y,r,0,TAU);bgCel(h,P,c,r*.24,1.1);h.save();h.globalAlpha*=.8;bgCel(h,bgLoop([[x-r*.42,y+r*.06],[x-r*.1,y-r*.42],[x+r*.42,y-r*.2],[x+r*.4,y+r*.3],[x-r*.1,y+r*.44]]),['#8c7078','#b494a0','#caaab4','#ecd8dc'],r*.12,.8);h.restore();h.fillStyle='rgba(255,255,255,.95)';h.beginPath();h.ellipse(x-r*.42,y-r*.46,r*.22,r*.13,-.7,0,TAU);h.fill();};
   // 閉じた大きなつぼみ
   const bud=(h,x,y,s,a,c=LAV)=>{h.save();h.translate(x,y);h.rotate(a);bgCel(h,bgLoop([[-s*.85,s*.3],[-s*.8,-s*.6],[0,-s*1.05],[s*.8,-s*.6],[s*.85,s*.3],[0,s*.95]]),c,s*.2,1.2);for(const [u,q] of [[-.52,.22],[.52,.22],[0,.3]])bgCel(h,bgPolyPath(bgSpine([[u*s,-s*.92],[(u-q)*s,-s*.1],[u*.5*s,s*.82]],5).concat(bgSpine([[u*.5*s,s*.82],[(u+q)*s,-s*.1],[u*s,-s*.92]],5))),c,s*.1,.9);h.fillStyle=c[0];h.globalAlpha*=.6;h.beginPath();h.ellipse(0,-s*.88,s*.32,s*.09,0,0,TAU);h.fill();h.restore();};
   const orange=(h,x,y,s)=>{star(h,x,y,s,rnd()*TAU,ORA,5,.44,'#fff0b0');},viol=(h,x,y,w,q,m)=>{for(let i=0;i<m;i++)star(h,x+(rnd()-.5)*w,y+(rnd()-.5)*q,4+rnd()*3.4,rnd()*TAU,VIO,5,.4,'#e8d890');};
   const root=(h,p,w)=>bgCel(h,bgRibbon(p,t=>w*(1-t*.75)+.5),BARK,2,1);
   // 床に沈んだ影絵：歯車・枯れ枝・大きな枯れ葉
   bgDot(g,h=>{const D='#5d524c',shade=(P,c=D)=>{h.fillStyle=c;h.fill(P);},twig=(p,w,c)=>shade(bgRibbon(p,t=>w*(1-t*.8)+.8),c);
    for(const [x,y,s] of [[72,222,1],[552,498,.8]]){h.strokeStyle='#75675e';h.lineWidth=1.4;h.beginPath();h.arc(x,y,60*s,0,TAU);h.stroke();const p=[];for(let k=0;k<13;k++){const a=k*TAU/13;for(const [o,r] of [[-.15,32],[-.11,42],[.11,42],[.15,32]])p.push([x+Math.cos(a+o)*r*s,y+Math.sin(a+o)*r*s]);}shade(bgPolyPath(p),'#6d6058');h.strokeStyle='#857668';for(const r of [12,7]){h.beginPath();h.arc(x,y,r*s,0,TAU);h.stroke();}}
    h.strokeStyle='#75675e';h.beginPath();h.arc(556,214,52,0,TAU);h.stroke();for(let k=0;k<8;k++){const a=k*TAU/8,P=new Path2D();P.ellipse(556+Math.cos(a)*24,214+Math.sin(a)*24,13,9,a,0,TAU);shade(P,'#6d6058');}{const P=new Path2D();P.arc(556,214,15,0,TAU);shade(P,'#8d7c66');}
    twig([[626,292],[566,262],[520,226],[470,190],[424,176],[382,166]],11);twig([[506,214],[520,256],[508,296],[478,330]],8);twig([[520,256],[556,272],[566,306]],6);twig([[626,216],[584,230],[540,238]],7);twig([[480,196],[486,172],[512,150]],5);
    twig([[60,392],[70,436],[64,482],[86,520],[124,560],[136,584]],8);twig([[70,436],[96,450],[104,476]],5);twig([[64,482],[40,506],[30,540]],6);
    // 右下の大きな枯れた株
    shade(bgLoop([[476,470],[500,482],[540,470],[574,478],[596,500],[626,496],[626,592],[588,574],[552,560],[520,540],[492,506]]));for(const [x,y,r] of [[530,474,17],[556,466,17],[580,476,17],[600,494,16],[546,492,18],[572,500,18]]){const P=new Path2D();P.arc(x,y,r,0,TAU);shade(P,'#6b5e56');}twig([[492,504],[466,478],[462,462]],6);
    for(const [x,y,l,a] of [[126,304,48,.65],[232,622,30,-.5],[420,560,26,.4],[356,150,24,.2]]){const P=bgPolyPath(bgSpine([[-l/2,0],[-l*.05,-l*.27],[l/2,0]],6).concat(bgSpine([[l/2,0],[-l*.05,l*.24],[-l/2,0]],6)));h.save();h.translate(x,y);h.rotate(a);shade(P,'#665a4e');h.strokeStyle='#4e443e';h.lineWidth=1;h.beginPath();h.moveTo(-l/2,0);h.lineTo(l*.7,0);h.stroke();h.restore();}
   },{alpha:.64});
   // 透ける丸い実
   bgDot(g,h=>{for(const [x,y,r,a] of [[162,240,17,-.4],[162,480,17,-.4],[398,206,17,.6],[458,440,17,.6],[282,398,12,.3],[396,530,12,-.3]]){h.strokeStyle='#cdbbb2';h.lineWidth=2;h.beginPath();h.moveTo(x,y);h.lineTo(x+Math.sin(a)*r*1.9,y-Math.cos(a)*r*1.9);h.stroke();for(let i=0;i<4;i++){const q=a+(i-1.5)*.7;h.fillStyle='#ecdcd2';h.beginPath();h.arc(x+Math.sin(a)*r*2+Math.sin(q)*r*.24,y-Math.cos(a)*r*2-Math.cos(q)*r*.24,r*.2,0,TAU);h.fill();}h.fillStyle='#d3bfb6';h.beginPath();h.arc(x,y,r,0,TAU);h.fill();h.fillStyle='#d8a895';h.beginPath();h.arc(x,y,r*.7,0,TAU);h.fill();h.fillStyle='#e2b9a6';h.beginPath();h.arc(x-r*.1,y-r*.12,r*.52,0,TAU);h.fill();h.fillStyle='#7c6460';h.beginPath();h.ellipse(x-r*.12,y+r*.02,r*.16,r*.3,.4,0,TAU);h.fill();h.fillStyle='#fff4ea';h.beginPath();h.arc(x-r*.45,y-r*.45,r*.16,0,TAU);h.fill();}},{alpha:.55,crisp:0});
   // 手前と奥の暗い草むら：とがった草と丸い葉のかたまり
   bgDot(g,h=>{const T=[['#2f3128','#3b4031'],['#373d2d','#495238'],['#3d3631','#4e463e']],clump=(x,y,w,q)=>{for(let i=0;i<w*q/18;i++){const u=(rnd()+rnd()-1),v=rnd(),X=x+u*w*(1-v*.62),Y=y-v*q,c=T[rnd()*3|0];if(rnd()<.46){h.fillStyle=c[rnd()*2|0];h.fill(bgPolyPath([[X-2.4,Y+6],[X+(rnd()-.5)*9,Y-10-rnd()*13],[X+2.4,Y+6]]));}else leaf(h,X,Y,8+rnd()*9,rnd()*TAU,[c[0],c[0],c[1],v>.5?'#6a7449':'#565f42'],.34);}};
    clump(470,704,88,58);clump(450,664,18,64);clump(556,700,60,76);clump(112,704,84,66);clump(78,650,40,52);clump(150,650,16,46);clump(232,700,54,24);clump(368,700,46,22);clump(268,612,20,16);clump(206,560,14,12);
    clump(150,58,110,26);clump(470,58,110,24);clump(100,370,14,10);clump(420,96,20,20);for(let i=0;i<16;i++)star(h,70+rnd()*480,640+rnd()*56,3+rnd()*2.4,rnd()*TAU,['#5a5148','#8c8172','#b6a994','#d8ccb6'],5,.36,'#a08a50');},{alpha:.72});
   bgSoftLayer(g,16,h=>{h.strokeStyle='rgba(34,26,34,.74)';h.lineWidth=66;h.strokeRect(0,-4,WIDTH,HEIGHT+8);});
   // ---- 壁（左半分を描いて裏返す）----
   bgDot(g,h=>{
    const bunch=(x,y,w,q,m,c=VIO)=>{for(let i=0;i<m;i++)star(h,x+(rnd()-.5)*w,y+(rnd()-.5)*q,5+rnd()*3.6,rnd()*TAU,c,5,.36,'#cfc070');},sprig=(x,y,w,q,m,dir=null)=>{for(let i=0;i<m;i++)leaf(h,x+(rnd()-.5)*w,y+(rnd()-.5)*q,10+rnd()*8,dir===null?rnd()*TAU:dir+(rnd()-.5)*1.5,rnd()<.66?LEAF:DARK,.33);},ora=(x,y,s)=>star(h,x,y,s,rnd()*TAU,ORA,5,.44,'#8a3c28'),root=(p,w)=>bgCel(h,bgRibbon(p,t=>w*(1-t*.6)+.5),BARK,1.6,.8),slab=(p,c=STONE)=>bgCel(h,bgPolyPath(p),c,3,.9),glow=(x,y,r)=>{h.fillStyle='#ecc9cf';h.beginPath();h.arc(x,y,r*1.18,0,TAU);h.fill();pearl(h,x,y,r,.5);};
    // うすく開いた喇叭形の花
    const horn=(x,y,s,a,c=LAV)=>{h.save();h.translate(x,y);h.rotate(a);bgCel(h,bgPolyPath([[-s*.12,s*1.2],[-s*.3,s*.1],[-s*.8,-s*.5],[-s*.4,-s*.42],[-s*.25,-s*.86],[0,-s*.5],[s*.3,-s*.84],[s*.42,-s*.4],[s*.82,-s*.42],[s*.3,s*.12],[s*.12,s*1.2]]),c,s*.16,.8);h.strokeStyle=c[0];h.lineWidth=.8;h.beginPath();for(const u of [-.3,0,.32]){h.moveTo(u*s*.3,s*.5);h.lineTo(u*s,-s*.4);}h.stroke();h.restore();};
    // 下地
    {const p=[[-9,-9],[319,-9]];for(let x=316;x>44;x-=9)p.push([x,74+rnd()*10-Math.abs(x-190)*.04]);for(let y=74;y<668;y+=9)p.push([40+rnd()*8+4*Math.sin(y*.053),y]);for(let x=48;x<319;x+=9)p.push([x,HEIGHT-42-rnd()*9]);p.push([319,749],[-9,749]);bgCel(h,bgPolyPath(p),['#1b161c','#241e25','#302830','#443846'],2,0);}
    for(const p of [[[60,8],[96,44],[142,38],[178,64],[214,52]],[[118,70],[160,48],[206,74],[262,60],[312,70]],[[84,14],[130,26],[172,10],[206,24]],[[196,34],[236,64],[286,56],[314,62]],[[36,700],[92,712],[150,700],[212,716],[270,704],[316,712]],[[8,130],[42,150],[50,196],[38,240]],[[8,366],[42,388],[50,432],[38,478]],[[8,604],[42,622],[48,662]]])root(p,4.4);
    sprig(180,58,250,40,150);sprig(290,72,46,18,26);sprig(170,HEIGHT-30,270,26,96);for(let i=0;i<120;i++){const y=70+rnd()*630;leaf(h,30+rnd()*16,y,10+rnd()*8,(rnd()-.5)*1.9,rnd()<.68?LEAF:DARK,.33);}
    // 奥の壁：左から、薄紫の喇叭花・真珠の実・大きなつぼみ・つるの巻いた白いつぼみ・若葉
    horn(32,46,24,.35);horn(56,26,15,-.5,PINK);bunch(16,72,34,16,6);bunch(132,40,24,14,5);bunch(222,24,26,20,6);bunch(262,76,30,12,5);
    for(const [x,y,s] of [[178,66,17],[140,74,12]])bud(h,x,y,s,.1);bud(h,170,28,25,0);bud(h,206,48,15,.35);
    for(const [x,y,r] of [[90,34,17],[72,82,11],[134,84,12],[118,16,9]])glow(x,y,r);
    bud(h,254,30,36,0,['#7d6a72','#bca6ac','#ead9da','#fdf5f2']);for(const p of [[[218,8],[234,34],[258,44],[284,30],[294,4]],[[236,2],[250,26],[246,64]],[[276,4],[262,34],[272,62]]])root(p,3.4);bud(h,254,78,15,Math.PI,LAV);
    for(const [x,y] of [[108,62],[196,82],[62,62],[226,72],[150,14],[118,50]])ora(x,y,7+rnd()*2);for(const p of [[[36,58],[70,50],[104,62],[128,46],[160,30]],[[128,96],[150,74],[186,86],[214,64],[240,84]],[[196,4],[190,34],[204,58],[196,90]]])root(p,4.2);lily(h,84,68,23,.2);lily(h,208,70,20,-.5);star(h,160,88,7,.3,WHT,5,.36);star(h,230,88,6,.9,WHT,5,.36);
    for(let k=0;k<9;k++)leaf(h,310,72,20+rnd()*6,Math.PI*(1.04+k*.115),LEAF,.3);for(let k=0;k<5;k++)leaf(h,310,60,17,Math.PI*(.2+k*.15),LEAF,.32);
    // 左の壁：石板と花壇 → 大きなつぼみの茂み。くり返し
    for(const y of [62,299,536]){h.save();h.translate(0,y);
     sprig(36,176,30,110,30,0);
     // 薄紫の大きなつぼみの茂み（ここに石像は置かない）
     bud(h,14,190,21,.15);bud(h,36,168,12,.5,PINK);horn(14,150,15,.6);bunch(12,218,30,12,5);ora(34,196,7);glow(16,232,9);sprig(40,150,12,40,8,0);star(h,40,214,6,.2,WHT,5,.36);bunch(38,186,10,16,3);
     slab([[-4,98],[30,94],[44,108],[40,132],[18,140],[-4,136]],['#2c2632','#4e4454','#6c6072','#94869a']);slab([[-4,92],[16,96],[22,122],[-4,128]],['#4a4052','#7a6c80','#a092a6','#cabccc']);
     slab([[-4,2],[10,-6],[32,8],[28,30],[36,52],[24,66],[30,92],[-4,96]],['#6a5c70','#a493a8','#d3c6d2','#f3ebf0']);h.strokeStyle='#9c8ca0';h.lineWidth=1;h.beginPath();h.moveTo(10,-4);h.lineTo(12,18);h.lineTo(28,28);h.moveTo(12,18);h.lineTo(6,60);h.moveTo(6,60);h.lineTo(26,66);h.stroke();
     bunch(18,36,30,18,8);bunch(40,48,14,34,8);bunch(8,58,16,20,5,['#4a2450','#7a3f80','#a868a8','#d4a4cc']);ora(8,46,8);ora(20,60,7);ora(6,72,8);bud(h,40,32,8,.3);glow(39,16,12);
     root([[50,-6],[38,16],[46,44],[36,72],[48,104]],3.6);root([[4,150],[26,142],[40,160],[34,188],[48,212]],3.8);lily(h,31,84,22,.15);for(let k=0;k<4;k++)leaf(h,32,92,14,[.4,1.2,2,2.8][k],LEAF,.22);for(let i=0;i<20;i++){const u=20+rnd()*22,v=98+rnd()*15;h.fillStyle=i%3?'#e0b050':'#c8743c';h.beginPath();h.arc(u,v,1.9,0,TAU);h.fill();}h.restore();}
    // 手前の壁
    bunch(120,712,60,14,10);bunch(226,712,46,14,8);bud(h,32,690,23,.1);bud(h,170,728,22,0);bud(h,252,728,28,0,['#7d6a72','#bca6ac','#ead9da','#fdf5f2']);for(const p of [[[222,748],[240,722],[258,702]],[[284,748],[266,722],[250,706]]])root(p,3);for(const [x,y,r] of [[78,722,14],[210,728,10],[128,734,11]])glow(x,y,r);for(const [x,y] of [[102,732],[196,712],[150,708],[232,736]])ora(x,y,7);star(h,104,704,7,.4,WHT,5,.36);star(h,206,704,6,.1,WHT,5,.36);lily(h,64,700,14,.4);for(let k=0;k<9;k++)leaf(h,310,738,20+rnd()*6,-Math.PI*(k*.125),LEAF,.3);
   },{mirror:1});
   // 奥は暗く、つぼみと実は淡く光る
   {const s=g.createLinearGradient(0,0,0,24);s.addColorStop(0,'rgba(14,10,16,.8)');s.addColorStop(1,'rgba(14,10,16,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,24);}
   g.save();g.globalCompositeOperation='screen';for(const m of [0,1])for(const [x,y,r] of [[90,34,34],[72,82,24],[134,84,24],[39,78,24],[39,315,24],[39,552,24],[78,722,26],[254,30,44]])bgMist(g,m?WIDTH-x:x,bgTopY(y),r,'#f4c8d0',.3);bgMist(g,CX,CY-20,260,'#ffeed8',.16);g.restore();
   bgGrain(g,rnd,4);bgVignette(g,'rgba(26,16,28,.24)',.55);
  }
 },
 // 裁断所（モンストのディヴィジョンのステージを参考に・12/28）：暗い赤茶の方眼の布の床に、切り落とした布きれ（しま・水玉・葉の柄・まだら）と縫い目の線が散らばる。床に黒く裂けた布。壁は左右対称に、赤い布の巻物・筒・しわの寄った布の山
 cutting:{
  base(g,rnd){
   const n=bgNoise(rnd);
   // 床：小さな四角の並ぶ布目
   bgPixels(g,(x,y)=>{const a=n(x*.008,y*.008,4),e=Math.max(Math.abs(x-310)/310,Math.abs(y-370)/370),d=x%6<3&&y%6<3,k=1.08-bgStep(.55,1,e)*.5+(a-.5)*.3;const c=d?[98,42,41]:[50,34,33];return [c[0]*k,c[1]*k,c[2]*k];});
   // 縫い目：赤くふちどられた暗い短い線
   const dash=(h,x,y,l,a,w=5.4)=>{h.save();h.translate(x,y);h.rotate(a);h.lineCap='round';h.strokeStyle='rgba(10,4,6,.5)';h.lineWidth=w+1.6;h.beginPath();h.moveTo(-l/2+w/2,2);h.lineTo(l/2-w/2,2.4);h.stroke();h.strokeStyle='#4e2224';h.lineWidth=w;h.beginPath();h.moveTo(-l/2+w/2,0);h.quadraticCurveTo(0,-1,l/2-w/2,0);h.stroke();h.strokeStyle='#a8504a';h.lineWidth=w*.3;h.beginPath();h.moveTo(-l/2+w/2,-w*.22);h.quadraticCurveTo(0,-w*.22-1,l/2-w/2,-w*.22);h.stroke();h.restore();},seam=(h,p,l=13,gap=7,w=4.4,close=1)=>{for(let i=0;i<p.length-(close?0:1);i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(L/(l+gap))),t=Math.atan2(b[1]-a[1],b[0]-a[0]);for(let k=0;k<m;k++){const u=(k+.5)/m;dash(h,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,L/m-gap+w*.4,t+(rnd()-.5)*.12,w);}}};
   // 布きれ：形・色・柄
   const cloth=(h,x,y,r,a,sides,c,pat,o={})=>{const p=[];for(let i=0;i<sides;i++){const q=a+i*TAU/sides,s=r*(o.even?1:.8+rnd()*.36);p.push([x+Math.cos(q)*s*(o.sx||1),y+Math.sin(q)*s*(o.sy||1)]);}{const q=[];for(let i=0;i<sides;i++){const A=p[i],B=p[(i+1)%sides],L=Math.hypot(B[0]-A[0],B[1]-A[1]),m=Math.max(4,L/5|0);for(let k=0;k<m;k++){const u=k/m,b=Math.sin(u*Math.PI)*r*.07*(i&1?1:-1);q.push([A[0]+(B[0]-A[0])*u-(B[1]-A[1])/L*b+(rnd()-.5)*1.6,A[1]+(B[1]-A[1])*u+(B[0]-A[0])/L*b+(rnd()-.5)*1.6]);}}var P=bgPolyPath(q);}for(const [o,e] of [[7,.2],[4.5,.3],[2.4,.45]]){h.save();h.translate(o*.6,o);h.fillStyle='rgba(8,3,5,'+e+')';h.fill(P);h.restore();}h.fillStyle=c[0];h.fill(P);h.save();h.clip(P);h.translate(x,y);h.rotate(a);h.fillStyle=h.strokeStyle=c[1];const R=r*1.4;
     if(pat==='stripe'){for(let u=-R;u<R;u+=r*.4)h.fillRect(-R,u,R*2,r*.18);h.fillStyle=c[2]||c[1];h.beginPath();h.arc(r*.72,r*.1,r*.42,0,TAU);h.fill();}
     else if(pat==='dot')for(let u=-R;u<R;u+=5)for(let v=-R;v<R;v+=5){h.beginPath();h.arc(u+(Math.round(v/5)&1)*2.5,v,1.3,0,TAU);h.fill();}
     else if(pat==='leaf')for(let u=-R;u<R;u+=22)for(let v=-R;v<R;v+=17){const w=u+(Math.round(v/17)&1)*11;h.save();h.translate(w,v);h.rotate(.5);h.fillStyle=c[1];h.beginPath();h.ellipse(0,0,3.6,8.6,0,0,TAU);h.fill();h.fillStyle=c[2]||c[0];h.beginPath();h.ellipse(0,1,1.6,5,0,0,TAU);h.fill();h.restore();}
     else if(pat==='node'){h.lineWidth=1.6;const q=[];for(let k=0;k<5;k++)q.push([(rnd()-.5)*r*1.5,(rnd()-.5)*r*1.5]);h.beginPath();q.forEach(([u,v],k)=>k?h.lineTo(u,v):h.moveTo(u,v));h.stroke();for(const [u,v] of q){h.fillStyle=c[2]||c[1];h.beginPath();h.arc(u,v,3.6+rnd()*3,0,TAU);h.fill();h.stroke();}}
     else if(pat==='web'){h.lineWidth=1.4;for(let k=0;k<7;k++){h.beginPath();h.moveTo(-r*.2,r*.1);h.lineTo(Math.cos(k*.9)*R,Math.sin(k*.9)*R);h.stroke();}for(let k=1;k<4;k++){h.beginPath();h.arc(-r*.2,r*.1,r*.34*k,0,TAU);h.stroke();}}
     else if(pat==='vert')for(let u=-R;u<R;u+=4)h.fillRect(-R,u,R*2,1.6);
     else if(pat==='cloud'){h.globalAlpha=.5;for(let u=-R;u<R;u+=17)for(let v=-R;v<R;v+=17){const w=u+(Math.round(v/17)&1)*8.5;h.beginPath();for(let k=0;k<8;k++){const q=k*TAU/8,e=k&1?1.6:5.4;h.lineTo(w+Math.cos(q)*e,v+Math.sin(q)*e);}h.closePath();h.fill();}h.globalAlpha=1;}
     {const s0=h.createLinearGradient(-r,-r,r,r);s0.addColorStop(0,'rgba(255,170,150,.12)');s0.addColorStop(.5,'rgba(255,196,176,0)');s0.addColorStop(1,'rgba(14,3,8,.5)');h.fillStyle=s0;h.fillRect(-R,-R,R*2,R*2);}
     // しわ：暗い谷とそばの明るい山
     for(let k=0;k<4;k++){const u=(rnd()-.5)*r*1.5,v=(rnd()-.5)*r*1.5,q=rnd()*TAU,l=r*(.5+rnd()*.7),b=(rnd()-.5)*r*.4;for(const [o,cc,w] of [[0,'rgba(16,4,8,.3)',r*.1],[r*.07,'rgba(255,190,170,.13)',r*.06]]){h.strokeStyle=cc;h.lineWidth=w;h.lineCap='round';h.beginPath();h.moveTo(u+o,v+o);h.quadraticCurveTo(u+Math.cos(q)*l*.5-Math.sin(q)*b+o,v+Math.sin(q)*l*.5+Math.cos(q)*b+o,u+Math.cos(q)*l+o,v+Math.sin(q)*l+o);h.stroke();}}
     h.restore();bgStipple(h,P,[x-r*1.2,y-r*1.2,r*2.4,r*2.4],r*r*.05,['rgba(20,8,12,.5)','rgba(255,190,190,.16)'],rnd,1.6);h.strokeStyle='rgba(22,6,10,.8)';h.lineWidth=1.3;h.stroke(P);h.lineWidth=.8;for(let k=0;k<r*.4;k++){const i=rnd()*sides|0,A=p[i],B=p[(i+1)%sides],u=rnd(),X=A[0]+(B[0]-A[0])*u,Y=A[1]+(B[1]-A[1])*u,q=Math.atan2(Y-y,X-x)+(rnd()-.5);h.strokeStyle=c[rnd()<.5?0:1];h.beginPath();h.moveTo(X,Y);h.quadraticCurveTo(X+Math.cos(q)*4,Y+Math.sin(q)*4,X+Math.cos(q+.5)*8,Y+Math.sin(q+.5)*8);h.stroke();}if(o.seam)seam(h,p.map(([u,v])=>[x+(u-x)*1.06,y+(v-y)*1.06]),12,5,4);};
   bgFlat(g,.9,.7,h=>{
    // 裂けた布の黒いぎざぎざ
    for(const [x,y,s,a] of [[176,560,1,0],[452,356,.8,2.6],[250,420,.7,1.2]]){h.save();h.translate(x,y);h.rotate(a);const p=[];for(let k=0;k<18;k++){const q=k*TAU/18,r=k&1?34+rnd()*14:62+rnd()*52;p.push([Math.cos(q)*r*s*1.3,Math.sin(q)*r*s]);}const P=bgPolyPath(p);h.fillStyle='#2c1c1e';h.fill(P);h.strokeStyle='#4e2626';h.lineWidth=1.6;h.stroke(P);seam(h,p.map(([u,v])=>[u*.72,v*.72]),10,6,3.4);h.restore();}
    for(const [x,y,l,a] of [[92,126,24,1.0],[122,308,22,-.9],[330,108,24,.9],[296,196,22,-.8],[66,250,24,.8],[262,236,24,.8],[410,140,24,-1],[438,286,22,.7],[548,152,24,.9],[566,330,24,-.7],[204,472,22,-1],[338,430,24,-1.1],[388,344,22,.9],[84,560,24,.9],[330,596,24,.5],[404,650,24,-.6],[540,600,24,.7],[246,622,22,-.9],[470,236,22,.2],[326,250,22,.25],[148,410,22,.3]])dash(h,x,y,l,a);
    const M=['#5b3030','#432222','#7a4040'];
    cloth(h,104,152,44,.2,4,['#51302f','#6e3a40','#3f2430'],'leaf');cloth(h,446,162,62,.86,4,['#5e2b2c','#753736','#4a2024'],'cloud',{even:1,seam:1});
    cloth(h,88,240,40,.35,5,['#703234','#8a4244'],'web');cloth(h,262,166,31,.3,5,['#7c4450','#4d2c44','#6c3f62'],'node');cloth(h,216,238,60,-.32,5,['#4e3040','#3d2434','#5c3a4a'],'cloud',{even:1,seam:1});
    cloth(h,402,262,58,-.55,4,['#6e2529','#3a2024','#33191e'],'stripe',{sx:1.25});cloth(h,306,310,68,.62,4,['#642d2e','#773838','#532428'],'cloud',{even:1,seam:1});cloth(h,556,254,38,.5,5,['#4a2a2c','#653236'],'dot');
    cloth(h,190,344,54,.45,4,['#5a3132','#79403e','#40211f'],'leaf');cloth(h,514,352,44,1,5,['#61292c','#7a3a3a'],'dot');
    cloth(h,104,398,31,.7,4,['#7a434a','#5b3050','#84505e'],'node');cloth(h,346,410,54,.1,4,['#5b2224','#371a1d','#2c1518'],'stripe',{sx:1.3});cloth(h,168,440,62,-.28,5,['#4d2f3e','#3c2332','#5b3848'],'cloud',{even:1,seam:1});cloth(h,428,430,68,.78,4,['#66292a','#7b3634','#51211f'],'cloud',{even:1,seam:1});
    cloth(h,528,452,40,.3,4,['#53302f','#6c3a40','#3c2230'],'leaf');cloth(h,474,558,64,-.5,4,['#6c2327','#37191d','#2e151a'],'stripe',{sx:1.2});cloth(h,560,540,50,.2,5,['#47292e','#5a343c'],'cloud',{seam:1});
    cloth(h,398,632,34,.5,5,['#75373f','#92464a'],'web');cloth(h,522,640,24,.4,4,['#7b4049','#a05358'],'web');cloth(h,116,548,46,.3,4,['#5a2a2c','#6d3536'],'dot');
    const B=['#4f7384','#3a5866','#7f9fab'];cloth(h,402,136,18,.2,4,B,'cloud');cloth(h,468,556,17,.3,4,B,'cloud');cloth(h,254,286,22,.6,4,['#5a5058','#48404a'],'vert');cloth(h,118,488,20,.5,4,['#5d5058','#493d46'],'vert');cloth(h,310,104,15,.4,4,['#55606a','#444e58'],'vert');
    for(const [x,y,a] of [[144,300,.2],[474,308,1.9],[286,540,.9],[430,492,2.6]])cloth(h,x,y,9,a,3,['#a25a5a','#8a4848'],'');
   });
   bgRelief(g,n,.03,.5,[10,2,6],[232,130,116]);
   bgSoftLayer(g,13,h=>{h.strokeStyle='rgba(6,2,3,.94)';h.lineWidth=74;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   const RED=['#240407','#6a0f14','#ac2428','#e8584e'],PNK=['#34060e','#8c182c','#c83048','#f07888'],ROSE=['#30100f','#7a3432','#b45a54','#e89c90'],WINE=['#180406','#3c0a10','#66161c','#9a3030'],PLUM=['#1c0c14','#46202e','#744050','#a87480'];
   bgMirror(g,h=>{
    // 巻いた布・筒：(x0,y0) の端が開いて見える
    const tube=(x0,y0,x1,y1,r,c,pat='',open=1,hole='#160507')=>{const L=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0),P=new Path2D();P.rect(0,-r,L,r*2);h.save();h.translate(x0,y0);h.rotate(a);const down=Math.cos(a)>=0?1:-1;for(let i=0;i<8;i++){const u=-1+i/4,l=.62+.5*(-u*down)-.55*u*u;h.fillStyle=l>.78?c[3]:l>.4?c[2]:l>-.05?c[1]:c[0];h.fillRect(0,-r+i*r/4,L,r/4+.6);}
      if(pat==='leaf'){h.save();h.clip(P);for(let i=0;i<L*r/40;i++){h.fillStyle=i%3?c[3]:c[0];h.beginPath();h.ellipse(rnd()*L,(rnd()*2-1)*r,5,2,.35,0,TAU);h.fill();}h.restore();}
      if(pat==='net'){h.save();h.clip(P);h.strokeStyle=c[0];h.lineWidth=1;for(let i=0;i<L*r/26;i++){const u=rnd()*L,v=(rnd()*2-1)*r;h.beginPath();for(let k=0;k<6;k++){const q=k*TAU/6;h.lineTo(u+Math.cos(q)*6,v+Math.sin(q)*4.6);}h.closePath();h.stroke();h.fillStyle='#ffd8cc';h.fillRect(u+5,v,2.4,1.8);}h.restore();}
      if(pat==='band'){h.fillStyle=c[0];for(let u=L*.22;u<L;u+=L*.3)h.fillRect(u,-r,3,r*2);h.fillStyle=c[3];for(let u=L*.22;u<L;u+=L*.3)h.fillRect(u+3,-r,1.2,r*2);}
      if(pat==='dot'){h.save();h.clip(P);h.fillStyle=c[1];for(let i=0;i<L*r/34;i++){h.beginPath();h.arc(rnd()*L,(rnd()*2-1)*r,2.4,0,TAU);h.fill();}h.restore();}
      bgStipple(h,P,[0,-r,L,r*2],L*r*.16,[c[0],c[1],c[1],c[3]],rnd,1);h.fillStyle='rgba(12,2,4,.62)';h.fillRect(L-3,-r,3,r*2);if(open){h.fillStyle=c[3];h.beginPath();h.ellipse(0,0,r*.62,r*1.04,0,0,TAU);h.fill();h.fillStyle=hole;h.beginPath();h.ellipse(0,0,r*.5,r*.88,0,0,TAU);h.fill();h.fillStyle=c[0];h.beginPath();h.ellipse(r*.1,r*.24*down,r*.34,r*.56,0,0,TAU);h.fill();}h.strokeStyle='rgba(18,2,4,.75)';h.lineWidth=1;h.stroke(P);h.restore();};
    // しわの寄った布の塊
    const wad=(x,y,s,c,m=4,flip=1)=>{const H=s*(.5+m*.42),p=[[x-s*1.3,y-H*.5],[x-s*.2,y-H*.62],[x+s*.55,y-H*.5],[x+s*.98,y-H*.22],[x+s*.8,y+H*.02],[x+s*1.02,y+H*.26],[x+s*.6,y+H*.5],[x-s*.3,y+H*.6],[x-s*1.3,y+H*.5]],P=bgLoop(p);bgPaint(h,P,c,s*.2,1.5);h.save();h.clip(P);for(let k=0;k<m+3;k++){const v=y-H*.52+k*H/(m+2),b=s*(.1+rnd()*.3);for(const [o,w,cc,a] of [[0,s*.13,c[0],.75],[s*.09,s*.1,c[3],.5],[s*.2,s*.05,c[1],.7]]){h.globalAlpha=a;h.fillStyle=cc;h.fill(bgRibbon([[x-s*1.4,v+o+s*.24],[x-s*.4,v+o+b*.2],[x+s*.3,v+o-b],[x+s*1.1,v+o-b*.2]],t=>w*Math.sin(Math.PI*(.1+t*.85))));}}h.globalAlpha=1;h.strokeStyle=c[0];h.lineWidth=.9;for(let i=0;i<s*.7;i++){const u=x-s+rnd()*s*2,v=y-H*.5+rnd()*H;h.globalAlpha=.4;h.beginPath();h.moveTo(u,v);h.quadraticCurveTo(u+5,v-3,u+9+rnd()*6,v-2);h.stroke();}h.restore();};
    h.fillStyle='#120305';h.fillRect(0,0,310,64);h.fill(bgPolyPath([[0,60],[310,60],[310,92],[226,94],[196,78],[150,92],[100,86],[66,94],[30,120],[0,130]]));h.fillRect(0,100,26,600);h.fillRect(0,HEIGHT-30,310,30);
    // 奥：折り重なる布・網目の布・筒の山
    {const S=[[0,0],[60,10],[40,60],[30,110],[0,116]],P=bgPolyPath(S);h.fillStyle='#7c1c1e';h.fill(P);bgStipple(h,P,[0,0,64,116],160,['#4a0c10','#a83234','#92282a'],rnd);}
    tube(176,20,176,62,17,ROSE,'',0);tube(214,14,206,66,15,RED,'band',0);{h.fillStyle='#d8484c';h.fillRect(160,36,44,10);h.fillStyle='#ffb8b0';for(let k=0;k<4;k++)h.fillRect(163+k*11,38,6,3);}
    tube(54,30,150,34,20,RED,'leaf');tube(26,42,66,66,12,ROSE,'net');tube(62,54,140,46,20,PNK,'leaf',0);tube(92,82,150,40,19,PNK,'net',0);tube(130,32,214,66,14,WINE,'dot',0);tube(144,28,206,50,9,ROSE,'',0);
    tube(36,58,96,94,27,RED,'leaf',0);tube(38,60,60,72,30,RED,'',1);tube(66,84,96,76,17,WINE,'band');tube(110,86,188,72,13,RED,'dot');tube(200,42,238,58,12,PLUM,'dot');tube(236,30,262,72,14,ROSE,'');tube(198,86,222,58,8,ROSE,'');tube(178,92,206,80,6,PLUM,'',0);
    // 奥の中央：台に積んだ筒
    h.fillStyle='#080203';h.fillRect(226,40,84,50);tube(310,18,310,62,18,RED,'');tube(260,18,274,58,13,ROSE,'');tube(226,58,318,58,11,ROSE,'band',0);tube(228,74,318,74,12,RED,'band',0);tube(228,86,318,86,7,WINE,'',0);tube(248,84,282,34,8,ROSE,'');
    // 左の壁：しわの布・筒・樽形・赤い巻物。くり返し
    for(const y of [104,341,578]){h.save();h.translate(0,y);if(y<560){wad(18,196,34,RED,4);wad(8,172,24,ROSE,2);}
     wad(17,24,31,RED,4);tube(30,2,6,20,11,ROSE,'dot',0);tube(52,30,20,56,7.5,RED,'',0);tube(34,96,6,134,20,PNK,'',0);tube(39,92,6,104,11,PLUM,'dot');{const P=bgLoop([[-6,96],[12,92],[24,104],[34,120],[36,142],[22,154],[-6,158]]);bgPaint(h,P,PNK,6,1);bgStipple(h,P,[0,92,38,66],200,['#a01c3a','#ff9cae','#c02848'],rnd,1);}
     tube(42,122,14,132,9.5,WINE,'');tube(43,142,10,152,9,RED,'');tube(44,158,4,168,9,PLUM,'band');h.restore();}
    // 手前：樽・筒・手をつないだ紙の人形
    {const P=bgPolyPath([[0,690],[56,686],[120,700],[196,694],[310,698],[310,748],[0,748]]);h.fillStyle='#7c1a1e';h.fill(P);bgStipple(h,P,[0,686,310,60],900,['#3a080c','#a83236','#54101a','#c84a4a'],rnd,1.2);}
    h.fillStyle='#c0403e';h.fillRect(256,704,60,26);h.fillStyle='#f0a094';for(const x of [277,310]){h.beginPath();h.arc(x,709,3.4,0,TAU);h.fill();h.fillRect(x-1.8,711,3.6,10);h.fillRect(x-16,712.6,32,2.4);h.fillRect(x-4,719,2.8,9);h.fillRect(x+1.2,719,2.8,9);}
    tube(70,720,130,704,10,WINE,'dot');tube(134,728,190,700,12,RED,'leaf',0);tube(168,702,164,744,9,ROSE,'');tube(230,694,226,744,13,RED,'');tube(262,738,284,700,9,ROSE,'');tube(300,734,310,734,11,RED,'');tube(100,736,64,744,10,RED,'');
    {const P=bgPolyPath([[4,668],[44,664],[50,690],[34,722],[0,730]]);bgPaint(h,P,ROSE,8,1);bgStipple(h,P,[0,660,52,70],220,['#30100f','#7a3432','#e89c90'],rnd,1);h.strokeStyle='#5a201e';h.beginPath();h.moveTo(28,684);h.lineTo(40,706);h.moveTo(18,690);h.lineTo(10,722);h.stroke();}h.fillStyle='#d08478';h.beginPath();h.ellipse(24,668,23,17,.14,0,TAU);h.fill();h.fillStyle='#140406';h.beginPath();h.ellipse(24,668,20.5,14.6,.14,0,TAU);h.fill();
   },rnd,.11);
   // 端の赤い照り返しと奥の暗がり
   g.save();g.globalCompositeOperation='lighter';for(const x of [0,WIDTH])for(const y of [150,250,390,480,620])bgMist(g,x,y,56,'#ff2040',.24);g.restore();
   {const s=g.createLinearGradient(0,0,0,24);s.addColorStop(0,'rgba(8,2,3,.86)');s.addColorStop(1,'rgba(8,2,3,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,24);}
   bgGrain(g,rnd,5);bgVignette(g,'rgba(8,2,4,.3)',.55);
  }
 },
 // 食の祭壇（モンストのアビニベーシャのステージを参考に・12/28）：えんじ色の敷物に、橙に光る円と線の祭壇の図形。床には暗く沈んだ料理の影と赤いしみ。
 //   壁は左右対称にごちそうの山：ハンバーガー、ご飯、果物、グラタン、骨付き肉、鍋、苺のケーキ、綿あめ、中央に大きな丸焼きの皿
 feast:{
  base(g,rnd){
   const n=bgNoise(rnd);
   bgPixels(g,(x,y)=>{const a=n(x*.007,y*.007,4),f=n(x*.5,y*.5,2)-.5,e=Math.hypot((x-310)/330,(y-370)/400),c=bgMix(bgMix([62,11,30],[44,10,32],bgStep(.35,.7,a)),[34,12,16],bgStep(.6,1.15,e)),k=1+f*.1+((x+y)&1?.03:-.03);return [c[0]*k,c[1]*k,c[2]*k];});
   // 暗い料理の影：床に沈む巨大な皿・茂み・骨・しずく
   const blob=(h,x,y,r,cs,m,q=.8)=>{const s=h.createRadialGradient(x,y,r*.2,x,y,r*1.25);s.addColorStop(0,'rgba(6,2,8,.6)');s.addColorStop(1,'rgba(6,2,8,0)');h.fillStyle=s;h.fillRect(x-r*1.3,y-r*1.3,r*2.6,r*2.6);const L=[];for(let i=0;i<m*1.5;i++){const a=rnd()*TAU,d=Math.sqrt(rnd())*r;L.push([x+Math.cos(a)*d,y+Math.sin(a)*d*q,a]);}L.sort((a,b)=>a[1]-b[1]);for(const [u,v,a] of L){const l=r*(.2+rnd()*.16),c=cs[rnd()*cs.length|0];h.save();h.translate(u,v);h.rotate(a);const P=bgPolyPath(bgSpine([[-l,0],[0,-l*.62],[l,0]],5).concat(bgSpine([[l,0],[0,l*.62],[-l,0]],5)));bgPaint(h,P,['#160a16',c,c,'#a08060'],l*.1,1);h.strokeStyle='rgba(10,4,12,.5)';h.lineWidth=.8;h.beginPath();h.moveTo(-l*.8,0);h.lineTo(l*.8,0);h.stroke();h.restore();}};
   bgFlat(g,.6,.7,h=>{
    const plate=(x,y,rx,ry,a)=>{h.save();h.translate(x,y);h.rotate(a);for(const [k,c] of [[1,'#2c1c34'],[.93,'#3d2840'],[.8,'#2a1830'],[.74,'#34203a']]){h.fillStyle=c;h.beginPath();h.ellipse(0,0,rx*k,ry*k,0,0,TAU);h.fill();}h.strokeStyle='#4c3450';h.lineWidth=1;for(let k=0;k<30;k++){const q=k*TAU/30;h.beginPath();h.moveTo(Math.cos(q)*rx*.82,Math.sin(q)*ry*.82);h.lineTo(Math.cos(q)*rx*.96,Math.sin(q)*ry*.96);h.stroke();}h.restore();};
    plate(478,584,82,72,.2);blob(h,496,578,40,['#8a4430','#a05434','#6c3028'],60);{const P=bgPolyPath([[410,512],[438,502],[486,596],[474,628],[446,626]]);bgPaint(h,P,['#22080e','#3c0f18','#5e1720','#742430'],5,1);h.fillStyle='#2a0a12';for(let k=0;k<4;k++)for(let j=0;j<3;j++)h.fillRect(428+k*9+j*7,534+k*19-j*4,5,8);}bgPaint(h,bgLoop([[430,508],[452,498],[472,520],[478,546],[466,554],[452,534]]),['#4a3a1c','#6e5826','#94803a','#b0a050'],5,1);h.strokeStyle='#5a1c28';h.lineWidth=3;for(const [a,b,c,d] of [[452,604,484,692],[484,590,520,680],[470,570,494,640]]){h.beginPath();h.moveTo(a,b);h.lineTo(c,d);h.stroke();}
    plate(110,196,66,40,-.1);blob(h,112,180,42,['#6a3a2c','#8a4a30','#74482c','#54381f'],70);blob(h,84,262,46,['#3c5040','#304236','#4c5c42'],70);blob(h,214,302,42,['#4a6428','#3a5022','#60782e'],80,1);for(const [x,y] of [[196,310],[226,286],[238,322]]){h.fillStyle='#7a201c';h.beginPath();h.arc(x,y,5,0,TAU);h.fill();}{const P=bgPolyPath([[188,256],[202,250],[212,300],[200,304]]);h.fillStyle='#2c2440';h.fill(P);h.fillStyle='#8a5a28';for(let k=0;k<4;k++)h.fillRect(193+k*2,260+k*10,3,4);}
    blob(h,530,268,46,['#5c4c3c','#4a4434','#3c3056','#6a5840'],80);blob(h,560,230,30,['#30203e','#261a34'],36);blob(h,250,380,44,['#4a2470','#3a1c5a','#5e2e88'],46,.6);blob(h,100,470,30,['#2c1622','#381a20'],36);
    for(const [x,y,l,a] of [[206,220,54,-.95],[88,410,36,.3],[132,404,28,.3],[156,500,42,.9],[166,494,42,-.8],[420,300,40,-.7]]){h.strokeStyle='#22101a';h.lineWidth=6;h.beginPath();h.moveTo(x-Math.cos(a)*l/2,y-Math.sin(a)*l/2);h.lineTo(x+Math.cos(a)*l/2,y+Math.sin(a)*l/2);h.stroke();}h.strokeStyle='#1e0e18';h.lineWidth=2;for(let k=0;k<7;k++){const a=2.4+k*.26;h.beginPath();h.moveTo(420,536);h.lineTo(420+Math.cos(a)*44,536+Math.sin(a)*44);h.stroke();}for(const r of [16,28,38]){h.beginPath();h.arc(420,536,r,2.4,4);h.stroke();}
    for(const [x,y,s] of [[390,606,13],[60,610,10],[212,174,9],[452,246,10],[262,642,8]]){h.fillStyle='#320a3a';h.beginPath();h.arc(x,y,s,0,TAU);h.fill();h.fill(bgPolyPath([[x-s*.6,y-s*.6],[x-s*.3,y-s*2],[x+s*.6,y-s*.6]]));}
   });
   // 赤いしみ
   bgFlat(g,.75,.7,h=>{const st=(x,y,r,a,q=.6)=>{h.save();h.translate(x,y);h.rotate(a);const p=[];for(let i=0;i<9;i++){const t=i*TAU/9;p.push([Math.cos(t)*r,Math.sin(t)*r*q]);}h.fill(bgShag(p,r*.24,rnd,[.7,0],7));h.restore();};h.fillStyle='#7c1d22';for(const [u,v,l,q,e] of [[60,430,62,-.35,9],[72,446,50,-.2,7],[52,416,40,-.5,6]])h.fill(bgRibbon([[u-l*.3,v-l*Math.sin(q)*.2],[u+l*.3,v+Math.sin(q)*l*.4],[u+l,v+Math.sin(q)*l]],t=>e*(1-t*.9)*(.7+rnd()*.7)));st(150,272,15,.2);h.fillStyle='#8a2420';for(const [x,y,r,a] of [[52,452,11,.4],[320,484,8,-.4],[356,518,7,.6],[348,400,9,.9],[520,344,10,-.3],[460,336,7,1],[232,600,8,.2],[388,222,7,-.6],[116,362,8,.5],[300,628,6,0]])st(x,y,r,a);});
   bgRelief(g,n,.028,.5,[14,0,16],[226,90,96]);
   // 祭壇の図形：にじむ赤い光と、橙の線
   {const L=h=>{const arc=(x,y,r,a=0,b=TAU)=>{h.beginPath();h.arc(x,y,r,a,b);h.stroke();},ln=(...p)=>{h.beginPath();p.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.stroke();},e=.115;for(const [y,A,B] of [[300,1,1],[524,1,1]]){arc(310,y,82);const N=-Math.PI/2,S=Math.PI/2;arc(310,y,96,N+e,S-e);arc(310,y,96,S+e,N+TAU-e);}
     for(const x of [299,321]){ln([x,128],[x,205]);ln([x,395],[x,429]);ln([x,619],[x,690]);}arc(310,52,76,-.2,Math.PI+.2);arc(310,52,92,-.2,Math.PI+.2);arc(310,772,92,Math.PI,TAU);arc(310,772,76,Math.PI,TAU);
     for(const d of [-1,1]){const X=u=>310+d*u;for(const [x,y,r] of [[128,140,22],[128,140,11],[172,300,17],[122,368,20],[204,350,30],[170,536,17],[206,440,11],[198,484,38],[204,664,11],[122,590,26]])arc(X(x),y,r);ln([X(76),104],[X(112),126]);ln([X(96),300],[X(155),300]);ln([X(74),342],[X(108),354]);ln([X(96),536],[X(153),536]);ln([X(206),451],[X(206),470]);ln([X(204),653],[X(204),630]);ln([X(72),586],[X(98),580]);}};
    g.save();g.globalCompositeOperation='lighter';bgSoftLayer(g,5,h=>{h.strokeStyle='rgba(170,30,34,.42)';h.lineWidth=6;L(h);});g.restore();bgFlat(g,.78,.7,h=>{h.strokeStyle='#5a2414';h.lineWidth=3.4;h.save();h.translate(.8,1.4);L(h);h.restore();h.strokeStyle='#b8702e';h.lineWidth=2.2;L(h);h.strokeStyle='#f0c078';h.lineWidth=.7;h.save();h.translate(-.4,-.5);L(h);h.restore();h.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){h.globalAlpha=rnd()*.7;h.beginPath();h.ellipse(rnd()*WIDTH,rnd()*HEIGHT,2+rnd()*7,1+rnd()*2,rnd()*TAU,0,TAU);h.fill();}});}
   bgSoftLayer(g,14,h=>{h.strokeStyle='rgba(16,3,12,.86)';h.lineWidth=74;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   const WOOD=['#2e140c','#5e2e18','#965226','#d08a42'],WHITE=['#58464c','#988680','#cdbeac','#f4e8d4'],BRED=['#4a240c','#8a4a16','#c47a26','#f0b452'],MEAT=['#3c1414','#743030','#a84a46','#d47c6c'],GR=['#1c2c12','#38501f','#5c7a2c','#93ae48'],PINK=['#4a1a2a','#96445a','#c87686','#ecb0b0'],SOUP=['#5a200a','#9c4212','#d8742a','#ffb65a'];
   bgMirror(g,h=>{
    const ell=(x,y,rx,ry,c,d=3,w=.9)=>{const P=new Path2D();P.ellipse(x,y,rx,ry,0,0,TAU);bgPaint(h,P,c,d,w);return P;},spk=(P,x,y,w,q,m,c,s=1.1)=>bgStipple(h,P,[x,y,w,q],m,c,rnd,s),dish=(x,y,rx,ry,c=WHITE)=>{h.fillStyle='rgba(18,4,12,.85)';h.beginPath();h.ellipse(x,y+3,rx*1.03,ry*1.04,0,0,TAU);h.fill();ell(x,y,rx,ry,c,2);ell(x,y-1,rx*.86,ry*.8,['#8a7a72','#a89888','#c8b8a6','#d8c8b4'],2,.6);},broc=(x,y,r)=>{for(let k=0;k<7;k++){const a=k*TAU/7;ell(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.5,r*.5,r*.46,GR,1.4,.5);}ell(x,y-r*.2,r*.56,r*.5,GR,1.6,.5);};
    const burger=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);ell(0,30,34,12,BRED,4);h.fillStyle='#c0a83a';h.fill(bgShag([[-34,20],[0,16],[34,20],[34,26],[0,30],[-34,26]],4,rnd,[0,.4],2));ell(0,16,35,8,['#4a0a18','#8c1428','#c02a3c','#e85a5c'],2);ell(0,9,34,9,['#22100a','#40200f','#5e3318','#80502a'],3);const P=bgPolyPath(bgSpine([[-36,4],[-32,-18],[-14,-34],[14,-34],[32,-18],[36,4]],6).concat(bgSpine([[36,4],[18,12],[-18,12],[-36,4]],4)));bgPaint(h,P,BRED,7,1);spk(P,-36,-34,72,46,260,['#8a4a16','#d88e34','#e8a848','#a45e1c'],1);h.fillStyle='#ffe9b8';for(const [u,v] of [[-18,-20],[-4,-26],[10,-22],[22,-14],[-24,-8],[2,-13]]){h.beginPath();h.ellipse(u+2,v+1,2.6,1.5,u*.05,0,6.3);h.fill();}h.restore();};
    const rice=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);ell(0,14,34,17,['#3a2226','#6e4a4c','#a47c74','#d0a898'],4);const P=bgLoop([[-30,10],[-24,-12],[-8,-28],[8,-28],[24,-12],[30,10],[0,18]]);bgPaint(h,P,['#8a5a3c','#d0a070','#f4dcae','#fff8e0'],6,1);spk(P,-30,-28,60,46,170,['#c88a4c','#fffbe8','#e8b878','#ffffff'],2);h.restore();};
    const fruit=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);ell(0,8,36,17,['#2a1418','#54303a','#7c5058','#a87c78'],3);for(const [u,v,r,c] of [[-22,4,11,['#1c2414','#38461f','#5a6c34','#8a9c54']],[24,2,10,['#24143c','#3c2460','#5c3c84','#8a68b0']],[-14,-8,11,['#4c1430','#8a2c50','#bc5070','#e88c9c']],[14,-6,11,['#3a1c10','#6c3a20','#98602f','#c49058']],[2,6,12,['#4a0818','#90142c','#d0284a','#ff6878']],[2,-15,11,['#4a1838','#8c3c64','#bc6c90','#e8a4b8']],[17,8,9,['#243014','#4a5e24','#7a9040','#b0c068']],[-8,13,8,['#24143c','#402864','#604488','#8c70b0']]])ell(u,v,r,r,c,3,.7);h.restore();};
    const gratin=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);dish(0,0,38,24);ell(0,-1,32,18,['#8a5a34','#c49058','#e8c088','#f8dcac'],2,.5);for(const [u,v,r] of [[-20,-6,8],[4,-10,8],[20,2,8],[-8,9,8],[16,-10,6],[-24,6,6]])broc(u,v,r);for(let i=0;i<13;i++){const a=rnd()*TAU,d=Math.sqrt(rnd());bgPaint(h,bgPolyPath([[Math.cos(a)*d*26-3,Math.sin(a)*d*14-2],[Math.cos(a)*d*26+4,Math.sin(a)*d*14-3],[Math.cos(a)*d*26+4,Math.sin(a)*d*14+2],[Math.cos(a)*d*26-3,Math.sin(a)*d*14+3]]),['#8a5214','#d49434','#f8cc70','#fff0b8'],1.4,.5);}h.restore();};
    const ham=(x,y,s,f=1)=>{h.save();h.translate(x,y);h.scale(s*f,s);bgPaint(h,bgPolyPath([[-36,-8],[34,-14],[40,18],[-32,26]]),['#4a2a20','#8a6248','#b89070','#dcb894'],3,1);const P=bgLoop([[-34,-10],[-10,-20],[18,-16],[32,-2],[28,14],[4,18],[-20,10],[-34,4]]);bgPaint(h,P,MEAT,6,1);spk(P,-34,-20,66,40,90,['#743030','#c46858','#8c3a38'],1.4);h.fillStyle='#e8b088';h.beginPath();h.ellipse(-22,-6,5,4,0,0,TAU);h.fill();bgPaint(h,bgLoop([[6,-6],[20,-8],[28,0],[24,10],[8,10]]),['#5a201c','#8a3830','#c06050','#e89080'],2,.7);h.restore();};
    const melon=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);dish(0,10,36,24,['#3a4438','#7c8674','#b4b89c','#dcdcbc']);const P=ell(0,-4,26,24,['#1e2a10','#3e5220','#66802e','#a0b04a'],5);h.save();h.clip(P);h.strokeStyle='#2c3c18';h.lineWidth=2;for(let k=-2;k<3;k++){h.beginPath();h.ellipse(k*7,-4,8+Math.abs(k)*3,24,0,-1.4,1.4);h.stroke();}bgPaint(h,bgPolyPath([[-26,-14],[-14,-22],[-2,-16],[4,-20],[8,-8],[2,-2],[8,6],[-4,10],[-10,18],[-24,8]]),['#5a1418','#902428','#c04440','#e47868'],3,1);h.restore();for(const [a,b,c,d] of [[-20,-40,-14,-12],[10,-42,12,-16],[-34,14,-14,22],[22,-12,20,20],[-8,8,2,28]]){h.strokeStyle='#4c2c30';h.lineWidth=5;h.beginPath();h.moveTo(a,b);h.lineTo(c,d);h.stroke();h.strokeStyle='#94706c';h.lineWidth=2.6;h.stroke();}h.restore();};
    const pot=(x,y,s,f=1)=>{h.save();h.translate(x,y);h.scale(s*f,s);h.fillStyle='rgba(20,4,10,.8)';h.beginPath();h.ellipse(0,22,36,14,0,0,TAU);h.fill();const P=bgLoop([[-36,-6],[36,-6],[36,14],[20,30],[-20,30],[-36,14]]);bgPaint(h,P,WOOD,7,1);spk(P,-36,-6,72,36,160,['#5e2e18','#c07838','#7a4020'],1.1);ell(0,-6,36,15,BRED,3);ell(0,-6,30,11,SOUP,3,.7);for(const [u,v] of [[-14,-8],[-2,-3],[8,-9],[17,-5]])ell(u,v,5,3.6,['#7a2a0c','#c05a20','#f09a44','#ffd890'],1.2,.5);h.fillStyle='#5a7a2a';h.fillRect(-8,-11,4,3);h.fillRect(12,-3,4,3);h.strokeStyle='#4a3a34';h.lineWidth=4;h.beginPath();h.moveTo(14,-8);h.lineTo(34,-28);h.stroke();h.strokeStyle='#c8b098';h.lineWidth=2;h.stroke();h.restore();};
    const cake=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);ell(0,34,40,13,WHITE,3);const P=bgLoop([[-34,-12],[0,-26],[34,-12],[38,14],[32,34],[0,40],[-32,34],[-38,14]]);bgPaint(h,P,PINK,8,1);spk(P,-38,-26,76,66,200,['#b0606e','#e0a0a0','#9c4c60','#d48c90'],1.4);bgPaint(h,bgPolyPath(bgSpine([[-36,-8],[-14,-24],[14,-24],[36,-8],[34,8],[25,2],[18,16],[8,4],[-2,20],[-12,4],[-22,14],[-30,2],[-36,8]],4)),['#844050','#c88088','#e8b8b0','#fae4d4'],4,.9);h.strokeStyle='#8a3024';h.lineWidth=5;h.beginPath();h.moveTo(-12,-52);h.lineTo(-6,-14);h.stroke();h.strokeStyle='#e07850';h.lineWidth=2.4;h.stroke();for(const [u,v] of [[10,-26],[24,-18]])bgPaint(h,bgLoop([[u-6,v-5],[u,v-8],[u+6,v-5],[u+3,v+5],[u-3,v+5]]),['#5a0814','#a8162a','#e83c44','#ff9080'],2,.7);h.restore();};
    const puff=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);bgPaint(h,bgPolyPath([[-20,8],[20,8],[14,38],[-14,38]]),MEAT,4,1);h.fillStyle='#f0d8c0';for(const u of [-12,-2,8])h.fillRect(u,12,4,24);for(let i=0;i<17;i++){const a=rnd()*TAU,d=Math.sqrt(rnd());ell(Math.cos(a)*d*22,-6+Math.sin(a)*d*14,9,8,['#886458','#bc9c86','#e4d0b4','#fff4e0'],2.4,.6);}bgPaint(h,bgLoop([[-12,-10],[2,-4],[14,-12],[8,2],[-4,4]]),['#6a3a14','#a06428','#cc9040','#f0c070'],2,.7);h.restore();};
    const ramen=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);bgPaint(h,bgLoop([[-32,-4],[32,-4],[26,22],[-26,22]]),['#1c1430','#3a2c54','#685a80','#a094ac'],4,1);ell(0,-4,32,12,WHITE,2);ell(0,-4,27,9,['#5a2c10','#a05c20','#d89440','#f8d080'],2,.6);h.strokeStyle='#ffe6a0';h.lineWidth=1.2;for(let k=0;k<6;k++){h.beginPath();h.arc(-14+k*5,-4,5,.3,2.6);h.stroke();}ell(10,-7,6,4,WHITE,1,.5);h.strokeStyle='#8a3020';h.lineWidth=2.4;h.beginPath();h.moveTo(-26,-22);h.lineTo(12,-6);h.moveTo(-22,-26);h.lineTo(16,-10);h.stroke();h.restore();};
    // 敷物のふちと暗い食卓
    h.fillStyle='#1a0610';h.fillRect(0,0,310,66);h.fill(bgPolyPath([[0,60],[310,60],[310,78],[190,86],[60,92],[34,110],[30,700],[0,700]]));
    {const P=bgRibbon([[-10,46],[60,24],[130,30],[200,8],[320,4]],()=>9);bgPaint(h,P,WOOD,4,1);bgStipple(h,P,[0,0,310,60],240,['#5e2e18','#c88a44','#7a4020'],rnd,1.2);}
    ramen(144,18,.95);melon(66,36,1);rice(148,48,.94);fruit(206,38,.94);burger(16,44,1.08);ham(124,80,.86);gratin(200,78,.98);
    // 中央の大皿と杯
    dish(310,74,84,26);for(let i=0;i<64;i++){const a=rnd()*Math.PI,x=310-Math.cos(a)*74*(.84+rnd()*.2),y=70+Math.sin(a)*21;bgPaint(h,bgLoop([[x-5,y-3],[x+4,y-5],[x+6,y+3],[x-3,y+5]]),[GR,GR,['#24183c','#443068','#6c5094','#9c80c0'],['#6a3010','#b05c1c','#e8943c','#ffd080']][rnd()*4|0],1.6,.5);}
    {const C=['#3a1808','#8a4212','#c87a26','#f6c468'],G=(P,b,d=8)=>{bgPaint(h,P,C,d,1.6);bgStipple(h,P,b,90,['#6a2c0a','#e8a448','#a4581a'],rnd,1.8);},E=(x,y,a,b)=>{const P=new Path2D();P.ellipse(x,y,a,b,0,0,TAU);return P;};
     G(bgLoop([[262,-4],[238,2],[230,22],[238,42],[254,48],[252,30],[268,14]]),[226,-6,46,56],6);G(E(310,30,62,48),[248,-18,64,96],15);h.save();h.clip(E(310,30,62,48));for(const [x,y,l] of [[266,6,26],[262,20,34],[280,-6,20]]){h.strokeStyle='rgba(84,32,8,.5)';h.lineWidth=2.4;h.beginPath();h.moveTo(x,y);h.quadraticCurveTo(x+l*.5,y-5,x+l,y+2);h.stroke();h.strokeStyle='rgba(255,220,140,.5)';h.lineWidth=1.2;h.beginPath();h.moveTo(x+1,y+3);h.quadraticCurveTo(x+l*.5,y-2,x+l,y+5);h.stroke();}const s=h.createRadialGradient(310,4,2,310,8,44);s.addColorStop(0,'rgba(255,240,190,.6)');s.addColorStop(1,'rgba(255,240,190,0)');h.fillStyle=s;h.fillRect(250,-20,70,60);h.restore();
     for(const [x,y] of [[227,42],[224,50]])bgPaint(h,E(x,y,5,4.6),WHITE,2,1.1);bgPaint(h,bgRibbon([[228,46],[246,52]],()=>3),WHITE,2,1.1);G(bgPolyPath(bgSpine([[238,48],[256,40],[280,42],[298,56],[296,72],[276,78],[256,70],[240,56],[238,48]],6)),[236,38,64,42],8);h.strokeStyle='rgba(255,240,196,.7)';h.lineWidth=2.4;h.lineCap='round';h.beginPath();h.moveTo(258,46);h.quadraticCurveTo(272,44,284,52);h.stroke();}
    bgPaint(h,bgPolyPath([[228,76],[242,76],[240,88],[248,98],[222,98],[230,88]]),WOOD,2.4,.9);ell(235,62,14,15,['#1c2c24','#3a5648','#648270','#a8c0a0'],4);h.fillStyle='rgba(230,244,220,.7)';h.beginPath();h.ellipse(230,55,3,5,.5,0,TAU);h.fill();
    // 左の壁：肉・ケーキ・鍋・綿あめ・椀。くり返し
    ham(20,112,.8);
    for(const y of [150,387,624]){h.save();h.translate(0,y);dish(14,18,34,16,WOOD);ell(16,8,22,14,BRED,4);h.strokeStyle='#f0d890';h.lineWidth=3;h.lineCap='round';for(const u of [2,11,20]){h.beginPath();h.moveTo(u,3);h.lineTo(u+7,11);h.stroke();}if(y<620){pot(12,146,.98);puff(18,190,.92);}cake(12,72,1);if(y<620){h.strokeStyle='#6a2c14';h.lineWidth=5;h.beginPath();h.arc(14,122,28,Math.PI,TAU);h.stroke();h.strokeStyle='#c4783a';h.lineWidth=2.4;h.stroke();ramen(22,222,.72);}h.restore();}
    // 手前：木の食卓・サラダの皿・白い城のケーキ
    {const P=bgRibbon([[-10,742],[60,726],[150,724],[230,712],[320,708]],()=>13);bgPaint(h,P,WOOD,5,1);bgStipple(h,P,[0,700,310,50],420,['#5e2e18','#d89a50','#7a4020'],rnd,1.3);}h.fillStyle='#1a0610';h.fillRect(200,734,110,8);burger(24,718,.86);gratin(134,720,.92);ham(78,732,.6);for(let i=0;i<9;i++)ell(196+i*13,734,8,7,[MEAT,PINK,BRED][i%3],2,.6);
    cake(310,704,.78);
   },rnd,.11);
   {const s=g.createLinearGradient(0,0,0,24);s.addColorStop(0,'rgba(10,3,8,.86)');s.addColorStop(1,'rgba(10,3,8,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,24);}
   g.save();g.globalCompositeOperation='lighter';for(const [x,y,r,a] of [[310,30,100,.16],[20,220,60,.16],[600,220,60,.16],[20,457,60,.16],[600,457,60,.16],[134,720,60,.12],[486,720,60,.12]])bgMist(g,x,y,r,'#ff9a4a',a);g.restore();
   bgGrain(g,rnd,5);bgVignette(g,'rgba(10,2,10,.3)',.55);
  }
 },
 // 監獄（モンストのプレデビオルのステージを参考に・12/28）：深い緑の大きな石畳に、こげ茶の毛皮の敷物が広がる。床に骨・つる草・小さなたき火の跡。
 //   壁は左右対称に、苔とわらの束、絡む根、緑の炎の松明、骨、奥には暗い檻の柵とわら屋根、手前にとげの付いた梁
 prison:{
  base(g,rnd){
   const n=bgNoise(rnd),TOP={a:40,b:124,d:50}; // 檻の柵が長いので、奥の壁は縮め方を変える
   bgPixels(g,(x,y)=>{const a=n(x*.007,y*.007,3),e=Math.hypot((x-310)/330,(y-380)/420),c=bgMix(bgMix([24,42,38],[34,56,48],bgStep(.3,.72,a)),[13,24,24],bgStep(.55,1.15,e)),k=1;return [c[0]*k,c[1]*k,c[2]*k];});
   // 石畳：段ごとに幅のちがう角の丸い大きな石。目地は暗く、石のふちは擦れて少し明るい
   bgFlat(g,.7,.7,h=>{for(let y=30,row=0;y<720;row++){const q=50+rnd()*34;for(let x=10-rnd()*50;x<620;){const w=52+rnd()*62,j=()=>(rnd()-.5)*7,P=bgLoop([[x+5+j(),y+5+j()],[x+w/2,y+3+j()/2],[x+w-5+j(),y+5+j()],[x+w-3+j()/2,y+q/2],[x+w-5+j(),y+q-5+j()],[x+w/2,y+q-3+j()/2],[x+5+j(),y+q-5+j()],[x+3+j()/2,y+q/2]]),v=rnd();h.fillStyle=v<.3?'#21392f':v<.6?'#263f38':v<.85?'#1e3432':'#2c473c';h.fill(P);h.save();h.clip(P);h.lineWidth=3;h.strokeStyle='#38574a';h.save();h.translate(1.4,1.8);h.stroke(P);h.restore();h.strokeStyle='#12211f';h.save();h.translate(-1.2,-1.4);h.stroke(P);h.restore();h.restore();h.save();h.clip(P);{const e=h.createLinearGradient(x,y,x+w*.4,y+q);e.addColorStop(0,'rgba(150,196,160,.2)');e.addColorStop(.45,'rgba(150,196,160,0)');e.addColorStop(1,'rgba(2,8,8,.5)');h.fillStyle=e;h.fillRect(x,y,w,q);}h.restore();h.strokeStyle='#0a1312';h.lineWidth=2.6;h.stroke(P);
      bgStipple(h,P,[x,y,w,q],w*q*.012,['#1a2f2a','#33523f','#2e4a40'],rnd,1.4);if(rnd()<.34){h.strokeStyle='#12201e';h.lineWidth=1.3;h.beginPath();let X=x+w*(.2+rnd()*.6),Y=y+4;h.moveTo(X,Y);for(let k=0;k<4;k++)h.lineTo(X+=(rnd()-.5)*18,Y+=q*.2);h.stroke();}x+=w;}y+=q;}});
   // 毛皮の敷物・縞の丸太・骨・つる草・たき火
   bgFlat(g,.95,.7,h=>{
    // 毛皮：ふちのやわらかい影、外へ流れる長い毛、中は向きのそろった毛の束
    const rug=(p,c,c2,len=9)=>{const s=bgShag(p,len,rnd,[.1,.35],1);for(const [o,a] of [[10,.2],[6,.3],[3,.4]]){h.save();h.translate(o*.5,o);h.fillStyle='rgba(4,8,8,'+a+')';h.fill(s);h.restore();}h.fillStyle=c;h.fill(s);let a=1e9,b=1e9,A=0,B=0;for(const [x,y] of p){a=Math.min(a,x);b=Math.min(b,y);A=Math.max(A,x);B=Math.max(B,y);}const q=bgSpine([...p,p[0]],16),X0=(a+A)/2,Y0=(b+B)/2;bgHairs(h,add=>{for(const [x,y] of q)for(let k=0;k<2;k++){const t=Math.atan2(y-Y0,x-X0)+(rnd()-.5)*.9,l=len*(.8+rnd()*1.2);add(c2[rnd()*c2.length|0],1+rnd()*.8,P=>{P.moveTo(x-Math.cos(t)*6,y-Math.sin(t)*6);P.quadraticCurveTo(x+Math.cos(t)*l*.5,y+Math.sin(t)*l*.5,x+Math.cos(t+.4)*l,y+Math.sin(t+.4)*l+2);});}});
     h.save();h.clip(s);h.lineCap='round';h.globalAlpha=.75;bgHairs(h,add=>{for(let i=0;i<(A-a)*(B-b)/34;i++){const x=a+rnd()*(A-a),y=b+rnd()*(B-b),v=n(x*.02,y*.02,3),t=1.2+(v-.5)*3.4,l=9+rnd()*10,w=n(x*.05+9,y*.05,2);add(w>.58?'#4a3a2a':c2[rnd()*c2.length|0],.9+rnd()*1.2,P=>{P.moveTo(x,y);P.quadraticCurveTo(x+Math.cos(t)*l*.5,y+Math.sin(t)*l*.5,x+Math.cos(t+.5)*l,y+Math.sin(t+.5)*l);});}});h.globalAlpha=1;const e=h.createRadialGradient(X0,Y0,20,X0,Y0,Math.max(A-a,B-b)*.62);e.addColorStop(0,'rgba(150,120,80,.12)');e.addColorStop(1,'rgba(4,2,2,.5)');h.fillStyle=e;h.fillRect(a-20,b-20,A-a+40,B-b+40);h.restore();},F=['#1c1712','#3a2e24','#14100c','#463828'];
    // 縞の丸太
    {const P=bgRibbon([[336,238],[400,244],[446,222],[474,186]],()=>18),st=['#2c2a1c','#37341f'];h.fillStyle=st[0];h.fill(P);h.save();h.clip(P);h.strokeStyle='#474327';h.lineWidth=7;for(let k=0;k<13;k++){h.beginPath();h.moveTo(326+k*15,272-k*3);h.lineTo(344+k*15,196-k*3);h.stroke();}h.restore();h.strokeStyle='#14150f';h.lineWidth=1.6;h.stroke(P);}
    rug([[222,132],[300,120],[400,122],[496,130],[512,160],[486,196],[420,204],[380,192],[330,214],[262,206],[222,176]],'#2a241e',F);
    rug([[176,186],[236,176],[300,190],[332,232],[328,292],[296,338],[236,346],[190,326],[160,276],[156,220]],'#2f2720',F);
    rug([[176,316],[250,300],[330,292],[400,306],[452,346],[456,420],[440,494],[392,548],[310,566],[226,552],[166,500],[150,430],[152,360]],'#28231d',F,11);
    rug([[92,584],[150,570],[212,584],[232,620],[206,656],[136,662],[88,636]],'#211e1a',F);rug([[446,570],[506,560],[546,590],[536,640],[486,660],[444,630]],'#251f1c',F);
    {const P=new Path2D();P.ellipse(226,258,22,17,.3,0,TAU);h.fillStyle='#17201c';h.fill(P);h.strokeStyle='#3b3127';h.lineWidth=2;h.stroke(P);}
    const bone=(x,y,l,a,c='#5c6656')=>{h.save();h.translate(x,y);h.rotate(a);h.fillStyle=h.strokeStyle='#101817';h.lineWidth=7;h.beginPath();h.moveTo(-l/2,0);h.lineTo(l/2,0);h.stroke();h.fillStyle=h.strokeStyle=c;h.lineWidth=3.6;h.beginPath();h.moveTo(-l/2,0);h.lineTo(l/2,0);h.stroke();for(const s of [-1,1])for(const t of [-1,1]){h.beginPath();h.arc(s*l/2,t*2.6,3,0,TAU);h.fill();}h.restore();};
    bone(528,196,30,.5);bone(516,214,24,-.7);bone(104,400,26,.9);bone(338,626,28,-.2);bone(356,638,20,.8);bone(566,420,22,1.2);bone(76,520,18,.2);
    const vine=(x,y,s,f=1)=>{h.strokeStyle='#4c5c2c';h.lineWidth=3;h.beginPath();h.moveTo(x,y);h.quadraticCurveTo(x+f*8*s,y-10*s,x+f*3*s,y-24*s);h.stroke();for(const [u,v,a] of [[5,-9,.5],[6,-16,-2.4],[3,-24,-1.2]]){const P=new Path2D();P.ellipse(x+f*u*s+Math.cos(a)*6*s,y+v*s+Math.sin(a)*6*s,7*s,3*s,a,0,TAU);h.fillStyle='#5a6c32';h.fill(P);}};
    vine(170,214,1);vine(246,164,.9,-1);vine(176,528,1.1);vine(292,560,.8,-1);vine(440,300,.9);vine(94,346,.8);vine(536,506,1,-1);vine(410,660,.8);
    for(const [x,y,s] of [[128,452,.9],[498,374,.8],[560,650,.9]]){h.fillStyle='#17302c';for(let k=0;k<7;k++){const a=-Math.PI+k*Math.PI/6;h.fill(bgPolyPath([[x-4,y],[x+Math.cos(a)*28*s,y+Math.sin(a)*24*s],[x+4,y]]));}}
    // たき火の跡
    h.strokeStyle='#171511';h.lineWidth=5;for(const [a,b,c,d] of [[528,504,562,520],[562,502,528,522],[530,514,564,510]]){h.beginPath();h.moveTo(a,b);h.lineTo(c,d);h.stroke();}h.strokeStyle='#4a4030';h.lineWidth=2.4;for(const [a,b,c,d] of [[528,503,562,519],[562,501,528,521]]){h.beginPath();h.moveTo(a,b);h.lineTo(c,d);h.stroke();}h.fillStyle='#5e7c34';h.fill(bgLoop([[534,502],[538,484],[545,466],[552,482],[558,502],[546,510]]));h.fillStyle='#94a852';h.fill(bgLoop([[540,502],[545,484],[551,502],[546,507]]));
   });
   bgShade(g,n,.6,[2,8,8],[150,200,160]);
   g.save();g.globalCompositeOperation='lighter';bgMist(g,546,490,70,'#7cb040',.34);for(const [x,y] of [[60,310],[560,310],[60,545],[560,545],[70,100],[550,100]])bgMist(g,x,y,120,'#2c9a68',.16);g.restore();
   bgSoftLayer(g,16,h=>{h.strokeStyle='rgba(2,8,8,.92)';h.lineWidth=78;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   const MOSS=['#111a10','#2c3c28','#4c6040','#7c9060'],STRAW=['#17150e','#38331f','#5c5434','#857b52'],TEAL=['#0a1616','#17302e','#26483f','#3f6a58'],BONE=['#20241f','#4a5046','#767c6a','#a2a68e'],ROOT=['#0a0e10','#1c2426','#364040','#5c6860'],IRON=['#0a0c0e','#1c2224','#343e3e','#5a6864'];
   const flames=[[42,82,1],[40,300,1],[40,537,1],[36,700,1.5]];
   bgMirror(g,h=>{
    const tuft=(x,y,w,q,c,m,lean=0)=>{const p=[];for(let i=0;i<10;i++){const a=i*TAU/10;p.push([x+Math.cos(a)*w,y+Math.sin(a)*q]);}const P=bgShag(p,w*.36,rnd,[lean,.5],2);bgPaint(h,P,c,w*.3,.9);h.save();h.clip(P);bgHairs(h,add=>{for(let i=0;i<m;i++){const u=x+(rnd()*2-1)*w,v=y+(rnd()*2-1.2)*q,l=q*(.3+rnd()*.5);add(c[rnd()<.4?0:rnd()<.5?1:3],1.2,P=>{P.moveTo(u,v);P.quadraticCurveTo(u+lean*l*.2+(rnd()-.5)*4,v+l*.6,u+lean*l*.6+(rnd()-.5)*8,v+l);});}},80);h.restore();};
    const spiky=(x,y,s,a0,a1,m,c=TEAL)=>{for(let k=0;k<m;k++){const a=a0+(a1-a0)*k/(m-1)+(rnd()-.5)*.14,l=s*(.75+rnd()*.45),u=Math.cos(a),v=Math.sin(a);bgPaint(h,bgPolyPath([[x-v*3.6,y+u*3.6],[x+u*l*.5-v*5,y+v*l*.5+u*5],[x+u*l,y+v*l],[x+u*l*.5+v*4,y+v*l*.5-u*4],[x+v*3.6,y-u*3.6]]),c,1.8,.8);}},root=(p,w,c=ROOT)=>bgPaint(h,bgRibbon(p,t=>w*(1-t*.6)+.6),c,1.8,.9),bone=(x,y,l,a)=>{h.save();h.translate(x,y);h.rotate(a);const P=new Path2D();P.addPath(bgPolyPath([[-l/2,-2.4],[l/2,-2.4],[l/2,2.4],[-l/2,2.4]]));for(const s of [-1,1])for(const t of [-1,1]){const Q=new Path2D();Q.arc(s*l/2,t*2.8,3.6,0,TAU);P.addPath(Q);}h.strokeStyle='#10140f';h.lineWidth=2.4;h.stroke(P);h.fillStyle=BONE[2];h.fill(P);h.fillStyle=BONE[3];h.fillRect(-l/2,-2,l,1.4);h.restore();};
    const torch=(x,y,s)=>{h.save();h.translate(x,y);h.scale(s,s);bgPaint(h,bgPolyPath([[-3,4],[3,4],[2,40],[-2,40]]),IRON,1.4,.9);bgPaint(h,bgPolyPath([[-10,-2],[10,-2],[7,9],[-7,9]]),IRON,2,.9);for(const u of [-10,10])bgPaint(h,bgPolyPath([[u-1.6,2],[u*1.3,-10],[u+1.6,2]]),IRON,1,.7);for(const [k,c] of [[1,'#1c7a4a'],[.8,'#36c070'],[.58,'#8cf08c'],[.34,'#f0ffc0']])h.fill((h.fillStyle=c,bgLoop([[-9*k,-3],[-10*k,-13*k],[-4*k,-22*k],[-3*k,-36*k],[4*k,-25*k],[9*k,-14*k],[8*k,-3]])));h.restore();};
    // 奥の壁：石の暗がり・丸い紋・ぼろ布・檻の柵
    h.fillStyle='#070d0d';h.fillRect(0,0,310,112);h.fillStyle='#142624';h.fillRect(0,0,310,62);for(let y=2,r=0;y<62;y+=15,r++)for(let x=-10+(r&1)*16;x<310;x+=34){h.fillStyle=['#18302c','#1c3631','#152a28'][rnd()*3|0];h.fillRect(x,y,32,13);h.fillStyle='#27463d';h.fillRect(x+1,y,30,1.4);}
    for(const [x,y,r] of [[66,42,33],[172,30,19]])for(const [k,c] of [[1,'#0a1414'],[.92,'#2a4440'],[.74,'#0f1c1c'],[.66,'#1e3634'],[.42,'#0a1414'],[.34,'#35554c']]){h.fillStyle=c;h.beginPath();h.arc(x,y,r*k,0,TAU);h.fill();}h.fillStyle='#0a1414';h.fill(bgPolyPath([[66,18],[74,42],[66,66],[58,42]]));
    h.fillStyle='#050909';h.fillRect(40,68,270,44);for(const x of [98,126,152,178,204,230,256,280,303]){const P=bgPolyPath([[x-4,60],[x+4,60],[x+3.4,114],[x+6,120],[x-6,120],[x-3.4,114]]);bgPaint(h,P,IRON,2,1);h.fillStyle='#5a6864';h.fillRect(x-4,84+rnd()*14,8,2);}
    h.fillStyle='#b02850';for(const [x,y] of [[112,76],[140,82],[166,74],[190,84],[216,78],[244,92],[268,90],[291,98]]){h.beginPath();h.arc(x,y,2.6,0,TAU);h.fill();}h.fillStyle='#ff8ca8';for(const [x,y] of [[112,76],[166,74],[216,78],[268,90]])h.fillRect(x-1,y-1.4,1.6,1.6);
    for(let k=0;k<5;k++){const x=84+k*30;bgPaint(h,bgPolyPath([[x-19,50],[x+19,50],[x+13,66],[x+8,60],[x+3,82+(k&1)*7],[x-4,62],[x-9,72],[x-13,58]]),['#0b1212','#1e2c2a','#32443e','#4e645a'],2.4,1);}bgPaint(h,bgRibbon([[60,50],[130,54],[200,48],[250,54]],()=>5),IRON,2,1);for(const x of [96,132,168,204,236])spiky(x,50,15,-2.2,-.9,3,IRON);
    // 中央のわら屋根
    tuft(310,30,88,34,STRAW,560);for(let k=0;k<17;k++){const x=226+k*5.4;bgPaint(h,bgPolyPath([[x-4.6,42],[x+4.6,42],[x+2,72+rnd()*16],[x-1.6,66]]),STRAW,1.6,.8);}for(let k=0;k<26;k++){const x=214+k*4,q=k<4?8:12;bgPaint(h,bgPolyPath([[x-3,112],[x+3,112],[x+(rnd()-.5)*8,112+q+rnd()*7]]),MOSS,1,.7);}
    // 左の壁：苔の束・根・とげの葉・骨・松明。くり返し
    h.fillStyle='#070d0c';h.fillRect(0,90,32,620);
    for(const y of [68,305,542]){h.save();h.translate(0,y);
     spiky(14,44,34,-1.1,1.3,7);spiky(12,214,32,-1,1.2,7);tuft(14,96,24,34,MOSS,120,.3);tuft(8,142,26,30,STRAW,120,.4);tuft(22,170,17,24,MOSS,80,.3);root([[-6,22],[26,38],[36,74],[22,112],[30,150],[44,176]],6);root([[-6,196],[24,186],[40,206],[34,236]],5);root([[6,60],[30,86],[40,120],[34,140]],4,['#0a0e18','#1c2440','#34406c','#a08a4a']);bone(24,60,24,.8);bone(30,128,22,-.5);bone(18,190,24,.3);for(const v of [80,110,146,182])spiky(34,v,13,-.7,.7,3,ROOT);
     h.restore();}
    tuft(10,96,24,22,MOSS,80,.3);spiky(36,106,28,-.4,1.5,6);
    // 手前：とげの梁・炎のそばの巻いた角
    h.fillStyle='#050909';h.fillRect(0,716,310,30);{const P=bgRibbon([[40,716],[120,710],[210,714],[320,708]],()=>10);bgPaint(h,P,['#0c0d0b','#241f19','#3c342a','#5e5442'],4,1);bgStipple(h,P,[30,696,290,30],300,['#1b1814','#4a4032','#2c261f'],rnd,1.4);}for(let x=84;x<310;x+=27)spiky(x,708,19,-2.1,-1,3,ROOT);for(let x=92;x<310;x+=54){bgPaint(h,bgPolyPath([[x-5,700],[x+5,700],[x+5,724],[x-5,724]]),IRON,2,1);}for(const [x,s] of [[116,18],[196,16],[276,18]])tuft(x,734,s*1.4,s*.6,MOSS,50);bone(158,728,26,.2);bone(238,730,22,-.3);
    root([[92,744],[70,724],[72,700],[58,682],[44,690]],9,['#0c0d10','#252a30','#444c50','#788078']);root([[4,744],[6,712],[-4,690]],9,['#0c0d10','#252a30','#444c50','#788078']);for(const [x,y,s] of flames)torch(x,y,s);
   },rnd,.11,TOP);
   {const s=g.createLinearGradient(0,0,0,24);s.addColorStop(0,'rgba(2,5,5,.95)');s.addColorStop(1,'rgba(2,5,5,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,24);}
   g.save();g.globalCompositeOperation='lighter';for(const m of [0,1])for(const [x,y,s] of flames){bgMist(g,m?WIDTH-x:x,bgTopY(y-14*s,TOP),64*s,'#2cc070',.3);bgMist(g,m?WIDTH-x:x,bgTopY(y-12*s,TOP),24*s,'#a0ff90',.3);}g.restore();
   bgGrain(g,rnd,5);bgVignette(g,'rgba(0,6,6,.3)',.55);
  }
 },
 // 侵食された街（モンストのハービセルのステージを参考に・12/28）：真上から見た青灰色の廃墟の街。中央に横断歩道と中央分離帯のある大通り、両側に崩れたビルの屋上、漂う煙。
 //   壁は左右対称に、青い羽毛のかたまり、つる、紫の結晶、がれき、奥の中央には街を飲みこむ青い塊と崩れた塔・階段
 invaded:{
  base(g,rnd){
   const n=bgNoise(rnd);
   bgPixels(g,(x,y)=>{const a=n(x*.01,y*.01,4),f=n(x*.5,y*.5,2)-.5,road=x>215&&x<405,c=road?bgMix([84,102,122],[100,118,136],a):bgMix([44,58,78],[58,74,94],a),k=1+f*.1;return [c[0]*k,c[1]*k,c[2]*k];});
   bgFlat(g,.92,.7,h=>{
    const R=(c,x,y,w,q)=>{h.fillStyle=c;h.fillRect(x|0,y|0,Math.ceil(w),Math.ceil(q));};
    const chip=(x,y,s,c)=>{const p=[],a=rnd()*TAU;for(let k=0;k<5;k++)p.push([x+Math.cos(a+k*TAU/5)*s*(.7+rnd()*.5),y+Math.sin(a+k*TAU/5)*s*(.6+rnd()*.4)]);bgPaint(h,bgPolyPath(p),['#1a2638',c,c,'#aebccc'],s*.3,.7);};
    // ビル：屋上と、手前に見える壁（窓の列）
    const TONE=[['#53677f','#6b8097','#39495f','#273446'],['#465971','#5d718a','#304056','#212d3e'],['#60738a','#7a8ea3','#42536a','#2c3a4d'],['#3e4f68','#53667f','#2a394f','#1d2838']],WARM=[['#836c5e','#a08672','#54463f','#332c2e'],['#83795a','#a0946c','#565039','#36342c']];
    const house=(x,y,w,q,f,c)=>{for(const o of [3,6,9])R('rgba(8,14,28,.26)',x+o,y+o,w,q+f);R(c[2],x,y+q,w,f);R(c[3],x,y+q+f-2,w,2);for(let v=y+q+4;v<y+q+f-4;v+=6)for(let u=x+3;u<x+w-4;u+=6)R(rnd()<.12?'#8ea6b8':c[3],u,v,3.4,3.2);R(c[3],x-1,y-1,w+2,q+1);R(c[1],x,y,w,q);R(c[2],x+3,y+3,w-6,q-6);R(c[0],x+4,y+5,w-8,q-9);{const e=h.createLinearGradient(x,y,x+w*.6,y+q);e.addColorStop(0,'rgba(214,232,248,.24)');e.addColorStop(.5,'rgba(214,232,248,0)');e.addColorStop(1,'rgba(6,12,28,.42)');h.fillStyle=e;h.fillRect(x-1,y-1,w+2,q+1);const d=h.createLinearGradient(0,y+q,0,y+q+f);d.addColorStop(0,'rgba(8,14,30,.55)');d.addColorStop(.5,'rgba(8,14,30,.1)');h.fillStyle=d;h.fillRect(x,y+q,w,f);h.strokeStyle='rgba(12,20,36,.85)';h.lineWidth=1.3;h.strokeRect(x-1,y-1,w+2,q+f+1);for(let k=0;k<5;k++){h.fillStyle=k&1?'rgba(12,22,40,.2)':'rgba(190,212,232,.14)';h.beginPath();h.ellipse(x+rnd()*w,y+rnd()*q,4+rnd()*9,2+rnd()*4,rnd()*3,0,TAU);h.fill();}}
     const t=rnd();if(t<.28){for(let v=y+9;v<y+q-8;v+=5)R(c[2],x+8,v,w-16,2);}else if(t<.52){const s=Math.min(w,q)*.4;R(c[3],x+w*.5-s/2+2,y+q*.45-s/2+3,s,s);R(c[1],x+w*.5-s/2,y+q*.45-s/2,s,s);R(c[2],x+w*.5-s/2+2,y+q*.45-s/2+2,s-4,s-4);}else if(t<.74){for(let k=0;k<3;k++){const u=x+7+rnd()*(w-22),v=y+8+rnd()*(q-22);R(c[3],u+1,v+2,9,8);R(c[1],u,v,9,7);R(c[2],u+2,v+2,5,3);}}else if(t<.88){h.fillStyle=c[3];h.beginPath();h.arc(x+w*.52+1,y+q*.48+2,Math.min(w,q)*.2,0,TAU);h.fill();h.fillStyle=c[1];h.beginPath();h.arc(x+w*.52,y+q*.48,Math.min(w,q)*.2,0,TAU);h.fill();h.fillStyle=c[2];h.beginPath();h.arc(x+w*.52,y+q*.48,Math.min(w,q)*.12,0,TAU);h.fill();}else for(let u=x+8;u<x+w-8;u+=6)for(let v=y+9;v<y+q-8;v+=6)R(c[2],u,v,4,4);
     if(rnd()<.34){h.fillStyle='#253246';h.fill(bgPolyPath([[x+w,y],[x+w-12-rnd()*12,y],[x+w-9,y+8],[x+w-15,y+13],[x+w-4,y+17],[x+w,y+26]]));for(let k=0;k<6;k++)R(c[1+(k&1)],x+w-14+rnd()*18,y+4+rnd()*22,3,3);}if(rnd()<.3){h.strokeStyle=c[3];h.lineWidth=1;h.beginPath();let X=x+5,Y=y+q*.3;h.moveTo(X,Y);for(let k=0;k<5;k++)h.lineTo(X+=w*.17,Y+=(rnd()-.3)*9);h.stroke();}};
    for(const [a,b] of [[26,217],[403,594]])for(let y=26;y<720;){const q=34+rnd()*30,m=rnd()<.7?3:2+(rnd()<.5?2:0);let x=a;for(let k=0;k<m;k++){const w=(b-a)/m,t=rnd();if(rnd()<.92)house(x+2+rnd()*4,y+rnd()*9,w-7-rnd()*8,q-6,13+rnd()*17,t<.09?WARM[0]:t<.14?WARM[1]:TONE[rnd()*4|0]);else for(let i=0;i<22;i++)chip(x+4+rnd()*(w-8),y+4+rnd()*(q+8),2.4+rnd()*5,['#56697f','#46566c','#74889c'][i%3]);x+=w;}y+=q+16;}
    h.translate(-35,0); // 大通りは盤面の中央（下の座標は 35 右にずれた値）
    // 大通り：歩道のふち・横断歩道・停止線・中央分離帯
    for(const x of [250,436]){R('#8496a8',x,40,4,680);R('#3c4c60',x+(x<300?4:-1.6),40,1.6,680);}for(let y=48;y<720;y+=9)for(const x of [250,436])R('#677a8e',x,y,4,1);
    const zebra=y=>{for(let x=262;x<430;x+=17)R('#a4b4c2',x,y,9,50);},stop=(y,x)=>R('#a4b4c2',x,y,84,4);zebra(158);zebra(640);stop(250,258);stop(618,349);R('#a4b4c2',256,146,178,2.4);R('#a4b4c2',256,218,178,2.4);
    h.fillStyle='#4a5b6f';h.beginPath();h.roundRect(338,262,18,352,9);h.fill();h.fillStyle='#8f9fae';h.beginPath();h.roundRect(336,260,18,352,9);h.fill();h.fillStyle='#74869a';h.beginPath();h.roundRect(339,263,12,346,6);h.fill();for(let y=280;y<600;y+=22)R('#66788c',339,y,12,1.4);
    for(let y=284;y<600;y+=26)for(const x of [296,394])R('#8a9cae',x,y,2.4,13);
    const light=(y,f)=>{R('#2c3a4c',343,y,3,34*f);R('#2c3a4c',316,y,60,2.6);for(const x of [312,366]){R('#243040',x,y-3,17,8);for(let k=0;k<3;k++)R(['#5e7488','#7a8c70','#8c6a64'][k],x+2+k*5,y-1,3.4,3.4);}};light(238,1);light(594,1);
    const car=(x,y,a,c)=>{h.save();h.translate(x,y);h.rotate(a);h.fillStyle='rgba(20,30,46,.5)';h.beginPath();h.roundRect(-9,-15,22,36,5);h.fill();h.fillStyle=c[0];h.beginPath();h.roundRect(-10,-18,20,36,5);h.fill();h.fillStyle=c[1];h.beginPath();h.roundRect(-8.4,-16,16.8,32,4);h.fill();h.fillStyle='#33465c';h.fillRect(-7,-9,14,6);h.fillRect(-7,9,14,4);h.fillStyle=c[2];h.fillRect(-6,-2,12,10);h.fillStyle='#d8dcc8';h.fillRect(-8,-17,4,2);h.fillRect(4,-17,4,2);h.restore();};
    car(306,288,-.1,['#6c7c8e','#a8b6c2','#c0ccd4']);car(282,374,.2,['#5e5848','#978a62','#aca078']);car(368,556,-.24,['#6a4a3e','#a87258','#bc8a6c']);car(402,344,.06,['#46586e','#6c8096','#8094a8']);car(398,470,Math.PI+.1,['#5e6e80','#94a4b2','#acbac4']);
    for(const [x,y,r] of [[310,648,17],[286,520,12],[414,410,11]]){h.fillStyle='#6c7e92';h.fill(bgShag([0,1,2,3,4,5,6,7].map(k=>[x+Math.cos(k*TAU/8)*r,y+Math.sin(k*TAU/8)*r*.8]),4,rnd,[0,0],3));h.fillStyle='#3a4a5e';h.beginPath();h.ellipse(x,y,r*.76,r*.58,0,0,TAU);h.fill();h.fillStyle='#27354a';h.beginPath();h.ellipse(x+1,y+2,r*.5,r*.36,0,0,TAU);h.fill();h.strokeStyle='#4a5b70';h.lineWidth=1.2;for(let k=0;k<6;k++){const a=k*TAU/6+rnd();h.beginPath();h.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.8);h.lineTo(x+Math.cos(a+.2)*r*1.8,y+Math.sin(a+.2)*r*1.5);h.stroke();}}
    for(const [x,y] of [[274,452],[416,292],[322,686],[412,602]]){h.fillStyle='#46576b';h.beginPath();h.arc(x,y,5,0,TAU);h.fill();h.strokeStyle='#7c8ea0';h.lineWidth=1;h.stroke();}
    for(let i=0;i<130;i++){const x=rnd()<.5?244+rnd()*28:418+rnd()*28,y=60+rnd()*650;chip(x,y,1.6+rnd()*2.6,['#7a8c9e','#4a5a6e','#93a2b0'][i%3]);}
   });
   // 煙と、尾を引く青いしずく
   {const puff=(h,x,y,s)=>{for(let k=0;k<26;k++){const a=rnd()*TAU,d=Math.sqrt(rnd()),u=x+Math.cos(a)*d*s*2.2,v=y+Math.sin(a)*d*s*.9;bgMist(h,u,v+4,s*(.6+rnd()*.7),'#24364f',.3);bgMist(h,u-2,v-3,s*(.45+rnd()*.55),'#86a2be',.34);}h.strokeStyle='rgba(160,188,212,.4)';h.lineWidth=1.4;for(const [u,v,r0] of [[-1.1,-.1,.7],[-.1,-.45,.9],[.95,-.1,.7]]){h.beginPath();h.arc(x+u*s,y+v*s,r0*s*.8,3.4,5.6);h.stroke();}};
    bgFlat(g,.6,.7,h=>{for(const [x,y,s] of [[236,122,17],[96,238,15],[228,334,19],[432,250,16],[520,318,18],[120,440,17],[250,560,17],[470,500,18],[560,600,16],[86,640,18],[420,128,14],[548,150,15],[380,430,11],[180,664,14]])puff(h,x,y,s);for(const [x,y,s,a] of [[114,218,1,.5],[404,336,1.1,2.2],[196,470,1,.7],[500,420,1,2.6],[300,430,.8,.4],[150,570,1,2.4],[480,640,1,.8],[270,250,.8,2.4]]){h.save();h.translate(x,y);h.rotate(a);h.scale(s,s);bgPaint(h,bgPolyPath(bgSpine([[-7,0],[0,-7],[8,-3],[24,4],[8,5],[0,7]],5)),['#26405f','#466c92','#6c98b8','#a4c4d8'],2,.8);h.restore();}});}
   bgRelief(g,n,.03,.4,[8,16,36],[190,214,236]);{g.save();g.globalCompositeOperation='screen';bgMist(g,310,380,300,'#6a90b8',.16);g.restore();}
   bgSoftLayer(g,16,h=>{h.strokeStyle='rgba(6,14,32,.84)';h.lineWidth=72;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   const BLUE=['#0c1a34','#1c3c64','#345f8e','#6090b8'],PALE=['#224658','#4c8298','#86b4c2','#cce4ea'],GRN=['#0c1e20','#1e4038','#356450','#649070'],GRAY=['#1c2634','#4a5a6c','#7e8e9e','#bccad4'],PUR=['#2a1448','#54308a','#8656bc','#c49ce8'],DEEP=['#0a152c','#142c52','#224674','#38689e'];
   bgMirror(g,h=>{
    // 重なった羽の茂み：奥（上）から手前へ、下向きに流れる
    const ball=(x,y,w,q,c,len=5)=>{const L=[];const m=Math.round(10+w*.9);for(let i=0;i<m;i++){const a=rnd()*TAU,d=Math.sqrt(rnd());L.push([x+Math.cos(a)*d*w,y+Math.sin(a)*d*q*.9]);}L.sort((a,b)=>a[1]-b[1]);const e=h.createRadialGradient(x,y,2,x,y,w*1.3);e.addColorStop(0,c[0]);e.addColorStop(1,'rgba(6,14,32,0)');h.fillStyle=e;h.fillRect(x-w*1.4,y-w*1.4,w*2.8,w*2.8);for(const [u,v] of L){const t=(v-y)/q,k=t<-.2?[c[0],c[1],c[2],c[3]]:[c[0],c[0],c[1],c[2]];feather(u,v-len*.4,len*(1.7+rnd()*.9),1.57-(u-x)/w*.95+(rnd()-.5)*.5,t<-.35?[c[1],c[2],c[3],'#e4f2f6']:k);}},feather=(x,y,l,a,c)=>{h.save();h.translate(x,y);h.rotate(a);bgPaint(h,bgPolyPath(bgSpine([[0,-2],[l*.4,-l*.2],[l,0],[l*.4,l*.2],[0,2]],4)),c,l*.1,.8);h.strokeStyle=c[0];h.lineWidth=.9;h.beginPath();h.moveTo(0,0);h.lineTo(l*.84,0);h.stroke();h.restore();},crystal=(x,y,l,a,w=5)=>{h.save();h.translate(x,y);h.rotate(a);bgPaint(h,bgPolyPath([[-w,0],[-w*.8,-l*.7],[0,-l],[w*.8,-l*.62],[w,0]]),PUR,2,.9);h.strokeStyle=PUR[3];h.lineWidth=.8;h.beginPath();h.moveTo(0,-l*.94);h.lineTo(-w*.2,0);h.stroke();h.restore();},rock=(x,y,s,c=GRAY)=>{const p=[];for(let k=0;k<7;k++){const a=k*TAU/7+rnd()*.5,r=s*(.7+rnd()*.45);p.push([x+Math.cos(a)*r,y+Math.sin(a)*r*.8]);}bgPaint(h,bgPolyPath(p),c,s*.24,.9);h.strokeStyle=c[0];h.lineWidth=.8;h.beginPath();h.moveTo(x-s*.3,y-s*.5);h.lineTo(x,y);h.lineTo(x+s*.4,y+s*.1);h.stroke();},rope=(p,w,c=DEEP)=>bgPaint(h,bgRibbon(p,t=>w*(1-t*.5)+.6),c,1.8,.9);
    // 羽毛の大きな房：上は淡い水色、下は青
    const beast=(x,y,s)=>{for(let k=0;k<6;k++)feather(x-4*s,y+(14+k*7)*s,(30-k)*s,.6+k*.14,BLUE);ball(x,y+22*s,17*s,24*s,BLUE,8*s);ball(x+1*s,y-2*s,17*s,15*s,PALE,8*s);for(let k=0;k<7;k++)feather(x+(k-3)*4*s,y-12*s,(13+rnd()*5)*s,-2.5+k*.32,PALE);};
    const shag=(x,y,s,a=0)=>{for(let k=0;k<11;k++)feather(x,y,s*(.8+rnd()*.5),a-1.3+k*.26,GRN);};
    // 崩れた塔（窓の列）と階段
    const tower=(x,y,w,q,a)=>{h.save();h.translate(x,y);h.rotate(a);bgPaint(h,bgPolyPath([[-w,q],[-w,-q*.7],[-w*.4,-q],[0,-q*.76],[w*.5,-q*.94],[w,-q*.6],[w,q]]),GRAY,3,1);h.fillStyle=GRAY[1];h.fillRect(w*.3,-q*.6,w*.7-1,q*1.6);h.fillStyle=GRAY[0];for(let v=-q*.55;v<q-4;v+=8)for(let u=-w+3;u<w-3;u+=6)h.fillRect(u,v,3.4,4.4);h.restore();},stairs=(x,y,w,m)=>{for(let k=0;k<m;k++){h.fillStyle=GRAY[3];h.fillRect(x-k*.8,y+k*6,w+k*1.6,3);h.fillStyle=GRAY[1];h.fillRect(x-k*.8,y+3+k*6,w+k*1.6,3);h.fillStyle=GRAY[0];h.fillRect(x-k*.8,y+5.4+k*6,w+k*1.6,.8);}};
    h.fillStyle='#0a1426';h.fillRect(0,0,310,92);h.fill(bgPolyPath([[0,90],[310,90],[310,104],[200,96],[90,100],[40,118],[30,700],[0,700]]));
    // 奥：がれき・階段・茂み・紫の炎
    for(let i=0;i<46;i++)rock(40+rnd()*200,14+rnd()*76,6+rnd()*10,rnd()<.4?DEEP:GRAY);tower(78,34,20,28,-.12);tower(196,40,13,36,.1);tower(222,64,10,24,-.2);stairs(118,42,30,8);stairs(166,64,24,5);for(const [x,y,w] of [[52,76,17],[106,30,16],[152,34,15],[150,88,16],[96,90,14],[188,90,14]])ball(x,y,w,w*.72,BLUE,6);for(const [x,y,l,a] of [[104,70,24,-2.4],[140,60,20,-.7],[72,62,20,-2.7],[178,40,20,-.9]])feather(x,y,l,a,DEEP);
    // 奥の中央：街を飲みこむ青い塊
    {const p=[[318,-8],[240,-8],[226,20],[234,52],[252,82],[282,98],[318,102]],P=bgLoop(p);bgPaint(h,P,DEEP,8,1.2);h.save();h.clip(P);for(let i=0;i<54;i++){const x=232+rnd()*86,y=rnd()*98,r=6+rnd()*11,Q=new Path2D();Q.arc(x,y,r,0,TAU);bgPaint(h,Q,[DEEP,BLUE,DEEP][i%3],r*.34,.8);}h.restore();for(let k=0;k<9;k++){const t=k/8,x=238+t*t*66,y=12+t*88;h.fillStyle=PUR[1+(k&1)];h.fill(bgPolyPath([[x-2,y-9],[x-13-rnd()*9,y-8+rnd()*6],[x-6,y+1],[x-15-rnd()*6,y+9],[x+3,y+7]]));}}
    // 左の壁：緑の羽・青い塊・つる・白い石。くり返し
    crystal(40,92,24,.5);crystal(28,96,30,.1);crystal(50,100,17,.9,4);ball(16,30,26,22,BLUE,7);ball(20,24,16,11,PALE,5);
    for(const y of [104,341,578]){h.save();h.translate(0,y);shag(4,14,34,.2);rope([[-6,58],[24,72],[40,100],[26,130],[36,164]],6,BLUE);for(let k=0;k<7;k++)rock(8+rnd()*26,120+rnd()*60,7+rnd()*6);beast(20,58,1);shag(2,128,32,.3);beast(17,176,.86);rope([[-6,196],[22,208],[42,196],[46,216]],5);rope([[30,20],[44,40],[36,62]],4);crystal(38,150,17,.8,4);crystal(32,154,21,.3,4);for(const v of [24,108,220])feather(28,v,20,.3+rnd()*.5,BLUE);rock(36,122,8);rock(30,230,9);h.restore();}
    // 手前：がれきの街並みと、すみの羽毛の塊
    h.fillStyle='#0a1426';h.fill(bgPolyPath([[0,706],[90,704],[200,712],[310,706],[310,748],[0,748]]));for(let i=0;i<44;i++)rock(56+rnd()*260,716+rnd()*24,6+rnd()*9,rnd()<.34?DEEP:GRAY);tower(126,728,15,22,-.16);tower(214,732,18,20,.12);tower(276,726,12,24,-.08);stairs(158,716,26,5);for(const [x,y,w] of [[98,730,15],[186,734,16],[246,736,15],[304,732,16]])ball(x,y,w,w*.66,BLUE,6);crystal(84,722,22,.4);crystal(74,726,26,-.1);beast(32,700,1.34);
   },rnd,.11);
   {const s=g.createLinearGradient(0,0,0,24);s.addColorStop(0,'rgba(3,7,16,.9)');s.addColorStop(1,'rgba(3,7,16,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,24);}
   g.save();g.globalCompositeOperation='screen';bgMist(g,310,26,100,'#3a78d0',.2);for(const m of [0,1])for(const [x,y,r] of [[36,82,34],[78,712,34],[242,56,40]])bgMist(g,m?WIDTH-x:x,bgTopY(y),r,'#a060ff',.24);g.restore();
   bgGrain(g,rnd,4);bgVignette(g,'rgba(6,14,34,.28)',.55);
  }
 },
 // 子供部屋（モンストのママゴアシのステージを参考に・12/28）：赤・橙・黄土のかみ合わせマットを中央に敷き、左右は赤い糸で縫いとめたえび茶の布。床に色あせた熊と人形・哺乳びん・玉。
 //   壁は左右対称にぬいぐるみの山：紺のあひる、桃色の象、藤色の猫、ボタンの目の黄色い顔、中央に赤い頭巾の人形の入った木のかご。左右は哺乳びん・三日月の刃・赤い布
 nursery:{
  base(g,rnd){
   const n=bgNoise(rnd),TOP={a:8,b:68,d:50},MAT=[[158,50,48],[156,72,30],[150,102,50]];
   // 床：かみ合わせマット（ふちが四角い歯になっている）。細かな横の編み目
   bgPixels(g,(x,y)=>{const S=123.5,t=9,ox=x-248.2+S*4,oy=y-83+S*4,z=(v,w)=>{const e=v%S,f=Math.floor(w/t)&1;return f?(e<4.5?-1:0):(e>S-4.5?1:0);},i=Math.floor(ox/S)+z(ox,oy),j=Math.floor(oy/S)+z(oy,ox),c=MAT[((i+j)%3+3)%3],ex=Math.min(ox%S,S-ox%S),a=n(x*.007,y*.007,2),k=.86+(a-.5)*.4+(y%4<2?.035:-.035)-(ex<.8?.12:0);return [c[0]*k,c[1]*k,c[2]*k];});
   // 糸の縫い目：先に小さな結び目
   const thread=(h,x,y,l,a,c='#7c2a32',w=3.4)=>{h.save();h.translate(x,y);h.rotate(a);h.lineCap='round';h.strokeStyle='rgba(20,4,12,.5)';h.lineWidth=w+1.4;h.beginPath();h.moveTo(-l/2,2);h.lineTo(l/2,2.2);h.stroke();h.strokeStyle=c;h.lineWidth=w;h.beginPath();h.moveTo(-l/2,0);h.quadraticCurveTo(0,-1.4,l/2,0);h.stroke();h.strokeStyle='#a84c4a';h.lineWidth=w*.3;h.beginPath();h.moveTo(-l/2,-w*.2);h.quadraticCurveTo(0,-1.8,l/2,-w*.2);h.stroke();h.fillStyle=c;h.beginPath();h.arc(-l/2,0,w*.85,0,TAU);h.fill();h.restore();};
   const patch=(h,p,c,m=34)=>{const q=[],T=[];p.forEach((A,i)=>{const B=p[(i+1)%p.length],L=Math.hypot(B[0]-A[0],B[1]-A[1]),k=Math.max(6,L/6|0),u=(B[0]-A[0])/L,v=(B[1]-A[1])/L,b=(rnd()-.4)*7;for(let j=0;j<k;j++){const t=j/k,o=Math.sin(t*Math.PI)*b+Math.sin(t*L/19+i)*1.3;q.push([A[0]+u*L*t-v*o,A[1]+v*L*t+u*o]);}for(let j=m*.5;j<L;j+=m*(.8+rnd()*.5))T.push([A[0]+u*j,A[1]+v*j,Math.atan2(v,u)+Math.PI/2+(rnd()-.5)*.9]);});const P=bgPolyPath(q);for(const [o,e] of [[8,.18],[5,.26],[2.4,.4]]){h.save();h.translate(o*.4,o);h.fillStyle='rgba(16,4,14,'+e+')';h.fill(P);h.restore();}h.fillStyle=c;h.fill(P);let a=1e9,b=1e9,A=0,B=0;for(const [x,y] of p){a=Math.min(a,x);b=Math.min(b,y);A=Math.max(A,x);B=Math.max(B,y);}h.save();h.clip(P);{const s=h.createLinearGradient(a,b,A,B);s.addColorStop(0,'rgba(255,170,140,.13)');s.addColorStop(.5,'rgba(255,170,140,0)');s.addColorStop(1,'rgba(20,4,20,.34)');h.fillStyle=s;h.fillRect(a-9,b-9,A-a+18,B-b+18);}
     for(let k=0;k<(A-a)*(B-b)/5200+1;k++){const x=a+rnd()*(A-a),y=b+rnd()*(B-b),t=rnd()*TAU,l=30+rnd()*50,z=(rnd()-.5)*24;for(const [o,e,w] of [[0,'rgba(24,6,18,.1)',10],[4,'rgba(255,176,150,.04)',6]]){h.strokeStyle=e;h.lineWidth=w;h.lineCap='round';h.beginPath();h.moveTo(x+o,y+o);h.quadraticCurveTo(x+Math.cos(t)*l/2-Math.sin(t)*z+o,y+Math.sin(t)*l/2+Math.cos(t)*z+o,x+Math.cos(t)*l+o,y+Math.sin(t)*l+o);h.stroke();}}h.restore();
     h.strokeStyle='rgba(28,8,20,.75)';h.lineWidth=1.5;h.stroke(P);for(const [x,y,t] of T)if(rnd()<.86)thread(h,x,y,13+rnd()*5,t);};
   bgFlat(g,.94,.6,h=>{
    patch(h,[[-10,60],[70,52],[76,150],[-10,160]],'#382438');patch(h,[[60,70],[168,60],[174,122],[70,136]],'#4a2c34');patch(h,[[146,56],[250,48],[246,92],[256,128],[166,132]],'#4a3c36');
    patch(h,[[52,150],[164,142],[156,214],[170,276],[44,282]],'#5a2a34');patch(h,[[-10,176],[62,170],[70,330],[-10,336]],'#352236');patch(h,[[40,300],[150,292],[172,344],[160,402],[36,410]],'#5c3032');patch(h,[[120,360],[176,350],[228,362],[222,452],[132,460]],'#443630',30);
    patch(h,[[-10,412],[116,404],[124,520],[-10,530]],'#3a2336');patch(h,[[96,470],[196,462],[204,556],[104,564]],'#582b33');patch(h,[[30,548],[168,540],[164,650],[30,660]],'#4c2c34');patch(h,[[150,580],[232,572],[236,664],[146,672]],'#43372f',30);patch(h,[[-10,640],[190,650],[190,760],[-10,760]],'#352134');
    patch(h,[[372,40],[474,48],[466,96],[372,100]],'#5a2a30');patch(h,[[330,92],[470,84],[482,168],[474,232],[342,238],[326,166]],'#642d32');patch(h,[[446,60],[560,56],[556,176],[452,180]],'#463a36');patch(h,[[540,80],[640,70],[640,250],[546,246]],'#382336');
    patch(h,[[452,176],[556,184],[548,306],[446,300]],'#582a34');patch(h,[[346,240],[462,232],[470,350],[342,356]],'#602c32');patch(h,[[450,310],[566,300],[574,430],[456,438]],'#48393a');patch(h,[[556,250],[640,246],[640,460],[560,452]],'#352236');
    patch(h,[[352,360],[454,350],[462,470],[348,478]],'#5a2b30');patch(h,[[372,484],[470,470],[478,590],[366,596]],'#66302f');patch(h,[[462,444],[570,440],[560,560],[470,566]],'#54293a');patch(h,[[332,600],[450,596],[446,700],[338,706]],'#5a2c32');patch(h,[[444,574],[566,566],[570,690],[448,700]],'#453832');patch(h,[[556,470],[640,466],[640,760],[560,752]],'#362135');patch(h,[[380,690],[560,684],[560,760],[380,760]],'#4a2834');
    // 十字に縫いとめた所
    for(const [x,y] of [[462,204],[458,414],[474,634],[100,284],[112,640],[486,96]])for(const a of [0,1,-1]){thread(h,x,y,a?26:20,a*.75+(a?0:Math.PI/2));}
   });
   // 色あせたぬいぐるみ・哺乳びん・玉
   const btn=(h,x,y,r)=>{h.fillStyle='#181420';h.beginPath();h.arc(x,y,r,0,TAU);h.fill();h.fillStyle='#4a5270';h.beginPath();h.arc(x-r*.12,y-r*.12,r*.74,0,TAU);h.fill();h.strokeStyle='#181420';h.lineWidth=Math.max(.6,r*.22);h.beginPath();h.moveTo(x-r*.4,y-r*.4);h.lineTo(x+r*.4,y+r*.4);h.moveTo(x+r*.4,y-r*.4);h.lineTo(x-r*.4,y+r*.4);h.stroke();},ell=(h,x,y,rx,ry,c,a=0,d=0)=>{const P=new Path2D();P.ellipse(x,y,rx,ry,a,0,TAU);bgPaint(h,P,c,d||Math.min(rx,ry)*.3,1);bgStipple(h,P,[x-rx,y-ry,rx*2,ry*2],rx*ry*.22,[c[1],c[3],c[2]],rnd,.8);return P;},sew=(h,x,y,l,a,c='#2a1420')=>{h.save();h.translate(x,y);h.rotate(a);h.strokeStyle=c;h.lineWidth=1.1;h.beginPath();h.moveTo(-l/2,0);h.quadraticCurveTo(0,l*.16,l/2,0);const m=Math.max(2,Math.round(l/4));for(let i=0;i<=m;i++){const u=-l/2+l*i/m,v=l*.08*(1-(2*u/l)**2);h.moveTo(u,v-2);h.lineTo(u,v+2);}h.stroke();h.restore();};
   const bottle=(h,x,y,s,a,L)=>{h.save();h.translate(x,y);h.rotate(a);h.scale(s,s);const P=bgLoop([[-6,-6],[6,-6],[7,0],[7,16],[4,20],[-4,20],[-7,16],[-7,0]]);bgPaint(h,P,['#4a2a3c','#a08090','#d8b8c0','#fff0ee'],2.4,1.1);h.save();h.clip(P);h.fillStyle=L[0];h.fillRect(-8,4,16,20);h.fillStyle=L[1];h.fillRect(-8,4,5,20);h.restore();h.fillStyle='rgba(255,255,255,.7)';h.fillRect(-4.4,-2,1.8,15);h.strokeStyle='#7a4a5c';h.lineWidth=.8;h.beginPath();for(let k=0;k<4;k++){h.moveTo(2,1+k*4);h.lineTo(5.6,1+k*4);}h.stroke();bgPaint(h,bgPolyPath([[-7,-11],[7,-11],[7,-5],[-7,-5]]),['#5c1428','#b03050','#e8506c','#ff98a4'],1.6,1);bgPaint(h,bgLoop([[-5,-11],[-2.4,-15],[-3,-19],[0,-22],[3,-19],[2.4,-15],[5,-11]]),['#5c1428','#c05068','#f08894','#ffc4c0'],1.4,1);h.restore();},PUR=['#6a3a86','#9a62b4'],GRN=['#3c7a44','#78b464'];
   bgFlat(g,.62,.6,h=>{
    const B=['#2e1e24','#6a4c4a','#8e6e62','#b4947e'],SH=(x,y,rx,ry)=>{h.fillStyle='rgba(20,4,16,.4)';h.beginPath();h.ellipse(x+5,y+7,rx,ry,0,0,TAU);h.fill();};
    // 熊と人形
    SH(362,336,40,34);ell(h,344,352,9,17,B,.5);ell(h,374,352,8,16,B,-.4);ell(h,360,332,17,20,['#20242e','#46505e','#66707c','#8e9698']);ell(h,336,330,6,15,B,.9);ell(h,384,326,6,14,B,-.9);ell(h,342,290,8,8,B);ell(h,374,288,8,8,B);ell(h,358,304,21,18,B);ell(h,356,312,8,6,['#3a282a','#8e7468','#b49a86','#cdb49c']);sew(h,360,293,14,1.4);for(const x of [349,367]){h.strokeStyle='#201418';h.lineWidth=1.8;h.beginPath();h.moveTo(x-3,300);h.lineTo(x+3,306);h.moveTo(x+3,300);h.lineTo(x-3,306);h.stroke();}
    const D=['#2e2020','#7c5c48','#a48466','#c8aa84'];SH(414,338,30,34);ell(h,400,366,6,13,D,.3);ell(h,424,366,6,13,D,-.2);{const P=bgPolyPath([[398,322],[426,320],[440,360],[388,362]]);bgPaint(h,P,['#2c1014','#5e2024','#84322e','#a8523e'],4,1);}ell(h,390,336,5,13,D,.8);ell(h,436,334,5,13,D,-.8);ell(h,412,300,24,20,D);{const P=bgLoop([[388,300],[392,280],[412,274],[434,280],[437,300],[424,290],[404,292]]);bgPaint(h,P,['#241410','#4a2c1e','#66402a','#8a5c38'],3,1);}btn(h,404,304,4);btn(h,421,304,4);sew(h,413,312,13,0);
    // 桃色の恐竜
    const K=['#3c1a30','#7c3c58','#a4587a','#cc84a0'];SH(166,604,38,20);ell(h,184,622,6,12,K,-.3);ell(h,150,618,6,12,K,.4);ell(h,166,600,28,16,K,.12);ell(h,196,584,14,12,K,.2);ell(h,136,590,14,6,K,.6);for(let k=0;k<4;k++)bgPaint(h,bgPolyPath([[144+k*12,588-k],[150+k*12,576-k],[156+k*12,588-k]]),['#2a1a3c','#4e3a6c','#6e5890','#9480b4'],2,1);btn(h,199,581,3);sew(h,164,602,22,.2);
    bottle(h,214,560,1.2,.1,PUR);bottle(h,190,548,1.1,-.12,GRN);bottle(h,404,560,1.1,1.2,PUR);
    for(const [x,y,r] of [[214,640,11],[206,120,11],[446,160,10],[430,520,12]]){SH(x-2,y,r,r*.7);ell(h,x,y,r,r,['#3c1c28','#8a5458','#b47c74','#e0b09c']);h.strokeStyle='#8a2c38';h.lineWidth=2.2;h.beginPath();h.arc(x-r*.5,y,r*.95,-.9,.9);h.stroke();}
    // ちぎれた布の羽
    for(const [x,y,a,c] of [[372,392,.1,'#8c4456'],[352,396,-.2,'#4c5a40']]){h.save();h.translate(x,y);h.rotate(a);const P=bgLoop([[-16,0],[-4,-6],[14,-4],[18,2],[4,6],[-10,5]]);bgPaint(h,P,['#241420',c,c,'#c09088'],2,1);h.restore();}
   });
   bgShade(g,n,.7,[20,2,26],[255,190,150]);
   bgSoftLayer(g,24,h=>{h.strokeStyle='rgba(34,14,48,.92)';h.lineWidth=132;h.strokeRect(0,-30,WIDTH,HEIGHT+60);});bgSoftLayer(g,10,h=>{h.strokeStyle='rgba(18,4,18,.75)';h.lineWidth=60;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   const NAVY=['#0e1022','#20284a','#36406c','#5a6a98'],OCH=['#3c2010','#80501c','#b88028','#e8b84c'],LAV=['#2c1a40','#6a4a8c','#9a78ba','#c8a8dc'],PNK=['#480c2c','#982858','#d84a80','#ff90ac'],TAN=['#30141a','#6e3a30','#a05e44','#c88a60'],EYE=['#4a1c38','#b07890','#e8bcc4','#fff0ec'],RED=['#2c060e','#6c1420','#a42c30','#d0564a'],WOOD=['#4a2408','#9c5c18','#d8942c','#ffd068'],IND=['#14103c','#2e2a78','#4a48ac','#7c80d8'],LEAF=['#14201a','#30503a','#4e7850','#82a870'],STEEL=['#1c1c28','#4c5060','#7e8490','#c4c8cc'],MAU=['#30102e','#74386c','#a8609a','#d898c4'];
   bgMirror(g,h=>{
    const E=(...a)=>ell(h,...a),leaf=(x,y,l,a,c=LEAF)=>{h.save();h.translate(x,y);h.rotate(a);bgPaint(h,bgLoop([[0,0],[l*.4,-l*.24],[l,0],[l*.4,l*.24]]),c,l*.14,.9);h.strokeStyle=c[0];h.lineWidth=.7;h.beginPath();h.moveTo(0,0);h.lineTo(l*.9,0);h.stroke();h.restore();},x2=(x,y,s,c='#d0342c')=>{h.strokeStyle='#30060c';h.lineWidth=3;h.lineCap='round';for(const [e,w] of [['#30060c',3.6],[c,2]]){h.strokeStyle=e;h.lineWidth=w;h.beginPath();h.moveTo(x-s,y-s);h.lineTo(x+s,y+s);h.moveTo(x+s,y-s);h.lineTo(x-s,y+s);h.stroke();}},ball=(x,y,r,a=0)=>{const P=E(x,y,r,r,EYE);h.save();h.clip(P);h.translate(x,y);h.rotate(a);h.strokeStyle='#c05068';h.lineWidth=r*.12;for(const u of [-1.05,1.05]){h.beginPath();h.arc(u*r,0,r*.8,0,TAU);h.stroke();for(let k=-3;k<4;k++){const b=k*.26,w=(u<0?1:-1);h.beginPath();h.moveTo(u*r+w*Math.cos(b)*r*.68,Math.sin(b)*r*.8);h.lineTo(u*r+w*Math.cos(b)*r*.94,Math.sin(b)*r*.8-r*.06);h.stroke();}}h.restore();};
    // ボタンの目の黄色い顔・あひる・猫・象
    const smile=(x,y,r)=>{E(x,y,r,r*.92,OCH);btn(h,x-r*.36,y-r*.2,r*.22);btn(h,x+r*.4,y-r*.24,r*.24);sew(h,x,y+r*.34,r*1.1,0);sew(h,x+r*.1,y-r*.66,r*.5,1.4);};
    const duck=(x,y,s)=>{E(x-s*.8,y+s*.2,s*.3,s*.62,NAVY,.5);E(x+s*.8,y+s*.2,s*.3,s*.62,NAVY,-.5);E(x-s*.42,y+s*1.02,s*.4,s*.2,OCH);E(x+s*.42,y+s*1.02,s*.4,s*.2,OCH);E(x,y+s*.48,s*.72,s*.62,NAVY);E(x,y-s*.3,s*.74,s*.62,NAVY);E(x,y-.02*s,s*.58,s*.3,OCH);h.fillStyle='#c42830';for(const u of [-.44,.44]){h.beginPath();h.arc(x+u*s,y+s*.3,s*.09,0,TAU);h.fill();}btn(h,x-s*.28,y-s*.5,s*.1);btn(h,x+s*.28,y-s*.5,s*.1);};
    const cat=(x,y,s,c=LAV)=>{for(const u of [-1,1])bgPaint(h,bgPolyPath([[x+u*s*.9,y-s*.3],[x+u*s*.8,y-s*1.12],[x+u*s*.2,y-s*.74]]),c,s*.16,1);E(x,y,s,s*.86,c);btn(h,x-s*.36,y-s*.16,s*.19);h.fillStyle='#d84048';h.beginPath();h.arc(x+s*.38,y-s*.14,s*.15,0,TAU);h.fill();sew(h,x,y+s*.34,s*.9,0);};
    const eleph=(x,y,s,f=1)=>{E(x-f*s*.75,y,s*.5,s*.62,PNK,f*.3);E(x,y,s*.8,s*.76,PNK);bgPaint(h,bgRibbon([[x+f*s*.3,y+s*.1],[x+f*s*.86,y+s*.4],[x+f*s*1.06,y+s*.02],[x+f*s*1.36,y-s*.1]],t=>s*.26*(1-t*.4)),PNK,s*.12,1);btn(h,x+f*s*.14,y-s*.14,s*.14);h.fillStyle='#4aa070';h.beginPath();h.arc(x+f*s*.5,y-s*.3,s*.12,0,TAU);h.fill();};
    const pig=(x,y,s)=>{for(const u of [-.8,-.2,.5])bgPaint(h,bgRibbon([[x+u*s,y+s*.3],[x+u*s-s*.2,y+s*.9],[x+u*s-s*.1,y+s*1.1]],t=>s*.15*(1-t*.4)),TAN,s*.1,.9);E(x+s*.5,y,s*.78,s*.62,TAN,.1);E(x-s*.4,y-s*.02,s*.66,s*.56,TAN);E(x-s*.98,y+s*.26,s*.22,s*.28,['#30141a','#8a5048','#c08070','#e0a890']);bgPaint(h,bgPolyPath([[x-s*.5,y-s*.3],[x-s*.1,y-s*.86],[x+s*.1,y-s*.2]]),TAN,s*.12,.9);btn(h,x-s*.56,y-s*.12,s*.11);sew(h,x+s*.62,y-s*.06,s*.7,.9);sew(h,x+s*.78,y+s*.2,s*.4,-.5);};
    const knife=(x,y,s,a)=>{h.save();h.translate(x,y);h.rotate(a);const p=[];for(let k=0;k<=10;k++){const t=-1.2+k*.24;p.push([Math.cos(t)*s,Math.sin(t)*s]);}for(let k=10;k>=0;k--){const t=-1.2+k*.24;p.push([Math.cos(t)*s*.62-s*.02,Math.sin(t)*s*.98]);}bgPaint(h,bgPolyPath(p),STEEL,s*.12,1);h.strokeStyle='#eceef0';h.lineWidth=1;h.beginPath();h.arc(0,0,s*.94,-1,.9);h.stroke();bgPaint(h,bgPolyPath([[s*.24,s*.86],[s*.44,s*.92],[s*.34,s*1.4],[s*.12,s*1.34]]),RED,1.4,.9);h.restore();};
    // 奥：暗い赤の布と小物の影
    h.fillStyle='#2a0a16';h.fillRect(0,0,310,62);h.fillStyle='#5a1a20';h.fill(bgPolyPath([[0,34],[310,30],[310,66],[0,66]]));bgStipple(h,bgPolyPath([[0,30],[310,30],[310,66],[0,66]]),[0,30,310,36],700,['#7c2a2a','#3c0e18','#8e3a30'],rnd,1.2);
    for(let k=0;k<17;k++)E(8+k*19,10+rnd()*8,12+rnd()*5,10+rnd()*4,[MAU,TAN,LAV,PNK,LEAF,NAVY][k*5%6]);
    leaf(118,28,24,2.6);leaf(112,34,20,2.2,['#28301c','#5c6844','#8a9468','#b8bc90']);E(134,20,13,11,TAN);sew(h,134,20,13,.9);ball(30,24,24,.5);smile(70,22,17);E(100,40,9,8,MAU);cat(216,22,14);E(180,22,15,12,['#30101c','#70303c','#a04c50','#d07a6c']);sew(h,180,22,15,-.6);
    duck(140,40,18);pig(58,48,17);bottle(h,196,46,.95,0,PUR);bottle(h,178,54,.88,-.75,GRN);
    // 中央：木のかごに入った人形たち
    eleph(270,18,16,-1);eleph(302,14,13,-1);{h.fillStyle='#3a0c28';h.fill(bgPolyPath([[210,40],[310,40],[310,66],[222,66]]));for(let k=0;k<12;k++)E(216+k*9,55,6,6,k&1?MAU:PNK);for(let k=0;k<7;k++)bgPaint(h,bgPolyPath([[214+k*15,42],[220+k*15,42],[222+k*14.4,65],[217+k*14.4,65]]),WOOD,2,1);bgPaint(h,bgPolyPath([[206,38],[310,42],[310,48],[208,44]]),WOOD,2,1);bgPaint(h,bgPolyPath([[218,60],[310,61],[310,67],[220,66]]),WOOD,2,1);}
    cat(236,38,11,['#4a1c40','#a85c8c','#dc94b4','#ffc8d4']);h.strokeStyle='#301020';h.lineWidth=1.6;for(let k=0;k<4;k++){h.beginPath();h.moveTo(228+k*3,48);h.lineTo(222+k*3,54);h.stroke();}E(270,41,18,11,IND,-.4);sew(h,268,41,20,-.5,'#101030');bgPaint(h,bgRibbon([[282,44],[292,52],[288,62]],t=>4-t*2),IND,1.6,1);
    {const P=bgLoop([[310,8],[290,14],[282,34],[286,56],[296,68],[324,68],[336,40],[330,14]]);bgPaint(h,P,['#30060e','#7a1424','#b02a38','#dc5a58'],6,1.3);E(310,36,18,19,OCH);h.fillStyle='#ffe070';h.beginPath();h.ellipse(310,23,12,5,0,0,TAU);h.fill();btn(h,300,37,5.4);E(310,50,7,8,['#2c2430','#6a5c64','#988890','#ccc0c0']);h.fillStyle='#241c28';for(const y of [47,51,55])h.fillRect(306,y,8,1.4);}
    // 左の壁：赤い布に哺乳びん・三日月の刃・ぬいぐるみ。くり返し
    h.fillStyle='#22081a';h.fillRect(0,58,30,650);
    for(const y of [66,303,540]){h.save();h.translate(0,y);
     bgPaint(h,bgPolyPath([[-4,2],[40,-2],[46,30],[40,74],[-4,78]]),RED,6,1.2);for(const [u,v] of [[40,4],[44,34],[40,70]])thread(h,u,v,12,.8,'#c03030',2.4);knife(24,32,25,.12);bottle(h,15,24,1.12,0,PUR);E(16,60,11,9,PNK);h.fillStyle='#ffd0d4';h.beginPath();h.ellipse(13,57,5,3,-.5,0,TAU);h.fill();
     bgPaint(h,bgPolyPath([[-4,84],[36,80],[47,104],[42,130],[28,142],[-4,140]]),TAN,6,1.2);E(20,98,14,12,['#3c1016','#8a2c34','#c05050','#eca08c']);E(12,92,6,5,['#4a1c38','#c890a0','#f0ccd0','#fff']);leaf(8,122,32,-.2);leaf(12,132,28,.3);sew(h,34,112,20,1.3);x2(38,140,5);
     bgPaint(h,bgPolyPath([[-4,146],[34,142],[42,166],[38,196],[-4,202]]),NAVY,5,1.2);E(14,160,13,11,LAV);btn(h,18,157,3.4);sew(h,14,166,12,0);E(30,182,9,10,IND);h.fillStyle='#7cac54';for(const [u,v] of [[42,158],[40,190]]){h.beginPath();h.arc(u,v,3,0,TAU);h.fill();}x2(28,170,6);
     bgPaint(h,bgPolyPath([[-4,204],[38,200],[44,220],[36,238],[-4,240]]),['#2c0a18','#6a1e34','#9c3a48','#cc6a64'],5,1.2);ball(14,220,12,.4);x2(37,224,5);h.restore();}
    // 手前：桃色と白のねじり玉・木の台・小さなぬいぐるみ
    h.fillStyle='#240a18';h.fillRect(0,712,310,34);for(let k=0;k<15;k++)E(60+k*18,734,13,10,[MAU,PNK,TAN,MAU,LEAF][k%5]);{const P=E(20,690,24,26,['#4a0c2c','#b03468','#f070a0','#ffc0cc']);h.save();h.clip(P);h.strokeStyle='#fff0ec';h.lineWidth=6;for(let k=0;k<3;k++){h.beginPath();h.arc(-8+k*2,700,14+k*13,-1.6,.6);h.stroke();}h.restore();leaf(12,712,34,-.1,['#0c2c20','#1e6a48','#38a068','#80d890']);}
    ball(24,730,19,.9);smile(62,722,15);E(94,727,11,9,TAN);duck(124,724,11);E(154,729,12,9,IND);sew(h,154,728,12,.2);cat(182,728,10);{bgPaint(h,bgPolyPath([[206,716],[310,714],[310,722],[208,724]]),WOOD,2,1);for(let k=0;k<7;k++)bgPaint(h,bgPolyPath([[212+k*15,722],[219+k*15,722],[219+k*15,744],[212+k*15,744]]),WOOD,2,1);}E(236,724,15,10,LEAF);sew(h,236,723,14,0);eleph(282,724,13,-1);
   },rnd,.12,TOP);
   {const s=g.createLinearGradient(0,0,0,26);s.addColorStop(0,'rgba(14,2,12,.9)');s.addColorStop(1,'rgba(14,2,12,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,26);}
   bgGrain(g,rnd,2);bgVignette(g,'rgba(18,2,24,.34)',.55);
  }
 },
 // 折り紙広場（モンストのハナレコグニのステージを参考に・12/28）：ちぎった和紙を重ねた床。藍の市松と橙のひし形、桜を散らした青、手まりを描いた灰白。中央に有刺鉄線を巻いた鳥居。
 //   壁は左右対称に灰色の岩と金をまぶした群青の紙、針金を巻いた柱、銀のひも、隅に朱色の水引の花結び、水色のきらめき
 origami:{
  base(g,rnd){
   const n=bgNoise(rnd),TOP={a:8,b:68,d:50};
   // 床の下地：青い和紙
   bgPixels(g,(x,y)=>{const a=n(x*.008,y*.008,4),c=bgMix([42,90,140],[62,116,160],bgStep(.3,.7,a));return c;});
   // 模様：市松とひし形・桜・手まり・麻の葉
   const check=(h,X,Y,W,H,s,c)=>{h.fillStyle=c;for(let i=0;i*s<W;i++)for(let j=0;j*s<H;j++)if((i+j)&1)h.fillRect(X+i*s,Y+j*s,s,s);},flower=(h,x,y,r,c,e,a=0)=>{h.save();h.translate(x,y);h.rotate(a);const P=new Path2D();for(let k=0;k<5;k++){const t=k*TAU/5,u=Math.cos(t),v=Math.sin(t),q=(o,d)=>[u*o-v*d,v*o+u*d];P.moveTo(...q(r*.12,-r*.1));P.quadraticCurveTo(...q(r*.55,-r*.62),...q(r,-r*.2));P.lineTo(...q(r*.8,0));P.lineTo(...q(r,r*.2));P.quadraticCurveTo(...q(r*.55,r*.62),...q(r*.12,r*.1));P.closePath();}h.fillStyle=c;h.fill(P);h.strokeStyle=e;h.lineWidth=1.3;h.stroke(P);h.lineWidth=.8;h.beginPath();for(let k=0;k<5;k++){const t=k*TAU/5;h.moveTo(0,0);h.lineTo(Math.cos(t)*r*.5,Math.sin(t)*r*.5);}h.stroke();h.fillStyle=e;h.beginPath();h.arc(0,0,r*.13,0,TAU);h.fill();h.restore();},temari=(h,x,y,r,c,a)=>{h.save();h.translate(x,y);h.rotate(a);const P=new Path2D();P.arc(0,0,r,0,TAU);h.fillStyle=c[0];h.fill(P);h.save();h.clip(P);for(const [o,w,e] of [[-.62,.34,c[1]],[0,.44,c[2]],[.62,.34,c[1]]]){h.fillStyle=e;h.beginPath();h.ellipse(o*r,0,w*r*.5,r*1.04,0,0,TAU);h.fill();}h.fillStyle='rgba(16,30,60,.28)';h.beginPath();h.arc(r*.5,r*.5,r*1.02,0,TAU);h.arc(-r*.2,-r*.2,r*1.02,0,TAU,true);h.fill();h.restore();h.strokeStyle=c[3];h.lineWidth=1;h.stroke(P);h.restore();};
   // ちぎった紙：毛羽だった白いふちと影。p＝形、fn＝中の模様
   const paper=(h,p,c,fn,edge='#8796a8')=>{const mk=(o,z)=>{const s=bgSpine([p[p.length-1],...p,p[0],p[1]],9).slice(9,-9).map(([x,y],i,A)=>{const k=i/9|0,t=i%9/9,a=p[k%p.length],b=p[(k+1)%p.length];return [x*.4+(a[0]+(b[0]-a[0])*t)*.6,y*.4+(a[1]+(b[1]-a[1])*t)*.6];});return bgPolyPath(s.map(([x,y],i)=>{const a=s[(i+1)%s.length],b=s[(i+s.length-1)%s.length],d=Math.hypot(a[0]-b[0],a[1]-b[1])||1,q=o+(n(x*.09+z,y*.09,3)-.5)*24+(rnd()-.5)*2;return [x+(a[1]-b[1])/d*q,y-(a[0]-b[0])/d*q];}));},O=mk(4.4,0),P=mk(-1,40);for(const [o,a] of [[8,.14],[4.5,.22],[2,.3]]){h.save();h.translate(o*.4,o);h.fillStyle='rgba(8,18,44,'+a+')';h.fill(O);h.restore();}h.fillStyle=edge;h.fill(O);h.strokeStyle='rgba(28,44,76,.6)';h.lineWidth=.9;h.stroke(O);h.fillStyle=c;h.fill(P);h.save();h.clip(P);fn(h);h.restore();h.strokeStyle='rgba(20,34,70,.35)';h.lineWidth=.8;h.stroke(P);};
   const IND=(X,Y,W,H)=>h=>{check(h,X,Y,W,H,21,'#394580');for(let j=0;j*63<H;j++)for(let i=0;i*63<W;i++){const x=X+31+i*63+(j&1)*31,y=Y+31+j*63;h.fillStyle='#8c6a5e';h.fill(bgPolyPath([[x-19,y],[x,y-19],[x+19,y],[x,y+19]]));h.fillStyle='#7a5450';h.fill(bgPolyPath([[x-12,y],[x,y-12],[x+12,y],[x,y+12]]));h.strokeStyle='rgba(190,150,110,.5)';h.lineWidth=.9;h.stroke(bgPolyPath([[x-16,y],[x,y-16],[x+16,y],[x,y+16]]));}},
    TEM=L=>h=>{for(const [x,y,r,k] of L)temari(h,x,y,r,k?['#8c6a5c','#a4846a','#6a5264','#5a4450']:['#4c74a8','#6c94bc','#3c5e98','#304a7c'],x*.7+y);},MICA=h=>{for(let i=0;i<160;i++){h.fillStyle=rnd()<.6?'rgba(120,180,220,.22)':'rgba(20,50,100,.25)';h.fillRect(rnd()*WIDTH,rnd()*HEIGHT,1+rnd()*2.4,1+rnd()*1.4);}},CHK=(X,Y,W,H,L)=>h=>{check(h,X,Y,W,H,31,'#4a88a8');for(const [x,y,r] of L)flower(h,x,y,r,'rgba(120,130,130,.4)','#a89468',x);};
   bgFlat(g,.9,.6,h=>{
    const VIO='#7a5c9c',PAL='#8ab0cc',GOL='#b0885c';
    paper(h,[[330,40],[640,30],[640,250],[560,246],[470,206],[420,150],[350,110]],'#5596b4',CHK(324,30,320,230,[[356,72,13],[446,128,14],[566,96,13],[502,176,14],[596,176,12]]));
    paper(h,[[200,60],[300,44],[380,70],[452,140],[440,176],[330,164],[230,196],[176,170]],'#3c78b0',MICA);
    paper(h,[[-20,40],[180,46],[236,100],[214,164],[150,216],[60,260],[-20,250]],'#435092',IND(-20,30,290,240));
    for(const [x,y,r,c,e,a] of [[270,60,15,VIO,GOL,.3],[292,84,10,PAL,GOL,1],[250,96,9,VIO,GOL,.6]])flower(h,x,y,r,c,e,a);
    paper(h,[[338,214],[400,186],[470,206],[560,240],[566,330],[500,356],[440,332],[390,338],[344,296]],'#7f93a6',TEM([[404,234,20,0],[452,254,17,1],[474,292,20,0],[520,262,15,1],[418,300,14,1],[540,316,17,0]]));
    paper(h,[[-20,266],[76,256],[110,290],[104,350],[60,396],[-20,400]],'#74889c',TEM([[70,300,20,0],[46,350,17,1],[20,300,16,1]]));
    paper(h,[[110,330],[176,316],[202,352],[196,408],[150,424],[96,408]],'#3468a0',MICA);
    paper(h,[[440,370],[520,350],[640,346],[640,520],[540,516],[470,470]],'#5a8cb8',CHK(430,340,210,190,[[506,398,14],[580,430,13],[520,470,14],[600,380,12]]));
    paper(h,[[-20,412],[90,420],[176,400],[236,436],[240,510],[170,556],[80,580],[-20,566]],'#404c8c',IND(-24,400,280,190));
    paper(h,[[186,398],[240,392],[284,430],[262,470],[222,440]],'#8496a8',()=>{},'#a2afbd');
    paper(h,[[336,560],[400,524],[480,540],[566,570],[580,640],[540,700],[460,670],[380,676],[338,626]],'#7b90a4',TEM([[396,576,18,0],[446,600,16,1],[500,590,19,0],[540,640,16,1],[416,646,15,1],[470,650,15,0]]));
    paper(h,[[60,596],[170,580],[216,618],[200,680],[120,706],[40,690]],'#3568a2',MICA);
    // 青い所に散る桜
    for(const [x,y,r] of [[148,274,15],[176,290,11],[158,304,9],[130,262,9],[206,252,10],[226,306,16],[196,326,10],[262,204,13],[252,270,9],[250,520,18],[284,500,12],[272,546,10],[300,590,15],[262,612,17],[236,586,10],[306,640,11],[256,672,14],[420,396,11],[396,440,14],[372,472,9],[410,500,12],[330,470,10],[318,400,9],[588,290,15],[600,320,12],[596,560,15],[606,592,11],[318,700,13]]){const v=rnd();flower(h,x,y,r,v<.55?VIO:v<.8?PAL:'#5c74b4',GOL,rnd()*6);}
   });
   // 折り目としわ
   bgFlat(g,.24,2,h=>{for(let k=0;k<12;k++){const x=rnd()*WIDTH,y=60+rnd()*620,a=rnd()*TAU,l=50+rnd()*90;h.strokeStyle='rgba(12,26,60,.4)';h.lineWidth=2.4;h.beginPath();h.moveTo(x,y);h.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);h.stroke();h.strokeStyle='rgba(210,232,250,.35)';h.beginPath();h.moveTo(x+2,y+2.4);h.lineTo(x+2+Math.cos(a)*l,y+2.4+Math.sin(a)*l);h.stroke();}});
   bgShade(g,n,.7,[6,14,40],[214,236,255]);
   const WIRE=['#141c34','#3c4a66','#66789a','#a8b8d0'],coil=(h,x,y0,y1,w,c)=>{h.save();h.lineCap='round';bgRope(h,[[x,y0],[x+w*.12,(y0+y1)/2],[x,y1]],w*.42,c,0);for(let y=y0+w*.3;y<y1;y+=w*.42){const u=w*(.9+rnd()*.22),v=(rnd()-.5)*w*.2;for(const [o,e,q] of [[0,c[0],w*.42],[0,c[1],w*.28],[-.5,c[3],w*.1]]){h.strokeStyle=e;h.lineWidth=q;h.beginPath();h.moveTo(x-u*.62,y+v+o);h.quadraticCurveTo(x,y+w*.34+v+o,x+u*.62,y-w*.06+v+o);h.stroke();}}h.restore();},barb=(h,p,w,c,m=26)=>{bgRope(h,p,w,c,2.2);const s=bgSpine(p,10);let d=m*.5;for(let i=1;i<s.length;i++){d+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);if(d<m)continue;d=0;const [x,y]=s[i],a=Math.atan2(s[i][1]-s[i-1][1],s[i][0]-s[i-1][0]);for(const t of [a+1.1,a+2.1,a-1.1,a-2.1])for(const [e,q] of [[c[0],w*1.2],[c[2],w*.62]]){h.strokeStyle=e;h.lineWidth=q;h.lineCap='round';h.beginPath();h.moveTo(x,y);h.lineTo(x+Math.cos(t)*w*4.2,y+Math.sin(t)*w*4.2);h.stroke();}}};
   // 中央の鳥居：床に立つ影つきの針金
   bgFlat(g,.34,5,h=>{h.fillStyle='#060e28';h.fillRect(238,306,30,70);h.fillRect(352,306,30,70);h.fillRect(214,300,192,12);});
   bgFlat(g,.58,.6,h=>{coil(h,250,268,344,24,WIRE);coil(h,370,268,344,24,WIRE);barb(h,[[196,318],[222,292],[250,270],[282,262],[310,266],[338,262],[370,270],[398,292],[424,318]],2.6,WIRE);barb(h,[[242,262],[276,270],[310,260],[344,270],[378,262]],2.6,WIRE);bgRope(h,[[240,342],[224,356],[232,372],[214,380]],1.7,WIRE);bgRope(h,[[380,342],[396,356],[388,372],[406,380]],1.7,WIRE);bgRope(h,[[234,256],[250,270],[266,254]],1.8,WIRE);bgRope(h,[[354,254],[370,270],[386,256]],1.8,WIRE);});
   g.save();g.globalCompositeOperation='lighter';for(const [x,y,r] of [[248,226,17],[372,226,17],[156,470,14],[464,470,14]]){bgMist(g,x,y,r*1.9,'#30c0e0',.2);g.globalAlpha=.42;bgTwinkle(g,x,y,r,'#2a9cc4');bgTwinkle(g,x,y,r*.55,'#a0ffe0');g.globalAlpha=1;}g.restore();
   bgSoftLayer(g,22,h=>{h.strokeStyle='rgba(6,14,36,.5)';h.lineWidth=84;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   const ROCK=['#1c2034','#52586e','#80869a','#b4b8c8'],BLUE=['#0c1440','#1c3486','#2c54b8','#5088dc'],DEEP=['#08122c','#143060','#1f4c88','#3c78b4'],RED=['#4a0e0c','#a83420','#e05c34','#ffa070'],SIL=['#18203a','#566688','#8c9cbc','#d4def0'],glow=[[82,14,13],[196,20,9],[226,14,11],[310,8,14],[18,122,12],[24,359,12],[18,596,12],[74,718,16],[176,728,11],[222,724,10]];
   bgMirror(g,h=>{
    const rock=(p,c=ROCK,m=150)=>{const P=bgPolyPath(bgSpine([...p,p[0]],5).map(([x,y])=>[x+(rnd()-.5)*2.6,y+(rnd()-.5)*2.6]));bgPaint(h,P,c,5,1.2);let a=1e9,b=1e9,A=0,B=0;for(const [x,y] of p){a=Math.min(a,x);b=Math.min(b,y);A=Math.max(A,x);B=Math.max(B,y);}bgStipple(h,P,[a,b,A-a,B-b],m,[c[1],c[3],c[0]],rnd,1.3);h.save();h.clip(P);for(let k=0;k<3;k++){let x=a+rnd()*(A-a),y=b;h.strokeStyle=c[0];h.globalAlpha=.6;h.lineWidth=1;h.beginPath();h.moveTo(x,y);while(y<B)h.lineTo(x+=(rnd()-.5)*14,y+=6+rnd()*6);h.stroke();}h.restore();return [P,a,b,A,B];},gold=(p,c=BLUE)=>{const [P,a,b,A,B]=rock(p,c,60);h.save();h.clip(P);for(let k=0;k<(A-a)*(B-b)/16;k++){const t=rnd();h.fillStyle=t<.7?'#d8b45c':'#f8e8a0';h.globalAlpha=.35+rnd()*.5;h.fillRect(a+rnd()*(A-a),b+rnd()*(B-b)*(.3+rnd()*.7),.7+rnd()*1.6,.7+rnd()*1.2);}h.restore();},ume=(x,y,s)=>{for(let k=0;k<5;k++){const a=-Math.PI/2+k*TAU/5,u=Math.cos(a),v=Math.sin(a),w=.42;bgRope(h,[[x,y],[x+Math.cos(a-w)*s*.8,y+Math.sin(a-w)*s*.8],[x+u*s*1.16,y+v*s*1.16],[x+Math.cos(a+w)*s*.8,y+Math.sin(a+w)*s*.8],[x,y]],s*.085+.5,RED);}h.fillStyle=RED[0];h.beginPath();h.arc(x,y,s*.2,0,TAU);h.fill();h.fillStyle=RED[2];h.beginPath();h.arc(x-.4,y-.4,s*.14,0,TAU);h.fill();},wisp=(p,w=2.4)=>bgPaint(h,bgRibbon(p,t=>w*(1-t*.8)+.4),SIL,w*.5,.9);
    // 奥：岩・群青の紙・透かし模様の青い布
    h.fillStyle='#0a1026';h.fillRect(0,0,310,64);
    {const P=bgPolyPath([[196,-4],[310,-4],[310,64],[268,60],[222,64],[204,48]]);bgPaint(h,P,DEEP,5,1);h.save();h.clip(P);h.strokeStyle='rgba(90,160,210,.34)';h.lineWidth=.8;for(let i=0;i<13;i++)for(let j=0;j<8;j++){h.beginPath();h.arc(202+i*9+(j&1)*4.5,2+j*8,5.6,0,TAU);h.stroke();}h.restore();}
    rock([[92,-6],[150,-6],[148,24],[120,30],[96,22]]);rock([[186,-6],[212,-6],[206,30],[190,36]]);gold([[126,16],[164,6],[202,22],[206,58],[176,66],[148,60],[130,42]]);rock([[40,44],[78,34],[132,46],[128,58],[84,66],[52,66]]);gold([[-6,-6],[50,-6],[62,24],[46,56],[14,62],[-6,58]]);rock([[46,4],[84,0],[104,22],[86,38],[56,32]]);
    bgRope(h,[[96,22],[126,14],[156,8]],1.5,RED);bgRope(h,[[104,30],[132,24]],1.4,RED);
    ume(60,20,17);bgRope(h,[[-4,18],[14,10],[32,16],[44,20]],1.7,RED);bgRope(h,[[-4,30],[10,46],[34,42],[50,28]],1.7,RED);bgRope(h,[[66,34],[74,44],[70,54]],1.7,RED);
    // 銀のひもと針金の柱
    bgRope(h,[[-6,46],[24,52],[52,48],[80,30],[108,16],[140,16],[164,26],[190,36],[216,30]],2.6,SIL);bgRope(h,[[142,12],[160,22],[176,40],[196,40],[214,24]],1.9,SIL);
    coil(h,146,14,52,15,SIL);wisp([[138,46],[134,58],[120,66]],2.6);wisp([[154,46],[170,40],[182,52],[190,44]],2.4);wisp([[136,18],[126,10],[116,14]],2.2);
    coil(h,214,26,58,13,SIL);wisp([[208,54],[204,64],[192,70]],2.4);wisp([[220,54],[230,62],[238,70]],2.2);
    bgRope(h,[[220,14],[236,6],[250,16],[240,30],[252,36],[262,26],[278,34],[292,22],[310,24]],1.9,SIL);bgRope(h,[[226,24],[240,20],[256,8],[272,14],[266,24]],1.5,SIL);
    coil(h,310,14,60,18,SIL);bgPaint(h,bgLoop([[296,22],[298,6],[310,2],[322,6],[324,22],[310,28]]),SIL,3,1);h.strokeStyle=SIL[0];h.lineWidth=1;for(const x of [303,310,317]){h.beginPath();h.moveTo(x,6);h.lineTo(x,25);h.stroke();}wisp([[302,52],[296,64],[300,74]],2.2);
    // 左の壁：群青の紙・岩・針金の柱・朱のひも。くり返し
    h.fillStyle='#0a1024';h.fillRect(0,58,30,650);
    for(const y of [64,301,538]){h.save();h.translate(0,y);
     rock([[-6,-4],[30,0],[42,30],[34,58],[-6,60]]);gold([[-6,76],[30,70],[46,96],[36,126],[-6,132]],['#0c2050','#1c5aa0','#3488cc','#70c0ec']);rock([[-6,118],[34,116],[40,146],[28,166],[-6,168]]);gold([[-6,160],[36,150],[46,182],[34,212],[8,220],[-6,214]]);rock([[-6,206],[28,208],[36,228],[24,242],[-6,240]]);
     bgRope(h,[[-4,18],[14,34],[24,56],[40,70]],1.7,RED);bgRope(h,[[-4,148],[16,160],[30,184],[28,208]],1.7,RED);
     bgRope(h,[[30,-6],[34,14],[26,34],[32,56]],2.1,SIL);coil(h,32,58,112,16,SIL);bgRope(h,[[-6,84],[12,74],[30,78]],2,SIL);bgRope(h,[[-6,108],[10,118],[28,108]],2,SIL);wisp([[38,60],[50,52],[46,42]],2.4);wisp([[38,106],[50,112],[50,130],[42,136]],2.8);wisp([[24,108],[14,122],[18,136]],2.4);wisp([[26,60],[14,56],[10,46]],2.2);
     bgRope(h,[[30,112],[22,136],[30,160],[24,186],[32,212],[28,236]],2.1,SIL);wisp([[24,186],[40,184],[50,194],[56,188]],2.4);wisp([[28,226],[40,228],[48,220]],2.2);barb(h,[[-6,176],[12,184],[26,180]],1.4,SIL,14);h.restore();}
    // 手前：群青の折り紙・岩・水引・大きなきらめき
    h.fillStyle='#0a1026';h.fillRect(0,716,310,30);rock([[40,726],[96,714],[140,720],[142,746],[40,746]],DEEP);gold([[112,720],[150,708],[206,716],[238,710],[242,746],[112,746]]);bgPaint(h,bgPolyPath([[222,702],[262,712],[276,722],[310,716],[310,746],[226,746]]),DEEP,4,1.2);bgPaint(h,bgPolyPath([[262,712],[276,722],[268,744],[240,746]]),BLUE,3,1);bgStipple(h,bgPolyPath([[222,702],[310,716],[310,746],[226,746]]),[222,702,88,44],130,['#5088c0','#c8b070'],rnd,.7);
    rock([[-6,694],[34,700],[44,724],[34,746],[-6,746]]);ume(34,716,19);bgRope(h,[[-4,690],[14,696],[26,708]],1.7,RED);bgRope(h,[[-4,734],[12,740],[28,728]],1.7,RED);bgRope(h,[[46,724],[62,740],[80,744]],1.7,RED);bgRope(h,[[50,738],[84,728],[112,736],[140,726],[172,736]],2,SIL);
    {const x=310,y=728;for(const [r,c] of [[25,'#1c86bc'],[17,'#58d8ec'],[9,'#e0fffa']]){h.save();h.translate(x,y);h.scale(1,.72);bgTwinkle(h,0,0,r,c);h.rotate(Math.PI/4);bgTwinkle(h,0,0,r*.8,c);h.restore();}}
    for(const [x,y,r] of glow){bgTwinkle(h,x,y,r,'#1c94c8');bgTwinkle(h,x,y,r*.62,'#6ce8ec');bgTwinkle(h,x,y,r*.32,'#f0ffff');}
   },rnd,.1,TOP);
   {const s=g.createLinearGradient(0,0,0,26);s.addColorStop(0,'rgba(3,6,18,.88)');s.addColorStop(1,'rgba(3,6,18,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,26);}
   g.save();g.globalCompositeOperation='lighter';for(const m of [0,1])for(const [x,y,r] of glow)bgMist(g,m?WIDTH-x:x,bgTopY(y,TOP),r*2.4,'#30b0f0',.36);g.restore();
   g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=0.42;g.fillStyle='#f0f8ff';g.fillRect(0,0,WIDTH,HEIGHT);g.restore(); // 全体を気持ち明るく（12/28 ユーザー指定）
   bgGrain(g,rnd,2);bgVignette(g,'rgba(4,8,30,.18)',.55);
  }
 },
 // 崩れた洞穴（モンストのカカゴセデクのステージを参考に・12/28）：暗い緑の床に、破れかけた竹の編み目が広がる。黒くほつれた穴と、青緑の小さな光。
 //   壁は左右対称に竹の格子・はがれて反った竹・赤い実の付いた黒いつる。奥は山になった赤い縄と、中央に大きな緑の錠前、手前も赤い縄と金具
 cave:{
  base(g,rnd){
   const n=bgNoise(rnd),TOP={a:8,b:68,d:50};
   bgPixels(g,(x,y)=>{const a=n(x*.007,y*.007,2),m=Math.exp(-(((x-310)/70)**2)),e=Math.hypot((x-310)/340,(y-380)/430),c=bgMix(bgMix([20,46,42],[34,68,58],bgStep(.3,.7,a)),[9,30,34],m*.55),k=1.06-bgStep(.6,1.2,e)*.5;return [c[0]*k,c[1]*k,c[2]*k];});
   // 竹の編み目：縦と横の細い板をかわるがわる重ね、所々で折れて切れる
   const SL=['#524b34','#5e553a','#484430','#6a5f40'],slat=(h,x,y,l,w,v,c,b=0)=>{const j=()=>(rnd()-.5)*3,p=v?[[x-w/2,y+j()*2],[x-w*.1,y-1+j()],[x+w/2,y+j()*2],[x+w/2+b,y+l/2],[x+w/2,y+l+j()*2],[x+j(),y+l+2],[x-w/2,y+l+j()*2],[x-w/2+b,y+l/2]]:[[x+j()*2,y-w/2],[x+l/2,y-w/2+b],[x+l+j()*2,y-w/2],[x+l+2,y+j()],[x+l+j()*2,y+w/2],[x+l/2,y+w/2+b],[x+j()*2,y+w/2],[x-1,y+j()]],P=bgPolyPath(p);h.save();h.translate(2.4,3.6);h.fillStyle='rgba(4,14,14,.55)';h.fill(P);h.restore();h.fillStyle=c;h.fill(P);h.save();h.clip(P);h.fillStyle='rgba(214,196,136,.2)';h.fillRect(x-w,y-w,v?w*.75:l+w*2,v?l+w*2:w*.75);h.fillStyle='rgba(8,12,8,.34)';if(v)h.fillRect(x+w*.2,y-9,w,l+18);else h.fillRect(x-9,y+w*.2,l+18,w);h.strokeStyle='rgba(20,20,12,.4)';h.lineWidth=.7;h.beginPath();for(let k=0;k<2;k++){const o=(rnd()-.5)*w*.7;if(v){h.moveTo(x+o,y);h.lineTo(x+o+b*.6,y+l);}else{h.moveTo(x,y+o);h.lineTo(x+l,y+o+b*.6);}}h.stroke();h.restore();h.strokeStyle='rgba(14,16,10,.75)';h.lineWidth=.9;h.stroke(P);};
   const has=(x,y)=>n(x*.0105+3,y*.0085+7,3)+Math.exp(-(((Math.abs(x-310)-92)/80)**2))*.16-Math.exp(-(((x-310)/26)**2))*.2>.53;
   bgFlat(g,.74,.6,h=>{const V=[],H=[];for(let x=52;x<580;x+=19)for(let y=44;y<710;){const l=34+rnd()*70;if(has(x,y+l/2)&&rnd()<.86)V.push([x+(rnd()-.5)*4,y,l,9+rnd()*5,(rnd()-.5)*5,rnd()*4|0]);y+=l+3;}for(let y=52;y<706;y+=21)for(let x=46;x<570;){const l=34+rnd()*76;if(has(x+l/2,y)&&rnd()<.86)H.push([x,y+(rnd()-.5)*4,l,9+rnd()*5,(rnd()-.5)*5,rnd()*4|0]);x+=l+3;}
    for(const [x,y,l,w,b,c] of V)slat(h,x,y,l,w,1,SL[c],b);for(const [x,y,l,w,b,c] of H)slat(h,x,y,l,w,0,SL[c],b);for(const [x,y,l,w,b] of V)for(let v=y+8;v<y+l-8;v+=42)if(rnd()<.75){h.save();h.beginPath();h.rect(x-w,v,w*2,15);h.clip();slat(h,x,y,l,w,1,SL[(v|0)%4],b);h.restore();}
    // 折れて横たわる板
    for(const [x,y,l,a] of [[196,330,120,-.35],[438,306,104,.5],[236,560,130,.3],[404,618,120,-.42],[178,164,96,.36],[452,470,96,-.6]]){h.save();h.translate(x,y);h.rotate(a);slat(h,-l/2,0,l,11,0,SL[1],3);h.restore();}});
   // ほつれた黒い穴：横へけば立つ
   bgFlat(g,.8,1.2,h=>{for(const [x,y,s] of [[488,196,1],[128,300,.9],[486,420,.8],[138,560,1.05],[500,626,.9],[196,96,.7]]){const p=[];for(let k=0;k<12;k++){const a=k*TAU/12,r=.7+rnd()*.5;p.push([x+Math.cos(a)*44*s*r,y+Math.sin(a)*30*s*r]);}const P=bgShag(p,18*s,rnd,[x<310?.9:-.9,.1],2);h.fillStyle='#0e211f';h.fill(P);h.fillStyle='#152c2a';h.save();h.translate(3,-3);h.scale(1,1);h.globalAlpha=.6;h.fill(bgLoop(p));h.restore();}});
   // 中央の裂け目：奥に青い葉と水がのぞく
   bgFlat(g,.62,3,h=>{for(const [y,q] of [[128,120],[330,150],[540,150]]){const l=[],r=[];for(let k=0;k<=9;k++){const t=k/9,w=Math.sin(Math.PI*t)*25*(.5+rnd()*.8);l.push([310-w+(rnd()-.5)*5,y+q*t]);r.unshift([310+w+(rnd()-.5)*5,y+q*t]);}const P=bgPolyPath(l.concat(r));h.fillStyle='#071a20';h.fill(P);h.save();h.clip(P);for(let k=0;k<12;k++){const u=298+rnd()*24,v=y+rnd()*q,L=new Path2D();L.ellipse(u,v,3,11,rnd()*2-1,0,TAU);h.fillStyle=['#0e2e34','#143c36','#0c262e'][k%3];h.fill(L);}h.restore();}h.strokeStyle='#0c1d1b';h.lineWidth=1.8;for(const [x,y,a] of [[470,520,.3],[150,440,2.6],[430,130,-.5]]){let X=x,Y=y,t=a;h.beginPath();h.moveTo(X,Y);for(let k=0;k<9;k++){t+=(rnd()-.5)*1.3;X+=Math.cos(t)*12;Y+=Math.sin(t)*12;h.lineTo(X,Y);}h.stroke();}});
   bgShade(g,n,.7,[2,10,10],[170,210,160]);
   g.save();g.globalCompositeOperation='lighter';for(const [x,y,r] of [[392,236,9],[402,246,5],[418,244,3],[208,632,9],[218,622,6],[238,642,3],[216,606,3],[180,214,4],[446,560,5],[454,570,3],[122,410,4],[512,320,4],[300,452,5]]){bgMist(g,x,y,r*4,'#2cc0a0',.26);g.fillStyle='rgba(90,220,190,.5)';g.beginPath();g.arc(x,y,r*.8,0,TAU);g.fill();g.fillStyle='rgba(170,255,226,.4)';g.beginPath();g.arc(x-r*.15,y-r*.15,r*.45,0,TAU);g.fill();}g.restore();
   bgSoftLayer(g,15,h=>{h.strokeStyle='rgba(3,12,11,.92)';h.lineWidth=80;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   const BAM=['#1e1a0e','#5a4a28','#8e743e','#c4a662'],OLV=['#12170e','#343822','#565636','#807c50'],ROPE=['#340a06','#7c2014','#b83c24','#ec7850'],LOCK=['#0c201a','#2a5444','#4c8068','#90bc98'],VINE=['#060a0a','#141c1a','#263230','#465450'],PIPE=['#0a1614','#24403a','#3e6458','#74a08c'];
   const lamps=[[250,18,4],[264,40,5],[236,46,3],[286,52,6],[298,62,3],[150,20,3],[126,56,3],[196,60,3],[22,130,3],[30,372,3],[20,600,3],[100,716,3],[246,712,3]];
   bgMirror(g,h=>{
    const strip=(x0,y0,x1,y1,w,c)=>{const a=Math.atan2(y1-y0,x1-x0),l=Math.hypot(x1-x0,y1-y0);h.save();h.translate(x0,y0);h.rotate(a);bgPaint(h,bgPolyPath([[0,-w],[l*.3,-w*.8],[l*.7,-w*1.05],[l,-w*.9],[l+3,0],[l,w],[l*.5,w*.85],[0,w]]),c,w*.6,.9);h.strokeStyle=c[0];h.globalAlpha=.5;h.lineWidth=.6;h.beginPath();h.moveTo(2,w*.1);h.lineTo(l-2,-w*.1);h.moveTo(l*.2,w*.5);h.lineTo(l*.8,w*.4);h.stroke();h.restore();};
    const weave=(x,y,w,q,s,c,b=.42)=>{const U=[];for(let u=x;u<x+w;u+=s)strip(u,y+rnd()*6,u+(rnd()-.5)*3,y+q-rnd()*9,s*b*.5,c);let r=0;for(let v=y+s/2;v<y+q;v+=s,r++){strip(x-rnd()*4,v,x+w+rnd()*7,v+(rnd()-.5)*3,s*b*.5,c);for(let u=x+(r&1)*s;u<x+w;u+=s*2)strip(u,v-s*.44,u,v+s*.44,s*b*.5,c);}};
    const curl=(p,w,c=BAM)=>{const P=bgRibbon(p,t=>w*Math.sin(Math.PI*(.12+t*.86))+.8);h.save();h.translate(3,4);h.fillStyle='rgba(2,8,8,.5)';h.fill(P);h.restore();bgPaint(h,P,c,w*.6,1);const s=bgSpine(p,6);h.strokeStyle=c[1];h.lineWidth=.8;h.beginPath();s.forEach(([x,y],i)=>i?h.lineTo(x+1,y):h.moveTo(x+1,y));h.stroke();};
    const vine=(p,w)=>{bgPaint(h,bgRibbon(p,t=>w*(1-t*.6)+.6),VINE,w*.5,1);const s=bgSpine(p,5);for(let k=2;k<s.length-1;k+=3){const [x,y]=s[k];h.fillStyle='#4a0c08';h.beginPath();h.ellipse(x,y,w*.62,w*.4,k,0,TAU);h.fill();h.fillStyle='#d03a22';h.beginPath();h.ellipse(x-.4,y-.5,w*.42,w*.24,k,0,TAU);h.fill();}};
    // 奥：暗がりに竹の格子
    h.fillStyle='#07110f';h.fillRect(0,0,310,64);h.fillStyle='#0b1916';h.fillRect(0,60,34,650);weave(64,4,160,62,12,OLV,.5);weave(214,42,96,22,10,OLV,.5);
    bgPaint(h,bgPolyPath([[96,28],[222,26],[222,32],[96,34]]),PIPE,2,1);bgPaint(h,bgPolyPath([[110,52],[222,50],[222,56],[110,58]]),PIPE,2,1);for(const x of [118,160,206])bgPaint(h,bgPolyPath([[x-4,22],[x+4,22],[x+4,60],[x-4,60]]),PIPE,2,1);
    // 隅：ななめに編んだ竹
    for(let k=0;k<7;k++)strip(-8,64-k*15,66-k*4,-8+k*3-10,4.6,BAM);for(let k=0;k<7;k++)strip(-6+k*13,-8,26+k*11,68-k*5,4.4,BAM);for(let k=0;k<5;k++)strip(2+k*14,54-k*10,18+k*14,34-k*10,4.6,BAM);curl([[60,4],[84,14],[98,34],[92,54]],5);
    // 赤い縄の山
    const pile=(x,y,s,m)=>{for(let k=0;k<m;k++){const p=[],a=rnd()*TAU,q=.6+rnd()*.7;for(let j=0;j<6;j++)p.push([x+Math.cos(a+j*1.35*q)*s*(1+rnd()*.4)*1.25,y+Math.sin(a+j*1.35*q)*s*(.5+rnd()*.25)]);bgRope(h,p,2.9,ROPE);}};h.fillStyle='rgba(8,4,4,.6)';h.beginPath();h.ellipse(172,36,56,24,0,0,TAU);h.fill();pile(138,28,20,4);pile(172,22,22,5);pile(200,38,18,4);pile(168,48,20,4);bgRope(h,[[112,30],[96,44],[106,60],[126,58],[132,46]],2.9,ROPE);bgRope(h,[[206,50],[220,62],[204,70],[190,60]],2.6,ROPE);vine([[150,60],[168,52],[180,62],[196,58]],4);
    // 中央の錠前
    {bgPaint(h,bgPolyPath([[200,18],[310,16],[310,46],[202,44]]),LOCK,5,1.3);h.strokeStyle=LOCK[0];h.lineWidth=1;h.beginPath();h.moveTo(204,38);h.lineTo(310,39);h.moveTo(204,23);h.lineTo(310,22);h.stroke();for(const x of [210,226,242]){h.fillStyle=LOCK[0];h.beginPath();h.arc(x,30,2.8,0,TAU);h.fill();h.fillStyle=LOCK[3];h.beginPath();h.arc(x-.6,29.2,1.5,0,TAU);h.fill();}
     const P=bgPolyPath([[272,6],[310,2],[348,6],[368,28],[352,54],[332,66],[288,66],[268,54],[252,28]]);bgPaint(h,P,LOCK,7,1.5);bgStipple(h,P,[250,2,62,66],380,['#1c4034','#7cb090','#386c54','#18302a'],rnd,1.3);h.strokeStyle='rgba(10,30,24,.8)';h.lineWidth=1.4;h.stroke(bgPolyPath([[278,12],[310,8],[342,12],[358,29],[345,50],[328,59],[292,59],[275,50],[262,29]]));h.strokeStyle='rgba(190,230,190,.4)';h.lineWidth=.9;h.stroke(bgPolyPath([[279,14],[310,10],[341,14],[356,29],[343,49],[327,57],[293,57],[277,49],[264,29]]));h.strokeStyle='#10261e';h.lineWidth=1;h.beginPath();h.moveTo(274,16);h.lineTo(284,24);h.lineTo(280,34);h.stroke();
     for(const [x,y] of [[286,16],[272,30],[286,50]]){h.fillStyle=LOCK[0];h.beginPath();h.arc(x,y,2.6,0,TAU);h.fill();h.fillStyle=LOCK[3];h.beginPath();h.arc(x-.5,y-.6,1.3,0,TAU);h.fill();}const K=new Path2D();K.arc(310,28,9,0,TAU);const T=bgPolyPath([[305.6,32],[314.4,32],[319,52],[301,52]]);h.fillStyle='#8cb898';for(const o of [K,T]){h.save();h.translate(0,1.6);h.fill(o);h.restore();}h.fillStyle='#04100c';h.fill(K);h.fill(T);}
    // 左の壁：格子・反った竹・赤い実のつる。くり返し
    for(const y of [62,299,536]){h.save();h.translate(0,y);weave(2,6,30,226,11,OLV,.5);
     vine([[-6,14],[22,30],[34,58],[18,84],[-6,92]],7);vine([[-6,120],[20,112],[36,132],[30,164],[8,178],[-6,170]],7.6);vine([[-6,206],[16,196],[30,214],[20,238]],6);
     curl([[4,4],[24,26],[20,54],[40,82],[34,108]],4.6);curl([[2,88],[22,110],[44,128],[40,156]],5);curl([[0,150],[18,168],[22,196],[44,216],[42,240]],4.8);curl([[26,60],[42,72],[46,92]],3);strip(-4,72,44,66,4,BAM);strip(-4,184,40,190,4,BAM);strip(-4,226,34,220,3.6,BAM);bgRope(h,[[-4,36],[14,44],[10,62],[-4,66]],2.4,ROPE);bgRope(h,[[-4,196],[14,206],[6,222],[-4,224]],2.4,ROPE);h.restore();}
    // 手前：竹・赤い縄・錠の金具
    h.fillStyle='#07110f';h.fillRect(0,714,310,32);weave(30,708,226,30,11,OLV,.5);for(let k=0;k<6;k++)strip(-6,744-k*13,44-k*5,700+k*3,4.4,BAM);curl([[30,744],[54,724],[84,718],[104,704]],5);curl([[60,744],[80,732],[116,734]],4);pile(150,728,17,3);pile(186,730,18,4);bgRope(h,[[116,738],[130,714],[158,712],[176,724],[206,712],[232,722]],2.8,ROPE);bgPaint(h,bgPolyPath([[236,716],[258,706],[310,704],[310,746],[232,746]]),LOCK,5,1.3);bgStipple(h,bgPolyPath([[240,712],[310,706],[310,744],[240,744]]),[236,704,74,40],160,['#1c4034','#7cb090','#386c54'],rnd,1.2);h.strokeStyle=LOCK[0];h.lineWidth=1.2;h.beginPath();h.moveTo(242,722);h.lineTo(262,713);h.lineTo(310,711);h.stroke();for(const x of [256,284]){h.fillStyle=LOCK[0];h.beginPath();h.arc(x,729,3,0,TAU);h.fill();h.fillStyle=LOCK[3];h.beginPath();h.arc(x-.6,728.2,1.5,0,TAU);h.fill();}
    for(const [x,y,r] of lamps){h.fillStyle='#38c8a8';h.beginPath();h.arc(x,y,r,0,TAU);h.fill();h.fillStyle='#b8ffe8';h.beginPath();h.arc(x-r*.2,y-r*.2,r*.55,0,TAU);h.fill();}
   },rnd,.11,TOP);
   {const s=g.createLinearGradient(0,0,0,26);s.addColorStop(0,'rgba(2,6,5,.9)');s.addColorStop(1,'rgba(2,6,5,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,26);}
   g.save();g.globalCompositeOperation='lighter';for(const m of [0,1])for(const [x,y,r] of lamps)bgMist(g,m?WIDTH-x:x,bgTopY(y,TOP),r*5,'#20c0a0',.36);g.restore();
   bgGrain(g,rnd,2);bgVignette(g,'rgba(0,8,8,.3)',.55);
  }
 },
 // 針止め場（モンストのユビレギリのステージを参考に・12/28）：生成りの布の床に、藤色と砂色の大きな青海波。黒い針と真ちゅうの針が刺さり、糸をかけた針山の影が落ちる。
 //   壁は左右対称に金の糸巻きの俵と白い房、紫の雲の織物、針穴のある黒い針と、たるんだ糸に下がる藍の房飾り
 needles:{
  base(g,rnd){
   const n=bgNoise(rnd),TOP={a:8,b:68,d:50};
   bgPixels(g,(x,y)=>[158,142,112]);
   // 青海波：奥から順に円を重ねる
   bgFlat(g,1,.5,h=>{const R=79;for(let j=0;j<21;j++)for(let i=-1;i<6;i++){const x=310+(i-2)*R*2+(j&1)*R,y=30+j*42,s=h.createRadialGradient(x,y,6,x,y,R);s.addColorStop(0,'#a8977a');s.addColorStop(.7,'#b4a484');s.addColorStop(1,'#a39276');h.fillStyle=s;h.beginPath();h.arc(x,y,R,0,TAU);h.fill();for(const [r,c,w] of [[R-1,'#7f6a62',2],[R-6,'#96847c',5],[R-11,'#8a7058',1.6],[R-33,'#8a7058',1.4],[R-38,'#988678',6],[R-43,'#8a7058',1.4],[R-62,'#94815f',1.4]]){h.strokeStyle=c;h.lineWidth=w;h.beginPath();h.arc(x,y,r,0,TAU);h.stroke();}}});
   // 布の織り目・黄ばみ・すり切れ
   bgPixels(g,(x,y)=>{const a=n(x*.007,y*.007,2)-.5,e=Math.hypot((x-310)/350,(y-370)/420),v=((x%3===0?.05:0)+(y%3===0?.05:0))+Math.max(0,-a)*.5+bgStep(.55,1.2,e)*.3;return a>.1?[104,84,60,Math.min(.3,(a-.1)*.8+v*.6)]:[66,50,58,Math.min(.5,v)];});
   bgFlat(g,.5,.7,h=>{for(let i=0;i<170;i++){const x=rnd()*WIDTH,y=50+rnd()*650,a=rnd()<.5?0:Math.PI/2,l=6+rnd()*22;h.strokeStyle=rnd()<.5?'rgba(80,60,56,.4)':'rgba(236,222,186,.5)';h.lineWidth=.8;h.beginPath();h.moveTo(x,y);h.quadraticCurveTo(x+Math.cos(a)*l*.5+rnd()*4,y+Math.sin(a)*l*.5+rnd()*4,x+Math.cos(a)*l,y+Math.sin(a)*l);h.stroke();}});
   const DARK=['#16101c','#362a38','#5a4a56','#8c7a80'],BRASS=['#4a3010','#8c6426','#bc9040','#e8c474'],GOLD=['#4c2c08','#9c661a','#d89c30','#f8d470'],WHITE=['#4c4c68','#9c9cb4','#ccccd8','#f6f4f0'],PUR=['#241c38','#4a4066','#6e6290','#9c90b4'],TASS=['#141040','#302a86','#5048bc','#8c84e4'],STR=['#30241e','#7c6a54','#a8967a','#d8caa8'],WOOD=['#2c1a08','#6a4818','#987028','#c8a048'];
   // 針：頭 (x,y) から先へ長さ l、向き a
   const needle=(h,x,y,l,w,a,c=DARK)=>{h.save();h.translate(x,y);h.rotate(a);bgPaint(h,bgLoop([[-w*.9,0],[-w,-w*1.6],[0,-w*2.6],[w,-w*1.6],[w*.95,0],[w*.8,l*.3],[w*.6,l*.8],[0,l],[-w*.6,l*.8],[-w*.8,l*.3]]),c,w*.55,1);h.fillStyle=c[0];h.beginPath();h.ellipse(0,w*.5,w*.34,w*2.1,0,0,TAU);h.fill();h.fillStyle=c[3];h.fillRect(-w*.56,w*3.4,w*.26,l*.4);h.restore();};
   // 床の針山・針と、その影
   bgFlat(g,.3,4,h=>{h.fillStyle='#241420';h.beginPath();h.ellipse(196,436,62,44,.2,0,TAU);h.fill();h.fill(bgPolyPath([[436,270],[446,262],[476,292],[470,298]]));h.fill(bgPolyPath([[390,494],[398,488],[452,528],[446,538]]));});
   bgFlat(g,.6,.6,h=>{
    {const c=['#40302c','#6e5c48','#8c7858','#b09c74'],P=bgLoop([[142,404],[150,362],[184,346],[222,352],[242,386],[238,428],[208,452],[168,450]]);bgPaint(h,P,c,11,1.4);h.save();h.clip(P);for(let k=0;k<9;k++){const u=(k-4)/4;h.strokeStyle='rgba(74,56,40,.7)';h.lineWidth=2.2;h.beginPath();h.moveTo(190+u*12,346);h.quadraticCurveTo(190+u*74,398,192+u*14,454);h.stroke();h.strokeStyle='rgba(222,206,158,.5)';h.lineWidth=1.2;h.beginPath();h.moveTo(192+u*12,346);h.quadraticCurveTo(193+u*74,398,194+u*14,454);h.stroke();}h.restore();bgStipple(h,P,[140,344,104,110],420,['rgba(90,74,50,.4)','rgba(220,206,160,.3)'],rnd,.8);bgPaint(h,bgLoop([[172,350],[178,336],[194,330],[210,338],[214,352],[194,358]]),['#382c24','#5c4a38','#7a6448','#a08a64'],4,1);
     bgRope(h,[[186,336],[170,320],[156,330],[150,350],[160,358]],1.6,STR);bgRope(h,[[146,424],[124,434],[128,452],[146,446],[140,462],[122,466]],1.8,STR);needle(h,214,300,44,2.6,.34,['#4a1c18','#8c3c30','#b45a44','#d88c70']);}
    needle(h,434,176,86,4.4,-.12);needle(h,412,440,92,4.8,.16,BRASS);
   });
   bgFlat(g,.5,.6,h=>{for(const [x,y,r] of [[444,261,24],[397,532,22]])for(const [k,a,b] of [[.45,.2,2.9],[.45,3.4,5.9],[.8,-.4,1.1],[.8,2,3.7],[1.15,.3,.9],[1.15,3.3,4.2]]){h.strokeStyle='#5c4a4c';h.lineWidth=2;h.beginPath();h.ellipse(x,y,r*k,r*k*.45,0,a,b);h.stroke();}
    bgRope(h,[[96,560],[130,548],[150,570],[186,566],[214,590],[250,580]],1.2,STR);bgRope(h,[[404,340],[430,352],[452,342],[486,360],[510,350]],1.2,STR);bgRope(h,[[350,640],[384,628],[410,646],[446,636]],1.2,STR);});
   bgShade(g,n,.7,[40,24,40],[255,240,206]);
   bgSoftLayer(g,20,h=>{h.strokeStyle='rgba(30,16,30,.46)';h.lineWidth=74;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   bgMirror(g,h=>{
    // 紫の雲の織物
    const cloud=(x,y,s)=>{for(const [r,c] of [[1,PUR[0]],[.86,PUR[2]],[.64,PUR[0]],[.5,'#8a7e9c'],[.3,PUR[0]],[.18,PUR[3]]]){h.fillStyle=c;h.beginPath();h.arc(x,y,s*r,0,TAU);h.fill();}},brocade=(p,x,y,w,q,s=8)=>{const P=bgLoop(p);h.save();h.translate(2,4);h.fillStyle='rgba(20,8,24,.5)';h.fill(P);h.restore();h.fillStyle=PUR[1];h.fill(P);h.save();h.clip(P);for(let v=y,r=0;v<y+q+s;v+=s*1.15,r++)for(let u=x-s+(r&1)*s;u<x+w+s;u+=s*2)cloud(u+(rnd()-.5)*2,v,s);h.restore();bgStipple(h,P,[x,y,w,q],w*q*.05,['#b0a490','#2a2040','#8478a0'],rnd,.8);h.strokeStyle=PUR[0];h.lineWidth=1.3;h.stroke(P);};
    // 房飾り・白い房・金の俵・糸巻き
    const tassel=(x,y,s,c=TASS)=>{h.strokeStyle=STR[1];h.lineWidth=1;h.beginPath();h.moveTo(x,y-s*.6);h.lineTo(x,y);h.stroke();bgPaint(h,bgPolyPath([[x-s*.26,y],[x+s*.26,y],[x+s*.5,y+s*1.5],[x+s*.2,y+s*1.36],[x,y+s*1.56],[x-s*.2,y+s*1.36],[x-s*.5,y+s*1.5]]),c,s*.2,.9);bgPaint(h,bgPolyPath([[x-s*.3,y-s*.2],[x+s*.3,y-s*.2],[x+s*.3,y+s*.2],[x-s*.3,y+s*.2]]),STR,s*.1,.8);};
    const brush=(x,y,w,l,a)=>{h.save();h.translate(x,y);h.rotate(a);const p=[];for(let k=0;k<=8;k++)p.push([-w*(1.2-k*.3)*1,l*(.86+.14*Math.sin(k*2.3))]);const P=bgPolyPath([...bgSpine([[w*.5,0],[w*.9,l*.4],[w*1.2,l*.86]],6),...p.reverse(),...bgSpine([[-w*1.2,l*.86],[-w*.9,l*.4],[-w*.5,0]],6)]);bgPaint(h,P,WHITE,w*.4,1);h.save();h.clip(P);h.lineWidth=.9;for(let k=0;k<w*4.4;k++){const u=rnd()*2-1;h.strokeStyle=WHITE[rnd()*3.4|0];h.globalAlpha=.7;h.beginPath();h.moveTo(u*w*.5,rnd()*l*.4);h.quadraticCurveTo(u*w*.9,l*.5,u*w*1.2,l*(.7+rnd()*.3));h.stroke();}h.restore();bgPaint(h,bgPolyPath([[-w*.62,-w*.3],[w*.62,-w*.3],[w*.62,w*.24],[-w*.62,w*.24]]),GOLD,1.6,.9);h.restore();};
    const spool=(x,y,r,q=.9)=>{const P=new Path2D();P.ellipse(x,y,r,r*q,0,0,TAU);bgPaint(h,P,GOLD,r*.36,1.2);h.save();h.clip(P);h.lineWidth=.9;for(let k=0;k<r*1.7;k++){h.strokeStyle=k&1?'rgba(110,66,14,.55)':'rgba(255,230,140,.4)';h.beginPath();h.ellipse(x-r*.3+k*r*.02,y,r*Math.max(.12,1.5-k*1.4/(r*1.7)),r*q*1.1,0,-1.4,1.4);h.stroke();}h.restore();for(const [k,c] of [[.36,GOLD[0]],[.3,GOLD[2]],[.2,GOLD[0]],[.13,GOLD[3]]]){h.fillStyle=c;h.beginPath();h.ellipse(x-r*.3,y,r*k*.8,r*k,0,0,TAU);h.fill();}},bale=(x,y,rx,ry,a,c=WOOD)=>{h.save();h.translate(x,y);h.rotate(a);const P=bgLoop([[-rx,-ry*.6],[-rx*.6,-ry],[rx*.6,-ry],[rx,-ry*.6],[rx,ry*.6],[rx*.6,ry],[-rx*.6,ry],[-rx,ry*.6]]);bgPaint(h,P,c,ry*.4,1.2);h.save();h.clip(P);for(let k=0;k<rx*ry*.13;k++){h.strokeStyle=c[rnd()*4|0];h.globalAlpha=.6;h.lineWidth=.9;const u=(rnd()*2-1)*rx,v=(rnd()*2-1)*ry;h.beginPath();h.moveTo(u-7,v);h.quadraticCurveTo(u,v-1.5,u+7,v);h.stroke();}h.restore();for(const u of [-.5,.5])bgRope(h,[[u*rx,-ry],[u*rx+2,0],[u*rx,ry]],1.7,STR);h.restore();};
    // 奥：布の壁・雲の帯・針とたるんだ糸
    h.fillStyle='#5a4c48';h.fillRect(0,0,310,60);{const s=h.createLinearGradient(0,0,0,60);s.addColorStop(0,'#2c2028');s.addColorStop(1,'#8c7c66');h.fillStyle=s;h.fillRect(0,0,310,60);}h.strokeStyle='rgba(90,72,78,.5)';h.lineWidth=2;for(let k=0;k<6;k++){h.beginPath();h.arc(60+k*56,46,36,Math.PI,TAU);h.stroke();}
    brocade([[96,46],[130,42],[170,46],[206,36],[240,40],[262,28],[330,28],[330,68],[270,64],[240,68],[200,62],[160,67],[120,62],[92,66]],90,28,224,44,8.4);
    bgRope(h,[[84,24],[120,18],[150,26],[190,22],[228,30],[270,24],[310,28]],1.3,STR);bgRope(h,[[110,44],[160,40],[206,42],[258,34],[310,40]],1.3,STR);
    for(const [x,y,l,w,a] of [[122,6,42,2.6,.16],[146,2,50,3,-.34],[170,14,42,2.4,.1],[188,0,58,3.4,-.42],[212,8,46,2.8,.12],[230,0,42,2.6,-.2],[252,8,44,2.8,.28],[274,0,40,2.8,.08],[290,8,44,2.8,-.2],[310,-2,50,3.6,0]])needle(h,x,y,l,w,a);
    for(const [x,y,s] of [[134,24,7],[160,27,7],[202,26,7],[222,29,7],[242,28,7],[264,26,7],[296,27,7]])tassel(x,y,s,['#141030','#2c2858','#46407c','#7870a8']);for(const [x,y,s] of [[150,46,9],[182,46,9],[286,42,9],[310,42,11]])tassel(x,y,s);
    // 隅：俵と金の糸巻き、大きな白い房
    bale(76,44,42,20,.08);bale(92,18,32,17,.24,GOLD);brush(56,-8,17,62,-.26);spool(12,14,25,.96);needle(h,58,42,34,2.8,.3);
    // 左の壁：雲の織物・糸巻き・白い房・針・糸。くり返し
    h.fillStyle='#281c30';h.fillRect(0,58,28,650);
    for(const y of [62,299,536]){h.save();h.translate(0,y);
     brocade([[-8,-2],[26,-4],[42,14],[34,36],[46,58],[36,82],[44,106],[34,130],[46,152],[36,176],[44,202],[34,226],[-8,240]],-6,-4,54,244,8.6);
     bale(4,128,30,15,.1);bale(4,214,28,14,-.12);bgRope(h,[[-4,62],[22,70],[40,56],[44,40]],1.4,STR);bgRope(h,[[-4,150],[24,158],[44,146]],1.4,STR);bgRope(h,[[38,-4],[46,30],[38,70],[48,112],[38,160],[46,204],[38,238]],1.4,STR);
     brush(10,-6,13,62,-.18);spool(14,86,20,1.04);spool(10,176,22,.96);brush(16,192,9,42,-.2);needle(h,38,40,50,2.7,.12);needle(h,34,132,44,2.6,-.16);needle(h,44,176,40,2.4,.2);tassel(30,106,8);tassel(40,222,7);h.restore();}
    // 手前：横たえた俵と立ち並ぶ針
    h.fillStyle='#3c2e34';h.fillRect(40,718,270,28);brocade([[40,722],[90,716],[140,722],[190,716],[240,722],[330,716],[330,752],[40,752]],40,716,274,34,8.4);for(const [x,y,l,w,a] of [[96,694,50,2.8,.1],[122,698,46,2.8,-.18],[150,690,54,3,.08],[176,698,46,2.6,.24],[206,692,52,3,-.1],[232,698,46,2.6,.14],[262,694,50,2.8,-.16],[288,698,46,2.6,.06],[310,688,56,3.4,0]])needle(h,x,y,l,w,a);bgRope(h,[[64,706],[110,718],[150,708],[196,720],[240,710],[280,720],[310,712]],1.4,STR);for(const x of [136,192,248])tassel(x,724,8);
    brush(18,694,12,52,-.1);spool(24,694,25,.94);bale(38,730,40,13,-.05,GOLD);
   },rnd,.1,TOP);
   {const s=g.createLinearGradient(0,0,0,26);s.addColorStop(0,'rgba(10,6,10,.88)');s.addColorStop(1,'rgba(10,6,10,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,26);}
   g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=0.42;g.fillStyle='#fff8e8';g.fillRect(0,0,WIDTH,HEIGHT);g.restore(); // 全体を気持ち明るく（12/28 ユーザー指定）
   bgGrain(g,rnd,2);bgVignette(g,'rgba(24,10,24,.16)',.55);
  }
 },
 // 深層牢獄（モンストのドケソコトリのステージを参考に・12/28）：階段状に組み合わさった赤紫の石の床。溝の所々が桃色に光り、天井の鎖の影が落ちる。
 //   壁は左右対称に太い鎖・手かせ・赤いひも・緑のとげ。奥は雷文を彫った石の梁と紫の毛皮、光る回路の台に掛けた飾り結びの縄、手前も光る雷文の石
 deepPrison:{
  base(g,rnd){
   const n=bgNoise(rnd),TOP={a:8,b:68,d:50},S=31,W=20,H=24;
   // 床の石：四角い升をつないで、階段状の大きな石に分ける
   const id=new Int16Array(W*H).fill(-1),at=(i,j)=>i<0||j<0||i>=W||j>=H?-2:id[j*W+i],sz=[],tone=[];for(let q=0;q<W*H;q++){if(id[q]>=0)continue;const k=sz.length,t=9+rnd()*14|0,L=[q];id[q]=k;while(L.length<t){const F=[];for(const c of L){const i=c%W,j=c/W|0;for(const [u,v] of [[1,0],[1,0],[-1,0],[0,1],[0,-1]])if(at(i+u,j+v)===-1)F.push([(j+v)*W+i+u,1+[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>at(i+u+a,j+v+b)===k).length]);}if(!F.length)break;F.sort((a,b)=>b[1]-a[1]);const p=F[rnd()*Math.min(F.length,3)|0][0];if(id[p]===-1){id[p]=k;L.push(p);}}sz.push(L);tone.push(rnd());}
   sz.forEach((L,k)=>{if(L.length>3)return;for(const c of L){const o=[at(c%W-1,c/W|0),at(c%W,(c/W|0)-1),at(c%W+1,c/W|0),at(c%W,(c/W|0)+1)].find(v=>v>=0&&v!==k);if(o>=0)id[c]=o;}});
   const COL=[[88,46,68],[98,56,66],[78,40,70],[108,52,68],[84,52,74]];
   bgPixels(g,(x,y)=>{const k=at(Math.min(W-1,x/S|0),Math.min(H-1,y/S|0)),c=COL[tone[k]*5|0],a=n(x*.008,y*.008,2)-.5,e=Math.hypot((x-320)/330,(y-360)/430),q=1.02+a*.4-bgStep(.4,1.15,e)*.62;return [c[0]*q,c[1]*q,c[2]*q];});
   // 溝と、桃色に光る所
   const E=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(i<W-1&&at(i,j)!==at(i+1,j))E.push([(i+1)*S,j*S,(i+1)*S,(j+1)*S]);if(j<H-1&&at(i,j)!==at(i,j+1))E.push([i*S,(j+1)*S,(i+1)*S,(j+1)*S]);}const HOT=[[250,130],[330,262],[440,190],[380,330],[196,350],[300,430],[530,260],[160,560],[430,520],[250,620],[500,640],[90,200]],hot=(x,y)=>{let v=0;for(const [a,b] of HOT)v=Math.max(v,1-Math.hypot(x-a,(y-b)*.8)/64);return v;};
   bgFlat(g,.92,.5,h=>{h.lineCap='square';for(const [e,w,o] of [['#160a16',6.4,0],['#3c1c34',2.4,0]]){h.strokeStyle=e;h.lineWidth=w;h.beginPath();for(const [a,b,c,d] of E){h.moveTo(a+o,b+o);h.lineTo(c+o,d+o);}h.stroke();}h.strokeStyle='rgba(196,110,140,.36)';h.lineWidth=1;h.beginPath();for(const [a,b,c,d] of E){h.moveTo(a+3.8,b+3.8);h.lineTo(c+3.8,d+3.8);}h.stroke();
    // 細い刻み目・割れた紋
    for(const [x,y] of [[196,112],[196,454]]){for(const [e,w] of [['#160a16',4.6],['#4c2440',1.4]]){h.strokeStyle=e;h.lineWidth=w;h.beginPath();h.moveTo(x,y+74);h.lineTo(x,y);h.lineTo(x+20,y);h.moveTo(x,y+15);h.lineTo(x+16,y+15);h.stroke();}}
    {const x=134,y=440;h.save();h.translate(0,-30);for(const [e,w] of [['#160a16',4.6],['#7a2c50',1.4]]){h.strokeStyle=e;h.lineWidth=w;h.strokeRect(x-32,y-32,64,64);h.beginPath();h.moveTo(x-32,y);h.lineTo(x+32,y);h.moveTo(x+8,y-24);h.quadraticCurveTo(x+26,y-18,x+26,y-6);h.moveTo(x+6,y-12);h.quadraticCurveTo(x+14,y-10,x+14,y-4);h.stroke();}h.restore();}});
   g.save();g.globalCompositeOperation='lighter';bgSoftLayer(g,5,h=>{for(const [a,b,c,d] of E){const v=hot((a+c)/2,(b+d)/2);if(v<=0)continue;h.strokeStyle='rgba(230,60,130,'+(v*.55)+')';h.lineWidth=7;h.beginPath();h.moveTo(a,b);h.lineTo(c,d);h.stroke();}});bgSoftLayer(g,.6,h=>{for(const [a,b,c,d] of E){const v=hot((a+c)/2,(b+d)/2);if(v<=.12)continue;h.strokeStyle='rgba(255,130,160,'+Math.min(.58,v*.66)+')';h.lineWidth=1.8;h.lineCap='round';h.beginPath();h.moveTo(a,b);h.lineTo(c,d);h.stroke();}});g.restore();
   // 鎖の影・細いひもの影・床の鎖と輪
   const SH=['#120614','#120614','#120614','#120614'],CH=['#1c0c1c','#5a3048','#8a5068','#c08898'];
   bgFlat(g,.44,1.6,h=>{bgChain(h,[[318,40],[340,180],[372,330],[400,470],[430,600],[452,760]],15,SH);bgChain(h,[[250,650],[330,628],[430,626],[560,600]],11,SH);h.strokeStyle='#120614';h.lineWidth=3;for(const p of [[[60,330],[260,352],[470,300],[620,290]],[[80,470],[280,440],[420,380],[620,340]],[[60,96],[200,120],[280,90]],[[320,560],[480,590],[620,560]]]){const s=bgSpine(p,10);h.beginPath();s.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.stroke();}});
   bgFlat(g,.62,.5,h=>{bgChain(h,[[134,336],[130,372],[136,404]],10,CH);bgChain(h,[[482,626],[520,640],[566,622],[600,632]],10,CH);bgChain(h,[[560,520],[566,570],[558,612]],10,CH);const x=466,y=616;for(const [r,e,w] of [[20,CH[0],11],[20,CH[1],8],[19.4,CH[2],5],[18.6,CH[3],1.4]]){h.strokeStyle=e;h.lineWidth=w;h.beginPath();h.arc(x,y,r,0,TAU);h.stroke();}h.fillStyle='#1a0a18';h.beginPath();h.arc(x,y,14,0,TAU);h.fill();});
   bgShade(g,n,.7,[10,2,14],[255,170,190]);
   bgSoftLayer(g,20,h=>{h.strokeStyle='rgba(12,3,14,.88)';h.lineWidth=104;h.strokeRect(0,0,WIDTH,HEIGHT);});
   // ---- 壁（左半分を描いて裏返す）----
   const STONE=['#180a1c','#44284e','#6e4478','#a878a8'],FUR=['#1e0a28','#4a2058','#783a80','#b068a8'],CHN=['#200a18','#6a3048','#a45468','#e8a0a4'],PIN=['#240618','#7c2050','#c44078','#ff8cb4'],RED=['#2c0410','#841830','#c83048','#ff7880'],ORG=['#2e1206','#7a3c18','#b86c30','#eca860'],GRN=['#0c1a0c','#2c5c20','#5c9c34','#a8e060'],VIO=['#1c0c28','#3a2050','#5c3878','#8c60a8'];
   const lit=[[310,58,26],[236,58,14],[264,54,14],[120,56,14],[70,52,12],[30,160,20],[30,397,20],[30,634,20],[90,730,24],[200,730,24],[310,730,24],[36,690,18]];
   bgMirror(g,h=>{
    const slab=(x,y,w,q,c=STONE,d=4)=>{const P=bgPolyPath([[x+2,y],[x+w-2,y],[x+w,y+3],[x+w-1,y+q],[x+1,y+q],[x,y+2]]);bgPaint(h,P,c,d,1.2);bgStipple(h,P,[x,y,w,q],w*q*.06,[c[1],c[3],c[0]],rnd,1.1);},carve=(p,w=2.4,hi=STONE[3])=>{for(const [o,e,q] of [[0,STONE[0],w+1.2],[.9,hi,.9]]){h.save();h.translate(o,o);h.strokeStyle=e;h.lineWidth=q;h.lineJoin='miter';h.beginPath();for(const l of p)l.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.stroke();h.restore();}},key=(x,y,s,f=1)=>carve([[[x,y+s],[x,y],[x+f*s,y],[x+f*s,y+s*.8],[x+f*s*.35,y+s*.8],[x+f*s*.35,y+s*.38],[x+f*s*.68,y+s*.38]]]);
    const fur=(x0,x1,y,l,c)=>{for(let r=0;r<3;r++)for(let x=x0;x<x1;x+=6.5){const u=x+rnd()*5,v=y+r*l*.24+rnd()*3,a=(rnd()-.5)*1.1,q=l*(.6+rnd()*.5);h.save();h.translate(u,v);h.rotate(a);bgPaint(h,bgLoop([[-3.4,0],[-3,q*.5],[0,q],[3,q*.5],[3.4,0],[0,-3]]),c,1.8,.8);h.restore();}},thorn=(x,y,l,a)=>{h.save();h.translate(x,y);h.rotate(a);bgPaint(h,bgPolyPath([[-2.2,0],[0,-l],[2.2,0]]),GRN,1,.8);h.restore();},cuff=(x,y,r,a,c=CHN)=>{h.save();h.translate(x,y);h.rotate(a);for(const [e,w,o] of [[c[0],r*.6,0],[c[1],r*.42,0],[c[2],r*.26,-.6],[c[3],r*.09,-1.4]]){h.strokeStyle=e;h.lineWidth=w;h.beginPath();h.arc(o,o,r,.5,TAU-.5);h.stroke();}bgPaint(h,bgPolyPath([[r*.6,-r*.62],[r*1.16,-r*.5],[r*1.16,r*.5],[r*.6,r*.62]]),c,2,.9);h.fillStyle=c[0];h.beginPath();h.arc(r*.88,0,r*.14,0,TAU);h.fill();h.restore();};
    // 奥：雷文の石の梁・木の梁・光る回路の台
    h.fillStyle='#0c040e';h.fillRect(0,0,310,64);slab(70,-4,90,22);slab(160,-4,76,20);slab(236,-4,74,22);key(96,2,11);key(122,2,11,-1);key(132,2,11);key(178,2,11);key(214,2,11,-1);key(256,2,11);{h.strokeStyle=STONE[0];h.lineWidth=2.4;for(const r of [4,8]){h.beginPath();h.arc(300,11,r,2,TAU+.6);h.stroke();}h.strokeStyle='#d078b8';h.lineWidth=.9;for(const r of [4.6,8.6]){h.beginPath();h.arc(300.6,11.6,r,2,TAU+.6);h.stroke();}}
    bgPaint(h,bgPolyPath([[20,38],[196,42],[196,50],[20,47]]),['#1c080c','#4c1c1e','#7a3428','#b05c40'],3,1);bgPaint(h,bgPolyPath([[20,54],[196,56],[196,63],[20,62]]),['#1c080c','#4c1c1e','#7a3428','#b05c40'],3,1);
    {const P=bgPolyPath([[206,34],[310,30],[310,68],[250,68],[236,60],[206,62]]);h.fillStyle='#2a0834';h.fill(P);h.save();h.clip(P);for(const [e,w] of [['#7a1c5c',3],['#ff6aa0',1.1]]){h.strokeStyle=e;h.lineWidth=w;h.beginPath();for(const l of [[[210,40],[226,40],[226,48],[240,48],[240,58]],[[240,36],[256,36],[256,46],[250,56],[250,66]],[[262,34],[262,48],[276,48],[276,62]],[[284,44],[292,50],[292,64]],[[212,56],[222,56]],[[268,58],[260,66]],[[276,40],[296,40]]])l.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.stroke();}h.restore();h.strokeStyle='#120418';h.lineWidth=1.4;h.stroke(P);bgPaint(h,bgLoop([[310,68],[298,58],[299,50],[305,49],[310,53],[315,49],[321,50],[322,58]]),PIN,3,1);}
    // 回路の端の小さな塀・紫の毛皮
    for(const [x,y] of [[216,54],[226,52],[236,55]]){bgPaint(h,bgPolyPath([[x-2,y],[x+2,y],[x+2.6,y+14],[x-2.6,y+14]]),STONE,1.4,.8);}bgPaint(h,bgPolyPath([[208,58],[244,56],[244,60],[208,62]]),STONE,1.4,.8);
    fur(150,310,16,17,FUR);fur(120,176,20,16,FUR);
    // 渦の柱
    {bgPaint(h,bgPolyPath([[180,32],[214,32],[212,40],[182,40]]),STONE,3,1.1);bgPaint(h,bgPolyPath([[184,40],[210,40],[207,68],[187,68]]),STONE,4,1.1);carve([[[191,60],[191,46],[203,46],[203,58],[196,58],[196,52]]],1.8);}
    // 飾り結びの縄
    {const w=2.7;bgRope(h,[[206,34],[222,42],[242,40],[256,30],[272,26]],w,ORG);bgRope(h,[[204,30],[222,34],[240,32],[256,22],[268,28]],2.2,ORG);bgRope(h,[[310,12],[290,14],[284,26],[296,38],[310,44]],w,ORG);bgRope(h,[[262,30],[272,16],[288,18],[298,32],[284,42],[268,38],[262,30]],w,ORG);bgRope(h,[[276,34],[288,46],[304,46],[312,36],[304,26],[290,28],[276,34]],w,ORG);bgRope(h,[[298,14],[310,22],[310,34],[300,44],[310,50]],w,ORG);}
    // 隅：手かせと鎖・赤いひも
    fur(-4,40,-4,20,VIO);bgChain(h,[[56,-8],[72,8],[92,22],[108,30]],7.5,CHN);cuff(124,36,14,3.5);bgChain(h,[[120,50],[108,58],[126,64],[146,54],[160,46]],5,CHN);bgChain(h,[[30,56],[64,60],[92,56]],5,CHN);
    for(const p of [[[-4,4],[24,14],[42,34],[60,58],[84,62],[98,46],[116,48]],[[-4,30],[20,24],[44,10],[66,-6]],[[-4,58],[20,46],[36,22],[50,-6]],[[30,-6],[40,20],[34,44],[12,66]],[[116,46],[126,56],[120,64],[112,54]],[[-4,44],[30,54],[58,44],[78,28]]])bgRope(h,p,1.3,RED,0);
    for(const [x,y,l,a] of [[14,38,15,1],[24,60,14,.7],[8,20,13,1.2]])thorn(x,y,l,a);bgPaint(h,bgPolyPath([[50,58],[66,64],[60,78]]),VIO,2,1);
    // 左の壁：太い鎖・つた・手かせ・緑のとげ。くり返し
    h.fillStyle='#0e0410';h.fillRect(0,58,30,650);for(let y=60;y<706;y+=26)slab(-4,y,28,24,['#100514','#26102a','#3c1c3e','#5c3458'],3);
    for(const y of [62,299,536]){h.save();h.translate(0,y);
     for(const [p,w,c] of [[[[14,-4],[8,40],[18,86],[6,130],[16,180],[10,240]],3,VIO],[[[2,-4],[14,30],[4,76],[14,120],[2,170],[12,240]],2,ORG],[[[22,-4],[30,46],[18,90],[28,140],[18,196],[28,240]],1.7,RED],[[[6,10],[26,60],[10,110],[24,160],[6,214]],1.3,RED]])bgRope(h,p,w,c,2.4);
     bgChain(h,[[26,-4],[22,32],[30,70],[24,96]],8,CHN);bgChain(h,[[14,92],[30,108],[44,128],[48,152]],8,CHN);cuff(48,168,9,1.9);bgChain(h,[[20,150],[16,180],[26,212],[22,240]],8,CHN);bgChain(h,[[-4,120],[10,136],[8,160]],6,CHN);
     for(const [x,y,l,a] of [[4,24,22,1.2],[2,66,20,1.9],[6,140,22,1.4],[2,198,24,1.1],[14,226,16,1.7]])thorn(x,y,l,a);
     for(const [x,y,q] of [[33,20,34],[36,190,40],[4,96,24]]){h.strokeStyle='#ff5c98';h.lineWidth=1.3;h.beginPath();h.moveTo(x,y);h.lineTo(x+1,y+q*.5);h.lineTo(x-1,y+q);h.stroke();}h.restore();}
    // 手前：光る雷文の石と毛皮・枝の形の紋
    h.fillStyle='#0c040e';h.fillRect(0,714,310,32);fur(40,310,704,15,FUR);for(const [x,w] of [[46,56],[104,30],[136,46],[184,30],[216,50],[268,46]])slab(x,712,w,34,['#1c0820','#582c5c','#8c4c88','#dc88c0'],4);h.shadowColor='#ff50a0';h.shadowBlur=6;key(56,719,14);key(94,719,14,-1);key(112,719,14);key(146,719,14);key(174,719,14,-1);key(192,719,14);key(226,719,14);key(258,719,14,-1);carve([[[276,740],[276,720],[288,720],[288,732]],[[298,738],[298,722],[304,728],[310,720]]],2.4,'#ff9ccc');h.shadowBlur=0;h.shadowColor='transparent';
    for(const [e,w] of [['#200414',8],['#a82c68',5.4],['#ff78a8',1.8]]){h.strokeStyle=e;h.lineWidth=w;h.lineCap='round';h.lineJoin='round';h.beginPath();for(const l of [[[4,706],[24,682],[46,656]],[[12,696],[6,680]],[[24,682],[18,664]],[[24,682],[46,684]],[[34,670],[54,670]],[[12,696],[34,700]]])l.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.stroke();}
    bgChain(h,[[-4,712],[20,720],[44,734],[60,748]],7,CHN);for(const p of [[[-4,724],[24,730],[54,712],[80,744]],[[-4,740],[30,712],[60,736]]])bgRope(h,p,1.3,RED,0);
   },rnd,.11,TOP);
   {const s=g.createLinearGradient(0,0,0,26);s.addColorStop(0,'rgba(8,2,10,.88)');s.addColorStop(1,'rgba(8,2,10,0)');g.fillStyle=s;g.fillRect(0,0,WIDTH,26);}
   g.save();g.globalCompositeOperation='lighter';for(const m of [0,1])for(const [x,y,r] of lit)bgMist(g,m?WIDTH-x:x,bgTopY(y,TOP),r*2.2,'#ff3088',.24);g.restore();
   bgGrain(g,rnd,2);bgVignette(g,'rgba(14,0,18,.32)',.55);
  }
 }
};
const STAGE_BG_BACKROOM_LIGHTS=[[155,150],[465,150],[155,370],[465,370],[155,590],[465,590]];
const STAGE_BG_WAFU_LAMPS=[[70,70],[WIDTH-70,70],[70,HEIGHT-70],[WIDTH-70,HEIGHT-70]];
const GEO_FLOATERS=[[150,250,14,0],[WIDTH-140,300,11,1.7],[190,HEIGHT-190,12,3.1],[WIDTH-180,HEIGHT-240,15,4.4],[WIDTH/2,110,10,2.2]]; // 幾何学な神殿の浮かぶ立方体 [x,y,大きさ,位相]
const MECHA_VENTS=[[150,HEIGHT*.45,0],[WIDTH-160,HEIGHT*.18,.4],[WIDTH-200,HEIGHT*.8,.7]]; // 機械の空間の蒸気の出口 [x,y,位相]
// 夜の繁華街の看板 [x,y,色]・ちょうちん [x,y]
const NIGHT_WALL_MID=BG_NEW_WALL.nightTown/2;
const NIGHT_NEONS=[[110,NIGHT_WALL_MID,'#ff4ab0'],[300,NIGHT_WALL_MID,'#4ae0ff'],[500,NIGHT_WALL_MID,'#ffb04a'],[NIGHT_WALL_MID,180,'#b06aff'],[NIGHT_WALL_MID,420,'#ff4ab0'],[NIGHT_WALL_MID,620,'#4ae0ff'],[WIDTH-NIGHT_WALL_MID,140,'#ffb04a'],[WIDTH-NIGHT_WALL_MID,360,'#4ae0ff'],[WIDTH-NIGHT_WALL_MID,580,'#ff4ab0'],[150,HEIGHT-NIGHT_WALL_MID,'#4ae0ff'],[350,HEIGHT-NIGHT_WALL_MID,'#b06aff'],[530,HEIGHT-NIGHT_WALL_MID,'#ffb04a']];
const NIGHT_LANTERNS=[ // 壁の帯の中央。ネオン看板の間に等間隔で並べる（12/22）
 ...[45,173,237,367,433,565].map(x=>[x,NIGHT_WALL_MID]),...[50,100,217,283,410,470,582].map(x=>[x,HEIGHT-NIGHT_WALL_MID]),
 ...[70,125,240,300,360,487,553,680].map(y=>[NIGHT_WALL_MID,y]),...[80,205,305,430,510,650].map(y=>[WIDTH-NIGHT_WALL_MID,y])];
// ラボの床にこぼれた薬品 [x,y,半径]・警報ランプ [x,y]
const LAB_SPILLS=[[180,240,26],[430,470,32],[250,600,20]];
const LAB_WALL_MID=BG_NEW_WALL.lab/2,LAB_ALARMS=[[LAB_WALL_MID,LAB_WALL_MID],[WIDTH-LAB_WALL_MID,LAB_WALL_MID],[LAB_WALL_MID,HEIGHT-LAB_WALL_MID],[WIDTH-LAB_WALL_MID,HEIGHT-LAB_WALL_MID],[LAB_WALL_MID,HEIGHT/2],[WIDTH-LAB_WALL_MID,HEIGHT/2]];
