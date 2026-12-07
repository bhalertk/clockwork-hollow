// Original procedural scores. MIDI notes keep compositions separate from synthesis.
(() => {
  const score = (name, stepFrames, voice, root, melody, extra = {}) => ({name, stepFrames, voice, root, melody, bass:[0,5,3,7], ...extra});
  const scores = {
    branch10:score('封爐餘壓',15,'pluck',37,[61,0,64,68,61,0,59,64,56,0,61,63,64,59,56,0],{drums:'heavy',pad:'organ'}),
    branch11:score('霧鐘潮痕',27,'bell',46,[82,0,77,80,0,75,73,0,78,0,75,70,0,73,77,0],{pad:'flute',meter:3}),
    branch12:score('歸零之後',23,'piano',42,[66,69,0,73,71,0,66,64,62,0,66,69,0,64,61,0],{pad:'strings'}),
    coalBoss:score('焚印與疾走',9,'brass',35,[59,62,59,66,63,59,57,62,55,59,63,66,62,57,59,0],{drums:'heavy'}),
    tideBoss:score('倒映的追憶',12,'bell',44,[80,75,78,73,76,71,74,69,72,67,70,65,68,63,66,0],{pad:'flute',meter:3}),
    zeroBoss:score('斷序重奏',8,'organ',34,[58,65,61,68,0,63,70,66,56,63,59,66,0,61,68,64],{drums:'heavy',meter:7}),

    ruins:score('鏽城餘燼',28,'pluck',45,[57,0,64,60,0,57,55,0,52,0,60,59,0,55,52,0],{pad:'strings'}),
    town:score('鐘樓鎮的早晨',18,'piano',48,[72,76,79,0,76,74,72,67,69,72,74,0,71,67,64,0],{meter:3,arp:true}),
    forest:score('發條果園',13,'flute',50,[74,77,81,79,77,74,72,0,69,72,76,77,74,72,69,0],{arp:true,drums:'light'}),
    meadow:score('獵徑上的風',21,'strings',43,[67,69,70,0,74,72,70,67,65,0,62,65,69,67,0,0],{pad:'flute'}),
    foundry:score('地下熔爐',12,'pluck',36,[48,0,55,48,51,0,58,55,46,0,53,46,48,51,55,0],{drums:'heavy',pad:'organ'}),
    flame:score('熔冠行軍',11,'brass',38,[62,62,65,0,69,67,65,62,60,0,65,64,62,57,60,0],{drums:'heavy'}),
    raven:score('群鴉低語',25,'flute',47,[71,0,74,78,0,76,74,0,69,0,73,76,74,71,0,0],{pad:'strings'}),
    citadel:score('沉鐘巨城',24,'piano',40,[64,67,71,0,69,67,64,0,62,65,69,0,67,64,59,0],{pad:'strings'}),
    skyrail:score('雲上軌道',16,'bell',45,[81,76,0,79,83,81,76,0,74,78,81,0,79,76,72,0],{arp:true}),
    ice:score('霜冠星光',32,'bell',54,[90,0,85,0,88,0,81,0,86,0,83,0,78,0,85,0],{pad:'flute',bass:[0,7,4,9]}),
    deep:score('沉星深井',30,'strings',39,[63,0,66,0,70,68,66,0,61,0,65,0,63,58,0,0],{pad:'bell'}),
    mechanical:score('白銅聖機',20,'organ',41,[65,72,69,77,0,74,72,69,67,74,70,79,0,77,74,70],{meter:7,pad:'bell',drums:'light'}),
    chapel:score('靜機禮堂',38,'organ',48,[72,0,0,76,0,74,0,0,69,0,0,72,0,67,0,0],{pad:'strings'}),
    royal:score('王庭密令',26,'bell',44,[68,71,75,0,80,78,75,0,66,70,73,0,78,75,70,0],{pad:'organ'}),
    bridge:score('高橋裂隙',30,'strings',42,[66,0,65,0,62,0,61,0,58,0,57,0,54,0,0,0],{pad:'bell'}),
    collapse:score('墜落',12,'piano',36,[84,81,77,74,70,66,62,58,54,50,46,42,0,0,0,0]),
    tailor:score('織霧舞步',17,'pluck',53,[77,81,84,81,79,77,74,0,76,79,83,79,77,76,72,0],{meter:3,arp:true}),
    market:score('黃銅市集',12,'piano',46,[70,74,77,74,72,70,65,0,67,70,72,74,77,72,70,0],{swing:2,drums:'light'}),
    journey:score('下一段旅程',22,'flute',48,[72,74,79,0,76,74,72,0,69,71,76,0,74,72,67,0],{pad:'strings'}),
    arcade:score('星屑碰碰曲',9,'chip',48,[84,79,76,79,86,81,77,81,88,84,79,84,91,88,84,0],{arp:true,drums:'light'}),
    letters:score('寄往鐘樓鎮',29,'piano',50,[74,0,78,81,0,78,76,0,71,0,74,78,0,76,74,0],{pad:'flute'}),
    training:score('劍鋒節拍',14,'pluck',40,[64,0,67,64,71,0,69,67,62,0,66,62,69,67,66,0],{drums:'heavy'}),
    record0:score('王城晨光',18,'piano',48,[72,76,79,0,81,79,76,74,72,67,69,72,76,74,72,0,74,77,81,0,79,77,74,72],{meter:3,arp:true}),
    record1:score('霧巷散步',27,'flute',45,[69,0,72,76,0,74,72,0,67,0,71,74,0,72,69,0],{pad:'piano'}),
    record2:score('夜鐘小調',15,'piano',46,[70,73,77,80,0,77,75,73,68,72,75,79,0,75,73,70],{swing:3,bass:[0,3,5,6,7,10,9,7],drums:'light'}),
    record3:score('雨打黃銅',25,'pluck',41,[65,0,72,69,0,67,65,0,63,0,70,67,0,65,60,0],{pad:'piano',drums:'brush'}),
    record4:score('星屑遊樂曲',8,'chip',55,[79,83,86,91,86,83,79,0,81,84,88,93,88,84,81,0],{arp:true,drums:'heavy'}),
    record5:score('白銅之歌',31,'organ',43,[67,0,74,71,0,79,78,74,69,0,76,72,0,81,79,76],{pad:'bell',bass:[0,7,5,3]}),
    judge:score('聖機裁決',9,'brass',38,[62,69,65,74,62,0,72,69,60,67,64,72,60,0,69,65],{drums:'heavy',pad:'organ'}),
    mirror:score('碎鏡圓舞',11,'bell',45,[81,84,88,84,83,79,76,0,80,83,87,83,81,78,75,0,77,81,84,81,79,76,72,0],{meter:3,arp:true,pad:'strings'})
  };
  scores.judge2={...scores.judge,name:'聖機裁決・終審',stepFrames:7};
  scores.mirror2={...scores.mirror,name:'碎鏡圓舞・狂舞',stepFrames:8};
  scores.resonance=score('回響樂庭',24,'pluck',48,[72,76,79,0,74,77,81,0,71,74,79,0,67,0,72,0],{pad:'bell'});
  scores.resonanceGarden=score('鐘鈴花開',18,'bell',50,[86,81,78,0,83,79,74,0,81,78,74,0,76,0,74,0],{arp:true,pad:'flute'});
  scores.resonanceDuet=score('留白的合奏',27,'piano',48,[72,0,76,79,0,77,74,0,69,0,72,76,0,74,72,0],{pad:'flute'});
  scores.resonanceFinal=score('回聲終章',22,'bell',48,[72,76,79,84,83,79,76,0,74,77,81,86,84,81,79,0],{pad:'organ',arp:true});
  scores.conductor=score('終拍指揮',12,'bell',45,[69,72,76,79,67,71,74,77,65,69,72,76,0,0,0,0],{drums:'light'});
  scores.conductor2={...scores.conductor,name:'終拍・急奏',stepFrames:10};
  scores.pressure=score('壓鳴泵心',14,'brass',38,[50,0,57,53,50,0,60,57,48,0,55,52,48,0,57,0],{drums:'heavy'});
  scores.pressure2={...scores.pressure,stepFrames:11};
  scores.dancer=score('斷鏈舞步',15,'pluck',47,[71,74,78,74,73,69,66,0,70,73,77,73,71,68,65,0],{meter:3,pad:'strings'});
  scores.dancer2={...scores.dancer,stepFrames:12};
  const frequency = note => 440 * 2 ** ((note - 69) / 12);
  scores.prisonSneak=score('鐵閘下的低語',24,'pluck',38,[50,0,57,0,53,0,48,0,50,0,55,53,0,46,0,0],{pad:'strings'});
  scores.prison=score('解開的鎖輪',19,'brass',43,[55,58,62,0,60,55,53,0,58,62,65,0,60,57,55,0],{drums:'light'});
  scores.warden=score('鐵律封鎖',13,'organ',36,[48,55,51,0,50,57,53,48,46,53,50,0,48,55,51,0],{drums:'heavy',pad:'brass'});
  scores.warden2={...scores.warden,name:'暴動警鈴',stepFrames:10};
  scores.prisonDawn=score('牢窗之外',25,'flute',48,[72,76,79,0,77,74,72,0,69,74,77,0,76,72,67,0],{pad:'bell'});
  const colors = {
    bell:{type:'sine',partials:[[1,1],[2.76,.18],[5.4,.06]],attack:.003,release:1.1},
    piano:{type:'triangle',partials:[[1,1],[2,.2]],attack:.004,release:.45},
    pluck:{type:'triangle',partials:[[1,1],[3,.12]],attack:.003,release:.22},
    flute:{type:'sine',partials:[[1,1],[2,.08]],attack:.045,release:.24},
    strings:{type:'sawtooth',partials:[[.998,.45],[1.002,.45]],attack:.1,release:.35},
    organ:{type:'sine',partials:[[1,.65],[2,.22],[3,.1]],attack:.025,release:.25},
    brass:{type:'triangle',partials:[[1,.8],[2,.15]],attack:.02,release:.16},
    chip:{type:'square',partials:[[1,.55]],attack:.002,release:.08}
  };
  // One shared output path prevents music and simultaneous effects from bypassing the limiter.
  const mixers=new WeakMap();
  function createMixer(ctx){
    if(mixers.has(ctx))return mixers.get(ctx);
    const input=ctx.createGain(),master=ctx.createGain();let tail=input;
    if(ctx.createBiquadFilter){const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(8000,ctx.currentTime);filter.Q.setValueAtTime(.55,ctx.currentTime);tail.connect(filter);tail=filter;}
    if(ctx.createDynamicsCompressor){const limiter=ctx.createDynamicsCompressor();limiter.threshold.setValueAtTime(-18,ctx.currentTime);limiter.knee.setValueAtTime(12,ctx.currentTime);limiter.ratio.setValueAtTime(12,ctx.currentTime);limiter.attack.setValueAtTime(.003,ctx.currentTime);limiter.release.setValueAtTime(.18,ctx.currentTime);tail.connect(limiter);tail=limiter;}
    if(ctx.createWaveShaper){const ceiling=ctx.createWaveShaper(),curve=new Float32Array(2048);for(let i=0;i<curve.length;i++){const x=i/(curve.length-1)*2-1;curve[i]=.5*Math.tanh(x*2);}ceiling.curve=curve;ceiling.oversample='2x';tail.connect(ceiling);tail=ceiling;}
    tail.connect(master);master.gain.setValueAtTime(.7,ctx.currentTime);master.connect(ctx.destination);
    let from=.7,to=.7,at=ctx.currentTime;
    const mixer={input,setMuted(muted){const now=ctx.currentTime,current=from+(to-from)*Math.max(0,Math.min(1,(now-at)/.035));if(master.gain.cancelAndHoldAtTime)master.gain.cancelAndHoldAtTime(now);else{master.gain.cancelScheduledValues?.(now);master.gain.setValueAtTime(current,now);}from=current;to=muted?0:.7;at=now;if(master.gain.linearRampToValueAtTime)master.gain.linearRampToValueAtTime(to,now+.035);else master.gain.setValueAtTime(to,now+.035);}};
    mixers.set(ctx,mixer);return mixer;
  }
  function fadeVoice(v,now){
    if(v.fading)return;v.fading=true;
    const param=v.gain.gain;
    if(now<v.start){param.cancelScheduledValues?.(now);param.setValueAtTime(0,now);}
    else if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
    else{const value=now<v.attackEnd?.0001*(v.peak/.0001)**Math.max(0,(now-v.start)/(v.attackEnd-v.start)):v.peak*(.0001/v.peak)**Math.max(0,Math.min(1,(now-v.attackEnd)/(v.end-v.attackEnd)));param.cancelScheduledValues?.(now);param.setValueAtTime(Math.max(.0001,value),now);}
    if(param.linearRampToValueAtTime)param.linearRampToValueAtTime(0,now+.025);else param.exponentialRampToValueAtTime(.0001,now+.025);
    v.source.stop(Math.min(v.end,now+.03));
  }
  function createPlayer(getContext) {
    const voices = new Set();
    let currentKey=null, step=0, frames=0, rootGain=null, boundContext=null;
    function bus(ctx) {
      if(boundContext!==ctx){rootGain=ctx.createGain();rootGain.gain.setValueAtTime(.65,ctx.currentTime);rootGain.connect(createMixer(ctx).input);boundContext=ctx;}
      return rootGain;
    }
    function stop() {
      const ctx=getContext(),now=ctx?.currentTime||0;
      for(const v of voices){try{fadeVoice(v,now);}catch(_){}}
      currentKey=null;step=0;frames=0;
    }
    function note(midi, voice='piano', duration=.3, volume=.022, offset=0) {
      if(!midi||voices.size>=96)return;
      const ctx=getContext();if(!ctx||ctx.state!=='running')return;
      const color=colors[voice],start=ctx.currentTime+offset;
      for(const [partial,level] of color.partials){
        if(voices.size>=96)break;
        const source=ctx.createOscillator(),gain=ctx.createGain(),end=start+duration+color.release;
        source.type=color.type;source.frequency.setValueAtTime(frequency(midi)*partial,start);
        gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume*level,start+color.attack);
        gain.gain.exponentialRampToValueAtTime(.0001,end);
        source.connect(gain);gain.connect(bus(ctx));
        const entry={source,gain,end,start,attackEnd:start+color.attack,peak:volume*level,fading:false};voices.add(entry);
        source.onended=()=>{voices.delete(entry);source.disconnect?.();gain.disconnect?.();};
        source.start(start);source.stop(end);
      }
    }
    function drum(heavy=false,offset=0){
      const ctx=getContext();if(!ctx||ctx.state!=='running'||voices.size>=96)return;
      const source=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+offset,end=start+.13;
      source.type='sine';source.frequency.setValueAtTime(heavy?115:180,start);source.frequency.exponentialRampToValueAtTime(45,end);
      gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(heavy?.022:.01,start+.006);gain.gain.exponentialRampToValueAtTime(.0001,end);
      source.connect(gain);gain.connect(bus(ctx));const entry={source,gain,end,start,attackEnd:start+.006,peak:heavy?.022:.01,fading:false};voices.add(entry);
      source.onended=()=>{voices.delete(entry);source.disconnect?.();gain.disconnect?.();};source.start(start);source.stop(end);
    }
    function playStep(key,index,offset=0){
      const s=scores[key];if(!s)return;
      const seconds=s.stepFrames/60,bar=s.meter||4,phrase=Math.floor(index/8),bass=s.root+s.bass[phrase%s.bass.length];
      note(s.melody[index%s.melody.length],s.voice,seconds*.65,.022,offset);
      if(index%bar===0)note(bass,'pluck',seconds*bar*.7,.019,offset);
      if(s.pad&&index%8===0){note(bass+12,s.pad,seconds*6,.008,offset);note(bass+19,s.pad,seconds*6,.006,offset);}
      if(s.arp&&index%2===0)note(bass+[12,19,24,16][Math.floor(index/2)%4],'pluck',seconds*.6,.009,offset);
      if(s.drums&&index%2===0)drum(s.drums==='heavy',offset);
    }
    function update(key, enabled=true){
      const ctx=getContext();
      if(!enabled||!key||!scores[key]||!ctx||ctx.state!=='running'){if(currentKey!==null||!enabled&&voices.size)stop();return;}
      if(currentKey!==key){stop();currentKey=key;}
      if(frames--<=0){playStep(key,step);const s=scores[key];frames=s.stepFrames+(s.swing?(step%2?-s.swing:s.swing):0)-1;step++;}
    }
    return {update,stop,playStep,get state(){return {key:currentKey,step,frames,voices:voices.size};}};
  }
  globalThis.ClockworkMusic={scores,createPlayer,createMixer};
})();
