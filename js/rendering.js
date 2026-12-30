'use strict';
// キャノンコンテナ（12/26 作り直し）：本家のキャノンユニットのような箱。上面に羽根車と砲口。土台はウォールカウントコンテナと共通（paintUnitCase）
function drawCannonContainer({x,y,r}) {
  ctx.save();ctx.translate(x,y);
  pasteBody('cannon'+r,[-r-2,-r-2,r*2+4,r*2+4],g=>paintCannonContainer(g,r));
  ctx.restore();
}
// 箱の土台：真上に近い角度から見た正方形の箱（影なし・つやを抑えた塗り。12/26 ユーザー指定）。広い上面（四隅に丸い留め具）と、手前の低い前面（横のくぼみ）。戻り値は上面の円盤の中心と半径
//   c：plate=上面の上・下、rim=上面のふち、front=前面、slot=くぼみ、bolt=留め具、edge=輪郭、glow=光る時の色（任意）
function paintUnitCase(g,r,c){
  const u=r/34,box=(x,y,w,h,k)=>{g.beginPath();g.roundRect(x*u,y*u,w*u,h*u,k*u);};
  if(c.glow){g.save();g.shadowColor=c.glow;g.shadowBlur=18;g.fillStyle=c.front;box(-34,-34,68,68,4);g.fill();g.restore();}
  g.fillStyle=c.front;box(-34,-34,68,68,4);g.fill(); // 前面（箱全体の下地）
  g.fillStyle=c.slot;box(-23,21.5,46,7,2);g.fill(); // 横のくぼみ
  const face=g.createLinearGradient(0,-34*u,0,16*u);face.addColorStop(0,c.plate[0]);face.addColorStop(1,c.plate[1]);
  g.fillStyle=face;box(-34,-34,68,50,4);g.fill(); // 上面
  g.lineWidth=1.6*u;g.strokeStyle=c.rim;box(-31.6,-31.6,63.2,45.2,2.5);g.stroke();
  g.lineWidth=1.4*u;g.strokeStyle=c.edge;g.beginPath();g.moveTo(-34*u,16*u);g.lineTo(34*u,16*u);g.stroke();
  g.lineWidth=1.8*u;box(-33.1,-33.1,66.2,66.2,3.5);g.stroke();
  g.fillStyle=c.bolt;for(const x of [-26.5,26.5])for(const y of [-26.5,8.5]){g.beginPath();g.arc(x*u,y*u,2*u,0,TAU);g.fill();}
  return {y:-9*u,R:20.5*u,u};
}
function paintCannonContainer(g,r){
  const {y,R,u}=paintUnitCase(g,r,{plate:['#e6eaee','#ccd3da'],rim:'#f6f8fa',front:'#7f8b98',slot:'#4d5865',bolt:'#8e9aa7',edge:'#46515e'});
  const disc=(d,fill)=>{g.beginPath();g.arc(0,y,d,0,TAU);g.fillStyle=fill;g.fill();};
  disc(R,'#46515e');
  // 羽根車：明るい羽根4枚と暗い羽根4枚
  for(let k=0;k<8;k++){const a=-Math.PI/2+k*TAU/8-TAU/16;g.beginPath();g.moveTo(0,y);g.arc(0,y,R-2.6*u,a,a+TAU/8);g.closePath();g.fillStyle=k%2?'#dfe5ea':'#6b7886';g.fill();}
  // 砲口
  disc(8.2*u,'#46515e');disc(6.8*u,'#aab5c0');disc(4.4*u,'#28313b');
}
// Canvas描画・リサイズ・アニメーションループ
// index.html の defer スクリプト順で読み込む。共有する定義は README.md を参照。
  // ---------------------------------------------------------------------------
  // RENDERING
  // ---------------------------------------------------------------------------
  const linePalettes={
    silver:{shadow:'#35465a',metal:'#8da2b7',glint:'#edfaff',edge:'#af1839',light:'#ff4960',core:'#fff0c9'},
    gold:{shadow:'#73501f',metal:'#d89b33',glint:'#fff3ac',edge:'#a22392',light:'#ff62dc',core:'#fff4ff'}
  };
  function drawLineEmitter(pin,p,enabled){
    ctx.save();ctx.translate(pin.x,pin.y);
    ctx.globalAlpha=enabled?1:.65;
    const metal=ctx.createLinearGradient(-8,0,8,0);
    metal.addColorStop(0,p.shadow);metal.addColorStop(.35,p.metal);metal.addColorStop(.5,p.glint);metal.addColorStop(.68,p.metal);metal.addColorStop(1,p.shadow);
    ctx.fillStyle=metal;ctx.strokeStyle=p.shadow;ctx.lineWidth=1.2;
    ctx.beginPath();ctx.moveTo(-7,6);ctx.lineTo(7,6);ctx.lineTo(5,21);ctx.lineTo(0,38);ctx.lineTo(-5,21);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=p.glint;ctx.fillRect(-5,12,10,1.5);
    ctx.fillStyle=metal;ctx.beginPath();ctx.arc(0,0,9,0,TAU);ctx.fill();ctx.stroke();
    const lens=ctx.createRadialGradient(-2,-2,0,0,0,6);
    lens.addColorStop(0,enabled?p.core:p.glint);lens.addColorStop(.5,enabled?p.light:p.metal);lens.addColorStop(1,enabled?p.edge:p.shadow);
    ctx.fillStyle=lens;ctx.beginPath();ctx.arc(0,0,5.8,0,TAU);ctx.fill();ctx.restore();
  }
  function drawDamageLines(){
    const lines=state.waves[state.wave].gimmicks?.damageLines;
    if(!lines?.length)return;
    const active=activeLineColor(lines);
    for(const line of lines){
      const p=linePalettes[line.color],enabled=line.color===active;
      if(enabled){
        const dx=line.b.x-line.a.x,dy=line.b.y-line.a.y,length=Math.hypot(dx,dy);
        ctx.save();ctx.translate(line.a.x,line.a.y);ctx.rotate(Math.atan2(dy,dx));
        const beam=ctx.createLinearGradient(0,-3,0,3);
        beam.addColorStop(0,p.edge);beam.addColorStop(.38,p.light);beam.addColorStop(.5,p.core);beam.addColorStop(.7,p.light);beam.addColorStop(1,p.edge);
        glowLine(length,6,p.light,7);ctx.fillStyle=beam;ctx.fillRect(0,-3,length,6);
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);
        ctx.strokeStyle=p.core;ctx.lineWidth=1.5;ctx.setLineDash([12,38]);ctx.lineDashOffset=-state.clock*48;ctx.stroke();ctx.restore();
      }
      drawLineEmitter(line.a,p,enabled);drawLineEmitter(line.b,p,enabled);
    }
  }
  // 円周に等間隔で並ぶ弧・菱形を、1つのパスにまとめて描く（12/23。重力バリア・フレアピラーの回る飾り）
  function strokeArcs(count,r,from,to){
    ctx.beginPath();for(let i=0;i<count;i++){const a=i*TAU/count;ctx.moveTo(Math.cos(a+from)*r,Math.sin(a+from)*r);ctx.arc(0,0,r,a+from,a+to);}ctx.stroke();
  }
  function fillStuds(count,r,size){
    ctx.beginPath();for(let i=0;i<count;i++){const a=i*TAU/count,x=Math.cos(a),y=Math.sin(a);[[r+size,0],[r,size],[r-size,0],[r,-size]].forEach(([u,v],k)=>k?ctx.lineTo(x*u-y*v,y*u+x*v):ctx.moveTo(x*u-y*v,y*u+x*v));ctx.closePath();}ctx.fill();
  }
  function drawGravityField(e){
    ctx.save();ctx.translate(e.x,e.y);
    const r=e.gravity;
    // 動かない面と縁は1枚の画像（12/23）。毎フレーム描くのは回る弧と菱形だけ
    pasteBody('gravity'+r,[-r-1,-r-1,r*2+2,r*2+2],g=>{
      const field=g.createRadialGradient(0,0,0,0,0,r);
      field.addColorStop(0,'#7164bb06');field.addColorStop(.83,'#7164bb10');field.addColorStop(.97,'#6673ca30');field.addColorStop(1,'#9aabff60');
      g.fillStyle=field;g.strokeStyle='#777ec2';g.lineWidth=1.5;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.stroke();
    });
    ctx.save();ctx.rotate(state.clock*.22);ctx.strokeStyle='#8589c9';ctx.lineWidth=2;ctx.fillStyle='#7480c0';
    strokeArcs(6,Math.max(1,r-5),0,.52);fillStuds(6,r-5,3);
    ctx.restore();ctx.fillStyle='#61699f';ctx.fillText('GRAVITY',0,r-12);ctx.restore();
  }

  function drawMineCore(p){
    ctx.fillStyle='#efd0cf';ctx.strokeStyle='#b85b61';
    polygon(0,0,12,8);ctx.fill();ctx.stroke();
    ctx.globalAlpha=.8+.2*Math.sin(state.clock*4+p.x);
    ctx.fillStyle='#da454c';ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fill();
  }

  function drawWarpPair(pair,index){
    index=pair.tone??index; // tone：色を指定する（0=紫、1=青、2=灰）。省略時は並び順
    const color=['#9857ca','#427dc9','#586c83'][index%3];
    const light=['#efd3ff','#b5eaff','#d5ecf3'][index%3];
    const phase=state.clock*.45+index;
    for(const point of [pair.a,pair.b]){
      ctx.save();ctx.translate(point.x,point.y);
      const r=pair.r;
      // The off-centre throat and shrinking frames suggest a tunnel into the board.
      const well=ctx.createRadialGradient(-r*.13,r*.1,0,0,0,r);
      well.addColorStop(0,'#141329');well.addColorStop(.65,'#272941');well.addColorStop(1,color);
      ctx.fillStyle=well;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
      for(let layer=0;layer<3;layer++){
        const depth=(phase+layer/3)%1;
        ctx.globalAlpha=.8*Math.sin(depth*Math.PI);
        ctx.strokeStyle=light;ctx.lineWidth=1.3;
        polygon(-r*.13*depth,r*.1*depth,r*(.76-.58*depth),4,phase*.4+depth*.8);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------------------------------------------------------------------------
  // 発光の軽量化（12/22）：shadowBlur は毎フレームかけると重いので、形ごとに「発光だけ」の画像を1度作って使い回す（見た目は shadowBlur と同じ）。
  // pasteGlow：今の座標系に発光を貼る。この後に本体を shadowBlur なしで描く。
  //   key=形の名前（大きさなど、形が変わる値も入れる） / [x,y,w,h]=本体の範囲 / paint(g)=本体を塗る処理（色は不要） / blur・offY=shadowBlur と同じ画面ピクセル
  //   画像は画面と同じ向き・同じ画素で作り、拡大縮小なしで貼る（貼るのが一番軽い）。脈打つ blur は1刻みにそろえて使い回す
  //   k=ctx.scale 済みのときの倍率（脈打つ拡大ぶんは無視） / rim=枠だけの形の内側の余白。何もない中央は貼らない / half=画面いっぱいの枠は半分の細かさで作る
  //   body=発光ではなく、paint で色まで塗った形そのものを貼る（動かない部品用。pasteBody から使う）
  //   stretch=広がっていく輪など、大きさが毎回変わるときは画像を伸ばして貼る / sway=ゆっくり揺れるもの。角度を約1度刻みにそろえて使い回す
  // ---------------------------------------------------------------------------
  const GLOW_SPRITES=new Map(),GLOW_MAX_SCREENS=8; // 合計が画面8枚ぶんの画素数を超えたら、使っていない古いものから捨てる
  let glowPixels=0;
  function clearGlowSprites(){GLOW_SPRITES.clear();glowPixels=0;}
  function pasteGlow(key,[x,y,w,h],color,blur,paint,{k=1,offY=0,rim=0,half=false,stretch=false,sway=false,body=false}={}){
    blur=Math.round(blur);if(blur<=0&&!body)return;
    const t=ctx.getTransform(),q=half?.5:1,scale=canvas.width/WIDTH*k*q;
    const step=sway?Math.PI/200:1e-4,turn=stretch?0:Math.round(Math.atan2(t.b,t.a)/step)*step,flip=!stretch&&t.a*t.d-t.b*t.c<0?-1:1;
    const id=key+'|'+color+'|'+blur+'|'+scale+'|'+turn+'|'+flip;
    let s=GLOW_SPRITES.get(id);
    if(s)GLOW_SPRITES.delete(id); // 使った順に並べ直す
    else{
      const a=Math.cos(turn)*scale,b=Math.sin(turn)*scale,c=-b*flip,d=a*flip,pad=(Math.ceil(blur*1.5)+offY+2)*q;
      const xs=[x,x+w,x,x+w].map((px,i)=>px*a+(i<2?y:y+h)*c),ys=[x,x+w,x,x+w].map((px,i)=>px*b+(i<2?y:y+h)*d);
      const left=Math.floor(Math.min(...xs)-pad),top=Math.floor(Math.min(...ys)-pad),image=document.createElement('canvas');
      image.width=Math.ceil(Math.max(...xs)+pad)-left;image.height=Math.ceil(Math.max(...ys)+pad)-top;
      const g=image.getContext('2d'),away=body?0:image.width+10; // 本体は画像の外に描き、影だけを画像の中に落とす
      g.setTransform(a,b,c,d,-left-away,-top);
      if(!body){g.shadowColor=color;g.shadowBlur=blur*q;g.shadowOffsetX=away;g.shadowOffsetY=offY*q;}paint(g);
      s={image,left,top,edge:rim?Math.ceil(rim*scale+pad*2):0};
      glowPixels+=image.width*image.height;
      for(const [old,o] of GLOW_SPRITES){if(glowPixels<=GLOW_MAX_SCREENS*canvas.width*canvas.height)break;glowPixels-=o.image.width*o.image.height;GLOW_SPRITES.delete(old);}
    }
    GLOW_SPRITES.set(id,s);
    const {image,left,top,edge:e}=s,W=image.width,H=image.height;
    if(stretch){ctx.drawImage(image,left/scale,top/scale,W/scale,H/scale);return;}
    const z=1/q,put=(sx,sy,sw,sh)=>ctx.drawImage(image,sx,sy,sw,sh,(left+sx)*z,(top+sy)*z,sw*z,sh*z);
    ctx.setTransform(1,0,0,1,Math.round(t.e),Math.round(t.f));
    if(e&&e*2<W&&e*2<H){put(0,0,W,e);put(0,H-e,W,e);put(0,e,e,H-e*2);put(W-e,e,e,H-e*2);}
    else put(0,0,W,H);
    ctx.setTransform(t);
  }
  // 動かない部品（台座・帯など）を1度だけ描いて貼る（12/22）。key には形と色が変わる値をすべて入れる
  function pasteBody(key,box,paint,options){pasteGlow('body-'+key,box,'',0,paint,{body:true,...options});}
  // まっすぐなレーザー（12/22）：以前の「発光つきの線＋発光つきの白い芯」と同じ重なりを、太さ方向のグラデーション1つにまとめて1回で塗る（shadowBlur なし）。
  //   1本ごとに長さも向きも違うので、画像は作らない（撃った瞬間の作成で引っかからないように）。今の座標系で (0,0) から右へ length の線。両端の外は発光だけを少しずつ薄くする
  const beamBlurEdge=u=>{const t=1/(1+.33267*Math.abs(u)),v=1-Math.exp(-u*u/2)*t*(.4361836-.1201676*t+.937298*t*t)*.39894228;return u<0?1-v:v;}; // 正規分布の累積（ぼかした端の濃さ）
  const BEAM_FILLS=new Map();
  function beamFill(color,width,core,alpha,sigma,reach,tip){ // tip=両端の外（発光だけ）
    const key=[color,width,core,alpha,sigma,tip].join('|');let fill=BEAM_FILLS.get(key);if(fill)return fill;
    if(BEAM_FILLS.size>120)BEAM_FILLS.clear();
    const rgb=[1,3,5].map(k=>parseInt(color.slice(k,k+2),16)),px=WIDTH/canvas.width/2,ys=new Set([0,reach]);
    for(let k=0;k<=12;k++)for(const w of [width,core]){const d=w/2+(k/2-3)*sigma;if(d>0&&d<reach)ys.add(d);}
    if(!tip)for(const w of [width,core])for(const d of [w/2-px,w/2+px])if(d>0)ys.add(d); // 線の縁は1画素ぶんでなめらかに
    const glow=(y,w)=>Math.max(0,beamBlurEdge((y+w/2)/sigma)-beamBlurEdge((y-w/2)/sigma)),solid=(y,w)=>Math.max(0,Math.min(1,(w/2+px-y)/(px*2)));
    fill=ctx.createLinearGradient(0,-reach,0,reach);
    for(const y of ys){
      let c=0,w=0,a=0; // c=レーザーの色・w=白・a=濃さ（重ねる順：発光→線→芯の発光→芯）
      for(const [v,white] of tip?[[glow(y,width)],[glow(y,core)]]:[[glow(y,width)],[solid(y,width)],[glow(y,core)],[solid(y,core),1]]){const q=v*alpha;c*=1-q;w*=1-q;if(white)w+=q;else c+=q;a=c+w;}
      const text='rgba('+rgb.map(v=>Math.round(a?(v*c+255*w)/a:v))+','+a.toFixed(4)+')';
      fill.addColorStop(.5-y/reach/2,text);fill.addColorStop(.5+y/reach/2,text);
    }
    BEAM_FILLS.set(key,fill);return fill;
  }
  function drawSoftBeam(length,width,core,color,blur){
    const alpha=Math.round(ctx.globalAlpha*50)/50,sigma=blur/2*WIDTH/canvas.width,reach=width/2+sigma*3,n=5,w=sigma*3/n;
    if(alpha<=0)return;
    ctx.globalAlpha=1;ctx.fillStyle=beamFill(color,width,core,alpha,sigma,reach,false);ctx.fillRect(0,-reach,length,reach*2);
    ctx.fillStyle=beamFill(color,width,core,alpha,sigma,reach,true);
    for(let k=0;k<n;k++){const d=(k+.5)*w;ctx.globalAlpha=beamBlurEdge(-d/sigma);ctx.fillRect(-(k+1)*w,-reach,w,reach*2);ctx.fillRect(length+k*w,-reach,w,reach*2);}
  }
  // よく使う形：丸・横線（(0,0)から右へ length）
  function glowDot(x,y,r,color,blur){
    ctx.save();ctx.translate(x,y);pasteGlow('dot'+r,[-r,-r,r*2,r*2],color,blur,g=>{g.beginPath();g.arc(0,0,r,0,TAU);g.fill();});ctx.restore();
  }
  function glowLine(length,width,color,blur,cap='butt'){
    const o=width/2;
    pasteGlow('line'+length+','+width+cap,[-o,-o,length+width,width],color,blur,g=>{g.lineWidth=width;g.lineCap=cap;g.beginPath();g.moveTo(0,0);g.lineTo(length,0);g.stroke();});
  }

  // 毎フレーム形や大きさが変わる線の発光（12/23）：今のパスを、太い順に薄く重ねて描く（shadowBlur なし・画像も作らない）。このあと本体の線や面を重ねる
  //   width=本体の線の太さ（塗りつぶした形は fill:true）。layers=重ねる回数。線の太さ・色・角の形は元に戻す
  function strokeGlow(width,color,blur,{fill=false,layers=4}={}){
    const alpha=ctx.globalAlpha,sigma=blur/2*WIDTH/canvas.width,{strokeStyle,lineWidth,lineJoin,lineCap}=ctx;
    ctx.strokeStyle=color;ctx.lineJoin=ctx.lineCap='round';
    const reach=sigma*2.4,start=fill?0:Math.max(-width/2,-reach),step=(reach-start)/layers;
    for(let k=layers-1,under=0;k>=0;k--){
      const d=start+(k+.5)*step,target=alpha*Math.max(0,beamBlurEdge(-d/sigma)-(fill?0:beamBlurEdge(-(d+width)/sigma)));
      ctx.globalAlpha=Math.max(0,1-(1-target)/(1-under));under=target;
      ctx.lineWidth=(fill?0:width)+(start+(k+1)*step)*2;ctx.stroke();
    }
    Object.assign(ctx,{globalAlpha:alpha,strokeStyle,lineWidth,lineJoin,lineCap});
  }
  // 友情のレーザー（12/23）：両端の丸い線を、発光（strokeGlow）＋線＋白い芯の順に重ねる
  function drawFriendLaser(x,y,ex,ey,width,core,color,blur=16){
    ctx.save();ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);strokeGlow(width,color,blur);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=core;ctx.stroke();ctx.restore();
  }

  function glowEdge(x1,y1,x2,y2,width,color,blur){ // 盤面の縁の線（端が丸い）
    ctx.save();ctx.translate(x1,y1);ctx.rotate(Math.atan2(y2-y1,x2-x1));glowLine(Math.hypot(x2-x1,y2-y1),width,color,blur,'round');ctx.restore();
  }

  // 壁の色：[線, 発光, 火の粉]
  const HAZARD_WALL_COLORS={damage:['#e56565','#ec7777','#ffac68'],slow:['#438fd5','#77bbee','#91d8ff'],powerDown:['#8f45d6','#b07cf0','#d3a6ff']};
  function drawHazardWall(w,kind){
    const [line,glow,spark]=HAZARD_WALL_COLORS[kind];
    const vertical=w.side==='left'||w.side==='right';
    const x=vertical?(w.side==='left'?FIELD.left:FIELD.right):w.start;
    const y=vertical?w.start:(w.side==='top'?FIELD.top:FIELD.bottom);
    ctx.save();ctx.translate(x,y);
    if(vertical)ctx.transform(0,1,w.side==='left'?1:-1,0,0,0);
    else if(w.side==='bottom')ctx.scale(1,-1);
    if(kind==='slow'&&countBoostStage())ctx.translate(0,5); // カウントブーストウォールと同じ壁に重なる時（第32層）は少し内側に描き、残り回数の色の縁を隠さない
    const length=w.end-w.start;
    ctx.lineWidth=7;ctx.strokeStyle=line;
    glowLine(length,7,glow,10);
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);ctx.stroke();
    ctx.fillStyle=spark;
    const count=Math.ceil(length/42);
    for(let i=0;i<count;i++){
      const seed=i*2.39+w.start*.15+x*.02+y*.03;
      const t=(state.clock*(.85+.15*Math.sin(seed))+seed)%1;
      const along=(i+.5)*length/count+2*Math.sin(seed+t*5);
      ctx.globalAlpha=.65*Math.sin(t*Math.PI);
      ctx.beginPath();ctx.ellipse(along,3+t*9,1.3-t*.7,2-t,0,0,TAU);ctx.fill();
    }
    ctx.restore();
  }

  function drawWindRotor(color){
    const casing=ctx.createRadialGradient(-5,-6,2,0,0,23);
    casing.addColorStop(0,'#e8f7fa');casing.addColorStop(.65,color);casing.addColorStop(.9,'#e0e8ef');casing.addColorStop(1,'#526476');
    ctx.fillStyle=casing;ctx.beginPath();ctx.arc(0,0,23,0,TAU);ctx.fill();
    for(let i=0;i<5;i++){
      ctx.rotate(TAU/5);ctx.beginPath();ctx.moveTo(3,3);ctx.quadraticCurveTo(8,-14,20,-7);ctx.quadraticCurveTo(21,6,8,8);ctx.closePath();
      ctx.fillStyle=color;ctx.strokeStyle='#e7f8fa';ctx.lineWidth=1;ctx.fill();ctx.stroke();
    }
    ctx.fillStyle='#edfafe';ctx.beginPath();ctx.arc(0,0,5,0,TAU);ctx.fill();
  }

  function drawThroughWall(w){
    const vertical=w.side==='left'||w.side==='right',length=w.end-w.start;
    const x=vertical?(w.side==='left'?FIELD.left:FIELD.right):w.start;
    const y=vertical?w.start:(w.side==='top'?FIELD.top:FIELD.bottom);
    ctx.save();ctx.translate(x,y);if(vertical)ctx.rotate(Math.PI/2);
    const g=ctx.createLinearGradient(0,-9,0,9);g.addColorStop(0,'#126b9c');g.addColorStop(.32,'#49d9f4');g.addColorStop(.5,'#e7ffff');g.addColorStop(.72,'#79eeff');g.addColorStop(1,'#238ab5');
    glowLine(length,12,'#59dfff',12);ctx.fillStyle=g;ctx.fillRect(0,-6,length,12);
    ctx.strokeStyle='#c6fbff';ctx.lineWidth=1;ctx.strokeRect(.5,-6.5,length-1,13);
    ctx.strokeStyle='#166c9e';ctx.lineWidth=2;
    for(let i=8;i<length-8;i+=22){ctx.beginPath();ctx.moveTo(i-3,-4);ctx.lineTo(i+2,0);ctx.lineTo(i-3,4);ctx.stroke();}
    ctx.fillStyle='#f3ffff';const phase=(state.clock*45)%length;
    ctx.fillRect(Math.min(phase,length-8),-2,8,4);
    for(const at of [0,length-5]){ctx.fillStyle='#204f72';ctx.fillRect(at,-10,5,20);ctx.fillStyle='#b6f7ff';ctx.fillRect(at+1,-7,3,14);}
    ctx.restore();
  }
  function drawGimmicks(){
    const g=state.waves[state.wave].gimmicks||{};ctx.save();ctx.textAlign='center';ctx.font='bold 10px Arial';
    drawBarrierFills();
    for(const a of g.powerAreas||[]){
      ctx.save();ctx.translate(a.x,a.y);
      const gold=ctx.createLinearGradient(0,0,a.w,a.h);
      gold.addColorStop(0,'#dc972f55');gold.addColorStop(.44,'#ffe08a35');
      gold.addColorStop(.58,'#fff3bd69');gold.addColorStop(1,'#d999364a');
      ctx.fillStyle=gold;ctx.fillRect(0,0,a.w,a.h);
      ctx.strokeStyle='#b98c38';ctx.lineWidth=1.5;ctx.strokeRect(0,0,a.w,a.h);
      const corner=Math.min(15,a.w/4,a.h/4);
      ctx.lineWidth=3;ctx.strokeStyle='#fff0aa';
      for(const [x,y,sx,sy] of [[2,2,1,1],[a.w-2,2,-1,1],[2,a.h-2,1,-1],[a.w-2,a.h-2,-1,-1]]){
        ctx.beginPath();ctx.moveTo(x+sx*corner,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*corner);ctx.stroke();
      }
      ctx.fillStyle='#80581c';ctx.fillText('POWER AREA ×'+powerAreaValue(a),a.w/2,17);
      ctx.restore();
    }
    for(const w of state.winds||[]){
      const color=w.mode==='pull'?'#4f94a5':'#8881ba';ctx.strokeStyle=color;ctx.fillStyle=w.mode==='pull'?'#5dabb010':'#9183be10';
      ctx.setLineDash([4,7]);ctx.lineWidth=1;ctx.beginPath();ctx.arc(w.x,w.y,w.radius,0,TAU);ctx.fill();ctx.stroke();ctx.setLineDash([]);
      ctx.save();ctx.translate(w.x,w.y);ctx.rotate(state.clock*(w.active?4:1)*(w.mode==='pull'?1:-1));
      drawWindRotor(color);ctx.restore();
      ctx.fillStyle=color;ctx.fillText((w.mode==='pull'?'引き寄せ':'吹き出し')+' '+w.remaining,w.x,w.y+((state.heartPanels||[]).some(p=>distance(p,w)<p.r+25)?-40:36));
      for(let i=0;i<8;i++){const angle=i*TAU/8,progress=(state.clock*(w.active?1.8:.35)+i/8)%1,r=30+(w.mode==='pull'?1-progress:progress)*(w.radius-40),x=w.x+Math.cos(angle)*r,y=w.y+Math.sin(angle)*r;
        ctx.save();ctx.translate(x,y);ctx.rotate(angle+(w.mode==='pull'?Math.PI:0));ctx.globalAlpha=w.active?.75:.22;ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-8,-4);ctx.lineTo(0,0);ctx.lineTo(-8,4);ctx.stroke();ctx.restore();}
    }
    for(const route of state.waves[state.wave].weakRoutes||[]){
      if(route.hidden)continue; // hidden：移動順（点線・番号）を画面に出さない（ディープ第11層）
      const targets=route.positions.map(p=>selectEffectTargets(p.target).find(e=>e.alive)).filter(Boolean);
      ctx.strokeStyle='#d9ba692e';ctx.setLineDash([3,9]);ctx.lineWidth=1;ctx.beginPath();targets.forEach((e,i)=>{if(i)ctx.lineTo(e.x,e.y);else ctx.moveTo(e.x,e.y);});if(targets.length>1)ctx.closePath();ctx.stroke();ctx.setLineDash([]);
      const labelOf=new Map();targets.forEach((e,i)=>labelOf.set(e,[...(labelOf.get(e)||[]),i+1])); // 同じ敵が複数回登場する場合（ボスの上下など）は「順 3・4」とまとめて表示
      labelOf.forEach((nums,e)=>{ctx.fillStyle=e.weakPoint?.routeId===route.id?'#bc8f20':'#a5a7ae';ctx.font='bold 10px Arial';ctx.fillText('順 '+nums.join('・'),e.x+e.r+12,e.y+e.r+8);});
    }    drawBlocks(g.blocks||[]);
    drawVanishBoxes(); // バニッシュボックス（このファイル末尾）
    // HP共有：共有元の敵から、ダメージを反映する相手（ボス・中ボスなど）へ緑の点線を引く。
    for(const e of state.enemies){if(!e.alive||!e.hpShare?.length||e.transparent)continue;for(const t of selectEffectTargets(e.hpShare)){if(!t.alive||t===e)continue;ctx.save();ctx.strokeStyle='#6f9a4a88';ctx.lineWidth=2;ctx.setLineDash([4,7]);ctx.lineDashOffset=-state.clock*18;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(t.x,t.y);ctx.stroke();ctx.setLineDash([]);const ax=t.x-e.x,ay=t.y-e.y,al=Math.hypot(ax,ay)||1,mx=e.x+ax/al*Math.min(al*.5,e.r+34),my=e.y+ay/al*Math.min(al*.5,e.r+34);ctx.translate(mx,my);ctx.rotate(Math.atan2(ay,ax));ctx.fillStyle='#6f9a4a';ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-4,-5);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.restore();}}
    for(const e of state.enemies)if(e.alive&&e.gravity&&!e.transparent)drawGravityField(e);
    for(const p of state.pickups||[]){ctx.save();ctx.translate(p.x,p.y);ctx.lineWidth=2;if(p.kind==='mine'){drawMineCore(p);}else{ctx.strokeStyle='#c4992c';ctx.fillStyle='#ffe7a0';polygon(0,0,12,4);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,3,0,TAU);ctx.fill();}ctx.restore();}
    (state.powerSwitches||[]).forEach(drawPowerSwitch);
    (g.swords||[]).forEach((p,i)=>drawSwordPanel(p,state.swordPanelsUsed?.has(i)));
    (g.typePanels||[]).forEach((p,i)=>drawTypePanel(p,state.typePanelsUsed?.has(i)));
    (g.transPanels||[]).forEach((p,i)=>drawTransPanel(p,state.transPanelsUsed?.has(i)));
    for(const container of g.cannonContainers||[])drawCannonContainer(container);
    drawWallCountContainers(g.wallCountContainers||[]); // ウォールカウントコンテナ（このファイル末尾）
    (g.containers||[]).forEach((c,i)=>drawPhotonContainer(c,state.containerLeft?.[i]??c.n));
    for(const p of state.heartPanels||[])drawHeartPanel(p);
    for(const f of state.heartFruits||[]){
      const t=state.clock*3+f.id,pulse=1+Math.sin(t)*.06,lv=f.level,s=f.r/14;
      const body=['#f5a3bd','#ec5f8b','#d8284f'][lv-1],edge=['#cf6f90','#b8325e','#8f1d3d'][lv-1];
      ctx.save();ctx.translate(f.x,f.y);ctx.scale(s*pulse,s*pulse);
      // 果実本体（ハート形）
      const fruit=(g=ctx)=>{g.beginPath();g.moveTo(0,12);g.bezierCurveTo(-22,-2,-12,-17,0,-7);g.bezierCurveTo(12,-17,22,-2,0,12);g.closePath();};
      if(lv>=2)pasteGlow('fruit',[-17,-14,34,26],lv>=3?'#f0cf5c':'#f08aae',lv>=3?16:8,g=>{fruit(g);g.fill();},{k:s});
      fruit();
      ctx.fillStyle=body;ctx.fill();ctx.lineWidth=2/s;ctx.strokeStyle=edge;ctx.stroke();
      // ツヤ
      ctx.beginPath();ctx.ellipse(-7,-6,3.2,2,-.6,0,TAU);ctx.fillStyle='#ffffffb8';ctx.fill();
      // へたと葉
      ctx.strokeStyle='#4f9a5b';ctx.lineWidth=1.8/s;ctx.beginPath();ctx.moveTo(0,-7);ctx.quadraticCurveTo(1,-13,5,-16);ctx.stroke();
      ctx.beginPath();ctx.moveTo(3,-13);ctx.quadraticCurveTo(11,-18,13,-11);ctx.quadraticCurveTo(7,-8,3,-13);ctx.closePath();ctx.fillStyle='#7cc58a';ctx.fill();ctx.lineWidth=1.2/s;ctx.stroke();
      ctx.restore();
      if(lv>=3){for(let i=0;i<3;i++){const a=t*.9+i*TAU/3,x=f.x+Math.cos(a)*(f.r+8),y=f.y+Math.sin(a)*(f.r+8);ctx.fillStyle='#e6b422';ctx.beginPath();ctx.arc(x,y,1.8,0,TAU);ctx.fill();}}
      // ラベル（壁の内側へ）
      ctx.save();ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillStyle=['#bd5980','#b8325e','#8f1d3d'][lv-1];
      const above=f.side==='bottom'||(f.side!=='top'&&f.y>FIELD.bottom-60);
      ctx.fillText('Lv.'+lv,f.x,above?f.y-f.r-7:f.y+f.r+14);ctx.restore();
    }
    for(const f of state.stageItems||[])drawStageItem(f); // ステージアイテム（v26。このファイル末尾）
    (g.slowFloors||[]).forEach(drawSlowFloor);(g.boosts||[]).forEach((p,i)=>drawBoostPanel(p,state.phase==='moving'&&state.boostPanelsUsed?.has(i)));for(const p of state.typeBoosts||[])drawTypeBoostPanel(p);(g.launchers||[]).forEach(drawLauncherPanel);
    (g.warps||[]).forEach(drawWarpPair);
    for(const wall of g.walls||[])drawHazardWall(wall,'damage');
    for(const wall of g.slowWalls||[])drawHazardWall(wall,'slow');
    for(const wall of g.powerDownWalls||[])drawHazardWall(wall,'powerDown');
    drawSparkGimmicks(g); // スパークウォール／スパークコンテナ（このファイル末尾）
    drawVectorWalls(g); // ベクトルウォール（このファイル末尾）
    (g.visionBases||[]).forEach(drawVisionBase); // ビジョンベース（このファイル末尾）
    (g.laserBases||[]).forEach(drawLaserBase); // 一斉発射式レーザーベース（このファイル末尾）
    // Keep power-up walls visible above overlapping hazard walls.
    for(const [index,wall] of (g.powerUpWalls||[]).entries()){
      const horizontal=['top','bottom'].includes(wall.side);
      const x=horizontal?wall.start:wall.side==='left'?FIELD.left:FIELD.right;
      const y=horizontal?(wall.side==='top'?FIELD.top:FIELD.bottom):wall.start;
      const length=wall.end-wall.start;
      const used=state.units[state.activeUnit]?.usedPowerUpWalls?.has(index);
      ctx.save();
      ctx.translate(x,y);
      if(!horizontal)ctx.rotate(Math.PI/2);
      // Cut corners and inset rails give the wall a slim mechanical silhouette.
      ctx.beginPath();
      ctx.moveTo(0,0);ctx.lineTo(6,-6);ctx.lineTo(length-6,-6);
      ctx.lineTo(length,0);ctx.lineTo(length-6,6);ctx.lineTo(6,6);
      ctx.closePath();
      ctx.fillStyle=used?'#687781':'#6e582d';
      ctx.strokeStyle=used?'#98a6ae':'#d1aa58';
      ctx.lineWidth=1;
      ctx.fill();ctx.stroke();
      const gradient=ctx.createLinearGradient(0,-4,0,4);
      gradient.addColorStop(0,used?'#83919a':'#de9c2c');
      gradient.addColorStop(.5,used?'#a5b0b6':'#fff2b8');
      gradient.addColorStop(1,used?'#74838e':'#edae3c');
      ctx.fillStyle=gradient;
      ctx.fillRect(8,-3,length-16,6);
      ctx.strokeStyle=used?'#53636f':'#fff6d5';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(10,-4.5);ctx.lineTo(length-10,-4.5);
      ctx.moveTo(10,4.5);ctx.lineTo(length-10,4.5);
      ctx.stroke();
      ctx.strokeStyle=used?'#596976':'#b87c25';
      ctx.beginPath();
      for(let offset=16;offset<length-12;offset+=24){
        if(used){
          ctx.moveTo(offset-3,-2);ctx.lineTo(offset+3,2);
          ctx.moveTo(offset-3,2);ctx.lineTo(offset+3,-2);
        }else{
          ctx.moveTo(offset-3,-2);ctx.lineTo(offset,0);ctx.lineTo(offset-3,2);
          ctx.moveTo(offset+1,-2);ctx.lineTo(offset+4,0);ctx.lineTo(offset+1,2);
        }
      }
      ctx.stroke();
      // Small endpoint lamps use the same state as the one-use-per-turn rule.
      ctx.fillStyle=used?'#435564':'#fff5c5';
      for(const end of [4,length-4]){
        ctx.beginPath();ctx.moveTo(end, -2);ctx.lineTo(end+2,0);
        ctx.lineTo(end,2);ctx.lineTo(end-2,0);ctx.closePath();ctx.fill();
      }
      ctx.restore();
    }
    for(const wall of g.throughWalls||[])drawThroughWall(wall);
    drawBarrierFrames();
    ctx.restore();
  }
  // 結界：翡翠色の枠と淡いグラデーション。枠の上の数字は壊れるまでに必要な残りの接触回数。壊れた結界は薄い破線だけを残す。
  function drawBarrierFills(){
    for(const b of state.barriers||[]){
      if(b.broken)continue;
      ctx.save();const cx=b.x+b.w/2,cy=b.y+b.h/2,gr=ctx.createRadialGradient(cx,cy,2,cx,cy,Math.max(b.w,b.h)*.62);
      gr.addColorStop(0,'#9ff7e0cc');gr.addColorStop(1,'#d9fcf2aa');ctx.fillStyle=gr;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.restore();
    }
  }
  function drawBarrierFrames(){
    for(const b of state.barriers||[]){
      ctx.save();
      if(b.broken){
        ctx.globalAlpha=.3;ctx.strokeStyle=BARRIER_COLOR;ctx.lineWidth=2;ctx.setLineDash([6,7]);ctx.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);ctx.setLineDash([]);
      }else{
        ctx.strokeStyle=b.flash>0?'#ffffff':BARRIER_COLOR;ctx.lineWidth=b.flash>0?8:6;
        const lw=ctx.lineWidth;ctx.save();ctx.translate(b.x,b.y);pasteGlow('barrier'+b.w+','+b.h+','+lw,[-2,-2,b.w+4,b.h+4],BARRIER_COLOR,b.flash>0?16:6,g=>{g.lineWidth=lw;g.strokeRect(2,2,b.w-4,b.h-4);},{rim:10});ctx.restore();
        ctx.strokeRect(b.x+2,b.y+2,b.w-4,b.h-4);
        ctx.font='bold 20px Arial';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='#14907f';
        const cx=b.x+b.w/2;
        // 数字は枠の上に出す。生存中の敵（HPバー等）と重なるときは枠の内側の右上へ退避する
        const crowded=state.enemies.some(e=>e.alive&&Math.hypot(e.x-cx,e.y-(b.y-7))<e.r+34);
        if(crowded){ctx.textAlign='right';ctx.fillText(String(b.left),b.x+b.w-9,b.y+24);}
        else if(b.y>=FIELD.top+26)ctx.fillText(String(b.left),cx,b.y-7);
        else if(b.y+b.h+26<=FIELD.bottom)ctx.fillText(String(b.left),cx,b.y+b.h+22);
        else ctx.fillText(String(b.left),cx,b.y+b.h/2+7);
      }
      ctx.restore();
    }
  }
  // ---------------------------------------------------------------------------
  // レーザージェネレーター：専用の機械的で幾何学的な壁、設置された発生装置、予告線、発射のビーム
  // ---------------------------------------------------------------------------
  function drawLaserWalls() {
    const bands = [[0, 0, WIDTH, 28, 'h'], [0, 712, WIDTH, HEIGHT - 712, 'h'], [0, 28, 28, 684, 'v'], [592, 28, WIDTH - 592, 684, 'v']];
    ctx.save();
    for (const [x, y, w, h, dir] of bands) {
      ctx.fillStyle = '#34424f'; ctx.fillRect(x, y, w, h);
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      const n = Math.ceil((dir === 'h' ? w : h) / 28);
      for (let i = 0; i < n; i++) {
        const cx = dir === 'h' ? x + i * 28 + 14 : x + w / 2, cy = dir === 'h' ? y + h / 2 : y + i * 28 + 14;
        // 交互に並ぶ菱形とV字のパネル
        ctx.fillStyle = i % 2 ? '#41546a' : '#4b6078';
        ctx.beginPath(); ctx.moveTo(cx, cy - 11); ctx.lineTo(cx + 11, cy); ctx.lineTo(cx, cy + 11); ctx.lineTo(cx - 11, cy); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#7a95b0'; ctx.lineWidth = 1; ctx.stroke();
        ctx.strokeStyle = i % 2 ? '#2fb7c9' : '#5f7a96'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (dir === 'h') { ctx.moveTo(cx - 6, cy - 3); ctx.lineTo(cx, cy + 4); ctx.lineTo(cx + 6, cy - 3); }
        else { ctx.moveTo(cx - 3, cy - 6); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx - 3, cy + 6); }
        ctx.stroke();
        ctx.fillStyle = '#26323d'; ctx.fillRect(dir === 'h' ? cx + 13 : cx - 1.5, dir === 'h' ? cy - 1.5 : cy + 13, 3, 3);
      }
      ctx.restore();
    }
    // 盤面側の縁（明るい線）と外側の暗い縁
    ctx.strokeStyle = '#9fb7cc'; ctx.lineWidth = 2; ctx.strokeRect(FIELD.left - 1, FIELD.top - 1, FIELD.right - FIELD.left + 2, FIELD.bottom - FIELD.top + 2);
    ctx.strokeStyle = '#1f2933'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, WIDTH - 2, HEIGHT - 2);
    // 四隅の固定具
    for (const [x, y] of [[14, 14], [WIDTH - 14, 14], [14, HEIGHT - 14], [WIDTH - 14, HEIGHT - 14]]) {
      ctx.fillStyle = '#f08a3c'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#26323d'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // 上下の帯に、設置数と倍率の表示
    const placed = (state.laserGens || []).length + (state.effects.find(e => e.type === 'laserGen')?.level || 0);
    const level = Math.min(4, placed), mults = laserMultipliers();
    ctx.font = 'bold 10px "Space Grotesk", Arial, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.fillStyle = '#d8e6f3'; ctx.fillText(`LASER GENERATOR  ${placed}/4`, 310, 14);
    const labels = [1, 2, 3, 4].map(l => `Lv.${l} ×${mults[Math.min(l - 1, mults.length - 1)]}`);
    const widths = labels.map(t => ctx.measureText(t).width + 18), total = widths.reduce((a, b) => a + b, 0);
    let x = 310 - total / 2;
    labels.forEach((t, i) => {
      const on = level === i + 1;
      if (on) { ctx.fillStyle = '#f08a3c'; ctx.fillRect(x, 719, widths[i] - 4, 15); }
      ctx.fillStyle = on ? '#2a1a0a' : '#aebfce'; ctx.fillText(t, x + (widths[i] - 4) / 2, 726.5);
      x += widths[i];
    });
    ctx.restore();
  }
  function drawLaserGenDevice(g, lit) {
    const angle = { top: 0, bottom: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }[g.side];
    const color = g.color || state.units[state.activeUnit].color;
    ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(angle);
    ctx.fillStyle = '#2a3642'; ctx.strokeStyle = '#8fa8bf'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-26, -28); ctx.lineTo(26, -28); ctx.lineTo(22, -2); ctx.lineTo(-22, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#556b82'; ctx.fillRect(-15, -22, 30, 12);
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(5, 11); ctx.lineTo(-5, 11); ctx.closePath(); ctx.fill();
    glowDot(0, 11, lit ? 7 : 5, color, lit ? 18 : 8); ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, 11, lit ? 7 : 5 + Math.sin(state.clock * 6) * .8, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawLaserGens() {
    if (!laserStage()) return;
    const placed = state.laserGens || [], firing = state.effects.find(e => e.type === 'laserGen');
    ctx.save();
    if (placed.length) {
      // 設置済みのレーザーの通り道（太さは現在のレベル）を薄く予告する
      const info = laserLevelInfo(placed.length);
      for (const g of placed) {
        const { from, to } = laserBeam(g);
        ctx.globalAlpha = .1; ctx.strokeStyle = g.color || state.units[state.activeUnit].color; ctx.lineWidth = info.thickness; ctx.lineCap = 'butt';
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
        ctx.globalAlpha = .45; ctx.lineWidth = 1.5; ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    ctx.globalAlpha = 1;
    for (const g of placed) drawLaserGenDevice(g, false);
    if (firing) for (const g of firing.gens) drawLaserGenDevice(g, firing.flash > .3);
    ctx.restore();
  }
  function drawLaserGenEffect(e) {
    ctx.save(); ctx.lineCap = 'round';
    for (const g of e.gens) {
      const { from, to } = laserBeam(g);
      if (e.fired === 0) {
        const p = 1 - clamp(e.wait / LASER_GENERATOR.chargeDelay, 0, 1);
        ctx.globalAlpha = .2 + .55 * p; ctx.strokeStyle = e.color; ctx.lineWidth = 2 + p * 5; ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = .7 * (1 - p); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.x, g.y, 12 + p * 30, 0, TAU); ctx.stroke();
      }
      if (e.flash > 0) {
        const a = e.flash;
        ctx.globalAlpha = a * .25; ctx.strokeStyle = e.color; ctx.lineWidth = e.thickness * 1.3;
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); strokeGlow(e.thickness * 1.3, e.color, 26); ctx.stroke();
        ctx.globalAlpha = a * .9; ctx.strokeStyle = e.color; ctx.lineWidth = e.thickness * .72; ctx.stroke();
        ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = e.thickness * .25; ctx.stroke();
      }
    }
    ctx.restore();
  }
  // 背景は1枚の静止画（stage-backgrounds.js の stageStillImage）を貼るだけ。その上にレーザーなど動くギミックの壁を描く
  function drawBackground() {
    ctx.drawImage(stageStillImage(), 0, 0, WIDTH, HEIGHT);
    ctx.lineWidth = 2;
    ctx.font = '500 9px "Space Grotesk", "Arial", sans-serif';
    ctx.textAlign = 'left';
    if (state.stage.underwater && state.waterPower) { ctx.save(); ctx.fillStyle = '#a9e9ff'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('壁反発：次の直殴り ×3', 45, 76); ctx.restore(); }
    if (laserStage()) drawLaserWalls();
    if (powerChangeStage()) drawPowerChangeWalls(); // パワーチェンジウォール（このファイル末尾）
    if (countBoostStage()) drawCountBoostWalls(); // カウントブーストウォール（このファイル末尾）
    ctx.textAlign = 'right';
  }
  function enemyPath(enemy,radius,rotation,g=ctx) {
    if(enemy.shape==='cruciform'){
      const arm=.38,points=[[-arm,-1],[arm,-1],[arm,-arm],[1,-arm],[1,arm],[arm,arm],[arm,1],[-arm,1],[-arm,arm],[-1,arm],[-1,-arm],[-arm,-arm]];
      g.beginPath();points.forEach(([x,y],i)=>{if(i)g.lineTo(x*radius,y*radius);else g.moveTo(x*radius,y*radius);});g.closePath();
    }else if(enemy.shape==='rect'){
      g.beginPath();g.rect(-radius*ENEMY_RECT_WIDTH,-radius,radius*ENEMY_RECT_WIDTH*2,radius*2);
    }else if(enemy.shape==='starBattery'){
      g.beginPath();for(let i=0;i<16;i++){const angle=rotation+i*TAU/16,r=radius*(i%2?.58:1);if(i)g.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);else g.moveTo(Math.cos(angle)*r,Math.sin(angle)*r);}g.closePath();
    }else    if(enemy.shape==='circle'){g.beginPath();g.arc(0,0,radius,0,TAU);}
    else polygon(0,0,radius,enemy.sides,rotation,g);
  }
  // Both enemy and ally definitions support replacementImage; collision geometry is unchanged.
  const replacementImages = new Map();
  function drawReplacementImage(entity, size) {
    if (!stageSettings.imageReplacement || !entity.replacementImage) return false;
    const path = entity.replacementImage;
    let img = replacementImages.get(path);
    if (!img) { img = new Image(); replacementImages.set(path, img); img.onload = () => { pausedDrawn = false; }; img.src = path; }
    if (!img.complete || !img.naturalWidth) return false;
    const scale = size / Math.max(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, -img.naturalWidth*scale/2, -img.naturalHeight*scale/2, img.naturalWidth*scale, img.naturalHeight*scale);
    return true;
  }
  // 敵のHPバー（12/28 ユーザー指定：黄色）。減った分は影（hpTrail。simulation.js の updateHpTrail）として残り、遅れて縮む
  function drawHpBar(enemy, x, y, w, h) {
    const rate = hp => clamp(hp / enemy.maxHp, 0, 1);
    ctx.fillStyle = '#2c323a'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#d0502f'; ctx.fillRect(x, y, w * rate(enemy.hpTrail ?? enemy.hp), h);
    ctx.fillStyle = '#ffd21f'; ctx.fillRect(x, y, w * rate(enemy.hp), h);
  }
  // 中ボス・ボスのHPバーは画面上部（盤面の上の余白）に並べる。同じ種類が2体以上いる時は番号を付け、敵の体の下にも同じ名前を出す
  const bossLike = enemy => enemy.boss || enemy.midBoss;
  function bossLabel(enemy) {
    const same = state.enemies.filter(e => bossLike(e) && !e.boss === !enemy.boss), name = enemy.boss ? 'ボス' : '中ボス';
    return same.length > 1 ? name + (same.indexOf(enemy) + 1) : name;
  }
  function drawBossBars() {
    const list = state.enemies.filter(bossLike); if (!list.length) return;
    const gap = 10, width = (FIELD.right - FIELD.left - gap * (list.length - 1)) / list.length;
    ctx.save(); ctx.font = 'bold 11px Arial'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = '#2c323a'; ctx.lineJoin = 'round';
    list.forEach((enemy, i) => {
      const x = FIELD.left + i * (width + gap), text = bossLabel(enemy), label = Math.ceil(ctx.measureText(text).width) + 6;
      ctx.globalAlpha = standing(enemy) || enemy.hpTrail > enemy.hp ? 1 : .4; // 倒した後は薄く残す
      ctx.strokeText(text, x, 10); ctx.fillStyle = '#fff'; ctx.fillText(text, x, 10);
      drawHpBar(enemy, x + label, 6, width - label, 8);
    });
    ctx.restore();
  }
  function drawEnemy(enemy) {
    if (!standing(enemy)) return;
    const { x, y, r } = enemy;
    const wobble = Math.sin(state.clock * 1.4 + enemy.rotation) * 0.035;
    ctx.save();
    ctx.translate(x, y);
    if(enemy.linger>0)ctx.globalAlpha=Math.min(1,enemy.linger*5); // 撃破後の残り：消える直前だけ薄くなる
    if(enemy.transparent)ctx.globalAlpha=.55;
    if(enemy.counterEffects?.length){ctx.strokeStyle='#548dbb';ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(0,0,r+10,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#4d80b0';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText(enemy.transparent?'透明化':'反撃',0,-r-18);}
    if (enemy.boss) {
      ctx.strokeStyle = '#f0d0cb';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 8]);
      ctx.beginPath(); ctx.arc(0, 0, r + 17, state.clock * 0.07, TAU + state.clock * 0.07); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '600 10px "Space Grotesk", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ca7c71';
      ctx.fillText(((state.waves[state.wave].noWeakPoints??state.stage.noWeakPoints)||enemy.noWeak)?'BOSS / 弱点なし':!enemy.weakPoint&&enemy.routeWeak?'BOSS / 弱点は順番に移動':!enemy.weakPoint&&enemy.weakEnabled===false?'BOSS':enemy.internalWeak&&!enemy.weakPoint?'BOSS / 弱点は他の敵へ':'BOSS / '+(enemy.weakPoint?.internal?'内部弱点':'WEAK')+' ×'+enemyWeakMultiplier(enemy),0,r+40);
    }
    if (!drawReplacementImage(enemy, r * 2.4)) {
    if(enemy.transparent)ctx.globalAlpha=.55;
    pasteGlow('enemy'+enemy.shape+enemy.sides+','+r,[-r,-r,r*2,r*2],'rgba(213, 118, 105, 0.17)',15,g=>{enemyPath(enemy,r,-Math.PI/2+(enemy.sides===4?Math.PI/4:0),g);g.fill();},{offY:6});
    enemyPath(enemy, r, -Math.PI / 2 + wobble + (enemy.sides === 4 ? Math.PI / 4 : 0));
    ctx.fillStyle = enemy.flash ? '#fff8f4' : (enemy.tint||'#ee8c7f');
    if(enemy.restriction&&!enemy.flash){const gel=enemy.restriction==='reflect';const gradient=ctx.createLinearGradient(-r,-r,r,r);gradient.addColorStop(0,gel?'#d6f6fa':'#edf0f3');gradient.addColorStop(.4,gel?'#8ed6df':'#9ba8b6');gradient.addColorStop(1,gel?'#53adbf':'#586879');ctx.fillStyle=gradient;}
    ctx.fill();
    if(enemy.transparent)ctx.globalAlpha=.55;
    ctx.strokeStyle = '#d9776b';
    ctx.lineWidth = 1.3;
    if(enemy.transparent)ctx.setLineDash([5,5]);
    ctx.stroke();ctx.setLineDash([]);
    enemyPath(enemy, r * 0.68, -Math.PI / 2 + wobble + (enemy.sides === 4 ? Math.PI / 4 : 0));
    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = 1;
    ctx.stroke();
    polygon(0, 0, enemy.boss ? 18 : 8, enemy.boss ? 4 : (enemy.shape === 'circle' ? 6 : enemy.sides), -Math.PI / 2);
    ctx.fillStyle = enemy.flash ? '#f1aaa0' : '#fbdcd5';
    ctx.fill();
    }
    if(enemy.restriction){
      if(enemy.restriction==='reflect'){ctx.fillStyle='#ffffff90';ctx.beginPath();ctx.ellipse(-r*.28,-r*.32,r*.3,r*.13,-.6,0,TAU);ctx.fill();ctx.strokeStyle='#e5fcff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*.8,.2,2.2);ctx.stroke();}
      else{ctx.strokeStyle='#e9edf2';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-r*.55,-r*.55);ctx.lineTo(r*.55,r*.55);ctx.moveTo(r*.55,-r*.55);ctx.lineTo(-r*.55,r*.55);ctx.stroke();for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){ctx.fillStyle='#536476';ctx.beginPath();ctx.arc(Math.cos(a)*r*.78,Math.sin(a)*r*.78,3,0,TAU);ctx.fill();}}
      ctx.fillStyle=enemy.restriction==='reflect'?'#2b7189':'#344653';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText(enemy.restriction==='reflect'?'反 ×':'貫 ×',0,4);
    }
    if(enemy.summoner){ctx.fillStyle='#463914';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText('召',0,6);}
    if(enemy.sword){
      ctx.save();ctx.strokeStyle='#8a5a0c';ctx.fillStyle='#fff6d8';ctx.lineWidth=2;ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(0,-r*.62);ctx.lineTo(r*.14,-r*.38);ctx.lineTo(r*.11,r*.2);ctx.lineTo(-r*.11,r*.2);ctx.lineTo(-r*.14,-r*.38);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-r*.34,r*.2);ctx.lineTo(r*.34,r*.2);ctx.moveTo(0,r*.2);ctx.lineTo(0,r*.46);ctx.stroke();
      ctx.restore();ctx.fillStyle='#8a5a0c';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('剣 ×'+enemy.sword,0,r*.78);
    }
    if(enemy.hpShare?.length){ctx.fillStyle='#f1f8e6';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('HP共有',0,r*.78);}
    if(enemy.crossSkull||enemy.skullEffects?.length){
      ctx.save();ctx.translate(-r*.72,-r*.66);ctx.strokeStyle=enemy.crossSkull?'#8753a8':'#545b69';ctx.lineWidth=3;
      if(enemy.crossSkull){ctx.beginPath();ctx.moveTo(-11,-10);ctx.lineTo(11,10);ctx.moveTo(11,-10);ctx.lineTo(-11,10);ctx.stroke();}
      ctx.fillStyle=enemy.crossSkull?'#8753a8':'#545b69';ctx.beginPath();ctx.arc(0,-2,8,0,TAU);ctx.fill();ctx.fillRect(-5,3,10,7);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-3,-2,2,0,TAU);ctx.arc(3,-2,2,0,TAU);ctx.fill();ctx.restore();
    }
    if(layerGuarded(enemy))drawLayerGuard(enemy,r); // レイヤーガード（このファイル末尾）
    if(enemy.alive&&enemy.defenseMultiplier>1)drawEnemyDefenseDown(enemy); // 敵の防御ダウン（このファイル末尾）
    else if(enemy.defenseMultiplier<1){ctx.font='bold 12px Arial';ctx.fillStyle='#4a5a72';ctx.textAlign='center';ctx.fillText('↑ ×'+(+(1/enemy.defenseMultiplier).toFixed(2)),r+16,0);}
    if(enemy.alive&&enemy.attackUp>1)drawEnemyAttackUp(enemy); // 敵の攻撃力アップ（このファイル末尾）
    if(enemy.alive)drawPoisonStatus(0,0,r,enemy.poisonTurns);
    const barsShown = state.enemies.some(bossLike);
    if(enemy.alive)enemy.attacks.forEach((attack, i) => {
      const bx = (i - (enemy.attacks.length-1)/2) * 42;
      const by = barsShown ? Math.max(-r - 10, 40 - y) : -r - 10; // 上部のHPバーに隠れない高さまで下げる
      ctx.beginPath(); ctx.arc(bx, by, 11, 0, TAU);
      ctx.fillStyle = attack.remaining <= 1 ? '#c65e55' : '#fff'; ctx.fill();
      ctx.strokeStyle = '#cf8478'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.font = '700 11px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = attack.remaining <= 1 ? '#fff' : '#b3584d';
      ctx.fillText(String(Math.max(0, attack.remaining)), bx, by);
      ctx.font = '9px Arial'; ctx.fillStyle = '#a9675c';
      ctx.fillText(({ sniper: '狙撃', laser: '光線', homing: '追尾', explosion: '爆発', meteor: '隕石', spread: '拡散', flarePillar:'フレア',rampage:'ランページ',poisonFog:'毒霧',spiralRay:'スパイラル',mines:'地雷', photons:'光子',vibration:'振動',reflectLaser:'反射レーザー',pierce:'貫通',revive:'蘇生',move:'移動',march:attack.to?'進撃移動':'進撃',healBullet:'回復弾',growBomb:'拡大爆破',effect:attack.effects?.some(e=>e.type==='enableCounter')?'反撃':'効果',plusLaser:'十字',crossLaser:'クロス',wayLaser:attack.count?attack.count+'方向':'多方向',scramble:'スクランブル',reflectCross:'反射クロス',dropBomb:'ボム',poisonSpread:'毒拡散',poisonMeteor:'毒隕石',poisonBomb:'毒ボム' })[attack.kind] || FRIENDSHIP_KINDS[attack.kind]?.enemyName || FRIENDSHIP_KINDS[attack.kind]?.name || '攻撃', bx, by-20, 40);
    });
    for (const w of weakPositions(enemy)) {
      const wx=w.x-x, wy=w.y-y;
      ctx.beginPath(); ctx.arc(wx,wy,w.r+4,0,TAU); ctx.fillStyle='#fff8d6'; ctx.fill();
      ctx.strokeStyle=enemy.convergenceWeak?CONVERGENCE_COLORS[enemy.convergenceLevel??enemy.convergenceWeak.startLevel??0]:'#e1b327';ctx.lineWidth=enemy.convergenceWeak?5:2;ctx.stroke();
      polygon(wx,wy,10,4);ctx.fillStyle='#dfaa19';ctx.fill();
      ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillStyle='#9a730b';
      ctx.fillText('×'+enemyWeakMultiplier(enemy),wx+29,wy+1);
    }
    ctx.textBaseline = 'alphabetic';
    // 下の壁（ダメージウォール）付近や盤面の外にバーが出てしまう場合は、敵の体の内側（下寄り）に表示して見やすくする
    const barBelowOut = enemy.y + r + 12 + (enemy.boss ? 5 : 4) > FIELD.bottom - 10;
    if(enemy.species){ctx.font='bold 9px Arial';ctx.fillStyle=enemy.tint;ctx.textAlign='center';ctx.fillText(ENEMY_SPECIES[enemy.species]||enemy.species,0,barBelowOut?r*0.62+17:r+30);}
    const barY = barBelowOut ? r * 0.62 : r + 12;
    if (!bossLike(enemy)) drawHpBar(enemy, -25, barY, 50, 4);
    else if (/\d$/.test(bossLabel(enemy))) { ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#2c323a'; ctx.lineJoin = 'round'; ctx.strokeText(bossLabel(enemy), 0, barY + 6); ctx.fillStyle = '#fff'; ctx.fillText(bossLabel(enemy), 0, barY + 6); }
    ctx.restore();
  }

  const CHARACTER_OUTLINES={
  rampartFort:[[-.9,-.85],[-.45,-.85],[-.45,-.55],[-.15,-.55],[-.15,-.85],[.15,-.85],[.15,-.55],[.45,-.55],[.45,-.85],[.9,-.85],[.9,.15],[1,.15],[.72,1],[-.72,1],[-1,.15],[-.9,.15]],
  fusilladeSalvo:[[0,-1],[.22,-.48],[.58,-.78],[.52,-.25],[.95,-.5],[.68,-.08],[1,.08],[.48,.3],[.78,.78],[.18,.48],[-.12,.95],[-.2,.35],[-.82,.62],[-.48,.08],[-.88,-.65],[-.25,-.35]],
  globusGlobe:[[0,-1],[.45,-.9],[.8,-.65],[.98,-.25],[.98,.2],[.8,.58],[.45,.78],[.22,.8],[.22,.9],[.52,.9],[.62,1],[-.62,1],[-.52,.9],[-.22,.9],[-.22,.8],[-.45,.78],[-.8,.58],[-.98,.2],[-.98,-.25],[-.8,-.65],[-.45,-.9]],
  aerionWings:[[0,-.8],[-.2,-.25],[-1,-1],[-.75,-.08],[-.42,.08],[-.16,.16],[-.08,.95],[.08,.95],[.16,.16],[.42,.08],[.75,-.08],[1,-1],[.2,-.25]],
  neoRing:[[0,-1],[.55,-.82],[.85,-.35],[.75,.15],[.45,.42],[.15,.42],[.05,.2],[.4,.15],[.58,-.15],[.45,-.48],[.08,-.65],[-.32,-.55],[-.58,-.2],[-.58,.22],[-.3,.52],[.1,.62],[.45,.5],[.65,.72],[.25,.98],[-.28,.9],[-.78,.56],[-1,.05],[-.82,-.55],[-.4,-.92]],
  maestroNote:[[0.02,-1],[0.26,-1],[0.44,-0.9],[0.64,-0.72],[0.82,-0.5],[0.9,-0.22],[0.84,0.08],[0.68,0.3],[0.74,-0.02],[0.7,-0.25],[0.58,-0.42],[0.42,-0.52],[0.26,-0.58],[0.26,0.3],[0.27,0.31],[0.29,0.35],[0.31,0.4],[0.31,0.45],[0.31,0.5],[0.3,0.56],[0.28,0.61],[0.25,0.66],[0.21,0.72],[0.17,0.77],[0.12,0.81],[0.06,0.86],[0,0.89],[-0.07,0.93],[-0.13,0.95],[-0.2,0.97],[-0.27,0.99],[-0.34,0.99],[-0.41,0.99],[-0.47,0.99],[-0.53,0.97],[-0.59,0.95],[-0.63,0.92],[-0.67,0.89],[-0.71,0.85],[-0.73,0.81],[-0.75,0.76],[-0.75,0.71],[-0.75,0.66],[-0.74,0.6],[-0.72,0.55],[-0.69,0.5],[-0.65,0.44],[-0.61,0.39],[-0.56,0.35],[-0.5,0.3],[-0.44,0.27],[-0.37,0.23],[-0.31,0.21],[-0.24,0.19],[-0.17,0.17],[-0.1,0.17],[-0.03,0.17],[0.02,0.17]],
  chronoDial:[[-0.12,-0.99],[0.12,-0.99],[0.15,-0.79],[0.26,-0.76],[0.39,-0.92],[0.6,-0.8],[0.52,-0.6],[0.6,-0.52],[0.8,-0.6],[0.92,-0.39],[0.76,-0.26],[0.79,-0.15],[0.99,-0.12],[0.99,0.12],[0.79,0.15],[0.76,0.26],[0.92,0.39],[0.8,0.6],[0.6,0.52],[0.52,0.6],[0.6,0.8],[0.39,0.92],[0.26,0.76],[0.15,0.79],[0.12,0.99],[-0.12,0.99],[-0.15,0.79],[-0.26,0.76],[-0.39,0.92],[-0.6,0.8],[-0.52,0.6],[-0.6,0.52],[-0.8,0.6],[-0.92,0.39],[-0.76,0.26],[-0.79,0.15],[-0.99,0.12],[-0.99,-0.12],[-0.79,-0.15],[-0.76,-0.26],[-0.92,-0.39],[-0.8,-0.6],[-0.6,-0.52],[-0.52,-0.6],[-0.6,-0.8],[-0.39,-0.92],[-0.26,-0.76],[-0.15,-0.79]],
  horizonSun:[[-1,0.55],[-1.02,0.55],[-0.75,0.35],[-0.88,0.04],[-0.55,-0],[-0.51,-0.33],[-0.2,-0.2],[-0,-0.47],[0.2,-0.2],[0.51,-0.33],[0.55,-0],[0.88,0.04],[0.75,0.35],[1.02,0.55],[1,0.55],[0.82,0.95],[-0.82,0.95]],
  caliberDrum:[[0,-1],[0.09,-0.98],[0.16,-0.94],[0.23,-0.87],[0.29,-0.8],[0.34,-0.74],[0.4,-0.69],[0.47,-0.67],[0.55,-0.65],[0.64,-0.64],[0.73,-0.61],[0.81,-0.57],[0.87,-0.5],[0.89,-0.42],[0.89,-0.32],[0.87,-0.23],[0.84,-0.15],[0.81,-0.07],[0.8,0],[0.81,0.07],[0.84,0.15],[0.87,0.23],[0.89,0.32],[0.89,0.42],[0.87,0.5],[0.81,0.57],[0.73,0.61],[0.64,0.64],[0.55,0.65],[0.47,0.67],[0.4,0.69],[0.34,0.74],[0.29,0.8],[0.23,0.87],[0.16,0.94],[0.09,0.98],[0,1],[-0.09,0.98],[-0.16,0.94],[-0.23,0.87],[-0.29,0.8],[-0.34,0.74],[-0.4,0.69],[-0.47,0.67],[-0.55,0.65],[-0.64,0.64],[-0.73,0.61],[-0.81,0.57],[-0.87,0.5],[-0.89,0.42],[-0.89,0.32],[-0.87,0.23],[-0.84,0.15],[-0.81,0.07],[-0.8,0],[-0.81,-0.07],[-0.84,-0.15],[-0.87,-0.23],[-0.89,-0.32],[-0.89,-0.42],[-0.87,-0.5],[-0.81,-0.57],[-0.73,-0.61],[-0.64,-0.64],[-0.55,-0.65],[-0.47,-0.67],[-0.4,-0.69],[-0.34,-0.74],[-0.29,-0.8],[-0.23,-0.87],[-0.16,-0.94],[-0.09,-0.98]],
  recurveBoomerang:[[-0.91,-0.81],[0.14,0.02],[-0.91,0.83],[-0.79,1.01],[0.86,0.02],[-0.79,-0.99]],
  gaussSlug:[[0,-1],[0.42,-0.5],[0.42,0.45],[0.78,0.75],[0.78,1],[-0.78,1],[-0.78,0.75],[-0.42,0.45],[-0.42,-0.5]],
  vectorBlade:[[0,-1],[0.2,-0.6],[0.2,0.05],[0.62,0.05],[0.62,0.3],[0.2,0.3],[0.2,0.95],[-0.2,0.95],[-0.2,0.3],[-0.62,0.3],[-0.62,0.05],[-0.2,0.05],[-0.2,-0.6]],
  argusReticle:[[0,-1],[0.2,-0.2],[1,0],[0.2,0.2],[0,1],[-0.2,0.2],[-1,0],[-0.2,-0.2]],
  arcanaCard:[[0,-1],[0.6,-0.68],[0.6,-0.15],[0.35,0],[0.6,0.15],[0.6,0.68],[0,1],[-0.6,0.68],[-0.6,0.15],[-0.35,0],[-0.6,-0.15],[-0.6,-0.68]],
  // v19：新キャラ9体
  nacreShell:[[0,1],[-0.28,0.78],[-0.46,0.86],[-0.42,0.6],[-0.84,0.26],[-1,-0.18],[-0.9,-0.5],[-0.72,-0.62],[-0.6,-0.84],[-0.36,-0.86],[-0.2,-1],[0,-0.9],[0.2,-1],[0.36,-0.86],[0.6,-0.84],[0.72,-0.62],[0.9,-0.5],[1,-0.18],[0.84,0.26],[0.42,0.6],[0.46,0.86],[0.28,0.78]],
  duplexHelix:[[-0.55,-1],[-0.12,-0.42],[-0.34,-0.42],[-0.34,-0.12],[0.34,-0.12],[0.34,-0.42],[0.12,-0.42],[0.55,-1],[0.98,-0.42],[0.76,-0.42],[0.76,1],[0.34,1],[0.34,0.2],[-0.34,0.2],[-0.34,1],[-0.76,1],[-0.76,-0.42],[-0.98,-0.42]],
  tritonSpear:[[0,-1],[0.12,-0.62],[0.32,-0.84],[0.3,-0.4],[0.56,-0.3],[0.56,-0.1],[0.14,-0.1],[0.14,1],[-0.14,1],[-0.14,-0.1],[-0.56,-0.1],[-0.56,-0.3],[-0.3,-0.4],[-0.32,-0.84],[-0.12,-0.62]],
  courserComet:[[-0.44,-0.16],[-0.42,-0.39],[-0.32,-0.6],[-0.16,-0.76],[0.05,-0.86],[0.28,-0.88],[0.5,-0.82],[0.69,-0.69],[0.82,-0.5],[0.88,-0.28],[0.86,-0.05],[0.76,0.16],[0.6,0.32],[0.39,0.42],[0.16,0.44],[-0.15,0.55],[-0.62,0.72],[-0.3,0.38],[-1,1],[-0.45,0.18],[-0.78,0.5],[-0.5,0.02]],
  citadelTower:[[-0.68,1],[-0.68,-0.38],[-0.95,-0.38],[-0.95,-0.8],[-0.66,-0.8],[-0.66,-0.6],[-0.36,-0.6],[-0.36,-0.8],[-0.13,-0.8],[-0.13,-1],[0.13,-1],[0.13,-0.8],[0.36,-0.8],[0.36,-0.6],[0.66,-0.6],[0.66,-0.8],[0.95,-0.8],[0.95,-0.38],[0.68,-0.38],[0.68,1],[0.2,1],[0.2,0.55],[-0.2,0.55],[-0.2,1]],
  ricochetBomb:[[0.53,-0.35],[0.65,-0.18],[0.71,0.03],[0.72,0.24],[0.67,0.45],[0.57,0.63],[0.42,0.79],[0.24,0.89],[0.03,0.95],[-0.18,0.95],[-0.38,0.9],[-0.57,0.79],[-0.72,0.64],[-0.82,0.46],[-0.87,0.25],[-0.87,0.04],[-0.81,-0.16],[-0.7,-0.34],[-0.55,-0.49],[-0.36,-0.59],[-0.15,-0.64],[0.06,-0.63],[0.22,-0.72],[0.42,-0.86],[0.6,-1],[0.66,-0.82],[0.88,-0.86],[0.74,-0.68],[0.9,-0.5],[0.66,-0.52],[0.52,-0.5]],
  yakumoCloud:[[-0.96,0.2],[-0.94,-0.24],[-0.82,-0.4],[-0.62,-0.46],[-0.42,-0.4],[-0.3,-0.24],[-0.64,-0.56],[-0.49,-0.76],[-0.25,-0.84],[-0.01,-0.76],[0.14,-0.56],[-0.16,-0.62],[-0.01,-0.81],[0.22,-0.88],[0.45,-0.81],[0.6,-0.62],[0.28,-0.24],[0.4,-0.4],[0.6,-0.46],[0.8,-0.4],[0.92,-0.24],[0.96,0.2],[0.2,0.2],[0.42,0.2],[-0.02,0.62],[0.14,0.62],[-0.28,1],[-0.12,0.46],[-0.3,0.46],[-0.06,0.2]],
  masamuneBlade:[[0.06,-1],[0.2,-0.74],[0.18,0.2],[0.46,0.2],[0.46,0.36],[0.13,0.36],[0.13,1],[-0.13,1],[-0.13,0.36],[-0.46,0.36],[-0.46,0.2],[-0.12,0.2],[-0.08,-0.66]],
  plumeriaFlower:[[0.0,-0.32],[0.07,-0.66],[0.17,-0.81],[0.29,-0.88],[0.4,-0.9],[0.5,-0.87],[0.57,-0.78],[0.6,-0.66],[0.57,-0.51],[0.47,-0.34],[0.28,-0.16],[0.29,-0.13],[0.3,-0.1],[0.65,-0.14],[0.82,-0.09],[0.93,-0.0],[0.98,0.1],[0.98,0.21],[0.92,0.3],[0.82,0.36],[0.67,0.38],[0.47,0.34],[0.24,0.21],[0.21,0.24],[0.19,0.26],[0.33,0.58],[0.34,0.75],[0.29,0.88],[0.21,0.96],[0.1,0.99],[0.0,0.97],[-0.09,0.89],[-0.16,0.75],[-0.18,0.55],[-0.13,0.29],[-0.16,0.28],[-0.19,0.26],[-0.44,0.49],[-0.61,0.55],[-0.75,0.55],[-0.85,0.49],[-0.91,0.41],[-0.92,0.3],[-0.87,0.19],[-0.76,0.08],[-0.58,0.0],[-0.32,-0.03],[-0.31,-0.07],[-0.3,-0.1],[-0.61,-0.27],[-0.71,-0.41],[-0.75,-0.55],[-0.73,-0.66],[-0.67,-0.74],[-0.57,-0.78],[-0.45,-0.77],[-0.31,-0.7],[-0.18,-0.55],[-0.07,-0.31],[-0.03,-0.32]],
  // v25：火炎の新キャラ4体
  barrageRocket:[[0,-1],[0.22,-0.72],[0.3,-0.35],[0.3,0.35],[0.68,0.72],[0.68,1],[0.3,0.82],[0.14,1],[-0.14,1],[-0.3,0.82],[-0.68,1],[-0.68,0.72],[-0.3,0.35],[-0.3,-0.35],[-0.22,-0.72]],
  ignisMeteor:[[0.59,-0.26],[0.75,-0.12],[0.86,0.05],[0.9,0.26],[0.87,0.46],[0.78,0.65],[0.63,0.79],[0.44,0.88],[0.23,0.9],[0.03,0.85],[-0.14,0.73],[-0.27,0.57],[-0.33,0.37],[-0.33,0.16],[-0.26,-0.03],[-0.55,-0.2],[-1,-0.62],[-0.42,-0.46],[-0.62,-1],[-0.2,-0.55],[0.02,-0.98],[0.06,-0.32]],
  flaskBottle:[[-0.14,-1],[0.14,-1],[0.14,-0.85],[0.2,-0.85],[0.2,-0.35],[0.62,0.05],[0.75,0.5],[0.62,0.85],[0.3,1],[-0.3,1],[-0.62,0.85],[-0.75,0.5],[-0.62,0.05],[-0.2,-0.35],[-0.2,-0.85],[-0.14,-0.85]],
  solbrandSword:[[0,-1],[0.2,-0.78],[0.2,0.3],[0.62,0.3],[0.62,0.46],[0.14,0.46],[0.14,0.82],[0.26,0.9],[0.2,1],[-0.2,1],[-0.26,0.9],[-0.14,0.82],[-0.14,0.46],[-0.62,0.46],[-0.62,0.3],[-0.2,0.3],[-0.2,-0.78]],
  // v26：チップ交換キャラ（サンズ：波、エリス：炎、インフィニティ：∞）
sanzuWave:[[-0.95,0.95],[-0.95,0.35],[-0.82,-0.15],[-0.6,-0.55],[-0.28,-0.85],[0.08,-0.98],[0.45,-0.92],[0.75,-0.7],[0.92,-0.38],[0.9,-0.08],[0.72,0.1],[0.48,0.12],[0.34,-0.02],[0.38,-0.22],[0.52,-0.3],[0.42,-0.42],[0.18,-0.38],[0.02,-0.18],[0.0,0.12],[0.18,0.4],[0.5,0.55],[0.95,0.55],[0.95,0.95]],
  erisFlame:[[0.05,-1],[0.3,-0.62],[0.42,-0.78],[0.62,-0.38],[0.78,0.02],[0.8,0.38],[0.66,0.72],[0.38,0.94],[0,1],[-0.38,0.94],[-0.66,0.72],[-0.8,0.38],[-0.74,0.0],[-0.55,-0.3],[-0.45,-0.12],[-0.3,-0.5],[-0.12,-0.62]],
  infinityLoop:[[0.05,0.29],[0.17,0.45],[0.33,0.55],[0.52,0.57],[0.7,0.52],[0.85,0.39],[0.95,0.21],[0.98,0.0],[0.95,-0.21],[0.85,-0.39],[0.7,-0.52],[0.52,-0.57],[0.33,-0.55],[0.17,-0.45],[0.05,-0.29],[0,-0.2],[-0.05,-0.29],[-0.17,-0.45],[-0.33,-0.55],[-0.52,-0.57],[-0.7,-0.52],[-0.85,-0.39],[-0.95,-0.21],[-0.98,-0.0],[-0.95,0.21],[-0.85,0.39],[-0.7,0.52],[-0.52,0.57],[-0.33,0.55],[-0.17,0.45],[-0.05,0.29],[0,0.2]],
  // v26b：スワン（アルカナの新アイコン・白鳥）と新キャラ4体
swanBird:[[-0.5,-0.86],[-0.32,-0.74],[-0.24,-0.5],[-0.3,-0.22],[-0.26,0.0],[-0.1,0.12],[0.15,0.02],[0.4,0.0],[0.62,-0.12],[0.82,-0.28],[0.98,-0.3],[0.9,0.05],[0.95,0.32],[0.7,0.62],[0.3,0.82],[-0.2,0.84],[-0.55,0.66],[-0.75,0.38],[-0.62,0.18],[-0.5,-0.05],[-0.48,-0.32],[-0.55,-0.52],[-0.72,-0.56],[-0.98,-0.6],[-0.78,-0.72],[-0.68,-0.84]],
  basaraFang:[[0,-1],[0.35,-0.45],[0.12,-0.4],[0.45,0.15],[0.18,0.12],[0.3,1],[-0.3,0.25],[-0.05,0.25],[-0.4,-0.25],[-0.12,-0.25]],
  arseneHat:[[-0.45,-0.85],[0.45,-0.85],[0.45,0.1],[0.48,0.25],[0.9,0.3],[0.95,0.45],[0.6,0.58],[-0.6,0.58],[-0.95,0.45],[-0.9,0.3],[-0.48,0.25],[-0.45,0.1]],
  arcaDrop:[[0.0,-0.95],[0.03,-0.92],[0.1,-0.82],[0.2,-0.67],[0.32,-0.48],[0.44,-0.25],[0.53,-0.0],[0.57,0.25],[0.56,0.47],[0.49,0.67],[0.36,0.82],[0.19,0.92],[0.0,0.95],[-0.19,0.92],[-0.36,0.82],[-0.49,0.67],[-0.56,0.48],[-0.57,0.25],[-0.53,0.0],[-0.44,-0.25],[-0.32,-0.48],[-0.2,-0.67],[-0.1,-0.82],[-0.03,-0.92]],
  eruWing:[[-0.95,-0.1],[-0.6,-0.6],[0,-0.9],[0.6,-0.95],[0.98,-0.8],[0.7,-0.55],[0.85,-0.4],[0.5,-0.2],[0.7,-0.05],[0.3,0.15],[0.45,0.35],[0.0,0.45],[0.1,0.65],[-0.35,0.6],[-0.3,0.85],[-0.7,0.6],[-0.95,0.3]],
  // v26c：ガチャキャラ（ミステリアス：目、シュレディンガー：猫、マクスウェル：歯車。ジュゲムは雲＝yakumoCloud を流用）
mysteriousEye:[[-0.98,-0.0],[-0.95,-0.14],[-0.85,-0.27],[-0.69,-0.39],[-0.49,-0.48],[-0.25,-0.53],[-0.0,-0.55],[0.25,-0.53],[0.49,-0.48],[0.69,-0.39],[0.85,-0.27],[0.95,-0.14],[0.98,-0.0],[0.95,0.14],[0.85,0.27],[0.69,0.39],[0.49,0.48],[0.25,0.53],[0.0,0.55],[-0.25,0.53],[-0.49,0.48],[-0.69,0.39],[-0.85,0.27],[-0.95,0.14]],
  schrodingerCat:[[-0.8,-0.95],[-0.35,-0.5],[0.35,-0.5],[0.8,-0.95],[0.85,-0.2],[0.95,0.2],[0.8,0.6],[0.45,0.85],[0,0.92],[-0.45,0.85],[-0.8,0.6],[-0.95,0.2],[-0.85,-0.2]],
  maxwellGear:[[0.97,-0.17],[0.97,0.17],[0.7,0.19],[0.62,0.37],[0.88,0.43],[0.68,0.7],[0.45,0.56],[0.28,0.66],[0.46,0.87],[0.14,0.97],[0.04,0.72],[-0.16,0.7],[-0.14,0.97],[-0.46,0.87],[-0.39,0.6],[-0.54,0.47],[-0.68,0.7],[-0.88,0.43],[-0.67,0.26],[-0.72,0.06],[-0.97,0.17],[-0.97,-0.17],[-0.7,-0.19],[-0.62,-0.37],[-0.88,-0.43],[-0.68,-0.7],[-0.45,-0.56],[-0.28,-0.66],[-0.46,-0.87],[-0.14,-0.97],[-0.04,-0.72],[0.16,-0.7],[0.14,-0.97],[0.46,-0.87],[0.39,-0.6],[0.54,-0.47],[0.68,-0.7],[0.88,-0.43],[0.67,-0.26],[0.72,-0.06]],
  // v26d：チップ交換キャラ5体
laplaceEye:[[0.0,-0.98],[0.24,-0.57],[0.69,-0.69],[0.57,-0.24],[0.98,0.0],[0.57,0.24],[0.69,0.69],[0.24,0.57],[0.0,0.98],[-0.24,0.57],[-0.69,0.69],[-0.57,0.24],[-0.98,0.0],[-0.57,-0.24],[-0.69,-0.69],[-0.24,-0.57]],
  anastasiaCrown:[[-0.9,0.7],[-0.95,-0.55],[-0.5,-0.05],[-0.25,-0.8],[0,-0.15],[0.25,-0.8],[0.5,-0.05],[0.95,-0.55],[0.9,0.7]],
  miraiStar:[[0,-1],[0.22,-0.22],[1,0],[0.22,0.22],[0,1],[-0.22,0.22],[-1,0],[-0.22,-0.22]],
  monteRose:[[0.0,-0.98],[0.14,-0.89],[0.22,-0.68],[0.24,-0.48],[0.27,-0.37],[0.38,-0.38],[0.58,-0.42],[0.81,-0.41],[0.93,-0.3],[0.89,-0.14],[0.72,0.0],[0.53,0.08],[0.44,0.14],[0.48,0.24],[0.58,0.42],[0.64,0.64],[0.58,0.79],[0.41,0.81],[0.22,0.68],[0.08,0.53],[0.0,0.46],[-0.08,0.53],[-0.22,0.68],[-0.41,0.81],[-0.58,0.79],[-0.64,0.64],[-0.58,0.42],[-0.48,0.24],[-0.44,0.14],[-0.53,0.08],[-0.72,0.0],[-0.89,-0.14],[-0.93,-0.3],[-0.81,-0.41],[-0.58,-0.42],[-0.38,-0.38],[-0.27,-0.37],[-0.24,-0.48],[-0.22,-0.68],[-0.14,-0.89]],
  eboivoryPair:[[0.07,0.19],[0.24,0.26],[0.42,0.27],[0.59,0.21],[0.74,0.11],[0.85,-0.04],[0.91,-0.21],[0.91,-0.39],[0.85,-0.56],[0.74,-0.71],[0.59,-0.81],[0.42,-0.87],[0.24,-0.86],[0.07,-0.79],[-0.06,-0.19],[-0.24,-0.26],[-0.42,-0.27],[-0.59,-0.21],[-0.74,-0.11],[-0.85,0.04],[-0.91,0.21],[-0.91,0.39],[-0.85,0.56],[-0.74,0.71],[-0.59,0.81],[-0.42,0.87],[-0.24,0.86],[-0.06,0.79]],
  furaiDrum:[[0.0,-0.98],[0.06,-0.91],[0.11,-0.82],[0.16,-0.78],[0.21,-0.77],[0.26,-0.76],[0.31,-0.74],[0.35,-0.72],[0.4,-0.69],[0.44,-0.67],[0.5,-0.65],[0.6,-0.69],[0.69,-0.69],[0.69,-0.6],[0.65,-0.5],[0.67,-0.44],[0.69,-0.4],[0.72,-0.35],[0.74,-0.31],[0.76,-0.26],[0.77,-0.21],[0.78,-0.16],[0.82,-0.11],[0.91,-0.06],[0.98,0.0],[0.91,0.06],[0.82,0.11],[0.78,0.16],[0.77,0.21],[0.76,0.26],[0.74,0.31],[0.72,0.35],[0.69,0.4],[0.67,0.44],[0.65,0.5],[0.69,0.6],[0.69,0.69],[0.6,0.69],[0.5,0.65],[0.44,0.67],[0.4,0.69],[0.35,0.72],[0.31,0.74],[0.26,0.76],[0.21,0.77],[0.16,0.78],[0.11,0.82],[0.06,0.91],[0.0,0.98],[-0.06,0.91],[-0.11,0.82],[-0.16,0.78],[-0.21,0.77],[-0.26,0.76],[-0.31,0.74],[-0.35,0.72],[-0.4,0.69],[-0.44,0.67],[-0.5,0.65],[-0.6,0.69],[-0.69,0.69],[-0.69,0.6],[-0.65,0.5],[-0.67,0.44],[-0.69,0.4],[-0.72,0.35],[-0.74,0.31],[-0.76,0.26],[-0.77,0.21],[-0.78,0.16],[-0.82,0.11],[-0.91,0.06],[-0.98,0.0],[-0.91,-0.06],[-0.82,-0.11],[-0.78,-0.16],[-0.77,-0.21],[-0.76,-0.26],[-0.74,-0.31],[-0.72,-0.35],[-0.69,-0.4],[-0.67,-0.44],[-0.65,-0.5],[-0.69,-0.6],[-0.69,-0.69],[-0.6,-0.69],[-0.5,-0.65],[-0.44,-0.67],[-0.4,-0.69],[-0.35,-0.72],[-0.31,-0.74],[-0.26,-0.76],[-0.21,-0.77],[-0.16,-0.78],[-0.11,-0.82],[-0.06,-0.91]],
  // v26n：ちはや・バビロン・メラン＆コリン・メビウス（形は Claude の仮決め）
  chihayaPetal:[[0.00,-0.98],[0.10,-0.97],[0.20,-0.93],[0.28,-0.86],[0.35,-0.78],[0.38,-0.67],[0.35,-0.49],[0.51,-0.57],[0.63,-0.57],[0.74,-0.53],[0.82,-0.47],[0.89,-0.40],[0.93,-0.30],[0.95,-0.20],[0.94,-0.10],[0.91,-0.00],[0.85,0.09],[0.75,0.16],[0.57,0.19],[0.70,0.31],[0.74,0.43],[0.74,0.53],[0.70,0.63],[0.65,0.72],[0.58,0.79],[0.49,0.84],[0.39,0.87],[0.28,0.86],[0.18,0.83],[0.08,0.76],[0.00,0.60],[-0.08,0.76],[-0.18,0.83],[-0.28,0.86],[-0.39,0.87],[-0.49,0.84],[-0.58,0.79],[-0.65,0.72],[-0.70,0.63],[-0.74,0.53],[-0.74,0.43],[-0.70,0.31],[-0.57,0.19],[-0.75,0.16],[-0.85,0.09],[-0.91,0.00],[-0.94,-0.10],[-0.95,-0.20],[-0.93,-0.30],[-0.89,-0.40],[-0.82,-0.47],[-0.74,-0.53],[-0.63,-0.57],[-0.51,-0.57],[-0.35,-0.49],[-0.38,-0.67],[-0.35,-0.78],[-0.28,-0.86],[-0.20,-0.93],[-0.10,-0.97]],
  babylonTower:[[-0.15,-0.95],[0.15,-0.95],[0.15,-0.62],[0.42,-0.62],[0.42,-0.28],[0.66,-0.28],[0.66,0.08],[0.90,0.08],[0.90,0.90],[-0.90,0.90],[-0.90,0.08],[-0.66,0.08],[-0.66,-0.28],[-0.42,-0.28],[-0.42,-0.62],[-0.15,-0.62]],
  melanTwin:[[0.00,-0.46],[0.07,-0.52],[0.15,-0.56],[0.24,-0.58],[0.33,-0.60],[0.42,-0.60],[0.51,-0.59],[0.60,-0.56],[0.68,-0.52],[0.75,-0.47],[0.82,-0.41],[0.87,-0.34],[0.92,-0.26],[0.95,-0.18],[0.97,-0.09],[0.98,0.00],[0.97,0.09],[0.95,0.18],[0.92,0.26],[0.87,0.34],[0.82,0.41],[0.75,0.47],[0.68,0.52],[0.60,0.56],[0.51,0.59],[0.42,0.60],[0.33,0.60],[0.24,0.58],[0.15,0.56],[0.07,0.52],[0.00,0.46],[0.00,0.46],[-0.07,0.52],[-0.15,0.56],[-0.24,0.58],[-0.33,0.60],[-0.42,0.60],[-0.51,0.59],[-0.60,0.56],[-0.68,0.52],[-0.75,0.47],[-0.82,0.41],[-0.87,0.34],[-0.92,0.26],[-0.95,0.18],[-0.97,0.09],[-0.98,0.00],[-0.97,-0.09],[-0.95,-0.18],[-0.92,-0.26],[-0.87,-0.34],[-0.82,-0.41],[-0.75,-0.47],[-0.68,-0.52],[-0.60,-0.56],[-0.51,-0.59],[-0.42,-0.60],[-0.33,-0.60],[-0.24,-0.58],[-0.15,-0.56],[-0.07,-0.52],[-0.00,-0.46]],
  mebiusLoop:[[0.96,0.00],[0.95,0.07],[0.94,0.13],[0.91,0.19],[0.88,0.24],[0.83,0.27],[0.78,0.29],[0.71,0.30],[0.64,0.30],[0.56,0.28],[0.48,0.26],[0.39,0.24],[0.30,0.22],[0.20,0.20],[0.10,0.19],[0.00,0.18],[-0.10,0.19],[-0.20,0.20],[-0.30,0.22],[-0.39,0.24],[-0.48,0.26],[-0.56,0.28],[-0.64,0.30],[-0.71,0.30],[-0.78,0.29],[-0.83,0.27],[-0.88,0.24],[-0.91,0.19],[-0.94,0.13],[-0.95,0.07],[-0.96,0.00],[-0.95,-0.07],[-0.94,-0.13],[-0.91,-0.19],[-0.88,-0.24],[-0.83,-0.27],[-0.78,-0.29],[-0.71,-0.30],[-0.64,-0.30],[-0.56,-0.28],[-0.48,-0.26],[-0.39,-0.24],[-0.30,-0.22],[-0.20,-0.20],[-0.10,-0.19],[-0.00,-0.18],[0.10,-0.19],[0.20,-0.20],[0.30,-0.22],[0.39,-0.24],[0.48,-0.26],[0.56,-0.28],[0.64,-0.30],[0.71,-0.30],[0.78,-0.29],[0.83,-0.27],[0.88,-0.24],[0.91,-0.19],[0.94,-0.13],[0.95,-0.07]],
  // v26r：那由多・阿頼耶・涅槃寂静（形は Claude の仮決め）
  nayutaStar:[[0.00,-0.98],[0.23,-0.55],[0.69,-0.69],[0.55,-0.23],[0.98,0.00],[0.55,0.23],[0.69,0.69],[0.23,0.55],[0.00,0.98],[-0.23,0.55],[-0.69,0.69],[-0.55,0.23],[-0.98,0.00],[-0.55,-0.23],[-0.69,-0.69],[-0.23,-0.55]],
  arayaLotus:[[0.00,-0.98],[0.08,-0.96],[0.16,-0.90],[0.22,-0.81],[0.25,-0.70],[0.28,-0.60],[0.30,-0.52],[0.38,-0.54],[0.48,-0.57],[0.59,-0.59],[0.70,-0.59],[0.79,-0.55],[0.85,-0.49],[0.87,-0.41],[0.86,-0.31],[0.81,-0.22],[0.73,-0.13],[0.65,-0.06],[0.60,0.00],[0.65,0.06],[0.73,0.13],[0.81,0.22],[0.86,0.31],[0.87,0.41],[0.85,0.49],[0.79,0.55],[0.70,0.59],[0.59,0.59],[0.48,0.57],[0.38,0.54],[0.30,0.52],[0.28,0.60],[0.25,0.70],[0.22,0.81],[0.16,0.90],[0.08,0.96],[0.00,0.98],[-0.08,0.96],[-0.16,0.90],[-0.22,0.81],[-0.25,0.70],[-0.28,0.60],[-0.30,0.52],[-0.38,0.54],[-0.48,0.57],[-0.59,0.59],[-0.70,0.59],[-0.79,0.55],[-0.85,0.49],[-0.87,0.41],[-0.86,0.31],[-0.81,0.22],[-0.73,0.13],[-0.65,0.06],[-0.60,0.00],[-0.65,-0.06],[-0.73,-0.13],[-0.81,-0.22],[-0.86,-0.31],[-0.87,-0.41],[-0.85,-0.49],[-0.79,-0.55],[-0.70,-0.59],[-0.59,-0.59],[-0.48,-0.57],[-0.38,-0.54],[-0.30,-0.52],[-0.28,-0.60],[-0.25,-0.70],[-0.22,-0.81],[-0.16,-0.90],[-0.08,-0.96]],
  nehanDrop:[[0.00,-0.96],[0.01,-0.95],[0.03,-0.93],[0.07,-0.89],[0.12,-0.83],[0.18,-0.76],[0.25,-0.68],[0.32,-0.58],[0.40,-0.48],[0.47,-0.37],[0.54,-0.25],[0.60,-0.13],[0.65,-0.00],[0.69,0.13],[0.71,0.25],[0.71,0.37],[0.69,0.48],[0.65,0.58],[0.60,0.68],[0.53,0.76],[0.44,0.83],[0.35,0.89],[0.24,0.93],[0.12,0.95],[0.00,0.96],[-0.12,0.95],[-0.24,0.93],[-0.35,0.89],[-0.44,0.83],[-0.53,0.76],[-0.60,0.68],[-0.65,0.58],[-0.69,0.48],[-0.71,0.37],[-0.71,0.25],[-0.69,0.13],[-0.65,0.00],[-0.60,-0.13],[-0.54,-0.25],[-0.47,-0.37],[-0.40,-0.48],[-0.32,-0.58],[-0.25,-0.68],[-0.18,-0.76],[-0.12,-0.83],[-0.07,-0.89],[-0.03,-0.93],[-0.01,-0.95]],
  // v33：キリンジ・パンドラ・エクスカリバー・ルシファー・カノン・弁財天・ガブリエル・ノストラダムス（形は Claude の仮決め）
  kirinjiHorn:[[0.00,-0.98],[0.07,-0.75],[0.14,-0.52],[0.15,-0.51],[0.35,-0.43],[0.52,-0.30],[0.65,-0.13],[0.73,0.08],[0.74,0.29],[0.68,0.50],[0.57,0.69],[0.41,0.84],[0.21,0.93],[0.00,0.96],[-0.21,0.93],[-0.41,0.84],[-0.57,0.69],[-0.68,0.50],[-0.74,0.29],[-0.73,0.08],[-0.65,-0.13],[-0.52,-0.30],[-0.35,-0.43],[-0.15,-0.51],[-0.14,-0.52],[-0.07,-0.75]],
  pandoraBox:[[-0.86,-0.62],[-0.12,-0.86],[-0.10,-0.98],[0.10,-0.98],[0.12,-0.86],[0.86,-0.62],[0.86,-0.42],[0.78,-0.40],[0.78,0.92],[-0.78,0.92],[-0.78,-0.40],[-0.86,-0.42]],
  excaliburSword:[[0.00,-0.98],[0.13,-0.80],[0.13,0.28],[0.60,0.28],[0.60,0.42],[0.10,0.42],[0.10,0.72],[0.00,0.70],[0.12,0.74],[0.17,0.84],[0.12,0.94],[0.00,0.98],[-0.12,0.94],[-0.17,0.84],[-0.12,0.74],[0.00,0.70],[-0.10,0.72],[-0.10,0.42],[-0.60,0.42],[-0.60,0.28],[-0.13,0.28],[-0.13,-0.80]],
  luciferWing:[[0.00,-0.35],[0.20,-0.60],[0.55,-0.92],[0.98,-0.98],[0.80,-0.62],[0.98,-0.50],[0.72,-0.20],[0.90,-0.02],[0.60,0.15],[0.72,0.38],[0.40,0.42],[0.38,0.70],[0.14,0.55],[0.00,0.98],[-0.14,0.55],[-0.38,0.70],[-0.40,0.42],[-0.72,0.38],[-0.60,0.15],[-0.90,-0.02],[-0.72,-0.20],[-0.98,-0.50],[-0.80,-0.62],[-0.98,-0.98],[-0.55,-0.92],[-0.20,-0.60]],
  kanonBell:[[0.00,-0.98],[0.10,-0.95],[0.12,-0.80],[0.17,-0.80],[0.28,-0.75],[0.37,-0.68],[0.44,-0.59],[0.49,-0.49],[0.50,-0.38],[0.56,0.20],[0.68,0.50],[0.92,0.66],[0.92,0.76],[0.20,0.76],[0.20,0.84],[0.17,0.91],[0.10,0.96],[0.00,0.98],[-0.10,0.96],[-0.17,0.91],[-0.20,0.84],[-0.20,0.76],[-0.92,0.76],[-0.92,0.66],[-0.68,0.50],[-0.56,0.20],[-0.50,-0.38],[-0.49,-0.49],[-0.44,-0.59],[-0.37,-0.68],[-0.28,-0.75],[-0.17,-0.80],[-0.12,-0.80],[-0.10,-0.95]],
  benzaitenLotus:[[0.00,-0.98],[0.12,-0.96],[0.12,-0.86],[0.07,-0.82],[0.07,-0.30],[0.07,-0.34],[0.26,-0.28],[0.43,-0.18],[0.56,-0.03],[0.64,0.16],[0.66,0.36],[0.62,0.55],[0.52,0.73],[0.38,0.86],[0.20,0.95],[0.00,0.98],[-0.20,0.95],[-0.38,0.86],[-0.52,0.73],[-0.62,0.55],[-0.66,0.36],[-0.64,0.16],[-0.56,-0.03],[-0.43,-0.18],[-0.26,-0.28],[-0.07,-0.34],[-0.07,-0.30],[-0.07,-0.82],[-0.12,-0.86],[-0.12,-0.96]],
  gabrielLily:[[0.00,-0.98],[0.14,-0.70],[0.20,-0.38],[0.48,-0.72],[0.88,-0.82],[0.66,-0.45],[0.50,-0.05],[0.94,-0.04],[0.60,0.24],[0.26,0.32],[0.10,0.42],[0.10,0.98],[-0.10,0.98],[-0.10,0.42],[-0.26,0.32],[-0.60,0.24],[-0.94,-0.04],[-0.50,-0.05],[-0.66,-0.45],[-0.88,-0.82],[-0.48,-0.72],[-0.20,-0.38],[-0.14,-0.70]],
  nostraStar:[[0.00,-0.98],[0.26,-0.45],[0.85,-0.49],[0.52,0.00],[0.85,0.49],[0.26,0.45],[0.00,0.98],[-0.26,0.45],[-0.85,0.49],[-0.52,0.00],[-0.85,-0.49],[-0.26,-0.45]],
  himikoMirror:[[0.00,-0.98],[0.38,-0.90],[0.68,-0.68],[0.86,-0.36],[0.90,0.00],[0.80,0.34],[0.56,0.58],[0.22,0.70],[0.22,0.98],[-0.22,0.98],[-0.22,0.70],[-0.56,0.58],[-0.80,0.34],[-0.90,0.00],[-0.86,-0.36],[-0.68,-0.68],[-0.38,-0.90]],
  renaissanceDome:[[0.00,-0.98],[0.10,-0.84],[0.40,-0.72],[0.62,-0.46],[0.72,-0.14],[0.92,-0.14],[0.92,0.98],[-0.92,0.98],[-0.92,-0.14],[-0.72,-0.14],[-0.62,-0.46],[-0.40,-0.72],[-0.10,-0.84]],
  // v35：アネモネ・ラグナロク・ティルナノーグ・コキュートス・エルドラド・スケルツァンド
  anemoneFlower:[[0.00,-0.98],[0.17,-0.94],[0.29,-0.81],[0.31,-0.54],[0.55,-0.66],[0.73,-0.61],[0.85,-0.49],[0.89,-0.32],[0.84,-0.15],[0.62,0.00],[0.84,0.15],[0.89,0.32],[0.85,0.49],[0.73,0.61],[0.55,0.66],[0.31,0.54],[0.29,0.81],[0.17,0.94],[0.00,0.98],[-0.17,0.94],[-0.29,0.81],[-0.31,0.54],[-0.55,0.66],[-0.73,0.61],[-0.85,0.49],[-0.89,0.32],[-0.84,0.15],[-0.62,0.00],[-0.84,-0.15],[-0.89,-0.32],[-0.85,-0.49],[-0.73,-0.61],[-0.55,-0.66],[-0.31,-0.54],[-0.29,-0.81],[-0.17,-0.94]],
  ragnarokFlame:[[0.00,-0.98],[0.18,-0.60],[0.42,-0.82],[0.40,-0.42],[0.72,-0.62],[0.62,-0.18],[0.90,-0.10],[0.72,0.30],[0.78,0.62],[0.42,0.90],[0.00,0.98],[-0.42,0.90],[-0.78,0.62],[-0.72,0.30],[-0.90,-0.10],[-0.62,-0.18],[-0.72,-0.62],[-0.40,-0.42],[-0.42,-0.82],[-0.18,-0.60]],
  tirnanogShell:[[0.00,-0.55],[0.12,-0.57],[0.24,-0.55],[0.36,-0.50],[0.47,-0.43],[0.57,-0.33],[0.64,-0.21],[0.68,-0.07],[0.70,0.07],[0.68,0.22],[0.63,0.36],[0.55,0.50],[0.44,0.61],[0.31,0.70],[0.16,0.77],[0.00,0.80],[-0.17,0.79],[-0.33,0.75],[-0.49,0.68],[-0.63,0.57],[-0.75,0.43],[-0.83,0.27],[-0.88,0.09],[-0.89,-0.09],[-0.87,-0.28],[-0.80,-0.46],[-0.69,-0.62],[-0.56,-0.76],[-0.39,-0.87],[-0.20,-0.95]],
  cocytusCrystal:[[0.00,-0.98],[0.21,-0.36],[0.85,-0.49],[0.42,0.00],[0.85,0.49],[0.21,0.36],[0.00,0.98],[-0.21,0.36],[-0.85,0.49],[-0.42,0.00],[-0.85,-0.49],[-0.21,-0.36]],
  eldoradoSun:[[0.00,-0.98],[0.18,-0.68],[0.49,-0.85],[0.49,-0.49],[0.85,-0.49],[0.68,-0.18],[0.98,0.00],[0.68,0.18],[0.85,0.49],[0.49,0.49],[0.49,0.85],[0.18,0.68],[0.00,0.98],[-0.18,0.68],[-0.49,0.85],[-0.49,0.49],[-0.85,0.49],[-0.68,0.18],[-0.98,0.00],[-0.68,-0.18],[-0.85,-0.49],[-0.49,-0.49],[-0.49,-0.85],[-0.18,-0.68]],
  scherzandoNote:[[0.10,-0.98],[0.26,-0.98],[0.32,-0.80],[0.62,-0.62],[0.74,-0.36],[0.60,-0.40],[0.42,-0.54],[0.26,-0.56],[0.26,0.56],[0.14,0.82],[-0.14,0.96],[-0.46,0.94],[-0.64,0.78],[-0.62,0.56],[-0.42,0.42],[-0.12,0.36],[0.10,0.42]],
  // v35b：ソロモン・水戸光圀・ナイトメア・シャーロック・ホームズ・オニャンコポン
  solomonSeal:[[0.00,-0.98],[0.31,-0.54],[0.85,-0.49],[0.62,0.00],[0.85,0.49],[0.31,0.54],[0.00,0.98],[-0.31,0.54],[-0.85,0.49],[-0.62,0.00],[-0.85,-0.49],[-0.31,-0.54]],
  mitoCrest:[[0.00,-0.98],[0.17,-0.95],[0.32,-0.88],[0.44,-0.77],[0.52,-0.62],[0.55,-0.46],[0.48,-0.28],[0.67,-0.25],[0.80,-0.14],[0.89,0.00],[0.92,0.16],[0.91,0.33],[0.85,0.49],[0.74,0.62],[0.60,0.72],[0.44,0.77],[0.28,0.77],[0.12,0.71],[0.00,0.55],[-0.12,0.71],[-0.28,0.77],[-0.44,0.77],[-0.60,0.72],[-0.74,0.62],[-0.85,0.49],[-0.91,0.33],[-0.92,0.16],[-0.89,0.00],[-0.80,-0.14],[-0.67,-0.25],[-0.48,-0.28],[-0.55,-0.46],[-0.52,-0.62],[-0.44,-0.77],[-0.32,-0.88],[-0.17,-0.95]],
  nightmareMoon:[[-0.85,-0.49],[-0.68,-0.70],[-0.47,-0.86],[-0.21,-0.96],[0.05,-0.98],[0.32,-0.93],[0.56,-0.81],[0.76,-0.62],[0.90,-0.39],[0.97,-0.13],[0.97,0.13],[0.90,0.39],[0.76,0.62],[0.56,0.81],[0.32,0.93],[0.05,0.98],[-0.21,0.96],[-0.47,0.86],[-0.68,0.70],[-0.85,0.49],[-0.04,0.51],[0.13,0.61],[0.32,0.66],[0.52,0.65],[0.70,0.58],[0.86,0.45],[0.97,0.29],[1.03,0.10],[1.03,-0.10],[0.97,-0.29],[0.86,-0.45],[0.70,-0.58],[0.52,-0.65],[0.32,-0.66],[0.13,-0.61],[-0.04,-0.51]],
  holmesLens:[[0.30,0.36],[0.21,0.42],[0.08,0.48],[-0.05,0.51],[-0.19,0.52],[-0.32,0.50],[-0.45,0.45],[-0.57,0.38],[-0.68,0.29],[-0.76,0.18],[-0.82,0.06],[-0.86,-0.07],[-0.87,-0.21],[-0.85,-0.35],[-0.81,-0.48],[-0.75,-0.60],[-0.66,-0.71],[-0.55,-0.80],[-0.43,-0.86],[-0.30,-0.90],[-0.16,-0.92],[-0.02,-0.91],[0.11,-0.87],[0.23,-0.81],[0.34,-0.73],[0.43,-0.62],[0.50,-0.50],[0.55,-0.37],[0.57,-0.24],[0.56,-0.10],[0.53,0.03],[0.20,0.46],[0.86,0.98],[0.98,0.86]],
  onyankoponSun:[[0.00,-0.98],[0.25,-0.61],[0.69,-0.69],[0.61,-0.25],[0.98,0.00],[0.61,0.25],[0.69,0.69],[0.25,0.61],[0.00,0.98],[-0.25,0.61],[-0.69,0.69],[-0.61,0.25],[-0.98,0.00],[-0.61,-0.25],[-0.69,-0.69],[-0.25,-0.61]],
  // v37：チップ交換キャラ（ディアボロス・ピリカ・タルタロス・クリムト・ルナ・カムイ・スカーレット）
  diablosHorn:[[-0.98,-0.98],[-0.55,-0.45],[-0.25,-0.62],[0.00,-0.66],[0.25,-0.62],[0.55,-0.45],[0.98,-0.98],[0.82,-0.25],[0.83,-0.14],[0.86,0.08],[0.83,0.30],[0.74,0.51],[0.61,0.69],[0.43,0.82],[0.22,0.91],[0.00,0.94],[-0.22,0.91],[-0.43,0.82],[-0.61,0.69],[-0.74,0.51],[-0.83,0.30],[-0.86,0.08],[-0.83,-0.14],[-0.82,-0.25]],
  pirikaFeather:[[0.00,-0.98],[0.32,-0.70],[0.50,-0.35],[0.38,-0.30],[0.58,-0.05],[0.56,0.28],[0.42,0.24],[0.40,0.55],[0.12,0.78],[0.06,0.98],[-0.06,0.98],[-0.12,0.78],[-0.40,0.55],[-0.42,0.24],[-0.56,0.28],[-0.58,-0.05],[-0.38,-0.30],[-0.50,-0.35],[-0.32,-0.70]],
  tartarusGate:[[0.90,-0.10],[0.87,-0.33],[0.78,-0.54],[0.64,-0.72],[0.45,-0.86],[0.23,-0.95],[0.00,-0.98],[-0.23,-0.95],[-0.45,-0.86],[-0.64,-0.72],[-0.78,-0.54],[-0.87,-0.33],[-0.90,-0.10],[-0.90,0.98],[-0.45,0.98],[-0.45,0.15],[-0.39,-0.22],[0.00,-0.32],[0.39,-0.22],[0.45,0.15],[0.45,0.98],[0.90,0.98]],
  klimtMosaic:[[0.00,-0.98],[0.12,-0.93],[0.22,-0.81],[0.36,-0.87],[0.49,-0.85],[0.57,-0.74],[0.59,-0.59],[0.74,-0.57],[0.85,-0.49],[0.87,-0.36],[0.81,-0.22],[0.93,-0.12],[0.98,-0.00],[0.93,0.12],[0.81,0.22],[0.87,0.36],[0.85,0.49],[0.74,0.57],[0.59,0.59],[0.57,0.74],[0.49,0.85],[0.36,0.87],[0.22,0.81],[0.12,0.93],[0.00,0.98],[-0.12,0.93],[-0.22,0.81],[-0.36,0.87],[-0.49,0.85],[-0.57,0.74],[-0.59,0.59],[-0.74,0.57],[-0.85,0.49],[-0.87,0.36],[-0.81,0.22],[-0.93,0.12],[-0.98,0.00],[-0.93,-0.12],[-0.81,-0.22],[-0.87,-0.36],[-0.85,-0.49],[-0.74,-0.57],[-0.59,-0.59],[-0.57,-0.74],[-0.49,-0.85],[-0.36,-0.87],[-0.22,-0.81],[-0.12,-0.93]],
  lunaCrescent:[[0.49,0.85],[0.30,0.93],[0.10,0.97],[-0.10,0.97],[-0.30,0.93],[-0.49,0.85],[-0.66,0.73],[-0.79,0.58],[-0.90,0.40],[-0.96,0.20],[-0.98,0.00],[-0.96,-0.20],[-0.90,-0.40],[-0.79,-0.58],[-0.66,-0.73],[-0.49,-0.85],[-0.30,-0.93],[-0.10,-0.97],[0.10,-0.97],[0.30,-0.93],[0.49,-0.85],[0.27,-0.79],[0.13,-0.70],[0.01,-0.56],[-0.08,-0.39],[-0.14,-0.20],[-0.16,0.00],[-0.14,0.20],[-0.08,0.39],[0.01,0.56],[0.13,0.70],[0.27,0.79]],
  kamuiBlade:[[0.00,-0.98],[0.30,-0.35],[0.18,0.10],[0.42,0.22],[0.12,0.30],[0.10,0.72],[0.24,0.86],[0.00,0.98],[-0.24,0.86],[-0.10,0.72],[-0.12,0.30],[-0.42,0.22],[-0.18,0.10],[-0.30,-0.35]],
  scarletRose:[[0.00,-0.98],[0.10,-0.97],[0.20,-0.92],[0.28,-0.86],[0.35,-0.78],[0.39,-0.68],[0.42,-0.58],[0.53,-0.59],[0.63,-0.57],[0.73,-0.53],[0.82,-0.47],[0.89,-0.39],[0.93,-0.30],[0.95,-0.20],[0.94,-0.10],[0.90,-0.00],[0.85,0.09],[0.77,0.16],[0.68,0.22],[0.72,0.32],[0.74,0.42],[0.73,0.53],[0.70,0.63],[0.65,0.72],[0.58,0.79],[0.49,0.84],[0.38,0.86],[0.28,0.86],[0.18,0.83],[0.08,0.78],[0.00,0.72],[-0.08,0.78],[-0.18,0.83],[-0.28,0.86],[-0.38,0.86],[-0.49,0.84],[-0.58,0.79],[-0.65,0.72],[-0.70,0.63],[-0.73,0.53],[-0.74,0.43],[-0.72,0.32],[-0.68,0.22],[-0.77,0.16],[-0.85,0.09],[-0.90,0.00],[-0.94,-0.10],[-0.95,-0.20],[-0.93,-0.30],[-0.89,-0.39],[-0.82,-0.47],[-0.73,-0.53],[-0.63,-0.57],[-0.53,-0.59],[-0.42,-0.58],[-0.39,-0.68],[-0.35,-0.78],[-0.28,-0.86],[-0.20,-0.92],[-0.10,-0.97]],
  // v38：ガチャキャラ（サトリ・ギルティ・ゲキリン・モーセ・えびす・カーミラ）
  satoriEye:[[0.98,0.00],[0.95,0.14],[0.85,0.27],[0.69,0.39],[0.49,0.48],[0.25,0.53],[0.00,0.55],[-0.25,0.53],[-0.49,0.48],[-0.69,0.39],[-0.85,0.27],[-0.95,0.14],[-0.98,0.00],[-0.98,-0.00],[-0.95,-0.14],[-0.85,-0.27],[-0.69,-0.39],[-0.64,-0.85],[-0.60,-0.44],[-0.49,-0.48],[-0.25,-0.53],[0.00,-0.55],[0.00,-0.98],[0.13,-0.55],[0.25,-0.53],[0.49,-0.48],[0.69,-0.39],[0.64,-0.85],[0.78,-0.33],[0.85,-0.27],[0.95,-0.14],[0.98,-0.00]],
  giltyCross:[[-0.22,-0.98],[0.22,-0.98],[0.22,-0.50],[0.78,-0.50],[0.78,-0.12],[0.22,-0.12],[0.22,0.55],[0.00,0.98],[-0.22,0.55],[-0.22,-0.12],[-0.78,-0.12],[-0.78,-0.50],[-0.22,-0.50]],
  gekirinScale:[[0.00,0.98],[0.80,-0.05],[0.79,-0.17],[0.76,-0.28],[0.71,-0.39],[0.65,-0.49],[0.57,-0.58],[0.72,-0.98],[0.47,-0.66],[0.36,-0.72],[0.25,-0.76],[0.13,-0.79],[0.00,-0.80],[-0.13,-0.79],[-0.25,-0.76],[-0.36,-0.72],[-0.47,-0.66],[-0.57,-0.58],[-0.72,-0.98],[-0.65,-0.49],[-0.71,-0.39],[-0.76,-0.28],[-0.79,-0.17],[-0.80,-0.05]],
  moseWave:[[-0.98,0.90],[-0.98,-0.20],[-0.80,-0.60],[-0.50,-0.90],[-0.30,-0.98],[-0.22,-0.70],[-0.06,0.30],[0.06,0.30],[0.22,-0.70],[0.30,-0.98],[0.50,-0.90],[0.80,-0.60],[0.98,-0.20],[0.98,0.90]],
  ebisuTai:[[0.49,0.26],[0.40,0.38],[0.29,0.48],[0.15,0.56],[-0.01,0.60],[-0.18,0.62],[-0.34,0.61],[-0.50,0.56],[-0.64,0.49],[-0.76,0.39],[-0.85,0.27],[-0.90,0.14],[-0.92,-0.00],[-0.90,-0.14],[-0.85,-0.27],[-0.76,-0.39],[-0.64,-0.49],[-0.50,-0.56],[-0.34,-0.61],[-0.18,-0.62],[-0.01,-0.60],[0.15,-0.56],[0.29,-0.48],[0.40,-0.38],[0.49,-0.26],[0.98,-0.78],[0.80,0.00],[0.98,0.78]],
  bigCrunchCore:[[0.00,-0.98],[0.10,-0.79],[0.18,-0.59],[0.21,-0.41],[0.30,-0.40],[0.49,-0.44],[0.85,-0.49],[0.74,-0.31],[0.60,-0.14],[0.46,-0.02],[0.50,0.06],[0.63,0.20],[0.85,0.49],[0.64,0.48],[0.42,0.45],[0.25,0.39],[0.19,0.46],[0.14,0.65],[0.00,0.98],[-0.10,0.79],[-0.18,0.59],[-0.21,0.41],[-0.30,0.40],[-0.49,0.44],[-0.85,0.49],[-0.74,0.31],[-0.60,0.14],[-0.46,0.02],[-0.50,-0.06],[-0.63,-0.20],[-0.85,-0.49],[-0.64,-0.48],[-0.42,-0.45],[-0.25,-0.39],[-0.19,-0.46],[-0.14,-0.65]], // v45：ビッグクランチ（形は Claude の仮決め：収縮する6本腕の渦）
  // v45：ロビンフッド・神農・ジャックザリッパー・ツクモ（形は Claude の仮決め）
  robinArrow:[[0.00,-0.98],[0.42,-0.45],[0.14,-0.45],[0.14,0.45],[0.42,0.78],[0.42,0.98],[0.00,0.72],[-0.42,0.98],[-0.42,0.78],[-0.14,0.45],[-0.14,-0.45],[-0.42,-0.45]],
  shinnoLeaf:[[0.00,-0.98],[0.16,-0.84],[0.31,-0.71],[0.44,-0.57],[0.54,-0.44],[0.60,-0.30],[0.62,-0.17],[0.60,-0.03],[0.54,0.10],[0.44,0.24],[0.31,0.37],[0.16,0.51],[0.08,0.64],[0.08,0.98],[-0.08,0.98],[-0.08,0.64],[-0.16,0.51],[-0.31,0.37],[-0.44,0.24],[-0.54,0.10],[-0.60,-0.03],[-0.62,-0.17],[-0.60,-0.30],[-0.54,-0.44],[-0.44,-0.57],[-0.31,-0.71],[-0.16,-0.84]],
  jackKnife:[[0.00,-0.98],[0.20,-0.72],[0.20,0.20],[0.55,0.20],[0.55,0.34],[0.13,0.34],[0.13,0.78],[0.22,0.98],[-0.22,0.98],[-0.13,0.78],[-0.13,0.34],[-0.55,0.34],[-0.55,0.20],[-0.20,0.20],[-0.20,-0.72]],
  tsukumoUmbrella:[[-0.95,-0.05],[-0.88,-0.34],[-0.67,-0.58],[-0.36,-0.74],[-0.00,-0.80],[0.36,-0.74],[0.67,-0.58],[0.88,-0.34],[0.95,-0.05],[0.72,0.08],[0.48,-0.05],[0.24,0.08],[0.07,0.00],[0.07,0.75],[0.18,0.90],[0.30,0.82],[0.36,0.90],[0.20,0.99],[0.00,0.95],[-0.07,0.82],[-0.07,0.00],[-0.24,0.08],[-0.48,-0.05],[-0.72,0.08]],
  caesarHelm:[[0.00,-0.98],[0.22,-0.95],[0.46,-0.84],[0.64,-0.66],[0.72,-0.44],[0.56,-0.40],[0.62,-0.18],[0.64,0.08],[0.60,0.40],[0.50,0.72],[0.34,0.94],[0.26,0.60],[0.24,0.22],[0.10,0.14],[0.08,0.50],[0.00,0.62],[-0.08,0.50],[-0.10,0.14],[-0.24,0.22],[-0.26,0.60],[-0.34,0.94],[-0.50,0.72],[-0.60,0.40],[-0.64,0.08],[-0.62,-0.18],[-0.56,-0.40],[-0.72,-0.44],[-0.64,-0.66],[-0.46,-0.84],[-0.22,-0.95]], // v59：カエサル（羽根飾りの兜。形は Claude の仮決め）
  // v64：ディヴィジョン・ダウト・エリミネイター・イグノー・アンフェア・イゾルデ（形は Claude の仮決め）
  divisionPrism:[[0.00,-0.98],[0.62,-0.50],[0.40,0.10],[0.86,0.72],[0.62,0.94],[0.00,0.42],[-0.62,0.94],[-0.86,0.72],[-0.40,0.10],[-0.62,-0.50]],
  doubtMask:[[0.00,-0.62],[0.36,-0.66],[0.72,-0.98],[0.84,-0.40],[0.80,0.10],[0.58,0.46],[0.30,0.62],[0.36,0.98],[0.10,0.78],[0.00,0.98],[-0.10,0.78],[-0.36,0.98],[-0.30,0.62],[-0.58,0.46],[-0.80,0.10],[-0.84,-0.40],[-0.72,-0.98],[-0.36,-0.66]],
  eliminatorJaw:[[0.95,-0.42],[0.72,-0.72],[0.36,-0.92],[-0.05,-0.98],[-0.48,-0.85],[-0.80,-0.54],[-0.96,-0.10],[-0.92,0.36],[-0.66,0.74],[-0.24,0.96],[0.22,0.96],[0.62,0.78],[0.90,0.48],[0.74,0.52],[0.66,0.22],[0.48,0.52],[0.34,0.20],[0.16,0.46],[-0.02,0.12],[-0.22,0.04],[-0.02,-0.06],[0.18,-0.34],[0.36,-0.08],[0.52,-0.38],[0.70,-0.10],[0.78,-0.40]],
  ignoreWrap:[[0.00,-0.98],[0.42,-0.84],[0.62,-0.46],[0.48,-0.30],[0.66,-0.06],[0.50,0.10],[0.92,0.36],[0.70,0.52],[0.84,0.90],[0.40,0.72],[0.22,0.96],[0.00,0.78],[-0.22,0.96],[-0.40,0.72],[-0.84,0.90],[-0.70,0.52],[-0.92,0.36],[-0.50,0.10],[-0.66,-0.06],[-0.48,-0.30],[-0.62,-0.46],[-0.42,-0.84]],
  unfairScale:[[0.00,-0.98],[0.12,-0.70],[0.90,-0.62],[0.98,0.08],[0.72,0.30],[0.46,0.08],[0.60,-0.38],[0.12,-0.36],[0.12,0.66],[0.46,0.80],[0.46,0.96],[0.00,0.96],[-0.46,0.96],[-0.46,0.80],[-0.12,0.66],[-0.12,-0.36],[-0.60,-0.38],[-0.46,0.08],[-0.72,0.30],[-0.98,0.08],[-0.90,-0.62],[-0.12,-0.70]],
  isoldeLily:[[0.00,-0.98],[0.20,-0.56],[0.60,-0.78],[0.56,-0.30],[0.96,-0.10],[0.56,0.12],[0.66,0.58],[0.24,0.44],[0.12,0.98],[0.00,0.80],[-0.12,0.98],[-0.24,0.44],[-0.66,0.58],[-0.56,0.12],[-0.96,-0.10],[-0.56,-0.30],[-0.60,-0.78],[-0.20,-0.56]],
  // 閻魔大王（冠の形は Claude の仮決め）
  enmaCrown:[[0.00,-0.98],[0.20,-0.62],[0.62,-0.86],[0.60,-0.44],[0.98,-0.50],[0.84,-0.02],[0.96,0.30],[0.68,0.30],[0.60,0.92],[-0.60,0.92],[-0.68,0.30],[-0.96,0.30],[-0.84,-0.02],[-0.98,-0.50],[-0.60,-0.44],[-0.62,-0.86],[-0.20,-0.62]],
  // テキーラ・ヴァニタス・ワタツミ・イロハ・妲己（形は Claude の仮決め）
  tekiraLotus:[[-0.62,0.52],[-0.51,0.36],[-0.78,0.08],[-0.43,0.06],[-0.45,0.10],[-0.45,-0.08],[-0.58,-0.59],[-0.25,-0.30],[-0.18,-0.10],[-0.14,-0.40],[0.00,-0.94],[0.14,-0.40],[0.18,-0.10],[0.25,-0.30],[0.58,-0.59],[0.45,-0.08],[0.45,0.10],[0.43,0.06],[0.78,0.08],[0.51,0.36],[0.62,0.52],[0.40,0.86],[0.00,0.98],[-0.40,0.86]],
  vanitasGear:[[-0.15,-0.73],[-0.13,-0.97],[0.13,-0.97],[0.15,-0.73],[0.31,-0.67],[0.47,-0.86],[0.67,-0.71],[0.55,-0.50],[0.64,-0.36],[0.88,-0.42],[0.96,-0.18],[0.74,-0.08],[0.74,0.08],[0.96,0.18],[0.88,0.42],[0.64,0.36],[0.55,0.50],[0.67,0.71],[0.47,0.86],[0.31,0.67],[0.15,0.73],[0.13,0.97],[-0.13,0.97],[-0.15,0.73],[-0.31,0.67],[-0.47,0.86],[-0.67,0.71],[-0.55,0.50],[-0.64,0.36],[-0.88,0.42],[-0.96,0.18],[-0.74,0.08],[-0.74,-0.08],[-0.96,-0.18],[-0.88,-0.42],[-0.64,-0.36],[-0.55,-0.50],[-0.67,-0.71],[-0.47,-0.86],[-0.31,-0.67]],
  watatsumiDrop:[[0.00,-0.98],[0.14,-0.66],[0.36,-0.32],[0.62,0.02],[0.98,-0.12],[0.80,0.20],[0.92,0.52],[0.62,0.56],[0.38,0.84],[0.00,0.96],[-0.38,0.84],[-0.62,0.56],[-0.92,0.52],[-0.80,0.20],[-0.98,-0.12],[-0.62,0.02],[-0.36,-0.32],[-0.14,-0.66]],
  irohaMaple:[[0.00,-0.98],[0.16,-0.56],[0.36,-0.66],[0.32,-0.28],[0.72,-0.60],[0.72,-0.38],[0.98,-0.30],[0.70,0.02],[0.80,0.16],[0.36,0.34],[0.42,0.52],[0.08,0.46],[0.07,0.98],[-0.07,0.98],[-0.08,0.46],[-0.42,0.52],[-0.36,0.34],[-0.80,0.16],[-0.70,0.02],[-0.98,-0.30],[-0.72,-0.38],[-0.72,-0.60],[-0.32,-0.28],[-0.36,-0.66],[-0.16,-0.56]],
  dakkiFox:[[0.00,-0.42],[0.30,-0.50],[0.72,-0.98],[0.88,-0.36],[0.84,0.10],[0.98,0.36],[0.60,0.50],[0.26,0.86],[0.00,0.98],[-0.26,0.86],[-0.60,0.50],[-0.98,0.36],[-0.84,0.10],[-0.88,-0.36],[-0.72,-0.98],[-0.30,-0.50]],
  // ジキル＆ハイド・アミダ・ポラリス・サーティーン（形は Claude の仮決め）
  jikiruFlask:[[0.30,-0.98],[0.30,-0.78],[0.19,-0.78],[0.19,-0.30],[0.84,0.66],[0.80,0.88],[0.60,0.98],[-0.60,0.98],[-0.80,0.88],[-0.84,0.66],[-0.19,-0.30],[-0.19,-0.78],[-0.30,-0.78],[-0.30,-0.98]],
  amidaHalo:[[0.00,-0.98],[0.12,-0.97],[0.24,-0.93],[0.34,-0.88],[0.44,-0.81],[0.52,-0.71],[0.58,-0.61],[0.62,-0.50],[0.64,-0.38],[0.63,-0.26],[0.61,-0.14],[0.56,-0.03],[0.49,0.07],[0.62,0.22],[0.95,0.20],[0.78,0.66],[0.40,0.94],[0.00,0.98],[-0.40,0.94],[-0.78,0.66],[-0.95,0.20],[-0.62,0.22],[-0.49,0.07],[-0.56,-0.03],[-0.61,-0.14],[-0.63,-0.26],[-0.64,-0.38],[-0.62,-0.50],[-0.58,-0.61],[-0.52,-0.71],[-0.44,-0.81],[-0.34,-0.88],[-0.24,-0.93],[-0.12,-0.97]],
  polaBear:[[0.00,-0.70],[0.13,-0.69],[0.26,-0.66],[0.29,-0.70],[0.33,-0.79],[0.41,-0.87],[0.50,-0.91],[0.60,-0.93],[0.70,-0.91],[0.79,-0.87],[0.87,-0.79],[0.91,-0.70],[0.93,-0.60],[0.91,-0.50],[0.87,-0.41],[0.79,-0.33],[0.73,-0.27],[0.80,-0.10],[0.84,0.07],[0.83,0.25],[0.79,0.42],[0.71,0.59],[0.60,0.73],[0.46,0.84],[0.31,0.92],[0.13,0.97],[0.00,0.98],[-0.13,0.97],[-0.31,0.92],[-0.46,0.84],[-0.60,0.73],[-0.71,0.59],[-0.79,0.42],[-0.83,0.25],[-0.84,0.07],[-0.80,-0.10],[-0.73,-0.27],[-0.79,-0.33],[-0.87,-0.41],[-0.91,-0.50],[-0.93,-0.60],[-0.91,-0.70],[-0.87,-0.79],[-0.79,-0.87],[-0.70,-0.91],[-0.60,-0.93],[-0.50,-0.91],[-0.41,-0.87],[-0.33,-0.79],[-0.29,-0.70],[-0.26,-0.66],[-0.13,-0.69]],
  sathRazor:[[0.42,-0.98],[0.42,-0.78],[0.68,-0.78],[0.68,-0.14],[0.58,0.00],[0.68,0.14],[0.68,0.78],[0.42,0.78],[0.42,0.98],[-0.42,0.98],[-0.42,0.78],[-0.68,0.78],[-0.68,0.14],[-0.58,0.00],[-0.68,-0.14],[-0.68,-0.78],[-0.42,-0.78],[-0.42,-0.98]],
  alphaCrest:[[0.31,-0.28],[0.21,-0.41],[0.12,-0.51],[-0.10,-0.26],[-0.02,-0.18],[0.11,-0.00],[-0.02,0.18],[-0.10,0.26],[-0.21,0.35],[-0.29,0.37],[-0.35,0.36],[-0.39,0.34],[-0.48,0.27],[-0.55,0.12],[-0.57,-0.00],[-0.55,-0.12],[-0.48,-0.27],[-0.39,-0.34],[-0.35,-0.36],[-0.29,-0.37],[-0.21,-0.35],[-0.10,-0.26],[0.12,-0.51],[0.01,-0.61],[-0.13,-0.67],[-0.25,-0.70],[-0.36,-0.69],[-0.48,-0.66],[-0.61,-0.60],[-0.72,-0.49],[-0.79,-0.38],[-0.85,-0.26],[-0.88,-0.10],[-0.89,0.04],[-0.86,0.18],[-0.82,0.34],[-0.75,0.45],[-0.66,0.56],[-0.52,0.64],[-0.37,0.69],[-0.24,0.70],[-0.10,0.65],[0.05,0.58],[0.16,0.47],[0.30,0.29],[0.45,0.49],[0.70,0.74],[0.76,0.77],[0.81,0.78],[0.85,0.77],[0.89,0.75],[0.93,0.72],[0.96,0.66],[0.97,0.60],[0.95,0.54],[0.65,0.22],[0.50,0.00],[0.91,-0.55],[0.93,-0.60],[0.93,-0.64],[0.92,-0.69],[0.90,-0.73],[0.85,-0.78],[0.79,-0.80],[0.73,-0.79],[0.67,-0.77]], // v39：アルファ（α の形。穴は細い切れ込みで外周とつないだ1本の輪郭）
  carmillaBat:[[0.00,-0.35],[0.12,-0.62],[0.22,-0.35],[0.45,-0.60],[0.75,-0.70],[0.98,-0.45],[0.90,-0.10],[0.98,0.25],[0.70,0.10],[0.55,0.35],[0.35,0.15],[0.18,0.55],[0.00,0.98],[-0.18,0.55],[-0.35,0.15],[-0.55,0.35],[-0.70,0.10],[-0.98,0.25],[-0.90,-0.10],[-0.98,-0.45],[-0.75,-0.70],[-0.45,-0.60],[-0.22,-0.35],[-0.12,-0.62]],
  meridianStar:[[0,-1],[0.12,-0.3],[0.42,-0.42],[0.3,-0.12],[0.62,0],[0.3,0.12],[0.42,0.42],[0.12,0.3],[0,1],[-0.12,0.3],[-0.42,0.42],[-0.3,0.12],[-0.62,0],[-0.3,-0.12],[-0.42,-0.42],[-0.12,-0.3]],
  apogeeSat:[[-0.22,-0.55],[0.22,-0.55],[0.22,-0.24],[1,-0.24],[1,0.24],[0.22,0.24],[0.22,0.55],[-0.22,0.55],[-0.22,0.24],[-1,0.24],[-1,-0.24],[-0.22,-0.24]],
riftSigil:[[-0.65,-1],[0.3,-1],[0.05,-0.35],[0.75,-0.55],[0.35,0.1],[0.65,1],[-0.3,1],[-0.05,0.35],[-0.75,0.55],[-0.35,-0.1]],
atlasPillar:[[-1,-0.85],[1,-0.85],[1,-0.5],[0.4,-0.5],[0.4,0.55],[0.8,0.55],[0.8,0.95],[-0.8,0.95],[-0.8,0.55],[-0.4,0.55],[-0.4,-0.5],[-1,-0.5]],
vesperComet:[[1,-1],[0.65,0.25],[0.2,0.85],[-0.45,1],[-1,0.45],[-0.85,-0.2],[-0.25,-0.65],[0.1,-0.95],[-0.05,-0.25],[0.35,-0.45],[0.15,0.15],[0.55,-0.1]],
raidenBlades:[[-0.8,-1],[-0.05,-0.45],[0.2,-1],[0.4,-0.25],[1,-0.8],[0.6,0.2],[0.15,0.55],[0.1,1],[-0.2,0.8],[-0.65,1],[-0.5,0.45],[-1,0.1],[-0.35,0.05]],
omegaCore:[[-1,0.9],[-1,0.5],[-0.55,0.5],[-0.9,0.05],[-0.9,-0.55],[-0.45,-1],[0.45,-1],[0.9,-0.55],[0.9,0.05],[0.55,0.5],[1,0.5],[1,0.9],[0.15,0.9],[0.15,0.4],[0.5,-0.05],[0.5,-0.4],[0.25,-0.6],[-0.25,-0.6],[-0.5,-0.4],[-0.5,-0.05],[-0.15,0.4],[-0.15,0.9]],

cirrus:[[-0.15,-0.2],[-0.65,-0.78],[0.15,-1],[0.55,-0.65],[0.2,-0.15],[0.2,-0.15],[0.78,-0.65],[1,0.15],[0.65,0.55],[0.15,0.2],[0.15,0.2],[0.65,0.78],[-0.15,1],[-0.55,0.65],[-0.2,0.15],[-0.2,0.15],[-0.78,0.65],[-1,-0.15],[-0.65,-0.55],[-0.15,-0.2]],
dartwing:[[0,-1],[1,0.45],[0.38,0.28],[0.2,0.92],[0,0.45],[-0.2,0.92],[-0.38,0.28],[-1,0.45]],
geode:[[-0.9,-0.35],[-0.4,-0.92],[0.1,-0.55],[0.62,-1],[0.96,0.2],[0.38,0.88],[-0.52,0.7]],
cadence:[[-0.95,-0.25],[-0.45,-0.25],[-0.05,-1],[0.2,0.25],[0.46,-0.22],[1,-0.22],[0.85,0.14],[0.58,0.14],[0.03,0.95],[-0.2,-0.13],[-0.36,0.14],[-0.95,0.14]],
mantis:[[-0.94,-0.92],[-0.28,-0.48],[0,-0.68],[0.28,-0.48],[0.94,-0.92],[0.7,0.14],[0.32,-0.05],[0.25,0.55],[0,1],[-0.25,0.55],[-0.32,-0.05],[-0.7,0.14]],
xstar:[[0.707,-0.707],[0.42,0.0],[0.707,0.707],[0.0,0.42],[-0.707,0.707],[-0.42,0.0],[-0.707,-0.707],[-0.0,-0.42]],
newmoon:[[-0.713,-0.906],[-0.474,-0.983],[-0.225,-0.998],[0.021,-0.95],[0.247,-0.843],[0.44,-0.684],[0.587,-0.481],[0.679,-0.248],[0.71,0.0],[0.679,0.248],[0.587,0.481],[0.44,0.684],[0.247,0.843],[0.021,0.95],[-0.225,0.998],[-0.474,0.983],[-0.713,0.906],[-0.551,0.869],[-0.402,0.803],[-0.266,0.713],[-0.148,0.599],[-0.053,0.467],[0.018,0.32],[0.061,0.163],[0.075,0.0],[0.061,-0.163],[0.018,-0.32],[-0.053,-0.467],[-0.148,-0.599],[-0.266,-0.713],[-0.402,-0.803],[-0.551,-0.869]],
cog:[[0.0,-1.0],[0.241,-0.742],[0.588,-0.809],[0.631,-0.458],[0.951,-0.309],[0.78,0.0],[0.951,0.309],[0.631,0.458],[0.588,0.809],[0.241,0.742],[0.0,1.0],[-0.241,0.742],[-0.588,0.809],[-0.631,0.458],[-0.951,0.309],[-0.78,0.0],[-0.951,-0.309],[-0.631,-0.458],[-0.588,-0.809],[-0.241,-0.742]],
pulsar:[[0,-1],[.18,-.18],[1,0],[.18,.18],[0,1],[-.18,.18],[-1,0],[-.18,-.18]],
rhomboid:[[-.55,-.8],[1,-.8],[.55,.8],[-1,.8]],
trident:[[-1,-.7],[-.62,-.7],[-.62,-.05],[-.2,-.05],[-.2,-1],[.2,-1],[.2,-.05],[.62,-.05],[.62,-.7],[1,-.7],[1,.15],[.25,.3],[.25,1],[-.25,1],[-.25,.3],[-1,.15]],
spectra:[[0.0,-1.0],[0.16,-0.599],[0.5,-0.866],[0.438,-0.438],[0.866,-0.5],[0.599,-0.16],[1.0,0.0],[0.599,0.16],[0.866,0.5],[0.438,0.438],[0.5,0.866],[0.16,0.599],[0.0,1.0],[-0.16,0.599],[-0.5,0.866],[-0.438,0.438],[-0.866,0.5],[-0.599,0.16],[-1.0,0.0],[-0.599,-0.16],[-0.866,-0.5],[-0.438,-0.438],[-0.5,-0.866],[-0.16,-0.599]],
carom:[[-1,-1],[1,-1],[1,-0.4],[-0.25,0.4],[1,0.4],[1,1],[-1,1],[-1,0.4],[0.25,-0.4],[-1,-0.4]],
vanguard:[[-1,1],[-1,-0.2],[-0.5,-0.2],[-0.5,-0.6],[-0.2,-0.6],[-0.2,-1],[0.2,-1],[0.2,-0.6],[0.5,-0.6],[0.5,-0.2],[1,-0.2],[1,1]],
seraph:[[0,-1],[0.25,-0.45],[1,-0.75],[0.75,0.1],[0.3,0.1],[0.3,1],[-0.3,1],[-0.3,0.1],[-0.75,0.1],[-1,-0.75],[-0.25,-0.45]],
razor:[[-1,1],[-1,-0.2],[-0.5,-0.9],[-0.5,-0.2],[0,-0.9],[0,-0.2],[0.5,-0.9],[0.5,-0.2],[1,-0.9],[1,1]],
phantom:[[0,-1],[0.7,-0.7],[1,0],[0.85,1],[0.55,0.55],[0.28,1],[0,0.55],[-0.28,1],[-0.55,0.55],[-0.85,1],[-1,0],[-0.7,-0.7]],
tread:[[0.0,-1.0],[0.298,-0.721],[0.707,-0.707],[0.721,-0.298],[1.0,0.0],[0.721,0.298],[0.707,0.707],[0.298,0.721],[0.0,1.0],[-0.298,0.721],[-0.707,0.707],[-0.721,0.298],[-1.0,0.0],[-0.721,-0.298],[-0.707,-0.707],[-0.298,-0.721]],
fizz:[[1.0,0.0],[0.958,0.169],[0.846,0.308],[0.693,0.4],[0.536,0.45],[0.403,0.48],[0.3,0.52],[0.214,0.589],[0.122,0.689],[0.0,0.8],[-0.156,0.886],[-0.333,0.915],[-0.5,0.866],[-0.626,0.746],[-0.689,0.579],[-0.693,0.4],[-0.658,0.239],[-0.617,0.109],[-0.6,0.0],[-0.617,-0.109],[-0.658,-0.239],[-0.693,-0.4],[-0.689,-0.579],[-0.626,-0.746],[-0.5,-0.866],[-0.333,-0.915],[-0.156,-0.886],[-0.0,-0.8],[0.122,-0.689],[0.214,-0.589],[0.3,-0.52],[0.403,-0.48],[0.536,-0.45],[0.693,-0.4],[0.846,-0.308],[0.958,-0.169]],
chaser:[[0,-1],[0.9,0.9],[0,0.45],[-0.9,0.9]],
blossom:[[0.0,-0.9],[0.096,-0.913],[0.183,-0.861],[0.246,-0.758],[0.287,-0.644],[0.303,-0.524],[0.294,-0.405],[0.405,-0.45],[0.524,-0.472],[0.645,-0.468],[0.762,-0.44],[0.839,-0.373],[0.856,-0.278],[0.898,-0.191],[0.875,-0.092],[0.797,0.0],[0.701,0.074],[0.592,0.126],[0.476,0.155],[0.553,0.246],[0.61,0.352],[0.645,0.468],[0.654,0.589],[0.614,0.682],[0.529,0.728],[0.459,0.795],[0.358,0.804],[0.246,0.758],[0.147,0.689],[0.063,0.602],[0.0,0.5],[-0.063,0.602],[-0.147,0.689],[-0.246,0.758],[-0.358,0.804],[-0.459,0.795],[-0.529,0.728],[-0.614,0.682],[-0.654,0.589],[-0.645,0.468],[-0.61,0.352],[-0.553,0.246],[-0.476,0.155],[-0.592,0.126],[-0.701,0.074],[-0.797,0.0],[-0.875,-0.092],[-0.898,-0.191],[-0.856,-0.278],[-0.839,-0.373],[-0.762,-0.44],[-0.645,-0.468],[-0.524,-0.472],[-0.405,-0.45],[-0.294,-0.405],[-0.303,-0.524],[-0.287,-0.644],[-0.246,-0.758],[-0.183,-0.861],[-0.096,-0.913]],
fission:[[-.25,1],[-.25,.1],[-1,-.55],[-.7,-1],[0,-.35],[.7,-1],[1,-.55],[.25,.1],[.25,1]],
bolide:[[-1,-1],[.1,-.75],[.85,-.45],[1,.25],[.55,.85],[-.1,1],[-.6,.55],[-.2,.15],[-.55,-.2]],
upchevron:[[0,-1],[1,.1],[1,.55],[0,-.45],[-1,.55],[-1,.1]],
doppel:[[-1,-1],[.4,-1],[.4,-.4],[1,-.4],[1,1],[-.4,1],[-.4,.4],[-1,.4]],
cascade:[[-1,-1],[-.35,-1],[-.35,-.5],[.2,-.5],[.2,0],[.75,0],[.75,.5],[1,.5],[1,1],[-1,1]],
tiara:[[-1,-0.9],[-0.55,0],[0,-1],[0.55,0],[1,-0.9],[0.78,0.9],[-0.78,0.9]],
heptagon:[[0.0,-1.0],[0.782,-0.623],[0.975,0.223],[0.434,0.901],[-0.434,0.901],[-0.975,0.223],[-0.782,-0.623]],
drop:[[0,-1],[0.55,-0.2],[0.85,0.35],[0.55,0.85],[0,1],[-0.55,0.85],[-0.85,0.35],[-0.55,-0.2]],
octastar:[[0.0,-1.0],[0.21,-0.508],[0.707,-0.707],[0.508,-0.21],[1.0,0.0],[0.508,0.21],[0.707,0.707],[0.21,0.508],[0.0,1.0],[-0.21,0.508],[-0.707,0.707],[-0.508,0.21],[-1.0,0.0],[-0.508,-0.21],[-0.707,-0.707],[-0.21,-0.508]],
ridge:[[-1,1],[-0.55,-0.1],[-0.3,0.25],[0.1,-1],[0.5,-0.2],[0.7,0.1],[1,1]],
    windmill:[[0,-1],[.25,-.3],[1,-.5],[.4,.2],[.8,.8],[0,.5],[-.5,1],[-.4,.1],[-1,-.4],[-.25,-.3]],
    spool:[[-.85,-1],[.85,-1],[.35,-.5],[.35,.5],[.85,1],[-.85,1],[-.35,.5],[-.35,-.5]],
chevron:[[-1,-.7],[-.35,-.7],[0,-.15],[.35,-.7],[1,-.7],[0,1]],
dodecagon:Array.from({length:12},(_,i)=>[Math.cos(-Math.PI/2+i*TAU/12),Math.sin(-Math.PI/2+i*TAU/12)]),
anvil:[[-1,-.75],[1,-.75],[.7,-.2],[.3,-.2],[.3,.55],[.75,.65],[.75,1],[-.75,1],[-.75,.65],[-.3,.55],[-.3,-.2],[-.7,-.2]],
dart:[[0,-1],[.95,.85],[0,.3],[-.95,.85]],
anchor:[[-.18,-1],[.18,-1],[.18,.3],[.58,.3],[.58,-.05],[1,.35],[.65,.85],[0,1],[-.65,.85],[-1,.35],[-.58,-.05],[-.58,.3],[-.18,.3]],
kite:[[0,-1],[.9,-.15],[.2,.45],[.55,1],[-.2,.75],[-.2,.45],[-.9,-.15]],
crown:[[-1,-0.8],[-0.45,-0.15],[0,-1],[0.45,-0.15],[1,-0.8],[0.7,0.85],[-0.7,0.85]],
satellite:[[-1,-0.7],[-0.4,-0.7],[-0.4,-0.25],[0.4,-0.25],[0.4,-0.7],[1,-0.7],[1,0.7],[0.4,0.7],[0.4,0.25],[-0.4,0.25],[-0.4,0.7],[-1,0.7]],
gear:[[1,0],[0.6279,0.16835],[0.866,0.5],[0.45955,0.45955],[0.5,0.866],[0.16835,0.6279],[0,1],[-0.16835,0.6279],[-0.5,0.866],[-0.45955,0.45955],[-0.866,0.5],[-0.6279,0.16835],[-1,0],[-0.6279,-0.16835],[-0.866,-0.5],[-0.45955,-0.45955],[-0.5,-0.866],[-0.16835,-0.6279],[0,-1],[0.16835,-0.6279],[0.5,-0.866],[0.45955,-0.45955],[0.866,-0.5],[0.6279,-0.16835]],
ribbon:[[-0.9,-1],[0.25,-1],[0.8,-0.25],[0.2,0.3],[0.9,1],[-0.25,1],[-0.8,0.25],[-0.2,-0.3]],
shield:[[-0.9,-0.8],[0,-1],[0.9,-0.8],[0.7,0.45],[0,1],[-0.7,0.45]],
shuriken:[[0,-1],[0.25,-0.25],[1,-0.5],[0.25,0.25],[0.5,1],[-0.25,0.25],[-1,0.5],[-0.25,-0.25]],
arrow:[[0,-1],[1,0],[0.35,0],[0.35,1],[-0.35,1],[-0.35,0],[-1,0]],
eye:[[0,-0.65],[0.65,-0.35],[1,0],[0.65,0.35],[0,0.65],[-0.65,0.35],[-1,0],[-0.65,-0.35]],
hourglass:[[-0.8,-1],[0.8,-1],[0.25,0],[0.8,1],[-0.8,1],[-0.25,0]],
crescent:[[0.55,-1],[-0.45,-0.8],[-0.9,-0.2],[-0.8,0.5],[-0.2,1],[0.7,0.9],[0.1,0.5],[-0.1,0],[0.1,-0.5]],
flame:[[0,-1],[0.25,-0.4],[0.55,-0.7],[0.9,0.2],[0.55,0.8],[0,1],[-0.6,0.7],[-0.85,0.1],[-0.4,-0.5],[-0.3,0.1]],
fan:[[0,1],[-1,-0.2],[-0.7,-0.8],[0,-1],[0.7,-0.8],[1,-0.2]],
bowtie:[[-1,-0.8],[0,-0.2],[1,-0.8],[1,0.8],[0,0.2],[-1,0.8]],
wing:[[-1,0.65],[-0.6,-0.65],[0,0.05],[0.6,-1],[1,-0.8],[0.6,0.35],[0,1]],
    star:[[0,-1],[.24,-.32],[.95,-.31],[.38,.12],[.59,.81],[0,.42],[-.59,.81],[-.38,.12],[-.95,-.31],[-.24,-.32]],
    cross:[[-.32,-1],[.32,-1],[.32,-.32],[1,-.32],[1,.32],[.32,.32],[.32,1],[-.32,1],[-.32,.32],[-1,.32],[-1,-.32],[-.32,-.32]],
    bolt:[[.1,-1],[-.85,.16],[-.1,.16],[-.4,1],[.85,-.25],[.1,-.25]],
    rosette:Array.from({length:24},(_,i)=>{const a=-Math.PI/2+i*Math.PI/12,r=i%4===0?1:i%2?.68:.8;return [Math.cos(a)*r,Math.sin(a)*r];}),
    spiral:[[-.85,-.7],[.5,-1],[1,-.35],[.8,.6],[0,1],[-.8,.5],[-1,-.1],[-.4,-.5],[.4,-.35],[.45,.25],[0,.5],[-.35,.2],[-.1,0],[.05,.15],[.2,.05],[.05,-.2],[-.35,-.2],[-.55,.1],[-.35,.5],[.2,.7],[.6,.35],[.7,-.25],[.35,-.65],[-.45,-.5]],
    saber:[[.65,-1],[.55,.2],[-.25,.7],[-.05,.95],[-.35,1],[-.6,.65],[-.9,.5],[-.7,.25],[-.45,.4],[.2,-.5]],
    fork:[[-.85,-1],[-.35,-1],[-.35,0],[.35,0],[.35,-1],[.85,-1],[.85,.4],[.25,.4],[.25,1],[-.25,1],[-.25,.4],[-.85,.4]],
    gem:[[-.7,-.9],[.45,-1],[1,-.1],[.4,.65],[-.2,1],[-1,.2]],
    sixstar:Array.from({length:12},(_,i)=>{const a=-Math.PI/2+i*Math.PI/6,r=i%2?.5:1;return [Math.cos(a)*r,Math.sin(a)*r];})
  };
  function characterOutline(shape,r){ctx.beginPath();CHARACTER_OUTLINES[shape].forEach(([x,y],i)=>{if(i)ctx.lineTo(x*r,y*r);else ctx.moveTo(x*r,y*r);});ctx.closePath();}
  function drawAbilityBarrier(unit){
    const r=unit.r+16,ratio=unit.barrierHp/(hasAbility(unit,'barrierM')?5000:2000),color=unit.color;
    ctx.save();
    const shell=ctx.createRadialGradient(-r*.25,-r*.35,r*.15,0,0,r);
    shell.addColorStop(0,color+'08');shell.addColorStop(.7,color+'24');shell.addColorStop(1,color+'85');
    ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle=shell;ctx.fill();
    ctx.save();ctx.clip();
    const cell=10;
    for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
      const x=(col+(row%2)*.5)*Math.sqrt(3)*cell,y=row*cell*1.5;
      const edge=Math.min(1,Math.hypot(x,y)/r);
      polygon(x,y,cell-.6,6);
      ctx.fillStyle=color;ctx.globalAlpha=.06+edge*.2;ctx.fill();
      ctx.strokeStyle='#fff';ctx.globalAlpha=.15+edge*.55;ctx.lineWidth=1;ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle=color;ctx.lineWidth=2;
    pasteGlow('ring'+r+',2',[-r-1,-r-1,r*2+2,r*2+2],color,8,g=>{g.lineWidth=2;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();});
    ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
    ctx.strokeStyle='#ffffffb0';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(-r*.08,-r*.08,r*.83,-2.5,-1);ctx.stroke();
    const y=r+5;
    ctx.fillStyle='#243144';ctx.fillRect(-22,y-4,44,8);
    ctx.fillStyle=color;ctx.fillRect(-20,y-2,40*ratio,4);
    ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.strokeStyle='#243144';ctx.lineWidth=3;ctx.strokeText(String(unit.barrierHp),0,y+12);
    ctx.fillStyle='#fff';ctx.fillText(String(unit.barrierHp),0,y+12);
    ctx.restore();
  }
  function drawUnit(unit) {
    const isActive = unit.id === state.activeUnit;
    const idlePulse = (Math.sin(state.clock * 3) + 1) / 2;
    ctx.save();
    ctx.translate(unit.x, unit.y);
    drawPoisonStatus(0,0,unit.r,unit.poisonTurns,unit.poisonDamage>ALLY_POISON_DAMAGE);
    drawBatonCrest(unit); // パワーバトンの持ち主（このファイル末尾）
    drawRing(unit,false); // リング（奥側。このファイル末尾）
    if(powerAuraMultiplier(unit)>1){
      ctx.save();const t=state.clock||0,r=unit.r+10;
      const glow=ctx.createRadialGradient(0,0,unit.r*.65,0,0,r+19);glow.addColorStop(0,'rgba(255,210,65,0)');glow.addColorStop(.55,'rgba(255,170,35,.45)');glow.addColorStop(1,'rgba(255,90,20,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,r+19,0,TAU);ctx.fill();
      ctx.strokeStyle='#ffd35c';ctx.shadowColor='#ff8c25';ctx.shadowBlur=12;ctx.lineWidth=2;ctx.beginPath(); // 9本の炎を1本のパスにまとめ、発光を1回で済ませる
      for(let j=0;j<9;j++){const a=j*TAU/9+t*.8,k=5+5*Math.sin(t*6+j);ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.quadraticCurveTo(Math.cos(a+.12)*(r+k),Math.sin(a+.12)*(r+k)-8,Math.cos(a+.2)*(r+5),Math.sin(a+.2)*(r+5)-17);}
      ctx.stroke();ctx.shadowBlur=0;ctx.fillStyle='#d88c18';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('AURA ×'+powerAuraMultiplier(unit),0,unit.r+25);ctx.restore();
    }
    if(inPowerArea(unit)){ctx.strokeStyle='#d2a335';ctx.lineWidth=3;polygon(0,0,33,6,state.clock*.25);ctx.stroke();ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=3;ctx.strokeText('POWER ×'+powerAreaMultiplier(unit),0,-42);ctx.fillStyle='#98701f';ctx.fillText('POWER ×'+powerAreaMultiplier(unit),0,-42);}
    if(unit.barrierHp>0)drawAbilityBarrier(unit);
    if(powerDowned(unit))drawPowerDownBadge(unit); // 減攻壁（このファイル末尾）
    if(isActive&&state.phase==='moving'&&allyTouchCount()&&(state.waves[state.wave].allyTouchMultiplier??state.stage.allyTouchMultiplier)){ctx.fillStyle='#2587b0';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('ATK ×'+(state.waves[state.wave].allyTouchMultiplier??state.stage.allyTouchMultiplier),0,-56);}
    if(isActive&&state.phase==='moving'&&touchPowerActive()&&allyTouchCount()>0){ctx.fillStyle='#2f6fd1';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('TOUCH ×'+touchPowerMultiplier(),0,-56);}
    drawSlowPowerBadge(unit,isActive); // スピードが下がるにつれて攻撃力アップ（第16層・このファイル末尾）
    if(isActive&&state.phase==='moving'&&countBoostMultiplier(unit)>1){ctx.fillStyle='#d98a00';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('COUNT ×'+countBoostMultiplier(unit),0,-84);} // カウントブーストウォール（第25層）
    if(isActive&&state.phase==='moving'&&(state.atkUp||1)>1){ctx.fillStyle='#2a9a56';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('ATK ×'+(Math.round(state.atkUp*100)/100),0,-70);}
    if(isBubbly(unit)){ // バブリー状態：ユニットの周りを漂う泡
      ctx.save();
      for(let i=0;i<6;i++){const a=state.clock*.8+i*1.047,rr=unit.r+9+Math.sin(state.clock*2.3+i*1.7)*5,bx=Math.cos(a)*rr,by=Math.sin(a)*rr,br=3+((i*5)%4);
        ctx.globalAlpha=.75;ctx.strokeStyle='#6fcfee';ctx.fillStyle='rgba(180,236,255,.35)';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(bx,by,br,0,TAU);ctx.fill();ctx.stroke();
        ctx.fillStyle='#ffffff';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(bx-br*.3,by-br*.3,br*.28,0,TAU);ctx.fill();}
      ctx.restore();
    }
    if(isActive&&state.phase==='moving'&&(hasAbility(unit,'wb')||hasAbility(unit,'wbM'))&&(state.wallSides?.size||0)>0&&!powerDowned(unit)){
      const table=hasAbility(unit,'wbM')?WALL_BOOST_M_TABLE:WALL_BOOST_TABLE;
      ctx.fillStyle='#b97d12';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('WALL ×'+table[state.wallSides.size-1],0,-84);
    }
    if(isActive&&CHAR_BY_ID[unit.charId]&&unit.shotType!==CHAR_BY_ID[unit.charId].shotType){ctx.fillStyle='#3f5fae';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('撃種：'+(isPiercing(unit)?'貫通':'反射'),0,unit.r+34);}
    for(let i=0;i<(unit.photons||0);i++){const a=-Math.PI/2+i*TAU/4;ctx.fillStyle='#f5c84f';ctx.strokeStyle='#a58123';polygon(Math.cos(a)*43,Math.sin(a)*43,5,4);ctx.fill();ctx.stroke();}
    if(!isActive&&cubeActive()){const h=unit.r+3,g=ctx.createLinearGradient(-h,-h,h,h);g.addColorStop(0,'#ffffffe6');g.addColorStop(.55,unit.color+'30');g.addColorStop(1,unit.color+'66');ctx.beginPath();ctx.moveTo(-h+6,-h);ctx.lineTo(h-6,-h);ctx.arcTo(h,-h,h,-h+6,6);ctx.lineTo(h,h-6);ctx.arcTo(h,h,h-6,h,6);ctx.lineTo(-h+6,h);ctx.arcTo(-h,h,-h,h-6,6);ctx.lineTo(-h,-h+6);ctx.arcTo(-h,-h,-h+6,-h,6);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=unit.color+'cc';ctx.lineWidth=2;ctx.stroke();ctx.strokeStyle=unit.color+'55';ctx.lineWidth=1;ctx.strokeRect(-h+6,-h+6,(h-6)*2,(h-6)*2);ctx.fillStyle=unit.color+'dd';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText('CUBE',0,h+13);}
    if(unit.boostTime>0){ctx.strokeStyle='#35bf86';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,32,0,TAU);ctx.stroke();}
    if (isActive && currentBackgroundTheme() !== 'white') { // ステージ背景では手番キャラの輪を白い縁取りで目立たせる（12/21）
      ctx.save(); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, 38 + idlePulse * 3, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
      for (const [a0, a1] of [[-Math.PI * 0.85, Math.PI * 0.2], [Math.PI * 0.15 + Math.PI * .1, Math.PI * 1.2 - Math.PI * .05]]) {
        ctx.beginPath(); ctx.arc(0, 0, 36, a0 + state.clock * 0.3, a1 + state.clock * 0.3);
        ctx.strokeStyle = 'rgba(10,16,28,.5)'; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = unit.color; ctx.lineWidth = 2.6; ctx.stroke();
      }
      ctx.restore();
    }
    if (isActive) {
      ctx.beginPath(); ctx.arc(0, 0, 38 + idlePulse * 3, 0, TAU);
      ctx.fillStyle = `${unit.color}0d`; ctx.fill();
      ctx.strokeStyle = `${unit.color}35`; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 34, -Math.PI * 0.85 + state.clock * 0.3, Math.PI * 0.2 + state.clock * 0.3);
      ctx.strokeStyle = `${unit.color}80`; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 34, Math.PI * 0.15 + state.clock * 0.3, Math.PI * 1.2 + state.clock * 0.3); ctx.stroke();
      if (state.skillArmed || state.skillShot) {
        ctx.save(); ctx.rotate(state.clock * 0.45);
        polygon(0, 0, 46, 6); ctx.strokeStyle = `${unit.color}90`; ctx.lineWidth = 1.3; ctx.stroke(); ctx.restore();
      }
    }
    if (!drawReplacementImage(unit, 54)) {
    pasteGlow('unit',[-27,-27,54,54],`${unit.color}30`,isActive?17:9,g=>{g.beginPath();g.arc(0,0,27,0,TAU);g.fill();},{offY:4});
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, TAU);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = isActive ? unit.color : `${unit.color}75`; ctx.lineWidth = isActive ? 2 : 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU);
    ctx.fillStyle = `${unit.color}0e`; ctx.fill();
    ctx.fillStyle = unit.color;
    if(CHARACTER_OUTLINES[unit.shape]) characterOutline(unit.shape,18);
    else if(unit.shape==='pentagon')polygon(0,0,18,5);
    else if (unit.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); }
    else if (unit.shape === 'triangle') polygon(0, 1, 18, 3);
    else if (unit.shape === 'square') polygon(0, 0, 18, 4, -Math.PI / 4);
    else if (unit.shape === 'hexagon') polygon(0, 0, 18, 6);
    else if (unit.shape === 'octagon') polygon(0, 0, 18, 8, Math.PI/8);
    else polygon(0, 0, 18, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5;
    if(CHARACTER_OUTLINES[unit.shape]){characterOutline(unit.shape,10);ctx.stroke();}
    else if(unit.shape==='pentagon'){polygon(0,0,10,5);ctx.stroke();}
    else if (unit.shape === 'circle') { ctx.beginPath(); ctx.arc(-2, -2, 8, Math.PI, Math.PI * 1.7); ctx.stroke(); }
    else if (unit.shape === 'triangle') { polygon(0, 1, 10, 3); ctx.stroke(); }
    else if (unit.shape === 'square') { polygon(0, 0, 10, 4, -Math.PI / 4); ctx.stroke(); }
    else { polygon(0, 0, 10, unit.shape === 'hexagon' ? 6 : unit.shape === 'octagon' ? 8 : 4); ctx.stroke(); }
    }
    ctx.beginPath(); ctx.arc(20, 19, 8, 0, TAU);
    ctx.fillStyle = isActive ? unit.color : '#fff'; ctx.fill();
    ctx.strokeStyle = isActive ? '#fff' : `${unit.color}65`; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = '700 8px "Space Grotesk", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = isActive ? '#fff' : unit.color; ctx.fillText(String(unit.id + 1), 20, 19.5);
    if (unit.itemSword) drawStageItemSwordBadge(); // ステージアイテム「剣」の効果中（v26。このファイル末尾）
    drawRing(unit,true); // リング（手前側。このファイル末尾）
    ctx.restore();
  }

  const AIM_GUIDE_LENGTH = 750; // 狙い線の長さ。発射は常に100%なので、引っぱりの長さで変えない（12/22）
  function drawAim() {
    drawPowerShotArrow(); // パワーエリアショットの矢印（このファイル末尾）
    const unit = state.units[state.activeUnit];
    const aim = state.aiming || (state.phase === 'ready' && state.keyboardAimUntil > state.clock ? {
      dx: Math.cos(state.keyboardAngle), dy: Math.sin(state.keyboardAngle), power: state.keyboardPower,
    } : null);
    if (!aim || aim.power < 0.025) return;
    const magnitude = Math.hypot(aim.dx, aim.dy);
    const dx = aim.dx / magnitude;
    const dy = aim.dy / magnitude;
    const points = predictTrajectory(unit, { x: dx, y: dy }, AIM_GUIDE_LENGTH);
    // 白以外の背景（ステージ背景）では、ガイドを白い縁取り＋濃い外枠つきの太い線にして、どの背景でも見えるようにする（12/21 ユーザー指定）
    const bold = currentBackgroundTheme() !== 'white';
    const path = () => { ctx.beginPath(); points.forEach((point, i) => i ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)); };
    ctx.save();
    ctx.setLineDash([4, 9]); ctx.lineDashOffset = -state.clock * 24; ctx.lineCap = 'round';
    if (bold) {
      ctx.setLineDash([7, 8]);
      path(); ctx.strokeStyle = 'rgba(10,16,28,.55)'; ctx.lineWidth = 8.5; ctx.stroke();
      path(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
      path(); ctx.strokeStyle = unit.color; ctx.lineWidth = 3.2; ctx.stroke();
    } else { path(); ctx.strokeStyle = `${unit.color}8c`; ctx.lineWidth = 2.5; ctx.stroke(); }
    ctx.setLineDash([]);
    for (let i = 1; i < points.length - 1; i++) {
      if (bold) {
        ctx.beginPath(); ctx.arc(points[i].x, points[i].y, 7.5, 0, TAU); ctx.fillStyle = 'rgba(10,16,28,.45)'; ctx.fill();
        ctx.beginPath(); ctx.arc(points[i].x, points[i].y, 6.5, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = unit.color; ctx.lineWidth = 2.5; ctx.stroke();
      } else { ctx.beginPath(); ctx.arc(points[i].x, points[i].y, 6, 0, TAU); ctx.strokeStyle = `${unit.color}90`; ctx.lineWidth = 1.5; ctx.stroke(); }
    }
    const arrowX = unit.x + dx * 72;
    const arrowY = unit.y + dy * 72;
    ctx.translate(arrowX, arrowY); ctx.rotate(Math.atan2(dy, dx));
    if (bold) ctx.scale(1.5, 1.5);
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fillStyle = unit.color;
    if (bold) { ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(10,16,28,.6)'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fill();
    ctx.restore();
    const pullDistance = Math.min(100, aim.power * 100);
    const pullX = unit.x - dx * pullDistance;
    const pullY = unit.y - dy * pullDistance;
    ctx.save(); ctx.lineCap = 'round';
    if (bold) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(unit.x, unit.y); ctx.lineTo(pullX, pullY); ctx.stroke(); }
    ctx.strokeStyle = bold ? `${unit.color}b0` : `${unit.color}4d`; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(unit.x, unit.y); ctx.lineTo(pullX, pullY); ctx.stroke();
    ctx.beginPath(); ctx.arc(pullX, pullY, 8, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = unit.color; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  function drawAttackEffect(effect) {
    if(effect.type==='laserGen'){drawLaserGenEffect(effect);return;}
    if(effect.type==='poisonFog'){drawPoisonFog(effect);return;}
    if(effect.type==='sparkBlast'){drawSparkBlast(effect);return;}
    if(effect.type==='enemySpiralRay'){drawSpiralRay(effect);return;} // 敵のスパイラルレイ：友情と同じ描画（friendship2.js）
    if(effect.type==='friendshipActivation'){
      const progress=clamp(effect.age/effect.life,0,1);
      ctx.save();ctx.strokeStyle=effect.color;ctx.fillStyle=effect.color;ctx.textAlign='center';ctx.lineWidth=2.5;
      for(let i=0;i<2;i++){
        const t=clamp(progress+i*.28,0,1);
        ctx.globalAlpha=(1-t)*.8;ctx.beginPath();ctx.arc(effect.x,effect.y,18+t*58,0,TAU);ctx.stroke();
      }
      ctx.globalAlpha=1-progress;ctx.font='bold 10px Arial';ctx.fillText(effect.label,effect.x,effect.y-54);
      ctx.restore();return;
    }
    if(effect.type==='killerFx'){ // キラー系の専用直殴りエフェクト：重力＝バリアを割る二重リングと収束線／ファースト・セカンド＝交差する二本の斬撃（赤／青）
      const p=clamp(effect.age/effect.life,0,1),R=effect.r+20+p*60;
      ctx.save();ctx.translate(effect.x,effect.y);ctx.strokeStyle=effect.color;ctx.lineCap='round';ctx.globalAlpha=1-p;ctx.shadowColor=effect.color;ctx.shadowBlur=14;
      if(effect.kind==='poison'){
        // 腐食の泡が命中点から広がり、浮き上がって消える。
        ctx.lineWidth=1.5;ctx.shadowBlur=5;
        for(let i=0;i<9;i++){
          const angle=i*TAU/9+.25,spread=effect.r*(.24+p*(i%2?.85:1.1));
          const x=Math.cos(angle)*spread,y=Math.sin(angle)*spread-16*p*p;
          const radius=(3+i%3)*(1+.6*Math.sin(Math.PI*p));
          ctx.beginPath();ctx.arc(x,y,radius,0,TAU);
          ctx.fillStyle=i%3?'#9943b8':'#b9dd75';ctx.fill();
          ctx.strokeStyle='#ecd2ff';ctx.stroke();
          ctx.fillStyle='#fff';ctx.fillRect(x-radius*.5,y-radius*.55,2,2);
        }
      }else if(effect.kind==='gravity'){
        for(let i=0;i<2;i++){ctx.lineWidth=4-i*1.5;ctx.setLineDash([10,8]);ctx.beginPath();ctx.arc(0,0,effect.r*(1.25+i*.3)*(1+p*.5),0,TAU);ctx.stroke();}
        ctx.setLineDash([]);ctx.lineWidth=3;
        for(let i=0;i<8;i++){const a=i*TAU/8+p*1.2;ctx.beginPath();ctx.moveTo(Math.cos(a)*R,Math.sin(a)*R);ctx.lineTo(Math.cos(a)*R*.45,Math.sin(a)*R*.45);ctx.stroke();}
      }else if(effect.kind==='all'){ // オールキラー：青→紫→ピンクのグラデーションの多重リングと星状の光条
        const g=ctx.createLinearGradient(-R,-R,R,R);g.addColorStop(0,ALL_KILLER_COLORS[0]);g.addColorStop(.5,ALL_KILLER_COLORS[1]);g.addColorStop(1,ALL_KILLER_COLORS[2]);
        ctx.strokeStyle=g;ctx.fillStyle=g;
        for(let i=0;i<3;i++){ctx.lineWidth=5-i*1.4;ctx.beginPath();ctx.arc(0,0,effect.r*(1.1+i*.28)*(1+p*.7),0,TAU);ctx.stroke();}
        ctx.lineWidth=3;for(let i=0;i<12;i++){const a=i*TAU/12-p*1.6,r0=effect.r*.7+p*20,r1=R*(i%2?1:.8)+10;ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.stroke();}
        ctx.globalAlpha=(1-p)*.55;ctx.beginPath();ctx.arc(0,0,effect.r*.9*(1-p*.4),0,TAU);ctx.fill();
      }else if(effect.kind==='vital'){
        // バイタルキラー（v19 で刷新・濃い黄緑）：心電図の波形が敵を横切って走り、鼓動に合わせて六角形の脈動リングが2回打つ。
        // 波形の先端には光点、通った跡は少しずつ薄れる。
        const W=effect.r*1.35+34,H=effect.r*.95,k=Math.min(1,p*1.9);
        const wave=[[-1,0],[-.52,0],[-.42,-.14],[-.33,0],[-.2,0],[-.13,.24],[-.04,-1],[.06,.6],[.14,0],[.3,0],[.42,-.3],[.55,0],[1,0]].map(([x,y])=>({x:x*W,y:y*H}));
        const lens=[0];for(let i=1;i<wave.length;i++)lens.push(lens[i-1]+Math.hypot(wave[i].x-wave[i-1].x,wave[i].y-wave[i-1].y));
        const reach=lens.at(-1)*k;let tip=wave[0];
        ctx.lineJoin='round';ctx.lineWidth=7;ctx.globalAlpha=(1-p)*.25;
        const trace=()=>{ctx.beginPath();ctx.moveTo(wave[0].x,wave[0].y);for(let i=1;i<wave.length;i++){if(lens[i]<=reach){ctx.lineTo(wave[i].x,wave[i].y);tip=wave[i];continue;}const f=(reach-lens[i-1])/(lens[i]-lens[i-1]||1);tip={x:wave[i-1].x+(wave[i].x-wave[i-1].x)*f,y:wave[i-1].y+(wave[i].y-wave[i-1].y)*f};ctx.lineTo(tip.x,tip.y);break;}ctx.stroke();};
        trace();ctx.globalAlpha=1-p*.7;ctx.lineWidth=3.2;trace();
        ctx.strokeStyle='#f4ffd0';ctx.lineWidth=1.2;trace();
        ctx.fillStyle='#ffffff';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(tip.x,tip.y,4.5*(1-p*.5),0,TAU);ctx.fill();
        ctx.strokeStyle=effect.color;ctx.shadowBlur=10;
        for(let i=0;i<2;i++){const q=clamp((p-.12-i*.24)/.5,0,1);if(q<=0||q>=1)continue;const beat=1+Math.sin(q*Math.PI)*.12;ctx.globalAlpha=(1-q)*.9;ctx.lineWidth=3.4-i*1.2;polygon(0,0,effect.r*(1.05+q*.55)*beat,6,Math.PI/6+q*.4);ctx.stroke();}
      }else if(effect.kind==='fatal'){
        // フェイタルキラー（v19・ピンク寄りの紫）：四隅の照準が敵へ収束してロックし、三日月形の鎌の斬撃が弧を描いて走る。中心にひし形の閃光。
        const lock=effect.r*(1.85-Math.min(1,p*2.4)*.7)+8,arm=effect.r*.42+6;
        ctx.lineWidth=3;ctx.save();ctx.rotate(-p*.5);
        for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);ctx.beginPath();ctx.moveTo(lock-arm,-lock);ctx.lineTo(lock,-lock);ctx.lineTo(lock,-lock+arm);ctx.stroke();ctx.restore();}
        ctx.restore();
        const sweep=clamp((p-.12)/.5,0,1);
        if(sweep>0){
          const R3=effect.r*1.25+16,a0=-2.5,a1=a0+sweep*3.9,thick=effect.r*.32+6;
          const cg=ctx.createLinearGradient(-R3,-R3,R3,R3);cg.addColorStop(0,'#ffd1f4');cg.addColorStop(.5,effect.color);cg.addColorStop(1,'#6d1f8f');
          ctx.fillStyle=cg;ctx.globalAlpha=(1-p)*.95;
          ctx.beginPath();ctx.arc(0,0,R3,a0,a1);ctx.arc(thick*.55,-thick*.35,R3-thick,a1-.12,a0+.1,true);ctx.closePath();ctx.fill();
          ctx.strokeStyle='#ffffff';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,R3,Math.max(a0,a1-.9),a1);ctx.stroke();
        }
        const f=clamp(1-Math.abs(p-.35)/.3,0,1);
        if(f>0){ctx.globalAlpha=f;ctx.fillStyle='#ffffff';ctx.beginPath();const d=effect.r*.38*f+5;ctx.moveTo(0,-d*1.5);ctx.lineTo(d*.55,0);ctx.lineTo(0,d*1.5);ctx.lineTo(-d*.55,0);ctx.closePath();ctx.fill();}
      }else if(effect.kind==='burn'){
        // 火炎キラー（v26b・オレンジ）：敵の足元から炎の舌が円になって噴き上がり、外へ開きながら立ちのぼる。中心は白い熱の閃光、火の粉が上へ散る。
        const up=Math.min(1,p*2.2),n=10,R4=effect.r*(.85+p*.55)+10;
        for(let i=0;i<n;i++){
          const a=i*TAU/n+p*.6,bx=Math.cos(a)*R4,by=Math.sin(a)*R4+effect.r*.35,h=(effect.r*.9+26)*up*(1-p*.35)*(i%2?.8:1),w=7+(i%3)*2;
          const fg=ctx.createLinearGradient(bx,by,bx,by-h);fg.addColorStop(0,'#fff3c8');fg.addColorStop(.35,'#ffb23a');fg.addColorStop(.75,effect.color);fg.addColorStop(1,'rgba(168,48,28,0)');
          ctx.fillStyle=fg;ctx.globalAlpha=(1-p)*.95;ctx.shadowBlur=10;
          ctx.beginPath();ctx.moveTo(bx-w,by);ctx.quadraticCurveTo(bx-w*.8,by-h*.55,bx+Math.sin(a*3+p*8)*w*.6,by-h);ctx.quadraticCurveTo(bx+w*.8,by-h*.55,bx+w,by);ctx.closePath();ctx.fill();
        }
        ctx.globalAlpha=(1-p)*.9;ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(0,effect.r*.35,R4*1.05,0,TAU);ctx.stroke();
        const fl=clamp(1-p*2.5,0,1);if(fl>0){const hg=ctx.createRadialGradient(0,0,0,0,0,effect.r*.9+14);hg.addColorStop(0,'rgba(255,255,255,'+fl+')');hg.addColorStop(.5,'rgba(255,190,80,'+fl*.6+')');hg.addColorStop(1,'rgba(234,90,20,0)');ctx.fillStyle=hg;ctx.globalAlpha=1;ctx.beginPath();ctx.arc(0,0,effect.r*.9+14,0,TAU);ctx.fill();}
        ctx.fillStyle='#ffd27a';ctx.shadowBlur=6;
        for(let i=0;i<12;i++){const a=i*2.39,r0=effect.r*.5+p*(effect.r+30)*(.6+(i%4)*.15),x=Math.cos(a)*r0,y=Math.sin(a)*r0-p*p*50*(1+(i%3)*.3);ctx.globalAlpha=(1-p);ctx.fillRect(x-1.2,y-3,2.4,6);}
      }else if(effect.kind==='boss'){
        // ボスキラー（v39・黄色と紺。12/15 ユーザー指定で王冠をやめ幾何学模様に）：紺の八角形と四角形が逆回転しながら締まり、
        // 黄色の六芒星（2つの三角形）が回りながら開く。外周には紺の点線リングと黄色の小さなひし形が並ぶ。着地の瞬間に十字の閃光と光条。
        const navy=KILLER_FX_COLORS.bossNavy,gold=effect.color,drop=Math.min(1,p*2.6),land=clamp((p-.38)/.62,0,1);
        ctx.shadowColor=navy;ctx.shadowBlur=12;ctx.strokeStyle=navy;ctx.globalAlpha=(1-p)*.95;
        ctx.lineWidth=5;polygon(0,0,effect.r*(1.6-drop*.4)+8,8,p*1.2);ctx.stroke();
        ctx.lineWidth=2.6;polygon(0,0,effect.r*(1.45-drop*.35)+4,4,Math.PI/4-p*1.8);ctx.stroke();polygon(0,0,effect.r*(1.45-drop*.35)+4,4,-p*1.8);ctx.stroke();
        ctx.lineWidth=1.6;ctx.setLineDash([4,7]);ctx.beginPath();ctx.arc(0,0,effect.r*(1.6-drop*.4)+18,0,TAU);ctx.stroke();ctx.setLineDash([]);
        ctx.strokeStyle=gold;ctx.shadowColor=gold;ctx.shadowBlur=14;const hr=effect.r*(.55+drop*.6)+6;
        ctx.lineWidth=3.2;polygon(0,0,hr,3,-Math.PI/2+p*2.2);ctx.stroke();polygon(0,0,hr,3,Math.PI/2+p*2.2);ctx.stroke();
        ctx.lineWidth=1.4;ctx.globalAlpha=(1-p)*.7;ctx.beginPath();ctx.arc(0,0,hr*.5,0,TAU);ctx.stroke();
        ctx.fillStyle=gold;ctx.globalAlpha=(1-p)*.95;
        for(let i=0;i<8;i++){const a=i*TAU/8-p*1.2,R5=effect.r*(1.6-drop*.4)+18,x=Math.cos(a)*R5,y=Math.sin(a)*R5,d=4.5;ctx.beginPath();ctx.moveTo(x,y-d);ctx.lineTo(x+d*.7,y);ctx.lineTo(x,y+d);ctx.lineTo(x-d*.7,y);ctx.closePath();ctx.fill();}
        if(land>0){
          // 着地：紺の衝撃リング＋黄色の光条と十字の閃光
          ctx.globalAlpha=(1-land)*.9;ctx.strokeStyle=navy;ctx.lineWidth=5*(1-land)+1.5;ctx.shadowColor=navy;ctx.beginPath();ctx.arc(0,0,effect.r*(1+land*.9)+10,0,TAU);ctx.stroke();
          ctx.strokeStyle=gold;ctx.shadowColor=gold;ctx.lineWidth=3.2;
          for(let i=0;i<8;i++){const a=i*TAU/8+Math.PI/8,r0=effect.r*.55+land*14,r1=effect.r*(1.05+land*.75)+(i%2?8:22);ctx.beginPath();ctx.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);ctx.lineTo(Math.cos(a)*r1,Math.sin(a)*r1);ctx.stroke();}
          const f=clamp(1-land*2.2,0,1);if(f>0){ctx.globalAlpha=f;ctx.fillStyle='#ffffff';ctx.shadowBlur=20;const d=effect.r*.75*f+8;ctx.beginPath();ctx.moveTo(0,-d);ctx.lineTo(d*.16,-d*.16);ctx.lineTo(d,0);ctx.lineTo(d*.16,d*.16);ctx.lineTo(0,d);ctx.lineTo(-d*.16,d*.16);ctx.lineTo(-d,0);ctx.lineTo(-d*.16,-d*.16);ctx.closePath();ctx.fill();}
        }
      }else{
        const R2=effect.r*.5+10+p*22; // ファーストキラー・セカンドキラーの交差斬撃は控えめなサイズ
        ctx.lineWidth=4*(1-p)+1.5;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(-R2*s,-R2);ctx.lineTo(R2*s,R2);ctx.stroke();}
        ctx.fillStyle='#ffffff';ctx.globalAlpha=(1-p)*.8;ctx.beginPath();ctx.arc(0,0,effect.r*.28*(1-p)+4,0,TAU);ctx.fill();
      }
      ctx.restore();return;
    }
    if(effect.type==='cannonOrb'){
      const {x,y}=effect,r=22;
      ctx.save();
      ctx.fillStyle=ctx.strokeStyle=effect.color;
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);
      ctx.globalAlpha=.22;ctx.fill();
      ctx.globalAlpha=.9;ctx.lineWidth=2;ctx.stroke();
      ctx.strokeStyle='#fff';ctx.lineCap='round';
      ctx.beginPath();ctx.arc(x,y,r-5,3.65,4.45);ctx.stroke();
      ctx.restore();return;
    }
    if(NEW_COMBOS.includes(effect.type)){drawNewFriendship(effect);return;}
    if(EXPANSION_COMBOS.includes(effect.type)){drawExpansionFriendship(effect);return;}
    if(['machinegun','saw','drones','relation','vibration'].includes(effect.type)){
      const e=effect;ctx.save();ctx.fillStyle=e.color;ctx.strokeStyle=e.color;ctx.lineWidth=3;
      if(e.type==='machinegun'||e.type==='saw')for(const b of e.bullets){ctx.save();ctx.translate(b.x,b.y);if(e.type==='saw'){ctx.rotate(e.age*22);ctx.beginPath();for(let i=0;i<24;i++){const a=i*TAU/24,r=i%2?12:20;if(i)ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);else ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,6,0,TAU);ctx.fill();}else{ctx.beginPath();ctx.moveTo(-b.vx*.014,-b.vy*.014);ctx.lineTo(0,0);ctx.stroke();}ctx.restore();}
      else if(e.type==='drones')for(const d of e.drones){if(e.phase==='travel'){ctx.globalAlpha=.3;ctx.beginPath();d.trail.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();}ctx.globalAlpha=1;polygon(d.x,d.y,10,4,e.age*5);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(d.x,d.y,3,0,TAU);ctx.fill();ctx.fillStyle=e.color;}
      else if(e.type==='relation'){drawRelationTrail(e.trail,e.color,RELATION_CUTTER.size*1.1);drawRelationCutter(e.x,e.y,RELATION_CUTTER.size,e.age*RELATION_CUTTER.spin,e.color);} // v45：本家寄せの見た目（friendship3.js の (13)）
      else {ctx.globalAlpha=Math.max(0,1-e.age*2);for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(e.x,e.y,e.radius*Math.min(1,e.age*3+i*.12),0,TAU);ctx.stroke();}}
      ctx.restore();return;
    }
    if(['pierce','roundBurst','dropBomb','eruption','thunder'].includes(effect.type)){
      const e=effect;ctx.save();ctx.strokeStyle=e.color;ctx.fillStyle=e.color;ctx.lineWidth=2;
      if(e.type==='pierce')for(const b of e.bullets){if(b.delay>0)continue;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);characterOutline('arrow',10);ctx.fill();ctx.restore();}
      else if(e.type==='roundBurst'){ctx.globalAlpha=.12;ctx.beginPath();ctx.arc(e.x,e.y,e.radius,0,TAU);ctx.fill();ctx.globalAlpha=.7;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('CHARGING',e.x,e.y-e.radius-8);}
      else if(e.type==='dropBomb')for(const b of e.bombs){if(b.delay>0)continue;const t=clamp(b.elapsed/.55,0,1),x=e.x+(b.x-e.x)*t,y=e.y+(b.y-e.y)*t-Math.sin(t*Math.PI)*140;ctx.globalAlpha=.4;ctx.beginPath();ctx.arc(b.x,b.y,18,0,TAU);ctx.stroke();ctx.globalAlpha=1;polygon(x,y,12,6);ctx.fill();ctx.beginPath();ctx.moveTo(x,y-12);ctx.lineTo(x+7,y-20);ctx.stroke();}
      else if(e.type==='eruption'){
        const t=e.age,fade=clamp((1.65-t)/.45,0,1),rise=clamp(t/.2,0,1);ctx.globalAlpha=fade;
        // Ground flash, expanding shock rings, seven turbulent jets, lava and smoke.
        const glow=ctx.createRadialGradient(e.x,e.y,4,e.x,e.y,e.radius);glow.addColorStop(0,'#fff4bd');glow.addColorStop(.4,e.color+'88');glow.addColorStop(1,e.color+'00');ctx.fillStyle=glow;ctx.beginPath();ctx.ellipse(e.x,e.y,e.radius,e.radius*.5,0,0,TAU);ctx.fill();
        ctx.strokeStyle=e.color;ctx.lineWidth=3;for(let i=0;i<3;i++){const r=((t*150+i*40)%e.radius);ctx.globalAlpha=fade*(1-r/e.radius);ctx.beginPath();ctx.ellipse(e.x,e.y,r,r*.38,0,0,TAU);ctx.stroke();}
        ctx.globalAlpha=fade;for(let i=0;i<7;i++){const x=e.x+(i-3)*15,h=(170+60*Math.sin(i*2.3+t*17))*rise,w=12+7*Math.sin(t*21+i);const g=ctx.createLinearGradient(x,e.y,x,e.y-h);g.addColorStop(0,'#fff4c5');g.addColorStop(.35,e.color);g.addColorStop(.75,e.color);g.addColorStop(1,e.color+'00');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-w,e.y);ctx.bezierCurveTo(x-35,e.y-h*.45,x+25*Math.sin(t*12+i),e.y-h*.8,x+Math.sin(i+t*10)*20,e.y-h);ctx.bezierCurveTo(x+32,e.y-h*.7,x+w,e.y-h*.3,x+w,e.y);ctx.closePath();ctx.fill();}
        for(let i=0;i<32;i++){const age=t-i*.008;if(age<0)continue;const vx=Math.sin(i*17.3)*(95+i*3),vy=-150-(i%7)*26,x=e.x+vx*age,y=e.y+vy*age+170*age*age;ctx.globalAlpha=fade*clamp(1-age/1.5,0,1);ctx.fillStyle=i%3?e.color:'#fff6c9';polygon(x,y,3+i%4,4,t*5+i);ctx.fill();}
        for(let i=0;i<8;i++){const age=Math.max(0,t-.15-i*.035);ctx.globalAlpha=fade*.16*clamp(age*3,0,1);ctx.fillStyle='#74666d';ctx.beginPath();ctx.arc(e.x+Math.sin(i*5)*55*(1+age),e.y-120-age*100,15+age*32,0,TAU);ctx.fill();}
      }
      else if(e.type==='thunder')drawThunderWave(e);
      ctx.restore();return;
    }
    if(effect.type==='plasma'){drawPlasmaEffect(effect);return;}
    if(effect.type==='photonGift'){drawPhotonGift(effect);return;}
    if(effect.type==='reflectBeam'){
      ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
      const segments=effect.type==='plasma'?[{from:effect.source,to:effect.carrier}]:effect.segments;
      for(const seg of segments){
        const progress=effect.type==='plasma'?1:seg.progress;
        if(progress<=0)continue;
        const alpha=effect.type==='plasma'?.8:clamp(1-Math.max(0,effect.elapsed-seg.start-seg.duration)/.45,0,1);
        ctx.beginPath();ctx.moveTo(seg.from.x,seg.from.y);ctx.lineTo(seg.from.x+(seg.to.x-seg.from.x)*progress,seg.from.y+(seg.to.y-seg.from.y)*progress);
        ctx.strokeStyle=effect.color;ctx.globalAlpha=alpha*.22;ctx.lineWidth=effect.width+(effect.type==='plasma'?5:14);ctx.stroke();
        ctx.globalAlpha=alpha;ctx.lineWidth=effect.width;ctx.stroke();
        ctx.strokeStyle='#fff';ctx.globalAlpha=alpha*.9;ctx.lineWidth=effect.width*.25;ctx.stroke();
      }
      ctx.restore();return;
    }
    if(effect.type==='splitShot'||effect.type==='trident'){
      ctx.save();ctx.fillStyle=effect.color;ctx.strokeStyle=effect.color;ctx.lineWidth=effect.type==='trident'?7:3;
      for(const b of effect.bullets){ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(b.x-b.vx*.025,b.y-b.vy*.025);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(b.vy,b.vx)+Math.PI/2);polygon(0,0,effect.type==='trident'?10:5,effect.type==='trident'?3:6);ctx.fill();ctx.restore();}ctx.restore();return;
    }
    if(effect.type==='energyBall'){
      ctx.save();ctx.strokeStyle=effect.color;ctx.fillStyle=effect.color;ctx.lineWidth=12;ctx.globalAlpha=.3;
      if(effect.trail.length){ctx.beginPath();ctx.moveTo(effect.trail[0].x,effect.trail[0].y);for(const p of effect.trail)ctx.lineTo(p.x,p.y);ctx.stroke();}
      ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(effect.x,effect.y,26,0,TAU);ctx.fill();ctx.globalAlpha=1;
      glowDot(effect.x,effect.y,15,effect.color,20);ctx.beginPath();ctx.arc(effect.x,effect.y,15,0,TAU);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(effect.x-3,effect.y-3,7,0,TAU);ctx.fill();ctx.restore();return;
    }
    if(effect.type==='meteor'){
      if(!effect.impact)return;
      const p=effect.impact,t=clamp(1-effect.wait/(effect.fall||METEOR.fall),0,1);
      ctx.save();ctx.strokeStyle=effect.color;ctx.fillStyle=effect.color;
      ctx.globalAlpha=.4;ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(p.x,p.y,38,0,TAU);ctx.stroke();ctx.setLineDash([]);
      ctx.restore();drawFallingMeteor(p,t,effect.side==='ally'?meteorLookFor(effect.color,effect.poison):METEOR_LOOK[effect.poison?'poison':'fire']);return;
    }
    if(effect.type==='spread'){
      ctx.save();ctx.strokeStyle=effect.color;ctx.fillStyle=effect.color;ctx.lineWidth=2;
      for(const b of effect.bullets){ctx.globalAlpha=.3;ctx.beginPath();ctx.moveTo(b.x-b.vx*.025,b.y-b.vy*.025);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(b.x,b.y,4.5,0,TAU);ctx.fill();}
      ctx.restore();return;
    }
    ctx.save();
    if (effect.type === 'laser') {
      const charging = effect.hitsLeft === effect.hits;
      ctx.lineCap = 'round';
      ctx.strokeStyle = effect.color;
      ctx.beginPath(); ctx.moveTo(effect.x, effect.y); ctx.lineTo(effect.ex, effect.ey);
      if (charging) {
        ctx.globalAlpha = 0.4 + Math.sin(effect.age * 40) * 0.12;
        ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]); ctx.stroke();
      } else {
        ctx.globalAlpha = 0.28 + effect.flash * 0.72;
        drawFriendLaser(effect.x, effect.y, effect.ex, effect.ey, effect.width * (0.45 + 0.55 * effect.flash), effect.width * 0.3 * (0.4 + 0.6 * effect.flash), effect.color);
      }
    } else if (effect.type === 'homing') {
      if (effect.delay <= 0) {
        for (let i = 1; i < effect.trail.length; i++) {
          ctx.globalAlpha = i / effect.trail.length * 0.5;
          ctx.strokeStyle = effect.color; ctx.lineWidth = 2 + i * 0.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(effect.trail[i - 1].x, effect.trail[i - 1].y); ctx.lineTo(effect.trail[i].x, effect.trail[i].y); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        glowDot(effect.x, effect.y, 6, effect.color, 10);
        ctx.beginPath(); ctx.arc(effect.x, effect.y, 6, 0, TAU); ctx.fillStyle = effect.color; ctx.fill();
        ctx.beginPath(); ctx.arc(effect.x, effect.y, 2.5, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
      }
    } else if (effect.type === 'explosion') {
      // 放射グラデーションは色・半径ごとに1度だけ描いた画像を使い回す（見た目は同じ。絨毯爆撃機などで大量に出ても軽い）v16
      ctx.globalAlpha = 0.08 + effect.pulse * 0.34;
      const sprite=explosionSprite(effect.color,effect.radius);
      ctx.drawImage(sprite,effect.x-effect.radius,effect.y-effect.radius,effect.radius*2,effect.radius*2);
      ctx.globalAlpha = 0.3 + effect.pulse * 0.5;
      ctx.strokeStyle = effect.color; ctx.lineWidth = 1.5 + effect.pulse * 2; ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.arc(effect.x, effect.y, effect.radius * (0.92 + 0.08 * effect.pulse), 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  function drawEffects() {
    if (state.trail.length > 1) {
      const unit = state.units[state.activeUnit];
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 1; i < state.trail.length; i++) {
        const prev = state.trail[i - 1];
        const current = state.trail[i];
        ctx.globalAlpha = current.life / current.max * 0.3;
        ctx.strokeStyle = unit.color;
        ctx.lineWidth = 8 + 9 * current.life / current.max;
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(current.x, current.y); ctx.stroke();
      }
      ctx.restore();
    }
    for (const beam of state.beams) {
      ctx.save(); ctx.globalAlpha = beam.life / beam.max;
      const dx = beam.x2 - beam.x1, dy = beam.y2 - beam.y1, length = Math.hypot(dx, dy), width = beam.width ?? 4, core = beam.coreWidth ?? 1.5;
      ctx.translate(beam.x1, beam.y1); ctx.rotate(Math.atan2(dy, dx));
      if (!beam.laserBase && /^#[0-9a-f]{6}$/i.test(beam.color)) drawSoftBeam(length, width, core, beam.color, 10); // 発光・線・芯を1回で塗る（12/22）
      else { // 一斉発射式レーザーベース（12/26 カイの指定）と、#rrggbb 以外の色は従来の描き方
        ctx.shadowColor = beam.color; ctx.shadowBlur = 10; ctx.lineWidth = width; ctx.strokeStyle = beam.color;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(length, 0); ctx.stroke();
        ctx.lineWidth = core; ctx.strokeStyle = '#fff'; ctx.stroke();
      }
      ctx.restore();
    }
    state.effects.forEach(drawAttackEffect);
    // 波紋・粒子：見た目は同じまま、1個ごとの save/restore をやめて軽くする（v16）
    if(state.rings.length){ctx.save();
    for (const ripple of state.rings) {
      const progress = 1 - ripple.life / ripple.max;
      if (ripple.meteor) { drawMeteorImpact(ripple, progress); continue; }
      ctx.globalAlpha = (1 - progress) * 0.65; ctx.strokeStyle = ripple.color; ctx.lineWidth = 2 * (1 - progress) + 0.5;
      ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 15 + ripple.radius * progress, 0, TAU); ctx.stroke();
    }
    ctx.restore();}
    if(state.particles.length){
      ctx.save();const m=ctx.getTransform();
      for (const particle of state.particles) {
        const c=Math.cos(particle.rotation),s=Math.sin(particle.rotation),x=particle.x,y=particle.y;
        // translate(x,y)→rotate(rotation) と同じ変換を直接設定する
        ctx.setTransform(m.a*c+m.c*s,m.b*c+m.d*s,m.c*c-m.a*s,m.d*c-m.b*s,m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f);
        ctx.globalAlpha = particle.life / particle.max; ctx.fillStyle = particle.color;
        ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
      }
      ctx.restore();
    }
  }

  function drawFloatingLabels() {
    // 見た目は同じまま、save/restore と font の再設定を1回にまとめて軽くする（v16）
    if(!state.floats.length)return;
    ctx.save();ctx.textAlign = 'center'; ctx.textBaseline = 'middle';ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 4;let size=null;
    for (const label of state.floats) {
      ctx.globalAlpha = Math.min(1, label.life * 3);
      // 敵のダメージ表記（加算表示・v19）はヒットのたびに少し大きく弾む
      const labelSize=label.counter?Math.round(label.size*(1+DAMAGE_COUNTER.popScale*label.pop)):label.size;
      if(labelSize!==size){size=labelSize;ctx.font = `700 ${labelSize}px "Space Grotesk", "Arial", sans-serif`;}
      ctx.strokeText(label.text, label.x, label.y);
      if(Array.isArray(label.color)){const w=Math.max(1,ctx.measureText(label.text).width),gradient=ctx.createLinearGradient(label.x-w/2,label.y,label.x+w/2,label.y);label.color.forEach((color,i)=>gradient.addColorStop(i/(label.color.length-1),color));ctx.fillStyle=gradient;}else ctx.fillStyle=label.color;
      ctx.fillText(label.text, label.x, label.y);
    }
    ctx.restore();
  }

  function drawHUD() {
    drawBossBars();
    if (state.combo >= 2 && state.comboTime > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(1, state.comboTime * 2);
      ctx.textAlign = 'right'; ctx.fillStyle = '#263e4e';
      ctx.font = '700 36px "Space Grotesk", Arial, sans-serif'; ctx.fillText(String(state.combo).padStart(2, '0'), 565, 106);
      ctx.font = '600 10px "Space Grotesk", Arial, sans-serif'; ctx.fillStyle = '#8496a3'; ctx.fillText('HIT COMBO', 565, 124); ctx.restore();
    }
    if (state.intro && ['ready', 'aiming'].includes(state.phase) && !state.aiming) {
      const unit = state.units[state.activeUnit];
      const y = unit.y + 56;
      ctx.save(); ctx.globalAlpha = 0.68 + Math.sin(state.clock * 3) * 0.12;
      ctx.strokeStyle = '#72a9bb'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.moveTo(unit.x, y - 14); ctx.lineTo(unit.x, y + 23); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(unit.x - 4, y + 19); ctx.lineTo(unit.x, y + 24); ctx.lineTo(unit.x + 4, y + 19); ctx.stroke();
      ctx.font = '500 11px "Noto Sans JP", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#6a8e9d'; ctx.fillText('ひっぱって、はなす', unit.x, Math.min(y + 44, FIELD.bottom - 8)); ctx.restore();
    }
    if (state.notice) {
      const notice = state.notice;
      const elapsed = notice.max - notice.remaining;
      const alpha = Math.min(1, elapsed * 5, notice.remaining * 2.5);
      const y = state.phase === 'wave' || state.phase === 'victory' ? 355 : 455;
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(247,249,251,0.9)';
      ctx.fillRect(148, y - 32, 324, 76);
      ctx.textAlign = 'center'; ctx.fillStyle = '#314a5a';
      ctx.font = '600 23px "Space Grotesk", Arial, sans-serif'; ctx.fillText(notice.title, 310, notice.sub ? y : y + 14);
      ctx.font = '400 11px "Noto Sans JP", sans-serif'; ctx.fillStyle = '#8b9ba6'; ctx.fillText(notice.sub, 310, y + 23); ctx.restore();
    }
    if (state.phase === 'enemy') {
      ctx.save(); ctx.textAlign = 'center'; ctx.font = '600 10px "Space Grotesk", Arial, sans-serif'; ctx.fillStyle = '#c8847a'; ctx.fillText('ENEMY TURN', 310, 667); ctx.restore();
    }
  }

  // 敵移動：次の移動先を灰色の破線円と矢印で予告し、移動直後は残像の線を残す
  function drawMoveGhosts() {
    for (const e of state.enemies) {
      if (e.marching) continue; // 進撃中は予告を消す（残像は描かない。12/26 ユーザー指定）
      if (e.trail) { e.trail.age += 1 / 60; if (e.trail.age > .9) e.trail = null; }
      if (!e.alive) continue;
      const m = peekMove(e);
      if (e.trail) { ctx.save(); ctx.globalAlpha = Math.max(0, 1 - e.trail.age / .9) * .5; ctx.strokeStyle = '#8b95a1'; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(e.trail.x, e.trail.y); ctx.lineTo(e.x, e.y); ctx.stroke(); ctx.restore(); }
      if (!m) continue;
      ctx.save();
      ctx.strokeStyle = '#8b95a1'; ctx.fillStyle = '#d9dce080'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(m.pos.x, m.pos.y, e.r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.setLineDash([2, 6]); ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(m.pos.x, m.pos.y); ctx.stroke();
      const ang = Math.atan2(m.pos.y - e.y, m.pos.x - e.x), ax = m.pos.x - Math.cos(ang) * (e.r + 4), ay = m.pos.y - Math.sin(ang) * (e.r + 4);
      ctx.setLineDash([]); ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - Math.cos(ang - .5) * 11, ay - Math.sin(ang - .5) * 11); ctx.moveTo(ax, ay); ctx.lineTo(ax - Math.cos(ang + .5) * 11, ay - Math.sin(ang + .5) * 11); ctx.stroke();
      ctx.restore();
    }
  }
  function render() {
    const scaleX = canvas.width / WIDTH;
    const scaleY = canvas.height / HEIGHT;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.save();
    if (state.screenShake > 0) { // 画面全体の揺れ：ずらした端が空かないよう、先に背景をずらさずに敷く
      ctx.drawImage(stageStillImage(), 0, 0, WIDTH, HEIGHT);
      ctx.translate((Math.random() - 0.5) * state.screenShake, (Math.random() - 0.5) * state.screenShake);
    }
    drawBackground();
    drawGimmicks();
    drawPowerShotArea(); // パワーエリアショットのエリア（このファイル末尾）
    drawFlarePillars();drawDamageLinks();
    drawLaserGens();
    drawPowerFields();
    drawTsukumoClones(); // ツクモの分身（v45・friendship3.js の (14)）
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    drawAim();
    drawMoveGhosts();
    state.enemies.forEach(drawEnemy);
    drawDamageLines();
    if(state.retreatGhost){const g=state.retreatGhost,t=g.age/1.1;ctx.save();ctx.globalAlpha=Math.max(0,1-t);ctx.translate(g.x,g.y-t*170);polygon(0,0,g.r*(1-t*.25),g.sides||8,t*2);ctx.fillStyle=g.tint||'#95aaa8';ctx.fill();ctx.fillStyle='#5e7e86';ctx.textAlign='center';ctx.font='bold 13px Arial';ctx.fillText('RETREAT',0,g.r+20);ctx.restore();}
    drawEffects();
    drawLauncherOverlay();
    drawPowerShotBall(); // パワーエリアショットの弾（このファイル末尾）
    drawVisionClones(); // ビジョンベースの分身（このファイル末尾）
    state.units.filter(unit => unit.id !== state.activeUnit).forEach(drawUnit);
    drawUnit(state.units[state.activeUnit]);
    drawPowerBaton(); // 降ってくる・渡している途中のパワーバトン（このファイル末尾）
    drawTypeAttack(); // タイプアタック（このファイル末尾）
    drawEnemyBullets();drawDirectionArrows(); // 回復弾・拡大爆破弾、ディレクションアタックの矢印（このファイル末尾）
    drawUltimateOverlay();
    drawFlareBursts();
    drawFloatingLabels();
    ctx.restore();
    ctx.restore();
    if (state.skillFlash > 0) { ctx.fillStyle = `rgba(204,245,247,${state.skillFlash * 0.23})`; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
    drawHUD();
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const bounds = canvas.getBoundingClientRect();
    canvas.width = Math.round((bounds.width || WIDTH) * dpr);
    canvas.height = Math.round((bounds.height || HEIGHT) * dpr);
    render();
  }

  // 描く回数（12/22 電池対策）：最大60fps（12/23：狙いを考えている間と決着後も30fpsに落とさず60fps）。一時停止中は最初の1回だけ描く
  const BATTLE_FPS = 60;
  let frameSlot = 0, pausedDrawn = false; // frameSlot＝直前に描いたコマの予定時刻
  function battleFrame(timestamp) {
    if (state.paused) {
      previousTime = timestamp;
      if (!pausedDrawn) { render(); pausedDrawn = true; }
      return;
    }
    pausedDrawn = false;
    // 予定時刻から数えて間引くので、75・90・120・144Hz の画面でも平均が上限を超えない（1.5ミリ秒は画面側の時刻のぶれ）
    const step = 1000 / BATTLE_FPS, late = timestamp - frameSlot - step;
    if (late < -1.5) return;
    frameSlot = late <= 1.5 || late > step ? timestamp : timestamp - late;
    const dt = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.035) : 0;
    previousTime = timestamp;
    update(dt);
    render();
  }

  function frame(timestamp) {
    if (screen === 'battle') battleFrame(timestamp);
    else previousTime = timestamp;
    requestAnimationFrame(frame);
  }

// 感電状態・感電キラーの描画
const oldElectricEnemy=drawEnemy;
drawEnemy=function(e){oldElectricEnemy(e);if(!e.alive||!(e.shockTurns>0))return;drawShockStatus(e);};
function drawShockStatus(e){
 ctx.save();const t=state.clock,seed=Math.floor(t*12),r=e.r;
 // Broken electric arcs instead of poison bubbles. Keep the status badge below-right.
 for(let i=0;i<4;i++){const a=i*TAU/4+.25;const p={x:e.x+Math.cos(a)*(r+3),y:e.y+Math.sin(a)*(r+3)},q={x:e.x+Math.cos(a+.55)*(r+6),y:e.y+Math.sin(a+.55)*(r+6)};ctx.globalAlpha=.25;revisedLightning(p,q,'#14a9ee',seed+i,6);ctx.globalAlpha=.95;revisedLightning(p,q,'#56cfff',seed+i,2);}
 const x=clamp(e.x+r*.65,FIELD.left+26,FIELD.right-26),y=clamp(e.y+r*.65,FIELD.top+14,FIELD.bottom-14);
 ctx.globalAlpha=1;ctx.fillStyle='#103c5b';ctx.fillRect(x-11,y-11,22,22);ctx.strokeStyle='#68e4ff';ctx.lineWidth=1;ctx.strokeRect(x-11,y-11,22,22);
 ctx.fillStyle='#fff36b';ctx.beginPath();ctx.moveTo(x+1,y-8);ctx.lineTo(x-6,y+1);ctx.lineTo(x,y+1);ctx.lineTo(x-3,y+8);ctx.lineTo(x+6,y-2);ctx.lineTo(x,y-2);ctx.closePath();ctx.fill();ctx.restore();
}
// 火炎状態（v25）：体の下のあたりから火の粉がゆらゆらと立ちのぼる軽いエフェクト＋左下に炎のバッジ
const oldBurnEnemy=drawEnemy;
drawEnemy=function(e){oldBurnEnemy(e);if(!e.alive||!(e.burnTurns>0))return;drawBurnStatus(e);};
function burnBadgeFlame(x,y,h,w){
 ctx.fillStyle='#ff6a2a';ctx.beginPath();ctx.moveTo(x-w,y);ctx.quadraticCurveTo(x-w*1.05,y-h*.55,x,y-h);ctx.quadraticCurveTo(x+w*1.05,y-h*.55,x+w,y);ctx.closePath();ctx.fill();
 ctx.fillStyle='#ffd060';ctx.beginPath();ctx.moveTo(x-w*.5,y);ctx.quadraticCurveTo(x-w*.55,y-h*.4,x,y-h*.62);ctx.quadraticCurveTo(x+w*.55,y-h*.4,x+w*.5,y);ctx.closePath();ctx.fill();
}
function drawBurnStatus(e){
 // 体の下のあたりから、小さな火の粉が左右にゆらゆら揺れながら上へ立ちのぼる（数は控えめ）
 ctx.save();const t=state.clock,r=e.r,n=r>60?8:5,seed=e.burnSeed??=Math.random()*97+1.7;
 ctx.lineCap='round';
 for(let i=0;i<n;i++){
  const life=.9+flareRand(seed,i)*.5,clock=t+flareRand(seed,i+20)*life,cycle=Math.floor(clock/life),u=(clock%life)/life;
  const sx=e.x+(flareRand(seed+cycle,i+40)-.5)*r*1.6,sy=e.y+r*(.6+.35*flareRand(seed+cycle,i+60)),rise=(r*1.1+50)*(.7+.5*flareRand(seed+cycle,i+80));
  const ph=flareRand(seed,i+100)*TAU,amp=4+5*flareRand(seed,i+120);
  const x=sx+Math.sin(ph+u*7)*amp*u,y=sy-rise*u,vx=Math.cos(ph+u*7)*amp*7/life,vy=-rise/life,len=Math.hypot(vx,vy)||1,tail=4+3*(1-u);
  const tx=x-vx/len*tail,ty=y-vy/len*tail,a=Math.min(1,u*6)*(1-u);
  ctx.globalAlpha=a*.4;ctx.strokeStyle='#ff8a3a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke(); // にじみ
  ctx.globalAlpha=a;ctx.strokeStyle=u<.35?'#ff9a1e':u<.7?'#f06a18':'#d8401a';ctx.lineWidth=3.2*(1-u*.35);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();
  ctx.fillStyle='#fff8e8';ctx.beginPath();ctx.arc(x,y,1.2,0,TAU);ctx.fill(); // 火の粉の芯
 }
 const x=clamp(e.x-r*.65,FIELD.left+26,FIELD.right-26),y=clamp(e.y+r*.65,FIELD.top+14,FIELD.bottom-14);
 ctx.globalAlpha=1;ctx.fillStyle='#5b1d0c';ctx.fillRect(x-11,y-11,22,22);ctx.strokeStyle='#ff9a4a';ctx.lineWidth=1;ctx.strokeRect(x-11,y-11,22,22);
 burnBadgeFlame(x,y+8,15,5);ctx.restore();
}
function drawShockKiller(e){
 ctx.save();const p=e.age/e.life,fade=1-p,seed=Math.floor(e.age*28),reach=e.r+30+p*35;ctx.globalAlpha=fade;
 for(let i=0;i<6;i++){const a=i*TAU/6+.2,from={x:e.x+Math.cos(a)*reach,y:e.y+Math.sin(a)*reach},to={x:e.x+Math.cos(a+2)*8,y:e.y+Math.sin(a+2)*8};ctx.globalAlpha=fade*.25;revisedLightning(from,to,'#24c4ff',seed+i,9);ctx.globalAlpha=fade;revisedLightning(from,to,i%2?'#ffffff':'#fff17a',seed+i,2.3);}
 ctx.globalAlpha=fade;ctx.strokeStyle='#64ddff';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=6;i++){const a=i*TAU/6,r=e.r+12+p*24;if(i)ctx.lineTo(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r);else ctx.moveTo(e.x+r,e.y);}ctx.stroke();
 ctx.restore();
}
// 爆発の放射グラデーション（中心＝色、外周＝透明）を色・半径ごとにキャッシュした画像。高DPIでもぼけないよう2倍の解像度で作る
const EXPLOSION_SPRITES=new Map();
function explosionSprite(color,radius){
 const key=color+'|'+Math.round(radius);let c=EXPLOSION_SPRITES.get(key);if(c)return c;
 const scale=2,size=Math.ceil(radius*2*scale);c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d'),h=size/2,grad=g.createRadialGradient(h,h,0,h,h,h);grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
 g.fillStyle=grad;g.beginPath();g.arc(h,h,h,0,TAU);g.fill();
 if(EXPLOSION_SPRITES.size>200)EXPLOSION_SPRITES.clear();EXPLOSION_SPRITES.set(key,c);return c;
}
// フォトンギフト：友情を発動した味方から手番キャラへ、光るフォトン（ひし形）が飛んでいく
function drawPhotonGift(e){
 const k=clamp(e.age/e.life,0,1),ease=1-(1-k)**3,t=e.target,x=e.x+(t.x-e.x)*ease,y=e.y+(t.y-e.y)*ease-Math.sin(k*Math.PI)*40;
 ctx.save();ctx.globalAlpha=1-Math.max(0,k-.8)*5;
 ctx.save();ctx.translate(x,y);pasteGlow('photon',[-10,-10,20,20],'#f5c84f',14,g=>{polygon(0,0,9,4,-Math.PI/2,g);g.fill();});ctx.restore();
 ctx.fillStyle='#f5c84f';ctx.strokeStyle='#a58123';ctx.lineWidth=1.5;polygon(x,y,9,4);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff';polygon(x,y-1,3.5,4);ctx.fill();ctx.restore();
}
// プラズマ：味方同士を結ぶ電撃線。ギザギザの稲妻（毎フレーム揺らぐ）・枝分かれ・両端のスパーク・
// 通り過ぎた位置に残る残影で「痺れる」見た目にする。ダメージ判定は attacks.js の updatePlasma（直線）のまま。
const PLASMA_FX={ghostInterval:.045,ghostLife:.32,ghostMax:9,frameRate:30,wave:46,flow:14,sparkGap:58,sparkSpeed:420};
function plasmaRand(seed){const s=Math.sin(seed*12.9898)*43758.5453;return s-Math.floor(s);}
// 2点間のジグザグ折れ線（端点は固定）。amp=最大の振れ幅
function plasmaBoltPoints(a,b,seed,amp,steps){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,n=steps??Math.max(4,Math.round(len/26)),pts=[{x:a.x,y:a.y}];
 for(let i=1;i<n;i++){const d=i/n,o=(plasmaRand(seed+i*7.13)-.5)*2*amp*Math.sin(d*Math.PI)**.6;pts.push({x:a.x+dx*d+nx*o,y:a.y+dy*d+ny*o});}
 pts.push({x:b.x,y:b.y});return pts;
}
function strokePlasmaPaths(paths,color,width,alpha){
 ctx.beginPath();for(const pts of paths){ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);}
 for(const [w,al,c] of [[width*2.6,.16,color],[width,.9,color],[Math.max(1.2,width*.3),.95,'#ffffff']]){ctx.lineWidth=w;ctx.globalAlpha=alpha*al;ctx.strokeStyle=c;ctx.stroke();}
}
function plasmaBolts(a,b,seed,width){
 const len=Math.hypot(b.x-a.x,b.y-a.y);if(len<4)return [];
 const amp=Math.min(22,6+len*.045),main=plasmaBoltPoints(a,b,seed,amp),second=plasmaBoltPoints(a,b,seed+91.7,amp*.65),paths=[main,second];
 // 枝分かれ：主線の途中から短い稲妻が飛び出す
 for(let k=0;k<3;k++){const idx=1+Math.floor(plasmaRand(seed+k*31.1)*(main.length-2));const p=main[idx];if(!p)continue;
  const ang=Math.atan2(b.y-a.y,b.x-a.x)+(plasmaRand(seed+k*5.7)<.5?1:-1)*(.5+plasmaRand(seed+k*3.3)*.7),bl=18+plasmaRand(seed+k*9.1)*26;
  paths.push(plasmaBoltPoints(p,{x:p.x+Math.cos(ang)*bl,y:p.y+Math.sin(ang)*bl},seed+k*17,5,3));}
 return paths;
}
// プラズマ本体（v19 で刷新）：光の管（外側の発光帯→色の帯→白い芯）に、2本の螺旋の電流が絡みつきながら流れる。
// その上を細かい稲妻が走り、光の粒が線に沿って流れる。両端（味方の位置）には電極の光球。ハイプラズマ（friendship2.js）も同じ描画を太さを変えて使う。
// nodes：電極の光球を描く位置（既定は両端）。
function plasmaHelixPoints(a,b,amp,wave,phase){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,nx=-uy,ny=ux,n=Math.max(6,Math.ceil(len/7)),pts=[];
 for(let i=0;i<=n;i++){const d=i/n*len,env=clamp(Math.min(d,len-d)/18,0,1),o=Math.sin(d/wave*TAU-phase)*amp*env;pts.push({x:a.x+ux*d+nx*o,y:a.y+uy*d+ny*o});}
 return pts;
}
function drawPlasmaBeam(a,b,color,w,seed=0,nodes=[a,b]){
 const t=state.clock??performance.now()/1000,frame=Math.floor(t*PLASMA_FX.frameRate),flicker=.78+.22*plasmaRand(frame*1.7+seed),len=Math.hypot(b.x-a.x,b.y-a.y);
 if(len<2)return;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const line=(width,alpha,c)=>{ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.strokeStyle=c;ctx.stroke();};
 line(w*3.6,.13,color);line(w*1.8,.42*flicker,color);
 // 2本の螺旋の電流（逆位相）。位相が流れて、電流が手番キャラ側へ進んで見える
 const amp=w*(1.05+.22*Math.sin(t*9+seed)),phase=t*PLASMA_FX.flow+seed;
 strokePlasmaPaths([plasmaHelixPoints(a,b,amp,PLASMA_FX.wave,phase),plasmaHelixPoints(a,b,amp,PLASMA_FX.wave,phase+Math.PI)],color,Math.max(1.5,w*.3),.95);
 line(w*.6,.95,'#ffffff');
 // 細かい稲妻
 strokePlasmaPaths(plasmaBolts(a,b,frame*13.37+seed*3,w*.4),color,Math.max(1.1,w*.24),.6*flicker);
 // 流れる光の粒
 ctx.fillStyle='#ffffff';ctx.globalAlpha=.9;
 const gap=PLASMA_FX.sparkGap,shift=(t*PLASMA_FX.sparkSpeed+seed*37)%gap;
 ctx.beginPath();for(let d=shift;d<len;d+=gap){const x=a.x+(b.x-a.x)*d/len,y=a.y+(b.y-a.y)*d/len,r=w*.26+1;ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU);}ctx.fill();
 // 電極の光球（回転する切れ目入りのリング）
 for(const [i,p] of nodes.entries()){
  const R=w*1.15+5;ctx.globalAlpha=.35*flicker;ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,R*1.5,0,TAU);ctx.fill();
  ctx.globalAlpha=.95;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(p.x,p.y,R*.55,0,TAU);ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=2;for(let k=0;k<3;k++){const a0=t*7*(i?-1:1)+k*TAU/3;ctx.beginPath();ctx.arc(p.x,p.y,R,a0,a0+1.4);ctx.stroke();}
 }
 ctx.restore();
}
function drawPlasmaEffect(effect){
 const a=effect.source,b=effect.carrier,t=state.clock??performance.now()/1000,frame=Math.floor(t*PLASMA_FX.frameRate),w=effect.width;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 // 残影：古いものほど薄く・細く
 for(const g of effect.ghosts||[]){const k=clamp(g.life/PLASMA_FX.ghostLife,0,1);strokePlasmaPaths([plasmaBoltPoints(g.a,g.b,g.seed,10)],effect.color,w*.55*(.5+k*.5),.42*k*k);}
 ctx.restore();
 drawPlasmaBeam(a,b,effect.color,w,(effect.source?.id??0)*3);
 drawPlasmaShocks(a,b,effect.color,w,frame);
}
// 線に触れている敵は感電：体のまわりに小さな稲妻が走る
function drawPlasmaShocks(a,b,color,w,frame){
 const flicker=.75+.25*plasmaRand(frame*1.7);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const enemy of state.enemies){
  if(!enemy.alive||enemy.transparent||enemyGap(enemy,a,b)>w/2)continue;const er=enemy.r||30,paths=[];
  for(let i=0;i<4;i++){const ang=plasmaRand(frame*3.1+i*2.7+enemy.id)*TAU,ang2=ang+.6+plasmaRand(frame+i)*.8;paths.push(plasmaBoltPoints({x:enemy.x+Math.cos(ang)*er*.75,y:enemy.y+Math.sin(ang)*er*.75},{x:enemy.x+Math.cos(ang2)*er*1.12,y:enemy.y+Math.sin(ang2)*er*1.12},frame*7+i*13+enemy.id,7,4));}
  strokePlasmaPaths(paths,color,2.2,.9*flicker);
 }
 ctx.restore();
}

// Electric fan: stepped branching discharges, white-hot cores and a jagged advancing front.
// Batch paths and avoid per-bolt blur. Damage/angle/range remain in updateNewCombo.
function drawThunderWave(e){
 const progress=clamp(e.age/.95,0,1),fade=clamp((.95-e.age)/.28,0,1),r=Math.max(0,e.radius),frame=Math.floor(e.age*22);
 if(r<1||fade<=0)return;
 if(e.thunderFrame!==frame){
  e.thunderFrame=frame;e.thunderPaths=[];
  for(let i=0;i<9;i++){
   const angle=-Math.PI/3+i*Math.PI/12,pts=[{x:0,y:0}];
   for(let j=1;j<=9;j++){const d=j/9,w=j===9?0:Math.sin(i*37+j*19+frame*11)*.045*Math.sin(j/9*Math.PI);pts.push({x:Math.cos(angle)*d-Math.sin(angle)*w,y:Math.sin(angle)*d+Math.cos(angle)*w});}
   e.thunderPaths.push(pts);
   for(const j of [4,7]){const p=pts[j],sign=(i+j)%2?1:-1,a=angle+sign*.35,branch=[p];for(let k=1;k<=3;k++){const d=k*.055,w=Math.sin(i*13+j*7+k*17+frame)*.018;branch.push({x:p.x+Math.cos(a)*d-Math.sin(a)*w,y:p.y+Math.sin(a)*d+Math.cos(a)*w});}e.thunderPaths.push(branch);}
  }
 }
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.angle);ctx.shadowBlur=0;ctx.lineJoin='miter';ctx.lineCap='round';
 // A faint fan keeps the attack area readable beneath the forks.
 ctx.globalAlpha=fade*.045;ctx.fillStyle=e.color;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,-Math.PI/3,Math.PI/3);ctx.closePath();ctx.fill();
 ctx.beginPath();for(const pts of e.thunderPaths){ctx.moveTo(pts[0].x*r,pts[0].y*r);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x*r,pts[i].y*r);}
 const flash=.78+.22*Math.sin(frame*2.7);
 for(const [width,alpha,color] of [[9,.13,e.color],[3.5,.85,e.color],[1.15,.95,'#ffffff']]){ctx.lineWidth=width;ctx.globalAlpha=fade*alpha*flash;ctx.strokeStyle=color;ctx.stroke();}
 // Broken lightning crest and tiny T-shaped sparks ride the leading edge.
 ctx.beginPath();for(let i=0;i<=36;i++){const a=-Math.PI/3+i*Math.PI/54,rr=r-(i%3===0?0:6+Math.abs(Math.sin(i*19+frame))*10),x=Math.cos(a)*rr,y=Math.sin(a)*rr;if(i%9===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
 ctx.strokeStyle=e.color;ctx.globalAlpha=fade*.8;ctx.lineWidth=2.5;ctx.stroke();
 ctx.beginPath();for(let i=0;i<9;i++){const a=-Math.PI/3+i*Math.PI/12,x=Math.cos(a)*r,y=Math.sin(a)*r,d=3+(i+frame)%4;ctx.moveTo(x-d,y);ctx.lineTo(x+d,y);ctx.moveTo(x,y-d);ctx.lineTo(x,y+d);}
 ctx.strokeStyle='#ffffff';ctx.globalAlpha=fade*.9;ctx.lineWidth=1.5;ctx.stroke();
 // Short origin flash fades before the advancing bolts dominate.
 ctx.globalAlpha=fade*clamp(1-progress*3,0,1);ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(0,0,5+Math.sin(progress*Math.PI)*8,0,TAU);ctx.fill();ctx.restore();
}

function drawDamageLinks(){
 const nodes=state.enemies.filter(e=>e.alive&&!e.transparent&&e.damageLink),linked=nodes.filter(e=>state.damageLinks?.has(e.id));
 ctx.save();ctx.strokeStyle='#6ddce6';ctx.lineWidth=1.5;ctx.globalAlpha=.48;
 for(let i=1;i<linked.length;i++){ctx.beginPath();ctx.moveTo(linked[i-1].x,linked[i-1].y);ctx.lineTo(linked[i].x,linked[i].y);ctx.stroke();}
 for(const e of nodes){
  ctx.save();ctx.translate(e.x,e.y);const active=linked.includes(e);ctx.globalAlpha=active?.95:.6;ctx.lineWidth=active?3:1.5;
  enemyPath(e,e.r+7,-Math.PI/2+Math.sin(state.clock*1.4+e.rotation)*.035+(e.sides===4?Math.PI/4:0));ctx.stroke();
  if(active){ctx.fillStyle='#31a8b9';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.beginPath();ctx.arc(e.r*.8,e.r*.72,9,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(linked.length,e.r*.8,e.r*.72+3);}
  ctx.restore();
 }ctx.restore();
}
// ---------------------------------------------------------------------------
// フレアピラー：回転する魔法陣風の円（重力バリアと同じ意匠）＋蒸気機関車の煙のように勢いよく噴き出す青い火柱
// 判定・カウント・ダメージの処理は enemy-gimmicks.js。ここは見た目だけ。
// ---------------------------------------------------------------------------
const FLARE_IDLE=[68,197,236],FLARE_IDLE_LIGHT=[196,246,255],FLARE_RED=[240,85,42],FLARE_RED_LIGHT=[255,216,176];
const FLARE_ERUPT_TIME=1.2; // 噴出の見た目の長さ（age .3 から 1.5 まで）
function flareRand(seed,i){const x=Math.sin(seed*12.9898+i*78.233)*43758.5453;return x-Math.floor(x);}
function flareRgba(c,a){return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';}
function drawFlarePillars(points=[...(state.flarePillars||[]),...(state.flareBursts||[])],color=null,{hideCount=false,redOnEruption=false}={}){
 const t=state.clock;
 for(const p of points){
  const triggered=p.age!==undefined,red=triggered&&p.age>=(redOnEruption?.3:0),charge=red?clamp(p.age/.3,0,1):0;
  const custom=color&&!(redOnEruption&&red),c=custom?color.match(/\w\w/g).map(v=>parseInt(v,16)):(red?FLARE_RED:FLARE_IDLE),light=custom?c.map(v=>Math.round(v+(255-v)*.55)):(red?FLARE_RED_LIGHT:FLARE_IDLE_LIGHT),seed=p.x*.013+p.y*.007,r=p.r;
  const spin=t*(.35+(red?1.2+charge*5:0)),life=triggered&&p.age>1.05?1-clamp((p.age-1.05)/.45,0,1):1;
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(1,.8);ctx.globalAlpha=life;ctx.lineCap='round';
  // 面（縁へ向かって濃くなるグラデーション）と外周の二重リングは1枚の画像（12/23）。溜めの濃さは4段階
  const level=Math.round(charge*4)/4,hex=flareRgba(c,1);
  ctx.save();ctx.scale(1,1.25);
  pasteBody('flareCircle'+r+hex+red+level,[-r-3,-r*.8-3,r*2+6,r*1.6+6],g=>{
   g.scale(1,.8);const field=g.createRadialGradient(0,0,0,0,0,r);
   field.addColorStop(0,flareRgba(c,red?.2+.32*level:.05));field.addColorStop(.7,flareRgba(c,.08));field.addColorStop(.94,flareRgba(c,.26));field.addColorStop(1,flareRgba(c,.5));
   g.fillStyle=field;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
   g.strokeStyle=flareRgba(c,.95);g.lineWidth=red?4.5:2.6;g.stroke();
   g.strokeStyle=flareRgba(c,.45);g.lineWidth=1.2;g.beginPath();g.arc(0,0,r-9,0,TAU);g.stroke();
  });
  ctx.restore();
  // 波紋：中心から外へ広がる
  for(let k=0;k<2;k++){const u=(t*(red?1.4:.45)+seed+k*.5)%1;ctx.strokeStyle=flareRgba(c,(1-u)*.3);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*(.15+.8*u),0,TAU);ctx.stroke();}
  // 回転する弧と菱形（重力バリアと同じ意匠）
  ctx.save();ctx.rotate(spin);ctx.strokeStyle=flareRgba(light,.9);ctx.lineWidth=red?5:3.4;ctx.fillStyle=flareRgba(light,.95);
  strokeArcs(6,Math.max(1,r-5),0,.62);fillStuds(6,r-5,3.6);
  ctx.restore();
  // 内側の逆回転リング：4分割の弧と目盛
  ctx.save();ctx.rotate(-spin*1.4);ctx.strokeStyle=flareRgba(c,.8);ctx.lineWidth=2.2;strokeArcs(4,r*.64,.12,1.18);
  ctx.lineWidth=1.4;ctx.beginPath();
  for(let i=1;i<=24;i++){const a=i*TAU/24,x=Math.cos(a),y=Math.sin(a),q=r*.52+(i%6?4:8);ctx.moveTo(x*r*.52,y*r*.52);ctx.lineTo(x*q,y*q);}
  ctx.stroke();ctx.restore();
  // 中心：回転する開いた輪と、カウントを示す札
  ctx.save();ctx.rotate(spin*2.2);ctx.strokeStyle=flareRgba(light,.95);ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(0,0,23,.5,TAU-.35);ctx.stroke();ctx.restore();
  ctx.scale(1,1.25);
  if(!hideCount){
  ctx.fillStyle='rgba(10,25,50,.72)';ctx.strokeStyle=flareRgba(light,.95);ctx.lineWidth=2;
  ctx.beginPath();ctx.rect(5,3,20,20);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.fillText(triggered?0:(p.remaining??'待'),15,18);
  }
  ctx.restore();
 }
}
// 火柱は毎フレーム描く（12/23 のコマ画像化は、カイの指定で 12/26 に元へ戻した。軽くするために画像化しないこと）
function drawFlareBursts(bursts=state.flareBursts||[],color=null){
 const tint=hex=>{if(!color)return hex;const rgb=color.match(/\w\w/g).map(v=>parseInt(v,16)),src=hex.slice(1,7).match(/../g).map(v=>parseInt(v,16)),white=Math.min(...src)/255;return "#"+rgb.map(v=>Math.round(v*(1-white)+255*white).toString(16).padStart(2,"0")).join("")+hex.slice(7);};
 const charging=bursts.filter(p=>p.age>=0&&p.age<.3),active=bursts.filter(p=>p.age>=.3);
 if(!charging.length&&!active.length)return;
 // 小さなスプライトをキャッシュして、複数の噴出でも軽く描く（背景が明るいので加算合成は使わず、色の付いた炎で見せる）
 const glowSprite=(key,stops)=>cinematicBitmap(key,96,96,1,g=>{const grad=g.createRadialGradient(48,48,1,48,48,47);stops.forEach(([o,col])=>grad.addColorStop(o,col));g.fillStyle=grad;g.fillRect(0,0,96,96);});
 const glow=glowSprite('flare-glow'+(color||''),[[0,tint('#ffffffff')],[.3,tint('#b8f2ffcc')],[.65,tint('#4fc8f090')],[1,tint('#2a9ee000')]]);
 const warm=glowSprite('flare-glow-warm'+(color||''),[[0,tint('#fff2d8ff')],[.35,tint('#ffb878c0')],[.7,tint('#f06a3070')],[1,tint('#f0552a00')]]);
 // 炎の舌：下が白く熱く、上へ向かって青く細くなる雫形（内側にさらに明るい芯）
 const tongue=cinematicBitmap('flare-tongue'+(color||''),64,160,1,g=>{
  const flame=(sx,sy)=>{g.save();g.translate(32,158);g.scale(sx,sy);g.translate(-32,-158);g.beginPath();g.moveTo(32,158);g.bezierCurveTo(4,122,12,82,29,42);g.bezierCurveTo(32,26,35,12,32,1);g.bezierCurveTo(41,18,52,60,58,110);g.bezierCurveTo(60,142,47,158,32,158);g.closePath();};
  let gr=g.createLinearGradient(0,158,0,0);gr.addColorStop(0,tint('#eafcffff'));gr.addColorStop(.35,tint('#6fd2f8f0'));gr.addColorStop(.75,tint('#2f8fe0c8'));gr.addColorStop(1,tint('#2a7fe000'));
  flame(1,1);g.fillStyle=gr;g.fill();g.restore();
  gr=g.createLinearGradient(0,158,0,30);gr.addColorStop(0,tint('#ffffffff'));gr.addColorStop(.6,tint('#d4f7ffe6'));gr.addColorStop(1,tint('#a0e8fb00'));
  flame(.46,.7);g.fillStyle=gr;g.fill();g.restore();
 });
 // 溜め：円が赤く染まり、橙色の光の柱と火の粉が立ち上がる
 for(const p of charging){
  const k=p.age/.3,seed=p.x*.013+p.y*.007,h=140+180*k;
  ctx.save();ctx.translate(p.x,p.y);
  ctx.globalAlpha=.75*k;ctx.drawImage(warm,-p.r*.55*k,-h*1.05,p.r*1.1*k,h*1.15);
  ctx.fillStyle=tint('#ff9a50');
  for(let i=0;i<12;i++){ctx.globalAlpha=.85*k;ctx.fillRect((flareRand(seed,i+20)-.5)*p.r*1.4,-((p.age*2.2+flareRand(seed,i))%1)*h,2.5,6);}
  ctx.restore();
 }
 for(const p of active){
  const t=p.age-.3,seed=p.x*.013+p.y*.007,fade=clamp((FLARE_ERUPT_TIME-t)/.4,0,1);
  const rise=1-Math.pow(1-clamp(t/.11,0,1),3),H=(560+p.r*1.2)*rise,flick=1+.06*Math.sin(t*47+seed);
  ctx.save();ctx.translate(p.x,p.y);
  // 噴き出した瞬間の閃光
  if(t<.2){ctx.globalAlpha=.24*(1-t/.2);ctx.fillStyle=tint('#bfeaff');ctx.fillRect(-p.x,-p.y,WIDTH,HEIGHT);}
  // 足元の光と衝撃波
  ctx.save();ctx.scale(1,.8);
  const b=1.15+t*.45;ctx.globalAlpha=fade*clamp(1.1-t*1.3,0,1);ctx.drawImage(glow,-p.r*b,-p.r*b,p.r*b*2,p.r*b*2);
  for(const k of [0,.1]){const u=clamp((t-k)/.5,0,1);if(u<=0||u>=1)continue;ctx.globalAlpha=(1-u)*.9;ctx.strokeStyle=k?tint('#ff9a60'):tint('#48c4ee');ctx.lineWidth=7*(1-u)+1.5;ctx.beginPath();ctx.arc(0,0,p.r*(1+u*1.5),0,TAU);ctx.stroke();}
  ctx.restore();
  // 火柱の本体：円の幅のまま真っ直ぐ天へ伸びる、縁が激しく揺らぐ炎の柱。幅違いを重ねて青→水色→白の温度差を出す
  const edge=(side,f,wBase)=>{const w=wBase*(1-.3*f)*(1+.1*Math.sin(f*13-t*34+side*2)+.06*Math.sin(f*29-t*52));return side*w+Math.sin(f*8-t*21)*p.r*.05;};
  const column=(wScale,top,colors,alpha)=>{
   const hh=H*top,grad=ctx.createLinearGradient(0,0,0,-Math.max(1,hh));colors.forEach(([o,col])=>grad.addColorStop(o,col));
   ctx.globalAlpha=alpha*fade;ctx.fillStyle=grad;ctx.beginPath();
   for(let i=0;i<=24;i++){const f=i/24,x=edge(-1,f,p.r*.62*wScale*flick),y=-hh*f;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
   for(let i=24;i>=0;i--){const f=i/24;ctx.lineTo(edge(1,f,p.r*.62*wScale*flick),-hh*f);}
   ctx.closePath();ctx.fill();
  };
  column(1.12,.96,[[0,tint('#2f8fe0')],[.5,tint('#3c9ee8c0')],[1,tint('#3c9ee800')]],.5);
  column(.86,1,[[0,tint('#7fdcf8')],[.55,tint('#58c4f2b0')],[1,tint('#58c4f200')]],.62);
  column(.58,.92,[[0,tint('#d8f8ff')],[.5,tint('#9fe6fbc0')],[1,tint('#9fe6fb00')]],.8);
  column(.3,.78,[[0,tint('#ffffff')],[.5,tint('#f0fdffd0')],[1,tint('#f0fdff00')]],.95);
  // 柱の根元：円の面から立ち上がるように、楕円の光で底を丸く塞ぐ
  ctx.save();ctx.scale(1,.3);
  const cap=ctx.createRadialGradient(0,0,0,0,0,p.r*.72*flick);cap.addColorStop(0,tint('#ffffff'));cap.addColorStop(.55,tint('#9fe6fb'));cap.addColorStop(1,tint('#3c9ee800'));
  ctx.globalAlpha=fade*.95;ctx.fillStyle=cap;ctx.beginPath();ctx.arc(0,0,p.r*.72*flick,0,TAU);ctx.fill();ctx.restore();
  // 炎の舌：次々と根元から湧き上がり、激しく揺れながら天へ駆け上がる
  for(let i=0;i<44;i++){
   const rnd=flareRand(seed,i),rnd2=flareRand(seed,i+100),rnd3=flareRand(seed,i+200),life=.5+rnd2*.35,age=((t-rnd*.2)%life+life)%life/life;
   if(t<rnd*.2||t>FLARE_ERUPT_TIME-.25+rnd*.1)continue;
   const reach=H*(.45+.55*rnd3),y=-age*reach,w=p.r*(.3+.22*rnd)*(1-age*.5),l=p.r*(1.5+1.5*rnd2)*(1-age*.35);
   const x=(rnd-.5)*p.r*1.0*(1-age*.2)+Math.sin(t*14+i)*p.r*.05;
   ctx.globalAlpha=Math.min(1,age*10)*(1-Math.pow(age,2.2))*.9*fade;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*11+i*1.9)*.1+(x/p.r)*.06);if(tongue)ctx.drawImage(tongue,-w,-l,w*2,l);ctx.restore();
  }
  // 柱の根元と頂点の光
  for(let i=0;i<3;i++){const R=p.r*(.7-i*.12);ctx.globalAlpha=fade*.55*(1-i/4);ctx.drawImage(glow,-R,-R*.45,R*2,R*.9);}
  // 立ち上る熱気（ごくわずかな煙）
  for(let i=0;i<10;i++){
   const a=t-.12-i*.05,rnd=flareRand(seed,i+600);if(a<0||a>.6)continue;
   const u=a/.6,R=p.r*(.3+.35*u);ctx.globalAlpha=(1-u)*.25*fade;ctx.drawImage(glow,(rnd-.5)*p.r*.6-R,-H*(.3+.6*u)-R,R*2,R*2);
  }
  // 火の粉：柱に沿って噴き上がる
  for(let i=0;i<60;i++){
   const a=t-flareRand(seed,i+300)*.5,sp=700+flareRand(seed,i+400)*700;if(a<0||a>.8)continue;
   ctx.globalAlpha=(1-a/.8)*fade;ctx.fillStyle=i%3?tint('#38b8e8'):tint('#ffffff');
   ctx.fillRect((flareRand(seed,i+500)-.5)*p.r*1.25*(1+a*.4),-sp*a,2.4,4+sp*.012);
  }
  ctx.restore();
 }
}

// ===========================================================================
// パネル系ギミックの描画：加速・ハート・剣・撃種加速パネル（旧 panels.js）とランチャーパネル（旧 launcher.js）。処理は simulation.js の末尾。v17で統合
// ===========================================================================
// ---- 共通：光るパネル ----
// 色セット：main=発光色, deep=アイコンの濃い色, core=アイコン中心の明るい色, label=ラベル文字色
const PANEL_GLOW={
  boost:{main:'#3ee08f',deep:'#13834f',core:'#d8ffe9',label:'#1f8a5b'},
  heart:{main:'#ff6f96',deep:'#c93a64',core:'#ffd0dc',label:'#bd4a74'}, // v22：中心が明るすぎたので白い芯をやめ、他パネルと同じ淡い芯に
  sword:{main:'#ffc83d',deep:'#b07a12',core:'#fff6cf',label:'#9a6a14'},
  red:{main:'#ff5a3c',deep:'#c42a18',core:'#ffe1cf',label:'#c43a35'},
  blue:{main:'#3f9bff',deep:'#1a4fc4',core:'#d8ecff',label:'#2c62c0'},
};
// 未使用パネルの台座色（白に近い薄いグレー）。使用済み（dim）と darkBase 指定のパネルは従来の濃いグレーのまま（ランチャーパネルも v15 から薄いグレー）
const PANEL_BASE_LIGHT='#e6e8ec';
const panelClock=()=>state.clock??performance.now()/1000;

// 台座：枠なしの四角いくぼみ。発光色が中心からにじみ、縁が光る
function panelTile(r,col,dim){
  if(!dim)pasteGlow('tile'+r,[-r,-r,r*2,r*2],col.main,16,g=>{g.beginPath();g.roundRect(-r,-r,r*2,r*2,4);g.fill();});
  const base=dim||col.darkBase?'#1d1f24':PANEL_BASE_LIGHT;
  ctx.fillStyle=base;ctx.beginPath();ctx.roundRect(-r,-r,r*2,r*2,4);ctx.fill();
  const rg=ctx.createRadialGradient(0,0,r*.15,0,0,r*1.4);
  rg.addColorStop(0,dim?'#3a3d44':col.main+(col.darkBase?'88':'55'));rg.addColorStop(.55,dim?'#2b2d33':col.darkBase?col.deep+'66':col.main+'22');rg.addColorStop(1,base);
  ctx.fillStyle=rg;ctx.beginPath();ctx.roundRect(-r,-r,r*2,r*2,4);ctx.fill();
  ctx.strokeStyle=dim?'#55595f':col.main;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-r+1,-r+1,r*2-2,r*2-2,3);ctx.stroke();
}

// アイコンを光らせて描く：path() でパスを作り、外側のにじみ→本体のグラデ→中心の明るい芯の順に重ねる
function panelGlowIcon(path,s,col,dim,pulse=1){
  ctx.save();ctx.scale(s*pulse,s*pulse);
  if(dim){path();ctx.fillStyle='#6b6f77';ctx.fill();ctx.restore();return;}
  const glow=(color,blur)=>pasteGlow(path.name,[-22,-22,44,44],color,blur,g=>{path(g);g.fill();},{k:s});
  glow(col.main,16);path();ctx.fillStyle=col.main;ctx.fill();
  glow(col.core,6);
  const g=ctx.createRadialGradient(0,-2,1,0,0,16);g.addColorStop(0,col.core);g.addColorStop(col.whiteCore?.62:.5,col.whiteCore?col.core:col.main);g.addColorStop(col.whiteCore?.8:.5,col.main);g.addColorStop(1,col.deep);
  path();ctx.fillStyle=g;ctx.fill();
  ctx.lineWidth=1.2/s;ctx.strokeStyle=col.core+'cc';path();ctx.stroke();
  ctx.restore();
}

// 四角い枠（太さ3）の発光
function glowSquare(g0,color,blur,stretch=false){pasteGlow('square'+g0,[-g0-2,-g0-2,g0*2+4,g0*2+4],color,blur,g=>{g.lineWidth=3;g.strokeRect(-g0,-g0,g0*2,g0*2);},{stretch});}
function panelLabel(text,r,color){ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=color;ctx.fillText(text,0,r+13);}

// パネル1枚の共通描画：台座→アイコン→ラベル
function drawGlowPanel(p,col,icon,label,dim,seed,iconScale=1){
  const t=panelClock(),pulse=dim?1:1+Math.sin(t*3+seed)*.05;
  ctx.save();ctx.translate(p.x,p.y);
  if(dim)ctx.globalAlpha=.75;
  panelTile(p.r,col,dim);
  panelGlowIcon(icon,p.r/24*iconScale,col,dim,pulse);
  ctx.globalAlpha=1;
  panelLabel(label,p.r,dim?'#7a7f87':col.label);
  ctx.restore();
}

// ---- アイコンのパス（すべてオリジナル） ----
// 翼の付いた靴（右向き）
function shoePath(g=ctx){
  g.beginPath();
  g.moveTo(-10,-11);g.lineTo(-10,7);g.lineTo(14,7);g.quadraticCurveTo(15,-1,6,-2);g.lineTo(0,-5);g.lineTo(-2,-11);g.closePath();
  // 翼（かかと側の3枚羽）
  g.moveTo(-10,-7);g.quadraticCurveTo(-18,-14,-21,-6);g.quadraticCurveTo(-16,-7,-10,-3);
  g.moveTo(-10,-2);g.quadraticCurveTo(-19,-4,-21,2);g.quadraticCurveTo(-15,0,-10,2);
}
// ハート（角の丸い大きなハート）
function heartPath(g=ctx){g.beginPath();g.moveTo(0,14);g.bezierCurveTo(-26,-2,-14,-22,0,-9);g.bezierCurveTo(14,-22,26,-2,0,14);g.closePath();}
// 剣（上向き）
function swordPath(g=ctx){
  g.beginPath();
  g.moveTo(0,-19);g.lineTo(4.5,-13);g.lineTo(4.5,5);g.lineTo(11,5);g.lineTo(11,8.5);g.lineTo(3,8.5);g.lineTo(3,15);
  g.arc(0,16.5,3.5,-.3,Math.PI+.3);g.lineTo(-3,8.5);g.lineTo(-11,8.5);g.lineTo(-11,5);g.lineTo(-4.5,5);g.lineTo(-4.5,-13);g.closePath();
}
function drawBoostPanel(p,used){drawGlowPanel(p,PANEL_GLOW.boost,shoePath,'BOOST',used,(p.x+p.y)*.01,.95);}

function drawTypeBoostPanel(p){
  const col=PANEL_GLOW[p.color],used=state.phase==='moving'&&state.typeBoostUsed?.has(p.id);p.flash=Math.max(0,(p.flash||0)-1/60);
  if(p.flash>0){ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=p.flash;ctx.strokeStyle=col.main;ctx.lineWidth=3;const g=p.r+6;glowSquare(g,col.main,14);ctx.strokeRect(-g,-g,g*2,g*2);ctx.restore();}
  drawGlowPanel(p,col,shoePath,TYPE_BOOST.colors[p.color].label,used,(p.x+p.y)*.01+p.id,.95);
}

function drawHeartPanel(p){drawGlowPanel(p,PANEL_GLOW.heart,heartPath,'+500',false,(p.x+p.y)*.01,1.05);}

function drawSwordPanel(p,used){drawGlowPanel(p,PANEL_GLOW.sword,swordPath,'+100%',used,(p.x+p.y)*.01,1.05);}

// ---- 石のギミック：撃種変化パネル・透明パネル・パワースイッチ・フォトンコンテナ・ブロック（12/23 本家の見た目に寄せた）。すべて pasteBody で1度だけ描いて貼る ----
// 発光つきで塗る（画像を作るときだけ使う。shadowBlur は画面ピクセルなので、画像の倍率に合わせる）
function bakeGlow(g,color,blur,paint){const m=g.getTransform();g.save();g.shadowColor=color;g.shadowBlur=blur*Math.hypot(m.a,m.b);paint();g.restore();}
// 石のざらつきとひび。seed が同じなら同じ模様
function stoneGrain(g,seed,x,y,w,h,amount=1){
  const n=Math.round(w*h/26*amount);
  for(let i=0;i<n;i++){const v=flareRand(seed,i*3+2),d=.7+v*1.5;g.fillStyle=v>.5?'rgba(255,255,255,.13)':'rgba(24,20,34,.15)';g.fillRect(x+flareRand(seed,i*3)*w,y+flareRand(seed,i*3+1)*h,d,d);}
}
function stoneCrack(g,seed,x,y,angle,length){
  const pts=[[x,y]];for(let i=0;i<4;i++){angle+=(flareRand(seed,i+60)-.5)*1.5;x+=Math.cos(angle)*length/4;y+=Math.sin(angle)*length/4;pts.push([x,y]);}
  for(const [off,color,width] of [[.9,'rgba(255,255,255,.4)',.8],[0,'rgba(38,36,48,.8)',1.1]]){g.strokeStyle=color;g.lineWidth=width;g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a+off,b+off):g.moveTo(a+off,b+off));g.stroke();}
}
// 角を落とした石板。手前の厚みも r の中に収める（当たり判定の四角と同じ大きさ）。上面の中心の y を返す
function paintStoneSlab(g,r,dim){
  const c=r*.26,th=r*.2,b=r-th,top=()=>{g.beginPath();g.moveTo(-r+c,-r);g.lineTo(r-c,-r);g.lineTo(r,-r+c);g.lineTo(r,b-c);g.lineTo(r-c,b);g.lineTo(-r+c,b);g.lineTo(-r,b-c);g.lineTo(-r,-r+c);g.closePath();};
  g.lineJoin='round';
  // 手前の厚み
  g.beginPath();g.moveTo(-r,b-c);g.lineTo(-r+c,b);g.lineTo(r-c,b);g.lineTo(r,b-c);g.lineTo(r,r-c);g.lineTo(r-c,r);g.lineTo(-r+c,r);g.lineTo(-r,r-c);g.closePath();
  const side=g.createLinearGradient(0,b-c,0,r);side.addColorStop(0,dim?'#4a4b52':'#80838d');side.addColorStop(1,dim?'#212227':'#3f414a');g.fillStyle=side;g.fill();
  g.strokeStyle='#1c1d24';g.lineWidth=1.8;g.stroke();
  // 上面
  const face=g.createLinearGradient(-r*.5,-r,r*.4,b);face.addColorStop(0,dim?'#6b6c74':'#c6c9d0');face.addColorStop(.5,dim?'#55565d':'#d9d9d6');face.addColorStop(1,dim?'#47484f':'#ebe7d9');
  top();g.fillStyle=face;g.fill();
  g.save();top();g.clip();
  stoneGrain(g,3,-r,-r,r*2,r*2,.7);
  [[-1,-.25,.3,.5],[-.5,-1,1.4,.4],[1,-.45,2.8,.45],[.55,.8,-1.7,.5],[-.62,.8,-1.1,.45],[1,.35,3.4,.4]].forEach(([x,y,a,l],i)=>stoneCrack(g,i+11,x*r,y*r,a,l*r));
  g.strokeStyle=dim?'rgba(255,255,255,.14)':'rgba(255,255,255,.75)';g.lineWidth=3.6;top();g.stroke();
  g.restore();
  g.strokeStyle='#1c1d24';g.lineWidth=1.8;top();g.stroke();
  return -th/2;
}
// 撃種変化パネル：石板の上で、貫通（青・上向き）と反射（橙・下向き）の矢印が輪になる
function paintTypeArrows(g,r,dim){
  const R=r*.6,w=r*.2,a0=Math.PI*.62,a1=Math.PI*1.3;
  const arrow=()=>{g.beginPath();g.arc(0,0,R+w,a0,a1);
    const p=(rad,a)=>g.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);p(R+w*2.1,a1-.06);p(R+w*.1,a1+.62);p(R-w*2.1,a1+.02);p(R-w,a1);g.arc(0,0,R-w,a1,a0,true);g.closePath();};
  for(const [light,deep,glow] of [['#35dcff','#1c6fe0','#3aa8ff'],['#ffd93a','#f2682a','#ff8a3a']]){
    const fill=g.createLinearGradient(0,r*.7,0,-r*.8);fill.addColorStop(0,dim?'#3d3f47':light);fill.addColorStop(1,dim?'#33353c':deep);
    arrow();
    if(dim){g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=2;g.stroke();g.fillStyle=fill;g.fill();}
    else{
      bakeGlow(g,glow,5,()=>{g.strokeStyle=glow;g.lineWidth=4.6;g.stroke();});
      g.strokeStyle='#fff';g.lineWidth=3.2;g.stroke();g.fillStyle=fill;g.fill();
      g.save();g.clip();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=w*.5;g.beginPath();g.arc(0,0,R+w*.55,a0,a1);g.stroke();g.restore();
    }
    g.rotate(Math.PI);
  }
}
// 石のパネルを描く大きさ（当たり判定 p.r に対する倍率。12/23 ユーザー指定で拡大。判定は変えない）
const STONE_PANEL_SCALE=1.1;
// 壁ぎわのパネルは、広げたぶんが盤面の外へはみ出さないように寄せて描く
function toStonePanel(p,r){ctx.translate(clamp(p.x,FIELD.left+r,FIELD.right-r),clamp(p.y,FIELD.top+r,FIELD.bottom-r));}
function drawTypePanel(p,used){
  const r=p.r*STONE_PANEL_SCALE;
  ctx.save();toStonePanel(p,r);
  pasteBody('typePanel'+r+!!used,[-r-7,-r-7,r*2+14,r*2+14],g=>{g.translate(0,paintStoneSlab(g,r,used));paintTypeArrows(g,r*.98,used);});
  panelLabel('撃種変化',r,used?'#7a7f87':'#3f5fae');ctx.restore();
}
// 透明パネル：石の枠に、淡い桃色と水色がゆらめく光の板がはまる。使用済みは消灯して暗い板になる
function drawTransPanel(p,used){
  const r=p.r*STONE_PANEL_SCALE;ctx.save();toStonePanel(p,r);
  pasteBody('transPanel'+r+!!used,[-r-7,-r-7,r*2+14,r*2+14],g=>{
    g.translate(0,paintStoneSlab(g,r,used));
    const s=r*.61,box=()=>{g.beginPath();g.rect(-s,-s,s*2,s*2);};
    if(used){
      const dark=g.createLinearGradient(-s,-s,s,s);dark.addColorStop(0,'#2a2b31');dark.addColorStop(1,'#43454d');box();g.fillStyle=dark;g.fill();
    }else{
      bakeGlow(g,'#e6b8ff',7,()=>{box();g.fillStyle='#f4e6ff';g.fill();});
      g.save();box();g.clip();
      for(const [x,y,rad,color] of [[-.7,-.6,1.3,'255,176,226'],[.8,.7,1.3,'142,214,255'],[.7,-.7,1,'214,186,255'],[-.6,.8,.95,'186,240,255'],[0,-.05,.75,'255,255,255']]){
        const c=g.createRadialGradient(x*s,y*s,0,x*s,y*s,rad*s);c.addColorStop(0,`rgba(${color},.95)`);c.addColorStop(1,`rgba(${color},0)`);g.fillStyle=c;g.fillRect(-s,-s,s*2,s*2);}
      g.fillStyle='rgba(255,255,255,.34)';g.beginPath();g.moveTo(-s,s*.25);g.lineTo(s*.25,-s);g.lineTo(s*.8,-s);g.lineTo(-s,s*.8);g.closePath();g.fill();
      g.fillStyle='rgba(255,255,255,.85)';g.fillRect(-s,s*.6,s*2,1.2);
      g.restore();
    }
    box();g.strokeStyle='#2a2b33';g.lineWidth=3;g.stroke();
    box();g.strokeStyle=used?'rgba(255,255,255,.12)':'#fff';g.lineWidth=1.2;g.stroke();
  });
  panelLabel('反転',r,used?'#7a7f87':'#5a609a');ctx.restore();
}
// パワースイッチ（12/23 本家に寄せた）：石の枠にガラス板と剣。Lv.0＝白い線の剣、Lv.1＝橙の剣、Lv.2＝板ごと赤く光る
function drawPowerSwitch(p){
  const r=p.r*STONE_PANEL_SCALE,lv=p.state;ctx.save();toStonePanel(p,r);
  pasteBody('powerSwitch'+r+','+lv,[-r-7,-r-7,r*2+14,r*2+14],g=>{
    g.translate(0,paintStoneSlab(g,r));
    const s=r*.64,on=lv===2,box=()=>{g.beginPath();g.rect(-s,-s,s*2,s*2);};
    if(on)bakeGlow(g,'#ff2020',14,()=>{box();g.fillStyle='#ff4a48';g.fill();});
    g.save();box();g.clip();
    const glass=g.createLinearGradient(0,-s,0,s);glass.addColorStop(0,on?'#ff6660':'#b4b6bb');glass.addColorStop(.72,on?'#e81420':'#7f8187');glass.addColorStop(.73,on?'#ff7d77':'#c3c5ca');glass.addColorStop(1,on?'#ee3338':'#94969c');
    g.fillStyle=glass;g.fillRect(-s,-s,s*2,s*2);
    // ガラスの奥のくぼみと、斜めの光
    g.fillStyle=on?'rgba(150,0,10,.28)':'rgba(40,42,50,.26)';g.fillRect(-s*.72,-s*.72,s*1.44,s*1.18);
    g.fillStyle='rgba(255,255,255,.26)';for(const [a,b] of [[-.1,.45],[.62,.78]]){g.beginPath();g.moveTo(s*(a*2-1),s);g.lineTo(s*(b*2-1),s);g.lineTo(s*(b*2+1),-s);g.lineTo(s*(a*2+1),-s);g.closePath();g.fill();}
    g.restore();
    // 右上へ向けた剣
    g.save();g.rotate(Math.PI/4);const k=s/19;g.scale(k*1.12,k*1.02);g.lineJoin='round';
    const edge=lv===1?'#ff6a1e':'#fff';
    swordPath(g);g.strokeStyle=lv===1?'rgba(90,30,0,.55)':on?'rgba(130,0,10,.6)':'rgba(40,42,50,.6)';g.lineWidth=4.6;g.stroke();
    bakeGlow(g,edge,lv?5:2,()=>{swordPath(g);g.fillStyle=lv===1?'#ffb27a':on?'#ffd9d6':'#9b9da4';g.fill();});
    swordPath(g);g.strokeStyle=edge;g.lineWidth=2;g.stroke();
    g.beginPath();g.moveTo(0,-12);g.lineTo(0,4);g.lineWidth=1.3;g.stroke();
    g.restore();
    box();g.strokeStyle='#2a2b33';g.lineWidth=3;g.stroke();
    box();g.strokeStyle=on?'#ffe1de':'rgba(255,255,255,.8)';g.lineWidth=1.2;g.stroke();
  });
  panelLabel('POWER Lv.'+lv,r,['#667782','#b8622a','#c8302f'][lv]);ctx.restore();
}
// フォトンコンテナ：黄色い箱に残り回数と「PHOTON」。12/23 ユーザー指定で元のデザインに戻し、上面の明暗・縁の面取り・下の薄い厚みだけで少し立体的にした。0になると淡い色になる
function drawPhotonContainer(c,left){
  const r=c.r,n=Math.max(0,left),empty=n<=0;ctx.save();ctx.translate(c.x,c.y);
  pasteGlow('containerShade'+r,[-r,-r,r*2,r*2],'rgba(0,0,0,.35)',5,g=>g.fillRect(-r,-r,r*2,r*2),{offY:3,rim:1});
  pasteBody('container'+r+','+n,[-r-1,-r-1,r*2+2,r*2+2],g=>{
    const th=5,b=r-th,edge=empty?'#b3a56a':'#b8941f';
    g.fillStyle=empty?'#c2b67e':'#c99f1c';g.fillRect(-r,-r,r*2,r*2); // 下の厚み
    const face=g.createLinearGradient(0,-r,0,b);face.addColorStop(0,empty?'#f6eed0':'#ffee86');face.addColorStop(.5,empty?'#efe6bd':'#fae15c');face.addColorStop(1,empty?'#e5dbae':'#f2d03f');
    g.fillStyle=face;g.fillRect(-r,-r,r*2,r*2-th);
    // 縁の面取り：左上は明るく、右下は暗く
    g.lineWidth=2.4;g.strokeStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(-r+2.2,b-2);g.lineTo(-r+2.2,-r+2.2);g.lineTo(r-2,-r+2.2);g.stroke();
    g.strokeStyle=empty?'rgba(140,125,70,.3)':'rgba(170,125,0,.35)';g.beginPath();g.moveTo(r-2.2,-r+3);g.lineTo(r-2.2,b-1.6);g.lineTo(-r+3,b-1.6);g.stroke();
    g.strokeStyle='#ffffffa0';g.lineWidth=1;g.strokeRect(-r+6.5,-r+6.5,r*2-13,r*2-13-th);
    g.strokeStyle=edge;g.lineWidth=1;g.beginPath();g.moveTo(-r,b);g.lineTo(r,b);g.stroke();
    g.lineWidth=2;g.strokeRect(-r+.5,-r+.5,r*2-1,r*2-1);
    g.textAlign='center';g.textBaseline='middle';
    const text=(t,font,y)=>{g.font=font;g.fillStyle='rgba(255,255,255,.6)';g.fillText(t,.8,y+1);g.fillStyle=empty?'#a39a73':'#6d5509';g.fillText(t,0,y);};
    text(String(n),'bold 26px Arial',-2);text('PHOTON','bold 8px Arial',b-12);
  });
  ctx.restore();
}
// ブロック：四角錐の石を並べる。1個の大きさは約64で、ブロックの幅と高さにぴったり収まるよう分ける。手前の厚みも当たり判定の四角の中に描く
function paintBlock(g,w,h,front){
  const unit=Math.min(w,h)/Math.max(1,Math.round(Math.min(w,h)/64)),nx=Math.max(1,Math.round(w/unit)),ny=Math.max(1,Math.round(h/unit));
  const th=front?Math.min(10,h*.2):0,H=h-th,cw=w/nx,ch=H/ny;
  g.fillStyle='#24222c';g.fillRect(0,0,w,h);
  for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){
    const seed=ix*7+iy*31+5,x=ix*cw+.8,y=iy*ch+.8,a=cw-1.6,b=ch-1.6,mx=x+a*(.5+(flareRand(seed,1)-.5)*.05),my=y+b*.47,v=(flareRand(seed,2)-.5)*9;
    const tone=([r,q,s])=>`rgb(${[r,q,s].map(c=>Math.round(c+v))})`;
    // 上・左が明るく、右・下が暗い4つの斜面
    for(const [p,q,near,far] of [[[x,y],[x+a,y],[232,231,240],[214,213,225]],[[x,y+b],[x,y],[214,213,225],[192,191,205]],[[x+a,y],[x+a,y+b],[176,174,190],[155,153,170]],[[x+a,y+b],[x,y+b],[154,152,168],[130,128,145]]]){
      const face=g.createLinearGradient(mx,my,(p[0]+q[0])/2,(p[1]+q[1])/2);face.addColorStop(0,tone(near));face.addColorStop(1,tone(far));
      g.fillStyle=face;g.beginPath();g.moveTo(mx,my);g.lineTo(...p);g.lineTo(...q);g.closePath();g.fill();
    }
    g.save();g.beginPath();g.rect(x,y,a,b);g.clip();
    stoneGrain(g,seed,x,y,a,b,.55);
    for(let k=0;k<4;k++){const px=x+a*flareRand(seed,k+20),py=y+b*flareRand(seed,k+30),pr=1+flareRand(seed,k+40)*2.4;g.fillStyle='rgba(40,36,54,.17)';g.beginPath();g.ellipse(px,py,pr*1.3,pr,0,0,TAU);g.fill();g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=.7;g.beginPath();g.arc(px,py+.6,pr,.3,2.6);g.stroke();}
    if(flareRand(seed,3)>.45)stoneCrack(g,seed,x+a*flareRand(seed,4),flareRand(seed,5)>.5?y:y+b,flareRand(seed,5)>.5?1.4:-1.4,Math.min(a,b)*.5);
    g.restore();
    // 稜線
    g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.lineTo(mx,my);g.lineTo(x+a,y);g.moveTo(mx,my);g.lineTo(x,y+b);g.stroke();
    g.strokeStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(mx,my);g.lineTo(x+a,y+b);g.stroke();
    g.strokeStyle='rgba(255,255,255,.42)';g.lineWidth=1;g.beginPath();g.moveTo(x+.5,y+b);g.lineTo(x+.5,y+.5);g.lineTo(x+a,y+.5);g.stroke();
  }
  if(th){
    const side=g.createLinearGradient(0,H,0,h);side.addColorStop(0,'#716e80');side.addColorStop(1,'#3a3745');g.fillStyle=side;g.fillRect(0,H,w,th);
    g.fillStyle='rgba(255,255,255,.3)';g.fillRect(0,H,w,1);
    g.fillStyle='#1b1922';for(let ix=1;ix<nx;ix++)g.fillRect(ix*cw-.8,H,1.6,th);
  }
  g.strokeStyle='#1b1922';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2);
}
function drawBlocks(blocks){
  if(!blocks.length)return;ctx.save();
  // 影はすべてのブロックより先に貼る（隣のブロックの上に影が落ちないように）
  for(const b of blocks){ctx.save();ctx.translate(b.x,b.y);pasteGlow('blockShade'+b.w+','+b.h,[0,0,b.w,b.h],'rgba(0,0,0,.55)',7,g=>g.fillRect(0,0,b.w,b.h),{offY:4,rim:1});ctx.restore();}
  for(const b of blocks){
    // 真下に別のブロックがつながっているときは、手前の厚みを描かない
    const front=!blocks.some(o=>o!==b&&o.y>b.y&&o.y<=b.y+b.h+2&&o.y+o.h>b.y+b.h&&o.x<=b.x+2&&o.x+o.w>=b.x+b.w-2);
    ctx.save();ctx.translate(b.x,b.y);pasteBody('block'+b.w+','+b.h+front,[0,0,b.w,b.h],g=>paintBlock(g,b.w,b.h,front));ctx.restore();
  }
  ctx.restore();
}

// ---- メテオ・毒メテオ（12/23 本家の見た目に寄せた）。炎の尾と岩を1枚の画像にし、ゆらめき3枚を順に貼る ----
const METEOR_LOOK={
  fire:{key:'fire',tail:['#d92a12','#ff7a1c','#ffd24a'],glow:'#ff7a22',rock:['#d8501e','#8f1f12','#4a0f10'],hot:'#ffe07a',edge:'#ff9a2e',streak:'#ffe9b0',core:'#fff3c4'},
  poison:{key:'poison',tail:['#a020c8','#e04be6','#ffb4fb'],glow:'#c33ae8',rock:['#a63be0','#5a1a9c','#2c0d57'],hot:'#ffe4ff',edge:'#ee86ff',streak:'#ffe9ff',core:'#fff0ff'},
};
// 友情コンボのメテオはキャラカラーで描く。毒は、尾の外側・岩・縁に紫を残し、炎の内側と焼けた面をキャラカラーにする。敵の攻撃は METEOR_LOOK の橙／紫のまま
const METEOR_LOOKS=new Map(),POISON_PURPLE='#9a35d6';
function mixColor(a,b,k){const v=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),x=v(a),y=v(b);return '#'+x.map((n,i)=>Math.round(n+(y[i]-n)*k).toString(16).padStart(2,'0')).join('');}
function meteorLookFor(color,poison){
  const key=(poison?'poison':'fire')+color;let look=METEOR_LOOKS.get(key);if(look)return look;
  const c=color,light=k=>mixColor(c,'#ffffff',k),dark=k=>mixColor(c,'#120a18',k),purple='#5a1a9c';
  look=poison?{key,tail:[POISON_PURPLE,mixColor(c,POISON_PURPLE,.12),light(.55)],glow:'#c33ae8',rock:[c,purple,'#2c0d57'],hot:light(.8),edge:light(.25),streak:'#ffd9ff',core:light(.85),spikes:['#7a1fb8',c,light(.55)]}
    :{key,tail:[dark(.22),light(.08),light(.6)],glow:c,rock:[dark(.18),dark(.55),dark(.8)],hot:light(.75),edge:light(.3),streak:light(.8),core:light(.85)};
  METEOR_LOOKS.set(key,look);return look;
}
const METEOR_FROM={x:84,y:-150}; // 落ち始めの位置（着弾点から）。本家と同じく右上から左下へ
// 進む向きが +x。岩の中心が (0,0)
function paintMeteor(g,L,frame){
  const r=METEOR.visualRadius;
  // 炎の尾：外側から内側へ3層
  L.tail.forEach((color,k)=>{
    const len=r*(4.6-k*1.1),half=r*(1.22-k*.27),fade=g.createLinearGradient(r,0,-len,0);fade.addColorStop(0,color+'f0');fade.addColorStop(.45,color+'b0');fade.addColorStop(1,color+'00');
    g.fillStyle=fade;bakeGlow(g,L.glow,k?3:8,()=>{
      g.beginPath();g.moveTo(r*(1.12-k*.1),0);g.bezierCurveTo(r*1.05,-half*.9,r*.3,-half*1.1,-r*.3,-half);
      for(let i=0;i<5;i++){const y=-half+half*2*(i+.5)/5,tip=len*(.62+.38*flareRand(frame*17+k*5,i))*(1-Math.abs(i-2)*.1),next=-half+half*2*(i+1)/5;g.quadraticCurveTo(-tip*.5,y-half*.12,-tip,y*.55);g.quadraticCurveTo(-tip*.45,y+half*.1,-r*(i<4?1.1:.3),next);}
      g.bezierCurveTo(r*.3,half*1.1,r*1.05,half*.9,r*(1.12-k*.1),0);g.closePath();g.fill();});
  });
  // 岩：角ばった塊。進む側が焼けて明るい
  const pts=Array.from({length:10},(_,i)=>{const a=i*TAU/10+.2,q=r*(.86+.14*flareRand(L.key.startsWith('fire')?4:9,i));return [Math.cos(a)*q,Math.sin(a)*q];}),shape=()=>{g.beginPath();pts.forEach(p=>g.lineTo(...p));g.closePath();};
  const body=g.createRadialGradient(r*.75,0,r*.1,r*.1,0,r*1.35);body.addColorStop(0,L.edge);body.addColorStop(.3,L.rock[0]);body.addColorStop(.62,L.rock[1]);body.addColorStop(1,L.rock[2]);
  shape();g.fillStyle=body;g.fill();
  g.save();shape();g.clip();
  // 面の割れ目（明暗の面を重ねて角ばらせる）
  [[0,2,'rgba(255,255,255,.1)'],[3,5,'rgba(0,0,0,.24)'],[5,7,'rgba(0,0,0,.1)'],[7,9,'rgba(255,255,255,.13)']].forEach(([a,b,color])=>{g.fillStyle=color;g.beginPath();g.moveTo(-r*.12,r*.06);for(let i=a;i<=b;i++)g.lineTo(...pts[i]);g.closePath();g.fill();});
  [[-.35,-.38,.17],[.02,-.5,.1],[-.42,.3,.13],[.12,.42,.15],[-.05,-.04,.11]].forEach(([x,y,q])=>{g.fillStyle='rgba(20,4,16,.42)';g.beginPath();g.arc(x*r,y*r,q*r,0,TAU);g.fill();g.strokeStyle=L.edge+'aa';g.lineWidth=1;g.beginPath();g.arc(x*r,y*r,q*r,-1,1.2);g.stroke();});
  g.strokeStyle=L.hot;g.lineWidth=1.3;g.beginPath();g.moveTo(r*.95,-r*.2);g.lineTo(r*.5,-r*.12);g.lineTo(r*.32,-r*.36);g.moveTo(r*.5,-r*.12);g.lineTo(r*.42,r*.2);g.lineTo(r*.7,r*.5);g.stroke();
  stoneGrain(g,8,-r,-r,r*2,r*2,.6);
  g.restore();
  g.strokeStyle=L.rock[2];g.lineWidth=1.4;shape();g.stroke();
  // 進む側の縁の輝きと、横を流れる光の筋
  g.lineCap='round';g.strokeStyle=L.core;g.lineWidth=3;bakeGlow(g,L.edge,7,()=>{g.beginPath();g.arc(0,0,r*.97,-1,1);g.stroke();});
  g.strokeStyle=L.streak;[[-.72,.5,1.7],[.8,.2,1.5],[-.28,-.5,1.3]].forEach(([y,x,l],i)=>{const o=flareRand(frame+40,i)*r*.5;g.globalAlpha=.75;g.lineWidth=1.8;g.beginPath();g.moveTo(x*r-o,y*r);g.lineTo((x-l)*r-o,y*r*.85);g.stroke();});g.globalAlpha=1;
}
function drawFallingMeteor(p,t,look){
  const r=METEOR.visualRadius,frame=Math.floor(state.clock*18)%3;
  ctx.save();ctx.translate(p.x+METEOR_FROM.x*(1-t),p.y+METEOR_FROM.y*(1-t));ctx.rotate(Math.atan2(-METEOR_FROM.y,-METEOR_FROM.x));
  pasteBody('meteor'+look.key+','+frame,[-r*5,-r*2,r*7,r*4],g=>paintMeteor(g,look,frame));ctx.restore();
}
// 着弾の閃光：とげのある光の輪が広がって消える
function drawMeteorImpact(e,k){
  const L=e.color?meteorLookFor(e.color,e.meteor==='poison'):METEOR_LOOK[e.meteor],r=e.radius,spikes=L.spikes||L.tail;
  ctx.save();ctx.translate(e.x,e.y);ctx.globalAlpha=1-k*k;const s=.55+.6*(1-(1-k)**2);ctx.scale(s,s);
  pasteBody('meteorHit'+L.key+','+r,[-r*1.4,-r*1.4,r*2.8,r*2.8],g=>{
    const star=(n,outer,inner)=>{g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,q=i%2?inner:outer*(.86+.14*flareRand(6,i));g.lineTo(Math.cos(a)*q,Math.sin(a)*q);}g.closePath();};
    const dome=g.createRadialGradient(0,0,0,0,0,r*1.3);dome.addColorStop(0,L.tail[1]+'cc');dome.addColorStop(.6,L.tail[1]+'55');dome.addColorStop(1,L.tail[1]+'00');g.fillStyle=dome;g.beginPath();g.arc(0,0,r*1.3,0,TAU);g.fill();
    g.fillStyle=spikes[0];star(14,r,r*.66);g.fill();g.fillStyle=spikes[1];star(14,r*.86,r*.6);g.fill();g.fillStyle=spikes[2];star(14,r*.66,r*.5);g.fill();
    const core=g.createRadialGradient(0,0,0,0,0,r*.55);core.addColorStop(0,'#fff');core.addColorStop(.6,L.core);core.addColorStop(1,L.core+'00');g.fillStyle=core;g.beginPath();g.arc(0,0,r*.55,0,TAU);g.fill();
  },{stretch:true});
  ctx.restore();
}

// ---- ランチャーパネル ----
// 上向きの発射矢印＋発射台
function launcherPath(g=ctx){
  g.beginPath();
  g.moveTo(0,-19);g.lineTo(13,-5);g.lineTo(5.5,-5);g.lineTo(5.5,5);g.lineTo(-5.5,5);g.lineTo(-5.5,-5);g.lineTo(-13,-5);g.closePath();
  g.moveTo(-14,9);g.lineTo(14,9);g.lineTo(14,14);g.lineTo(-14,14);g.closePath();
}
function drawLauncherPanel(p,i){
  const occupied=(state.units||[]).some(u=>u.launchReady===i);
  if(occupied){
    const t=panelClock(),k=(t*1.6)%1;
    ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=1-k;ctx.strokeStyle=LAUNCHER_GLOW.main;ctx.lineWidth=3;
    const g=p.r+4+k*16,g0=p.r+12;ctx.save();ctx.scale(g/g0,g/g0);glowSquare(g0,LAUNCHER_GLOW.main,12,true);ctx.restore();ctx.strokeRect(-g,-g,g*2,g*2);ctx.restore();
  }
  drawGlowPanel(p,LAUNCHER_GLOW,launcherPath,'LAUNCH',false,(p.x+p.y)*.01+i,1);
  const owners=state.phase==='moving'?(state.units||[]).filter(u=>u.launcherTarget===i):[];
  if(owners.length)drawLauncherLastMark(p,owners);
}
// 最後に踏んだランチャーパネルの印：回転する破線の枠だけ（v15で「LAST」の札・四隅のL字を削除）
function drawLauncherLastMark(p,owners){
  const t=panelClock(),g=p.r+7;
  ctx.save();ctx.translate(p.x,p.y);
  ctx.strokeStyle=LAUNCHER_GLOW.main;ctx.lineWidth=3;ctx.shadowColor=LAUNCHER_GLOW.main;ctx.shadowBlur=10;
  ctx.setLineDash([9,6]);ctx.lineDashOffset=-t*30;ctx.strokeRect(-g,-g,g*2,g*2);ctx.setLineDash([]);
  ctx.restore();
}
function launcherAim(){
  return state.aiming||(state.phase==='ready'&&state.keyboardAimUntil>state.clock?{dx:Math.cos(state.keyboardAngle),dy:Math.sin(state.keyboardAngle),power:state.keyboardPower}:null);
}
function drawLauncherOverlay(){
  const units=state.units||[];if(!units.length)return;
  const t=panelClock();
  // 発射中のキャラの軌跡
  for(const u of units){
    const trail=u.launchTrail||[];if(trail.length<2)continue;
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i];ctx.globalAlpha=b.life/b.max*.3;ctx.strokeStyle=LAUNCHER_GLOW.main;ctx.lineWidth=6+8*b.life/b.max;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
    ctx.restore();
  }
  // 発射待機中のキャラ：ピンクの輪と、狙っている方向の反対へ出る予測線
  const aim=['ready','aiming'].includes(state.phase)?launcherAim():null;
  for(const u of units){
    if(u.launchReady==null||u===units[state.activeUnit])continue;
    ctx.save();ctx.translate(u.x,u.y);
    ctx.strokeStyle=LAUNCHER_GLOW.main;ctx.lineWidth=2.5;ctx.setLineDash([6,5]);ctx.lineDashOffset=-t*20;
    ctx.beginPath();ctx.arc(0,0,u.r+9+Math.sin(t*4)*1.5,0,TAU);ctx.stroke();ctx.setLineDash([]);
    ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillStyle=LAUNCHER_GLOW.label;ctx.fillText('発射待機',0,-u.r-14);
    ctx.restore();
    if(!aim||aim.power<.025)continue;
    const m=Math.hypot(aim.dx,aim.dy)||1,dx=-aim.dx/m,dy=-aim.dy/m;
    const points=predictTrajectory(u,{x:dx,y:dy},AIM_GUIDE_LENGTH);
    ctx.save();ctx.strokeStyle=LAUNCHER_GLOW.main+'aa';ctx.lineWidth=2.5;ctx.setLineDash([4,9]);ctx.lineDashOffset=-t*24;
    ctx.beginPath();points.forEach((q,k)=>k?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.stroke();ctx.setLineDash([]);
    ctx.translate(u.x+dx*62,u.y+dy*62);ctx.rotate(Math.atan2(dy,dx));
    ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-7,-7);ctx.lineTo(-3,0);ctx.lineTo(-7,7);ctx.closePath();ctx.fillStyle=LAUNCHER_GLOW.main;ctx.fill();
    ctx.restore();
  }
}

// ===========================================================================
// 減速床（v19・新メインギミック）
// ===========================================================================
// 金属の円盤（外周に継ぎ目の刻みが入った濃いグレーのリム → 明るい内輪）＋中央の黄色く光るコア＋まとわりつく黄色の電撃（毎フレーム揺らぐ）。
// 楕円に近い円（縦を simulation.js の SLOW_FLOOR.squash 倍。当たり判定も同じ楕円）。触れた直後はコアと電撃が強く光る。
const SLOW_FLOOR_FX={frameRate:24,notches:14};
function drawSlowFloor(p,i){
  const t=state.clock||0,r=p.r,sq=SLOW_FLOOR.squash,frame=Math.floor(t*SLOW_FLOOR_FX.frameRate);
  const hit=clamp(1-(t-(state.slowFloorFlashes?.get(i)??-9))/.5,0,1),seed=p.x*.37+p.y*.71;
  // そのターンに一度触れた床は効果がなく、パネルと同じように暗い見た目（オーラ・電撃なし、コアは灰色）
  const used=state.phase==='moving'&&state.slowFloorUsed?.get(i)===state.turn;
  ctx.save();ctx.translate(p.x,p.y);if(used)ctx.globalAlpha=.75;
  // 影・金属のリム・刻み・内輪は動かないので1枚の画像（12/23。使用済みは別の画像）
  ctx.globalAlpha=1;
  pasteBody('slowFloor'+r+used,[-r*1.1,-r*1.1,r*2.2,r*2.2],c=>{
    if(used)c.globalAlpha=.75;
    c.fillStyle='rgba(36,42,54,.24)';c.beginPath();c.ellipse(0,r*sq*.14,r*1.05,r*sq*1.04,0,0,TAU);c.fill();c.scale(1,sq);
    // 外周のリム（金属）と継ぎ目の刻み
    let g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,used?'#8b9099':'#a7aeb8');g.addColorStop(.45,used?'#4f545c':'#59606b');g.addColorStop(1,'#2b3037');
    c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.strokeStyle='#1d2127';c.lineWidth=1.6;c.stroke();
    c.fillStyle=used?'#666b73':'#7b828d';c.strokeStyle='#30353c';c.lineWidth=.8;
    for(let k=0;k<SLOW_FLOOR_FX.notches;k++){c.save();c.rotate(k*TAU/SLOW_FLOOR_FX.notches);c.fillRect(r*.73,-r*.075,r*.2,r*.15);c.strokeRect(r*.73,-r*.075,r*.2,r*.15);c.restore();}
    // 内輪
    g=c.createLinearGradient(0,-r*.7,0,r*.7);g.addColorStop(0,used?'#b9bdc3':'#e1e4e8');g.addColorStop(1,used?'#6a7079':'#7a818b');
    c.fillStyle=g;c.beginPath();c.arc(0,0,r*.68,0,TAU);c.fill();c.strokeStyle='#3b4149';c.lineWidth=1.2;c.stroke();
    if(used){g=c.createRadialGradient(0,0,0,0,0,r*.55);g.addColorStop(0,'#c9c6b8');g.addColorStop(1,'#77746a');c.fillStyle=g;c.beginPath();c.arc(0,0,r*.5,0,TAU);c.fill();}
  });
  ctx.save();ctx.scale(1,sq);let g;
  // コア（使用済みは灰色で光らない）
  if(!used){
    const glow=.55+.25*Math.sin(t*6+seed)+hit*.7;
    g=ctx.createRadialGradient(0,0,0,0,0,r*.55);g.addColorStop(0,'#fffbe2');g.addColorStop(.42,'#ffe043');g.addColorStop(1,'#c79405');
    glowDot(0,0,r*.5,'#ffd000',6+10*glow);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*.5,0,TAU);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.5;ctx.lineCap='round';
    for(const o of [0,Math.PI]){ctx.beginPath();ctx.arc(0,0,r*.3,t*3.4+o,t*3.4+o+2.1);ctx.stroke();}
  }
  ctx.restore();
  if(!used){
    // 垂直に立ちのぼる弱いオーラ：コアの幅の淡い黄色の光が上へ薄れていく（ゆらめく）＋昇る光の粒
    const H=r*(2.1+.2*Math.sin(t*2.3+seed))*(1+hit*.4),w=r*.62*(1+.06*Math.sin(t*3.1+seed));
    const H0=r*2.1,w0=r*.62;ctx.save();ctx.scale(w/w0,H/H0);ctx.globalAlpha=(.42+.25*hit)/.67; // 光の幕は1枚の画像を伸び縮みさせる
    pasteBody('slowAura'+r,[-w0-1,-H0-1,w0*2+2,H0+2],c=>{
      const a=c.createLinearGradient(0,0,0,-H0);a.addColorStop(0,'rgba(255,214,40,.67)');a.addColorStop(.55,'rgba(255,226,90,.31)');a.addColorStop(1,'rgba(255,240,160,0)');
      c.fillStyle=a;c.beginPath();c.moveTo(-w0,0);c.quadraticCurveTo(-w0*.95,-H0*.6,-w0*.45,-H0);c.lineTo(w0*.45,-H0);c.quadraticCurveTo(w0*.95,-H0*.6,w0,0);c.closePath();c.fill();
    },{stretch:true});ctx.restore();
    ctx.fillStyle='rgba(255,246,176,.9)';ctx.beginPath();
    for(let k=0;k<4;k++){const u=(t*.6+k/4+plasmaRand(k*3.3+seed)*.2)%1,x=(plasmaRand(k*7.1+seed)-.5)*w*1.4,y=-u*H*.95,rr=1.6*(1-u)+.5;ctx.moveTo(x+rr,y);ctx.arc(x,y,rr,0,TAU);}
    ctx.globalAlpha=.75;ctx.fill();ctx.globalAlpha=1;
    // 電撃はごく控えめに：ときどき1本だけ、触れた直後は2本
    const n=hit>0?2:plasmaRand(frame*.9+seed)>.72?1:0;
    if(n){ctx.lineCap='round';ctx.lineJoin='round';const bolts=[];
      for(let k=0;k<n;k++){const a=-Math.PI/2+(plasmaRand(frame*3.1+k*7.7+seed)-.5)*2.2,len=r*(.7+plasmaRand(frame+k*5.3+seed)*.5);
        bolts.push(plasmaBoltPoints({x:Math.cos(a)*r*.22,y:Math.sin(a)*r*.22*sq},{x:Math.cos(a)*len,y:Math.sin(a)*len*sq-r*.2},frame*11+k*29+seed,4,4));}
      strokePlasmaPaths(bolts,'#ffd21a',1.2+hit,.55+.35*hit);}
  }
  ctx.restore();
}

// ===== 毒霧（敵の攻撃・第12層） =====
// 群青色の霧の粒を、ぼかした円の画像（1度だけ作る）を拡大して重ねて描く。粒は敵から外へ広がり（吹き飛ばしは外向きに流れ、引き寄せは内向き）、最後に薄れて消える。
let POISON_FOG_SPRITE=null;
function poisonFogSprite(){
  if(POISON_FOG_SPRITE)return POISON_FOG_SPRITE;
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const grad=g.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'rgba(24,36,120,.78)');grad.addColorStop(.45,'rgba(32,48,140,.5)');grad.addColorStop(.75,'rgba(46,62,160,.2)');grad.addColorStop(1,'rgba(46,62,160,0)');
  g.fillStyle=grad;g.fillRect(0,0,128,128);
  return POISON_FOG_SPRITE=c;
}
function drawPoisonFog(e){
  const sprite=poisonFogSprite(),t=e.age,life=POISON_FOG.life,fade=clamp((life-t)/.45,0,1);
  ctx.save();
  ctx.beginPath();ctx.rect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip(); // 霧は盤面の外へはみ出さない
  // 範囲の円（薄い群青）
  ctx.globalAlpha=.18*fade*clamp(t/.2,0,1);ctx.fillStyle='#1d2a80';ctx.beginPath();ctx.arc(e.x,e.y,e.radius*clamp(t/.3,.2,1),0,TAU);ctx.fill();
  for(const p of e.puffs){
    const k=clamp((t-p.delay)/.5,0,1);if(k<=0)continue;
    const ease=1-(1-k)*(1-k),drift=e.mode==='pull'?1-ease*.55:ease+Math.max(0,t-.5)*.18;
    const d=p.d*drift,x=e.x+Math.cos(p.a+t*.25)*d,y=e.y+Math.sin(p.a+t*.25)*d,size=p.size*(.45+.55*ease)*(1+Math.max(0,t-.6)*.25);
    ctx.globalAlpha=.85*fade*clamp(k*2,0,1);
    ctx.drawImage(sprite,x-size,y-size,size*2,size*2);
  }
  ctx.restore();
}

// ===== スパークウォール／スパークコンテナ（v23・S-4〜。処理は simulation.js 末尾、定数は data.js の SPARK_WALL） =====
// レベル（全区間・全コンテナ共通）に応じて色と発光が変わる：Lv.1 薄い水色 → Lv.2 濃い水色 → Lv.3 青 → Lv.4 青緑 → Lv.5 水色・青・青緑のグラデーション。
// 使用済み（そのショットで爆発させた）区間・コンテナは灰色で暗く表示。
// 軽量化（12/08）：発光（shadowBlur）とグラデーションは、レベルごとに1度だけ作る画像（SPARK_SPRITES）に焼き込み、毎フレームは drawImage で貼るだけ。
// 電撃は1区間（1コンテナ）ごとに1本のパスへまとめて1回で描き、形は約12fpsでだけ変わる（乱数は決まった種から作るので毎フレームの計算も少ない）。
const SPARK_SPRITES=new Map();
const SPARK_BAR_LEN=640,SPARK_BAR_H=22,SPARK_BAR_PAD=6; // 帯の画像：長さ640（Lv.5は模様が流れるので2倍）、本体の上下に発光ぶんの余白
function sparkSprite(key,make){let c=SPARK_SPRITES.get(key);if(!c){c=make();SPARK_SPRITES.set(key,c);}return c;}
function sparkBarSprite(level,used){
  return sparkSprite('bar'+(used?'u':level),()=>{
    const w=level>=5&&!used?SPARK_BAR_LEN*2:SPARK_BAR_LEN,c=document.createElement('canvas');c.width=w;c.height=SPARK_BAR_H;const g=c.getContext('2d');
    g.fillStyle='#8f99a5';g.fillRect(0,SPARK_BAR_PAD-1,w,12);
    if(used){g.fillStyle='#59616c';g.fillRect(0,SPARK_BAR_PAD+1,w,8);return c;}
    let fill=SPARK_WALL.colors[level-1];
    if(level>=5){fill=g.createLinearGradient(0,0,w,0);const m=SPARK_WALL.maxColors;for(let i=0;i<=12;i++)fill.addColorStop(i/12,m[i%3]);} // 端と端が同じ色（模様が途切れずに流れる）
    g.shadowColor=level<5?SPARK_WALL.colors[level-1]:SPARK_WALL.maxColors[1];g.shadowBlur=3+level*3.5;
    g.fillStyle=fill;g.fillRect(0,SPARK_BAR_PAD+1,w,8);g.shadowBlur=0;
    g.fillStyle='rgba(255,255,255,'+(.35+level*.1)+')';g.fillRect(0,SPARK_BAR_PAD+3.5,w,2.5);
    return c;
  });
}
function sparkContainerSprite(level,used,r){
  return sparkSprite('box'+(used?'u':level)+':'+r,()=>{
    const pad=24,size=r*2+pad*2,c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.translate(size/2,size/2);
    g.fillStyle='#9aa3ad';g.fillRect(-r,-r,r*2,r*2);g.strokeStyle='#6f7882';g.lineWidth=2;g.strokeRect(-r,-r,r*2,r*2);
    const inner=r-5;
    if(used){g.fillStyle='#4d555f';g.fillRect(-inner,-inner,inner*2,inner*2);g.fillStyle='#8b939c';g.font='bold 9px Arial';g.textAlign='center';g.fillText('USED',0,3);return c;}
    const rg=g.createRadialGradient(0,0,0,0,0,inner*1.4);rg.addColorStop(0,'#ffffff');
    if(level<5){rg.addColorStop(.35,SPARK_WALL.colors[level-1]);rg.addColorStop(1,'#e9fbff');}
    else{rg.addColorStop(.3,SPARK_WALL.maxColors[0]);rg.addColorStop(.6,SPARK_WALL.maxColors[1]);rg.addColorStop(1,SPARK_WALL.maxColors[2]);}
    g.shadowColor=level<5?SPARK_WALL.colors[level-1]:SPARK_WALL.maxColors[1];g.shadowBlur=(3+level*3.5)*1.4;g.fillStyle=rg;g.fillRect(-inner,-inner,inner*2,inner*2);g.shadowBlur=0;
    g.fillStyle='#164a72';g.font='bold 10px Arial';g.textAlign='center';g.fillText('Lv.'+level,0,r+13);
    return c;
  });
}
// 電撃1本ぶんを現在のパスに追加（stroke はまとめて呼び出し側で1回）
function addSparkBolt(x0,y0,x1,y1,jag,seed){
  const n=4,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;ctx.moveTo(x0,y0);
  for(let i=1;i<n;i++){const k=i/n,o=(plasmaRand(seed+i*1.7)-.5)*2*jag;ctx.lineTo(x0+dx*k+nx*o,y0+dy*k+ny*o);}
  ctx.lineTo(x1,y1);
}
function drawSparkGimmicks(g){
  const walls=g.sparkWalls||[],containers=(state.areaContainers||[]).map((c,i)=>[c,i]).filter(([c])=>c.spark);
  if(!walls.length&&!containers.length)return;
  const level=sparkLevel(),t=state.clock||0,frame=Math.floor(t*12);
  ctx.save();ctx.lineWidth=1.2;ctx.strokeStyle='#ffffff';
  walls.forEach((w,i)=>{
    const used=state.spark?.used?.has(i),vertical=w.side==='left'||w.side==='right';
    const x=vertical?(w.side==='left'?FIELD.left:FIELD.right):w.start,y=vertical?w.start:(w.side==='top'?FIELD.top:FIELD.bottom),length=w.end-w.start;
    ctx.save();ctx.translate(x,y);
    if(vertical)ctx.transform(0,1,w.side==='left'?1:-1,0,0,0);else if(w.side==='bottom')ctx.scale(1,-1);
    // 座標は「壁に沿って +x、盤面の内側へ +y」。帯は画像を貼るだけ（Lv.5 は切り出す位置をずらして模様を流す）
    const sprite=sparkBarSprite(level,used),shift=!used&&level>=5?Math.floor((t*60)%SPARK_BAR_LEN):0;
    for(let done=0;done<length;){const piece=Math.min(length-done,SPARK_BAR_LEN);ctx.drawImage(sprite,shift,0,piece,SPARK_BAR_H,done,-SPARK_BAR_PAD,piece,SPARK_BAR_H);done+=piece;}
    if(!used){
      ctx.globalAlpha=.55+level*.08;ctx.beginPath();
      const bolts=Math.min(8,Math.ceil(length/160)*Math.min(level,3));
      for(let k=0;k<bolts;k++){const seed=frame*3.1+k*7.7+i*13.3,a=plasmaRand(seed)*length,len=14+level*7;addSparkBolt(a,5,Math.min(length,a+len),5+(plasmaRand(seed+2)-.5)*6,3+level,seed);}
      ctx.stroke();ctx.globalAlpha=1;
    }
    // 両端の留め具（12/08）：スルーウォールと同じシンプルな四角（濃い枠＋レベル色の芯）。帯が途中で途切れて見えないようにする
    for(const at of [0,length-5]){ctx.fillStyle=used?'#4d555f':'#1d4d70';ctx.fillRect(at,-5,5,20);ctx.fillStyle=used?'#8f99a5':level<5?SPARK_WALL.colors[level-1]:SPARK_WALL.maxColors[0];ctx.fillRect(at+1,-2,3,14);}
    ctx.restore();
  });
  for(const [c,i] of containers){
    const used=state.spark?.usedContainers?.has(i),r=c.r,sprite=sparkContainerSprite(level,used,r);
    ctx.drawImage(sprite,c.x-sprite.width/2,c.y-sprite.height/2);
    if(used)continue;
    const inner=(r-5)*.85;ctx.globalAlpha=.6+level*.07;ctx.beginPath();
    for(let k=0;k<Math.min(level+1,4);k++){const seed=frame*2.3+k*5.9+i*11.1,a=plasmaRand(seed)*TAU,b=a+Math.PI*(.6+plasmaRand(seed+1)*.8);addSparkBolt(c.x+Math.cos(a)*inner,c.y+Math.sin(a)*inner,c.x+Math.cos(b)*inner,c.y+Math.sin(b)*inner,3+level,seed);}
    ctx.stroke();ctx.globalAlpha=1;
  }
  ctx.restore();
}
// 爆発：レベル色の光球が半径まで一気に広がり、外向きの電撃と衝撃波のリングが走る。Lv.5 はグラデーションの多重リング。
function drawSparkBlast(e){
  const k=clamp(e.age/e.life,0,1),grow=1-Math.pow(1-Math.min(1,k/.35),3),R=Math.max(1,e.radius*grow),alpha=1-k*k,lv=e.level;
  const c=lv<5?SPARK_WALL.colors[lv-1]:SPARK_WALL.maxColors[1];
  ctx.save();
  ctx.beginPath();ctx.rect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip();
  // 光球（放射グラデーション1枚）
  const g=ctx.createRadialGradient(e.x,e.y,0,e.x,e.y,R);
  g.addColorStop(0,'rgba(255,255,255,'+(.95*alpha)+')');
  if(lv<5){g.addColorStop(.4,pfRgba(c,.55*alpha));g.addColorStop(1,pfRgba(c,0));}
  else{g.addColorStop(.3,pfRgba(SPARK_WALL.maxColors[0],.6*alpha));g.addColorStop(.6,pfRgba(SPARK_WALL.maxColors[1],.45*alpha));g.addColorStop(1,pfRgba(SPARK_WALL.maxColors[2],0));}
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(e.x,e.y,R,0,TAU);ctx.fill();
  // 衝撃波のリング
  const rings=lv>=5?3:lv>=3?2:1;ctx.lineWidth=3+lv;
  for(let i=0;i<rings;i++){const rk=clamp(k*1.3-i*.12,0,1);if(rk<=0)continue;ctx.globalAlpha=(1-rk)*.9;ctx.strokeStyle=lv<5?c:SPARK_WALL.maxColors[i%3];ctx.beginPath();ctx.arc(e.x,e.y,e.radius*(.25+.8*rk),0,TAU);ctx.stroke();}
  // 外向きの電撃：白と色の2本のパスにまとめて描く
  ctx.globalAlpha=alpha;ctx.lineWidth=1.5+lv*.4;
  const n=6+lv*2,frame=Math.floor(e.age*20);
  for(const odd of [0,1]){
    ctx.strokeStyle=odd?'#ffffff':c;ctx.beginPath();
    for(let i=odd;i<n;i+=2){const a=e.seed+i*TAU/n+(plasmaRand(frame+i)-.5)*.3,r0=R*.15,r1=R*(.7+plasmaRand(frame*1.3+i)*.35);addSparkBolt(e.x+Math.cos(a)*r0,e.y+Math.sin(a)*r0,e.x+Math.cos(a)*r1,e.y+Math.sin(a)*r1,6+lv*2,frame*2.7+i*3.3);}
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// ステージアイテム（v26）：加速ブーツ・剣・短縮時計。白い玉の中にアイコン。処理は simulation.js、設定は data.js の STAGE_ITEMS。
// ---------------------------------------------------------------------------
function stageItemClockPath(){
  ctx.beginPath();ctx.arc(0,2,13,0,TAU);
  ctx.moveTo(-4,-15);ctx.lineTo(4,-15);ctx.lineTo(4,-11);ctx.lineTo(-4,-11);ctx.closePath();
}
function drawStageItem(f){
  const def=STAGE_ITEMS[f.kind],t=state.clock*3+f.id,bob=Math.sin(t)*1.5;
  ctx.save();ctx.translate(f.x,f.y+bob);
  glowDot(0,0,f.r,def.color,10);
  ctx.beginPath();ctx.arc(0,0,f.r,0,TAU);ctx.fillStyle='#ffffff';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle=def.color;ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,f.r-4,0,TAU);ctx.fillStyle=def.color+'1c';ctx.fill();
  const k=f.r/22;ctx.scale(k,k);ctx.fillStyle=def.color;ctx.strokeStyle=def.color;
  if(f.kind==='boots'){ctx.translate(2,2);shoePath();ctx.fill();}
  else if(f.kind==='sword'){ctx.rotate(Math.PI/4);swordPath();ctx.fill();}
  else{
    stageItemClockPath();ctx.fill();
    ctx.beginPath();ctx.arc(0,2,9.5,0,TAU);ctx.fillStyle='#fff';ctx.fill();
    ctx.lineWidth=2.4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,2);ctx.lineTo(0,-4.5);ctx.moveTo(0,2);ctx.lineTo(4.5,4.5);ctx.stroke();
    // 進む方向の矢印（短縮）
    ctx.beginPath();ctx.arc(0,2,9.5,-Math.PI*.95,-Math.PI*.55);ctx.stroke();
  }
  ctx.restore();
  // ラベル（壁の内側へ）
  ctx.save();ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillStyle=def.color;
  const above=f.side==='bottom'||(f.side!=='top'&&f.y>FIELD.bottom-60);
  ctx.fillText(def.name,f.x,above?f.y-f.r-7:f.y+f.r+14);ctx.restore();
}
// 剣の効果中のキャラ：左上に小さな剣のバッジ（drawUnit の中で、キャラの位置へ移動済みの状態で呼ばれる）
function drawStageItemSwordBadge(){
  const color=STAGE_ITEMS.sword.color;
  ctx.save();ctx.translate(-20,-19);
  ctx.beginPath();ctx.arc(0,0,8,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=color;ctx.stroke();
  ctx.rotate(Math.PI/4);ctx.scale(.34,.34);ctx.fillStyle=color;swordPath();ctx.fill();
  ctx.restore();
}

// スピードが下がるにつれて攻撃力アップ（第16層）：動いているキャラの下に現在の段階（Lv.n ×倍率）を出し、段階に応じた青いリングで囲む。
// 段階なし（スピード300以上）の間は現在のスピードだけを薄く表示する。ユニットの描画中（translate 済み）に呼ぶ。
function drawSlowPowerBadge(unit,isActive){
  if(!slowPowerTable()||state.phase!=='moving'||!(unit.launching||(isActive&&!state.unitStopped)))return;
  const level=slowPowerLevel(unit),speed=Math.round(unitSpeedValue(unit));
  ctx.save();ctx.textAlign='center';
  if(level){
    const color=SLOW_POWER.colors[level-1],pulse=.5+.5*Math.sin((state.clock||0)*10);
    ctx.globalAlpha=.55+.3*pulse;ctx.strokeStyle=color;ctx.lineWidth=1.5+level;ctx.beginPath();ctx.arc(0,0,unit.r+5+level*2,0,TAU);ctx.stroke();ctx.globalAlpha=1;
    const text='Lv.'+level+' ×'+slowPowerMultiplier(unit);ctx.font='bold 11px Arial';
    const w=ctx.measureText(text).width+10,y=unit.r+14;
    ctx.fillStyle='rgba(255,255,255,.86)';ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect?ctx.roundRect(-w/2,y-8,w,16,8):ctx.rect(-w/2,y-8,w,16);ctx.fill();ctx.stroke();
    ctx.fillStyle=color;ctx.fillText(text,0,y+4);
  }else{ctx.globalAlpha=.7;ctx.fillStyle='#5b7fae';ctx.font='bold 9px Arial';ctx.fillText('SPEED '+speed,0,unit.r+16);}
  ctx.restore();
}

// ビジョンベース（第17層）：本家に似た金属製の台座。外周に4つの爪、内側は同心円の段差、中央は暗い穴。
// そのターンに踏んだベースは使用済みとして暗くする（ユーザー指定 12/12。次のターンに戻る）。
function drawVisionBase(p,i){
  const r=p.r??VISION_BASE.r,used=!!state.vision?.used?.has(i);
  ctx.save();ctx.translate(p.x,p.y);
  // 台座は動かないので1枚の画像（12/23。使用済みは別の画像）
  pasteBody('visionBase'+r+used,[-r-8,-r-8,r*2+16,r*2+16],c=>{
    // 4つの爪（上下左右）
    for(let k=0;k<4;k++){
      c.save();c.rotate(k*Math.PI/2);
      c.fillStyle='#7d848d';c.strokeStyle='#3a3f46';c.lineWidth=1.5;
      c.beginPath();c.moveTo(-7,-r+3);c.lineTo(-5,-r-5);c.lineTo(5,-r-5);c.lineTo(7,-r+3);c.closePath();c.fill();c.stroke();
      c.fillStyle='#c9ced5';c.fillRect(-3,-r-3,6,3);
      c.restore();
    }
    // 外周リング（メタリック）
    const metal=c.createLinearGradient(-r,-r,r,r);metal.addColorStop(0,'#f1f3f6');metal.addColorStop(.45,'#a7aeb7');metal.addColorStop(1,'#5b6169');
    c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=metal;c.fill();c.lineWidth=2;c.strokeStyle='#353a41';c.stroke();
    // 同心円の段差（外側ほど明るく、中心へ向かって暗くなる）
    const rings=[[.8,'#6b717a','#eef1f4'],[.64,'#585e66','#d3d8de'],[.48,'#454a51','#b4bac2'],[.33,'#33373d','#8d939b']];
    for(const [k,dark,light] of rings){
      const g=c.createRadialGradient(-r*k*.3,-r*k*.3,0,0,0,r*k);g.addColorStop(0,light);g.addColorStop(1,dark);
      c.beginPath();c.arc(0,0,r*k,0,TAU);c.fillStyle=g;c.fill();c.lineWidth=1;c.strokeStyle='#1f2226';c.stroke();
    }
    c.beginPath();c.arc(0,0,r*.18,0,TAU);c.fillStyle='#14161a';c.fill();
    // 使用済み：暗い膜をかぶせる
    if(used){c.globalAlpha=.62;c.fillStyle='#1d2127';c.beginPath();c.arc(0,0,r+6,0,TAU);c.fill();c.globalAlpha=1;}
  });
  ctx.restore();
}
// 分身：踏んだキャラの半透明の写し。白い光のふちと短い残像を付ける。止まると薄くなって消える。
function drawVisionClones(){
  for(const c of state.visionClones||[]){
    const fade=c.done?Math.max(0,1-c.fade/VISION_BASE.fade):1,o=c.owner;
    ctx.save();
    for(const [k,p] of c.trail.entries()){ctx.globalAlpha=fade*.18*(p.life/.22)*(k/c.trail.length);ctx.fillStyle=c.color;ctx.beginPath();ctx.arc(p.x,p.y,c.r*.8,0,TAU);ctx.fill();}
    ctx.translate(c.x,c.y);
    const halo=ctx.createRadialGradient(0,0,c.r*.6,0,0,c.r+12);halo.addColorStop(0,'rgba(255,255,255,0)');halo.addColorStop(.6,'rgba(190,228,255,.55)');halo.addColorStop(1,'rgba(120,190,255,0)');
    ctx.globalAlpha=fade;ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,c.r+12,0,TAU);ctx.fill();
    ctx.globalAlpha=fade*.5;
    if(!drawReplacementImage(o,54)){
      ctx.beginPath();ctx.arc(0,0,27,0,TAU);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=c.color;ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle=c.color;
      if(CHARACTER_OUTLINES[o.shape])characterOutline(o.shape,18);
      else if(o.shape==='pentagon')polygon(0,0,18,5);
      else if(o.shape==='circle'){ctx.beginPath();ctx.arc(0,0,14,0,TAU);}
      else if(o.shape==='triangle')polygon(0,1,18,3);
      else if(o.shape==='square')polygon(0,0,18,4,-Math.PI/4);
      else if(o.shape==='hexagon')polygon(0,0,18,6);
      else if(o.shape==='octagon')polygon(0,0,18,8,Math.PI/8);
      else polygon(0,0,18,4);
      ctx.fill();
    }
    ctx.globalAlpha=fade*.8;ctx.strokeStyle='#e8f6ff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,c.r+2,0,TAU);ctx.stroke();
    ctx.restore();
  }
}

// パワーチェンジウォール（v31・第20層）：外周がLvの色（Lv.1 青・Lv.2 黄・Lv.3 赤）の太い光沢フレームになる（12/16 ユーザー指定でモンスト本家の見た目に寄せて変更）。
// 外側は濃い色、盤面側に向かって明るくなる立体的な枠で、表面に白いツヤの帯。盤面側の縁は角の丸い濃い色の線と白い細線。
// まだ触れていない面は縁が白く光り、そのショットで触れた面は白い光が消える（12/13）。Lv が変わった直後は枠全体が白く閃く。上の帯に各 Lv の倍率、下の帯に変化回数。drawBackground から呼ぶ。
function drawPowerChangeWalls(){
  const pc=state.powerChange||{level:1},lv=powerChangeLevel(),mults=powerChangeMultipliers()||[1,1,1],clock=state.clock||0;
  const color=POWER_CHANGE_WALL.colors[lv-1],light=POWER_CHANGE_WALL.light[lv-1],pulse=.5+.5*Math.sin(clock*4);
  const dark=countBoostMix(color,'#101828',.45),flash=Math.max(0,1-(clock-Math.max(-99,...Object.values(pc.flashAt||{})))/.4);
  const bands={top:[0,0,WIDTH,FIELD.top,'h'],bottom:[0,FIELD.bottom,WIDTH,HEIGHT-FIELD.bottom,'h'],left:[0,FIELD.top,FIELD.left,FIELD.bottom-FIELD.top,'v'],right:[FIELD.right,FIELD.top,WIDTH-FIELD.right,FIELD.bottom-FIELD.top,'v']};
  ctx.save();
  for(const [side,[x,y,w,h,dir]] of Object.entries(bands)){
    const inner=side==='top'||side==='left';
    // 帯のグラデーションとツヤは、面とLvごとに1度だけ描いた画像（12/23）
    ctx.save();ctx.translate(x,y);
    pasteBody('powerChange'+side+lv,[0,0,w,h],c=>{
      const g=dir==='h'?c.createLinearGradient(0,0,0,h):c.createLinearGradient(0,0,w,0);
      g.addColorStop(inner?0:1,dark);g.addColorStop(.5,color);g.addColorStop(inner?.85:.15,light);g.addColorStop(inner?1:0,color);
      c.fillStyle=g;c.fillRect(0,0,w,h);
      // 表面のツヤ（細い白い帯）
      c.fillStyle='#ffffff';c.globalAlpha=.32;
      if(dir==='h')c.fillRect(0,h*(inner?.18:.62),w,h*.2);else c.fillRect(w*(inner?.18:.62),0,w*.2,h);
    });
    ctx.restore();
  }
  // 外周の縁取り（濃い色）
  ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.strokeRect(1,1,WIDTH-2,HEIGHT-2);
  // 盤面側の縁：角の丸い濃い色の線＋白い細線（立体的な段差）
  const rr=(x,y,w,h,r,g=ctx)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  const rim=[FIELD.left-3,FIELD.top-3,FIELD.right-FIELD.left+6,FIELD.bottom-FIELD.top+6];
  // 発光は強さを変えず濃さだけで明滅させる（強さごとに画像を作り直さない）。踏んだ瞬間だけ広い発光を重ねる
  const rimGlow=(blur,alpha)=>{ctx.globalAlpha=alpha;pasteGlow('powerChangeRim',[rim[0]-2,rim[1]-2,rim[2]+4,rim[3]+4],color,blur,g=>{g.lineWidth=4;rr(...rim,10,g);g.stroke();},{rim:14,half:true});ctx.globalAlpha=1;};
  rimGlow(12,.75+.25*pulse);if(flash>0)rimGlow(26,flash);
  ctx.strokeStyle=dark;ctx.lineWidth=4;rr(...rim,10);ctx.stroke();
  ctx.strokeStyle='#ffffffdd';ctx.lineWidth=1.2;rr(FIELD.left-1,FIELD.top-1,FIELD.right-FIELD.left+2,FIELD.bottom-FIELD.top+2,9);ctx.stroke();
  // まだ触れていない面は縁を白く光らせる。そのショットで触れた面は白い光が消える（ユーザー指定 12/13）
  const o=6,edge={top:[FIELD.left+8,FIELD.top-o,FIELD.right-8,FIELD.top-o],bottom:[FIELD.left+8,FIELD.bottom+o,FIELD.right-8,FIELD.bottom+o],
    left:[FIELD.left-o,FIELD.top+8,FIELD.left-o,FIELD.bottom-8],right:[FIELD.right+o,FIELD.top+8,FIELD.right+o,FIELD.bottom-8]};
  ctx.strokeStyle='#ffffff';ctx.lineWidth=2.5;ctx.globalAlpha=.55+.3*pulse;ctx.lineCap='round';
  for(const [side,[x1,y1,x2,y2]] of Object.entries(edge)){if(pc.sides?.has(side))continue;glowEdge(x1,y1,x2,y2,2.5,'#ffffff',8);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  ctx.globalAlpha=1;ctx.lineCap='butt';
  if(flash>0){ctx.fillStyle='#ffffff';ctx.globalAlpha=.4*flash;for(const [x,y,w,h] of Object.values(bands))ctx.fillRect(x,y,w,h);ctx.globalAlpha=1;}
  // 上の帯：POWER CHANGE と Lv ごとの倍率（現在の Lv を強調）。読みやすいよう暗い札の上に書く
  ctx.font='bold 10px "Space Grotesk", Arial, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
  const labels=[1,2,3].map(l=>'Lv.'+l+' ×'+mults[Math.min(l,mults.length)-1]);
  const widths=labels.map(t=>ctx.measureText(t).width+16),total=widths.reduce((a,b)=>a+b,0)+118;
  let x=WIDTH/2-total/2;
  ctx.fillStyle='#10131add';ctx.fillRect(x-8,4,total+12,20);
  ctx.fillStyle='#e9eef5';ctx.textAlign='left';ctx.fillText('POWER CHANGE',x,14.5);x+=118;ctx.textAlign='center';
  labels.forEach((t,i)=>{
    const on=lv===i+1,c=POWER_CHANGE_WALL.colors[i];
    if(on){ctx.fillStyle=c;ctx.fillRect(x,6,widths[i]-4,16);}
    ctx.fillStyle=on?'#ffffff':POWER_CHANGE_WALL.light[i];ctx.fillText(t,x+(widths[i]-4)/2,14.5);x+=widths[i];
  });
  // 下の帯：この手番の変化回数
  const cl='CHANGE '+(pc.changes||0)+'/'+POWER_CHANGE_WALL.maxChanges,cw=ctx.measureText(cl).width+16;
  ctx.fillStyle='#10131add';ctx.fillRect(WIDTH/2-cw/2,717,cw,18);ctx.fillStyle='#e9eef5';ctx.fillText(cl,WIDTH/2,726.5);
  ctx.restore();
}

// カウントブーストウォール（v41・第25層。モンスト本家のカウントブーストウォールが元ネタ）：外周の4面が電子基盤の帯になる（12/16 ユーザー指定で基盤風に変更）。
// 基盤の地色・配線・パッドは残り回数の色（青4・緑3・黄2・ピンク1。ICチップの黒い四角は 12/16 ユーザー指定で削除）。配線を光の信号が流れ、盤面側の縁がネオンで光る。上限に達した面は暗いグレーの基盤になり光らない。
// 触れた瞬間は白く閃く。上の帯に今の倍率と触れた回数。drawBackground から呼ぶ。
function countBoostMix(a,b,t){const p=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16));const x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');}
// 基盤の地と配線は動かないので、面・残り回数の色ごとに1度だけ画像にして貼る（12/22・描画の軽量化。最大で4面×5色）
const COUNT_BOOST_BOARDS=new Map();
function paintCountBoostBoard(ctx,len,T,color,light,dead,seed){
  // 局所座標：x＝帯に沿った向き（0〜len）、y＝0 が画面の外側、T が盤面側
  const base=dead?'#2f3238':countBoostMix(color,'#0c1424',.68),edge=dead?'#3a3d44':countBoostMix(color,'#0c1424',.42);
  const g=ctx.createLinearGradient(0,0,0,T);g.addColorStop(0,base);g.addColorStop(1,edge);ctx.fillStyle=g;ctx.fillRect(0,0,len,T);
  const trace=dead?'#5b5f68':light,pad=dead?'#6a6e77':light,y1=T*.34,y2=T*.66,cell=36;
  ctx.lineWidth=1.5;ctx.strokeStyle=trace;ctx.globalAlpha=dead?.7:.85;ctx.lineJoin='round';
  const pads=[],hash=n=>{const v=Math.sin((n+1)*12.9898+seed*78.233)*43758.5453;return v-Math.floor(v);};
  for(let i=0,x0=0;x0<len;i++,x0+=cell){
    const type=Math.floor(hash(i)*4);
    ctx.beginPath();
    if(type===0){ctx.moveTo(x0,y1);ctx.lineTo(x0+cell,y1);ctx.moveTo(x0+18,y2);ctx.lineTo(x0+cell,y2);pads.push([x0+18,y2]);}
    else if(type===1){ctx.moveTo(x0,y1);ctx.lineTo(x0+12,y1);ctx.lineTo(x0+12+(y2-y1),y2);ctx.lineTo(x0+cell,y2);ctx.moveTo(x0+cell,y1);ctx.lineTo(x0+26,y1);pads.push([x0+26,y1]);}
    else if(type===2){ctx.moveTo(x0,y1);ctx.lineTo(x0+cell,y1);ctx.moveTo(x0,y2);ctx.lineTo(x0+14,y2);ctx.lineTo(x0+14,T*.88);ctx.moveTo(x0+cell,y2);ctx.lineTo(x0+22,y2);pads.push([x0+14,T*.88],[x0+22,y2]);}
    else{ctx.moveTo(x0,y2);ctx.lineTo(x0+cell,y2);ctx.moveTo(x0,y1);ctx.lineTo(x0+10,y1);ctx.lineTo(x0+10,T*.12);pads.push([x0+10,y1]);ctx.moveTo(x0+24,y2);ctx.lineTo(x0+24,T*.12);pads.push([x0+24,T*.12]);}
    ctx.stroke();
  }
  ctx.globalAlpha=1;
  for(const [x,y] of pads){ctx.fillStyle=pad;ctx.beginPath();ctx.arc(x,y,2.8,0,TAU);ctx.fill();ctx.fillStyle=base;ctx.beginPath();ctx.arc(x,y,1.1,0,TAU);ctx.fill();}
}
function drawCountBoostBoard(len,T,color,light,dead,clock,seed){
  const y1=T*.34,y2=T*.66,scale=canvas.width/WIDTH,key=[len,T,color,seed,scale].join('|');
  let board=COUNT_BOOST_BOARDS.get(key);
  if(!board){
    if(COUNT_BOOST_BOARDS.size>=20)COUNT_BOOST_BOARDS.clear(); // 画面の大きさが変わった時の古い画像を捨てる
    board=document.createElement('canvas');board.width=Math.ceil(len*scale);board.height=Math.ceil(T*scale);
    const g=board.getContext('2d');g.scale(scale,scale);paintCountBoostBoard(g,len,T,color,light,dead,seed);
    COUNT_BOOST_BOARDS.set(key,board);
  }
  ctx.drawImage(board,0,0,board.width/scale,board.height/scale);
  if(!dead){ // 配線を流れる光の信号
    ctx.fillStyle='#ffffff';
    for(let k=0;k<3;k++){const x=((clock*70+k*len/3+seed*53)%len+len)%len;ctx.globalAlpha=.9;glowDot(x,k%2?y2:y1,1.8,color,8);ctx.beginPath();ctx.arc(x,k%2?y2:y1,1.8,0,TAU);ctx.fill();}
    ctx.globalAlpha=1;
  }
}
function drawCountBoostWalls(){
  const cb=state.countBoost,set=countBoostSettings()||{},max=set.count??2,clock=state.clock||0,pulse=.5+.5*Math.sin(clock*5);
  const left=side=>cb?.left?.[side]??max;
  const T=FIELD.top,sides={top:[0,0,0,WIDTH],bottom:[0,HEIGHT,0,WIDTH],left:[0,FIELD.bottom,-Math.PI/2,FIELD.bottom-FIELD.top],right:[WIDTH,FIELD.top,Math.PI/2,FIELD.bottom-FIELD.top]};
  ctx.save();
  Object.entries(sides).forEach(([side,[tx,ty,rot,len]],seed)=>{
    const n=left(side),dead=n<=0,flash=Math.max(0,1-(clock-(cb?.flashAt?.[side]??-99))/.35);
    ctx.save();ctx.translate(tx,ty);if(side==='bottom')ctx.scale(1,-1);else if(rot)ctx.rotate(rot);
    drawCountBoostBoard(len,T,countBoostColor(n),countBoostLight(n),dead,clock,seed);
    if(flash>0){ctx.fillStyle='#ffffff';ctx.globalAlpha=.45*flash;ctx.fillRect(0,0,len,T);ctx.globalAlpha=1;}
    ctx.restore();
  });
  // 盤面側のネオンの縁（面ごとに色を変える。使い終わった面は暗いグレーで光らない）
  const o=4,edge={top:[FIELD.left-o,FIELD.top-o,FIELD.right+o,FIELD.top-o],bottom:[FIELD.left-o,FIELD.bottom+o,FIELD.right+o,FIELD.bottom+o],
    left:[FIELD.left-o,FIELD.top-o,FIELD.left-o,FIELD.bottom+o],right:[FIELD.right+o,FIELD.top-o,FIELD.right+o,FIELD.bottom+o]};
  ctx.lineCap='round';
  for(const [side,[x1,y1,x2,y2]] of Object.entries(edge)){
    const n=left(side),dead=n<=0,color=countBoostColor(n),flash=Math.max(0,1-(clock-(cb?.flashAt?.[side]??-99))/.35);
    if(!dead)glowEdge(x1,y1,x2,y2,4,color,10+6*pulse+14*flash);
    ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    if(!dead){ctx.strokeStyle=flash>0?'#ffffff':'#ffffffcc';ctx.lineWidth=1.2+2*flash;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  }
  ctx.lineCap='butt';
  // 上の帯：COUNT BOOST と今の倍率（触れた回数 / 合計の上限）
  const total=max*4,touches=cb?.touches||0,mult=countBoostMultiplier();
  ctx.font='bold 10px "Space Grotesk", Arial, sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
  const label='COUNT BOOST  '+touches+'/'+total+'  ATK ×'+mult,tw=ctx.measureText(label).width+18;
  ctx.fillStyle='#10131aee';ctx.fillRect(WIDTH/2-tw/2,5,tw,18);ctx.strokeStyle='#ffffff88';ctx.lineWidth=1;ctx.strokeRect(WIDTH/2-tw/2+.5,5.5,tw-1,17);
  ctx.fillStyle=touches?'#ffe27a':'#e9eef5';ctx.fillText(label,WIDTH/2,14.5);
  ctx.restore();
}

// ===========================================================================
// ベクトルウォール（v44・第29層〜。処理は simulation.js 末尾の touchVectorWalls）
// 見た目は本家に寄せる：壁の区間にマゼンタの光る帯を置き、帯の上に「盤面の内側（壁に垂直）」を向いた矢印（くの字）を並べる。
// 矢印は根元から先端へ光が流れ、盤面側にも薄い矢印が内側へ流れて進む向きを示す。使用済みの区間（そのターン）はグレーで光らない。
// ===========================================================================
const VECTOR_PHASES=16; // 矢印の光の流れを何枚の画像に分けるか
function drawVectorWalls(g){
  const walls=g.vectorWalls||[];if(!walls.length)return;
  const C=VECTOR_WALL.colors,t=state.clock||0;
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  walls.forEach((w,i)=>{
    const used=state.vectorUsed?.has(i),vertical=w.side==='left'||w.side==='right',length=w.end-w.start;
    const x=vertical?(w.side==='left'?FIELD.left:FIELD.right):w.start,y=vertical?w.start:(w.side==='top'?FIELD.top:FIELD.bottom);
    const flash=Math.max(0,1-(t-(state.vectorFlash?.[i]??-99))/.4);
    ctx.save();ctx.translate(x,y);
    if(vertical)ctx.transform(0,1,w.side==='left'?1:-1,0,0,0);else if(w.side==='bottom')ctx.scale(1,-1);
    // 座標は「壁に沿って +x、盤面の内側へ +y」。帯は y=-14〜4（壁の外側の余白に重ねる）
    if(!used)pasteGlow('vector'+length,[0,-14,length,18],C.main,12+10*flash,g=>g.fillRect(0,-14,length,18));
    const gap=20,count=Math.max(1,Math.floor((length-8)/gap)),off=(length-(count-1)*gap)/2;
    // 帯・矢印・盤面側の縁（白く光る線）・両端の留め具（スパークウォール・スルーウォールと同じシンプルな四角）を1枚の画像にして貼る（12/22）。
    // 矢印（内側向きのくの字）は光が壁に沿って流れるので、流れの1周ぶんを VECTOR_PHASES 枚に分けて順に貼る
    const phase=used?0:Math.floor(((t*7/TAU)%1)*VECTOR_PHASES);
    pasteBody('vector'+length+','+used+','+phase,[0,-14,length,20],g=>{
      const band=g.createLinearGradient(0,-14,0,4);
      if(used){band.addColorStop(0,'#3f434a');band.addColorStop(1,C.used);}
      else{band.addColorStop(0,C.deep);band.addColorStop(.55,C.main);band.addColorStop(1,C.light);}
      g.fillStyle=band;g.fillRect(0,-14,length,18);g.lineCap='round';g.lineJoin='round';
      g.strokeStyle=used?'#a3a8b0':'#fff4fc';g.lineWidth=2;g.beginPath();g.moveTo(1,4);g.lineTo(length-1,4);g.stroke();
      g.lineWidth=2.6;
      for(let k=0;k<count;k++){
        const cx=off+k*gap;g.strokeStyle=used?'#c9ccd2':`rgba(255,255,255,${.825+.175*Math.sin((phase+.5)/VECTOR_PHASES*TAU-k*.8)})`;
        for(const y of [-10,-4]){g.beginPath();g.moveTo(cx-6,y);g.lineTo(cx,y+7);g.lineTo(cx+6,y);g.stroke();}
      }
      for(const at of [0,length-5]){g.fillStyle=used?'#4d555f':'#6a0f50';g.fillRect(at,-14,5,20);g.fillStyle=used?'#8f99a5':C.light;g.fillRect(at+1,-11,3,14);}
    });
    // 盤面側：薄い矢印が内側へ流れる（未使用のみ）
    if(!used){
      for(let row=0;row<2;row++){
        const p=((t*1.6+row*.5)%1),dy=8+p*34;ctx.globalAlpha=(1-p)*.5+.25*flash;
        ctx.translate(0,dy);
        pasteBody('vectorFlow'+length,[0,-9,length,14],g=>{g.lineCap='round';g.lineJoin='round';g.strokeStyle=C.main;g.lineWidth=2.2;g.beginPath();for(let k=0;k<count;k+=2){const cx=off+k*gap;g.moveTo(cx-7,-6);g.lineTo(cx,2);g.lineTo(cx+7,-6);}g.stroke();});
        ctx.translate(0,-dy);
      }
      ctx.globalAlpha=1;
    }
    if(flash>0){ctx.fillStyle='#ffffff';ctx.globalAlpha=.5*flash;ctx.fillRect(5,-14,length-10,18);ctx.globalAlpha=1;}
    ctx.restore();
  });
  ctx.restore();
}

// 一斉発射式レーザーベース（S-6）：モンストの回転式レーザーベースを参考にした金属の台座＋砲台。
//   外周に4つの留め具、中央に回転台と砲身（先端に色の帯）。帯・光・ランプ・レーザーは手番キャラのキャラカラー（12/21）。砲身は回らず（12/23 廃止）、最初は上向き。稼働中は光って残り発射回数（最大4）のランプを点ける。
//   4回撃ったベースは使用済みとして暗くする（次のショットで元に戻る）。砲身は最後に撃った方向を向いたまま止まる。
//   発光（shadowBlur）も台座も毎フレーム描く（軽量化は、カイの指定で 12/26 に元へ戻した。画像化しないこと）。
function drawLaserBase(p,i){
  const r=p.r??LASER_BASE.r,b=state.laserBase,shots=b?.shots?.get(i)||0;
  const used=shots>=LASER_BASE.maxShots,active=!!b?.active?.has(i)&&!used,pulse=.5+.5*Math.sin(state.clock*6);
  const aim=b?.aim?.get(i)??-Math.PI/2; // 最後に撃った方向。まだ撃っていなければ上
  const col=laserBaseColor(); // 手番キャラの色（帯・光・ランプ・レーザー）
  ctx.save();ctx.translate(p.x,p.y);
  if(active){ctx.save();ctx.shadowColor=col;ctx.shadowBlur=14+10*pulse;ctx.strokeStyle=col+Math.round((.55+.35*pulse)*255).toString(16).padStart(2,'0');ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r+7,0,TAU);ctx.stroke();ctx.restore();}
  // 4つの留め具（斜め）
  for(let k=0;k<4;k++){
    ctx.save();ctx.rotate(Math.PI/4+k*Math.PI/2);
    ctx.fillStyle='#8a9099';ctx.strokeStyle='#30343a';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(-8,-r+4);ctx.lineTo(-6,-r-4);ctx.lineTo(6,-r-4);ctx.lineTo(8,-r+4);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#d5dae0';ctx.beginPath();ctx.arc(0,-r-.5,1.8,0,TAU);ctx.fill();
    ctx.restore();
  }
  // 台座（メタリックの円盤）と内側の段
  const metal=ctx.createLinearGradient(-r,-r,r,r);metal.addColorStop(0,'#f3f5f7');metal.addColorStop(.5,'#a9b0b8');metal.addColorStop(1,'#565c64');
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle=metal;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#2f3338';ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,r*.74,0,TAU);ctx.fillStyle='#5d636b';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#1e2125';ctx.stroke();
  const inner=ctx.createRadialGradient(-r*.2,-r*.2,0,0,0,r*.6);inner.addColorStop(0,'#e6e9ec');inner.addColorStop(1,'#7b828a');
  ctx.beginPath();ctx.arc(0,0,r*.6,0,TAU);ctx.fillStyle=inner;ctx.fill();ctx.strokeStyle='#2a2d32';ctx.stroke();
  // 砲身（先端に赤い帯）
  ctx.save();ctx.rotate(aim);
  const len=r*1.05,w=r*.26;
  const barrel=ctx.createLinearGradient(0,-w,0,w);barrel.addColorStop(0,'#c9ced4');barrel.addColorStop(.5,'#f4f6f8');barrel.addColorStop(1,'#6d737b');
  ctx.fillStyle=barrel;ctx.strokeStyle='#2b2f34';ctx.lineWidth=1.3;ctx.beginPath();ctx.rect(0,-w/2,len,w);ctx.fill();ctx.stroke();
  ctx.fillStyle=active?col:col+'b0';ctx.fillRect(len*.62,-w/2,len*.16,w);
  ctx.fillStyle='#f6f6f6';ctx.fillRect(len*.8,-w/2,len*.06,w);
  ctx.fillStyle='#1c1f23';ctx.beginPath();ctx.arc(len,0,w*.32,0,TAU);ctx.fill();
  ctx.restore();
  // 回転台の中心（稼働中は赤く光る）
  ctx.beginPath();ctx.arc(0,0,r*.3,0,TAU);ctx.fillStyle='#3a3f45';ctx.fill();ctx.strokeStyle='#15171a';ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,r*.15,0,TAU);ctx.fillStyle=active?laserBaseLight():'#22262b';ctx.globalAlpha=active?.7+.3*pulse:1;ctx.fill();ctx.globalAlpha=1;
  // 残り発射回数のランプ（稼働中のみ点灯）
  for(let k=0;k<LASER_BASE.maxShots;k++){
    const a=-Math.PI/2+(k-(LASER_BASE.maxShots-1)/2)*.42,x=Math.cos(a)*(r*.87),y=Math.sin(a)*(r*.87),lit=active&&k<LASER_BASE.maxShots-shots;
    ctx.beginPath();ctx.arc(x,y,2.6,0,TAU);ctx.fillStyle=lit?col:'#3b3f45';ctx.fill();
  }
  if(used){ctx.globalAlpha=.6;ctx.fillStyle='#1d2127';ctx.beginPath();ctx.arc(0,0,r+6,0,TAU);ctx.fill();ctx.globalAlpha=1;}
  ctx.restore();
}
// レイヤーガード（S-6〜）：層の数だけ、敵と同じ形（四角・円・多角形など）の青い装甲板を外側に重ねて描く（12/21 ユーザー指定で敵の形に合わせた）。
//   ダメージリンク（水色の細い線1本＋右下の丸い数字）と見分けがつくよう、こちらは濃い青の太い帯＋白い縁取り＋角の鋲＋右上の盾マーク（残りの層数）。
//   層が剥がれた直後は帯が一瞬白く光る（enemy.layerFlash）。drawEnemy の中（敵の中心へ移動済み）から呼ぶ。
function drawLayerGuard(enemy,r){
  const n=enemy.layers||0,flash=Math.max(0,1-(state.clock-(enemy.layerFlash??-9))/.35);
  const corners=enemy.shape==='circle'?8:enemy.shape==='polygon'||enemy.shape==='square'?enemy.sides:0;
  ctx.save();ctx.lineJoin='round';
  for(let k=0;k<n;k++){
    const R=r+9+k*9;
    // 帯・発光・縁の線・角の鋲は1枚の画像（12/23）。揺れも回転もさせない（12/26 カイの指定）
    const still=-Math.PI/2+(enemy.sides===4?Math.PI/4:0),half=(enemy.shape==='square'?R*Math.SQRT1_2:R)+16;
    const studs=g=>{g.beginPath();for(let j=0;j<corners;j++){const a=still+j*TAU/corners,x=Math.cos(a)*R,y=Math.sin(a)*R;g.moveTo(x+3,y);g.arc(x,y,3,0,TAU);}g.fillStyle='#edf3ff';g.fill();g.strokeStyle='#26408f';g.lineWidth=1;g.stroke();};
    pasteBody('guard'+enemy.shape+enemy.sides+','+R+!!flash,[-half,-half,half*2,half*2],g=>{
      g.lineJoin='round';g.lineWidth=6;enemyPath(enemy,R,still,g);
      if(!flash)g.globalAlpha=.78;g.strokeStyle='#3c5fd0';bakeGlow(g,'#3c5fd0',6*WIDTH/canvas.width,()=>g.stroke());g.globalAlpha=1;
      if(flash){g.strokeStyle='#ffffff';g.stroke();}
      g.strokeStyle='rgba(236,244,255,.95)';g.lineWidth=1.4;g.stroke();
      enemyPath(enemy,R+3.4,still,g);g.strokeStyle='rgba(32,52,128,.85)';g.lineWidth=1;g.stroke();
      if(corners)studs(g);
    },{rim:enemy.shape==='square'?26:0});
  }
  // 盾のマークと層数
  ctx.translate(r*.72,-r*.66);
  ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(10,-8);ctx.lineTo(9,4);ctx.quadraticCurveTo(6,10,0,13);ctx.quadraticCurveTo(-6,10,-9,4);ctx.lineTo(-10,-8);ctx.closePath();
  ctx.fillStyle='#3c5fd0';ctx.fill();ctx.strokeStyle='#e8f0ff';ctx.lineWidth=1.6;ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(n),0,1);ctx.textBaseline='alphabetic';
  ctx.restore();
}

// ===== パワーバトン（第33層） =====
// 本家と同じく、持ち主の足元に金の飾りと白い結晶が付く。飾りは1度だけ画像にして貼る（動くのは小さな光だけ）。
function batonCrystal(g,x,y,angle,len,w){
  g.save();g.translate(x,y);g.rotate(angle);
  const c=g.createLinearGradient(-w,0,w,0);c.addColorStop(0,'#ffffff');c.addColorStop(.48,'#eaf6ff');c.addColorStop(.5,'#b9d9f2');c.addColorStop(1,'#f3fbff');
  g.beginPath();g.moveTo(0,-len);g.lineTo(w,-len*.42);g.lineTo(w*.55,0);g.lineTo(-w*.55,0);g.lineTo(-w,-len*.42);g.closePath();
  g.fillStyle=c;g.fill();g.strokeStyle='#8a6a2c';g.lineWidth=1.1;g.stroke();
  g.beginPath();g.moveTo(0,-len);g.lineTo(0,-1);g.strokeStyle='rgba(120,170,210,.65)';g.lineWidth=.8;g.stroke();
  g.restore();
}
function paintBatonCrest(g){
  const halo=g.createRadialGradient(0,0,22,0,0,56);halo.addColorStop(0,'rgba(255,214,92,.75)');halo.addColorStop(.55,'rgba(255,186,46,.34)');halo.addColorStop(1,'rgba(255,170,30,0)');
  g.fillStyle=halo;g.beginPath();g.arc(0,0,56,0,TAU);g.fill();
  for(const s of [-1,1])for(const [a,len,w] of [[2.2,20,6],[1.72,25,7],[1.24,21,6]])batonCrystal(g,Math.sin(a)*27*s,-Math.cos(a)*27,a*s,len,w);
  // 足元の金の台（三又の受け）
  const gold=g.createLinearGradient(0,18,0,46);gold.addColorStop(0,'#fff3bd');gold.addColorStop(.45,'#f2b632');gold.addColorStop(1,'#8f560b');
  g.lineJoin='round';g.fillStyle=gold;g.strokeStyle='#6d4208';g.lineWidth=1.3;
  g.beginPath();g.arc(0,0,33,Math.PI*.14,Math.PI*.86);g.quadraticCurveTo(-13,38,0,49);g.quadraticCurveTo(13,38,Math.cos(Math.PI*.14)*33,Math.sin(Math.PI*.14)*33);g.closePath();g.fill();g.stroke();
  g.beginPath();g.arc(0,38,4,0,TAU);g.fillStyle='#ff6a3c';g.fill();g.strokeStyle='#fff0c0';g.lineWidth=1;g.stroke();
}
function drawBatonCrest(unit){
  if(!holdsBaton(unit)||state.powerBaton.fall!==null||state.powerBaton.pass)return;
  const t=state.clock||0;
  pasteBody('batonCrest',[-58,-58,116,116],paintBatonCrest);
  ctx.save();ctx.fillStyle='#fff6cf';ctx.beginPath();
  for(let i=0;i<5;i++){const u=(t*.55+i/5)%1,a=i*2.51+.4,x=Math.cos(a)*34,y=26-u*62,r=2.4*Math.sin(u*Math.PI);if(r>.1){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU);}}
  ctx.globalAlpha=.85;ctx.fill();ctx.globalAlpha=1;
  const text='BATON ×'+batonStageMultiplier();ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.lineJoin='round';
  ctx.strokeStyle='rgba(60,32,0,.8)';ctx.lineWidth=3;ctx.strokeText(text,0,-46);ctx.fillStyle='#ffd45c';ctx.fillText(text,0,-46);
  ctx.restore();
}
// バトン本体（棒の両端に結晶）。降ってくる時と渡している途中だけ描く
function drawBatonItem(x,y,angle,scale){
  ctx.save();ctx.translate(x,y);
  const halo=ctx.createRadialGradient(0,0,2,0,0,40*scale);halo.addColorStop(0,'rgba(255,236,160,.9)');halo.addColorStop(1,'rgba(255,180,40,0)');ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,0,40*scale,0,TAU);ctx.fill();
  ctx.rotate(angle);ctx.scale(scale,scale);
  const gold=ctx.createLinearGradient(-6,0,6,0);gold.addColorStop(0,'#fff3bd');gold.addColorStop(.45,'#f2b632');gold.addColorStop(1,'#8f560b');
  batonCrystal(ctx,0,-13,0,20,7);batonCrystal(ctx,0,13,Math.PI,20,7);
  ctx.fillStyle=gold;ctx.strokeStyle='#6d4208';ctx.lineWidth=1.3;ctx.beginPath();ctx.roundRect(-5,-15,10,30,4);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ff6a3c';ctx.fillRect(-5,-3,10,6);
  ctx.restore();
}
function drawPowerBaton(){
  const b=state.powerBaton;if(!b||(b.fall===null&&!b.pass))return;
  const u=state.units.find(holdsBaton);if(!u)return;
  if(b.pass){const k=clamp(b.pass.age/POWER_BATON.pass,0,1);drawBatonItem(b.pass.x+(u.x-b.pass.x)*k,b.pass.y+(u.y-b.pass.y)*k-Math.sin(k*Math.PI)*34,k*TAU,1);return;}
  if(b.fall<0)return;
  const k=clamp(b.fall/POWER_BATON.fall,0,1),top=FIELD.top-20,y=top+(u.y-top)*k*k;
  const beam=ctx.createLinearGradient(0,top,0,y);beam.addColorStop(0,'rgba(255,220,120,0)');beam.addColorStop(1,'rgba(255,220,120,.55)');
  ctx.fillStyle=beam;ctx.fillRect(u.x-9,top,18,Math.max(0,y-top));
  drawBatonItem(u.x,y,Math.sin(k*9)*.35,1.25);
}

// ===== パワーエリアショット（第34層） =====
// 引っぱっている間の矢印：本家のエレメントショットと同じく、キャラの矢印とは別の半透明の太い矢印。
function drawPowerShotArrow(){
  if(!powerAreaShotSettings()||!['ready','aiming'].includes(state.phase))return;
  const aim=launcherAim();if(!aim||aim.power<.025)return;
  const u=state.units[state.activeUnit],sway=4*Math.sin((state.clock||0)*6);
  ctx.save();ctx.translate(u.x,u.y);ctx.rotate(powerShotAngle(aim.dx,aim.dy,aim.power));
  const from=30,to=150+sway,g=ctx.createLinearGradient(from,0,to,0);g.addColorStop(0,'rgba(255,190,80,.25)');g.addColorStop(.6,'rgba(255,140,40,.8)');g.addColorStop(1,'rgba(255,92,30,.95)');
  ctx.beginPath();ctx.moveTo(from,-4);ctx.lineTo(to-34,-9);ctx.lineTo(to-40,-23);ctx.lineTo(to,0);ctx.lineTo(to-40,23);ctx.lineTo(to-34,9);ctx.lineTo(from,4);ctx.closePath();
  ctx.lineJoin='round';ctx.strokeStyle='rgba(60,20,0,.55)';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#fff3d0';ctx.lineWidth=2.4;ctx.stroke();ctx.fillStyle=g;ctx.fill();
  ctx.restore();
}
function drawPowerShotBall(){
  const b=state.powerShot?.ball;if(!b)return;
  ctx.save();ctx.fillStyle=POWER_AREA_SHOT.colors.main;
  b.trail.forEach((p,i)=>{const k=(i+1)/b.trail.length;ctx.globalAlpha=.05+.3*k;ctx.beginPath();ctx.arc(p.x,p.y,b.r*(.3+.6*k),0,TAU);ctx.fill();});
  ctx.globalAlpha=1;ctx.translate(b.x,b.y);
  pasteBody('powerShotBall',[-28,-28,56,56],g=>{
    let c=g.createRadialGradient(0,0,6,0,0,27);c.addColorStop(0,'rgba(255,170,50,.95)');c.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=c;g.beginPath();g.arc(0,0,27,0,TAU);g.fill();
    c=g.createRadialGradient(-4,-4,1,0,0,13);c.addColorStop(0,'#ffffff');c.addColorStop(.4,'#ffe58a');c.addColorStop(1,'#f0761a');g.fillStyle=c;g.beginPath();g.arc(0,0,13,0,TAU);g.fill();g.strokeStyle='#fff6d8';g.lineWidth=1.4;g.stroke();});
  ctx.restore();
}
// エリアの絵（円の面・縁・内側の模様）は1度だけ画像にする。開く瞬間だけ、広がる円を直接描く。
function paintPowerShotArea(g,r){
  const c=g.createRadialGradient(0,0,r*.1,0,0,r);c.addColorStop(0,'rgba(255,240,170,.42)');c.addColorStop(.7,'rgba(255,176,60,.34)');c.addColorStop(1,'rgba(255,128,24,.62)');
  g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
  g.save();g.shadowColor='#ff8a1e';g.shadowBlur=16;g.strokeStyle='#ffb347';g.lineWidth=5;g.beginPath();g.arc(0,0,r-2,0,TAU);g.stroke();g.restore();
  g.strokeStyle='#fff4cf';g.lineWidth=1.8;g.beginPath();g.arc(0,0,r-2,0,TAU);g.stroke();
  g.strokeStyle='rgba(255,246,214,.75)';g.lineWidth=1.4;g.beginPath();g.arc(0,0,r*.8,0,TAU);g.stroke();
  g.fillStyle='rgba(255,246,214,.8)';
  for(let i=0;i<24;i++){g.save();g.rotate(i*TAU/24);g.beginPath();g.moveTo(r*.8+3,-2.5);g.lineTo(r-9,0);g.lineTo(r*.8+3,2.5);g.closePath();g.fill();g.restore();}
}
function drawPowerShotArea(){
  const a=state.powerShot?.area;if(!a)return;
  const fade=a.endedAt===undefined?1:1-((state.clock||0)-a.endedAt)/POWER_AREA_SHOT.fade;if(fade<=0)return;
  ctx.save();ctx.translate(a.x,a.y);ctx.globalAlpha=fade;
  ctx.beginPath();ctx.rect(FIELD.left-a.x,FIELD.top-a.y,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.clip();
  const k=clamp(a.age/POWER_AREA_SHOT.grow,0,1);
  if(k<1){const r=a.r*(1-(1-k)*(1-k));ctx.fillStyle='rgba(255,190,80,.45)';ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.strokeStyle='#fff4cf';ctx.lineWidth=5;ctx.stroke();}
  else{
    pasteBody('powerShotArea'+a.r,[-a.r-20,-a.r-20,a.r*2+40,a.r*2+40],g=>paintPowerShotArea(g,a.r));
    ctx.rotate((state.clock||0)*.7);ctx.setLineDash([a.r*.35,a.r*.28]);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,a.r*.62,0,TAU);ctx.stroke();
  }
  ctx.restore();
}

// ===========================================================================
// リング（12/23・第38層〜。モンスト本家が元ネタ）：キャラを囲む斜めの輪。奥側（front=false）はキャラの前に、手前側（front=true）はキャラの後に描く。
//   輪と発光は色ごとに1回だけ作った画像を貼る（毎フレームぼかさない）。色は青→黄→赤（RING_COLORS・simulation.js 末尾）。
// ===========================================================================
function drawRing(unit,front){
  const m=ringMultipliers();if(!m)return;
  const lv=unit.ring||0,color=RING_COLORS[lv],pop=1+.35*Math.max(0,1-((state.clock||0)-(unit.ringAt??-9))/.3);
  ctx.save();if(pop>1)ctx.scale(pop,pop);
  pasteBody('allyRing'+lv+(front?'f':'b'),[-62,-40,124,80],g=>{
    const arc=(w,style,blur)=>{g.save();g.beginPath();g.ellipse(0,2,46,17,-.32,front?0:Math.PI,front?Math.PI:TAU);g.lineWidth=w;g.strokeStyle=style;if(blur){g.shadowColor=color;g.shadowBlur=blur;}g.stroke();g.restore();};
    arc(9,color+'55',18);arc(7.5,'rgba(16,22,38,.7)');arc(5.5,color);arc(1.8,front?'#ffffffe0':'#ffffff80');
  });
  if(front){
    const text='×'+m[lv];ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineJoin='round';
    ctx.strokeStyle='rgba(12,18,32,.85)';ctx.lineWidth=4;ctx.strokeText(text,-30,37);ctx.fillStyle=['#a9cdff','#ffe07a','#ff9c90'][lv];ctx.fillText(text,-30,37);
  }
  ctx.restore();
}

// バニッシュボックス（12/23・第39層〜）：半透明の灰色の箱。触れたものは暗く、最後に触れたもの（次のターンに消える）は赤く光る。消えている間は輪郭だけ。
function drawVanishBoxes(){
  const v=state.vanish;if(!v?.boxes.length)return;
  v.boxes.forEach((b,i)=>{
    const look=i===v.gone?'gone':i===v.touched.at(-1)?'last':v.touched.includes(i)?'touched':'idle';
    ctx.save();ctx.translate(b.x,b.y);
    pasteBody('vanish'+look+b.w+'x'+b.h,[-12,-12,b.w+24,b.h+24],g=>paintVanishBox(g,b.w,b.h,look));
    ctx.restore();
  });
}
function paintVanishBox(g,w,h,look){
  const box=(d,r)=>{g.beginPath();g.roundRect(d,d,w-d*2,h-d*2,r);};
  if(look==='gone'){
    box(2,7);g.setLineDash([10,8]);g.lineWidth=4;g.strokeStyle='rgba(12,18,32,.35)';g.stroke();g.lineWidth=2;g.strokeStyle='rgba(225,230,240,.75)';g.stroke();return;
  }
  const [top,mid,low,rim,line]={idle:['rgba(236,241,250,.80)','rgba(176,185,202,.72)','rgba(128,138,158,.80)','#f6f9ff','#39435a'],
    touched:['rgba(112,120,138,.90)','rgba(72,80,98,.88)','rgba(46,52,68,.92)','#a4aec4','#161c2a'],
    last:['rgba(255,150,136,.92)','rgba(226,62,56,.88)','rgba(142,22,30,.92)','#ffe1da','#5a0c12']}[look];
  if(look==='last'){g.save();box(1,8);g.shadowColor='#ff4a3c';g.shadowBlur=14;g.fillStyle='#e23e38';g.fill();g.restore();}
  const face=g.createLinearGradient(0,0,w*.35,h);face.addColorStop(0,top);face.addColorStop(.45,mid);face.addColorStop(1,low);
  box(1,8);g.fillStyle=face;g.fill();
  g.save();box(1,8);g.clip(); // ガラスのような斜めの光と、下側の影
  g.fillStyle='rgba(255,255,255,.16)';for(const [at,wide] of [[-.05,.16],[.2,.05]]){const d=Math.max(w,h),x=d*at;g.beginPath();g.moveTo(x+h*.5,0);g.lineTo(x+h*.5+d*wide,0);g.lineTo(x-h*.5+d*wide,h);g.lineTo(x-h*.5,h);g.closePath();g.fill();}
  g.fillStyle='rgba(8,12,26,.22)';g.fillRect(0,h-7,w,7);g.restore();
  box(5.5,5);g.lineWidth=1.6;g.strokeStyle=rim;g.globalAlpha=.7;g.stroke();g.globalAlpha=1;
  box(1.2,8);g.lineWidth=2.4;g.strokeStyle=line;g.stroke();
}

// ---- タイプアタック（12/26）：全キャラの上へ光の柱が落ち、着弾で光が弾ける。処理は attacks.js の updateTypeAttack ----
// 柱と閃光は1度だけ画像に描き、落ちる位置・濃さ・大きさだけを変えて貼る。色は撃種加速パネルと同じ（赤＝反射、青＝貫通）で、大ダメージを受ける側の撃種を示す。
const TYPE_ATTACK_LOOK={reflect:{main:'#ff5a4d',soft:'255,90,77'},pierce:{main:'#3aa0ff',soft:'58,160,255'}};
function drawTypeAttack(){
  for(const e of state.effects){
    if(e.type!=='typeAttack')continue;
    const look=TYPE_ATTACK_LOOK[e.restriction],T=TYPE_ATTACK;
    ctx.save();
    for(const {unit} of e.targets){
      if(e.age<T.windup+T.fall){ctx.globalAlpha=Math.min(1,e.age/.2)*.8;ctx.strokeStyle=look.main;ctx.lineWidth=2;ctx.beginPath();ctx.arc(unit.x,unit.y,unit.r+10+26*(1-Math.min(1,e.age/(T.windup+T.fall))),0,TAU);ctx.stroke();}
      for(let i=0;i<T.hits;i++){
        const t=e.age-T.windup-i*T.gap;if(t<0||t>=T.fall+T.burst)continue;
        const land=t-T.fall,fade=land>0?1-land/T.burst:1,x=unit.x+(i%2?1:-1)*(i<2?11:5),y=unit.y+[-6,5,8,-9][i%4];
        if(land<.16){ // 柱：着弾するまでは上から落ち、着弾後は細くなって消える
          ctx.save();ctx.globalAlpha=land>0?1-land/.16:1;ctx.translate(x,y-(land<0?-land/T.fall*330:0));if(land>0)ctx.scale(1-land/.16*.7,1);
          pasteBody('typeBeam'+e.restriction,[-22,-300,44,310],g=>{
            const v=g.createLinearGradient(0,-300,0,8);v.addColorStop(0,`rgba(${look.soft},0)`);v.addColorStop(.45,`rgba(${look.soft},.55)`);v.addColorStop(1,`rgba(${look.soft},.95)`);
            g.fillStyle=v;g.beginPath();g.moveTo(-9,-300);g.lineTo(9,-300);g.lineTo(20,-8);g.lineTo(0,9);g.lineTo(-20,-8);g.fill();
            const w=g.createLinearGradient(0,-300,0,8);w.addColorStop(0,'rgba(255,255,255,0)');w.addColorStop(1,'#fff');
            g.fillStyle=w;g.beginPath();g.moveTo(-3,-300);g.lineTo(3,-300);g.lineTo(9,-8);g.lineTo(0,4);g.lineTo(-9,-8);g.fill();
          },{stretch:true});ctx.restore();
        }
        if(land>=0){ // 着弾の閃光：放射状のとげと白い芯
          ctx.save();ctx.globalAlpha=fade;ctx.translate(x,y);const s=.55+.6*Math.sqrt(land/T.burst);ctx.scale(s*(i%2?-1:1),s);
          pasteBody('typeBurst'+e.restriction,[-74,-74,148,148],g=>{
            const c=g.createRadialGradient(0,0,0,0,0,72);c.addColorStop(0,`rgba(${look.soft},.9)`);c.addColorStop(.55,`rgba(${look.soft},.4)`);c.addColorStop(1,`rgba(${look.soft},0)`);
            g.fillStyle=c;g.beginPath();g.arc(0,0,72,0,TAU);g.fill();
            for(const [n,long,wide,color] of [[18,70,.13,look.main],[18,54,.1,'#fff']]){g.fillStyle=color;g.beginPath();for(let k=0;k<n;k++){const a=k*TAU/n+(k*7%5)*.05,r=long*(.62+(k*5%7)/18);g.moveTo(Math.cos(a-wide)*16,Math.sin(a-wide)*16);g.lineTo(Math.cos(a)*r,Math.sin(a)*r);g.lineTo(Math.cos(a+wide)*16,Math.sin(a+wide)*16);}g.fill();}
            g.fillStyle='#fff';g.beginPath();g.arc(0,0,19,0,TAU);g.fill();
          },{stretch:true});ctx.restore();
        }
      }
    }
    ctx.restore();
  }
}

// ---- ウォールカウントコンテナ（12/26・第43層〜）：紺色の正方形の箱（土台はキャノンコンテナと共通の paintUnitCase）。上面の丸い表示に黄色のカウントと、残りの数だけ光る目盛り。処理は simulation.js 末尾の touchWallCounts ----
// 箱は「大きさ・残り・元のカウント・状態」ごとに1度だけ画像に描いて貼る。状態：idle=通常／stop=このターンは停止（灰色）／zero=0になったターン（黄色く光る）
function drawWallCountContainers(list){
  const w=state.wallCount;if(!list.length||!w)return;
  list.forEach((c,i)=>{
    const n=w.left[i]??c.n,look=n<=0?'zero':w.stopped.has(i)?'stop':'idle',r=c.r,t=clamp((state.clock-w.at)/.3,0,1);
    ctx.save();ctx.translate(c.x,c.y);
    pasteBody('wallCount'+look+r+','+n+'/'+c.n,[-r-16,-r-16,r*2+32,r*2+32],g=>paintWallCountContainer(g,r,n,c.n,look));
    if(t<1&&look!=='stop'){ctx.globalAlpha=1-t;ctx.strokeStyle='#ffe14d';ctx.lineWidth=3;const d=r+t*12;ctx.strokeRect(-d,-d,d*2,d*2);} // 減った時だけ枠が広がる
    ctx.restore();
  });
}
function paintWallCountContainer(g,r,n,full,look){
  // plate〜edge は土台の色（paintUnitCase）。ring=丸い表示のふち、dial=その中、lit／off=目盛り、ink=数字
  const c={idle:{plate:['#3b5fa8','#2f4f92'],rim:'#5b7fc8',front:'#1d3365',slot:'#101f42',bolt:'#8ea9dc',edge:'#0e1b3a',ring:'#8ea9dc',dial:'#14254d',lit:'#ffdf3a',off:'#33497c',ink:'#ffea55'},
    stop:{plate:['#959cab','#848b9a'],rim:'#b3b9c5',front:'#5b6270',slot:'#3d434f',bolt:'#c6cbd5',edge:'#343a46',ring:'#c6cbd5',dial:'#3f4653',lit:'#b4bbc8',off:'#596170',ink:'#e2e6ed'},
    zero:{plate:['#ffe05c','#f7cd38'],rim:'#fff2a8',front:'#cf9a1c',slot:'#fff0a0',bolt:'#b98410',edge:'#7a5505',glow:'#ffd22e',ring:'#b98410',dial:'#fff6c8',lit:'#f0ae14',off:'#f0ae14',ink:'#27407a'}}[look];
  const {y,R,u}=paintUnitCase(g,r,c),disc=(d,fill)=>{g.beginPath();g.arc(0,y,d,0,TAU);g.fillStyle=fill;g.fill();};
  // 丸い表示：ふちの輪、残りの数だけ色の付く目盛り、数字
  disc(R,c.ring);disc(R-1.8*u,c.dial);
  const step=TAU/Math.max(1,full),gap=full>1?Math.min(.16,step*.3):0;g.lineWidth=3.6*u;
  for(let k=0;k<full;k++){const a=-Math.PI/2+k*step+gap/2;g.beginPath();g.arc(0,y,R-5.4*u,a,a+step-gap);g.strokeStyle=look==='zero'||k<n?c.lit:c.off;g.stroke();}
  g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.round((n>9?13:17)*u)+'px Arial';g.fillStyle=c.ink;g.fillText(String(n),0,y+1);
}

// ---- 回復弾・拡大爆破弾・ディレクションアタックの矢印（12/26・第45層〜）。処理は attacks.js の spawnEnemyBullets・fireDirectionAttacks ----
// どれも1度だけ画像に描き、位置・向き・大きさだけを変えて貼る
function drawEnemyBullets(){
  for(const e of state.effects){
    if(e.type==='healBullet')for(const b of e.bullets){
      if(b.delay>0)continue;
      ctx.save();ctx.translate(b.x,b.y);
      ctx.save();ctx.rotate(Math.atan2(b.vy,b.vx));pasteBody('healTail',[-80,-24,80,48],g=>{const v=g.createLinearGradient(-80,0,0,0);v.addColorStop(0,'rgba(69,217,155,0)');v.addColorStop(1,'rgba(69,217,155,.7)');g.fillStyle=v;g.beginPath();g.moveTo(-80,0);g.lineTo(0,-24);g.lineTo(0,24);g.fill();},{stretch:true});ctx.restore();
      pasteBody('healBullet',[-28,-28,56,56],g=>{
        g.scale(HEAL_BULLET.r/13,HEAL_BULLET.r/13);
        g.fillStyle='#1fa56d';g.beginPath();g.arc(0,0,13,0,TAU);g.fill();g.fillStyle='#4be0a2';g.beginPath();g.arc(0,0,10.5,0,TAU);g.fill();
        g.fillStyle='#fff';g.fillRect(-2.4,-7.5,4.8,15);g.fillRect(-7.5,-2.4,15,4.8);
      });
      ctx.restore();
    }
    else if(e.type==='growBomb')for(const b of e.bullets){
      if(b.delay>0)continue;
      const k=growBombSize(b)/40;
      ctx.save();ctx.translate(b.x,b.y);ctx.scale(k,k);
      pasteBody('growBomb',[-46,-58,92,104],g=>{
        // ドロップボムと同じ六角形と導火線だけ。色は少しオレンジ寄りの赤（12/26 ユーザー指定）
        g.fillStyle=g.strokeStyle='#ee7a55';g.lineWidth=6;g.beginPath();for(let i=0;i<6;i++){const a=-Math.PI/2+i*TAU/6;g.lineTo(Math.cos(a)*40,Math.sin(a)*40);}g.closePath();g.fill();
        g.beginPath();g.moveTo(0,-38);g.lineTo(18,-55);g.stroke();
      },{stretch:true});
      ctx.restore();
    }
  }
}
// 狙いを付けている間だけ、ディレクションアタックを持つ敵にショットと同じ向きの矢印を出す。色は攻撃の種類
const DIRECTION_ARROW_COLORS={pierce:['#ff7a4a','#a8260f'],laser:['#ff6fd8','#93137c'],growBomb:['#ffb02e','#a65300'],healBullet:['#4be0a2','#0d7a4c']};
function drawDirectionArrows(){
  if(!['ready','aiming'].includes(state.phase)||!state.enemies.some(e=>e.alive&&e.directionAttack))return;
  const aim=launcherAim();if(!aim||aim.power<.05)return;
  const turn=Math.atan2(aim.dy,aim.dx),slide=3*Math.sin(state.clock*7);
  for(const e of state.enemies){
    const colors=e.alive&&DIRECTION_ARROW_COLORS[e.directionAttack?.kind];if(!colors)continue;
    ctx.save();ctx.translate(e.x,e.y);ctx.rotate(turn);ctx.translate(e.r*.8+slide,0);
    pasteBody('directionArrow'+e.directionAttack.kind,[-4,-22,72,44],g=>{
      const v=g.createLinearGradient(0,0,62,0);v.addColorStop(0,colors[0]+'00');v.addColorStop(.35,colors[0]);v.addColorStop(1,colors[0]);
      const line=g.createLinearGradient(0,0,62,0);line.addColorStop(0,colors[1]+'00');line.addColorStop(.4,colors[1]);line.addColorStop(1,colors[1]);
      g.beginPath();g.moveTo(0,-7);g.lineTo(36,-7);g.lineTo(36,-18);g.lineTo(64,0);g.lineTo(36,18);g.lineTo(36,7);g.lineTo(0,7);g.closePath();
      g.lineJoin='round';g.lineWidth=5;g.strokeStyle=line;g.stroke();g.fillStyle=v;g.fill();
    },{stretch:true});
    ctx.restore();
  }
}

// ---- 減攻壁（12/28・第46層〜）。壁は drawHazardWall（ダメージウォール・減速壁と同じ見た目の紫。12/28 ユーザー指定）、処理は simulation.js 末尾 ----
// ダウン中のキャラ：紫の輪。「−90%」は触れたショットの間だけ（キャラの座標が原点）
function drawPowerDownBadge(unit){
  const C=POWER_DOWN_WALL,y=unit.r+17,label=unit.powerDownLabel&&state.phase==='moving';
  pasteBody('powerDownBadge'+unit.r+label,[-46,-46,92,y+58],g=>{
    g.strokeStyle=C.color;g.lineWidth=3;g.setLineDash([9,5]);g.beginPath();g.arc(0,0,unit.r+7,0,TAU);g.stroke();g.setLineDash([]);
    if(!label)return;
    g.fillStyle=C.deep;g.fillRect(-23,y-8,46,16);g.fillStyle='#f1dfff';g.font='bold 12px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('−90%',0,y+.5);
  });
}

// ---- 敵の攻撃力アップ（12/28・第49層）・防御ダウンのマーク：矢印と倍率（ユーザー指定）。攻撃力アップは敵の左側に赤い上矢印、防御ダウンは右側に青い下矢印。
//   壁ぎわの敵は盤面からはみ出さない位置まで寄せる。座標の原点は敵の中心 ----
function drawEnemyStatMark(enemy,side,up,value,color){
  const r=enemy.r*(enemyIsSquare(enemy)?Math.SQRT1_2:1),x=side<0?Math.max(-r-24,FIELD.left+21-enemy.x):Math.min(r+24,FIELD.right-21-enemy.x),text='×'+(+value.toFixed(2));
  ctx.save();ctx.translate(x,0);
  pasteBody('enemyStatMark'+up+color+text,[-26,-24,52,48],g=>{
    g.lineJoin='round';g.beginPath();[[0,-21],[13,-7],[6,-7],[6,4],[-6,4],[-6,-7],[-13,-7]].forEach(([px,py])=>g.lineTo(px,up?py:-17-py));g.closePath();
    g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.fillStyle=color;g.fill();
    g.font='bold 14px Arial';g.textAlign='center';g.textBaseline='middle';g.strokeText(text,0,14);g.fillText(text,0,14);
  });
  ctx.restore();
}
const drawEnemyAttackUp=enemy=>drawEnemyStatMark(enemy,-1,true,enemy.attackUp,'#d8322a');
const drawEnemyDefenseDown=enemy=>drawEnemyStatMark(enemy,1,false,enemy.defenseMultiplier,'#2468d8');
