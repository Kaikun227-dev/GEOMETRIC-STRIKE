'use strict';
function drawCannonContainer({x,y,r}) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(r/48,r/48);
  ctx.fillStyle='#c4d8db';
  ctx.strokeStyle='#78959e';
  ctx.lineWidth=2.5;
  ctx.fillRect(-46.75,-46.75,93.5,93.5);
  ctx.strokeRect(-46.75,-46.75,93.5,93.5);
  ctx.strokeStyle='#eef6f6';
  ctx.lineWidth=1.5;
  ctx.strokeRect(-41,-41,82,82);

  ctx.beginPath();
  ctx.arc(0,0,24,0,TAU);
  ctx.fillStyle='#dce9ea';
  ctx.strokeStyle='#91adb2';
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-16,-6);
  ctx.lineTo(0,-15);
  ctx.lineTo(16,-6);
  ctx.lineTo(16,6);
  ctx.lineTo(0,15);
  ctx.lineTo(-16,6);
  ctx.closePath();
  ctx.fillStyle='#74939e';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0,0,9,8,0,0,TAU);
  ctx.fillStyle='#4f707e';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-5,-5);
  ctx.quadraticCurveTo(0,-9,5,-5);
  ctx.strokeStyle='#d8eeee';
  ctx.stroke();

  ctx.strokeStyle='#86a4aa';
  ctx.lineWidth=2;
  ctx.beginPath();
  for(let i=0;i<4;i++){
    ctx.moveTo(0,-34);
    ctx.lineTo(0,-29);
    ctx.rotate(Math.PI/2);
  }
  ctx.stroke();
  ctx.restore();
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
        ctx.fillStyle=beam;ctx.shadowColor=p.light;ctx.shadowBlur=7;ctx.fillRect(0,-3,length,6);
        ctx.shadowBlur=0;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);
        ctx.strokeStyle=p.core;ctx.lineWidth=1.5;ctx.setLineDash([12,38]);ctx.lineDashOffset=-state.clock*48;ctx.stroke();ctx.restore();
      }
      drawLineEmitter(line.a,p,enabled);drawLineEmitter(line.b,p,enabled);
    }
  }
  function drawGravityField(e){
    ctx.save();ctx.translate(e.x,e.y);
    const r=e.gravity;
    const field=ctx.createRadialGradient(0,0,0,0,0,r);
    field.addColorStop(0,'#7164bb06');field.addColorStop(.83,'#7164bb10');field.addColorStop(.97,'#6673ca30');field.addColorStop(1,'#9aabff60');
    ctx.fillStyle=field;ctx.strokeStyle='#777ec2';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.stroke();
    ctx.save();ctx.rotate(state.clock*.22);
    for(let i=0;i<6;i++){
      ctx.rotate(TAU/6);ctx.strokeStyle='#8589c9';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(0,0,Math.max(1,r-5),0,.52);ctx.stroke();
      ctx.fillStyle='#7480c0';polygon(r-5,0,3,4);ctx.fill();
    }
    ctx.restore();ctx.fillStyle='#61699f';ctx.fillText('GRAVITY',0,r-12);ctx.restore();
  }

  function drawMineCore(p){
    ctx.fillStyle='#efd0cf';ctx.strokeStyle='#b85b61';
    polygon(0,0,12,8);ctx.fill();ctx.stroke();
    ctx.globalAlpha=.8+.2*Math.sin(state.clock*4+p.x);
    ctx.fillStyle='#da454c';ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fill();
  }

  function drawWarpPair(pair,index){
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

  function drawHazardWall(w,slow){
    const vertical=w.side==='left'||w.side==='right';
    const x=vertical?(w.side==='left'?FIELD.left:FIELD.right):w.start;
    const y=vertical?w.start:(w.side==='top'?FIELD.top:FIELD.bottom);
    ctx.save();ctx.translate(x,y);
    if(vertical)ctx.transform(0,1,w.side==='left'?1:-1,0,0,0);
    else if(w.side==='bottom')ctx.scale(1,-1);
    const length=w.end-w.start;
    ctx.lineWidth=7;ctx.strokeStyle=slow?'#438fd5':'#e56565';
    ctx.shadowColor=slow?'#77bbee':'#ec7777';ctx.shadowBlur=10;
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);ctx.stroke();
    ctx.shadowBlur=0;ctx.fillStyle=slow?'#91d8ff':'#ffac68';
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
    ctx.shadowColor='#59dfff';ctx.shadowBlur=12;ctx.fillStyle=g;ctx.fillRect(0,-6,length,12);ctx.shadowBlur=0;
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
    }    for(const b of g.blocks||[]){ctx.fillStyle='#c8d1dc';ctx.strokeStyle='#7c8b9f';ctx.lineWidth=2;ctx.fillRect(b.x,b.y,b.w,b.h);ctx.strokeRect(b.x,b.y,b.w,b.h);ctx.strokeStyle='#edf2f7';ctx.strokeRect(b.x+5,b.y+5,b.w-10,b.h-10);ctx.fillStyle='#64758b';ctx.fillText('BLOCK',b.x+b.w/2,b.y+b.h/2+3);}
    // HP共有：共有元の敵から、ダメージを反映する相手（ボス・中ボスなど）へ緑の点線を引く。
    for(const e of state.enemies){if(!e.alive||!e.hpShare?.length||e.transparent)continue;for(const t of selectEffectTargets(e.hpShare)){if(!t.alive||t===e)continue;ctx.save();ctx.strokeStyle='#6f9a4a88';ctx.lineWidth=2;ctx.setLineDash([4,7]);ctx.lineDashOffset=-state.clock*18;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(t.x,t.y);ctx.stroke();ctx.setLineDash([]);const ax=t.x-e.x,ay=t.y-e.y,al=Math.hypot(ax,ay)||1,mx=e.x+ax/al*Math.min(al*.5,e.r+34),my=e.y+ay/al*Math.min(al*.5,e.r+34);ctx.translate(mx,my);ctx.rotate(Math.atan2(ay,ax));ctx.fillStyle='#6f9a4a';ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-4,-5);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.restore();}}
    for(const e of state.enemies)if(e.alive&&e.gravity&&!e.transparent)drawGravityField(e);
    for(const p of state.pickups||[]){ctx.save();ctx.translate(p.x,p.y);ctx.lineWidth=2;if(p.kind==='mine'){drawMineCore(p);}else{ctx.strokeStyle='#c4992c';ctx.fillStyle='#ffe7a0';polygon(0,0,12,4);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,3,0,TAU);ctx.fill();}ctx.restore();}
    (state.powerSwitches||[]).forEach(p=>{ctx.save();ctx.translate(p.x,p.y);const color=['#aab5bf','#5cafd0','#d8a23d'][p.state];ctx.fillStyle=color+'33';ctx.strokeStyle=color;ctx.lineWidth=3;ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeRect(-p.r,-p.r,p.r*2,p.r*2);ctx.fillStyle='#52616d';ctx.font='bold 17px Arial';ctx.fillText(String(p.state),0,6);ctx.fillStyle='#667782';ctx.font='bold 8px Arial';ctx.fillText('POWER',0,p.r+12);ctx.restore();});
    (g.swords||[]).forEach((p,i)=>drawSwordPanel(p,state.swordPanelsUsed?.has(i)));
    (g.typePanels||[]).forEach((p,i)=>{ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=state.typePanelsUsed?.has(i)?.38:1;const gr=ctx.createLinearGradient(-p.r,-p.r,p.r,p.r);gr.addColorStop(0,'#c3d3f2');gr.addColorStop(.47,'#eef2fb');gr.addColorStop(.53,'#f7c898');gr.addColorStop(1,'#e8975a');ctx.fillStyle=gr;ctx.strokeStyle='#33406f';ctx.lineWidth=2;ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeStyle='#33406f';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-12,-6);ctx.lineTo(10,-6);ctx.moveTo(5,-12);ctx.lineTo(11,-6);ctx.lineTo(5,0);ctx.moveTo(12,7);ctx.lineTo(-10,7);ctx.moveTo(-5,1);ctx.lineTo(-11,7);ctx.lineTo(-5,13);ctx.stroke();ctx.fillStyle='#3f5fae';ctx.font='bold 8px Arial';ctx.textAlign='center';ctx.fillText('撃種変化',0,p.r+13);ctx.restore();});
    (g.transPanels||[]).forEach((p,i)=>{ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=state.transPanelsUsed?.has(i)?.38:1;const gr=ctx.createLinearGradient(0,-p.r,0,p.r);gr.addColorStop(0,'#c9c9fb');gr.addColorStop(1,'#6c6f9c');ctx.fillStyle=gr;ctx.strokeStyle='#2c3260';ctx.lineWidth=2;ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeStyle='#ffffffb0';ctx.setLineDash([3,3]);ctx.strokeRect(-p.r+6,-p.r+6,p.r*2-12,p.r*2-12);ctx.setLineDash([]);ctx.fillStyle='#2f3668';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText('透明',0,3);ctx.fillStyle='#5a609a';ctx.fillText('反転',0,p.r+13);ctx.restore();});
    for(const container of g.cannonContainers||[])drawCannonContainer(container);
    (g.containers||[]).forEach((c,i)=>{const left=state.containerLeft?.[i]??c.n,empty=left<=0;ctx.save();ctx.translate(c.x,c.y);ctx.fillStyle=empty?'#efe6bd':'#fae15c';ctx.strokeStyle=empty?'#b3a56a':'#b8941f';ctx.lineWidth=2;ctx.fillRect(-c.r,-c.r,c.r*2,c.r*2);ctx.strokeRect(-c.r,-c.r,c.r*2,c.r*2);ctx.strokeStyle='#ffffffa0';ctx.lineWidth=1;ctx.strokeRect(-c.r+5,-c.r+5,c.r*2-10,c.r*2-10);ctx.fillStyle=empty?'#a39a73':'#6d5509';ctx.font='bold 26px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.max(0,left)),0,2);ctx.font='bold 8px Arial';ctx.fillText('PHOTON',0,c.r-9);ctx.textBaseline='alphabetic';ctx.restore();});
    for(const p of state.heartPanels||[])drawHeartPanel(p);
    for(const f of state.heartFruits||[]){
      const t=state.clock*3+f.id,pulse=1+Math.sin(t)*.06,lv=f.level,s=f.r/14;
      const body=['#f5a3bd','#ec5f8b','#d8284f'][lv-1],edge=['#cf6f90','#b8325e','#8f1d3d'][lv-1];
      ctx.save();ctx.translate(f.x,f.y);ctx.scale(s*pulse,s*pulse);
      if(lv>=3){ctx.shadowColor='#f0cf5c';ctx.shadowBlur=16;}
      else if(lv===2){ctx.shadowColor='#f08aae';ctx.shadowBlur=8;}
      // 果実本体（ハート形）
      ctx.beginPath();ctx.moveTo(0,12);ctx.bezierCurveTo(-22,-2,-12,-17,0,-7);ctx.bezierCurveTo(12,-17,22,-2,0,12);ctx.closePath();
      ctx.fillStyle=body;ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=2/s;ctx.strokeStyle=edge;ctx.stroke();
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
    for(const wall of g.walls||[])drawHazardWall(wall,false);
    for(const wall of g.slowWalls||[])drawHazardWall(wall,true);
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
        ctx.strokeStyle=b.flash>0?'#ffffff':BARRIER_COLOR;ctx.lineWidth=b.flash>0?8:6;ctx.shadowColor=BARRIER_COLOR;ctx.shadowBlur=b.flash>0?16:6;
        ctx.strokeRect(b.x+2,b.y+2,b.w-4,b.h-4);ctx.shadowBlur=0;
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
    ctx.shadowColor = color; ctx.shadowBlur = lit ? 18 : 8; ctx.fillStyle = color;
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
        ctx.shadowColor = e.color; ctx.shadowBlur = 26;
        ctx.globalAlpha = a * .25; ctx.strokeStyle = e.color; ctx.lineWidth = e.thickness * 1.3;
        ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
        ctx.shadowBlur = 0; ctx.globalAlpha = a * .9; ctx.strokeStyle = e.color; ctx.lineWidth = e.thickness * .72; ctx.stroke();
        ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = e.thickness * .25; ctx.stroke();
      }
    }
    ctx.restore();
  }
  function drawBackground() {
    if(state.stage.underwater){drawUnderwater();return;}
    const theme=currentBackgroundTheme(),themed=!!STAGE_BACKGROUNDS[theme],ui=themed?STAGE_BACKGROUNDS[theme].ui:null; // ステージ背景（試作。このファイル末尾）
    if(themed)drawThemedBackground(theme);
    else ctx.drawImage(stageBgLayer(theme==='black'?'black':'white'),0,0,WIDTH,HEIGHT); // シンプルホワイト／ブラックも1枚の絵にキャッシュ（12/21。絵は末尾の STAGE_BG_PAINTERS.white/black）
    ctx.strokeStyle = ui?.frame||'#d9e2e8';
    ctx.strokeRect(FIELD.left, FIELD.top, FIELD.right - FIELD.left, FIELD.bottom - FIELD.top);
    ctx.strokeStyle = ui?.corner||'#c6d4dd';
    ctx.lineWidth = 2;
    [[28, 28, 1, 1], [592, 28, -1, 1], [28, 712, 1, -1], [592, 712, -1, -1]].forEach(([x, y, dx, dy]) => {
      ctx.beginPath(); ctx.moveTo(x, y + 16 * dy); ctx.lineTo(x, y); ctx.lineTo(x + 16 * dx, y); ctx.stroke();
    });
    ctx.font = '500 9px "Space Grotesk", "Arial", sans-serif';
    ctx.fillStyle = ui?.text||'#98a8b4';
    ctx.textAlign = 'left';
    ctx.fillText(`FIELD / 0${state.wave + 1}`, 43, 51);
    ctx.textAlign = 'right';
    ctx.fillText(state.enemies.some(enemy => enemy.boss) ? 'CORE DETECTED' : 'REFLECT · CONNECT', 578, 51);
    ctx.textAlign = 'left';
    ctx.fillStyle = ui?.text||'#a6b3bc';
    ctx.fillText('GEOMETRIC SYSTEM / ACTIVE', 43, 695);
    if (laserStage()) drawLaserWalls();
    if (powerChangeStage()) drawPowerChangeWalls(); // パワーチェンジウォール（このファイル末尾）
    if (countBoostStage()) drawCountBoostWalls(); // カウントブーストウォール（このファイル末尾）
    ctx.textAlign = 'right';
    ctx.fillText('X 620 : Y 740', 577, 695);
  }

  function enemyPath(enemy,radius,rotation) {
    if(enemy.shape==='cruciform'){
      const arm=.38,points=[[-arm,-1],[arm,-1],[arm,-arm],[1,-arm],[1,arm],[arm,arm],[arm,1],[-arm,1],[-arm,arm],[-1,arm],[-1,-arm],[-arm,-arm]];
      ctx.beginPath();points.forEach(([x,y],i)=>{if(i)ctx.lineTo(x*radius,y*radius);else ctx.moveTo(x*radius,y*radius);});ctx.closePath();
    }else if(enemy.shape==='starBattery'){
      ctx.beginPath();for(let i=0;i<16;i++){const angle=rotation+i*TAU/16,r=radius*(i%2?.58:1);if(i)ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);else ctx.moveTo(Math.cos(angle)*r,Math.sin(angle)*r);}ctx.closePath();
    }else    if(enemy.shape==='circle'){ctx.beginPath();ctx.arc(0,0,radius,0,TAU);}
    else polygon(0,0,radius,enemy.sides,rotation);
  }
  // Both enemy and ally definitions support replacementImage; collision geometry is unchanged.
  const replacementImages = new Map();
  function drawReplacementImage(entity, size) {
    if (!stageSettings.imageReplacement || !entity.replacementImage) return false;
    const path = entity.replacementImage;
    let img = replacementImages.get(path);
    if (!img) { img = new Image(); replacementImages.set(path, img); img.src = path; }
    if (!img.complete || !img.naturalWidth) return false;
    const scale = size / Math.max(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, -img.naturalWidth*scale/2, -img.naturalHeight*scale/2, img.naturalWidth*scale, img.naturalHeight*scale);
    return true;
  }
  function drawEnemy(enemy) {
    if (!enemy.alive) return;
    const { x, y, r } = enemy;
    const wobble = Math.sin(state.clock * 1.4 + enemy.rotation) * 0.035;
    ctx.save();
    ctx.translate(x, y);
    if(enemy.transparent)ctx.globalAlpha=.22;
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
    ctx.shadowColor = 'rgba(213, 118, 105, 0.17)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetY = 6;
    enemyPath(enemy, r, -Math.PI / 2 + wobble + (enemy.sides === 4 ? Math.PI / 4 : 0));
    ctx.fillStyle = enemy.flash ? '#fff8f4' : (enemy.tint||'#ee8c7f');
    if(enemy.restriction&&!enemy.flash){const gel=enemy.restriction==='reflect';const gradient=ctx.createLinearGradient(-r,-r,r,r);gradient.addColorStop(0,gel?'#d6f6fa':'#edf0f3');gradient.addColorStop(.4,gel?'#8ed6df':'#9ba8b6');gradient.addColorStop(1,gel?'#53adbf':'#586879');ctx.fillStyle=gradient;}
    if(enemy.transparent)ctx.globalAlpha=.08;
    ctx.fill();
    if(enemy.transparent)ctx.globalAlpha=.22;
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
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
    if(enemy.defenseMultiplier>1){ctx.font='bold 12px Arial';ctx.fillStyle='#9260b0';ctx.textAlign='center';ctx.fillText('↓ ×'+(+enemy.defenseMultiplier.toFixed(2)),r+16,0);}else if(enemy.defenseMultiplier<1){ctx.font='bold 12px Arial';ctx.fillStyle='#4a5a72';ctx.textAlign='center';ctx.fillText('↑ ×'+(+(1/enemy.defenseMultiplier).toFixed(2)),r+16,0);}
    drawPoisonStatus(0,0,r,enemy.poisonTurns);
    enemy.attacks.forEach((attack, i) => {
      const bx = (i - (enemy.attacks.length-1)/2) * 42;
      const by = -r - 10;
      ctx.beginPath(); ctx.arc(bx, by, 11, 0, TAU);
      ctx.fillStyle = attack.remaining <= 1 ? '#c65e55' : '#fff'; ctx.fill();
      ctx.strokeStyle = '#cf8478'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.font = '700 11px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = attack.remaining <= 1 ? '#fff' : '#b3584d';
      ctx.fillText(String(Math.max(0, attack.remaining)), bx, by);
      ctx.font = '9px Arial'; ctx.fillStyle = '#a9675c';
      ctx.fillText(({ sniper: '狙撃', laser: '光線', homing: '追尾', explosion: '爆発', meteor: '隕石', spread: '拡散', flarePillar:'フレア',rampage:'ランページ',poisonFog:'毒霧',spiralRay:'スパイラル',mines:'地雷', photons:'光子',vibration:'振動',reflectLaser:'反射レーザー',pierce:'貫通',revive:'蘇生',move:'移動',effect:attack.effects?.some(e=>e.type==='enableCounter')?'反撃':'効果',plusLaser:'十字',crossLaser:'クロス',wayLaser:attack.count?attack.count+'方向':'多方向',scramble:'スクランブル',reflectCross:'反射クロス',dropBomb:'ボム',poisonSpread:'毒拡散',poisonMeteor:'毒隕石',poisonBomb:'毒ボム' })[attack.kind] || FRIENDSHIP_KINDS[attack.kind]?.enemyName || FRIENDSHIP_KINDS[attack.kind]?.name || '攻撃', bx, by-20, 40);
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
    const barBelowOut = enemy.y + r + 12 + (enemy.boss ? 5 : 3) > FIELD.bottom - 10;
    if(enemy.species){ctx.font='bold 9px Arial';ctx.fillStyle=enemy.tint;ctx.textAlign='center';ctx.fillText(ENEMY_SPECIES[enemy.species]||enemy.species,0,barBelowOut?r*0.62+17:r+30);}
    const barWidth = enemy.boss ? 122 : 50;
    const barY = barBelowOut ? r * 0.62 : r + 12;
    ctx.fillStyle = '#edd9d3';
    ctx.fillRect(-barWidth / 2, barY, barWidth, enemy.boss ? 5 : 3);
    ctx.fillStyle = '#d97d70';
    ctx.fillRect(-barWidth / 2, barY, barWidth * enemy.hp / enemy.maxHp, enemy.boss ? 5 : 3);
    if(enemy.transparent&&!enemy.counterEffects?.length){ctx.save();ctx.globalAlpha=.85;ctx.fillStyle='#6c75a3';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.fillText('透明化',0,-r-20);ctx.restore();}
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
    ctx.strokeStyle=color;ctx.lineWidth=2;ctx.shadowColor=color;ctx.shadowBlur=8;
    ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
    ctx.shadowBlur=0;ctx.strokeStyle='#ffffffb0';ctx.lineWidth=2;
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
    if(powerAuraMultiplier(unit)>1){
      ctx.save();const t=state.clock||0,r=unit.r+10;
      const glow=ctx.createRadialGradient(0,0,unit.r*.65,0,0,r+19);glow.addColorStop(0,'rgba(255,210,65,0)');glow.addColorStop(.55,'rgba(255,170,35,.45)');glow.addColorStop(1,'rgba(255,90,20,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,r+19,0,TAU);ctx.fill();
      ctx.strokeStyle='#ffd35c';ctx.shadowColor='#ff8c25';ctx.shadowBlur=12;ctx.lineWidth=2;
      for(let j=0;j<9;j++){const a=j*TAU/9+t*.8,k=5+5*Math.sin(t*6+j);ctx.beginPath();ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.quadraticCurveTo(Math.cos(a+.12)*(r+k),Math.sin(a+.12)*(r+k)-8,Math.cos(a+.2)*(r+5),Math.sin(a+.2)*(r+5)-17);ctx.stroke();}
      ctx.shadowBlur=0;ctx.fillStyle='#d88c18';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('AURA ×'+powerAuraMultiplier(unit),0,unit.r+25);ctx.restore();
    }
    if(inPowerArea(unit)){ctx.strokeStyle='#d2a335';ctx.lineWidth=3;polygon(0,0,33,6,state.clock*.25);ctx.stroke();ctx.fillStyle='#98701f';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('POWER ×'+powerAreaMultiplier(unit),0,-42);}
    if(unit.barrierHp>0)drawAbilityBarrier(unit);
    if(isActive&&state.phase==='moving'&&state.touchedAllies?.size&&(state.waves[state.wave].allyTouchMultiplier??state.stage.allyTouchMultiplier)){ctx.fillStyle='#2587b0';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('ATK ×'+(state.waves[state.wave].allyTouchMultiplier??state.stage.allyTouchMultiplier),0,-56);}
    if(isActive&&state.phase==='moving'&&touchPowerActive()&&(state.touchedAllies?.size||0)>0){ctx.fillStyle='#2f6fd1';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('TOUCH ×'+touchPowerMultiplier(),0,-56);}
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
    if(isActive&&state.phase==='moving'&&(hasAbility(unit,'wb')||hasAbility(unit,'wbM'))&&(state.wallSides?.size||0)>0){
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
    ctx.shadowColor = `${unit.color}30`;
    ctx.shadowBlur = isActive ? 17 : 9;
    ctx.shadowOffsetY = 4;
    ctx.beginPath(); ctx.arc(0, 0, 27, 0, TAU);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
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
    ctx.restore();
  }

  function drawAim() {
    const unit = state.units[state.activeUnit];
    const aim = state.aiming || (state.phase === 'ready' && state.keyboardAimUntil > state.clock ? {
      dx: Math.cos(state.keyboardAngle), dy: Math.sin(state.keyboardAngle), power: state.keyboardPower,
    } : null);
    if (!aim || aim.power < 0.025) return;
    const magnitude = Math.hypot(aim.dx, aim.dy);
    const dx = aim.dx / magnitude;
    const dy = aim.dy / magnitude;
    const points = predictTrajectory(unit, { x: dx, y: dy }, 230 + 520 * aim.power);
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
    const labelX = clamp(pullX, 86, WIDTH - 86);
    const labelY = clamp(pullY + 31, 92, HEIGHT - 64);
    ctx.font = '600 10px "Space Grotesk", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#697d8b';
    if (bold) { ctx.font = '700 11px "Space Grotesk", Arial, sans-serif'; ctx.strokeStyle = 'rgba(10,16,28,.8)'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.strokeText(`POWER ${Math.round(aim.power * 100)}%`, labelX, labelY); ctx.fillStyle = '#ffffff'; }
    ctx.fillText(`POWER ${Math.round(aim.power * 100)}%`, labelX, labelY);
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
    if(effect.type==='killerFx'){ // キラー系の専用直殴りエフェクト：重力＝バリアを割る二重リングと収束線／ファースト＝交差する二本の斬撃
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
        const R2=effect.r*.5+10+p*22; // ファーストキラーの交差斬撃は控えめなサイズ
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
      ctx.shadowColor=effect.color;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(effect.x,effect.y,15,0,TAU);ctx.fill();ctx.shadowBlur=0;
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(effect.x-3,effect.y-3,7,0,TAU);ctx.fill();ctx.restore();return;
    }
    if(effect.type==='meteor'){
      if(!effect.impact)return;
      const p=effect.impact,t=clamp(1-effect.wait/(effect.fall||METEOR.fall),0,1);
      ctx.save();ctx.strokeStyle=effect.color;ctx.fillStyle=effect.color;
      ctx.globalAlpha=.4;ctx.lineWidth=1.5;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(p.x,p.y,38,0,TAU);ctx.stroke();ctx.setLineDash([]);
      const x=p.x+42*(1-t),y=p.y-160*(1-t);
      ctx.globalAlpha=.35;ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(x+21,y-72);ctx.lineTo(x,y);ctx.stroke();
      ctx.globalAlpha=1;polygon(x,y,METEOR.visualRadius,6);ctx.fill();ctx.fillStyle='#fff';polygon(x,y,10,4);ctx.fill();ctx.restore();return;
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
        ctx.shadowColor = effect.color; ctx.shadowBlur = 16;
        ctx.lineWidth = effect.width * (0.45 + 0.55 * effect.flash); ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = effect.width * 0.3 * (0.4 + 0.6 * effect.flash); ctx.stroke();
      }
    } else if (effect.type === 'homing') {
      if (effect.delay <= 0) {
        for (let i = 1; i < effect.trail.length; i++) {
          ctx.globalAlpha = i / effect.trail.length * 0.5;
          ctx.strokeStyle = effect.color; ctx.lineWidth = 2 + i * 0.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(effect.trail[i - 1].x, effect.trail[i - 1].y); ctx.lineTo(effect.trail[i].x, effect.trail[i].y); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.shadowColor = effect.color; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(effect.x, effect.y, 6, 0, TAU); ctx.fillStyle = effect.color; ctx.fill();
        ctx.shadowBlur = 0;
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
      ctx.shadowColor = beam.color; ctx.shadowBlur = 10;
      ctx.lineWidth = beam.width ?? 4; ctx.strokeStyle = beam.color;
      ctx.beginPath(); ctx.moveTo(beam.x1, beam.y1); ctx.lineTo(beam.x2, beam.y2); ctx.stroke();
      ctx.lineWidth = beam.coreWidth ?? 1.5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
    }
    state.effects.forEach(drawAttackEffect);
    // 波紋・粒子：見た目は同じまま、1個ごとの save/restore をやめて軽くする（v16）
    if(state.rings.length){ctx.save();
    for (const ripple of state.rings) {
      const progress = 1 - ripple.life / ripple.max;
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
      ctx.font = '600 23px "Space Grotesk", Arial, sans-serif'; ctx.fillText(notice.title, 310, y);
      ctx.font = '400 11px "Noto Sans JP", sans-serif'; ctx.fillStyle = '#8b9ba6'; ctx.fillText(notice.sub, 310, y + 23); ctx.restore();
    }
    if (state.phase === 'enemy') {
      ctx.save(); ctx.textAlign = 'center'; ctx.font = '600 10px "Space Grotesk", Arial, sans-serif'; ctx.fillStyle = '#c8847a'; ctx.fillText('ENEMY TURN', 310, 667); ctx.restore();
    }
  }

  // 敵移動：次の移動先を灰色の破線円と矢印で予告し、移動直後は残像の線を残す
  function drawMoveGhosts() {
    for (const e of state.enemies) {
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
    drawBackground();
    drawGimmicks();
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
    drawVisionClones(); // ビジョンベースの分身（このファイル末尾）
    state.units.filter(unit => unit.id !== state.activeUnit).forEach(drawUnit);
    drawUnit(state.units[state.activeUnit]);
    drawUltimateOverlay();
    drawFlareBursts();
    drawFloatingLabels();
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

  function frame(timestamp) {
    const dt = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.035) : 0;
    previousTime = timestamp;
    if (screen === 'battle') {
      update(dt);
      render();
    }
    requestAnimationFrame(frame);
  }
function drawUnderwater(){
 const lv=state.waterLevel||1,pal=[['#79e1ed','#258ebd','#0b416e'],['#328fb9','#155b88','#082a50'],['#164967','#0b2b4e','#030f28']][lv-1];
 ctx.save();const g=ctx.createLinearGradient(0,0,WIDTH,HEIGHT);g.addColorStop(0,pal[0]);g.addColorStop(.48,pal[1]);g.addColorStop(1,pal[2]);ctx.fillStyle=g;ctx.fillRect(0,0,WIDTH,HEIGHT);
 ctx.fillStyle='#a7edff';for(let i=0;i<6;i++){const x=60+i*100+Math.sin(state.clock*.3+i)*12;ctx.globalAlpha=.035;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+25,0);ctx.lineTo(x+150,HEIGHT);ctx.lineTo(x+55,HEIGHT);ctx.closePath();ctx.fill();}
 ctx.strokeStyle='#b1efff';ctx.lineWidth=1;for(let i=0;i<18;i++){ctx.globalAlpha=.15;const x=45+(i*79)%530,y=710-((state.clock*18+i*43)%680);ctx.beginPath();ctx.arc(x,y,2+i%4,0,TAU);ctx.stroke();}
 ctx.globalAlpha=1;ctx.strokeStyle=pal[0];ctx.lineWidth=6;ctx.strokeRect(FIELD.left,FIELD.top,FIELD.right-FIELD.left,FIELD.bottom-FIELD.top);ctx.strokeStyle='#b8f1ff';ctx.lineWidth=1;ctx.strokeRect(FIELD.left+4,FIELD.top+4,FIELD.right-FIELD.left-8,FIELD.bottom-FIELD.top-8);
 ctx.fillStyle='#a9e9ff';ctx.font='bold 14px sans-serif';ctx.textAlign='left';ctx.fillText('水中 Lv.'+lv+'  /  速度 −'+[50,70,90][lv-1]+'%・パワー −'+[30,45,60][lv-1]+'%',45,55);if(state.waterPower)ctx.fillText('壁反発：次の直殴り ×3',45,76);if(laserStage())drawLaserWalls();if(powerChangeStage())drawPowerChangeWalls();if(countBoostStage())drawCountBoostWalls();ctx.restore();
}

// 感電状態・感電キラーの描画
const oldElectricEnemy=drawEnemy;
drawEnemy=function(e){oldElectricEnemy(e);if(!e.alive||!(e.shockTurns>0))return;drawShockStatus(e);};
function drawShockStatus(e){
 ctx.save();const t=state.clock,seed=Math.floor(t*12),r=e.r;
 // Broken electric arcs instead of poison bubbles. Keep the status badge below-right.
 for(let i=0;i<4;i++){const a=i*TAU/4+.25;const p={x:e.x+Math.cos(a)*(r+3),y:e.y+Math.sin(a)*(r+3)},q={x:e.x+Math.cos(a+.55)*(r+6),y:e.y+Math.sin(a+.55)*(r+6)};ctx.globalAlpha=.25;revisedLightning(p,q,'#14a9ee',seed+i,6);ctx.globalAlpha=.95;revisedLightning(p,q,'#56cfff',seed+i,2);}
 const x=clamp(e.x+r*.65,FIELD.left+26,FIELD.right-26),y=clamp(e.y+r*.65,FIELD.top+14,FIELD.bottom-14);
 ctx.globalAlpha=1;ctx.fillStyle='#103c5b';ctx.fillRect(x-24,y-11,48,22);ctx.strokeStyle='#68e4ff';ctx.lineWidth=1;ctx.strokeRect(x-24,y-11,48,22);
 ctx.fillStyle='#fff36b';ctx.beginPath();ctx.moveTo(x-13,y-8);ctx.lineTo(x-20,y+1);ctx.lineTo(x-14,y+1);ctx.lineTo(x-17,y+8);ctx.lineTo(x-8,y-2);ctx.lineTo(x-14,y-2);ctx.closePath();ctx.fill();ctx.fillStyle='#d6faff';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.shockTurns+'T',x+7,y+1);ctx.restore();
}
// 火炎状態（v25）：体の下のあたりから火の粉がゆらゆらと立ちのぼる軽いエフェクト＋左下に残りターン数のバッジ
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
 ctx.globalAlpha=1;ctx.fillStyle='#5b1d0c';ctx.fillRect(x-24,y-11,48,22);ctx.strokeStyle='#ff9a4a';ctx.lineWidth=1;ctx.strokeRect(x-24,y-11,48,22);
 burnBadgeFlame(x-14,y+8,15,5);
 ctx.fillStyle='#ffe3c4';ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(e.burnTurns+'T',x+7,y+1);ctx.restore();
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
 ctx.save();ctx.globalAlpha=1-Math.max(0,k-.8)*5;ctx.shadowColor='#f5c84f';ctx.shadowBlur=14;
 ctx.fillStyle='#f5c84f';ctx.strokeStyle='#a58123';ctx.lineWidth=1.5;polygon(x,y,9,4);ctx.fill();ctx.stroke();
 ctx.shadowBlur=0;ctx.fillStyle='#fff';polygon(x,y-1,3.5,4);ctx.fill();ctx.restore();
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
  // 面：縁へ向かって濃くなるグラデーション
  const field=ctx.createRadialGradient(0,0,0,0,0,r);
  field.addColorStop(0,flareRgba(c,red?.2+.32*charge:.05));field.addColorStop(.7,flareRgba(c,.08));field.addColorStop(.94,flareRgba(c,.26));field.addColorStop(1,flareRgba(c,.5));
  ctx.fillStyle=field;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
  // 波紋：中心から外へ広がる
  for(let k=0;k<2;k++){const u=(t*(red?1.4:.45)+seed+k*.5)%1;ctx.strokeStyle=flareRgba(c,(1-u)*.3);ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*(.15+.8*u),0,TAU);ctx.stroke();}
  // 外周：二重リング
  ctx.strokeStyle=flareRgba(c,.95);ctx.lineWidth=red?4.5:2.6;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
  ctx.strokeStyle=flareRgba(c,.45);ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,r-9,0,TAU);ctx.stroke();
  // 回転する弧と菱形（重力バリアと同じ意匠）
  ctx.save();ctx.rotate(spin);
  for(let i=0;i<6;i++){
   ctx.rotate(TAU/6);ctx.strokeStyle=flareRgba(light,.9);ctx.lineWidth=red?5:3.4;
   ctx.beginPath();ctx.arc(0,0,Math.max(1,r-5),0,.62);ctx.stroke();
   ctx.fillStyle=flareRgba(light,.95);polygon(r-5,0,3.6,4);ctx.fill();
  }
  ctx.restore();
  // 内側の逆回転リング：4分割の弧と目盛
  ctx.save();ctx.rotate(-spin*1.4);ctx.strokeStyle=flareRgba(c,.8);ctx.lineWidth=2.2;
  for(let i=0;i<4;i++){ctx.rotate(TAU/4);ctx.beginPath();ctx.arc(0,0,r*.64,.12,1.18);ctx.stroke();}
  ctx.lineWidth=1.4;
  for(let i=0;i<24;i++){ctx.rotate(TAU/24);ctx.beginPath();ctx.moveTo(r*.52,0);ctx.lineTo(r*.52+(i%6?4:8),0);ctx.stroke();}
  ctx.restore();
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
  ctx.save();
  if(!dim){ctx.shadowColor=col.main;ctx.shadowBlur=16;}
  const base=dim||col.darkBase?'#1d1f24':PANEL_BASE_LIGHT;
  ctx.fillStyle=base;ctx.beginPath();ctx.roundRect(-r,-r,r*2,r*2,4);ctx.fill();
  ctx.restore();
  const rg=ctx.createRadialGradient(0,0,r*.15,0,0,r*1.4);
  rg.addColorStop(0,dim?'#3a3d44':col.main+(col.darkBase?'88':'55'));rg.addColorStop(.55,dim?'#2b2d33':col.darkBase?col.deep+'66':col.main+'22');rg.addColorStop(1,base);
  ctx.fillStyle=rg;ctx.beginPath();ctx.roundRect(-r,-r,r*2,r*2,4);ctx.fill();
  ctx.strokeStyle=dim?'#55595f':col.main;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-r+1,-r+1,r*2-2,r*2-2,3);ctx.stroke();
}

// アイコンを光らせて描く：path() でパスを作り、外側のにじみ→本体のグラデ→中心の明るい芯の順に重ねる
function panelGlowIcon(path,s,col,dim,pulse=1){
  ctx.save();ctx.scale(s*pulse,s*pulse);
  if(dim){path();ctx.fillStyle='#6b6f77';ctx.fill();ctx.restore();return;}
  ctx.shadowColor=col.main;ctx.shadowBlur=16;path();ctx.fillStyle=col.main;ctx.fill();
  ctx.shadowBlur=6;ctx.shadowColor=col.core;
  const g=ctx.createRadialGradient(0,-2,1,0,0,16);g.addColorStop(0,col.core);g.addColorStop(col.whiteCore?.62:.5,col.whiteCore?col.core:col.main);g.addColorStop(col.whiteCore?.8:.5,col.main);g.addColorStop(1,col.deep);
  path();ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
  ctx.lineWidth=1.2/s;ctx.strokeStyle=col.core+'cc';path();ctx.stroke();
  ctx.restore();
}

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
function shoePath(){
  ctx.beginPath();
  ctx.moveTo(-10,-11);ctx.lineTo(-10,7);ctx.lineTo(14,7);ctx.quadraticCurveTo(15,-1,6,-2);ctx.lineTo(0,-5);ctx.lineTo(-2,-11);ctx.closePath();
  // 翼（かかと側の3枚羽）
  ctx.moveTo(-10,-7);ctx.quadraticCurveTo(-18,-14,-21,-6);ctx.quadraticCurveTo(-16,-7,-10,-3);
  ctx.moveTo(-10,-2);ctx.quadraticCurveTo(-19,-4,-21,2);ctx.quadraticCurveTo(-15,0,-10,2);
}
// ハート（角の丸い大きなハート）
function heartPath(){ctx.beginPath();ctx.moveTo(0,14);ctx.bezierCurveTo(-26,-2,-14,-22,0,-9);ctx.bezierCurveTo(14,-22,26,-2,0,14);ctx.closePath();}
// 剣（上向き）
function swordPath(){
  ctx.beginPath();
  ctx.moveTo(0,-19);ctx.lineTo(4.5,-13);ctx.lineTo(4.5,5);ctx.lineTo(11,5);ctx.lineTo(11,8.5);ctx.lineTo(3,8.5);ctx.lineTo(3,15);
  ctx.arc(0,16.5,3.5,-.3,Math.PI+.3);ctx.lineTo(-3,8.5);ctx.lineTo(-11,8.5);ctx.lineTo(-11,5);ctx.lineTo(-4.5,5);ctx.lineTo(-4.5,-13);ctx.closePath();
}
function drawBoostPanel(p,used){drawGlowPanel(p,PANEL_GLOW.boost,shoePath,'BOOST',used,(p.x+p.y)*.01,.95);}

function drawTypeBoostPanel(p){
  const col=PANEL_GLOW[p.color],used=state.phase==='moving'&&state.typeBoostUsed?.has(p.id);p.flash=Math.max(0,(p.flash||0)-1/60);
  if(p.flash>0){ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=p.flash;ctx.strokeStyle=col.main;ctx.lineWidth=3;ctx.shadowColor=col.main;ctx.shadowBlur=14;ctx.strokeRect(-p.r-6,-p.r-6,p.r*2+12,p.r*2+12);ctx.restore();}
  drawGlowPanel(p,col,shoePath,TYPE_BOOST.colors[p.color].label,used,(p.x+p.y)*.01+p.id,.95);
}

function drawHeartPanel(p){drawGlowPanel(p,PANEL_GLOW.heart,heartPath,'+200',false,(p.x+p.y)*.01,1.05);}

function drawSwordPanel(p,used){drawGlowPanel(p,PANEL_GLOW.sword,swordPath,'+100%',used,(p.x+p.y)*.01,1.05);}

// ---- ランチャーパネル ----
// 上向きの発射矢印＋発射台
function launcherPath(){
  ctx.beginPath();
  ctx.moveTo(0,-19);ctx.lineTo(13,-5);ctx.lineTo(5.5,-5);ctx.lineTo(5.5,5);ctx.lineTo(-5.5,5);ctx.lineTo(-5.5,-5);ctx.lineTo(-13,-5);ctx.closePath();
  ctx.moveTo(-14,9);ctx.lineTo(14,9);ctx.lineTo(14,14);ctx.lineTo(-14,14);ctx.closePath();
}
function drawLauncherPanel(p,i){
  const occupied=(state.units||[]).some(u=>u.launchReady===i);
  if(occupied){
    const t=panelClock(),k=(t*1.6)%1;
    ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=1-k;ctx.strokeStyle=LAUNCHER_GLOW.main;ctx.lineWidth=3;ctx.shadowColor=LAUNCHER_GLOW.main;ctx.shadowBlur=12;
    const g=p.r+4+k*16;ctx.strokeRect(-g,-g,g*2,g*2);ctx.restore();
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
    const points=predictTrajectory(u,{x:dx,y:dy},230+520*aim.power);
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
  // 床の影
  ctx.fillStyle='rgba(36,42,54,.24)';ctx.beginPath();ctx.ellipse(0,r*sq*.14,r*1.05,r*sq*1.04,0,0,TAU);ctx.fill();
  ctx.save();ctx.scale(1,sq);
  // 外周のリム（金属）と継ぎ目の刻み
  let g=ctx.createLinearGradient(0,-r,0,r);g.addColorStop(0,used?'#8b9099':'#a7aeb8');g.addColorStop(.45,used?'#4f545c':'#59606b');g.addColorStop(1,'#2b3037');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.strokeStyle='#1d2127';ctx.lineWidth=1.6;ctx.stroke();
  ctx.fillStyle=used?'#666b73':'#7b828d';ctx.strokeStyle='#30353c';ctx.lineWidth=.8;
  for(let k=0;k<SLOW_FLOOR_FX.notches;k++){ctx.save();ctx.rotate(k*TAU/SLOW_FLOOR_FX.notches);ctx.fillRect(r*.73,-r*.075,r*.2,r*.15);ctx.strokeRect(r*.73,-r*.075,r*.2,r*.15);ctx.restore();}
  // 内輪
  g=ctx.createLinearGradient(0,-r*.7,0,r*.7);g.addColorStop(0,used?'#b9bdc3':'#e1e4e8');g.addColorStop(1,used?'#6a7079':'#7a818b');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*.68,0,TAU);ctx.fill();ctx.strokeStyle='#3b4149';ctx.lineWidth=1.2;ctx.stroke();
  // コア（使用済みは灰色で光らない）
  if(used){
    g=ctx.createRadialGradient(0,0,0,0,0,r*.55);g.addColorStop(0,'#c9c6b8');g.addColorStop(1,'#77746a');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*.5,0,TAU);ctx.fill();
  }else{
    const glow=.55+.25*Math.sin(t*6+seed)+hit*.7;
    g=ctx.createRadialGradient(0,0,0,0,0,r*.55);g.addColorStop(0,'#fffbe2');g.addColorStop(.42,'#ffe043');g.addColorStop(1,'#c79405');
    ctx.shadowColor='#ffd000';ctx.shadowBlur=6+10*glow;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*.5,0,TAU);ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.5;ctx.lineCap='round';
    for(const o of [0,Math.PI]){ctx.beginPath();ctx.arc(0,0,r*.3,t*3.4+o,t*3.4+o+2.1);ctx.stroke();}
  }
  ctx.restore();
  if(!used){
    // 垂直に立ちのぼる弱いオーラ：コアの幅の淡い黄色の光が上へ薄れていく（ゆらめく）＋昇る光の粒
    const H=r*(2.1+.2*Math.sin(t*2.3+seed))*(1+hit*.4),w=r*.62*(1+.06*Math.sin(t*3.1+seed));
    g=ctx.createLinearGradient(0,0,0,-H);g.addColorStop(0,'rgba(255,214,40,'+(.42+.25*hit)+')');g.addColorStop(.55,'rgba(255,226,90,'+(.2+.1*hit)+')');g.addColorStop(1,'rgba(255,240,160,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-w,0);ctx.quadraticCurveTo(-w*.95,-H*.6,-w*.45,-H);ctx.lineTo(w*.45,-H);ctx.quadraticCurveTo(w*.95,-H*.6,w,0);ctx.closePath();ctx.fill();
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
  ctx.shadowColor=def.color;ctx.shadowBlur=10;
  ctx.beginPath();ctx.arc(0,0,f.r,0,TAU);ctx.fillStyle='#ffffff';ctx.fill();
  ctx.shadowBlur=0;ctx.lineWidth=2.5;ctx.strokeStyle=def.color;ctx.stroke();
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
  // 4つの爪（上下左右）
  for(let k=0;k<4;k++){
    ctx.save();ctx.rotate(k*Math.PI/2);
    ctx.fillStyle='#7d848d';ctx.strokeStyle='#3a3f46';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(-7,-r+3);ctx.lineTo(-5,-r-5);ctx.lineTo(5,-r-5);ctx.lineTo(7,-r+3);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#c9ced5';ctx.fillRect(-3,-r-3,6,3);
    ctx.restore();
  }
  // 外周リング（メタリック）
  const metal=ctx.createLinearGradient(-r,-r,r,r);metal.addColorStop(0,'#f1f3f6');metal.addColorStop(.45,'#a7aeb7');metal.addColorStop(1,'#5b6169');
  ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fillStyle=metal;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#353a41';ctx.stroke();
  // 同心円の段差（外側ほど明るく、中心へ向かって暗くなる）
  const rings=[[.8,'#6b717a','#eef1f4'],[.64,'#585e66','#d3d8de'],[.48,'#454a51','#b4bac2'],[.33,'#33373d','#8d939b']];
  for(const [k,dark,light] of rings){
    const g=ctx.createRadialGradient(-r*k*.3,-r*k*.3,0,0,0,r*k);g.addColorStop(0,light);g.addColorStop(1,dark);
    ctx.beginPath();ctx.arc(0,0,r*k,0,TAU);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#1f2226';ctx.stroke();
  }
  ctx.beginPath();ctx.arc(0,0,r*.18,0,TAU);ctx.fillStyle='#14161a';ctx.fill();
  // 使用済み：暗い膜をかぶせる
  if(used){ctx.globalAlpha=.62;ctx.fillStyle='#1d2127';ctx.beginPath();ctx.arc(0,0,r+6,0,TAU);ctx.fill();ctx.globalAlpha=1;}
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
    const g=dir==='h'?ctx.createLinearGradient(0,y,0,y+h):ctx.createLinearGradient(x,0,x+w,0);
    g.addColorStop(inner?0:1,dark);g.addColorStop(.5,color);g.addColorStop(inner?.85:.15,light);g.addColorStop(inner?1:0,color);
    ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
    // 表面のツヤ（細い白い帯）
    ctx.fillStyle='#ffffff';ctx.globalAlpha=.32;
    if(dir==='h')ctx.fillRect(x,inner?y+h*.18:y+h*.62,w,h*.2);else ctx.fillRect(inner?x+w*.18:x+w*.62,y,w*.2,h);
    ctx.globalAlpha=1;
  }
  // 外周の縁取り（濃い色）
  ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.strokeRect(1,1,WIDTH-2,HEIGHT-2);
  // 盤面側の縁：角の丸い濃い色の線＋白い細線（立体的な段差）
  const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();};
  ctx.shadowColor=color;ctx.shadowBlur=8+6*pulse+12*flash;ctx.strokeStyle=dark;ctx.lineWidth=4;
  rr(FIELD.left-3,FIELD.top-3,FIELD.right-FIELD.left+6,FIELD.bottom-FIELD.top+6,10);ctx.stroke();
  ctx.shadowBlur=0;ctx.strokeStyle='#ffffffdd';ctx.lineWidth=1.2;rr(FIELD.left-1,FIELD.top-1,FIELD.right-FIELD.left+2,FIELD.bottom-FIELD.top+2,9);ctx.stroke();
  // まだ触れていない面は縁を白く光らせる。そのショットで触れた面は白い光が消える（ユーザー指定 12/13）
  const o=6,edge={top:[FIELD.left+8,FIELD.top-o,FIELD.right-8,FIELD.top-o],bottom:[FIELD.left+8,FIELD.bottom+o,FIELD.right-8,FIELD.bottom+o],
    left:[FIELD.left-o,FIELD.top+8,FIELD.left-o,FIELD.bottom-8],right:[FIELD.right+o,FIELD.top+8,FIELD.right+o,FIELD.bottom-8]};
  ctx.shadowColor='#ffffff';ctx.shadowBlur=8;ctx.strokeStyle='#ffffff';ctx.lineWidth=2.5;ctx.globalAlpha=.55+.3*pulse;ctx.lineCap='round';
  for(const [side,[x1,y1,x2,y2]] of Object.entries(edge)){if(pc.sides?.has(side))continue;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.lineCap='butt';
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
function drawCountBoostBoard(len,T,color,light,dead,clock,seed){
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
  if(!dead){ // 配線を流れる光の信号
    ctx.fillStyle='#ffffff';ctx.shadowColor=color;ctx.shadowBlur=8;
    for(let k=0;k<3;k++){const x=((clock*70+k*len/3+seed*53)%len+len)%len;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(x,k%2?y2:y1,1.8,0,TAU);ctx.fill();}
    ctx.shadowBlur=0;ctx.globalAlpha=1;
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
    ctx.shadowColor=dead?'transparent':color;ctx.shadowBlur=dead?0:10+6*pulse+14*flash;
    ctx.strokeStyle=color;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    ctx.shadowBlur=0;if(!dead){ctx.strokeStyle=flash>0?'#ffffff':'#ffffffcc';ctx.lineWidth=1.2+2*flash;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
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
    const band=ctx.createLinearGradient(0,-14,0,4);
    if(used){band.addColorStop(0,'#3f434a');band.addColorStop(1,C.used);}
    else{band.addColorStop(0,C.deep);band.addColorStop(.55,C.main);band.addColorStop(1,C.light);}
    ctx.shadowColor=used?'transparent':C.main;ctx.shadowBlur=used?0:12+10*flash;
    ctx.fillStyle=band;ctx.fillRect(0,-14,length,18);ctx.shadowBlur=0;
    // 盤面側の縁（白く光る線）
    ctx.strokeStyle=used?'#a3a8b0':'#fff4fc';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(1,4);ctx.lineTo(length-1,4);ctx.stroke();
    // 帯の上の矢印（内側向きのくの字）。光が壁に沿って流れる
    const gap=20,count=Math.max(1,Math.floor((length-8)/gap)),off=(length-(count-1)*gap)/2;
    for(let k=0;k<count;k++){
      const cx=off+k*gap,wave=used?0:.5+.5*Math.sin(t*7-k*.8);
      ctx.strokeStyle=used?'#c9ccd2':`rgba(255,255,255,${.65+.35*wave})`;ctx.lineWidth=2.6;
      ctx.beginPath();ctx.moveTo(cx-6,-10);ctx.lineTo(cx,-3);ctx.lineTo(cx+6,-10);ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx-6,-4);ctx.lineTo(cx,3);ctx.lineTo(cx+6,-4);ctx.stroke();
    }
    // 盤面側：薄い矢印が内側へ流れる（未使用のみ）
    if(!used){
      ctx.strokeStyle=C.main;ctx.lineWidth=2.2;
      for(let row=0;row<2;row++){
        const p=((t*1.6+row*.5)%1),dy=8+p*34;ctx.globalAlpha=(1-p)*.5+.25*flash;
        for(let k=0;k<count;k+=2){const cx=off+k*gap;ctx.beginPath();ctx.moveTo(cx-7,dy-6);ctx.lineTo(cx,dy+2);ctx.lineTo(cx+7,dy-6);ctx.stroke();}
      }
      ctx.globalAlpha=1;
    }
    if(flash>0){ctx.fillStyle='#ffffff';ctx.globalAlpha=.5*flash;ctx.fillRect(0,-14,length,18);ctx.globalAlpha=1;}
    // 両端の留め具（スパークウォール・スルーウォールと同じシンプルな四角）
    for(const at of [0,length-5]){ctx.fillStyle=used?'#4d555f':'#6a0f50';ctx.fillRect(at,-14,5,20);ctx.fillStyle=used?'#8f99a5':C.light;ctx.fillRect(at+1,-11,3,14);}
    ctx.restore();
  });
  ctx.restore();
}

// 一斉発射式レーザーベース（S-6）：モンストの回転式レーザーベースを参考にした金属の台座＋砲台。
//   外周に4つの留め具、中央に回転台と砲身（先端に色の帯）。帯・光・ランプ・レーザーは手番キャラのキャラカラー（12/21）。踏まれていない時は砲身がゆっくり回り、稼働中は光って残り発射回数（最大4）のランプを点ける。
//   4回撃ったベースは使用済みとして暗くする（次のショットで元に戻る）。砲身は最後に撃った方向を向く。
function drawLaserBase(p,i){
  const r=p.r??LASER_BASE.r,b=state.laserBase,shots=b?.shots?.get(i)||0;
  const used=shots>=LASER_BASE.maxShots,active=!!b?.active?.has(i)&&!used,pulse=.5+.5*Math.sin(state.clock*6);
  const aim=b?.aim?.has(i)?b.aim.get(i):-Math.PI/2+(active||used?0:state.clock*.6+i*.9);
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
  const rot=-Math.PI/2+Math.sin(state.clock*1.4+enemy.rotation)*.035+(enemy.sides===4?Math.PI/4:0);
  const corners=enemy.shape==='circle'?8:enemy.shape==='polygon'||enemy.shape==='square'?enemy.sides:0;
  ctx.save();ctx.lineJoin='round';
  for(let k=0;k<n;k++){
    const R=r+9+k*9;
    enemyPath(enemy,R,rot);
    ctx.shadowColor='#3c5fd0';ctx.shadowBlur=6;ctx.strokeStyle=flash?'#ffffff':'rgba(60,95,208,.78)';ctx.lineWidth=6;ctx.stroke();ctx.shadowBlur=0;
    ctx.strokeStyle='rgba(236,244,255,.95)';ctx.lineWidth=1.4;ctx.stroke();
    enemyPath(enemy,R+3.4,rot);ctx.strokeStyle='rgba(32,52,128,.85)';ctx.lineWidth=1;ctx.stroke();
    // 角の鋲（円の敵は8か所）
    for(let j=0;j<corners;j++){const a=(enemy.shape==='circle'?state.clock*.2:rot)+j*TAU/corners;
      ctx.beginPath();ctx.arc(Math.cos(a)*R,Math.sin(a)*R,3,0,TAU);ctx.fillStyle='#edf3ff';ctx.fill();ctx.strokeStyle='#26408f';ctx.lineWidth=1;ctx.stroke();}
  }
  // 盾のマークと層数
  ctx.translate(r*.72,-r*.66);
  ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(10,-8);ctx.lineTo(9,4);ctx.quadraticCurveTo(6,10,0,13);ctx.quadraticCurveTo(-6,10,-9,4);ctx.lineTo(-10,-8);ctx.closePath();
  ctx.fillStyle='#3c5fd0';ctx.fill();ctx.strokeStyle='#e8f0ff';ctx.lineWidth=1.6;ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(n),0,1);ctx.textBaseline='alphabetic';
  ctx.restore();
}

// ===========================================================================
// ステージ背景（試作・12/21）：ステージ共通設定「背景」で選ぶ（白・黒以外）。ステージ（またはエリア）に background:'キー' を書くと、設定が白の時はその背景になる。
//   starTomb＝モンストの破壊の星墓を模した石板の墓所（12/21 リメイク、氷の棘なし）／space＝シンプルで暗い宇宙／nebula＝銀河の帯と星雲の見える宇宙／
//   dreamcore＝パステルの市松模様と雲のドリームコア（屋内）／backrooms＝黄ばんだ壁紙と蛍光灯のバックルーム／mecha＝鋼板・配管・回路の機械空間／
//   hell＝Vampire Survivors の1665号室を模した暗い地獄の部屋（赤く光るひび割れと火の粉）／glacier＝南極・北極の氷河／forest＝森林／
//   sky＝青空の雲の上／kinki＝モンストの禁忌の獄を模した封印の岩窟／wafu＝和風の木造の板の間／
//   モンストのステージが元ネタ（12/21）：church＝古い教会（フィロソフィア）／cyber＝サイバー（ダウト）／geoTemple＝幾何学な神殿（パラドクス）／
//   ruins＝荒廃した都市（カウシーディヤ）。nebula はイデア、mecha はアンフェアのステージ風に作り直した。
//   追加（12/21）：requiem＝鎮魂場（レクイエム）／nocturne＝夜想空間（ノクターン）／garden＝庭園（セレナーデ）／nightTown＝夜の繁華街（クシミタマ）／sea＝海中／lab＝薄暗い怪しいラボ。
//   追加6種の壁は bgWallBand で描く（厚みは BG_NEW_WALL。少し厚めで、髑髏・花・サンゴは縁を波打たせる）。シンプルホワイト／ブラックもキャッシュする。
// 動かない部分は背景ごとに一度だけ別のキャンバスへ描いてキャッシュし、毎フレームは貼り付け＋少しの動き（星の瞬き・雪・火の粉など）だけを描く。
// ui＝その背景の上に描く枠・四隅・文字の色。
// ===========================================================================
const STAGE_BACKGROUNDS={
 starTomb:{ui:{frame:'#5f6b78',corner:'#4d5864',text:'#4a5664'}},
 space:{ui:{frame:'#2a3550',corner:'#3d4b6e',text:'#6f7da0'}},
 nebula:{ui:{frame:'#3a2a6a',corner:'#8a5ac8',text:'#a99ae0'}},
 dreamcore:{ui:{frame:'#d9b8d6',corner:'#c79cc3',text:'#a47aa6'}},
 backrooms:{ui:{frame:'#8f7d3a',corner:'#7a6a2c',text:'#6e5f28'}},
 mecha:{ui:{frame:'#4a3a50',corner:'#c9a24a',text:'#a08aa8'}},
 hell:{ui:{frame:'#4a1014',corner:'#7a1a1e',text:'#a0484a'}},
 glacier:{ui:{frame:'#7fb4d8',corner:'#5a95c2',text:'#3f78a6'}},
 forest:{ui:{frame:'#2a4a20',corner:'#5a3e22',text:'#a8c98a'}},
 sky:{ui:{frame:'#ffffff',corner:'#cfe6ff',text:'#2f6fb8'}},
 kinki:{ui:{frame:'#3a1430',corner:'#8a1a2c',text:'#b0587a'}},
 wafu:{ui:{frame:'#3e2614',corner:'#8a5a30',text:'#6b4424'}},
 church:{ui:{frame:'#a89c84',corner:'#8a7d62',text:'#7a6e58'}},
 cyber:{ui:{frame:'#0a3f9a',corner:'#7fe8ff',text:'#e0f8ff'}},
 geoTemple:{ui:{frame:'#5a6385',corner:'#2c4fa8',text:'#4a5272'}},
 ruins:{ui:{frame:'#3f6a34',corner:'#c9a43a',text:'#3f6a30'}},
 requiem:{ui:{frame:'#3a1418',corner:'#c8202c',text:'#c88a7a'}},
 nocturne:{ui:{frame:'#1a2a6a',corner:'#d8b860',text:'#b8c8f0'}},
 garden:{ui:{frame:'#3f5a2a',corner:'#9a7ad0',text:'#e8f0d0'}},
 nightTown:{ui:{frame:'#3a1a14',corner:'#e0a040',text:'#f0c890'}},
 sea:{ui:{frame:'#0a6a8a',corner:'#ff8a6a',text:'#e0fbff'}},
 lab:{ui:{frame:'#2a3230',corner:'#e0c020',text:'#a8c8a0'}}
};
function currentBackgroundTheme(){
 const set=stageSettings.backgroundColor;
 if(set==='random'){ // ランダム：バトルごとに1つ選んで state に覚える（シンプルホワイト・ブラックは除く）
  if(!state.randomBackground){const keys=Object.keys(STAGE_BG_PAINTERS).filter(k=>k!=='white'&&k!=='black');state.randomBackground=keys[Math.floor(Math.random()*keys.length)];}
  return state.randomBackground;}
 if(set&&set!=='white')return set;
 return state.waves?.[state.wave]?.background??state.stage?.background??'white';
}
const STAGE_BG_CACHE=new Map();
function bgRandom(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
// 背景をキャッシュ用のキャンバスに描く（2倍解像度）。layer：'base'＝動かない絵、'glow'＝明滅させる光の層（地獄のひび割れ・機械の回路）
function stageBgLayer(theme,layer='base'){
 const key=theme+':'+layer;if(STAGE_BG_CACHE.has(key))return STAGE_BG_CACHE.get(key);
 const c=document.createElement('canvas');c.width=WIDTH*2;c.height=HEIGHT*2;const g=c.getContext('2d');g.scale(2,2);
 const rnd=bgRandom([...key].reduce((a,ch)=>a*31+ch.charCodeAt(0),7));
 (STAGE_BG_PAINTERS[theme]?.[layer]||(()=>{}))(g,rnd);
 STAGE_BG_CACHE.set(key,c);return c;
}
function drawThemedBackground(theme){
 ctx.drawImage(stageBgLayer(theme),0,0,WIDTH,HEIGHT);
 STAGE_BG_PAINTERS[theme]?.live?.(ctx,state.clock||0);
}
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
const twinkle=(seed,t)=>.5+.5*Math.sin(t*(1.3+seed%1.7)+seed*7.1);
const STAGE_BG_PAINTERS={
 white:{base(g){bgSimple(g,false);}},
 black:{base(g){bgSimple(g,true);}},
 // 星墓の遺跡（リメイク）：冷たい灰青の大きな石板を敷き詰めた墓所。石板の割れ・欠け落ちた穴・散らばる瓦礫、
 //   中央に彫られた星の紋章、四方は積み石の壁と崩れた柱、うっすら漂う冷気。氷の棘（ダメージウォール相当）は描かない
 starTomb:{
  base(g,rnd){
   const gr=g.createLinearGradient(0,0,0,HEIGHT);gr.addColorStop(0,'#a9b4bf');gr.addColorStop(1,'#929fac');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   const S=82,ox=(WIDTH-Math.ceil(WIDTH/S)*S)/2,oy=(HEIGHT-Math.ceil(HEIGHT/S)*S)/2,holes=[];
   const slab=(x,y,w,h)=>{const v=170+Math.floor(rnd()*26),b=rnd()*8;
    g.fillStyle='rgb('+(v-10)+','+(v-1)+','+Math.floor(v+8+b)+')';g.fillRect(x+2,y+2,w-4,h-4);
    for(let i=0;i<5;i++){g.fillStyle=rnd()<.5?'rgba(90,104,120,.10)':'rgba(255,255,255,.10)';const rx=x+4+rnd()*(w-16),ry=y+4+rnd()*(h-16);g.fillRect(rx,ry,6+rnd()*14,3+rnd()*8);} // 石のムラ
    g.fillStyle='rgba(255,255,255,.38)';g.fillRect(x+2,y+2,w-4,2);g.fillRect(x+2,y+2,2,h-4);   // 面取りの明るい縁
    g.fillStyle='rgba(60,72,88,.35)';g.fillRect(x+2,y+h-4,w-4,2);g.fillRect(x+w-4,y+2,2,h-4);  // 影の縁
    if(rnd()<.22){g.strokeStyle='rgba(70,82,98,.6)';g.lineWidth=1.1;g.beginPath();let px=x+rnd()*w,py=y+2;g.moveTo(px,py);for(let k=0;k<5;k++){px=clamp(px+(rnd()-.5)*26,x+3,x+w-3);py+=h/5;g.lineTo(px,Math.min(py,y+h-3));}g.stroke();
     g.strokeStyle='rgba(255,255,255,.25)';g.translate(1,1);g.stroke();g.translate(-1,-1);}};
   g.fillStyle='#5f6b78';g.fillRect(0,0,WIDTH,HEIGHT); // 目地
   for(let y=oy;y<HEIGHT;y+=S)for(let x=ox;x<WIDTH;x+=S){const r=rnd();
    if(r<.09&&x>40&&x<WIDTH-120&&y>40&&y<HEIGHT-120){holes.push([x,y]);continue;}
    if(r<.3){const v=rnd()<.5;if(v){slab(x,y,S/2,S);slab(x+S/2,y,S/2,S);}else{slab(x,y,S,S/2);slab(x,y+S/2,S,S/2);}}else slab(x,y,S,S);}
   // 欠け落ちた石板：暗い穴と底の瓦礫
   for(const [x,y] of holes){const hg=g.createLinearGradient(x,y,x,y+S);hg.addColorStop(0,'#2c333d');hg.addColorStop(1,'#46505c');g.fillStyle=hg;g.fillRect(x+2,y+2,S-4,S-4);
    g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+2,y+2,S-4,7);for(let i=0;i<5;i++)stoneChunk(g,rnd,x+12+rnd()*(S-24),y+18+rnd()*(S-30),5+rnd()*7,'#6c7886');}
   // 中央の星の紋章（彫り込み）
   const cx=WIDTH/2,cy=HEIGHT/2;const carve=(f)=>{g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.save();g.translate(1.2,1.2);f();g.stroke();g.restore();g.strokeStyle='rgba(58,70,86,.55)';g.lineWidth=2;f();g.stroke();};
   carve(()=>{g.beginPath();g.arc(cx,cy,150,0,TAU);});carve(()=>{g.beginPath();g.arc(cx,cy,128,0,TAU);});
   carve(()=>{g.beginPath();for(let k=0;k<=5;k++){const a=-Math.PI/2+k*TAU*2/5;g.lineTo(cx+Math.cos(a)*124,cy+Math.sin(a)*124);}});
   carve(()=>{g.beginPath();for(let k=0;k<16;k++){const a=k*TAU/16;g.moveTo(cx+Math.cos(a)*130,cy+Math.sin(a)*130);g.lineTo(cx+Math.cos(a)*148,cy+Math.sin(a)*148);}});
   // 瓦礫（縁と穴の周りに多め）
   for(let i=0;i<70;i++){const edge=rnd()<.55;let x,y;if(edge){const s=Math.floor(rnd()*4);x=s<2?(s?WIDTH-30-rnd()*50:30+rnd()*50):30+rnd()*(WIDTH-60);y=s>=2?(s===3?HEIGHT-30-rnd()*50:30+rnd()*50):30+rnd()*(HEIGHT-60);}
    else{const h=holes.length&&rnd()<.6?holes[Math.floor(rnd()*holes.length)]:null;x=h?h[0]+S/2+(rnd()-.5)*S*1.8:rnd()*WIDTH;y=h?h[1]+S/2+(rnd()-.5)*S*1.8:rnd()*HEIGHT;}
    stoneChunk(g,rnd,x,y,3+rnd()**2*13,'#b4bfca');}
   // 四方の積み石の壁と崩れた柱
   const wallBand=(x,y,w,h,vertical)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#4d5864';g.fillRect(x,y,w,h);const L=vertical?h:w,B=34;
    for(let k=-1,row=0;k*B<L;k++,row++){for(let j=0;j<2;j++){const off=(row%2)*B/2,s=k*B+off,t=j*(vertical?w:h)/2,len=B-3,th=(vertical?w:h)/2-3,v=118+Math.floor(rnd()*28);
      g.fillStyle='rgb('+(v-8)+','+v+','+(v+10)+')';vertical?g.fillRect(x+t+1.5,y+s+1.5,th,len):g.fillRect(x+s+1.5,y+t+1.5,len,th);}}g.restore();};
   wallBand(0,0,WIDTH,24,false);wallBand(0,HEIGHT-24,WIDTH,24,false);wallBand(0,0,24,HEIGHT,true);wallBand(WIDTH-24,0,24,HEIGHT,true);
   const pillar=(x,y,r,broken)=>{g.fillStyle='rgba(30,38,48,.35)';g.beginPath();g.arc(x+5,y+6,r,0,TAU);g.fill();
    const pg=g.createRadialGradient(x-r*.35,y-r*.35,2,x,y,r);pg.addColorStop(0,'#d7dee5');pg.addColorStop(1,'#7f8c99');g.fillStyle=pg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    g.strokeStyle='rgba(60,72,86,.6)';g.lineWidth=1.5;g.stroke();g.beginPath();g.arc(x,y,r*.72,0,TAU);g.stroke();
    if(broken){g.fillStyle='#6a7683';g.beginPath();g.moveTo(x-r*.5,y-r*.2);g.lineTo(x+r*.1,y-r*.6);g.lineTo(x+r*.55,y+r*.1);g.lineTo(x,y+r*.35);g.closePath();g.fill();}};
   pillar(30,30,26,false);pillar(WIDTH-30,30,26,true);pillar(30,HEIGHT-30,26,true);pillar(WIDTH-30,HEIGHT-30,26,false);
   pillar(22,HEIGHT*.36,17,true);pillar(WIDTH-22,HEIGHT*.36,17,false);pillar(22,HEIGHT*.66,17,false);pillar(WIDTH-22,HEIGHT*.66,17,true);
   for(let i=0;i<12;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,70+rnd()*120,'#e6eef6',.16); // 冷気
   bgVignette(g,'rgba(40,52,68,.45)',.5);
  },
  live(c,t){ // 漂う冷気の塵
   c.save();for(let i=0;i<22;i++){const s=i*97.3,x=(s*7.7+t*(6+i%5*2))%WIDTH,y=(s*13.1-t*(5+i%4*2)%HEIGHT+HEIGHT)%HEIGHT;c.globalAlpha=.25+.35*twinkle(s,t);c.fillStyle=i%3?'#ffffff':'#d6e6ff';c.beginPath();c.arc(x,y,1+(i%3)*.5,0,TAU);c.fill();}c.restore();
  }
 },
 // シンプルで暗い宇宙：ほぼ黒の紺と小さな星
 space:{
  base(g,rnd){
   const gr=g.createRadialGradient(WIDTH*.45,HEIGHT*.4,20,WIDTH/2,HEIGHT/2,560);gr.addColorStop(0,'#0c1122');gr.addColorStop(1,'#020308');g.fillStyle=gr;g.fillRect(0,0,WIDTH,HEIGHT);
   bgStars(g,rnd,420,{maxR:1.1,alpha:[.2,.85]});
   for(let i=0;i<5;i++)bgGlowStar(g,rnd()*WIDTH,rnd()*HEIGHT,.9+rnd()*.6,'#cfe0ff');
  },
  live(c,t){c.save();c.fillStyle='#ffffff';for(let i=0;i<24;i++){const s=i*61.7;c.globalAlpha=.85*twinkle(s,t);c.beginPath();c.arc((s*37.3)%WIDTH,(s*53.9)%HEIGHT,1.1,0,TAU);c.fill();}c.restore();}
 },
 // 銀河と星雲（モンストのイデアのステージを参考に作り込み・12/21）：深い藍の宇宙に何層もの星、紫・桃・青の星雲の筋と暗黒帯、
 //   上端に渦を巻いて輝く銀河の中心、中央にブラックホール（降着円盤と光の輪）、四方を縁取る陰影つきの紫の小惑星、左下に輪のある惑星。
 //   星が瞬き、降着円盤が回り、時々流れ星が走る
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
   // 中央のブラックホール
   const bx=WIDTH*.5,by=HEIGHT*.47;bgBlob(g,bx,by,170,'#01020a',.55);
   g.save();g.globalCompositeOperation='lighter';g.translate(bx,by);g.rotate(-.32);
   for(let k=0;k<5;k++){const rr=60+k*14;const dg=g.createLinearGradient(-rr,0,rr,0);dg.addColorStop(0,'rgba(255,150,240,'+(.35-k*.05)+')');dg.addColorStop(.5,'rgba(170,120,255,'+(.12-k*.015)+')');dg.addColorStop(1,'rgba(120,160,255,'+(.2-k*.03)+')');g.strokeStyle=dg;g.lineWidth=9-k;g.beginPath();g.ellipse(0,0,rr,rr*.26,0,0,TAU);g.stroke();}
   g.restore();g.fillStyle='#000006';g.beginPath();g.arc(bx,by,34,0,TAU);g.fill();
   g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(230,210,255,.8)';g.lineWidth=2;g.beginPath();g.arc(bx,by,36,0,TAU);g.stroke();g.strokeStyle='rgba(200,170,255,.35)';g.lineWidth=6;g.beginPath();g.arc(bx,by,40,Math.PI*1.05,Math.PI*1.95);g.stroke();g.restore();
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
   bgGrain(g,rnd,6);
   bgVignette(g,'rgba(0,0,10,.5)',.45);
  },
  live(c,t){
   c.save();for(let i=0;i<36;i++){const s=i*43.1;c.globalAlpha=.9*twinkle(s,t);c.fillStyle=i%4?'#ffffff':'#e0c8ff';c.beginPath();c.arc((s*29.7)%WIDTH,(s*71.3)%HEIGHT,1.2,0,TAU);c.fill();}
   c.globalCompositeOperation='lighter';const bx=WIDTH*.5,by=HEIGHT*.47;c.translate(bx,by);c.rotate(-.32);
   for(let i=0;i<46;i++){const s=i*37.3,rr=58+(s%60),a=s+t*(1.6-rr/100),x=Math.cos(a)*rr,y=Math.sin(a)*rr*.26;c.globalAlpha=(.3+.5*twinkle(s,t))*(Math.cos(a)<0?1:.55);c.fillStyle=i%3?'#ffc8f4':'#c8d8ff';c.fillRect(x,y,1.6,1.6);}
   c.setTransform(1,0,0,1,0,0);c.restore();
   c.save();const p=.5+.5*Math.sin(t*1.2),h=c.createRadialGradient(WIDTH/2,0,0,WIDTH/2,0,160);h.addColorStop(0,'rgba(255,255,255,'+(.2+.2*p)+')');h.addColorStop(1,'rgba(185,140,255,0)');c.fillStyle=h;c.fillRect(WIDTH/2-160,0,320,160);
   const k=Math.floor(t/5),ph=t%5;if(ph<.8){const s=k*97.1,x0=(s*41.3)%WIDTH,y0=(s*13.7)%(HEIGHT*.5),q=ph/.8,x=x0+q*220,y=y0+q*120;const lg=c.createLinearGradient(x-70,y-38,x,y);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(255,255,255,'+(.9*(1-q))+')');c.strokeStyle=lg;c.lineWidth=2;c.beginPath();c.moveTo(x-70,y-38);c.lineTo(x,y);c.stroke();}
   c.restore();
  }
 },
 // ドリームコア（屋内）：パステルの市松模様の床、雲の模様、ぼんやりした光、縁はストライプの壁紙
 dreamcore:{
  base(g,rnd){
   const tile=40;for(let y=0;y<HEIGHT;y+=tile)for(let x=0;x<WIDTH;x+=tile){g.fillStyle=((x+y)/tile)%2?'#f7dbe9':'#dcebfb';g.fillRect(x,y,tile,tile);}
   for(let i=0;i<9;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT,s=.6+rnd()*.8;g.globalAlpha=.75;g.fillStyle='#ffffff';for(const [dx,dy,r] of [[0,0,26],[24,-8,20],[-24,-4,18],[10,10,22],[-8,10,20]]){g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,TAU);g.fill();}}
   g.globalAlpha=1;bgBlob(g,WIDTH/2,HEIGHT*.42,360,'#ffffff',.55);bgBlob(g,WIDTH*.2,HEIGHT*.15,160,'#fff4b8',.35);
   // 壁紙の縁（ストライプ）と窓の光
   const band=(x,y,w,h,vertical)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#e8c9ef';g.fillRect(x,y,w,h);g.fillStyle='#f6e6fa';for(let k=0;k<(vertical?h:w);k+=12)vertical?g.fillRect(x,y+k,w,6):g.fillRect(x+k,y,6,h);g.restore();};
   band(0,0,WIDTH,22,false);band(0,HEIGHT-22,WIDTH,22,false);band(0,0,22,HEIGHT,true);band(WIDTH-22,0,22,HEIGHT,true);
   g.fillStyle='rgba(255,255,255,.35)';g.fillRect(WIDTH*.62,HEIGHT*.08,90,140);g.fillRect(WIDTH*.12,HEIGHT*.6,70,110);
   bgVignette(g,'rgba(190,150,220,.4)',.45);
  },
  live(c,t){c.save();for(let i=0;i<16;i++){const s=i*53.3,x=(s*17.9)%WIDTH,y=((s*41.7)%HEIGHT)+Math.sin(t*.8+s)*10;c.globalAlpha=.55+.4*twinkle(s,t);c.fillStyle=i%2?'#ffffff':'#ffe3f1';c.save();c.translate(x,y);c.rotate(t*.4+s);c.beginPath();for(let k=0;k<8;k++){const r=k%2?1.4:4.2,a=k*Math.PI/4;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.restore();}c.restore();}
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
   bgVignette(g,'rgba(70,58,20,.45)',.5);
  },
  live(c,t){ // 蛍光灯の明かりがまれにちらつく
   const cyc=Math.floor(t/9),ph=t-cyc*9,k=cyc%STAGE_BG_BACKROOM_LIGHTS.length,flick=ph<.55&&Math.sin(ph*44)>0; // 12/21：点滅はかなり少なく（約9秒に1回、0.5秒ほどチカチカ）
   if(flick){const [x,y]=STAGE_BG_BACKROOM_LIGHTS[k],h=c.createRadialGradient(x,y,0,x,y,150);h.addColorStop(0,'rgba(80,66,22,.42)');h.addColorStop(1,'rgba(80,66,22,0)');c.save();c.fillStyle=h;c.fillRect(x-150,y-150,300,300);c.restore();} // 明かりが一瞬暗くなる
   c.save();c.globalAlpha=.04+.03*Math.sin(t*9);c.fillStyle='#fff8d0';c.fillRect(0,0,WIDTH,HEIGHT);c.restore();
  }
 },
 // 機械の空間（モンストのアンフェアのステージを参考に作り込み・12/21）：紫がかった暗がりに奥から手前へ重なる歯車（奥ほど暗くぼやける）、
 //   蒸気の配管とバルブ、上の縁は真鍮の円盤と歯車の機構、左右は桃色の珠の鎖と真鍮の歯車、光る桃色の結晶。
 //   上から差す埃っぽい光。手前の歯車が噛み合って回り、配管から蒸気が上がり、結晶が明滅する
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
   bgMist(g,WIDTH/2,HEIGHT,300,'#3a2e44',.5); // 下の霧
   bgGrain(g,rnd,9);
   bgVignette(g,'rgba(6,3,10,.6)',.42);
  },
  glow(g,rnd){ // 光る桃色の結晶
   const crystal=(x,y,s,ang)=>{bgMist(g,x,y-s*.4,s*1.4,'#ff8ad8',.4);for(let k=0;k<4;k++){const a=ang+(k-1.5)*.38,h=s*(1-.2*Math.abs(k-1.5));g.save();g.translate(x,y);g.rotate(a);const cg=g.createLinearGradient(-5,0,5,0);cg.addColorStop(0,'#fff0fc');cg.addColorStop(.5,'#f0a0e0');cg.addColorStop(1,'#9a4ab8');g.fillStyle=cg;bgPoly(g,[[0,-h],[5.5,-h*.72],[5.5,0],[-5.5,0],[-5.5,-h*.72]]);g.fill();g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.8;g.beginPath();g.moveTo(0,-h);g.lineTo(0,0);g.stroke();g.restore();}};
   for(const [x,y,a,sz] of [[15,150,.4,22],[WIDTH-15,310,-.4,22],[15,530,.4,22],[WIDTH-15,650,-.4,22],[WIDTH*.28,26,0,20],[WIDTH*.76,26,0,20],[WIDTH*.5,HEIGHT-4,0,20]])crystal(x,y,sz,a);
  },
  live(c,t){
   metalGear(c,WIDTH*.17,HEIGHT*.28,58,16,t*.25,'iron',5);metalGear(c,WIDTH*.17+93,HEIGHT*.28+28,40,11,-t*.25*16/11+.14,'brass',4);
   metalGear(c,WIDTH*.82,HEIGHT*.62,70,18,-t*.18,'iron',6);metalGear(c,WIDTH*.82-90,HEIGHT*.62+58,40,10,t*.18*18/10,'brass',4);
   c.save();c.globalAlpha=.55+.4*(.5+.5*Math.sin(t*2));c.drawImage(stageBgLayer('mecha','glow'),0,0,WIDTH,HEIGHT);c.restore();
   c.save();for(const [x,y,ph] of MECHA_VENTS)for(let i=0;i<5;i++){const q=((t*.5+ph+i/5)%1),r=6+q*26;c.globalAlpha=.28*(1-q);c.fillStyle='#d8cce0';c.beginPath();c.arc(x+Math.sin(t+i)*6*q,y-q*90,r,0,TAU);c.fill();}c.restore();
  }
 },
 // 地獄の部屋：暗い紅の石床、赤く光るひび割れ（glow 層を明滅）、赤い霧、立ち上る火の粉
 hell:{
  base(g,rnd){
   g.fillStyle='#0f0304';g.fillRect(0,0,WIDTH,HEIGHT);
   const T=64;for(let y=0;y<HEIGHT;y+=T)for(let x=(y/T%2)*-32;x<WIDTH;x+=T){const v=18+Math.floor(rnd()*14);g.fillStyle='rgb('+(v+14)+','+Math.floor(v*.35)+','+Math.floor(v*.4)+')';g.fillRect(x+2,y+2,T-4,T-4);
    g.strokeStyle='rgba(90,16,20,.65)';g.lineWidth=1;g.strokeRect(x+2.5,y+2.5,T-5,T-5);}
   for(let i=0;i<10;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,80+rnd()*120,'#5a0a10',.35);
   bgBlob(g,WIDTH/2,HEIGHT/2,380,'#3a0508',.35);
   bgVignette(g,'rgba(0,0,0,.75)',.35);
  },
  glow(g,rnd){
   g.lineJoin='round';g.lineCap='round';
   // ひび：中心から2〜3本に枝分かれするギザギザの短い割れ目
   const crack=(x,y,dir,len,w)=>{g.beginPath();g.moveTo(x,y);for(let k=0;k<len;k++){dir+=(rnd()-.5)*1.1;x+=Math.cos(dir)*(7+rnd()*7);y+=Math.sin(dir)*(7+rnd()*7);g.lineTo(x,y);}
    g.strokeStyle='#ff3a1a';g.shadowColor='#ff2a10';g.shadowBlur=9;g.lineWidth=w;g.stroke();g.shadowBlur=0;g.strokeStyle='#ffc070';g.lineWidth=w*.35;g.stroke();};
   for(let i=0;i<18;i++){const x=40+rnd()*(WIDTH-80),y=40+rnd()*(HEIGHT-80),n=2+Math.floor(rnd()*2),d0=rnd()*TAU;
    for(let k=0;k<n;k++)crack(x,y,d0+k*TAU/n+(rnd()-.5)*.6,3+Math.floor(rnd()*4),1.8);bgBlob(g,x,y,14,'#ff5a20',.5);}
  },
  live(c,t){
   c.save();c.globalAlpha=.55+.35*(.5+.5*Math.sin(t*1.7));c.drawImage(stageBgLayer('hell','glow'),0,0,WIDTH,HEIGHT);
   for(let i=0;i<34;i++){const s=i*71.9,speed=24+i%6*9,y=HEIGHT-((s*13.7+t*speed)%(HEIGHT+40))+20,x=(s*23.3)%WIDTH+Math.sin(t*1.5+s)*14;
    c.globalAlpha=.5+.45*twinkle(s,t);c.fillStyle=i%3?'#ff7a2a':'#ffd27a';c.beginPath();c.arc(x,y,1.2+(i%3)*.7,0,TAU);c.fill();}
   c.restore();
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
   bgVignette(g,'rgba(40,90,140,.35)',.5);
  },
  live(c,t){
   c.save();for(let i=0;i<40;i++){const s=i*57.1,sp=18+i%6*6,x=((s*11.3+t*(10+i%4*4)+Math.sin(t+s)*12)%WIDTH+WIDTH)%WIDTH,y=(s*17.9+t*sp)%HEIGHT;c.globalAlpha=.55+.35*twinkle(s,t);c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,1+(i%3)*.7,0,TAU);c.fill();}
   for(let i=0;i<10;i++){const s=i*83.7,a=Math.max(0,Math.sin(t*2+s));if(a<.6)continue;const x=(s*31.1)%WIDTH,y=(s*47.3)%HEIGHT,l=4*a;c.globalAlpha=a*.9;c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.moveTo(x-l,y);c.lineTo(x+l,y);c.moveTo(x,y-l);c.lineTo(x,y+l);c.stroke();}
   c.restore();
  }
 },
 // 森林：苔と草の地面、くねる土の小道、石と切り株、四方を囲む木々の樹冠（上から見た形）。木漏れ日（glow 層をゆらす）と舞う葉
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
   // 樹冠（縁を囲む）
   const crown=(x,y,r)=>{g.fillStyle='rgba(0,20,0,.35)';g.beginPath();g.arc(x+8,y+10,r,0,TAU);g.fill();
    for(let k=0;k<7;k++){const a=k*TAU/7+rnd(),d=r*.45;const cg=g.createRadialGradient(x+Math.cos(a)*d-r*.15,y+Math.sin(a)*d-r*.2,2,x+Math.cos(a)*d,y+Math.sin(a)*d,r*.6);cg.addColorStop(0,'#5f9a3c');cg.addColorStop(1,'#1f4418');g.fillStyle=cg;g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*.6,0,TAU);g.fill();}
    const cg=g.createRadialGradient(x-r*.2,y-r*.25,2,x,y,r*.6);cg.addColorStop(0,'#6fae45');cg.addColorStop(1,'#25501c');g.fillStyle=cg;g.beginPath();g.arc(x,y,r*.6,0,TAU);g.fill();};
   for(let x=0;x<=WIDTH;x+=60+rnd()*30){crown(x,-6+rnd()*14,40+rnd()*18);crown(x+20,HEIGHT+6-rnd()*14,40+rnd()*18);}
   for(let y=60;y<=HEIGHT-60;y+=60+rnd()*30){crown(-8+rnd()*12,y,38+rnd()*18);crown(WIDTH+8-rnd()*12,y+20,38+rnd()*18);}
   bgVignette(g,'rgba(8,24,6,.55)',.45);
  },
  glow(g,rnd){for(let i=0;i<22;i++)bgMist(g,60+rnd()*(WIDTH-120),60+rnd()*(HEIGHT-120),24+rnd()*50,'#fff6b0',.35);},
  live(c,t){
   c.save();c.globalAlpha=.6+.3*Math.sin(t*.9);c.drawImage(stageBgLayer('forest','glow'),Math.sin(t*.5)*6,Math.cos(t*.4)*4,WIDTH,HEIGHT);
   for(let i=0;i<14;i++){const s=i*67.3,y=(s*19.1+t*(16+i%4*5))%(HEIGHT+30)-15,x=((s*29.7+Math.sin(t*1.2+s)*30+t*8)%WIDTH+WIDTH)%WIDTH;c.save();c.translate(x,y);c.rotate(t*1.5+s);c.globalAlpha=.85;c.fillStyle=i%3?'#7cb342':'#c9a33a';c.beginPath();c.ellipse(0,0,5,2.4,0,0,TAU);c.fill();c.restore();}
   c.restore();
  }
 },
 // 雲の上（真上から見下ろす）：はるか下に霞む青い大気と薄い下層雲、その上に影を落とすもこもこの雲の群れ、
 //   全体にかかる青白いオゾン層のような光のベール。高い所の薄雲がゆっくり流れ、ベールが揺らぐ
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
   // オゾン層のような青白いベール
   for(let i=0;i<6;i++){g.save();g.translate(WIDTH/2,HEIGHT/2);g.rotate(-.5+rnd()*.3);const v=g.createLinearGradient(0,-60,0,60);v.addColorStop(0,'rgba(150,230,255,0)');v.addColorStop(.5,'rgba(150,230,255,.16)');v.addColorStop(1,'rgba(150,230,255,0)');
    g.fillStyle=v;g.translate(0,(rnd()-.5)*HEIGHT);g.fillRect(-WIDTH,-60,WIDTH*2,120);g.restore();}
   bgVignette(g,'rgba(10,40,110,.45)',.45);
  },
  live(c,t){
   c.save();for(let i=0;i<4;i++){const s=i*91.7,sp=7+i*3,x=((s*13.3+t*sp)%(WIDTH+260))-130,y=(s*37.1)%HEIGHT,k=.6+i%2*.3;c.globalAlpha=.16;c.fillStyle='#ffffff';
    for(const [dx,dy,r] of SKY_CLOUD_PARTS){c.beginPath();c.arc(x+dx*k*1.4,y+dy*k,r*k,0,TAU);c.fill();}}
   c.globalAlpha=.06+.04*Math.sin(t*.7);c.fillStyle='#a6ecff';c.fillRect(0,0,WIDTH,HEIGHT);c.restore();
  }
 },
 // 禁忌の獄（モンスト）を参考にした空間：「禍々しきものが封じられた岩窟」。黒紫の岩肌の床、中央に紅く光る封印の陣、
 //   四隅から陣へ伸びる鎖と貼られた御札、上下は牢の鉄格子。陣の脈動、漂う瘴気と青紫の鬼火（live）
 kinki:{
  base(g,rnd){
   g.fillStyle='#0c0810';g.fillRect(0,0,WIDTH,HEIGHT);
   // 岩肌：不規則な岩板
   for(let i=0;i<180;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT,r=18+rnd()*34,n=5+Math.floor(rnd()*3),v=22+Math.floor(rnd()*18);g.beginPath();for(let k=0;k<n;k++){const a=k*TAU/n+rnd()*.5,rr=r*(.7+rnd()*.4);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.8);}g.closePath();
    g.fillStyle='rgb('+(v+6)+','+Math.floor(v*.7)+','+(v+12)+')';g.fill();g.strokeStyle='rgba(120,70,140,.18)';g.lineWidth=1;g.stroke();}
   for(let i=0;i<12;i++)bgBlob(g,rnd()*WIDTH,rnd()*HEIGHT,80+rnd()*120,'#2a0f33',.45);
   bgBlob(g,WIDTH/2,HEIGHT/2,260,'#3d0a1a',.55);
   // 鎖（四隅→陣）と御札
   const chain=(x0,y0,x1,y1)=>{const d=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/d,uy=(y1-y0)/d,a=Math.atan2(uy,ux);for(let s=0,k=0;s<d;s+=13,k++){const x=x0+ux*s,y=y0+uy*s;g.save();g.translate(x,y);g.rotate(a);
     g.strokeStyle='#14101a';g.lineWidth=5;g.beginPath();k%2?g.ellipse(0,0,8,2.2,0,0,TAU):g.ellipse(0,0,8,5,0,0,TAU);g.stroke();g.strokeStyle=k%2?'#4d4658':'#6d6478';g.lineWidth=2.4;g.stroke();g.restore();}};
   const ofuda=(x,y,a)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(-7,-14,16,32);g.fillStyle='#e9dcc0';g.fillRect(-9,-17,18,34);g.strokeStyle='#a01822';g.lineWidth=1.6;g.strokeRect(-6,-14,12,28);
    g.beginPath();g.moveTo(0,-11);g.lineTo(0,11);g.moveTo(-4,-6);g.lineTo(4,-6);g.moveTo(-4,0);g.lineTo(4,2);g.moveTo(-3,6);g.lineTo(3,8);g.stroke();g.restore();};
   const cx=WIDTH/2,cy=HEIGHT/2;for(const [x,y] of [[10,10],[WIDTH-10,10],[10,HEIGHT-10],[WIDTH-10,HEIGHT-10]]){const a=Math.atan2(cy-y,cx-x),ex=cx-Math.cos(a)*170,ey=cy-Math.sin(a)*170;chain(x,y,ex,ey);ofuda((x+ex)/2,(y+ey)/2,a+Math.PI/2+(rnd()-.5)*.4);ofuda(x+(ex-x)*.8,y+(ey-y)*.8,a+Math.PI/2+(rnd()-.5)*.4);}
   for(const [x,y] of [[60,HEIGHT*.4],[WIDTH-60,HEIGHT*.58],[WIDTH*.3,HEIGHT-70],[WIDTH*.7,70]])ofuda(x,y,(rnd()-.5)*.6);
   // 上下の鉄格子
   const bars=(y,h)=>{g.fillStyle='#08060b';g.fillRect(0,y,WIDTH,h);for(let x=14;x<WIDTH;x+=26){const bg=g.createLinearGradient(x-4,0,x+4,0);bg.addColorStop(0,'#1a1620');bg.addColorStop(.5,'#5e5468');bg.addColorStop(1,'#1a1620');g.fillStyle=bg;g.fillRect(x-4,y,8,h);}
    g.fillStyle='#3a3242';g.fillRect(0,y+(y?2:h-8),WIDTH,6);};
   bars(0,26);bars(HEIGHT-26,26);
   // 左右の岩壁
   for(const side of [0,1]){g.beginPath();g.moveTo(side?WIDTH:0,0);for(let y=0;y<=HEIGHT;y+=24){const w=12+rnd()*16;g.lineTo(side?WIDTH-w:w,y);}g.lineTo(side?WIDTH:0,HEIGHT);g.closePath();g.fillStyle='#07050a';g.fill();g.strokeStyle='rgba(140,60,150,.35)';g.lineWidth=1.2;g.stroke();}
   bgVignette(g,'rgba(0,0,0,.7)',.35);
  },
  glow(g,rnd){ // 封印の陣
   const cx=WIDTH/2,cy=HEIGHT/2;g.shadowColor='#ff2840';g.shadowBlur=10;g.strokeStyle='#e0203a';g.lineWidth=2.2;
   for(const r of [168,150,92]){g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();}
   g.lineWidth=1.8;for(const rot of [0,Math.PI/4]){g.beginPath();for(let k=0;k<=4;k++){const a=rot+k*Math.PI/2;g.lineTo(cx+Math.cos(a)*150,cy+Math.sin(a)*150);}g.stroke();}
   g.fillStyle='#e0203a';for(let k=0;k<24;k++){const a=k*TAU/24,x=cx+Math.cos(a)*159,y=cy+Math.sin(a)*159;g.save();g.translate(x,y);g.rotate(a+Math.PI/2);
     for(let j=0;j<3;j++)g.fillRect(-4+rnd()*5,-4+j*3,2+rnd()*4,1.4);g.restore();} // 陣の文字（記号）
   g.lineWidth=2;g.beginPath();g.ellipse(cx,cy,46,22,0,0,TAU);g.stroke();g.beginPath();g.arc(cx,cy,12,0,TAU);g.fillStyle='#ff4a5e';g.fill(); // 中心の目
   g.shadowBlur=0;
  },
  live(c,t){
   c.save();c.globalAlpha=.5+.4*(.5+.5*Math.sin(t*1.4));c.drawImage(stageBgLayer('kinki','glow'),0,0,WIDTH,HEIGHT);c.restore();
   c.save();for(let i=0;i<5;i++){const s=i*77.7,x=WIDTH/2+Math.sin(t*.25+s)*WIDTH*.38,y=HEIGHT/2+Math.cos(t*.2+s*1.3)*HEIGHT*.38;const h=c.createRadialGradient(x,y,0,x,y,110);h.addColorStop(0,'rgba(120,40,150,.22)');h.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=h;c.fillRect(x-110,y-110,220,220);}
   // 鬼火は左右の岩壁沿いに昇る（12/21 右の壁にも）
   for(let i=0;i<16;i++){const s=i*59.3,sp=14+i%4*5,y=HEIGHT-((s*11.7+t*sp)%(HEIGHT+40))+20,off=16+(s*7.3)%30,x=(i%2?WIDTH-off:off)+Math.sin(t*2+s)*8,a=.4+.5*twinkle(s,t),r=3+i%3;
    c.globalAlpha=a;c.fillStyle=i%2?'#9a6bff':'#5fb0ff';c.beginPath();c.moveTo(x,y-r*2.6);c.quadraticCurveTo(x+r,y-r*.4,x,y+r);c.quadraticCurveTo(x-r,y-r*.4,x,y-r*2.6);c.fill();c.globalAlpha=a*.6;c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,r*.35,0,TAU);c.fill();}
   c.restore();
  }
 },
 // 和風（木造）：飴色の板張りの床（木目・節・釘）、四方の太い木の縁と柱、行灯のあかり。行灯の揺らぎと舞う桜の花びら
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
   // 四方の縁（太い木枠）と柱
   const beam=(x,y,w,h,vertical)=>{const bg=vertical?g.createLinearGradient(x,0,x+w,0):g.createLinearGradient(0,y,0,y+h);bg.addColorStop(0,'#3e2614');bg.addColorStop(.5,'#6b4424');bg.addColorStop(1,'#2e1c0e');g.fillStyle=bg;g.fillRect(x,y,w,h);};
   beam(0,0,WIDTH,22,false);beam(0,HEIGHT-22,WIDTH,22,false);beam(0,0,22,HEIGHT,true);beam(WIDTH-22,0,22,HEIGHT,true);
   const post=(x,y)=>{g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-14,y-12,32,32);const pg=g.createLinearGradient(x-16,0,x+16,0);pg.addColorStop(0,'#4a2e18');pg.addColorStop(.5,'#8a5a30');pg.addColorStop(1,'#3a2412');g.fillStyle=pg;g.fillRect(x-16,y-16,32,32);
    g.strokeStyle='#24160a';g.lineWidth=1.5;g.strokeRect(x-16,y-16,32,32);g.strokeStyle='rgba(255,220,170,.25)';g.strokeRect(x-12,y-12,24,24);};
   for(const [x,y] of [[18,18],[WIDTH-18,18],[18,HEIGHT-18],[WIDTH-18,HEIGHT-18],[18,HEIGHT/2],[WIDTH-18,HEIGHT/2],[WIDTH/2,18],[WIDTH/2,HEIGHT-18]])post(x,y);
   // 行灯（四隅寄り）
   for(const [x,y] of STAGE_BG_WAFU_LAMPS){bgMist(g,x,y,120,'#ffcf7a',.35);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x-11,y-9,24,24);g.fillStyle='#3a2412';g.fillRect(x-14,y-14,28,28);g.fillStyle='#fff0c8';g.fillRect(x-11,y-11,22,22);
    g.strokeStyle='#5a3a1e';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y-11);g.lineTo(x,y+11);g.moveTo(x-11,y);g.lineTo(x+11,y);g.stroke();}
   bgVignette(g,'rgba(40,20,6,.5)',.5);
  },
  live(c,t){
   c.save();for(const [x,y] of STAGE_BG_WAFU_LAMPS){const f=.12+.08*Math.sin(t*7+x)+.04*Math.sin(t*13+y);const h=c.createRadialGradient(x,y,0,x,y,90);h.addColorStop(0,'rgba(255,200,110,'+f+')');h.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=h;c.fillRect(x-90,y-90,180,180);}
   for(let i=0;i<16;i++){const s=i*73.1,y=(s*19.3+t*(18+i%5*5))%(HEIGHT+30)-15,x=((s*27.1+Math.sin(t*1.1+s)*26+t*10)%WIDTH+WIDTH)%WIDTH;c.save();c.translate(x,y);c.rotate(t*2+s);c.globalAlpha=.85;c.fillStyle=i%3?'#ffc4d6':'#ffe0ea';
    c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(4,-1,0,4);c.quadraticCurveTo(-4,-1,0,-4);c.fill();c.restore();}
   c.restore();
  }
 },
 // 古い教会（モンストのフィロソフィアのステージを参考に作り込み・12/21）：大理石の床（石目・磨きの艶・目地の陰）、中央の花窓のような象嵌、
 //   壁はフィールドの壁の位置の古い石積みと柱（境目は床へぼかす。12/21 書き直し）。画面の外の高窓から光が差し、上の壁と柱は床へ斜めに柔らかい影を落とし、ステンドグラスの色つきの光が床に映る。
 //   崩れた柱の胴・瓦礫、左右と上から垂れる蔦と白い花。光の筋の中を塵が漂い、花びらが舞う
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
  live(c,t){
   c.save();c.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const s=i*61.3,lane=[100,240,WIDTH-240,WIDTH-100][i%4],p=((s*.37+t*.025*(1+i%3*.4))%1),x=lane+p*200+Math.sin(t*.7+s)*14,y=BG_WALL+p*430+Math.cos(t*.5+s)*8;c.globalAlpha=(.2+.4*twinkle(s,t))*Math.sin(p*Math.PI);c.fillStyle='#fff0c8';c.beginPath();c.arc(x,y,1+(i%3)*.6,0,TAU);c.fill();}
   c.globalCompositeOperation='source-over';for(let i=0;i<7;i++){const s=i*83.9,y=(s*19.3+t*(16+i%3*6))%(HEIGHT+30)-15,x=((s*27.1+Math.sin(t*1.1+s)*30+t*9)%WIDTH+WIDTH)%WIDTH;c.save();c.translate(x,y);c.rotate(t*1.6+s);c.globalAlpha=.85;c.fillStyle=i%2?'#f4f6ff':'#dfe6ff';c.beginPath();c.ellipse(0,0,4,2.4,0,0,TAU);c.fill();c.restore();}
   c.restore();
  }
 },
 // サイバー（モンストのダウトのステージを参考に作り込み・12/21）：奥へ続く光る格子の床と天井（遠近）、地平の電子の街並み、
 //   金属の鉄塔とトラス、半透明のホログラムの表示板、16進の文字列、赤青にずれたグリッチのブロック、左右の壁のランプ。
 //   文字の雨が降り、グリッチの横ずれと走査線が動く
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
   // 左右の壁
   for(const side of [0,1]){const x=side?WIDTH-28:0;const wg=g.createLinearGradient(x,0,x+28,0);wg.addColorStop(side?1:0,'#061f66');wg.addColorStop(side?0:1,'#1a5cc0');g.fillStyle=wg;g.fillRect(x,0,28,HEIGHT);
    for(let y=0;y<HEIGHT;y+=70){g.fillStyle='rgba(4,20,70,.55)';g.fillRect(x+4,y+4,20,62);g.strokeStyle='rgba(140,230,255,.55)';g.lineWidth=1;g.strokeRect(x+4.5,y+4.5,19,61);for(let k=0;k<4;k++){g.fillStyle='rgba(140,230,255,.4)';g.fillRect(x+8,y+40+k*5,12,2);}}}
   bgGrain(g,rnd,8);
   bgVignette(g,'rgba(2,14,60,.5)',.45);
  },
  glow(g,rnd){ // 左右の壁のランプ（12/21 回路の光の線と玉は削除）
   for(const side of [0,1])for(let y=35;y<HEIGHT;y+=70){const x=side?WIDTH-14:14;bgMist(g,x,y,26,'#7fe8ff',.85);g.fillStyle='#e8fbff';g.beginPath();g.arc(x,y,4.5,0,TAU);g.fill();}
  },
  live(c,t){
   const glow=stageBgLayer('cyber','glow');c.save();c.globalAlpha=.55+.35*(.5+.5*Math.sin(t*2.6));c.drawImage(glow,0,0,WIDTH,HEIGHT);c.restore();
   c.save();c.globalCompositeOperation='lighter';
   c.font='10px monospace';for(let i=0;i<9;i++){const s=i*71.3,x=30+(s*37.7)%(WIDTH-60),sp=40+i%4*18,y0=((t*sp+s*9)%(HEIGHT+160))-80;for(let k=0;k<8;k++){c.globalAlpha=.5*(1-k/8);c.fillStyle='#c8f8ff';c.fillText(((Math.floor(t*6)+k+i)%16).toString(16).toUpperCase(),x,y0-k*12);}}
   c.restore();
   c.save();const f=Math.floor(t*8),base=stageBgLayer('cyber');for(let i=0;i<4;i++){const s=(f*13+i*71)%997;if(s%3===0)continue;const y=(s*7.3)%HEIGHT,h=3+s%12,sh=((s*3)%36)-18;
    c.globalAlpha=.6;c.drawImage(base,0,y*2,WIDTH*2,h*2,sh,y,WIDTH,h);c.globalAlpha=.3;c.fillStyle='#ff4ad0';c.fillRect(0,y,WIDTH,1);c.fillStyle='#5ff6ff';c.fillRect(0,y+h,WIDTH,1);}
   const sy=(t*90)%(HEIGHT+60)-30,sg=c.createLinearGradient(0,sy-24,0,sy+24);sg.addColorStop(0,'rgba(200,245,255,0)');sg.addColorStop(.5,'rgba(200,245,255,.14)');sg.addColorStop(1,'rgba(200,245,255,0)');c.globalAlpha=1;c.fillStyle=sg;c.fillRect(0,sy-24,WIDTH,48);c.restore();
  }
 },
 // 幾何学な神殿（モンストのパラドクスのステージを参考に作り込み・12/21）：だまし絵のような立方体の敷き詰め（3色の菱形）の床、
 //   中央の紺の石の円壇に金の線の「ありえない三角形」と目盛りの輪、四隅の立方体の柱（金の柱頭）、左右に上下のつながらない階段。
 //   宙に浮かぶ立方体がゆっくり上下し、金の線が脈打つ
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
   // 浮かぶ立方体の影（立方体そのものは live で上下させる）
   for(const [x,y,s2] of GEO_FLOATERS){bgSoft(g,5,()=>{g.fillStyle='rgba(10,16,50,.35)';g.beginPath();g.ellipse(x+18,y+46,s2*1.1,s2*.45,0,0,TAU);g.fill();});}
   for(let k=0;k<30;k++){const px=rnd()*WIDTH,py=rnd()*HEIGHT,sz=3+rnd()*6;bgPoly(g,[[px,py-sz],[px+sz,py+sz*.6],[px-sz*.4,py+sz*.3]]);g.fillStyle=rnd()<.5?'#2c4fa8':'#d6b25e';g.globalAlpha=.75;g.fill();g.globalAlpha=1;}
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
  },
  live(c,t){
   c.save();c.globalAlpha=.6+.35*(.5+.5*Math.sin(t*1.5));c.drawImage(stageBgLayer('geoTemple','glow'),0,0,WIDTH,HEIGHT);c.restore();
   for(const [x,y,s,ph] of GEO_FLOATERS){const yy=y+Math.sin(t*1.1+ph)*6,h=s*.58;
    bgPoly(c,[[x,yy-s],[x+s,yy-s+h],[x,yy-s+h*2],[x-s,yy-s+h]]);c.fillStyle='#eef1fa';c.fill();bgPoly(c,[[x-s,yy-s+h],[x,yy-s+h*2],[x,yy+h*2],[x-s,yy+h]]);c.fillStyle='#9aa2c4';c.fill();bgPoly(c,[[x+s,yy-s+h],[x,yy-s+h*2],[x,yy+h*2],[x+s,yy+h]]);c.fillStyle='#2c4fa8';c.fill();
    c.strokeStyle='rgba(214,178,94,.9)';c.lineWidth=1;bgPoly(c,[[x,yy-s],[x+s,yy-s+h],[x+s,yy+h],[x,yy+h*2],[x-s,yy+h],[x-s,yy-s+h]]);c.stroke();}
   c.save();c.globalCompositeOperation='lighter';for(let i=0;i<10;i++){const s=i*47.9,a=Math.max(0,Math.sin(t*1.4+s));if(a<.3)continue;const x=(s*23.1)%WIDTH,y=(s*31.7)%HEIGHT;c.globalAlpha=a*.8;c.strokeStyle='#ffe9b0';c.lineWidth=1;c.beginPath();c.moveTo(x-5*a,y);c.lineTo(x+5*a,y);c.moveTo(x,y-5*a);c.lineTo(x,y+5*a);c.stroke();}c.restore();
  }
 },
 // 荒廃した都市（モンストのカウシーディヤのステージを参考に作り込み・12/21）：ひびだらけのアスファルト（かすれた車線と横断歩道・補修跡・マンホール）、
 //   道を割って持ち上げる大きな木の根と割れたアスファルトの板、水たまり（空が映る）、苔と草むら、両側の歩道と縁石、
 //   苔むして錆びた放置車と倒れた道路標識、蔦に覆われた建物の縁。木々の葉の影が落ち、木漏れ日が揺れ、葉と蝶が舞う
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
   // 茂み
   const bush=(x,y,r)=>{bgSoft(g,3,()=>{g.fillStyle='rgba(20,40,16,.45)';g.beginPath();g.arc(x+5,y+7,r,0,TAU);g.fill();});for(let k=0;k<7;k++){const a=k*TAU/7,d=r*.45;const bg2=g.createRadialGradient(x+Math.cos(a)*d-r*.15,y+Math.sin(a)*d-r*.2,1,x+Math.cos(a)*d,y+Math.sin(a)*d,r*.62);bg2.addColorStop(0,'#8cc464');bg2.addColorStop(1,'#3f7a30');g.fillStyle=bg2;g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,r*.62,0,TAU);g.fill();}
    for(let k=0;k<4;k++){g.fillStyle=rnd()<.5?'#fff2f6':'#ffe36a';g.beginPath();g.arc(x+(rnd()-.5)*r*1.4,y+(rnd()-.5)*r*1.4,1.8,0,TAU);g.fill();}};
   for(let i=0;i<9;i++)bush(L+20+rnd()*(R-L-40),40+rnd()*(HEIGHT-80),10+rnd()*13);
   // 蔦に覆われた建物の縁と窓
   for(const side of [0,1]){const x=side?WIDTH-34:0;const wg=g.createLinearGradient(x,0,x+34,0);wg.addColorStop(side?1:0,'#3c4a3a');wg.addColorStop(side?0:1,'#68786a');g.fillStyle=wg;g.fillRect(x,0,34,HEIGHT);
    for(let y=8;y<HEIGHT;y+=62){g.fillStyle='#1e2a20';g.fillRect(x+6,y,22,40);g.fillStyle='rgba(160,200,210,.35)';bgPoly(g,[[x+6,y],[x+20,y],[x+9,y+18],[x+6,y+24]]);g.fill();g.strokeStyle='#9aa89a';g.lineWidth=2;g.strokeRect(x+6,y,22,40);}
    for(let y=0;y<HEIGHT;y+=8){const bx=side?x+rnd()*16:x+34-rnd()*16;g.fillStyle=['#4f8a3a','#5f9c45','#3f7a30','#78b358'][Math.floor(rnd()*4)];g.beginPath();g.ellipse(bx,y,5+rnd()*6,4+rnd()*4,rnd()*TAU,0,TAU);g.fill();}}
   // 木々の葉の影（上から落ちる）
   bgSoft(g,9,()=>{g.fillStyle='rgba(16,34,14,.22)';for(let i=0;i<26;i++){const e=rnd()<.7,x=e?(rnd()<.5?rnd()*150:WIDTH-rnd()*150):rnd()*WIDTH,y=rnd()*HEIGHT;g.beginPath();g.arc(x,y,20+rnd()*50,0,TAU);g.fill();}});
   bgGrain(g,rnd,10);
   bgVignette(g,'rgba(16,34,14,.45)',.48);
  },
  glow(g,rnd){for(let i=0;i<26;i++)bgMist(g,90+rnd()*(WIDTH-180),40+rnd()*(HEIGHT-80),16+rnd()*40,'#fff6c0',.42);},
  live(c,t){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.45+.25*Math.sin(t*.8);c.drawImage(stageBgLayer('ruins','glow'),Math.sin(t*.5)*7,Math.cos(t*.37)*5,WIDTH,HEIGHT);c.restore();
   c.save();for(let i=0;i<14;i++){const s=i*67.3,y=(s*19.1+t*(14+i%4*5))%(HEIGHT+30)-15,x=((s*29.7+Math.sin(t*1.2+s)*30+t*8)%WIDTH+WIDTH)%WIDTH;c.save();c.translate(x,y);c.rotate(t*1.5+s);c.globalAlpha=.85;c.fillStyle=i%3?'#7cb342':'#c9a33a';c.beginPath();c.ellipse(0,0,5,2.4,0,0,TAU);c.fill();c.restore();}
   for(let i=0;i<2;i++){const s=i*131.7,x=WIDTH/2+Math.sin(t*.3+s)*WIDTH*.36,y=HEIGHT/2+Math.sin(t*.47+s*2)*HEIGHT*.38,f=Math.abs(Math.sin(t*12+s));c.save();c.translate(x,y);c.rotate(Math.cos(t*.3+s)*.6);c.fillStyle=i?'#f0f4ff':'#ffd84a';c.globalAlpha=.95;
    for(const d of [-1,1]){c.beginPath();c.ellipse(d*4*f,-2,5*f+1,4,d*.4,0,TAU);c.fill();c.beginPath();c.ellipse(d*3*f,3,3.5*f+.8,2.8,-d*.4,0,TAU);c.fill();}c.fillStyle='#3a2a1a';c.fillRect(-.8,-4,1.6,8);c.restore();}
   c.restore();
  }
 },
 // 鎮魂場（モンストのレクイエムのステージを参考に・12/21）：黒い石の広間、中央奥に皆既日食（コロナ・ダイヤモンドリング・紅炎）、
 //   壁は積み上げた髑髏・燭台の赤い蝋燭・光る顔のかぼちゃ。蝋燭の炎が揺れ、赤い火の粉と花びらが舞う（壁は床へぼかして溶け込ませる）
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
   // 散った薔薇の花びら
   for(let i=0;i<40;i++){g.save();g.translate(rnd()*WIDTH,rnd()*HEIGHT);g.rotate(rnd()*TAU);g.fillStyle=rnd()<.7?'#7a0c14':'#b01e2a';g.globalAlpha=.7;g.beginPath();g.ellipse(0,0,4,2.4,0,0,TAU);g.fill();g.restore();}
   // 壁の近くにこぼれる蝋燭の明かり
   for(const [x,y] of REQUIEM_CANDLES)bgMist(g,x,y,46,'#ff7a3a',.16);
   // 壁（床へぼかして溶け込ませる）：積み上げた髑髏・かぼちゃ・燭台
   bgWallBand(g,(W)=>{g.fillStyle='#0c0406';g.fillRect(0,0,WIDTH,HEIGHT);
    const skull=(x,y,s)=>{const sg=g.createRadialGradient(x-s*.3,y-s*.4,s*.1,x,y,s*1.1);sg.addColorStop(0,'#e8dcc8');sg.addColorStop(1,'#5a4a40');g.fillStyle=sg;g.beginPath();g.ellipse(x,y,s,s*1.05,0,0,TAU);g.fill();g.fillRect(x-s*.55,y+s*.6,s*1.1,s*.5);
     g.fillStyle='#120608';g.beginPath();g.ellipse(x-s*.38,y+s*.05,s*.26,s*.3,0,0,TAU);g.ellipse(x+s*.38,y+s*.05,s*.26,s*.3,0,0,TAU);g.fill();g.beginPath();g.moveTo(x,y+s*.3);g.lineTo(x-s*.1,y+s*.5);g.lineTo(x+s*.1,y+s*.5);g.fill();};
    const pumpkin=(x,y,s)=>{for(let k=-1;k<=1;k++){const pg=g.createRadialGradient(x+k*s*.45-s*.2,y-s*.3,1,x+k*s*.45,y,s*.8);pg.addColorStop(0,'#ffb04a');pg.addColorStop(1,'#8a3a08');g.fillStyle=pg;g.beginPath();g.ellipse(x+k*s*.45,y,s*.55,s*.8,0,0,TAU);g.fill();}
     g.fillStyle='#3a5a1a';g.fillRect(x-1.5,y-s*1.05,3,s*.4);g.fillStyle='#ffd23a';bgPoly(g,[[x-s*.5,y-s*.15],[x-s*.2,y-s*.15],[x-s*.35,y-s*.42]]);g.fill();bgPoly(g,[[x+s*.5,y-s*.15],[x+s*.2,y-s*.15],[x+s*.35,y-s*.42]]);g.fill();g.beginPath();g.moveTo(x-s*.5,y+s*.2);g.lineTo(x-s*.25,y+s*.42);g.lineTo(x,y+s*.25);g.lineTo(x+s*.25,y+s*.42);g.lineTo(x+s*.5,y+s*.2);g.closePath();g.fill();};
    for(let i=0;i<820;i++){const sd=Math.floor(rnd()*4),u=rnd();let x,y;if(sd===0){x=u*WIDTH;y=rnd()*W;}else if(sd===1){x=u*WIDTH;y=HEIGHT-rnd()*W;}else if(sd===2){x=rnd()*W;y=u*HEIGHT;}else{x=WIDTH-rnd()*W;y=u*HEIGHT;}
     const r=rnd();if(r<.72)skull(x,y,4+rnd()*3.5);else if(r<.86)pumpkin(x,y,5+rnd()*3);}
    for(const [x,y] of REQUIEM_CANDLES){const cg=g.createLinearGradient(x-3,0,x+3,0);cg.addColorStop(0,'#5a0a10');cg.addColorStop(.5,'#c8202c');cg.addColorStop(1,'#4a0810');g.fillStyle=cg;g.fillRect(x-3,y-2,6,12);g.fillStyle='#e8c8a0';g.fillRect(x-3.5,y-2.5,7,2);}
   },{w:BG_NEW_WALL.requiem,wave:4,soft:8});
   bgGrain(g,rnd,8);bgVignette(g,'rgba(0,0,0,.6)',.4);
  },
  live(c,t){
   c.save();c.globalCompositeOperation='lighter';const ex=WIDTH/2,ey=HEIGHT*.42,p=.5+.5*Math.sin(t*1.3);const h=c.createRadialGradient(ex,ey,82,ex,ey,170);h.addColorStop(0,'rgba(255,200,170,'+(.14+.12*p)+')');h.addColorStop(1,'rgba(255,60,40,0)');c.fillStyle=h;c.fillRect(ex-170,ey-170,340,340);
   for(const [x,y,ph] of REQUIEM_CANDLES){const f=.75+.25*Math.sin(t*13+ph)+.1*Math.sin(t*31+ph*2);const fg=c.createRadialGradient(x,y-6,0,x,y-6,9*f);fg.addColorStop(0,'rgba(255,240,180,.95)');fg.addColorStop(.4,'rgba(255,140,40,.7)');fg.addColorStop(1,'rgba(255,60,20,0)');c.fillStyle=fg;c.fillRect(x-10,y-16,20,20);}
   for(let i=0;i<30;i++){const s=i*71.9,sp=18+i%6*7,y=HEIGHT-((s*13.7+t*sp)%(HEIGHT+40))+20,x=(s*23.3)%WIDTH+Math.sin(t*1.4+s)*12;c.globalAlpha=.4+.45*twinkle(s,t);c.fillStyle=i%3?'#ff4a2a':'#ffb070';c.beginPath();c.arc(x,y,1.1+(i%3)*.6,0,TAU);c.fill();}
   c.restore();
  }
 },
 // 夜想空間（モンストのノクターンのステージを参考に・12/21）：深い群青の夜空に流れる星の川、桃・緑・黄・紫・青緑の星雲と暗い塵の筋、小さな月と薄雲、
 //   壁は分からないほど淡く、端ほど金の星・三日月・青い真珠が多くなる。星が瞬き、泡がのぼり、星の川がきらめき、流れ星が走る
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
   // 薄雲
   for(let i=0;i<5;i++){const x=rnd()*WIDTH,y=rnd()*HEIGHT;for(let k=0;k<6;k++)bgMist(g,x+(rnd()-.5)*80,y+(rnd()-.5)*30,20+rnd()*26,'#cfe0ff',.18);}
   // 小さな月
   for(const [x,y,r] of [[WIDTH*.72,HEIGHT*.3,16],[WIDTH*.3,HEIGHT*.72,11]]){const mg=g.createRadialGradient(x-r*.4,y-r*.4,1,x,y,r);mg.addColorStop(0,'#fff8e0');mg.addColorStop(1,'#a8b0d8');g.fillStyle=mg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();bgMist(g,x,y,r*3,'#cfe0ff',.3);}
   for(let i=0;i<10;i++)bgGlowStar(g,rnd()*WIDTH,rnd()*HEIGHT,1+rnd(),rnd()<.5?'#ffffff':'#ffe8a8');
   // 壁（床へぼかして溶け込ませる）：濃紺に金の星・三日月・青い真珠
   bgWallBand(g,(W)=>{g.fillStyle='rgba(6,12,60,.45)';g.fillRect(0,0,WIDTH,HEIGHT);
    const star=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();g.fill();};
    const moon=(x,y,r)=>{g.fillStyle='#ffe07a';g.beginPath();g.arc(x,y,r,-Math.PI*.35,Math.PI*1.05);g.arc(x+r*.45,y-r*.2,r*.85,Math.PI*.98,-Math.PI*.28,true);g.closePath();g.fill();};
    const pearl=(x,y,r)=>{const pg=g.createRadialGradient(x-r*.35,y-r*.35,.5,x,y,r);pg.addColorStop(0,'#ffffff');pg.addColorStop(.4,'#7fd0ff');pg.addColorStop(1,'#1a4ab0');g.fillStyle=pg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
    for(let i=0;i<300;i++){const sd=Math.floor(rnd()*4),u=rnd(),d=4+rnd()**1.6*(W+10);let x,y;if(sd===0){x=u*WIDTH;y=d;}else if(sd===1){x=u*WIDTH;y=HEIGHT-d;}else if(sd===2){x=d;y=u*HEIGHT;}else{x=WIDTH-d;y=u*HEIGHT;}
     const r=rnd();if(r<.4)star(x,y,3+rnd()*4,rnd()<.6?'#ffd860':'#ffffff');else if(r<.75)pearl(x,y,2+rnd()*3.5);else if(r<.85)moon(x,y,4+rnd()*3);else{g.fillStyle='#5ad0ff';bgPoly(g,[[x,y-6],[x+3,y],[x,y+6],[x-3,y]]);g.fill();}}
   },{w:BG_NEW_WALL.nocturne,soft:24});
   bgGrain(g,rnd,6);bgVignette(g,'rgba(2,6,40,.45)',.45);
  },
  live(c,t){
   c.save();c.globalCompositeOperation='lighter';const river=y=>WIDTH*.5+Math.sin(y*.008)*90+Math.sin(y*.021)*30;
   for(let i=0;i<60;i++){const s=i*37.9,y=(s*11.3+t*(10+i%5*4))%HEIGHT,x=river(y)+((s*7.1)%170-85);c.globalAlpha=.8*twinkle(s,t);c.fillStyle=i%3?'#ffffff':'#ffe8a8';c.beginPath();c.arc(x,y,1+(i%3)*.5,0,TAU);c.fill();}
   for(let i=0;i<26;i++){const s=i*53.3;c.globalAlpha=.9*twinkle(s,t);c.fillStyle='#ffffff';c.beginPath();c.arc((s*29.7)%WIDTH,(s*71.3)%HEIGHT,1.1,0,TAU);c.fill();}
   c.globalCompositeOperation='source-over';
   for(let i=0;i<10;i++){const s=i*61.7,y=HEIGHT-((s*17.3+t*(12+i%4*5))%(HEIGHT+40))+20,x=(s*31.9)%WIDTH+Math.sin(t+s)*10,r=3+i%4*2;c.globalAlpha=.55;c.strokeStyle='#cfeaff';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(x-r*.35,y-r*.35,r*.25,0,TAU);c.fill();}
   const k=Math.floor(t/4),ph=t%4;if(ph<.7){const s=k*83.1,x0=(s*41.3)%WIDTH,y0=(s*13.7)%(HEIGHT*.5),q=ph/.7,x=x0+q*200,y=y0+q*110;const lg=c.createLinearGradient(x-70,y-38,x,y);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(255,255,255,'+(.9*(1-q))+')');c.globalAlpha=1;c.strokeStyle=lg;c.lineWidth=2;c.beginPath();c.moveTo(x-70,y-38);c.lineTo(x,y);c.stroke();}
   c.restore();
  }
 },
 // 庭園（モンストのセレナーデのステージを参考に・12/21）：苔むした暗い土と芝に紫の小花が一面に咲き、飛び石の小道とクローバー、
 //   壁は白・桃・橙・紫の花壇と茂み（床へ溶け込む）。花びらが舞い、蝶が飛び、光の粒が漂う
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
   for(let i=0;i<30;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,30+rnd()*40,'#fff4c0',.08); // 木漏れ日
   // 壁：花壇と茂み（床へぼかして溶け込ませる）
   bgWallBand(g,(W)=>{g.fillStyle='#2a4a22';g.fillRect(0,0,WIDTH,HEIGHT);
    for(let i=0;i<500;i++){const sd=Math.floor(rnd()*4),u=rnd();let x,y;if(sd===0){x=u*WIDTH;y=rnd()*W;}else if(sd===1){x=u*WIDTH;y=HEIGHT-rnd()*W;}else if(sd===2){x=rnd()*W;y=u*HEIGHT;}else{x=WIDTH-rnd()*W;y=u*HEIGHT;}
     g.fillStyle=['#3f6a30','#4f8a3a','#2e5226'][Math.floor(rnd()*3)];g.beginPath();g.ellipse(x,y,5+rnd()*4,3+rnd()*2,rnd()*TAU,0,TAU);g.fill();}
    const cols=[['#ffffff','#d8d8e8'],['#ffd0e8','#e070a8'],['#ffd8a0','#e8902a'],['#e8c8ff','#8a4ad0'],['#fff4a0','#e0b020']];
    for(let i=0;i<660;i++){const sd=Math.floor(rnd()*4),u=rnd();let x,y;if(sd===0){x=u*WIDTH;y=10+rnd()*(W-10);}else if(sd===1){x=u*WIDTH;y=HEIGHT-10-rnd()*(W-10);}else if(sd===2){x=10+rnd()*(W-10);y=u*HEIGHT;}else{x=WIDTH-10-rnd()*(W-10);y=u*HEIGHT;}const [c1,c2]=cols[Math.floor(rnd()*cols.length)];flower(x,y,2.2+rnd()*2,c1,c2);}
   },{w:BG_NEW_WALL.garden,wave:6,soft:12});
   bgGrain(g,rnd,9);bgVignette(g,'rgba(10,20,6,.45)',.45);
  },
  live(c,t){
   c.save();for(let i=0;i<12;i++){const s=i*83.9,y=(s*19.3+t*(14+i%3*6))%(HEIGHT+30)-15,x=((s*27.1+Math.sin(t*1.1+s)*30+t*9)%WIDTH+WIDTH)%WIDTH;c.save();c.translate(x,y);c.rotate(t*1.6+s);c.globalAlpha=.85;c.fillStyle=['#e8c8ff','#ffd0e8','#ffffff'][i%3];c.beginPath();c.ellipse(0,0,4,2.4,0,0,TAU);c.fill();c.restore();}
   c.globalCompositeOperation='lighter';for(let i=0;i<20;i++){const s=i*49.3,x=(s*23.9+Math.sin(t*.6+s)*20)%WIDTH,y=(s*37.1+Math.cos(t*.5+s)*16)%HEIGHT;c.globalAlpha=.6*twinkle(s,t);c.fillStyle='#fff4b0';c.beginPath();c.arc(x,y,1.6,0,TAU);c.fill();}
   c.globalCompositeOperation='source-over';for(let i=0;i<2;i++){const s=i*131.7,x=WIDTH/2+Math.sin(t*.3+s)*WIDTH*.36,y=HEIGHT/2+Math.sin(t*.47+s*2)*HEIGHT*.38,f=Math.abs(Math.sin(t*12+s));c.save();c.translate(x,y);c.rotate(Math.cos(t*.3+s)*.6);c.fillStyle=i?'#d8b0ff':'#ffffff';c.globalAlpha=.95;
    for(const d of [-1,1]){c.beginPath();c.ellipse(d*4*f,-2,5*f+1,4,d*.4,0,TAU);c.fill();c.beginPath();c.ellipse(d*3*f,3,3.5*f+.8,2.8,-d*.4,0,TAU);c.fill();}c.fillStyle='#2a1a3a';c.fillRect(-.8,-4,1.6,8);c.restore();}
   c.restore();
  }
 },
 // 夜の繁華街（モンストのクシミタマのステージを参考に・12/21）：雨上がりの濡れた石畳（菱形の敷石・金の目地）にネオンと提灯の光が映り込み、
 //   中央に金の菱形の飾り、壁は明かりの灯る店の並び（窓・のれん・ネオン看板）と赤い提灯の列。ネオンが明滅し、提灯が揺れ、光の粒が漂う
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
   for(const [x,y] of NIGHT_LANTERNS){const lg=g.createLinearGradient(0,y,0,y+(y<HEIGHT/2?120:-120));lg.addColorStop(0,'rgba(255,90,60,.22)');lg.addColorStop(1,'rgba(255,90,60,0)');g.fillStyle=lg;g.fillRect(x-5,Math.min(y,y+(y<HEIGHT/2?120:-120)),10,120);}g.restore();
   // 壁（床へぼかして溶け込ませる）：店の並び（窓・のれん・ネオン看板）
   bgWallBand(g,(W)=>{g.fillStyle='#120c0a';g.fillRect(0,0,WIDTH,HEIGHT);
    const shop=(x,y,w,h,vertical)=>{const v=rnd()*20;g.fillStyle=bgRgb(40+v,28+v*.7,22+v*.5);g.fillRect(x+1,y+1,w-2,h-2);
     const n=vertical?Math.floor(h/12):Math.floor(w/12);for(let k=0;k<n;k++){if(rnd()<.35)continue;const lit=rnd()<.8;g.fillStyle=lit?(rnd()<.7?'#ffd890':'#ffb060'):'#2a2420';if(vertical)g.fillRect(x+4+rnd()*(w-14),y+4+k*12,8,6);else g.fillRect(x+4+k*12,y+4+rnd()*(h-14),6,8);}
     if(rnd()<.6){g.fillStyle=['#a8182a','#1a3a8a','#e8e0d0'][Math.floor(rnd()*3)];if(vertical)g.fillRect(x+(x<WIDTH/2?w-6:0),y+h*.3,6,h*.4);else g.fillRect(x+w*.3,y+(y<HEIGHT/2?h-6:0),w*.4,6);}};
    for(let x=0;x<WIDTH;){const w=40+rnd()*40;shop(x,0,w,W,false);shop(x+10,HEIGHT-W,w,W,false);x+=w;}for(let y=0;y<HEIGHT;){const h=40+rnd()*40;shop(0,y,W,h,true);shop(WIDTH-W,y+10,W,h,true);y+=h;}
    for(const [x,y,col] of NIGHT_NEONS){g.strokeStyle=col;g.lineWidth=2;g.shadowColor=col;g.shadowBlur=6;g.strokeRect(x-8,y-5,16,10);g.shadowBlur=0;}
   },{w:BG_NEW_WALL.nightTown,soft:6});
   // 提灯の紐と提灯
   g.strokeStyle='rgba(30,20,14,.9)';g.lineWidth=1.2;for(const y of [BG_NEW_WALL.nightTown-3,HEIGHT-BG_NEW_WALL.nightTown+3]){g.beginPath();for(let x=0;x<=WIDTH;x+=8)g.lineTo(x,y+Math.sin(x*.05)*2);g.stroke();}
   for(const [x,y] of NIGHT_LANTERNS){const lg=g.createRadialGradient(x-2,y-3,1,x,y,8);lg.addColorStop(0,'#ffd0a0');lg.addColorStop(.5,'#e0402a');lg.addColorStop(1,'#7a1010');g.fillStyle=lg;g.beginPath();g.ellipse(x,y,6,8,0,0,TAU);g.fill();g.fillStyle='#2a1a10';g.fillRect(x-4,y-9,8,2);g.fillRect(x-4,y+7,8,2);}
   bgGrain(g,rnd,9);bgVignette(g,'rgba(4,2,8,.55)',.42);
  },
  live(c,t){
   c.save();c.globalCompositeOperation='lighter';
   NIGHT_NEONS.forEach(([x,y,col],i)=>{const on=Math.sin(t*(1.3+i%3*.4)+i*2.1)>-.85||Math.sin(t*23+i)>0;if(!on)return;const h=c.createRadialGradient(x,y,0,x,y,22);h.addColorStop(0,col);h.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=.35+.15*Math.sin(t*5+i);c.fillStyle=h;c.fillRect(x-22,y-22,44,44);});
   NIGHT_LANTERNS.forEach(([x,y],i)=>{const f=.75+.25*Math.sin(t*3+i*1.3);const h=c.createRadialGradient(x,y,0,x,y,20);h.addColorStop(0,'rgba(255,150,90,.6)');h.addColorStop(1,'rgba(255,60,30,0)');c.globalAlpha=f*.6;c.fillStyle=h;c.fillRect(x-20,y-20,40,40);});
   for(let i=0;i<18;i++){const s=i*59.3,x=(s*23.9+Math.sin(t*.5+s)*24)%WIDTH,y=(s*37.1+t*(4+i%3*2))%HEIGHT;c.globalAlpha=.4*twinkle(s,t);c.fillStyle=['#ff9ad0','#9ae8ff','#ffd890'][i%3];c.beginPath();c.arc(x,y,1.4,0,TAU);c.fill();}
   c.restore();
  }
 },
 // 海中（真上から見下ろす・12/21）：澄んだ青緑の水を通して見える海底。白い砂地と砂紋、深い溝、岩と苔、
 //   真上から見たサンゴ（枝・テーブル・脳サンゴ）、イソギンチャク、海草、ヒトデ・ウニ・貝。壁は岩とサンゴの密な礁（床へ自然に溶け込む）。
 //   光の網がゆれ、小魚の群れが影を落として泳ぎ、泡がのぼる
 sea:{
  base(g,rnd){
   g.fillStyle='#efe9d2';g.fillRect(0,0,WIDTH,HEIGHT);
   for(let i=0;i<16;i++)bgMist(g,rnd()*WIDTH,rnd()*HEIGHT,60+rnd()*120,rnd()<.5?'#fbf8ec':'#d8ccaa',.4); // 砂の明暗
   // 砂紋（真上から見たうねる平行線）
   g.lineWidth=1.4;for(let y=-20;y<HEIGHT+20;y+=11){const ph=rnd()*TAU;g.strokeStyle='rgba(150,130,80,.22)';g.beginPath();for(let x=0;x<=WIDTH;x+=10)g.lineTo(x,y+Math.sin(x*.035+ph)*4+Math.sin(x*.011+y*.02)*6);g.stroke();
    g.strokeStyle='rgba(255,250,230,.25)';g.beginPath();for(let x=0;x<=WIDTH;x+=10)g.lineTo(x,y-2+Math.sin(x*.035+ph)*4+Math.sin(x*.011+y*.02)*6);g.stroke();}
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
   const urchin=(x,y,r)=>{g.strokeStyle='#1a1030';g.lineWidth=1.2;for(let k=0;k<26;k++){const a=k*TAU/26;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.stroke();}g.fillStyle='#3a1a4a';g.beginPath();g.arc(x,y,r*.4,0,TAU);g.fill();};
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
   for(let i=0;i<5;i++){const [x,y]=inField();urchin(x,y,6+rnd()*3);}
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
   g.fillStyle='rgba(0,140,200,.12)';g.fillRect(0,0,WIDTH,HEIGHT); // 全体にうっすら水の色
   bgGrain(g,rnd,6);
  },
  glow(g,rnd){ // 光の網（コースティクス）：歪んだ網目の明るい線
   g.lineJoin='round';g.lineCap='round';const cell=46;
   for(let y=-cell;y<HEIGHT+cell;y+=cell*.6)for(let x=-cell;x<WIDTH+cell;x+=cell*.7){const n=5+Math.floor(rnd()*3),r=cell*.42*(.8+rnd()*.4),ox=x+(rnd()-.5)*20,oy=y+(rnd()-.5)*20;g.beginPath();for(let k=0;k<=n;k++){const a=k*TAU/n+rnd()*.3,rr=r*(.7+rnd()*.5);g.lineTo(ox+Math.cos(a)*rr,oy+Math.sin(a)*rr);}
    g.strokeStyle='rgba(230,255,255,.55)';g.lineWidth=2+rnd()*2;g.stroke();}
  },
  live(c,t){
   const cs=stageBgLayer('sea','glow');c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.12+.04*Math.sin(t*.9);c.drawImage(cs,Math.sin(t*.4)*14-14,Math.cos(t*.33)*10-10,WIDTH+28,HEIGHT+20);c.globalAlpha=.08+.03*Math.cos(t*.7);c.drawImage(cs,Math.cos(t*.31)*16-16,Math.sin(t*.45)*12-12,WIDTH+32,HEIGHT+24);c.restore();
   // 真上から見た小魚の群れ（海底に影を落とす）
   c.save();for(let s=0;s<3;s++){const a=t*(.16+s*.04)*(s%2?-1:1)+s*2.1,cx=WIDTH/2+Math.cos(a)*(150+s*30),cy=HEIGHT/2+Math.sin(a*1.3)*(200+s*20),dir=a+(s%2?-Math.PI/2:Math.PI/2);
    for(const pass of [0,1])for(let k=0;k<10;k++){const ox=((k*37)%5-2)*11,oy=((k*53)%4-1.5)*11,x=cx+ox*Math.cos(dir)-oy*Math.sin(dir)+(pass?0:10),y=cy+ox*Math.sin(dir)+oy*Math.cos(dir)+(pass?0:14);c.save();c.translate(x,y);c.rotate(dir+Math.sin(t*6+k)*.15);
     c.fillStyle=pass?['#ffd04a','#ff8a4a','#6ae8ff'][s]:'rgba(0,50,70,.25)';c.globalAlpha=pass?.92:1;c.beginPath();c.ellipse(0,0,6.5,2.6,0,0,TAU);c.fill();c.beginPath();c.moveTo(-5.5,0);c.lineTo(-10,-3.5);c.lineTo(-10,3.5);c.closePath();c.fill();c.restore();}}
   for(let i=0;i<12;i++){const s=i*61.7,q=((t*.25+s)%1),x=(s*31.9)%WIDTH+Math.sin(t*2+s)*4,y=(s*47.3)%HEIGHT,r=1.5+q*4;c.globalAlpha=.6*(1-q);c.strokeStyle='#e8ffff';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();}
   c.restore();
  }
 },
 // ラボ：薄暗く危険そうな怪しい実験施設。鉄板と排水の格子の床、かすれた警告線とバイオハザードの印、緑に光る薬液のこぼれ、床を這うケーブル、
 //   丸い標本槽（上から）。壁は配管・計器・換気口と黄黒の警告ストライプ。赤い警告灯が回り、薬液が泡立ち、時々火花が散り、明かりがまれにちらつく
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
  },
  live(c,t){
   c.save();c.globalCompositeOperation='lighter';
   LAB_ALARMS.forEach(([x,y],i)=>{const a=t*2.4+i*1.3,p=.5+.5*Math.sin(t*4+i);const h=c.createRadialGradient(x,y,0,x,y,14);h.addColorStop(0,'rgba(255,90,70,'+(.5+.4*p)+')');h.addColorStop(1,'rgba(255,30,20,0)');c.fillStyle=h;c.fillRect(x-14,y-14,28,28);
    c.globalAlpha=.12;c.fillStyle='#ff2a1a';c.beginPath();c.moveTo(x,y);c.arc(x,y,170,a-.25,a+.25);c.closePath();c.fill();c.globalAlpha=1;});
   for(const [x,y,r] of LAB_SPILLS){const p=.5+.5*Math.sin(t*1.7+x);const h=c.createRadialGradient(x,y,0,x,y,r*2);h.addColorStop(0,'rgba(120,255,80,'+(.18+.14*p)+')');h.addColorStop(1,'rgba(60,200,40,0)');c.fillStyle=h;c.fillRect(x-r*2,y-r*2,r*4,r*4);
    for(let k=0;k<3;k++){const q=(t*.8+k/3+x*.01)%1;c.globalAlpha=.7*(1-q);c.strokeStyle='#d8ff9a';c.lineWidth=1;c.beginPath();c.arc(x+Math.sin(k*2.1+x)*r*.5,y+Math.cos(k*1.7)*r*.3,1+q*3,0,TAU);c.stroke();}}
   c.globalAlpha=1;const cyc=Math.floor(t/3.7),ph=t-cyc*3.7;if(ph<.25){const s=cyc*53.7,x=BG_NEW_WALL.lab+40+(s*17.3)%(WIDTH-BG_NEW_WALL.lab*2-80),y=BG_NEW_WALL.lab+40+(s*29.1)%(HEIGHT-BG_NEW_WALL.lab*2-80);for(let k=0;k<8;k++){const a=k*TAU/8+s,l=6+((s*k)%10);c.strokeStyle='#fff6a0';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l*(1+ph*4),y+Math.sin(a)*l*(1+ph*4));c.stroke();}}
   c.restore();
   const cyc2=Math.floor(t/11),ph2=t-cyc2*11;if(ph2<.4&&Math.sin(ph2*50)>0){c.save();c.globalAlpha=.25;c.fillStyle='#000';c.fillRect(0,0,WIDTH,HEIGHT);c.restore();} // まれに明かりがちらつく
  }
 }
};
const STAGE_BG_BACKROOM_LIGHTS=[[155,150],[465,150],[155,370],[465,370],[155,590],[465,590]];
const STAGE_BG_WAFU_LAMPS=[[70,70],[WIDTH-70,70],[70,HEIGHT-70],[WIDTH-70,HEIGHT-70]];
const GEO_FLOATERS=[[150,250,14,0],[WIDTH-140,300,11,1.7],[190,HEIGHT-190,12,3.1],[WIDTH-180,HEIGHT-240,15,4.4],[WIDTH/2,110,10,2.2]]; // 幾何学な神殿の浮かぶ立方体 [x,y,大きさ,位相]
const MECHA_VENTS=[[150,HEIGHT*.45,0],[WIDTH-160,HEIGHT*.18,.4],[WIDTH-200,HEIGHT*.8,.7]]; // 機械の空間の蒸気の出口 [x,y,位相]
// 鎮魂場の壁のろうそく [x,y,位相]（壁の帯の中央）
const REQUIEM_CANDLES=[];
{const m=BG_NEW_WALL.requiem/2;for(let x=70;x<WIDTH-40;x+=80)REQUIEM_CANDLES.push([x,m,x*.37],[x+20,HEIGHT-m,x*.53]);for(let y=110;y<HEIGHT-80;y+=90)REQUIEM_CANDLES.push([m,y,y*.41],[WIDTH-m,y+30,y*.29]);}
// 夜の繁華街の看板 [x,y,色]・ちょうちん [x,y]
const NIGHT_WALL_MID=BG_NEW_WALL.nightTown/2;
const NIGHT_NEONS=[[110,NIGHT_WALL_MID,'#ff4ab0'],[300,NIGHT_WALL_MID,'#4ae0ff'],[500,NIGHT_WALL_MID,'#ffb04a'],[NIGHT_WALL_MID,180,'#b06aff'],[NIGHT_WALL_MID,420,'#ff4ab0'],[NIGHT_WALL_MID,620,'#4ae0ff'],[WIDTH-NIGHT_WALL_MID,140,'#ffb04a'],[WIDTH-NIGHT_WALL_MID,360,'#4ae0ff'],[WIDTH-NIGHT_WALL_MID,580,'#ff4ab0'],[150,HEIGHT-NIGHT_WALL_MID,'#4ae0ff'],[350,HEIGHT-NIGHT_WALL_MID,'#b06aff'],[530,HEIGHT-NIGHT_WALL_MID,'#ffb04a']];
const NIGHT_LANTERNS=[];
for(let x=60;x<WIDTH-40;x+=50)NIGHT_LANTERNS.push([x,BG_NEW_WALL.lab+6],[x+25,HEIGHT-BG_NEW_WALL.lab-6]);
// ラボの床にこぼれた薬品 [x,y,半径]・警報ランプ [x,y]
const LAB_SPILLS=[[180,240,26],[430,470,32],[250,600,20]];
const LAB_WALL_MID=BG_NEW_WALL.lab/2,LAB_ALARMS=[[LAB_WALL_MID,LAB_WALL_MID],[WIDTH-LAB_WALL_MID,LAB_WALL_MID],[LAB_WALL_MID,HEIGHT-LAB_WALL_MID],[WIDTH-LAB_WALL_MID,HEIGHT-LAB_WALL_MID],[LAB_WALL_MID,HEIGHT/2],[WIDTH-LAB_WALL_MID,HEIGHT/2]];
