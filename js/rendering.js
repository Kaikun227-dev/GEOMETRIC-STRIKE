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
    (g.swords||[]).forEach((p,i)=>{ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=state.swordPanelsUsed?.has(i)?.38:1;ctx.fillStyle='#fff0cb';ctx.strokeStyle='#bb8933';ctx.lineWidth=2;ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeRect(-p.r,-p.r,p.r*2,p.r*2);ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(6,-8);ctx.lineTo(3,9);ctx.lineTo(-3,9);ctx.lineTo(-6,-8);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(-10,9);ctx.lineTo(10,9);ctx.moveTo(0,9);ctx.lineTo(0,20);ctx.stroke();ctx.fillStyle='#98702d';ctx.fillText('+100%',0,p.r+13);ctx.restore();});
    (g.typePanels||[]).forEach((p,i)=>{ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=state.typePanelsUsed?.has(i)?.38:1;const gr=ctx.createLinearGradient(-p.r,-p.r,p.r,p.r);gr.addColorStop(0,'#c3d3f2');gr.addColorStop(.47,'#eef2fb');gr.addColorStop(.53,'#f7c898');gr.addColorStop(1,'#e8975a');ctx.fillStyle=gr;ctx.strokeStyle='#33406f';ctx.lineWidth=2;ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeStyle='#33406f';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-12,-6);ctx.lineTo(10,-6);ctx.moveTo(5,-12);ctx.lineTo(11,-6);ctx.lineTo(5,0);ctx.moveTo(12,7);ctx.lineTo(-10,7);ctx.moveTo(-5,1);ctx.lineTo(-11,7);ctx.lineTo(-5,13);ctx.stroke();ctx.fillStyle='#3f5fae';ctx.font='bold 8px Arial';ctx.textAlign='center';ctx.fillText('撃種変化',0,p.r+13);ctx.restore();});
    (g.transPanels||[]).forEach((p,i)=>{ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=state.transPanelsUsed?.has(i)?.38:1;const gr=ctx.createLinearGradient(0,-p.r,0,p.r);gr.addColorStop(0,'#c9c9fb');gr.addColorStop(1,'#6c6f9c');ctx.fillStyle=gr;ctx.strokeStyle='#2c3260';ctx.lineWidth=2;ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeStyle='#ffffffb0';ctx.setLineDash([3,3]);ctx.strokeRect(-p.r+6,-p.r+6,p.r*2-12,p.r*2-12);ctx.setLineDash([]);ctx.fillStyle='#2f3668';ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillText('透明',0,3);ctx.fillStyle='#5a609a';ctx.fillText('反転',0,p.r+13);ctx.restore();});
    for(const container of g.cannonContainers||[])drawCannonContainer(container);
    (g.containers||[]).forEach((c,i)=>{const left=state.containerLeft?.[i]??c.n,empty=left<=0;ctx.save();ctx.translate(c.x,c.y);ctx.fillStyle=empty?'#efe6bd':'#fae15c';ctx.strokeStyle=empty?'#b3a56a':'#b8941f';ctx.lineWidth=2;ctx.fillRect(-c.r,-c.r,c.r*2,c.r*2);ctx.strokeRect(-c.r,-c.r,c.r*2,c.r*2);ctx.strokeStyle='#ffffffa0';ctx.lineWidth=1;ctx.strokeRect(-c.r+5,-c.r+5,c.r*2-10,c.r*2-10);ctx.fillStyle=empty?'#a39a73':'#6d5509';ctx.font='bold 26px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(Math.max(0,left)),0,2);ctx.font='bold 8px Arial';ctx.fillText('PHOTON',0,c.r-9);ctx.textBaseline='alphabetic';ctx.restore();});
    for(const p of state.heartPanels||[]){
      ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='#fce4ee';ctx.strokeStyle='#d67d9e';ctx.lineWidth=2;
      ctx.fillRect(-p.r,-p.r,p.r*2,p.r*2);ctx.strokeRect(-p.r,-p.r,p.r*2,p.r*2);
      ctx.beginPath();ctx.moveTo(0,11);ctx.bezierCurveTo(-30,-7,-10,-23,0,-10);ctx.bezierCurveTo(10,-23,30,-7,0,11);ctx.fillStyle='#d76a92';ctx.fill();
      ctx.fillStyle='#bd5980';ctx.fillText('+200',0,p.r+14);ctx.restore();
    }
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
    }    for(const p of g.boosts||[]){ctx.fillStyle='#ddf6e9';ctx.strokeStyle='#35b981';ctx.lineWidth=2;ctx.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);ctx.strokeRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);ctx.fillStyle='#2a9f70';ctx.fillText('BOOST',p.x,p.y+p.r+14);for(const d of [-7,7]){ctx.beginPath();ctx.moveTo(p.x-10,p.y+d+3);ctx.lineTo(p.x,p.y+d-5);ctx.lineTo(p.x+10,p.y+d+3);ctx.stroke();}}
    (g.warps||[]).forEach(drawWarpPair);
    for(const wall of g.walls||[])drawHazardWall(wall,false);
    for(const wall of g.slowWalls||[])drawHazardWall(wall,true);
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
    const special=stageSettings.backgroundColor==='black';
    const gray=22,grayColor=v=>'rgb('+[v,v,v].join(',')+')';
    ctx.fillStyle = special?grayColor(gray):'#f7f9fb';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const wash = ctx.createRadialGradient(310, 320, 20, 310, 340, 460);
    wash.addColorStop(0, special?grayColor(Math.min(255,gray+10)):'#ffffff');
    wash.addColorStop(1, special?grayColor(gray):'#f4f7fa');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = special?'rgba(128,128,128,.28)':'#dfe6eb';
    for (let x = 28; x <= WIDTH; x += 24) {
      for (let y = 28; y <= HEIGHT; y += 24) {
        ctx.beginPath(); ctx.arc(x, y, 0.8, 0, TAU); ctx.fill();
      }
    }
    ctx.strokeStyle = special?'rgba(128,128,128,.23)':'#e8edf1';
    ctx.lineWidth = 1;
    [104, 190, 268].forEach(radius => {
      ctx.beginPath(); ctx.arc(310, 352, radius, 0, TAU); ctx.stroke();
    });
    ctx.setLineDash([4, 8]);
    ctx.beginPath(); ctx.moveTo(310, 76); ctx.lineTo(310, 632); ctx.moveTo(44, 352); ctx.lineTo(576, 352); ctx.stroke();
    ctx.setLineDash([]);
    polygon(310, 352, 14, 4, 0);
    ctx.stroke();
    ctx.strokeStyle = '#d9e2e8';
    ctx.strokeRect(FIELD.left, FIELD.top, FIELD.right - FIELD.left, FIELD.bottom - FIELD.top);
    ctx.strokeStyle = '#c6d4dd';
    ctx.lineWidth = 2;
    [[28, 28, 1, 1], [592, 28, -1, 1], [28, 712, 1, -1], [592, 712, -1, -1]].forEach(([x, y, dx, dy]) => {
      ctx.beginPath(); ctx.moveTo(x, y + 16 * dy); ctx.lineTo(x, y); ctx.lineTo(x + 16 * dx, y); ctx.stroke();
    });
    ctx.font = '500 9px "Space Grotesk", "Arial", sans-serif';
    ctx.fillStyle = '#98a8b4';
    ctx.textAlign = 'left';
    ctx.fillText(`FIELD / 0${state.wave + 1}`, 43, 51);
    ctx.textAlign = 'right';
    ctx.fillText(state.enemies.some(enemy => enemy.boss) ? 'CORE DETECTED' : 'REFLECT · CONNECT', 578, 51);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#a6b3bc';
    ctx.fillText('GEOMETRIC SYSTEM / ACTIVE', 43, 695);
    if (laserStage()) drawLaserWalls();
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
      ctx.fillText(((state.waves[state.wave].noWeakPoints??state.stage.noWeakPoints)||enemy.noWeak)?'BOSS / 弱点なし':!enemy.weakPoint&&enemy.routeWeak?'BOSS / 弱点は順番に移動':!enemy.weakPoint&&enemy.weakEnabled===false?'BOSS / 弱点は条件を満たすと出現':enemy.internalWeak&&!enemy.weakPoint?'BOSS / 弱点は他の敵へ':'BOSS / '+(enemy.weakPoint?.internal?'内部弱点':'WEAK')+' ×'+enemyWeakMultiplier(enemy),0,r+40);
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
    if(enemy.defenseMultiplier>1){ctx.font='bold 12px Arial';ctx.fillStyle='#9260b0';ctx.textAlign='center';ctx.fillText('↓ ×'+enemy.defenseMultiplier,r+16,0);}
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
      ctx.fillText(({ sniper: '狙撃', laser: '光線', homing: '追尾', explosion: '爆発', meteor: '隕石', spread: '拡散', flarePillar:'フレア',mines:'地雷', photons:'光子',vibration:'振動',reflectLaser:'反射(2)',pierce:'貫通(3)',revive:'蘇生',move:'移動',effect:attack.effects?.some(e=>e.type==='enableCounter')?'反撃':'効果',plusLaser:'十字',crossLaser:'クロス',wayLaser:attack.count?attack.count+'方向':'多方向',scramble:'スクランブル',reflectCross:'反射クロス',dropBomb:'ボム',poisonSpread:'毒拡散',poisonMeteor:'毒隕石',poisonBomb:'毒ボム' })[attack.kind] || FRIENDSHIP_KINDS[attack.kind]?.name || '攻撃', bx, by-20, 40);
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
    drawPoisonStatus(0,0,unit.r,unit.poisonTurns);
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
    ctx.save();
    ctx.strokeStyle = `${unit.color}8c`; ctx.lineWidth = 2.5; ctx.setLineDash([4, 9]); ctx.lineDashOffset = -state.clock * 24;
    ctx.beginPath(); points.forEach((point, i) => i ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 1; i < points.length - 1; i++) {
      ctx.beginPath(); ctx.arc(points[i].x, points[i].y, 6, 0, TAU); ctx.strokeStyle = `${unit.color}90`; ctx.lineWidth = 1.5; ctx.stroke();
    }
    const arrowX = unit.x + dx * 72;
    const arrowY = unit.y + dy * 72;
    ctx.translate(arrowX, arrowY); ctx.rotate(Math.atan2(dy, dx));
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7); ctx.closePath(); ctx.fillStyle = unit.color; ctx.fill();
    ctx.restore();
    const pullDistance = Math.min(100, aim.power * 100);
    const pullX = unit.x - dx * pullDistance;
    const pullY = unit.y - dy * pullDistance;
    ctx.save(); ctx.strokeStyle = `${unit.color}4d`; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(unit.x, unit.y); ctx.lineTo(pullX, pullY); ctx.stroke();
    ctx.beginPath(); ctx.arc(pullX, pullY, 8, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = unit.color; ctx.lineWidth = 2; ctx.stroke();
    const labelX = clamp(pullX, 86, WIDTH - 86);
    const labelY = clamp(pullY + 31, 92, HEIGHT - 64);
    ctx.font = '600 10px "Space Grotesk", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#697d8b';
    ctx.fillText(`POWER ${Math.round(aim.power * 100)}%`, labelX, labelY);
    ctx.restore();
  }

  function drawAttackEffect(effect) {
    if(effect.type==='laserGen'){drawLaserGenEffect(effect);return;}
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
      else if(e.type==='relation'){ctx.globalAlpha=.3;ctx.lineWidth=16;ctx.beginPath();e.trail.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.globalAlpha=1;polygon(e.x,e.y,28,3,e.age*18);ctx.fill();}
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
    if(effect.type==='reflectBeam'||effect.type==='plasma'){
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
      const p=effect.impact,t=clamp(1-effect.wait/METEOR.fall,0,1);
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
      const gradient = ctx.createRadialGradient(effect.x, effect.y, 0, effect.x, effect.y, effect.radius);
      gradient.addColorStop(0, `${effect.color}`);
      gradient.addColorStop(1, `${effect.color}00`);
      ctx.globalAlpha = 0.08 + effect.pulse * 0.34;
      ctx.fillStyle = gradient;
      ctx.beginPath(); ctx.arc(effect.x, effect.y, effect.radius, 0, TAU); ctx.fill();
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
    for (const ripple of state.rings) {
      const progress = 1 - ripple.life / ripple.max;
      ctx.save(); ctx.globalAlpha = (1 - progress) * 0.65; ctx.strokeStyle = ripple.color; ctx.lineWidth = 2 * (1 - progress) + 0.5;
      ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 15 + ripple.radius * progress, 0, TAU); ctx.stroke(); ctx.restore();
    }
    for (const particle of state.particles) {
      ctx.save(); ctx.globalAlpha = particle.life / particle.max;
      ctx.translate(particle.x, particle.y); ctx.rotate(particle.rotation); ctx.fillStyle = particle.color;
      ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size); ctx.restore();
    }
  }

  function drawFloatingLabels() {
    for (const label of state.floats) {
      ctx.save(); ctx.globalAlpha = Math.min(1, label.life * 3);
      ctx.font = `700 ${label.size}px "Space Grotesk", "Arial", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 4;
      ctx.strokeText(label.text, label.x, label.y);
      if(Array.isArray(label.color)){const w=Math.max(1,ctx.measureText(label.text).width),gradient=ctx.createLinearGradient(label.x-w/2,label.y,label.x+w/2,label.y);label.color.forEach((color,i)=>gradient.addColorStop(i/(label.color.length-1),color));ctx.fillStyle=gradient;}else ctx.fillStyle=label.color;
      ctx.fillText(label.text, label.x, label.y); ctx.restore();
    }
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
    ctx.save();
    if (state.shake > 0) ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    drawAim();
    drawMoveGhosts();
    state.enemies.forEach(drawEnemy);
    drawDamageLines();
    if(state.retreatGhost){const g=state.retreatGhost,t=g.age/1.1;ctx.save();ctx.globalAlpha=Math.max(0,1-t);ctx.translate(g.x,g.y-t*170);polygon(0,0,g.r*(1-t*.25),g.sides||8,t*2);ctx.fillStyle=g.tint||'#95aaa8';ctx.fill();ctx.fillStyle='#5e7e86';ctx.textAlign='center';ctx.font='bold 13px Arial';ctx.fillText('RETREAT',0,g.r+20);ctx.restore();}
    drawEffects();
    state.units.filter(unit => unit.id !== state.activeUnit).forEach(drawUnit);
    drawUnit(state.units[state.activeUnit]);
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
 ctx.fillStyle='#a9e9ff';ctx.font='bold 14px sans-serif';ctx.textAlign='left';ctx.fillText('水中 Lv.'+lv+'  /  速度 −'+[50,70,90][lv-1]+'%・パワー −'+[30,45,60][lv-1]+'%',45,55);if(state.waterPower)ctx.fillText('壁反発：次の直殴り ×3',45,76);if(laserStage())drawLaserWalls();ctx.restore();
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
function drawShockKiller(e){
 ctx.save();const p=e.age/e.life,fade=1-p,seed=Math.floor(e.age*28),reach=e.r+30+p*35;ctx.globalAlpha=fade;
 for(let i=0;i<6;i++){const a=i*TAU/6+.2,from={x:e.x+Math.cos(a)*reach,y:e.y+Math.sin(a)*reach},to={x:e.x+Math.cos(a+2)*8,y:e.y+Math.sin(a+2)*8};ctx.globalAlpha=fade*.25;revisedLightning(from,to,'#24c4ff',seed+i,9);ctx.globalAlpha=fade;revisedLightning(from,to,i%2?'#ffffff':'#fff17a',seed+i,2.3);}
 ctx.globalAlpha=fade;ctx.strokeStyle='#64ddff';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<=6;i++){const a=i*TAU/6,r=e.r+12+p*24;if(i)ctx.lineTo(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r);else ctx.moveTo(e.x+r,e.y);}ctx.stroke();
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
