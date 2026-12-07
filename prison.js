// Region 10: a captive escape with two physical characters, reusable scenery and persistent gates.
const prisonZones=[
 {name:'押解登記廳',kind:'intake',platforms:[{x:0,y:485,w:960,h:55}],guards:[]},
 {name:'雙鎖牢區',kind:'cells',platforms:[{x:0,y:485,w:960,h:55},{x:175,y:405,w:155,h:18},{x:410,y:335,w:150,h:18},{x:620,y:365,w:155,h:18}],guards:[]},
 {name:'沸汽洗滌房',kind:'laundry',platforms:[{x:0,y:485,w:960,h:55},{x:310,y:385,w:140,h:18},{x:660,y:335,w:140,h:18}],guards:[{id:'washA',x:530,hp:4},{id:'washB',x:710,hp:4}]},
 {name:'刑具回收場',kind:'crusher',platforms:[{x:0,y:485,w:960,h:55},{x:190,y:390,w:135,h:18},{x:690,y:385,w:135,h:18}],guards:[{id:'pressA',x:540,hp:6},{id:'pressB',x:710,hp:6}]},
 {name:'雙層配重井',kind:'weights',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:390,y:325,w:140,h:18},{x:630,y:345,w:150,h:18}],guards:[]},
 {name:'證物封存室',kind:'evidence',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:390,w:140,h:18},{x:650,y:365,w:150,h:18}],guards:[{id:'archive',x:640,hp:6}]},
 {name:'雙櫃武庫',kind:'armory',platforms:[{x:0,y:485,w:960,h:55},{x:180,y:385,w:140,h:18},{x:660,y:385,w:140,h:18}],guards:[]},
 {name:'典獄門廳',kind:'hall',platforms:[{x:0,y:485,w:960,h:55},{x:330,y:375,w:140,h:18},{x:660,y:325,w:140,h:18}],guards:[{id:'hallA',x:500,hp:5},{id:'hallB',x:730,hp:5}]},
 {name:'鐵律刑庭',kind:'warden',platforms:[{x:0,y:485,w:960,h:55},{x:160,y:385,w:140,h:18},{x:660,y:385,w:140,h:18}],guards:[]},
 {name:'破曉放風臺',kind:'roof',platforms:[{x:0,y:485,w:960,h:55},{x:390,y:385,w:180,h:18}],guards:[]}
];
const freshPrison=()=>({entered:false,escaped:false,intro:0,cellOpen:false,laundryCleared:false,crusherCleared:false,dualGate:false,armoryCode:false,weapons:[false,false],wardenDefeated:false,rest:174,killed:{}});
let prison=freshPrison(),prisonTicks=0,prisonHold=null,prisonPositions={},prisonCarry={robot:null,colleague:null},prisonThrowTimer=0,prisonMachineTick=-1;
const prisonGuards=[],prisonObjects=[],prisonWardenHazards=[];
const prisonWarden={x:660,y:379,w:92,h:106,health:42,maxHealth:42,state:'idle',timer:75,phase:1,attack:0,intro:90,flash:0};
const prisonEntrance={x:725,y:310,w:48,h:80};
const prisonLines=['鐵閘落下。典獄長：「兩副武器，全部收押。」','機器人：「……別碰她。我們會自己出去。」 女同事：「先找附近能用的東西。」','左鍵投擲手中的環境物品；E 拾取／操作，站穩後 C 交接位置。兩人各有一把武庫鎖。'];
function installPrisonRooms(){prisonZones.forEach((z,i)=>roomPlatforms[174+i]=z.platforms);roomPlatforms[184]=[{x:0,y:485,w:960,h:55},{x:280,y:400,w:170,h:18},{x:570,y:325,w:180,h:18}];}
function isPrisonArea(){return room>=174&&room<=183;}
function prisonLockdown(){return prison.entered&&!prison.escaped;}
function prisonUnarmed(character=activeCharacter){return prisonLockdown()&&!prison.weapons[character==='colleague'?1:0];}
function prisonIntroActive(){return isPrisonArea()&&prison.intro<prisonLines.length;}
function prisonNotice(text){logMessage=text;logTimer=240;}
function resetPrisonProgress(){prison=freshPrison();prisonHold=null;prisonCarry={robot:null,colleague:null};prisonPositions={};prisonGuards.length=prisonObjects.length=prisonWardenHazards.length=0;prisonTicks=0;}
function loadPrison(saved){
 resetPrisonProgress();const s=saved.prison;if(!s||s.entered!==true||!underworldCompleted)return;
 prison.entered=true;prison.intro=Number.isInteger(s.intro)?Math.max(0,Math.min(3,s.intro)):0;
 prison.cellOpen=s.cellOpen===true;prison.laundryCleared=prison.cellOpen&&s.laundryCleared===true;prison.crusherCleared=prison.laundryCleared&&s.crusherCleared===true;prison.dualGate=prison.crusherCleared&&s.dualGate===true;prison.armoryCode=prison.dualGate&&s.armoryCode===true;
 prison.weapons=[0,1].map(i=>prison.armoryCode&&s.weapons?.[i]===true);prison.wardenDefeated=prison.weapons.every(Boolean)&&s.wardenDefeated===true;prison.escaped=prison.wardenDefeated&&s.escaped===true;
 prison.rest=prison.armoryCode&&s.rest===180?180:174;
 for(const z of prisonZones)for(const g of z.guards)if(s.killed?.[g.id]===true)prison.killed[g.id]=true;
 // A completed combat gate cannot respawn mandatory guards, including older partial saves.
 if(prison.laundryCleared)for(const g of prisonZones[2].guards)prison.killed[g.id]=true;
 if(prison.crusherCleared)for(const g of prisonZones[3].guards)prison.killed[g.id]=true;
}
function enterPrison(){
 if(!underworldCompleted||!mechanicalBossDefeated.every(Boolean)||!resonanceBossDefeated){prisonNotice('先完成深井、機械之城兩位 Boss，再通過 8-2 回響樂庭。');return;}
 if(!prison.entered){prison=freshPrison();prison.entered=true;health=playerMaxHealth();}
 changeRoom(174);activeCheckpoint='prisonBunk';saveProgress();prisonNotice(prison.escaped?'鐵律監獄已解除封鎖，可自由重訪。':'兩人的武器與攻擊工具都被收走了。先查看牢房環境。');
}
function resetPrisonRoom(){
 prisonTicks=0;prisonHold=null;prisonMachineTick=-1;prisonThrowTimer=0;prisonCarry={robot:null,colleague:null};prisonObjects.length=prisonGuards.length=prisonWardenHazards.length=0;
 if(!isPrisonArea())return;
 prisonPositions={robot:{x:activeCharacter==='robot'?player.x:180,y:443},colleague:{x:isColleague()?player.x:210,y:443}};
 for(const spec of prisonZones[room-174].guards)if(!prison.killed[spec.id])prisonGuards.push(makePrisonGuard(spec));
 if(room===182)Object.assign(prisonWarden,{x:660,y:379,health:prison.wardenDefeated&&bossRematchRoom!==182?0:42,maxHealth:42,state:'idle',timer:75,phase:1,attack:0,intro:90,flash:0});
}
function makePrisonGuard(s){return {id:s.id,x:s.x,y:s.drone?330:441,w:s.drone?32:36,h:s.drone?30:44,health:s.hp,maxHealth:s.hp,direction:-1,state:'patrol',timer:60,flash:0,stun:0,drone:!!s.drone,summoned:!!s.summoned,age:0};}
function prisonBeforeSwitch(){
 if(!isPrisonArea())return true;
 if(!player.grounded){prisonNotice('站穩後按 C，把操作交給另一位同伴。');return false;}
 prisonPositions[activeCharacter]={x:player.x,y:player.y};return true;
}
function prisonAfterSwitch(){
 if(!isPrisonArea())return;
 const p=prisonPositions[activeCharacter]||{x:180,y:443};Object.assign(player,{x:p.x,y:p.y,vx:0,vy:0,grounded:true});doubleJumpUsed=false;invulnerability=Math.max(invulnerability,30);
 prisonNotice((isColleague()?'女同事':'機器人')+'接手。'+(prisonHold?'另一人正在維持機關。':'E 操作環境，C 可交接位置。'));
}
function prisonInputLock(){
 if(!isPrisonArea())return;
 if(prisonHold===activeCharacter){for(const k of ['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyW','ArrowUp'])keys.delete(k);jumpQueued=dashQueued=false;player.vx=0;}
 if(prisonUnarmed()){
  if(toolQueued||spearQueued||healQueued||colleagueArtQueued)prisonNotice('武器、工具與修復器都在武庫。先用 E 拾取環境物品，或在藏身床鋪恢復。');
  if(colleagueArtQueued)attackQueued=false;
  toolQueued=spearQueued=healQueued=colleagueArtQueued=false;colleagueArtTimer=0;
 }
}
function prisonPark(character){prisonHold=character;prisonPositions[character]={x:player.x,y:player.y};player.vx=0;prisonNotice((character==='robot'?'機器人':'女同事')+'留在這裡維持機關。按 C 交給同伴；再次 E 可鬆手。');}
function finishPrisonGate(key,text){prison[key]=true;prisonHold=null;saveProgress();playSound(260,.25,'triangle',520);prisonNotice(text);}
function prisonClearGuards(key){if(prisonZones[room-174].guards.length&&prisonGuards.every(g=>g.health<=0)&&!prison[key])finishPrisonGate(key,'看守已清除，通往下一房的鐵閘開啟。');}
function damagePrisonGuard(g,melee=false,amount=currentMeleeDamage){
 if(g.health<=0)return;g.health=Math.max(0,g.health-amount);g.flash=9;g.stun=20;if(melee)rewardMeleeHit();addSparks(g.x+18,g.y+16,'#c4d3a1');
 if(g.health===0&&!g.summoned&&!prison.killed[g.id]){prison.killed[g.id]=true;dropEnemyCoins(g.x+g.w/2,g.y+18,5);saveProgress();}
}
function throwPrisonObject(){
 const item=prisonCarry[activeCharacter];if(!item){prisonNotice('沒有武器。靠近鐵塊箱或酸蝕瓶架按 E 拾取，再按左鍵投擲。');return;}
 prisonObjects.push({x:player.x+15,y:player.y+15,w:14,h:14,vx:player.facing*8,vy:-3.5,life:100,kind:item,hit:new Set()});prisonCarry[activeCharacter]=null;prisonThrowTimer=14;playSound(380,.09,'triangle',160);
}
function updatePrison(){
 if(!isPrisonArea())return;prisonTicks++;if(prisonThrowTimer>0)prisonThrowTimer--;if(prisonMachineTick>=0)prisonMachineTick++;
 for(const g of prisonGuards){
  if(g.health<=0)continue;g.age++;if(g.flash>0)g.flash--;if(g.stun>0){g.stun--;continue;}
  if(g.drone){g.x+=g.direction*1.6;g.y=322+Math.sin(g.age*.04)*30;if(g.x<140||g.x>810)g.direction*=-1;if(g.age%95===0)prisonWardenHazards.push({kind:'net',x:g.x+10,y:g.y+15,w:22,h:22,vx:0,vy:2.5,delay:25,life:125});}
  else if(g.state==='patrol'){g.x+=g.direction*1.05;if(g.x<430||g.x>790)g.direction*=-1;if(Math.abs(player.x-g.x)<120){g.state='tell';g.timer=45;g.direction=player.x<g.x?-1:1;}}
  else if(g.state==='tell'&&--g.timer<=0){g.state='strike';g.timer=18;}
  else if(g.state==='strike'){if(overlaps(player,{x:g.direction>0?g.x+30:g.x-55,y:g.y+8,w:60,h:28}))hurtPlayer(g.x+18);if(--g.timer<=0){g.state='recover';g.timer=70;}}
  else if(g.state==='recover'&&--g.timer<=0)g.state='patrol';
  if(overlaps(player,g))hurtPlayer(g.x+18);
 }
 for(let i=prisonObjects.length-1;i>=0;i--){const o=prisonObjects[i];o.x+=o.vx;o.y+=o.vy;o.vy+=.28;o.life--;let impact=false;
  for(const g of prisonGuards)if(g.health>0&&!o.hit.has(g)&&overlaps(o,g)){o.hit.add(g);damagePrisonGuard(g,false,o.kind==='acid'?3:4);impact=true;break;}
  if(impact||o.life<=0||o.y>485||o.x<-40||o.x>1000){addSparks(o.x,o.y,o.kind==='acid'?'#b8d878':'#bdc8bf');prisonObjects.splice(i,1);}
 }
 if(room===176&&prisonMachineTick>=0&&prisonMachineTick<180){const steamBox={x:500,y:370,w:245,h:115};if(prisonMachineTick>=35){for(const g of prisonGuards)if(g.health>0&&overlaps(g,steamBox))damagePrisonGuard(g,false,8);if(overlaps(player,steamBox))hurtPlayer(620,true);}}
 if(room===177&&prisonMachineTick>=0&&prisonMachineTick%160>=45&&prisonMachineTick%160<78){const press={x:490,y:360,w:280,h:125};for(const g of prisonGuards)if(g.health>0&&overlaps(g,press))damagePrisonGuard(g,false,10);if(overlaps(player,press))hurtPlayer(630,true);}
 if(room===179&&prisonMachineTick>=0&&prisonMachineTick<100){const y=160+Math.min(1,Math.max(0,(prisonMachineTick-35)/30))*265;if(prisonMachineTick>=35&&overlaps(player,{x:565,y,w:115,h:60}))hurtPlayer(620,true);for(const g of prisonGuards)if(g.health>0&&prisonMachineTick>=35&&overlaps(g,{x:565,y,w:115,h:60}))damagePrisonGuard(g,false,10);}
 if(room===176)prisonClearGuards('laundryCleared');if(room===177)prisonClearGuards('crusherCleared');if(room===182)updatePrisonWarden();
}
function prisonForwardAllowed(){return room===175?prison.cellOpen:room===176?prison.laundryCleared:room===177?prison.crusherCleared:room===178?prison.dualGate:room===179?prison.armoryCode:room===180?prison.weapons.every(Boolean):room===181?prisonGuards.every(g=>g.health<=0):room===182?prison.wardenDefeated:true;}
function interactPrison(){
 if(prisonHold===activeCharacter){prisonHold=null;prisonNotice('已鬆開機關。可以重新分工。');return;}
 if([174,180].includes(room)&&Math.abs(player.x-160)<55&&player.y+42>430){health=playerMaxHealth();prison.rest=room;activeCheckpoint='prisonBunk';if(!prisonUnarmed()){steam=3;toolAmmo=toolsUsable()?4:0;}saveProgress();prisonNotice('藏身床鋪：生命已恢復、進度已記錄。監獄封鎖期間無法傳送。');return;}
 if(room===174&&Math.abs(player.x-530)<65){prisonNotice('鎖眼：「鐵塊能砸倒看守；洗滌房的蒸汽、回收場的壓機也能利用。武庫在證物室後面。」');return;}
 if(room===175&&!prison.cellOpen){
  if(Math.abs(player.x-290)<50&&player.y+42>440){if(isColleague())prisonNotice('這根彎曲閘桿需要機器人的力量維持。');else prisonPark('robot');return;}
  if(overlaps(player,{x:660,y:290,w:65,h:75})){if(!isColleague())prisonNotice('只有女同事能伸入狹窄通風槽。');else if(prisonHold!=='robot')prisonNotice('先讓機器人在下方撐住閘桿，再按 C 交給女同事。');else finishPrisonGate('cellOpen','機器人撐開鐵閘，女同事拔出高處鎖閂。牢區通路開啟！');return;}
 }
 if([176,177,179].includes(room)&&Math.abs(player.x-155)<55&&player.y+42>430){prisonCarry[activeCharacter]=room===179?'acid':'bolt';prisonNotice('拾起'+(room===179?'酸蝕瓶':'廢鐵塊')+'。面向看守按左鍵投擲；空箱會自動補充，失手可回來重拿。');return;}
 if([176,177,179].includes(room)&&Math.abs(player.x-270)<55&&player.y+42>430){prisonMachineTick=0;prisonNotice(room===176?'已轉開蒸汽閥！橘光預警後，噴流會傷害範圍內的看守和自己。':room===177?'壓機開始循環！等壓頭升起再通過。':'吊掛證物架鬆脫！離開標記的落點。');return;}
 if(room===178&&!prison.dualGate){
  if(overlaps(player,{x:680,y:275,w:70,h:70})){if(!isColleague())prisonNotice('讓女同事躍上高台，拉住配重鏈。');else prisonPark('colleague');return;}
  if(Math.abs(player.x-340)<55&&player.y+42>440){if(isColleague())prisonNotice('下層卡死的齒輪由機器人操作。');else if(prisonHold!=='colleague')prisonNotice('女同事先在上層拉住配重鏈，機器人才能轉動下方齒輪。');else finishPrisonGate('dualGate','女同事拉住配重，機器人轉開鎖輪。雙層閘門永久解鎖！');return;}
 }
 if(room===179&&overlaps(player,{x:700,y:290,w:65,h:75})){if(prisonGuards.some(g=>g.health>0))prisonNotice('先用酸蝕瓶或落架清除證物看守，再讀取武庫編碼。');else finishPrisonGate('armoryCode','讀取雙櫃編碼。兩人的武器就在下一房，各自按 E 取回。');return;}
 if(room===180){for(let i=0;i<2;i++)if(Math.abs(player.x-(i?650:400))<55&&player.y+42>430){if(!prison.armoryCode){prisonNotice('缺少證物室的雙櫃編碼。');return;}if(i!==(isColleague()?1:0)){prisonNotice('這是同伴的武器櫃，按 C 讓武器主人親自開鎖。');return;}prison.weapons[i]=true;prisonCarry[activeCharacter]=null;prison.rest=180;activeCheckpoint='prisonBunk';saveProgress();playSound(440,.3,'triangle',880);prisonNotice(prison.weapons.every(Boolean)?'齒輪劍、細劍和攻擊工具都已取回。前方是典獄長，先到床鋪整備。':'已取回自己的武器！另一把仍需交給同伴解鎖。');return;}}
 if(overlaps(player,exitDoor)){
  if(room===174){if(!prison.escaped){prisonNotice('押解門從外面封住了。必須拿回雙方武器、擊敗典獄長，從放風臺離開。');return;}changeRoom(171);Object.assign(player,{x:820,y:443,vx:0,vy:0,grounded:true});return;}
  if(room===182&&prisonWardenActive()){prisonNotice('典獄長已封鎖刑庭，擊敗他才能開門。');return;}changeRoom(room-1);return;
 }
 if(overlaps(player,door)){
  if(!prisonForwardAllowed()){prisonNotice(room===180?'兩人都要親自取回武器，典獄門廳才會開啟。':'通路仍被封鎖。依上方目標使用環境物品與雙人機關。');return;}
  if(room===183){if(!prison.wardenDefeated||!prison.weapons.every(Boolean)){prisonNotice('典獄長與武庫的封鎖尚未解除。');return;}prison.escaped=true;branchCheckpoints[0].station.activated=true;activeCheckpoint='frontierGate';changeRoom(184);Object.assign(player,{x:100,y:443,vx:0,vy:0,grounded:true});saveProgress();prisonNotice('兩人打開放風臺的撤離梯，抵達下一區的邊境營地。鐵律監獄已可自由重訪。');return;}
  changeRoom(room+1);return;
 }
 prisonNotice(prisonObjective());
}
function prisonWardenActive(){return room===182&&prisonWarden.health>0&&(!prison.wardenDefeated||bossRematchRoom===182);}
function damagePrisonWarden(melee){const b=prisonWarden;if(!prisonWardenActive()||b.intro>0)return;b.health=Math.max(0,b.health-currentMeleeDamage);b.flash=10;if(melee)rewardMeleeHit();addSparks(b.x+46,b.y+45,'#e1c195');
 if(b.health<=0){prisonWardenHazards.length=0;prisonGuards.length=0;if(bossRematchRoom===182){endBossRematch('典獄長回憶戰完成！');return;}prison.wardenDefeated=true;money=Math.min(999999,money+150);saveProgress();prisonNotice('典獄長倒下，刑庭閘門解除！獲得 150 幣。從右側前往放風臺撤離。');}
 else if(b.phase===1&&b.health<=21){b.phase=2;b.timer=Math.min(b.timer,45);prisonNotice('典獄長敲響暴動警鈴！封箱與押送閘加快，注意預警。');}
}
function updatePrisonWarden(){
 const b=prisonWarden;if(!prisonWardenActive())return;if(b.flash>0)b.flash--;if(b.intro>0){b.intro--;return;}
 if(b.state==='reposition')updateBossReposition(b);
 else if(b.state==='idle'&&--b.timer<=0){b.state='tell';b.move=['cells','riot','escort'][b.attack++%3];b.timer=b.phase===2?32:42;}
 else if(b.state==='tell'&&--b.timer<=0){
  if(b.move==='cells'){const count=b.phase===2?4:3;for(let i=0;i<count;i++)prisonWardenHazards.push({kind:'cage',x:120+i*190,y:375,w:100,h:110,vx:0,vy:0,delay:35+i*16,life:125});}
  if(b.move==='riot'&&prisonGuards.filter(g=>g.health>0).length<3){for(let i=0,count=Math.min(b.phase===2?3:2,3-prisonGuards.filter(g=>g.health>0).length);i<count;i++)prisonGuards.push(makePrisonGuard({id:'riot'+b.attack+'-'+i,x:220+i*230,hp:2,drone:true,summoned:true}));}
  if(b.move==='escort'){for(let i=0;i<2;i++)for(const [y,h] of [[140,195],[420,65]])prisonWardenHazards.push({kind:'barGate',x:i?-40:980,y,w:30,h,vx:(i?1:-1)*(b.phase===2?4:3),vy:0,delay:30+i*100,life:390});}
  b.state='recover';b.timer=b.phase===2?155:185;playSound(100,.25,'triangle',65);
 }else if(b.state==='recover'&&--b.timer<=0)startBossReposition(b,'walk');
 if(overlaps(player,b))hurtPlayer(b.x+46);
 for(let i=prisonWardenHazards.length-1;i>=0;i--){const h=prisonWardenHazards[i];if(h.delay>0){h.delay--;continue;}h.x+=h.vx;h.y+=h.vy;if(--h.life<=0||h.x<-90||h.x>1050||h.y>550){prisonWardenHazards.splice(i,1);continue;}if(overlaps(player,h))hurtPlayer(h.x+h.w/2,h.kind!=='net');}
}
function prisonObjective(){
 if(prisonIntroActive())return 'E 繼續入獄劇情';
 return room===174?'武器被沒收 · E 床鋪／鎖眼 · 右門進入牢區':room===175?(prison.cellOpen?'牢閘已開 · 右側前進':'機器人撐下層閘桿 → C 女同事打開上層通風閂'):room===176?(prison.laundryCleared?'看守已清除 · 右門前進':'E 拿鐵塊，左鍵投擲 · E 蒸汽閥也能清除看守'):room===177?(prison.crusherCleared?'回收場已安全 · 右門前進':'E 啟動壓機，利用預警與落點清除看守'):room===178?(prison.dualGate?'雙層閘已開':'女同事拉上層配重鏈 → C 機器人轉下層鎖輪'):room===179?(prison.armoryCode?'編碼已取得 · 右門前往武庫':'利用酸蝕瓶／吊掛架清除看守，再讀取高台編碼'):room===180?'E 各自取回武器 · C 交接 · 床鋪可整備':room===181?'清除門廳守軍，準備挑戰典獄長':room===182?(prisonWardenActive()?'典獄長：避開封箱、暴動無人機與押送閘窗':'典獄長已擊敗 · 右門撤離 · T 重打'):'右門撤離到獄外營地';
}
function prisonTasks(){return !prison.entered?[]:[{title:'鐵律監獄：合力越獄',goal:'利用環境與雙人機關，拿回兩把武器，擊敗典獄長後撤離。',progress:'牢閘 '+(prison.cellOpen?'✓':'○')+' · 配重 '+(prison.dualGate?'✓':'○')+' · 武器 '+prison.weapons.filter(Boolean).length+'/2 · 典獄長 '+(prison.wardenDefeated?'✓':'○'),where:'8-2 終拍圓舞廳右側 → 鐵律監獄',reward:'典獄長首次勝利 150 幣',done:prison.escaped}];}
ClockworkNPC.profiles.prisoner={name:'鎖眼',h:68,w:35,head:'lock',body:'robe',hat:'blindfold',prop:'chain',color:'#829a96',trim:'#c5b57d',cloth:'#606777'};

function prisonPortal(x,label,open=true){ctx.fillStyle=open?'#263a40':'#323039';ctx.fillRect(x,405,48,80);ctx.strokeStyle=open?'#baa875':'#805b5b';ctx.lineWidth=3;ctx.strokeRect(x,405,48,80);if(!open){ctx.strokeStyle='#9d9b91';ctx.lineWidth=3;for(let i=1;i<4;i++){ctx.beginPath();ctx.moveTo(x+i*12,408);ctx.lineTo(x+i*12,482);ctx.stroke();}}ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e6d6ba';ctx.fillText(label,Math.max(82,Math.min(877,x+24)),393);}
function prisonLabel(text,x,y){ctx.textAlign='center';ctx.font='13px sans-serif';const w=(ctx.measureText?.(text)?.width||text.length*12)+12;ctx.fillStyle='rgba(20,29,34,.68)';ctx.fillRect(x-w/2,y-13,w,18);ctx.fillStyle='#e4d3b4';ctx.fillText(text,x,y);}
function prisonWheel(x,y,held=false){ctx.strokeStyle=held?'#b6e2b5':'#d1ab75';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*16,y+Math.sin(a)*16);ctx.stroke();}}
function drawPrisonBackdrop(){
 const kind=prisonZones[room-174].kind,g=ctx.createLinearGradient(0,110,0,540);g.addColorStop(0,kind==='roof'?'#233d53':kind==='warden'?'#342931':'#1d2b33');g.addColorStop(1,kind==='laundry'?'#516d6c':kind==='roof'?'#8a9f9f':'#51524e');ctx.fillStyle=g;ctx.fillRect(0,110,960,430);
 for(let i=0;i<6;i++){const x=30+i*165;ctx.fillStyle='#343d42';ctx.fillRect(x,160,130,260);ctx.strokeStyle='#8a8f86';ctx.lineWidth=3;ctx.strokeRect(x,160,130,260);for(let j=0;j<5;j++){ctx.beginPath();ctx.moveTo(x+15+j*24,163);ctx.lineTo(x+15+j*24,417);ctx.stroke();}ctx.fillStyle=kind==='roof'?'#c4c7a0':'#b69364';ctx.fillRect(x+48,130,32,13);}
 if(['laundry','crusher','weights'].includes(kind)){ctx.strokeStyle='#647c78';ctx.lineWidth=14;ctx.beginPath();ctx.moveTo(0,205);ctx.lineTo(960,205);ctx.stroke();ctx.strokeStyle='#a1ada0';ctx.lineWidth=2;ctx.stroke();}
 if(kind==='laundry'){for(let i=0;i<5;i++){ctx.fillStyle=i%2?'#acae9b':'#70878b';ctx.beginPath();ctx.moveTo(350+i*105,205);ctx.lineTo(343+i*105,290);ctx.lineTo(407+i*105,290);ctx.lineTo(400+i*105,205);ctx.fill();}ctx.fillStyle='#537677';ctx.fillRect(490,470,265,15);for(let i=0;i<5;i++)ctx.fillRect(505+i*50,465,15,9);}
 if(kind==='crusher'){ctx.fillStyle='#5f6260';ctx.fillRect(490,160,280,35);ctx.strokeStyle='#ada48c';ctx.lineWidth=8;for(const x of [515,745]){ctx.beginPath();ctx.moveTo(x,180);ctx.lineTo(x,415);ctx.stroke();}const phase=prisonMachineTick<0?-1:prisonMachineTick%160;const y=phase>=45&&phase<78?365:210;ctx.fillStyle=phase>=0&&phase<45?'#bd875f':'#7c8a85';ctx.fillRect(490,y,280,60);ctx.fillStyle='#bdab7e';ctx.fillRect(485,470,290,15);if(phase>=0&&phase<45){ctx.fillStyle='rgba(227,160,94,.18)';ctx.fillRect(490,360,280,125);}}
 if(kind==='weights'){for(const [x,y] of [[350,415],[715,310]]){ctx.strokeStyle='#9ea69c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,125);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#8e8c76';ctx.fillRect(x-24,y,48,35);}ctx.strokeStyle='#b5a274';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(345,140);ctx.lineTo(715,140);ctx.stroke();}
 if(kind==='evidence'){ctx.fillStyle='#555c58';for(let i=0;i<4;i++){ctx.fillRect(325+i*125,250,95,130);ctx.strokeStyle='#aaa68f';ctx.strokeRect(325+i*125,250,95,130);}const y=prisonMachineTick<0?160:160+Math.min(1,Math.max(0,(prisonMachineTick-35)/30))*265;ctx.strokeStyle='#a4b0a3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(565,110);ctx.lineTo(565,y);ctx.moveTo(680,110);ctx.lineTo(680,y);ctx.stroke();ctx.fillStyle='#a28c64';ctx.fillRect(565,y,115,60);if(prisonMachineTick>=0&&prisonMachineTick<35){ctx.strokeStyle='#e7b075';ctx.strokeRect(565,415,115,70);}}
 if(kind==='warden'){ctx.fillStyle='#5c3b42';ctx.fillRect(360,180,240,220);ctx.strokeStyle='#d0b280';ctx.lineWidth=6;ctx.strokeRect(360,180,240,220);drawGear(480,260,55,0);ctx.fillStyle='#d5b27b';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText('鐵 律',480,355);}
 if(kind==='roof'){ctx.fillStyle='rgba(235,217,159,.3)';ctx.beginPath();ctx.arc(760,180,55,0,Math.PI*2);ctx.fill();ctx.fillStyle='#6e8288';for(let i=0;i<8;i++)ctx.fillRect(i*135,330-i%3*30,80,155+i%3*30);}
}
function drawPrisonActors(){
 const leftOpen=room!==174||prison.escaped;prisonPortal(5,room===174&&!prison.escaped?'押解門封鎖':'E 返回',leftOpen&&!prisonWardenActive());prisonPortal(907,room===183?'E 撤離':prisonForwardAllowed()?'E 前進':'鐵閘尚未開',prisonForwardAllowed()&&!prisonWardenActive());
 if([174,180].includes(room)){ctx.fillStyle='#687d75';ctx.fillRect(135,457,85,18);ctx.fillStyle='#b9bda1';ctx.fillRect(138,451,27,9);ctx.fillStyle='#4c5c5b';ctx.fillRect(137,475,5,10);ctx.fillRect(212,475,5,10);prisonLabel('E 藏身床鋪・恢復／記錄',178,427);}
 if(room===174){ClockworkNPC.draw(ctx,'prisoner',545,485,{time:ambientTime,playerX:player.x+15,distance:Math.abs(player.x-530),talking:logTimer>0});ctx.strokeStyle='#c1b793';ctx.lineWidth=2;ctx.beginPath();ctx.arc(545,413,8,0,Math.PI*2);ctx.stroke();for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(540+i*5,421);ctx.lineTo(540+i*5,429);ctx.stroke();}prisonLabel('E 鎖眼・環境線索',545,389);}
 if(room===175){prisonWheel(305,451,prisonHold==='robot'||prison.cellOpen);prisonLabel(prison.cellOpen?'閘桿已固定':'E 機器人・撐住閘桿',305,417);ctx.fillStyle=prison.cellOpen?'#9ac59b':'#a78b65';ctx.fillRect(674,310,36,55);ctx.strokeStyle='#d7c18d';ctx.strokeRect(674,310,36,55);prisonLabel(prison.cellOpen?'通風閂已拔除':'E 女同事・通風閂',692,287);}
 if([176,177,179].includes(room)){ctx.fillStyle='#7f6d51';ctx.fillRect(145,449,54,36);ctx.fillStyle=room===179?'#a8cb7a':'#aebeb4';for(let i=0;i<3;i++)ctx.fillRect(150+i*16,440-i%2*6,10,20);prisonLabel(room===179?'E 拾酸蝕瓶':'E 拾廢鐵塊',170,420);prisonWheel(285,451,prisonMachineTick>=0);prisonLabel(room===176?'E 蒸汽閥':room===177?'E 壓機開關':'E 鬆開吊掛架',285,410);}
 if(room===176&&prisonMachineTick>=0&&prisonMachineTick<180){const warning=prisonMachineTick<35;ctx.fillStyle=warning?'rgba(232,173,111,.18)':'rgba(181,224,207,.5)';ctx.fillRect(500,370,245,115);prisonLabel(warning?'蒸汽即將噴出！':'危險噴流',620,352);}
 if(room===178){prisonWheel(355,451,prison.dualGate);prisonLabel(prison.dualGate?'下層鎖輪已解開':'E 機器人・下層鎖輪',355,416);prisonWheel(715,315,prisonHold==='colleague'||prison.dualGate);prisonLabel(prison.dualGate?'配重已固定':'E 女同事・拉住配重',715,267);}
 if(room===179){ctx.fillStyle=prison.armoryCode?'#92bfa3':'#a9a184';ctx.fillRect(710,315,40,50);prisonLabel(prison.armoryCode?'雙櫃編碼已取得':'E 讀取武庫編碼',730,291);}
 if(room===180){for(let i=0;i<2;i++){const x=i?630:380;ctx.fillStyle=prison.weapons[i]?'#596c67':'#6d6a63';ctx.fillRect(x,382,75,103);ctx.strokeStyle='#d2b889';ctx.lineWidth=2;ctx.strokeRect(x,382,75,103);ctx.fillStyle='#d5c39b';ctx.fillRect(x+57,430,7,7);if(!prison.weapons[i]){ctx.strokeStyle=i?'#e8d6e8':'#a7c9bc';ctx.lineWidth=i?2:4;ctx.beginPath();ctx.moveTo(x+18,459);ctx.lineTo(x+52,402);ctx.stroke();if(!i)drawGear(x+26,445,12,0);}prisonLabel(prison.weapons[i]?'武器已取回':i?'E 女同事・細劍櫃':'E 機器人・武器櫃',x+37,360);}}
 for(const g of prisonGuards){if(g.health<=0)continue;ctx.fillStyle=g.flash?'#f1e9cf':g.drone?'#7a969b':'#829088';if(g.drone){ctx.beginPath();ctx.ellipse(g.x+16,g.y+15,20,13,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ccbb8d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(g.x-8,g.y+2);ctx.lineTo(g.x+40,g.y+2);ctx.stroke();}else{ctx.fillRect(g.x+3,g.y+10,30,27);ctx.fillStyle='#b0b6a2';ctx.fillRect(g.x+5,g.y,26,15);ctx.fillStyle='#48585b';for(let j=0;j<3;j++)ctx.fillRect(g.x+4,g.y+17+j*6,28,2);ctx.fillRect(g.x+5,g.y+36,9,8);ctx.fillRect(g.x+23,g.y+36,9,8);ctx.strokeStyle='#c2b391';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(g.x+18,g.y+21);ctx.lineTo(g.x+18+g.direction*(g.state==='strike'?58:26),g.y+24);ctx.stroke();}ctx.fillStyle='#b9e69c';ctx.fillRect(g.x+12,g.y+6,12,4);if(g.state==='tell')prisonLabel('警棍預警',g.x+18,g.y-12);}
 for(const o of prisonObjects){ctx.save();ctx.translate(o.x+7,o.y+7);ctx.rotate(o.life*.15);ctx.fillStyle=o.kind==='acid'?'#b1cd76':'#c1c7b8';ctx.fillRect(-6,-6,12,12);ctx.strokeStyle='#e1d6af';ctx.strokeRect(-6,-6,12,12);ctx.restore();}
 const other=isColleague()?'robot':'colleague',mate=prisonPositions[other]||{x:190,y:443};ClockworkNPC.drawAvatar(ctx,other==='robot'?'protagonist':'colleague',mate.x+15,mate.y+42,{time:ambientTime,playerX:player.x+15,unarmed:prisonUnarmed(other),...wardrobeAppearance(other)});prisonLabel(prisonHold===other?'同伴正在維持機關':'C 交接給'+(other==='robot'?'機器人':'女同事'),Math.max(110,Math.min(850,mate.x+15)),mate.y-62);
 if(prisonCarry[other]){ctx.fillStyle=prisonCarry[other]==='acid'?'#a7c86c':'#bec8b9';ctx.fillRect(mate.x+30,mate.y+18,10,10);}
 if(room===182)drawPrisonWarden();
}
function drawPrisonCarried(){const item=prisonCarry[activeCharacter];if(item){ctx.fillStyle=item==='acid'?'#b6d381':'#c0c7b5';ctx.fillRect(player.x+15+player.facing*18-5,player.y+19,11,13);ctx.strokeStyle='#d7ba8a';ctx.lineWidth=1;ctx.strokeRect(player.x+15+player.facing*18-5,player.y+19,11,13);}if(prisonThrowTimer>0){ctx.strokeStyle=isColleague()?'#c9b7cb':'#8caba0';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(player.x+15+player.facing*9,player.y+11);ctx.lineTo(player.x+15+player.facing*30,player.y+20);ctx.stroke();}}
function drawPrisonWarden(){
 const b=prisonWarden;if(!prisonWardenActive()){prisonLabel('刑庭解封 · 右門前往放風臺',480,220);return;}
 for(const h of prisonWardenHazards){ctx.strokeStyle=h.delay>0?'#edbd7e':'#d5c5a5';ctx.lineWidth=3;if(h.kind==='cage'){ctx.fillStyle=h.delay>0?'rgba(232,163,105,.14)':'rgba(146,170,164,.45)';ctx.fillRect(h.x,h.y,h.w,h.h);ctx.strokeRect(h.x,h.y,h.w,h.h);if(h.delay===0)for(let x=h.x+12;x<h.x+h.w;x+=18){ctx.beginPath();ctx.moveTo(x,h.y);ctx.lineTo(x,h.y+h.h);ctx.stroke();}}
 else if(h.kind==='barGate'){ctx.fillStyle=h.delay>0?'rgba(236,185,115,.15)':'#8b9d98';ctx.fillRect(h.x,h.y,h.w,h.h);ctx.strokeRect(h.x,h.y,h.w,h.h);if(h.y===140){ctx.strokeStyle='#a7d5b2';ctx.setLineDash([4,4]);ctx.strokeRect(h.x,335,h.w,85);ctx.setLineDash([]);}}
 else{ctx.beginPath();ctx.arc(h.x+11,h.y+11,12,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(h.x+22,h.y+22);ctx.moveTo(h.x+22,h.y);ctx.lineTo(h.x,h.y+22);ctx.stroke();}}
 ctx.save();ctx.translate(b.x+46,b.y);ctx.fillStyle=b.flash?'#f4e8cc':'#72867f';ctx.fillRect(-39,27,78,61);ctx.fillStyle='#354c51';ctx.fillRect(-44,20,88,15);ctx.fillRect(-36,86,25,20);ctx.fillRect(11,86,25,20);ctx.fillStyle='#cab581';ctx.fillRect(-26,-2,52,32);ctx.fillStyle='#3a4649';for(let i=0;i<3;i++)ctx.fillRect(-22+i*16,2,9,23);ctx.fillStyle='#bde39b';ctx.fillRect(-18,9,36,5);ctx.strokeStyle='#d1b988';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-38,38);ctx.lineTo(-64,b.state==='tell'?10:65);ctx.moveTo(38,38);ctx.lineTo(55,69);ctx.stroke();ctx.fillStyle='#bd935d';ctx.beginPath();ctx.arc(-64,b.state==='tell'?8:62,12,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d9c79d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(10,48,11,0,Math.PI*2);ctx.stroke();for(let i=0;i<3;i++)ctx.fillRect(3+i*7,58,4,12);ctx.restore();
 ctx.fillStyle='#293a41';ctx.fillRect(280,121,400,14);ctx.fillStyle='#c7b187';ctx.fillRect(283,124,394*b.health/b.maxHealth,8);prisonLabel('鐵律典獄長 · '+(b.phase===2?'暴動警戒':'封鎖警戒'),480,160);if(b.state==='tell')prisonLabel({cells:'隔離封箱：離開橘色牢籠標記',riot:'暴動增援：擊落拘束無人機',escort:'押送閘窗：從綠色窗口穿越'}[b.move],480,203);if(b.intro>0){ctx.font='bold 26px sans-serif';ctx.fillStyle='#ebd4ac';ctx.textAlign='center';ctx.fillText('鐵律典獄長',480,268);}
}
function drawPrisonIntro(){if(paused||helpOpen||mapOpen||journalOpen)return;ctx.fillStyle='rgba(18,26,34,.96)';ctx.fillRect(85,165,790,190);ctx.strokeStyle='#c5ad80';ctx.lineWidth=2;ctx.strokeRect(85,165,790,190);ctx.textAlign='center';ctx.fillStyle='#e4ceaa';ctx.font='bold 24px sans-serif';ctx.fillText('鐵律監獄 · 武器收押',480,208);ctx.font='16px sans-serif';const lines=prison.intro===2?['左鍵投擲手中環境物品；E 拾取／操作，站穩後 C 交接位置。','一人維持機關，另一人通過；兩人要各自開啟自己的武器櫃。']:[prisonLines[prison.intro]];lines.forEach((line,i)=>ctx.fillText(line,480,258+i*29));ctx.fillStyle='#b5d0bd';ctx.font='14px sans-serif';ctx.fillText('E 繼續 · '+(prison.intro+1)+'/3',480,329);}
function drawPrisonMap(){ctx.fillStyle='rgba(22,33,42,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e3cda7';ctx.font='bold 25px sans-serif';ctx.fillText('第十區 · 鐵律監獄',480,54);ctx.font='14px sans-serif';ctx.fillText('押解門：8-2 終拍圓舞廳 · 武器 '+prison.weapons.filter(Boolean).length+'/2 · 典獄長 '+(prison.wardenDefeated?'已擊敗':'未擊敗'),480,90);prisonZones.forEach((z,i)=>{const x=35+i%5*184,y=145+Math.floor(i/5)*145;ctx.fillStyle=room===174+i?'#6b7b76':'#35454f';ctx.fillRect(x,y,166,94);ctx.strokeStyle='#bba982';ctx.lineWidth=room===174+i?3:1;ctx.strokeRect(x,y,166,94);ctx.fillStyle='#e9d9bb';ctx.font='15px sans-serif';ctx.fillText(z.name,x+83,y+29);ctx.font='12px sans-serif';ctx.fillText(['藏身床鋪／鎖眼','機器人撐桿＋女同事拔閂','廢鐵塊／蒸汽閥','廢鐵塊／循環壓機','女同事配重＋機器人鎖輪','酸蝕瓶／吊架／編碼','各自取回武器／床鋪','武器試戰','典獄長 Boss','撤離到獄外營地'][i],x+83,y+62);});ctx.fillStyle='#ccd0bb';ctx.font='15px sans-serif';ctx.fillText('主路依序通行，可回頭補給；封鎖期間不能從入場門或傳送逃離。',480,461);ctx.fillText('E 環境操作 · 左鍵投擲／取回武器後攻擊 · C 交接 · Tab 關閉',480,510);}
function drawPrisonJournal(){ctx.fillStyle='rgba(22,33,42,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e3cda7';ctx.font='bold 25px sans-serif';ctx.fillText('越獄筆記 · 鎖眼的提醒',480,60);ctx.font='16px sans-serif';['入獄時兩副武器與攻擊工具被收押，原有強化、收藏與服飾保留。','廢鐵塊／酸蝕瓶：E 拿一份，面向敵人按左鍵投擲；失手可再拾取。','蒸汽閥、壓機與吊掛架會傷害看守，也會傷害站在落點的自己。','雙鎖牢區：機器人撐下層閘桿 → C 女同事操作高處通風閂。','雙層配重井：女同事拉上層配重 → C 機器人轉下層鎖輪。','證物室清除看守後讀取高處編碼，下一房由兩人各開自己的武器櫃。','拿回兩把武器後才能挑戰典獄長；擊敗後從放風臺撤離。','藏身床鋪可恢復與記錄。死亡／讀檔保留機關、戰利品與已取回的武器。'].forEach((line,i)=>ctx.fillText(line,480,119+i*43));ctx.font='14px sans-serif';ctx.fillText('C 交接前先站穩；維持機關的人再次 E 可鬆手 · J / Esc 關閉',480,508);}

function isFrontier(){return room===184;}
function interactFrontier(){if(Math.abs(player.x-655)<65){openRouteGuide();return;}if(overlaps(player,exitDoor)){changeRoom(183);Object.assign(player,{x:820,y:443,vx:0,vy:0,grounded:true});return;}if(Math.abs(player.x-480)<85){health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;activeCheckpoint='frontierGate';healingGlow();saveProgress();prisonNotice('邊境營地：兩人終於能歇一口氣。生命與補給已恢復，旅程已記錄。');}else prisonNotice('身後是監獄，遠方的道路還隱在霧裡。先在營火旁休息。');}
function drawFrontier(){const g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,'#233744');g.addColorStop(1,'#8e8370');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#40575a':'#344a50';ctx.fillRect(i*150-40,180+i%3*40,80,320);}ctx.fillStyle='#d9ae67';ctx.beginPath();ctx.ellipse(495,478,28,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f3ce84';ctx.beginPath();ctx.moveTo(482,473);ctx.quadraticCurveTo(475,450,493,433-Math.sin(ambientTime*.12)*5);ctx.quadraticCurveTo(513,460,506,473);ctx.fill();prisonPortal(5,'E 返回放風臺');prisonLabel('邊境營地 · E 休息／記錄',495,419);drawDistinctNpc('campguide',670,485);prisonLabel('歸燈 · E 問路',670,382);if(isColleague())drawRobotCompanion(560,443);else drawDockCompanion(570,431);prisonLabel('G 營火傳送',495,397);}
function drawFrontierMap(){ctx.fillStyle='rgba(27,43,49,.98)';ctx.fillRect(0,0,960,540);ctx.fillStyle='#ead9b8';ctx.textAlign='center';ctx.font='bold 25px sans-serif';ctx.fillText('獄外營地 · 歸途的燈',480,90);ctx.font='18px sans-serif';ctx.fillText('鐵律監獄放風臺 ← 撤離梯 → 邊境營地',480,250);ctx.font='15px sans-serif';ctx.fillText('營火旁 E 恢復與記錄 · Tab / Esc 關閉',480,460);}
