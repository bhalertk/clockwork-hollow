// Distinct 2D character rigs: identity silhouettes remain recognizable at lower detail.
(() => {
  const profiles={
    antiquarian:{name:'拾歲',h:76,w:36,head:'lens',body:'coat',hat:'beard',prop:'book',color:'#b49d79',trim:'#e6c187',cloth:'#47615c'},
    protagonist:{name:'機器人',h:49,w:32,head:'visor',body:'cloak',hat:'straw',prop:'gearblade',color:'#7e9f9c',trim:'#dfc38c',cloth:'#51483d'},
    tuner:{name:'弦燈',h:72,w:48,head:'round',body:'coat',hat:'spiral',prop:'fork',color:'#a68157',trim:'#ead1a0',cloth:'#857798'},
    silence:{name:'留白',h:82,w:42,head:'bell',body:'float',hat:'ribbon',prop:'bow',color:'#9daea7',trim:'#d8e6d2',cloth:'#5c7f93'},
    pipekeeper:{name:'管律',h:104,w:40,head:'pipe',body:'robe',hat:'pipes',prop:'staff',color:'#a9a58d',trim:'#e2d6b0',cloth:'#6c6082'},
    archivist:{name:'記鐘人',h:76,w:45,head:'book',body:'round',hat:'hood',prop:'book',color:'#7b9291',trim:'#dfceb1',cloth:'#8d6f5c'},
    assistant:{name:'助手',h:51,w:52,head:'lens',body:'wheels',hat:'cap',prop:'drill',color:'#6f9d9c',trim:'#d9b382',cloth:'#526e6a'},
    mother:{name:'媽媽',h:65,w:34,head:'oval',body:'dress',hat:'bun',prop:'basket',color:'#c59c83',trim:'#f0d1a5',cloth:'#9b6d53'},
    father:{name:'爸爸',h:76,w:38,head:'square',body:'vest',hat:'beard',prop:'pocket',color:'#baa68b',trim:'#d5dbbe',cloth:'#657b73'},
    child:{name:'小孩',h:43,w:27,head:'round',body:'short',hat:'cap',prop:'pack',color:'#d0a181',trim:'#ecd49f',cloth:'#b66f50'},
    tailor:{name:'縫霧',h:74,w:31,head:'spool',body:'dress',hat:'needle',prop:'spool',color:'#c49fae',trim:'#ead6c0',cloth:'#755b84'},
    supplier:{name:'鉚銅',h:66,w:47,head:'hex',body:'apron',hat:'goggles',prop:'satchel',color:'#a5966d',trim:'#e5c793',cloth:'#687a65'},
    guide:{name:'遠路',h:79,w:32,head:'bird',body:'coat',hat:'feather',prop:'map',color:'#829fab',trim:'#e3d3ab',cloth:'#786f57'},
    clawkeeper:{name:'星鈴',h:59,w:43,head:'cat',body:'round',hat:'bow',prop:'doll',color:'#b9a2bb',trim:'#f1d9b0',cloth:'#737397'},
    dj:{name:'轉盤',h:64,w:40,head:'disc',body:'vest',hat:'phones',prop:'record',color:'#889b9e',trim:'#d9c293',cloth:'#554c68'},
    arcade:{name:'拍豆',h:62,w:46,head:'screen',body:'box',hat:'antenna',prop:'baton',color:'#87aea0',trim:'#e9d493',cloth:'#6b618a'},
    postmaster:{name:'羽郵',h:88,w:29,head:'beak',body:'robe',hat:'postcap',prop:'letters',color:'#a2b4bd',trim:'#e9dbc1',cloth:'#8c6472'},
    trainer:{name:'鐵衡',h:81,w:36,head:'mask',body:'robe',hat:'blindfold',prop:'sword',color:'#a8ab96',trim:'#e0c59c',cloth:'#5c746f'},
    flame:{name:'焰鑄',h:84,w:54,head:'helmet',body:'armor',hat:'flame',prop:'hammer',color:'#ba8965',trim:'#f0b578',cloth:'#784d44'},
    raven:{name:'霧羽',h:78,w:37,head:'plague',body:'wings',hat:'crest',prop:'feather',color:'#8cabc1',trim:'#d6dde0',cloth:'#405c78'},
    station:{name:'冬栓',h:73,w:43,head:'clock',body:'coat',hat:'stationcap',prop:'cane',color:'#a8b7b5',trim:'#dbc68a',cloth:'#526d80'},
    windworker:{name:'晴針',h:67,w:39,head:'goggle',body:'apron',hat:'fan',prop:'wrench',color:'#91aeba',trim:'#e4cd9d',cloth:'#6b7d72'},
    merchant:{name:'補給商',h:60,w:59,head:'box',body:'boiler',hat:'tophat',prop:'goods',color:'#a99775',trim:'#e4c28c',cloth:'#796652'},
    smith:{name:'鐵匠',h:82,w:58,head:'anvil',body:'apron',hat:'visor',prop:'hammer',color:'#9a9280',trim:'#e7b980',cloth:'#655446'},
    townSupplier:{name:'銅穗',h:63,w:50,head:'oval',body:'boiler',hat:'bow',prop:'basket',color:'#ba9a6c',trim:'#efcf94',cloth:'#7f624e'},
    townTailor:{name:'縫時',h:70,w:35,head:'clock',body:'vest',hat:'tophat',prop:'spool',color:'#9ab0b7',trim:'#e6cbac',cloth:'#755c78'},
    townClaw:{name:'星子',h:55,w:37,head:'bell',body:'short',hat:'ribbon',prop:'doll',color:'#c2aa91',trim:'#f0dcaf',cloth:'#648b91'},
    colleague:{name:'女同事',h:51,w:31,head:'mask',body:'short',hat:'rose',prop:'rapier',color:'#bac3b5',trim:'#d6c8b5',cloth:'#96556c'}
  };
  // Poses use a local animation clock; rendering never changes physics or combat timers.
  function motionPose(o){
    const speed=Math.min(1,Math.abs(o.velocity||0)/4.4),phase=o.step||0;
    const hurt=Math.sin(Math.max(0,20-(o.hurt||0))/20*Math.PI)*(o.hurt>0?1:0);
    const idlePhase=((o.idle||0)-210)%420;
    return {stride:o.walking?Math.sin(phase)*7*speed:0,lift:o.walking?Math.cos(phase):0,
      tuck:o.airborne?Math.min(1,Math.abs(o.vy||0)/8):0,hurt,
      idle:!o.unarmed&&!o.airborne&&!o.walking&&!o.attacking&&!o.healing&&(o.idle||0)>210&&idlePhase<90?Math.sin(idlePhase/90*Math.PI):0};
  }
  function actorTransform(ctx,x,feet,o){
    const t=o.time||0,face=(o.playerX??x)>=x?1:-1,m=motionPose(o);
    const bob=o.walking?-Math.abs(Math.cos(o.step||0))*1.6:Math.sin(t*.04)*.45;
    ctx.translate(x+(o.hurtDirection||-1)*m.hurt*2,feet+bob);ctx.scale(face,1);
    ctx.rotate((o.walking?.055:0)+(o.airborne?Math.max(-.08,Math.min(.08,(o.vy||0)*.008)):0)+(o.hurtDirection||-1)*face*m.hurt*.19);
    if(o.land>0)ctx.scale(1+o.land*.004,1-o.land*.006);if(o.healing){ctx.rotate(-.025);ctx.scale(1,.97);}
  }
  // Both playable rigs use the same feet anchor and approximately 58px visual height.
  function drawAvatar(ctx,id,x,feet,o={}){
    const scale=id==='colleague'?58/55:1;
    ctx.save();ctx.translate(x,feet);ctx.scale(scale,scale);
    draw(ctx,id,0,0,{...o,playerX:((o.playerX??x+1)-x)/scale});ctx.restore();
  }
  function wardrobeBody(ctx,o,female){
    const item=o.outfit?.body;if(!item)return;ctx.fillStyle=item.color;ctx.strokeStyle='#d2bd94';ctx.lineWidth=1;
    if(item.kind==='coat'){ctx.beginPath();ctx.moveTo(-11,-35);ctx.lineTo(-16,-7);ctx.lineTo(-6,-12);ctx.lineTo(-4,-31);ctx.moveTo(11,-35);ctx.lineTo(15,-7);ctx.lineTo(6,-12);ctx.lineTo(4,-31);ctx.fill();ctx.beginPath();ctx.moveTo(-9,-30);ctx.lineTo(-12,-13);ctx.moveTo(9,-30);ctx.lineTo(11,-13);ctx.stroke();}
    else if(item.kind==='apron'){ctx.beginPath();ctx.moveTo(-7,-31);ctx.lineTo(-11,-11);ctx.lineTo(10,-11);ctx.lineTo(7,-31);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeRect(-5,-20,10,6);}
    else if(item.kind==='armor'){for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*5,-34);ctx.lineTo(side*15,-32);ctx.lineTo(side*16,-26);ctx.lineTo(side*6,-27);ctx.closePath();ctx.fill();ctx.stroke();}ctx.fillRect(-9,-28,18,10);ctx.strokeRect(-9,-28,18,10);}
    else{for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*4,-31);ctx.lineTo(side*10,-35);ctx.lineTo(side*10,-16);ctx.lineTo(side*4,-16);ctx.closePath();ctx.fill();ctx.stroke();}}
    if(!female){ctx.fillStyle='#b4e8d4';ctx.beginPath();ctx.arc(0,-24,3,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle='#dcc79a';ctx.fillRect(-2,-19,4,3);
  }
  function wardrobeHead(ctx,o){
    const item=o.outfit?.head;if(!item)return;ctx.fillStyle=item.color;ctx.strokeStyle='#ddc698';ctx.lineWidth=1.2;
    if(item.kind==='goggles'){for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(side*6,-47,4.8,3,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#a4d4d5';ctx.beginPath();ctx.ellipse(side*6,-47,2.7,1.7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=item.color;}}
    else if(item.kind==='cap'){ctx.beginPath();ctx.moveTo(-13,-46);ctx.quadraticCurveTo(-15,-58,2,-57);ctx.quadraticCurveTo(13,-56,12,-47);ctx.lineTo(21,-45);ctx.lineTo(-14,-44);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#b59c74';ctx.fillRect(-11,-47,23,2);}
    else if(item.kind==='feather'){ctx.beginPath();ctx.moveTo(-11,-46);ctx.quadraticCurveTo(0,-51,11,-46);ctx.stroke();ctx.save();ctx.translate(-10,-48);ctx.rotate(-.4);ctx.beginPath();ctx.ellipse(0,-4,3,9,.3,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
    else{ctx.beginPath();ctx.moveTo(-12,-45);ctx.lineTo(-14,-56);ctx.lineTo(-6,-51);ctx.lineTo(0,-58);ctx.lineTo(6,-51);ctx.lineTo(14,-56);ctx.lineTo(12,-45);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#a0789c';ctx.beginPath();ctx.arc(0,-49,2,0,Math.PI*2);ctx.fill();}
  }
  function wardrobeFace(ctx,o){
    const item=o.outfit?.face;if(!item)return;ctx.save();ctx.fillStyle=item.color;ctx.strokeStyle=item.color;ctx.lineWidth=1.3;
    if(item.kind==='monocle'){ctx.beginPath();ctx.arc(5,-40,5,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(10,-40);ctx.quadraticCurveTo(14,-31,9,-28);ctx.stroke();ctx.globalAlpha=.3;ctx.beginPath();ctx.arc(5,-40,4,0,Math.PI*2);ctx.fill();}
    else if(item.kind==='respirator'){ctx.fillRect(-8,-37,16,7);for(const side of [-1,1]){ctx.beginPath();ctx.arc(side*8,-33,3,0,Math.PI*2);ctx.fill();}ctx.strokeStyle='#d6c8a9';ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-3+i*3,-36);ctx.lineTo(-3+i*3,-31);ctx.stroke();}}
    else if(item.kind==='veil'){ctx.globalAlpha=.65;ctx.beginPath();ctx.moveTo(-11,-39);ctx.lineTo(11,-39);ctx.lineTo(9,-28);ctx.quadraticCurveTo(0,-25,-10,-29);ctx.closePath();ctx.fill();ctx.globalAlpha=.9;ctx.beginPath();ctx.moveTo(-10,-39);ctx.lineTo(11,-39);ctx.stroke();}
    else{ctx.globalAlpha=.3;ctx.fillRect(-12,-44,24,10);ctx.globalAlpha=.85;ctx.strokeRect(-12,-44,24,10);ctx.strokeStyle='#e1f4ed';ctx.beginPath();ctx.moveTo(-7,-42);ctx.lineTo(-3,-36);ctx.stroke();}
    ctx.restore();
  }
  function drawLegs(ctx,o,female){
    const m=motionPose(o);
    for(const side of [-1,1]){
      const footX=side*6+m.stride*side,raised=Math.max(0,m.lift*side)*4*(o.walking?1:0)+m.tuck*(side<0?5:2);
      const footY=-2-raised,kneeX=side*7+m.stride*side*.4+m.tuck*3;
      ctx.strokeStyle=side<0?'#455965':female?'#8296a0':'#7e9995';ctx.lineWidth=female?4:5;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(side*5,-17);ctx.lineTo(kneeX,-9-raised*.4);ctx.lineTo(footX,footY);ctx.stroke();
      ctx.fillStyle=female?'#baa2ad':'#c0a77b';ctx.beginPath();ctx.arc(kneeX,-9-raised*.4,female?1.4:2,0,Math.PI*2);ctx.fill();
      ctx.save();ctx.translate(footX,footY);ctx.rotate(m.stride*side*.018);const shoe=o.outfit?.shoes;ctx.fillStyle=shoe?.color||(female?'#3b4b5e':'#2b3d44');ctx.fillRect(-4,shoe?-7:-3,9,shoe?9:5);ctx.fillStyle='#d4c3a1';ctx.fillRect(1,-3,4,1);
      if(shoe?.kind==='wing'){ctx.beginPath();ctx.moveTo(-4,-5);ctx.lineTo(-10,-9);ctx.lineTo(-8,-2);ctx.lineTo(-4,0);ctx.fill();}
      if(shoe?.kind==='greaves'){ctx.strokeStyle='#e2e8db';ctx.lineWidth=1;ctx.strokeRect(-3,-8,7,7);}
      if(shoe?.kind==='laces'){ctx.strokeStyle='#d4c3a1';ctx.lineWidth=.8;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-2,-6+i*2);ctx.lineTo(3,-4+i*2);ctx.stroke();}}
      if(shoe?.kind==='buckle')ctx.fillRect(-1,-6,4,2);ctx.restore();
    }
  }
  function drawProtagonist(ctx,x,feet,o){const t=o.time||0,m=motionPose(o),stride=m.stride,wind=Math.sin(t*.04)*1.2+Math.abs(o.velocity||0)*.8+m.tuck*3,cloak=o.cloakColor||'#51483d',idle=m.idle;ctx.save();actorTransform(ctx,x,feet,o);
    const cloth=ctx.createLinearGradient(-16,-30,7,-2);cloth.addColorStop(0,cloak);cloth.addColorStop(1,'#333d40');ctx.fillStyle=cloth;ctx.beginPath();ctx.moveTo(-9,-34);ctx.lineTo(-17-wind,-27);ctx.lineTo(-24-wind,-5);ctx.lineTo(-15-wind,-10);ctx.lineTo(-12-wind,-3);ctx.lineTo(-5,-9);ctx.lineTo(4,-4);ctx.lineTo(10,-30);ctx.closePath();ctx.fill();ctx.strokeStyle='#93816c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-12,-24);ctx.lineTo(-17-wind*.5,-12);ctx.moveTo(-8,-22);ctx.lineTo(-9,-12);ctx.stroke();
    drawLegs(ctx,o,false);
    const metal=ctx.createLinearGradient(-10,-34,11,-14);metal.addColorStop(0,'#586f75');metal.addColorStop(.5,'#9ab2ad');metal.addColorStop(1,'#4d696e');ctx.fillStyle=metal;ctx.fillRect(-10,-34,20,20);ctx.fillStyle='#304b53';ctx.fillRect(-6,-29,12,10);ctx.strokeStyle='#c0a777';ctx.lineWidth=1.2;ctx.strokeRect(-7,-30,14,12);ctx.fillStyle=o.hurt>13?'#f9deb1':'#9ee5ce';ctx.beginPath();ctx.arc(0,-24,3.6,0,Math.PI*2);ctx.fill();
    wardrobeBody(ctx,o,false);
    const working=!!o.healing,launch=o.usingTool>0;ctx.strokeStyle='#73928f';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(10,-31);ctx.lineTo(launch?18:working?12:13+stride*.4,launch?-27:working?-25:-22);ctx.lineTo(launch?25:working?2:12,launch?-24:working?-20:-16);ctx.moveTo(-10,-31);ctx.lineTo(working?-12:-13-stride*.4-idle*3,working?-24:-22-idle*17-m.hurt*4);ctx.lineTo(working?-2:-12+idle,working?-21:-16-idle*27-m.hurt*8);ctx.stroke();ctx.fillStyle='#bac7ba';ctx.fillRect(launch?22:working?-1:9,launch?-27:working?-23:-19,6,5);ctx.fillRect(working?-5:-15+idle,working?-24:-19-idle*27-m.hurt*8,6,5);
    ctx.fillStyle='#809f9a';ctx.beginPath();ctx.moveTo(-11,-47);ctx.lineTo(9,-47);ctx.lineTo(11,-37);ctx.lineTo(6,-33);ctx.lineTo(-8,-35);ctx.closePath();ctx.fill();ctx.fillStyle='#2b4149';ctx.fillRect(-7,-43,15,7);ctx.fillStyle=o.hurt>13?'#ffe0aa':'#a6ebd4';const blink=(t+17)%215>209;ctx.fillRect(1,-41,5,blink?1:2.5);ctx.fillStyle='#bed1c4';ctx.fillRect(-8,-45,3,5);
    if(!o.outfit?.head||o.outfit.head.kind==='goggles'){
    const straw=ctx.createLinearGradient(0,-58,0,-45);straw.addColorStop(0,'#c5a46d');straw.addColorStop(1,'#8d6b43');ctx.fillStyle=straw;ctx.beginPath();ctx.moveTo(0,-58);ctx.lineTo(-26,-44);ctx.quadraticCurveTo(-3,-40,25,-45);ctx.lineTo(0,-58);ctx.fill();ctx.strokeStyle='#e0c18a';ctx.lineWidth=1;for(const px of [-18,-9,4,14]){ctx.beginPath();ctx.moveTo(0,-56);ctx.lineTo(px,-45);ctx.stroke();}ctx.strokeStyle='#5e4a35';ctx.beginPath();ctx.moveTo(-25,-44);ctx.quadraticCurveTo(0,-40,25,-45);ctx.stroke();
    }wardrobeHead(ctx,o);wardrobeFace(ctx,o);
    if(!o.unarmed&&!o.attacking&&!o.healing&&!o.usingTool){ctx.strokeStyle='#91a8a9';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(12,-17);ctx.lineTo(27,-35);ctx.stroke();ctx.strokeStyle='#c0a16b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(14,-20,4,0,Math.PI*2);ctx.stroke();}
    if(idle){ctx.fillStyle='rgba(189,220,211,.24)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-15-i*2,-32-i*7-((t*.3)%8),2+i,0,Math.PI*2);ctx.fill();}}ctx.restore();}
  function drawFragments(ctx,id,spread,o={}){const female=id==='colleague',e=Math.max(0,Math.min(1,spread)),ease=e*e*(3-2*e),face=o.facing||1,color=female?'#dacbdf':'#93b1a6',trim=female?'#b5799b':'#d5b77f';
    if(e<.04){drawAvatar(ctx,id,15,42,{...o,playerX:15+face*20,distance:0});return;}ctx.save();if(o.reviving){ctx.globalAlpha=.12;drawAvatar(ctx,id,15,42,{...o,playerX:15+face*20,distance:0});ctx.globalAlpha=1;ctx.strokeStyle=female?'rgba(224,192,237,.5)':'rgba(153,231,208,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(15,42,26*(1-e*.3),7,0,0,Math.PI*2);ctx.stroke();}
    const parts=[{x:15,y:-7,dx:-43,dy:-45,k:0},{x:15,y:4,dx:34,dy:-27,k:1},{x:15,y:23,dx:-17,dy:19,k:2},{x:3,y:24,dx:-55,dy:11,k:3},{x:28,y:24,dx:55,dy:7,k:3},{x:8,y:38,dx:-35,dy:34,k:4},{x:23,y:38,dx:37,dy:30,k:4},{x:1,y:29,dx:-64,dy:25,k:5},{x:30,y:29,dx:66,dy:23,k:5}];
    parts.forEach((p,i)=>{const local=o.reviving?Math.max(0,Math.min(1,(e-(8-i)*.018)/.856)):e,pe=local*local*(3-2*local);const curve=o.reviving?Math.sin((1-e)*Math.PI)*12:0;ctx.save();ctx.translate(p.x+p.dx*pe*face+Math.sin(i+e*4)*curve,p.y+p.dy*pe+pe*pe*16);ctx.rotate((i%2?1:-1)*pe*(1.1+i*.17));ctx.globalAlpha=1-local*.25;ctx.fillStyle=p.k===0?o.outfit?.head?.color||(female?'#c7c6d1':'#b89259'):p.k===5?o.cloakColor||(female?'#795e8c':'#51483d'):p.k===2?o.outfit?.body?.color||color:color;
      if(p.k===0){if(!female&&o.outfit?.head&&o.outfit.head.kind!=='goggles'){ctx.save();ctx.translate(0,48);wardrobeHead(ctx,o);ctx.restore();}else{ctx.beginPath();if(female){ctx.moveTo(-9,-5);ctx.quadraticCurveTo(0,-12,11,-2);ctx.lineTo(15,15);ctx.lineTo(4,6);}else{ctx.moveTo(0,-10);ctx.lineTo(-23,4);ctx.lineTo(23,4);}ctx.fill();if(o.outfit?.head){ctx.save();ctx.translate(0,48);wardrobeHead(ctx,o);ctx.restore();}}}
      else if(p.k===1){if(female){ctx.fillStyle='#ddd8d5';ctx.beginPath();ctx.ellipse(0,-1,9,10,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#bfc5d2';ctx.beginPath();ctx.moveTo(-10,-3);ctx.lineTo(-7,-11);ctx.lineTo(6,-11);ctx.lineTo(10,-4);ctx.lineTo(3,-7);ctx.lineTo(-1,-3);ctx.lineTo(-4,-7);ctx.fill();}else ctx.fillRect(-9,-8,18,16);ctx.fillStyle='#425660';ctx.fillRect(-5,-1,12,3);if(e<.5||!o.reviving){ctx.fillStyle=female?'#9cd2d7':'#a7edd4';ctx.fillRect(1,-1,4,2);}if(o.outfit?.face){ctx.save();ctx.translate(0,40);wardrobeFace(ctx,o);ctx.restore();}}
      else if(p.k===2){ctx.fillRect(-9,-9,18,18);ctx.strokeStyle=trim;ctx.lineWidth=1;ctx.strokeRect(-6,-6,12,12);ctx.fillStyle=female?'#cfb4d9':'#a4e6cc';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();}
      else if(p.k===3){ctx.fillRect(-3,-7,6,14);ctx.fillStyle=trim;ctx.beginPath();ctx.arc(0,-2,2,0,Math.PI*2);ctx.fill();}
      else if(p.k===4){ctx.fillStyle=o.outfit?.shoes?.color||'#45535e';ctx.fillRect(-4,-5,8,11);}
      else{ctx.beginPath();ctx.moveTo(-5,-8);ctx.lineTo(-10,10);ctx.lineTo(0,5);ctx.lineTo(8,10);ctx.lineTo(5,-6);ctx.fill();}ctx.restore();});ctx.restore();}
  function drawHeroine(ctx,x,feet,o){const t=o.time||0,m=motionPose(o),stride=m.stride,blink=!!o.healing||(t+83)%224>218,wind=Math.sin(t*.05)*2+Math.abs(o.velocity||0)*.65+m.tuck*2,talk=!!o.talking;ctx.save();actorTransform(ctx,x,feet,o);
    ctx.fillStyle=o.cloakColor||'#675376';ctx.beginPath();ctx.moveTo(-10,-33);ctx.bezierCurveTo(-18,-25,-17-wind,-8,-24-wind,-3);ctx.lineTo(-8,-12);ctx.lineTo(-3,-5);ctx.lineTo(5,-14);ctx.lineTo(15,-5);ctx.lineTo(12,-31);ctx.fill();
    drawLegs(ctx,o,true);
    const cloth=ctx.createLinearGradient(-8,-32,10,-10);cloth.addColorStop(0,'#d8d2d4');cloth.addColorStop(.5,'#a2b4b6');cloth.addColorStop(1,'#798b9a');ctx.fillStyle=cloth;ctx.beginPath();ctx.moveTo(-8,-34);ctx.lineTo(-5,-17);ctx.lineTo(6,-17);ctx.lineTo(9,-34);ctx.closePath();ctx.fill();ctx.fillStyle='#b9a074';ctx.fillRect(-7,-21,14,3);
    wardrobeBody(ctx,o,true);
    ctx.fillStyle=o.cloakColor||'#8e506d';ctx.beginPath();ctx.moveTo(-11,-35);ctx.quadraticCurveTo(-4,-28,10,-34);ctx.lineTo(15+wind,-18);ctx.lineTo(6,-25);ctx.lineTo(0,-25);ctx.lineTo(-11,-29);ctx.fill();ctx.strokeStyle='#d3b795';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-9,-32);ctx.quadraticCurveTo(0,-26,10,-31);ctx.stroke();
    ctx.strokeStyle='#a3b6b8';ctx.lineWidth=3;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*10,-31);ctx.lineTo(side*13+stride*side*.35,-24-m.hurt*3);ctx.lineTo(o.healing?side*3:side*11+m.idle*(side>0?-5:5),o.healing?-24:-18-m.idle*9-m.hurt*7);ctx.stroke();ctx.fillStyle='#5c617a';ctx.fillRect(o.healing?side*3-2:(side>0?9:-14)+m.idle*(side>0?-5:5),o.healing?-27:-21-m.idle*9-m.hurt*7,5,5);}
    ctx.fillStyle='#c7c6d1';ctx.beginPath();ctx.moveTo(-11,-47);ctx.bezierCurveTo(-17,-41,-12,-24,-17-wind,-21);ctx.lineTo(-7,-28);ctx.lineTo(-5,-42);ctx.fill();ctx.beginPath();ctx.moveTo(9,-47);ctx.bezierCurveTo(16,-42,10,-28,18+wind,-24);ctx.lineTo(7,-28);ctx.lineTo(5,-43);ctx.fill();
    const mask=ctx.createLinearGradient(-10,-50,10,-34);mask.addColorStop(0,'#f4ebda');mask.addColorStop(.55,'#ddd7d1');mask.addColorStop(1,'#b7c4c6');ctx.fillStyle=mask;ctx.beginPath();ctx.ellipse(0,-43,10,10.5,.08,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#bcc5d2';ctx.beginPath();ctx.moveTo(-11,-43);ctx.bezierCurveTo(-14,-54,5,-58,11,-49);ctx.lineTo(9,-41);ctx.lineTo(3,-47);ctx.lineTo(1,-42);ctx.lineTo(-4,-48);ctx.lineTo(-8,-43);ctx.fill();ctx.strokeStyle='#e4e8ea';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-8,-50);ctx.quadraticCurveTo(1,-55,8,-48);ctx.stroke();
    ctx.strokeStyle='#566675';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-7,-43);ctx.lineTo(-2,-42);ctx.moveTo(2,-42);ctx.lineTo(7,-43);ctx.stroke();ctx.fillStyle='#7bb9be';ctx.fillRect(-6,-41,3,blink?1:2.5);ctx.fillRect(3,-41,3,blink?1:2.5);ctx.strokeStyle='#a99096';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-1,-36);ctx.lineTo(talk?3:2,-36+(talk?Math.sin(t*.15):0));ctx.stroke();ctx.fillStyle='#bca476';ctx.beginPath();ctx.arc(11,-38,1.7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#a75f7d';for(let i=0;i<4;i++){const a=i*Math.PI/2;ctx.beginPath();ctx.ellipse(-10+Math.cos(a)*2.5,-34+Math.sin(a)*2.5,2.5,1.7,a,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#d9bc87';ctx.beginPath();ctx.arc(-10,-34,1.5,0,Math.PI*2);ctx.fill();
    wardrobeHead(ctx,o);wardrobeFace(ctx,o);
    if(!o.unarmed&&!o.attacking&&!o.healing&&!o.usingTool){ctx.save();ctx.translate(-m.idle*5,-m.idle*9);ctx.rotate(-m.idle*.45);ctx.strokeStyle='#dce7e8';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(11,-20);ctx.lineTo(28,-46);ctx.stroke();ctx.strokeStyle='#bba17c';ctx.beginPath();ctx.arc(12,-21,4,-1.8,1);ctx.stroke();ctx.restore();}if(m.idle>.1){ctx.fillStyle='rgba(226,217,239,'+(m.idle*.65)+')';ctx.beginPath();ctx.arc(13,-39,1.8,0,Math.PI*2);ctx.fill();}ctx.restore();}
  function drawChild(ctx,x,feet,o){const t=o.time||0,bob=Math.sin(t*.045)*.65,face=(o.playerX??x)>=x?1:-1,blink=(t+31)%190>185,talk=!!o.talking;ctx.save();ctx.translate(x,feet+bob);ctx.scale(face,1);
    ctx.fillStyle='#677f79';ctx.beginPath();ctx.ellipse(-12,-20,6,10,-.2,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#e0b17c';ctx.lineWidth=1;ctx.stroke();ctx.strokeStyle='#81705e';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-5,-11);ctx.lineTo(-6,-3);ctx.moveTo(5,-11);ctx.lineTo(6,-3);ctx.stroke();ctx.fillStyle='#4c4a47';ctx.fillRect(-10,-4,8,4);ctx.fillRect(3,-4,8,4);
    ctx.fillStyle='#d38c55';ctx.beginPath();ctx.moveTo(-9,-28);ctx.quadraticCurveTo(-13,-19,-9,-10);ctx.lineTo(9,-10);ctx.quadraticCurveTo(12,-19,9,-28);ctx.closePath();ctx.fill();ctx.fillStyle='#edb978';ctx.fillRect(-2,-25,4,14);ctx.fillStyle='#688f98';ctx.beginPath();ctx.moveTo(-10,-28);ctx.lineTo(10,-28);ctx.lineTo(3,-23);ctx.lineTo(-2,-25);ctx.lineTo(-7,-18);ctx.lineTo(-10,-20);ctx.fill();ctx.strokeStyle='#bd8b63';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-9,-24);ctx.lineTo(-13,-15);ctx.moveTo(9,-24);ctx.lineTo(13,-17+(talk?Math.sin(t*.1)*2:0));ctx.stroke();
    ctx.fillStyle='#d6a889';ctx.beginPath();ctx.ellipse(0,-35,11,10,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#735443';ctx.beginPath();ctx.moveTo(-11,-35);ctx.lineTo(-12,-42);ctx.lineTo(-5,-46);ctx.lineTo(7,-44);ctx.lineTo(12,-38);ctx.lineTo(4,-41);ctx.lineTo(1,-36);ctx.lineTo(-3,-40);ctx.lineTo(-7,-35);ctx.fill();
    ctx.fillStyle='#536c81';ctx.beginPath();ctx.ellipse(-1,-44,13,6,-.1,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-14,-44,28,4);ctx.fillStyle='#c7a26a';for(const ex of [-5,4]){ctx.beginPath();ctx.arc(ex,-45,3.2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#99bbc2';ctx.beginPath();ctx.arc(ex,-45,2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c7a26a';}
    ctx.fillStyle='#f2e5d4';for(const ex of [-5,5]){ctx.beginPath();ctx.ellipse(ex,-34,2.8,blink?.8:3.5,0,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#514c4b';ctx.fillRect(-5,-35,2,blink?1:4);ctx.fillRect(5,-35,2,blink?1:4);ctx.fillStyle='#c58172';ctx.beginPath();ctx.ellipse(-8,-30,2.5,1.2,0,0,Math.PI*2);ctx.ellipse(8,-30,2.5,1.2,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#835b50';ctx.lineWidth=1;ctx.beginPath();ctx.arc(1,-30,talk?3.3:2.6,.2,2.8);ctx.stroke();ctx.restore();}
  function draw(ctx,id,x,feet,options={}){
    const p=profiles[id];if(!p||x<-90||x>1050)return;if(id==='protagonist'){drawProtagonist(ctx,x,feet,options);return;}if(id==='colleague'){drawHeroine(ctx,x,feet,options);return;}if(id==='child'){drawChild(ctx,x,feet,options);return;}
    const time=options.time||0,seed=[...id].reduce((n,c)=>n+c.charCodeAt(0),0),near=options.distance===undefined||options.distance<420;
    const h=p.h,w=p.w,look=(options.playerX??x)>=x?1:-1,talking=!!options.talking;
    const bob=Math.sin(time*.045+seed)*.8,cloth=Math.sin(time*.035+seed)*2.2,blink=(time+seed)%210>202;
    ctx.save();ctx.translate(x,feet+bob);ctx.lineJoin='round';ctx.lineCap='round';
    if(p.hat==='pipes'){for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#a0aba4':'#cfbf94';ctx.fillRect((i-2)*10-3,-h*.98-i%2*13,7,h*.65);}}
    if(['robe','dress','wings','coat'].includes(p.body)){ctx.fillStyle=p.cloth;ctx.beginPath();ctx.moveTo(-w*.36,-h*.67);ctx.lineTo(-w*.68-cloth,-8);ctx.lineTo(-w*.15,-15);ctx.lineTo(w*.62+cloth,-7);ctx.lineTo(w*.35,-h*.67);ctx.closePath();ctx.fill();}
    ctx.strokeStyle='#35474a';ctx.lineWidth=Math.max(4,w*.16);
    if(p.body==='wheels'){for(const side of [-1,1]){ctx.fillStyle='#33484a';ctx.beginPath();ctx.arc(side*w*.24,-7,9,0,Math.PI*2);ctx.fill();}}
    else if(p.body!=='float'){for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w*.17,-h*.31);ctx.lineTo(side*w*.2,-h*.14);ctx.lineTo(side*w*.24,-3);ctx.stroke();}}
    const gradient=ctx.createLinearGradient(-w/2,-h*.65,w/2,0);gradient.addColorStop(0,p.cloth);gradient.addColorStop(.45,p.color);gradient.addColorStop(1,p.cloth);ctx.fillStyle=gradient;
    if(['round','float','boiler'].includes(p.body)){ctx.beginPath();ctx.ellipse(0,-h*.43,w*.47,h*.23,0,0,Math.PI*2);ctx.fill();}
    else if(p.body==='dress'||p.body==='robe'){ctx.beginPath();ctx.moveTo(-w*.25,-h*.67);ctx.lineTo(-w*.47,-h*.2);ctx.lineTo(w*.47,-h*.2);ctx.lineTo(w*.25,-h*.67);ctx.closePath();ctx.fill();}
    else{ctx.fillRect(-w*.34,-h*.66,w*.68,h*.43);if(p.body==='armor'){ctx.fillRect(-w*.58,-h*.64,w*1.16,h*.14);}}
    if(near){
      ctx.strokeStyle=p.trim;ctx.lineWidth=1;
      if(p.body==='apron'){ctx.fillStyle=p.cloth;ctx.beginPath();ctx.moveTo(-w*.16,-h*.59);ctx.lineTo(-w*.27,-h*.24);ctx.lineTo(w*.27,-h*.24);ctx.lineTo(w*.16,-h*.59);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeRect(-w*.12,-h*.41,w*.24,h*.1);}
      if(['coat','vest','short'].includes(p.body)){ctx.fillStyle=p.cloth;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w*.25,-h*.66);ctx.lineTo(0,-h*.48);ctx.lineTo(side*w*.14,-h*.39);ctx.lineTo(side*w*.3,-h*.58);ctx.closePath();ctx.fill();}ctx.fillStyle=p.trim;for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(0,-h*.45+j*5,1.3,0,Math.PI*2);ctx.fill();}}
      if(p.body==='boiler'){for(const side of [-1,1])for(let j=0;j<3;j++){ctx.fillStyle=p.trim;ctx.beginPath();ctx.arc(side*w*.35,-h*.54+j*9,1.6,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#344c52';ctx.beginPath();ctx.arc(0,-h*.43,7,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(0,-h*.43);ctx.lineTo(4,-h*.47);ctx.stroke();}
      if(['dress','robe','wings'].includes(p.body)){for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w*.12,-h*.56);ctx.quadraticCurveTo(side*w*.15+cloth,-h*.3,side*w*.33,-h*.22);ctx.stroke();}ctx.fillStyle=p.cloth;ctx.beginPath();ctx.moveTo(-w*.23,-h*.65);ctx.lineTo(0,-h*.49);ctx.lineTo(w*.23,-h*.65);ctx.lineTo(0,-h*.58);ctx.fill();}
      if(p.body==='box'){ctx.fillStyle='#2c4d53';ctx.fillRect(-w*.22,-h*.53,w*.44,h*.18);ctx.fillStyle=p.trim;for(let j=0;j<4;j++)ctx.fillRect(-w*.16+j*w*.1,-h*.4-j%2*5,2,5+j%2*5);}
    }
    const gesture=talking?Math.sin(time*.12+seed)*.14:Math.sin(time*.03+seed)*.04;
    ctx.strokeStyle=p.color;ctx.lineWidth=Math.max(3,w*.11);for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*w*.32,-h*.59);ctx.lineTo(side*w*(.5+gesture),-h*.43);ctx.lineTo(side*w*(.45+gesture),-h*.29);ctx.stroke();}
    if(near){ctx.strokeStyle=p.trim;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-w*.2,-h*.58);ctx.lineTo(-w*.13,-h*.4);ctx.moveTo(w*.2,-h*.58);ctx.lineTo(w*.12,-h*.4);ctx.moveTo(0,-h*.55);ctx.lineTo(0,-h*.27);ctx.stroke();for(const side of [-1,1]){ctx.fillStyle=p.trim;ctx.beginPath();ctx.arc(side*w*(.5+gesture),-h*.43,2.2,0,Math.PI*2);ctx.fill();}ctx.fillStyle=p.cloth;ctx.fillRect(-w*.3,-h*.3,w*.6,4);ctx.fillStyle=p.trim;ctx.fillRect(-3,-h*.3,6,5);}
    const hy=-h*.84,r=Math.min(15,w*.32),faceLight=ctx.createLinearGradient(-r,hy-r,r,hy+r);faceLight.addColorStop(0,p.trim);faceLight.addColorStop(.45,p.color);faceLight.addColorStop(1,p.cloth);ctx.fillStyle=faceLight;
    if(['round','oval','disc','lens','goggle','clock'].includes(p.head)){ctx.beginPath();ctx.ellipse(0,hy,p.head==='oval'?r*.8:r,p.head==='disc'?r*.72:r,0,0,Math.PI*2);ctx.fill();}
    else if(['bird','beak','plague'].includes(p.head)){ctx.beginPath();ctx.moveTo(-r,hy-r);ctx.lineTo(r*.6,hy-r);ctx.lineTo(r*1.8*look,hy+1);ctx.lineTo(r*.4,hy+r);ctx.lineTo(-r,hy+r*.5);ctx.closePath();ctx.fill();}
    else if(['hex','helmet','cat','anvil'].includes(p.head)){ctx.beginPath();for(let i=0;i<6;i++){const a=-Math.PI/2+i*Math.PI/3;const px=Math.cos(a)*r,py=hy+Math.sin(a)*r; i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fill();if(p.head==='cat'){ctx.beginPath();ctx.moveTo(-r,hy-r*.2);ctx.lineTo(-r*1.2,hy-r*1.4);ctx.lineTo(-2,hy-r);ctx.moveTo(2,hy-r);ctx.lineTo(r*1.2,hy-r*1.4);ctx.lineTo(r,hy-r*.2);ctx.fill();}}
    else{ctx.fillRect(-r,hy-r,r*2,r*1.8);if(p.head==='spool'){ctx.fillRect(-r*1.3,hy-r,r*2.6,4);ctx.fillRect(-r*1.3,hy+r*.6,r*2.6,4);}if(p.head==='bell'){ctx.beginPath();ctx.moveTo(-r*.6,hy-r);ctx.lineTo(-r*1.2,hy+r);ctx.lineTo(r*1.2,hy+r);ctx.lineTo(r*.6,hy-r);ctx.fill();}}
    ctx.fillStyle='#293c43';if(p.head==='lens'){ctx.beginPath();ctx.arc(look*2,hy,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e5ba6e';ctx.beginPath();ctx.arc(look*2,hy,4,0,Math.PI*2);ctx.fill();}
    else{const ey=hy-1,eh=blink?1:3;ctx.fillRect(-r*.55+look,ey,4,eh);ctx.fillRect(r*.15+look,ey,4,eh);if(near&&!blink){ctx.fillStyle=p.trim;ctx.fillRect(-r*.55+look+1,ey,1,1);ctx.fillRect(r*.15+look+1,ey,1,1);ctx.strokeStyle=p.cloth;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-r*.6,ey-3);ctx.lineTo(-r*.2,ey-3.5);ctx.moveTo(r*.1,ey-3.5);ctx.lineTo(r*.5,ey-3);ctx.stroke();}if(near){ctx.strokeStyle='#354b50';ctx.lineWidth=1.3;ctx.beginPath();if(talking)ctx.ellipse(look,hy+6,3,2+Math.sin(time*.2),0,0,Math.PI*2);else{ctx.moveTo(-2,hy+5);ctx.lineTo(3,hy+6);}ctx.stroke();}}
    ctx.fillStyle=p.cloth;ctx.strokeStyle=p.trim;ctx.lineWidth=2;
    if(['cap','stationcap','postcap'].includes(p.hat)){ctx.fillRect(-r-3,hy-r-4,r*2+6,6);ctx.fillRect(-r*.8,hy-r-10,r*1.6,7);}
    else if(p.hat==='tophat'){ctx.fillRect(-r-6,hy-r-3,r*2+12,5);ctx.fillRect(-r,hy-r-20,r*2,19);}
    else if(p.hat==='phones'){ctx.beginPath();ctx.arc(0,hy,r+4,Math.PI,0);ctx.stroke();ctx.fillRect(-r-5,hy-4,6,11);ctx.fillRect(r-1,hy-4,6,11);}
    else if(p.hat==='hood'){ctx.beginPath();ctx.arc(0,hy,r+5,Math.PI,Math.PI*2);ctx.stroke();}
    else if(p.hat==='blindfold'||p.hat==='visor'){ctx.fillRect(-r-2,hy-4,r*2+4,5);}
    else if(p.hat==='bun'){ctx.beginPath();ctx.arc(-r*.8,hy-r*.8,7,0,Math.PI*2);ctx.fill();}
    else if(p.hat==='beard'){ctx.beginPath();ctx.moveTo(-r*.8,hy+5);ctx.lineTo(0,hy+17);ctx.lineTo(r*.8,hy+5);ctx.fill();}
    else if(p.hat==='flame'||p.hat==='crest'||p.hat==='feather'){ctx.beginPath();ctx.moveTo(-5,hy-r);ctx.lineTo(4+cloth,hy-r-24);ctx.lineTo(9,hy-r);ctx.fill();}
    else if(p.hat==='antenna'||p.hat==='needle'){ctx.beginPath();ctx.moveTo(0,hy-r);ctx.lineTo(4,hy-r-18);ctx.stroke();ctx.beginPath();ctx.arc(4,hy-r-18,3,0,Math.PI*2);ctx.stroke();}
    else if(p.hat==='spiral'){ctx.beginPath();ctx.arc(0,hy-r-5,8,0,Math.PI*1.7);ctx.stroke();}
    else if(p.hat==='bow'||p.hat==='ribbon'||p.hat==='rose'){ctx.fillStyle=p.cloth;ctx.beginPath();ctx.moveTo(0,hy-r);ctx.lineTo(-13,hy-r-7);ctx.lineTo(-9,hy-r+4);ctx.lineTo(12,hy-r-7);ctx.lineTo(10,hy-r+4);ctx.fill();}
    if(near&&p.hat==='goggles'){ctx.strokeStyle=p.trim;ctx.lineWidth=2;for(const side of [-1,1]){ctx.beginPath();ctx.arc(side*6,hy-1,5,0,Math.PI*2);ctx.stroke();}}
    if(p.hat==='fan'){ctx.fillStyle=p.cloth;for(let i=0;i<5;i++){ctx.save();ctx.translate(0,hy-r);ctx.rotate((i-2)*.45);ctx.beginPath();ctx.ellipse(0,-9,3.5,10,0,0,Math.PI*2);ctx.fill();ctx.restore();}ctx.fillStyle=p.trim;ctx.beginPath();ctx.arc(0,hy-r,3,0,Math.PI*2);ctx.fill();}
    const px=w*.52,py=-h*.39;ctx.strokeStyle=p.trim;ctx.fillStyle=p.cloth;ctx.lineWidth=3;
    if(['fork','staff','cane','hammer','sword','rapier','bow','baton','wrench'].includes(p.prop)){ctx.beginPath();ctx.moveTo(px,py+18);ctx.lineTo(px+6,py-25);ctx.stroke();if(p.prop==='fork'){ctx.beginPath();ctx.moveTo(px-2,py-23);ctx.lineTo(px-2,py-37);ctx.moveTo(px+12,py-23);ctx.lineTo(px+12,py-37);ctx.stroke();}if(p.prop==='hammer')ctx.fillRect(px-8,py-31,28,16);if(p.prop==='staff'){ctx.beginPath();ctx.arc(px+6,py-31,8,0,Math.PI*2);ctx.stroke();}}
    else if(p.prop==='record'||p.prop==='spool'){ctx.beginPath();ctx.arc(px,py,11,0,Math.PI*2);ctx.fill();ctx.stroke();}
    else if(p.prop==='drill'){ctx.beginPath();ctx.moveTo(px-6,py-8);ctx.lineTo(px+21,py+2);ctx.lineTo(px-6,py+12);ctx.closePath();ctx.fill();ctx.stroke();}
    else if(p.prop==='basket'||p.prop==='satchel'){ctx.fillStyle=p.cloth;ctx.beginPath();ctx.moveTo(px-11,py-4);ctx.lineTo(px-8,py+12);ctx.lineTo(px+11,py+12);ctx.lineTo(px+14,py-4);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(px+1,py-4,9,Math.PI,0);ctx.stroke();}
    else if(p.prop==='doll'){ctx.fillStyle=p.trim;ctx.beginPath();ctx.arc(px+3,py-8,7,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(px+3,py+5,7,10,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=p.cloth;ctx.fillRect(px-1,py-9,2,2);ctx.fillRect(px+5,py-9,2,2);}
    else if(p.prop==='letters'){ctx.fillStyle='#dfd8be';ctx.fillRect(px-7,py-7,20,14);ctx.strokeStyle=p.cloth;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px-7,py-7);ctx.lineTo(px+3,py+1);ctx.lineTo(px+13,py-7);ctx.stroke();ctx.fillStyle='#b7776d';ctx.beginPath();ctx.arc(px+3,py+1,2,0,Math.PI*2);ctx.fill();}
    else if(p.prop==='feather'){ctx.save();ctx.translate(px,py);ctx.rotate(-.4);ctx.fillStyle=p.trim;ctx.beginPath();ctx.ellipse(0,-4,5,19,.3,0,Math.PI*2);ctx.fill();ctx.strokeStyle=p.cloth;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-4,15);ctx.lineTo(5,-23);ctx.stroke();ctx.restore();}
    else if(p.prop==='pocket'){ctx.fillStyle=p.cloth;ctx.fillRect(-w*.2,-h*.49,9,9);ctx.strokeStyle=p.trim;ctx.lineWidth=1;ctx.beginPath();ctx.arc(-w*.15,-h*.45,6,0,Math.PI);ctx.stroke();}
    else if(p.prop==='goods'){ctx.fillStyle=p.cloth;ctx.fillRect(px-10,py-8,21,24);ctx.fillStyle=p.trim;for(let i=0;i<3;i++)ctx.fillRect(px-7+i*6,py-13-i%2*3,4,10);}
    else{ctx.fillRect(px-7,py-7,22,20);if(near){ctx.strokeStyle=p.trim;ctx.lineWidth=1;if(p.prop==='map'){ctx.beginPath();ctx.moveTo(px-3,py+7);ctx.lineTo(px+3,py-4);ctx.lineTo(px+6,py+4);ctx.lineTo(px+11,py-3);ctx.stroke();}else for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(px-3,py-2+i*4);ctx.lineTo(px+8,py-2+i*4);ctx.stroke();}}}
    if(near){ctx.fillStyle='rgba(255,244,209,.35)';ctx.fillRect(-r*.6,hy-r*.6,3,6);ctx.fillStyle=p.trim;ctx.fillRect(-2,-h*.55,4,4);}
    ctx.restore();
  }
  globalThis.ClockworkNPC={profiles,draw,drawAvatar,drawFragments,motionPose,avatarHeight:58};
})();
