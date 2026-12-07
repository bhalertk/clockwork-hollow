// The post-prison expedition: a rediscovered tutorial passage and three complete chapters.
const branchFloor=()=>({x:0,y:485,w:960,h:55});
const branchZones={
 185:{name:'雙印岔路口',area:0,kind:'junction',platforms:[branchFloor(),{x:385,y:395,w:190,h:18}],enemies:[]},
 186:{name:'封爐前庭',area:10,kind:'entry',next:188,platforms:[branchFloor(),{x:170,y:400,w:145,h:18},{x:650,y:350,w:170,h:18}],enemies:[]},
 188:{name:'運煤斷廊',area:10,kind:'coal',prev:186,next:189,platforms:[{x:0,y:485,w:300,h:55},{x:400,y:485,w:160,h:55},{x:680,y:485,w:280,h:55},{x:275,y:405,w:140,h:18},{x:540,y:350,w:140,h:18}],enemies:[{x:190,type:'coal'},{x:450,type:'coal'},{x:760,type:'stoker'}]},
 189:{name:'排壓機房',area:10,kind:'valves',prev:188,next:190,platforms:[branchFloor(),{x:160,y:395,w:135,h:18},{x:425,y:325,w:120,h:18},{x:675,y:395,w:135,h:18}],enemies:[{x:340,type:'stoker'},{x:610,type:'coal'}]},
 190:{name:'焚印刑庭',area:10,kind:'boss',prev:189,next:191,platforms:[branchFloor(),{x:155,y:385,w:145,h:18},{x:660,y:385,w:145,h:18}],enemies:[]},
 191:{name:'熄火檔案庫',area:10,kind:'archive',prev:190,platforms:[branchFloor(),{x:190,y:395,w:160,h:18},{x:635,y:340,w:165,h:18}],enemies:[]},
 187:{name:'霧鐘渡口',area:11,kind:'entry',next:192,platforms:[branchFloor(),{x:160,y:405,w:140,h:18},{x:410,y:335,w:140,h:18},{x:680,y:400,w:140,h:18}],enemies:[]},
 192:{name:'倒映棧道',area:11,kind:'water',prev:187,next:193,platforms:[{x:0,y:485,w:245,h:55},{x:715,y:485,w:245,h:55},{x:220,y:410,w:125,h:18},{x:405,y:345,w:140,h:18},{x:620,y:410,w:125,h:18}],enemies:[{x:140,type:'wader'},{x:465,type:'kite'},{x:790,type:'wader'}]},
 193:{name:'虹膜水閘',area:11,kind:'iris',prev:192,next:194,platforms:[branchFloor(),{x:165,y:400,w:135,h:18},{x:420,y:330,w:140,h:18},{x:675,y:400,w:135,h:18}],enemies:[{x:350,type:'wader'},{x:660,type:'kite'}]},
 194:{name:'潮刻觀星臺',area:11,kind:'boss',prev:193,next:195,platforms:[branchFloor(),{x:155,y:385,w:145,h:18},{x:660,y:385,w:145,h:18}],enemies:[]},
 195:{name:'聽潮庫',area:11,kind:'archive',prev:194,platforms:[branchFloor(),{x:170,y:400,w:150,h:18},{x:650,y:335,w:150,h:18}],enemies:[]},
 196:{name:'雙印門廊',area:12,kind:'entry',next:197,platforms:[branchFloor(),{x:160,y:405,w:140,h:18},{x:650,y:350,w:170,h:18}],enemies:[]},
 197:{name:'崩塌中庭',area:12,kind:'ruins',prev:196,next:198,platforms:[{x:0,y:485,w:280,h:55},{x:375,y:485,w:190,h:55},{x:700,y:485,w:260,h:55},{x:230,y:395,w:130,h:18},{x:430,y:325,w:140,h:18},{x:625,y:395,w:130,h:18}],enemies:[{x:170,type:'shard'},{x:450,type:'shard'},{x:790,type:'scribe'}]},
 198:{name:'記憶配線室',area:12,kind:'wires',prev:197,next:199,platforms:[branchFloor(),{x:165,y:395,w:140,h:18},{x:420,y:325,w:140,h:18},{x:675,y:395,w:140,h:18}],enemies:[{x:330,type:'scribe'},{x:620,type:'shard'}]},
 199:{name:'坍塌核心',area:12,kind:'boss',prev:198,next:200,platforms:[branchFloor(),{x:155,y:385,w:145,h:18},{x:660,y:385,w:145,h:18}],enemies:[]},
 200:{name:'舊樓記憶室',area:12,kind:'ending',prev:199,platforms:[branchFloor(),{x:200,y:395,w:150,h:18},{x:630,y:335,w:150,h:18}],enemies:[]}
};
const branchPaths={10:[186,188,189,190,191],11:[187,192,193,194,195],12:[196,197,198,199,200]};
const branchBossSpecs={190:{name:'煤印監守',hp:52,w:76,h:84,color:'#e0a270',reward:120},194:{name:'逆潮觀測者',hp:56,w:54,h:78,color:'#9ed6e1',reward:160},199:{name:'斷序主機',hp:72,w:88,h:98,color:'#c7b0df',reward:240}};
const branchEnemySpecs={coal:{name:'煤甲爬衛',hp:6,color:'#b48a65'},stoker:{name:'爐膛投炭手',hp:5,color:'#e5a466'},wader:{name:'水鏡涉行者',hp:7,color:'#8ec3c6'},kite:{name:'霧紗巡鳶',hp:5,color:'#b1d8de',fly:true},shard:{name:'裂晶守偶',hp:8,color:'#b5a6d4'},scribe:{name:'抹字記錄機',hp:6,color:'#bda1b9'}};
const freshBranches=()=>({wall:false,guide:false,entered:[false,false,false],bosses:[false,false,false],valves:[false,false,false],iris:[0,0,0],wires:0,archives:[false,false],complete:false,story:0});
let branches=freshBranches(),branchTick=0,branchFoes=[],branchHazards=[],branchTrail=[],branchBoss={health:0},branchGuideSource=184;
const branchCheckpoints=[{id:'frontierGate',name:'獄外營火',room:184,station:{x:475,y:439,w:36,h:46,activated:false}},...[10,11,12].map((area,i)=>({id:'branch'+area,name:['封爐前庭','霧鐘渡口','雙印門廊'][i],room:[186,187,196][i],station:{x:360,y:439,w:32,h:46,activated:false}}))];
const tutorialSecretWall={x:806,y:185,w:22,h:80};
function installBranchRooms(){Object.entries(branchZones).forEach(([id,z])=>roomPlatforms[id]=z.platforms);roomPlatforms[0].push({x:847,y:265,w:53,h:18,secretLedge:true});}
function isBranchArea(){return !!branchZones[room];}
function isBranchBossRoom(){return !!branchBossSpecs[room];}
function branchAreaIndex(){return branchZones[room]?.area-10;}
function branchBossActive(){return isBranchBossRoom()&&branchBoss.health>0&&(!branches.bosses[branchAreaIndex()]||bossRematchRoom===room);}
function resetBranches(){branches=freshBranches();branchCheckpoints.forEach(c=>c.station.activated=false);resetBranchRoom();}
function loadBranches(saved){
 const b=saved.branches||{};branches=freshBranches();branches.wall=b.wall===true;branches.guide=b.guide===true;
 branches.entered=[0,1,2].map(i=>prison.escaped&&b.entered?.[i]===true);branches.bosses=[0,1,2].map(i=>branches.entered[i]&&b.bosses?.[i]===true);
 branches.valves=[0,1,2].map(i=>b.valves?.[i]===true);branches.iris=[0,1,2].map(i=>[0,1,2].includes(b.iris?.[i])?b.iris[i]:0);branches.wires=Number.isInteger(b.wires)?Math.max(0,Math.min(3,b.wires)):0;
 branches.archives=[0,1].map(i=>branches.bosses[i]&&b.archives?.[i]===true);branches.complete=branches.bosses[2]&&b.complete===true;branches.story=branches.complete?branchEndingLines.length:0;
 branchCheckpoints.forEach((c,i)=>c.station.activated=i===0?prison.escaped:branches.entered[i-1]);
}
function branchNotice(text){logMessage=text;logTimer=260;}
function resetBranchRoom(){
 branchTick=0;branchHazards=[];branchTrail=[];branchFoes=[];if(!isBranchArea())return;
 branchFoes=branchZones[room].enemies.map((s,i)=>{const spec=branchEnemySpecs[s.type];return {...s,...spec,y:spec.fly?305:443,w:34,h:spec.fly?28:42,health:spec.hp,maxHealth:spec.hp,home:s.x,age:i*35,flash:0,direction:i%2?1:-1,stun:0};});
 if(isBranchBossRoom()){const s=branchBossSpecs[room];branchBoss={...s,x:680,y:485-s.h,health:branches.bosses[branchAreaIndex()]&&bossRematchRoom!==room?0:s.hp,maxHealth:s.hp,state:'idle',timer:70,intro:75,attack:0,phase:1,flash:0,direction:-1,age:0,travel:0,seals:[false,false,false]};}
}
function visitBranch(id){
 if(!prison.escaped){branchNotice('另一端的安全氣閘尚未解除。先完成監獄的撤離。');return;}
 const area=branchZones[id]?.area;
 if(area===12&&!branches.bosses.slice(0,2).every(Boolean)){branchNotice('雙印門需要左右兩半鑰匙。擊敗兩條岔路深處的 Boss，才能組合。');return;}
 if(area>=10){const i=area-10;branches.entered[i]=true;branchCheckpoints[i+1].station.activated=true;}
 changeRoom(id);if(area>=10&&branchZones[id].kind==='entry')activeCheckpoint='branch'+area;saveProgress();
}
function openRouteGuide(){branchGuideSource=room;branches.guide=true;openTownShop({id:'routeguide'});saveProgress();}
function returnToTutorial(){townMenu=null;checkpoint.activated=true;activeCheckpoint='boiler';changeRoom(0);Object.assign(player,{x:690,y:223,vx:0,vy:0,grounded:true,facing:1});saveProgress();branchNotice('右側高台有一面裂牆。C 切換機器人，面向裂牆按 Shift 衝刺；撞開後按 E。');}
function routeGuideKey(e){if(e.repeat)return;if(['Digit1','Enter','KeyE'].includes(e.code))returnToTutorial();else if(e.code==='Digit2')townMenu=null;}
function routeGuideClick(x,y){if(x<220||x>740)return;if(y>=350&&y<398)returnToTutorial();else if(y>=410&&y<458)townMenu=null;}
function drawRouteGuide(){ctx.fillStyle='rgba(23,35,41,.98)';ctx.fillRect(120,130,720,360);ctx.textAlign='center';ctx.fillStyle='#e6c995';ctx.font='bold 25px sans-serif';ctx.fillText('引路人 · 歸途的裂牆',480,175);ctx.font='17px sans-serif';ctx.fillStyle='#d8dfd0';['回到最初的鍋爐室，沿平台登上右側高台。','那面帶有斜裂紋的牆，只有機器人的衝刺能撞開。','牆後分成兩條舊路；兩半鑰匙，才能開啟中央門。'].forEach((t,i)=>ctx.fillText(t,480,225+i*35));[['1　帶我回教學區',350],['2　我想先留在這裡',410]].forEach(([t,y])=>{ctx.fillStyle='#415d59';ctx.fillRect(220,y,520,48);ctx.fillStyle='#edddbb';ctx.fillText(t,480,y+31);});}
function updateSecretWall(previousX){
 if(room!==0||branches.wall||!overlaps(player,tutorialSecretWall))return;
 if(!isColleague()&&dashTimer>0){branches.wall=true;addSparks(817,225,'#e5c38a');shakeTimer=8;saveProgress();branchNotice('暗牆崩裂了。裡面藏著一條舊通道，靠近按 E。');}
 else{player.x=previousX+player.w<=tutorialSecretWall.x?tutorialSecretWall.x-player.w:tutorialSecretWall.x+tutorialSecretWall.w;player.vx=0;}
}
function secretPassageInteract(){if(room!==0||!branches.wall||!overlaps(player,{x:824,y:185,w:70,h:80}))return false;visitBranch(185);return true;}
function damageBranchFoe(f,melee=false){if(f.health<=0)return;f.health=Math.max(0,f.health-currentMeleeDamage);f.flash=9;f.stun=12;if(melee)rewardMeleeHit();addSparks(f.x+17,f.y+18,f.color);if(f.health===0)dropEnemyCoins(f.x+17,f.y+18,5);}
function damageBranchBoss(melee=false){
 const b=branchBoss;if(!branchBossActive()||b.intro>0)return;
 if(room===199&&!b.seals.every(Boolean)){addSparks(b.x+b.w/2,b.y+40,'#cab7e6');return;}
 b.health=Math.max(0,b.health-currentMeleeDamage);b.flash=10;if(melee)rewardMeleeHit();addSparks(b.x+b.w/2,b.y+30,b.color);
 if(b.health<=0){branchHazards=[];if(bossRematchRoom===room){endBossRematch('戰鬥回憶完成！');return;}branches.bosses[branchAreaIndex()]=true;dropCoins(b.x+b.w/2,b.y+30,b.reward);saveProgress();branchNotice(room===199?'斷序主機停止了。右側的舊樓記憶室已開啟。':branches.bosses.slice(0,2).every(Boolean)?'兩半鑰匙合為「雙印鑰匙」！回岔路口開啟中央門。':'獲得半把雙印鑰匙。從檔案庫捷徑返回岔路口，尋找另一半。');}
 else if(b.phase===1&&b.health<=b.maxHealth/2){b.phase=2;b.state='idle';b.timer=65;b.y=485-b.h;b.intro=45;branchHazards=[];if(room===199)b.seals=[false,false,false];branchNotice(room===199?'主機再次封鎖，重新關閉三座封印。':'核心過載，第二階段開始！');}
}
function branchHazard(kind,x,y,w,h,options={}){branchHazards.push({kind,x,y,w,h,vx:0,vy:0,delay:24,life:90,age:0,...options});}
function updateBranchBoss(){
 const b=branchBoss;if(!branchBossActive())return;if(b.flash>0)b.flash--;if(b.intro>0){b.intro--;return;}b.age++;
 if(room===194&&b.age%8===0){branchTrail.push({x:player.x,y:player.y});if(branchTrail.length>16)branchTrail.shift();}
 if(b.state==='idle'&&--b.timer<=0){b.direction=player.x+15<b.x+b.w/2?-1:1;b.move=b.attack++%3;b.state='tell';b.timer=b.phase===2?28:38;b.fromX=b.x;b.toX=b.x>480?190:700;b.travel=0;}
 else if(b.state==='tell'&&--b.timer<=0){
  b.state='act';b.timer=room===190?(b.move===0?36:60):room===194?80:90;
  if(room===194&&b.move===0){for(const [i,p] of branchTrail.slice().reverse().entries())branchHazard('memory',p.x,p.y,30,42,{delay:25+i*8,life:18});}
  if(room===194&&b.move===1){for(let i=0;i<4;i++)branchHazard('tide',i%2?800:120,165,24,24,{vx:i%2?-2.5:2.5,vy:2.4,delay:i*18,life:140});}
  if(room===194&&b.move===2){for(let i=0;i<3;i++)branchHazard('bubble',180+i*270,478,65,25,{vy:-1.7,delay:i*26,life:190});}
  if(room===199&&b.move===0){for(let i=0;i<3;i++)branchHazard('fault',160+i*270,405-i%2*55,115,18,{delay:30+i*18,life:26});}
  if(room===199&&b.move===1){for(let i=0;i<5;i++)branchHazard('letter',130+i*155,180+i%2*80,22,22,{vy:2.1,vx:i%2?1.5:-1.5,delay:i*12,life:160});}
 }
 else if(b.state==='act'){
  const duration=room===190?(b.move===0?36:60):room===194?80:90,t=1-b.timer/duration;
  if(room===190){if(b.move===0){b.x=b.fromX+(b.toX-b.fromX)*t;if(b.timer%9===0)branchHazard('ember',b.x+25,469,45,16,{delay:18,life:72});}else if(b.move===1){b.x=b.fromX+(b.toX-b.fromX)*t;b.y=485-b.h-Math.sin(t*Math.PI)*140;}else if(b.timer%18===0){branchHazard('slag',b.x+b.w/2,b.y+18,18,18,{vx:b.direction*(2+Math.random()*2),vy:-5,gravity:.18,delay:8,life:145});}}
  else if(room===194){b.x=b.fromX+(b.toX-b.fromX)*t;b.y=485-b.h-Math.sin(t*Math.PI)*70;}
  else if(b.move===2){b.x=b.fromX+(b.toX-b.fromX)*t;b.y=485-b.h-Math.sin(t*Math.PI)*95;if(b.timer%24===0)branchHazard('erasure',b.x,b.y+30,45,22,{vx:-b.direction*2.3,delay:12,life:100});}
  if(--b.timer<=0){b.y=485-b.h;b.state='recover';b.timer=b.phase===2?58:78;}
 }else if(b.state==='recover'&&--b.timer<=0){b.state='idle';b.timer=30;}
 b.x=Math.max(90,Math.min(790,b.x));if(overlaps(player,b))hurtPlayer(b.x+b.w/2);
}
function updateBranchArea(){
 branchTick++;
 for(const f of branchFoes){if(f.health<=0)continue;if(f.flash>0)f.flash--;if(f.stun>0){f.stun--;continue;}f.age++;const spec=branchEnemySpecs[f.type];
  if(spec.fly){f.x=f.home+Math.sin(f.age*.025)*65;f.y=305+Math.sin(f.age*.04)*30;}
  else{f.x+=f.direction*(f.type==='shard'?1.4:.85);if(Math.abs(f.x-f.home)>45)f.direction*=-1;}
  if(['stoker','kite','scribe'].includes(f.type)&&f.age%150===0)branchHazard(f.type==='stoker'?'slag':'letter',f.x+17,f.y+15,16,16,{vx:Math.sign(player.x-f.x)*2.3,vy:f.type==='stoker'?-3:0,gravity:f.type==='stoker'?.12:0,delay:18,life:140});
  if(overlaps(player,f))hurtPlayer(f.x+17);
 }
 if(room===189){for(const x of [350,600])if(branchTick%180>=130&&branchTick%180<160&&overlaps(player,{x,y:420,w:35,h:65}))hurtPlayer(x,true);}
 if(room===193&&branchTick%200>=150&&overlaps(player,{x:435,y:430,w:90,h:55}))hurtPlayer(480,true);
 if(isBranchBossRoom())updateBranchBoss();
 for(let i=branchHazards.length-1;i>=0;i--){const h=branchHazards[i];if(h.delay>0){h.delay--;continue;}h.age++;h.vy+=h.gravity||0;h.x+=h.vx;h.y+=h.vy;if(--h.life<=0||h.x<-80||h.x>1040||h.y>560){branchHazards.splice(i,1);continue;}if(overlaps(player,h))hurtPlayer(h.x+h.w/2,true);}
 if(player.y>515){hurtPlayer(player.x,true);Object.assign(player,{x:75,y:443,vx:0,vy:0,grounded:true});}
}
function interactBranchArea(){
 const z=branchZones[room];if(!z)return;
 if(room===185){if(overlaps(player,{x:140,y:405,w:75,h:80}))visitBranch(186);else if(overlaps(player,{x:725,y:405,w:75,h:80}))visitBranch(187);else if(overlaps(player,{x:450,y:315,w:60,h:80}))visitBranch(196);else if(overlaps(player,exitDoor)){changeRoom(0);Object.assign(player,{x:848,y:223,vx:0,vy:0,grounded:true});}else if(Math.abs(player.x-470)<60&&player.y>410){changeRoom(184);}return;}
 const cp=branchCheckpoints.find(c=>c.room===room);if(cp&&nearbyStation()){health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;activeCheckpoint=cp.id;healingGlow();saveProgress();branchNotice('休息完畢。G 傳送、U 強化、I 更換裝備。');return;}
 if(z.kind==='entry'&&Math.abs(player.x-535)<65){openRouteGuide();return;}
 if(z.kind==='valves'){const xs=[220,485,735];const i=xs.findIndex(x=>Math.abs(player.x+15-x)<50&&Math.abs(player.y+42-roomPlatforms[room][xs.indexOf(x)+1].y)<45);if(i>=0){branches.valves[i]=true;saveProgress();branchNotice('洩壓閥 '+branches.valves.filter(Boolean).length+'/3 已開啟。');return;}}
 if(z.kind==='iris'){const i=[230,490,740].findIndex((x,i)=>Math.abs(player.x+15-x)<45&&Math.abs(player.y+42-roomPlatforms[room][i+1].y)<45);if(i>=0){branches.iris[i]=(branches.iris[i]+1)%3;saveProgress();branchNotice('水閘刻度：'+branches.iris.map(v=>['低','中','高'][v]).join(' · ')+'。石牌提示：低 → 高 → 中。');return;}}
 if(z.kind==='wires'){const i=[230,490,740].findIndex((x,i)=>Math.abs(player.x+15-x)<45&&Math.abs(player.y+42-roomPlatforms[room][i+1].y)<45);if(i>=0){if(i===[1,0,2][branches.wires])branches.wires++;else if(branches.wires<3)branches.wires=0;saveProgress();branchNotice(branches.wires===3?'記憶線路恢復，核心門開啟。':'配線 '+branches.wires+'/3。刻痕提示：中 → 左 → 右。');return;}}
 if(room===199&&branchBossActive()){const i=[220,480,740].findIndex(x=>Math.abs(player.x+15-x)<45&&player.y>405);if(i>=0){branchBoss.seals[i]=true;branchNotice('封印已關閉 '+branchBoss.seals.filter(Boolean).length+'/3。');return;}}
 if(z.kind==='archive'&&Math.abs(player.x-490)<70){const i=z.area-10;branches.archives[i]=true;saveProgress();branchNotice(i===0?'舊獄檔案：所謂「安全停機」，曾把仍在底層工作的住戶一併鎖在門內。':'觀測備忘：塔鐘停下的那一刻，地底核心仍在運作。有人選擇讓上城繼續亮著。');return;}
 if(room===200&&Math.abs(player.x-490)<100){if(branches.story<branchEndingLines.length){branchNotice(branchEndingLines[branches.story++]);if(branches.story===branchEndingLines.length&&!branches.complete){branches.complete=true;money=Math.min(999999,money+500);saveProgress();}}else branchNotice('舊樓紀錄已保存。第 12 區完成，可自由返回探索。');return;}
 if(overlaps(player,exitDoor)){if(branchBossActive()){branchNotice('刑庭封鎖中。按 T 可退出回憶戰。');return;}visitBranch(z.prev||185);return;}
 if(overlaps(player,door)){
  if(branchBossActive()){branchNotice('擊敗守關者後，前方的門才會開啟。');return;}
  if(room===189&&!branches.valves.every(Boolean)){branchNotice('先開啟三座高台上的洩壓閥。');return;}
  if(room===193&&branches.iris.join(',')!=='0,2,1'){branchNotice('水閘未對準：左低、中高、右中。');return;}
  if(room===198&&branches.wires<3){branchNotice('先依 中 → 左 → 右 接通三個記憶接點。');return;}
  visitBranch(z.next||185);return;
 }
 branchNotice(z.kind==='valves'?'三個高台各有一座洩壓閥，靠近按 E。':z.kind==='iris'?'石牌：低 → 高 → 中。每座高台 E 轉動刻度。':z.kind==='wires'?'配線刻痕：中 → 左 → 右。高台 E 接通。':'沿道路探索；Tab 地圖，J 區域筆記，L 任務。');
}
const branchEndingLines=['紀錄投影：十年前，主樓停機命令先封住了地底出口。承重結構隨後崩潰。','女同事：「這些名字……以前都在交班表上。」','主角：「記下來。一個都不要漏。」','女同事：「你回來，是為了查清楚？」','主角：「……也為了帶他們回家。走累了就說，我等你。」','取得「倖存者紀錄」與 500 枚齒輪幣。第 12 區完成，營火與雙區道路可自由往返。'];
function branchTasks(){if(!prison.escaped)return [];return [{title:'裂牆後的歸途',goal:'向營地引路人問路，回鍋爐室右上高台，用機器人衝刺撞開暗牆。',progress:branches.wall?'暗牆已開':'營地引路人 E',where:'獄外營火 → 教學鍋爐室',reward:'雙印岔路口',done:branches.wall},...[10,11].map((area,i)=>({title:area===10?'封爐的半枚印記':'霧鐘的另一半',goal:area===10?'沿封爐支路開啟洩壓閥，擊敗煤印監守。':'校準虹膜水閘，擊敗逆潮觀測者。',progress:branches.bosses[i]?'半把鑰匙已取得':'岔路口'+(i===0?'左路':'右路'),where:'第 '+area+' 區',reward:'半把雙印鑰匙',done:branches.bosses[i]})),{title:'雙印之後',goal:'集齊兩半鑰匙，打開岔路中央門；完成第 12 區，找回舊樓紀錄。',progress:branches.bosses.slice(0,2).filter(Boolean).length+'/2 鑰匙 · 主機 '+(branches.bosses[2]?'已停止':'運作中'),where:'雙印岔路口中央門',reward:'倖存者紀錄與 500 幣',done:branches.complete}];}
function drawSecretWall(){if(room!==0)return;ctx.fillStyle=branches.wall?'#19292b':'#675a48';ctx.fillRect(806,185,72,80);if(!branches.wall){ctx.strokeStyle='#aa9774';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(817,190);ctx.lineTo(810,213);ctx.lineTo(821,230);ctx.lineTo(811,258);ctx.stroke();}else{ctx.strokeStyle='#cbbd8f';ctx.strokeRect(830,190,43,75);prisonLabel('E 舊通道',854,178);}if(branches.guide&&!branches.wall)prisonLabel('斜裂紋 · 衝刺',817,174);}
function drawBranchBackdrop(){
 const z=branchZones[room],area=z.area,c=area===10?['#272323','#655044']:area===11?['#172f40','#597b83']:['#282438','#656271'];const g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);ctx.fillStyle=g;ctx.fillRect(0,0,960,540);
 for(let i=0;i<9;i++){ctx.fillStyle=area===10?'#423c36':area===11?'#2c505b':'#403e52';ctx.fillRect(35+i*115,140+i%3*30,35,350);if(area===10)drawGear(50+i*115,200+i%2*65,24,branchTick*.003*(i%2?1:-1));else{ctx.strokeStyle=area===11?'#698e9b':'#897b9e';ctx.lineWidth=2;ctx.beginPath();ctx.arc(50+i*115,230,36,Math.PI,0);ctx.stroke();}}
 if(area===11){ctx.fillStyle='rgba(130,195,205,.16)';ctx.fillRect(0,495,960,45);for(let i=0;i<8;i++){ctx.strokeStyle='rgba(190,226,232,.12)';ctx.beginPath();ctx.ellipse(i*140,515,70,4+Math.sin(branchTick*.03+i)*2,0,0,Math.PI*2);ctx.stroke();}}
}
function drawBranchActors(){
 const z=branchZones[room];
 if(room===185){prisonPortal(145,'');prisonLabel('E 第 10 區・封爐支路',240,390);prisonPortal(730,'E 第 11 區・霧鐘支路');ctx.fillStyle='#1c2632';ctx.fillRect(450,315,60,80);ctx.strokeStyle=branches.bosses.slice(0,2).every(Boolean)?'#d5d4a1':'#a28a74';ctx.strokeRect(450,315,60,80);drawGear(480,351,13,0);prisonLabel(branches.bosses.slice(0,2).every(Boolean)?'E 雙印門 → 第 12 區':'雙印門 · 鑰匙 '+branches.bosses.slice(0,2).filter(Boolean).length+'/2',480,300);prisonPortal(5,'');prisonLabel('E 返回教學區',85,355);prisonLabel('E 返回獄外營火',480,465);return;}
 prisonPortal(5,'E 返回',!branchBossActive());prisonPortal(907,z.next?'E 前進':'E 捷徑 → 岔路口',!branchBossActive());
 if(z.kind==='entry'){const cp=branchCheckpoints.find(c=>c.room===room);drawGear(cp.station.x+16,465,15,branchTick*.01);prisonLabel('E 休息 · G 傳送',cp.station.x+16,422);drawDistinctNpc(z.area===10?'furnaceguide':z.area===11?'tideguide':'archiveguide',550,485);prisonLabel('E 引路人',550,372);}
 if(['valves','iris','wires'].includes(z.kind)){for(let i=0;i<3;i++){const p=roomPlatforms[room][i+1],x=p.x+p.w/2;prisonWheel(x,p.y-20,z.kind==='valves'?branches.valves[i]:z.kind==='wires'?branches.wires>([1,0,2].indexOf(i)):branches.iris[i]===[0,2,1][i]);prisonLabel(z.kind==='iris'?['低','中','高'][branches.iris[i]]:'E 操作',x,p.y-48);}if(z.kind==='valves')for(const x of [350,600]){ctx.fillStyle=branchTick%180>=130&&branchTick%180<160?'rgba(242,192,140,.65)':branchTick%180>=100?'#d19f69':'#6a6460';ctx.fillRect(x,branchTick%180>=130?420:479,35,branchTick%180>=130?65:6);}prisonLabel(z.kind==='iris'?'刻度：低 → 高 → 中':z.kind==='wires'?'接點：中 → 左 → 右':'開啟三座洩壓閥',480,175);}
 if(z.kind==='archive'||z.kind==='ending'){drawGear(500,440,25,branchTick*.004);prisonLabel('E 讀取舊樓檔案',500,387);}
 for(const f of branchFoes){if(f.health<=0)continue;ctx.fillStyle=f.flash?'#fff0ca':f.color;ctx.beginPath();ctx.ellipse(f.x+17,f.y+f.h/2,17,f.h/2,0,0,Math.PI*2);ctx.fill();if(f.fly){ctx.strokeStyle=f.color;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(f.x-12,f.y+12+Math.sin(f.age*.15)*8);ctx.lineTo(f.x+17,f.y+14);ctx.lineTo(f.x+46,f.y+12-Math.sin(f.age*.15)*8);ctx.stroke();}else{drawGear(f.x+6,f.y+f.h-4,6,f.age*.03);drawGear(f.x+27,f.y+f.h-4,6,-f.age*.03);}ctx.fillStyle='#26363b';ctx.fillRect(f.x+7,f.y+10,20,5);ctx.fillStyle='#302d32';ctx.fillRect(f.x,f.y-10,34,4);ctx.fillStyle=f.color;ctx.fillRect(f.x,f.y-10,34*f.health/f.maxHealth,4);}
 for(const h of branchHazards){ctx.fillStyle=h.delay>0?'rgba(225,199,151,.18)':z.area===10?'#e6a16c':z.area===11?'#a9e0e3':'#d5b5e2';ctx.fillRect(h.x,h.y,h.w,h.h);if(h.delay>0){ctx.strokeStyle='#dac38b';ctx.setLineDash([4,4]);ctx.strokeRect(h.x,h.y,h.w,h.h);ctx.setLineDash([]);}}
 if(branchBossActive())drawBranchBoss();
}
function drawBranchBoss(){const b=branchBoss,s=branchBossSpecs[room];ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h);ctx.scale(b.direction||-1,1);ctx.fillStyle=b.flash?'#fff4d7':s.color;ctx.beginPath();ctx.ellipse(0,-b.h/2,b.w/2,b.h/2,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#293743';ctx.fillRect(-b.w*.3,-b.h*.72,b.w*.6,10);if(room===190){ctx.strokeStyle='#b9aaa0';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(25,-45);ctx.lineTo(55,b.state==='tell'?-95:-20);ctx.stroke();drawGear(57,b.state==='tell'?-95:-20,15,b.age*.04);}else if(room===194){ctx.strokeStyle='#cae7e6';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,-42,42+i*9,8+i*5,b.age*.01,0,Math.PI*2);ctx.stroke();}}else{drawGear(0,-58,26,-b.age*.02);ctx.fillStyle=b.seals.every(Boolean)?'#f1d3ac':'#76668b';ctx.fillRect(-9,-68,18,20);}ctx.restore();if(b.state==='tell'){ctx.strokeStyle=s.color;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(b.x+b.w/2,483,44,6,0,0,Math.PI*2);ctx.stroke();}if(room===199)for(let i=0;i<3;i++){drawGear(220+i*260,458,14,0);prisonLabel(b.seals[i]?'封印關閉':'E 關閉封印',220+i*260,423);}ctx.fillStyle='#252c34';ctx.fillRect(240,120,480,12);ctx.fillStyle=s.color;ctx.fillRect(240,120,480*b.health/b.maxHealth,12);ctx.textAlign='center';ctx.font='17px sans-serif';ctx.fillStyle='#eaddc5';ctx.fillText(s.name+' · '+(b.phase===2?'過載':'第一階段'),480,155);}
function drawBranchMap(){const z=branchZones[room];ctx.fillStyle='rgba(22,32,42,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e8d3ac';ctx.font='bold 25px sans-serif';ctx.fillText(z.area?'第 '+z.area+' 區 · '+(z.area===10?'封爐支路':z.area===11?'霧鐘支路':'歸零中樞'):'雙印岔路口',480,65);if(!z.area){ctx.font='19px sans-serif';['← 第 10 區・封爐支路','第 11 區・霧鐘支路 →','中央雙印門：'+branches.bosses.slice(0,2).filter(Boolean).length+'/2 鑰匙 → 第 12 區','下行返回營火 · 左端返回教學鍋爐室'].forEach((t,i)=>ctx.fillText(t,480,175+i*70));}else branchPaths[z.area].forEach((id,i)=>{const x=35+i*185;ctx.fillStyle=id===room?'#667c7b':'#354653';ctx.fillRect(x,205,160,110);ctx.fillStyle='#edddbf';ctx.font='16px sans-serif';ctx.fillText(visitedRooms[id]?branchZones[id].name:'未探索',x+80,245);ctx.font='13px sans-serif';ctx.fillText(branchZones[id].kind==='entry'?'營火／引路人':branchBossSpecs[id]?(branches.bosses[z.area-10]?'Boss 已擊敗':'Boss 房'):'',x+80,282);});ctx.fillStyle='#bcd0c7';ctx.font='15px sans-serif';ctx.fillText('Tab / Esc 關閉 · J 區域筆記 · L 任務',480,492);}
function drawBranchJournal(){ctx.fillStyle='rgba(22,32,42,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e8d3ac';ctx.font='bold 25px sans-serif';ctx.fillText('雙印遠征筆記',480,65);ctx.font='17px sans-serif';const rows=['營火引路人 E 可返回教學鍋爐室；機器人 Shift 撞開右上高台暗牆。','左路：封爐支路，先開三座高台洩壓閥，避開地面排汽。','右路：霧鐘支路，水閘刻度為 低 → 高 → 中。','兩位 Boss 各守一半鑰匙；集齊後回岔路中央門。','第 12 區配線順序：中 → 左 → 右。','斷序主機有三座地面封印，靠近按 E 關閉後再攻擊核心。','封爐／霧鐘鑰匙 '+branches.bosses.slice(0,2).filter(Boolean).length+'/2 · '+(branches.complete?'倖存者紀錄已收好':'旅程尚在繼續')];rows.forEach((t,i)=>ctx.fillText(t,480,130+i*49));ctx.font='14px sans-serif';ctx.fillText('1 區域筆記 · 2 收藏冊 · J / Esc 關閉',480,510);}
if(globalThis.ClockworkNPC)Object.assign(ClockworkNPC.profiles,{campguide:{name:'歸燈',h:80,w:35,head:'clock',body:'coat',hat:'hood',prop:'staff',color:'#a2b9b6',trim:'#e3c691',cloth:'#536b78'},furnaceguide:{name:'爐拾',h:67,w:46,head:'helmet',body:'apron',hat:'goggles',prop:'wrench',color:'#ba9674',trim:'#efc588',cloth:'#745b4a'},tideguide:{name:'汐望',h:86,w:30,head:'oval',body:'robe',hat:'feather',prop:'map',color:'#a1c9cc',trim:'#e0dfb2',cloth:'#55798a'},archiveguide:{name:'零頁',h:75,w:40,head:'screen',body:'vest',hat:'cap',prop:'letters',color:'#b8abc7',trim:'#d7cf9d',cloth:'#6e597f'}});

// Movement between attack cycles preserves each older Boss's distinct attack vocabulary.
function startBossReposition(b,style){
 const lane=[430,180,430,680];b.laneIndex=((b.laneIndex??-1)+1)%lane.length;
 b.reposition={style,from:b.x,to:lane[b.laneIndex],tick:0,windup:style==='walk'?0:12,duration:style==='dash'?34:style==='hop'?54:Math.max(40,Math.ceil(Math.abs(lane[b.laneIndex]-b.x)/2.4))};b.state='reposition';b.direction=Math.sign(b.reposition.to-b.x)||-1;
}
function updateBossReposition(b){
 const m=b.reposition;if(!m)return;const t=++m.tick;if(t<=m.windup)return;const p=Math.min(1,(t-m.windup)/m.duration);b.x=m.from+(m.to-m.from)*p;b.y=485-b.h-(m.style==='hop'?Math.sin(p*Math.PI)*115:0);
 if(p>=1){b.state='idle';b.timer=b.phase===2?30:42;b.reposition=null;}
}
function drawBossReposition(b){if(b.state!=='reposition'||!b.reposition)return;const m=b.reposition;ctx.strokeStyle='rgba(227,201,150,.65)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(m.to+b.w/2,481,b.w/2+8,5,0,0,Math.PI*2);ctx.stroke();if(m.style==='dash'&&m.tick>m.windup){ctx.fillStyle='rgba(197,216,209,.15)';for(let i=1;i<=3;i++)ctx.fillRect(b.x-b.direction*i*14,b.y+7,b.w,b.h-12);}}

function branchObjective(){const z=branchZones[room];if(bossRematchRoom===room)return '戰鬥回憶 · T 退出';if(room===185)return '雙印鑰匙 '+branches.bosses.slice(0,2).filter(Boolean).length+'/2 · 左右探索，中央開門';if(isBranchBossRoom())return branchBossActive()?(room===199&&!branchBoss.seals.every(Boolean)?'先關閉地面封印 '+branchBoss.seals.filter(Boolean).length+'/3':'擊敗 '+branchBossSpecs[room].name):'Boss 已擊敗 · T 重打 · 右側前進';if(z.kind==='valves')return '洩壓閥 '+branches.valves.filter(Boolean).length+'/3 · 避開循環排汽';if(z.kind==='iris')return '校準虹膜水閘 · 刻度：低 → 高 → 中';if(z.kind==='wires')return '接通記憶配線 '+branches.wires+'/3 · 中 → 左 → 右';if(room===200)return branches.complete?'第 12 區完成 · 可返回營火自由探索':'走近中央檔案，讀取舊樓紀錄';if(z.kind==='archive')return 'E 讀取檔案 · 右側捷徑返回岔路口';return '沿道路探索 · 高台有收藏 · E 進出通路';}
