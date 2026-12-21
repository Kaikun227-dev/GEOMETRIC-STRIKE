'use strict';
// ステージ設定の一括管理（v24）：各ステージの難易度区分と、ボス・中ボスの画像差し替え。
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
 'S-1':6,'S-2':7,'S-3':6,'S-4':7,'S-5':6,'S-6':7,
 // ディープ（stage-ex.js。id は層番号）
 '1':2,'2':2,'3':3,'4':4,'5':3,'6':3,'7':3,'8':3,'9':3,'10':3,
 '11':3,'12':4,'13':4,'14':4,'15':5,'16':5,'17':3,'18':4,'19':4,'20':4,
 '21':4,'22':4,'23':4,'24':4,'25':5,'26':5,'27':6,'28':4,'29':4,'30':4
};

// ===== ボス・中ボスの画像差し替え =====
// 見た目だけを差し替える（形・半径・弱点の位置は元のまま）。共通ステージ設定「画像差し替え」がオンのときに表示。
// 書式：'ステージid':[中ボスの画像, ボスの画像]（ファイル名のみ、拡張子 .png なし。null は差し替えなし）
// 画像は images 内のサブフォルダから読む：ノーマル＝stages、ディープ＝deep1、スペシャル＝sp（STAGE_IMAGE_FOLDERS）。キャラのボール絵は images/ball1（data.js）。
const STAGE_ENEMY_IMAGES={
 'S-1':['setuna1','setuna2'],'S-2':['philo1','philo2'],
 'S-3':['reku1','reku2'],'S-4':['hurai1','hurai2'],
 'S-5':[null,'fukashigi'],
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
'28':['doom1','doom2'],'29':['mappou1','mappou2'],'30':['big1','big2']

};
// ステージ区分（category）ごとの画像フォルダ。category なし＝ノーマル。
const STAGE_IMAGE_FOLDERS={normal:'stages',deep:'deep1',special:'sp'};
// エリアごとの例外（S-1 道中1の中ボスは差し替えなし、S-5 道中2〜5は名前順の画像、10-5 の中ボスは道中3のみ、10-EX の中ボスはエリア順に naraku1〜3）
// game.js の起動処理で呼ぶ。
function initializeStageEnemyImages(){
 for(const [id,[mid,boss]] of Object.entries(STAGE_ENEMY_IMAGES)){
  if(!STAGE_BY_ID[id])continue;
  const folder=STAGE_IMAGE_FOLDERS[STAGE_BY_ID[id].category||'normal']||'sp';
  STAGE_BY_ID[id].waves.forEach((wave,index)=>{
   for(const enemy of [...wave.enemies,...(wave.reserves||[])]){
    let image=enemy.boss?boss:enemy.midBoss?mid:null;
    if(enemy.midBoss&&id==='S-1'&&index===0)image=null;
     if(enemy.midBoss&&id==='S-5')image=['','nayuta','araya','muryo','nehan'][index]||null;
    if(enemy.midBoss&&id==='10-5'&&index!==2)image=null;
    if(enemy.midBoss&&id==='10-EX'&&index<3)image='naraku'+(index+1);
    if(image)enemy.replacementImage='images/'+folder+'/'+image+'.png';
   }
  });
 }
}
