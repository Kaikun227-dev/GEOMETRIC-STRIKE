'use strict';
// ステージ設定の一括管理（v24）：各ステージの難易度区分、固定の背景、ボス・中ボスの画像差し替え。
// 全ステージ（stages.js・stage-sp.js・stage-ex.js）の読み込み後に読み込む。新しいステージを追加したら、ここに難易度（と画像）を書き足す。

// ===== 難易度区分 =====
// 難易度は1〜7。書いていないステージは「未設定」表示。各ステージの数値をここで編集する。
const STAGE_DIFFICULTIES={
 // ノーマル（第1〜10章・各章EX）
 '1-1':1,'1-2':1,'1-3':1,'1-4':1,'1-5':1,'1-6':1,'1-EX':2,
 '2-1':1,'2-2':1,'2-3':1,'2-4':1,'2-5':1,'2-6':2,'2-EX':2,
 '3-1':2,'3-2':2,'3-3':2,'3-4':2,'3-5':2,'3-6':3,'3-EX':3,
 '4-1':3,'4-2':3,'4-3':3,'4-4':3,'4-5':3,'4-6':3,'4-EX':3,
 '5-1':3,'5-2':3,'5-3':3,'5-4':4,'5-5':5,'5-6':3,'5-EX':3,
 '6-1':3,'6-2':4,'6-3':4,'6-4':3,'6-5':5,'6-6':4,'6-EX':4,
 '7-1':3,'7-2':4,'7-3':3,'7-4':5,'7-5':4,'7-6':6,'7-EX':6,
 '8-1':3,'8-2':3,'8-3':5,'8-4':5,'8-5':4,'8-6':6,'8-EX':5,
 '9-1':3,'9-2':4,'9-3':3,'9-4':6,'9-5':4,'9-6':5,'9-EX':6,
 '10-1':5,'10-2':5,'10-3':5,'10-4':6,'10-5':6,'10-6':6,'10-EX':6,
 // スペシャル（stage-sp.js）
 'S-1':6,'S-2':7,'S-3':6,'S-4':7,'S-5':6,'S-6':6,'S-???':7,
 // ディープ（stage-ex.js。id は層番号）
 '1':2,'2':2,'3':3,'4':4,'5':3,'6':3,'7':3,'8':3,'9':3,'10':3,
 '11':3,'12':4,'13':4,'14':4,'15':5,'16':5,'17':3,'18':4,'19':4,'20':4,
 '21':4,'22':4,'23':4,'24':4,'25':4,'26':5,'27':6,'28':4,'29':4,'30':4,
 '31':4,'32':4,'33':4,'34':5,'35':6,'36':4,'37':4,'38':5,'39':5,'40':5,
 '41':5,'42':5,'43':5,'44':5,'45':6,'46':4,'47':5,'48':6,'49':6,'50':5
};

// ===== 固定の背景（12/22）=====
// 共通ステージ設定「固定の背景」がオン（最初からオン）のとき、ここに書いたステージは「背景」の設定に関係なくこの背景になる。書いていないステージは「背景」の設定どおり。
// 書式：'ステージid':'背景のキー'。キーは次のとおり（背景を足した時は js/stage-backgrounds.js の STAGE_BACKGROUNDS を参照）
//   starTomb 星墓の遺跡／nebula 銀河と星雲／dreamcore ドリームコア／backrooms バックルーム／mecha 機械の空間／hell 地獄の部屋／glacier 氷河
//   forest 森林／sky 雲の上の青空／kinki 禁忌の獄／wafu 和風の木造／church 古い教会／cyber サイバー／geoTemple 幾何学な神殿／ruins 朽ちた都市
//   requiem 鎮魂場／nocturne 夜想空間／garden 庭園／nightTown 夜の繁華街／sea 海中／lab ラボ／shiningCity 輝く街／abyss 禁忌の深淵
//   tombDepths 星墓の深層／graffiti ラクガキストリート／mirror 鏡面／volcano 火山／disco ディスコ／mine 鉱山／mansion 廃墟の御屋敷
//   casino カジノ／darkCastle 闇の城／temple 寺院／tatami 畳屋敷／graveyard 墓地／crimson 紅の電脳／paddy 田んぼとあぜ道／hospital 夜の廃病院
//   treasure 財宝の隠し場所／collapse 崩壊する宇宙／lilyGarden 百合園／cutting 裁断所／feast 食の祭壇
//   prison 監獄／invaded 侵食された街
//   nursery 子供部屋／origami 折り紙広場／cave 崩れた洞穴／needles 針止め場／deepPrison 深層牢獄
//   white シンプルホワイト／black シンプルブラック／random ランダム
const STAGE_FIXED_BACKGROUNDS={
 // ノーマル
 '9-EX':'geoTemple',
 '10-1':'mine','10-2':'nebula','10-3':'nocturne','10-4':'casino','10-5':'mansion','10-6':'lab','10-EX':'kinki',
 // スペシャル
 'S-1':'kinki','S-2':'church','S-3':'requiem','S-4':'nightTown','S-5':'abyss','S-6':'darkCastle','S-???':'hell',
 // ディープ（id は層番号）
 '14':'sky','20':'garden','21':'crimson','22':'sea','26':'starTomb','27':'glacier','28':'shiningCity','29':'wafu','30':'nebula',
 '31':'cutting','32':'cyber','33':'paddy','34':'graffiti','35':'mecha','36':'feast','37':'temple','38':'ruins','39':'tatami','40':'hospital',
 '41':'treasure','42':'invaded','43':'prison','44':'collapse','45':'lilyGarden','46':'nursery','47':'origami','48':'cave','49':'needles','50':'deepPrison'
};

// ===== ボス・中ボスの画像差し替え =====
// 見た目だけを差し替える（形・半径・弱点の位置は元のまま）。共通ステージ設定「画像差し替え」がオンのときに表示。
// 書式：'ステージid':[中ボスの画像, ボスの画像]（ファイル名のみ、拡張子 .png なし。null は差し替えなし）
// 画像は images 内のサブフォルダから読む：ノーマル＝stages、ディープ＝deep1（第31層からは deep2）、スペシャル＝sp（STAGE_IMAGE_FOLDERS）。キャラのボール絵は images/ball1（data.js）。
const STAGE_ENEMY_IMAGES={
 'S-1':['setuna1','setuna2'],'S-2':['philo1','philo2'],
 'S-3':['reku1','reku2'],'S-4':['hurai1','hurai2'],
 'S-5':[null,'fukashigi'],'S-6':['kaesal1','kaesal2'],'S-???':[null,'enma'],
 '10-1':[null,'suta'],'10-2':['idea1','idea2'],'10-3':['noku1','noku2'],
 '10-4':['dijen1','dijen2'],'10-5':['fogi1','fogi2'],
 '10-6':['buta1','buta2'],'10-EX':[null,'naraku4'],'5-EX':[null,'lagu'],
 '9-EX':['paladox1','paladox2'],'6-EX':['erudo1','erudo2'],
 '7-EX':['sukeru1','sukeru2'],'8-EX':['syurin1','syurin2'],
 '1':['avalon1','avalon2'],'2':[null,'nirai'],'3':['syan1','syan2'],
'4':['eden1','eden2'],'5':['yomi1','yomi2'],'6':[null,'niru'],
'7':[null,'dooms'],'8':[null,'mement'],'9':[null,'karuma'],
'10':[null,'akasya'],'11':['jipang1','jipang2'],'12':['thiru1','thiru2'],
'13':['zanado1','zanado2'],'14':[null,'eryu'],'15':['agaruta1','agaruta2'],
'16':['gehena1','gehena2'],'17':['hell1','hell2'],'18':['kokyu1','kokyu2'],
'19':['abi1','abi2'],'20':['teine1','teine2'],'21':['tera1','tera2'],
'22':['kairi1','kairi2'],'23':['garon1','garon2'],'24':['femt1','femt2'],
'25':['kandera1','kandera2'],'26':['dhies1','dhies2'],'27':['kari1','kari2'],
'28':['doom1','doom2'],'29':['mappou1','mappou2'],'30':['big1','big2'],
'31':['divi1','divi2'],'32':['dau1','dau2'],'33':['erimi1','erimi2'],
'34':['ignore1','ignore2'],'35':['unfear1','unfear2'],'36':['avini1','avini2'],
'37':['sama1','sama2'],'38':['kaushi1','kaushi2'],'39':['kusya1','kusya2'],
'40':['mura1','mura2'],'41':['karu1','karu2'],'42':['havi1','havi2'],
'43':['pure1','pure2'],'44':['dhiku1','dhiku2'],'45':['peji1','peji2'],
'46':['mama1','mama2'],'47':['hanare1','hanare2'],'48':['kaka1','kaka2'],
'49':['yubi1','yubi2'],'50':['dokeso1','dokeso2']

};
// ステージ区分（category）ごとの画像フォルダ。category なし＝ノーマル。
const STAGE_IMAGE_FOLDERS={normal:'stages',deep:'deep1',special:'sp'};
const DEEP2_IMAGE_FLOOR=31; // ディープはこの層から images/deep2
// エリアごとの例外（S-1 道中1の中ボスは差し替えなし、S-5 道中2〜5は名前順の画像、10-5 の中ボスは道中3のみ、10-EX の中ボスはエリア順に naraku1〜3、S-??? の中ボスはモチーフのステージのボス＝S-1〜S-4・S-6 の順）
// game.js の起動処理で呼ぶ。
function initializeStageEnemyImages(){
 for(const [id,[mid,boss]] of Object.entries(STAGE_ENEMY_IMAGES)){
  if(!STAGE_BY_ID[id])continue;
  const folder=STAGE_BY_ID[id].floor>=DEEP2_IMAGE_FLOOR?'deep2':STAGE_IMAGE_FOLDERS[STAGE_BY_ID[id].category||'normal']||'sp';
  STAGE_BY_ID[id].waves.forEach((wave,index)=>{
   for(const enemy of [...wave.enemies,...(wave.reserves||[])]){
    let image=enemy.boss?boss:enemy.midBoss?mid:null;
    if(enemy.midBoss&&id==='S-1'&&index===0)image=null;
     if(enemy.midBoss&&id==='S-5')image=['','nayuta','araya','muryo','nehan'][index]||null;
    if(enemy.midBoss&&id==='S-???')image=['S-1','S-2','S-3','S-4','S-6'].map(key=>STAGE_ENEMY_IMAGES[key][1])[index]||null;
    if(enemy.midBoss&&id==='10-5'&&index!==2)image=null;
    if(enemy.midBoss&&id==='10-EX'&&index<3)image='naraku'+(index+1);
    if(image)enemy.replacementImage='images/'+folder+'/'+image+'.png';
   }
  });
 }
}
