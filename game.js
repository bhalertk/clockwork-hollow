const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const keys = new Set();
const roomPlatforms = [
  [{x:0,y:485,w:960,h:55},{x:205,y:402,w:170,h:18},{x:438,y:330,w:170,h:18},{x:682,y:265,w:165,h:18},{x:35,y:195,w:125,h:18}],
  [{x:0,y:485,w:960,h:55},{x:185,y:405,w:150,h:18,crumble:true,standTime:0,hidden:0},{x:415,y:345,w:150,h:18},{x:650,y:405,w:150,h:18,moving:true,direction:1},{x:150,y:260,w:125,h:18}],
  [{x:0,y:485,w:960,h:55},{x:180,y:405,w:150,h:18},{x:390,y:330,w:150,h:18},{x:610,y:255,w:150,h:18},{x:800,y:185,w:140,h:18},{x:315,y:445,w:95,h:18,lift:true,direction:-1}],
  [{x:0,y:485,w:960,h:55},{x:210,y:370,w:120,h:18},{x:630,y:370,w:120,h:18}],
  [{x:0,y:485,w:960,h:55},{x:170,y:405,w:150,h:18},{x:390,y:335,w:150,h:18},{x:610,y:265,w:150,h:18},{x:800,y:205,w:140,h:18}],
  [{x:0,y:485,w:160,h:55},{x:210,y:420,w:105,h:18},{x:350,y:355,w:110,h:18},{x:510,y:390,w:100,h:18,courseMoving:true,direction:1},{x:685,y:335,w:100,h:18},{x:820,y:280,w:120,h:18}],
  [{x:0,y:485,w:960,h:55},{x:165,y:405,w:130,h:18},{x:355,y:335,w:125,h:18},{x:550,y:275,w:130,h:18},{x:745,y:345,w:140,h:18}],
  [{x:0,y:485,w:960,h:55},{x:120,y:375,w:140,h:18},{x:315,y:305,w:130,h:18},{x:510,y:380,w:120,h:18,mineMoving:true,direction:1},{x:700,y:310,w:145,h:18}],
  [{x:0,y:485,w:960,h:55},{x:130,y:405,w:135,h:18},{x:690,y:405,w:140,h:18},{x:408,y:190,w:102,h:18}],
  [{x:0,y:485,w:960,h:55},{x:145,y:405,w:145,h:18},{x:650,y:405,w:145,h:18}],
  [{x:0,y:485,w:960,h:55},{x:150,y:395,w:140,h:18},{x:660,y:395,w:140,h:18}],
  [{x:0,y:485,w:960,h:55}]
];
const forestNames = ['林緣小徑', '蘋果斷橋', '橙光高坡', '莓果雙谷', '梨形水渠', '葡萄藤橋', '古樹齒輪場', '果園休息地', '鏽葉山道', '森林深處'];
const forestFruit = [
  {name: '機械蘋果', color: '#bd594e', speed: 1.0, attack: 'charge'},
  {name: '蒸汽橙子', color: '#d79545', speed: .7, attack: 'shot'},
  {name: '發條草莓', color: '#d36a6d', speed: 1.45, attack: 'charge'},
  {name: '鐵殼梨', color: '#9dab54', speed: .6, attack: 'charge'},
  {name: '齒輪葡萄', color: '#826c9d', speed: .85, attack: 'shot'}
];
function isForestRoom() { return room >= 12 && room <= 21; }
function combatFoesHere() { return (room >= 6 && room <= 8) || isForestRoom(); }
const forestGate = {x: 715, y: 315, w: 50, h: 80};
// Separate collision layouts: paths, gaps, a moving bridge and raised platforms.
const forestLayouts = [
  [{x:0,y:485,w:960,h:55},{x:170,y:405,w:150,h:18},{x:410,y:340,w:130,h:18},{x:690,y:395,w:130,h:18}],
  [{x:0,y:485,w:300,h:55},{x:380,y:485,w:580,h:55},{x:225,y:405,w:100,h:18},{x:400,y:355,w:135,h:18},{x:690,y:400,w:120,h:18}],
  [{x:0,y:485,w:560,h:55},{x:650,y:485,w:310,h:55},{x:110,y:390,w:130,h:18},{x:310,y:320,w:120,h:18},{x:515,y:405,w:100,h:18},{x:700,y:350,w:130,h:18}],
  [{x:0,y:485,w:260,h:55},{x:330,y:485,w:280,h:55},{x:680,y:485,w:280,h:55},{x:190,y:390,w:100,h:18},{x:405,y:350,w:130,h:18},{x:650,y:400,w:100,h:18}],
  [{x:0,y:485,w:960,h:55},{x:100,y:410,w:120,h:18},{x:270,y:340,w:110,h:18},{x:440,y:275,w:120,h:18},{x:620,y:340,w:110,h:18},{x:790,y:410,w:100,h:18}],
  [{x:0,y:485,w:390,h:55},{x:510,y:485,w:450,h:55},{x:390,y:420,w:100,h:18,forestMoving:true,direction:1},{x:180,y:390,w:130,h:18},{x:620,y:360,w:130,h:18}],
  [{x:0,y:485,w:960,h:55},{x:165,y:405,w:130,h:18},{x:350,y:340,w:130,h:18},{x:580,y:385,w:110,h:18},{x:760,y:320,w:125,h:18}],
  [{x:0,y:485,w:960,h:55},{x:150,y:390,w:115,h:18},{x:680,y:390,w:115,h:18}],
  [{x:0,y:485,w:220,h:55},{x:300,y:485,w:270,h:55},{x:660,y:485,w:300,h:55},{x:145,y:405,w:100,h:18},{x:350,y:340,w:120,h:18},{x:600,y:390,w:100,h:18},{x:760,y:325,w:120,h:18}],
  [{x:0,y:485,w:960,h:55},{x:130,y:405,w:120,h:18},{x:325,y:345,w:120,h:18},{x:515,y:285,w:120,h:18},{x:725,y:385,w:130,h:18}]
];
const forestHazards = {14: {x: 440, y: 420, w: 42, h: 65}, 16: {x: 550, y: 420, w: 42, h: 65}, 20: {x: 480, y: 420, w: 42, h: 65}};
for (const layout of forestLayouts) roomPlatforms.push(layout);
// Retain the old room indices for saved data; these rooms are no longer reachable.
for (let i = 0; i < 5; i++) roomPlatforms.push([{x:0,y:485,w:960,h:55}]);
roomPlatforms.push([{x:0,y:485,w:960,h:55},{x:170,y:375,w:115,h:18},{x:675,y:375,w:115,h:18}]);
roomPlatforms.push([{x:0,y:485,w:960,h:55},{x:200,y:405,w:140,h:18},{x:470,y:345,w:130,h:18},{x:720,y:405,w:130,h:18}]);
const wildZones = [
  {name: '樹根之路', kind: 'meadow', platforms: [{x:0,y:485,w:960,h:55},{x:180,y:405,w:140,h:18},{x:440,y:345,w:140,h:18},{x:720,y:405,w:130,h:18}], enemies: [{type:0,x:390},{type:1,x:740}]},
  {name: '風鈴原野', kind: 'meadow', platforms: [{x:0,y:485,w:340,h:55},{x:430,y:485,w:530,h:55},{x:170,y:405,w:125,h:18},{x:460,y:370,w:140,h:18},{x:710,y:405,w:130,h:18}], enemies: [{type:0,x:220},{type:1,x:640},{type:2,x:780}]},
  {name: '斷風峽口', kind: 'gorge', platforms: [{x:0,y:485,w:350,h:55},{x:570,y:485,w:390,h:55},{x:130,y:390,w:110,h:18},{x:700,y:390,w:130,h:18}], enemies: [{type:0,x:170},{type:1,x:720}]},
  {name: '獵痕小徑', kind: 'trail', platforms: [{x:0,y:485,w:960,h:55},{x:130,y:395,w:130,h:18},{x:340,y:330,w:130,h:18},{x:510,y:400,w:130,h:18},{x:680,y:340,w:160,h:18}], enemies: [{type:0,x:270},{type:1,x:650},{type:2,x:790}]},
  {name: '獵者營地', kind: 'camp', platforms: [{x:0,y:485,w:960,h:55},{x:150,y:390,w:120,h:18},{x:690,y:390,w:120,h:18}], enemies: []},
  {name: '暮霧哨道', kind: 'trail', platforms: [{x:0,y:485,w:960,h:55},{x:170,y:375,w:120,h:18},{x:675,y:375,w:120,h:18}], enemies: []}
];
function isWildRoom() { return room >= 28 && room <= 35; }
function wildRoomName() { return room===35 ? '故人決鬥場' : room === 34 ? '齒輪下劈試煉' : wildZones[room - 28].name; }
for (let i = 0; i < wildZones.length; i++) roomPlatforms[28 + i] = wildZones[i].platforms;
roomPlatforms[34] = [{x:0,y:485,w:170,h:55},{x:800,y:275,w:160,h:18}];
roomPlatforms[35]=[{x:0,y:485,w:960,h:55},{x:185,y:375,w:110,h:18},{x:665,y:375,w:110,h:18}];
const dockZones = [
  {name:'墜落廢塢',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:130,h:18},{x:650,y:380,w:145,h:18}],enemies:[]},
  {name:'熔爐棧橋',platforms:[{x:0,y:485,w:300,h:55},{x:430,y:485,w:200,h:55},{x:750,y:485,w:210,h:55},{x:230,y:395,w:115,h:18},{x:465,y:360,w:120,h:18},{x:695,y:395,w:110,h:18}],enemies:[{type:0,x:520},{type:1,x:805},{type:2,x:650}]},
  {name:'吊鏈升降井',platforms:[{x:0,y:485,w:280,h:55},{x:710,y:485,w:250,h:55},{x:230,y:405,w:115,h:18},{x:410,y:330,w:120,h:18},{x:580,y:400,w:115,h:18,dockLift:true,direction:-1},{x:710,y:345,w:120,h:18},{x:800,y:405,w:85,h:18}],enemies:[{type:1,x:790},{type:2,x:450}]},
  {name:'舊泵房',platforms:[{x:0,y:485,w:960,h:55},{x:160,y:405,w:135,h:18},{x:400,y:335,w:135,h:18},{x:670,y:405,w:135,h:18}],enemies:[{type:0,x:380},{type:1,x:690}]},
  {name:'封閉鑄造間',platforms:[{x:0,y:485,w:960,h:55}],enemies:[]},
  {name:'冷卻水渠',platforms:[{x:0,y:485,w:290,h:55},{x:380,y:485,w:580,h:55},{x:220,y:405,w:110,h:18},{x:440,y:340,w:130,h:18},{x:700,y:405,w:130,h:18}],enemies:[{type:1,x:680},{type:2,x:470}]},
  {name:'廢料倉庫',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:120,h:18},{x:380,y:335,w:120,h:18},{x:650,y:405,w:130,h:18}],enemies:[{type:0,x:310},{type:1,x:700},{type:2,x:540}]}
];
for(let i=0;i<dockZones.length;i++)roomPlatforms[36+i]=dockZones[i].platforms;
const citadelNames=['降井驛站','斷鐘前庭','鏽雨大道','發條集市','東部配電塔','下層貨運道','凝水管廊','圓鐘廣場','舊城休息所','鐘影天橋','廢棄機庫','鉚釘回廊','中央繼電室','玻璃溫棚','吊橋機閣','靜默檔案庫','輻射沉降池','鐘核外環','西部動力井','巨鐘觀測台'];
const citadelDistricts=[{name:'降井驛道',sky:'#162936',floor:'#516f77',light:'#b6d5c2'},{name:'鏽雨街區',sky:'#26303c',floor:'#7c6354',light:'#ddbf8b'},{name:'銅綠機庫',sky:'#1d352e',floor:'#527c69',light:'#a7d8ab'},{name:'靜默鐘核',sky:'#272238',floor:'#69627c',light:'#ccb5db'}];
const citadelLayouts=[
  [{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:400,y:335,w:135,h:18},{x:680,y:395,w:140,h:18}],
  [{x:0,y:485,w:310,h:55},{x:410,y:485,w:550,h:55},{x:170,y:405,w:140,h:18},{x:430,y:345,w:140,h:18},{x:700,y:405,w:130,h:18}],
  [{x:0,y:485,w:360,h:55},{x:530,y:485,w:430,h:55},{x:170,y:405,w:140,h:18},{x:600,y:405,w:140,h:18},{x:420,y:320,w:100,h:18}],
  [{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:380,y:335,w:140,h:18},{x:590,y:265,w:140,h:18},{x:770,y:335,w:135,h:18}],
  [{x:0,y:485,w:230,h:55},{x:330,y:485,w:320,h:55},{x:750,y:485,w:210,h:55},{x:170,y:405,w:140,h:18},{x:425,y:355,w:135,h:18},{x:680,y:405,w:130,h:18}],
  [{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:415,y:405,w:130,h:18,citadelLift:true,direction:-1},{x:650,y:335,w:140,h:18}]
];
const citadelSafeRooms=[43,46,51,60,62];
const citadelFactionIds=['neutral','flame','flame','flame','flame','raven','raven','neutral','raven','flame','flame','flame','neutral','raven','raven','raven','neutral','neutral','raven','neutral'];
const citadelFactions={neutral:{name:'爭戰遺址',color:'#a7b5ac'},flame:{name:'火焰派',color:'#efa36b'},raven:{name:'烏鴉派',color:'#b2cbe5'}};
let factionTalkCounts=[0,0];
const factionNpcs=[{room:46,x:595,y:425,w:40,h:60,name:'焰鑄 · 火焰派',lines:['焰鑄：「站住！火焰派的爐街，不准隨便惹事！」','焰鑄：「和烏鴉派爭了多年，誰也不肯先低頭！」','焰鑄：「要穿過巨城？去街尾修好東部配電塔！」']},{room:51,x:680,y:431,w:36,h:54,name:'霧羽 · 烏鴉派',lines:['霧羽：「歡迎。別害怕，我能操縱烏鴉，牠們很友善。」','霧羽：「我們與火焰派爭鬥多年，城裡仍留著舊傷。」','霧羽：「烏鴉已帶回巨城路線。慢慢走，我們不會攔你。」']}];
const citadelZones=citadelNames.map((name,i)=>{
  const id=43+i,safe=citadelSafeRooms.includes(id),layout=safe?0:i%citadelLayouts.length;
  const platforms=citadelLayouts[layout].map(p=>({...p}));
  const floors=platforms.filter(p=>p.y===485&&p.w>=180);
  const last=floors[floors.length-1],middle=floors.find(p=>p.x<=400&&p.x+p.w>=434)||floors.find(p=>p.x>=330&&p.w>=300)||last;
  const specs=safe?[]:[{type:0,x:Math.max(middle.x+35,Math.min(390,middle.x+middle.w-65))},{type:1,x:Math.max(last.x+15,Math.min(740,last.x+last.w-130))},...(i%3===0?[{type:2,x:570}]:[])];
  if(!safe&&[44,45,52,53,54,48,56,57,58,61].includes(id))specs.push({type:citadelFactionIds[i]==='flame'?3:4,x:Math.min(middle.x+middle.w-65,specs[0].x+80)});
  if(!safe&&[45,53].includes(id))specs[1].type=5;
  if(!safe&&[56,57,61].includes(id))specs[1].type=6;
  return {name,district:Math.floor(i/5),platforms,enemies:specs,layout};
});
for(let i=0;i<citadelZones.length;i++)roomPlatforms[43+i]=citadelZones[i].platforms;
function isCitadelRoom(){return room>=43&&room<=62;}
function industrialFoesHere(){return isDockRoom()||isCitadelEnemyRoom()||isAerialRoom()||isMechanicalRoom();}
const citadelVerticalEdges=[[43,48],[44,49],[45,50],[47,52],[48,53],[50,55],[51,56],[52,57],[53,58],[54,59],[55,60],[57,62]];
const citadelEdges=[];
for(let row=0;row<4;row++)for(let col=0;col<4;col++)citadelEdges.push([43+row*5+col,44+row*5+col]);
citadelEdges.push(...citadelVerticalEdges);
const citadelUpGate={x:215,y:330,w:46,h:75},citadelDownGate={x:805,y:405,w:46,h:80};
const citadelMainLift={x:735,y:315,w:55,h:90};
const citadelRelayRooms=[47,55,61],citadelConsole={x:755,y:435,w:35,h:50};
let coworkerRepaired=false,coworkerRepairTimer=0,citadelEntered=false,citadelLiftTarget=null,citadelLiftTick=0,citadelRelays=[false,false,false],citadelSurveyed=false,citadelLoot=Array(6).fill(false);
const citadelCacheRooms=[46,49,54,56,59,61];
const citadelCaches=citadelCacheRooms.map((id,i)=>{const p=citadelZones[id-43].platforms.filter(p=>p.y<485&&!p.citadelLift)[1];return {room:id,x:p.x+p.w/2-13,y:p.y-30,w:26,h:30,reward:15+i*2};});
const citadelEnemyTypes=[{name:'輻射鐘盾衛',hp:4,color:'#718b79'},{name:'失控報時哨',hp:4,color:'#a18b61'},{name:'裂翼鳴鐘機',hp:3,color:'#8b819c'},{name:'狂焰投斧兵',hp:4,color:'#bc774b'},{name:'染疫馭鴉師',hp:4,color:'#687e9b'},{name:'爐背噴焰兵',hp:5,color:'#a65e3e'},{name:'迴羽獵手',hp:3,color:'#687991'}];
const citadelShots=[];
const citadelArenaSpecs=[
  {room:63,parent:47,name:'熔冠督軍',roomName:'熔冠爐心',kind:'flame',hp:32,reward:40,gate:{x:475,y:280,w:48,h:75},lines:['熔冠督軍：「滾開！我的核心……停不下來！」','主角：「這不是你的怒火，是輻射。」','督軍舉起熔爐巨錘，爐門隨之封閉。']},
  {room:64,parent:58,name:'夜羽守望者',roomName:'夜羽迴廊',kind:'raven',hp:26,reward:45,gate:{x:440,y:260,w:48,h:75},lines:['夜羽守望者：「退後……別讓羽影碰到你。」','主角：「霧羽說過，你們不會傷害旅人。」','守望者的鏡頭閃出綠光，羽影忽然失控。']}
];
const citadelChallengePlatforms=[{x:0,y:485,w:960,h:55},{x:160,y:385,w:140,h:18},{x:660,y:385,w:140,h:18}];
for(const arena of citadelArenaSpecs)roomPlatforms[arena.room]=citadelChallengePlatforms.map(p=>({...p}));
const citadelGauntletSpecs=[
  {room:65,parent:52,name:'爐街防衛戰',kind:'flame',reward:30,gate:{x:440,y:260,w:48,h:75},waves:[[{type:3,x:650}],[{type:0,x:300},{type:3,x:720}],[{type:0,x:310},{type:3,x:740},{type:5,x:560}]]},
  {room:66,parent:56,name:'夜羽護送戰',kind:'raven',reward:35,gate:{x:735,y:330,w:48,h:75},waves:[[{type:4,x:650}],[{type:4,x:350},{type:2,x:730}],[{type:6,x:300},{type:4,x:720},{type:2,x:540}]]}
];
for(const arena of citadelGauntletSpecs)roomPlatforms[arena.room]=citadelChallengePlatforms.map(p=>({...p}));
let citadelGauntletCleared=[false,false];
function isCitadelGauntlet(){return room===65||room===66;}
function isCitadelEnemyRoom(){return isCitadelRoom()||isCitadelGauntlet();}
function citadelGauntletActive(){return isCitadelGauntlet()&&!citadelGauntletCleared[room-65];}
function citadelChallengeSpec(){return isCitadelArena()?citadelArenaSpec():citadelGauntletSpecs[room-65];}
let citadelBossDefeated=[false,false],citadelArenaIntroIndex=0;
const citadelArenaBoss={x:660,y:371,w:101,h:114,health:32,maxHealth:32,irradiated:true,state:'idle',timer:65,phase:1,move:'slam',attackIndex:0,direction:-1,vy:0,flash:0,musicTick:0,combo:0,targetX:400,targetY:443,blinkX:660};
const citadelBossHazards=[];
function isCitadelArena(){return room===63||room===64;}
function isCitadelArea(){return isCitadelRoom()||isCitadelArena()||isCitadelGauntlet();}
function citadelArenaSpec(){return citadelArenaSpecs[room-63];}
function citadelArenaIntroActive(){return isCitadelArena()&&!citadelBossDefeated[room-63]&&citadelArenaIntroIndex<3;}
function citadelArenaActive(){return isCitadelArena()&&(!citadelBossDefeated[room-63]||bossRematchRoom===room)&&!citadelArenaIntroActive()&&citadelArenaBoss.health>0;}
function citadelArenaVulnerable(){return citadelArenaActive()&&citadelArenaBoss.state!=='blink';}
function resetCitadelArena(){
  citadelBossHazards.length=0;citadelArenaIntroIndex=0;
  if(!isCitadelArena())return;
  const spec=citadelArenaSpec(),raven=spec.kind==='raven';
  Object.assign(citadelArenaBoss,{x:660,y:raven?419:371,w:raven?48:101,h:raven?66:114,health:citadelBossDefeated[room-63]?0:spec.hp,maxHealth:spec.hp,state:citadelBossDefeated[room-63]?'defeated':'idle',timer:65,phase:1,move:raven?'flock':'slam',attackIndex:0,direction:-1,vy:0,flash:0,musicTick:0,combo:0,targetX:400,targetY:443,blinkX:660});
}
// Region 6 appends room IDs so earlier saves and challenge rooms keep their indices.
const aerialZones=[
  {name:'雲端月台',kind:'station',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:420,y:340,w:125,h:18},{x:690,y:405,w:140,h:18}],enemies:[]},
  {name:'斷軌棧道',kind:'bridge',platforms:[{x:0,y:485,w:310,h:55},{x:460,y:485,w:500,h:55},{x:180,y:405,w:115,h:18},{x:475,y:390,w:120,h:18},{x:700,y:325,w:125,h:18}],enemies:[{type:0,x:635},{type:2,x:390}]},
  {name:'冷凝管廊',kind:'pipes',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:410,y:335,w:140,h:18},{x:680,y:400,w:125,h:18}],enemies:[{type:0,x:350},{type:1,x:720}]},
  {name:'風輪升井',kind:'lift',platforms:[{x:0,y:485,w:300,h:55},{x:450,y:485,w:200,h:55},{x:780,y:485,w:180,h:55},{x:170,y:405,w:140,h:18},{x:435,y:405,w:115,h:18,aerialLift:true,direction:-1},{x:650,y:335,w:130,h:18}],enemies:[{type:1,x:525},{type:2,x:700}]},
  {name:'雙塔信號站',kind:'signal',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:380,y:335,w:140,h:18},{x:680,y:390,w:120,h:18}],enemies:[{type:0,x:385},{type:1,x:710}]},
  {name:'避風候車室',kind:'shelter',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:445,y:330,w:125,h:18},{x:685,y:385,w:140,h:18}],enemies:[]},
  {name:'碎晶貨場',kind:'cargo',platforms:[{x:0,y:485,w:265,h:55},{x:385,y:485,w:240,h:55},{x:755,y:485,w:205,h:55},{x:175,y:405,w:110,h:18},{x:415,y:345,w:170,h:18},{x:665,y:400,w:120,h:18}],enemies:[{type:0,x:440},{type:1,x:800},{type:2,x:600}]},
  {name:'逆風高架',kind:'bridge',platforms:[{x:0,y:485,w:340,h:55},{x:490,y:485,w:470,h:55},{x:170,y:405,w:180,h:18},{x:435,y:350,w:115,h:18},{x:680,y:405,w:140,h:18}],enemies:[{type:0,x:600},{type:2,x:420}]},
  {name:'西側調壓塔',kind:'signal',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:380,y:335,w:130,h:18},{x:590,y:265,w:125,h:18},{x:770,y:335,w:135,h:18}],enemies:[{type:0,x:360},{type:1,x:735},{type:2,x:550}]},
  {name:'封存調度室',kind:'archive',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:415,y:350,w:140,h:18},{x:710,y:405,w:120,h:18}],enemies:[]},
  {name:'霜封維修庫',kind:'workshop',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:400,y:335,w:130,h:18},{x:680,y:345,w:140,h:18}],enemies:[{type:0,x:400},{type:1,x:720},{type:2,x:560}]},
  {name:'天纜試驗場',kind:'trial',platforms:[{x:0,y:485,w:170,h:55},{x:290,y:390,w:110,h:18},{x:540,y:310,w:110,h:18},{x:790,y:390,w:170,h:18},{x:790,y:485,w:170,h:55}],enemies:[]},
  {name:'末班守線戰',kind:'gauntlet',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:385,w:140,h:18},{x:650,y:385,w:140,h:18}],enemies:[]},
  {name:'終端記憶列車',kind:'rush',platforms:[{x:0,y:485,w:960,h:55},{x:160,y:385,w:140,h:18},{x:660,y:385,w:140,h:18}],enemies:[]}
];
for(let i=0;i<aerialZones.length;i++)roomPlatforms[67+i]=aerialZones[i].platforms;
const aerialEnemyTypes=[{name:'鏽軌輪刃兵',hp:4,color:'#789aa7'},{name:'冷凝投針手',hp:4,color:'#8faabd'},{name:'裂翼巡軌蜂',hp:3,color:'#a5b3bb'}];
const aerialEdges=[[67,68],[68,69],[69,70],[70,71],[72,73],[73,74],[74,75],[75,76],[67,72],[69,74],[70,75],[71,76],[69,77],[74,78],[73,79],[76,80]];
const aerialSideSpecs=[{room:77,parent:69,gate:{x:440,y:260,w:48,h:75}},{room:78,parent:74,gate:{x:465,y:275,w:48,h:75}},{room:79,parent:73,gate:{x:530,y:270,w:48,h:75}},{room:80,parent:76,gate:{x:735,y:330,w:48,h:75}}];
const aerialGauntletWaves=[[{type:0,x:350},{type:1,x:720}],[{type:0,x:300},{type:1,x:710},{type:2,x:530}],[{type:0,x:270},{type:0,x:680},{type:1,x:760},{type:2,x:500}]];
const aerialWarmthParts=[{room:77,x:735,y:315,w:22,h:28},{room:78,x:850,y:355,w:22,h:28},{room:75,x:640,y:235,w:22,h:28}];
const aerialTrialGoal={x:840,y:348,w:45,h:42};
const aerialRelayRooms=[71,75],aerialConsole={x:615,y:435,w:36,h:50};
const aerialJet={x:535,y:395,w:38,h:90};
const aerialZiplines=[{room:68,x1:240,y1:345,x2:760,y2:265},{room:73,x1:230,y1:345,x2:715,y2:340},{room:74,x1:325,y1:345,x2:735,y2:345},{room:78,x1:110,y1:425,x2:340,y2:330},{room:78,x1:340,y1:330,x2:590,y2:250},{room:78,x1:590,y1:250,x2:850,y2:330},{room:89,x1:240,y1:345,x2:620,y2:185}];
let aerialZiplineRide=null;
const aerialCaches=[{room:68,x:745,y:295,w:26,h:30,reward:20},{room:70,x:475,y:235,w:26,h:30,reward:25},{room:73,x:465,y:315,w:26,h:30,reward:25}];
let aerialEntered=false,aerialRelays=[false,false],aerialArchiveRead=false,aerialLoot=[false,false,false],aerialWarmthQuest=0,aerialParts=[false,false,false],aerialTrialCleared=false,aerialGauntletCleared=false;
function isAerialRoom(){return room>=67&&room<=80;}
const iceTowerNames=['冰封塔基','交替霜閘','碎冰齒輪室','風蝕中繼層','升降冰井','天纜斷層','雲頂冰廊','逆流霜輪','斷橋天針','冰冠核心'];
const iceTowerLevels=iceTowerNames.map((name,i)=>{
  const safe=[0,3,6].includes(i),floor=safe?[{x:0,y:485,w:960,h:55}]:[{x:0,y:485,w:190,h:55},{x:790,y:485,w:170,h:55}];
  const steps=[{x:170,y:405,w:120,h:18},{x:360,y:330,w:115,h:18},{x:550,y:255,w:120,h:18},{x:750,y:180,w:150,h:18}];
  if(i===0){steps[1].y=335;steps[2].y=265;steps[3].y=195;}
  if(i===3){steps[0].x=150;steps[1].x=345;steps[3].y=190;}
  if(i===6){steps[0].w=140;steps[1].y=340;steps[2].y=265;steps[3].y=200;}
  if(i===9){steps[1].x=365;steps[1].w=100;steps[2].x=560;steps[2].w=100;steps[3].x=825;steps[3].w=110;}
  if(i===2||i===9)for(const p of steps.slice(1,3))Object.assign(p,{crumble:true,standTime:0,hidden:0});
  if(i===7){steps[1].x=365;steps[1].w=110;steps[2].x=565;steps[2].w=110;}
  if(i===8){steps[0].w=110;steps[1].x=370;steps[1].y=325;steps[1].w=95;steps[2].x=580;steps[2].y=250;steps[2].w=105;steps[3].x=785;steps[3].y=175;steps[3].w=130;}
  if(i===4)Object.assign(steps[1],{towerLift:true,baseY:330,direction:-1});
  if(i===5){steps.splice(1,1);steps[1].y=245;steps[2].y=175;}
  const platforms=[...floor,...steps],top=steps[steps.length-1],jets=[];
  if([1,4,7,9].includes(i)){const p=steps[1];jets.push({x:p.x+45,y:p.y-82,w:30,h:82,baseY:p.y,offset:0});}
  if([1,7,8,9].includes(i)){const p=steps[2];jets.push({x:p.x+45,y:p.y-82,w:30,h:82,baseY:p.y,offset:120});}
  const gears=i===2?[{x:530,y:265,rx:35,ry:0,r:21}]:i===5?[{x:440,y:320,rx:0,ry:64,r:20}]:i===7?[{x:510,y:290,rx:0,ry:45,r:18}]:i===8?[{x:535,y:290,rx:0,ry:50,r:18}]:i===9?[{x:740,y:220,rx:25,ry:0,r:20}]:[];
  const hint=['連續跳躍向上，確認每一塊落腳點。','霜閘亮起橘色預警，等噴流熄滅後再通過。','碎冰停留太久會崩落，提早起跳接衝刺；綠色齒輪可下劈。','在中繼平台調整節奏，下一段將搭升降台上行。','搭乘升降平台，看準冷凝噴流的空檔繼續跳躍。','等霜輪移開後搭滑索，抵達終點再跳向高台。','雲層遮住了下方的路，先確認下一塊落腳點。','提早起跳，再衝刺越過逆流霜輪。','窄橋之間提早起跳，用衝刺補足距離。','持續移動穿過碎冰與霜閘，末段跳躍接衝刺跨過長缺口。'][i];
  return {name,safe,hint,platforms,jets,gears,gate:{x:top.x+48,y:top.y-70,w:48,h:70}};
});
for(let i=0;i<10;i++)roomPlatforms[84+i]=iceTowerLevels[i].platforms;
roomPlatforms[94]=[{x:0,y:485,w:960,h:55},{x:180,y:405,w:140,h:18},{x:650,y:390,w:155,h:18}];
const iceTowerPogo={room:86,x:465,y:390,w:54,h:18,flash:0};
let iceTowerEntered=false,iceTowerReached=0,iceTowerCleared=false,region7Entered=false,iceTowerTicks=0;
function isIceTower(){return room>=84&&room<=93;}
function isIceRoute(){return isIceTower();}
function iceTowerLevel(){return iceTowerLevels[room-84];}
function towerJetState(jet){const tick=(iceTowerTicks+jet.offset)%240;return tick>=160&&tick<205?'active':tick>=130&&tick<160?'warning':'idle';}
function towerGearPose(gear){return {x:gear.x+Math.sin(iceTowerTicks*.032)*gear.rx,y:gear.y+Math.sin(iceTowerTicks*.035)*gear.ry};}
function resetIceTowerProgress(){resetMainCityProgress();resetUnderworldProgress();iceTowerEntered=false;iceTowerReached=0;iceTowerCleared=false;region7Entered=false;iceTowerTicks=0;towerCheckpoints.forEach(c=>c.station.activated=false);}
function resetIceTowerRoom(){
  iceTowerTicks=0;iceTowerPogo.flash=0;if(!isIceTower())return;
  for(const p of roomPlatforms[room]){if(p.crumble){p.standTime=0;p.hidden=0;}if(p.towerLift){p.y=p.baseY;p.direction=-1;}}
}
function activateTowerLanding(){
  const checkpoint=towerCheckpoints.find(c=>c.room===room);
  if(checkpoint&&!checkpoint.station.activated){checkpoint.station.activated=true;activeCheckpoint=checkpoint.id;health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;saveProgress();logMessage=checkpoint.name+'已啟動，生命與蒸汽已補滿。';logTimer=210;}
}
function enterIceTower(){
  if(!aerialArchiveRead){logMessage='先讀取調度室的殘頁，找出冰塔艙門的路線。';logTimer=200;return;}
  if(!bossRushCleared){logMessage='冰塔的鎖還未解除。先完成終端記憶列車的三位 Boss 連戰。';logTimer=230;return;}
  iceTowerEntered=true;changeRoom(84);Object.assign(player,{x:105,y:443,vx:0,vy:0,grounded:true,facing:1});activateTowerLanding();saveProgress();
  logMessage='霜冠冰塔：連續攀登十層，到塔頂尋找第七區的道路。';logTimer=260;
}
function spawnIceTowerTop(){const gate=iceTowerLevel().gate;Object.assign(player,{x:gate.x+5,y:gate.y+gate.h-player.h,vx:0,vy:0,grounded:true,facing:-1});}
function climbIceTower(){
  if(room===93){
    const first=!iceTowerCleared;iceTowerCleared=true;region7Entered=true;if(first)money=Math.min(999999,money+60);
    changeRoom(94);Object.assign(player,{x:105,y:443,vx:0,vy:0,grounded:true,facing:1});activateTowerLanding();saveProgress();
    logMessage=first?'冰冠核心通過！獲得 60 幣，抵達第七區邊境。':'穿過塔頂，回到第七區邊境。';logTimer=280;return;
  }
  const next=room+1;iceTowerReached=Math.max(iceTowerReached,next-84);changeRoom(next);Object.assign(player,{x:105,y:443,vx:0,vy:0,grounded:true,facing:1});activateTowerLanding();saveProgress();logMessage=iceTowerLevel().hint;logTimer=240;
}
function retryIceTower(message='回到本層起點，觀察機關節奏再試一次。'){
  clearStoryInputs();resetIceTowerRoom();aerialZiplineRide=null;Object.assign(player,{x:70,y:443,vx:0,vy:0,grounded:true,facing:1});invulnerability=Math.max(invulnerability,60);logMessage=message;logTimer=200;
}
function hurtIceTower(sourceX){
  if(invulnerability>0||deathTimer>0||gameOver)return;
  hurtPlayer(sourceX,true);if(health>0)retryIceTower('碰到冰塔機關，返回本層起點。');
}
function updateIceTower(){
  iceTowerTicks++;if(iceTowerPogo.flash>0)iceTowerPogo.flash--;
  const level=iceTowerLevel();
  for(const p of level.platforms){
    const standing=player.grounded&&Math.abs(player.y+player.h-p.y)<.01&&player.x+player.w>p.x&&player.x<p.x+p.w;
    if(p.crumble){if(p.hidden>0)p.hidden--;else {p.standTime=standing?p.standTime+1:0;if(p.standTime>=35){p.hidden=150;p.standTime=0;player.grounded=false;}}}
    if(p.towerLift){const oldY=p.y;p.y+=p.direction*1.05;if(p.y<=285||p.y>=355){p.y=Math.max(285,Math.min(355,p.y));p.direction*=-1;}if(standing)player.y+=p.y-oldY;}
  }
  for(const jet of level.jets){const lift=level.platforms.find(p=>p.towerLift&&jet.x>=p.x&&jet.x<p.x+p.w);jet.y=(lift?lift.y:jet.baseY)-jet.h;if(towerJetState(jet)==='active'&&overlaps(player,jet))hurtIceTower(jet.x+15);}
  for(const gear of level.gears){const p=towerGearPose(gear),x=Math.max(player.x,Math.min(p.x,player.x+player.w)),y=Math.max(player.y,Math.min(p.y,player.y+player.h));if(Math.hypot(p.x-x,p.y-y)<gear.r)hurtIceTower(p.x);}
  if(room===86&&iceTowerPogo.flash===0&&overlaps(player,iceTowerPogo))hurtIceTower(iceTowerPogo.x+27);
}
function interactIceRoute(){
  const station=nearbyStation();if(station){health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;activeCheckpoint=station.id;saveProgress();logMessage='冰塔休息完畢。G 傳送，I 更換裝備。';logTimer=170;return;}
  if(room===94){
    if(overlaps(player,exitDoor)){changeRoom(93);spawnIceTowerTop();return;}
    logMessage=Math.abs(player.x-550)<65?'女同事：「終於爬上來了……」 主角：「站穩。風還沒停。」':'第七區邊境的霧散開了一線，遠處鐵橋仍被冰封。';logTimer=270;return;
  }
  if(overlaps(player,iceTowerLevel().gate)){climbIceTower();return;}
  if(overlaps(player,exitDoor)){const previous=room-1;if(room===84){changeRoom(76);Object.assign(player,{x:850,y:443,vx:0,vy:0,grounded:true});}else{changeRoom(previous);spawnIceTowerTop();}return;}
  if(startAerialZipline())return;
  logMessage='向上跳躍攀登；橘色滑索按 E，觀察霜閘預警後再前進。T 重試本層。';logTimer=230;
}
// Region 7: eight streets, eight functional rooms and one city rest station.
const mainCityDistricts=[
 {name:'城門驛區',color:'#a3bac6',rooms:[['王城旅遊店','travel','提供主城地圖與高橋路線；城門休息站可整備與傳送。']]},
 {name:'黃銅市集',color:'#deb67c',rooms:[['王城補給店','general','販售修理包與蒸汽補給。']]},
 {name:'織霧衣巷',color:'#c9a2be',rooms:[['縫霧衣服店','clothes','頭飾、身體服裝、臉飾、鞋靴與披風，兩人分別搭配。']]},
 {name:'星屑遊樂街',color:'#b6b0df',rooms:[['星屑抓娃娃店','claw','光標進入綠色區域時，選擇想抓的娃娃。']]},
 {name:'夜鐘樂街',color:'#c6bd91',rooms:[['夜鐘唱片店','music','轉動唱機，切換三首王城旋律。']]},
 {name:'齒輪遊戲街',color:'#9ab8a9',rooms:[['齒輪節拍店','arcade','跟著四次節拍按 E，命中三次以上可獲首次獎勵。']]},
 {name:'信使街區',color:'#9fb8d3',rooms:[['暖燈信件店','mail','有鐘樓鎮寄來的信。靠近櫃檯按 E 閱讀。']]},
 {name:'王冠上城',color:'#bcb3d7',rooms:[['王城練習場','practice','練習近戰、下刺與跳躍；右側街口通往城際高橋。']]}
];
// Keep stable room IDs so existing saves can retain discoveries and story flags.
const mainCityRooms=Array(48).fill(null);
mainCityDistricts.forEach((district,d)=>{
 const hub=94+d*6;mainCityRooms[d*6]={name:district.name,kind:'street',district:d,hub,offset:0,text:'沿金色主線路標可前往城際高橋。'};
 district.rooms.forEach(([name,kind,text],i)=>mainCityRooms[d*6+i+1]={name,kind,text,district:d,hub,offset:i+1});
});
mainCityRooms[47]={name:'城際高橋',kind:'bridge',district:7,hub:136,offset:0,text:'兩人踏上了通往城外的高橋。'};
for(let i=0;i<48;i++){
 const spec=mainCityRooms[i];
 roomPlatforms[94+i]=!spec?[]:spec.kind==='street'?[{x:0,y:485,w:960,h:55},{x:180,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}]:spec.kind==='bridge'?[{x:0,y:485,w:360,h:55},{x:360,y:485,w:270,h:55,cityBridge:true,hidden:0},{x:630,y:485,w:330,h:55}]:[{x:0,y:485,w:960,h:55},{x:190,y:405,w:140,h:18},{x:590,y:365,w:180,h:18}];
}
roomPlatforms[137][2]={x:760,y:335,w:150,h:18};
const mainCityEdges=[[0,1],[1,2],[2,3],[4,5],[5,6],[6,7],[0,4],[1,5],[2,6],[3,7]];
let cityLoot=Array(48).fill(false),cityNotes=Array(48).fill(false),cityTalks=Array(48).fill(0),citySurveyed=false,cityMusicTrack=0,cityTicks=0,cityMapDetail=false,cityMapDistrict=0;
function isMainCity(){return room>=94&&room<=141;}
function cityRoomSpec(){return mainCityRooms[room-94];}
function cityDoor(index,d=cityRoomSpec().district){return {x:455,y:405,w:44,h:80};}
function cityDownGate(d=cityRoomSpec().district){return {x:d===0?210:840,y:405,w:42,h:80};}
function cityNeighbor(direction){const d=cityRoomSpec().district,target=d+({left:-1,right:1,up:-4,down:4}[direction]);return mainCityEdges.some(([a,b])=>a===d&&b===target||b===d&&a===target)?target:null;}
function cityBridgeRoute(d=cityRoomSpec().district){
 const queue=[[d]],seen=new Set([d]);
 while(queue.length){const path=queue.shift(),last=path[path.length-1];if(last===7)return path;
  for(const [a,b] of mainCityEdges){const next=a===last?b:b===last?a:null;if(next!==null&&!seen.has(next)){seen.add(next);queue.push([...path,next]);}}
 }
 return [];
}
function cityStoryGuide(){
 const spec=cityRoomSpec();
 if(underworldCompleted)return mechanicalArchiveRead?'機械之城密令已取得 · C 切換角色': '新道路：王冠上城中央升降梯 E → 機械之城';
 if(bridgeCollapsed)return '主線：城際高橋的左岸按 E，返回沉星深井';
 if(spec.kind==='bridge')return '主線：向右走上裂橋，與女同事一起過橋';
 if(spec.kind!=='street')return '主線：左門返回街道，沿金色路標前往城際高橋';
 const path=cityBridgeRoute();if(path.length<2)return '主線 → 城際高橋 · 右側出口按 E';
 const delta=path[1]-path[0],direction=delta===1?'右側街口':delta===-1?'左側街口':delta===4?'右下通道':'右側高台';
 return '主線 '+(delta===1?'→':delta===-1?'←':delta===4?'↓':'↑')+' '+mainCityDistricts[path[1]].name+' · '+direction+' E';
}
function cityStoryGate(){
 if(cityRoomSpec().kind!=='street')return null;
 const path=cityBridgeRoute(),delta=path.length>1?path[1]-path[0]:1;
 return delta===1?{x:907,y:405,w:46,h:80}:delta===-1?{x:5,y:405,w:48,h:80}:delta===4?cityDownGate():{x:725,y:310,w:48,h:80};
}
let cityPracticeHits=0,cityPracticeFlash=0,cityRhythmTicks=-1,cityRhythmHits=0,cityRhythmLastBeat=-1;
const cityPracticeDummy={x:650,y:420,w:35,h:65};
function startCityRhythm(){clearStoryInputs();cityRhythmTicks=0;cityRhythmHits=0;cityRhythmLastBeat=-1;}
function cityBeatPeriod(){return [60,48,38][cityArcadeLevel];}
function hitCityRhythm(){const period=cityBeatPeriod(),beat=Math.round((cityRhythmTicks-period/2)/period),window=[10,8,6][cityArcadeLevel];if(beat>=0&&beat<4&&Math.abs(cityRhythmTicks-(period/2+beat*period))<=window&&beat!==cityRhythmLastBeat){cityRhythmHits++;cityRhythmLastBeat=beat;playSound(660,.1,'triangle',880);}else playSound(110,.07,'sine',90);}
function updateCityRhythm(){cityRhythmTicks++;const period=cityBeatPeriod();if(cityRhythmTicks%period===period/2)playSound(440,.1,'triangle',440);if(cityRhythmTicks<period*4+5)return;cityRhythmTicks=-1;const first=cityRhythmHits>=3&&!cityArcadeRewards[cityArcadeLevel],prize=[10,15,20][cityArcadeLevel]+(cityNight()?5:0);cityRhythmBest[cityArcadeLevel]=Math.max(cityRhythmBest[cityArcadeLevel],cityRhythmHits);if(first){cityArcadeRewards[cityArcadeLevel]=true;if(cityArcadeLevel===0)cityLoot[31]=true;money=Math.min(999999,money+prize);}saveProgress();logMessage='節拍挑戰：命中 '+cityRhythmHits+'/4'+(first?'，首次達標獲得 '+prize+' 幣！':cityRhythmHits>=3?'！表現很好。':'。櫃檯 E 再試一次。');logTimer=240;}
function drawCityRhythm(){ctx.fillStyle='rgba(14,24,34,.96)';ctx.fillRect(140,150,680,300);ctx.textAlign='center';ctx.fillStyle='#e6d2a8';ctx.font='bold 24px sans-serif';ctx.fillText('齒輪節拍 · '+['舒緩','快板','急奏'][cityArcadeLevel],480,202);ctx.font='16px sans-serif';ctx.fillText('光點到達中央時按 E · 四拍命中三拍可達標',480,240);ctx.fillStyle='#324950';ctx.fillRect(230,290,500,24);const half=[10,8,6][cityArcadeLevel]/cityBeatPeriod()*500;ctx.fillStyle='#a7d6aa';ctx.fillRect(480-half,285,half*2,34);ctx.fillStyle='#f7d58e';ctx.beginPath();ctx.arc(230+(cityRhythmTicks%cityBeatPeriod())/cityBeatPeriod()*500,302,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d5e6da';ctx.fillText('命中 '+cityRhythmHits+'/4 · 最佳 '+cityRhythmBest[cityArcadeLevel]+'/4'+(cityNight()?' · 夜場首次獎金 +5':''),480,365);ctx.font='14px sans-serif';ctx.fillText('Esc 離開遊戲',480,418);}
function resetMainCityProgress(){resetCityShopProgress();cityRhythmTicks=-1;cityPracticeHits=cityPracticeFlash=0;cityLoot=Array(48).fill(false);cityNotes=Array(48).fill(false);cityTalks=Array(48).fill(0);citySurveyed=false;cityMusicTrack=0;cityMapDetail=false;cityMapDistrict=0;cityCheckpoints.forEach(c=>c.station.activated=false);}
function resetMainCityRoom(){cityTicks=0;cityRhythmTicks=-1;cityPracticeHits=cityPracticeFlash=0;cityPracticeTimer=cityPracticeDownHits=0;if(room===141){const bridge=roomPlatforms[141].find(p=>p.cityBridge);bridge.hidden=bridgeCollapsed?999999:0;}}
function moveMainCity(direction){
 if(cityRoomSpec().district===0&&direction==='left'){changeRoom(93);spawnIceTowerTop();return;}
 if(cityRoomSpec().district===7&&direction==='right'){changeRoom(141);logMessage='女同事：「出口就在橋的另一邊。一起走吧。」向右走上高橋，劇情會自動開始。';logTimer=300;return;}
 const target=cityNeighbor(direction);if(target===null){logMessage='這條街在此轉成小巷。查看地圖尋找其他街區。';logTimer=180;return;}
 changeRoom(94+target*6);
 if(direction==='down')Object.assign(player,{x:735,y:348,vx:0,vy:0,grounded:true});
 if(direction==='up')Object.assign(player,{x:cityDownGate().x+5,y:443,vx:0,vy:0,grounded:true});
}
function updateMainCity(){
 cityWorldTicks=(cityWorldTicks+1)%21600;if(cityRoomSpec().kind==='street'&&cityErrands[1]===1&&!cityWeatherSeen[cityWeather()]){cityWeatherSeen[cityWeather()]=true;saveProgress();}
 if(cityPracticeTimer>0){cityPracticeTimer--;if((cityPracticeMode===0&&cityPracticeHits>=6)||(cityPracticeMode===1&&cityPracticeDownHits>=3)){cityPracticeTimer=0;if(!cityPracticeRewards[cityPracticeMode]){cityPracticeRewards[cityPracticeMode]=true;money+=cityPracticeMode===0?20:30;saveProgress();}logMessage='練習挑戰完成！首次獎勵已領取。';logTimer=200;}else if(cityPracticeTimer===0){logMessage='練習時間到，靠近櫃檯按 E 再挑戰。';logTimer=180;}}
 cityTicks++;if(cityPracticeFlash>0)cityPracticeFlash--;const checkpoint=cityCheckpoints.find(c=>c.room===room);
 if(checkpoint&&!checkpoint.station.activated&&overlaps(player,checkpoint.station)){checkpoint.station.activated=true;activeCheckpoint=checkpoint.id;health=playerMaxHealth();steam=3;saveProgress();logMessage=checkpoint.name+'休息傳送站已啟動。';logTimer=190;}
 if(room===141&&!bridgeCollapsed&&player.x+player.w>=400)beginCityBridgeFall();
}
function interactMainCity(){
 const spec=cityRoomSpec(),i=room-94,station=nearbyStation();
 if(station){health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;activeCheckpoint=station.id;saveProgress();logMessage='主城休息完畢。G 傳送，I 更換裝備。';logTimer=170;return;}
 if(spec.kind==='street'){
  if(spec.district===7&&overlaps(player,mechanicalCityLift)){enterMechanicalCity();return;}
  if(overlaps(player,exitDoor)){moveMainCity('left');return;}
  if(overlaps(player,door)){moveMainCity('right');return;}
  if(cityNeighbor('up')!==null&&overlaps(player,{x:725,y:310,w:48,h:80})){moveMainCity('up');return;}
  if(cityNeighbor('down')!==null&&overlaps(player,cityDownGate())){moveMainCity('down');return;}
  if(overlaps(player,cityDoor(0))){changeRoom(spec.hub+1);return;}
  logMessage=cityStoryGuide();logTimer=240;return;
 }
 if(spec.kind==='bridge'&&overlaps(player,exitDoor)){changeRoom(136);Object.assign(player,{x:850,y:443,vx:0,vy:0,grounded:true});return;}
 if(overlaps(player,exitDoor)){const back=cityDoor(spec.offset-1,spec.district);changeRoom(spec.hub);Object.assign(player,{x:back.x+7,y:443,vx:0,vy:0,grounded:true});return;}
 if(spec.kind==='bridge'){
  if(bridgeCollapsed&&Math.abs(player.x-180)<70){enterUnderworldAgain();return;}
  if(!bridgeCollapsed&&player.x>=330){beginCityBridgeFall();return;}
  logMessage=cityStoryGuide();logTimer=220;return;
 }
 if(spec.kind==='practice'&&Math.abs(player.x-350)<45){cityPracticeMode=1-cityPracticeMode;cityPracticeTimer=0;logMessage=cityPracticeMode?'練習模式：10 秒內下劈命中 3 次。':'練習模式：10 秒內近戰命中 6 次。';logTimer=220;return;}
 if(spec.kind==='arcade'&&Math.abs(player.x-350)<45){cityArcadeLevel=(cityArcadeLevel+1)%3;logMessage='節拍難度：'+['舒緩','快板','急奏'][cityArcadeLevel]+'，首次獎勵 '+[10,15,20][cityArcadeLevel]+' 幣。';logTimer=220;return;}
 if(spec.kind==='mail'&&Math.abs(player.x-660)<45){if(!cityReplySent){if(money<5){logMessage='寄回信需要 5 幣郵資。';}else{money-=5;cityReplySent=true;saveProgress();logMessage='回信已寄出：「我很好。替我照顧好家人。」';}}else{logMessage='郵差：「小孩收到你的信，很開心！」';if(townPrizes.filter(n=>n>0).length>=3&&!cityLoot[37]){cityLoot[37]=true;money+=20;saveProgress();logMessage='集齊三款玩偶，郵差送來 20 幣的收藏獎勵！';}}logTimer=240;return;}
 const object={x:495,y:420,w:100,h:65};
 if(!overlaps(player,{x:object.x-25,y:object.y,w:object.w+50,h:object.h})){logMessage=spec.text;logTimer=230;return;}
 if(['general','clothes','claw'].includes(spec.kind)){openTownShop({id:spec.kind});return;}
 if(spec.kind==='travel'){citySurveyed=true;cityNotes[i]=true;saveProgress();openTownShop({id:'travel'});logMessage='旅遊店：地圖、旅程委託與路線指引。';}
 else if(spec.kind==='mail'){const letters=['小孩的信：「我很好！等你回來，要說冒險的故事給我聽！」','父母的信：「謝謝你照顧孩子。累了就回來，家裡留著燈。」','鐵匠的信：「工具還順手嗎？帶著同伴平安回來。」'];logMessage=letters[cityTalks[i]%letters.length];cityTalks[i]++;cityNotes[i]=true;saveProgress();}
 else if(spec.kind==='practice'){cityPracticeHits=cityPracticeDownHits=0;cityPracticeTimer=600;logMessage=cityPracticeMode?'下劈挑戰：10 秒內命中 3 次，首次 30 幣。':'連擊挑戰：10 秒內命中 6 次，首次 20 幣。';}
 else if(spec.kind==='arcade'){startCityRhythm();return;}
 else if(spec.kind==='music'){saveProgress();openTownShop({id:'records'});logMessage='唱片櫃：試聽與收藏六首王城旋律。';}
 else {cityNotes[i]=true;cityTalks[i]++;saveProgress();logMessage=spec.kind==='gallery'?'目前收藏玩偶：'+townPrizes.reduce((a,b)=>a+b,0)+' 個。'+spec.text:spec.text;}
 logTimer=280;
}

// Region 8 begins with the broken city bridge and the colleague's solo route.
const underworldZones=[
 {name:'墜橋殘骸',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]},
 {name:'斷鏈管廊',platforms:[{x:0,y:485,w:330,h:55},{x:430,y:485,w:530,h:55},{x:180,y:405,w:140,h:18},{x:450,y:335,w:130,h:18},{x:700,y:405,w:130,h:18}],enemies:[{type:0,x:220},{type:1,x:700}]},
 {name:'回聲齒庭',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:390,y:335,w:140,h:18},{x:660,y:385,w:140,h:18}],enemies:[{type:0,x:400},{type:2,x:650}]},
 {name:'輕羽祭壇',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:140,h:18}],enemies:[]},
 {name:'雙層斷井',platforms:[{x:0,y:485,w:250,h:55},{x:690,y:485,w:270,h:55},{x:170,y:405,w:140,h:18},{x:430,y:245,w:110,h:18},{x:650,y:335,w:150,h:18}],enemies:[]},
 {name:'破曉泵站',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:400,y:335,w:135,h:18},{x:690,y:405,w:130,h:18}],enemies:[{type:1,x:700},{type:2,x:450}]},
 {name:'護核機庫',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:385,w:140,h:18},{x:650,y:385,w:140,h:18}],enemies:[{type:0,x:660},{type:2,x:440}]},
 {name:'歸途升降台',platforms:[{x:0,y:485,w:960,h:55},{x:180,y:405,w:140,h:18},{x:650,y:390,w:150,h:18}],enemies:[]}
];
for(let i=0;i<8;i++)roomPlatforms[142+i]=underworldZones[i].platforms;
const underworldEnemyTypes=[{name:'裂殼蟲機',hp:3,color:'#918a99'},{name:'殘光弩偶',hp:4,color:'#8ba2b0'},{name:'斷翼線蜂',hp:3,color:'#aa92a7'}];
let bridgeCollapsed=false,region8Pending=false,bridgeFallTicks=-1,underworldEntered=false,underworldCompleted=false,colleagueDoubleJump=false,underworldPower=false,underworldGuardDefeated=false,activeCharacter='robot',colleagueCombo=0,colleagueComboTimer=0;
const COLLEAGUE_HEAL_DURATION=42,COLLEAGUE_HEAL_COOLDOWN=300;
let colleagueResolve=0,colleagueHealCooldown=0,colleagueArtCooldown=0,colleagueArtQueued=false,colleagueArtActive=false,colleagueArtTimer=0,colleagueArtType='thrust',colleagueResolveAwarded=false;
let currentMeleeDamage=1;
function rewardMeleeHit(){
 if(!isColleague()){steam=Math.min(3,steam+1);return;}
 if(colleagueArtActive||colleagueResolveAwarded)return;
 colleagueResolveAwarded=true;colleagueResolve=Math.min(6,colleagueResolve+1);saveProgress();
}
function weaponDamage(art=false){return (art?2:1)+weaponLevel*.25;}
function swordStrike(target,damage){if(target.health<=0)return;const previous=currentMeleeDamage;currentMeleeDamage=weaponDamage(colleagueArtActive);try{damage();}finally{currentMeleeDamage=previous;}}
function healingDuration(){return isColleague()?COLLEAGUE_HEAL_DURATION:HEAL_DURATION;}
function healingInterrupted(){return isColleague()?'調息中斷，劍意未消耗。':'修復中斷，蒸汽未消耗。';}
function isUnderworld(){return room>=142&&room<=149;}
function isColleague(){return activeCharacter==='colleague';}
function beginCityBridgeFall(){
 if(bridgeCollapsed)return;
 bridgeCollapsed=true;region8Pending=true;bridgeFallTicks=0;clearStoryInputs();Object.assign(player,{x:450,y:443,vx:0,vy:0,grounded:false});roomPlatforms[141].find(p=>p.cityBridge).hidden=999999;saveProgress();playSound(90,.5,'sawtooth',40);
}
function updateCityBridgeFall(){
 bridgeFallTicks++;player.x=450;player.y=443+bridgeFallTicks*bridgeFallTicks*.055;shakeTimer=5;
 if(bridgeFallTicks%12===0)addSparks(430+bridgeFallTicks,475,'#d8d5c7');
 if(bridgeFallTicks>=150){region8Pending=false;bridgeFallTicks=-1;underworldEntered=true;activeCharacter='colleague';changeRoom(142);Object.assign(player,{x:150,y:443,vx:0,vy:0,grounded:true});const station=underworldCheckpoints[0];station.station.activated=true;activeCheckpoint=station.id;health=playerMaxHealth();invulnerability=90;saveProgress();logMessage='第八區・沉星深井。女同事：「這次換我找路。你先休息。」現在操控女同事。';logTimer=300;}
}
function enterUnderworldAgain(){if(!underworldEntered)return;changeRoom(142);Object.assign(player,{x:120,y:443,vx:0,vy:0,grounded:true});}
function resetUnderworldProgress(){resetResonanceProgress();resetMechanicalProgress();colleagueResolve=colleagueHealCooldown=colleagueArtCooldown=colleagueArtTimer=0;colleagueArtQueued=colleagueArtActive=false;bridgeCollapsed=false;region8Pending=false;bridgeFallTicks=-1;underworldEntered=false;underworldCompleted=false;colleagueDoubleJump=false;underworldPower=false;underworldGuardDefeated=false;activeCharacter='robot';colleagueCombo=colleagueComboTimer=0;underworldCheckpoints.forEach(c=>c.station.activated=false);}
function updateUnderworld(){
 const station=underworldCheckpoints.find(c=>c.room===room);
 if(station&&!station.station.activated&&overlaps(player,station.station)){station.station.activated=true;activeCheckpoint=station.id;health=playerMaxHealth();saveProgress();logMessage=station.name+'休息站已啟動。';logTimer=170;}
 if(room===148&&!underworldGuardDefeated&&wildEnemies.length&&wildEnemies.every(e=>e.health<=0)){underworldGuardDefeated=true;saveProgress();logMessage='護核守軍已停止運作，歸途升降台的閘門開啟了。';logTimer=220;}
}
function switchCharacter(){
 if(!prisonBeforeSwitch())return;
 if(!underworldCompleted){logMessage='先完成女同事在沉星深井的冒險，才能切換角色。';logTimer=180;prisonAfterSwitch();return;}
 activeCharacter=isColleague()?'robot':'colleague';heroAnimation.tool=0;colleagueArtQueued=colleagueArtActive=false;colleagueArtTimer=0;attackTimer=0;dashTimer=0;healTimer=0;resetIronSpear();toolProjectile.active=false;attackQueued=toolQueued=spearQueued=healQueued=dashQueued=false;colleagueCombo=colleagueComboTimer=0;saveProgress();logMessage=isColleague()?'切換為女同事：細劍、V 劍技、Q 收劍調息與二段跳。':'切換為機器人：齒輪劍、衝刺與已修復的工具。';logTimer=180;prisonAfterSwitch();
}
function interactUnderworld(){

 if(room===147&&overlaps(player,{x:725,y:325,w:48,h:80})){enterMechanicalBoss(172);return;}
 if(room===148&&overlaps(player,{x:700,y:305,w:48,h:80})){enterMechanicalBoss(173);return;}
 const station=nearbyStation();if(station){health=playerMaxHealth();activeCheckpoint=station.id;saveProgress();logMessage='在深井的燈下休息，生命已恢復。';logTimer=180;return;}
 if(room===145&&overlaps(player,{x:430,y:420,w:70,h:65})){if(!colleagueDoubleJump){colleagueDoubleJump=true;health=playerMaxHealth();underworldCheckpoints[1].station.activated=true;activeCheckpoint=underworldCheckpoints[1].id;saveProgress();logMessage='輕羽祭壇：女同事獲得二段跳！空中放開跳躍鍵，再按一次。';}else logMessage='女同事已掌握二段跳，可向右攀上雙層斷井。';logTimer=260;return;}
 if(room===147&&overlaps(player,{x:500,y:420,w:70,h:65})){underworldPower=true;saveProgress();logMessage='泵站重新供電，歸途升降台的核心穩定了。';logTimer=240;return;}
 if(room===149&&overlaps(player,{x:610,y:420,w:80,h:65})){
  if(!underworldPower||!underworldGuardDefeated||!colleagueDoubleJump){logMessage='先取得二段跳、啟動泵站，並清除護核機庫的守軍。';logTimer=220;return;}
  if(!underworldCompleted){underworldCompleted=true;money=Math.min(999999,money+80);health=playerMaxHealth();underworldCheckpoints[2].station.activated=true;activeCheckpoint=underworldCheckpoints[2].id;saveProgress();logMessage='女同事修好主角的核心。第八區完成，獲得 80 幣！現在可按 C 隨時切換兩人。';}else logMessage='升降梯已修好，右側可回到王冠上城。C 可切換角色。';logTimer=300;return;
 }
 if(overlaps(player,exitDoor)){if(room===142){if(underworldCompleted){changeRoom(141);Object.assign(player,{x:140,y:443,vx:0,vy:0,grounded:true});}else{logMessage='主角仍在燈旁休養。先往深井前方尋找出路。';logTimer=200;}}else changeRoom(room-1);return;}
 if(overlaps(player,door)){
  if(room===145&&!colleagueDoubleJump){logMessage='先靠近中央的輕羽祭壇，取得二段跳。';logTimer=180;return;}
  if(room===148&&!underworldGuardDefeated){logMessage='清除護核守軍後，前方的閘門才會開啟。';logTimer=180;return;}
  if(room===149){if(underworldCompleted){changeRoom(136);Object.assign(player,{x:100,y:443,vx:0,vy:0,grounded:true});}else{logMessage='先修好升降台核心，讓同伴恢復行動。';logTimer=200;}}else changeRoom(room+1);return;
 }
 logMessage=room===142?'主角：「……別勉強。」 女同事：「這次你等我。」':room===146?'空中再按一次跳躍，登上中央高台；女同事不使用衝刺。':'女同事握緊細劍，沿著深井的燈火前進。';logTimer=230;
}

// Region 9: an original ivory-and-brass mechanical citadel above the city.
const mechanicalZones=[
 {name:'白銅外城門',kind:'gate',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]},
 {name:'鐘律大道',kind:'avenue',platforms:[{x:0,y:485,w:350,h:55},{x:440,y:485,w:520,h:55},{x:180,y:405,w:140,h:18},{x:550,y:340,w:150,h:18}],enemies:[{type:0,x:230},{type:1,x:730}]},
 {name:'聖機升井',kind:'shaft',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:430,y:405,w:120,h:18,mechanicalLift:true,direction:-1},{x:660,y:390,w:145,h:18}],enemies:[{type:2,x:610}]},
 {name:'懸鏈配電廊',kind:'relay',platforms:[{x:0,y:485,w:960,h:55},{x:150,y:395,w:150,h:18},{x:380,y:325,w:140,h:18},{x:690,y:385,w:140,h:18}],enemies:[{type:0,x:260},{type:2,x:740}]},
 {name:'鏡鐘藏書院',kind:'library',platforms:[{x:0,y:485,w:960,h:55},{x:180,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]},
 {name:'靜機禮堂',kind:'sanctum',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]},
 {name:'禁衛齒坊',kind:'workshop',platforms:[{x:0,y:485,w:330,h:55},{x:450,y:485,w:510,h:55},{x:175,y:405,w:140,h:18},{x:430,y:345,w:120,h:18},{x:690,y:405,w:140,h:18}],enemies:[{type:0,x:220},{type:1,x:720},{type:2,x:510}]},
 {name:'雙鐘回轉井',kind:'shaft',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:440,y:405,w:120,h:18,mechanicalLift:true,direction:-1},{x:660,y:390,w:145,h:18}],enemies:[{type:0,x:730},{type:2,x:430}]},
 {name:'高冠配電橋',kind:'relay',platforms:[{x:0,y:485,w:370,h:55},{x:470,y:485,w:490,h:55},{x:200,y:395,w:150,h:18},{x:470,y:345,w:130,h:18},{x:700,y:405,w:140,h:18}],enemies:[{type:1,x:700},{type:2,x:420}]},
 {name:'機械王庭',kind:'court',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:385,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[{type:0,x:680},{type:1,x:390},{type:2,x:540}]}
];
mechanicalZones.forEach((z,i)=>roomPlatforms[150+i]=z.platforms);
const mechanicalEdges=[[150,151],[151,152],[152,153],[153,154],[155,156],[156,157],[157,158],[158,159],[150,155],[152,157],[154,159]];
const mechanicalEnemyTypes=[{name:'白銅劍衛',hp:5,color:'#c4c9bd'},{name:'鐘律弩偶',hp:4,color:'#b5b8aa'},{name:'懸鐘巡翼',hp:4,color:'#d5c89f'}];
const mechanicalCityLift={x:620,y:405,w:46,h:80};
let mechanicalEntered=false,mechanicalRelays=[false,false],mechanicalArchiveRead=false,mechanicalSurveyed=false,mechanicalTicks=0;
function isMechanicalRoom(){return room>=150&&room<=159;}
function mechanicalNeighbor(dir){const target=room+({left:-1,right:1,up:5,down:-5}[dir]);return mechanicalEdges.some(([a,b])=>a===room&&b===target||a===target&&b===room)?target:null;}
function resetMechanicalProgress(){resetPrisonProgress();resetBranches();weaponLevel=0;taskOpen=upgradeOpen=false;taskSelection=0;mechanicalHunts=0;mechanicalQuestClaimed=[false,false,false,false];mechanicalBossDefeated=[false,false];mechanicalBossHazards.length=0;mechanicalEntered=mechanicalArchiveRead=mechanicalSurveyed=false;mechanicalRelays=[false,false];mechanicalTicks=0;mechanicalCheckpoints.forEach(c=>c.station.activated=false);}
function enterMechanicalCity(){if(!underworldCompleted){logMessage='升降梯尚未連通。先完成沉星深井，讓兩人恢復行動。';logTimer=220;return;}mechanicalEntered=true;changeRoom(150);Object.assign(player,{x:100,y:443,vx:0,vy:0,grounded:true});const cp=mechanicalCheckpoints[0];cp.station.activated=true;activeCheckpoint=cp.id;saveProgress();logMessage='機械之城。白銅塔殿之上，停機的鐘仍在呼喚。';logTimer=280;}
function moveMechanical(dir){const next=mechanicalNeighbor(dir);if(next===null)return;if(next===159&&!mechanicalRelays.every(Boolean)){logMessage='王庭鐘閘未開。啟動懸鏈配電廊與高冠配電橋的兩座電鐘。';logTimer=240;return;}changeRoom(next);if(dir==='up')Object.assign(player,{x:735,y:348,vx:0,vy:0,grounded:true});if(dir==='down')Object.assign(player,{x:845,y:443,vx:0,vy:0,grounded:true});}
function updateMechanicalCity(){
 mechanicalTicks++;const cp=mechanicalCheckpoints.find(c=>c.room===room);if(cp&&!cp.station.activated&&overlaps(player,cp.station)){cp.station.activated=true;activeCheckpoint=cp.id;health=playerMaxHealth();saveProgress();logMessage=cp.name+'已啟動。';logTimer=180;}
 const lift=roomPlatforms[room].find(p=>p.mechanicalLift);if(lift){const riding=player.grounded&&Math.abs(player.y+player.h-lift.y)<1&&player.x+player.w>lift.x&&player.x<lift.x+lift.w,old=lift.y;lift.y+=lift.direction*1.2;if(lift.y<=245||lift.y>=405){lift.y=Math.max(245,Math.min(405,lift.y));lift.direction*=-1;}if(riding)player.y+=lift.y-old;}
 if([153,158].includes(room)&&mechanicalTicks%240>=165&&mechanicalTicks%240<205&&overlaps(player,{x:350,y:420,w:42,h:65}))hurtPlayer(371,true);
}
function interactMechanicalCity(){
 if(room===159&&overlaps(player,prisonEntrance)){enterResonance();return;}
 const station=nearbyStation();if(station){health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;activeCheckpoint=station.id;saveProgress();logMessage='機械殿堂整備完畢。';logTimer=180;return;}
 if(room===150&&Math.abs(player.x-520)<65){reportMechanicalQuests();return;}
 if(room===159&&overlaps(player,door)){enterMechanicalBoss(160);return;}
 if(room===158&&overlaps(player,{x:685,y:325,w:44,h:80})){enterMechanicalBoss(161);return;}
 if(room===150&&overlaps(player,exitDoor)){changeRoom(136);Object.assign(player,{x:mechanicalCityLift.x+5,y:443,vx:0,vy:0,grounded:true});return;}
 if(overlaps(player,exitDoor)&&mechanicalNeighbor('left')!==null){moveMechanical('left');return;}
 if(overlaps(player,door)&&mechanicalNeighbor('right')!==null){moveMechanical('right');return;}
 if(overlaps(player,{x:725,y:310,w:48,h:80})&&mechanicalNeighbor('up')!==null){moveMechanical('up');return;}
 if(overlaps(player,{x:840,y:405,w:42,h:80})&&mechanicalNeighbor('down')!==null){moveMechanical('down');return;}
 if([153,158].includes(room)&&overlaps(player,{x:500,y:420,w:70,h:65})){const i=room===153?0:1;mechanicalRelays[i]=true;saveProgress();logMessage='電鐘已校準 '+mechanicalRelays.filter(Boolean).length+'/2'+(mechanicalRelays.every(Boolean)?'，機械王庭的鐘閘開啟。':'，另一座位於高冠配電橋。');logTimer=240;return;}
 if(room===154&&Math.abs(player.x-520)<75){mechanicalSurveyed=true;saveProgress();logMessage='記鐘人：「十年前的停機命令封存在王庭。先校準兩座電鐘。」地圖已記錄。';logTimer=280;return;}
 if(room===159&&Math.abs(player.x-520)<75){if(wildEnemies.some(e=>e.health>0)){logMessage='先擊倒白銅禁衛，再讀取王庭密令。';logTimer=180;return;}if(!mechanicalArchiveRead){mechanicalArchiveRead=true;money=Math.min(999999,money+80);saveProgress();logMessage='王庭密令：十年前的崩塌並非意外。獲得密令與 80 幣。';}else logMessage='停機命令上，留下了一枚熟悉的齒輪印記。';logTimer=300;return;}
 logMessage='沿鐘殿探索；高台 E 上行、右下 E 下行。Tab 查看兩層道路與電鐘。';logTimer=220;
}
// 8-2: shared note symbols and a common beat clock connect puzzles to the finale.
const resonanceZones=[
 {name:'休止前廳',kind:'foyer',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]},
 {name:'回音譜室',kind:'melody',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:140,h:18}],enemies:[]},
 {name:'節拍吊橋',kind:'rhythm',platforms:[{x:0,y:485,w:250,h:55},{x:710,y:485,w:250,h:55},{x:270,y:405,w:110,h:18,noteBridge:true},{x:425,y:335,w:115,h:18,noteBridge:true},{x:590,y:405,w:110,h:18,noteBridge:true}],enemies:[]},
 {name:'斷弦倉庫',kind:'strings',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:400,y:335,w:135,h:18},{x:650,y:285,w:140,h:18}],enemies:[{type:0,x:430},{type:1,x:780}]},
 {name:'留白小廳',kind:'salon',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]},
 {name:'雙聲風琴室',kind:'chord',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]},
 {name:'鐘鈴花園',kind:'garden',platforms:[{x:0,y:485,w:960,h:55},{x:160,y:405,w:150,h:18},{x:380,y:335,w:145,h:18},{x:650,y:275,w:150,h:18}],enemies:[{type:2,x:550},{type:0,x:760}]},
 {name:'終曲前廳',kind:'overture',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]},
 {name:'沉默留聲室',kind:'gramophone',platforms:[{x:0,y:485,w:960,h:55},{x:170,y:405,w:140,h:18},{x:660,y:390,w:145,h:18}],enemies:[]}
];
resonanceZones.forEach((z,i)=>roomPlatforms[162+i]=z.platforms);roomPlatforms[171]=[{x:0,y:485,w:960,h:55},{x:150,y:385,w:140,h:18},{x:670,y:385,w:140,h:18}];
const resonanceEnemyTypes=[{name:'斷弦琴偶',hp:4,color:'#bb9caa'},{name:'走音管笛',hp:4,color:'#b7b896'},{name:'鐘蕾巡翼',hp:3,color:'#a1c8bb'}];
const resonanceNotes=[{name:'低弦',glyph:'●',hz:261.63,color:'#e6b77f'},{name:'銀鐘',glyph:'◆',hz:293.66,color:'#bdcde9'},{name:'銅管',glyph:'▲',hz:329.63,color:'#dbb1cd'},{name:'晶鈴',glyph:'✦',hz:392,color:'#a8ddc4'}];
const resonanceEntrance={x:685,y:305,w:48,h:80};
const deepBossSpecs=[{room:172,name:'深井壓鳴者',title:'壓鳴泵心',parent:147,hp:26,w:82,h:92,color:'#8db8bf',music:'pressure',reward:60,style:'pressure'},{room:173,name:'斷鏈舞伶',title:'懸鏈劇場',parent:148,hp:28,w:54,h:72,color:'#c2a5c5',music:'dancer',reward:65,style:'dancer'}];
deepBossSpecs.forEach(s=>roomPlatforms[s.room]=[{x:0,y:485,w:960,h:55},{x:160,y:385,w:140,h:18},{x:660,y:385,w:140,h:18}]);
let deepBossDefeated=[false,false],resonanceKeyOwned=false,resonanceEntered=false,resonanceTuningFork=false,resonancePuzzles=[false,false,false],resonancePages=[false,false],resonanceQuestStates=[0,0,0],resonanceBossDefeated=false,resonanceFinalScore=false;
let resonancePanelOpen=false;
let resonanceTicks=0,resonanceInput=[],resonanceChord=null,resonanceDemo=[],resonanceDemoTick=0,resonanceFlash=-1,resonanceFlashTicks=0,resonanceRhythmActive=false,resonanceRhythmTick=0,resonanceRhythmHits=0,resonanceRhythmLast=-1;
const resonanceBoss={x:650,y:389,w:80,h:96,health:0,maxHealth:36,clock:0,phase:1,intro:90,vulnerable:false,exposed:0,targetX:400,flash:0};
const resonanceHazards=[];
function isResonanceRoom(){return room>=162&&room<=170;}
function isResonanceArea(){return isResonanceRoom()||room===171;}
function isDeepBossRoom(){return room===172||room===173;}
function isExtraBossRoom(){return isMechanicalBossRoom()||isDeepBossRoom();}
function arenaBossCleared(){return isDeepBossRoom()?deepBossDefeated[room-172]:mechanicalBossDefeated[room-160];}
function resonanceRoomName(){return room===171?'終拍圓舞廳':resonanceZones[room-162].name;}
function resonanceBossActive(){return room===171&&resonanceBoss.health>0&&(!resonanceBossDefeated||bossRematchRoom===171);}
function resonanceBeatFrames(){return resonanceBoss.phase===2?40:48;}
function resonanceBeat(){return Math.floor(resonanceBoss.clock/resonanceBeatFrames())%4;}
function resonanceOnBeat(){const phase=resonanceBoss.clock%resonanceBeatFrames();return Math.min(phase,resonanceBeatFrames()-phase)<=7;}
function resetResonanceProgress(){deepBossDefeated=[false,false];resonanceKeyOwned=resonanceEntered=resonanceTuningFork=resonanceBossDefeated=resonanceFinalScore=false;resonancePuzzles=[false,false,false];resonancePages=[false,false];resonanceQuestStates=[0,0,0];resonanceCheckpoint.station.activated=false;resetResonanceRoom();}
function resetResonanceRoom(){resonancePanelOpen=false;resonanceTicks=0;resonanceInput=[];resonanceChord=null;resonanceDemo=[];resonanceDemoTick=0;resonanceFlash=-1;resonanceFlashTicks=0;resonanceRhythmActive=false;resonanceRhythmTick=resonanceRhythmHits=0;resonanceRhythmLast=-1;resonanceHazards.length=0;for(const p of roomPlatforms[164])if(p.noteBridge)p.hidden=resonancePuzzles[1]?0:999999;if(room===171)Object.assign(resonanceBoss,{x:650,y:389,w:80,h:96,health:resonanceBossDefeated&&bossRematchRoom!==171?0:36,maxHealth:36,clock:0,phase:1,intro:90,vulnerable:false,exposed:0,targetX:400,flash:0});}
function enterResonance(){if(!underworldCompleted){logMessage='先修好歸途升降台，讓兩人恢復行動。';logTimer=180;return;}if(!mechanicalBossDefeated.every(Boolean)){logMessage='樂庭鎖需要共鳴鑰匙：先擊敗機械之城的聖機裁決者與鏡鐘女爵。';logTimer=240;return;}resonanceKeyOwned=true;resonanceEntered=true;changeRoom(162);resonanceCheckpoint.station.activated=true;activeCheckpoint=resonanceCheckpoint.id;Object.assign(player,{x:120,y:443,vx:0,vy:0,grounded:true});saveProgress();logMessage='8-2・回響樂庭。門內的樂聲，正在等待最後一位演奏者。';logTimer=280;}
function resonateNote(index){if(!isResonanceRoom()||![163,167].includes(room))return;if(!resonancePanelOpen&&(Math.abs(player.x+15-490)>170||player.y+player.h<410)){logMessage='靠近中央琴台按 E 開啟謎題，再按 1／3／4 或點音符。';logTimer=220;return;}if(!resonanceTuningFork){logMessage='先到休止前廳，找調音師弦燈取得共鳴音叉。';logTimer=180;return;}const note=resonanceNotes[index];resonanceFlash=index;resonanceFlashTicks=22;playSound(note.hz,.25,'sine',note.hz);
 if(room===163){const pattern=[0,2,3];if(index===pattern[resonanceInput.length])resonanceInput.push(index);else{resonanceInput=[];logMessage='音序不對，再聽一次：● → ▲ → ✦。';logTimer=150;}if(resonanceInput.length===3){resonancePuzzles[0]=true;resonancePanelOpen=false;saveProgress();logMessage='三音鎖已開啟！旋律：低弦、銅管、晶鈴。';logTimer=220;}}
 else if(!resonancePuzzles[2]){if(!resonanceChord||resonanceTicks-resonanceChord.tick>18){resonanceChord={note:index,tick:resonanceTicks};logMessage='18 幀內敲出另一聲部：● ＋ ✦。';}else{if(new Set([resonanceChord.note,index]).size===2&&[resonanceChord.note,index].every(n=>n===0||n===3)){resonancePuzzles[2]=true;resonancePanelOpen=false;saveProgress();logMessage='雙聲風琴響起，終曲之門的和聲已補齊。';}else logMessage='和弦不對：低弦與晶鈴才能和鳴。';resonanceChord=null;}logTimer=200;}
}
function resonanceRhythmTap(){if(resonancePuzzles[1]){logMessage='節拍橋已固定，可安心通過。';logTimer=160;return;}if(!resonanceRhythmActive){resonanceRhythmActive=true;resonanceRhythmTick=resonanceRhythmHits=0;resonanceRhythmLast=-1;resonanceDemo=[];logMessage='等光圈合攏時按 E，連續敲準四拍。';logTimer=200;return;}const t=resonanceRhythmTick,beat=Math.round(t/48),phase=t%48;if(beat>0&&Math.min(phase,48-phase)<=7&&beat!==resonanceRhythmLast){resonanceRhythmHits=beat===resonanceRhythmLast+1?resonanceRhythmHits+1:1;resonanceRhythmLast=beat;playSound(523.25,.13,'triangle',659.25);if(resonanceRhythmHits>=4){resonancePuzzles[1]=true;resonancePanelOpen=false;resonanceRhythmActive=false;for(const p of roomPlatforms[164])if(p.noteBridge)p.hidden=0;saveProgress();logMessage='連續四拍完成，節拍吊橋已永久固定！';logTimer=240;}}else if(beat!==resonanceRhythmLast){resonanceRhythmHits=0;resonanceRhythmLast=-1;logMessage='再看光圈的收合節奏，沒有失血。';logTimer=120;}}
function resonanceListen(){resonanceInput=[];resonanceChord=null;resonanceDemoTick=0;if(room===167){resonanceDemo=[];resonanceFlash=-2;resonanceFlashTicks=40;for(const n of [0,3])playSound(resonanceNotes[n].hz,.35,'sine',resonanceNotes[n].hz);}else resonanceDemo=[0,2,3];}
function openResonancePanel(){if(!resonanceTuningFork){logMessage='先向休止前廳的弦燈取得共鳴音叉。';logTimer=220;return;}clearStoryInputs();resonancePanelOpen=true;if(room===164){if(!resonanceRhythmActive)resonanceRhythmTap();}else resonanceListen();}
function drawResonancePanel(){ctx.fillStyle='rgba(25,29,49,.97)';ctx.fillRect(115,145,730,345);ctx.textAlign='center';ctx.fillStyle='#ead5b5';ctx.font='bold 25px sans-serif';ctx.fillText(room===163?'三音鎖':room===164?'四拍吊橋':'雙聲風琴',480,190);ctx.font='17px sans-serif';ctx.fillStyle='#cbd8d4';ctx.fillText(room===163?'依序按 1 → 3 → 4，或點選下方音符':room===164?'光圈合攏時按 E 或點「跟拍」，連續四拍':'快速連按 1 和 4，或依序點低弦與晶鈴',480,231);
 if(room!==164){resonanceNotes.forEach((n,i)=>{const x=235+i*125,on=resonanceFlashTicks>0&&(resonanceFlash===i||resonanceFlash===-2&&(i===0||i===3));ctx.fillStyle=on?'#fff0c1':n.color;ctx.fillRect(x,300,110,75);ctx.fillStyle='#2d3a4c';ctx.font='bold 28px sans-serif';ctx.fillText(n.glyph,x+55,335);ctx.font='16px sans-serif';ctx.fillText((i+1)+' '+n.name,x+55,361);});ctx.fillStyle='#e4d7ba';ctx.font='17px sans-serif';ctx.fillText(room===163?'已輸入 '+resonanceInput.length+'/3':'兩個聲部要在短時間內和鳴',480,420);}
 else{const phase=resonanceRhythmTick%48;ctx.strokeStyle='#e4c288';ctx.lineWidth=3;ctx.beginPath();ctx.arc(480,292,12+(48-phase)*.48,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#cbb4d9';ctx.fillRect(315,340,330,50);ctx.fillStyle='#2b3749';ctx.font='20px sans-serif';ctx.fillText('E／點選跟拍 · '+resonanceRhythmHits+'/4',480,373);}
 ctx.fillStyle='#b7cdd1';ctx.font='14px sans-serif';ctx.fillText('E 重新聆聽／跟拍 · R 重試 · Esc 關閉',480,463);ctx.fillStyle='#6d7487';ctx.fillRect(690,155,130,36);ctx.fillStyle='#f0e1c5';ctx.font='15px sans-serif';ctx.fillText('關閉 ✕',755,179);}
function resonanceTasks(){return [{title:'音叉尋音',goal:'向弦燈取得音叉，解開回音譜室的三音鎖，再回報。',progress:resonancePuzzles[0]?'三音鎖已解開':'低弦 → 銅管 → 晶鈴',ready:resonancePuzzles[0],reward:'35 幣',where:'8-2・休止前廳的弦燈',done:resonanceQuestStates[0]===2},{title:'破譜重奏',goal:'替留白找回斷弦倉庫、鐘鈴花園高台上的兩頁樂譜。',progress:resonancePages.filter(Boolean).length+'/2 樂譜',ready:resonancePages.every(Boolean),reward:'60 幣與合奏樂譜',where:'8-2・留白小廳',done:resonanceQuestStates[1]===2},{title:'終曲安魂',goal:'完成三個音樂機關，在休止拍反擊，擊敗終拍指揮。',progress:resonanceBossDefeated?'終拍指揮已平息':'機關 '+resonancePuzzles.filter(Boolean).length+'/3',ready:resonanceBossDefeated,reward:'80 幣',where:'8-2・終曲前廳的管律',done:resonanceQuestStates[2]===2}];}
function resonanceTalk(index){const q=resonanceTasks()[index];if(index===0&&!resonanceTuningFork){resonanceTuningFork=true;resonanceQuestStates[0]=1;logMessage='弦燈：「拿著共鳴音叉。三音鎖是低弦、銅管、晶鈴。」';}else if(resonanceQuestStates[index]===0){resonanceQuestStates[index]=1;logMessage=index===1?'留白：「兩頁破譜散在倉庫與花園高台，能替我找回嗎？」':'管律：「終拍在休止時才會露出核心。讓他停下來吧。」';}else if(q.ready&&resonanceQuestStates[index]===1){resonanceQuestStates[index]=2;money=Math.min(999999,money+[35,60,80][index]);logMessage=q.title+'已回報，獲得 '+[35,60,80][index]+' 幣'+(index===1?'與合奏樂譜！':'！');}else logMessage=q.done?'謝謝你。樂庭終於不再只有一個聲音。':q.goal;logTimer=280;saveProgress();}
function interactResonance(){const station=nearbyStation();if(station){health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;activeCheckpoint=station.id;saveProgress();logMessage='在樂庭燈下休息。';logTimer=160;return;}
 if([162,166,169].includes(room)&&Math.abs(player.x-520)<70){resonanceTalk(room===162?0:room===166?1:2);return;}
 if(room===166&&overlaps(player,{x:725,y:310,w:48,h:80})){changeRoom(170);return;}
 if([165,168].includes(room)){const i=room===165?0:1;if(overlaps(player,{x:680,y:roomPlatforms[room][3].y-42,w:40,h:42})){if(!resonancePages[i]){resonancePages[i]=true;saveProgress();logMessage='找到破損樂譜 '+resonancePages.filter(Boolean).length+'/2。';}else logMessage='這頁樂譜已收好。';logTimer=220;return;}}
 if(room===170&&Math.abs(player.x-520)<80){logMessage=resonanceFinalScore?'留聲機播起你帶回的「回聲終章」。':resonanceQuestStates[1]===2?'留聲機播起修好的合奏樂譜。':'先替留白找回兩頁破譜，這裡便能重奏合奏曲。';logTimer=230;return;}
 if(room===171){if(resonanceBossActive()){logMessage='等第四拍「休止」再反擊，或跟拍擊散音符。';logTimer=180;}else if(overlaps(player,exitDoor))changeRoom(169);else if(overlaps(player,door))enterPrison();return;}
 if(overlaps(player,exitDoor)){if(room===162){changeRoom(159);Object.assign(player,{x:730,y:348,vx:0,vy:0,grounded:true});}else if(room===170){changeRoom(166);Object.assign(player,{x:735,y:348,vx:0,vy:0,grounded:true});}else changeRoom(room-1);return;}
 if(overlaps(player,door)){const lock=room===163?0:room===164?1:room===167?2:-1;if(lock>=0&&!resonancePuzzles[lock]){logMessage='先完成這間房的音樂機關。';logTimer=160;return;}if(room===169){if(!resonancePuzzles.every(Boolean)){logMessage='終曲之門需要三音、節拍、和弦三個機關都完成。';logTimer=190;return;}if(resonanceQuestStates[2]===0)resonanceQuestStates[2]=1;changeRoom(171);saveProgress();}else if(room!==170)changeRoom(room+1);return;}
 if([163,164,167].includes(room)){openResonancePanel();return;}
 logMessage='樂庭互動：E 聆聽／交談，琴鍵 1–4；Tab 路線，J 音樂提示，L 任務。';logTimer=180;}
function updateResonance(){resonanceTicks++;if(resonanceFlashTicks>0)resonanceFlashTicks--;if(resonanceRhythmActive){resonanceRhythmTick++;if(resonanceRhythmTick%48===0)playSound(440,.09,'sine',440);}if(resonanceDemo.length&&resonanceDemoTick++%24===0){const n=resonanceDemo.shift();resonanceFlash=n;resonanceFlashTicks=22;playSound(resonanceNotes[n].hz,.28,'sine',resonanceNotes[n].hz);}if(room===171)updateResonanceBoss();}
function damageResonanceBoss(grantsSteam){const b=resonanceBoss;if(!resonanceBossActive()||b.intro>0||!b.vulnerable)return;b.health=Math.max(0,b.health-currentMeleeDamage);b.flash=9;if(grantsSteam)rewardMeleeHit();addSparks(b.x+40,b.y+40,'#edd39c');if(b.health<=0){resonanceHazards.length=0;if(bossRematchRoom===171){endBossRematch('終曲回憶完成！');return;}resonanceBossDefeated=resonanceFinalScore=true;money=Math.min(999999,money+120);saveProgress();logMessage='終拍指揮平息，獲得「終拍樂章」與 120 幣。右側道路已開；也可回前廳報平安。';logTimer=300;}else if(b.phase===1&&b.health<=b.maxHealth/2){b.phase=2;b.clock=0;b.intro=45;b.vulnerable=false;resonanceHazards.length=0;logMessage='終拍加速至第二樂章！仍在第四拍休止反擊。';logTimer=200;}}
function updateResonanceBoss(){const b=resonanceBoss;if(!resonanceBossActive())return;if(b.flash>0)b.flash--;if(b.intro>0){b.intro--;return;}const frames=resonanceBeatFrames(),phase=b.clock%frames,beat=resonanceBeat();if(b.exposed>0)b.exposed--;b.vulnerable=beat===3||b.exposed>0;
 if(!muted&&b.clock%(frames/4)===0)backgroundMusic.playStep(b.phase===2?'conductor2':'conductor',Math.floor(b.clock/(frames/4)));
 if(beat===0){if(phase===0){b.laneStart=b.x;b.laneIndex=((b.laneIndex??-1)+1)%4;b.laneTarget=[430,180,430,680][b.laneIndex];}if(phase>=8)b.x=b.laneStart+(b.laneTarget-b.laneStart)*Math.min(1,(phase-7)/(frames-8));}
 if(phase===0){if(beat===0){b.targetX=Math.max(170,Math.min(790,player.x+15));if(b.phase===2)for(const y of [340,380])resonanceHazards.push({kind:'note',x:b.x,y,w:18,h:18,vx:-3.1,delay:0,life:180});}if(beat===1){resonanceHazards.push({kind:'lowChord',x:80,y:465,w:800,h:20,vx:0,delay:0,life:16});resonanceHazards.push({kind:'column',x:b.targetX-20,y:405,w:40,h:80,vx:0,delay:frames,life:frames+24});if(b.phase===2)resonanceHazards.push({kind:'column',x:Math.max(80,Math.min(840,b.targetX+120)),y:405,w:36,h:80,vx:0,delay:frames,life:frames+20});}}
 if(overlaps(player,b))hurtPlayer(b.x+40);for(let i=resonanceHazards.length-1;i>=0;i--){const h=resonanceHazards[i];if(--h.life<=0){resonanceHazards.splice(i,1);continue;}if(h.delay>0){h.delay--;continue;}h.x+=h.vx;if(overlaps(player,h))hurtPlayer(h.x+h.w/2,h.kind==='column');if(h.x<-80||h.x>1040)resonanceHazards.splice(i,1);}b.clock++;b.vulnerable=resonanceBeat()===3||b.exposed>0;}
// Weapon progression and two original Mechanical City bosses.
let weaponLevel=0,taskOpen=false,taskSelection=0,upgradeOpen=false,mechanicalHunts=0,mechanicalQuestClaimed=[false,false,false,false];
const weaponUpgradeCosts=[240,420,680,1000,1400,1900];
const mechanicalBossSpecs=[{room:160,name:'聖機裁決者',title:'裁決鐘庭',parent:159,hp:40,w:84,h:96,color:'#d0bd86',music:'judge',reward:80},{room:161,name:'鏡鐘女爵',title:'碎鏡禮廳',parent:158,hp:36,w:50,h:68,color:'#bdb0d9',music:'mirror',reward:70}];
mechanicalBossSpecs.forEach(s=>roomPlatforms[s.room]=[{x:0,y:485,w:960,h:55},{x:160,y:385,w:140,h:18},{x:660,y:385,w:140,h:18}]);
let mechanicalBossDefeated=[false,false];
const mechanicalBoss={x:680,y:389,w:84,h:96,health:0,maxHealth:40,state:'idle',timer:80,phase:1,attack:0,move:'charge',direction:-1,vy:0,flash:0,intro:90,combo:0};
const mechanicalBossHazards=[];
function isMechanicalBossRoom(){return room===160||room===161;}
function isMechanicalArea(){return isMechanicalRoom()||isMechanicalBossRoom();}
function mechanicalBossSpec(){return isDeepBossRoom()?deepBossSpecs[room-172]:mechanicalBossSpecs[room-160];}
function mechanicalRoomName(){return isMechanicalBossRoom()?mechanicalBossSpec().title:mechanicalZones[room-150].name;}
function mechanicalBossActive(){return isExtraBossRoom()&&mechanicalBoss.health>0&&(!arenaBossCleared()||bossRematchRoom===room);}
function resetMechanicalBoss(){mechanicalBossHazards.length=0;if(!isExtraBossRoom())return;const s=mechanicalBossSpec(),alive=!arenaBossCleared()||bossRematchRoom===room;Object.assign(mechanicalBoss,{x:680,y:485-s.h,w:s.w,h:s.h,health:alive?s.hp:0,maxHealth:s.hp,state:'idle',timer:70,phase:1,attack:0,move:'charge',direction:-1,vy:0,flash:0,intro:90,combo:0,age:0,rule:null,distance:0,startX:0});}
function enterMechanicalBoss(id){if(id===172||id===173){if(!underworldEntered||!colleagueDoubleJump){logMessage='先到輕羽祭壇取得二段跳，再挑戰深井 Boss。';logTimer=180;return;}changeRoom(id);return;}if(!mechanicalRelays.every(Boolean)||id===160&&!mechanicalArchiveRead){logMessage=id===160?'讀取王庭密令後，裁決鐘庭的門才會開啟。':'先校準兩座電鐘，才能進入碎鏡禮廳。';logTimer=220;return;}changeRoom(id);logMessage='即將面對 '+mechanicalBossSpec().name+'。看清預警，再尋找反擊空檔。';logTimer=200;}
function damageMechanicalBoss(grantsSteam){const b=mechanicalBoss;if(!mechanicalBossActive()||b.intro>0||b.state==='vanish')return;b.health=Math.max(0,b.health-currentMeleeDamage);b.flash=9;if(grantsSteam)rewardMeleeHit();shakeTimer=5;addSparks(b.x+b.w/2,b.y+35,mechanicalBossSpec().color);if(b.health<=0){if(bossRematchRoom===room){endBossRematch('戰鬥回憶完成！');return;}if(isDeepBossRoom())deepBossDefeated[room-172]=true;else{mechanicalBossDefeated[room-160]=true;resonanceKeyOwned=mechanicalBossDefeated.every(Boolean);}mechanicalBossHazards.length=0;money=Math.min(999999,money+mechanicalBossSpec().reward);saveProgress();logMessage=isDeepBossRoom()?mechanicalBossSpec().name+'已擊敗，深井支線已平息。':resonanceKeyOwned?'機械之城兩位 Boss 已擊敗！獲得共鳴鑰匙，前往王庭高台開啟 8-2。':mechanicalBossSpec().name+'已擊敗，再擊敗另一位機械城 Boss 即可取得共鳴鑰匙。';logTimer=280;}else if(b.phase===1&&b.health<=b.maxHealth/2){b.phase=2;b.timer=Math.min(b.timer,40);logMessage=mechanicalBossSpec().name+'進入第二階段！';logTimer=140;}}
function addMechanicalHazard(kind,x,y,vx=0,vy=0,delay=0){if(mechanicalBossHazards.length>=32)return;mechanicalBossHazards.push({kind,x,y,w:kind==='pillar'?38:kind==='wave'?42:15,h:kind==='pillar'?80:kind==='wave'?22:15,vx,vy,delay,life:kind==='pillar'?delay+45:145});}
// These arenas share health/reward plumbing, but never share an attack script.
const extraBossMoves={160:['decree','scales','jury'],161:['reflect','echo','prism'],172:['inhale','flood','exhaust'],173:['pendulum','rope','garland']};
const extraBossMoveNames={decree:'行動律令',scales:'天秤換位',jury:'巡庭印章',reflect:'折射鏡珠',echo:'殘像封印',prism:'稜鏡旋光',inhale:'負壓吸引',flood:'泵池上漲',exhaust:'側閥排氣',pendulum:'懸鏈擺錘',rope:'跳鏈圓舞',garland:'環鏈花冠'};
function extraHazard(kind,x,y,w,h,extra={}){mechanicalBossHazards.push({kind,x,y,w,h,vx:0,vy:0,delay:0,life:90,age:0,...extra});}
function launchExtraBossMove(){
 const b=mechanicalBoss;b.state='perform';b.age=0;
 if(room===160){
  if(b.move==='decree'){b.rule=['jump','still','move'][Math.floor((b.attack-1)/3)%3];b.startX=player.x;b.distance=0;b.timer=b.phase===2?72:90;}
  else if(b.move==='scales'){const left=(b.attack%2)===0;extraHazard('seal',left?80:530,438,350,47,{delay:42,life:38});extraHazard('seal',left?530:80,438,350,47,{delay:115,life:38});b.timer=160;}
  else{for(let i=0;i<(b.phase===2?5:3);i++)extraHazard('stamp',110+i*158,180,45,45,{delay:25+i*20,life:100,vy:4.2});b.timer=150;}
 }else if(room===161){
  if(b.move==='reflect'){for(let i=0;i<(b.phase===2?4:3);i++)extraHazard('mirror',b.x,b.y+24,18,18,{vx:-3-i*.35,vy:i%2?2.4:-2.4,life:260,bounces:0});b.timer=120;}
  else if(b.move==='echo'){b.timer=120;}
  else{for(const side of [-1,1])extraHazard('prism',480,280,18,18,{originX:480,originY:280,angle:side>0?0:Math.PI,spin:side*(b.phase===2?.014:.01),delay:36,life:150});b.timer=190;}
 }else if(room===172){
  if(b.move==='inhale'){b.timer=125;extraHazard('intake',b.x-65,425,55,60,{delay:35,life:90});}
  else if(b.move==='flood'){extraHazard('water',65,485,830,0,{delay:40,life:155});b.timer=205;}
  else{for(let i=0;i<(b.phase===2?4:3);i++){const left=i%2===0;extraHazard('jet',left?60:860,i%2?395:447,40,30,{vx:left?4.5:-4.5,delay:25+i*32,life:155});}b.timer=165;}
 }else{
  if(b.move==='pendulum'){for(let i=0;i<(b.phase===2?2:1);i++)extraHazard('chain',i?680:300,100,30,30,{originX:i?680:300,originY:120,angle:i?1.05:-1.05,seed:i?Math.PI:0,life:180});b.timer=180;}
  else if(b.move==='rope'){extraHazard('rope',110,470,700,12,{delay:38,life:130});b.timer=175;}
  else{for(let i=0;i<4;i++)extraHazard('chain',b.x+b.w/2,b.y+35,25,25,{originX:b.x+b.w/2,originY:b.y+35,orbit:true,angle:i*Math.PI/2,life:150});b.timer=160;}
 }
 playSound(room===172?90:room===173?520:320,.17,'triangle',180);
}
function updateMechanicalBoss(){
 const b=mechanicalBoss;if(!mechanicalBossActive())return;if(b.flash>0)b.flash--;if(b.intro>0){b.intro--;return;}
 if(b.state==='reposition')updateBossReposition(b);
 else if(b.state==='idle'){
  b.direction=player.x+15<b.x+b.w/2?-1:1;
  if(--b.timer<=0){b.move=extraBossMoves[room][b.attack++%3];b.state='tell';b.timer=b.phase===2?30:40;}
 }else if(b.state==='tell'){if(--b.timer<=0)launchExtraBossMove();}
 else if(b.state==='perform'){
  b.age++;
  if(room===160&&b.move==='decree'){
   b.distance+=Math.abs(player.x-b.startX);b.startX=player.x;
   if(b.timer===1){const obey=b.rule==='jump'?player.y+player.h<430:b.rule==='still'?b.distance<28:b.distance>80;if(!obey){hurtPlayer(b.x+b.w/2,true);addSparks(player.x+15,player.y+20,'#e6c57d');}else{b.flash=10;logMessage='律令遵行，裁決核心露出破綻！';logTimer=100;}}
  }
  if(room===161&&b.move==='echo'&&b.age%30===1&&b.age<100)extraHazard('echo',player.x-12,player.y-12,54,66,{delay:52,life:24});
  if(room===172&&b.move==='inhale'&&b.age>20&&b.age<110){const d=Math.sign(b.x-30-player.x);player.x=Math.max(65,Math.min(860,player.x+d*(b.phase===2?1.8:1.3)));}
  if(--b.timer<=0){b.state='recover';b.timer=b.phase===2?90:115;}
 }else if(b.state==='recover'&&--b.timer<=0)startBossReposition(b,room===161?'dash':room===173?'hop':'walk');
 if(overlaps(player,b))hurtPlayer(b.x+b.w/2);
 for(let i=mechanicalBossHazards.length-1;i>=0;i--){
  const h=mechanicalBossHazards[i];if(h.life<=0){mechanicalBossHazards.splice(i,1);continue;}if(h.delay>0){h.delay--;continue;}h.age++;h.life--;
  if(h.kind==='mirror'){h.x+=h.vx;h.y+=h.vy;if(h.x<70||h.x>875){h.x=Math.max(70,Math.min(875,h.x));h.vx*=-1;h.bounces++;}if(h.y<190||h.y>460){h.y=Math.max(190,Math.min(460,h.y));h.vy*=-1;h.bounces++;}}
  else if(h.kind==='prism'){h.angle+=h.spin;const dx=player.x+15-h.originX,dy=player.y+21-h.originY,along=dx*Math.cos(h.angle)+dy*Math.sin(h.angle),across=Math.abs(dx*Math.sin(h.angle)-dy*Math.cos(h.angle));if(along>30&&along<330&&across<20)hurtPlayer(h.originX,true);continue;}
  else if(h.kind==='water'){h.h=Math.min(78,h.age*1.8,h.life*2);h.y=485-h.h;}
  else if(h.kind==='chain'){h.angle+=.034;const a=h.orbit?h.angle:Math.sin(h.age*.025+(h.seed||0))*1.05,r=h.orbit?65+Math.sin(h.age*.04)*35:315;h.x=h.originX+Math.sin(a)*r-h.w/2;h.y=h.originY+Math.cos(a)*r-h.h/2;}
  else if(h.kind==='rope'){h.y=470-Math.max(0,Math.sin(h.age/130*Math.PI*2))*65;}
  else{h.x+=h.vx;h.y+=h.vy;}
  if(overlaps(player,h))hurtPlayer(h.x+h.w/2,['water','jet','seal','rope'].includes(h.kind));
  if(h.x<-80||h.x>1040||h.y>560)mechanicalBossHazards.splice(i,1);
 }
}
function mechanicalQuests(){return [
 {title:'雙鐘巡檢',goal:'校準兩座電鐘，並到訪靜機禮堂。',progress:mechanicalRelays.filter(Boolean).length+'/2 電鐘 · 禮堂 '+(visitedRooms[155]?'已到訪':'未到訪'),ready:mechanicalRelays.every(Boolean)&&visitedRooms[155],reward:40},
 {title:'白銅討伐',goal:'擊倒機械之城的普通守軍 6 名。',progress:mechanicalHunts+'/6 守軍',ready:mechanicalHunts>=6,reward:35},
 {title:'終止裁決',goal:'讀取王庭密令，再擊敗聖機裁決者。',progress:mechanicalBossDefeated[0]?'裁決者已擊敗':'王庭右側：裁決鐘庭',ready:mechanicalBossDefeated[0],reward:80},
 {title:'碎鏡封印',goal:'校準雙鐘，進入高冠配電橋上方的碎鏡禮廳，擊敗鏡鐘女爵。',progress:mechanicalBossDefeated[1]?'女爵已擊敗':'高冠配電橋高台：碎鏡禮廳',ready:mechanicalBossDefeated[1],reward:70}
 ];}
function reportMechanicalQuests(){let reward=0;mechanicalQuests().forEach((q,i)=>{if(q.ready&&!mechanicalQuestClaimed[i]){mechanicalQuestClaimed[i]=true;reward+=q.reward;}});if(reward){money=Math.min(999999,money+reward);saveProgress();logMessage='任務回報完成，獲得 '+reward+' 幣！';}else logMessage='任務板：按 L 查看雙鐘巡檢、守軍討伐與兩位 Boss 的目標。';logTimer=260;}
function taskEntries(){const tasks=[];if(dockEntered)tasks.push({title:'鐵匠任務：感染的助手',goal:'尋找助手、阻止感染，回廢塢找鐵匠回報。',progress:smithQuestText(),where:'地下熔塢・墜落廢塢',reward:'鐵匠報酬與助手商店',done:smithQuestStage===4});
 aerialQuestSpecs.forEach((q,i)=>tasks.push({title:q.name,goal:['把霜封維修庫的急件帶到雲端月台郵箱。','修復三座風標，再回雙塔信號站回報。','擊倒三名指定守軍，回候車室任務板回報。','20 秒內用三段滑索送達晶體，不能受傷。'][i],progress:['尚未接取','進行中','可回報','已完成'][aerialQuestStates[i]],where:'霜汽天軌・'+['維修庫','雙塔信號站','候車室','候車室'][i],reward:q.reward+' 幣',done:aerialQuestStates[i]===3}));
 tasks.push({title:'巡遊八店',goal:'旅遊店接取後，到訪主城八間功能房並回報。',progress:mainCityDistricts.filter((_,i)=>visitedRooms[95+i*6]).length+'/8 店舖',where:'王城旅遊店',reward:'30 幣',done:cityErrands[0]===2},{title:'晴雨紀錄',goal:'接取後記錄晴、雨、霧的街道天氣，再回報。',progress:cityWeatherSeen.filter(Boolean).length+'/3 天氣',where:'王城旅遊店',reward:'25 幣',done:cityErrands[1]===2});
 mechanicalQuests().forEach((q,i)=>tasks.push({...q,where:mechanicalEntered?'白銅外城門任務板 E 回報':'到訪機械之城後自動接取',reward:q.reward+' 幣',done:mechanicalQuestClaimed[i]}));tasks.push({title:'共鳴鑰匙',goal:'擊敗聖機裁決者與鏡鐘女爵，再到機械王庭高台開門。',progress:mechanicalBossDefeated.filter(Boolean).length+'/2 機械城 Boss',where:'機械之城・兩座 Boss 房',reward:'共鳴鑰匙與 8-2 入場',done:resonanceKeyOwned});tasks.push(...resonanceTasks(),...prisonTasks(),...antiqueTasks(),...branchTasks());return tasks;}
function buyWeaponUpgrade(){if(!nearbyStation())return;if(weaponLevel>=weaponUpgradeCosts.length){logMessage='近戰武器已強化至最高級。';logTimer=150;return;}const price=weaponUpgradeCosts[weaponLevel];if(money<price){logMessage='齒輪幣不足，需要 '+price+' 幣。';logTimer=150;return;}money-=price;weaponLevel++;saveProgress();playSound(440,.3,'triangle',880);logMessage='近戰強化 Lv.'+weaponLevel+'：齒輪劍與細劍傷害 '+weaponDamage()+'，劍技傷害 '+weaponDamage(true)+'。';logTimer=220;}
const aerialBossSpecs=[
  {room:81,name:'冷凝主母・霜釜',roomName:'冷凝王座',kind:'frost',hp:26,w:80,h:84,color:'#a8cdd8',notes:[174.61,220,261.63,233.08,196,261.63,293.66,220],platforms:[{x:0,y:485,w:960,h:55},{x:140,y:385,w:150,h:18},{x:670,y:385,w:150,h:18}]},
  {room:82,name:'天纜獵蛛・絞輪',roomName:'斷纜獵場',kind:'spider',hp:30,w:72,h:64,color:'#cead78',notes:[146.83,164.81,220,155.56,196,164.81,233.08,174.61],platforms:[{x:0,y:485,w:960,h:55},{x:190,y:405,w:130,h:18},{x:640,y:405,w:130,h:18}]},
  {room:83,name:'停機總監・零刻',roomName:'停秒中樞',kind:'clock',hp:34,w:58,h:90,color:'#c9b8df',notes:[130.81,196,155.56,233.08,174.61,207.65,146.83,261.63],platforms:[{x:0,y:485,w:960,h:55},{x:410,y:365,w:140,h:18},{x:160,y:405,w:110,h:18},{x:690,y:405,w:110,h:18}]}
];
for(const spec of aerialBossSpecs)roomPlatforms[spec.room]=spec.platforms;
const bossRushStages=aerialBossSpecs.map(spec=>({room:spec.room,name:spec.name}));
let bossRush=null,bossRushCleared=false,previousRushCleared=false;
const aerialBoss={x:650,y:401,w:80,h:84,health:26,maxHealth:26,state:'idle',timer:65,phase:1,attackIndex:0,move:'fan',direction:-1,vy:0,flash:0,musicTick:0,combo:0,targetX:150,targetY:443};
const aerialBossHazards=[];
function isAerialBossRoom(){return room>=81&&room<=83;}
function isAerialArea(){return isAerialRoom()||isAerialBossRoom();}
function aerialBossSpec(){return aerialBossSpecs[room-81];}
function aerialBossActive(){return isAerialBossRoom()&&bossRush?.phase==='fight'&&bossRematchRoom===room&&aerialBoss.health>0;}
function aerialBossVulnerable(){return aerialBossActive()&&aerialBoss.state!=='blink';}
function resetAerialBoss(){
  aerialBossHazards.length=0;if(!isAerialBossRoom())return;
  const spec=aerialBossSpec();Object.assign(aerialBoss,{x:650,y:485-spec.h,w:spec.w,h:spec.h,health:spec.hp,maxHealth:spec.hp,state:'idle',timer:70,phase:1,attackIndex:0,move:'fan',direction:-1,vy:0,flash:0,musicTick:0,combo:0,targetX:150,targetY:443});
}
function damageAerialBoss(grantsSteam){
  if(!aerialBossVulnerable())return;
  const b=aerialBoss;b.health=Math.max(0,b.health-currentMeleeDamage);b.flash=9;shakeTimer=5;if(grantsSteam)rewardMeleeHit();addSparks(b.x+b.w/2,b.y+30,aerialBossSpec().color);playSound(190,.08,'triangle',90);
  if(b.health>0&&b.health<=b.maxHealth/2&&b.phase===1){b.phase=2;logMessage=aerialBossSpec().name+'進入過載階段！';logTimer=170;}
  if(b.health<=0)finishBossRushStage();
}
function addAerialBossHazard(kind,x,y,w,h,extra={}){aerialBossHazards.push({kind,x,y,w,h,vx:0,vy:0,delay:0,life:90,age:0,active:true,parryable:['ice','blade','dial'].includes(kind),...extra});}
function parryAerialBossHazards(box){let hit=false;for(const h of aerialBossHazards)if(h.active&&h.parryable&&overlaps(box,h)){h.active=false;hit=true;addSparks(h.x+h.w/2,h.y+h.h/2,'#d4e8e0');}return hit;}
function aerialBossFan(){
  const b=aerialBoss,angle=Math.atan2(b.targetY-b.y-25,b.targetX-b.x-b.w/2),count=b.phase===2?5:3;
  for(let i=0;i<count;i++){const a=angle+(i-(count-1)/2)*.22;addAerialBossHazard('ice',b.x+b.w/2,b.y+25,14,14,{vx:Math.cos(a)*3.8,vy:Math.sin(a)*3.8,life:150});}
}
function updateAerialBoss(){
  if(!aerialBossActive())return;
  const b=aerialBoss,spec=aerialBossSpec(),ground=485-b.h,beat=b.phase===2?11:15;
  if(b.musicTick%beat===0){const step=Math.floor(b.musicTick/beat),note=spec.notes[step%8];playSound(note,.14,spec.kind==='frost'?'sine':spec.kind==='spider'?'triangle':'square',note);if(step%4===0)playSound(spec.notes[0]/2,.28,'sine',spec.notes[0]/2);}
  b.musicTick++;if(b.flash>0)b.flash--;
  if(b.state==='reposition')updateBossReposition(b);
  else if(b.state==='idle'){
    if(--b.timer<=0){
      b.move=(spec.kind==='frost'?['mist','thaw','snow']:spec.kind==='spider'?['anchors','blades','hang']:['beams','mines','blink'])[b.attackIndex++%3];b.direction=player.x<b.x?-1:1;b.targetX=Math.max(100,Math.min(820,player.x+15));b.targetY=player.y+20;b.combo=0;b.state='warning';b.timer=b.phase===2?42:55;
      if(b.move==='pillars'){const count=b.phase===2?5:3;for(let i=0;i<count;i++)addAerialBossHazard('pillar',Math.max(65,Math.min(855,b.targetX+(i-(count-1)/2)*115)),365,34,120,{delay:b.timer+i*12,life:26,environment:true});}
      if(b.move==='beams'){for(const x of [b.targetX-140,b.targetX+140])addAerialBossHazard('beam',Math.max(70,Math.min(850,x)),150,36,335,{delay:b.timer,life:26,environment:true});if(b.phase===2)addAerialBossHazard('beam',b.targetX,150,36,335,{delay:b.timer+40,life:26,environment:true});}
      if(b.move==='mines'){for(const [i,x] of (b.phase===2?[180,380,580,780]:[240,480,720]).entries())addAerialBossHazard('dial',x,447,40,38,{delay:64+i*20,life:26});}
    }
  }else if(b.state==='warning'){
    if(--b.timer<=0){
      if(b.move==='mist'){for(const [i,x] of [110,350,590].entries())addAerialBossHazard('mist',x,430,120,55,{delay:i*30,life:130,vx:i%2?-.45:.45});b.state='recover';b.timer=210;}
      else if(b.move==='thaw'){for(const x of [150,670])addAerialBossHazard('coldPlate',x,365,130,20,{delay:40,life:90});addAerialBossHazard('coldPlate',350,465,260,20,{delay:80,life:90});b.state='recover';b.timer=190;}
      else if(b.move==='snow'){for(let i=0;i<(b.phase===2?9:6);i++)addAerialBossHazard('snow',100+i*85,170,22,22,{delay:i*12,life:160,vx:i%2?.65:-.65,vy:1.8});b.state='recover';b.timer=190;}
      else if(b.move==='anchors'){for(const x of b.phase===2?[220,480,740]:[280,660])addAerialBossHazard('anchor',x,130,28,335,{delay:42,life:100});b.state='recover';b.timer=165;}
      else if(b.move==='fan'){aerialBossFan();b.state='recover';b.timer=95;}
      else if(b.move==='pillars'||b.move==='beams'||b.move==='mines'){b.state='recover';b.timer=135;}
      else if(b.move==='leap'){b.state='leap';b.vy=-10.5;}
      else if(b.move==='rush'){b.state='rush';b.timer=35;}
      else if(b.move==='blades'){for(const vy of b.phase===2?[-.4,0,.4]:[-.4,.4])addAerialBossHazard('blade',b.x+b.w/2,b.y+26,18,8,{vx:b.direction*4.5,vy,life:72});b.state='recover';b.timer=100;}
      else if(b.move==='hang'){b.state='ascend';b.timer=24;}
      else if(b.move==='blink'){b.state='blink';b.timer=12;}
      else if(b.move==='cut'){b.state='recover';b.timer=120;}
    }
  }else if(b.state==='leap'){
    b.x+=b.direction*3;b.y+=b.vy;b.vy+=.48;
    if(b.y>=ground){b.y=ground;b.state='recover';b.timer=115;for(const direction of [-1,1]){addAerialBossHazard('wave',b.x+b.w/2,463,42,22,{vx:direction*4.5,life:110});if(b.phase===2)addAerialBossHazard('wave',b.x+b.w/2,463,42,22,{vx:direction*4.5,delay:28,life:110});}}
  }else if(b.state==='rush'){
    b.x+=b.direction*(b.phase===2?8:6.5);
    if(--b.timer<=0||b.x<=85||b.x>=800){b.x=Math.max(85,Math.min(800,b.x));if(b.phase===2&&b.combo===0){b.combo=1;b.direction=player.x<b.x?-1:1;b.state='warning';b.timer=26;}else{b.state='recover';b.timer=100;}}
  }else if(b.state==='ascend'){
    b.y+=(200-ground)/24;if(--b.timer<=0){b.y=200;b.state='diveTell';b.timer=36;}
  }else if(b.state==='diveTell'){if(--b.timer<=0)b.state='dive';}
  else if(b.state==='dive'){
    b.x+=(b.targetX-b.w/2-b.x)*.25;b.y+=10;
    if(b.y>=ground){b.y=ground;b.state='recover';b.timer=115;addAerialBossHazard('impact',b.x-45,463,160,22,{delay:14,life:22});if(b.phase===2)for(const direction of [-1,1])addAerialBossHazard('blade',b.x+b.w/2,b.y+26,18,8,{vx:direction*4.5,vy:0,life:72});}
  }else if(b.state==='blink'){
    if(--b.timer<=0){b.x=b.targetX<480?735:100;b.direction=b.targetX<b.x?-1:1;b.move='cut';b.state='warning';b.timer=35;const x=Math.max(70,Math.min(740,b.targetX-60));addAerialBossHazard('cut',x,403,150,38,{delay:35,life:18});if(b.phase===2)addAerialBossHazard('cut',x,447,150,38,{delay:75,life:18});}
  }else if(b.state==='recover'&&--b.timer<=0){if(spec.kind==='frost')startBossReposition(b,'walk');else{b.state='idle';b.timer=b.phase===2?38:52;}}
  b.x=Math.max(85,Math.min(800,b.x));if(b.state!=='blink'&&overlaps(player,b))hurtPlayer(b.x+b.w/2);
  for(let i=aerialBossHazards.length-1;i>=0;i--){
    const h=aerialBossHazards[i];if(!h.active){aerialBossHazards.splice(i,1);continue;}if(h.delay>0){h.delay--;continue;}h.age++;
    if(h.kind==='blade'&&h.age===32)h.vx*=-1;if(h.kind==='snow')h.vx+=Math.sin(h.age*.08)*.045;h.x+=h.vx;h.y+=h.vy;
    if(--h.life<=0||h.x<-60||h.x>1020||h.y>550){aerialBossHazards.splice(i,1);continue;}
    if((h.kind==='ice'||h.kind==='blade')&&roomPlatforms[room].some(p=>overlaps(h,p))){h.active=false;continue;}
    if(overlaps(player,h))hurtPlayer(h.x+h.w/2,h.environment===true);
  }
}
function startBossRush(){
  if(room!==80||bossRush||deathTimer>0||respawnTimer>0)return;
  const entry={health,steam,toolAmmo,colleagueResolve,colleagueHealCooldown,colleagueArtCooldown};bossRush={index:0,phase:'break',wait:180,entry};
  health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;clearStoryInputs();Object.assign(player,{x:100,y:443,vx:0,vy:0,grounded:true,facing:1});
  logMessage='三連戰即將開始！每場後恢復 1 生命與蒸汽；T 放棄返回。';logTimer=170;playSound(220,.3,'triangle',440);
}
function cancelBossRush(){
  if(!bossRush)return;
  const entry=bossRush.entry;bossRush=null;bossRematchRoom=null;bossRematchSnapshot=null;
  clearStoryInputs();changeRoom(80);Object.assign(player,{x:100,y:443,vx:0,vy:0,grounded:true,facing:1});
  health=entry.health;steam=entry.steam;toolAmmo=entry.toolAmmo;colleagueResolve=entry.colleagueResolve;colleagueHealCooldown=entry.colleagueHealCooldown;colleagueArtCooldown=entry.colleagueArtCooldown;invulnerability=60;
  logMessage='已離開 Boss 連戰，原有劇情與通關進度保留。';logTimer=220;
}
function finishBossRushStage(){
  const rush=bossRush;if(!rush||rush.phase!=='fight')return;
  // Clear temporary combat before changing rooms; all story victory flags stay untouched.
  bossRematchRoom=null;bossRematchSnapshot=null;clearStoryInputs();rush.index++;
  if(rush.index===bossRushStages.length){
    bossRush=null;changeRoom(80);health=playerMaxHealth();steam=3;invulnerability=90;
    const reward=!bossRushCleared;bossRushCleared=true;if(reward)money=Math.min(999999,money+100);
    saveProgress();logMessage=reward?'三位 Boss 連戰完成！獲得 100 幣。可再次啟動列車重打。':'Boss 連戰再次完成！通關紀錄保留。';logTimer=300;playSound(440,.5,'triangle',880);
  }else{
    rush.phase='break';rush.wait=180;changeRoom(80);health=Math.min(playerMaxHealth(),health+1);steam=3;invulnerability=90;
    logMessage='第 '+rush.index+' 場完成！恢復 1 生命、蒸汽補滿。下一場：'+bossRushStages[rush.index].name;logTimer=170;
  }
  Object.assign(player,{x:100,y:443,vx:0,vy:0,grounded:true,facing:1});
}
function updateBossRush(){
  if(!bossRush||bossRush.phase!=='break'||room!==80)return false;
  if(--bossRush.wait>0)return false;
  bossRush.phase='fight';changeRoom(bossRushStages[bossRush.index].room,false);startBossRematch(true);return true;
}
function aerialGauntletActive(){return room===79&&!aerialGauntletCleared;}
const aerialQuestSpecs=[
  {name:'雪夜急件',reward:25,brief:'冬栓的密封信，送到雲端月台的郵筒。',source:'霜封維修庫・冬栓',goal:'雲端月台地面右側郵筒'},
  {name:'校準風標',reward:30,brief:'恢復管廊、升井與西塔的三座風標。',source:'雙塔信號站・晴針',goal:'三處高台按 E 校準，再找晴針回報'},
  {name:'結霜守軍',reward:35,brief:'清除輪刃兵、投針手與巡軌蜂指定目標。',source:'避風候車室右側告示牌',goal:'斷軌棧道、冷凝管廊、西側調壓塔'},
  {name:'易碎晶體',reward:45,brief:'20 秒內無傷完成天纜試驗場三段滑索。',source:'避風候車室左側運送箱',goal:'不可途中離索；到終點後回運送箱交付'}
];
const aerialWindVanes=[{room:69,x:230,y:375,w:28,h:30},{room:70,x:710,y:305,w:28,h:30},{room:75,x:825,y:305,w:28,h:30}];
const aerialHuntTargets=[{room:68,type:0},{room:69,type:1},{room:75,type:2}];
let aerialQuestStates=[0,0,0,0],aerialWindFixed=[false,false,false],aerialHuntDone=[false,false,false],aerialCourierRun=null,aerialJournalPage=0;
function finishAerialQuest(index){
  if(aerialQuestStates[index]!==2)return;
  aerialQuestStates[index]=3;money=Math.min(999999,money+aerialQuestSpecs[index].reward);
  if(index===1||index===3)steam=3;
  saveProgress();logMessage='委託完成：'+aerialQuestSpecs[index].name+'！獲得 '+aerialQuestSpecs[index].reward+' 幣。';logTimer=240;playSound(440,.3,'triangle',660);
}
function aerialQuestAction(index){
  const spec=aerialQuestSpecs[index],state=aerialQuestStates[index];
  if(state===0){aerialQuestStates[index]=1;saveProgress();logMessage='接取委託「'+spec.name+'」：'+spec.brief;}
  else if(state===2){finishAerialQuest(index);return;}
  else if(state===3)logMessage='「'+spec.name+'」已完成。'+(index===0?'冬栓：「信送到了就好。謝謝你，小心風雪。」':'首次委託獎勵已領取。');
  else logMessage='進行中「'+spec.name+'」：'+spec.goal+'。';
  logTimer=280;
}
function failAerialCourier(message){
  if(!aerialCourierRun)return;aerialCourierRun=null;logMessage=message+'；委託保留，可從第一段重新搭乘。';logTimer=220;
}
function aerialCourierBoard(ride){
  if(room!==78||aerialQuestStates[3]!==1)return;
  const segment=aerialZiplines.indexOf(ride.line)-3;
  if(segment===0&&ride.direction===1){aerialCourierRun={next:0,ticks:0};logMessage='晶體運送開始：20 秒內無傷接續三段滑索。';logTimer=170;}
  else if(aerialCourierRun&&(ride.direction!==1||segment!==aerialCourierRun.next))failAerialCourier('運送路線中斷');
}
function aerialCourierLand(ride){
  if(!aerialCourierRun||room!==78)return;
  const segment=aerialZiplines.indexOf(ride.line)-3;
  if(segment!==aerialCourierRun.next||ride.direction!==1){failAerialCourier('運送路線中斷');return;}
  aerialCourierRun.next++;
  if(aerialCourierRun.next===3){aerialQuestStates[3]=2;aerialCourierRun=null;saveProgress();logMessage='晶體完整送抵終點！回候車室左側運送箱交付。';logTimer=260;}
}
function markAerialHunt(foe){
  if(aerialQuestStates[2]!==1)return;
  const index=aerialHuntTargets.findIndex(t=>t.room===room&&t.type===foe.type);
  if(index<0||aerialHuntDone[index])return;
  aerialHuntDone[index]=true;if(aerialHuntDone.every(Boolean))aerialQuestStates[2]=2;
  saveProgress();logMessage='指定守軍已清除 '+aerialHuntDone.filter(Boolean).length+'/3。'+(aerialQuestStates[2]===2?'返回候車室告示牌領取獎勵。':'其他目標已記在紀錄冊。');logTimer=240;
}
function interactAerialQuest(){
  const near=(x,y=435,w=36,h=50)=>overlaps(player,{x:x-12,y,w:w+24,h});
  if(room===71&&near(125)){aerialQuestAction(1);return true;}
  if(room===72&&near(810)){aerialQuestAction(2);return true;}
  if(room===72&&near(110)){aerialQuestAction(3);return true;}
  if(room===67&&near(720)){
    if(aerialQuestStates[0]===1){aerialQuestStates[0]=2;finishAerialQuest(0);}
    else {logMessage=aerialQuestStates[0]===3?'冬栓的密封信已投入郵筒。':'郵筒上寫著：收取維修庫寄出的急件。';logTimer=220;}return true;
  }
  const vaneIndex=aerialWindVanes.findIndex(v=>v.room===room&&overlaps(player,{x:v.x-12,y:v.y-12,w:v.w+24,h:v.h+12}));
  if(vaneIndex>=0){
    if(aerialQuestStates[1]===0)logMessage='這座風標需要校準。先去雙塔信號站找測候員晴針。';
    else if(!aerialWindFixed[vaneIndex]){aerialWindFixed[vaneIndex]=true;if(aerialWindFixed.every(Boolean)&&aerialQuestStates[1]===1)aerialQuestStates[1]=2;saveProgress();logMessage='風標校準 '+aerialWindFixed.filter(Boolean).length+'/3。'+(aerialQuestStates[1]===2?'返回雙塔信號站找晴針回報。':'繼續尋找其他風標。');}
    else logMessage='這座風標已恢復正常。';logTimer=240;return true;
  }
  return false;
}
function aerialZiplineNear(){
  const handX=player.x+player.w/2,handY=player.y-18;
  const candidates=[];
  for(const line of aerialZiplines){
    if(line.room!==room)continue;
    const dx=line.x2-line.x1,dy=line.y2-line.y1,t=Math.max(0,Math.min(1,((handX-line.x1)*dx+(handY-line.y1)*dy)/(dx*dx+dy*dy)));
    const distance=Math.hypot(handX-line.x1-dx*t,handY-line.y1-dy*t);
    if(distance<35)candidates.push({line,t,distance,forward:player.facing>0?t<.95:t>.05});
  }
  candidates.sort((a,b)=>Number(b.forward)-Number(a.forward)||a.distance-b.distance);
  return candidates[0]||null;
}
function startAerialZipline(){
  const near=aerialZiplineNear();if(!near)return false;
  aerialZiplineRide={...near,direction:near.t<.08?1:near.t>.92?-1:player.facing};
  player.vx=player.vy=0;player.grounded=false;healTimer=0;dashTimer=0;variableJump=false;jumpBuffer=coyoteTime=0;
  player.x=near.line.x1+(near.line.x2-near.line.x1)*near.t-player.w/2;player.y=near.line.y1+(near.line.y2-near.line.y1)*near.t+18;
  logMessage='蒸汽滑索：跳躍、衝刺或再按 E 可離索。';logTimer=170;playSound(300,.15,'triangle',540);aerialCourierBoard(aerialZiplineRide);return true;
}
function advanceAerialGauntlet(){
  if(!aerialGauntletActive())return;
  if(gauntletWait>0){if(--gauntletWait===0){spawnWildEnemies(aerialGauntletWaves[gauntletWave-1]);logMessage='末班守線戰：第 '+gauntletWave+' / 3 波！';logTimer=140;playSound(220,.3,'triangle',440);}return;}
  if(wildEnemies.every(e=>e.health<=0)){
    citadelShots.length=0;
    if(gauntletWave<3){gauntletWave++;gauntletWait=100;}
    else {aerialGauntletCleared=true;money=Math.min(999999,money+40);saveProgress();logMessage='末班守線戰完成！獲得 40 幣，返回貨場的門已開啟。';logTimer=250;}
  }
}
function updateAerialZipline(){
  if(!aerialZiplineRide)return;
  if(jumpQueued||dashQueued||interactQueued){
    failAerialCourier('晶體運送途中離索');
    aerialZiplineRide=null;player.vx=player.facing*3.5;player.vy=jumpQueued?-10.2:0;variableJump=jumpQueued;jumpQueued=false;interactQueued=false;jumpBuffer=coyoteTime=0;return;
  }
  const ride=aerialZiplineRide,line=ride.line,length=Math.hypot(line.x2-line.x1,line.y2-line.y1);
  ride.t=Math.max(0,Math.min(1,ride.t+ride.direction*6.2/length));
  player.x=line.x1+(line.x2-line.x1)*ride.t-player.w/2;player.y=line.y1+(line.y2-line.y1)*ride.t+18;player.facing=ride.direction;
  player.vx=player.vy=0;player.grounded=false;
  if(ride.t===0||ride.t===1){
    aerialZiplineRide=null;
    const landing=roomPlatforms[room].find(p=>Math.abs(p.y-player.y-player.h)<2&&player.x+player.w>p.x&&player.x<p.x+p.w);
    if(landing){player.y=landing.y-player.h;player.grounded=true;doubleJumpUsed=false;}
    logMessage='已抵達滑索終點，可按 E 反向搭乘。';logTimer=150;playSound(500,.1,'triangle',330);aerialCourierLand(ride);
  }
}
function sharedShotsHere(){return isCitadelEnemyRoom()||isAerialRoom();}
function aerialNeighbor(direction){
  const delta={left:-1,right:1,up:-5,down:5}[direction],target=room+delta;
  return aerialEdges.some(([a,b])=>(a===room&&b===target)||(b===room&&a===target))?target:null;
}
function moveAerial(direction){
  if(room===67&&direction==='left'){changeRoom(62);Object.assign(player,{x:850,y:443,vx:0,vy:0,grounded:true,facing:-1});return;}
  const target=aerialNeighbor(direction);
  if(target===null){logMessage='鐵道在此中斷。按 Tab 查看相連月台。';logTimer=160;return;}
  if(target===76&&!aerialRelays.every(Boolean)){logMessage='調度室的安全閘尚未開啟。先啟動兩座信號裝置。';logTimer=220;return;}
  changeRoom(target);
  if(direction==='down')Object.assign(player,{x:220,y:363,vx:0,vy:0,grounded:true});
  if(direction==='up')Object.assign(player,{x:805,y:443,vx:0,vy:0,grounded:true});
}
function enterAerial(){
  if(!citadelSurveyed){logMessage='先啟動巨鐘觀測台，才能開啟通往天軌的艙門。';logTimer=210;return;}
  const first=!aerialEntered;aerialEntered=true;aerialCheckpoints[0].station.activated=true;activeCheckpoint='aerialGate';
  changeRoom(67);Object.assign(player,{x:100,y:443,vx:0,vy:0,grounded:true});invulnerability=90;saveProgress();
  logMessage=first?'區域 6：霜汽天軌。女同事：「十年前的調度紀錄，或許還留在上面。」':'回到霜汽天軌，兩座信號裝置的進度已保留。';logTimer=300;
}
function resetAerialProgress(){
  resetIceTowerProgress();
  aerialZiplineRide=null;bossRush=null;bossRushCleared=false;previousRushCleared=false;
  aerialQuestStates=[0,0,0,0];aerialWindFixed=[false,false,false];aerialHuntDone=[false,false,false];aerialCourierRun=null;aerialJournalPage=0;
  aerialEntered=false;aerialRelays=[false,false];aerialArchiveRead=false;aerialLoot=[false,false,false];
  aerialWarmthQuest=0;aerialParts=[false,false,false];aerialTrialCleared=false;aerialGauntletCleared=false;
  aerialCheckpoints.forEach(c=>c.station.activated=false);
}
function updateAerialEnemy(foe){
  if(foe.flash>0)foe.flash--;if(foe.cooldown>0)foe.cooldown--;
  if(foe.stun>0)foe.stun--;
  else if(foe.state==='warning'){
    if(--foe.timer<=0){
      if(foe.type===1){
        const angle=Math.atan2(foe.targetY-foe.y-20,foe.targetX-foe.x-17);
        for(const spread of [-.22,0,.22])citadelShots.push({x:foe.x+10,y:foe.y+12,w:16,h:8,vx:Math.cos(angle+spread)*4,vy:Math.sin(angle+spread)*4,life:130,active:true,owner:foe,kind:'frostNeedle'});
        foe.state='recover';foe.timer=110;playSound(740,.12,'triangle',440);
      }else if(foe.type===2){foe.diveVX=(Math.max(100,Math.min(820,foe.targetX))-foe.x)/28;foe.diveVY=(Math.min(440,foe.targetY)-foe.y)/28;foe.state='dive';foe.timer=28;}
      else {const floor=roomPlatforms[room].find(p=>p.y===485&&foe.x>=p.x&&foe.x+foe.w<=p.x+p.w);foe.chargeMin=floor.x+8;foe.chargeMax=floor.x+floor.w-foe.w-8;foe.state='lunge';foe.timer=32;}
    }
  }else if(foe.state==='lunge'){
    foe.x+=foe.direction*6;
    if(--foe.timer<=0||foe.x<=foe.chargeMin||foe.x>=foe.chargeMax){foe.x=Math.max(foe.chargeMin,Math.min(foe.chargeMax,foe.x));foe.minX=Math.max(foe.chargeMin,foe.x-65);foe.maxX=Math.min(foe.chargeMax,foe.x+65);foe.state='recover';foe.timer=85;}
  }else if(foe.state==='dive'){
    foe.x+=foe.diveVX;foe.y+=foe.diveVY;if(--foe.timer<=0){foe.state='recover';foe.timer=75;}
  }else if(foe.state==='recover'){
    if(foe.type===2){foe.x+=(foe.homeX-foe.x)*.06;foe.y+=(foe.homeY-foe.y)*.06;}
    if(--foe.timer<=0){foe.state='patrol';foe.cooldown=110;}
  }else{
    foe.phase+=.04;
    if(foe.type===2){foe.x=foe.homeX+Math.sin(foe.phase)*50;foe.y=foe.homeY+Math.cos(foe.phase)*20;}
    else if(foe.type===0){foe.x+=foe.direction*.6;if(foe.x<=foe.minX||foe.x>=foe.maxX){foe.x=Math.max(foe.minX,Math.min(foe.maxX,foe.x));foe.direction*=-1;}}
    const dx=player.x-foe.x,dy=player.y-foe.y;
    if(foe.cooldown===0&&Math.abs(dx)<(foe.type===0?200:330)&&Math.abs(dy)<(foe.type===2?250:95)){
      foe.state='warning';foe.timer=foe.type===0?45:60;foe.direction=dx<0?-1:1;foe.targetX=player.x;foe.targetY=player.y;
    }
  }
  if(overlaps(player,foe))hurtPlayer(foe.x+17);
}
function updateAerialRoom(){
  if(aerialCourierRun&&++aerialCourierRun.ticks>1200)failAerialCourier('晶體運送超時');
  const lift=roomPlatforms[room].find(p=>p.aerialLift);
  if(lift){const riding=player.grounded&&Math.abs(player.y+player.h-lift.y)<.01&&player.x+player.w>lift.x&&player.x<lift.x+lift.w,oldY=lift.y;lift.y+=lift.direction*1.2;if(lift.y<=265||lift.y>=405){lift.y=Math.max(265,Math.min(405,lift.y));lift.direction*=-1;}if(riding)player.y+=lift.y-oldY;}
  if(room===69&&wildTicks%220>=135&&wildTicks%220<178&&overlaps(player,aerialJet))hurtPlayer(554,true);
  updateCitadelShots();
}
function updateAerialPickups(){
  const checkpoint=aerialCheckpoints.find(c=>c.room===room);
  if(checkpoint&&!checkpoint.station.activated&&overlaps(player,checkpoint.station)){checkpoint.station.activated=true;activeCheckpoint=checkpoint.id;health=playerMaxHealth();healingGlow();saveProgress();logMessage=checkpoint.name+'休息站已啟動。';logTimer=190;}
  aerialCaches.forEach((cache,i)=>{if(cache.room===room&&!aerialLoot[i]&&overlaps(player,cache)){aerialLoot[i]=true;money=Math.min(999999,money+cache.reward);steam=3;saveProgress();logMessage='天軌補給：獲得 '+cache.reward+' 枚齒輪幣，蒸汽已補滿。';logTimer=190;}});
  aerialWarmthParts.forEach((part,i)=>{if(part.room===room&&!aerialParts[i]&&overlaps(player,part)){aerialParts[i]=true;saveProgress();logMessage='找到暖爐零件 '+aerialParts.filter(Boolean).length+'/3。帶回避風候車室交給女同事。';logTimer=230;}});
  if(room===78&&!aerialTrialCleared&&overlaps(player,aerialTrialGoal)){aerialTrialCleared=true;money=Math.min(999999,money+30);steam=3;saveProgress();logMessage=aerialQuestStates[3]===2?'天纜試煉完成，獲得 30 幣！晶體無損，回候車室交付。':'三段天纜試煉完成！首次獲得 30 幣，右側可返回高架。';logTimer=250;}
}
function interactAerial(){
  if(room===76&&overlaps(player,door)){enterIceTower();return;}
  const side=aerialSideSpecs.find(s=>s.room===room);
  if(side&&(overlaps(player,exitDoor)||(room===78&&overlaps(player,{x:900,y:310,w:48,h:80})))){
    if(bossRush){logMessage='Boss 連戰準備中，按 T 放棄後可離開。';logTimer=160;return;}
    if(aerialGauntletActive()){logMessage='守住末班線，完成三波後才能離開。';logTimer=160;return;}
    changeRoom(side.parent);Object.assign(player,{x:side.gate.x+5,y:side.gate.y+side.gate.h-player.h,vx:0,vy:0,grounded:true});return;
  }
  const entry=aerialSideSpecs.find(s=>s.parent===room&&overlaps(player,s.gate));if(entry){changeRoom(entry.room);return;}
  if(room===80&&overlaps(player,aerialConsole)){startBossRush();return;}
  if(interactAerialQuest())return;
  if(startAerialZipline())return;
  const station=nearbyStation();
  if(station){health=playerMaxHealth();healingGlow();activeCheckpoint=station.id;saveProgress();logMessage='休息完畢。I 更換裝備，G 傳送。';logTimer=180;return;}
  if(room===(aerialCheckpoints[1].station.activated?72:67)&&Math.abs(player.x-550)<65&&player.y>400){
    if(room===72&&aerialWarmthQuest===0){aerialWarmthQuest=1;saveProgress();logMessage='女同事：「幫我找三個暖爐零件：維修庫、天纜試驗場、西側塔高台。我來修候車室。」';}
    else if(room===72&&aerialWarmthQuest===1&&aerialParts.every(Boolean)){aerialWarmthQuest=2;money=Math.min(999999,money+35);health=playerMaxHealth();steam=3;healingGlow();saveProgress();logMessage='兩人修好暖爐。獲得 35 幣與完整補給。主角：「……別再凍著了。」';}
    else if(room===72&&aerialWarmthQuest===1)logMessage='女同事：「暖爐零件 '+aerialParts.filter(Boolean).length+'/3。別逞強，我會在這裡等你。」';
    else logMessage=aerialArchiveRead?'女同事：「不管紀錄裡藏著什麼，這次我們一起查。」':aerialRelays.some(Boolean)?'女同事：「信號亮了。別走太快，你的關節也結霜了。」 主角：「先顧好你自己。」':'女同事：「這麼冷，你的核心還好嗎？」 主角：「能走。跟緊。別踩斷軌。」';logTimer=310;return;
  }
  if(room===77&&Math.abs(player.x-125)<60&&player.y>400){aerialQuestAction(0);return;}
  if(overlaps(player,exitDoor)){moveAerial('left');return;}
  if(overlaps(player,door)){moveAerial('right');return;}
  if(aerialNeighbor('up')!==null&&overlaps(player,citadelUpGate)){moveAerial('up');return;}
  if(aerialNeighbor('down')!==null&&overlaps(player,citadelDownGate)){moveAerial('down');return;}
  const relay=aerialRelayRooms.indexOf(room);
  if((relay>=0||room===76)&&overlaps(player,aerialConsole)){
    if(relay>=0){aerialRelays[relay]=true;steam=3;saveProgress();logMessage='天軌信號：'+aerialRelays.filter(Boolean).length+'/2。'+(aerialRelays.every(Boolean)?'封存調度室的安全閘已開啟。':'另一座信號裝置還未亮起。');}
    else if(!aerialArchiveRead){aerialArchiveRead=true;money=Math.min(999999,money+50);saveProgress();logMessage='取得調度殘頁與 50 幣：天軌在崩塌前收到停機令。主角：「……有人提前知道。」';playSound(440,.5,'triangle',660);}
    else logMessage='調度殘頁已記錄在紀錄冊。可以返回候車室與女同事交談，或繼續探索天軌。';
    logTimer=340;return;
  }
  logMessage='沿兩層鐵道尋找信號塔。跳躍配合衝刺可跨過斷軌，按 Tab 查看路線。';logTimer=230;
}
function citadelNeighbor(direction){
  const edge=citadelEdges.find(([a,b])=>direction==='right'?a===room&&b===room+1:direction==='left'?b===room&&a===room-1:direction==='down'?a===room&&b===room+5:b===room&&a===room-5);
  return edge?(edge[0]===room?edge[1]:edge[0]):null;
}
function moveCitadel(direction){
  if(direction==='left'&&room===43){beginCitadelLift(39);return;}
  if(direction==='right'&&room===62){enterAerial();return;}
  const target=citadelNeighbor(direction);
  if(target===null){logMessage='這一側已被廢墟封住，查看地圖尋找其他通路。';logTimer=150;return;}
  if(target===62&&!citadelRelays.every(Boolean)){logMessage='觀測台尚未通電。先啟動東部、中央與西部三座配電裝置。';logTimer=220;return;}
  changeRoom(target);
  if(direction==='down')Object.assign(player,{x:220,y:363,vx:0,vy:0,grounded:true});
  if(direction==='up')Object.assign(player,{x:805,y:443,vx:0,vy:0,grounded:true});
}
function isDockRoom(){return room>=36&&room<=42;}
function roamingEnemiesHere(){return isWildRoom()||isDockRoom()||isCitadelEnemyRoom()||isAerialRoom()||isUnderworld()||isMechanicalRoom()||isResonanceRoom();}
let dockEntered=false,dockFallPending=false,dockFallTick=-1,dockArrivalStage=0,dockShortcut=false;
const dockArrivalLines=[
  '女同事：「……下面竟然還有一座工廠。」',
  '主角：「別勉強。你的核心還沒穩住。」',
  '主角：「留在燈旁邊。我去找出路，會回來接你。」'
];
function dockArrivalActive(){return room===36&&dockArrivalStage>0&&dockArrivalStage<=dockArrivalLines.length;}
const dockEnemyTypes=[{name:'染疫熔錘鑄工',hp:4,color:'#a66c47'},{name:'輻射熔渣炮手',hp:4,color:'#987852'},{name:'吊鏈熱束機',hp:3,color:'#927466'}];
const dockJet={x:560,y:395,w:45,h:90};
const dockLever={x:835,y:430,w:30,h:55};
let dockSideLoot=[false,false];
const dockSideGates={37:{x:265,y:320,w:45,h:75,target:41},38:{x:440,y:255,w:45,h:75,target:42}};
const dockSideReturns={38:{x:110,y:405,w:44,h:80,target:41},39:{x:110,y:405,w:44,h:80,target:42}};
const dockSideCaches=[{room:41,x:505,y:310,w:26,h:30,reward:20},{room:42,x:420,y:305,w:26,h:30,reward:30}];
const coolantJet={x:470,y:385,w:45,h:100};
// Quest 1: 0 unknown, 1 accepted, 2 assistant found, 3 defeated, 4 reported.
let smithQuestStage=0,assistantIntroIndex=0;
const blacksmith={x:730,y:431,w:42,h:54};
const assistantGoods=[{name:'小型修理包 · 生命 +1',price:8,health:1},{name:'雙重修理包 · 生命 +2',price:14,health:2},{name:'蒸汽補充罐 · 蒸汽 +1',price:6,steam:1},{name:'滿壓蒸汽罐 · 蒸汽補滿',price:15,steam:3}];
let assistantShopPage='supplies';
let attackToolsRepaired=false,assistantToolRepairTicks=0;
function toolsUsable(){return !prisonUnarmed()&&(!postFall||attackToolsRepaired);}
function beginAssistantToolRepair(){
  if(smithQuestStage<3){townNotice='先讓助手恢復清醒，才能修復工具。';return;}
  if(attackToolsRepaired){townNotice='攻擊工具已修好；可回休息站補充彈藥。';return;}
  if(!postFall){townNotice='攻擊工具仍可正常使用。';return;}
  townMenu=null;assistantToolRepairTicks=120;clearStoryInputs();player.vx=player.vy=0;
  logMessage='助手：「我來修好你的工具。請稍等一下。」';logTimer=160;
}
function updateAssistantToolRepair(){
  if(--assistantToolRepairTicks%18===0){addSparks(player.x+24,player.y+21,'#e2c997');playSound(640,.05,'triangle',420);}
  if(assistantToolRepairTicks===0){attackToolsRepaired=true;toolAmmo=4;saveProgress();logMessage='攻擊工具已修復！按 F 使用，休息站按 E 補滿彈藥。';logTimer=260;playSound(440,.3,'triangle',660);}
}
const assistantGearOffers=[{slot:'red',id:'chaincoil',name:'鐵鍊增幅器',price:45},{slot:'blue',id:'heatplate',name:'隔熱護板',price:35},{slot:'yellow',id:'salvagelens',name:'拾荒透鏡',price:25}];
const assistantGate={x:438,y:260,w:48,h:75};
const assistantIntroLines=[
  '助手：「師傅……別過來……我控制不住鑽臂了！」',
  '主角：「鐵匠在等你。我會讓它停下來。」',
  '助手的核心閃出綠光，鑽臂鑽進了地板。'
];
function assistantIntroActive(){return room===40&&smithQuestStage>0&&smithQuestStage<3&&assistantIntroIndex<assistantIntroLines.length;}
function assistantActive(){return room===40&&((smithQuestStage>0&&smithQuestStage<3)||bossRematchRoom===room)&&!assistantIntroActive()&&assistantBoss.health>0;}
function assistantVulnerable(){return assistantActive()&&!['burrow','eruptionTell'].includes(assistantBoss.state);}
const assistantBoss={x:665,y:419,w:66,h:66,health:22,maxHealth:22,state:'idle',timer:65,phase:1,attackIndex:0,move:'traps',direction:-1,vy:0,targetX:665,flash:0,musicTick:0};
const assistantTraps=[],assistantSpikes=[];
function resetAssistant(){
  Object.assign(assistantBoss,{x:665,y:419,w:66,h:66,throwTimer:0,health:smithQuestStage>=3?0:22,maxHealth:22,state:smithQuestStage>=3?'defeated':'idle',timer:65,phase:1,attackIndex:0,move:'traps',direction:-1,vy:0,targetX:665,flash:0,musicTick:0});
  assistantIntroIndex=0;assistantTraps.length=0;assistantSpikes.length=0;
}
function smithQuestText(){return ['任務 1：與廢塢的鐵匠交談','任務 1：尋找被感染的助手 · 舊泵房高處','任務 1：阻止失控的助手','任務 1：返回廢塢，向鐵匠回報','任務 1：已完成 · 助手已獲救'][smithQuestStage];}
function talkToBlacksmith(){
  if(smithQuestStage===0){smithQuestStage=1;logMessage='鐵匠：「助手被感染了！請去舊泵房高處找他。」任務 1 已接取。';}
  else if(smithQuestStage<3)logMessage='鐵匠：「跟著散落的螺帽走。他在舊泵房高處，拜託帶他回來。」';
  else if(smithQuestStage===3){smithQuestStage=4;money=Math.min(999999,money+50);health=playerMaxHealth();healingGlow();logMessage='任務 1 完成！助手已獲救。獲得 50 枚齒輪幣，另獲女同事修復組件。';}
  else logMessage=coworkerRepaired?'鐵匠：「助手好多了。你們去巨城時，記得照顧彼此。」':'鐵匠：「修復組件已備好，去替你的同伴換上吧。」';
  logTimer=300;saveProgress();playSound(330,.22,'triangle',440);
}
const wildPogoGate = {x: 730, y: 260, w: 45, h: 80};
const wildPogoGoal = {x: 850, y: 235, w: 34, h: 40};
const wildPogoTargets = [{x:280,y:440,w:54,h:18,flash:0},{x:450,y:375,w:54,h:18,flash:0},{x:620,y:310,w:54,h:18,flash:0}];
const wildTrap = {x: 425, y: 465, w: 60, h: 20};
let wildTicks = 0, wildGauntletCleared = false, wildPogoRewardClaimed = false, wildPogoFinished = false, gauntletWave = 0, gauntletWait = 0;
const wildEnemyTypes = [{name:'染疫草刃衛',hp:3,color:'#a49c6a'},{name:'輻射風弩手',hp:3,color:'#7b8870'},{name:'變異巡空蜂',hp:2,color:'#a68a5e'}];
let duelistDefeated=false,duelIntroIndex=0;
const duelistLines=[
  '女同事：「……是你？十年前，我以為你已經……」',
  '主角：「我回來了。你身上那些裂痕，是輻射？」',
  '女同事：「別靠近！我快要控制不住這把劍了……」',
  '主角：「……我不會把你留在這裡。」'
];
const duelist={x:690,y:431,w:36,h:54,health:18,maxHealth:18,irradiated:true,state:'idle',timer:65,direction:-1,phase:1,attackIndex:0,move:'dash',vy:0,flash:0,musicTick:0,combo:0};
function duelIntroActive() {return room===35&&!duelistDefeated&&duelIntroIndex<duelistLines.length;}
function duelistActive() {return room===35&&(!duelistDefeated||bossRematchRoom===room)&&duelist.health>0&&!duelIntroActive();}
function resetDuelist() {
  Object.assign(duelist,{x:690,y:431,health:duelistDefeated?0:18,maxHealth:18,state:'idle',timer:65,direction:-1,phase:1,attackIndex:0,move:'dash',vy:0,flash:0,musicTick:0,combo:0});duelIntroIndex=0;
}
let altar1Claimed = false, spearQueued = false, spearCooldown = 0;
const wildAltar1 = {x:210,y:351,w:40,h:54};
function playerMaxHealth() { return 3 + (altar1Claimed ? 1 : 0); }
const ironSpear = {active:false,x:0,y:0,w:48,h:14,vx:0,damage:3,phase:'out',ticks:0,hit:new Set()};
function resetIronSpear() { ironSpear.active=false;ironSpear.hit.clear();spearQueued=false;spearCooldown=0; }
const wildEnemies = [];
const gauntletWaves=[[{type:0,x:650}],[{type:0,x:350},{type:1,x:720}],[{type:0,x:320},{type:1,x:740},{type:2,x:610}]];
function spawnWildEnemies(specs) {
  wildEnemies.length = 0;
  specs.forEach((spec, index) => {
    const flyer = spec.type === 2;
    const floor = roomPlatforms[room].find(p => p.y === 485 && spec.x >= p.x && spec.x + 34 <= p.x + p.w);
    const low = flyer ? Math.max(90, spec.x - 85) : Math.max(floor.x + 35, spec.x - 70);
    const high = flyer ? Math.min(840, spec.x + 85) : Math.min(floor.x + floor.w - 68, spec.x + 70);
    const hp=(isResonanceRoom()?resonanceEnemyTypes:isMechanicalRoom()?mechanicalEnemyTypes:isUnderworld()?underworldEnemyTypes:isAerialRoom()?aerialEnemyTypes:isCitadelEnemyRoom()?citadelEnemyTypes:wildEnemyTypes)[spec.type].hp;
    wildEnemies.push({x:spec.x,y:flyer?285:445,w:34,h:40,type:spec.type,irradiated:true,health:hp,maxHealth:hp,
      direction:-1,state:'patrol',timer:0,cooldown:110+index*45,flash:0,stun:0,phase:index,minX:low,maxX:high,homeX:spec.x,homeY:flyer?285:445,
      shot:{x:0,y:0,w:16,h:8,vx:0,vy:0,life:0,active:false}});
  });
}
function startPogoRun(message = '按住 S 加滑鼠左鍵下劈齒輪，反彈後繼續前進。') {
  resetIronSpear();
  Object.assign(player,{x:70,y:443,vx:0,vy:0,grounded:true,facing:1});
  keys.clear(); jumpQueued=false; jumpBuffer=0; coyoteTime=0; wallJumpLock=0; attackQueued=false; attackTimer=0; attackCooldown=0; dashQueued=false; dashTimer=0; dashCooldown=0;
  toolQueued=false; spearQueued=false; toolProjectile.active=false; healQueued=false; healTimer=0; wildPogoFinished=false;
  wildPogoTargets.forEach(target=>target.flash=0); logMessage=message; logTimer=220;
}
function resetWildRoom() {
  resetPrisonRoom();resetBranchRoom();
  aerialZiplineRide=null;aerialCourierRun=null;
  wildTicks=0; wildEnemies.length=0; gauntletWave=0; gauntletWait=0;
  citadelShots.length=0;
  resetCitadelArena();resetAerialBoss();resetMechanicalBoss();resetResonanceRoom();resetIceTowerRoom();resetMainCityRoom();
  if(isCitadelGauntlet()){if(citadelGauntletActive()){gauntletWave=1;gauntletWait=90;}return;}
  resetAssistant();
  if(isPrisonArea()||isBranchArea()||isFrontier())return;
  if(isResonanceRoom()){spawnWildEnemies(resonanceZones[room-162].enemies);return;}
  if(isMechanicalRoom()){mechanicalTicks=0;const lift=roomPlatforms[room].find(p=>p.mechanicalLift);if(lift){lift.y=405;lift.direction=-1;}spawnWildEnemies(mechanicalZones[room-150].enemies);if(room===159){if(mechanicalArchiveRead)wildEnemies.forEach(e=>e.health=0);else wildEnemies[0].health=wildEnemies[0].maxHealth=14;}return;}
  if(isUnderworld()){spawnWildEnemies(underworldZones[room-142].enemies);if(room===148){if(underworldGuardDefeated)wildEnemies.forEach(e=>e.health=0);else wildEnemies[0].health=wildEnemies[0].maxHealth=10;}return;}
  if(isAerialRoom()){
    const lift=roomPlatforms[room].find(p=>p.aerialLift);if(lift){lift.y=405;lift.direction=-1;}
    if(room===79){if(!aerialGauntletCleared){gauntletWave=1;gauntletWait=90;}return;}
    spawnWildEnemies(aerialZones[room-67].enemies);return;
  }
  if(isCitadelRoom()){
    const zone=citadelZones[room-43];const lift=zone.platforms.find(p=>p.citadelLift);if(lift){lift.y=405;lift.direction=-1;}
    spawnWildEnemies(zone.enemies);for(const foe of wildEnemies)foe.health=foe.maxHealth=citadelEnemyTypes[foe.type].hp;return;
  }
  if(isDockRoom()){
    const lift=roomPlatforms[room].find(p=>p.dockLift);if(lift){lift.y=400;lift.direction=-1;}
    spawnWildEnemies(dockZones[room-36].enemies);
    for(const foe of wildEnemies)foe.health=foe.maxHealth=dockEnemyTypes[foe.type].hp;
    return;
  }
  if (!isWildRoom()) return;
  if (room===35) {resetDuelist();return;}
  if (room===34) { startPogoRun(); return; }
  if (room===33 && !wildGauntletCleared) { gauntletWave=1; gauntletWait=75; return; }
  spawnWildEnemies(wildZones[room-28].enemies);
}

installPrisonRooms();installBranchRooms();
let visitedRooms = Array.from({length: roomPlatforms.length}, (_, i) => i === 0);
let forestBossKey = false, forestBossDefeated = false, forestSeedOwned = false, forestSeedPlanted = false, importantGear1 = false, farewellStage = 0, reunionStage = 0;
const reunionLines = [
  '小孩：「你回來了！我就知道你一定會回來！」',
  '主角：「……別跑那麼快，小心跌倒。」',
  '小孩：「我好想你！這次可以多待一會兒嗎？」',
  '主角：「我只是回來看看。……你過得好嗎？」'
];
function reunionActive() { return room === 10 && reunionStage >= 1 && reunionStage <= reunionLines.length; }
const farewellLines = [
  '小孩：「新的路出現了……你真的要走了嗎？」',
  '主角：「嗯。我得繼續往前。你回鎮上吧。」',
  '小孩：「我會想念你的。你一定要平安回來喔！」',
  '主角：「……照顧好自己。還有，謝謝你。」'
];
function farewellActive() { return room === 12 && farewellStage >= 1 && farewellStage <= farewellLines.length; }
const seedSoil = {x: 500, y: 455, w: 40, h: 30};
const seedGate = {x: 455, y: 260, w: 50, h: 80};
const forestKeyCard = {x: 200, y: 375, w: 24, h: 30};
function inBossRoom() { return room === 3 || room === 27; }
let room = 0, coreCollected = false, reactorPowered = false, bossDefeated = false, bossActive = false, bossIntroTimer = 0, bossVictoryTimer = 0, interactQueued = false;
const boss = {x: 650, y: 409, w: 70, h: 76, health: 10, maxHealth: 10, state: 'idle', timer: 90, direction: -1, flash: 0, musicTick: 0, nextAttack: 'magnet', phase: 1};
const bossShot = {x: 0, y: 0, w: 24, h: 24, direction: 1, active: false};
const forestBossSeeds = [];
const forestBossWave = {x: 0, y: 463, w: 74, h: 22, vx: 0, active: false};
const forestBossMusic = {
  melody: [196, 261.63, 311.13, 392, 349.23, 311.13, 261.63, 233.08, 196, 293.66, 349.23, 440, 392, 349.23, 293.66, 261.63],
  bass: [98, 98, 116.54, 116.54, 130.81, 130.81, 87.31, 87.31]
};
function resetBoss() { Object.assign(boss, {x:650,y:409,maxHealth:room===27?14:10,health:room===27?14:10, state: 'idle', timer: 90, direction: -1, flash: 0, musicTick: 0, nextAttack: 'magnet', phase: 1}); bossActive = inBossRoom()&&!bossRoomCleared(); bossIntroTimer = bossActive ? 120 : 0; bossVictoryTimer = 0; bossShot.active = false; forestBossSeeds.length = 0; forestBossWave.active = false; if (room === 27) boss.nextAttack = 'seedRain'; }

// Rematches never change saved victories, quest stages or story rewards.
let bossRematchRoom=null,bossRematchSnapshot=null;
function bossRoomCleared(){
  return isBranchBossRoom()?branches.bosses[branchAreaIndex()]:room===182?prison.wardenDefeated:room===171?resonanceBossDefeated:isExtraBossRoom()?arenaBossCleared():room===3?bossDefeated:room===27?forestBossDefeated:room===35?duelistDefeated:room===40?smithQuestStage>=3:isCitadelArena()?citadelBossDefeated[room-63]:false;
}
function endBossRematch(message='已離開戰鬥回憶。',victory=false){
  if(bossRush){if(victory)finishBossRushStage();else cancelBossRush();return;}
  if(bossRematchRoom===null)return;
  const snapshot=bossRematchSnapshot;bossRematchRoom=null;bossRematchSnapshot=null;
  changeRoom(room);
  Object.assign(player,snapshot.player);health=snapshot.health;steam=snapshot.steam;toolAmmo=snapshot.toolAmmo;colleagueResolve=snapshot.colleagueResolve;colleagueHealCooldown=snapshot.colleagueHealCooldown;colleagueArtCooldown=snapshot.colleagueArtCooldown;coins.push(...snapshot.coins);
  invulnerability=60;healTimer=0;attackQueued=false;attackCooldown=0;dashQueued=false;dashCooldown=0;jumpQueued=false;interactQueued=false;healQueued=false;keys.clear();
  logMessage=message;logTimer=220;
}
function startBossRematch(rush=false){
  if((!rush&&!bossRoomCleared())||dockFallPending)return;
  bossRematchSnapshot={player:{x:player.x,y:player.y,vx:0,vy:0,grounded:player.grounded,facing:player.facing},health,steam,toolAmmo,colleagueResolve,colleagueHealCooldown,colleagueArtCooldown,coins:coins.map(coin=>({...coin}))};
  changeRoom(room,!rush);bossRematchRoom=room;
  Object.assign(player,{x:100,y:443,vx:0,vy:0,grounded:true,facing:1});if(!rush){health=playerMaxHealth();steam=3;toolAmmo=toolsUsable()?4:0;}invulnerability=90;
  if(inBossRoom()){resetBoss();bossActive=true;bossIntroTimer=90;}
  else if(room===35){resetDuelist();duelist.health=duelist.maxHealth;}
  else if(room===40){resetAssistant();assistantBoss.health=assistantBoss.maxHealth;assistantBoss.state='idle';}
  else if(isBranchBossRoom()){resetBranchRoom();branchBoss.health=branchBoss.maxHealth;}
  else if(room===182){resetPrisonRoom();prisonWarden.health=42;}
  else if(room===171){resetResonanceRoom();resonanceBoss.health=resonanceBoss.maxHealth;}
  else if(isExtraBossRoom()){resetMechanicalBoss();mechanicalBoss.health=mechanicalBoss.maxHealth;mechanicalBoss.intro=90;}
  else if(isAerialBossRoom())resetAerialBoss();
  else {resetCitadelArena();citadelArenaBoss.health=citadelArenaBoss.maxHealth;citadelArenaBoss.state='idle';}
  duelIntroIndex=duelistLines.length;assistantIntroIndex=assistantIntroLines.length;citadelArenaIntroIndex=3;
  keys.clear();jumpQueued=false;attackQueued=false;attackCooldown=0;dashQueued=false;dashCooldown=0;healQueued=false;interactQueued=false;roomTitleTimer=0;
  logMessage=rush?'第 '+(bossRush.index+1)+' / 3 場：'+bossRushStages[bossRush.index].name+'。保持警戒！':'戰鬥回憶開始！按 T 退出，獎勵與劇情進度不變。';logTimer=220;
}
const door = {x: 900, y: 405, w: 60, h: 80};
const exitDoor = {x: 0, y: 405, w: 60, h: 80};
const goal = {x: 845, y: 440, w: 36, h: 45};
const elevatorGoal = {x: 855, y: 145, w: 34, h: 40};
const arenaExit = {x: 880, y: 405, w: 60, h: 80};
const greenhouseGoal = {x: 865, y: 165, w: 30, h: 40};
const branchDoor = {x: 70, y: 115, w: 50, h: 80};
const workshopWalls = [{x:390,y:210,w:18,h:205}, {x:510,y:210,w:18,h:205}];
const mineSaw = {x: 480, y: 445, w: 40, h: 40};
const branchVent = {x: 465, y: 410, w: 55, h: 75};
const courseFinish = {x: 860, y: 240, w: 38, h: 40};
const courseVent = {x: 390, y: 320, w: 40, h: 35, cycle: 0};
let courseTicks = 0, courseRunning = false, courseFinished = false, courseBestTicks = null, courseRewardClaimed = false;
const thorns = {x: 355, y: 455, w: 65, h: 30, cycle: 0};
const rollingGear = {x: 480, y: 445, w: 40, h: 40, direction: 1, angle: 0};
const weakWall = {x: 800, y: 425, w: 25, h: 60, broken: false, flash: 0};
const piston = {x: 720, y: 180, w: 40, h: 75, cycle: 0};
const controlSwitch = {x: 475, y: 308, w: 30, h: 37, active: false};
const jumpUpgrade = {x: 540, y: 315, w: 24, h: 30};
let doubleJumpUnlocked = false, doubleJumpUsed = false, wallJumpLock = 0;
const spring = {x: 115, y: 468, w: 40, h: 17, flash: 0};
const supply = {x: 200, y: 235, w: 22, h: 25, available: true};
const steamCanister = {x: 260, y: 380, w: 20, h: 25, available: true};
const crates = [
  {x: 260, y: 451, w: 34, h: 34, health: 2, flash: 0, dropped: false},
  {x: 770, y: 451, w: 34, h: 34, health: 2, flash: 0, dropped: false},
  {x: 300, y: 451, w: 34, h: 34, health: 2, flash: 0, dropped: false},
  {x: -1000, y: 0, w: 0, h: 0, health: 0, flash: 0, dropped: false},
  {x: 290, y: 451, w: 34, h: 34, health: 2, flash: 0, dropped: false},
  {x: -1000, y: 0, w: 0, h: 0, health: 0, flash: 0, dropped: false},
  {x: 700, y: 451, w: 34, h: 34, health: 2, flash: 0, dropped: false},
  {x: 680, y: 451, w: 34, h: 34, health: 2, flash: 0, dropped: false},
  {x: 600, y: 451, w: 34, h: 34, health: 2, flash: 0, dropped: false},
  {x: -1000, y: 0, w: 0, h: 0, health: 0, flash: 0, dropped: false},
  {x: -1000, y: 0, w: 0, h: 0, health: 0, flash: 0, dropped: false},
  {x: -1000, y: 0, w: 0, h: 0, health: 0, flash: 0, dropped: false}
];
for (let i = 0; i < 15; i++) crates.push({x: 450 + (i % 3) * 60, y: 451, w: 34, h: 34, health: 2, flash: 0, dropped: false});
crates.push({x: -1000, y: 0, w: 0, h: 0, health: 0, flash: 0, dropped: false});
crates.push({x: -1000, y: 0, w: 0, h: 0, health: 0, flash: 0, dropped: false});
while (crates.length < roomPlatforms.length) crates.push({x:-1000,y:0,w:0,h:0,health:0,flash:0,dropped:false});
function resetCrates() { for (const crate of crates) { crate.health = 2; crate.flash = 0; crate.dropped = false; } }
function resetRoomCrate() { const crate = crates[room]; crate.health = 2; crate.flash = 0; crate.dropped = false; }
const logs = [
  {x: 130, y: 450, w: 28, h: 35, text: '鍋爐日誌：動力核心熄滅後，城裡的鐘就停了。'},
  {x: 705, y: 450, w: 28, h: 35, text: '控制室紀錄：守衛仍在巡邏，卻已無人記得它在守護什麼。'},
  {x: 120, y: 450, w: 28, h: 35, text: '升降機紀錄：通往地表的升降機停在井頂，等待重新啟動。'},
  null,
  {x: 120, y: 450, w: 28, h: 35, text: '溫室日誌：蒸汽停歇之後，種子仍在破碎的玻璃下等待陽光。'}
];
const secretLog = {x: 45, y: 160, w: 28, h: 35, text: '修復者手記：我們把城市的記憶藏進齒輪，希望有一天能再相見。'};
const shaftLog = {x: 620, y: 220, w: 28, h: 35, text: '維修紀錄：升降機的鋼纜仍然堅固，地表的光就在上方。'};
const bossLog = {text: '守衛記憶：最後一班升降機離開後，我仍履行著等待的命令。'};
let logMessage = '', logTimer = 0, mapOpen = false, journalOpen = false, helpOpen = false, equipmentOpen = false, shopOpen = false, travelOpen = false, paused = false;
let money = 0, shopNotice = '', travelNotice = '';
const coins = [];
const merchant = {x: 25, y: 443, w: 28, h: 42};
const purchases = {piercer: false, fortress: false, magnet: false,chaincoil:false,heatplate:false,salvagelens:false};
const allLogs = [logs[0], logs[1], secretLog, logs[2], shaftLog, bossLog, logs[4]];
const memoryGears = [
  {room: 0, x: 300, y: 375, w: 22, h: 22, collected: false},
  {room: 0, x: 790, y: 238, w: 22, h: 22, collected: false},
  {room: 1, x: 245, y: 233, w: 22, h: 22, collected: false},
  {room: 0, x: 85, y: 168, w: 22, h: 22, collected: false},
  {room: 2, x: 680, y: 228, w: 22, h: 22, collected: false},
  {room: 2, x: 865, y: 458, w: 22, h: 22, collected: false},
  {room: 2, x: 815, y: 158, w: 22, h: 22, collected: false},
  {room: 4, x: 680, y: 238, w: 22, h: 22, collected: false},
  {room: 6, x: 600, y: 248, w: 22, h: 22, collected: false},
  {room: 7, x: 350, y: 278, w: 22, h: 22, collected: false},
  {room: 8, x: 448, y: 163, w: 22, h: 22, collected: false}
];
// Optional exploration finds stay off quest gates and never reveal unread story text.
const explorationGearRooms=[12,14,16,18,20,28,30,31,34,37,41,42,44,47,50,53,56,60,68,70,73,76,78,85,90,100,112,130,143,146,151,153,156,158,165,168,170,176,179,181,184,186,188,189,191,187,192,193,195,196,197,198,200];
function explorationPerch(id,index=0){
  const raised=roomPlatforms[id].filter(p=>p.y>=210&&p.y<460&&p.w>=65&&!p.moving&&!p.lift&&!p.crumble&&!p.hidden&&!p.noteBridge&&!p.towerLift);
  const p=raised[index%Math.max(1,raised.length)]||roomPlatforms[id].find(p=>p.y===485&&p.w>=80);
  return {x:p.x+p.w*.55,y:p.y};
}
explorationGearRooms.forEach((id,i)=>{const p=explorationPerch(id,i);memoryGears.push({room:id,x:p.x-11,y:p.y-30,w:22,h:22,collected:false});});
const explorationStories=[
 [14,'果園便條','今日收成依舊交到鐘樓鎮。別忘了替孩子留一顆最甜的。'],
 [30,'獵徑刻痕','獵人用齒痕記路；回家時，總會再多刻一道。'],
 [41,'廢塢工單','助手把每一顆拆下的螺絲排好，說這樣就不怕少掉誰。'],
 [50,'兩派舊約','火焰暖過烏鴉的巢，烏鴉替熔爐送過信。紙上仍留著兩道簽名。'],
 [70,'天軌乘車票','末班車取消了。站務員仍把月台的燈留到天亮。'],
 [90,'登塔者手記','越往上，風聲越像有人在叫我的名字。我把圍巾綁在下一層。'],
 [112,'街角留言','今日練習場照常開門。輸了的人請喝熱茶，贏了的人也一樣。'],
 [146,'深井殘頁','落下來的零件很多，能自己爬回去的很少。請替下一個人留一盞燈。'],
 [156,'電鐘值班簿','兩座鐘的聲音差了半拍。我們用一整夜，等它們再次同行。'],
 [168,'未寄出的樂譜','最後一段留白，讓到場的人唱出自己的聲音。'],
 [179,'證物標籤','編號並不是名字。這枚磨平的齒輪，曾被人每天帶在身上。'],
 [191,'熄火證詞','停機指令到達時，爐工還在替上城供暖。有人把出口反鎖了。'],
 [195,'觀星者筆記','塔鐘停止後，地下仍傳來運轉聲。時間只是被人從地面藏了起來。'],
 [200,'倖存者名冊','這不是失蹤的數字。每一行名字，背後都有一個等著回家的人。'],
 [184,'營地短箋','水壺在火旁。走過長夜的人，可以在這裡歇一會兒。']
];
const explorationLogs=explorationStories.map(([room,title,text])=>{const p=explorationPerch(room,room===179?0:1);return {room,title,text:title+'：'+text,x:p.x-14,y:p.y-35,w:28,h:35,read:false};});
allLogs.push(...explorationLogs);
let collectionJournal=false,collectionPage=0;
function logsHere(){return [...(room===0?[logs[0],secretLog]:room===2?[logs[2],shaftLog]:room===1||room===4?[logs[room]]:[]),...explorationLogs.filter(l=>l.room===room)];}
function readExplorationLog(){const l=explorationLogs.find(l=>l.room===room&&overlaps(player,{x:l.x-25,y:l.y-10,w:l.w+50,h:l.h+10}));if(!l)return false;l.read=true;saveProgress();logMessage=l.text;logTimer=360;playSound(450,.12,'sine',600);return true;}
function drawCollectionJournal(){
  ctx.fillStyle='rgba(17,26,29,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#eddbb7';ctx.font='bold 25px sans-serif';ctx.fillText('旅途收藏冊',480,55);ctx.font='16px sans-serif';ctx.fillText('記憶齒輪 '+memoryGears.filter(g=>g.collected).length+' / '+memoryGears.length+'　紀錄 '+collectedLogEntries().length+' / '+(allLogs.length+antiques.length+1),480,90);
  const found=collectedLogEntries(),pages=Math.max(1,Math.ceil(found.length/4));collectionPage=Math.min(collectionPage,pages-1);
  if(!found.length){ctx.fillStyle='#b6c3b6';ctx.fillText('旅途中讀過的紀錄，會保存在這裡。',480,245);}
  found.slice(collectionPage*4,collectionPage*4+4).forEach((l,i)=>{const y=145+i*82;ctx.fillStyle='#33443e';ctx.fillRect(65,y-24,830,67);ctx.fillStyle='#e7dcc6';ctx.font='15px sans-serif';const text=l.text;const split=text.length>48?text.lastIndexOf('，',48):-1;const cut=split>15?split+1:Math.min(48,text.length);ctx.fillText(text.slice(0,cut),480,y);if(text.length>cut)ctx.fillText(text.slice(cut),480,y+25);});
  ctx.fillStyle='#bdcaba';ctx.font='14px sans-serif';ctx.fillText('← / → 翻頁　'+(collectionPage+1)+' / '+pages+'　1 區域筆記　2 收藏冊　J / Esc 關閉',480,505);
}
// Unique relics are paid once; only found objects appear in the dealer's catalogue.
const antiqueSpecs=[
 {id:'badge',room:6,name:'裂紋住戶銘牌',price:280,lore:'銘牌上的門號已磨損，背面卻刻著一家人的身高。大樓曾經是住處，並不是冰冷的工廠。',deep:'有人把最後一次刻痕留在倒塌前一天。失去的不只有房屋，還有尚未說完的日常。'},
 {id:'lunchbox',room:16,name:'黃銅保溫果盒',price:360,lore:'果盒靠一點餘熱保鮮。水果森林和鐘樓鎮早就互相供應，工人也會把午餐留給值夜的同伴。',deep:'盒蓋的補釘來自不同工坊：這座城原本就是靠無數雙手，慢慢把彼此接起來的。'},
 {id:'compass',room:30,name:'逆行獵徑羅盤',price:440,lore:'這枚羅盤不指北方，而是指向最後一次校準它的地方。獵人稱那個方向為「回家」。',deep:'指針一次次繞回原處。有人在離開多年後，仍帶著回到故地的理由。'},
 {id:'apprentice',room:41,name:'雙人校準卡尺',price:520,lore:'刻度兩端有不同的筆跡。一端很工整，另一端總多出半格，是師傅和助手共同使用的工具。',deep:'助手修正了最後那半格，師傅卻沒有擦掉。他把錯誤也留作兩人一起學過的證明。'},
 {id:'treaty',room:50,name:'焰羽雙印茶盞',price:600,lore:'杯底同時有火焰與羽毛的印記。兩派爭鬥以前，曾經在同一張桌邊分茶。',deep:'裂口被兩種金屬補過。和好並不會抹去裂痕，但裂痕曾經可以被一起修補。'},
 {id:'ticket',room:73,name:'停駛前的紀念票',price:660,lore:'天軌曾載著郵件、果箱與下班的人。票上的小孔，是站務員親手打出的星形。',deep:'停駛通知背面另有一行小字：「若有人回來，月台燈勿熄。」命令之外，仍有人留下了溫柔。'},
 {id:'pendulum',room:90,name:'冰封補償擺錘',price:740,lore:'不同金屬會隨溫度伸縮，擺錘以相反的伸縮保持準確。冰塔曾替全城校準時間。',deep:'外殼上的敲痕並不影響計時。維修者把自己受的傷，擋在了脆弱的齒輪外面。'},
 {id:'shift',room:147,name:'沉井交班錄音筒',price:820,lore:'錄音筒只剩模糊的交班聲：「上面若沒有人回答，就先把下面的人送走。」',deep:'停機不是所有人的共同決定。即使鐘聲停止，也有人在替陌生人維持最後一條路。'},
 {id:'seal',room:156,name:'封蠟停機印章',price:900,lore:'這是用來封存機械城工務命令的舊印。表面的磨痕顯示，它在同一天曾被反覆使用。',deep:'和王庭密令上的齒輪印記相同。命令可以被封存，做過的事卻仍散落在城市各處。',requires:()=>mechanicalArchiveRead},
 {id:'baton',room:170,name:'缺拍指揮棒',price:1000,lore:'指揮棒的握柄上刻著四個記號，最後一個是空的。休止也屬於音樂，不是被遺忘的聲音。',deep:'樂庭的人把沒有回來者的位置留了下來。接下那段留白的人，可以繼續譜寫自己的旅程。'}
];
const antiques=antiqueSpecs.map((a,i)=>{const perch=explorationPerch(a.room,i+1);const ledge=roomPlatforms[a.room].find(p=>p.y===perch.y&&p.x<=perch.x&&p.x+p.w>=perch.x);return {...a,x:(ledge?ledge.x+18:perch.x)-9,y:perch.y-23,w:18,h:20};});
let antiqueFound=antiques.map(()=>false),antiqueSold=antiques.map(()=>false),antiquePage=0,antiqueStory=-1;
function resetAntiques(){antiqueFound.fill(false);antiqueSold.fill(false);antiquePage=0;antiqueStory=-1;collectionJournal=false;collectionPage=0;}
function antiqueCatalogue(){return antiques.map((a,i)=>({...a,index:i})).filter(a=>antiqueFound[a.index]);}
function antiqueTasks(){return antiqueFound.some(Boolean)?[{title:'把舊物帶回燈下',goal:'在隱密高台與岔路尋找古物，帶到鐘樓鎮交給古董商拾歲。',progress:'已發現 '+antiqueFound.filter(Boolean).length+' 件 · 已交付 '+antiqueSold.filter(Boolean).length+' 件',where:'鐘樓鎮街道中央・古董攤',reward:'豐厚齒輪幣與古物故事',done:antiqueSold.every(Boolean)}]:[];}
function collectAntiques(){antiques.forEach((a,i)=>{if(a.room===room&&!antiqueFound[i]&&overlaps(player,a)){antiqueFound[i]=true;saveProgress();addSparks(a.x+9,a.y+10,'#c5e2dd');playSound(520,.28,'sine',780);logMessage='發現古物「'+a.name+'」！帶到鐘樓鎮交給古董商拾歲。';logTimer=300;}});}
function antiqueAction(row){if(antiqueStory>=0){antiqueStory=-1;return;}const a=antiqueCatalogue()[antiquePage*5+row];if(!a)return;if(!antiqueSold[a.index]){antiqueSold[a.index]=true;money=Math.min(999999,money+a.price);saveProgress();playSound(440,.22,'triangle',660);}antiqueStory=a.index;}
function antiqueKey(e){if(e.repeat)return;if(antiqueStory>=0){if(['Enter','KeyE','Space','ArrowLeft'].includes(e.code))antiqueStory=-1;return;}if(['ArrowRight','Tab'].includes(e.code)){antiquePage=(antiquePage+1)%Math.max(1,Math.ceil(antiqueCatalogue().length/5));return;}if(e.code==='ArrowLeft'){antiquePage=Math.max(0,antiquePage-1);return;}if(/^Digit[1-5]$/.test(e.code))antiqueAction(Number(e.code.slice(-1))-1);}
function antiqueClick(x,y){if(x<150||x>810)return;if(antiqueStory>=0){if(y>=450)antiqueStory=-1;return;}if(y>=175&&y<425)antiqueAction(Math.floor((y-175)/50));if(y>=440&&y<480)antiquePage=(antiquePage+1)%Math.max(1,Math.ceil(antiqueCatalogue().length/5));}
function wrapAntiqueText(text,y){let line='',row=0;for(const c of text){if(line.length>=35&&!/[。，、！？：；」』]/.test(c)){ctx.fillText(line,480,y+row++*28);line='';}line+=c;}if(line)ctx.fillText(line,480,y+row*28);return y+(row+1)*28;}
function drawAntiqueShop(){
 ctx.fillStyle='rgba(24,31,34,.98)';ctx.fillRect(80,70,800,450);ctx.strokeStyle='#b99d76';ctx.lineWidth=2;ctx.strokeRect(80,70,800,450);ctx.textAlign='center';ctx.fillStyle='#ecd4a4';ctx.font='bold 25px sans-serif';ctx.fillText('拾歲古董攤 · 舊物有聲',480,109);ctx.font='15px sans-serif';ctx.fillStyle='#cbd6c9';
 if(antiqueStory>=0){const a=antiques[antiqueStory];ctx.fillText(a.name+' · 已交付，獲得 '+a.price+' 枚齒輪幣',480,148);ctx.font='17px sans-serif';let y=wrapAntiqueText('拾歲：「'+a.lore+'」',201);const unlocked=!a.requires||a.requires();ctx.fillStyle=unlocked?'#bacec0':'#9ca8a2';ctx.font='16px sans-serif';wrapAntiqueText(unlocked?a.deep:'拾歲：「這枚印章還藏著別的線索。找到相關紀錄後，再來聊聊吧。」',y+23);ctx.fillStyle='#52645b';ctx.fillRect(290,455,380,35);ctx.fillStyle='#edddbe';ctx.fillText('E／Enter／點此返回收藏清單',480,479);
 }else{ctx.fillText('齒輪幣 '+money+' · 古物每件只收購一次，故事可以免費重讀',480,148);const list=antiqueCatalogue(),pages=Math.max(1,Math.ceil(list.length/5));antiquePage=Math.min(antiquePage,pages-1);if(!list.length){wrapAntiqueText('拾歲：「找找高台邊緣和岔路深處。帶回舊物，我會付你一個好價錢，也替你讀出它的過去。」',245);}list.slice(antiquePage*5,antiquePage*5+5).forEach((a,i)=>{const y=175+i*50;ctx.fillStyle=antiqueSold[a.index]?'#344b46':'#534e3c';ctx.fillRect(150,y,660,43);ctx.fillStyle='#eadcbb';ctx.font='16px sans-serif';ctx.fillText((i+1)+'　'+a.name+'　'+(antiqueSold[a.index]?'重聽故事':'交付 +'+a.price+' 幣'),480,y+28);});ctx.font='14px sans-serif';ctx.fillStyle='#bfcdbf';ctx.fillText('點選／1–5 交付或重聽 · Tab／→ 下一頁　'+(antiquePage+1)+' / '+pages,480,467);}
 ctx.fillStyle='#b0bdad';ctx.font='13px sans-serif';ctx.fillText('Esc 離開古董攤',480,507);
}
function drawAntiqueFinds(){antiques.forEach((a,i)=>{if(a.room!==room||antiqueFound[i])return;ctx.fillStyle='rgba(166,217,207,.13)';ctx.beginPath();ctx.arc(a.x+9,a.y+10,15+Math.sin(ambientTime*.05)*2,0,Math.PI*2);ctx.fill();ctx.save();ctx.translate(a.x+9,a.y+10);ctx.rotate(Math.sin(ambientTime*.03)*.09);ctx.fillStyle=['#b79467','#9dbbab','#a49cba'][i%3];ctx.fillRect(-8,-8,16,16);ctx.strokeStyle='#e3d8b5';ctx.lineWidth=2;ctx.strokeRect(-5,-5,10,10);ctx.restore();ctx.fillStyle='#badbd2';ctx.fillRect(a.x+20,a.y+3,3,3);});}
function collectedLogEntries(){return [...allLogs.filter(l=>l.read),...antiques.filter((a,i)=>antiqueSold[i]).map(a=>({text:a.name+'：'+a.lore})),...(branches.complete?[{text:'倖存者紀錄：十年前，主樓的停機命令封住地底出口，承重結構隨後崩塌。主角與同伴決定帶回每一個人的名字。'}]:[])];}
function drawAntiqueDealer(){if(room!==10)return;ctx.fillStyle='#51473b';ctx.fillRect(559,417,90,55);ctx.fillStyle='#b29465';ctx.fillRect(555,415,98,7);drawDistinctNpc('antiquarian',604,415);ctx.strokeStyle='#e1c986';ctx.lineWidth=2;ctx.beginPath();ctx.arc(625,390,9,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(631,397);ctx.lineTo(641,407);ctx.stroke();ctx.fillStyle='#b5bbaa';ctx.fillRect(568,405,17,10);drawGear(638,408,7,0);ctx.fillStyle='#edd5a4';ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillText('拾歲 · 古董商',604,329);ctx.fillText('E 交付古物／聽故事',604,487);}
const player = {x:90,y:420,w:30,h:42,vx:0,vy:0,grounded:false,facing:1};
const target = {x: 790, y: 432, w: 38, h: 53, flash: 0, hits: 0};
const enemy = {x: 500, y: 451, w: 34, h: 34, direction: 1, health: 3, flash: 0, stun: 0, state: 'patrol', timer: 0, cooldown: 0};
const drone = {x: 470, y: 270, w: 32, h: 24, direction: 1, health: 2, flash: 0, phase: 0, shotTimer: 120};
// A fresh branch enemy appears when its room is entered, just like other room enemies.
const branchEnemies = Array.from({length: 3}, () => ({x: -100, y: 0, w: 36, h: 34, health: 0, maxHealth: 3, direction: -1, state: 'idle', timer: 0, cooldown: 0, flash: 0, stun: 0, phase: 0, patrolMin: 0, patrolMax: 0, baseY: 0,
  shot: {x: 0, y: 0, w: 12, h: 12, vx: 0, vy: 0, life: 0, active: false}}));
// Keep the first enemy and its shot available to existing game checks.
const branchEnemy = branchEnemies[0], branchShot = branchEnemy.shot;
function resetBranchEnemy() {
  const specs = {
    6: [{x: 620, y: 451}, {x: 340, y: 451}, {x: 150, y: 451}],
    7: [{x: 250, y: 451}, {x: 510, y: 451}, {x: 740, y: 451}],
    8: [{x: 670, y: 315}, {x: 230, y: 315}, {x: 670, y: 210}]
  };
  branchEnemies.forEach((foe, i) => {
    let spec = isForestRoom() ? {x: room === 19 ? [120, 250, 750][i] : 180 + i * 260, y: 451} : specs[room] && specs[room][i];
    if (isForestRoom()) {
      const ground = roomPlatforms[room].filter(platform => platform.y === 485);
      const desired = spec.x;
      const choices = ground.filter(platform => platform.w >= 50).map(platform => Math.max(platform.x + 5, Math.min(platform.x + platform.w - 41, desired)));
      spec.x = choices.reduce((best, value) => Math.abs(value - desired) < Math.abs(best - desired) ? value : best, choices[0]);
    }
    Object.assign(foe, {x: -100, y: 0, health: 0, maxHealth: 3, direction: i === 1 ? 1 : -1, state: 'idle', timer: 0, cooldown: 0, flash: 0, stun: 0, phase: i * 1.7, patrolMin: 0, patrolMax: 0, baseY: 0});
    foe.shot.active = false;
    if (!spec) return;
    const health = (room === 8 || isForestRoom()) ? 2 : 3;
    foe.fruitType = isForestRoom() ? (room - 12 + i) % forestFruit.length : -1;
    Object.assign(foe, spec, {health, maxHealth: health, baseY: spec.y,
      patrolMin: Math.max(90, spec.x - (room === 8 ? 70 : 90)), patrolMax: Math.min(840, spec.x + (room === 8 ? 70 : 90)),
      cooldown: (room === 6 ? 80 : room === 7 ? 60 : 100) + i * 45});
  });
}
const steamShot = {x: 0, y: 0, w: 10, h: 14, active: false};
const flowerShot = {x: 0, y: 0, w: 14, h: 14, direction: 1, active: false};
let flowerCooldown = 120, flowerWarning = 0, flowerDirection = 1;
function resetMovingPlatform() {
  const platform = roomPlatforms[1].find(item => item.moving); platform.x = 650; platform.direction = 1;
  const fragile = roomPlatforms[1].find(item => item.crumble); fragile.standTime = 0; fragile.hidden = 0;
  const lift = roomPlatforms[2].find(item => item.lift); lift.y = 445; lift.direction = -1;
  const minePlatform = roomPlatforms[7].find(item => item.mineMoving); minePlatform.x = 510; minePlatform.direction = 1;
  const forestBridge = roomPlatforms[17].find(item => item.forestMoving); forestBridge.x = 390; forestBridge.direction = 1;
  const moving = roomPlatforms[5].find(item => item.courseMoving); moving.x = 510; moving.direction = 1; courseVent.cycle = 0;
  Object.assign(rollingGear, {x: 480, direction: 1, angle: 0}); weakWall.broken = false; weakWall.flash = 0; piston.cycle = 0; thorns.cycle = 0; steamCanister.available = true;
}
function resetDrone() { Object.assign(drone, {x: room === 2 ? 700 : 470, y: room === 2 ? 170 : 270, direction: 1, health: 2, flash: 0, phase: 0, shotTimer: 120}); steamShot.active = false; }
const core = {x: 757, y: 225, w: 26, h: 40};
const checkpoint = {x: 507, y: 284, w: 32, h: 46, activated: false};
const elevatorCheckpoint = {x: 455, y: 284, w: 32, h: 46, activated: false};
const greenhouseCheckpoint = {x: 445, y: 289, w: 32, h: 46, activated: false};
const townCheckpoint = {x: 350, y: 439, w: 32, h: 46, activated: false};
const forestCheckpoint = {x: 460, y: 439, w: 32, h: 46, activated: false};
const wildCheckpoint = {x:465,y:439,w:32,h:46,activated:false};
const dockCheckpoint = {x:310,y:439,w:32,h:46,activated:false};
const citadelCheckpoints=[{id:'citadelGate',room:43,name:'降井驛站',station:{x:350,y:439,w:32,h:46,activated:false}},{id:'citadelTown',room:51,name:'舊城休息所',station:{x:450,y:439,w:32,h:46,activated:false}},{id:'citadelCore',room:60,name:'鐘核外環',station:{x:450,y:439,w:32,h:46,activated:false}}];
const aerialCheckpoints=[{id:'aerialGate',room:67,name:'雲端月台',station:{x:350,y:439,w:32,h:46,activated:false}},{id:'aerialShelter',room:72,name:'避風候車室',station:{x:350,y:439,w:32,h:46,activated:false}}];
const towerCheckpoints=[{id:'towerBase',room:84,name:'冰封塔基',station:{x:100,y:439,w:32,h:46,activated:false}},{id:'region7Gate',room:94,name:'王城城門休息站',station:{x:350,y:439,w:32,h:46,activated:false}}];
const cityCheckpoints=[towerCheckpoints[1]];
const legacyCityCheckpointIds=['cityInn','cityPlay','cityForge','cityCrown'];
const resonanceCheckpoint={id:'resonanceGate',room:162,name:'回響樂庭前廳',station:{x:350,y:439,w:32,h:46,activated:false}};
const mechanicalCheckpoints=[{id:'mechanicalGate',room:150,name:'白銅外城門',station:{x:350,y:439,w:32,h:46,activated:false}},{id:'mechanicalSanctum',room:155,name:'靜機禮堂',station:{x:350,y:439,w:32,h:46,activated:false}}];
const underworldCheckpoints=[{id:'underGate',room:142,name:'沉星墜橋殘骸',station:{x:350,y:439,w:32,h:46,activated:false}},{id:'underAltar',room:145,name:'輕羽祭壇',station:{x:250,y:439,w:32,h:46,activated:false}},{id:'underExit',room:149,name:'歸途升降台',station:{x:350,y:439,w:32,h:46,activated:false}}];
let travelPage=0,travelSelection=0;
const travelDestinations = [
  {id: 'boiler', name: '鍋爐室', room: 0, station: checkpoint},
  {id: 'elevator', name: '升降機井', room: 2, station: elevatorCheckpoint},
  {id: 'greenhouse', name: '廢棄溫室', room: 4, station: greenhouseCheckpoint},
  {id: 'town', name: '鐘樓鎮', room: 10, station: townCheckpoint},
  {id: 'forest', name: '果園休息地', room: 19, station: forestCheckpoint},
  {id:'wild',name:'獵者營地',room:32,station:wildCheckpoint},
  {id:'dock',name:'墜落廢塢',room:36,station:dockCheckpoint},
  ...citadelCheckpoints,...aerialCheckpoints,...towerCheckpoints,...underworldCheckpoints,...mechanicalCheckpoints,resonanceCheckpoint,...branchCheckpoints
];
function nearbyStation() {
  return travelDestinations.find(destination => {
    const station = destination.station;
    return destination.room === room && station.activated && overlaps(player, {x: station.x - 20, y: station.y, w: station.w + 40, h: station.h});
  });
}
let postFall = false, childConversation = 0, familyStage = 0;
let townMenu = null, townNotice = '', townGuideMask = 0, townCloak = false, townPrizeCount = 0, townChildX = 130;
let townCloakStyle = 0, townCloakOwned = Array(9).fill(false), townPrizes = Array(8).fill(0);
const townGoods = [
  {name: '小型修理包', price: 8, health: 1}, {name: '雙重修理包', price: 14, health: 2},
  {name: '完整修理包', price: 18, health: 99}, {name: '蒸汽罐', price: 5, steam: 1}, {name: '大容量蒸汽罐', price: 12, steam: 3}
];
const townClothes = [
  {name: '暖紅披風', price: 15, color: '#a75548'}, {name: '深海披風', price: 18, color: '#466f91'},
  {name: '苔綠披風', price: 18, color: '#60865c'}, {name: '暮紫披風', price: 20, color: '#836389'},
  {name: '琥珀披風', price: 20, color: '#bc8a44'},
  {name:'霜銀披風',price:24,color:'#b8d0d6'},{name:'夜鐘披風',price:26,color:'#505778'},
  {name:'薔銅披風',price:28,color:'#bd8495'},{name:'白銅王庭披風',price:32,color:'#d6d3b8'}
];
const wardrobeSlots=['head','body','face','shoes','cape'];
const wardrobeLabels={head:'頭部',body:'身體',face:'臉部',shoes:'鞋子',cape:'披風'};
const wardrobeCatalog={
 head:[{name:'黃銅護目鏡',kind:'goggles',color:'#c5a167',price:22},{name:'夜行報童帽',kind:'cap',color:'#51667d',price:28},{name:'獵羽頭飾',kind:'feather',color:'#87b4b7',price:32},{name:'白銅齒冠',kind:'crown',color:'#d6d0b2',price:40}],
 body:[{name:'黃銅旅行背心',kind:'vest',color:'#a78355',price:28},{name:'深海長外套',kind:'coat',color:'#476b86',price:35},{name:'工坊修理圍裙',kind:'apron',color:'#80755d',price:24},{name:'王庭禮裝甲',kind:'armor',color:'#bdc5ca',price:45}],
 face:[{name:'單片觀測鏡',kind:'monocle',color:'#d5b279',price:18},{name:'蒸汽呼吸面罩',kind:'respirator',color:'#758e86',price:26},{name:'暮紫薄面紗',kind:'veil',color:'#b098bd',price:28},{name:'晶藍護面鏡',kind:'visor',color:'#8dc6d5',price:36}],
 shoes:[{name:'黃銅扣短靴',kind:'buckle',color:'#96744d',price:20},{name:'天軌翼靴',kind:'wing',color:'#708fa5',price:28},{name:'獵徑綁帶靴',kind:'laces',color:'#697f63',price:26},{name:'白銅護脛靴',kind:'greaves',color:'#b6c7c8',price:36}],
 cape:townClothes
};
const emptyOutfit=()=>({head:0,body:0,face:0,shoes:0,cape:0});
const emptyWardrobeOwned=()=>Object.fromEntries(wardrobeSlots.filter(s=>s!=='cape').map(s=>[s,wardrobeCatalog[s].map(()=>false)]));
let wardrobeOwned=emptyWardrobeOwned(),wardrobeSelections={robot:emptyOutfit(),colleague:emptyOutfit()},wardrobeSlot='cape',wardrobeCharacter='robot';
function wardrobeChoice(character,slot){return character==='robot'&&slot==='cape'?townCloakStyle:wardrobeSelections[character][slot];}
function wardrobeAppearance(character=activeCharacter){
 const outfit=Object.fromEntries(wardrobeSlots.map(slot=>[slot,wardrobeCatalog[slot][wardrobeChoice(character,slot)-1]||null]));
 return {outfit,cloakColor:outfit.cape?.color};
}
function resetWardrobe(){wardrobeOwned=emptyWardrobeOwned();wardrobeSelections={robot:emptyOutfit(),colleague:emptyOutfit()};wardrobeSlot='cape';wardrobeCharacter='robot';}
function loadWardrobe(saved){
 resetWardrobe();
 for(const slot of wardrobeSlots){
  const owned=slot==='cape'?townCloakOwned:(wardrobeOwned[slot]=wardrobeCatalog[slot].map((_,i)=>saved.wardrobeOwned?.[slot]?.[i]===true));
  for(const character of ['robot','colleague']){const choice=saved.wardrobeSelections?.[character]?.[slot];wardrobeSelections[character][slot]=Number.isInteger(choice)&&choice>0&&choice<=owned.length&&owned[choice-1]?choice:0;}
 }
 wardrobeSelections.robot.cape=townCloakStyle;
}
function chooseWardrobeSlot(slot){if(!wardrobeSlots.includes(slot))return;wardrobeSlot=slot;cityShopPage=0;townNotice='';}
function buyWardrobe(index){
 const slot=wardrobeSlot,items=wardrobeCatalog[slot],owned=slot==='cape'?townCloakOwned:wardrobeOwned[slot];
 if(index===-1){wardrobeSelections[wardrobeCharacter][slot]=0;if(slot==='cape'&&wardrobeCharacter==='robot')townCloakStyle=0;townNotice='已恢復'+wardrobeLabels[slot]+'原始造型。';saveProgress();return;}
 const item=items[index];if(!item)return;
 if(!owned[index]){const price=cityPrice(item.price);if(money<price){townNotice='齒輪幣不足，需要 '+price+' 幣。';return;}money-=price;owned[index]=true;}
 wardrobeSelections[wardrobeCharacter][slot]=index+1;
 if(slot==='cape'&&wardrobeCharacter==='robot')townCloakStyle=index+1;
 townCloak=townCloakOwned[0];playSound(660,.12,'triangle',880);townNotice='已為'+(wardrobeCharacter==='robot'?'機器人':'女同事')+'換上'+item.name+'；已收藏款式可免費重穿。';saveProgress();
}
function wardrobeKey(e){
 if(e.repeat)return;
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){const d=e.code==='ArrowRight'?1:-1;chooseWardrobeSlot(wardrobeSlots[(wardrobeSlots.indexOf(wardrobeSlot)+d+wardrobeSlots.length)%wardrobeSlots.length]);}
 else if(e.code==='Tab'){cityShopPage=(cityShopPage+1)%Math.ceil(wardrobeCatalog[wardrobeSlot].length/5);townNotice='';}
 else if(e.code==='KeyC'&&underworldCompleted){wardrobeCharacter=wardrobeCharacter==='robot'?'colleague':'robot';townNotice='正在為'+(wardrobeCharacter==='robot'?'機器人':'女同事')+'搭配外觀。';}
 else if(/^Digit[1-6]$/.test(e.code)){const row=Number(e.code.slice(-1))-1;buyWardrobe(row===5?-1:cityShopPage*5+row);}
}
function wardrobeClick(x,y){
 if(y>=140&&y<=180){const i=Math.floor((x-55)/170);if(i>=0&&i<5&&x<55+i*170+155)chooseWardrobeSlot(wardrobeSlots[i]);return;}
 if(x>=55&&x<=245&&y>=195&&y<=229){wardrobeKey({code:'KeyC'});return;}
 if(x>=750&&x<=900&&y>=190&&y<=225){wardrobeKey({code:'Tab'});return;}
 if(x>=300&&x<=900&&y>=235&&y<460){const row=Math.floor((y-235)/45);if(y<235+row*45+40)buyWardrobe(cityShopPage*5+row);}
 else if(x>=300&&x<=900&&y>=463&&y<=491)buyWardrobe(-1);
}
function drawWardrobeShop(){
 ctx.fillStyle='rgba(17,29,41,.99)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#ebd8b1';ctx.font='bold 26px sans-serif';ctx.fillText('服飾工坊 · 自由搭配',480,55);ctx.font='15px sans-serif';ctx.fillText('齒輪幣 '+money+' · 兩人各自保存搭配 · 永久收藏、免費重穿'+(isMainCity()&&cityNight()?' · 夜間 85 折':''),480,94);
 wardrobeSlots.forEach((slot,i)=>{ctx.fillStyle=slot===wardrobeSlot?'#7b6e8b':'#344e5b';ctx.fillRect(55+i*170,140,155,40);ctx.fillStyle='#f1e2c8';ctx.font='17px sans-serif';ctx.fillText(wardrobeLabels[slot],132+i*170,166);});
 ctx.fillStyle='#405b66';ctx.fillRect(55,195,190,34);ctx.fillRect(750,190,150,35);ctx.fillStyle='#e9d7b8';ctx.font='14px sans-serif';ctx.fillText(underworldCompleted?'C 切換試穿角色':'機器人 · 同伴尚未解鎖',150,217);ctx.fillText(wardrobeCatalog[wardrobeSlot].length>5?'Tab 下一頁':'本分類共 '+wardrobeCatalog[wardrobeSlot].length+' 款',825,213);
 ctx.fillStyle='#293b4b';ctx.fillRect(55,245,190,202);ctx.strokeStyle='#9c8da4';ctx.strokeRect(55,245,190,202);ctx.save();ctx.translate(150,426);ctx.scale(2.65,2.65);ClockworkNPC.drawAvatar(ctx,wardrobeCharacter==='robot'?'protagonist':'colleague',0,0,{time:ambientTime,playerX:20,distance:0,...wardrobeAppearance(wardrobeCharacter)});ctx.restore();ctx.fillStyle='#d6d0c3';ctx.font='14px sans-serif';ctx.fillText(wardrobeCharacter==='robot'?'機器人':'女同事',150,469);
 const items=wardrobeCatalog[wardrobeSlot],owned=wardrobeSlot==='cape'?townCloakOwned:wardrobeOwned[wardrobeSlot];
 items.slice(cityShopPage*5,cityShopPage*5+5).forEach((item,row)=>{const i=cityShopPage*5+row,y=235+row*45,equipped=wardrobeChoice(wardrobeCharacter,wardrobeSlot)===i+1;ctx.fillStyle=equipped?'#526d69':'#344e5b';ctx.fillRect(300,y,600,40);ctx.fillStyle=item.color;ctx.fillRect(312,y+8,23,23);ctx.fillStyle='#eddfc0';ctx.font='16px sans-serif';ctx.fillText((row+1)+' '+item.name+' · '+(equipped?'穿著中':owned[i]?'已收藏／免費換穿':cityPrice(item.price)+' 幣'),610,y+26);});
 ctx.fillStyle='#304b54';ctx.fillRect(300,463,600,28);ctx.fillStyle='#bed9c5';ctx.font='14px sans-serif';ctx.fillText('6 恢復本分類原始造型（免費） · 第 '+(cityShopPage+1)+'/'+Math.ceil(items.length/5)+' 頁',600,483);ctx.fillStyle='#edcc90';ctx.font='13px sans-serif';ctx.fillText(townNotice||'← → 切換分類 · 1–5 或點選購買／換穿 · 所有服飾只有外觀效果',480,508);ctx.fillStyle='#abc3ca';ctx.fillText('Esc 關閉',480,532);
}
const townDolls = ['齒輪娃娃', '蒸汽小鳥', '鐘樓貓', '發條兔', '守衛玩偶','斗笠機器人','細劍夥伴','白銅鐘塔'];
const cityGoods=[...townGoods,{name:'工具彈匣',price:8,ammo:4},{name:'旅行修理組',price:11,health:1,steam:1},{name:'整備大禮包',price:26,health:99,steam:3,ammo:4}];
let cityShopPage=0,cityWorldTicks=0,cityClawMisses=Array(8).fill(0),cityRecordsOwned=[true,true,true,false,false,false],cityErrands=[0,0],cityWeatherSeen=[false,false,false],cityArcadeLevel=0,cityArcadeRewards=[false,false,false],cityRhythmBest=[0,0,0],cityPracticeMode=0,cityPracticeTimer=0,cityPracticeDownHits=0,cityPracticeRewards=[false,false],cityReplySent=false;
const cityRecordNames=['王城晨光','霧巷散步','夜鐘小調','雨打黃銅','星屑遊樂曲','白銅之歌'];
function cityWeather(){return Math.floor(cityWorldTicks/1200)%3;}
function cityNight(){return cityWorldTicks%3600>=1800;}
function cityPrice(price){return isMainCity()&&cityNight()?Math.max(1,Math.floor(price*.85)):price;}
function cityStoreCount(){return townMenu==='clothes'?townClothes.length:townMenu==='claw'?townDolls.length:cityGoods.length;}
function cityStoreRow(i){townShopAction(i===5&&townMenu==='clothes'?-1:cityShopPage*5+i);}
function resetCityShopProgress(){cityShopPage=cityWorldTicks=0;cityClawMisses=Array(8).fill(0);cityRecordsOwned=[true,true,true,false,false,false];cityErrands=[0,0];cityWeatherSeen=[false,false,false];cityArcadeLevel=0;cityArcadeRewards=[false,false,false];cityRhythmBest=[0,0,0];cityPracticeMode=cityPracticeTimer=cityPracticeDownHits=0;cityPracticeRewards=[false,false];cityReplySent=false;}
function drawCityStockShop(){ctx.fillStyle='rgba(17,29,41,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#ebd8b1';ctx.font='bold 26px sans-serif';ctx.fillText(cityRoomSpec().name,480,65);ctx.font='15px sans-serif';ctx.fillText('齒輪幣 '+money+' · Tab 換頁 '+(cityShopPage+1)+'/'+Math.ceil(cityStoreCount()/5)+(cityNight()&&townMenu!=='claw'?' · 夜間 85 折':''),480,105);
 if(townMenu==='claw'){ctx.fillStyle='#344d54';ctx.fillRect(280,145,400,18);ctx.fillStyle='#a8d3aa';ctx.fillRect(430,140,100,28);ctx.fillStyle='#f5d28e';ctx.fillRect(280+(ambientTime%120)/120*400,138,6,32);ctx.fillStyle='#cee0d4';ctx.fillText('看準綠區選擇玩偶 · 同款第 3 次保證抓到',480,202);}else{ctx.fillStyle='#becdc5';ctx.fillText(townMenu==='clothes'?'九款披風 · 永久收藏、免費換穿 · 只有外觀變化':'八種補給 · 按需要補充，女同事不使用道具',480,175);}
 for(let row=0;row<5;row++){const i=cityShopPage*5+row;if(i>=cityStoreCount())break;const y=235+row*45;ctx.fillStyle='#344e5b';ctx.fillRect(220,y,520,40);let label;if(townMenu==='clothes'){const item=townClothes[i];label=item.name+' · '+(townCloakOwned[i]?'已收藏／換穿':cityPrice(item.price)+' 幣');ctx.fillStyle=item.color;ctx.fillRect(232,y+8,23,23);}else if(townMenu==='general'){const item=cityGoods[i];label=item.name+' · '+cityPrice(item.price)+' 幣';}else label=townDolls[i]+' · 5 幣 · 收藏 '+townPrizes[i]+' · 保底 '+cityClawMisses[i]+'/2';ctx.fillStyle='#eddfc0';ctx.font='16px sans-serif';ctx.fillText((row+1)+' '+label,490,y+26);}
 if(townMenu==='clothes'){ctx.fillStyle='#bed9c5';ctx.font='14px sans-serif';ctx.fillText('6 換回原本破披風（免費）',480,479);}ctx.fillStyle='#edcc90';ctx.font='14px sans-serif';ctx.fillText(townNotice||'1–5 或點選購買 · Tab 換頁',480,505);ctx.fillStyle='#abc3ca';ctx.fillText('Esc 關閉',480,529);}
function cityServiceOffers(){
 if(townMenu==='records')return cityRecordNames.map((name,i)=>({name,detail:cityRecordsOwned[i]?'已收藏 · 選擇播放':(12+(i-3)*3)+' 幣 · 永久收藏',action:()=>{if(!cityRecordsOwned[i]){const price=12+(i-3)*3;if(money<price){townNotice='齒輪幣不足。';return;}money-=price;cityRecordsOwned[i]=true;}cityMusicTrack=i;backgroundMusic.stop();saveProgress();townNotice='正在播放：'+name;}}));
 return [{name:'主城路線圖',detail:'免費 · 顯示八間功能房及高橋',action:()=>{citySurveyed=true;saveProgress();townNotice='主城地圖已記錄。沿金色路標前往高橋。';}},{name:'機械之城導覽圖',detail:mechanicalEntered?'10 幣 · 記錄十座鐘殿':'先完成深井，搭上城升降梯到訪',action:()=>{if(!mechanicalEntered){townNotice='先搭王冠上城的升降梯到訪機械之城。';return;}if(mechanicalSurveyed){townNotice='已擁有這份路線圖。';return;}if(money<10){townNotice='需要 10 幣。';return;}money-=10;mechanicalSurveyed=true;saveProgress();townNotice='機械之城路線已記錄。';}},{name:'委託：巡遊八店',detail:cityErrands[0]===2?'已領取 30 幣':'接受後到訪八間功能房，回報可得 30 幣',action:()=>{if(cityErrands[0]===0){cityErrands[0]=1;townNotice='已接下巡遊八店委託。';}else if(cityErrands[0]===1&&mainCityDistricts.every((_,i)=>visitedRooms[95+i*6])){cityErrands[0]=2;money+=30;townNotice='巡遊完成，獲得 30 幣！';}else townNotice=cityErrands[0]===2?'委託已完成。':'還有功能房尚未到訪。';saveProgress();}},{name:'委託：晴雨紀錄',detail:cityErrands[1]===2?'已領取 25 幣':'記錄晴、雨、霧三種街道天氣，回報 25 幣',action:()=>{if(cityErrands[1]===0){cityErrands[1]=1;cityWeatherSeen=[false,false,false];townNotice='已接下晴雨紀錄。到街道觀察晴、雨與霧。';}else if(cityErrands[1]===1&&cityWeatherSeen.every(Boolean)){cityErrands[1]=2;money+=25;townNotice='晴雨紀錄完成，獲得 25 幣！';}else townNotice=cityErrands[1]===2?'委託已完成。':'已記錄 '+cityWeatherSeen.filter(Boolean).length+'/3 種天氣。';saveProgress();}},{name:'主線與休息站指引',detail:'免費 · 城門唯一休息站／上城高橋與升降梯',action:()=>{townNotice=cityStoryGuide();}}];
}
function drawCityServiceShop(){const offers=cityServiceOffers();ctx.fillStyle='rgba(17,29,41,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#ebd8b1';ctx.font='bold 26px sans-serif';ctx.fillText(cityRoomSpec().name,480,65);ctx.font='15px sans-serif';ctx.fillText('齒輪幣 '+money+' · Tab 換頁 · '+(cityShopPage+1)+'/'+Math.ceil(offers.length/5),480,103);offers.slice(cityShopPage*5,cityShopPage*5+5).forEach((o,i)=>{const y=133+i*64;ctx.fillStyle='#344e5b';ctx.fillRect(180,y,600,56);ctx.fillStyle='#e8dcc3';ctx.font='17px sans-serif';ctx.fillText((i+1)+' '+o.name,480,y+23);ctx.fillStyle='#b8cfc8';ctx.font='13px sans-serif';ctx.fillText(o.detail,480,y+45);});ctx.fillStyle='#e7c98a';ctx.font='14px sans-serif';ctx.fillText(townNotice||'點選或按 1–5 選擇，Esc 關閉',480,490);ctx.fillStyle='#abc2ca';ctx.fillText('夜間補給與服飾 85 折 · 服飾純外觀，沒有戰鬥加成',480,522);}
const townShops = [
  {id: 'general', name: '齒輪雜貨店', x: 230},
  {id: 'clothes', name: '縫時服飾店', x: 480},
  {id: 'claw', name: '星星抓娃娃屋', x: 730}
];
function townShopNear(shop) { return room === 10 && Math.abs(player.x + player.w / 2 - shop.x) < 55 && player.y + player.h > 420; }
function openTownShop(shop) {
  assistantShopPage='supplies';cityShopPage=0;
  townMenu = shop.id; townNotice = '';if(shop.id==='clothes'){wardrobeSlot='cape';wardrobeCharacter=activeCharacter;}keys.clear();
  jumpQueued = false; jumpBuffer = 0; attackQueued = false; dashQueued = false; interactQueued = false; healQueued = false; toolQueued=false; spearQueued=false;
}
function townShopAction(index) {
  if(townMenu==='assistant'&&assistantShopPage==='repair'){if(index===0)beginAssistantToolRepair();return;}
  if(townMenu==='assistant'&&assistantShopPage==='gear'){
    if(smithQuestStage<3)return;
    const offer=assistantGearOffers[index];if(!offer)return;
    if(purchases[offer.id]){townNotice='已擁有'+offer.name+'，到休息站按 I 裝備。';return;}
    if(money<offer.price){townNotice='齒輪幣不足，需要 '+offer.price+' 枚。';return;}
    money-=offer.price;purchases[offer.id]=true;saveProgress();townNotice='已購買'+offer.name+'，到休息站按 I 裝備。';playSound(520,.2,'triangle',760);return;
  }
  if (townMenu === 'general' || townMenu === 'assistant') {
    if(isColleague()){townNotice='女同事不能使用消耗道具，請到休息站恢復。';return;}
    if(townMenu==='assistant'&&smithQuestStage<3)return;
    const item = (townMenu==='assistant'?assistantGoods:isMainCity()?cityGoods:townGoods)[index]; if (!item) return;
    if(item.ammo&&!toolsUsable()){townNotice='請先請助手修好工具。';return;}
    if(!(item.health&&health<playerMaxHealth()||item.steam&&steam<3||item.ammo&&toolAmmo<4)){townNotice='目前不需要這份補給。';return;}
    const price=cityPrice(item.price);if(money<price){townNotice='齒輪幣不足，需要 '+price+' 枚。';return;}money-=price;
    if (item.health) { health = Math.min(playerMaxHealth(), health + item.health); healingGlow(); }
    if(item.steam)steam=Math.min(3,steam+item.steam);if(item.ammo)toolAmmo=Math.min(4,toolAmmo+item.ammo);
    townNotice = '使用了' + item.name + '。';
  } else if (townMenu === 'clothes') {
    buyWardrobe(index);return;
  } else if (townMenu === 'claw') {
    const name = townDolls[index]; if (!name) return;
    if (money < 5) { townNotice = '齒輪幣不足，需要 5 枚才能遊玩。'; return; }
    money -= 5;
    if(isMainCity()&&index===7&&!mechanicalEntered){money+=5;townNotice='先到訪機械之城，再解鎖白銅鐘塔收藏。';return;}
    const position = ambientTime % 120;
    if (position >= 45 && position <= 75 || isMainCity()&&cityClawMisses[index]>=2) {
      if(isMainCity())cityClawMisses[index]=0;
      townPrizes[index] = Math.min(999, townPrizes[index] + 1); townPrizeCount = townPrizes.reduce((sum, count) => sum + count, 0);
      townNotice = '抓到了' + name + '！這款收藏：' + townPrizes[index] + ' 隻。';
    } else {if(isMainCity())cityClawMisses[index]++;townNotice='差一點！'+(isMainCity()?'同款第 3 次保證抓到。':'光標進入綠色範圍時再選擇娃娃。');}
  } else return;
  saveProgress(); playSound(500, .16, 'triangle', 700);
}
const child = {x: 545, y: 447, w: 24, h: 38};
let activeCheckpoint = null;
function checkpointSpawn() {
  const branchSpawn=branchCheckpoints.find(c=>c.id===activeCheckpoint&&c.station.activated);if(branchSpawn)return {room:branchSpawn.room,point:branchSpawn.station};
  if(prison.entered&&(prisonLockdown()||activeCheckpoint==='prisonBunk'))return {room:prison.rest,point:{x:160,y:443}};
  if(activeCheckpoint===resonanceCheckpoint.id&&resonanceCheckpoint.station.activated)return {room:162,point:resonanceCheckpoint.station};
  const mechanicalSpawn=mechanicalCheckpoints.find(c=>c.id===activeCheckpoint&&c.station.activated);if(mechanicalSpawn)return {room:mechanicalSpawn.room,point:mechanicalSpawn.station};
  if(region8Pending)return {room:141,point:{x:450,y:443}};
  const underSpawn=underworldCheckpoints.find(c=>c.id===activeCheckpoint&&c.station.activated);if(underSpawn)return {room:underSpawn.room,point:underSpawn.station};
  if(underworldEntered&&!underworldCompleted)return {room:142,point:underworldCheckpoints[0].station};
  const citySpawn=cityCheckpoints.find(c=>c.id===activeCheckpoint&&c.station.activated);if(citySpawn)return {room:citySpawn.room,point:citySpawn.station};
  if(citadelLiftTarget!==null)return {room:citadelLiftTarget===43?39:43,point:{x:citadelLiftTarget===43?735:45,y:citadelLiftTarget===43?363:443}};
  const towerSpawn=towerCheckpoints.find(c=>c.id===activeCheckpoint&&c.station.activated);if(towerSpawn)return {room:towerSpawn.room,point:towerSpawn.station};
  const aerialSpawn=aerialCheckpoints.find(c=>c.id===activeCheckpoint&&c.station.activated);if(aerialSpawn)return {room:aerialSpawn.room,point:aerialSpawn.station};
  const citadelSpawn=citadelCheckpoints.find(c=>c.id===activeCheckpoint&&c.station.activated);if(citadelSpawn)return {room:citadelSpawn.room,point:citadelSpawn.station};
  if(dockFallPending)return {room:35,point:{x:600,y:443}};
  if(dockArrivalActive()||(dockEntered&&dockArrivalStage>0&&dockArrivalStage<=dockArrivalLines.length))return {room:36,point:dockCheckpoint};
  if(activeCheckpoint==='dock'&&dockCheckpoint.activated)return {room:36,point:dockCheckpoint};
  if (postFall && reunionStage >= 1 && reunionStage <= reunionLines.length) return {room: 10, point: {x: 100, y: 443}};
  if (postFall && farewellStage >= 1 && farewellStage <= farewellLines.length) return {room: 12, point: {x: 480, y: 443}};
  if (postFall && (familyStage === 6 || familyStage === 7)) return {room: 11, point: {x: 330, y: 443}};
  if (activeCheckpoint==='wild' && wildCheckpoint.activated) return {room:32,point:wildCheckpoint};
  if (postFall && activeCheckpoint === 'forest' && forestCheckpoint.activated) return {room: 19, point: forestCheckpoint};
  if (postFall && activeCheckpoint === 'town' && townCheckpoint.activated) return {room: 10, point: townCheckpoint};
  if (postFall && activeCheckpoint === 'greenhouse' && greenhouseCheckpoint.activated) return {room: 4, point: greenhouseCheckpoint};
  if (postFall && activeCheckpoint === 'elevator' && elevatorCheckpoint.activated) return {room: 2, point: elevatorCheckpoint};
  if (postFall && activeCheckpoint === 'boiler' && checkpoint.activated) return {room: 0, point: checkpoint};
  if (postFall && familyStage > 0) return {room: 11, point: {x: 330, y: 443}};
  if (postFall) return {room: 9, point: {x: 425, y: 443}};
  if (activeCheckpoint === 'greenhouse' && greenhouseCheckpoint.activated) return {room: 4, point: greenhouseCheckpoint};
  if (activeCheckpoint === 'elevator' && elevatorCheckpoint.activated) return {room: 2, point: elevatorCheckpoint};
  if (activeCheckpoint === 'boiler' && checkpoint.activated) return {room: 0, point: checkpoint};
  if (greenhouseCheckpoint.activated) return {room: 4, point: greenhouseCheckpoint};
  if (elevatorCheckpoint.activated) return {room: 2, point: elevatorCheckpoint};
  if (checkpoint.activated) return {room: 0, point: checkpoint};
  return {room: 0, point: {x: 90, y: 420}};
}
const repair = {x: 0, y: 465, w: 20, h: 20, available: false};
const vent = {x: 350, y: 485, w: 40, h: 72, cycle: 0};
const sideVent = {x: 745, y: 365, w: 140, h: 30, cycle: 0};
const heroAnimation={clock:0,step:0,idle:0,hurt:0,hurtDirection:1,land:0,grounded:false,tool:0,toolType:'needle',toolFacing:1};
function updateHeroAnimation(){heroAnimation.clock++;if(heroAnimation.tool>0)heroAnimation.tool--;heroAnimation.step+=Math.abs(player.vx)*.13;if(heroAnimation.hurt>0)heroAnimation.hurt--;if(heroAnimation.land>0)heroAnimation.land--;if(player.grounded&&!heroAnimation.grounded)heroAnimation.land=8;heroAnimation.grounded=player.grounded;heroAnimation.idle=player.grounded&&Math.abs(player.vx)<.3&&attackTimer===0&&healTimer===0&&heroAnimation.tool===0?heroAnimation.idle+1:0;}
function heroPose(){return {time:heroAnimation.clock,walking:player.grounded&&Math.abs(player.vx)>.45,step:heroAnimation.step,idle:heroAnimation.idle,hurt:heroAnimation.hurt,hurtDirection:heroAnimation.hurtDirection,land:heroAnimation.land,airborne:!player.grounded,vy:player.vy,velocity:player.vx,unarmed:prisonUnarmed(),healing:healTimer>0,healProgress:healTimer>0?1-healTimer/healingDuration():0,usingTool:heroAnimation.tool,distance:0};}
let health = playerMaxHealth(), steam = 0, healQueued = false, invulnerability = 0, gameOver = false, won = false;
const HEAL_DURATION = 75, DEATH_DURATION = 54, RESPAWN_DURATION = 48;
let healTimer = 0, healGlowTimer = 0, deathTimer = 0, respawnTimer = 0;
let storyIntroTimer = 480;
let ambientTime = 0, endingTime = 0, roomTitleTimer = 180, saveFeedbackTimer = 0, shakeTimer = 0;
const sparks = [];
let dashQueued = false, dashTimer = 0, dashCooldown = 0, dashFacing = 1;
const equipment = {red: 'needle', blue: 'guard', yellow: 'regulator'};
const equipmentOptions = {
  red: [
    {id: 'needle', name: '蒸汽飛針', description: '快速遠射，消耗 1 次', unlocked: () => true},
    {id: 'pulse', name: '擴散蒸汽彈', description: '範圍較大，可擊散彈幕；消耗 1 次', unlocked: () => true},
    {id: 'piercer', name: '破甲飛針', description: '兩點傷害，較短射程；消耗 2 次', unlocked: () => coreCollected || purchases.piercer, hint: '取得動力核心或向商人購買'},
    {id:'chaincoil',name:'鐵鍊增幅器',description:'V 鐵之矛傷害 4，蒸汽消耗增為 3',unlocked:()=>purchases.chaincoil,hint:'擊敗助手後向他購買 · 45 幣'}
  ],
  blue: [
    {id: 'guard', name: '緩衝護甲', description: '受傷後保護約 1.6 秒', unlocked: () => true},
    {id: 'rotor', name: '疾轉齒輪', description: '揮劍間隔縮短至約 0.28 秒', unlocked: () => true},
    {id: 'fortress', name: '強韌護甲', description: '保護約 2.1 秒，移速降低 10%', unlocked: () => memoryGears.filter(gear => gear.collected).length >= 2 || purchases.fortress, hint: '收集兩枚記憶齒輪或向商人購買'},
    {id:'heatplate',name:'隔熱護板',description:'熔漿噴流保護 2.5 秒，移速降低 5%',unlocked:()=>purchases.heatplate,hint:'擊敗助手後向他購買 · 35 幣'}
  ],
  yellow: [
    {id: 'regulator', name: '壓力調節器', description: '蒸汽衝刺恢復得更快', unlocked: () => true},
    {id: 'springboots', name: '輕量彈簧靴', description: '左右移動速度稍微加快', unlocked: () => true},
    {id: 'magnet', name: '磁吸裝置', description: '從更遠的位置收集記憶齒輪', unlocked: () => bossDefeated || purchases.magnet, hint: '擊敗蒸汽守衛或向商人購買'},
    {id:'salvagelens',name:'拾荒透鏡',description:'拾幣範圍擴至 90；衝刺仍為正常冷卻',unlocked:()=>purchases.salvagelens,hint:'擊敗助手後向他購買 · 25 幣'}
  ]
};
const shopItems = [
  {slot: 'red', id: 'piercer', price: 25, name: '破甲飛針'},
  {slot: 'blue', id: 'fortress', price: 30, name: '強韌護甲'},
  {slot: 'yellow', id: 'magnet', price: 35, name: '磁吸裝置'}
];
function buyShopItem(index) {
  const offer = shopItems[index];
  if (!offer) return;
  const item = equipmentOptions[offer.slot].find(option => option.id === offer.id);
  if (item.unlocked()) { shopNotice = offer.name + '已解鎖，可到休息站裝備。'; return; }
  if (money < offer.price) { shopNotice = '齒輪幣不足，無法購買' + offer.name + '。'; return; }
  money -= offer.price; purchases[offer.id] = true; saveProgress();
  shopNotice = '已解鎖' + offer.name + '，到休息站按 I 裝備。'; playSound(520, .2, 'sine', 760);
}
function enemyCoinMultiplier(id=room){
 if(branchZones[id]?.area)return {10:10,11:12,12:15}[branchZones[id].area];
 if(id>=174)return 9;if(id>=162&&id<=171)return 8;if(id>=150&&id<=161)return 7;if(id>=142)return 6;
 if(id>=84)return 5.5;if(id>=67)return 4.5;if(id>=43)return 3.5;if(id>=36)return 2.8;if(id>=28)return 2.2;if(id>=12&&id<=27)return 1.6;return 1;
}
function dropEnemyCoins(x,y,base){dropCoins(x,y,Math.round(base*enemyCoinMultiplier()));}
function dropCoins(x, y, value) {
  value=Math.max(0,Math.floor(value));if(!value)return;
  // Split the existing reward, never multiply it. A bounded burst keeps large fights cheap.
  const count=Math.min(value,12),base=Math.floor(value/count),extra=value%count;
  for(let i=0;i<count;i++){
    const amount=base+(i<extra?1:0);
    if(coins.length>=160){coins[coins.length-1].value+=amount;continue;}
    coins.push({x:20+(i+.5)/count*906-7,y:-18-(i%3)*16,w:14,h:14,vx:(Math.random()-.5)*.35,vy:1+Math.random(),value:amount,age:0,bounces:0,angle:Math.random()*Math.PI});
  }
}
function updateCoins(){
  let picked=0;
  for(let i=coins.length-1;i>=0;i--){
    const c=coins[i],bottom=c.y+c.h;c.age++;c.angle+=c.vx*.08;c.vy=Math.min(c.vy+.35,9);c.x+=c.vx;c.y+=c.vy;c.vx*=.99;
    if(c.x<6||c.x>940){c.x=Math.max(6,Math.min(940,c.x));c.vx*=-.65;}
    for(const p of roomPlatforms[room])if(!(p.hidden>0)&&c.vy>=0&&bottom<=p.y&&c.y+c.h>=p.y&&c.x+c.w>p.x&&c.x<p.x+p.w){
      c.y=p.y-c.h;if(c.vy>1.7&&c.bounces<2){c.vy*=-.43;c.bounces++;}else{c.vy=0;c.vx*=.7;}break;
    }
    if(c.y>canvas.height+30){
      // A pit cannot permanently swallow a reward: return it to the nearest solid ledge.
      const ledges=roomPlatforms[room].filter(p=>!(p.hidden>0)&&p.w>=30&&p.y>=150&&p.y<=485);
      const p=ledges.sort((a,b)=>Math.abs(a.x+a.w/2-c.x)-Math.abs(b.x+b.w/2-c.x))[0];
      if(p){c.x=Math.max(p.x+3,Math.min(p.x+p.w-17,c.x));c.y=p.y-22;c.vy=-1;c.vx=0;c.bounces=2;}
    }
    const lens=!isColleague()&&equipment.yellow==='salvagelens';
    const range=lens?{x:player.x-90,y:player.y-90,w:player.w+180,h:player.h+180}:player;
    if(c.age>=10&&overlaps(range,c)){picked+=c.value;coins.splice(i,1);}
  }
  if(picked){money=Math.min(999999,money+picked);saveProgress();logMessage='拾取 '+picked+' 枚齒輪幣';logTimer=75;playSound(630,.07,'triangle',850);}
}
const toolProjectile = {x: 0, y: 0, w: 0, h: 0, vx: 0, life: 0, active: false, type: 'needle'};
let toolAmmo = 4, toolQueued = false, equipmentNotice = '';
function resetEquipment() { Object.assign(equipment, {red: 'needle', blue: 'guard', yellow: 'regulator'}); toolAmmo = 4; toolQueued=false; spearQueued=false; toolProjectile.active = false; }
function selectEquipment(slot, item) {
  if (!item.unlocked()) { equipmentNotice = item.hint || '工具尚未解鎖'; return; }
  equipment[slot] = item.id;
  equipmentNotice = '已裝備：' + item.name;
  saveProgress();
}
function cycleEquipment(slot) {
  const available = equipmentOptions[slot].filter(item => item.unlocked());
  const index = available.findIndex(item => item.id === equipment[slot]);
  selectEquipment(slot, available[(index + 1) % available.length]);
}
let jumpQueued = false, jumpBuffer = 0, coyoteTime = 0, variableJump = false, attackQueued = false, attackTimer = 0, attackCooldown = 0, attackFacing = 1, attackDown = false, attackUp = false;
const saveKey = 'steam-city-progress-v1';
let storageAvailable = true;
let audioContext = null, muted = false;
const backgroundMusic=ClockworkMusic.createPlayer(()=>audioContext);
function backgroundScore(){
 if(isBranchArea())return branchBossActive()?({190:'coalBoss',194:'tideBoss',199:'zeroBoss'}[room]):'branch'+(branchZones[room].area||12);
 if(isFrontier())return 'journey';
 if(isPrisonArea())return room===183?'prisonDawn':prisonWardenActive()?(prisonWarden.phase===2?'warden2':'warden'):prisonUnarmed()?'prisonSneak':'prison';
 if(cityRhythmTicks>=0||resonanceRhythmActive||room===171&&resonanceBossActive())return null;
 if(isDeepBossRoom())return mechanicalBossSpec().music+(mechanicalBoss.phase===2?'2':'');
 if(isResonanceArea())return room===168?'resonanceGarden':room===170?(resonanceFinalScore?'resonanceFinal':'resonanceDuet'):'resonance';
 if(bridgeFallTicks>=0||dockFallTick>=0)return 'collapse';
 if(inBossRoom()&&bossActive||aerialBossActive()||citadelArenaActive()||assistantActive()||duelistActive())return null;
 if(isMechanicalBossRoom())return mechanicalBossSpec().music+(mechanicalBoss.phase===2?'2':'');
 if(isMechanicalRoom())return room===155?'chapel':room===159?'royal':'mechanical';
 if(isUnderworld())return 'deep';
 if(isIceTower())return 'ice';
 if(isMainCity()){
  const kind=cityRoomSpec().kind;
  if(townMenu==='records'||kind==='music')return 'record'+cityMusicTrack;
  const themes={clothes:'tailor',general:'market',travel:'journey',claw:'arcade',arcade:'arcade',mail:'letters',practice:'training',bridge:'bridge'};
  return themes[kind]||(cityMusicTrack===0&&cityNight()?'record2':cityMusicTrack===0&&cityWeather()===1?'record3':'record'+cityMusicTrack);
 }
 if(isAerialRoom())return 'skyrail';
 if(isCitadelRoom())return citadelZones[room-43].district===1?'flame':citadelZones[room-43].district===2?'raven':'citadel';
 if(isDockRoom())return 'foundry';
 if(isWildRoom())return 'meadow';
 if(isForestRoom())return 'forest';
 return room>=9&&room<=11?'town':'ruins';
}
try { muted = localStorage.getItem('steam-city-sound') === 'off'; } catch (error) { /* Use sound by default. */ }
const soundButton = document.querySelector('#sound-toggle');
const shakeButton = document.querySelector('#shake-toggle');
let shakeEnabled = true;
try { shakeEnabled = localStorage.getItem('steam-city-shake') !== 'off'; } catch (error) { /* Keep the default if storage is unavailable. */ }
function updateShakeButton() { shakeButton.textContent = shakeEnabled ? '震動：開啟' : '震動：關閉'; shakeButton.setAttribute('aria-pressed', String(shakeEnabled)); }
updateShakeButton();
shakeButton.addEventListener('click', () => {
  shakeEnabled = !shakeEnabled; updateShakeButton();
  try { localStorage.setItem('steam-city-shake', shakeEnabled ? 'on' : 'off'); } catch (error) { /* The setting remains active for this session. */ }
});
const restartButton = document.querySelector('#restart-button');
const pauseButton = document.querySelector('#pause-button');
const fullscreenButton = document.querySelector('#fullscreen-button');
const equipmentButton = document.querySelector('#equipment-button');
let operationPage=0,touchOperationSignature='';
function operationRows(){
 const rows=[],add=(group,key,text,codes=[])=>rows.push({group,key,text,codes});
 add('基本操作','A／D · ←／→','移動',['KeyA','KeyD','ArrowLeft','ArrowRight']);
 add('基本操作','W／↑／空白鍵','跳躍',['KeyW','ArrowUp','Space']);
 add('基本操作','滑鼠左鍵','攻擊',['attack']);add('基本操作','方向＋左鍵','在空中向上或向下攻擊',['KeyS','ArrowDown']);
 add('基本操作','E','與目前環境互動／交談',['KeyE']);
 if(!prisonUnarmed())add('戰鬥操作','Q','站穩後恢復生命，移動或受傷會中斷',['KeyQ']);
 if(!isColleague()&&(!postFall||importantGear1))add('移動操作','Shift','向面向方向衝刺',['ShiftLeft','ShiftRight']);
 if(!isColleague()&&!postFall)add('移動操作','貼牆＋跳躍','沿著牆壁蹬跳');
 if(isColleague()?colleagueDoubleJump:doubleJumpUnlocked&&!postFall)add('移動操作','空中再按跳躍','使用已取得的額外跳躍');
 if(!isColleague()&&toolsUsable())add('戰鬥操作','F','使用目前裝備的攻擊工具',['KeyF']);
 if(!prisonUnarmed()&&(isColleague()&&underworldEntered||!isColleague()&&altar1Claimed)){add('戰鬥操作','V','使用目前角色的特殊攻擊',['KeyV']);if(isColleague()){add('戰鬥操作','上＋V','向上施展特殊攻擊');add('戰鬥操作','空中下＋V','向下施展特殊攻擊');}}
 if(underworldCompleted)add('角色操作','C',isPrisonArea()&&prison.intro>=3?'站穩後交接操作位置':'切換目前操作的角色',['KeyC']);
 add('功能選單','Tab','查看已記錄的地圖',['Tab']);add('功能選單','J','查看已發現的紀錄',['KeyJ']);add('功能選單','L','查看已記錄的任務',['KeyL']);
 if(!isColleague()&&!prisonUnarmed())add('功能選單','I','在可整備的休息點更換裝備',['KeyI']);
 if(!prisonUnarmed())add('功能選單','U','在可整備的休息點強化近戰武器',['KeyU']);
 if(!prisonLockdown())add('功能選單','G','在休息點開啟傳送清單',['KeyG']);
 add('清單操作','0–9 · Enter','依畫面標示選取／確認項目',Array.from({length:10},(_,i)=>'Digit'+i).concat('Enter'));
 add('清單操作','Tab · ↑／↓','在目前清單換頁／選擇');add('清單操作','−／＝','在傳送清單選擇對應項目',['Minus','Equal']);
 if(visitedRooms[10]||visitedRooms[107]){add('外觀清單','←／→','切換目前外觀分類');add('外觀清單','6','恢復目前分類的原始造型');if(underworldCompleted)add('外觀清單','C','切換目前試穿的角色');}
 if(room===5||room===34||isIceTower()||bossRoomCleared()||bossRush)add('目前挑戰','T','重試或離開目前的挑戰',['KeyT']);
 if(resonanceEntered&&(visitedRooms[163]||visitedRooms[164]||visitedRooms[167])){add('已接觸的機關','1–4 · E','依機關畫面提示操作，不提供解法');add('已接觸的機關','R','重新開始目前機關');}
 if(prison.entered&&prison.intro>=3){add('環境操作','E','拾取場景物品；維持或放開機關');add('環境操作','左鍵','投擲手中環境物品');}
 add('畫面按鈕','全螢幕／震動','使用頁面上方的按鈕切換');add('畫面按鈕','重新開始','使用上方按鈕重新開始，會清除進度');
 add('系統操作','R','倒下後重新出發',['KeyR']);add('系統操作','M','開啟／關閉聲音',['KeyM']);add('系統操作','Esc','關閉選單，或暫停／繼續',['Escape']);add('系統操作','H','開啟／關閉操作選單',['KeyH']);
 return rows;
}
function toggleOperationMenu(){
 helpOpen=!helpOpen;operationPage=0;
 if(helpOpen){resonancePanelOpen=false;taskOpen=upgradeOpen=mapOpen=journalOpen=equipmentOpen=shopOpen=travelOpen=false;townMenu=null;}
 keys.clear();jumpQueued=dashQueued=attackQueued=interactQueued=healQueued=toolQueued=spearQueued=false;jumpBuffer=0;
}
function syncTouchOperations(){
 const allowed=new Set(operationRows().flatMap(row=>row.codes)),signature=[...allowed].sort().join('|');if(signature===touchOperationSignature)return;touchOperationSignature=signature;
 for(const button of document.querySelectorAll('.touch-controls button'))button.hidden=!allowed.has(button.dataset.key||button.dataset.action);
}
function drawOperationMenu(){
 const rows=operationRows(),pages=Math.ceil(rows.length/16);operationPage=Math.min(operationPage,pages-1);
 ctx.fillStyle='#101b24';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e9d5ae';ctx.font='bold 27px sans-serif';ctx.fillText('操作選單',480,51);ctx.font='14px sans-serif';ctx.fillStyle='#b9cdc5';ctx.fillText('依目前進度顯示可用操作，不列出未發現的內容。',480,81);
 rows.slice(operationPage*16,operationPage*16+16).forEach((row,i)=>{const x=35+Math.floor(i/8)*460,y=108+i%8*46;ctx.fillStyle=i%2?'#293e48':'#243741';ctx.fillRect(x,y,430,41);ctx.textAlign='left';ctx.fillStyle='#e4c28b';ctx.font='bold 14px sans-serif';ctx.fillText(row.key,x+12,y+17);ctx.fillStyle='#d3ddd1';ctx.font='12px sans-serif';ctx.fillText(row.text,x+12,y+34);});
 ctx.fillStyle='#49616b';ctx.fillRect(55,490,140,34);ctx.fillRect(765,490,140,34);ctx.fillRect(795,23,120,38);ctx.textAlign='center';ctx.fillStyle='#e9dbbf';ctx.font='15px sans-serif';ctx.fillText('← 上一頁',125,513);ctx.fillText('下一頁 →',835,513);ctx.fillText('關閉 ×',855,48);ctx.fillText('第 '+(operationPage+1)+' / '+pages+' 頁 · Tab／←／→ 換頁 · H／Esc 關閉',480,513);
}
const activeSoundEffects=new Set(),recentSoundEffects=new Map();
function stopSoundEffects(){const now=audioContext?.currentTime||0;for(const voice of activeSoundEffects){if(voice.fading)continue;voice.fading=true;try{const p=voice.gain.gain;if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(now);else{const value=now<voice.attackEnd?.0001*(voice.peak/.0001)**Math.max(0,(now-voice.start)/.006):voice.peak*(.0001/voice.peak)**Math.max(0,Math.min(1,(now-voice.attackEnd)/(voice.end-voice.attackEnd)));p.cancelScheduledValues?.(now);p.setValueAtTime(Math.max(.0001,value),now);}if(p.linearRampToValueAtTime)p.linearRampToValueAtTime(0,now+.025);else p.exponentialRampToValueAtTime(.0001,now+.025);voice.oscillator.stop(now+.03);}catch(_){}}recentSoundEffects.clear();}
function playSound(frequency,duration,type='square',endFrequency=frequency){
 if(muted||activeSoundEffects.size>=10||!Number.isFinite(frequency)||!Number.isFinite(duration)||!Number.isFinite(endFrequency))return;
 try{
  const AudioEngine=window.AudioContext||window.webkitAudioContext;if(!AudioEngine)return;
  if(!audioContext)audioContext=new AudioEngine();if(audioContext.state!=='running')return;
  const now=audioContext.currentTime,key=Math.round(frequency)+'/'+type+'/'+Math.round(duration*100);
  if(now-(recentSoundEffects.get(key)??-99)<.025)return;
  recentSoundEffects.set(key,now);if(recentSoundEffects.size>128)for(const [k,t] of recentSoundEffects)if(now-t>1)recentSoundEffects.delete(k);
  duration=Math.max(.035,Math.min(1.6,duration));frequency=Math.max(40,Math.min(4000,frequency));endFrequency=Math.max(40,Math.min(4000,endFrequency));
  const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),peak=['square','sawtooth'].includes(type)?.014:.022,voice={oscillator,gain,start:now,attackEnd:now+.006,end:now+duration,peak,fading:false};
  oscillator.type=['sine','triangle','square','sawtooth'].includes(type)?type:'sine';oscillator.frequency.setValueAtTime(frequency,now);oscillator.frequency.exponentialRampToValueAtTime(endFrequency,now+duration);
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(peak,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
  if(gain.gain.linearRampToValueAtTime)gain.gain.linearRampToValueAtTime(0,now+duration+.012);
  oscillator.connect(gain);gain.connect(ClockworkMusic.createMixer(audioContext).input);activeSoundEffects.add(voice);
  oscillator.onended=()=>{activeSoundEffects.delete(voice);oscillator.disconnect?.();gain.disconnect?.();};oscillator.start(now);oscillator.stop(now+duration+.014);
 }catch(_){/* Sound must never interrupt gameplay. */}
}
function unlockAudio() {
  try {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine || muted) return;
    if (!audioContext) audioContext = new AudioEngine();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  } catch (error) { /* Browsers may block audio. */ }
}
function updateSoundButton() {
  soundButton.textContent = muted ? '聲音：關閉' : '聲音：開啟';
  soundButton.setAttribute('aria-pressed', String(!muted));
}
updateSoundButton();
soundButton.addEventListener('click', () => {
  muted = !muted; updateSoundButton();
  try { localStorage.setItem('steam-city-sound', muted ? 'off' : 'on'); } catch (error) { /* Keep the choice for this session. */ }
  if(audioContext)ClockworkMusic.createMixer(audioContext).setMuted(muted);
  if(!muted)unlockAudio();else{backgroundMusic.stop();stopSoundEffects();}
});
const controls = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyA','KeyD','KeyW','KeyS','KeyR','KeyE','KeyQ','KeyV','KeyJ','KeyM','KeyH','KeyI','KeyF','KeyG','KeyT','KeyC','KeyL','KeyU','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal','Enter','Tab','Escape','ShiftLeft','ShiftRight'];
window.addEventListener('keydown', e => {
  unlockAudio();
  if (controls.includes(e.code)) e.preventDefault();
  if(e.code==='KeyH'){if(!e.repeat)toggleOperationMenu();return;}
  if(helpOpen){if(!e.repeat){const pages=Math.ceil(operationRows().length/16);if(e.code==='Escape')helpOpen=false;else if(['Tab','ArrowRight','ArrowLeft'].includes(e.code))operationPage=(operationPage+(e.code==='ArrowLeft'?-1:1)+pages)%pages;else if(e.code==='KeyM')soundButton.click();}return;}
  if((bridgeFallTicks>=0||dockFallTick>=0||coworkerRepairTimer>0||assistantToolRepairTicks>0||citadelLiftTarget!==null)&&!['Escape','KeyM'].includes(e.code))return;
  if(dockArrivalActive()){if(!e.repeat&&e.code==='KeyE'){dockArrivalStage++;keys.clear();saveProgress();}return;}
  if(citadelArenaIntroActive()){if(!e.repeat&&e.code==='KeyE'){citadelArenaIntroIndex++;keys.clear();return;}if(!['Escape','KeyM'].includes(e.code))return;}
  if(assistantIntroActive()){if(!e.repeat&&e.code==='KeyE'){assistantIntroIndex++;keys.clear();}return;}
  if(duelIntroActive()) {
    if(!e.repeat && e.code==='KeyE'){duelIntroIndex++;keys.clear();if(!duelIntroActive()){logMessage='留意她的招架姿勢，避開突刺後反擊。';logTimer=180;}}
    return;
  }
  if (reunionActive()) {
    if (!e.repeat && e.code === 'KeyE') {
      reunionStage++; keys.clear();
      if (reunionStage > reunionLines.length) { logMessage = '小孩開心地和主角並肩走在鐘樓鎮。'; logTimer = 200; }
      saveProgress();
    }
    return;
  }
  if (farewellActive()) {
    if (!e.repeat && e.code === 'KeyE') {
      farewellStage++; keys.clear();
      if (farewellStage > farewellLines.length) { logMessage = '小孩回到鐘樓鎮了。爬上平台，獨自穿過樹門。'; logTimer = 220; }
      saveProgress();
    }
    return;
  }
  if(cityRhythmTicks>=0){if(!e.repeat&&e.code==='KeyE')hitCityRhythm();if(e.code==='Escape'){cityRhythmTicks=-1;clearStoryInputs();}if(e.code!=='KeyM')return;}
  if (e.code === 'Escape') {
    if (!e.repeat && !gameOver && !won) {
      if(resonancePanelOpen){resonancePanelOpen=false;clearStoryInputs();}
      else if(taskOpen)taskOpen=false;
      else if(upgradeOpen)upgradeOpen=false;
      else if (mapOpen) mapOpen = false;
      else if (journalOpen) journalOpen = false;
      else if (helpOpen) helpOpen = false;
      else if (equipmentOpen) equipmentOpen = false;
      else if (shopOpen) shopOpen = false;
      else if (townMenu) townMenu = null;
      else if (travelOpen) travelOpen = false;
      else { paused = !paused; pauseButton.textContent = paused ? '繼續' : '暫停'; }
      keys.clear(); jumpQueued = false; jumpBuffer = 0; attackQueued = false; dashQueued = false; interactQueued = false; healQueued = false; toolQueued=false; spearQueued=false;
    }
    return;
  }
  if (e.code === 'KeyM') { if (!e.repeat) soundButton.click(); return; }
  if (room === 11 && (familyStage === 6 || familyStage === 7)) {
    if (!e.repeat && e.code === 'KeyE') {
      if (familyStage === 6) {
        familyStage = 7; logTimer = 0;
      } else {
        familyStage = 8; health = playerMaxHealth(); steam = 0; player.vx = 0; player.vy = 0;
        Object.assign(player, {x: 330, y: 443, grounded: true, facing: 1});
        logMessage = '媽媽：「早安。你醒了，感覺好些了嗎？」'; logTimer = 240;
      }
      keys.clear(); saveProgress();
    }
    return;
  }
  if (won && !e.repeat && e.code === 'KeyE' && endingTime >= 660) { beginAfterFall(); return; }
  if ((paused&&!['KeyL','KeyU','KeyJ','KeyI','KeyG','Tab'].includes(e.code)) || helpOpen || deathTimer > 0 || respawnTimer > 0) return;
  if(prisonIntroActive()){if(!e.repeat&&e.code==='KeyE'){prison.intro++;clearStoryInputs();saveProgress();}return;}
  if(resonancePanelOpen){if(!e.repeat){if(/^Digit[1-4]$/.test(e.code)&&room!==164)resonateNote(Number(e.code.slice(-1))-1);if(e.code==='KeyE'){if(room===164)resonanceRhythmTap();else resonanceListen();}if(e.code==='KeyR'){resonanceInput=[];resonanceChord=null;resonanceRhythmActive=false;resonanceRhythmHits=0;if(room===164)resonanceRhythmTap();else resonanceListen();}}return;}
  if(!e.repeat&&e.code==='KeyL'&&!gameOver&&!won){taskOpen=!taskOpen;upgradeOpen=false;mapOpen=journalOpen=equipmentOpen=shopOpen=travelOpen=false;townMenu=null;clearStoryInputs();taskSelection=Math.min(taskSelection,taskEntries().length-1);return;}
  if(!e.repeat&&e.code==='KeyU'&&!gameOver&&!won){if(!nearbyStation()){logMessage='請靠近已啟動的休息站，按 U 強化近戰武器。';logTimer=170;return;}upgradeOpen=!upgradeOpen;taskOpen=false;mapOpen=journalOpen=equipmentOpen=shopOpen=travelOpen=false;townMenu=null;clearStoryInputs();return;}
  if(taskOpen){if(!e.repeat){const count=taskEntries().length;if(e.code==='ArrowDown')taskSelection=(taskSelection+1)%count;if(e.code==='ArrowUp')taskSelection=(taskSelection+count-1)%count;if(e.code==='Tab')taskSelection=(Math.floor(taskSelection/3)*3+3)%count;}return;}
  if(upgradeOpen){if(!e.repeat&&['Enter','KeyE','Digit1'].includes(e.code))buyWeaponUpgrade();return;}
  if (townMenu) {
    if(townMenu==='routeguide'){routeGuideKey(e);return;}
    if(townMenu==='antique'){antiqueKey(e);return;}
    if(townMenu==='clothes'){wardrobeKey(e);return;}
    if(isMainCity()){if(!e.repeat&&e.code==='Tab'){cityShopPage=(cityShopPage+1)%Math.ceil((['records','travel'].includes(townMenu)?cityServiceOffers().length:cityStoreCount())/5);townNotice='';return;}if(!e.repeat&&/^Digit[1-6]$/.test(e.code)){const row=Number(e.code.slice(-1))-1;if(row===5&&townMenu!=='clothes')return;if(['records','travel'].includes(townMenu)){cityServiceOffers()[cityShopPage*5+row]?.action();}else cityStoreRow(row);return;}}
    if(!e.repeat&&townMenu==='assistant'&&e.code==='Tab'){assistantShopPage=['supplies','gear','repair'][(['supplies','gear','repair'].indexOf(assistantShopPage)+1)%3];townNotice='';return;}
    if (!e.repeat && /^Digit[1-6]$/.test(e.code)) townShopAction(Number(e.code.slice(-1)) - 1);
    return;
  }
  if (travelOpen) {
    if (!e.repeat && e.code === 'KeyG') { travelOpen = false; return; }
    if (!e.repeat && e.code === 'KeyI') { travelOpen = false; equipmentOpen = true; equipmentNotice = ''; return; }
    if (!e.repeat && e.code === 'Digit1') travelTo(0);
    if (!e.repeat && e.code === 'Digit2') travelTo(1);
    if (!e.repeat && e.code === 'Digit3') travelTo(2);
    if (!e.repeat && e.code === 'Digit4') travelTo(3);
    if (!e.repeat && e.code === 'Digit5') travelTo(4);
    if (!e.repeat && e.code === 'Digit6') travelTo(5);
    if (!e.repeat && e.code === 'Digit7') travelTo(6);
    if (!e.repeat && e.code === 'Digit8') travelTo(7);
    if (!e.repeat && e.code === 'Digit9') travelTo(8);
    if (!e.repeat && e.code === 'Digit0') travelTo(9);
    if (!e.repeat && e.code === 'Minus') travelTo(10);
    if (!e.repeat && e.code === 'Equal') travelTo(11);
    if(!e.repeat&&['ArrowUp','ArrowDown'].includes(e.code)){travelSelection=(travelSelection+(e.code==='ArrowUp'?-1:1)+travelDestinations.length)%travelDestinations.length;travelPage=Math.floor(travelSelection/6);}
    if(!e.repeat&&e.code==='Enter')travelTo(travelSelection);
    if (!e.repeat && e.code === 'Tab'){travelPage=(travelPage+1)%Math.ceil(travelDestinations.length/6);travelSelection=travelPage*6;}
    return;
  }
  if (shopOpen) {
    if (!e.repeat && e.code === 'KeyI') { shopNotice = '請到已啟動的休息站更換裝備。'; return; }
    if (!e.repeat && e.code === 'Digit1') buyShopItem(0);
    if (!e.repeat && e.code === 'Digit2') buyShopItem(1);
    if (!e.repeat && e.code === 'Digit3') buyShopItem(2);
    return;
  }
  if (e.code === 'KeyI') {
    if(isColleague()){logMessage='女同事以細劍戰鬥，不裝備主角的工具。';logTimer=170;return;}
    if (!e.repeat && !gameOver && !won) {
      if (!equipmentOpen && !nearbyStation()) { logMessage = '請到已啟動的休息站附近更換裝備。'; logTimer = 150; return; }
      equipmentOpen = !equipmentOpen; mapOpen = false; journalOpen = false; keys.clear();
      jumpQueued = false; jumpBuffer = 0; attackQueued = false; dashQueued = false; interactQueued = false; healQueued = false; toolQueued=false; spearQueued=false;
      equipmentNotice = '';
    }
    return;
  }
  if (equipmentOpen) {
    if (!e.repeat && e.code === 'Digit1') cycleEquipment('red');
    if (!e.repeat && e.code === 'Digit2') cycleEquipment('blue');
    if (!e.repeat && e.code === 'Digit3') cycleEquipment('yellow');
    return;
  }
  if (e.code === 'KeyJ') {
    if (!e.repeat && !gameOver && !won) {
      journalOpen = !journalOpen; mapOpen = false; keys.clear(); jumpQueued = false; jumpBuffer = 0;
      attackQueued = false; dashQueued = false; interactQueued = false; healQueued = false; toolQueued=false; spearQueued=false;
    }
    return;
  }
  if(journalOpen&&!e.repeat&&['Digit1','Digit2'].includes(e.code)){collectionJournal=e.code==='Digit2';collectionPage=0;return;}
  if(journalOpen&&collectionJournal){if(!e.repeat&&e.code==='ArrowRight')collectionPage=Math.min(Math.max(0,Math.ceil(collectedLogEntries().length/4)-1),collectionPage+1);if(!e.repeat&&e.code==='ArrowLeft')collectionPage=Math.max(0,collectionPage-1);return;}
  if (journalOpen) {if(!e.repeat&&isAerialArea()&&['Tab','ArrowLeft','ArrowRight'].includes(e.code))aerialJournalPage=1-aerialJournalPage;return;}
  if (e.code === 'Tab') {
    if (!e.repeat && !gameOver && !won) {
      mapOpen = !mapOpen;if(mapOpen&&isMainCity()){cityMapDistrict=cityRoomSpec().district;cityMapDetail=false;} keys.clear(); jumpQueued = false; jumpBuffer = 0; attackQueued = false; dashQueued = false; interactQueued = false; healQueued = false; toolQueued=false; spearQueued=false;
    }
    return;
  }
  if (mapOpen) {if(isMainCity()&&!e.repeat){if(['ArrowLeft','ArrowRight'].includes(e.code)){cityMapDistrict=(cityMapDistrict+(e.code==='ArrowLeft'?-1:1)+8)%8;cityMapDetail=true;}if(['ArrowUp','ArrowDown'].includes(e.code))cityMapDetail=!cityMapDetail;}return;}
  if(!e.repeat&&e.code==='KeyC'&&!gameOver&&!won){switchCharacter();return;}
  if (!e.repeat && e.code === 'KeyG' && !gameOver && !won) {
    if(prisonLockdown()){prisonNotice('監獄的屏蔽鐵閘封鎖傳送，擊敗典獄長並從放風臺撤離。');return;}
    if (!nearbyStation()) { logMessage = '請靠近已啟動的休息站使用傳送。'; logTimer = 150; }
    else { travelOpen = true;travelSelection=Math.max(0,travelDestinations.findIndex(c=>c.room===room)); travelPage=Math.floor(travelSelection/6);travelNotice = ''; keys.clear(); healTimer = 0; jumpQueued = false; jumpBuffer = 0; attackQueued = false; dashQueued = false; interactQueued = false; healQueued = false; toolQueued=false; spearQueued=false; }
    return;
  }
  if (!e.repeat && e.code==='KeyT' && bossRush && !gameOver && deathTimer===0 && respawnTimer===0 && !paused){cancelBossRush();return;}
  if (!e.repeat && e.code==='KeyT' && !gameOver && !won && deathTimer===0 && respawnTimer===0 && !paused && bossRoomCleared()) {
    if(bossRematchRoom===room)endBossRematch();else startBossRematch();return;
  }
  if (!e.repeat && e.code==='KeyT' && isIceTower() && !gameOver && !won){retryIceTower();return;}
  if (!e.repeat && e.code === 'KeyT' && room===34 && !gameOver && !won) { startPogoRun('重新開始下劈試煉。'); return; }
  if (!e.repeat && e.code === 'KeyT' && room === 5 && !gameOver && !won) { startCourse('重新開始跑酷！'); return; }
  if(isResonanceRoom()&&!e.repeat&&/^Digit[1-4]$/.test(e.code)){resonateNote(Number(e.code.slice(-1))-1);return;}
  if (!e.repeat && e.code === 'KeyE') interactQueued = true;
  if (!e.repeat && e.code === 'KeyQ') healQueued=true;
  if (!e.repeat && e.code==='KeyV') {if(isColleague()){colleagueArtQueued=true;attackQueued=true;}else spearQueued=true;}
  if (!e.repeat && e.code === 'KeyF') { if (isColleague()||!toolsUsable()) { logMessage = isColleague()?'女同事不能使用攻擊道具。':'工具在墜落時損壞了。'; logTimer = 120; } else toolQueued = true; }
  if (!e.repeat && e.code === 'KeyR' && (gameOver || won)) resetGame();
  if (!e.repeat && (e.code === 'ShiftLeft' || e.code === 'ShiftRight')) { if(isColleague()){logMessage='女同事以跳躍和細劍避開攻擊。';logTimer=150;}else if (postFall && !importantGear1) { logMessage = '蒸汽衝刺在墜落時損壞了。'; logTimer = 120; } else dashQueued = true; }
  if (!e.repeat && ['Space','ArrowUp','KeyW'].includes(e.code)) jumpQueued = true;
  keys.add(e.code);
});
canvas.addEventListener('mousedown', e => {
  unlockAudio();
  if(helpOpen){if(e.button===0){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height,pages=Math.ceil(operationRows().length/16);if(x>=795&&y>=23&&y<=61)helpOpen=false;else if(y>=490&&y<=524){if(x>=55&&x<=195)operationPage=(operationPage+pages-1)%pages;if(x>=765&&x<=905)operationPage=(operationPage+1)%pages;}}return;}
  if (cityRhythmTicks>=0 || bridgeFallTicks>=0 || citadelLiftTarget!==null || coworkerRepairTimer>0 || assistantToolRepairTicks>0 || dockFallTick>=0 || dockArrivalActive() || citadelArenaIntroActive() || assistantIntroActive() || farewellActive() || reunionActive() || duelIntroActive()) return;
  if (e.button !== 0 || deathTimer > 0 || respawnTimer > 0 || gameOver || won) return;
  if(resonancePanelOpen){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;if(x>=690&&x<=820&&y>=155&&y<=191){resonancePanelOpen=false;clearStoryInputs();return;}if(room===164){if(x>=315&&x<=645&&y>=340&&y<=390)resonanceRhythmTap();}else{const i=Math.floor((x-235)/125);if(i>=0&&i<4&&x<235+i*125+110&&y>=300&&y<=375)resonateNote(i);}return;}
  if(taskOpen||upgradeOpen){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;if(upgradeOpen&&x>=310&&x<=650&&y>=345&&y<=400)buyWeaponUpgrade();if(taskOpen&&x>=75&&x<=885){const i=Math.floor((y-120)/112);if(i>=0&&i<3)taskSelection=Math.min(taskEntries().length-1,Math.floor(taskSelection/3)*3+i);}return;}
  if(journalOpen&&isAerialArea()){const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;if(x>=180&&x<=780&&y>=85&&y<=115)aerialJournalPage=x<480?0:1;return;}
  if (townMenu) {
    if(townMenu==='routeguide'){const r=canvas.getBoundingClientRect();routeGuideClick((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);return;}
    if(townMenu==='antique'){const r=canvas.getBoundingClientRect();antiqueClick((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);return;}
    if(townMenu==='clothes'){const r=canvas.getBoundingClientRect();wardrobeClick((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);return;}
    if(isMainCity()&&['records','travel'].includes(townMenu)){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height,i=Math.floor((y-133)/64);if(x>=180&&x<=780&&i>=0&&i<5&&y<133+i*64+56)cityServiceOffers()[cityShopPage*5+i]?.action();return;}
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * canvas.width / rect.width, y = (e.clientY - rect.top) * canvas.height / rect.height;
    if(townMenu==='assistant'&&x>=220&&x<=740&&y>=182&&y<=220){assistantShopPage=['supplies','gear','repair'][Math.min(2,Math.floor((x-220)/(520/3)))];townNotice='';return;}
    if (x >= 220 && x <= 740 && y >= 235 && y < 460) {
      const index = Math.floor((y - 235) / 45);
      if (y < 235 + index * 45 + 40) {if(isMainCity())cityStoreRow(index);else townShopAction(index);}
    } else if (townMenu === 'clothes' && x >= 220 && x <= 740 && y >= 460 && y < 490) townShopAction(isMainCity()?-1:5);
    return;
  }
  if (travelOpen) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * canvas.width / rect.width;
    const y = (e.clientY - rect.top) * canvas.height / rect.height;
    const localIndex=Math.floor((y-125)/56);const index=localIndex+travelPage*6;
    if (x >= 220 && x <= 740 && localIndex>=0&&localIndex<6&&index<travelDestinations.length&&y<125+localIndex*56+50) travelTo(index);
    return;
  }
  if (shopOpen) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * canvas.width / rect.width;
    const y = (e.clientY - rect.top) * canvas.height / rect.height;
    const index = Math.floor((y - 150) / 75);
    if (x >= 220 && x <= 740 && index >= 0 && index < shopItems.length && y < 150 + index * 75 + 65) buyShopItem(index);
    return;
  }
  if (equipmentOpen) {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * canvas.width / rect.width;
    const y = (e.clientY - rect.top) * canvas.height / rect.height;
    const slotIndex = Math.floor((x - 35) / 305);
    const itemIndex = Math.floor((y - 158) / 65);
    if (slotIndex >= 0 && slotIndex < 3 && x >= 35 + slotIndex * 305 && x <= 315 + slotIndex * 305 && itemIndex >= 0 && itemIndex < equipmentOptions[['red','blue','yellow'][slotIndex]].length) {
      const slot = ['red', 'blue', 'yellow'][slotIndex];
      selectEquipment(slot, equipmentOptions[slot][itemIndex]);
    }
    return;
  }
  if(mapOpen&&isMainCity()){
    const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;
    if(cityMapDetail){if(y>470||(x>=35&&x<=165&&y>=100&&y<=132))cityMapDetail=false;}
    else{const col=Math.floor((x-35)/225),row=Math.floor((y-145)/155);if(col>=0&&col<4&&row>=0&&row<2&&x<35+col*225+210&&y<145+row*155+125){cityMapDistrict=row*4+col;cityMapDetail=true;}}
    return;
  }
  if (!mapOpen && !journalOpen && !helpOpen && !shopOpen && !travelOpen && !paused) attackQueued = true;
});
window.addEventListener('keyup', e => {
  keys.delete(e.code);
  if (!paused && !mapOpen && !journalOpen && !helpOpen && !equipmentOpen && !shopOpen && !travelOpen && variableJump && ['Space', 'ArrowUp', 'KeyW'].includes(e.code)
      && !['Space', 'ArrowUp', 'KeyW'].some(code => keys.has(code))) {
    if (player.vy < -5) player.vy = -5;
    variableJump = false;
  }
});
window.addEventListener('blur', () => { if (!gameOver && !won && !mapOpen && !journalOpen && !helpOpen && !equipmentOpen && !shopOpen && !travelOpen && !taskOpen && !upgradeOpen) { paused = true; pauseButton.textContent = '繼續'; } keys.clear(); jumpQueued = false; jumpBuffer = 0; attackQueued = false; dashQueued = false; interactQueued = false; healQueued = false; toolQueued=false; spearQueued=false; });
function saveProgress() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({branches,antiqueFound,antiqueSold,postFall, childConversation, familyStage, townGuideMask, townCloak, townPrizeCount, townCloakOwned, townCloakStyle, wardrobeOwned, wardrobeSelections, prison, townPrizes, visitedRooms, checkpoint: checkpoint.activated, elevatorCheckpoint: elevatorCheckpoint.activated, greenhouseCheckpoint: greenhouseCheckpoint.activated, forestBossKey, forestBossDefeated, forestSeedOwned, forestSeedPlanted, importantGear1, farewellStage, reunionStage, townCheckpoint: townCheckpoint.activated, forestCheckpoint: forestCheckpoint.activated, wildCheckpoint:wildCheckpoint.activated, wildGauntletCleared, wildPogoRewardClaimed, altar1Claimed, duelistDefeated, dockEntered, dockFallPending, dockArrivalStage, dockShortcut, dockCheckpoint:dockCheckpoint.activated, smithQuestStage, dockSideLoot, coworkerRepaired, citadelEntered, citadelLiftTarget, citadelRelays, citadelSurveyed, citadelLoot, aerialEntered, aerialRelays, aerialArchiveRead, aerialLoot, aerialWarmthQuest, aerialParts, aerialTrialCleared, aerialGauntletCleared, aerialQuestStates, aerialWindFixed, aerialHuntDone, iceTowerEntered, iceTowerReached, iceTowerCleared, region7Entered, iceTowerStations:towerCheckpoints.map(c=>c.station.activated), cityLoot, cityNotes, cityTalks, citySurveyed, cityMusicTrack, cityWorldTicks, cityClawMisses, cityRecordsOwned, cityErrands, cityWeatherSeen, cityArcadeLevel, cityArcadeRewards, cityRhythmBest, cityPracticeMode, cityPracticeRewards, cityReplySent, bridgeCollapsed, region8Pending, underworldEntered, underworldCompleted, colleagueDoubleJump, underworldPower, underworldGuardDefeated, activeCharacter, deepBossDefeated, resonanceKeyOwned, resonanceEntered, resonanceTuningFork, resonancePuzzles, resonancePages, resonanceQuestStates, resonanceBossDefeated, resonanceFinalScore, resonanceStation:resonanceCheckpoint.station.activated, weaponLevel, mechanicalHunts, mechanicalQuestClaimed, mechanicalBossDefeated, mechanicalEntered, mechanicalRelays, mechanicalArchiveRead, mechanicalSurveyed, mechanicalStations:mechanicalCheckpoints.map(c=>c.station.activated), colleagueResolve:bossRematchSnapshot?bossRematchSnapshot.colleagueResolve:colleagueResolve, colleagueHealCooldown, colleagueArtCooldown, underworldStations:underworldCheckpoints.map(c=>c.station.activated), attackToolsRepaired, bossRushCleared, bossRushVersion:2, previousRushCleared, aerialStations:aerialCheckpoints.map(c=>c.station.activated), factionTalkCounts, citadelBossDefeated, citadelGauntletCleared, citadelStations:citadelCheckpoints.map(c=>c.station.activated), activeCheckpoint, core: coreCollected, reactor: reactorPowered, bossDefeated, money, purchases, courseBestTicks, courseRewardClaimed, doubleJump: doubleJumpUnlocked, loadout: equipment, toolAmmo:bossRematchSnapshot?bossRematchSnapshot.toolAmmo:toolAmmo, gears: memoryGears.map(gear => gear.collected), logs: allLogs.map(log => log.read === true)}));
    storageAvailable = true; saveFeedbackTimer = 120;
  } catch (error) { storageAvailable = false; }
}
function loadProgress() {
  try {
    const raw = localStorage.getItem(saveKey);
    if (!raw) return;
    const saved = JSON.parse(raw);
    storyIntroTimer = 0;
    postFall = saved.postFall === true;
    familyStage = Number.isInteger(saved.familyStage) ? Math.max(0, Math.min(8, saved.familyStage)) : 0;
    townGuideMask = Number.isInteger(saved.townGuideMask) ? saved.townGuideMask & 7 : 0;
    townCloak = saved.townCloak === true;
    townPrizeCount = Number.isSafeInteger(saved.townPrizeCount) ? Math.max(0, Math.min(999, saved.townPrizeCount)) : 0;
    townCloakOwned = Array.isArray(saved.townCloakOwned) ? townClothes.map((_, i) => saved.townCloakOwned[i] === true) : townClothes.map((_,i)=>i===0&&townCloak);
    townCloak = townCloakOwned[0];
    townCloakStyle = Number.isInteger(saved.townCloakStyle) && saved.townCloakStyle >= 0 && saved.townCloakStyle <= townClothes.length && (saved.townCloakStyle === 0 || townCloakOwned[saved.townCloakStyle - 1]) ? saved.townCloakStyle : (townCloak ? 1 : 0);
    loadWardrobe(saved);
    townPrizes = Array.isArray(saved.townPrizes) ? townDolls.map((_, i) => Number.isSafeInteger(saved.townPrizes[i]) ? Math.max(0, Math.min(999, saved.townPrizes[i])) : 0) : townDolls.map((_,i)=>i===0?townPrizeCount:0);
    townPrizeCount = townPrizes.reduce((sum, count) => sum + count, 0);
    childConversation = Number.isInteger(saved.childConversation) ? Math.max(0, Math.min(4, saved.childConversation)) : 0;
    checkpoint.activated = saved.checkpoint === true;
    elevatorCheckpoint.activated = saved.elevatorCheckpoint === true;
    greenhouseCheckpoint.activated = saved.greenhouseCheckpoint === true;
    townCheckpoint.activated = saved.townCheckpoint === true;
    forestCheckpoint.activated = saved.forestCheckpoint === true;
    altar1Claimed=saved.altar1Claimed===true;duelistDefeated=saved.duelistDefeated===true;
    wildCheckpoint.activated=saved.wildCheckpoint===true; wildGauntletCleared=saved.wildGauntletCleared===true; wildPogoRewardClaimed=saved.wildPogoRewardClaimed===true;
    dockSideLoot=[0,1].map(i=>Array.isArray(saved.dockSideLoot)&&saved.dockSideLoot[i]===true);
    smithQuestStage=Number.isInteger(saved.smithQuestStage)?Math.max(0,Math.min(4,saved.smithQuestStage)):0;
    attackToolsRepaired=smithQuestStage>=3&&saved.attackToolsRepaired===true;assistantToolRepairTicks=0;
    coworkerRepaired=smithQuestStage===4&&saved.coworkerRepaired===true;coworkerRepairTimer=0;
    citadelEntered=coworkerRepaired&&saved.citadelEntered===true;citadelLiftTarget=coworkerRepaired&&[39,43].includes(saved.citadelLiftTarget)?saved.citadelLiftTarget:null;citadelLiftTick=0;
    citadelBossDefeated=[0,1].map(i=>Array.isArray(saved.citadelBossDefeated)&&saved.citadelBossDefeated[i]===true);
    citadelGauntletCleared=[0,1].map(i=>Array.isArray(saved.citadelGauntletCleared)&&saved.citadelGauntletCleared[i]===true);
    citadelRelays=[0,1,2].map(i=>Array.isArray(saved.citadelRelays)&&saved.citadelRelays[i]===true);citadelSurveyed=saved.citadelSurveyed===true;
    factionTalkCounts=[0,1].map(i=>Array.isArray(saved.factionTalkCounts)&&Number.isSafeInteger(saved.factionTalkCounts[i])?Math.max(0,saved.factionTalkCounts[i]):0);
    citadelLoot=citadelCaches.map((_,i)=>Array.isArray(saved.citadelLoot)&&saved.citadelLoot[i]===true);
    citadelCheckpoints.forEach((c,i)=>c.station.activated=citadelEntered&&Array.isArray(saved.citadelStations)&&saved.citadelStations[i]===true);
    aerialEntered=citadelEntered&&saved.aerialEntered===true;
    aerialRelays=[0,1].map(i=>Array.isArray(saved.aerialRelays)&&saved.aerialRelays[i]===true);
    aerialArchiveRead=saved.aerialArchiveRead===true;
    aerialLoot=[0,1,2].map(i=>Array.isArray(saved.aerialLoot)&&saved.aerialLoot[i]===true);
    aerialWarmthQuest=Number.isInteger(saved.aerialWarmthQuest)?Math.max(0,Math.min(2,saved.aerialWarmthQuest)):0;
    aerialParts=[0,1,2].map(i=>Array.isArray(saved.aerialParts)&&saved.aerialParts[i]===true);
    aerialTrialCleared=saved.aerialTrialCleared===true;aerialGauntletCleared=saved.aerialGauntletCleared===true;bossRushCleared=saved.bossRushVersion===2&&saved.bossRushCleared===true;previousRushCleared=saved.previousRushCleared===true||(saved.bossRushVersion!==2&&saved.bossRushCleared===true);
    aerialQuestStates=[0,1,2,3].map(i=>Array.isArray(saved.aerialQuestStates)&&Number.isInteger(saved.aerialQuestStates[i])?Math.max(0,Math.min(3,saved.aerialQuestStates[i])):0);
    aerialWindFixed=[0,1,2].map(i=>Array.isArray(saved.aerialWindFixed)&&saved.aerialWindFixed[i]===true);
    aerialHuntDone=[0,1,2].map(i=>Array.isArray(saved.aerialHuntDone)&&saved.aerialHuntDone[i]===true);aerialCourierRun=null;
    iceTowerEntered=saved.iceTowerEntered===true;iceTowerReached=Number.isInteger(saved.iceTowerReached)?Math.max(0,Math.min(9,saved.iceTowerReached)):0;iceTowerCleared=saved.iceTowerCleared===true;region7Entered=iceTowerCleared&&saved.region7Entered===true;
    cityLoot=Array.from({length:48},(_,i)=>Array.isArray(saved.cityLoot)&&saved.cityLoot[i]===true);cityNotes=Array.from({length:48},(_,i)=>Array.isArray(saved.cityNotes)&&saved.cityNotes[i]===true);cityTalks=Array.from({length:48},(_,i)=>Array.isArray(saved.cityTalks)&&Number.isInteger(saved.cityTalks[i])?Math.max(0,Math.min(999,saved.cityTalks[i])):0);citySurveyed=saved.citySurveyed===true;cityMusicTrack=[0,1,2].includes(saved.cityMusicTrack)?saved.cityMusicTrack:0;
    cityWorldTicks=Number.isInteger(saved.cityWorldTicks)?Math.max(0,saved.cityWorldTicks)%21600:0;cityClawMisses=Array.from({length:8},(_,i)=>Array.isArray(saved.cityClawMisses)&&Number.isInteger(saved.cityClawMisses[i])?Math.max(0,Math.min(2,saved.cityClawMisses[i])):0);cityRecordsOwned=Array.from({length:6},(_,i)=>i<3||Array.isArray(saved.cityRecordsOwned)&&saved.cityRecordsOwned[i]===true);cityMusicTrack=Number.isInteger(saved.cityMusicTrack)&&saved.cityMusicTrack>=0&&saved.cityMusicTrack<6&&cityRecordsOwned[saved.cityMusicTrack]?saved.cityMusicTrack:0;cityErrands=[0,1].map(i=>Array.isArray(saved.cityErrands)&&[0,1,2].includes(saved.cityErrands[i])?saved.cityErrands[i]:0);cityWeatherSeen=[0,1,2].map(i=>Array.isArray(saved.cityWeatherSeen)&&saved.cityWeatherSeen[i]===true);cityArcadeLevel=[0,1,2].includes(saved.cityArcadeLevel)?saved.cityArcadeLevel:0;cityArcadeRewards=[0,1,2].map(i=>Array.isArray(saved.cityArcadeRewards)?saved.cityArcadeRewards[i]===true:i===0&&cityLoot[31]);cityRhythmBest=[0,1,2].map(i=>Array.isArray(saved.cityRhythmBest)&&Number.isInteger(saved.cityRhythmBest[i])?Math.max(0,Math.min(4,saved.cityRhythmBest[i])):0);cityPracticeMode=saved.cityPracticeMode===1?1:0;cityPracticeRewards=[0,1].map(i=>Array.isArray(saved.cityPracticeRewards)&&saved.cityPracticeRewards[i]===true);cityReplySent=saved.cityReplySent===true;
    bridgeCollapsed=saved.bridgeCollapsed===true;region8Pending=bridgeCollapsed&&saved.region8Pending===true;bridgeFallTicks=region8Pending?0:-1;underworldEntered=bridgeCollapsed&&saved.underworldEntered===true;underworldCompleted=underworldEntered&&saved.underworldCompleted===true;colleagueDoubleJump=underworldCompleted||saved.colleagueDoubleJump===true;underworldPower=underworldCompleted||saved.underworldPower===true;underworldGuardDefeated=underworldCompleted||saved.underworldGuardDefeated===true;activeCharacter=underworldEntered?underworldCompleted&&saved.activeCharacter==='robot'?'robot':'colleague':'robot';
    if(bridgeCollapsed&&!underworldEntered){region8Pending=true;bridgeFallTicks=0;}
    colleagueResolve=Number.isInteger(saved.colleagueResolve)?Math.max(0,Math.min(6,saved.colleagueResolve)):0;colleagueHealCooldown=Number.isInteger(saved.colleagueHealCooldown)?Math.max(0,Math.min(COLLEAGUE_HEAL_COOLDOWN,saved.colleagueHealCooldown)):0;colleagueArtCooldown=Number.isInteger(saved.colleagueArtCooldown)?Math.max(0,Math.min(90,saved.colleagueArtCooldown)):0;
    underworldCheckpoints.forEach((c,i)=>c.station.activated=underworldEntered&&(i===0||Array.isArray(saved.underworldStations)&&saved.underworldStations[i]===true));
    mechanicalBossDefeated=[0,1].map(i=>Array.isArray(saved.mechanicalBossDefeated)&&saved.mechanicalBossDefeated[i]===true);
    deepBossDefeated=[0,1].map(i=>underworldEntered&&Array.isArray(saved.deepBossDefeated)&&saved.deepBossDefeated[i]===true);resonanceKeyOwned=mechanicalBossDefeated.every(Boolean);resonanceEntered=underworldCompleted&&saved.resonanceEntered===true;resonanceTuningFork=resonanceEntered&&saved.resonanceTuningFork===true;resonancePuzzles=[0,1,2].map(i=>resonanceEntered&&Array.isArray(saved.resonancePuzzles)&&saved.resonancePuzzles[i]===true);resonancePages=[0,1].map(i=>resonanceEntered&&Array.isArray(saved.resonancePages)&&saved.resonancePages[i]===true);resonanceQuestStates=[0,1,2].map(i=>resonanceEntered&&Array.isArray(saved.resonanceQuestStates)&&[0,1,2].includes(saved.resonanceQuestStates[i])?saved.resonanceQuestStates[i]:0);resonanceBossDefeated=resonanceEntered&&saved.resonanceBossDefeated===true;resonanceFinalScore=resonanceBossDefeated;resonanceCheckpoint.station.activated=resonanceEntered;
    weaponLevel=Number.isInteger(saved.weaponLevel)?Math.max(0,Math.min(weaponUpgradeCosts.length,saved.weaponLevel)):0;mechanicalHunts=Number.isInteger(saved.mechanicalHunts)?Math.max(0,Math.min(6,saved.mechanicalHunts)):0;mechanicalQuestClaimed=[0,1,2,3].map(i=>Array.isArray(saved.mechanicalQuestClaimed)&&saved.mechanicalQuestClaimed[i]===true);mechanicalBossDefeated=[0,1].map(i=>Array.isArray(saved.mechanicalBossDefeated)&&saved.mechanicalBossDefeated[i]===true);
    mechanicalEntered=underworldCompleted&&saved.mechanicalEntered===true;mechanicalRelays=[0,1].map(i=>mechanicalEntered&&Array.isArray(saved.mechanicalRelays)&&saved.mechanicalRelays[i]===true);mechanicalArchiveRead=mechanicalEntered&&saved.mechanicalArchiveRead===true;mechanicalSurveyed=mechanicalEntered&&saved.mechanicalSurveyed===true;mechanicalCheckpoints.forEach((c,i)=>c.station.activated=mechanicalEntered&&(i===0||Array.isArray(saved.mechanicalStations)&&saved.mechanicalStations[i]===true));
    towerCheckpoints.forEach((c,i)=>c.station.activated=c.room===94?region7Entered:iceTowerEntered&&iceTowerReached>=c.room-84&&Array.isArray(saved.iceTowerStations)&&saved.iceTowerStations[i]===true);
    aerialCheckpoints.forEach((c,i)=>c.station.activated=aerialEntered&&(i===0||(Array.isArray(saved.aerialStations)&&saved.aerialStations[i]===true)));
    dockEntered=saved.dockEntered===true;dockFallPending=duelistDefeated&&!dockEntered;dockFallTick=-1;
    dockArrivalStage=Number.isInteger(saved.dockArrivalStage)?Math.max(0,Math.min(4,saved.dockArrivalStage)):0;
    dockShortcut=dockEntered&&saved.dockShortcut===true;dockCheckpoint.activated=dockEntered;
    loadPrison(saved);loadBranches(saved);
    activeCheckpoint = prison.escaped&&saved.activeCheckpoint==='frontierGate'?'frontierGate':prison.entered&&saved.activeCheckpoint==='prisonBunk'?'prisonBunk':region7Entered&&legacyCityCheckpointIds.includes(saved.activeCheckpoint)?'region7Gate':travelDestinations.some(c=>c.id===saved.activeCheckpoint) ? saved.activeCheckpoint : (iceTowerEntered&&['towerMid','towerCloud'].includes(saved.activeCheckpoint)?'towerBase':null);
    coreCollected = saved.core === true;
    reactorPowered = saved.reactor === true;
    bossDefeated = saved.bossDefeated === true;
    forestBossKey = saved.forestBossKey === true; forestBossDefeated = saved.forestBossDefeated === true;
    importantGear1 = saved.importantGear1 === true || (saved.importantGear1 === undefined && forestBossDefeated);
    forestSeedPlanted = saved.forestSeedPlanted === true;
    farewellStage = Number.isInteger(saved.farewellStage) ? Math.max(0, Math.min(farewellLines.length + 1, saved.farewellStage)) : (forestSeedPlanted ? 1 : 0);
    if (!forestSeedPlanted) farewellStage = 0;
    reunionStage = Number.isInteger(saved.reunionStage) ? Math.max(0, Math.min(reunionLines.length + 1, saved.reunionStage)) : 0;
    forestSeedOwned = !forestSeedPlanted && (saved.forestSeedOwned === true || (saved.forestSeedOwned === undefined && forestBossDefeated));
    courseBestTicks = Number.isSafeInteger(saved.courseBestTicks) && saved.courseBestTicks > 0 ? saved.courseBestTicks : null;
    courseRewardClaimed = saved.courseRewardClaimed === true;
    money = Number.isSafeInteger(saved.money) ? Math.max(0, Math.min(999999, saved.money)) : 0;
    if (saved.purchases && typeof saved.purchases === 'object') { for (const id of ['piercer', 'fortress', 'magnet','chaincoil','heatplate','salvagelens']) purchases[id] = saved.purchases[id] === true; }
    doubleJumpUnlocked = saved.doubleJump === true;
    if (Array.isArray(saved.gears)) memoryGears.forEach((gear, i) => { gear.collected = saved.gears[i] === true; });
    antiqueFound=antiques.map((a,i)=>Array.isArray(saved.antiqueFound)&&saved.antiqueFound[i]===true);antiqueSold=antiques.map((a,i)=>antiqueFound[i]&&Array.isArray(saved.antiqueSold)&&saved.antiqueSold[i]===true);
    if (Array.isArray(saved.logs)) allLogs.forEach((log, i) => { log.read = saved.logs[i] === true; });
    if (bossDefeated) bossLog.read = true;
    if (saved.loadout && typeof saved.loadout === 'object') {
      for (const slot of ['red', 'blue', 'yellow']) {
        const selected = equipmentOptions[slot].find(item => item.id === saved.loadout[slot] && item.unlocked());
        if (selected) equipment[slot] = selected.id;
      }
    }
    if (Number.isInteger(saved.toolAmmo)) toolAmmo = Math.max(0, Math.min(4, saved.toolAmmo));
    if (Array.isArray(saved.visitedRooms)) visitedRooms = visitedRooms.map((_, i) => i === 0 || saved.visitedRooms[i] === true);
    else {
      // Older saves did not record visits; restore only places their progress proves were reached.
      visitedRooms = [true, reactorPowered || doubleJumpUnlocked || memoryGears.some(g => g.room === 1 && g.collected) || allLogs[1].read,
        reactorPowered || elevatorCheckpoint.activated || bossDefeated, bossDefeated || allLogs[5].read,
        greenhouseCheckpoint.activated || memoryGears[7].collected || allLogs[6].read || courseRewardClaimed, courseRewardClaimed || courseBestTicks !== null, false, false, false, false, false, false];
    }
    while (visitedRooms.length < roomPlatforms.length) visitedRooms.push(false);
    if (postFall) { doubleJumpUnlocked = false; if(smithQuestStage<3)resetEquipment(); if(!attackToolsRepaired)toolAmmo = 0; }
    health=playerMaxHealth();
    const savedSpawn = checkpointSpawn();
    visitedRooms[savedSpawn.room] = true;
    room = savedSpawn.room; player.x = savedSpawn.point.x; player.y = savedSpawn.point.y;
    if (farewellActive()) townChildX = Math.max(60, player.x - 55);
    if (room === 10 && visitedRooms[28] && farewellStage > farewellLines.length && reunionStage === 0) { reunionStage = 1; saveProgress(); }
    if (reunionActive()) townChildX = Math.min(870, player.x + 55);
    if (room === 2) resetDrone();
    resetWildRoom();
  } catch (error) { storageAvailable = false; }
}
function resetGame() {
  if(bossRush)cancelBossRush();
  endBossRematch();
  resetIronSpear();
  wallJumpLock = 0;
  const returningFromDeath = gameOver;heroAnimation.clock=heroAnimation.step=heroAnimation.hurt=heroAnimation.idle=heroAnimation.land=heroAnimation.tool=0;heroAnimation.grounded=false;
  if (won) { postFall = false; childConversation = 0; familyStage = 0; townGuideMask = 0; townCloak = false; townPrizeCount = 0; townCloakStyle = 0; townCloakOwned = Array(9).fill(false);resetWardrobe(); townPrizes = Array(8).fill(0); storyIntroTimer = 480; visitedRooms = Array.from({length: roomPlatforms.length}, (_, i) => i === 0); checkpoint.activated = false; elevatorCheckpoint.activated = false; greenhouseCheckpoint.activated = false; townCheckpoint.activated = false; forestCheckpoint.activated = false; wildCheckpoint.activated=false; wildGauntletCleared=false; wildPogoRewardClaimed=false; altar1Claimed=false;duelistDefeated=false;dockEntered=false;dockFallPending=false;dockFallTick=-1;dockArrivalStage=0;dockShortcut=false;dockCheckpoint.activated=false;smithQuestStage=0;dockSideLoot=[false,false];resetCitadelProgress(); activeCheckpoint = null; coreCollected = false; reactorPowered = false; bossDefeated = false; forestBossKey = false; forestBossDefeated = false; forestSeedOwned = false; forestSeedPlanted = false; importantGear1 = false; farewellStage = 0; reunionStage = 0; doubleJumpUnlocked = false; courseBestTicks = null; courseRewardClaimed = false; money = 0; Object.assign(purchases, {piercer: false, fortress: false, magnet: false,chaincoil:false,heatplate:false,salvagelens:false}); memoryGears.forEach(gear => { gear.collected = false; }); allLogs.forEach(log => { log.read = false; });resetAntiques(); resetEquipment(); saveProgress(); }
  courseRunning = false; courseFinished = false; courseTicks = 0;
  coins.length = 0; sparks.length = 0; endingTime = 0; shakeTimer = 0; roomTitleTimer = 180; controlSwitch.active = false;
  const savedSpawn = checkpointSpawn();
  townMenu = null;
  room = savedSpawn.room; interactQueued = false; logMessage = ''; logTimer = 0; mapOpen = false; journalOpen = false; helpOpen = false; equipmentOpen = false; shopOpen = false; travelOpen = false; paused = false; pauseButton.textContent = '暫停';
  const spawn = savedSpawn.point;
  Object.assign(player, {x: spawn.x, y: spawn.y, vx: 0, vy: 0, grounded: false, facing: 1});
  Object.assign(enemy, {x: 500, direction: 1, health: 3, flash: 0, stun: 0, state: 'patrol', timer: 0, cooldown: 0});
  resetDrone(); resetMovingPlatform(); resetBoss(); resetBranchEnemy(); resetWildRoom(); flowerShot.active = false; flowerCooldown = 120; flowerWarning = 0;
  repair.available = false; vent.cycle = 0; sideVent.cycle = 0; spring.flash = 0; supply.available = true; resetCrates();
  healTimer = 0; healGlowTimer = 0; deathTimer = 0; respawnTimer = returningFromDeath ? RESPAWN_DURATION : 0;
  health = playerMaxHealth(); steam = 0; toolAmmo = toolsUsable() ? 4 : 0; toolProjectile.active = false; toolQueued=false; spearQueued=false; saveProgress(); doubleJumpUsed = false; healQueued = false; invulnerability = returningFromDeath ? 60 : 0; gameOver = false; won = false; dashQueued = false; dashTimer = 0; dashCooldown = 0; attackTimer = 0; attackCooldown = 0; attackQueued = false; jumpQueued = false; jumpBuffer = 0; coyoteTime = 0; variableJump = false; keys.clear();
}
function beginAfterFall() {
  postFall = true; attackToolsRepaired=false; importantGear1 = false; activeCheckpoint = null; childConversation = 0; won = false; doubleJumpUnlocked = false; resetEquipment(); toolAmmo = 0;
  health = playerMaxHealth(); steam = 0; invulnerability = 0; keys.clear();
  jumpQueued = false; jumpBuffer = 0; dashQueued = false; dashTimer = 0; attackQueued = false; toolQueued=false; spearQueued=false; healQueued = false; interactQueued = false;
  changeRoom(9);
  Object.assign(player, {x: 425, y: 443, vx: 0, vy: 0, grounded: true, facing: 1});
  logMessage = '墜落損壞了大部分能力；靠近小孩按 E 交談。'; logTimer = 240;
  saveProgress();
}
function changeRoom(nextRoom,rememberVisit=true) {
  backgroundMusic.stop();heroAnimation.tool=0;
  if(bossRush&&bossRush.phase==='break'&&nextRoom!==80)cancelBossRush();
  if(bossRematchRoom!==null)endBossRematch();
  resetIronSpear();
  wallJumpLock = 0;
  playSound(220, 0.18, 'triangle', 440);
  const previousRoom = room;
  healTimer = 0; healGlowTimer = 0;
  if(nextRoom>=94&&nextRoom<=141&&!mainCityRooms[nextRoom-94])nextRoom=94+Math.floor((nextRoom-94)/6)*6;
  colleagueArtQueued=colleagueArtActive=false;colleagueArtTimer=0;
  taskOpen=upgradeOpen=false;
  room = nextRoom;
  if(rememberVisit&&room===40&&smithQuestStage===1){smithQuestStage=2;saveProgress();}
  townMenu = null;
  if (rememberVisit&&!visitedRooms[room]) { visitedRooms[room] = true; saveProgress(); }
  courseRunning = room === 5; courseFinished = false; courseTicks = 0; roomTitleTimer = 180; shakeTimer = 0; logMessage = ''; logTimer = 0; coins.length = 0; sparks.length = 0; controlSwitch.active = false;
  if(room===40||room===182||isCitadelArena()||isCitadelGauntlet())roomTitleTimer=0;
  if (previousRoom === 10 && nextRoom === 12) {
    townChildX = 125; logMessage = '小孩：「那邊就是水果森林！我陪你一起去。」'; logTimer = 220;
  }
  if (nextRoom === 11 && previousRoom === 10) {
    if (familyStage === 0) familyStage = 1;
    logMessage = '小孩：「爸爸、媽媽！我帶朋友回來了！」'; logTimer = 240; saveProgress();
  }
  if (nextRoom === 10 && previousRoom === 9) {
    townChildX = 130;
    logMessage = '小孩：「歡迎來到鐘樓鎮！跟我一起看看吧。」'; logTimer = 200;
  }
  const enteringFromLeft = nextRoom > previousRoom;
  const branchTransition = (previousRoom === 0 && nextRoom === 6) || (previousRoom >= 6 && previousRoom <= 8 && nextRoom >= 6 && nextRoom <= 8) || (previousRoom === 6 && nextRoom === 0);
  const returningToShaft = previousRoom === 3 && nextRoom === 2;
  Object.assign(player, {x: returningToShaft ? 805 : enteringFromLeft ? 70 : 820, y: returningToShaft ? 143 : 443, vx: 0, vy: 0, grounded: true, facing: enteringFromLeft ? 1 : -1});
  if(previousRoom===41&&nextRoom===37)Object.assign(player,{x:270,y:353,facing:1});
  if(previousRoom===42&&nextRoom===38)Object.assign(player,{x:440,y:288,facing:1});
  if((previousRoom===41&&nextRoom===38)||(previousRoom===42&&nextRoom===39))Object.assign(player,{x:170,y:443,facing:1});
  if((previousRoom===38&&nextRoom===41)||(previousRoom===39&&nextRoom===42))Object.assign(player,{x:820,y:443,facing:-1});
  if(previousRoom===40&&nextRoom===39)Object.assign(player,{x:assistantGate.x+5,y:293,facing:1});
  if (previousRoom===34 && nextRoom===31) Object.assign(player,{x:wildPogoGate.x+5,y:298,facing:-1});
  if (previousRoom === 28 && nextRoom === 12) Object.assign(player, {x: seedGate.x + 8, y: 298, facing: -1});
  if (previousRoom === 12 && nextRoom === 10) Object.assign(player, {x: forestGate.x + 8, y: 353, facing: -1});
  if (nextRoom === 10 && visitedRooms[28] && farewellStage > farewellLines.length && reunionStage === 0) {
    reunionStage = 1; townChildX = Math.min(870, player.x + 55); player.vx = 0; keys.clear(); saveProgress();
  }
  if (branchTransition) {
    if (nextRoom === 0) Object.assign(player, {x: branchDoor.x + 10, y: 153, facing: 1});
    else Object.assign(player, {x: nextRoom > previousRoom || previousRoom === 0 ? 820 : 70, y: 443, facing: nextRoom > previousRoom || previousRoom === 0 ? -1 : 1});
  }
  Object.assign(enemy, {x: 500, direction: 1, health: 3, flash: 0, stun: 0, state: 'patrol', timer: 0, cooldown: 0});
  resetDrone(); resetMovingPlatform(); resetBoss(); resetBranchEnemy(); resetWildRoom(); flowerShot.active = false; flowerCooldown = 120; flowerWarning = 0;
  repair.available = false; vent.cycle = 0; sideVent.cycle = 0; spring.flash = 0; supply.available = true; resetRoomCrate(); toolProjectile.active = false; toolQueued=false; spearQueued=false; dashTimer = 0; jumpBuffer = 0; coyoteTime = 0; variableJump = false; doubleJumpUsed = false; attackTimer = 0;
}
function startCourse(message) {
  wallJumpLock = 0;
  if (room !== 5) return;
  courseRunning = true; courseFinished = false; courseTicks = 0; courseVent.cycle = 0;
  const moving = roomPlatforms[5].find(item => item.courseMoving); moving.x = 510; moving.direction = 1;
  Object.assign(player, {x: 70, y: 443, vx: 0, vy: 0, grounded: true, facing: 1});
  keys.clear(); jumpQueued = false; jumpBuffer = 0; coyoteTime = 0; dashQueued = false; dashTimer = 0;
  attackQueued = false; toolQueued=false; spearQueued=false; healQueued = false; healTimer = 0; toolProjectile.active = false;
  logMessage = message; logTimer = 120;
}
function travelTo(index) {
  if(prisonLockdown()){prisonNotice('監獄封鎖尚未解除，不能傳送離開。');travelOpen=false;return;}
  const destination = travelDestinations[index];
  if (!destination) return;
  if(underworldEntered&&!underworldCompleted&&(destination.room<142||destination.room>149)){travelNotice='主角還在深井休養；修好歸途升降台後才能離開。';return;}
  if (!destination.station.activated) { travelNotice = '尚未啟動這個休息站。'; return; }
  if (destination.room === room) { travelNotice = '你已經在這個休息站。'; return; }
  travelOpen = false;
  changeRoom(destination.room);
  Object.assign(player, {x: destination.station.x, y: destination.station.y, vx: 0, vy: 0, grounded: false, facing: 1});
  if (reunionActive()) townChildX = Math.min(870, player.x + 55);
  activeCheckpoint = destination.id; respawnTimer = RESPAWN_DURATION; invulnerability = 60;
  saveProgress(); logMessage = '抵達' + destination.name + '休息站；可按 E 休息。'; logTimer = 180;
  playSound(300, .3, 'sine', 650);
}
function sendControl(code, kind) {
  window.dispatchEvent(new KeyboardEvent(kind, {code, bubbles: true, cancelable: true}));
}
pauseButton.addEventListener('click', () => sendControl('Escape', 'keydown'));
document.querySelector('#operations-button').addEventListener('click',()=>sendControl('KeyH','keydown'));
for(const button of document.querySelectorAll('[data-menu-code]'))button.addEventListener('click',()=>sendControl(button.dataset.menuCode,'keydown'));
equipmentButton.addEventListener('click', () => sendControl('KeyI', 'keydown'));
fullscreenButton.addEventListener('click', () => {
  const request = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  if (request && typeof request.catch === 'function') request.catch(() => {});
});
for (const button of document.querySelectorAll('.touch-controls button')) {
  button.addEventListener('pointerdown', event => {
    event.preventDefault(); button.setPointerCapture(event.pointerId);
    if (button.dataset.key) sendControl(button.dataset.key, 'keydown');
    else if (button.dataset.action === 'attack') canvas.dispatchEvent(new MouseEvent('mousedown', {button: 0}));
  });
  const release = event => {
    event.preventDefault();
    if (button.dataset.key) sendControl(button.dataset.key, 'keyup');
  };
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
}
restartButton.addEventListener('click', () => {
  if (!window.confirm('確定重新開始嗎？已儲存的休息站、能力、齒輪幣、購買與紀錄進度都會清除。')) return;
  endBossRematch();
  storyIntroTimer = 480;
  postFall = false; childConversation = 0; familyStage = 0; townGuideMask = 0; townCloak = false; townPrizeCount = 0; townCloakStyle = 0; townCloakOwned = Array(9).fill(false);resetWardrobe(); townPrizes = Array(8).fill(0); townMenu = null;
  visitedRooms = Array.from({length: roomPlatforms.length}, (_, i) => i === 0);
  checkpoint.activated = false; elevatorCheckpoint.activated = false; greenhouseCheckpoint.activated = false; townCheckpoint.activated = false; forestCheckpoint.activated = false; wildCheckpoint.activated=false; wildGauntletCleared=false; wildPogoRewardClaimed=false; altar1Claimed=false;duelistDefeated=false;dockEntered=false;dockFallPending=false;dockFallTick=-1;dockArrivalStage=0;dockShortcut=false;dockCheckpoint.activated=false;smithQuestStage=0;dockSideLoot=[false,false];resetCitadelProgress(); activeCheckpoint = null; coreCollected = false; reactorPowered = false; bossDefeated = false; forestBossKey = false; forestBossDefeated = false; forestSeedOwned = false; forestSeedPlanted = false; importantGear1 = false; farewellStage = 0; reunionStage = 0; doubleJumpUnlocked = false; courseBestTicks = null; courseRewardClaimed = false; money = 0; Object.assign(purchases, {piercer: false, fortress: false, magnet: false,chaincoil:false,heatplate:false,salvagelens:false});
  memoryGears.forEach(gear => { gear.collected = false; }); allLogs.forEach(log => { log.read = false; });resetAntiques(); resetEquipment();
  won = false; resetGame(); saveProgress();
});
function overlaps(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
// The right-hand branch doors are reachable from the adjacent raised platform,
// even before the player has dropped to the bottom of the doorway.
function nearBranchReturnDoor() {
  return overlaps(player, {x: door.x - 40, y: door.y - 55, w: door.w + 40, h: door.h + 55});
}
function addSparks(x, y, color) {
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    sparks.push({x, y, vx: Math.cos(angle) * 2.5, vy: Math.sin(angle) * 2.5 - 1, life: 16, color});
  }
}
function damageEnemy(grantsSteam) {
  enemy.health=Math.max(0,enemy.health-currentMeleeDamage); if(grantsSteam)rewardMeleeHit();
  enemy.flash = 10; enemy.stun = 12; shakeTimer = 5;
  enemy.x = Math.max(60, Math.min(866, enemy.x + (player.x < enemy.x ? 12 : -12)));
  if (room === 1) { enemy.state = 'patrol'; enemy.cooldown = 60; }
  addSparks(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#f4c575'); playSound(110, .12, 'square', 65);
  if (enemy.health <= 0) {
    if (room === 4) { flowerShot.active = false; flowerWarning = 0; }
    repair.x = enemy.x + (enemy.w - repair.w) / 2; repair.available = true; dropEnemyCoins(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, 5);
    addSparks(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#f6a957'); playSound(180, .22, 'sawtooth', 55);
  }
}
function damageBranchEnemy(grantsSteam, branchEnemy) {
  if (branchEnemy.health <= 0) return;
  branchEnemy.health=Math.max(0,branchEnemy.health-currentMeleeDamage); branchEnemy.flash = 10; branchEnemy.stun = 12;
  branchEnemy.state = 'idle'; branchEnemy.cooldown = 75; branchEnemy.timer = 0;
  if(grantsSteam)rewardMeleeHit();
  shakeTimer = 5; addSparks(branchEnemy.x + branchEnemy.w / 2, branchEnemy.y + branchEnemy.h / 2, '#f4c575');
  playSound(150, .12, 'square', 80);
  if (branchEnemy.health === 0) {
    dropEnemyCoins(branchEnemy.x + branchEnemy.w / 2, branchEnemy.y + branchEnemy.h / 2, room === 8 ? 4 : 5);
    addSparks(branchEnemy.x + branchEnemy.w / 2, branchEnemy.y + branchEnemy.h / 2, '#f6a957');
    playSound(180, .22, 'sawtooth', 55);
  }
}
function damageWildEnemy(foe, grantsSteam) {
  if (foe.health<=0) return;
  if(isCitadelRoom()&&foe.type===0&&foe.state==='guard'&&grantsSteam&&((player.x>foe.x)===(foe.direction>0))){foe.flash=6;playSound(780,.06,'triangle',440);return;}
  foe.health=Math.max(0,foe.health-currentMeleeDamage); foe.flash=10; foe.stun=12; foe.state='recover'; foe.timer=65;
  if(grantsSteam)rewardMeleeHit();
  addSparks(foe.x+17,foe.y+18,'#b8ef83'); shakeTimer=4; playSound(160,.1,'square',95);
  if (foe.health===0) {if(isMechanicalRoom()){mechanicalHunts=Math.min(6,mechanicalHunts+1);saveProgress();} markAerialHunt(foe);foe.shot.active=false; dropEnemyCoins(foe.x+17,foe.y+18,5); }
}
function updateDockEnemy(foe){
  if(foe.flash>0)foe.flash--;
  if(foe.cooldown>0)foe.cooldown--;
  if(foe.stun>0)foe.stun--;
  else if(foe.state==='recover'){
    if(--foe.timer<=0){foe.state='patrol';foe.cooldown=115;}
  }else if(foe.state==='warning'){
    if(foe.type===2)foe.x+=Math.max(-2.6,Math.min(2.6,foe.targetX-17-foe.x));
    if(--foe.timer<=0){
      if(foe.type===0)Object.assign(foe.shot,{active:true,kind:'shock',x:foe.x+17,y:469,w:42,h:16,vx:foe.direction*4.3,vy:0,life:55});
      else if(foe.type===1){const dx=foe.targetX-foe.x-17;Object.assign(foe.shot,{active:true,kind:'slag',x:foe.x+9,y:foe.y+5,w:18,h:18,vx:dx/52,vy:-7.8,life:110});}
      else Object.assign(foe.shot,{active:true,kind:'beam',x:foe.x+5,y:foe.y+34,w:24,h:Math.max(16,485-foe.y-34),vx:0,vy:0,life:28});
      foe.state='recover';foe.timer=foe.type===0?85:130;playSound(foe.type===2?640:110,.2,'sawtooth',foe.type===2?220:60);
    }
  }else{
    foe.phase+=.04;
    if(foe.type===0){foe.x+=foe.direction*.45;if(foe.x<=foe.minX||foe.x>=foe.maxX)foe.direction*=-1;}
    if(foe.type===2){foe.x=foe.homeX+Math.sin(foe.phase*.7)*65;foe.y=foe.homeY+Math.sin(foe.phase)*18;}
    const dx=player.x+15-foe.x-17,dy=player.y-foe.y;
    if(foe.cooldown===0&&!foe.shot.active&&Math.abs(dx)<(foe.type===0?185:340)&&(foe.type===2||Math.abs(dy)<85)){
      foe.state='warning';foe.timer=foe.type===0?48:foe.type===1?65:70;foe.direction=dx<0?-1:1;foe.targetX=player.x+15;foe.targetY=485;
    }
  }
  if(overlaps(player,foe))hurtPlayer(foe.x+17);
  const shot=foe.shot;if(!shot.active)return;
  shot.life--;
  if(shot.kind==='slag'){
    shot.x+=shot.vx;shot.y+=shot.vy;shot.vy+=.32;
    if(shot.y+shot.h>=485){Object.assign(shot,{kind:'burn',x:shot.x-29,y:463,w:76,h:22,vx:0,vy:0,life:42});}
  }else if(shot.kind==='shock')shot.x+=shot.vx;
  if(overlaps(player,shot))hurtPlayer(shot.x+shot.w/2);
  if(shot.life<=0||shot.x<-80||shot.x>1040)shot.active=false;
}
function fireCitadelShot(foe,spread=0){
  const dx=foe.targetX-foe.x-17,dy=foe.targetY-foe.y-20,angle=Math.atan2(dy,dx)+spread,speed=foe.type===2?3.5:4.5;
  citadelShots.push({x:foe.x+10,y:foe.y+14,w:14,h:14,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:140,active:true,owner:foe,kind:foe.type===2?'chime':'tick'});
}
function updateCitadelEnemy(foe){
  if(foe.flash>0)foe.flash--;if(foe.cooldown>0)foe.cooldown--;
  if(foe.stun>0)foe.stun--;
  else if(foe.state==='recover'){
    if(foe.type===2){foe.x+=(foe.homeX-foe.x)*.05;foe.y+=(foe.homeY-foe.y)*.05;}
    if(--foe.timer<=0){foe.state='patrol';foe.cooldown=110;}
  }else if(foe.state==='guard'){
    if(--foe.timer<=0){const floor=roomPlatforms[room].find(p=>p.y===485&&foe.x>=p.x&&foe.x+foe.w<=p.x+p.w);foe.chargeMin=floor.x+8;foe.chargeMax=floor.x+floor.w-foe.w-8;foe.state='lunge';foe.timer=30;}
  }else if(foe.state==='lunge'){
    foe.x+=foe.direction*5.2;
    if(--foe.timer<=0||foe.x<=foe.chargeMin||foe.x>=foe.chargeMax){foe.x=Math.max(foe.chargeMin,Math.min(foe.chargeMax,foe.x));foe.minX=Math.max(foe.chargeMin,foe.x-70);foe.maxX=Math.min(foe.chargeMax,foe.x+70);foe.direction=foe.x<=foe.chargeMin?1:foe.x>=foe.chargeMax?-1:foe.direction;foe.state='recover';foe.timer=90;}
  }else if(foe.state==='warning'){
    if(--foe.timer<=0){
      if(foe.type===1){foe.state='burst';foe.timer=25;}
      else if(foe.type===3){citadelShots.push({x:foe.x+10,y:foe.y+12,w:18,h:18,vx:foe.direction*5,vy:-2.5,age:0,life:100,active:true,owner:foe,kind:'axe'});foe.state='recover';foe.timer=125;}
      else if(foe.type===4){for(const side of [-1,1]){const x=foe.x+side*55,overhead=roomPlatforms[room].filter(p=>p.y<foe.y&&x+23>p.x&&x<p.x+p.w),y=Math.min(foe.y-105,...overhead.map(p=>p.y-35)),angle=Math.atan2(foe.targetY-y,foe.targetX-x);citadelShots.push({x,y,w:23,h:14,vx:Math.cos(angle)*3.5,vy:Math.sin(angle)*3.5,life:145,active:true,owner:foe,kind:'corvid'});}foe.state='recover';foe.timer=140;}
      else if(foe.type===5){citadelShots.push({x:foe.direction>0?foe.x+34:foe.x-135,y:foe.y-5,w:135,h:45,vx:0,vy:0,life:38,active:true,parryable:false,owner:foe,kind:'jet'});foe.state='recover';foe.timer=135;playSound(150,.3,'sawtooth',90);}
      else if(foe.type===6){for(const side of [-1,1])citadelShots.push({x:foe.x+10,y:foe.y+5,w:18,h:8,vx:foe.direction*4,vy:side*.5,age:0,life:65,active:true,owner:foe,kind:'returnFeather'});foe.state='recover';foe.timer=130;}
      else{for(const angle of [-.3,0,.3])fireCitadelShot(foe,angle);foe.state='recover';foe.timer=125;playSound(330,.16,'triangle',220);}
    }
  }else if(foe.state==='burst'){
    if(foe.timer===25||foe.timer===13||foe.timer===1){fireCitadelShot(foe);playSound(600,.05,'triangle',420);}
    if(--foe.timer<=0){foe.state='recover';foe.timer=100;}
  }else{
    foe.phase+=.04;
    if(foe.type===2){foe.x=foe.homeX+Math.sin(foe.phase)*55;foe.y=foe.homeY+Math.cos(foe.phase*.8)*18;}
    else if(foe.type===0){foe.x+=foe.direction*.55;if(foe.x<=foe.minX||foe.x>=foe.maxX){foe.x=Math.max(foe.minX,Math.min(foe.maxX,foe.x));foe.direction=foe.x<=foe.minX?1:-1;}}
    const dx=player.x+15-foe.x-17,dy=player.y+21-foe.y-20;
    if(foe.cooldown===0&&Math.abs(dx)<(foe.type===0?190:foe.type===5?165:340)&&Math.abs(dy)<(foe.type===2?250:110)){
      foe.direction=dx<0?-1:1;foe.targetX=player.x+15;foe.targetY=player.y+21;foe.state=foe.type===0?'guard':'warning';foe.timer=foe.type===0?48:foe.type===1?55:65;
    }
  }
  if(overlaps(player,foe))hurtPlayer(foe.x+17);
}
function updateWildRoom() {
  if(room===40){updateAssistant();return;}
  if(room===35){updateDuelist();return;}
  wildTicks++;
  if(isCitadelGauntlet())advanceCitadelGauntlet();
  if(room===79)advanceAerialGauntlet();
  wildPogoTargets.forEach(target=>{if(target.flash>0)target.flash--;});
  if (room===33 && !wildGauntletCleared) {
    if (gauntletWait>0) {
      gauntletWait--;
      if (gauntletWait===0) {
        spawnWildEnemies(gauntletWaves[gauntletWave-1]);
        logMessage='輻射獵群來襲：第 '+gauntletWave+' 波！'; logTimer=90;
      }
    } else if (wildEnemies.every(foe=>foe.health<=0)) {
      if (gauntletWave<3) { gauntletWave++; gauntletWait=90; wildEnemies.forEach(foe=>foe.shot.active=false); }
      else { wildGauntletCleared=true; money=Math.min(999999,money+25);saveProgress();logMessage='三波車輪戰完成！獲得 25 枚齒輪幣。';logTimer=240;playSound(400,.3,'triangle',800); }
    }
  }
  for (const foe of wildEnemies) {
    if (foe.health<=0) continue;
    if(isAerialRoom()){updateAerialEnemy(foe);continue;}
    if(isCitadelEnemyRoom()){updateCitadelEnemy(foe);continue;}
    if(isDockRoom()){updateDockEnemy(foe);continue;}
    if (foe.flash>0) foe.flash--;
    if (foe.stun>0) foe.stun--;
    else {
      if (foe.cooldown>0) foe.cooldown--;
      if (foe.state==='recover') {
        if (foe.type===2) { foe.x+=(foe.homeX-foe.x)*.06;foe.y+=(foe.homeY-foe.y)*.06; }
        if (--foe.timer<=0) {foe.state='patrol';foe.cooldown=100;}
      } else if (foe.state==='warning') {
        if (--foe.timer<=0) {
          if (foe.type===1) {
            const dx=foe.targetX-(foe.x+17),dy=foe.targetY-(foe.y+20),distance=Math.max(1,Math.hypot(dx,dy));
            Object.assign(foe.shot,{x:foe.x+9,y:foe.y+17,vx:dx/distance*4.2,vy:dy/distance*4.2,active:true,life:120});
            foe.state='recover';foe.timer=100;playSound(470,.08,'triangle',220);
          } else if (foe.type===2) {
            foe.diveVX=(foe.targetX-(foe.x+17))/36;foe.diveVY=(foe.targetY-(foe.y+20))/36;
            foe.state='dive';foe.timer=36;
          } else {foe.state='lunge';foe.timer=24;}
        }
      } else if (foe.state==='lunge') {
        foe.x+=foe.direction*4.5;
        if (--foe.timer<=0 || foe.x<foe.minX || foe.x>foe.maxX) {foe.x=Math.max(foe.minX,Math.min(foe.maxX,foe.x));foe.state='recover';foe.timer=85;}
      } else if (foe.state==='dive') {
        foe.x+=foe.diveVX;foe.y+=foe.diveVY;
        if (--foe.timer<=0) {foe.state='recover';foe.timer=90;}
      } else {
        foe.phase+=.045;
        foe.x+=foe.direction*(foe.type===0?.75:foe.type===2?1.1:.25);
        if(foe.x<=foe.minX||foe.x>=foe.maxX) {foe.x=Math.max(foe.minX,Math.min(foe.maxX,foe.x));foe.direction*=-1;}
        if(foe.type===2)foe.y=foe.homeY+Math.sin(foe.phase)*22;
        const dx=player.x+15-(foe.x+17),dy=player.y+21-(foe.y+20);
        if(foe.cooldown===0 && !foe.shot.active && Math.abs(dx)<(foe.type===0?165:290) && Math.abs(dy)<(foe.type===2?230:70)) {
          foe.state='warning';foe.timer=foe.type===0?42:55;foe.direction=dx<0?-1:1;
          foe.targetX=player.x+15;foe.targetY=player.y+21;playSound(260,.12,'triangle',390);
        }
      }
    }
    if(overlaps(player,foe))hurtPlayer(foe.x+17);
    if(foe.shot.active) {
      const shot=foe.shot;shot.x+=shot.vx;shot.y+=shot.vy;shot.life--;
      if(overlaps(player,shot)){shot.active=false;hurtPlayer(shot.x+8);}
      else if(shot.life<=0||shot.x<0||shot.x>960||shot.y<0||shot.y>540)shot.active=false;
    }
  }
  if(room===31 && wildTicks%240>=130 && wildTicks%240<185 && overlaps(player,wildTrap))hurtPlayer(wildTrap.x+30);
}
function spearSteamCost(){return equipment.red==='chaincoil'?3:2;}
function spearDamage(){return equipment.red==='chaincoil'?4:3;}
function updateIronSpear() {
  if(prisonUnarmed()){spearQueued=false;ironSpear.active=false;return;}
  if(spearCooldown>0)spearCooldown--;
  if(spearQueued&&isColleague()){spearQueued=false;return;}
  if(spearQueued) {
    if(!altar1Claimed){logMessage='先啟動祭壇 1，才能學會鐵之矛。';logTimer=120;}
    else if(ironSpear.active||spearCooldown>0){logMessage='長矛正在收回，稍等一下。';logTimer=90;}
    else if(steam<spearSteamCost()){logMessage='鐵之矛需要 '+spearSteamCost()+' 格蒸汽，揮劍命中敵人可補充。';logTimer=150;}
    else {
      steam-=spearSteamCost();spearCooldown=48;
      Object.assign(ironSpear,{active:true,x:player.facing>0?player.x+player.w:player.x-48,y:player.y+16,vx:player.facing*14,damage:spearDamage(),phase:'out',ticks:0});ironSpear.hit.clear();
      playSound(520,.14,'triangle',180);
    }
  }
  spearQueued=false;
  if(!ironSpear.active)return;
  ironSpear.ticks++;
  if(ironSpear.phase==='back'){
    ironSpear.x+=(player.x+player.w/2-ironSpear.x-24)*.32;
    ironSpear.y+=(player.y+18-ironSpear.y)*.32;
    if(ironSpear.ticks>=15||Math.abs(ironSpear.x+24-player.x-15)<12)ironSpear.active=false;
    return;
  }
  ironSpear.x+=ironSpear.vx;
  if(room===2 && !weakWall.broken && overlaps(ironSpear,weakWall)){ironSpear.phase='back';ironSpear.ticks=0;return;}
  const strike=(target,damage)=>{
    if(target.health<=0||ironSpear.hit.has(target)||!overlaps(ironSpear,target))return;
    ironSpear.hit.add(target);for(let i=0;i<ironSpear.damage&&target.health>0;i++)damage();
  };
  if(room<2||room===4)strike(enemy,()=>damageEnemy(false));
  if(room===1||room===2)strike(drone,()=>damageDrone(false));
  if(inBossRoom()&&bossActive)strike(boss,()=>damageBoss(false));
  if(duelistActive())strike(duelist,()=>damageDuelist(false));
  if(citadelArenaVulnerable())strike(citadelArenaBoss,()=>damageCitadelArenaBoss(false));
  if(resonanceBossActive())strike(resonanceBoss,()=>damageResonanceBoss(false));
  if(mechanicalBossActive())strike(mechanicalBoss,()=>damageMechanicalBoss(false));
  if(aerialBossVulnerable())strike(aerialBoss,()=>damageAerialBoss(false));
  if(isAerialBossRoom())parryAerialBossHazards(ironSpear);
  if(isCitadelArena())parryCitadelBossHazards(ironSpear);
  if(assistantVulnerable())strike(assistantBoss,()=>damageAssistant(false));
  if(sharedShotsHere())for(const shot of citadelShots){if(shot.active&&shot.parryable!==false&&overlaps(ironSpear,shot)){shot.active=false;addSparks(shot.x+7,shot.y+7,'#c4dca8');}}
  if(room===40)for(const trap of assistantTraps){if(trap.health>0&&overlaps(ironSpear,trap))breakAssistantTrap(trap);}
  if(combatFoesHere())for(const foe of branchEnemies)strike(foe,()=>damageBranchEnemy(false,foe));
  if(isPrisonArea())for(const guard of prisonGuards)strike(guard,()=>damagePrisonGuard(guard,false));
  if(prisonWardenActive())strike(prisonWarden,()=>damagePrisonWarden(false));
  if(isBranchArea())for(const f of branchFoes)strike(f,()=>damageBranchFoe(f,false));if(branchBossActive())strike(branchBoss,()=>damageBranchBoss(false));
  if(roamingEnemiesHere())for(const foe of wildEnemies)strike(foe,()=>damageWildEnemy(foe,false));
  const crate=crates[room];
  if(crate.health>0&&!ironSpear.hit.has(crate)&&overlaps(ironSpear,crate)){
    ironSpear.hit.add(crate);crate.health=Math.max(0,crate.health-ironSpear.damage);crate.flash=10;
    if(crate.health===0){crate.dropped=true;dropCoins(crate.x+17,crate.y+10,2);}
  }
  if(ironSpear.ticks>=23||ironSpear.x<-60||ironSpear.x>980){ironSpear.phase='back';ironSpear.ticks=0;}
}
function drawIronSpear() {
  if(!ironSpear.active)return;
  const headX=ironSpear.x+24,headY=ironSpear.y+7,handX=player.x+15,handY=player.y+22;
  const distance=Math.hypot(headX-handX,headY-handY),links=Math.max(1,Math.floor(distance/13));
  ctx.strokeStyle='#c6d3d2';ctx.lineWidth=1.5;
  for(let i=0;i<links;i++){const t=(i+.5)/links,x=handX+(headX-handX)*t,y=handY+(headY-handY)*t;ctx.beginPath();ctx.ellipse(x,y,4.5,2.2,Math.atan2(headY-handY,headX-handX),0,Math.PI*2);ctx.stroke();}
  ctx.save();ctx.translate(headX,headY);ctx.scale(ironSpear.vx>0?1:-1,1);
  ctx.fillStyle='#8b9d9b';ctx.fillRect(-24,-3,39,6);ctx.fillStyle='#ecf6e9';ctx.beginPath();ctx.moveTo(12,-7);ctx.lineTo(28,0);ctx.lineTo(12,7);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#c5ecb3';ctx.lineWidth=2;ctx.beginPath();ctx.arc(-10,0,10,-1.3,1.3);ctx.stroke();ctx.restore();
}
function damageDuelist(grantsSteam) {
  if(!duelistActive())return;
  if(duelist.state==='guard' && grantsSteam){
    duelist.state='counterTell';duelist.timer=22;duelist.direction=player.x<duelist.x?-1:1;duelist.combo=0;playSound(660,.12,'triangle',880);return;
  }
  duelist.health=Math.max(0,duelist.health-currentMeleeDamage);duelist.flash=10;shakeTimer=5;if(grantsSteam)rewardMeleeHit();
  if(duelist.state==='guard'){duelist.state='recover';duelist.timer=55;}
  addSparks(duelist.x+18,duelist.y+25,'#ded6bd');playSound(240,.08,'triangle',140);
  if(duelist.health>0 && duelist.health<=duelist.maxHealth/2 && duelist.phase===1){duelist.phase=2;logMessage='輻射裂痕正在擴散，她的劍變得更快了。';logTimer=180;}
  if(duelist.health<=0){
    if(bossRematchRoom===room){endBossRematch('戰鬥回憶完成！女同事的身影消散，劇情進度保留。',true);return;}
    duelist.health=0;duelistDefeated=true;duelist.state='defeated';duelist.y=431;resetIronSpear();money=Math.min(999999,money+35);dockFallPending=!dockEntered;saveProgress();logMessage='她的細劍落下了。主角上前扶住了她。';logTimer=240;playSound(330,.4,'triangle',220);
  }
}
function damageAssistant(grantsSteam){
  if(!assistantVulnerable())return;
  const b=assistantBoss;b.health=Math.max(0,b.health-currentMeleeDamage);b.flash=9;shakeTimer=5;
  if(grantsSteam)rewardMeleeHit();
  addSparks(b.x+b.w/2,b.y+28,'#d6f3a0');playSound(175,.09,'square',90);
  if(b.health>0&&b.health<=b.maxHealth/2&&b.phase===1){b.phase=2;logMessage='助手的核心過載了！齒輪陷阱增加為三枚。';logTimer=170;}
  if(b.health<=0){
    if(bossRematchRoom===room){endBossRematch('戰鬥回憶完成！助手仍在原處提供補給。',true);return;}
    b.health=0;b.state='defeated';b.h=66;b.y=419;smithQuestStage=3;
    assistantTraps.length=0;assistantSpikes.length=0;resetIronSpear();money=Math.min(999999,money+25);
    saveProgress();logMessage='助手已停止攻擊。獲得 25 枚齒輪幣，回鐵匠處回報任務 1。';logTimer=300;playSound(330,.4,'triangle',220);
  }
}
function damageCitadelArenaBoss(grantsSteam){
  if(!citadelArenaVulnerable())return;
  const b=citadelArenaBoss;b.health=Math.max(0,b.health-currentMeleeDamage);b.flash=9;if(grantsSteam)rewardMeleeHit();shakeTimer=5;addSparks(b.x+b.w/2,b.y+30,'#d0e4a4');playSound(180,.08,'triangle',110);
  if(b.health>0&&b.health<=b.maxHealth/2&&b.phase===1){b.phase=2;logMessage='核心輻射正在加劇！留意接下來的連續攻擊。';logTimer=170;}
  if(b.health<=0){
    if(bossRematchRoom===room){endBossRematch('戰鬥回憶完成！按 T 可再次挑戰。',true);return;}
    const spec=citadelArenaSpec();b.health=0;b.y=485-b.h;b.state='defeated';citadelBossDefeated[room-63]=true;citadelBossHazards.length=0;resetIronSpear();money=Math.min(999999,money+spec.reward);saveProgress();
    logMessage=spec.name+'恢復清醒！獲得 '+spec.reward+' 枚齒輪幣與派系徽記。';logTimer=280;playSound(440,.4,'triangle',660);
  }
}
function addCitadelBossHazard(kind,x,y,w,h,extra={}){citadelBossHazards.push({kind,x,y,w,h,vx:0,vy:0,delay:0,life:90,active:true,parryable:['raven','feather','orbitBird','weave'].includes(kind),...extra});}
function parryCitadelBossHazards(hitbox){
  let hit=false;for(const h of citadelBossHazards)if(h.active&&h.parryable&&h.delay<=0&&overlaps(hitbox,h)){h.active=false;hit=true;addSparks(h.x+h.w/2,h.y+h.h/2,'#c5dbea');}return hit;
}
function arenaFlameWaves(delay=0){const b=citadelArenaBoss;for(const direction of [-1,1])addCitadelBossHazard('wave',b.x+b.w/2,463,42,22,{vx:direction*(b.phase===2?5.4:4.9),delay,life:115});}
function arenaFeathers(){
  const b=citadelArenaBoss,count=b.phase===2?7:5,angle=Math.atan2(b.targetY-b.y-25,b.targetX-b.x-24);
  for(let i=0;i<count;i++){const a=angle+(i-(count-1)/2)*.18;addCitadelBossHazard('feather',b.x+18,b.y+20,16,10,{vx:Math.cos(a)*3.8,vy:Math.sin(a)*3.8,life:150});}
}
function updateCitadelArena(){
  if(!citadelArenaActive())return;
  const b=citadelArenaBoss,fire=citadelArenaSpec().kind==='flame',beat=fire?(b.phase===2?11:14):(b.phase===2?14:18);
  if(b.musicTick%beat===0){const notes=fire?[130.81,164.81,196,155.56,130.81,196,233.08,174.61]:[220,293.66,349.23,329.63,261.63,349.23,440,293.66],step=Math.floor(b.musicTick/beat);playSound(notes[step%8],.15,fire?'triangle':'sine',notes[step%8]);if(step%4===0)playSound(fire?65.4:110,.25,'sine',fire?65.4:110);}
  b.musicTick++;if(b.flash>0)b.flash--;
  if(b.state==='reposition')updateBossReposition(b);
  else if(b.state==='idle'){
    if(--b.timer<=0){
      b.move=(fire?['slam','breath','magma']:['flock','perch','murmur'])[b.attackIndex%3];b.attackIndex++;b.combo=0;b.direction=player.x<b.x?-1:1;b.targetX=Math.max(110,Math.min(800,player.x+15));b.targetY=player.y+21;b.state='warning';b.timer=fire?(b.phase===2?40:48):40;
      if(b.move==='magma'){
        const positions=b.phase===2?[160,360,560,760]:[Math.max(130,Math.min(670,b.targetX))-100,Math.max(130,Math.min(670,b.targetX))+60,Math.max(130,Math.min(670,b.targetX))+220];
        for(const x of positions)addCitadelBossHazard('magma',x,465,100,20,{delay:b.timer,life:b.phase===2?28:60});
        if(b.phase===2)for(const x of [260,460,660])addCitadelBossHazard('magma',x,465,85,20,{delay:b.timer+40,life:60});
      }
    }
  }else if(b.state==='warning'){
    if(--b.timer<=0){
      if(b.move==='slam'){arenaFlameWaves();if(b.phase===2){arenaFlameWaves(28);arenaFlameWaves(56);}b.state='recover';b.timer=b.phase===2?110:90;playSound(90,.2,'sawtooth',45);}
      else if(b.move==='breath'){b.state='breath';b.timer=95;}
      else if(b.move==='magma'){b.state='recover';b.timer=b.phase===2?125:95;}
      else if(b.move==='flock'){
        const origins=[{x:65,y:280},{x:880,y:350},{x:65,y:425},...(b.phase===2?[{x:880,y:240},{x:65,y:360}]:[])];
        for(const p of origins){const angle=Math.atan2(b.targetY-p.y,b.targetX-p.x);addCitadelBossHazard('raven',p.x,p.y,25,16,{vx:Math.cos(angle)*4,vy:Math.sin(angle)*4,life:155});}b.state='recover';b.timer=105;
      }else if(b.move==='perch'){for(let i=0;i<(b.phase===2?6:4);i++)addCitadelBossHazard('orbitBird',b.x,b.y,25,16,{angle:i*Math.PI/2,originX:b.x+b.w/2,originY:b.y+20,life:180});b.state='recover';b.timer=195;}
      else if(b.move==='murmur'){for(let i=0;i<6;i++)addCitadelBossHazard('weave',i%2?850:65,290+i%3*65,25,16,{vx:i%2?-3.5:3.5,baseY:290+i%3*65,age:0,delay:i*18,life:220});b.state='recover';b.timer=200;}
    }
  }else if(b.state==='breath'){
    if(b.timer%8===0)addCitadelBossHazard('breath',b.direction>0?b.x+b.w:b.x-40,b.y+60,36,25,{vx:b.direction*4.8,life:85});
    if(--b.timer<=0){b.state='recover';b.timer=100;}
  }else if(b.state==='recover'&&--b.timer<=0)startBossReposition(b,'hop');
  if(citadelArenaVulnerable()&&overlaps(player,b))hurtPlayer(b.x+b.w/2);
  for(let i=citadelBossHazards.length-1;i>=0;i--){const h=citadelBossHazards[i];if(!h.active){citadelBossHazards.splice(i,1);continue;}if(h.delay>0){h.delay--;continue;}if(h.kind==='orbitBird'){h.angle+=.035;const r=70+(180-h.life)*.65;h.x=h.originX+Math.cos(h.angle)*r;h.y=h.originY+Math.sin(h.angle)*r;}else if(h.kind==='weave'){h.age++;h.x+=h.vx;h.y=h.baseY+Math.sin(h.age*.04)*30;}else{h.x+=h.vx;h.y+=h.vy;}if(--h.life<=0||h.x<-70||h.x>1030||h.y<-30||h.y>560){citadelBossHazards.splice(i,1);continue;}if(overlaps(player,h))hurtPlayer(h.x+h.w/2,fire);}
}
function interactCitadelArena(){
  if(overlaps(player,exitDoor)){
    if(citadelArenaActive()){logMessage='核心還在失控，先讓他停下來。';logTimer=170;return;}
    const spec=citadelArenaSpec();changeRoom(spec.parent);Object.assign(player,{x:spec.gate.x+5,y:spec.gate.y+spec.gate.h-player.h,vx:0,vy:0,grounded:true});return;
  }
  logMessage=citadelArenaActive()?'躲開預警，等攻擊結束後反擊。':citadelArenaSpec().kind==='flame'?'督軍：「嘖……欠你一次。這枚徽記拿著！」':'守望者：「謝謝。羽影已經平靜，你仍是烏鴉派的朋友。」';logTimer=240;
}
function resetCitadelProgress(){
  resetAerialProgress();
  attackToolsRepaired=false;assistantToolRepairTicks=0;
  coworkerRepaired=false;coworkerRepairTimer=0;citadelEntered=false;citadelLiftTarget=null;citadelLiftTick=0;
  citadelRelays=[false,false,false];citadelSurveyed=false;citadelLoot=Array(6).fill(false);factionTalkCounts=[0,0];citadelBossDefeated=[false,false];citadelGauntletCleared=[false,false];resetCitadelArena();citadelCheckpoints.forEach(c=>c.station.activated=false);
}
function beginCoworkerRepair(){
  if(coworkerRepaired){logMessage='女同事：「我已經能走了。到舊泵房的主升降梯集合吧。」';logTimer=220;return;}
  if(smithQuestStage<4){logMessage='女同事：「我會等你。」先完成鐵匠任務 1，取得修復組件。';logTimer=220;return;}
  coworkerRepairTimer=120;Object.assign(player,{x:460,y:443,vx:0,vy:0,grounded:true,facing:1});
  clearStoryInputs();logMessage='主角：「別動。我把損壞的零件換掉。」';logTimer=160;playSound(420,.15,'triangle',660);
}
function clearStoryInputs(){
  heroAnimation.tool=0;keys.clear();jumpQueued=attackQueued=dashQueued=interactQueued=toolQueued=spearQueued=healQueued=false;
  colleagueArtQueued=colleagueArtActive=false;colleagueArtTimer=0;
  jumpBuffer=0;attackTimer=0;dashTimer=0;healTimer=0;toolProjectile.active=false;resetIronSpear();
}
function updateCoworkerRepair(){
  coworkerRepairTimer--;
  if(coworkerRepairTimer%18===0){addSparks(509,453,'#c5e8ab');playSound(680,.05,'triangle',440);}
  if(coworkerRepairTimer===0){coworkerRepaired=true;saveProgress();logMessage='核心修好了。女同事：「謝謝你……這次，我和你一起走。」';logTimer=280;playSound(440,.35,'triangle',660);}
}
function beginCitadelLift(target){
  if(!coworkerRepaired){logMessage='主升降梯需要兩人操作。先用鐵匠的組件修好女同事。';logTimer=230;return;}
  citadelLiftTarget=target;citadelLiftTick=0;clearStoryInputs();player.vx=0;player.vy=0;saveProgress();playSound(110,.6,'triangle',165);
}
function updateCitadelLift(){
  if(++citadelLiftTick<144)return;
  const target=citadelLiftTarget;citadelLiftTarget=null;citadelLiftTick=0;
  if(target===43){citadelEntered=true;citadelCheckpoints[0].station.activated=true;activeCheckpoint='citadelGate';}
  changeRoom(target);
  if(target===39)Object.assign(player,{x:740,y:363,vx:0,vy:0,grounded:true});
  else Object.assign(player,{x:110,y:443,vx:0,vy:0,grounded:true});
  invulnerability=90;saveProgress();logMessage=target===43?'區域 5：沉鐘巨城。女同事：「這座城，比想像中還要大……」':'升降梯返回地下熔塢，可再前往沉鐘巨城。';logTimer=280;
}
function updateCitadelRoom(){
  const zone=citadelZones[room-43],lift=zone.platforms.find(p=>p.citadelLift);
  if(lift){
    const riding=player.grounded&&Math.abs(player.y+player.h-lift.y)<.01&&player.x+player.w>lift.x&&player.x<lift.x+lift.w;
    const oldY=lift.y;lift.y+=lift.direction*1.1;if(lift.y<=265||lift.y>=405){lift.y=Math.max(265,Math.min(405,lift.y));lift.direction*=-1;}if(riding)player.y+=lift.y-oldY;
  }
  if(!citadelSafeRooms.includes(room)&&zone.layout===3&&wildTicks%210>=135&&wildTicks%210<180&&overlaps(player,{x:550,y:400,w:40,h:85}))hurtPlayer(570,true);
  updateCitadelShots();
}
function updateCitadelShots(){
  for(let i=citadelShots.length-1;i>=0;i--){
    const shot=citadelShots[i];if(!shot.active||shot.owner.health<=0||--shot.life<=0){citadelShots.splice(i,1);continue;}
    if(shot.kind==='axe'){shot.age++;if(shot.age<32)shot.vy+=.1;else{const dx=shot.owner.x+17-shot.x,dy=shot.owner.y+20-shot.y,d=Math.max(1,Math.hypot(dx,dy));shot.vx=dx/d*5.5;shot.vy=dy/d*5.5;if(d<18)shot.active=false;}}
    if(shot.kind==='returnFeather'&&++shot.age===28){shot.vx*=-1;shot.vy*=-1;}
    shot.x+=shot.vx;shot.y+=shot.vy;if(overlaps(player,shot)){if(shot.kind!=='jet')shot.active=false;hurtPlayer(shot.x+7,shot.kind==='jet');}else if(roomPlatforms[room].some(p=>!(p.hidden>0)&&overlaps(shot,p)))shot.active=false;if(shot.x<-20||shot.x>980||shot.y<-20||shot.y>560)shot.active=false;
  }
}
function advanceCitadelGauntlet(){
  if(!citadelGauntletActive())return;
  const spec=citadelGauntletSpecs[room-65];
  if(gauntletWait>0){if(--gauntletWait===0){spawnWildEnemies(spec.waves[gauntletWave-1]);logMessage=spec.name+'：第 '+gauntletWave+' 波！';logTimer=100;}return;}
  if(wildEnemies.every(e=>e.health<=0)){
    citadelShots.length=0;
    if(gauntletWave<3){gauntletWave++;gauntletWait=100;}
    else{citadelGauntletCleared[room-65]=true;money=Math.min(999999,money+spec.reward);saveProgress();logMessage=spec.name+'完成！獲得 '+spec.reward+' 枚齒輪幣。';logTimer=250;playSound(440,.35,'triangle',660);}
  }
}
function interactCitadelGauntlet(){
  if(overlaps(player,exitDoor)){
    if(citadelGauntletActive()){logMessage='完成三波防衛戰後，出口才會開放。';logTimer=170;return;}
    const spec=citadelGauntletSpecs[room-65];changeRoom(spec.parent);Object.assign(player,{x:spec.gate.x+5,y:spec.gate.y+spec.gate.h-player.h,vx:0,vy:0,grounded:true});return;
  }
  logMessage=citadelGauntletActive()?'觀察出現位置，逐波清除感染敵人。':'車輪戰已完成，從左側返回主線。';logTimer=170;
}
function updateCitadelPickups(){
  const station=citadelCheckpoints.find(c=>c.room===room);
  if(station&&!station.station.activated&&overlaps(player,station.station)){station.station.activated=true;activeCheckpoint=station.id;health=playerMaxHealth();healingGlow();saveProgress();logMessage=station.name+'休息站已啟動，生命已恢復。';logTimer=190;}
  citadelCaches.forEach((cache,i)=>{if(cache.room===room&&!citadelLoot[i]&&overlaps(player,cache)){citadelLoot[i]=true;money=Math.min(999999,money+cache.reward);steam=3;saveProgress();logMessage='巨城補給：獲得 '+cache.reward+' 枚齒輪幣，蒸汽已補滿。';logTimer=190;}});
}
function interactCitadel(){
  const station=nearbyStation();
  if(station){health=playerMaxHealth();healingGlow();activeCheckpoint=station.id;saveProgress();logMessage='休息完畢。可按 I 更換裝備，G 傳送。';logTimer=170;return;}
  const factionNpcIndex=factionNpcs.findIndex(n=>n.room===room&&overlaps(player,{x:n.x-25,y:n.y,w:n.w+50,h:n.h}));
  if(factionNpcIndex>=0){const npc=factionNpcs[factionNpcIndex];logMessage=npc.lines[factionTalkCounts[factionNpcIndex]%npc.lines.length];factionTalkCounts[factionNpcIndex]++;saveProgress();logTimer=280;return;}
  const challenge=[...citadelArenaSpecs,...citadelGauntletSpecs].find(c=>c.parent===room&&overlaps(player,c.gate));if(challenge){changeRoom(challenge.room);return;}
  if(overlaps(player,exitDoor)){moveCitadel('left');return;}
  if(overlaps(player,door)){moveCitadel('right');return;}
  if(citadelNeighbor('up')!==null&&overlaps(player,citadelUpGate)){moveCitadel('up');return;}
  if(citadelNeighbor('down')!==null&&overlaps(player,citadelDownGate)){moveCitadel('down');return;}
  const relay=citadelRelayRooms.indexOf(room);
  if(relay>=0&&overlaps(player,citadelConsole)){
    if(!citadelRelays[relay]){citadelRelays[relay]=true;steam=3;saveProgress();playSound(330,.3,'triangle',660);}
    logMessage='巨城配電裝置：'+citadelRelays.filter(Boolean).length+'/3 已啟動。';logTimer=210;return;
  }
  if(room===62&&overlaps(player,citadelConsole)){
    if(!citadelSurveyed){citadelSurveyed=true;money=Math.min(999999,money+60);saveProgress();logMessage='巨鐘觀測台重新亮起！獲得 60 枚齒輪幣，整座巨城的道路已記錄。';playSound(440,.6,'triangle',880);}
    else logMessage='觀測台已啟動。右側艙門通往第 6 區：霜汽天軌。';logTimer=240;return;
  }
  if((room===(citadelCheckpoints[1].station.activated?51:43))&&Math.abs(player.x-550)<65){logMessage='女同事：「你還是老樣子，總把自己留在最後……這次我會等你。」';logTimer=240;return;}
  const notes={46:'集市銘牌：大樓倒塌後，下層居民沿著舊貨運道遷入鐘城。',53:'機庫紀錄：三座配電裝置分別位於東塔、中央繼電室與西井。',58:'檔案碎頁：十年前的崩塌並非只有一棟大樓，地下的鐘也同時停了。'};
  logMessage=notes[room]||'這座巨城的道路向上下延伸，按 Tab 查看相連區域。';logTimer=240;
}
function breakAssistantTrap(trap){
  if(trap.health<=0)return;
  trap.health=0;addSparks(trap.cx,trap.cy,'#e7c28c');playSound(540,.06,'triangle',330);
}
function spawnAssistantTraps(){
  const count=assistantBoss.phase===2?3:2;
  const points=[{x:260,y:451},{x:510,y:392},{x:735,y:451}];
  for(let i=0;i<count&&assistantTraps.filter(t=>t.health>0).length<6;i++){
    const point=points[(i+assistantBoss.attackIndex)%points.length];
    if(assistantTraps.some(t=>t.health>0&&Math.abs(t.cx-point.x)<50&&Math.abs(t.cy-point.y)<50))continue;
    assistantTraps.push({x:point.x-12,y:point.y-12,w:24,h:24,cx:point.x,cy:point.y,health:1,ticks:0,delay:50,life:210,armed:false});
  }
}
function updateAssistant(){
  if(!assistantActive())return;
  const b=assistantBoss;if(b.flash>0)b.flash--;
  const beat=b.phase===2?11:15;
  if(b.musicTick%beat===0){const melody=[146.83,174.61,220,196,164.81,220,233.08,196];const note=melody[Math.floor(b.musicTick/beat)%8];playSound(note,.13,'triangle',note);if(b.musicTick%(beat*4)===0)playSound(73.42,.24,'sine',73.42);}
  b.musicTick++;
  if(b.state==='idle'){
    b.direction=player.x+15<b.x+b.w/2?-1:1;
    if(--b.timer<=0){
      b.move=['traps','slide','spikes','leap'][b.attackIndex%4];b.attackIndex++;
      if(b.move==='traps'){b.state='burrow';b.timer=38;b.targetX=Math.max(125,Math.min(770,player.x-18));}
      else{b.state='warning';b.timer=b.phase===2?38:50;}
    }
  }else if(b.state==='burrow'){
    if(--b.timer<=0){b.x=b.targetX;b.state='eruptionTell';b.timer=42;}
  }else if(b.state==='eruptionTell'){
    if(--b.timer<=0){b.state='throw';b.vy=-9.7;b.throwTimer=14;b.y=419;b.direction=player.x<b.x?-1:1;playSound(110,.2,'sawtooth',240);}
  }else if(b.state==='warning'){
    if(--b.timer<=0){
      if(b.move==='slide'){b.state='remoteSaw';b.timer=115;for(const d of [-1,1])assistantSpikes.push({x:b.x+20,y:457,w:32,h:28,ticks:0,delay:30,life:145,active:false,vx:d*3.7,saw:true});}
      else if(b.move==='spikes'){
        const center=Math.max(240,Math.min(720,player.x+15));
        for(let i=0;i<3;i++)assistantSpikes.push({x:center+(i-1)*150-18,y:421,w:36,h:64,ticks:0,delay:48+i*22,life:76+i*22,active:false,vx:(i%2?1:-1)*2.5,saw:true});
        b.state='recover';b.timer=125;playSound(90,.22,'sawtooth',50);
      }else{spawnAssistantTraps();b.state='reclaim';b.timer=95;}
    }
  }else if(b.state==='remoteSaw'||b.state==='reclaim'){
    if(b.state==='reclaim')for(const trap of assistantTraps){trap.cx+=(b.x+24-trap.cx)*.025;trap.x=trap.cx-(trap.armed?27:12);}
    if(--b.timer<=0){b.state='recover';b.timer=95;}
  }else if(b.state==='throw'){
    b.y+=b.vy;b.vy+=.46;b.x+=b.direction*(b.state==='throw'?1.3:3.3);
    if(b.state==='throw'&&--b.throwTimer===0)spawnAssistantTraps();
    if(b.y>=419){b.y=419;b.vy=0;b.state='recover';b.timer=90;}
  }else if(b.state==='recover'){
    if(--b.timer<=0){
      if(Math.abs(player.x-b.x)<95){b.state='backroll';b.direction=player.x<b.x?1:-1;b.timer=18;}
      else{b.state='idle';b.timer=b.phase===2?35:45;}
    }
  }else if(b.state==='backroll'){
    b.x+=b.direction*3;if(--b.timer<=0){b.state='idle';b.timer=45;}
  }
  b.x=Math.max(85,Math.min(810,b.x));
  if(assistantVulnerable()&&overlaps(player,b))hurtPlayer(b.x+b.w/2);
  for(let i=assistantTraps.length-1;i>=0;i--){
    const trap=assistantTraps[i];trap.ticks++;
    if(trap.health<=0||trap.ticks>=trap.life){assistantTraps.splice(i,1);continue;}
    if(!trap.armed&&trap.ticks>=trap.delay){trap.armed=true;Object.assign(trap,{x:trap.cx-27,y:trap.cy-27,w:54,h:54});}
    if(trap.armed&&overlaps(player,trap))hurtPlayer(trap.cx);
  }
  for(let i=assistantSpikes.length-1;i>=0;i--){
    const spike=assistantSpikes[i];spike.ticks++;spike.active=spike.ticks>=spike.delay;if(spike.active&&spike.vx){spike.x+=spike.vx;if(spike.x<80||spike.x>840)spike.vx*=-1;}
    if(spike.ticks>=spike.life){assistantSpikes.splice(i,1);continue;}
    if(spike.active&&overlaps(player,spike))hurtPlayer(spike.x+18);
  }
}
function beginDockFall(){
  dockFallTick=0;keys.clear();player.vx=0;player.vy=0;healTimer=0;attackTimer=0;
  jumpQueued=attackQueued=dashQueued=interactQueued=toolQueued=spearQueued=healQueued=false;
  toolProjectile.active=false;resetIronSpear();mapOpen=journalOpen=helpOpen=equipmentOpen=shopOpen=travelOpen=false;
  playSound(90,.8,'sawtooth',35);
}
function updateDockFall(){
  dockFallTick++;
  if(dockFallTick===60)playSound(160,.5,'sawtooth',35);
  if(dockFallTick<180)return;
  dockFallTick=-1;dockFallPending=false;dockEntered=true;dockArrivalStage=1;
  dockCheckpoint.activated=true;activeCheckpoint='dock';
  changeRoom(36);Object.assign(player,{x:380,y:443,vx:0,vy:0,grounded:true,facing:1});
  health=Math.max(1,health);invulnerability=90;logMessage='兩人跌落地下熔塢。廢塢休息站已啟動。';logTimer=240;
  saveProgress();
}
function updateDockRoom(){
  if(room===38){
    const lift=roomPlatforms[38].find(p=>p.dockLift);
    const riding=player.grounded&&Math.abs(player.y+player.h-lift.y)<.01&&player.x+player.w>lift.x&&player.x<lift.x+lift.w;
    const oldY=lift.y;lift.y+=lift.direction*1.2;
    if(lift.y<=260||lift.y>=400){lift.y=Math.max(260,Math.min(400,lift.y));lift.direction*=-1;}
    if(riding)player.y+=lift.y-oldY;
  }
  if(room===37&&wildTicks%210>=135&&wildTicks%210<180&&overlaps(player,dockJet))hurtPlayer(dockJet.x+22,true);
  if(room===41&&wildTicks%210>=135&&wildTicks%210<180&&overlaps(player,coolantJet))hurtPlayer(coolantJet.x+22,true);
}
function dockLavaRescue(){
  if(!(isDockRoom()||isCitadelRoom()||isAerialRoom()||isUnderworld()||isMechanicalRoom()||isResonanceRoom())||player.y+player.h<500)return false;
  failAerialCourier('晶體運送途中墜落');
  // A single hazard hit returns to the bank; a fall cannot chain into instant death.
  hurtPlayer(player.x+15,true);
  Object.assign(player,{x:70,y:443,vx:0,vy:0,grounded:true});dashTimer=0;resetIronSpear();
  return true;
}
function updateDuelist() {
  if(!duelistActive())return;
  const pace=duelist.phase===2?10:13;
  if(duelist.musicTick%pace===0){const notes=[220,261.63,329.63,293.66,246.94,329.63,392,349.23,220,293.66,369.99,329.63,261.63,246.94,196,220];const step=Math.floor(duelist.musicTick/pace);playSound(notes[step%16],.13,'triangle',notes[step%16]);if(step%4===0)playSound(110,.22,'sine',110);}
  duelist.musicTick++;if(duelist.flash>0)duelist.flash--;
  if(duelist.state==='idle'){
    duelist.direction=player.x+15<duelist.x+18?-1:1;
    if(Math.abs(player.x-duelist.x)>140)duelist.x+=duelist.direction*(duelist.phase===2?1.8:1.1);
    if(--duelist.timer<=0){duelist.move=['dash','leap','guard'][duelist.attackIndex%3];duelist.attackIndex++;duelist.state='warning';duelist.timer=duelist.phase===2?34:48;duelist.combo=0;}
  }else if(duelist.state==='warning'){
    if(--duelist.timer<=0){
      if(duelist.move==='guard'){duelist.state='guard';duelist.timer=58;}
      else if(duelist.move==='leap'){duelist.state='leap';duelist.vy=-10.8;}
      else {duelist.state='thrust';duelist.timer=23;}
    }
  }else if(duelist.state==='guard'){
    if(--duelist.timer<=0){duelist.state='recover';duelist.timer=55;}
  }else if(duelist.state==='counterTell'){
    if(--duelist.timer<=0){duelist.state='thrust';duelist.timer=23;}
  }else if(duelist.state==='thrust'){
    duelist.x+=duelist.direction*(duelist.phase===2?7.6:6.5);
    if(--duelist.timer<=0||duelist.x<=95||duelist.x>=830){
      if(duelist.phase===2 && duelist.combo===0){duelist.combo=1;duelist.state='counterTell';duelist.timer=23;duelist.direction=player.x<duelist.x?-1:1;}
      else {duelist.state='recover';duelist.timer=duelist.phase===2?58:75;}
    }
  }else if(duelist.state==='leap'){
    duelist.x+=duelist.direction*3;duelist.y+=duelist.vy;duelist.vy+=.48;if(duelist.vy>0){const cut={x:duelist.x-20,y:duelist.y+8,w:76,h:20};if(overlaps(player,cut))hurtPlayer(duelist.x+18);}
    if(duelist.y>=431){duelist.y=431;duelist.state='recover';duelist.timer=70;}
  }else if(duelist.state==='recover' && --duelist.timer<=0){duelist.state='idle';duelist.timer=45;}
  duelist.x=Math.max(95,Math.min(830,duelist.x));
  if(overlaps(player,duelist))hurtPlayer(duelist.x+18);
  if(duelist.state==='thrust'){
    const blade={x:duelist.direction>0?duelist.x+36:duelist.x-62,y:duelist.y+17,w:62,h:15};
    if(overlaps(player,blade))hurtPlayer(duelist.x+18);
  }
}
function damageBoss(grantsSteam) {
  boss.health=Math.max(0,boss.health-currentMeleeDamage); boss.flash = 10; shakeTimer = 7; if(grantsSteam)rewardMeleeHit();
  addSparks(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ffca77'); playSound(85, .15, 'square', 60);
  if (boss.health > 0 && boss.health <= boss.maxHealth / 2 && boss.phase === 1) {
    boss.phase = 2; logMessage = room === 27 ? '果核機械王的核心加速了！' : '蒸汽守衛的核心過熱了！'; logTimer = 150;
    addSparks(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ff835e'); playSound(140, .35, 'sawtooth', 350);
  }
  if (boss.health <= 0) {
    if(bossRematchRoom===room){endBossRematch('戰鬥回憶完成！原有能力、種子與通關進度保留。',true);return;}
    if (room === 27) { forestBossDefeated = true; importantGear1 = true; if (!forestSeedPlanted) forestSeedOwned = true; }
    else { bossDefeated = true; bossLog.read = true; }
    bossActive = false; dropCoins(boss.x + boss.w / 2, boss.y + boss.h / 2, 25); bossIntroTimer = 0; bossVictoryTimer = 150; bossShot.active = false; forestBossSeeds.length = 0; forestBossWave.active = false; saveProgress();
    logMessage = room === 27 ? (forestSeedPlanted ? '果核機械王已擊敗！' : '獲得生命種子與重要齒輪 1，蒸汽衝刺已修復！') : '蒸汽守衛已倒下，紀錄冊新增守衛記憶。'; logTimer = 240;
    addSparks(boss.x + boss.w / 2, boss.y + boss.h / 2, '#ffe3a0'); playSound(180, .35, 'sawtooth', 50);
  }
}
function updateForestBoss() {
  // A brighter clockwork melody and bass pattern accelerates in phase two.
  const beatLength = boss.phase === 2 ? 9 : 12;
  if (boss.musicTick % beatLength === 0) {
    const beat = Math.floor(boss.musicTick / beatLength);
    const note = forestBossMusic.melody[beat % forestBossMusic.melody.length];
    playSound(note, .13, 'triangle', note * 1.005);
    if (beat % 2 === 0) { const bass = forestBossMusic.bass[Math.floor(beat / 2) % forestBossMusic.bass.length]; playSound(bass, .18, 'sine', bass); }
    if (beat % 4 === 2) playSound(740, .045, 'square', 460);
  }
  boss.musicTick++;
  if (boss.flash > 0) boss.flash--;
  if (bossIntroTimer > 0) return;
  if(boss.state==='reposition')updateBossReposition(boss);
  else if (boss.state === 'idle' && --boss.timer <= 0) {
    boss.state = 'warning'; boss.timer = boss.phase === 2 ? 32 : 42;
    boss.targetX = Math.max(130, Math.min(830, player.x + player.w / 2));
    boss.direction = player.x + player.w / 2 < boss.x + boss.w / 2 ? -1 : 1;
    playSound(300, .18, 'triangle', 430);
  } else if (boss.state === 'warning' && --boss.timer <= 0) {
    if (boss.nextAttack === 'seedRain') {
      for (const offset of [-95, 0, 95]) forestBossSeeds.push({x: boss.targetX + offset - 9, y: 35, w: 18, h: 18, vx: 0, vy: 0, life: 180,root:true,rooted:0});
      boss.nextAttack = 'vineWave'; playSound(420, .22, 'triangle', 180);
    } else if (boss.nextAttack === 'vineWave') {
      Object.assign(forestBossWave,{x:boss.targetX-18,y:485,w:36,h:0,vx:0,age:0,active:true});
      boss.nextAttack = 'fruitBurst'; playSound(120, .28, 'sawtooth', 70);
    } else {
      for (const velocity of [0, 1.5, 3].map(speed => speed * boss.direction)) forestBossSeeds.push({x: boss.x + 26, y: boss.y + 18, w: 18, h: 18, vx: velocity, vy: -7.5, life: 180,bounces:2});
      boss.nextAttack = 'seedRain'; playSound(220, .25, 'square', 360);
    }
    boss.state = 'recover'; boss.timer = boss.phase === 2 ? 85 : 110;
  } else if (boss.state === 'recover' && --boss.timer <= 0) {
    startBossReposition(boss,'hop');
  }
  for (let i = forestBossSeeds.length - 1; i >= 0; i--) {
    const seed=forestBossSeeds[i];seed.life--;if(seed.rooted){seed.rooted++;seed.y=seed.rooted>25?447:475;seed.h=seed.rooted>25?38:10;}else{seed.x+=seed.vx;seed.y+=seed.vy;seed.vy+=.22;if(seed.y+seed.h>=485){if(seed.root){seed.vy=0;seed.rooted=1;seed.y=475;}else if(seed.bounces>0){seed.bounces--;seed.y=466;seed.vy=-5.8;}}}
    if (overlaps(player, seed)) { hurtPlayer(seed.x + seed.w / 2); forestBossSeeds.splice(i, 1); }
    else if (seed.life <= 0 || !seed.rooted&&!seed.bounces&&seed.y + seed.h >= 485 || seed.x < -30 || seed.x > 990) forestBossSeeds.splice(i, 1);
  }
  if (forestBossWave.active) {
    forestBossWave.age++;forestBossWave.h=Math.max(8,Math.sin(forestBossWave.age/100*Math.PI)*180);forestBossWave.y=485-forestBossWave.h;
    if (overlaps(player, forestBossWave)) hurtPlayer(forestBossWave.x + forestBossWave.w / 2);
    if(forestBossWave.age>=100)forestBossWave.active=false;
  }
  if (overlaps(player, boss)) hurtPlayer(boss.x + boss.w / 2);
}
function damageDrone(grantsSteam) {
  drone.health=Math.max(0,drone.health-currentMeleeDamage); drone.flash = 10; if(grantsSteam)rewardMeleeHit(); shakeTimer = 5;
  if (drone.health <= 0) { dropEnemyCoins(drone.x + drone.w / 2, drone.y + drone.h / 2, 4); steamShot.active = false; addSparks(drone.x + drone.w / 2, drone.y + drone.h / 2, '#f6a957'); playSound(180, .22, 'sawtooth', 55); }
  addSparks(drone.x + drone.w / 2, drone.y + drone.h / 2, '#a9e1d2'); playSound(180, .12, 'square', 90);
}
function healingGlow() {
  healGlowTimer = 36;
  addSparks(player.x + player.w / 2, player.y + player.h / 2, '#a6edc4');
}
function hurtPlayer(sourceX,environment=false) {
  if (invulnerability > 0 || deathTimer > 0 || respawnTimer > 0 || gameOver || won) return;
  if (healTimer > 0) { healTimer = 0; logMessage = healingInterrupted(); logTimer = 120; }
  failAerialCourier('晶體受到撞擊');
  shakeTimer = 9; addSparks(player.x + player.w / 2, player.y + player.h / 2, '#f3aa6c');
  aerialZiplineRide=null;
  heroAnimation.tool=0;heroAnimation.hurt=20;heroAnimation.hurtDirection=player.x+15<sourceX?-1:1;
  health--; invulnerability = isColleague()?75:environment&&equipment.blue==='heatplate'?150:equipment.blue === 'fortress' ? 125 : equipment.blue === 'guard' ? 95 : 75; dashTimer = 0; playSound(180, 0.2, 'sawtooth', 75);
  variableJump = false; player.vy = -6; player.vx = player.x + player.w / 2 < sourceX ? -5 : 5;
  if (health <= 0) {
    resetIronSpear();
    health = 0;colleagueResolve=0;colleagueArtTimer=0;colleagueArtQueued=false;saveProgress(); deathTimer = DEATH_DURATION; healTimer = 0; healGlowTimer = 0;
    keys.clear(); jumpQueued = false; jumpBuffer = 0; attackQueued = false; attackTimer = 0;
    dashQueued = false; dashTimer = 0; interactQueued = false; healQueued = false; toolQueued=false; spearQueued=false; toolProjectile.active = false;
    playSound(130, .4, 'sawtooth', 45);
  }
}
function update() {
  backgroundMusic.update(backgroundScore(),!muted&&!paused&&!gameOver&&deathTimer===0&&!helpOpen&&!mapOpen&&!journalOpen);
  if (citadelArenaIntroActive() || assistantIntroActive() || farewellActive() || reunionActive() || duelIntroActive() || (room === 11 && (familyStage === 6 || familyStage === 7)) || gameOver || won || mapOpen || journalOpen || helpOpen || equipmentOpen || shopOpen || travelOpen || townMenu || taskOpen || upgradeOpen || paused) return;
  if(prisonIntroActive())return;
  if(resonancePanelOpen){updateResonance();return;}
  if(cityRhythmTicks>=0){updateCityRhythm();return;}
  if(bridgeFallTicks>=0){updateCityBridgeFall();return;}
  if(colleagueComboTimer>0)colleagueComboTimer--;
  if(room===35&&dockFallPending&&dockFallTick<0&&bossRematchRoom!==room)beginDockFall();
  if(dockFallTick>=0){updateDockFall();return;}
  if(dockArrivalActive())return;
  if(coworkerRepairTimer>0){updateCoworkerRepair();return;}
  if(assistantToolRepairTicks>0){updateAssistantToolRepair();return;}
  if(citadelLiftTarget!==null){updateCitadelLift();return;}
  updateHeroAnimation();
  if (deathTimer > 0) { if (--deathTimer === 0) gameOver = true; return; }
  if (respawnTimer > 0) { respawnTimer--; return; }
  if(updateBossRush())return;
  if(colleagueHealCooldown>0)colleagueHealCooldown--;
  if(colleagueArtCooldown>0)colleagueArtCooldown--;
  if(colleagueArtTimer>0)colleagueArtTimer--;
  if(!attackQueued)colleagueArtQueued=false;
  prisonInputLock();
  if (healTimer > 0 && (health >= playerMaxHealth() || (isColleague()?colleagueResolve<3:steam<3))) healTimer = 0;
  const tryingToMove = keys.has('ArrowLeft') || keys.has('ArrowRight') || keys.has('KeyA') || keys.has('KeyD');
  const interruptsHealing = tryingToMove || spearQueued || jumpQueued || dashQueued || attackQueued || toolQueued || interactQueued;
  if (healTimer > 0 && interruptsHealing) { healTimer = 0; logMessage = healingInterrupted(); logTimer = 120; }
  if (healQueued && healTimer === 0 && health < playerMaxHealth()) {
    const ready=isColleague()?colleagueResolve>=3&&colleagueHealCooldown===0:steam>=3;
    if(!ready){logMessage=isColleague()?(colleagueHealCooldown>0?'調息冷卻中：'+Math.ceil(colleagueHealCooldown/60)+' 秒。':'調息需要 3 劍意；以細劍命中敵人累積。'):'修復需要 3 格蒸汽。';logTimer=150;}
    else if (player.grounded && !interruptsHealing && dashTimer === 0 && (!isColleague()||(attackTimer===0&&colleagueArtTimer===0))) {
      healTimer = healingDuration(); player.vx = 0; playSound(isColleague()?440:250, .25, 'sine', isColleague()?660:350);
    } else { logMessage = isColleague()?'站穩後按 Q 收劍調息。':'站穩後按 Q 修復。'; logTimer = 120; }
  }
  healQueued = false;
  if (healGlowTimer > 0) healGlowTimer--;
  for (let i = sparks.length - 1; i >= 0; i--) {
    const spark = sparks[i]; spark.x += spark.vx; spark.y += spark.vy; spark.vy += .12;
    if (--spark.life <= 0) sparks.splice(i, 1);
  }
  if (bossIntroTimer > 0) bossIntroTimer--;
  if (bossVictoryTimer > 0) bossVictoryTimer--;
  if (shakeTimer > 0) shakeTimer--;
  if (roomTitleTimer > 0) roomTitleTimer--;
  if (storyIntroTimer > 0) storyIntroTimer--;
  if (saveFeedbackTimer > 0) saveFeedbackTimer--;
  if (logTimer > 0) logTimer--;
  if (invulnerability > 0) invulnerability--;
  vent.cycle = (vent.cycle + 1) % 180;
  if (room < 2 && vent.cycle === 100) playSound(180, .15, 'triangle', 240);
  if (room === 1) {
    sideVent.cycle = (sideVent.cycle + 1) % 240;
    if (sideVent.cycle === 110) playSound(180, .15, 'triangle', 240);
  }
  if (room === 1) {
    const fragile = roomPlatforms[1].find(item => item.crumble);
    if (fragile.hidden > 0) { fragile.hidden--; }
    else {
      const standing = player.grounded && Math.abs(player.y + player.h - fragile.y) < .01 && player.x + player.w > fragile.x && player.x < fragile.x + fragile.w;
      if (standing) fragile.standTime++;
      else fragile.standTime = 0;
      if (fragile.standTime >= 60) { fragile.hidden = 150; fragile.standTime = 0; player.grounded = false; }
    }
    const platform = roomPlatforms[1].find(item => item.moving);
    const riding = player.grounded && Math.abs(player.y + player.h - platform.y) < .01 && player.x + player.w > platform.x && player.x < platform.x + platform.w;
    const oldX = platform.x;
    platform.x += platform.direction * 1.1;
    if (platform.x >= 735 || platform.x <= 600) {
      platform.x = Math.max(600, Math.min(735, platform.x)); platform.direction *= -1;
    }
    if (riding) player.x = Math.max(0, Math.min(canvas.width - player.w, player.x + platform.x - oldX));
  }
  if (room === 10) {
    const targetX = Math.max(75, Math.min(860, player.x + 60));
    townChildX += Math.max(-2.2, Math.min(2.2, targetX - townChildX));
    townShops.forEach((shop, index) => {
      if (!(townGuideMask & (1 << index)) && townShopNear(shop)) {
        const introductions = ['小孩：「這是雜貨店，可以修好受傷的地方！」', '小孩：「服飾店能幫你補披風，一定很適合你！」', '小孩：「這是抓娃娃屋！我家就在前面，帶你去見爸爸媽媽！」'];
        townGuideMask |= 1 << index; logMessage = introductions[index]; logTimer = 220; saveProgress();
      }
    });
  }
  if (room === 17) {
    const bridge = roomPlatforms[17].find(platform => platform.forestMoving);
    const riding = player.grounded && Math.abs(player.y + player.h - bridge.y) < .01 && player.x + player.w > bridge.x && player.x < bridge.x + bridge.w;
    const oldX = bridge.x; bridge.x += bridge.direction * 1.1;
    if (bridge.x <= 390 || bridge.x >= 480) { bridge.x = Math.max(390, Math.min(480, bridge.x)); bridge.direction *= -1; }
    if (riding) player.x = Math.max(0, Math.min(canvas.width - player.w, player.x + bridge.x - oldX));
  }
  if (isForestRoom() && farewellStage <= farewellLines.length) {
    const targetX = Math.max(60, Math.min(870, player.x - 55));
    townChildX += Math.max(-3.5, Math.min(3.5, targetX - townChildX));
  }
  if (room === 7) {
    const platform = roomPlatforms[7].find(item => item.mineMoving);
    const riding = player.grounded && Math.abs(player.y + player.h - platform.y) < .01 && player.x + player.w > platform.x && player.x < platform.x + platform.w;
    const oldX = platform.x; platform.x += platform.direction * 1.2;
    if (platform.x >= 580 || platform.x <= 440) { platform.x = Math.max(440, Math.min(580, platform.x)); platform.direction *= -1; }
    if (riding) player.x = Math.max(0, Math.min(canvas.width - player.w, player.x + platform.x - oldX));
    mineSaw.x = 480 + Math.sin(ambientTime * .025) * 150;
  }
  if(isPrisonArea())updatePrison();if(isBranchArea())updateBranchArea();
  if(roamingEnemiesHere())updateWildRoom();
  if(isDockRoom())updateDockRoom();
  if(isCitadelRoom())updateCitadelRoom();
  if(isAerialRoom())updateAerialRoom();
  if(isIceTower())updateIceTower();
  if(isMainCity())updateMainCity();
  if(isUnderworld())updateUnderworld();
  if(isMechanicalRoom())updateMechanicalCity();
  if(isExtraBossRoom())updateMechanicalBoss();
  if(isResonanceArea())updateResonance();
  if(isCitadelGauntlet())updateCitadelShots();
  if(isCitadelArena())updateCitadelArena();
  if(isAerialBossRoom())updateAerialBoss();
  if (room === 27 && bossActive) updateForestBoss();
  if (room === 3 && bossActive) {
    // A short synthesized loop follows the encounter and uses the shared sound toggle.
    const notes = [110, 165, 130.81, 196, 146.83, 220, 130.81, 174.61, 110, 165, 130.81, 196, 98, 146.83, 130.81, 164.81];
    if (boss.musicTick % 15 === 0) {
      const step = Math.floor(boss.musicTick / 15) % notes.length;
      const tone = notes[step] * (boss.phase === 2 ? 1.25 : 1);
      playSound(tone, .16, 'sawtooth', tone);
      if (step % 4 === 0) playSound(notes[step] / 2, .23, 'triangle', notes[step] / 2);
    }
    boss.musicTick++;
    if (boss.flash > 0) boss.flash--;
    if(boss.state==='reposition')updateBossReposition(boss);
    else if (boss.state === 'idle' && --boss.timer <= 0) {
      boss.state = 'warning'; boss.timer = boss.phase === 2 ? 42 : 55;
      boss.direction = player.x + player.w / 2 < boss.x + boss.w / 2 ? -1 : 1;
      playSound(170, .3, 'square', 260);
    } else if (boss.state === 'warning' && --boss.timer <= 0) {
      boss.state=boss.nextAttack;boss.timer=boss.state==='magnet'?80:boss.state==='vent'?45:100;
      if(boss.state==='vent'){shakeTimer=5;playSound(100,.24,'sawtooth',45);}
      if(boss.state==='returnGear'){Object.assign(bossShot,{x:boss.x+35,y:390,direction:boss.direction,active:true,age:0,returning:false});}
    }else if(boss.state==='magnet'){
      const d=Math.sign(boss.x+35-player.x-15);player.x=Math.max(65,Math.min(865,player.x+d*(boss.phase===2?1.8:1.2)));
      if(--boss.timer<=0){boss.state='recover';boss.timer=90;boss.nextAttack='vent';}
    }else if(boss.state==='vent'){
      const radius=(45-boss.timer)*4.8,dx=player.x+15-boss.x-35,dy=player.y+21-boss.y-38;
      if(Math.abs(Math.hypot(dx,dy)-radius)<23)hurtPlayer(boss.x+35);
      if(--boss.timer<=0){boss.state='recover';boss.timer=100;boss.nextAttack='returnGear';}
    }else if(boss.state==='returnGear'&&--boss.timer<=0){boss.state='recover';boss.timer=100;boss.nextAttack='magnet';
    } else if (boss.state === 'recover' && --boss.timer <= 0) {
      startBossReposition(boss,'dash');
    }
    if (bossShot.active) {
      bossShot.age++;if(bossShot.age>35)bossShot.returning=true;
      if(bossShot.returning){bossShot.x+=(boss.x+35-bossShot.x)*.085;bossShot.y+=(boss.y+28-bossShot.y)*.085;if(Math.abs(bossShot.x-boss.x-35)<10)bossShot.active=false;}
      else{bossShot.x+=bossShot.direction*5;bossShot.y=390-Math.sin(bossShot.age/35*Math.PI)*80;}
      if(bossShot.active&&overlaps(player,bossShot)){bossShot.active=false;hurtPlayer(bossShot.x+12);}
    }
    if (overlaps(player, boss)) hurtPlayer(boss.x + boss.w / 2);
  }
  if (room === 5) {
    if (courseRunning) courseTicks++;
    courseVent.cycle = (courseVent.cycle + 1) % 220;
    const moving = roomPlatforms[5].find(item => item.courseMoving);
    const riding = player.grounded && Math.abs(player.y + player.h - moving.y) < .01 && player.x + player.w > moving.x && player.x < moving.x + moving.w;
    const oldX = moving.x; moving.x += moving.direction * 1.2;
    if (moving.x <= 500 || moving.x >= 560) { moving.x = Math.max(500, Math.min(560, moving.x)); moving.direction *= -1; }
    if (riding) player.x = Math.max(0, Math.min(canvas.width - player.w, player.x + moving.x - oldX));
    if (courseRunning && courseVent.cycle >= 140 && courseVent.cycle < 185 && overlaps(player, courseVent)) { startCourse('蒸汽擊中你了，回到起點再試一次。'); return; }
  }
  if (room === 4) {
    thorns.cycle = (thorns.cycle + 1) % 220;
    if (thorns.cycle === 100) playSound(180, .16, 'triangle', 260);
    if (thorns.cycle >= 140 && thorns.cycle < 185 && overlaps(player, thorns)) hurtPlayer(thorns.x + thorns.w / 2);
  }
  if (room === 2) {
    piston.cycle = (piston.cycle + 1) % 210;
    if (piston.cycle === 85) playSound(130, .18, 'square', 170);
    if (piston.cycle >= 120 && piston.cycle < 155 && overlaps(player, piston)) hurtPlayer(piston.x + piston.w / 2);
    rollingGear.x += rollingGear.direction * 1.6;
    rollingGear.angle += rollingGear.direction * .08;
    if (rollingGear.x <= 440 || rollingGear.x >= 790) {
      rollingGear.x = Math.max(440, Math.min(790, rollingGear.x)); rollingGear.direction *= -1;
    }
    if (overlaps(player, rollingGear)) hurtPlayer(rollingGear.x + rollingGear.w / 2);
    const lift = roomPlatforms[2].find(item => item.lift);
    const riding = player.grounded && Math.abs(player.y + player.h - lift.y) < .01 && player.x + player.w > lift.x && player.x < lift.x + lift.w;
    const oldY = lift.y;
    lift.y += lift.direction * .8;
    if (lift.y <= 285 || lift.y >= 445) {
      lift.y = Math.max(285, Math.min(445, lift.y)); lift.direction *= -1;
    }
    if (riding) player.y += lift.y - oldY;
  }
  if (enemy.flash > 0) enemy.flash--;
  if (spring.flash > 0) spring.flash--;
  if (weakWall.flash > 0) weakWall.flash--;
  if (drone.flash > 0) drone.flash--;
  if ((room === 1 || room === 2) && drone.health > 0) {
    drone.phase += .045; drone.y = (room === 2 ? 170 : 270) + Math.sin(drone.phase) * 24;
    drone.x += drone.direction * 1.1;
    if (drone.x <= (room === 2 ? 580 : 350) || drone.x >= (room === 2 ? 830 : 610)) drone.direction *= -1;
    if (overlaps(player, drone)) hurtPlayer(drone.x + drone.w / 2);
    drone.shotTimer--;
    if (drone.shotTimer === 45) playSound(480, 0.15, 'triangle', 620);
    if (drone.shotTimer <= 0) {
      steamShot.x = drone.x + (drone.w - steamShot.w) / 2; steamShot.y = drone.y + drone.h;
      steamShot.active = true; drone.shotTimer = 180;
      playSound(320, 0.12, 'triangle', 130);
    }
  }
  if ((room === 1 || room === 2) && steamShot.active) {
    const previousBottom = steamShot.y + steamShot.h;
    steamShot.y += 4;
    if (roomPlatforms[room].some(p => !(p.hidden > 0) && previousBottom <= p.y && steamShot.y + steamShot.h >= p.y && steamShot.x + steamShot.w > p.x && steamShot.x < p.x + p.w)) steamShot.active = false;
    else if (overlaps(player, steamShot)) { hurtPlayer(steamShot.x + steamShot.w / 2); steamShot.active = false; }
    else if (steamShot.y >= 485) steamShot.active = false;
  }
  const crate = crates[room];
  if (crate.flash > 0) crate.flash--;
  if ((room < 2 || room === 4) && enemy.health > 0) {
    if (enemy.stun > 0) {
      enemy.stun--;
    } else if (room === 1) {
      if (enemy.cooldown > 0) enemy.cooldown--;
      const distance = (player.x + player.w / 2) - (enemy.x + enemy.w / 2);
      const sameHeight = Math.abs((player.y + player.h) - (enemy.y + enemy.h)) < 55;
      if (enemy.state === 'patrol' && enemy.cooldown === 0 && sameHeight && Math.abs(distance) < 180) {
        enemy.state = 'warning'; enemy.timer = 45; enemy.direction = distance < 0 ? -1 : 1;
        playSound(220, 0.18, 'square', 300);
      }
      if (enemy.state === 'warning') {
        if (--enemy.timer <= 0) { enemy.state = 'charge'; enemy.timer = 24; }
      } else if (enemy.state === 'charge') {
        enemy.x += enemy.direction * 5;
        if (--enemy.timer <= 0 || enemy.x <= 60 || enemy.x >= 866) {
          enemy.x = Math.max(60, Math.min(866, enemy.x));
          enemy.state = 'patrol'; enemy.cooldown = 120;
        }
      } else {
        enemy.x += enemy.direction * 0.8;
        if (enemy.x <= 250 || enemy.x >= 690) enemy.direction *= -1;
      }
    } else {
      enemy.x += enemy.direction * 0.8;
      if (enemy.x <= 430 || enemy.x >= 690) enemy.direction *= -1;
    }
    if (invulnerability === 0 && overlaps(player, enemy)) {
      hurtPlayer(enemy.x + enemy.w / 2);
    }
  }
  if (room === 4 && enemy.health > 0) {
    if (flowerCooldown > 0) flowerCooldown--;
    if (flowerWarning > 0) {
      flowerWarning--;
      if (flowerWarning === 0) {
        flowerShot.x = flowerDirection > 0 ? enemy.x + enemy.w : enemy.x - flowerShot.w;
        flowerShot.y = enemy.y + 10; flowerShot.direction = flowerDirection; flowerShot.active = true; flowerCooldown = 150;
        playSound(360, .15, 'triangle', 200);
      }
    } else if (flowerCooldown === 0 && Math.abs(player.y - enemy.y) < 55 && Math.abs(player.x - enemy.x) < 250) {
      flowerWarning = 45; flowerDirection = player.x < enemy.x ? -1 : 1; playSound(280, .18, 'sine', 400);
    }
  }
  if (room === 4 && flowerShot.active) {
    flowerShot.x += flowerShot.direction * 3.5;
    if (overlaps(player, flowerShot)) { flowerShot.active = false; hurtPlayer(flowerShot.x + flowerShot.w / 2); }
    else if (flowerShot.x < -flowerShot.w || flowerShot.x > canvas.width) flowerShot.active = false;
  }
  if (room >= 6 && room <= 8) for (const foe of branchEnemies) {
    if (foe.health <= 0) continue;
    const branchShot = foe.shot;
    if (foe.flash > 0) foe.flash--;
    if (foe.stun > 0) foe.stun--;
    else {
      if (foe.cooldown > 0) foe.cooldown--;
      if (room === 8) {
        foe.phase += .035; foe.x += foe.direction * .9; foe.y = foe.baseY + Math.sin(foe.phase) * 30;
        if (foe.x <= foe.patrolMin || foe.x >= foe.patrolMax) foe.direction *= -1;
      } else if (room === 7 && foe.state === 'charge') {
        foe.x += foe.direction * 4.5;
        if (--foe.timer <= 0 || foe.x <= 90 || foe.x >= 840) { foe.x = Math.max(90, Math.min(840, foe.x)); foe.state = 'idle'; foe.cooldown = 120; }
      } else if (room === 7 && foe.state === 'idle') {
        foe.x += foe.direction * .65;
        if (foe.x <= foe.patrolMin || foe.x >= foe.patrolMax) foe.direction *= -1;
      }
      if (foe.state === 'warning' && --foe.timer <= 0) {
        if (room === 7) { foe.state = 'charge'; foe.timer = 28; }
        else {
          const dx = player.x + player.w / 2 - (foe.x + foe.w / 2), dy = player.y + player.h / 2 - (foe.y + foe.h / 2);
          const length = Math.max(1, Math.hypot(dx, dy));
          Object.assign(branchShot, {x: foe.x + foe.w / 2 - 6, y: foe.y + foe.h / 2 - 6, vx: dx / length * 3.2, vy: dy / length * 3.2, life: 90, active: true});
          foe.state = 'idle'; foe.cooldown = room === 6 ? 135 : 160; playSound(320, .12, 'triangle', 180);
        }
      } else if (foe.state === 'idle' && foe.cooldown === 0 && !branchShot.active) {
        const dx = player.x + player.w / 2 - (foe.x + foe.w / 2);
        const dy = player.y + player.h / 2 - (foe.y + foe.h / 2);
        if (Math.abs(dx) < (room === 8 ? 240 : 210) && Math.abs(dy) < (room === 8 ? 150 : 55)) {
          foe.direction = dx < 0 ? -1 : 1; foe.state = 'warning'; foe.timer = 45;
          playSound(250, .12, 'triangle', 370);
        }
      }
    }
    if (overlaps(player, foe)) hurtPlayer(foe.x + foe.w / 2);
  }
  if (isForestRoom()) for (const foe of branchEnemies) {
    if (foe.health <= 0) continue;
    const fruit = forestFruit[foe.fruitType], shot = foe.shot;
    if (foe.flash > 0) foe.flash--;
    if (foe.stun > 0) { foe.stun--; continue; }
    if (foe.cooldown > 0) foe.cooldown--;
    if (foe.state === 'charge') {
      foe.x += foe.direction * (fruit.name === '發條草莓' ? 5 : fruit.name === '鐵殼梨' ? 3 : 4);
      if (--foe.timer <= 0 || foe.x <= 65 || foe.x >= 850) { foe.x = Math.max(65, Math.min(850, foe.x)); foe.state = 'idle'; foe.cooldown = 140; }
    } else if (foe.state === 'warning') {
      if (--foe.timer <= 0) {
        if (fruit.attack === 'charge') { foe.state = 'charge'; foe.timer = 22; }
        else {
          Object.assign(shot, {x: foe.x + foe.w / 2, y: foe.y + 10, vx: foe.direction * (foe.fruitType === 4 ? 2.7 : 3.6), vy: 0, life: 85, active: true});
          foe.state = 'idle'; foe.cooldown = 150;
        }
      }
    } else {
      foe.x += foe.direction * fruit.speed;
      if (foe.x <= foe.patrolMin || foe.x >= foe.patrolMax) foe.direction *= -1;
      const dx = player.x + player.w / 2 - (foe.x + foe.w / 2);
      if (foe.cooldown === 0 && !shot.active && Math.abs(dx) < 175 && Math.abs(player.y - foe.y) < 55) {
        foe.direction = dx < 0 ? -1 : 1; foe.state = 'warning'; foe.timer = fruit.name === '發條草莓' ? 35 : 50;
      }
    }
    if (overlaps(player, foe)) hurtPlayer(foe.x + foe.w / 2);
  }
  if (combatFoesHere()) for (const foe of branchEnemies) {
    const branchShot = foe.shot;
    if (!branchShot.active) continue;
    branchShot.x += branchShot.vx; branchShot.y += branchShot.vy; branchShot.life--;
    if (overlaps(player, branchShot)) { branchShot.active = false; hurtPlayer(branchShot.x + branchShot.w / 2); }
    else if (branchShot.life <= 0 || branchShot.x < -12 || branchShot.x > canvas.width || branchShot.y < -12 || branchShot.y > canvas.height) branchShot.active = false;
  }
  if (deathTimer > 0 || gameOver) { attackQueued = false; interactQueued = false; healQueued = false; return; }
  updateAerialZipline();
  updateIronSpear();
  const toolCost = equipment.red === 'piercer' ? 2 : 1;
  if (toolQueued && !isColleague() && toolAmmo >= toolCost && !toolProjectile.active) {
    const pulse = equipment.red === 'pulse', piercer = equipment.red === 'piercer';
    Object.assign(toolProjectile, {w: pulse ? 30 : 18, h: pulse ? 30 : 10,
      vx: player.facing * (pulse ? 5 : piercer ? 7 : 9), life: pulse ? 32 : piercer ? 40 : 48,
      active: true, type: equipment.red});
    toolProjectile.x = player.facing > 0 ? player.x + player.w : player.x - toolProjectile.w;
    toolProjectile.y = player.y + (player.h - toolProjectile.h) / 2;
    heroAnimation.tool=18;heroAnimation.toolType=equipment.red;heroAnimation.toolFacing=player.facing;
    toolAmmo -= toolCost; saveProgress(); playSound(pulse ? 220 : 540, .16, 'triangle', pulse ? 130 : 340);
  } else if (toolQueued && toolAmmo < toolCost) { logMessage = '工具次數不足，回休息站補充。'; logTimer = 120; }
  toolQueued=false; spearQueued=false;
  if (toolProjectile.active) {
    toolProjectile.x += toolProjectile.vx; toolProjectile.life--;
    const pulse = toolProjectile.type === 'pulse', piercer = toolProjectile.type === 'piercer';
    let hit = false;
    if(isPrisonArea())for(const guard of prisonGuards)if((!hit||pulse)&&guard.health>0&&overlaps(toolProjectile,guard)){damagePrisonGuard(guard,false);if(piercer&&guard.health>0)damagePrisonGuard(guard,false);hit=true;}
    if(isBranchArea())for(const f of branchFoes)if((!hit||pulse)&&f.health>0&&overlaps(toolProjectile,f)){damageBranchFoe(f,false);if(piercer&&f.health>0)damageBranchFoe(f,false);hit=true;}
    if(branchBossActive()&&overlaps(toolProjectile,branchBoss)){damageBranchBoss(false);if(piercer&&branchBossActive())damageBranchBoss(false);hit=true;}
    if(prisonWardenActive()&&overlaps(toolProjectile,prisonWarden)){damagePrisonWarden(false);if(piercer&&prisonWardenActive())damagePrisonWarden(false);hit=true;}
    if (room === 2 && !weakWall.broken && overlaps(toolProjectile, weakWall)) {
      toolProjectile.active = false; addSparks(weakWall.x, toolProjectile.y, '#d5b78c');
    } else {
      if ((room < 2 || room === 4) && enemy.health > 0 && overlaps(toolProjectile, enemy)) {
        damageEnemy(false); if (piercer && enemy.health > 0) damageEnemy(false); hit = true;
      }
      if (roamingEnemiesHere()) for (const foe of wildEnemies) {
        if ((!hit || pulse) && foe.health>0 && overlaps(toolProjectile,foe)) { damageWildEnemy(foe,false); if(piercer && foe.health>0) damageWildEnemy(foe,false); hit=true; }
      }
      if((!hit||pulse)&&resonanceBossActive()&&overlaps(toolProjectile,resonanceBoss)){damageResonanceBoss(false);if(piercer&&resonanceBossActive())damageResonanceBoss(false);hit=true;}
      if((!hit||pulse)&&mechanicalBossActive()&&overlaps(toolProjectile,mechanicalBoss)){damageMechanicalBoss(false);if(piercer&&mechanicalBossActive())damageMechanicalBoss(false);hit=true;}
      if((!hit||pulse)&&aerialBossVulnerable()&&overlaps(toolProjectile,aerialBoss)){damageAerialBoss(false);if(piercer&&aerialBossActive())damageAerialBoss(false);hit=true;}
      if(isAerialBossRoom()&&parryAerialBossHazards(toolProjectile))hit=true;
      if((!hit||pulse)&&citadelArenaVulnerable()&&overlaps(toolProjectile,citadelArenaBoss)){damageCitadelArenaBoss(false);if(piercer&&citadelArenaBoss.health>0)damageCitadelArenaBoss(false);hit=true;}
      if(isCitadelArena()&&parryCitadelBossHazards(toolProjectile))hit=true;
      if(room===40)for(const trap of assistantTraps){if((!hit||pulse)&&trap.health>0&&overlaps(toolProjectile,trap)){breakAssistantTrap(trap);hit=true;}}
      if((!hit||pulse)&&assistantVulnerable()&&overlaps(toolProjectile,assistantBoss)){damageAssistant(false);if(piercer&&assistantBoss.health>0)damageAssistant(false);hit=true;}
      if((!hit||pulse)&&duelistActive()&&overlaps(toolProjectile,duelist)) {damageDuelist(false);if(piercer&&duelist.health>0)damageDuelist(false);hit=true;}
    if (combatFoesHere()) for (const foe of branchEnemies) {
        if ((!hit || pulse) && foe.health > 0 && overlaps(toolProjectile, foe)) {
          damageBranchEnemy(false, foe); if (piercer && foe.health > 0) damageBranchEnemy(false, foe); hit = true;
        }
      }
      if ((!hit || pulse) && inBossRoom() && bossActive && overlaps(toolProjectile, boss)) {
        damageBoss(false); if (piercer && bossActive) damageBoss(false); hit = true;
      }
      if ((!hit || pulse) && (room === 1 || room === 2) && drone.health > 0 && overlaps(toolProjectile, drone)) {
        damageDrone(false); if (piercer && drone.health > 0) damageDrone(false); hit = true;
      }
      if ((!hit || pulse) && room === 0 && overlaps(toolProjectile, target)) { target.hits++; target.flash = 10; hit = true; }
      if (pulse) {
        for (const shot of [room === 4 ? flowerShot : null, inBossRoom() ? bossShot : null, (room === 1 || room === 2) ? steamShot : null, ...(combatFoesHere() ? branchEnemies.map(foe => foe.shot) : []), ...(roamingEnemiesHere()?wildEnemies.map(foe=>foe.shot):[]),...(sharedShotsHere()?citadelShots:[])]) {
          if (shot && shot.active && shot.parryable!==false && overlaps(toolProjectile, shot)) {
            shot.active = false; hit = true; addSparks(shot.x + shot.w / 2, shot.y + shot.h / 2, '#b5f1dd');
          }
        }
      }
      if (hit) toolProjectile.active = false;
    }
    if (toolProjectile.life <= 0 || toolProjectile.x + toolProjectile.w < 0 || toolProjectile.x > canvas.width) toolProjectile.active = false;
  }
  updateCoins();
  const direction = Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'));
  if(!aerialZiplineRide){
  if (dashCooldown > 0) dashCooldown--;
  if (direction && dashTimer === 0) player.facing = direction;
  if (dashQueued && !isColleague() && dashCooldown === 0) {
    dashFacing = player.facing; dashTimer = 10; dashCooldown = equipment.yellow === 'regulator' ? 40 : 60; playSound(150, 0.12, 'sawtooth', 310);
  }
  dashQueued = false;
  if (player.grounded) wallJumpLock = 0;
  if (dashTimer > 0) { player.vx = dashFacing * 9; dashTimer--; wallJumpLock = 0; }
  else if (wallJumpLock > 0) wallJumpLock--;
  else {
    const moveSpeed = isColleague()?3.9:(equipment.yellow === 'springboots' ? 3.9 : 3.5) * (equipment.blue === 'fortress' ? .9 : equipment.blue==='heatplate'?.95:1);
    player.vx += (direction * moveSpeed - player.vx) * .25;
  }
  if (player.grounded) coyoteTime = 6;
  else if (coyoteTime > 0) coyoteTime--;
  if (jumpQueued) jumpBuffer = 6;
  else if (jumpBuffer > 0) jumpBuffer--;
  if (jumpBuffer > 0 && coyoteTime > 0) {
    player.vy = -11.5; player.grounded = false; coyoteTime = 0; jumpBuffer = 0; variableJump = true;
    playSound(220, 0.12, 'triangle', 370);
    if (!['Space', 'ArrowUp', 'KeyW'].some(code => keys.has(code))) { player.vy = -5; variableJump = false; }
  } else if(jumpQueued&&isColleague()&&colleagueDoubleJump&&!doubleJumpUsed&&!player.grounded){player.vy=-11.5;doubleJumpUsed=true;jumpBuffer=0;variableJump=true;addSparks(player.x+15,player.y+42,'#e9dce9');playSound(440,.13,'triangle',660);
  } else if (jumpQueued && !postFall && !isColleague() && !player.grounded && wallJumpLock === 0) {
    // Only solid walls qualify: room edges, the intact shaft wall, and workshop walls.
    let wallDirection = player.x <= 1 ? -1 : player.x + player.w >= canvas.width - 1 ? 1 : 0;
    if (!wallDirection && room === 2 && !weakWall.broken && player.y < weakWall.y + weakWall.h && player.y + player.h > weakWall.y) {
      if (Math.abs(player.x + player.w - weakWall.x) <= 2) wallDirection = 1;
      else if (Math.abs(player.x - (weakWall.x + weakWall.w)) <= 2) wallDirection = -1;
    }
    if (!wallDirection && room === 8) {
      for (const wall of workshopWalls) {
        if (player.y >= wall.y + wall.h || player.y + player.h <= wall.y) continue;
        if (Math.abs(player.x + player.w - wall.x) <= 2) wallDirection = 1;
        else if (Math.abs(player.x - (wall.x + wall.w)) <= 2) wallDirection = -1;
        if (wallDirection) break;
      }
    }
    if (wallDirection) {
      player.vy = -11.5; player.vx = -wallDirection * 6; player.facing = -wallDirection;
      coyoteTime = 0; jumpBuffer = 0; variableJump = true; wallJumpLock = 10; dashTimer = 0;
      addSparks(wallDirection < 0 ? player.x : player.x + player.w, player.y + player.h / 2, '#e8c07c');
      playSound(250, .12, 'triangle', 440);
    } else if (doubleJumpUnlocked && !doubleJumpUsed) {
      player.vy = -11.5; doubleJumpUsed = true; jumpBuffer = 0; variableJump = true;
      addSparks(player.x + player.w / 2, player.y + player.h, '#a9e1d2');
      playSound(270, 0.18, 'triangle', 540);
    }
  } else if (jumpQueued && !postFall && !isColleague() && doubleJumpUnlocked && !doubleJumpUsed && !player.grounded) {
    player.vy = -11.5; doubleJumpUsed = true; jumpBuffer = 0; variableJump = true;
    addSparks(player.x + player.w / 2, player.y + player.h, '#a9e1d2');
    playSound(270, 0.18, 'triangle', 540);
  }
  jumpQueued = false;
  }else {player.vx=player.vy=0;jumpQueued=false;dashQueued=false;jumpBuffer=coyoteTime=0;}
  if (attackCooldown > 0) attackCooldown--;
  if (attackTimer > 0) attackTimer--;
  if (target.flash > 0) target.flash--;
  if(attackQueued&&isColleague()&&colleagueArtQueued&&(attackCooldown>1||colleagueArtCooldown>0||(colleagueResolve<2&&room!==137))){logMessage=colleagueArtCooldown>0?'劍技尚在收勢，請稍候。':attackCooldown>1?'連擊收勢後才能施展劍技。':'劍技需要 2 劍意；細劍命中敵人可累積。';logTimer=140;attackQueued=false;}
  if(prisonUnarmed()&&attackQueued){throwPrisonObject();attackQueued=false;}
  if (attackQueued && attackCooldown === 0) {
    colleagueResolveAwarded=false;colleagueArtActive=isColleague()&&colleagueArtQueued;
    if(colleagueArtActive){colleagueArtType=(keys.has('KeyS')||keys.has('ArrowDown'))&&!player.grounded?'dive':keys.has('KeyW')||keys.has('ArrowUp')?'rise':'thrust';if(room!==137)colleagueResolve-=2;colleagueArtCooldown=90;colleagueArtTimer=14;saveProgress();}
    attackTimer = 10;if(isColleague()){colleagueCombo=colleagueComboTimer>0?(colleagueCombo+1)%3:0;colleagueComboTimer=55;attackCooldown=colleagueCombo===2?24:18;}else attackCooldown=equipment.blue==='rotor'?17:22;attackFacing=player.facing;
    if(colleagueArtActive){attackCooldown=30;if(colleagueArtType==='thrust')player.vx=player.facing*8;else if(colleagueArtType==='rise'){player.vy=-8;player.grounded=false;coyoteTime=0;}else player.vy=10;}
    attackDown = !player.grounded && (keys.has('ArrowDown') || keys.has('KeyS'));
    attackUp = !player.grounded && !attackDown && (keys.has('ArrowUp') || keys.has('KeyW'));
    if(colleagueArtActive){attackDown=colleagueArtType==='dive';attackUp=colleagueArtType==='rise';}playSound(colleagueArtActive?640:420,0.1,'triangle',190);
    const reach=colleagueArtActive?110:isColleague()?(colleagueCombo===2?112:64):48;
    const hitbox = colleagueArtActive?colleagueArtType==='rise'?{x:player.x-20,y:player.y-80,w:70,h:100}:colleagueArtType==='dive'?{x:player.x-16,y:player.y+24,w:62,h:94}:{x:player.facing>0?player.x+player.w:player.x-110,y:player.y,w:110,h:48}:isColleague()&&colleagueCombo===2&&!attackDown&&!attackUp?{x:player.facing>0?player.x+player.w-8:player.x-112,y:player.y-10,w:120,h:64}:isColleague()&&attackDown?{x:player.facing>0?player.x+12:player.x-26,y:player.y+player.h-4,w:44,h:58}:attackDown
      ? {x: player.x + 2, y: player.y + player.h, w: player.w - 4, h: 48}
      : attackUp ? {x: player.x + 2, y: player.y - 48, w: player.w - 4, h: 48}
      : {x: player.facing > 0 ? player.x + player.w : player.x - reach, y: player.y + 6, w: reach, h: 30};
    let hit = false;
    if(isPrisonArea())for(const guard of prisonGuards)if(guard.health>0&&overlaps(hitbox,guard)){swordStrike(guard,()=>damagePrisonGuard(guard,true));hit=true;}
    if(isBranchArea())for(const f of branchFoes)if(f.health>0&&overlaps(hitbox,f)){swordStrike(f,()=>damageBranchFoe(f,true));hit=true;}
    if(branchBossActive()&&overlaps(hitbox,branchBoss)){swordStrike(branchBoss,()=>damageBranchBoss(true));hit=true;}
    if(prisonWardenActive()&&overlaps(hitbox,prisonWarden)){swordStrike(prisonWarden,()=>damagePrisonWarden(true));hit=true;}
    if(room===137&&overlaps(hitbox,cityPracticeDummy)){hit=true;cityPracticeHits++;if(attackDown)cityPracticeDownHits++;cityPracticeFlash=12;addSparks(667,440,'#e5cf92');}
    if ((room < 2 || room === 4) && enemy.health > 0 && overlaps(hitbox, enemy)) { hit = true; swordStrike(enemy,()=>damageEnemy(true)); }
    if (roamingEnemiesHere()) for (const foe of wildEnemies) {
      if (foe.health>0 && overlaps(hitbox,foe)) { hit=true; swordStrike(foe,()=>damageWildEnemy(foe,true)); }
      if (foe.shot.active && overlaps(hitbox,foe.shot)) { hit=true; foe.shot.active=false; addSparks(foe.shot.x,foe.shot.y,'#bce78f'); }
    }
    if (combatFoesHere()) for (const foe of branchEnemies) {
      if (foe.health > 0 && overlaps(hitbox, foe)) { hit = true; swordStrike(foe,()=>damageBranchEnemy(true,foe)); }
      if (foe.shot.active && overlaps(hitbox, foe.shot)) { hit = true; foe.shot.active = false; addSparks(foe.shot.x + 6, foe.shot.y + 6, '#b5f1dd'); }
    }
    if(sharedShotsHere())for(const shot of citadelShots){if(shot.active&&shot.parryable!==false&&overlaps(hitbox,shot)){shot.active=false;hit=true;addSparks(shot.x+7,shot.y+7,'#c7dca4');}}
    if(isExtraBossRoom())for(const h of mechanicalBossHazards)if(h.kind==='mirror'&&h.delay===0&&h.life>0&&overlaps(hitbox,h)){h.life=0;hit=true;addSparks(h.x,h.y,'#e7cbf2');}
    if(room===171)for(const h of resonanceHazards)if(h.kind==='note'&&h.life>0&&resonanceOnBeat()&&overlaps(hitbox,h)){h.life=0;resonanceBoss.exposed=32;resonanceBoss.vulnerable=true;hit=true;addSparks(h.x,h.y,'#e5d2a7');}
    if(resonanceBossActive()&&overlaps(hitbox,resonanceBoss)){swordStrike(resonanceBoss,()=>damageResonanceBoss(true));hit=true;}
    if(mechanicalBossActive()&&overlaps(hitbox,mechanicalBoss)){swordStrike(mechanicalBoss,()=>damageMechanicalBoss(true));hit=true;}
    if(aerialBossVulnerable()&&overlaps(hitbox,aerialBoss)){swordStrike(aerialBoss,()=>damageAerialBoss(true));hit=true;}
    if(isAerialBossRoom()&&parryAerialBossHazards(hitbox))hit=true;
    if(citadelArenaVulnerable()&&overlaps(hitbox,citadelArenaBoss)){swordStrike(citadelArenaBoss,()=>damageCitadelArenaBoss(true));hit=true;}
    if(isCitadelArena()&&parryCitadelBossHazards(hitbox))hit=true;
    if(assistantVulnerable()&&overlaps(hitbox,assistantBoss)){swordStrike(assistantBoss,()=>damageAssistant(true));hit=true;}
    if(room===40)for(const trap of assistantTraps){if(trap.health>0&&overlaps(hitbox,trap)){breakAssistantTrap(trap);hit=true;}}
    if(duelistActive()&&overlaps(hitbox,duelist)){swordStrike(duelist,()=>damageDuelist(true));hit=true;}
    if (room === 0 && hitbox.x < target.x + target.w && hitbox.x + hitbox.w > target.x && hitbox.y < target.y + target.h && hitbox.y + hitbox.h > target.y) { hit = true; target.hits++; target.flash = 10; }
    if (inBossRoom() && bossActive && overlaps(hitbox, boss)) { hit = true; swordStrike(boss,()=>damageBoss(true)); }
    if (room === 4 && flowerShot.active && overlaps(hitbox, flowerShot)) {
      hit = true; flowerShot.active = false; addSparks(flowerShot.x + 7, flowerShot.y + 7, '#b3e8a0'); playSound(430, .12, 'triangle', 600);
    }
    if (room === 27) for (let i = forestBossSeeds.length - 1; i >= 0; i--) {
      if (overlaps(hitbox, forestBossSeeds[i])) { const seed = forestBossSeeds[i]; forestBossSeeds.splice(i, 1); hit = true; addSparks(seed.x + 9, seed.y + 9, '#c6e4a4'); }
    }
    if (inBossRoom() && bossShot.active && overlaps(hitbox, bossShot)) {
      hit = true; bossShot.active = false;
      addSparks(bossShot.x + bossShot.w / 2, bossShot.y + bossShot.h / 2, '#ffd28b'); playSound(440, .13, 'triangle', 700);
    }
    if ((room === 1 || room === 2) && steamShot.active && overlaps(hitbox, steamShot)) {
      hit = true; steamShot.active = false;
      addSparks(steamShot.x + steamShot.w / 2, steamShot.y + steamShot.h / 2, '#b5f1dd');
      playSound(520, 0.13, 'triangle', 820);
    }
    if ((room === 1 || room === 2) && drone.health > 0 && overlaps(hitbox, drone)) { hit = true; swordStrike(drone,()=>damageDrone(true)); }
    if (crate.health > 0 && overlaps(hitbox, crate)) {
      crate.health--; crate.flash = 10; hit = true; playSound(150, 0.1, 'square', 90);
      if (crate.health === 0) { crate.dropped = true; dropCoins(crate.x + crate.w / 2, crate.y + 10, 2); }
    }
    const pogoTarget = attackDown?(room===34?wildPogoTargets.find(target=>player.y+player.h<=target.y+target.h&&overlaps(hitbox,target)):room===86&&player.y+player.h<=iceTowerPogo.y+iceTowerPogo.h&&overlaps(hitbox,iceTowerPogo)?iceTowerPogo:null):null;
    if (pogoTarget) { player.vy=room===86?-14.2:-12.8;player.grounded=false;variableJump=false;pogoTarget.flash=12;addSparks(pogoTarget.x+27,pogoTarget.y,'#c1edbd');playSound(330,.12,'triangle',650); }
    else if (attackDown && room === 1 && overlaps(hitbox, spring)) {
      player.vy = -15.5; player.grounded = false; variableJump = false; spring.flash = 12;
      playSound(180, 0.2, 'triangle', 620);
    } else if (attackDown && hit) { player.vy = -9; player.grounded = false; variableJump = false; }
  }
  attackQueued=false;colleagueArtQueued=colleagueArtActive=false;
  if(!aerialZiplineRide){
  const previousBottom = player.y + player.h;
  player.vy = Math.min(player.vy + .48, 12);
  const previousX = player.x;
  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x + player.vx));
  if (room === 2 && !weakWall.broken && overlaps(player, weakWall)) {
    if (dashTimer > 0) {
      weakWall.broken = true; weakWall.flash = 12; shakeTimer = 9;
      addSparks(weakWall.x + weakWall.w / 2, weakWall.y + weakWall.h / 2, '#e8c07c');
      playSound(120, .18, 'square', 60);
    } else if (previousX + player.w <= weakWall.x) { player.x = weakWall.x - player.w; player.vx = 0; }
    else if (previousX >= weakWall.x + weakWall.w) { player.x = weakWall.x + weakWall.w; player.vx = 0; }
  }
  updateSecretWall(previousX);
  if (room === 8) {
    for (const wall of workshopWalls) {
      if (!overlaps(player, wall)) continue;
      if (previousX + player.w <= wall.x) { player.x = wall.x - player.w; player.vx = 0; }
      else if (previousX >= wall.x + wall.w) { player.x = wall.x + wall.w; player.vx = 0; }
    }
  }
  player.y += player.vy;
  const wasGrounded = player.grounded, landingSpeed = player.vy;
  player.grounded = false;
  for (const p of roomPlatforms[room]) {
    if (p.hidden > 0) continue;
    if (player.vy >= 0 && previousBottom <= p.y && player.y + player.h >= p.y && player.x + player.w > p.x && player.x < p.x + p.w) {
      player.y = p.y - player.h; player.vy = 0; player.grounded = true; variableJump = false; doubleJumpUsed = false;
      if (!wasGrounded && landingSpeed > 3) {
        addSparks(player.x + player.w / 2, p.y, '#c6b69b');
        playSound(95, 0.07, 'triangle', 65);
      }
    }
  }
  }
  if(isIceTower()&&player.y+player.h>=500){hurtPlayer(player.x+15,true);if(health>0)retryIceTower('墜落了，返回本層起點。');}
  dockLavaRescue();
  if (isForestRoom() && forestHazards[room] && vent.cycle >= 120 && vent.cycle < 165 && overlaps(player, forestHazards[room])) hurtPlayer(forestHazards[room].x + forestHazards[room].w / 2);
  if (room === 7 && overlaps(player, mineSaw)) hurtPlayer(mineSaw.x + mineSaw.w / 2);
  if (room === 6 && vent.cycle >= 120 && vent.cycle < 165 && overlaps(player, branchVent)) hurtPlayer(branchVent.x + branchVent.w / 2);
  if (room === 1 && sideVent.cycle >= 150 && sideVent.cycle < 195 && overlaps(player, sideVent)) hurtPlayer(sideVent.x + sideVent.w);
  const steamActive = vent.cycle >= 120 && vent.cycle < 165;
  if (room < 2 && steamActive && overlaps(player, {x: vent.x, y: vent.y - vent.h, w: vent.w, h: vent.h})) hurtPlayer(vent.x + vent.w / 2);
  if (deathTimer > 0 || gameOver) { interactQueued = false; return; }
  if (healTimer > 0) {
    if (!player.grounded) { healTimer = 0; logMessage = healingInterrupted(); logTimer = 120; }
    else if (--healTimer === 0) {if(isColleague()){colleagueResolve-=3;colleagueHealCooldown=COLLEAGUE_HEAL_COOLDOWN;}else steam-=3;health=Math.min(playerMaxHealth(),health+1);healingGlow();saveProgress();playSound(isColleague()?660:400,.25,'sine',750);}
    else if (healTimer % 18 === 0) playSound(680, .05, 'triangle', 510);
  }
  if (room === 5 && courseRunning && overlaps(player, courseFinish)) {
    courseRunning = false; courseFinished = true;
    if (courseBestTicks === null || courseTicks < courseBestTicks) courseBestTicks = courseTicks;
    const reward = !courseRewardClaimed;
    if (reward) { courseRewardClaimed = true; money = Math.min(999999, money + 25); }
    saveProgress(); logMessage = reward ? '跑酷完成！獲得 25 枚齒輪幣。' : '跑酷完成！按 T 可再次挑戰。'; logTimer = 240;
    playSound(420, .35, 'triangle', 820);
  }
  if (room===34 && !wildPogoFinished && overlaps(player,wildPogoGoal)) {
    wildPogoFinished=true;
    if(!wildPogoRewardClaimed) {wildPogoRewardClaimed=true;money=Math.min(999999,money+15);saveProgress();logMessage='下劈試煉完成！獲得 15 枚齒輪幣。';}
    else logMessage='下劈試煉完成！按 T 可以再次挑戰。';
    logTimer=220;playSound(500,.25,'triangle',800);
  }
  if(room===34 && !wildPogoFinished && wildPogoTargets.some(target=>overlaps(player,target))) {startPogoRun('碰到齒輪了；在落下前下劈，讓身體反彈。');return;}
  if (room===32 && !wildCheckpoint.activated && overlaps(player,wildCheckpoint)) {wildCheckpoint.activated=true;activeCheckpoint='wild';if(health < playerMaxHealth())healingGlow();health = playerMaxHealth();saveProgress();logMessage='獵者營地休息站已啟動。';logTimer=180;}
  if (room === 18 && !forestBossKey && overlaps(player, forestKeyCard)) { forestBossKey = true; saveProgress(); logMessage = '取得果核王房卡！森林深處的大門可以開啟了。'; logTimer = 240; playSound(420, .25, 'triangle', 720); }
  if (room === 19 && !forestCheckpoint.activated && overlaps(player, forestCheckpoint)) { forestCheckpoint.activated = true; activeCheckpoint = 'forest'; if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); logMessage = '果園休息站已啟動，生命已恢復。'; logTimer = 180; saveProgress(); playSound(390, .22, 'sine', 700); }
  if (room === 10 && !townCheckpoint.activated && overlaps(player, townCheckpoint)) { townCheckpoint.activated = true; activeCheckpoint = 'town'; if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); logMessage = '鐘樓鎮休息站已啟動，生命已恢復。'; logTimer = 180; saveProgress(); playSound(390, .22, 'sine', 700); }
  if (room === 4 && !greenhouseCheckpoint.activated && overlaps(player, greenhouseCheckpoint)) { greenhouseCheckpoint.activated = true; activeCheckpoint = 'greenhouse'; if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); toolAmmo = toolsUsable() ? 4 : 0; logMessage = !toolsUsable() ? '溫室休息站已啟動，生命已恢復；工具仍然損壞。' : '溫室休息站已啟動，生命與工具已恢復。'; logTimer = 180; saveProgress(); playSound(390, 0.22, 'sine', 700); }
  if (room === 2 && !elevatorCheckpoint.activated && overlaps(player, elevatorCheckpoint)) { elevatorCheckpoint.activated = true; activeCheckpoint = 'elevator'; if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); toolAmmo = toolsUsable() ? 4 : 0; logMessage = !toolsUsable() ? '升降機井休息站已啟動，生命已恢復；工具仍然損壞。' : '升降機井休息站已啟動，生命與工具已恢復。'; logTimer = 180; saveProgress(); playSound(390, 0.22, 'sine', 700); }
  if (room === 0 && !checkpoint.activated && overlaps(player, checkpoint)) { checkpoint.activated = true; activeCheckpoint = 'boiler'; if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); toolAmmo = toolsUsable() ? 4 : 0; logMessage = !toolsUsable() ? '鍋爐室休息站已啟動，生命已恢復；工具仍然損壞。' : '鍋爐室休息站已啟動，生命與工具已恢復。'; logTimer = 180; saveProgress(); playSound(390, 0.22, 'sine', 700); }
  if (crate.dropped && health < playerMaxHealth() && overlaps(player, crate)) { health++; crate.dropped = false; healingGlow(); playSound(500, 0.16, 'sine', 750); }
  if (room === 2 && steamCanister.available && steam < 3 && overlaps(player, steamCanister)) { steam++; steamCanister.available = false; logMessage = '取得蒸汽補給。'; logTimer = 120; playSound(300, .18, 'sine', 520); }
  if (!isColleague() && room === 1 && supply.available && health < playerMaxHealth() && overlaps(player, supply)) { health++; supply.available = false; healingGlow(); playSound(500, 0.16, 'sine', 750); }
  if (!isColleague() && repair.available && health < playerMaxHealth() && overlaps(player, repair)) { health++; repair.available = false; healingGlow(); playSound(500, 0.16, 'sine', 750); }
  if (room === 1 && !postFall && !doubleJumpUnlocked && overlaps(player, jumpUpgrade)) {
    doubleJumpUnlocked = true; saveProgress(); logMessage = '獲得蒸汽雙躍！空中可再按一次跳躍。'; logTimer = 240;
    playSound(360, 0.3, 'sine', 780);
  }
  collectAntiques();
  for (const gear of memoryGears) {
    if (gear.room === room && !gear.collected && overlaps(player, !isColleague()&&equipment.yellow === 'magnet' ? {x: gear.x - 24, y: gear.y - 24, w: gear.w + 48, h: gear.h + 48} : gear)) {
      gear.collected = true; saveProgress();
      logMessage = '取得記憶齒輪（' + memoryGears.filter(item => item.collected).length + ' / ' + memoryGears.length + '）'; logTimer = 150;
      playSound(560, 0.18, 'sine', 840);
    }
  }
  if (room === 0 && !coreCollected && overlaps(player, core)) { coreCollected = true; saveProgress(); playSound(350, 0.3, 'sine', 700); }
  // Walking into the workshop's right edge also exits, so a mistimed E press
  // cannot leave the player stranded at the doorway.
  if (room === 8 && player.x >= canvas.width - player.w - 1 && direction > 0) {
    changeRoom(7); interactQueued = false; return;
  }
  if(isDockRoom())dockSideCaches.forEach((cache,i)=>{if(room===cache.room&&!dockSideLoot[i]&&overlaps(player,cache)){dockSideLoot[i]=true;money=Math.min(999999,money+cache.reward);steam=3;saveProgress();logMessage='找到岔路補給箱！獲得 '+cache.reward+' 枚齒輪幣，蒸汽已補滿。';logTimer=220;playSound(440,.25,'triangle',660);}});
  if(isCitadelRoom())updateCitadelPickups();
  if(isAerialRoom())updateAerialPickups();
  if (interactQueued) {
    if(nearbyStation()&&toolsUsable())toolAmmo=4;
    if(secretPassageInteract()){}
    else if(bossRematchRoom===room){logMessage='戰鬥回憶中，按 T 退出後可交談或離開。';logTimer=160;}
    else if(room===10&&Math.abs(player.x+15-604)<44&&player.y+player.h>420){openTownShop({id:'antique'});antiqueStory=-1;antiquePage=0;}
    else if(readExplorationLog()){}
    else if(isCitadelArena())interactCitadelArena();
    else if(isCitadelGauntlet())interactCitadelGauntlet();
    else if(isCitadelRoom())interactCitadel();
    else if(isAerialRoom())interactAerial();
    else if(isMainCity())interactMainCity();
    else if(isUnderworld())interactUnderworld();
    else if(isMechanicalRoom())interactMechanicalCity();
    else if(isPrisonArea())interactPrison();
    else if(isFrontier())interactFrontier();
    else if(isBranchArea())interactBranchArea();
    else if(isResonanceArea())interactResonance();
    else if(isExtraBossRoom()){if(mechanicalBossActive()){logMessage='擊敗 Boss 後才能離開鐘庭。';logTimer=160;}else if(overlaps(player,exitDoor)){changeRoom(mechanicalBossSpec().parent);Object.assign(player,{x:820,y:443,vx:0,vy:0,grounded:true});}}
    else if(isIceRoute())interactIceRoute();
    else if(room===39&&overlaps(player,citadelMainLift))beginCitadelLift(43);
    else if(dockSideGates[room]&&overlaps(player,dockSideGates[room]))changeRoom(dockSideGates[room].target);
    else if(dockSideReturns[room]&&overlaps(player,dockSideReturns[room]))changeRoom(dockSideReturns[room].target);
    else if(room===41&&overlaps(player,exitDoor))changeRoom(37);
    else if(room===41&&overlaps(player,door))changeRoom(38);
    else if(room===42&&overlaps(player,exitDoor))changeRoom(38);
    else if(room===42&&overlaps(player,door))changeRoom(39);
    else if(room===36&&overlaps(player,{x:blacksmith.x-25,y:blacksmith.y,w:92,h:54}))talkToBlacksmith();
    else if(room===39&&overlaps(player,assistantGate)){
      if(smithQuestStage===0){logMessage='鑄造間的門被鎖住了。先去墜落廢塢找鐵匠，接取任務 1。';logTimer=240;}
      else changeRoom(40);
    }
    else if(room===40&&overlaps(player,exitDoor)){
      if(assistantActive()){logMessage='先讓助手停下來，鑄造間的門才會打開。';logTimer=180;}
      else changeRoom(39);
    }
    else if(room===40&&overlaps(player,door)){logMessage='右側被熔爐堵住了，從左側返回舊泵房。';logTimer=180;}
    else if(room===40&&smithQuestStage===3&&Math.abs(player.x-assistantBoss.x)<100){openTownShop({id:'assistant'});townNotice='助手：「謝謝你阻止了我……需要補給嗎？也請替我向師傅報平安。」';}
    else if(room===36&&smithQuestStage===4&&Math.abs(player.x-635)<35){openTownShop({id:'assistant'});townNotice='助手：「我已經好多了。修理包和蒸汽罐都在這裡。」';}
    else if(room===36&&nearbyStation()?.id==='dock'){
      if(health<playerMaxHealth())healingGlow();health=playerMaxHealth();activeCheckpoint='dock';saveProgress();logMessage='廢塢休息站：修復完畢，同伴正在燈旁休息。';logTimer=180;
    }
    else if(room===36&&!citadelEntered&&Math.abs(player.x-505)<85)beginCoworkerRepair();
    else if(room===39&&overlaps(player,{x:dockLever.x-25,y:dockLever.y,w:80,h:55})){
      if(!dockShortcut){dockShortcut=true;saveProgress();playSound(220,.4,'triangle',440);}
      logMessage='回程升降梯已通電！從右側搭乘，或回去找同伴。';logTimer=240;
    }
    else if(isDockRoom()&&overlaps(player,exitDoor)){
      if(room===36){logMessage='上方已被坍塌的地板封死，得從熔塢尋找出路。';logTimer=180;}
      else changeRoom(room-1);
    }
    else if(isDockRoom()&&overlaps(player,door)){
      if(room<39)changeRoom(room+1);
      else if(dockShortcut)changeRoom(35);
      else {logMessage='先啟動旁邊的供電拉桿。';logTimer=180;}
    }
    else if(room===29 && overlaps(player,{x:wildAltar1.x-18,y:wildAltar1.y-5,w:wildAltar1.w+36,h:wildAltar1.h+5})) {
      if(altar1Claimed) logMessage='祭壇 1 的祝福已獲得；按 V 使用鐵之矛。';
      else {altar1Claimed=true;health=playerMaxHealth();steam=3;healingGlow();saveProgress();logMessage='祭壇 1：生命上限 +1，獲得鐵之矛！按 V 投出鐵鍊長矛。';playSound(330,.4,'triangle',660);}
      logTimer=240;
    }
    else if (room === 12 && overlaps(player, seedGate)) {
      if (forestSeedPlanted && farewellStage > farewellLines.length) changeRoom(28);
      else { logMessage = '這條通路尚未長出來，先找到並種下生命種子。'; logTimer = 180; }
    }
    else if (room === 12 && overlaps(player, {x: seedSoil.x - 25, y: seedSoil.y - 10, w: seedSoil.w + 50, h: seedSoil.h + 10})) {
      if (forestSeedPlanted) logMessage = '生命之樹已長成，高處的路已經開啟。';
      else if (!forestSeedOwned) logMessage = '這裡可以種下生命種子；先擊敗森林深處的果核機械王。';
      else { forestSeedOwned = false; forestSeedPlanted = true; farewellStage = 1; townChildX = Math.max(60, player.x - 55); player.vx = 0; keys.clear(); logTimer = 0; saveProgress(); logMessage = '種子發芽了。'; playSound(420, .35, 'triangle', 750); }
      logTimer = 220;
    }
    else if(room===32 && nearbyStation()?.id==='wild') {if(health < playerMaxHealth())healingGlow();health = playerMaxHealth();activeCheckpoint='wild';saveProgress();logMessage='營地休息完畢，重生點已更新。';logTimer=180;}
    else if(room===35 && duelistDefeated && !dockEntered && Math.abs(player.x-duelist.x)<100) {logMessage='主角：「先別動。你的核心還能修好……我會想辦法。」';logTimer=220;}
    else if(room===31 && overlaps(player,wildPogoGate)) changeRoom(34);
    else if(isWildRoom() && overlaps(player,exitDoor)) {
      if((room===33&&!wildGauntletCleared)||duelistActive()) {logMessage=room===35?'先讓她停下來，再離開這裡。':'三波車輪戰結束後才能離開。';logTimer=180;}
      else changeRoom(room===35?33:room===34?31:room===28?12:room-1);
    }
    else if(isWildRoom() && overlaps(player,door)) {
      if(room===33) {if(wildGauntletCleared)changeRoom(35);else {logMessage='擊退三波敵人，守住哨道！';logTimer=180;}}
      else if(room===35) {if(dockShortcut)changeRoom(39);else {logMessage=dockEntered?'回程升降梯尚未通電，可從休息站傳送回廢塢。':'躲開她的突刺，再尋找反擊機會。';logTimer=180;}}
      else if(room===34) {logMessage='完成試煉後從左側返回，或按 T 重試。';logTimer=180;}
      else changeRoom(room+1);
    }
    else if (room === 10 && overlaps(player, forestGate)) {
      if (familyStage >= 8) changeRoom(12);
      else { logMessage = '先和小孩回家，休息後再前往水果森林。'; logTimer = 180; }
    }
    else if (room === 19 && forestCheckpoint.activated && nearbyStation()?.id === 'forest') { if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); activeCheckpoint = 'forest'; saveProgress(); logMessage = '果園休息站：生命已恢復。'; logTimer = 180; }
    else if (isForestRoom() && overlaps(player, exitDoor)) changeRoom(room === 12 ? 10 : room - 1);
    else if (isForestRoom() && overlaps(player, door)) {
      if (room < 21) changeRoom(room + 1);
      else if (forestBossKey) changeRoom(27);
      else { logMessage = '需要果核王房卡，先在森林裡尋找。'; logTimer = 180; }
    }
    else if (room === 27 && overlaps(player, exitDoor)) {
      if (bossActive) { logMessage = '擊敗果核機械王後才能離開！'; logTimer = 150; }
      else changeRoom(21);
    }
    else if (room === 10 && townCheckpoint.activated && nearbyStation()?.id === 'town') { if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); activeCheckpoint = 'town'; saveProgress(); logMessage = '鐘樓鎮休息站：生命已恢復，重生點已更新。'; logTimer = 180; playSound(390, .22, 'sine', 700); }
    else if (room === 10 && player.x + player.w > 875 && player.y + player.h > 405) changeRoom(11);
    else if (room === 11 && overlaps(player, exitDoor)) changeRoom(10);
    else if (room === 11 && familyStage === 8 && Math.abs(player.x + player.w / 2 - 475) < 175 && player.y + player.h > 420) {
      logMessage = '主角：「……好多了。昨晚，謝了。」'; logTimer = 240;
    }
    else if (room === 11 && Math.abs(player.x + player.w / 2 - 475) < 175 && player.y + player.h > 420 && familyStage < 6) {
      const lines = [
        '媽媽：「你受損得很嚴重，今晚就在這裡休息吧。」',
        '爸爸：「外面天色不早了，先住一晚，明天再說。」',
        '主角：「不必了。我還有事要做，不能留下。」',
        '小孩：「可是你連站都站不穩……真的沒關係嗎？」',
        '小孩：「等等！你怎麼了？爸爸、媽媽！」'
      ];
      logMessage = lines[Math.max(0, familyStage - 1)]; logTimer = 240;
      familyStage = Math.min(6, familyStage + 1);
      if (familyStage === 6) { keys.clear(); player.vx = 0; player.vy = 0; attackTimer = 0; attackQueued = false; dashQueued = false; toolQueued=false; spearQueued=false; }
      saveProgress();
    }
    else if (room === 10 && townShops.some(townShopNear)) openTownShop(townShops.find(townShopNear));
    else if (room === 10 && Math.abs(player.x - townChildX) < 70 && player.y + player.h > 420) { logMessage = reunionStage > reunionLines.length ? '小孩：「見到你我好開心！要不要再逛逛鐘樓鎮？」' : '小孩：「鎮上有雜貨、服飾，還有我最喜歡的抓娃娃屋！」'; logTimer = 200; }
    else if (room === 9 && overlaps(player, door)) changeRoom(10);
    else if (room === 10 && overlaps(player, exitDoor)) changeRoom(9);
    else if (room === 9 && overlaps(player, {x: child.x - 55, y: child.y - 10, w: child.w + 110, h: child.h + 10})) {
      const conversation = [
        '小孩：「你終於醒了！你的機械零件好像壞了……」',
        '主角：「……只是零件而已。我還能走。」',
        '小孩：「可是剛才好大一聲，我以為你——」',
        '主角：「你有受傷嗎？這裡不安全，離廢墟遠一點。」',
        '小孩：「我沒事！前面就是鐘樓鎮，我帶你去吧。」'
      ];
      logMessage = conversation[childConversation]; logTimer = 240;
      if (childConversation < conversation.length - 1) { childConversation++; saveProgress(); }
    }
    else if (room === 0 && overlaps(player, branchDoor)) changeRoom(6);
    else if (room === 6 && nearBranchReturnDoor()) changeRoom(0);
    else if (room === 7 && nearBranchReturnDoor()) changeRoom(6);
    else if (room === 8 && nearBranchReturnDoor()) changeRoom(7);
    else if (room === 6 && overlaps(player, exitDoor)) changeRoom(7);
    else if (room === 7 && overlaps(player, exitDoor)) changeRoom(8);
    else if (room === 1 && (reactorPowered || (enemy.health === 0 && controlSwitch.active)) && overlaps(player, goal)) {
      reactorPowered = true; saveProgress(); changeRoom(2);
    }
    else if (room === 2 && overlaps(player, elevatorGoal)) changeRoom(3);
    else if (room === 3 && overlaps(player, arenaExit)) {
      if (bossDefeated && !bossActive) changeRoom(4);
      else { logMessage = '先擊敗蒸汽守衛！'; logTimer = 180; }
    }
    else if (room === 4 && overlaps(player, door)) changeRoom(5);
    else if (room === 5 && overlaps(player, exitDoor)) changeRoom(4);
    else if (room === 4 && !postFall && overlaps(player, greenhouseGoal)) { won = true; endingTime = 0; playSound(450, 0.4, 'triangle', 900); }
    else if (room === 4 && overlaps(player, exitDoor)) changeRoom(3);
    else if (room === 3 && overlaps(player, exitDoor)) changeRoom(2);
    else if (room === 2 && overlaps(player, exitDoor)) changeRoom(1);
    else if (room === 1 && overlaps(player, {x: controlSwitch.x - 15, y: controlSwitch.y - 10, w: controlSwitch.w + 30, h: controlSwitch.h + 10})) {
      if (!controlSwitch.active) { controlSwitch.active = true; playSound(280, 0.2, 'triangle', 560); }
      logMessage = '蒸汽開關已啟動。'; logTimer = 150;
    }
    else if (room === 0 && overlaps(player, {x: merchant.x - 15, y: merchant.y, w: merchant.w + 30, h: merchant.h})) { shopOpen = true; shopNotice = ''; keys.clear(); jumpQueued = false; attackQueued = false; dashQueued = false; toolQueued=false; spearQueued=false; }
    else if (room === 0 && coreCollected && overlaps(player, door)) changeRoom(1);
    else if (room === 1 && overlaps(player, exitDoor)) changeRoom(0);
    else if (room === 4 && greenhouseCheckpoint.activated && overlaps(player, {x: greenhouseCheckpoint.x - 20, y: greenhouseCheckpoint.y, w: greenhouseCheckpoint.w + 40, h: greenhouseCheckpoint.h})) {
      if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); toolAmmo = toolsUsable() ? 4 : 0; activeCheckpoint = 'greenhouse'; saveProgress(); logMessage = !toolsUsable() ? '溫室休息站：生命已恢復，工具仍然損壞。' : '溫室休息站：生命與工具已恢復，重生點已更新。'; logTimer = 180; playSound(390, 0.22, 'sine', 700);
    }
    else if (room === 2 && elevatorCheckpoint.activated && overlaps(player, {x: elevatorCheckpoint.x - 20, y: elevatorCheckpoint.y, w: elevatorCheckpoint.w + 40, h: elevatorCheckpoint.h})) {
      if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); toolAmmo = toolsUsable() ? 4 : 0; activeCheckpoint = 'elevator'; saveProgress(); logMessage = !toolsUsable() ? '升降機井休息站：生命已恢復，工具仍然損壞。' : '升降機井休息站：生命與工具已恢復，重生點已更新。'; logTimer = 180; playSound(390, 0.22, 'sine', 700);
    }
    else if (room === 0 && checkpoint.activated && overlaps(player, {x: checkpoint.x - 20, y: checkpoint.y, w: checkpoint.w + 40, h: checkpoint.h})) {
      if (health < playerMaxHealth()) healingGlow(); health = playerMaxHealth(); toolAmmo = toolsUsable() ? 4 : 0; activeCheckpoint = 'boiler'; saveProgress(); logMessage = !toolsUsable() ? '鍋爐室休息站：生命已恢復，工具仍然損壞。' : '鍋爐室休息站：生命與工具已恢復，重生點已更新。'; logTimer = 180;
      playSound(390, 0.22, 'sine', 700);
    }
    else {
      const availableLogs = room === 0 ? [logs[room], secretLog] : room === 2 ? [logs[room], shaftLog] : room === 3 || room >= 5 ? [] : [logs[room]];
      const log = availableLogs.find(item => overlaps(player, {x: item.x - 30, y: item.y - 15, w: item.w + 60, h: item.h + 15}));
      if (log) { logMessage = log.text; logTimer = 300; if (!log.read) { log.read = true; saveProgress(); } playSound(450, 0.12, 'sine', 600); }
    }
  }
  interactQueued = false;
  if (player.y > canvas.height + 100) {
    if(room===34) startPogoRun('掉落了，回到起點重試；下劈時按住 S。');
    else if (room === 5) startCourse('掉落了，回到起點再試一次。');
    else { player.x = 90; player.y = 420; player.vx = 0; player.vy = 0; }
  }
}
function drawGear(x, y, radius, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = '#716047';
  for (let i = 0; i < 12; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 6); ctx.fillRect(radius - 5, -5, 12, 10); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#30332f'; ctx.beginPath(); ctx.arc(0, 0, radius * .68, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#716047'; ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * Math.PI / 2) * radius * .72, Math.sin(i * Math.PI / 2) * radius * .72); ctx.stroke();
  }
  ctx.fillStyle = '#9c8259'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
// Draw the robot as separate parts so the same pieces scatter and reassemble.
function drawRobotFragments(spread){ClockworkNPC.drawFragments(ctx,isColleague()?'colleague':'protagonist',spread,{time:heroAnimation.clock,reviving:respawnTimer>0,facing:player.facing,unarmed:prisonUnarmed(),...wardrobeAppearance()});}
function drawRepairWrench(){
 const elapsed=coworkerRepairTimer>0?120-coworkerRepairTimer:HEAL_DURATION-healTimer,progress=coworkerRepairTimer>0?elapsed/120:elapsed/HEAL_DURATION;
 ctx.save();ctx.translate(15,23);ctx.scale(player.facing,1);
 // Open the service plate, tighten the core, and close it as the channel completes.
 ctx.fillStyle='#293f46';ctx.fillRect(-6,-10,12,18);ctx.strokeStyle='#c4b082';ctx.lineWidth=1.2;ctx.strokeRect(-6,-10,12,18);ctx.save();ctx.translate(-6,-10);ctx.rotate(-Math.sin(progress*Math.PI)*.7);ctx.fillStyle='#7c9390';ctx.fillRect(-10,0,9,17);ctx.strokeRect(-10,0,9,17);ctx.restore();
 ctx.save();ctx.translate(0,-2);ctx.rotate(elapsed*.055);ctx.fillStyle='#b9a575';ctx.beginPath();ctx.arc(0,0,4,0,Math.PI*2);ctx.fill();for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);ctx.fillRect(3,-1,3,2);ctx.restore();}ctx.restore();ctx.strokeStyle='#dfbd85';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-3,-7);ctx.lineTo(1,-3);ctx.lineTo(-1,1);ctx.stroke();
 ctx.save();ctx.translate(0,-2);ctx.rotate(-.35+Math.sin(elapsed*.3)*.4);ctx.strokeStyle='#d8e3d9';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-7,9);ctx.lineTo(5,-4);ctx.stroke();ctx.beginPath();ctx.arc(7,-6,4,-2.7,1.9);ctx.stroke();ctx.fillStyle='#8fa89d';ctx.fillRect(-9,7,5,5);ctx.restore();
 if(Math.floor(elapsed/5)%2===0){ctx.fillStyle='#f3ce82';for(let i=0;i<3;i++)ctx.fillRect(5+i*3,-5-i*4,2,2);}
 ctx.restore();
}
function drawToolAction(){
 if(heroAnimation.tool<=0||isColleague()||deathTimer>0||respawnTimer>0||gameOver)return;
 const age=18-heroAnimation.tool,type=heroAnimation.toolType,recoil=Math.sin(Math.min(1,age/8)*Math.PI)*3;
 ctx.save();ctx.translate(player.x+15,player.y+18);ctx.scale(heroAnimation.toolFacing,1);ctx.translate(22-recoil,0);ctx.fillStyle='#455c61';ctx.fillRect(-5,-5,15,10);ctx.fillStyle='#c1a16c';ctx.fillRect(-3,-6,4,12);ctx.fillStyle='#bbdcd4';ctx.fillRect(3,-3,12,6);
 if(type==='piercer'){ctx.strokeStyle='#bfe8d2';ctx.lineWidth=1.5;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(3+i*4,0,2.5,6,0,0,Math.PI*2);ctx.stroke();}}
 if(type==='pulse'){ctx.fillStyle='#d8b27c';ctx.beginPath();ctx.arc(10,0,6,0,Math.PI*2);ctx.fill();}
 if(age<6){ctx.fillStyle='rgba(229,239,206,'+(.8-age*.12)+')';ctx.beginPath();ctx.moveTo(14,-4);ctx.lineTo(27-age,0);ctx.lineTo(14,4);ctx.fill();}
 ctx.fillStyle='rgba(184,221,214,'+(.4*(1-age/18))+')';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-8-i*3,-5-age*.5-i*3,2+i*.6,0,Math.PI*2);ctx.fill();}ctx.restore();
}
function drawToolProjectile(){
 if(!toolProjectile.active)return;const p=toolProjectile,dir=Math.sign(p.vx)||1,cx=p.x+p.w/2,cy=p.y+p.h/2;
 ctx.save();ctx.translate(cx,cy);ctx.scale(dir,1);
 if(p.type==='pulse'){ctx.fillStyle='rgba(230,177,118,.23)';ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ecc58f';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,11+Math.sin(p.life*.6)*2,0,Math.PI*2);ctx.stroke();ctx.save();ctx.scale(.65,.65);drawGear(0,0,12,p.life*.15);ctx.restore();ctx.fillStyle='#f5e1af';ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();}
 else{ctx.strokeStyle=p.type==='piercer'?'#a9e5d8':'#dae6de';ctx.lineWidth=p.type==='piercer'?3:1.5;ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(6,0);ctx.stroke();ctx.fillStyle='#eef4df';ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-1,-4);ctx.lineTo(-1,4);ctx.closePath();ctx.fill();if(p.type==='piercer'){ctx.strokeStyle='#e5c28b';for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(-5-i*5,0,3,5,0,0,Math.PI*2);ctx.stroke();}}}
 ctx.restore();
}
function drawHealingEffects(){
 if(healTimer<=0&&healGlowTimer<=0)return;const female=isColleague(),progress=healTimer>0?1-healTimer/healingDuration():1,t=heroAnimation.clock,color=female?'#d8b9e8':'#a9e7ca';
 ctx.save();ctx.globalAlpha=1;ctx.translate(player.x+15,player.y+24);ctx.strokeStyle=color;ctx.lineWidth=1.5;
 if(healTimer>0){
  if(female){ctx.save();ctx.scale(player.facing,1);const length=30*(1-Math.min(1,progress*4));ctx.strokeStyle='#b99b7e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(9,3);ctx.stroke();ctx.strokeStyle='#eef0e3';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(9,3);ctx.lineTo(9+length,3);ctx.stroke();ctx.fillStyle='#c9bbc9';ctx.fillRect(3,0,6,5);ctx.restore();}
  const breathe=Math.sin(progress*Math.PI*3)*2;ctx.strokeStyle=color;ctx.globalAlpha=.45+progress*.35;ctx.beginPath();ctx.arc(0,-2,17+breathe,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);ctx.stroke();
  for(let i=0;i<5;i++){const a=i*Math.PI*.4+t*.035,r=25-progress*9;ctx.fillStyle=color;ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r-2,1.2,0,Math.PI*2);ctx.fill();}
  if(!female){ctx.fillStyle='rgba(176,217,207,.25)';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-15-i*3,-15-(t*.4+i*9)%27,3+i,0,Math.PI*2);ctx.fill();}}
 }else{const end=1-healGlowTimer/36;ctx.globalAlpha=1-end;ctx.beginPath();ctx.ellipse(0,16,12+end*27,4+end*6,0,0,Math.PI*2);ctx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.fillStyle=color;ctx.beginPath();ctx.arc(Math.cos(a)*(10+end*20),-4+Math.sin(a)*(10+end*20),1.5,0,Math.PI*2);ctx.fill();}}
 ctx.restore();
}

function drawCrow(x,y,flap=0){
  ctx.save();ctx.translate(x,y);ctx.fillStyle='#182b39';ctx.beginPath();ctx.ellipse(0,0,8,4,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-2,0);ctx.lineTo(-17,-9-Math.sin(flap)*7);ctx.lineTo(-9,4);ctx.moveTo(2,0);ctx.lineTo(17,-9+Math.sin(flap)*7);ctx.lineTo(9,4);ctx.fill();ctx.fillStyle='#becfdd';ctx.fillRect(6,-2,3,2);ctx.fillStyle='#7b9cb4';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(15,2);ctx.lineTo(9,3);ctx.fill();ctx.restore();
}
function drawCitadelEnemyDetails(foe){
  const x=foe.x,y=foe.y;ctx.strokeStyle='#d4c498';ctx.lineWidth=3;
  if(foe.type===0){
    const shieldX=x+17+foe.direction*23;ctx.fillStyle='#4d665b';ctx.fillRect(x+4,y+9,27,25);ctx.fillStyle='#c4b17c';ctx.beginPath();ctx.ellipse(shieldX,y+23,10,20,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=foe.state==='guard'?'#f5d58b':'#829a78';ctx.stroke();ctx.fillStyle='#5a6f5b';ctx.fillRect(shieldX-4,y+10,8,25);
    if(foe.state==='guard'){ctx.textAlign='center';ctx.fillStyle='#f3d594';ctx.font='12px sans-serif';ctx.fillText('舉盾 → 衝撞',Math.max(100,Math.min(860,x+17)),y-32);}
  }else if(foe.type===1){
    ctx.fillStyle='#8e794d';ctx.fillRect(x+2,y+5,30,34);ctx.fillStyle='#d7cc9b';ctx.beginPath();ctx.arc(x+17,y+18,12,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#36483c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+17,y+9);ctx.lineTo(x+17,y+18);ctx.lineTo(x+23,y+21);ctx.stroke();ctx.fillStyle='#a0b877';ctx.fillRect(x+12,y-8,10,12);
  }else if(foe.type===2){
    ctx.fillStyle='#7c7896';ctx.beginPath();ctx.moveTo(x+3,y+2);ctx.lineTo(x+31,y+2);ctx.lineTo(x+37,y+31);ctx.lineTo(x-3,y+31);ctx.closePath();ctx.fill();ctx.fillStyle='#b4d493';ctx.beginPath();ctx.arc(x+17,y+20,7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#9da6b7';ctx.lineWidth=3;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(x+17+side*15,y+10);ctx.lineTo(x+17+side*42,y-7+Math.sin(ambientTime*.25)*8);ctx.lineTo(x+17+side*32,y+18);ctx.stroke();}
  }else if(foe.type===3){
    ctx.fillStyle='#975333';ctx.fillRect(x+1,y+8,32,27);ctx.fillStyle='#deb16c';ctx.fillRect(x+5,y,25,13);ctx.fillStyle='#bce187';ctx.fillRect(x+12,y+5,12,4);ctx.strokeStyle='#c5c0a0';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+18,y+24);ctx.lineTo(x+17+foe.direction*30,y+4);ctx.stroke();ctx.fillStyle='#e5a36b';ctx.beginPath();ctx.arc(x+17+foe.direction*30,y+4,12,-Math.PI/2,Math.PI/2);ctx.fill();
  }else if(foe.type===4){
    ctx.fillStyle='#33465f';ctx.beginPath();ctx.moveTo(x+17,y-9);ctx.lineTo(x-5,y+38);ctx.lineTo(x+17,y+31);ctx.lineTo(x+40,y+38);ctx.closePath();ctx.fill();ctx.fillStyle='#a4bc9d';ctx.fillRect(x+8,y+7,18,12);ctx.fillStyle='#bded84';ctx.fillRect(x+10,y+10,12,4);ctx.strokeStyle='#8facc3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+36,y+4);ctx.lineTo(x+36,y+39);ctx.stroke();drawCrow(x+36,y,ambientTime*.18);ctx.fillStyle='#c8ef8d';ctx.fillRect(x+40,y-2,4,3);
  }else if(foe.type===5){
    ctx.fillStyle='#7b432e';ctx.fillRect(x-6,y+7,19,29);ctx.fillStyle='#e0a45b';ctx.fillRect(x-1,y+12,7,16);ctx.fillStyle='#a46b42';ctx.fillRect(x+6,y+9,25,25);ctx.fillStyle='#bfca9c';ctx.fillRect(x+8,y,21,14);ctx.fillStyle='#bef18a';ctx.fillRect(x+13,y+5,11,4);ctx.strokeStyle='#b5bca4';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x+17,y+23);ctx.lineTo(x+17+foe.direction*27,y+20);ctx.stroke();
  }else{
    ctx.fillStyle='#344964';ctx.beginPath();ctx.moveTo(x+17,y-6);ctx.lineTo(x-6,y+37);ctx.lineTo(x+17,y+28);ctx.lineTo(x+39,y+37);ctx.closePath();ctx.fill();ctx.fillStyle='#b1c4bd';ctx.fillRect(x+8,y+5,20,13);ctx.fillStyle='#c8ec8d';ctx.fillRect(x+11,y+9,10,4);ctx.strokeStyle='#c5dce4';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+17+foe.direction*25,y+24,12,-1.4,1.4);ctx.stroke();
  }
  if(foe.state==='warning'||foe.state==='burst'){
    ctx.textAlign='center';ctx.fillStyle='#ecce8f';ctx.font='12px sans-serif';ctx.fillText(foe.type===1?'報時三連射':foe.type===3?'迴旋火斧':foe.type===4?'失控羽影':foe.type===5?'蓄力噴焰':foe.type===6?'折返羽刃':'扇形鳴波',Math.max(100,Math.min(860,x+17)),y-32);ctx.strokeStyle='rgba(214,232,157,.55)';ctx.lineWidth=1;ctx.setLineDash([4,5]);if(foe.type===5)ctx.strokeRect(foe.direction>0?x+34:x-135,y-5,135,45);else{ctx.beginPath();ctx.moveTo(x+17,y+20);ctx.lineTo(foe.targetX,foe.targetY);ctx.stroke();}ctx.setLineDash([]);
  }
}
function drawFactionNpc(npc,index){drawDistinctNpc(index?'raven':'flame',npc.x+npc.w/2,npc.y+npc.h);if(index)drawCrow(npc.x-22,npc.y-5,ambientTime*.15);ctx.textAlign='center';ctx.fillStyle=index?'#c5dbea':'#f1bd83';ctx.font='13px sans-serif';ctx.fillText('E '+npc.name,npc.x+npc.w/2,npc.y-(index?34:48));}
function drawCitadelProjectiles(){
  for(const shot of citadelShots){
    if(!shot.active)continue;ctx.strokeStyle='#92b0b3';ctx.lineWidth=2;
    if(shot.kind==='jet'){ctx.fillStyle='rgba(240,153,58,.7)';ctx.fillRect(shot.x,shot.y,shot.w,shot.h);ctx.fillStyle='#ffe4a1';for(let i=0;i<6;i++)ctx.fillRect(shot.x+8+i*21,shot.y+12+(i%2)*7,13,18);}
    else if(shot.kind==='returnFeather'||shot.kind==='frostNeedle'){ctx.save();ctx.translate(shot.x+9,shot.y+4);ctx.rotate(Math.atan2(shot.vy,shot.vx));ctx.fillStyle='#c9dfe9';ctx.beginPath();ctx.moveTo(-9,-4);ctx.lineTo(11,0);ctx.lineTo(-9,4);ctx.closePath();ctx.fill();ctx.restore();}
    else if(shot.kind==='corvid'){drawCrow(shot.x+11,shot.y+7,ambientTime*.25);ctx.fillStyle='#bde881';ctx.fillRect(shot.x+15,shot.y+3,4,3);}
    else if(shot.kind==='chime'){ctx.beginPath();ctx.arc(shot.x+7,shot.y+7,7,0,Math.PI*2);ctx.stroke();}
    else {ctx.save();ctx.translate(shot.x+7,shot.y+7);ctx.rotate(ambientTime*.1);ctx.fillStyle=shot.kind==='axe'?'#eda264':'#d3e9a3';ctx.fillRect(-6,-6,12,12);if(shot.kind==='axe'){ctx.fillStyle='#c0c7ac';ctx.fillRect(-2,-14,4,28);ctx.beginPath();ctx.arc(0,-6,13,0,Math.PI);ctx.fill();}ctx.restore();}
  }
}
function drawCitadelChallengeBackdrop(){
  const fire=citadelChallengeSpec().kind==='flame',bg=ctx.createLinearGradient(0,0,0,540);bg.addColorStop(0,fire?'#281c22':'#142436');bg.addColorStop(1,fire?'#70432e':'#3e5664');ctx.fillStyle=bg;ctx.fillRect(0,0,960,540);
  for(const x of [90,830]){ctx.fillStyle=fire?'#40322d':'#233a4a';ctx.fillRect(x,105,40,380);ctx.strokeStyle=fire?'#a77b51':'#6b8ca0';ctx.lineWidth=4;ctx.strokeRect(x,105,40,380);}
  ctx.fillStyle=fire?'#51392c':'#263d4d';ctx.fillRect(330,165,300,320);ctx.strokeStyle=fire?'#bc8b58':'#a0bccb';ctx.lineWidth=5;ctx.strokeRect(330,165,300,320);
  if(fire){ctx.fillStyle='#a45d32';ctx.fillRect(370,240,220,200);ctx.fillStyle='#e9a657';for(let i=0;i<6;i++)ctx.fillRect(390+i*30,275+(i%2)*25,12,140-(i%2)*25);}
  else{ctx.strokeStyle='#708fa8';ctx.beginPath();ctx.arc(480,300,100,Math.PI,0);ctx.stroke();for(let i=0;i<4;i++)drawCrow(395+i*57,270+(i%2)*30,ambientTime*.08+i);}
  ctx.fillStyle=fire?'#ac774a':'#91b1bc';ctx.textAlign='center';ctx.font='16px sans-serif';ctx.fillText(isCitadelArena()?citadelArenaSpec().roomName:citadelChallengeSpec().name,480,156);
}
function drawCitadelChallengeActors(){
  const locked=isCitadelArena()?citadelArenaActive():citadelGauntletActive(),fire=citadelChallengeSpec().kind==='flame';
  ctx.fillStyle='#263a3b';ctx.fillRect(5,405,48,80);ctx.strokeStyle=fire?'#d2a372':'#b5cfdd';ctx.lineWidth=3;ctx.strokeRect(5,405,48,80);ctx.textAlign='left';ctx.fillStyle='#e6d6b5';ctx.font='13px sans-serif';ctx.fillText(locked?'戰鬥中封鎖':'E 返回主線',8,393);
  if(locked)for(let y=412;y<480;y+=16){ctx.beginPath();ctx.moveTo(8,y);ctx.lineTo(50,y+12);ctx.stroke();}
  if(isCitadelGauntlet()){
    drawCitadelProjectiles();ctx.textAlign='center';ctx.fillStyle='#ead6ab';ctx.font='20px sans-serif';ctx.fillText(locked?'第 '+gauntletWave+' / 3 波'+(gauntletWait>0?' · 準備迎戰':' · 剩餘 '+wildEnemies.filter(e=>e.health>0).length+' 名'):'三波完成 · 出口已開放',480,225);
    if(gauntletWait>0)for(const enemy of citadelGauntletSpecs[room-65].waves[gauntletWave-1]){ctx.strokeStyle='#b8d38d';ctx.lineWidth=2;ctx.strokeRect(enemy.x-7,enemy.type===2?275:442,48,43);}return;
  }
  for(const h of citadelBossHazards){
    if(!h.active)continue;
    if(h.delay>0){ctx.strokeStyle=fire?'#f1bf79':'#c2ddeb';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.strokeRect(h.x,h.kind==='column'?h.y:465,h.w,h.kind==='column'?h.h:20);ctx.setLineDash([]);continue;}
    if(['raven','orbitBird','weave'].includes(h.kind)){drawCrow(h.x+12,h.y+8,ambientTime*.3);ctx.fillStyle='#c3e3ef';ctx.fillRect(h.x+15,h.y+3,4,3);}
    else if(h.kind==='feather'){ctx.save();ctx.translate(h.x+8,h.y+5);ctx.rotate(Math.atan2(h.vy,h.vx));ctx.fillStyle='#c1dcea';ctx.beginPath();ctx.moveTo(-9,-3);ctx.lineTo(10,0);ctx.lineTo(-9,4);ctx.closePath();ctx.fill();ctx.restore();}
    else {ctx.fillStyle=fire?'rgba(248,156,67,.75)':'rgba(170,215,235,.7)';ctx.fillRect(h.x,h.y,h.w,h.h);ctx.fillStyle=fire?'#ffdc89':'#e0f3f6';ctx.fillRect(h.x+h.w*.35,h.y+5,h.w*.3,h.h-5);}
  }
  const b=citadelArenaBoss,defeated=citadelBossDefeated[room-63]&&bossRematchRoom!==room;if(b.state==='blink'){ctx.strokeStyle='#c6dfeb';ctx.lineWidth=3;ctx.beginPath();ctx.arc(b.blinkX+24,450,35,0,Math.PI*2);ctx.stroke();return;}
  ctx.save();ctx.translate(b.x+b.w/2,b.y);ctx.scale(b.direction*(fire?1.3:1),fire?1.3:1);
  if(fire){
    ctx.fillStyle=b.flash?'#fff0c9':'#995a36';ctx.fillRect(-34,21,68,53);ctx.fillStyle='#61483a';ctx.fillRect(-25,4,50,25);ctx.fillStyle='#e9b270';ctx.fillRect(-20,12,40,9);ctx.fillStyle=defeated?'#aec9a3':'#d9ec88';ctx.fillRect(-15,35,30,22);
    ctx.fillStyle='#d7a259';ctx.beginPath();ctx.moveTo(-31,6);ctx.lineTo(-27,-15);ctx.lineTo(-13,-2);ctx.lineTo(0,-20);ctx.lineTo(13,-2);ctx.lineTo(27,-15);ctx.lineTo(31,6);ctx.fill();
    ctx.fillStyle='#443c32';ctx.fillRect(-29,73,20,15);ctx.fillRect(9,73,20,15);ctx.strokeStyle='#a8a48b';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(28,37);ctx.lineTo(55,b.move==='slam'&&b.state==='warning'?0:58);ctx.stroke();ctx.fillStyle='#b7a678';ctx.fillRect(39,b.move==='slam'&&b.state==='warning'?-12:46,39,25);
  }else{
    ctx.fillStyle=b.flash?'#e9f6fa':'#283b54';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(-30,57);ctx.lineTo(-14,49);ctx.lineTo(-3,66);ctx.lineTo(9,52);ctx.lineTo(31,60);ctx.closePath();ctx.fill();ctx.fillStyle='#a4bac5';ctx.fillRect(-12,9,24,19);ctx.fillStyle='#c6edcf';ctx.fillRect(-10,14,20,5);ctx.fillStyle='#8bacc1';ctx.beginPath();ctx.moveTo(12,13);ctx.lineTo(29,24);ctx.lineTo(8,23);ctx.fill();ctx.strokeStyle='#a9c4d5';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(15,33);ctx.lineTo(39,24);ctx.stroke();
    if(!defeated)for(let i=0;i<3;i++)drawCrow(-40+i*40,-20+Math.sin(ambientTime*.06+i)*8,ambientTime*.2+i);
  }
  ctx.restore();ctx.textAlign='center';ctx.fillStyle=fire?'#f1d097':'#d2e8f0';ctx.font='15px sans-serif';
  if(defeated)ctx.fillText('核心已平穩 · 靠近按 E 交談',480,232);
  else if(['warning','breath'].includes(b.state))ctx.fillText({slam:b.phase===2?'三重熔錘震波！':'熔錘震波！',breath:'爐口吐焰',magma:'熔池蔓延',flock:'鎖定鴉群',perch:'環鴉旋舞',murmur:'羽潮穿梭'}[b.move]||'',480,214);
  else if(fire&&b.phase===2&&citadelBossHazards.some(h=>h.active&&h.delay>0))ctx.fillText(b.move==='magma'?'第二段熔池即將蔓延！':'餘震',480,214);
  if(b.state==='diveTell'){ctx.strokeStyle='#c2ddeb';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.strokeRect(b.targetX-45,260,90,225);ctx.setLineDash([]);}
}
function drawCitadelArenaIntro(){
  const spec=citadelArenaSpec();ctx.fillStyle='rgba(19,24,28,.97)';ctx.fillRect(90,335,780,175);ctx.strokeStyle=spec.kind==='flame'?'#c6a16d':'#94b8ce';ctx.lineWidth=2;ctx.strokeRect(90,335,780,175);ctx.textAlign='center';ctx.fillStyle='#ecd5ac';ctx.font='bold 22px sans-serif';ctx.fillText(spec.name,480,375);ctx.font='18px sans-serif';ctx.fillText(spec.lines[citadelArenaIntroIndex],480,430);ctx.font='14px sans-serif';ctx.fillText('按 E 繼續',480,485);
}
function drawCitadelArenaHealth(){
  const spec=citadelArenaSpec(),b=citadelArenaBoss;ctx.textAlign='center';ctx.font='bold 15px sans-serif';ctx.fillStyle='#e7d8b3';ctx.fillText(spec.name+(b.phase===2?' · 輻射過載':''),480,115);ctx.fillStyle='#343f3b';ctx.fillRect(300,122,360,14);ctx.fillStyle=spec.kind==='flame'?'#d48d56':'#9bbaca';ctx.fillRect(303,125,354*b.health/b.maxHealth,8);
}
function drawCitadelBackdrop(){
  const zone=citadelZones[room-43],district=citadelDistricts[zone.district],faction=citadelFactionIds[room-43];
  const sky=ctx.createLinearGradient(0,0,0,540);sky.addColorStop(0,district.sky);sky.addColorStop(1,district.floor);ctx.fillStyle=sky;ctx.fillRect(0,0,960,540);
  for(let layer=0;layer<2;layer++)for(let i=0;i<8;i++){
    const x=i*145-35+layer*35,top=130+(i*47+zone.district*30)%160-layer*35,w=layer?88:115;ctx.fillStyle=layer?'#203139':'#15242f';ctx.fillRect(x,top,w,485-top);
    ctx.fillStyle=layer?'#455253':'#2c424c';ctx.beginPath();ctx.moveTo(x-7,top);ctx.lineTo(x+w/2,top-55-(i%2)*20);ctx.lineTo(x+w+7,top);ctx.fill();
    for(let row=0;row<4;row++)for(let col=0;col<2;col++){ctx.fillStyle=(i+row+col)%3===0?district.light:'#31444a';ctx.fillRect(x+18+col*38,top+25+row*48,12,22);}
    if(i%3===1){ctx.strokeStyle='#9aa897';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x+w/2,top+27,20,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(x+w/2,top+27);ctx.lineTo(x+w/2+12,top+20);ctx.moveTo(x+w/2,top+27);ctx.lineTo(x+w/2-4,top+12);ctx.stroke();}
  }
  ctx.strokeStyle='#81908b';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,300);ctx.lineTo(960,300);ctx.stroke();ctx.fillStyle='rgba(177,204,195,.07)';for(let i=0;i<3;i++)ctx.fillRect(0,330+i*42,960,17);
  for(let i=0;i<2;i++){
    const x=100+i*705,id=faction==='neutral'?(i?'raven':'flame'):faction,color=citadelFactions[id].color;
    ctx.fillStyle=id==='flame'?'#713e2d':'#30465c';ctx.beginPath();ctx.moveTo(x,135);ctx.lineTo(x+58,135);ctx.lineTo(x+58,235);ctx.lineTo(x+28,220);ctx.lineTo(x,244);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
    if(id==='flame'){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x+15,197);ctx.lineTo(x+21,164);ctx.lineTo(x+32,179);ctx.lineTo(x+42,159);ctx.lineTo(x+46,197);ctx.closePath();ctx.fill();}
    else drawCrow(x+29,185,0);
  }
  if(faction==='flame'){ctx.fillStyle='#c67c47';for(let i=0;i<16;i++)ctx.fillRect((i*73+ambientTime*.25)%960,480-(i*51+ambientTime*.6)%300,2,3);}
  if(faction==='raven'){ctx.strokeStyle='rgba(187,213,230,.18)';ctx.lineWidth=1;for(let i=0;i<30;i++){const x=(i*43+ambientTime*.15)%960,y=(i*37+ambientTime*2)%485;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+12);ctx.stroke();}for(let i=0;i<3;i++)drawCrow(240+i*190+Math.sin(ambientTime*.01+i)*35,250+i*20,ambientTime*.15+i);}
  if(zone.district===2){ctx.strokeStyle='rgba(144,183,153,.22)';ctx.lineWidth=6;for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(i*230,345,130,Math.PI,0);ctx.stroke();}}
  if(zone.district===3){ctx.strokeStyle='rgba(180,158,199,.2)';ctx.lineWidth=12;ctx.beginPath();ctx.arc(480,330,170,0,Math.PI*2);ctx.stroke();}
  ctx.fillStyle='#304944';ctx.fillRect(0,505,960,35);ctx.fillStyle='#7ba58c';for(let x=0;x<960;x+=16)ctx.fillRect(x,503+Math.sin(x*.03+ambientTime*.05)*2,16,3);
}
function drawCitadelActors(){
  const zone=citadelZones[room-43],faction=citadelFactions[citadelFactionIds[room-43]];
  drawCitadelProjectiles();
  ctx.textAlign='left';ctx.fillStyle=faction.color;ctx.font='13px sans-serif';ctx.fillText(faction.name+' · '+citadelDistricts[zone.district].name,24,125);
  const gate=(box,label,color='#acbdae')=>{ctx.fillStyle='#273c3d';ctx.fillRect(box.x,box.y,box.w,box.h);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(box.x,box.y,box.w,box.h);ctx.textAlign='center';ctx.fillStyle=color;ctx.font='12px sans-serif';ctx.fillText(label,Math.max(80,Math.min(875,box.x+box.w/2)),box.y-(box===citadelDownGate?40:12));};
  if(citadelNeighbor('left')!==null||room===43)gate({x:5,y:405,w:48,h:80},room===43?'E 升降梯回熔塢':'E 左行');
  if(room===62)gate({x:907,y:405,w:46,h:80},citadelSurveyed?'E 第 6 區 · 霜汽天軌':'啟動觀測台後開啟','#b9dbe5');
  if(citadelNeighbor('right')!==null)gate({x:907,y:405,w:46,h:80},'E 右行');
  for(const challenge of [...citadelArenaSpecs,...citadelGauntletSpecs])if(challenge.parent===room)gate(challenge.gate,'E '+(challenge.room<65?'Boss · ':'車輪戰 · ')+challenge.name,challenge.kind==='flame'?'#e6ad79':'#b6d3e5');
  const up=citadelNeighbor('up'),down=citadelNeighbor('down');
  if(up!==null)gate(citadelUpGate,'E 上行 · '+citadelZones[up-43].name,'#a7cfe1');
  if(down!==null)gate(citadelDownGate,'E 下行 · '+citadelZones[down-43].name,'#a7cfe1');
  for(const platform of zone.platforms)if(platform.citadelLift){ctx.strokeStyle='#9eaca4';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(platform.x+15,0);ctx.lineTo(platform.x+15,platform.y);ctx.moveTo(platform.x+platform.w-15,0);ctx.lineTo(platform.x+platform.w-15,platform.y);ctx.stroke();}
  const station=citadelCheckpoints.find(c=>c.room===room);
  if(station){const s=station.station;ctx.fillStyle='#516b61';ctx.fillRect(s.x,s.y,s.w,s.h);ctx.fillStyle=s.activated?'#b9e8cd':'#a79a70';ctx.fillRect(s.x+7,s.y+11,18,22);ctx.textAlign='center';ctx.fillStyle='#e7dfbd';ctx.font='13px sans-serif';ctx.fillText(s.activated?'E 休息 · G 傳送':'休息站',s.x+16,s.y-12);}
  if(room===(citadelCheckpoints[1].station.activated?51:43)){drawDockCompanion(550,431,true);ctx.textAlign='center';ctx.fillStyle='#dfc6c2';ctx.font='12px sans-serif';ctx.fillText('E 女同事 · 已修復',550,415);}
  factionNpcs.forEach((n,i)=>{if(n.room===room)drawFactionNpc(n,i);});
  const relay=citadelRelayRooms.indexOf(room);
  if(relay>=0||room===62){const active=relay>=0?citadelRelays[relay]:citadelSurveyed;ctx.fillStyle='#596a62';ctx.fillRect(citadelConsole.x,citadelConsole.y,citadelConsole.w,citadelConsole.h);ctx.fillStyle=active?'#cced9a':'#c09559';ctx.fillRect(citadelConsole.x+7,citadelConsole.y+10,21,20);ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#e5dfb8';ctx.fillText(active?'已啟動':room===62?'E 啟動觀測台':'E 配電裝置',citadelConsole.x+17,citadelConsole.y-14);}
  citadelCaches.forEach((cache,i)=>{if(cache.room!==room)return;ctx.fillStyle=citadelLoot[i]?'#53675c':'#a89765';ctx.fillRect(cache.x,cache.y+5,cache.w,25);ctx.fillStyle='#d2dfb5';ctx.fillRect(cache.x+10,cache.y+10,6,10);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(citadelLoot[i]?'補給已領取':'巨城補給',cache.x+13,cache.y-8);});
  if(!citadelSafeRooms.includes(room)&&zone.layout===3){const active=wildTicks%210;ctx.strokeStyle='#d5c28a';ctx.lineWidth=2;if(active>=100&&active<135)ctx.strokeRect(550,400,40,85);if(active>=135&&active<180){ctx.fillStyle='rgba(180,224,164,.65)';ctx.fillRect(550,400,40,85);}}
}
function drawCitadelMap(){
  ctx.fillStyle='rgba(14,23,29,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e3d7b0';ctx.font='bold 25px sans-serif';ctx.fillText('區域 5 · 沉鐘巨城',480,42);
  const known=id=>visitedRooms[id]||citadelSurveyed||factionTalkCounts[1]>0;
  const point=id=>({x:25+((id-43)%5)*185,y:82+Math.floor((id-43)/5)*70});ctx.lineWidth=2;
  for(const [a,b] of citadelEdges){if(!known(a)||!known(b))continue;const p=point(a),q=point(b);ctx.strokeStyle=visitedRooms[a]&&visitedRooms[b]?'#95a995':'#485e69';ctx.beginPath();ctx.moveTo(p.x+82,p.y+25);ctx.lineTo(q.x+82,q.y+25);ctx.stroke();}
  citadelZones.forEach((zone,i)=>{
    const id=43+i;if(!known(id))return;const p=point(id),faction=citadelFactions[citadelFactionIds[i]],visited=visitedRooms[id];ctx.fillStyle=room===id?'#5e6957':visited?'#263d41':'#1b2b36';ctx.fillRect(p.x,p.y,164,52);ctx.strokeStyle=faction.color;ctx.lineWidth=room===id?3:1;ctx.strokeRect(p.x,p.y,164,52);ctx.fillStyle=visited?'#e4ddbe':'#849da5';ctx.font='14px sans-serif';ctx.fillText(zone.name,p.x+82,p.y+21);ctx.font='11px sans-serif';const relay=citadelRelayRooms.indexOf(id),station=citadelCheckpoints.find(c=>c.room===id);ctx.fillText(station?(station.station.activated?'休息傳送站':'休息站'):relay>=0?(citadelRelays[relay]?'配電已啟動':'配電裝置'):id===62?'巨鐘觀測台':faction.name,p.x+82,p.y+42);
  });
  [...citadelArenaSpecs,...citadelGauntletSpecs].forEach((spec,i)=>{
    if(!known(spec.parent)&&!visitedRooms[spec.room])return;const x=25+i*232,y=374,done=i<2?citadelBossDefeated[i]:citadelGauntletCleared[i-2];ctx.fillStyle=room===spec.room?'#596b61':'#293b42';ctx.fillRect(x,y,210,72);ctx.strokeStyle=spec.kind==='flame'?'#e0a878':'#afcfe2';ctx.lineWidth=room===spec.room?3:1;ctx.strokeRect(x,y,210,72);ctx.fillStyle='#e6d7b5';ctx.font='15px sans-serif';ctx.fillText(spec.name,x+105,y+21);ctx.font='12px sans-serif';ctx.fillText(citadelNames[spec.parent-43]+'高處',x+105,y+43);ctx.fillStyle=done?'#c3dfa5':'#b7c7d0';ctx.fillText(done?'已完成':i<2?'Boss 房間':'三波車輪戰',x+105,y+61);
  });
  ctx.fillStyle='#d5c69e';ctx.font='14px sans-serif';ctx.fillText('探索 '+citadelZones.filter((_,i)=>visitedRooms[43+i]).length+'/20 · 配電 '+citadelRelays.filter(Boolean).length+'/3 · Boss '+citadelBossDefeated.filter(Boolean).length+'/2 · 車輪戰 '+citadelGauntletCleared.filter(Boolean).length+'/2',480,477);
  ctx.fillStyle='#aebdb9';ctx.fillText('橘框：火焰派 · 藍框：烏鴉派 · 暗色房間仍需親自前往。',480,502);ctx.fillText('Tab 關閉地圖 · J 查看派系與巨城紀錄',480,527);
}
function drawCitadelJournal(){
  ctx.fillStyle='rgba(16,24,30,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e6d7ad';ctx.font='bold 25px sans-serif';ctx.fillText('沉鐘巨城 · 派系與旅程',480,68);
  ctx.font='18px sans-serif';ctx.fillStyle='#ebb27f';ctx.fillText('火焰派：脾氣暴躁，據守爐街與配電塔。',480,135);ctx.fillStyle='#c0d6e7';ctx.fillText('烏鴉派：友善冷靜，能操縱烏鴉。',480,182);
  ctx.fillStyle='#d3cbb6';ctx.fillText('兩派爭鬥多年，鐘城留下了燒痕與斷裂的旗幟。',480,230);ctx.font='16px sans-serif';ctx.fillText('焰鑄在發條集市，霧羽在舊城休息所。靠近按 E 交談。',480,283);
  ctx.fillText('啟動東部配電塔、中央繼電室、西部動力井，抵達巨鐘觀測台。',480,337);ctx.fillStyle='#cce1b4';ctx.fillText('配電進度：'+citadelRelays.filter(Boolean).length+'/3 · '+(citadelSurveyed?'觀測台已啟動':'觀測台尚未啟動'),480,384);
  ctx.fillStyle='#aebdb9';ctx.font='14px sans-serif';ctx.fillText('Boss '+citadelBossDefeated.filter(Boolean).length+'/2 · 車輪戰 '+citadelGauntletCleared.filter(Boolean).length+'/2 · 高處入口已標示於地圖。',480,425);ctx.fillText('三座休息站可存檔、更換裝備與傳送。',480,460);ctx.fillText('按 J / Esc 關閉',480,497);
}
function drawCitadelLift(){
  ctx.fillStyle='#14222c';ctx.fillRect(0,0,960,540);ctx.strokeStyle='#61776e';ctx.lineWidth=12;
  for(let i=0;i<6;i++){const y=((i*145+(citadelLiftTarget===43?-1:1)*citadelLiftTick*6)%870+870)%870-160;ctx.strokeRect(240,y,480,95);}
  const cabinY=235+Math.sin(citadelLiftTick*.04)*3;ctx.fillStyle='#3e5551';ctx.fillRect(350,cabinY-45,260,145);ctx.strokeStyle='#c3b184';ctx.lineWidth=5;ctx.strokeRect(350,cabinY-45,260,145);
  ctx.strokeStyle='#8da092';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(400,0);ctx.lineTo(400,cabinY-45);ctx.moveTo(560,0);ctx.lineTo(560,cabinY-45);ctx.stroke();
  drawRobotCompanion(440,cabinY+34);drawDockCompanion(525,cabinY+22,true);
  ctx.textAlign='center';ctx.fillStyle='#e5d2a5';ctx.font='23px sans-serif';ctx.fillText(citadelLiftTarget===43?'兩人一同前往沉鐘巨城……':'升降梯返回地下熔塢……',480,425);ctx.font='15px sans-serif';ctx.fillStyle='#b2c9c4';ctx.fillText('修好的核心，在升降梯裡發出平穩的低鳴。',480,470);
  if(paused)ctx.fillText('已暫停 · Esc 繼續',480,505);
}
function drawDockBackdrop(){
  const bg=ctx.createLinearGradient(0,0,0,540);bg.addColorStop(0,'#151b23');bg.addColorStop(.6,'#34272b');bg.addColorStop(1,'#8c422d');ctx.fillStyle=bg;ctx.fillRect(0,0,960,540);
  // Layered gantries, riveted pipes and distant furnace mouths.
  for(let i=0;i<7;i++){
    const x=i*155-30;ctx.fillStyle='#20232a';ctx.fillRect(x,90+(i%2)*40,80,395);
    ctx.strokeStyle='#454046';ctx.lineWidth=7;ctx.strokeRect(x+9,115,62,370);
    ctx.beginPath();ctx.moveTo(x+10,210);ctx.lineTo(x+70,280);ctx.moveTo(x+70,280);ctx.lineTo(x+10,350);ctx.stroke();
    ctx.fillStyle='#ad5d35';ctx.fillRect(x+28,350,30,100);ctx.fillStyle='#e7974e';ctx.fillRect(x+35,375,7,60);
  }
  ctx.fillStyle='#191c22';ctx.fillRect(0,145,960,19);ctx.fillRect(0,280,960,10);
  for(let i=0;i<5;i++){
    const x=95+i*195;ctx.strokeStyle='#807366';ctx.lineWidth=2;
    for(let y=0;y<210+(i%2)*90;y+=13){ctx.beginPath();ctx.ellipse(x,y,4,7,0,0,Math.PI*2);ctx.stroke();}
    ctx.strokeStyle='#514743';ctx.lineWidth=8;ctx.beginPath();ctx.arc(x,232+(i%2)*90,27,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#96714f';ctx.lineWidth=3;for(let a=0;a<4;a++){const angle=ambientTime*.008+a*Math.PI/2;ctx.beginPath();ctx.moveTo(x,232+(i%2)*90);ctx.lineTo(x+Math.cos(angle)*25,232+(i%2)*90+Math.sin(angle)*25);ctx.stroke();}
  }
  if(room===37||room===38){
    ctx.fillStyle='#b94925';ctx.fillRect(0,500,960,40);ctx.fillStyle='#f6a34d';
    for(let x=0;x<960;x+=12)ctx.fillRect(x,499+Math.sin(x*.03+ambientTime*.06)*3,12,5);
    ctx.fillStyle='rgba(236,105,42,.13)';ctx.fillRect(0,445,960,55);
  }
  for(let i=0;i<22;i++){const x=(i*83+ambientTime*.18)%960,y=490-(i*59+ambientTime*.35)%370;ctx.fillStyle=i%3?'#bb7844':'#ffcb72';ctx.fillRect(x,y,2,3);}
  if(room===40){ctx.fillStyle='#383b31';ctx.fillRect(350,185,260,290);ctx.strokeStyle='#8d825b';ctx.lineWidth=9;ctx.strokeRect(350,185,260,290);ctx.fillStyle='#1b2921';ctx.beginPath();ctx.arc(480,310,85,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#738357';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle='rgba(166,208,95,.15)';ctx.beginPath();ctx.arc(480,310,68,0,Math.PI*2);ctx.fill();}
  if(room===41){ctx.fillStyle='rgba(41,115,139,.24)';ctx.fillRect(0,110,960,375);ctx.strokeStyle='#6a9d9e';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(40,240);ctx.lineTo(890,240);ctx.lineTo(890,470);ctx.stroke();ctx.fillStyle='#4d9caa';ctx.fillRect(290,502,90,38);}
  if(room===42){ctx.fillStyle='rgba(129,117,78,.32)';for(let i=0;i<7;i++){ctx.fillRect(30+i*139,410-(i%3)*33,70,75+(i%3)*33);ctx.strokeStyle='#9c8a60';ctx.lineWidth=2;ctx.strokeRect(30+i*139,410-(i%3)*33,70,75+(i%3)*33);}}
}
function drawDockCompanion(x,y,falling=false){ClockworkNPC.drawAvatar(ctx,'colleague',x,y+54,{time:ambientTime,distance:Math.abs(player.x+15-x),playerX:player.x+15,talking:logTimer>0&&Math.abs(player.x-x)<100,...wardrobeAppearance('colleague')});}
function drawRecoveredAssistant(x,y){drawDistinctNpc('assistant',x,y+47);}
function drawBlacksmith(){
  const x=blacksmith.x,y=blacksmith.y;
  ctx.fillStyle='#46352e';ctx.fillRect(x+48,y-42,77,96);ctx.fillStyle='#b45a2e';ctx.fillRect(x+59,y-25,56,52);
  ctx.fillStyle='#ecb45e';for(let i=0;i<4;i++)ctx.fillRect(x+65+i*11,y-7+Math.sin(ambientTime*.11+i)*6,6,27);
  drawDistinctNpc('smith',x+20,485);ctx.fillStyle='#697871';ctx.fillRect(x+53,y+33,42,10);ctx.fillRect(x+65,y+43,15,11);
  ctx.textAlign='center';ctx.font='14px sans-serif';ctx.fillStyle='#f0ce97';ctx.fillText(smithQuestStage===0?'E 鐵匠 · 任務 1':smithQuestStage===3?'E 回報任務 1':'E 與鐵匠交談',x+20,y-48);
  if(smithQuestStage===4){drawRecoveredAssistant(635,438);ctx.fillStyle='#d2dfbd';ctx.font='12px sans-serif';if(assistantToolRepairTicks===0)ctx.fillText('E 助手補給店',635,423);}
}
function drawAssistantBoss(){
  const b=assistantBoss;
  ctx.fillStyle='#27292d';ctx.fillRect(25,405,40,80);ctx.strokeStyle=assistantActive()?'#9c7356':'#b8bc9a';ctx.lineWidth=3;ctx.strokeRect(25,405,40,80);
  ctx.textAlign='left';ctx.fillStyle='#dbc7a3';ctx.font='13px sans-serif';ctx.fillText(assistantActive()?'戰鬥中封鎖':'E 返回舊泵房',25,392);
  if(assistantActive())for(let y=412;y<483;y+=15){ctx.beginPath();ctx.moveTo(27,y);ctx.lineTo(63,y+12);ctx.stroke();}
  for(const trap of assistantTraps){
    if(trap.health<=0)continue;
    const radius=trap.armed?27:12;ctx.save();ctx.translate(trap.cx,trap.cy);ctx.rotate(ambientTime*.04);
    ctx.fillStyle=trap.armed?'#ae925a':'#6b7564';ctx.beginPath();
    for(let i=0;i<20;i++){const angle=i*Math.PI/10,r=i%2?radius*.65:radius;const x=Math.cos(angle)*r,y=Math.sin(angle)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.closePath();ctx.fill();
    ctx.fillStyle='#c6ef94';ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.restore();
    if(!trap.armed){ctx.strokeStyle='#e3b471';ctx.lineWidth=2;ctx.beginPath();ctx.arc(trap.cx,trap.cy,17,-Math.PI/2,-Math.PI/2+Math.PI*2*trap.ticks/trap.delay);ctx.stroke();}
  }
  for(const spike of assistantSpikes){
    if(spike.saw&&spike.active){drawGear(spike.x+spike.w/2,spike.y+spike.h/2,spike.h/2,ambientTime*.18);continue;}if(spike.active){ctx.fillStyle='#b7c4a1';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(spike.x+i*12,485);ctx.lineTo(spike.x+i*12+6,421+(i%2)*11);ctx.lineTo(spike.x+i*12+12,485);ctx.fill();}}
    else{ctx.strokeStyle='#e8ba79';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(spike.x+18,481,25,5,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#dca76a';for(let i=0;i<3;i++)ctx.fillRect(spike.x+i*13,465-Math.sin(ambientTime*.2+i)*4,3,3);}
  }
  if(smithQuestStage>=4&&bossRematchRoom!==room)return;
  if(b.state==='burrow'||b.state==='eruptionTell'){
    ctx.strokeStyle='#e3bb7b';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(b.state==='eruptionTell'?b.targetX+33:b.x+33,480,49,8,0,0,Math.PI*2);ctx.stroke();
    ctx.textAlign='center';ctx.fillStyle='#f2cc8f';ctx.font='15px sans-serif';ctx.fillText(b.state==='eruptionTell'?'鑽地突襲！':'助手潛入地底……',b.x+33,445);return;
  }
  const defeated=smithQuestStage>=3&&bossRematchRoom!==room,y=b.y+(defeated?23:0),h=defeated?40:b.h;
  ctx.save();ctx.translate(b.x+33,y);ctx.scale(b.direction,1);
  ctx.fillStyle='rgba(175,229,99,.12)';ctx.beginPath();ctx.ellipse(0,h/2,47,h/2+12,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#44594e';ctx.beginPath();ctx.ellipse(0,h*.57,29,Math.max(13,h*.3),0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=b.flash?'#f5edc9':'#789083';ctx.fillRect(-14,1,29,21);ctx.beginPath();ctx.ellipse(.5,1,14.5,5,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#293e39';ctx.beginPath();ctx.arc(0,11,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#efad54';ctx.beginPath();ctx.arc(0,11,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fcdf9c';ctx.fillRect(-2,7,3,4);
  ctx.fillStyle='#526950';ctx.fillRect(-34,18,15,Math.max(15,h-33));ctx.fillStyle='#b2d17a';ctx.fillRect(-30,23,5,Math.max(8,h-46));
  ctx.fillStyle='#778d80';ctx.fillRect(-15,25,29,Math.max(9,h-42));ctx.strokeStyle='#c5e591';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-5,28);ctx.lineTo(4,33);ctx.lineTo(-3,h-14);ctx.stroke();
  ctx.strokeStyle='#aab7a3';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-25,27);ctx.lineTo(-40,h-17);ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-40,h-17);ctx.lineTo(-47,h-22);ctx.moveTo(-40,h-17);ctx.lineTo(-46,h-9);ctx.stroke();
  ctx.fillStyle='#8c9c8e';ctx.fillRect(18,24,23,15);ctx.fillStyle='#d0c5a4';ctx.beginPath();ctx.moveTo(39,17);ctx.lineTo(72,31);ctx.lineTo(39,45);ctx.closePath();ctx.fill();ctx.strokeStyle='#6d7b6b';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(43+i*7,20+i*3);ctx.lineTo(43+i*7,42-i*3);ctx.stroke();}
  for(const wheelX of [-16,16]){ctx.fillStyle='#293a32';ctx.beginPath();ctx.arc(wheelX,h-7,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#a3a98a';ctx.lineWidth=3;ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(wheelX-6,h-7);ctx.lineTo(wheelX+6,h-7);ctx.stroke();}ctx.restore();
  ctx.textAlign='center';ctx.font='14px sans-serif';ctx.fillStyle='#efd09c';
  if(defeated)ctx.fillText('助手的核心已穩定 · 靠近按 E 購買補給',480,240);
  else if(b.state==='warning'){ctx.fillText({slide:'遙控雙鋸：助手原地操縱',spikes:'回收鋸列：留意地面',leap:'磁力回收：陷阱向內收攏'}[b.move],Math.max(160,Math.min(800,b.x+33)),b.y-22);}
}
function drawAssistantIntro(){
  ctx.fillStyle='rgba(19,24,25,.96)';ctx.fillRect(85,335,790,175);ctx.strokeStyle='#c6ad76';ctx.lineWidth=2;ctx.strokeRect(85,335,790,175);
  ctx.textAlign='center';ctx.fillStyle='#e9d28f';ctx.font='bold 22px sans-serif';ctx.fillText('任務 1 · 被感染的助手',480,375);
  ctx.fillStyle='#e7e6cf';ctx.font='18px sans-serif';ctx.fillText(assistantIntroLines[assistantIntroIndex],480,428);ctx.font='14px sans-serif';ctx.fillText('按 E 繼續',480,483);
}
function drawAssistantHealth(){
  ctx.textAlign='center';ctx.fillStyle='#e7d4a1';ctx.font='bold 15px sans-serif';ctx.fillText(assistantBoss.phase===2?'被感染的助手 · 鑽爐核心過載':'被感染的助手 · 失控鑽爐工',480,115);
  ctx.fillStyle='#3b4135';ctx.fillRect(300,122,360,14);ctx.fillStyle='#b5c67c';ctx.fillRect(303,125,354*assistantBoss.health/assistantBoss.maxHealth,8);
}
function drawSmithJournal(){
  ctx.fillStyle='rgba(18,23,25,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#efd09a';ctx.font='bold 27px sans-serif';ctx.fillText('地下熔塢 · 任務紀錄',480,78);
  ctx.strokeStyle='#a18a65';ctx.strokeRect(110,116,740,300);ctx.fillStyle='#e2d7af';ctx.font='bold 20px sans-serif';ctx.fillText('任務 1：尋找被感染的助手',480,156);
  ctx.font='17px sans-serif';ctx.fillStyle='#c2d59f';ctx.fillText(smithQuestText(),480,205);
  const lines=smithQuestStage===0?['委託人：墜落廢塢右側的鐵匠','靠近按 E，接取尋找助手的委託。']:smithQuestStage<3?['線索：螺帽與鑽痕通向舊泵房高處。','目的地：封閉鑄造間。阻止助手的失控鑽臂。','齒輪陷阱可用齒輪劍或鐵之矛清除。']:smithQuestStage===3?['助手已停止攻擊。','返回墜落廢塢，靠近鐵匠按 E 回報。']:['助手已回到鐵匠身邊休養。','已領取 50 枚齒輪幣與身體修復。'];
  ctx.fillStyle='#d2cbb9';ctx.font='17px sans-serif';lines.forEach((line,i)=>ctx.fillText(line,480,260+i*42));
  ctx.fillStyle='#c6b694';ctx.font='15px sans-serif';ctx.fillText('任務進度會自動儲存 · 按 J / Esc 關閉',480,480);
}
function drawDockActors(){
  if(room===40){drawAssistantBoss();return;}
  if(room===36){
    drawBlacksmith();
    ctx.fillStyle='#80654c';ctx.fillRect(465,479,95,6);if(!citadelEntered)drawDockCompanion(505,coworkerRepaired?431:438,coworkerRepaired);
    ctx.fillStyle='#f7bf68';ctx.fillRect(561,360,5,125);ctx.fillStyle='#dd9a4c';ctx.fillRect(552,358,23,30);
    ctx.fillStyle='rgba(255,192,106,.08)';ctx.beginPath();ctx.arc(564,373,88,0,Math.PI*2);ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='#ecd1b3';ctx.font='13px sans-serif';if(!citadelEntered)ctx.fillText(coworkerRepairTimer>0?'正在更換核心零件……':coworkerRepaired?'E 女同事 · 已修復':smithQuestStage===4?'E 修復女同事':'E 與女同事交談',505,410);
    if(coworkerRepairTimer>0){ctx.fillStyle='#43594b';ctx.fillRect(460,390,90,5);ctx.fillStyle='#c9e8a5';ctx.fillRect(460,390,90*(1-coworkerRepairTimer/120),5);}
    ctx.fillStyle='#4d5150';ctx.fillRect(dockCheckpoint.x,443,32,42);ctx.fillStyle='#b4e3c3';ctx.fillRect(dockCheckpoint.x+7,451,18,20);
    ctx.fillStyle='#ded4b5';ctx.fillText('E 休息 · G 傳送',dockCheckpoint.x+16,425);
    ctx.fillStyle='#66594f';for(let i=0;i<7;i++)ctx.fillRect(20+i*10,420+(i%3)*15,15,65);
    ctx.textAlign='left';ctx.fillStyle='#cbb79b';ctx.fillText('坍塌封路',12,395);
  }
  if(room===37){
    const cycle=wildTicks%210;ctx.fillStyle='#543e36';ctx.fillRect(dockJet.x-5,477,55,8);
    if(cycle>=100&&cycle<135){ctx.strokeStyle='#f3be66';ctx.setLineDash([4,5]);ctx.strokeRect(dockJet.x,dockJet.y,dockJet.w,dockJet.h);ctx.setLineDash([]);ctx.textAlign='center';ctx.fillStyle='#ffd37d';ctx.font='14px sans-serif';ctx.fillText('爐口即將噴發',582,380);}
    if(cycle>=135&&cycle<180){ctx.fillStyle='rgba(255,130,51,.65)';ctx.fillRect(dockJet.x,dockJet.y,dockJet.w,dockJet.h);ctx.fillStyle='#ffe08a';ctx.fillRect(dockJet.x+14,dockJet.y+13,15,77);}
  }
  for(const platform of roomPlatforms[room])if(platform.dockLift){ctx.strokeStyle='#a99070';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(platform.x+12,0);ctx.lineTo(platform.x+12,platform.y);ctx.moveTo(platform.x+platform.w-12,0);ctx.lineTo(platform.x+platform.w-12,platform.y);ctx.stroke();ctx.fillStyle='#e5ce9c';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('吊鏈升降台',platform.x+platform.w/2,platform.y+32);}
  if(room===39){ctx.fillStyle='#5b665a';ctx.fillRect(830,452,40,33);ctx.strokeStyle=dockShortcut?'#c4e5a0':'#d7a26d';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(850,461);ctx.lineTo(dockShortcut?866:835,430);ctx.stroke();ctx.textAlign='center';ctx.fillStyle='#ebce9f';ctx.font='13px sans-serif';ctx.fillText(dockShortcut?'回程梯已通電':'E 啟動供電拉桿',840,415);}
  if(room===39){
    ctx.fillStyle='#3f5653';ctx.fillRect(citadelMainLift.x,citadelMainLift.y,citadelMainLift.w,citadelMainLift.h);ctx.strokeStyle=coworkerRepaired?'#bbe4c9':'#847e67';ctx.lineWidth=3;ctx.strokeRect(citadelMainLift.x,citadelMainLift.y,citadelMainLift.w,citadelMainLift.h);ctx.textAlign='center';ctx.fillStyle='#d7e8cd';ctx.font='12px sans-serif';ctx.fillText(coworkerRepaired?'E 主升降梯 · 第 5 區':'主升降梯 · 需修好同伴',citadelMainLift.x+27,citadelMainLift.y-12);
    ctx.fillStyle='#4c4c42';ctx.fillRect(assistantGate.x,assistantGate.y,assistantGate.w,assistantGate.h);ctx.strokeStyle=smithQuestStage>0?'#d8d39a':'#826b51';ctx.lineWidth=3;ctx.strokeRect(assistantGate.x,assistantGate.y,assistantGate.w,assistantGate.h);
    ctx.textAlign='center';ctx.fillStyle='#e8cd9d';ctx.font='13px sans-serif';ctx.fillText(smithQuestStage>0?'E 封閉鑄造間 · 任務 1':'鑄造間 · 找鐵匠取得通行權',assistantGate.x+24,assistantGate.y-13);
  }
  for(const [routes,entry] of [[dockSideGates,dockSideGates[room]],[dockSideReturns,dockSideReturns[room]]])if(entry){
    ctx.fillStyle='#334b4b';ctx.fillRect(entry.x,entry.y,entry.w,entry.h);ctx.strokeStyle=routes===dockSideGates?'#93c6bf':'#b2c5a4';ctx.lineWidth=2;ctx.strokeRect(entry.x,entry.y,entry.w,entry.h);
    ctx.textAlign='center';ctx.fillStyle='#cae8d6';ctx.font='12px sans-serif';ctx.fillText('E 岔路 · '+dockZones[entry.target-36].name,entry.x+entry.w/2,entry.y-12);
  }
  if(room===41){const cycle=wildTicks%210;ctx.fillStyle='#4b7f84';ctx.fillRect(coolantJet.x-5,478,55,7);if(cycle>=100&&cycle<135){ctx.strokeStyle='#b1e4dc';ctx.lineWidth=2;ctx.strokeRect(coolantJet.x,coolantJet.y,coolantJet.w,coolantJet.h);}if(cycle>=135&&cycle<180){ctx.fillStyle='rgba(153,223,226,.65)';ctx.fillRect(coolantJet.x,coolantJet.y,coolantJet.w,coolantJet.h);}}
  dockSideCaches.forEach((cache,i)=>{if(cache.room!==room)return;ctx.fillStyle=dockSideLoot[i]?'#4c5e51':'#b4975d';ctx.fillRect(cache.x,cache.y+5,cache.w,cache.h-5);ctx.strokeStyle='#b7d9bd';ctx.lineWidth=2;ctx.strokeRect(cache.x,cache.y+5,cache.w,cache.h-5);ctx.fillStyle=dockSideLoot[i]?'#8ca38d':'#e0edb0';ctx.fillRect(cache.x+10,cache.y+11,6,10);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(dockSideLoot[i]?'已領取':'岔路補給',cache.x+13,cache.y-8);});
  if(smithQuestStage>0&&smithQuestStage<3&&room>=37&&room<=39){ctx.fillStyle='#d0ba86';for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(160+i*175,478,4,0,Math.PI*2);ctx.fill();}ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText('助手留下的螺帽 →',445,472);}
  if(room>36){ctx.strokeStyle='#ad8a67';ctx.lineWidth=2;ctx.strokeRect(5,405,48,80);ctx.textAlign='left';ctx.fillStyle='#e8cfaa';ctx.font='13px sans-serif';ctx.fillText('E 返回',5,395);}
  ctx.strokeStyle='#b99b78';ctx.lineWidth=2;ctx.strokeRect(907,405,46,80);ctx.textAlign='right';ctx.fillStyle='#ead4ae';ctx.font='13px sans-serif';ctx.fillText(room===41?'E 返回升降井':room===42?'E 前往舊泵房':room===39?'E 回程升降梯':'E 前往下一區',952,395);
}
function drawDockArrival(){
  ctx.fillStyle='rgba(19,22,27,.96)';ctx.fillRect(85,335,790,175);ctx.strokeStyle='#c09367';ctx.lineWidth=2;ctx.strokeRect(85,335,790,175);
  ctx.textAlign='center';ctx.fillStyle='#efc58d';ctx.font='bold 22px sans-serif';ctx.fillText('區域 4 · 地下熔塢',480,375);
  ctx.fillStyle='#e7ded0';ctx.font='18px sans-serif';ctx.fillText(dockArrivalLines[dockArrivalStage-1],480,428);ctx.font='14px sans-serif';ctx.fillText('按 E 繼續',480,483);
}
function drawDockMap(){
  ctx.fillStyle='rgba(17,20,26,.97)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e9c79b';ctx.font='bold 26px sans-serif';ctx.fillText('區域 4 · 地下熔塢',480,66);
  const points=[{room:36,x:60,y:140},{room:37,x:290,y:140},{room:38,x:565,y:245},{room:39,x:290,y:350},{room:40,x:680,y:365},{room:41,x:560,y:135},{room:42,x:65,y:345}];
  const visible=id=>visitedRooms[id]||(id===40&&smithQuestStage>0);
  for(const [from,to] of [[36,37],[37,38],[38,39],[39,40],[37,41],[41,38],[38,42],[42,39]]){
    if(!visible(from)||!visible(to))continue;const a=points.find(p=>p.room===from),b=points.find(p=>p.room===to);ctx.strokeStyle=from>40||to>40?'#79b8ac':'#ad8461';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(a.x+90,a.y+35);ctx.lineTo(b.x+90,b.y+35);ctx.stroke();
  }
  for(const point of points){
    if(!visible(point.room))continue;const id=point.room;ctx.fillStyle=room===id?'#75503c':'#33343b';ctx.fillRect(point.x,point.y,180,70);ctx.strokeStyle=id>40?'#8cbbb0':'#c69a6a';ctx.strokeRect(point.x,point.y,180,70);ctx.fillStyle='#efdab9';ctx.font='16px sans-serif';ctx.fillText(dockZones[id-36].name,point.x+90,point.y+28);ctx.font='12px sans-serif';
    const detail=id===36?'鐵匠 · 同伴 · 傳送站':id===39?(dockShortcut?'回程捷徑已開啟':'回程梯 · 鑄造間入口'):id===40?(smithQuestStage>=3?'助手已停止攻擊':'任務 1 · 區域 Boss'):id>40?(dockSideLoot[id-41]?'補給已領取':'岔路 · 可繞回主線'):'已探索';ctx.fillText(detail,point.x+90,point.y+52);
  }
  ctx.fillStyle='#c8b79d';ctx.font='14px sans-serif';ctx.fillText(smithQuestStage>0?smithQuestText():'先找廢塢的鐵匠交談，岔路可繞回主線。',480,477);ctx.fillText('J 任務紀錄 · Tab 關閉地圖',480,517);
}
function drawDockFall(){
  const t=dockFallTick;ctx.textAlign='center';
  if(t<60){
    ctx.strokeStyle='#17171c';ctx.lineWidth=4;
    for(let i=0;i<7;i++){const x=140+i*110;ctx.beginPath();ctx.moveTo(x,485);ctx.lineTo(x+24,496);ctx.lineTo(x+6,508);ctx.lineTo(x+35,532);ctx.stroke();}
    ctx.fillStyle='rgba(17,18,22,.85)';ctx.fillRect(180,315,600,80);ctx.fillStyle='#f1d5ad';ctx.font='21px sans-serif';ctx.fillText(t<30?'女同事：「等等……地板在震動！」':'主角：「抓緊我！」',480,363);return;
  }
  const fall=t-60;ctx.fillStyle='#10151d';ctx.fillRect(0,0,960,540);
  ctx.fillStyle='#352d30';ctx.fillRect(0,0,155,540);ctx.fillRect(805,0,155,540);
  ctx.strokeStyle='#65554a';ctx.lineWidth=12;for(let i=0;i<5;i++){const y=(i*160-fall*8)%800;ctx.strokeRect(20,y,100,100);ctx.strokeRect(840,y+40,100,100);}
  for(let i=0;i<17;i++){const x=165+(i*83)%625,y=((i*57-fall*5)%620+620)%620-40;ctx.fillStyle=i%2?'#79624b':'#534637';ctx.save();ctx.translate(x,y);ctx.rotate(fall*.03+i);ctx.fillRect(-8,-6,16+(i%3)*8,12);ctx.restore();}
  const y=180+Math.min(fall,75)*1.1;
  ctx.save();ctx.translate(425,y);ctx.rotate(-.12);ctx.fillStyle='#626b63';ctx.fillRect(-12,7,27,30);ctx.fillStyle='#49483e';ctx.beginPath();ctx.moveTo(-14,12);ctx.lineTo(-27,42);ctx.lineTo(5,35);ctx.closePath();ctx.fill();ctx.fillStyle='#758c81';ctx.fillRect(-10,-5,23,17);ctx.fillStyle='#c9b27a';ctx.beginPath();ctx.moveTo(-25,-4);ctx.lineTo(0,-20);ctx.lineTo(26,-4);ctx.closePath();ctx.fill();ctx.fillStyle='#b9e4b0';ctx.fillRect(4,1,7,4);ctx.fillStyle='#4b5250';ctx.fillRect(-9,35,8,17);ctx.fillRect(8,35,8,17);ctx.strokeStyle='#8d9e91';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(12,19);ctx.lineTo(58,23);ctx.stroke();ctx.restore();
  drawDockCompanion(495,y+8,true);ctx.fillStyle='#edc391';ctx.font='22px sans-serif';ctx.fillText('兩人墜入熔爐深處……',480,450);
  if(t>155){ctx.fillStyle='rgba(0,0,0,'+Math.min(1,(t-155)/24)+')';ctx.fillRect(0,0,960,540);}
}
function drawMainCityBackdrop(){
 const spec=cityRoomSpec(),district=mainCityDistricts[spec.district],outside=spec.kind==='street'||spec.kind==='bridge';
 const sky=ctx.createLinearGradient(0,110,0,540);sky.addColorStop(0,'#1c293d');sky.addColorStop(1,outside?'#67737c':'#514b48');ctx.fillStyle=sky;ctx.fillRect(0,0,960,540);
 if(outside){
  for(let layer=0;layer<3;layer++){ctx.fillStyle=['#2c3c52','#405469','#52687a'][layer];for(let i=0;i<9;i++){const x=i*135-30+layer*15,h=95+(i*37+spec.district*23)%125;ctx.fillRect(x,475-h,75,h);ctx.beginPath();ctx.moveTo(x-8,475-h);ctx.lineTo(x+38,440-h);ctx.lineTo(x+83,475-h);ctx.fill();ctx.fillStyle=layer===2?'#b9b897':['#2c3c52','#405469'][layer];for(let y=480-h;y<450;y+=35)ctx.fillRect(x+22,y,13,17);ctx.fillStyle=['#2c3c52','#405469','#52687a'][layer];}}
  ctx.fillStyle='rgba(199,210,215,.1)';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse((i*310+ambientTime*.1)%1200-80,280+i*45,190,22,0,0,Math.PI*2);ctx.fill();}
  if(spec.kind==='bridge'){ctx.strokeStyle='#9faaa8';ctx.lineWidth=6;for(let x=200;x<900;x+=150){ctx.beginPath();ctx.moveTo(x,330);ctx.lineTo(x,485);ctx.stroke();}ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(100,375);ctx.lineTo(900,375);ctx.stroke();if(bridgeCollapsed){ctx.fillStyle='#121e32';ctx.fillRect(360,475,270,65);ctx.strokeStyle='#b5bfc2';ctx.beginPath();ctx.moveTo(330,475);ctx.lineTo(385,515);ctx.moveTo(630,485);ctx.lineTo(590,525);ctx.stroke();}}
 }else{
  ctx.fillStyle='#413e46';ctx.fillRect(80,145,800,340);ctx.fillStyle=district.color;ctx.fillRect(80,145,800,8);ctx.fillStyle='#283b4b';ctx.fillRect(130,190,160,135);ctx.fillRect(680,190,150,135);ctx.strokeStyle=district.color;ctx.lineWidth=4;ctx.strokeRect(130,190,160,135);ctx.strokeRect(680,190,150,135);ctx.fillStyle='#665847';ctx.fillRect(355,405,250,15);ctx.fillRect(375,420,12,65);ctx.fillRect(575,420,12,65);
  if(['note','survey'].includes(spec.kind))for(let row=0;row<3;row++){ctx.fillStyle='#6a5b4b';ctx.fillRect(335,230+row*48,290,10);for(let i=0;i<8;i++){ctx.fillStyle=i%2?district.color:'#93877b';ctx.fillRect(347+i*33,202+row*48,20,28);}}
  if(spec.kind==='inn'){ctx.fillStyle='#7a6557';ctx.fillRect(625,425,180,60);ctx.fillStyle='#c4b8a2';ctx.fillRect(638,414,155,21);ctx.fillStyle='#8ba7ab';ctx.fillRect(685,425,110,35);}
  if(spec.kind==='clothes'){ctx.fillStyle=district.color;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(375+i*95,255);ctx.lineTo(350+i*95,330);ctx.lineTo(405+i*95,330);ctx.closePath();ctx.fill();}}
  if(spec.kind==='gallery'){for(let i=0;i<5;i++){drawGear(320+i*75,290,17,0);ctx.fillStyle='#e5d8ae';ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(townDolls[i]+' '+townPrizes[i],320+i*75,330);}}
 }
}
function drawMainCityActors(){
 const spec=cityRoomSpec(),district=mainCityDistricts[spec.district];
 const portal=(box,label,color=district.color)=>{ctx.fillStyle='#293b48';ctx.fillRect(box.x,box.y,box.w,box.h);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(box.x,box.y,box.w,box.h);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e2dac0';ctx.fillText(label,Math.max(85,Math.min(875,box.x+box.w/2)),box.y-12);};
 if(spec.kind==='street'){
  if(spec.district===0||cityNeighbor('left')!==null)portal({x:5,y:405,w:48,h:80},spec.district===0?'E 返回冰塔':'E 左行');
  if(cityNeighbor('right')!==null||spec.district===7)portal({x:907,y:405,w:46,h:80},spec.district===7?'E 城際高橋':'E 右行');
  const box=cityDoor(0);ctx.fillStyle='#4f555d';ctx.fillRect(box.x-65,270,174,215);ctx.fillStyle=district.color;ctx.beginPath();ctx.moveTo(box.x-80,270);ctx.lineTo(box.x+22,218);ctx.lineTo(box.x+123,270);ctx.fill();portal(box,'E '+district.rooms[0][0]);
  if(cityNeighbor('up')!==null)portal({x:725,y:310,w:48,h:80},'E 上街區');if(cityNeighbor('down')!==null)portal(cityDownGate(),'E 下街區');
  if(spec.district===0){drawPartyCompanion(270,431);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#ebd6cb';ctx.fillText('E 同伴／主線路線',270,414);}
  if(spec.district===7){portal(mechanicalCityLift,underworldCompleted?'E 升降梯・機械之城':'升降梯・深井完成後啟動','#d9c58e');}
  if(!bridgeCollapsed){const gate=cityStoryGate();ctx.strokeStyle='#f6cc72';ctx.lineWidth=4;ctx.strokeRect(gate.x-5,gate.y-5,gate.w+10,gate.h+10);ctx.fillStyle='#f6cc72';ctx.textAlign='center';ctx.font='bold 24px sans-serif';ctx.fillText('▼',gate.x+gate.w/2,gate.y-42);}
 }else{
  portal({x:5,y:405,w:48,h:80},'E 返回街道');
  if(spec.kind==='bridge'){if(bridgeCollapsed)portal({x:160,y:405,w:45,h:80},'E 下行沉星深井');else{drawDockCompanion(player.x+70,431,true);ctx.textAlign='center';ctx.fillStyle='#f4d082';ctx.font='bold 20px sans-serif';ctx.fillText('向右走過裂縫 →',480,280);}}
  else{ctx.fillStyle=district.color;ctx.fillRect(520,435,42,40);ctx.fillStyle='#314750';ctx.fillRect(528,443,26,9);ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#eddfbd';ctx.fillText('E '+(spec.kind==='travel'?'領取地圖／問路':spec.kind==='mail'?'閱讀下一封信':spec.kind==='practice'?'重設練習':spec.kind==='arcade'?'節拍遊戲':spec.kind==='music'?'切換唱片':'開啟商店'),540,420);}
  if(spec.kind!=='street'&&spec.kind!=='bridge'){const keepers={clothes:'tailor',general:'supplier',travel:'guide',claw:'clawkeeper',music:'dj',arcade:'arcade',mail:'postmaster',practice:'trainer'},id=keepers[spec.kind];if(id){const nx=spec.kind==='practice'?395:spec.kind==='mail'?595:620;drawDistinctNpc(id,nx,485);ctx.fillStyle='#e6d9c5';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(ClockworkNPC.profiles[id].name,nx,485-ClockworkNPC.profiles[id].h-16);}}
 if(['practice','arcade'].includes(spec.kind)){ctx.fillStyle='#728e8d';ctx.fillRect(337,435,26,45);ctx.fillStyle='#e6d1a0';ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText(spec.kind==='practice'?'E 連擊／下劈模式':'E 難度 '+['舒緩','快板','急奏'][cityArcadeLevel],350,412);}
 if(spec.kind==='mail'){ctx.fillStyle='#956d5f';ctx.fillRect(647,435,28,50);ctx.fillStyle='#e5d8b8';ctx.fillRect(652,446,18,5);ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('E 寄信／收藏獎勵',660,412);}
 if(spec.kind==='practice'){const d=cityPracticeDummy;ctx.fillStyle=cityPracticeFlash?'#f4d28e':'#7f9b94';ctx.fillRect(d.x,d.y,d.w,d.h);drawGear(d.x+17,d.y+15,14,cityPracticeHits*.2);ctx.fillStyle='#e8dbc3';ctx.font='16px sans-serif';ctx.textAlign='center';ctx.fillText('命中 '+cityPracticeHits+'／下劈 '+cityPracticeDownHits+(cityPracticeTimer>0?' · '+Math.ceil(cityPracticeTimer/60)+' 秒':''),667,395);}
 }
 const cp=cityCheckpoints.find(c=>c.room===room);if(cp){const st=cp.station;ctx.fillStyle='#5c7d78';ctx.fillRect(st.x,st.y,st.w,st.h);ctx.fillStyle=st.activated?'#d8e6b8':'#a3a78c';ctx.fillRect(st.x+7,st.y+10,18,22);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e4dfbf';ctx.fillText('唯一休息站 · E / G / I',st.x+16,st.y-12);}
 if(!underworldCompleted){ctx.fillStyle='rgba(21,29,39,.88)';ctx.fillRect(155,162,650,42);ctx.textAlign='center';ctx.fillStyle='#f0d393';ctx.font='16px sans-serif';ctx.fillText(cityStoryGuide(),480,189);}
}
function drawCityAtmosphere(){if(cityRoomSpec().kind!=='street')return;const night=cityNight(),weather=cityWeather();if(night){ctx.fillStyle='rgba(15,20,48,.28)';ctx.fillRect(0,110,960,375);}for(const x of [115,620,855]){ctx.strokeStyle='#5c6b6c';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,485);ctx.lineTo(x,330);ctx.stroke();ctx.fillStyle=night?'rgba(244,207,118,.13)':'rgba(244,207,118,.03)';ctx.beginPath();ctx.arc(x,355,45,0,Math.PI*2);ctx.fill();ctx.fillStyle=night?'#f4d18a':'#b6bcb0';ctx.fillRect(x-7,331,14,20);}if(weather===1){ctx.strokeStyle='rgba(190,218,229,.42)';ctx.lineWidth=1;for(let i=0;i<50;i++){const x=((i*91-cityWorldTicks*2)%1050+1050)%1050,y=115+(i*67+cityWorldTicks*5)%365;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+15);ctx.stroke();}ctx.fillStyle='rgba(180,210,224,.2)';for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(90+i*160,488,45,4,0,0,Math.PI*2);ctx.fill();}}if(weather===2){ctx.fillStyle='rgba(192,209,206,.17)';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse((i*290+cityWorldTicks*.4)%1250-120,260+i*50,210,34,0,0,Math.PI*2);ctx.fill();}}ctx.textAlign='left';ctx.fillStyle='#d7dec9';ctx.font='13px sans-serif';ctx.fillText(['晴','雨','霧'][weather]+' · '+(night?'夜晚・店舖 85 折':'白晝')+' · 天氣紀錄 '+cityWeatherSeen.filter(Boolean).length+'/3',24,135);}
function drawMainCityMap(){
 ctx.fillStyle='rgba(19,28,42,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e6d9b7';ctx.font='bold 25px sans-serif';ctx.fillText('第七區 · 霧鐘王城',480,54);ctx.font='15px sans-serif';ctx.fillStyle='#bdced3';ctx.fillText('八間功能房 · 城門一座休息站 · 金色路線通往高橋',480,87);
 if(!cityMapDetail){
  const point=d=>({x:140+d%4*225,y:205+Math.floor(d/4)*155});
  for(const [a,b] of mainCityEdges){const p=point(a),q=point(b);ctx.strokeStyle='#718493';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
  if(!bridgeCollapsed){const path=cityBridgeRoute();for(let i=0;i<path.length-1;i++){const p=point(path[i]),q=point(path[i+1]);ctx.strokeStyle='#f2cb75';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}}
  mainCityDistricts.forEach((d,i)=>{const x=35+i%4*225,y=145+Math.floor(i/4)*155;ctx.fillStyle=cityRoomSpec().district===i?'#566675':'#2b3d50';ctx.fillRect(x,y,210,125);ctx.strokeStyle=i===7&&!bridgeCollapsed?'#f2cb75':d.color;ctx.lineWidth=i===7?3:2;ctx.strokeRect(x,y,210,125);ctx.fillStyle='#ede0c3';ctx.font='17px sans-serif';ctx.fillText(d.name,x+105,y+30);ctx.font='14px sans-serif';ctx.fillText(d.rooms[0][0],x+105,y+59);ctx.font='12px sans-serif';ctx.fillStyle=i===7?'#f2cb75':'#bdced3';ctx.fillText(i===7?(underworldCompleted?'★ 升降梯：機械之城':'★ 右側出口：城際高橋'):i===0?'唯一休息站 · 旅遊地圖':'點選查看功能房',x+105,y+100);});
 }else{
  const d=mainCityDistricts[cityMapDistrict];ctx.fillStyle='#3b5266';ctx.fillRect(35,100,130,32);ctx.fillStyle='#e9dcbc';ctx.font='14px sans-serif';ctx.fillText('← 街區總覽',100,122);ctx.fillStyle=d.color;ctx.font='22px sans-serif';ctx.fillText(d.name,480,160);ctx.fillStyle='#354b5d';ctx.fillRect(345,182,270,55);ctx.fillStyle='#ebdfc1';ctx.font='16px sans-serif';ctx.fillText(d.name+'街道',480,216);
  ctx.strokeStyle=d.color;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(480,237);ctx.lineTo(480,315);ctx.stroke();ctx.fillStyle='#2a4052';ctx.fillRect(315,315,330,80);ctx.strokeRect(315,315,330,80);ctx.fillStyle='#e7ddc3';ctx.font='18px sans-serif';ctx.fillText(d.rooms[0][0],480,346);ctx.font='13px sans-serif';ctx.fillText(visitedRooms[95+cityMapDistrict*6]?'已到訪':'尚未到訪',480,376);
  if(cityMapDistrict===7){ctx.fillStyle='#f2cb75';ctx.font='16px sans-serif';ctx.fillText(underworldCompleted?'街道中央升降梯 E → 機械之城':'街道最右側按 E → 城際高橋 → 向右走觸發劇情',480,435);}
 }
 ctx.fillStyle='#d3d5bc';ctx.font='14px sans-serif';ctx.fillText('功能房到訪 '+mainCityDistricts.filter((_,i)=>visitedRooms[95+i*6]).length+'/8 · '+(!bridgeCollapsed?'主線目標：城際高橋':underworldCompleted?'深井冒險已完成':'主線目標：沉星深井'),480,475);ctx.fillStyle='#adc5d1';ctx.font='13px sans-serif';ctx.fillText('← → 切換街區室內圖 · ↑ ↓ 街區總覽／室內圖 · Tab / Esc 關閉',480,513);
}
function drawMainCityJournal(){ctx.fillStyle='rgba(19,28,42,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e6d9b7';ctx.font='bold 25px sans-serif';ctx.fillText('霧鐘王城 · 八間功能房',480,60);mainCityDistricts.forEach((d,i)=>{ctx.fillStyle=d.color;ctx.font='17px sans-serif';ctx.fillText(d.name+' · '+d.rooms[0][0],480,122+i*36);});ctx.font='15px sans-serif';ctx.fillStyle='#f0d393';ctx.fillText('主線：城門 → 市集 → 衣巷 → 遊樂街 ↓ 王冠上城 → 高橋',480,438);ctx.fillStyle='#d8dbc5';ctx.fillText('休息、重生、傳送與換裝，統一在城門入口的一座休息站。',480,472);ctx.fillStyle='#afc7d1';ctx.fillText('J / Esc 關閉 · Tab 查看路線',480,510);}
function drawDistinctNpc(id,x,feet,scale=1){ctx.save();ctx.translate(x,feet);ctx.scale(scale,scale);ClockworkNPC.draw(ctx,id,0,0,{time:ambientTime,distance:Math.abs(player.x+15-x),playerX:(player.x+15-x)/scale,talking:logTimer>0&&Math.abs(player.x+15-x)<115});ctx.restore();}
function drawResonanceBackdrop(){const kind=room===171?'stage':resonanceZones[room-162].kind,colors={foyer:['#212b43','#596b72'],melody:['#282945','#6f6081'],rhythm:['#193744','#5b7f86'],strings:['#382b39','#7d655a'],salon:['#26394a','#688283'],chord:['#33304d','#8f7a96'],garden:['#183e3e','#668e7b'],overture:['#382c4e','#82738b'],gramophone:['#302d38','#8d7b66'],stage:['#291d3d','#6d4b73']},palette=colors[kind],g=ctx.createLinearGradient(0,110,0,540);g.addColorStop(0,palette[0]);g.addColorStop(1,palette[1]);ctx.fillStyle=g;ctx.fillRect(0,110,960,430);
 ctx.strokeStyle='rgba(225,213,191,.2)';ctx.lineWidth=1;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,185+i*17);ctx.bezierCurveTo(260,160+i*17,600,220+i*17,960,180+i*17);ctx.stroke();}
 for(let x=80;x<960;x+=185){ctx.fillStyle='rgba(207,195,165,.27)';ctx.fillRect(x,220,20,265);ctx.strokeStyle='rgba(208,196,171,.42)';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x+100,240,90,Math.PI,0);ctx.stroke();}
 if(['chord','overture','stage'].includes(kind)){for(let i=0;i<11;i++){const x=320+i*30,y=170+Math.abs(5-i)*18;ctx.fillStyle=i%2?'#aaa890':'#c7bea1';ctx.fillRect(x,y,20,260-y+120);ctx.fillStyle='#647e80';ctx.fillRect(x+5,y+8,10,25);}}
 if(kind==='stage'||kind==='salon'){ctx.fillStyle='#63425d';for(const x of [0,850]){ctx.beginPath();ctx.moveTo(x,110);ctx.lineTo(x+110,110);ctx.lineTo(x+90,425);ctx.quadraticCurveTo(x+50,340,x,410);ctx.fill();}ctx.fillStyle='rgba(234,211,166,.09)';ctx.beginPath();ctx.moveTo(440,110);ctx.lineTo(160,485);ctx.lineTo(800,485);ctx.lineTo(520,110);ctx.fill();}
 if(kind==='strings'){ctx.strokeStyle='#b09b82';ctx.lineWidth=2;for(let i=0;i<14;i++){const x=200+i*38;ctx.beginPath();ctx.moveTo(x,160);ctx.lineTo(x+Math.sin(ambientTime*.03+i)*12,420-i%3*30);ctx.stroke();}}
 if(kind==='garden'){for(let i=0;i<12;i++){const x=80+i*74,y=450-i%4*32;ctx.strokeStyle='#8cb39c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,485);ctx.quadraticCurveTo(x-20,y+25,x,y);ctx.stroke();ctx.fillStyle=i%2?'#c8d2bf':'#c2a5cf';ctx.beginPath();ctx.ellipse(x,y,12,15,Math.sin(ambientTime*.02+i)*.15,0,Math.PI*2);ctx.fill();}}
 for(let i=0;i<18;i++){const x=(i*61+ambientTime*.25)%960,y=170+(i*37)%280;ctx.fillStyle='rgba(234,217,178,.28)';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();}}
function resonancePortal(box,text){ctx.fillStyle='#293d4b';ctx.fillRect(box.x,box.y,box.w,box.h);ctx.strokeStyle='#d2b9dd';ctx.lineWidth=3;ctx.strokeRect(box.x,box.y,box.w,box.h);ctx.fillStyle='#e8d9c1';ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(text,Math.max(85,Math.min(875,box.x+box.w/2)),box.y-12);}
function drawResonanceActors(){resonancePortal({x:5,y:405,w:48,h:80},room===162?'E 返回機械王庭':'E 返回');if(room!==170)resonancePortal({x:907,y:405,w:46,h:80},room===169?'E 終拍圓舞廳':'E 前行');
 if(room===162){const st=resonanceCheckpoint.station;ctx.fillStyle='#637b83';ctx.fillRect(st.x,st.y,32,46);ctx.fillStyle='#e4dbac';ctx.fillRect(st.x+7,st.y+10,18,22);drawDistinctNpc('tuner',520,485);ctx.font='13px sans-serif';ctx.fillStyle='#ecd8a9';ctx.fillText('E 弦燈・音叉尋音',520,393);ctx.fillText('E 休息 · G 傳送',st.x+16,425);}
 if(room===166){drawDistinctNpc('silence',520,479);resonancePortal({x:725,y:310,w:48,h:80},'E 沉默留聲室');ctx.fillStyle='#d7e5dd';ctx.font='13px sans-serif';ctx.fillText('E 留白・破譜重奏',520,382);}
 if(room===169){drawDistinctNpc('pipekeeper',520,485);ctx.fillStyle='#eee0b3';ctx.font='13px sans-serif';ctx.fillText('E 管律・終曲安魂',520,364);}
 if([163,167].includes(room)){const x=370;ctx.fillStyle='#5d627b';ctx.fillRect(355,425,270,60);resonanceNotes.forEach((n,i)=>{const on=resonanceFlashTicks>0&&(resonanceFlash===i||resonanceFlash===-2&&(i===0||i===3));ctx.fillStyle=on?'#fff2c4':n.color;ctx.fillRect(x+i*60,432,44,43);ctx.fillStyle='#2f3c4f';ctx.textAlign='center';ctx.font='20px sans-serif';ctx.fillText(n.glyph,x+i*60+22,456);ctx.font='11px sans-serif';ctx.fillText((i+1)+' '+n.name,x+i*60+22,470);});ctx.textAlign='center';ctx.fillStyle='#e9d2a7';ctx.font='17px sans-serif';ctx.fillText(room===163?'E 開啟謎題 · 1 ● → 3 ▲ → 4 ✦':'E 開啟風琴 · 快速連按 1 ● ＋ 4 ✦',490,320);ctx.font='14px sans-serif';ctx.fillText(room===163?(resonancePuzzles[0]?'三音鎖已開啟':'輸入 '+resonanceInput.length+'/3'):(resonancePuzzles[2]?'和弦已補齊':'兩聲部在 18 幀內相遇'),490,351);}
 if(room===164){ctx.fillStyle='#759593';ctx.fillRect(165,440,28,45);ctx.strokeStyle='#e6c78c';ctx.lineWidth=3;const phase=resonanceRhythmActive?resonanceRhythmTick%48:0;ctx.beginPath();ctx.arc(180,390,16+(48-phase)*.6,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#f6dfaa';ctx.beginPath();ctx.arc(180,390,8,0,Math.PI*2);ctx.fill();ctx.font='14px sans-serif';ctx.fillText('E 起拍／跟拍 · '+resonanceRhythmHits+'/4',180,315);ctx.fillText(resonancePuzzles[1]?'橋已固定':'光圈合攏時按 E，連續四拍',480,183);}
 if([165,168].includes(room)){const i=room===165?0:1,y=roomPlatforms[room][3].y;ctx.fillStyle=resonancePages[i]?'#7d9390':'#eadbb3';ctx.fillRect(680,y-36,28,33);ctx.fillStyle='#746b78';for(let j=0;j<3;j++)ctx.fillRect(685,y-30+j*6,17,2);ctx.font='12px sans-serif';ctx.fillStyle='#ecddbc';ctx.fillText(resonancePages[i]?'樂譜已收好':'E 樂譜殘頁',694,y-50);}
 if(room===170){ctx.fillStyle='#907d67';ctx.fillRect(500,440,45,45);ctx.fillStyle='#d7be87';ctx.beginPath();ctx.moveTo(520,444);ctx.lineTo(490,400);ctx.lineTo(550,392);ctx.lineTo(535,438);ctx.fill();ctx.fillStyle='#efe1bd';ctx.font='14px sans-serif';ctx.fillText('E 留聲機 · '+(resonanceFinalScore?'回聲終章':'合奏樂譜'),520,363);}
}
function drawResonanceBoss(){const b=resonanceBoss;resonancePortal({x:5,y:405,w:48,h:80},resonanceBossActive()?'終曲尚未結束':'E 返回前廳 · T 重打');if(!resonanceBossActive()){resonancePortal({x:907,y:405,w:46,h:80},'E 前往鐵律監獄');ctx.fillStyle='#e7d6aa';ctx.textAlign='center';ctx.font='24px sans-serif';ctx.fillText('最後一拍，終於安靜了。',480,270);return;}
 if(resonanceBeat()===0){ctx.strokeStyle='rgba(237,193,132,.65)';ctx.lineWidth=1;ctx.setLineDash([12,10]);ctx.strokeRect(80,465,800,20);ctx.setLineDash([]);}
 ctx.save();ctx.translate(b.x+40,b.y);ctx.fillStyle=b.flash?'#fff3cd':'#8c799a';ctx.beginPath();ctx.moveTo(-26,20);ctx.lineTo(-46,95);ctx.lineTo(45,95);ctx.lineTo(27,20);ctx.fill();ctx.fillStyle=b.vulnerable?'#e9dc9c':'#8ba6a6';ctx.beginPath();ctx.arc(0,42,17,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d7d3bf';ctx.fillRect(-17,-5,34,24);ctx.fillStyle='#342e45';ctx.fillRect(-13,0,26,4);ctx.strokeStyle='#e6cfa2';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-26,31);ctx.lineTo(-70,-7+Math.sin(b.clock*.08)*15);ctx.moveTo(26,31);ctx.lineTo(65,10+Math.cos(b.clock*.08)*15);ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(65,10);ctx.lineTo(83,-29);ctx.stroke();ctx.restore();
 for(const h of resonanceHazards){ctx.fillStyle=h.delay>0?'rgba(233,186,118,.16)':h.kind==='note'?'#d8b8e5':'#e5d299';ctx.fillRect(h.x,h.y,h.w,h.h);ctx.strokeStyle='#edc184';ctx.strokeRect(h.x,h.y,h.w,h.h);}
 ctx.fillStyle='#354352';ctx.fillRect(280,121,400,14);ctx.fillStyle='#c9a8da';ctx.fillRect(283,124,394*b.health/b.maxHealth,8);ctx.textAlign='center';ctx.fillStyle='#ecddbe';ctx.font='17px sans-serif';ctx.fillText('終拍指揮 · '+(b.phase===2?'第二樂章':'第一樂章'),480,158);
 const beat=resonanceBeat(),labels=['預備','低音・跳躍','高音・避柱','休止・反擊'];for(let i=0;i<4;i++){ctx.fillStyle=i===beat?i===3?'#d8d99a':'#c9b0d6':'#47546b';ctx.fillRect(305+i*90,181,78,42);ctx.fillStyle=i===beat?'#283343':'#d3d5cb';ctx.font='12px sans-serif';ctx.fillText((i+1)+' '+labels[i],344+i*90,207);}ctx.font='15px sans-serif';ctx.fillStyle=b.vulnerable?'#e8e3a2':'#dad0de';ctx.fillText(b.vulnerable?'核心開啟，現在反擊！':'核心封閉',480,250);if(b.intro>0){ctx.fillStyle='#ead7b1';ctx.font='22px sans-serif';ctx.fillText('跟著拍子，找到休止。',480,302);}}
function drawResonanceMap(){ctx.fillStyle='rgba(28,31,49,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#ead8b9';ctx.font='bold 25px sans-serif';ctx.fillText('8-2 · 回響樂庭',480,55);ctx.font='14px sans-serif';ctx.fillText('共鳴鑰匙 '+(resonanceKeyOwned?'已取得':'未取得')+' · 音樂機關 '+resonancePuzzles.filter(Boolean).length+'/3 · 樂譜 '+resonancePages.filter(Boolean).length+'/2',480,90);const rooms=[162,163,164,165,166,167,168,169,170,171];rooms.forEach((id,i)=>{const x=40+i%5*184,y=155+Math.floor(i/5)*145;ctx.fillStyle=room===id?'#6b6580':'#38485d';ctx.fillRect(x,y,166,85);ctx.strokeStyle='#c5add0';ctx.lineWidth=room===id?3:1;ctx.strokeRect(x,y,166,85);ctx.fillStyle='#eadfc7';ctx.font='15px sans-serif';ctx.fillText(id===171?'終拍圓舞廳':resonanceZones[id-162].name,x+83,y+28);ctx.font='12px sans-serif';ctx.fillText(id===163?'三音鎖':id===164?'四拍吊橋':id===167?'雙聲和弦':id===170?'留白小廳高台支線':id===171?'第四拍休止反擊':id===162?'休息站・弦燈':id===166?'留白':id===169?'管律':'樂譜／音樂守軍',x+83,y+58);});ctx.fillStyle='#d5d5bc';ctx.font='14px sans-serif';ctx.fillText('主路：前廳 → 三音 → 節拍 → 倉庫 → 留白 → 和弦 → 花園 → 終曲 → Boss',480,456);ctx.fillText('E 場景互動 · 1–4 音符 · J 提示與道具 · L 任務 · Tab 關閉',480,507);}
function drawResonanceJournal(){ctx.fillStyle='rgba(28,31,49,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#ead8b9';ctx.font='bold 25px sans-serif';ctx.fillText('回響樂庭 · 共鳴筆記',480,55);ctx.font='16px sans-serif';['入場：完成深井與機械之城，擊敗裁決者、鏡鐘女爵，取得共鳴鑰匙。','三音鎖：靠近琴台，E 聽範例，再按 1 ●、3 ▲、4 ✦。','四拍吊橋：入口左岸 E 起拍，光圈合攏時再 E，連續四拍。','雙聲和弦：靠近風琴，快速連按 1 ● 與 4 ✦。','終拍指揮：預備 → 低音跳躍 → 高音避柱 → 休止反擊。','跟拍擊散第二樂章的音符，可短暫開啟核心。'].forEach((t,i)=>ctx.fillText(t,480,120+i*43));ctx.fillStyle='#d6caab';ctx.fillText('道具：音叉 '+(resonanceTuningFork?'已取得':'未取得')+' · 樂譜 '+resonancePages.filter(Boolean).length+'/2 · 終拍樂章 '+(resonanceFinalScore?'已取得':'未取得'),480,420);ctx.font='14px sans-serif';ctx.fillText('聽覺提示都有符號與光圈；靜音時仍可完成。J / Esc 關閉',480,496);}
function drawDeepBossBackdrop(){drawUnderworldBackdrop();ctx.strokeStyle='#83999f';ctx.lineWidth=4;for(const x of [150,340,620,810]){ctx.beginPath();ctx.moveTo(x,110);ctx.lineTo(x,room===172?420:300);ctx.stroke();if(room===173)drawGear(x,300,20,ambientTime*.02);}if(room===172){ctx.fillStyle='#4e7077';ctx.fillRect(370,180,220,250);for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#8fa3a3':'#516a77';ctx.fillRect(390+i*45,190,30,225);}}}
function drawMechanicalBackdrop(){
 const z=isMechanicalBossRoom()?{kind:'court'}:mechanicalZones[room-150],sky=ctx.createLinearGradient(0,110,0,540);sky.addColorStop(0,'#152b40');sky.addColorStop(1,'#929a96');ctx.fillStyle=sky;ctx.fillRect(0,110,960,430);
 for(let i=0;i<8;i++){const x=i*140-55,h=150+i%3*38;ctx.fillStyle=i%2?'#4c606c':'#63767c';ctx.fillRect(x,485-h,90,h);ctx.beginPath();ctx.moveTo(x-7,485-h);ctx.lineTo(x+45,230-i%3*45);ctx.lineTo(x+97,485-h);ctx.fill();ctx.fillStyle='#d8c592';for(let y=360;y<460;y+=45)ctx.fillRect(x+38,y,12,22);}
 ctx.save();ctx.globalAlpha=.23;drawGear(480,250,z.kind==='shaft'?115:80,mechanicalTicks*.006);ctx.restore();
 for(let x=65;x<960;x+=210){ctx.fillStyle='#a5aba1';ctx.fillRect(x,195,30,290);ctx.fillStyle='#d2cfb9';ctx.fillRect(x+5,195,8,290);ctx.fillStyle='#b99d68';ctx.fillRect(x-8,190,46,12);ctx.fillRect(x-8,465,46,20);ctx.strokeStyle='#d3ccb1';ctx.lineWidth=10;ctx.beginPath();ctx.arc(x+120,230,105,Math.PI,0);ctx.stroke();ctx.strokeStyle='#9d875e';ctx.lineWidth=2;ctx.stroke();}
 ctx.fillStyle='rgba(236,218,157,.14)';for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(120+i*240,115);ctx.lineTo(40+i*240,485);ctx.lineTo(240+i*240,485);ctx.fill();}
 if(z.kind==='library'){ctx.fillStyle='#4c4c46';ctx.fillRect(330,270,270,120);for(let i=0;i<20;i++){ctx.fillStyle=i%2?'#b9a478':'#819690';ctx.fillRect(340+i*13,280,9,95);}}
 if(z.kind==='court'){ctx.fillStyle='#676c66';ctx.fillRect(430,255,100,230);ctx.fillStyle='#c7b47d';ctx.fillRect(420,250,120,18);drawGear(480,310,46,0);ctx.fillStyle='#e9dcc0';ctx.fillRect(473,292,14,38);}
}
function drawMechanicalActors(){
 const gate=(box,label)=>{ctx.fillStyle='#2f4550';ctx.fillRect(box.x,box.y,box.w,box.h);ctx.strokeStyle='#d8c490';ctx.lineWidth=3;ctx.strokeRect(box.x,box.y,box.w,box.h);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#f0dfb3';ctx.fillText(label,Math.max(85,Math.min(875,box.x+box.w/2)),box.y-13);};
 if(room===150||mechanicalNeighbor('left')!==null)gate({x:5,y:405,w:48,h:80},room===150?'E 返回王冠上城':'E 左側鐘殿');
 if(mechanicalNeighbor('right')!==null)gate({x:907,y:405,w:46,h:80},room===158&&!mechanicalRelays.every(Boolean)?'王庭鐘閘・未供電':'E 右側鐘殿');
 if(mechanicalNeighbor('up')!==null)gate({x:725,y:310,w:48,h:80},room===154&&!mechanicalRelays.every(Boolean)?'王庭鐘閘・未供電':'E 上層鐘殿');
 if(mechanicalNeighbor('down')!==null)gate({x:840,y:405,w:42,h:80},'E 下層鐘殿');
 if([153,158].includes(room)){const on=mechanicalRelays[room===153?0:1];ctx.fillStyle='#6b786e';ctx.fillRect(510,420,50,65);drawGear(535,427,23,mechanicalTicks*(on?.02:0));ctx.fillStyle=on?'#bce1bf':'#e8b772';ctx.fillRect(528,425,14,22);ctx.fillStyle='#efe0b9';ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillText(on?'電鐘已啟動':'E 校準電鐘',535,389);const phase=mechanicalTicks%240;ctx.strokeStyle=phase>=165&&phase<205?'#f8e0a1':phase>=130&&phase<165?'#f5bd71':'#7d938a';ctx.lineWidth=3;ctx.strokeRect(350,phase>=130?420:478,42,phase>=130?65:7);if(phase>=165&&phase<205){ctx.fillStyle='rgba(248,224,161,.55)';ctx.fillRect(350,420,42,65);}}
 if(room===154){drawDistinctNpc('archivist',530,485);ctx.fillStyle='#efe0b9';ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillText('E 記鐘人・路線圖',530,412);}
 if(room===150){ctx.fillStyle='#7e8e80';ctx.fillRect(505,425,46,60);ctx.textAlign='center';ctx.fillStyle='#eddeb8';ctx.font='13px sans-serif';ctx.fillText('E 任務板回報 · L 目標',528,407);}
 if(room===158)gate({x:685,y:325,w:44,h:80},'E 碎鏡禮廳');
 if(room===159)gate(prisonEntrance,resonanceKeyOwned?'E 8-2・回響樂庭':'樂庭門・需機械城雙 Boss 鑰匙');
 if(room===159)gate({x:907,y:405,w:46,h:80},'E 裁決鐘庭');
 if(room===159){ctx.textAlign='center';ctx.font='14px sans-serif';ctx.fillStyle='#e7c887';ctx.fillText(mechanicalArchiveRead?'王庭密令已取得':'E 王庭密令・先清除禁衛',520,401);}
 const cp=mechanicalCheckpoints.find(c=>c.room===room);if(cp){const st=cp.station;ctx.fillStyle='#68796e';ctx.fillRect(st.x,st.y,32,46);ctx.fillStyle=st.activated?'#dae2b1':'#b5b192';ctx.fillRect(st.x+7,st.y+10,18,22);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e9dfb9';ctx.fillText('E 整備 · G 傳送',st.x+16,st.y-13);}
}
function drawMechanicalBoss(){
 const b=mechanicalBoss,s=mechanicalBossSpec();ctx.fillStyle='#384b57';ctx.fillRect(5,405,48,80);ctx.strokeStyle='#d5bc85';ctx.lineWidth=3;ctx.strokeRect(5,405,48,80);ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#ecdfbe';ctx.fillText(mechanicalBossActive()?'戰鬥中封鎖':'E 返回 · T 重打',90,390);
 if(!mechanicalBossActive()){ctx.font='22px sans-serif';ctx.fillStyle=s.color;ctx.fillText(s.name+'已平息',480,270);return;}
 ctx.save();ctx.translate(b.x+b.w/2,b.y);ctx.scale(b.direction,1);ctx.fillStyle=b.flash?'#fff1cf':s.color;
 if(room===172){ctx.fillRect(-39,28,78,54);ctx.fillStyle='#557d86';ctx.beginPath();ctx.ellipse(0,35,36,33,0,0,Math.PI*2);ctx.fill();drawGear(0,35,27,ambientTime*.03);ctx.fillStyle='#b3d0cc';ctx.fillRect(-24,-2,48,25);ctx.fillRect(-36,77,22,15);ctx.fillRect(14,77,22,15);ctx.strokeStyle='#a2b9bc';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-38,35);ctx.lineTo(-62,15);ctx.lineTo(-62,-3);ctx.moveTo(38,35);ctx.lineTo(62,10);ctx.stroke();}else if(room===173){ctx.fillStyle='#826d9c';ctx.beginPath();ctx.moveTo(-18,15);ctx.lineTo(-38,70);ctx.lineTo(39,63);ctx.lineTo(19,15);ctx.fill();ctx.fillStyle='#d6bacb';ctx.beginPath();ctx.ellipse(0,6,15,19,.2,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c8b3c8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-20,30);ctx.quadraticCurveTo(-70,-20,-78,55);ctx.moveTo(20,30);ctx.quadraticCurveTo(70,-18,78,60);ctx.stroke();drawGear(-78,55,13,ambientTime*.08);drawGear(78,60,13,-ambientTime*.08);}else if(room===160){ctx.fillRect(-b.w/2,20,b.w,58);drawGear(0,35,32,ambientTime*.02);ctx.fillStyle='#71878a';ctx.fillRect(-24,2,48,24);ctx.fillRect(-33,75,23,21);ctx.fillRect(10,75,23,21);ctx.strokeStyle='#e5d9b8';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(30,35);ctx.lineTo(78,b.state==='tell'?-20:60);ctx.stroke();ctx.fillStyle='#d3b778';ctx.fillRect(65,b.state==='tell'?-35:45,28,27);}
 else{ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(-34,66);ctx.lineTo(32,66);ctx.closePath();ctx.fill();ctx.fillStyle='#e7dcea';ctx.fillRect(-13,0,26,20);ctx.strokeStyle='#ede5f6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(10,30);ctx.lineTo(70,b.state==='tell'?0:40);ctx.stroke();for(const side of [-1,1]){ctx.strokeStyle='rgba(220,198,242,.55)';ctx.beginPath();ctx.arc(side*50,35,17,0,Math.PI*2);ctx.stroke();}}
 if(b.state==='tell'){ctx.fillStyle='#f4b975';ctx.font='bold 18px sans-serif';ctx.fillText('！',0,-16);}ctx.restore();
 for(const h of mechanicalBossHazards){
  const warning=h.delay>0;ctx.strokeStyle=warning?'#f0be7e':s.color;ctx.lineWidth=2;
  if(h.kind==='chain'){ctx.beginPath();ctx.moveTo(h.originX,h.originY);ctx.lineTo(h.x+h.w/2,h.y+h.h/2);ctx.stroke();drawGear(h.x+h.w/2,h.y+h.h/2,h.w/2,ambientTime*.05);}
  else if(h.kind==='prism'){ctx.save();ctx.translate(h.originX,h.originY);ctx.rotate(h.angle);ctx.fillStyle=warning?'rgba(229,191,244,.14)':'rgba(229,191,244,.65)';ctx.fillRect(30,-6,300,12);ctx.strokeRect(30,-6,300,12);ctx.restore();}
  else{ctx.fillStyle=warning?'rgba(246,183,104,.18)':h.kind==='water'?'rgba(139,215,225,.6)':h.kind==='mirror'?'#dbc5f2':'#efd39e';ctx.fillRect(h.x,h.y,h.w,h.h);ctx.strokeRect(h.x,h.y,h.w,h.h);}
 }
 ctx.fillStyle='#f2d6aa';ctx.font='15px sans-serif';ctx.textAlign='center';
 if(b.state==='tell'||b.state==='perform')ctx.fillText(extraBossMoveNames[b.move]||'',480,191);
 if(room===160&&b.state==='perform'&&b.move==='decree')ctx.fillText({jump:'律令：跳起，離開地面',still:'律令：保持原地',move:'律令：持續移動'}[b.rule]+' · '+Math.ceil(b.timer/60)+' 秒',480,218);
 if(room===172&&b.move==='flood'&&['tell','perform'].includes(b.state))ctx.fillText('泵池將上漲：登上兩側平台',480,218);
 ctx.fillStyle='#293b48';ctx.fillRect(280,122,400,13);ctx.fillStyle=s.color;ctx.fillRect(283,125,394*b.health/b.maxHealth,7);ctx.fillStyle='#efdfbb';ctx.font='16px sans-serif';ctx.fillText(s.name+' · '+(b.phase===2?'第二階段':'第一階段'),480,159);if(b.intro>0){ctx.font='25px sans-serif';ctx.fillText(s.name,480,260);}
}
function drawTaskMenu(){const tasks=taskEntries(),page=Math.floor(taskSelection/3);ctx.fillStyle='rgba(17,29,41,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#ecdbb6';ctx.font='bold 26px sans-serif';ctx.fillText('旅途任務',480,57);ctx.font='14px sans-serif';ctx.fillStyle='#bed0cb';ctx.fillText('目標、進度、獎勵與回報地點 · ↑↓ 選擇 · Tab 換頁',480,89);tasks.slice(page*3,page*3+3).forEach((q,i)=>{const index=page*3+i,y=120+i*112;ctx.fillStyle=index===taskSelection?'#435e6c':'#2d4452';ctx.fillRect(75,y,810,103);ctx.textAlign='left';ctx.fillStyle=q.done?'#aed2ac':'#e8d5aa';ctx.font='bold 17px sans-serif';ctx.fillText((q.done?'✓ ':q.ready?'可回報 · ':'')+q.title,95,y+24);ctx.font='14px sans-serif';ctx.fillStyle='#d7e0d5';ctx.fillText(q.goal,95,y+47);ctx.fillStyle='#d7c18c';ctx.fillText(q.progress,95,y+69);ctx.font='12px sans-serif';ctx.fillStyle='#afc9d1';ctx.fillText('獎勵 '+q.reward+' · '+q.where,95,y+91);});ctx.textAlign='center';ctx.fillStyle='#c5d4c8';ctx.font='15px sans-serif';ctx.fillText('第 '+(page+1)+'/'+Math.ceil(tasks.length/3)+' 頁 · L / Esc 關閉',480,500);}
function drawWeaponUpgrade(){ctx.fillStyle='rgba(17,29,41,.98)';ctx.fillRect(160,120,640,330);ctx.textAlign='center';ctx.fillStyle='#ead8ae';ctx.font='bold 26px sans-serif';ctx.fillText('近戰武器強化 Lv.'+weaponLevel+'/'+weaponUpgradeCosts.length,480,174);ctx.font='17px sans-serif';ctx.fillText('齒輪幣 '+money+' · 齒輪劍／細劍傷害 '+weaponDamage().toFixed(2),480,222);ctx.fillText('女同事劍技傷害 '+weaponDamage(true).toFixed(2)+' · 兩位角色共用強化',480,260);ctx.font='14px sans-serif';ctx.fillStyle='#bdcec6';ctx.fillText('每級只增加 0.25 傷害 · '+(weaponLevel<weaponUpgradeCosts.length?'下一級近戰 '+(weaponDamage()+.25).toFixed(2)+'／劍技 '+(weaponDamage(true)+.25).toFixed(2):'已達傷害上限'),480,302);ctx.fillStyle='#56746e';ctx.fillRect(310,345,340,55);ctx.fillStyle='#f0dfb9';ctx.font='19px sans-serif';ctx.fillText(weaponLevel===weaponUpgradeCosts.length?'已達最高強化':'Enter / E / 點選：'+weaponUpgradeCosts[weaponLevel]+' 幣強化',480,379);ctx.font='13px sans-serif';ctx.fillText('U / Esc 關閉 · 必須在已啟動的休息站附近',480,429);}
function drawMechanicalEnemy(foe){ctx.fillStyle='#d5d4bd';ctx.fillRect(foe.x+3,foe.y+8,28,21);ctx.strokeStyle='#bda574';ctx.lineWidth=3;if(foe.type===0){ctx.beginPath();ctx.moveTo(foe.x+17,foe.y+18);ctx.lineTo(foe.x+17+foe.direction*35,foe.y-8);ctx.stroke();}else if(foe.type===1){ctx.beginPath();ctx.arc(foe.x+17,foe.y+17,20,-1.1,1.1);ctx.stroke();}else{drawGear(foe.x+17,foe.y-6,19,ambientTime*.07);}ctx.fillStyle='#779d74';ctx.fillRect(foe.x+14,foe.y+10,8,5);}
function drawMechanicalMap(){
 ctx.fillStyle='rgba(18,33,45,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e9d9b3';ctx.font='bold 26px sans-serif';ctx.fillText('第九區 · 機械之城',480,60);ctx.font='15px sans-serif';ctx.fillStyle='#c2d1ca';ctx.fillText('十座鐘殿・兩層環路・兩座電鐘開啟王庭',480,100);
 const point=id=>({x:35+(id-150)%5*180,y:id<155?330:175});for(const [a,b] of mechanicalEdges){const p=point(a),q=point(b);ctx.strokeStyle='#b9ad8b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.x+82,p.y+42);ctx.lineTo(q.x+82,q.y+42);ctx.stroke();}
 mechanicalZones.forEach((z,i)=>{const id=150+i,p=point(id);ctx.fillStyle=room===id?'#647b7a':'#344b55';ctx.fillRect(p.x,p.y,165,85);ctx.strokeStyle='#cfbf94';ctx.lineWidth=room===id?3:1;ctx.strokeRect(p.x,p.y,165,85);ctx.fillStyle='#ede2c7';ctx.font='15px sans-serif';ctx.fillText(visitedRooms[id]||mechanicalSurveyed?z.name:'未探索鐘殿',p.x+82,p.y+30);ctx.font='12px sans-serif';ctx.fillText([150,155].includes(id)?'休息傳送站':[153,158].includes(id)?'電鐘・'+(mechanicalRelays[id===153?0:1]?'已供電':'待校準'):id===159?'王庭密令':z.kind==='shaft'?'升降機關':id===154?'記鐘人':'鐘殿道路',p.x+82,p.y+61);});
 mechanicalBossSpecs.forEach((b,i)=>{const x=190+i*330;ctx.fillStyle=room===b.room?'#62757d':'#344b55';ctx.fillRect(x,429,290,32);ctx.fillStyle=b.color;ctx.font='13px sans-serif';ctx.fillText(b.name+' · '+(mechanicalBossDefeated[i]?'已擊敗':'入口：'+(i===0?'王庭右側':'高冠橋高台')),x+145,451);});
 ctx.fillStyle='#d5bc98';ctx.font='13px sans-serif';ctx.fillText('機械王庭高台 → 8-2 回響樂庭（需擊敗機械城兩位 Boss）',480,128);
 ctx.fillStyle='#e2c68e';ctx.font='15px sans-serif';ctx.fillText('電鐘 '+mechanicalRelays.filter(Boolean).length+'/2 · '+(mechanicalArchiveRead?'已取得王庭密令':'目標：校準雙鐘，進入機械王庭'),480,489);ctx.fillStyle='#b8cec8';ctx.font='13px sans-serif';ctx.fillText('高台 E 上行・右下 E 下行・L 任務・Tab / Esc 關閉',480,521);
}
function drawMechanicalJournal(){ctx.fillStyle='rgba(18,33,45,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e9d9b3';ctx.font='bold 25px sans-serif';ctx.fillText('機械之城 · 王庭的停機命令',480,70);ctx.font='17px sans-serif';ctx.fillStyle='#d1d9ca';['完成沉星深井後，從王冠上城的升降梯進入。','白銅鐘殿分成兩層，三條上下道路串成探索環路。','聖機升井與雙鐘回轉井的移動平台可以搭乘。','校準懸鏈配電廊、高冠配電橋的兩座電鐘。','鏡鐘藏書院的記鐘人能記錄本區路線。','清除機械王庭禁衛，讀取十年前的停機密令。'].forEach((t,i)=>ctx.fillText(t,480,145+i*45));ctx.fillStyle='#e8c98d';ctx.fillText(mechanicalArchiveRead?'密令：那場崩塌並非意外。':'電鐘進度 '+mechanicalRelays.filter(Boolean).length+'/2',480,458);ctx.font='14px sans-serif';ctx.fillText('J / Esc 關閉',480,513);}
function drawUnderworldBackdrop(){const sky=ctx.createLinearGradient(0,110,0,540);sky.addColorStop(0,'#182238');sky.addColorStop(1,'#4e4560');ctx.fillStyle=sky;ctx.fillRect(0,0,960,540);ctx.strokeStyle='#51506d';ctx.lineWidth=13;for(let x=70;x<960;x+=180){ctx.beginPath();ctx.moveTo(x,110);ctx.lineTo(x+65,485);ctx.stroke();}ctx.strokeStyle='#867995';ctx.lineWidth=3;for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(i*170,460,115,Math.PI,0);ctx.stroke();}ctx.fillStyle='#b4b8d7';for(let i=0;i<26;i++)ctx.fillRect((i*47+ambientTime*.12)%960,160+(i*31)%300,2,3);ctx.fillStyle='rgba(125,153,170,.12)';for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(100+i*260,300+i*35,180,25,0,0,Math.PI*2);ctx.fill();}}
function drawUnderworldActors(){

 if(room===147)resonancePortal({x:725,y:325,w:48,h:80},'E 壓鳴泵心・Boss');
 if(room===148)resonancePortal({x:700,y:305,w:48,h:80},'E 懸鏈劇場・Boss');
 const gate=(x,label)=>{ctx.fillStyle='#343b56';ctx.fillRect(x,405,46,80);ctx.strokeStyle='#b9b0d4';ctx.lineWidth=2;ctx.strokeRect(x,405,46,80);ctx.fillStyle='#e2d7bc';ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(label,Math.max(80,Math.min(875,x+23)),393);};gate(5,room===142?'E 同伴休養中':'E 返回');gate(907,room===149?'E 升降梯回主城':'E 前往下一區');
 const station=underworldCheckpoints.find(c=>c.room===room);if(station){const st=station.station;ctx.fillStyle='#6b6687';ctx.fillRect(st.x,st.y,32,46);ctx.fillStyle=st.activated?'#dce9c1':'#b4b8ce';ctx.fillRect(st.x+7,st.y+10,18,22);ctx.textAlign='center';ctx.fillStyle='#e2ddc4';ctx.font='12px sans-serif';ctx.fillText('E 休息 · G 傳送',st.x+16,st.y-12);}
 if(room===142){if(!underworldCompleted)drawRobotCompanion(550,443);else drawPartyCompanion(550,431);ctx.textAlign='center';ctx.fillStyle='#e5d4c4';ctx.font='13px sans-serif';ctx.fillText(underworldCompleted?'同伴在燈旁等候':'主角正在休養',550,414);}
 if([145,147,149].includes(room)){const x=room===145?450:room===147?520:640;ctx.fillStyle='#6b6285';ctx.fillRect(x,435,38,50);ctx.fillStyle=room===145?colleagueDoubleJump?'#d9ead3':'#e7d5a0':room===147?underworldPower?'#d9ead3':'#a8bdce':underworldCompleted?'#d9ead3':'#e7d5a0';ctx.beginPath();ctx.arc(x+19,435,18,0,Math.PI*2);ctx.fill();ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#e5dbbd';ctx.fillText(room===145?'E 輕羽祭壇・二段跳':room===147?'E 泵站供電':'E 修復升降核心',x+19,402);}
 if(room===146){ctx.textAlign='center';ctx.fillStyle='#dfd4c8';ctx.font='15px sans-serif';ctx.fillText('空中放開跳躍，再按一次・登上中央高台',480,165);}
 if(room===149)drawPartyCompanion(550,431);
}
function drawUnderworldMap(){
 ctx.fillStyle='rgba(22,27,44,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e7d7be';ctx.font='bold 25px sans-serif';ctx.fillText('第八區 · 沉星深井',480,48);ctx.font='14px sans-serif';ctx.fillText('輕羽祭壇 → 恢復供電 → 歸途升降台 · 高台支線取得共鳴鑰匙',480,82);
 const pts=underworldZones.map((_,i)=>({x:35+(i<4?i:7-i)*235,y:125+Math.floor(i/4)*115}));
 for(let i=0;i<7;i++){ctx.strokeStyle='#8c83ac';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(pts[i].x+95,pts[i].y+40);ctx.lineTo(pts[i+1].x+95,pts[i+1].y+40);ctx.stroke();}
 underworldZones.forEach((z,i)=>{const p=pts[i];ctx.fillStyle=room===142+i?'#75687f':'#343d59';ctx.fillRect(p.x,p.y,190,80);ctx.strokeStyle='#b5a8c7';ctx.lineWidth=room===142+i?3:1;ctx.strokeRect(p.x,p.y,190,80);ctx.fillStyle='#e2d8c3';ctx.font='15px sans-serif';ctx.fillText(visitedRooms[142+i]?z.name:'未知深井',p.x+95,p.y+30);ctx.font='12px sans-serif';ctx.fillText(i===2?'高台 → 8-2 入口':i===3?'輕羽・二段跳':i===5?'供電・高台 Boss':i===6?'守軍・高台 Boss':i===7?'修復與回程':'深井道路',p.x+95,p.y+58);});
 deepBossSpecs.forEach((spec,i)=>{ctx.fillStyle='#42445e';ctx.fillRect(65+i*455,355,375,55);ctx.fillStyle=spec.color;ctx.font='14px sans-serif';ctx.fillText(spec.name+' · '+(deepBossDefeated[i]?'已擊敗':'入口：'+(i?'護核機庫':'破曉泵站')+'高台'),252+i*455,387);});
 ctx.fillStyle='#d8dbc2';ctx.font='15px sans-serif';ctx.fillText('二段跳 '+(colleagueDoubleJump?'已取得':'未取得')+' · 雙角色 '+(underworldCompleted?'C 切換':'完成後解鎖')+' · 共鳴鑰匙 '+(resonanceKeyOwned?'已取得':'機械城 Boss '+mechanicalBossDefeated.filter(Boolean).length+'/2'),480,453);ctx.fillText('歸途升降台 → 主城 → 機械之城；高台 Boss 為選擇挑戰 · Tab / Esc 關閉',480,500);
}
function drawUnderworldJournal(){ctx.fillStyle='rgba(22,27,44,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e7d7be';ctx.font='bold 25px sans-serif';ctx.fillText('墜橋之後 · 女同事的冒險',480,65);ctx.font='17px sans-serif';ctx.fillStyle='#cbd0dc';['高橋斷裂，兩人墜入沉星深井。主角暫時無法行動。','女同事以細劍三連擊、V 突進刺／挑空斬／落星刺前進。','近戰累積劍意：Q 收劍調息回血，V 施展近身劍技。','到輕羽祭壇按 E 獲得二段跳，攀過雙層斷井。','啟動泵站、清除護核守軍，修復歸途升降台。','完成後可隨時按 C 切換兩人，生命與資源共用。'].forEach((t,i)=>ctx.fillText(t,480,145+i*48));ctx.fillStyle='#e5d1a1';ctx.fillText(underworldCompleted?'兩人都已恢復行動，右側升降梯可返回主城。':'主角仍在等你帶回修復核心。',480,455);ctx.font='14px sans-serif';ctx.fillStyle='#b5c8d4';ctx.fillText('J / Esc 關閉',480,514);}
function drawRobotCompanion(x,y){ClockworkNPC.drawAvatar(ctx,'protagonist',x,y+42,{time:ambientTime,playerX:player.x+15,distance:Math.abs(player.x-x),...wardrobeAppearance('robot')});}
function drawPartyCompanion(x,y){if(isColleague())drawRobotCompanion(x,y+12);else drawDockCompanion(x,y,true);}
function drawPlayableColleague(){ClockworkNPC.drawAvatar(ctx,'colleague',player.x+15,player.y+42,{...heroPose(),playerX:player.x+15+player.facing*20,attacking:attackTimer>0||colleagueArtTimer>0,...wardrobeAppearance('colleague')});}

function drawColleagueAttack(){
 if(colleagueArtTimer>0){drawColleagueArt();return;}
 const progress=Math.max(0,Math.min(1,(10-attackTimer)/9)),wide=colleagueCombo===2&&!attackDown&&!attackUp;
 ctx.save();ctx.translate(player.x+15,player.y+22);ctx.scale(attackFacing,1);
 if(wide){ctx.strokeStyle='rgba(226,191,229,'+(.8-progress*.35)+')';ctx.lineWidth=10;ctx.beginPath();ctx.ellipse(7,0,120,30,0,-Math.PI/2,Math.PI/2);ctx.stroke();ctx.strokeStyle='#fbebec';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(7,0,115,27,0,-Math.PI/2,Math.PI/2);ctx.stroke();ctx.rotate(-.28+progress*.56);}
 else ctx.rotate(attackDown?1.35:attackUp?-1.45:-.65+progress*1.3);
 ctx.strokeStyle='#f3e5e8';ctx.lineWidth=wide?3:2;ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(wide?124:78,0);ctx.stroke();ctx.strokeStyle='#b79972';ctx.lineWidth=2;ctx.beginPath();ctx.arc(12,0,6,-1.4,1.4);ctx.stroke();
 if(!wide){ctx.strokeStyle='rgba(235,209,224,.5)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,68,-.45,.45);ctx.stroke();}ctx.restore();
}
function drawColleagueArt(){
 const p=1-colleagueArtTimer/14;ctx.save();ctx.translate(player.x+15,player.y+22);ctx.scale(attackFacing,1);ctx.lineCap='round';
 if(colleagueArtType==='thrust'){
  for(let i=0;i<3;i++){ctx.strokeStyle='rgba(215,184,229,'+(.45-i*.1)+')';ctx.lineWidth=5-i;ctx.beginPath();ctx.moveTo(-25-i*10,-10+i*10);ctx.lineTo(100-i*8,-10+i*10);ctx.stroke();}
  ctx.strokeStyle='#fff0f5';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(125,0);ctx.stroke();ctx.fillStyle='#f4daeb';ctx.beginPath();ctx.moveTo(125,0);ctx.lineTo(111,-5);ctx.lineTo(111,5);ctx.fill();
 }else if(colleagueArtType==='rise'){
  ctx.strokeStyle='rgba(214,184,238,.65)';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(0,-23,29,75,0,Math.PI,Math.PI*2);ctx.stroke();ctx.strokeStyle='#f5e5ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(0,-99);ctx.stroke();for(let i=0;i<4;i++){ctx.fillStyle='#c9b1e1';ctx.fillRect(-19+i*12,-20-((p*80+i*16)%65),2,5);}
 }else{
  ctx.strokeStyle='rgba(228,196,213,.45)';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-20,-18);ctx.quadraticCurveTo(-29,42,0,93);ctx.moveTo(20,-18);ctx.quadraticCurveTo(29,42,0,93);ctx.stroke();ctx.strokeStyle='#ffeddb';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,96);ctx.stroke();if(player.grounded){ctx.beginPath();ctx.ellipse(0,19,24+p*14,5,0,0,Math.PI*2);ctx.stroke();}
 }
 ctx.fillStyle='#d4b78e';ctx.fillRect(7,-3,7,6);ctx.restore();
}

function drawColleagueFragments(spread){ctx.save();for(let i=0;i<6;i++){ctx.fillStyle=i===0?'#d7c9bc':i%2?'#a77c91':'#839b90';const x=6+i%3*8+(i%2?1:-1)*spread*(20+i*5),y=5+Math.floor(i/3)*22+spread*(i*7-12);ctx.save();ctx.translate(x,y);ctx.rotate(spread*(i-2));ctx.fillRect(-5,-5,11,14);ctx.restore();}ctx.restore();}
function drawCityBridgeFall(){ctx.textAlign='center';ctx.font='20px sans-serif';ctx.fillStyle='#f0debf';if(bridgeFallTicks<65)ctx.fillText('高橋斷裂，兩人一同墜落……',480,225);drawDockCompanion(520,player.y+8,true);if(bridgeFallTicks>70){ctx.fillStyle='rgba(12,17,29,'+Math.min(1,(bridgeFallTicks-70)/80)+')';ctx.fillRect(0,0,960,540);}}
function drawIceTowerBackdrop(){
  const index=isIceTower()?room-84:10,sky=ctx.createLinearGradient(0,100,0,540);sky.addColorStop(0,room===94?'#182536':'#173542');sky.addColorStop(1,room===94?'#657781':'#769da9');ctx.fillStyle=sky;ctx.fillRect(0,0,960,540);
  ctx.fillStyle='#355363';for(let i=0;i<10;i++){const x=i*115-30,h=55+(i*41)%110,y=440+index*17;ctx.fillRect(x,y-h,65,h);ctx.beginPath();ctx.moveTo(x-7,y-h);ctx.lineTo(x+32,y-h-35);ctx.lineTo(x+72,y-h);ctx.fill();}
  ctx.strokeStyle='rgba(167,206,219,.22)';ctx.lineWidth=3;for(let x=160;x<960;x+=160){ctx.beginPath();ctx.moveTo(x,110);ctx.lineTo(x-100,485);ctx.stroke();}
  if(isIceTower()){
    ctx.fillStyle='#2b4c5c';ctx.fillRect(0,110,75,375);ctx.fillRect(885,110,75,375);ctx.strokeStyle='#8db6c5';ctx.lineWidth=5;ctx.strokeRect(75,115,810,370);
    ctx.save();ctx.globalAlpha=.16;drawGear(480,285,100,iceTowerTicks*.004);ctx.restore();
    ctx.fillStyle='#c2e0e7';for(let i=0;i<16;i++){const x=80+i*52;ctx.beginPath();ctx.moveTo(x,115);ctx.lineTo(x+20,115);ctx.lineTo(x+6,140+i%3*9);ctx.closePath();ctx.fill();}
    if(room===84){ctx.fillStyle='rgba(228,181,99,.13)';ctx.beginPath();ctx.arc(112,382,65,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e1be7f';ctx.fillRect(102,358,17,25);}
  }else{
    ctx.fillStyle='#b9d3d8';ctx.beginPath();ctx.arc(760,180,43,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#b6c5cc';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(780,402);ctx.lineTo(960,370);ctx.stroke();ctx.lineWidth=2;for(let x=790;x<960;x+=28){ctx.beginPath();ctx.moveTo(x,385-(x-790)*.18);ctx.lineTo(x,450);ctx.stroke();}ctx.textAlign='center';ctx.font='20px sans-serif';ctx.fillStyle='#e3e6d5';ctx.fillText('第七區邊境 · 冰塔之外',480,173);
  }
  ctx.fillStyle='rgba(218,239,242,.13)';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse((i*245+ambientTime*.13)%1200-100,290+i%3*55,190,25,0,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle='rgba(223,243,245,.48)';ctx.lineWidth=1;for(let i=0;i<35;i++){const x=(i*39+ambientTime*.5)%960,y=120+(i*31+ambientTime*.4)%360;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4,y-2);ctx.stroke();}
}
function drawIceTowerActors(){
  const gate=(box,label,captionY=box.y-12)=>{ctx.fillStyle='#315362';ctx.fillRect(box.x,box.y,box.w,box.h);ctx.strokeStyle='#c4e4e9';ctx.lineWidth=2;ctx.strokeRect(box.x,box.y,box.w,box.h);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e1e7cc';ctx.fillText(label,Math.max(80,Math.min(875,box.x+box.w/2)),captionY);};
  gate({x:5,y:405,w:48,h:80},room===84?'E 返回第六區':room===94?'E 返回冰塔':'E 返回下層');
  const checkpoint=towerCheckpoints.find(c=>c.room===room);
  if(checkpoint){const s=checkpoint.station;ctx.fillStyle='#536f79';ctx.fillRect(s.x,s.y,s.w,s.h);ctx.fillStyle=s.activated?'#e7c58a':'#8bafb8';ctx.fillRect(s.x+7,s.y+9,18,23);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e7e1c2';ctx.fillText('E 休息 · G 傳送',s.x+16,s.y-12);}
  if(room===94){drawDockCompanion(550,431,true);ctx.textAlign='center';ctx.fillStyle='#e3d0ca';ctx.font='13px sans-serif';ctx.fillText('E 女同事',550,414);ctx.fillStyle='#a5bfc8';ctx.fillRect(825,427,50,58);ctx.font='12px sans-serif';ctx.fillText('封凍的鐵橋',850,415);return;}
  const level=iceTowerLevel();gate(level.gate,room===93?'E 穿過冰冠・前往第七區':'E 攀上第 '+(room-82)+' 層',level.gate.y+level.gate.h+31);
  for(const jet of level.jets){const state=towerJetState(jet);ctx.fillStyle=state==='warning'?'#e5b575':'#a7c9d3';ctx.fillRect(jet.x-4,jet.y+jet.h-5,jet.w+8,5);if(state!=='idle'){ctx.fillStyle=state==='active'?'rgba(201,237,242,.7)':'rgba(227,186,123,.17)';ctx.fillRect(jet.x,jet.y,jet.w,jet.h);ctx.strokeStyle=state==='active'?'#d2f1f4':'#edc58d';ctx.setLineDash(state==='warning'?[4,5]:[]);ctx.strokeRect(jet.x,jet.y,jet.w,jet.h);ctx.setLineDash([]);}}
  for(const gear of level.gears){const p=towerGearPose(gear);drawGear(p.x,p.y,gear.r,iceTowerTicks*.06);ctx.strokeStyle='#c1e5ed';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,gear.r+4,0,Math.PI*2);ctx.stroke();}
  if(room===86){drawGear(iceTowerPogo.x+27,iceTowerPogo.y+9,24,iceTowerTicks*.045);ctx.fillStyle=iceTowerPogo.flash?'#f4ffdd':'#b8e4b9';ctx.fillRect(iceTowerPogo.x,iceTowerPogo.y,54,5);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#d7e8be';ctx.fillText('S＋左鍵 下劈反彈',iceTowerPogo.x+27,iceTowerPogo.y+39);}
  for(const p of level.platforms)if(p.towerLift){ctx.strokeStyle='#a3c3ce';ctx.lineWidth=3;for(const x of [p.x+12,p.x+p.w-12]){ctx.beginPath();ctx.moveTo(x,120);ctx.lineTo(x,p.y);ctx.stroke();}drawGear(p.x+p.w/2,145,18,iceTowerTicks*.03);}
  for(const line of aerialZiplines){if(line.room!==room)continue;ctx.strokeStyle='#e2bc7c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(line.x1,line.y1);ctx.lineTo(line.x2,line.y2);ctx.stroke();for(const [x,y] of [[line.x1,line.y1],[line.x2,line.y2]]){ctx.fillStyle='#496d7a';ctx.fillRect(x-4,y-20,8,80);drawGear(x,y,12,iceTowerTicks*.03);}const t=aerialZiplineRide?.line===line?aerialZiplineRide.t:0,x=line.x1+(line.x2-line.x1)*t,y=line.y1+(line.y2-line.y1)*t;ctx.fillStyle='#dfba7e';ctx.fillRect(x-10,y-7,20,14);ctx.strokeStyle='#e4d5a8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+7);ctx.lineTo(x,y+34);ctx.stroke();ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#efd49f';ctx.fillText('E 蒸汽滑索',line.x1+35,line.y1-33);}
  ctx.textAlign='left';ctx.font='13px sans-serif';ctx.fillStyle='#d1e4e7';ctx.fillText('冰塔 '+(room-83)+' / 10 · '+(room===84?'塔基休息站':level.safe?'安全落腳層':'機關試煉層'),24,128);
}
function drawIceTowerMap(){
  ctx.fillStyle='rgba(17,34,45,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e4dfc6';ctx.font='bold 25px sans-serif';ctx.fillText('霜冠冰塔 · 通往第七區',480,55);ctx.strokeStyle='#8fb3c0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(480,115);ctx.lineTo(480,426);ctx.stroke();
  iceTowerLevels.forEach((level,i)=>{const y=115+(9-i)*33,known=i<=iceTowerReached;ctx.fillStyle=room===84+i?'#577c87':known?'#294956':'#1b3442';ctx.fillRect(325,y,310,28);ctx.strokeStyle=room===84+i?'#ead09b':i===0?'#b7d6b3':'#739eaf';ctx.lineWidth=room===84+i?3:1;ctx.strokeRect(325,y,310,28);ctx.fillStyle=known?'#e3dfc5':'#7f9fac';ctx.font='14px sans-serif';ctx.fillText((i+1)+'F '+(known?level.name:'未抵達')+(i===0?' · 休息站':''),480,y+20);});
  ctx.fillStyle='#34505d';ctx.fillRect(45,414,190,40);ctx.fillRect(720,95,195,55);ctx.fillStyle='#d7dfcc';ctx.font='15px sans-serif';ctx.fillText('第六區・封存調度室',140,440);ctx.fillText('第七區邊境',817,119);ctx.font='12px sans-serif';ctx.fillText(iceTowerCleared?'塔頂道路已打通':'登上冰冠後開啟',817,139);ctx.strokeStyle='#9dbac4';ctx.beginPath();ctx.moveTo(235,435);ctx.lineTo(325,426);ctx.moveTo(635,132);ctx.lineTo(720,122);ctx.stroke();ctx.fillStyle='#c4d9d9';ctx.font='14px sans-serif';ctx.fillText('最高抵達 '+(iceTowerReached+1)+'/10 層 · '+(iceTowerCleared?'冰冠核心已通過':'繼續向塔頂攀登'),480,493);ctx.fillText('Tab / Esc 關閉 · 塔基與第七區入口可休息、存檔與傳送',480,522);
}
function drawIceTowerJournal(){
  ctx.fillStyle='rgba(17,34,45,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e7dfc4';ctx.font='bold 25px sans-serif';ctx.fillText(room===94?'第七區邊境 · 冰塔之外':'霜冠冰塔 · 十層攀登',480,65);ctx.fillStyle='#c6dce1';ctx.font='17px sans-serif';const lines=['入口位於第六區封存調度室右側，完成三 Boss 連戰後解鎖。','先觀察橘色霜閘預警，再連續跳躍穿過冷凝噴流。','碎冰平台停留過久會崩落；旋轉齒輪需掌握通行節奏。','升降冰井搭乘平台上行，天纜斷層利用 E 滑索接續高台。','綠色齒輪可用 S＋滑鼠左鍵下劈反彈，T 可重試本層。','塔基與第七區邊境設休息站，中途需連續攀登。'];lines.forEach((line,i)=>ctx.fillText(line,480,135+i*45));ctx.fillStyle='#dfd7ae';ctx.fillText('最高 '+(iceTowerReached+1)+'/10 層 · '+(iceTowerCleared?'塔頂道路已打通':'登頂首次可獲得 60 幣'),480,434);ctx.fillStyle='#bcd0d9';ctx.font='14px sans-serif';ctx.fillText('J / Esc 關閉',480,510);
}
function drawAerialBackdrop(){
  const zone=isAerialBossRoom()?aerialBossSpec():aerialZones[room-67],sheltered=['station','shelter','archive'].includes(zone.kind);
  const sky=ctx.createLinearGradient(0,110,0,540);sky.addColorStop(0,'#162c41');sky.addColorStop(1,'#789ba7');ctx.fillStyle=sky;ctx.fillRect(0,0,960,540);
  ctx.fillStyle='#b8d2dc';ctx.beginPath();ctx.arc(780,190,47,0,Math.PI*2);ctx.fill();
  for(let layer=0;layer<3;layer++){
    ctx.fillStyle=['#294758','#3e6171','#577b8a'][layer];
    for(let i=0;i<9;i++){const x=i*140-45+layer*20,h=60+(i*43+room*17)%110;ctx.fillRect(x,440-h+layer*17,75,h);ctx.beginPath();ctx.moveTo(x-8,440-h+layer*17);ctx.lineTo(x+35,415-h+layer*17);ctx.lineTo(x+83,440-h+layer*17);ctx.fill();}
  }
  ctx.strokeStyle='#304957';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(0,290);ctx.lineTo(960,245);ctx.stroke();
  ctx.strokeStyle='#88a1aa';ctx.lineWidth=2;for(let x=0;x<960;x+=60){ctx.beginPath();ctx.moveTo(x,278-x*.046);ctx.lineTo(x+36,290-x*.046);ctx.stroke();}
  for(let i=0;i<5;i++){const x=((i*245+ambientTime*.12)%1260)-150,y=400+i%2*40;ctx.fillStyle='rgba(192,220,224,.13)';ctx.beginPath();ctx.ellipse(x,y,180,29,0,0,Math.PI*2);ctx.fill();}
  if(sheltered){
    ctx.fillStyle='#293f4a';ctx.fillRect(95,165,770,60);ctx.fillRect(100,225,20,260);ctx.fillRect(840,225,20,260);
    ctx.fillStyle='#7e654a';ctx.fillRect(128,221,704,8);ctx.fillStyle='#d5b882';ctx.font='17px sans-serif';ctx.textAlign='center';ctx.fillText(zone.kind==='archive'?'封存調度檔案 · 十年前':zone.kind==='shelter'?'候車室 · 注意保暖':'霜汽天軌 · 雲端月台',480,202);
    ctx.fillStyle='#866443';for(const x of [270,570]){ctx.fillRect(x,452,105,10);ctx.fillRect(x+7,462,8,23);ctx.fillRect(x+90,462,8,23);}
    if(zone.kind==='archive'){ctx.fillStyle='#263944';ctx.fillRect(350,235,255,88);ctx.strokeStyle='#b5b699';ctx.strokeRect(350,235,255,88);ctx.fillStyle='#adcbc8';ctx.font='15px sans-serif';ctx.fillText(aerialArchiveRead?'停機命令 · 來源不明':'等待信號恢復……',478,280);}
  }
  if(zone.kind==='pipes'||zone.kind==='workshop'){
    ctx.strokeStyle='#607d88';ctx.lineWidth=18;for(const y of [170,245]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(960,y);ctx.stroke();}
    ctx.strokeStyle='#b9d2d8';ctx.lineWidth=2;for(let x=80;x<960;x+=150){ctx.strokeRect(x,158,25,100);}
  }
  if(zone.kind==='signal'){ctx.fillStyle='#344b59';for(const x of [80,805]){ctx.fillRect(x,150,30,335);ctx.strokeStyle='#9bb9bd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-20,160);ctx.lineTo(x+50,320);ctx.moveTo(x+50,160);ctx.lineTo(x-20,320);ctx.stroke();ctx.fillStyle='#b6daca';ctx.beginPath();ctx.arc(x+15,150,9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#344b59';}}
  if(zone.kind==='cargo'){ctx.fillStyle='#506879';for(const x of [100,540,825]){ctx.fillRect(x,435,48,50);ctx.strokeStyle='#b8ccd0';ctx.lineWidth=2;ctx.strokeRect(x+3,438,42,44);}}
  ctx.strokeStyle='rgba(210,232,235,.42)';ctx.lineWidth=1;
  for(let i=0;i<32;i++){const x=(i*41+ambientTime*.6)%960,y=120+(i*29+ambientTime*.32)%370;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+5,y-2);ctx.stroke();}
}
function drawAerialEnemyDetails(foe){
  ctx.strokeStyle='#c4dce2';ctx.lineWidth=3;
  if(foe.type===0){
    ctx.fillStyle='#405c6b';ctx.beginPath();ctx.arc(foe.x+17,foe.y+29,21,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.save();ctx.translate(foe.x+17,foe.y+29);ctx.rotate(foe.state==='lunge'?ambientTime*.45:ambientTime*.07);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,20);ctx.stroke();}ctx.restore();ctx.fillStyle='#c3eb9c';ctx.fillRect(foe.x+12,foe.y+10,10,7);
  }else if(foe.type===1){
    ctx.fillStyle='#9dbdc9';ctx.fillRect(foe.x+4,foe.y+1,26,14);ctx.fillStyle='#46637a';ctx.fillRect(foe.x+4,foe.y+23,26,17);
    ctx.beginPath();ctx.moveTo(foe.x+17,foe.y+24);ctx.lineTo(foe.x+17+foe.direction*31,foe.y+19);ctx.stroke();
    ctx.fillStyle='#d7edf0';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(foe.x+4+i*11,foe.y-3);ctx.lineTo(foe.x+8+i*11,foe.y-19);ctx.lineTo(foe.x+12+i*11,foe.y-3);ctx.fill();}
  }else{
    ctx.fillStyle='#8daab8';ctx.fillRect(foe.x-3,foe.y+5,40,24);
    ctx.save();ctx.translate(foe.x+17,foe.y+9);ctx.rotate(Math.sin(ambientTime*.4)*.3);ctx.fillStyle='#d0e3e7';ctx.fillRect(-37,-3,74,5);ctx.restore();ctx.fillStyle='#cbeb96';ctx.fillRect(foe.x+10,foe.y+15,14,4);
  }
  if(foe.state==='warning'){
    ctx.textAlign='center';ctx.fillStyle='#f2d396';ctx.font='12px sans-serif';ctx.fillText(['輪刃衝撞','三向冰針','俯衝鎖定'][foe.type],foe.x+17,foe.y-37);
    ctx.strokeStyle='rgba(201,230,237,.6)';ctx.lineWidth=1;
    if(foe.type===0)ctx.strokeRect(foe.direction>0?foe.x+34:foe.x-140,455,140,30);
    else {ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(foe.x+17,foe.y+20);ctx.lineTo(foe.targetX+15,foe.targetY+20);ctx.stroke();ctx.setLineDash([]);}
  }
}
function drawAerialActors(){
  drawCitadelProjectiles();
  drawAerialQuestActors();
  const gate=(box,label,color='#c0dce3')=>{ctx.fillStyle='#283e4b';ctx.fillRect(box.x,box.y,box.w,box.h);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(box.x,box.y,box.w,box.h);ctx.textAlign='center';ctx.fillStyle=color;ctx.font='12px sans-serif';ctx.fillText(label,Math.max(80,Math.min(880,box.x+box.w/2)),box.y-12);};
  if(room===67||room>=77||aerialNeighbor('left')!==null)gate({x:5,y:405,w:48,h:80},room===67?'E 返回巨鐘觀測台':room>=77?(aerialGauntletActive()?'完成三波後開啟':'E 返回主線'):'E 左行');
  for(const spec of aerialSideSpecs)if(spec.parent===room)gate(spec.gate,'E '+aerialZones[spec.room-67].name,'#e0c18a');
  if(room===78)gate({x:900,y:310,w:48,h:80},'E 返回逆風高架','#e0c18a');
  if(aerialNeighbor('right')!==null)gate({x:907,y:405,w:46,h:80},room===75&&!aerialRelays.every(Boolean)?'調度室 · 信號不足':'E 右行');
  if(aerialNeighbor('up')!==null)gate(citadelUpGate,'E 上層鐵道');
  if(aerialNeighbor('down')!==null)gate(citadelDownGate,room===71&&!aerialRelays.every(Boolean)?'調度室 · 信號不足':'E 下層鐵道');
  const checkpoint=aerialCheckpoints.find(c=>c.room===room);
  if(checkpoint){const station=checkpoint.station;ctx.fillStyle='#58747b';ctx.fillRect(station.x,station.y,station.w,station.h);ctx.fillStyle=station.activated?'#c5ebd7':'#a89a77';ctx.fillRect(station.x+7,station.y+10,18,22);ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#e2e7d1';ctx.fillText(station.activated?'E 休息 · G 傳送':'休息傳送站',station.x+16,station.y-12);}
  if(room===(aerialCheckpoints[1].station.activated?72:67)){drawDockCompanion(550,431,true);ctx.textAlign='center';ctx.fillStyle='#ebd5d0';ctx.font='12px sans-serif';ctx.fillText('E 女同事',550,415);}
  if(room===72){
    const warm=aerialWarmthQuest===2;ctx.fillStyle='#5c7078';ctx.fillRect(660,437,48,48);ctx.strokeStyle=warm?'#e3b270':'#93b8c4';ctx.lineWidth=5;for(let x=670;x<=700;x+=10){ctx.beginPath();ctx.moveTo(x,445);ctx.lineTo(x,477);ctx.stroke();}ctx.fillStyle=warm?'rgba(237,179,99,.12)':'rgba(164,205,225,.1)';ctx.beginPath();ctx.arc(684,458,53,0,Math.PI*2);ctx.fill();ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle=warm?'#f0cc92':'#c5d9e0';ctx.fillText(warm?'暖爐已修復':'暖爐損壞 · 零件 '+aerialParts.filter(Boolean).length+'/3',684,423);
  }
  if(room===77){
    drawDistinctNpc('station',126,485);ctx.textAlign='center';ctx.fillStyle='#dbdfc4';ctx.font='12px sans-serif';ctx.fillText('E 老站務員・冬栓',126,385);
  }
  if(room===76)gate({x:907,y:405,w:46,h:80},iceTowerCleared?'E 冰塔・前往第七區':bossRushCleared?'E 霜冠冰塔':'冰塔・完成三連戰後開啟','#c9e4ed');
  const relay=aerialRelayRooms.indexOf(room);
  if(relay>=0||room===76){const active=relay>=0?aerialRelays[relay]:aerialArchiveRead;ctx.fillStyle='#667f88';ctx.fillRect(aerialConsole.x,aerialConsole.y,36,50);ctx.fillStyle=active?'#ceebad':'#daa76d';ctx.fillRect(aerialConsole.x+8,aerialConsole.y+9,20,22);ctx.textAlign='center';ctx.fillStyle='#e9e3c7';ctx.font='13px sans-serif';ctx.fillText(active?'已完成':relay>=0?'E 啟動信號':'E 讀取調度紀錄',aerialConsole.x+18,aerialConsole.y-13);}
  aerialCaches.forEach((cache,i)=>{if(cache.room!==room)return;ctx.fillStyle=aerialLoot[i]?'#627984':'#b3a27a';ctx.fillRect(cache.x,cache.y+5,26,25);ctx.fillStyle='#d5e5d4';ctx.fillRect(cache.x+10,cache.y+12,6,10);ctx.textAlign='center';ctx.fillStyle='#e4e0c8';ctx.font='12px sans-serif';ctx.fillText(aerialLoot[i]?'已領取':'天軌補給',cache.x+13,cache.y-8);});
  aerialWarmthParts.forEach((part,i)=>{if(part.room!==room||aerialParts[i])return;ctx.fillStyle='#d9b373';ctx.fillRect(part.x,part.y+6,part.w,18);ctx.strokeStyle='#f0d697';ctx.lineWidth=2;for(let x=part.x+3;x<part.x+part.w;x+=5){ctx.beginPath();ctx.moveTo(x,part.y+2);ctx.lineTo(x,part.y+28);ctx.stroke();}ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#f4dcab';ctx.fillText('暖爐零件',room===78?part.x-70:part.x+11,part.y-10);});
  const lift=roomPlatforms[room].find(p=>p.aerialLift);
  if(lift){ctx.strokeStyle='#9db6bf';ctx.lineWidth=3;for(const x of [lift.x+12,lift.x+lift.w-12]){ctx.beginPath();ctx.moveTo(x,145);ctx.lineTo(x,lift.y);ctx.stroke();}drawGear(lift.x+lift.w/2,180,26,ambientTime*.025);}
  if(room===69){const cycle=wildTicks%220,active=cycle>=135&&cycle<178;ctx.fillStyle=cycle>=105&&cycle<135?'#e2c485':'#a2b9c0';ctx.fillRect(aerialJet.x,478,aerialJet.w,7);if(active){ctx.fillStyle='rgba(200,235,241,.65)';ctx.fillRect(aerialJet.x,aerialJet.y,aerialJet.w,aerialJet.h);}ctx.textAlign='center';ctx.fillStyle='#e4e6cc';ctx.font='12px sans-serif';ctx.fillText(cycle>=105&&cycle<135?'冷凝噴流預警':'定時冷凝噴口',aerialJet.x+19,385);}
  for(const line of aerialZiplines){
    if(line.room!==room)continue;
    ctx.strokeStyle='#273f4c';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(line.x1,line.y1);ctx.lineTo(line.x2,line.y2);ctx.stroke();ctx.strokeStyle='#e3bc77';ctx.lineWidth=2;ctx.stroke();
    for(const [x,y] of [[line.x1,line.y1],[line.x2,line.y2]]){ctx.fillStyle='#566e7a';ctx.fillRect(x-5,y-25,10,85);drawGear(x,y,12,ambientTime*.02);}
    const riding=aerialZiplineRide?.line===line,t=riding?aerialZiplineRide.t:0,x=line.x1+(line.x2-line.x1)*t,y=line.y1+(line.y2-line.y1)*t;
    ctx.fillStyle='#dcb97e';ctx.fillRect(x-11,y-8,22,15);ctx.strokeStyle='#e8d9ad';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+7);ctx.lineTo(x,y+(riding?36:27));ctx.moveTo(x-9,y+27);ctx.lineTo(x+9,y+27);ctx.stroke();
    ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#f2d89f';ctx.fillText(riding?'滑索中 · 跳躍離索':'E 蒸汽滑索 ↔',line.room===78&&line.x1===110?200:line.x1+30,line.room===78&&line.x1===110?365:line.y1-35);
  }
  if(room===78){ctx.strokeStyle=aerialTrialCleared?'#c0e4b2':'#e2c48c';ctx.lineWidth=2;ctx.strokeRect(aerialTrialGoal.x,aerialTrialGoal.y,45,42);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e9dcc0';ctx.fillText(aerialTrialCleared?'試煉已完成':'三段滑索終點',740,365);}
  if(room===79){
    if(aerialGauntletActive()){ctx.strokeStyle='#c8b887';ctx.lineWidth=3;for(let y=410;y<480;y+=18){ctx.beginPath();ctx.moveTo(8,y);ctx.lineTo(52,y+14);ctx.stroke();}}
    ctx.textAlign='center';ctx.fillStyle='#e9d7aa';ctx.font='17px sans-serif';ctx.fillText(aerialGauntletCleared?'末班守線戰 · 已完成':'末班守線戰 · '+(gauntletWait>0?'準備第 '+gauntletWave+' 波':'第 '+gauntletWave+' / 3 波'),480,162);
    if(aerialGauntletActive()&&gauntletWait>0)for(const spec of aerialGauntletWaves[gauntletWave-1]){ctx.strokeStyle='#d8c08b';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(spec.x+17,spec.type===2?320:480,27,6,0,0,Math.PI*2);ctx.stroke();}
  }
  if(room===80){
    drawBossRushBoard();
    ctx.fillStyle='#617c84';ctx.fillRect(aerialConsole.x,aerialConsole.y,36,50);ctx.fillStyle=bossRush?'#d8bd7a':bossRushCleared?'#c3e5a7':'#d7ad72';ctx.fillRect(aerialConsole.x+8,aerialConsole.y+9,20,22);ctx.textAlign='center';ctx.font='13px sans-serif';ctx.fillStyle='#ecdbb3';ctx.fillText(bossRush?'連戰準備中':bossRushCleared?'E 再次挑戰連戰':'E 開始 Boss 連戰',aerialConsole.x+18,aerialConsole.y-13);
  }
}
function drawBossRushBoard(fullscreen=false){
  if(fullscreen){ctx.fillStyle='rgba(15,27,38,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#ebd8ac';ctx.font='bold 26px sans-serif';ctx.fillText('區域 6 · Boss 連戰路線',480,90);}
  ctx.fillStyle='rgba(27,45,56,.96)';ctx.fillRect(120,175,720,185);ctx.strokeStyle='#c2a572';ctx.lineWidth=2;ctx.strokeRect(120,175,720,185);ctx.textAlign='center';ctx.fillStyle='#e6d6ac';ctx.font='bold 19px sans-serif';ctx.fillText('終端記憶列車 · 三站連戰',480,206);
  bossRushStages.forEach((stage,i)=>{const passed=bossRush?i<bossRush.index:bossRushCleared,current=bossRush&&i===bossRush.index;ctx.fillStyle=current?'#f1ce8e':passed?'#b9d8ad':'#adc4d0';ctx.font=current?'bold 16px sans-serif':'16px sans-serif';ctx.fillText((passed?'✓ ':current?'▶ ':'')+(i+1)+'  '+stage.name,480,242+i*37);});
  ctx.font='14px sans-serif';ctx.fillStyle='#c5d8ce';ctx.fillText(bossRush?(bossRush.phase==='fight'?'正在挑戰第 '+(bossRush.index+1)+' / 3 場 · T 放棄':'下一站準備中：'+Math.ceil(bossRush.wait/60)+' 秒 · T 放棄'):bossRushCleared?'三站已完成 · 可再次挑戰（首次獎勵已領取）':'每場後生命 +1、蒸汽補滿 · 首次通關 100 幣',480,385);
  if(fullscreen){ctx.fillText('使用原本招式與專屬音樂；戰鬥記憶不改變故事與 Boss 勝利紀錄。',480,442);ctx.fillText('Tab / Esc 關閉',480,495);}
}
function drawAerialBoss(){
  const b=aerialBoss,spec=aerialBossSpec();
  ctx.fillStyle='#273f4d';ctx.fillRect(5,405,48,80);ctx.strokeStyle='#dcc895';ctx.lineWidth=2;ctx.strokeRect(5,405,48,80);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e5d8b7';ctx.fillText('T 返回列車',80,394);
  for(const h of aerialBossHazards){
    if(!h.active)continue;const warning=h.delay>0;ctx.strokeStyle=warning?'#edcd8d':spec.color;ctx.lineWidth=2;
    if(h.kind==='mist'){ctx.fillStyle=warning?'rgba(195,230,235,.12)':'rgba(195,230,235,.38)';for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(h.x+12+i*24,h.y+30,25,24,0,0,Math.PI*2);ctx.fill();}ctx.strokeRect(h.x,h.y,h.w,h.h);}
    else if(h.kind==='anchor'){ctx.beginPath();ctx.moveTo(h.x+h.w/2,h.y);ctx.lineTo(h.x+h.w/2,h.y+h.h);ctx.stroke();drawGear(h.x+h.w/2,h.y+h.h,17,ambientTime*.06);}
    else if(h.kind==='snow'){ctx.save();ctx.translate(h.x+11,h.y+11);ctx.rotate(ambientTime*.02);ctx.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*12,Math.sin(a)*12);}ctx.stroke();ctx.restore();}
    else if(h.kind==='ice'){ctx.fillStyle='#c4edf1';ctx.beginPath();ctx.moveTo(h.x+7,h.y);ctx.lineTo(h.x+14,h.y+7);ctx.lineTo(h.x+7,h.y+14);ctx.lineTo(h.x,h.y+7);ctx.closePath();ctx.fill();}
    else if(h.kind==='blade'){drawGear(h.x+9,h.y+4,13,ambientTime*.2);ctx.fillStyle='#e1c28b';ctx.fillRect(h.x+5,h.y,8,8);}
    else if(h.kind==='dial'){ctx.fillStyle=warning?'rgba(197,177,224,.18)':'rgba(211,190,235,.8)';ctx.beginPath();ctx.arc(h.x+20,h.y+19,24,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.font='bold 17px sans-serif';ctx.fillStyle='#f0deb7';ctx.fillText(warning?Math.max(1,Math.ceil(h.delay/25)):'✦',h.x+20,h.y+25);}
    else {ctx.fillStyle=warning?'rgba(229,203,153,.1)':h.kind==='cut'?'rgba(226,201,244,.65)':'rgba(180,222,235,.7)';ctx.fillRect(h.x,h.y,h.w,h.h);if(warning)ctx.setLineDash([5,5]);ctx.strokeRect(h.x,h.y,h.w,h.h);ctx.setLineDash([]);if(h.kind==='beam'&&!warning){ctx.fillStyle='#f0e5ff';ctx.fillRect(h.x+h.w/2-3,h.y,6,h.h);}}
  }
  if(b.state==='blink'){ctx.strokeStyle='#d5c6ed';ctx.lineWidth=3;ctx.beginPath();ctx.arc(player.x<480?764:129,445,35,0,Math.PI*2);ctx.stroke();return;}
  const x=b.x+b.w/2,y=b.y;ctx.save();ctx.translate(x,y);ctx.scale(b.direction,1);ctx.fillStyle=b.flash?'#ffffff':spec.color;
  if(spec.kind==='frost'){
    ctx.beginPath();ctx.ellipse(0,43,43,34,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#597d8c';ctx.fillRect(-29,8,58,22);ctx.fillRect(-25,69,15,15);ctx.fillRect(10,69,15,15);ctx.fillStyle='#d4edf0';ctx.fillRect(-35,5,70,9);ctx.fillRect(-9,-8,18,16);ctx.fillStyle='#244a5c';ctx.fillRect(-19,28,38,15);ctx.fillStyle='#bcec91';ctx.fillRect(-14,33,10,5);ctx.fillRect(5,33,10,5);ctx.strokeStyle='#d3e7e8';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-37,40);ctx.lineTo(-65,20);ctx.lineTo(-65,8);ctx.moveTo(38,43);ctx.lineTo(56,48);ctx.stroke();for(let i=0;i<3;i++){ctx.fillStyle='rgba(209,235,236,.25)';ctx.beginPath();ctx.arc(-65+Math.sin(ambientTime*.05+i)*6,-2-i*14,5+i*2,0,Math.PI*2);ctx.fill();}
  }else if(spec.kind==='spider'){
    ctx.strokeStyle='#b28f5f';ctx.lineWidth=5;for(const side of [-1,1])for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(side*24,25+i*4);ctx.lineTo(side*(45+i*5),18+i*11);ctx.lineTo(side*(58+i*3),62);ctx.stroke();}ctx.fillStyle=b.flash?'#fff8df':'#667d85';ctx.beginPath();ctx.ellipse(0,30,37,27,0,0,Math.PI*2);ctx.fill();drawGear(0,27,24,ambientTime*.05);ctx.fillStyle='#d8b47a';ctx.fillRect(-28,10,56,23);ctx.fillStyle='#9deb91';for(let i=0;i<4;i++)ctx.fillRect(-21+i*12,17,6,7);ctx.strokeStyle='#ddc9a0';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-13,40);ctx.lineTo(-22,54);ctx.moveTo(13,40);ctx.lineTo(22,54);ctx.stroke();
  }else{
    ctx.fillStyle=b.flash?'#ffffff':'#726382';ctx.beginPath();ctx.moveTo(-21,29);ctx.lineTo(-37,85);ctx.lineTo(0,73);ctx.lineTo(35,85);ctx.lineTo(20,29);ctx.closePath();ctx.fill();ctx.fillStyle='#c3afd2';ctx.fillRect(-15,24,30,41);ctx.fillStyle='#36435b';ctx.beginPath();ctx.arc(0,17,24,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#dbc49c';ctx.lineWidth=3;ctx.stroke();for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.fillStyle='#d8c6e3';ctx.fillRect(Math.sin(a)*19-1,17+Math.cos(a)*19-1,2,3);}ctx.strokeStyle='#c5ed99';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(0,17);ctx.lineTo(13,23);ctx.stroke();ctx.strokeStyle='#c0a6d4';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-18,39);ctx.lineTo(-44,48);ctx.moveTo(18,39);ctx.lineTo(44,24);ctx.stroke();ctx.fillStyle='#4b4260';ctx.fillRect(-15,67,11,22);ctx.fillRect(5,67,11,22);
  }
  ctx.restore();
  if(['warning','diveTell'].includes(b.state)){const names={mist:'冷霧擴散',thaw:'平台結冰',snow:'緩落霜晶',anchors:'吊纜封路',fan:'霜針環射',pillars:'結霜落柱',leap:'壓釜重躍',rush:'拉索突襲',blades:'切線回刃',hang:'吊掛俯衝',beams:'停秒光束',mines:'倒數鐘刃',blink:'刻度瞬步',cut:'瞬步連斬'};ctx.textAlign='center';ctx.font='15px sans-serif';ctx.fillStyle='#f1d18d';ctx.fillText(b.state==='diveTell'?'吊掛俯衝 · 留意落點':names[b.move],Math.max(160,Math.min(790,x)),Math.max(190,y-28));if(b.state==='diveTell'){ctx.strokeStyle='#e5c895';ctx.beginPath();ctx.ellipse(b.targetX,480,65,6,0,0,Math.PI*2);ctx.stroke();}}
}
function drawAerialBossBackdrop(){
  const spec=aerialBossSpec();ctx.strokeStyle=spec.kind==='frost'?'#749ca9':spec.kind==='spider'?'#9b895f':'#8f7eaa';ctx.lineWidth=5;
  if(spec.kind==='frost'){
    ctx.fillStyle='rgba(67,105,126,.7)';ctx.fillRect(360,185,240,250);ctx.strokeRect(360,185,240,250);ctx.strokeStyle='#9ebfc7';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(360,215);ctx.lineTo(300,215);ctx.lineTo(300,320);ctx.moveTo(600,215);ctx.lineTo(660,215);ctx.lineTo(660,320);ctx.stroke();ctx.fillStyle='#bad5dc';for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(370+i*38,185);ctx.lineTo(390+i*38,185);ctx.lineTo(377+i*38,212+i%3*14);ctx.closePath();ctx.fill();}ctx.strokeStyle='#a4cbd4';ctx.lineWidth=2;ctx.beginPath();ctx.arc(480,290,55,0,Math.PI*2);ctx.stroke();
  }else if(spec.kind==='spider'){
    ctx.strokeStyle='rgba(174,154,110,.6)';ctx.lineWidth=2;for(let i=0;i<7;i++){ctx.beginPath();ctx.moveTo(270+i*70,135);ctx.lineTo(480,310);ctx.stroke();}for(const radius of [45,90,135]){ctx.beginPath();ctx.ellipse(480,275,radius,radius*.55,0,Math.PI,Math.PI*2);ctx.stroke();}ctx.strokeStyle='#8a744f';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(180,155);ctx.lineTo(780,155);ctx.stroke();for(const x of [230,480,730])drawGear(x,155,20,ambientTime*.015);
  }else{
    ctx.fillStyle='rgba(59,48,82,.65)';ctx.beginPath();ctx.arc(480,280,135,0,Math.PI*2);ctx.fill();ctx.stroke();for(let i=0;i<12;i++){const angle=i*Math.PI/6;ctx.fillStyle='#bfa7cc';ctx.fillRect(478+Math.sin(angle)*116,278+Math.cos(angle)*116,5,12);}ctx.strokeStyle='#c1aed0';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(480,183);ctx.lineTo(480,280);ctx.lineTo(550,325);ctx.stroke();drawGear(480,280,18,0);
  }
}
function drawAerialBossHealth(){
  const b=aerialBoss,spec=aerialBossSpec();ctx.textAlign='center';ctx.font='bold 15px sans-serif';ctx.fillStyle='#ebddc5';ctx.fillText(spec.name+(b.phase===2?' · 核心過載':''),480,115);ctx.fillStyle='#344752';ctx.fillRect(300,122,360,14);ctx.fillStyle=spec.color;ctx.fillRect(303,125,354*b.health/b.maxHealth,8);
}
function drawAerialQuestActors(){
  const object=(x,label,color='#c5b48d')=>{ctx.fillStyle='#425d6d';ctx.fillRect(x,437,32,48);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(x,437,32,48);ctx.fillStyle=color;ctx.fillRect(x+6,445,20,5);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText(label,x+16,423);};
  if(room===67)object(720,'E 雪夜急件','#dfbd88');
  if(room===72){object(110,'E 易碎晶體','#addbe0');object(810,'E 結霜守軍','#d1c592');}
  if(room===71){drawDistinctNpc('windworker',140,485);ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e5d4a8';ctx.fillText('E 測候員・晴針',140,388);}
  aerialWindVanes.forEach((v,i)=>{if(v.room!==room)return;ctx.strokeStyle=aerialWindFixed[i]?'#b9dfa4':'#b8d6df';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(v.x+14,v.y+30);ctx.lineTo(v.x+14,v.y);ctx.moveTo(v.x,v.y+5);ctx.lineTo(v.x+28,v.y+5);ctx.lineTo(v.x+22,v.y-1);ctx.stroke();ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillStyle='#e3dfbb';ctx.fillText(aerialWindFixed[i]?'風標已校準':'E 風標 '+(i+1),v.x+14,v.y-12);});
  if(aerialQuestStates[2]===1)for(const foe of wildEnemies){const i=aerialHuntTargets.findIndex(t=>t.room===room&&t.type===foe.type);if(i>=0&&!aerialHuntDone[i]&&foe.health>0){ctx.textAlign='center';ctx.fillStyle='#efd294';ctx.font='12px sans-serif';ctx.fillText('◆ 委託目標',foe.x+17,foe.y-53);}}
  if(aerialCourierRun){ctx.textAlign='left';ctx.fillStyle='#e7d5a5';ctx.font='15px sans-serif';ctx.fillText('晶體運送 '+Math.max(0,(1200-aerialCourierRun.ticks)/60).toFixed(1)+' 秒 · 完成 '+aerialCourierRun.next+'/3 段',24,130);}
}
function drawAerialJournalTabs(){
  for(let i=0;i<2;i++){ctx.fillStyle=aerialJournalPage===i?'#52707b':'#273d4b';ctx.fillRect(180+i*300,85,300,30);ctx.textAlign='center';ctx.font='15px sans-serif';ctx.fillStyle='#e0dbc5';ctx.fillText(i?'四項新委託':'天軌旅程',330+i*300,106);}
}
function drawAerialQuestJournal(){
  ctx.fillStyle='rgba(16,30,43,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e4dfc4';ctx.font='bold 25px sans-serif';ctx.fillText('霜汽天軌 · 四項委託',480,62);drawAerialJournalTabs();
  aerialQuestSpecs.forEach((spec,i)=>{const y=129+i*88,state=aerialQuestStates[i];ctx.fillStyle='#263f4e';ctx.fillRect(100,y,760,78);ctx.strokeStyle=state===3?'#a6cd9d':'#799da9';ctx.lineWidth=1;ctx.strokeRect(100,y,760,78);ctx.textAlign='left';ctx.fillStyle='#ead8ac';ctx.font='bold 16px sans-serif';ctx.fillText(spec.name+' · '+spec.reward+' 幣',120,y+22);ctx.textAlign='right';ctx.fillStyle=state>=2?'#c5e3a9':'#b9cbd3';ctx.fillText(['未接取','進行中','待交付','已完成'][state],840,y+22);ctx.textAlign='left';ctx.fillStyle='#d4e1de';ctx.font='13px sans-serif';ctx.fillText('接取／回報：'+spec.source,120,y+44);const progress=i===1?'（'+aerialWindFixed.filter(Boolean).length+'/3）':i===2?'（'+aerialHuntDone.filter(Boolean).length+'/3）':'';ctx.fillText(spec.goal+progress,120,y+65);});
  ctx.textAlign='center';ctx.font='14px sans-serif';ctx.fillStyle='#bbd3dc';ctx.fillText('Tab / ← / → 換頁，或點選上方分頁 · J / Esc 關閉',480,515);
}
function drawAerialMap(){
  ctx.fillStyle='rgba(16,30,43,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e5dfc4';ctx.font='bold 26px sans-serif';ctx.fillText('區域 6 · 霜汽天軌',480,62);
  ctx.font='15px sans-serif';ctx.fillStyle='#bdd6df';ctx.fillText('兩層鐵道、滑索與信號塔 · 從雲端月台可返回沉鐘巨城',480,102);
  const point=id=>({x:25+(id-67)%5*185,y:145+Math.floor((id-67)/5)*94}),known=id=>visitedRooms[id]||aerialArchiveRead||aerialEdges.some(([a,b])=>a===id&&visitedRooms[b]||b===id&&visitedRooms[a]);
  ctx.strokeStyle='#779ba9';ctx.lineWidth=3;
  for(const [a,b] of aerialEdges){if(a>76||b>76||!known(a)||!known(b))continue;const p=point(a),q=point(b);ctx.beginPath();ctx.moveTo(p.x+82,p.y+36);ctx.lineTo(q.x+82,q.y+36);ctx.stroke();}
  aerialZones.slice(0,10).forEach((zone,i)=>{const id=67+i;if(!known(id))return;const p=point(id),visited=visitedRooms[id],relay=aerialRelayRooms.indexOf(id),station=aerialCheckpoints.find(c=>c.room===id);ctx.fillStyle=room===id?'#586f78':visited?'#304856':'#1d303f';ctx.fillRect(p.x,p.y,164,64);ctx.strokeStyle=room===id?'#edcf92':'#8fb6c7';ctx.lineWidth=room===id?3:1;ctx.strokeRect(p.x,p.y,164,64);ctx.fillStyle=visited||aerialArchiveRead?'#e2dfc6':'#94aebc';ctx.font='15px sans-serif';ctx.fillText(visited||aerialArchiveRead?zone.name:'未探索月台',p.x+82,p.y+24);ctx.font='12px sans-serif';const detail=station?(station.station.activated?'休息傳送站':'休息站'):relay>=0?(aerialRelays[relay]?'信號已恢復':'信號裝置'):id===76?(aerialArchiveRead?'殘頁已取得':'封存調度紀錄'):aerialZiplines.some(line=>line.room===id)?'蒸汽滑索 ↔':zone.kind==='pipes'?'冷凝噴流':'高架鐵道';ctx.fillText(visited||aerialArchiveRead?detail:'相連道路',p.x+82,p.y+50);});
  aerialSideSpecs.forEach((spec,i)=>{if(!known(spec.room))return;const x=25+i*232,y=342;ctx.fillStyle=room===spec.room?'#586f78':'#293f4e';ctx.fillRect(x,y,210,65);ctx.strokeStyle='#c7b98d';ctx.lineWidth=room===spec.room?3:1;ctx.strokeRect(x,y,210,65);ctx.fillStyle='#e3dfc6';ctx.font='15px sans-serif';ctx.fillText(aerialZones[spec.room-67].name,x+105,y+23);ctx.font='12px sans-serif';ctx.fillText('入口：'+aerialZones[spec.parent-67].name,x+105,y+47);});
  ctx.font='16px sans-serif';ctx.fillStyle='#d3dfc4';ctx.fillText('探索 '+aerialZones.filter((_,i)=>visitedRooms[67+i]).length+'/14 · 信號 '+aerialRelays.filter(Boolean).length+'/2 · '+(aerialArchiveRead?'調度殘頁已取得':'尋找十年前的紀錄'),480,432);ctx.fillStyle='#b7d0d9';ctx.font='14px sans-serif';ctx.fillText('橘色纜線：E 搭乘 · 調度室右側艙門通往十層冰塔。',480,475);ctx.fillText('Tab / Esc 關閉 · J 查看天軌紀錄',480,510);
}
function drawAerialJournal(){
  if(aerialJournalPage===1){drawAerialQuestJournal();return;}
  ctx.fillStyle='rgba(16,30,43,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e4dfc4';ctx.font='bold 25px sans-serif';ctx.fillText('霜汽天軌 · 停擺的高架鐵路',480,67);
  drawAerialJournalTabs();ctx.fillStyle='#c3d9df';ctx.font='17px sans-serif';
  const lines=['巨鐘觀測台的艙門，通向被冷凝霜覆蓋的舊鐵道。','修復雙塔信號站、西側調壓塔，開啟封存調度室。','鏽軌輪刃兵會衝撞；投針手發出三向冰針；巡軌蜂會俯衝。','蒸汽滑索可雙向搭乘：靠近按 E，跳躍、衝刺或 E 離索。','雲端月台與避風候車室可休息、更換裝備和傳送。'];
  lines.forEach((line,i)=>ctx.fillText(line,480,130+i*48));ctx.fillStyle='#d8e7be';ctx.fillText('信號 '+aerialRelays.filter(Boolean).length+'/2 · 暖爐零件 '+aerialParts.filter(Boolean).length+'/3 · '+(aerialWarmthQuest===2?'暖爐已修復':'候車室委託未完成'),480,385);
  ctx.font='14px sans-serif';ctx.fillStyle='#c9dfb8';ctx.fillText('Boss 連戰：'+(bossRushCleared?'三站已完成':'封存調度室右側高台可進入'),480,410);
  ctx.font='16px sans-serif';ctx.fillStyle='#e6cd99';ctx.fillText(aerialArchiveRead?'調度殘頁：崩塌當晚，天軌曾先收到一道停機命令。':'尚未找到十年前的調度殘頁。',480,435);ctx.fillStyle='#bad1d9';ctx.fillText('暖爐零件：維修庫高台、天纜終點、西塔高台。',480,472);ctx.fillText('J / Esc 關閉',480,510);
}
function drawWildBackdrop() {
  const kind=room===35?'duel':room===34?'gorge':wildZones[room-28].kind, trail=kind==='trail'||kind==='camp'||kind==='duel';
  const sky=ctx.createLinearGradient(0,0,0,540);
  sky.addColorStop(0,trail?'#1d3836':'#6a8976');sky.addColorStop(.62,trail?'#5d7560':'#c5c994');sky.addColorStop(1,'#494f39');
  ctx.fillStyle=sky;ctx.fillRect(0,0,960,540);
  ctx.fillStyle=trail?'#6c8670':'#e1d3a0';ctx.globalAlpha=.5;ctx.beginPath();ctx.arc(725,155,45,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  for(let layer=0;layer<3;layer++){
    ctx.fillStyle=['#627e67','#506f5c','#405d4e'][layer];ctx.globalAlpha=.45+layer*.13;
    ctx.beginPath();ctx.moveTo(0,540);
    for(let x=0;x<=1000;x+=80)ctx.lineTo(x,280+layer*62+Math.sin(x*.009+layer+(room-28)*.6)*(28-layer*5));
    ctx.lineTo(1000,540);ctx.closePath();ctx.fill();
  }
  ctx.globalAlpha=1;
  if(trail) for(let i=0;i<7;i++){
    const x=30+i*155+(room%2)*25;ctx.fillStyle='#293f36';
    ctx.beginPath();ctx.moveTo(x,485);ctx.lineTo(x+26,70+i%3*30);ctx.lineTo(x+45,100);ctx.lineTo(x+60,485);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#4b6250';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x+32,185);ctx.lineTo(x-30,130);ctx.moveTo(x+35,230);ctx.lineTo(x+105,160);ctx.stroke();
  }
  // Wind-bent reed silhouettes replace the pipes beyond the town.
  ctx.strokeStyle=trail?'#6c805a':'#8c9562';ctx.lineWidth=3;
  for(let i=0;i<20;i++){
    const x=i*53+(room%3)*9, sway=Math.sin(ambientTime*.024+i)*9;
    ctx.beginPath();ctx.moveTo(x,485);ctx.lineTo(x+8+sway,365-i%4*22);ctx.stroke();
    ctx.fillStyle='#b6b67c';ctx.beginPath();ctx.ellipse(x+9+sway,355-i%4*22,3,14,.3,0,Math.PI*2);ctx.fill();
  }
  for(let i=0;i<14;i++){
    const x=(i*79+ambientTime*(.35+i%3*.12))%1000-20,y=170+(i*47)%260;
    ctx.fillStyle=i%3===0?'rgba(184,238,108,.55)':'rgba(231,224,166,.35)';ctx.fillRect(x,y,3,2);
  }
  if(kind==='gorge'){
    ctx.fillStyle='#263b36';ctx.fillRect(350,485,220,55);
    ctx.strokeStyle='#bdad7b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(305,485);ctx.lineTo(305,445);ctx.moveTo(600,485);ctx.lineTo(600,445);ctx.stroke();
  }
  if(kind==='camp'){
    ctx.fillStyle='#484936';ctx.beginPath();ctx.moveTo(330,465);ctx.lineTo(470,260);ctx.lineTo(620,465);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#bbad76';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#1f332d';ctx.fillRect(450,367,55,98);
    ctx.fillStyle='#d9a05e';ctx.beginPath();ctx.arc(585,456,11+Math.sin(ambientTime*.12)*2,0,Math.PI*2);ctx.fill();
  }
  if(trail){ctx.fillStyle='rgba(176,198,165,.09)';for(let i=0;i<4;i++)ctx.fillRect(-30+Math.sin(ambientTime*.006+i)*35,230+i*48,1050,24);}
  if(room===28){ctx.textAlign='center';ctx.fillStyle='#e6e3b9';ctx.font='16px sans-serif';ctx.fillText('樹根之路 · 新旅程的入口',480,160);}
}
function drawWildActors() {
  if(isWildRoom())for(const platform of roomPlatforms[room]){
    ctx.strokeStyle=room<=30?'#acb77b':'#8ea078';ctx.lineWidth=1.5;
    for(let x=platform.x+5;x<platform.x+platform.w-3;x+=11){
      const h=5+(Math.floor(x)%13),sway=Math.sin(ambientTime*.035+x*.04)*4;
      ctx.beginPath();ctx.moveTo(x,platform.y);ctx.lineTo(x+sway,platform.y-h);ctx.stroke();
    }
  }
  for(const foe of wildEnemies){
    const shot=foe.shot;
    if(shot.active){ctx.fillStyle='#c5f48b';ctx.fillRect(shot.x,shot.y,shot.w,shot.h);ctx.strokeStyle='#7fa962';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(shot.x+8-shot.vx*3,shot.y+4);ctx.lineTo(shot.x+8,shot.y+4);ctx.stroke();}
    if(foe.health<=0)continue;
    const spec=(isResonanceRoom()?resonanceEnemyTypes:isMechanicalRoom()?mechanicalEnemyTypes:isUnderworld()?underworldEnemyTypes:isAerialRoom()?aerialEnemyTypes:isCitadelEnemyRoom()?citadelEnemyTypes:isDockRoom()?dockEnemyTypes:wildEnemyTypes)[foe.type];ctx.fillStyle='rgba(170,237,104,.15)';ctx.beginPath();ctx.arc(foe.x+17,foe.y+20,27,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=foe.flash?'#f4f5b6':spec.color;
    ctx.beginPath();ctx.moveTo(foe.x+5,foe.y+31);ctx.lineTo(foe.x+8,foe.y+9);ctx.lineTo(foe.x+17,foe.y);ctx.lineTo(foe.x+27,foe.y+10);ctx.lineTo(foe.x+31,foe.y+31);ctx.closePath();ctx.fill();
    ctx.fillStyle='#293f36';ctx.fillRect(foe.x+8,foe.y+13,18,9);ctx.fillRect(foe.x+6,foe.y+31,7,9);ctx.fillRect(foe.x+23,foe.y+31,7,9);
    ctx.fillStyle='#ceff89';ctx.fillRect(foe.x+(foe.direction>0?20:10),foe.y+15,5,4);
    ctx.strokeStyle='#b3ef79';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(foe.x+18,foe.y+22);ctx.lineTo(foe.x+14,foe.y+27);ctx.lineTo(foe.x+21,foe.y+30);ctx.stroke();
    if(!industrialFoesHere()&&foe.type===0){ctx.strokeStyle='#d8d9af';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(foe.x+17+foe.direction*13,foe.y+25);ctx.lineTo(foe.x+17+foe.direction*34,foe.y+7);ctx.stroke();}
    if(!industrialFoesHere()&&foe.type===1){ctx.strokeStyle='#b7c89a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(foe.x+17+foe.direction*21,foe.y+22,14,-1.4,1.4);ctx.stroke();}
    if(!industrialFoesHere()&&foe.type===2){ctx.fillStyle='rgba(202,221,173,.6)';ctx.beginPath();ctx.ellipse(foe.x-2,foe.y+5,17,5,Math.sin(ambientTime*.4)*.5,0,Math.PI*2);ctx.ellipse(foe.x+36,foe.y+5,17,5,-Math.sin(ambientTime*.4)*.5,0,Math.PI*2);ctx.fill();}
    if(isMechanicalRoom()){drawMechanicalEnemy(foe);}
    else if(isAerialRoom()){drawAerialEnemyDetails(foe);}
    else if(isCitadelEnemyRoom()){drawCitadelEnemyDetails(foe);}
    else if(isDockRoom()){
      if(foe.type===0){
        ctx.fillStyle='#684737';ctx.fillRect(foe.x+2,foe.y+9,31,23);ctx.strokeStyle='#ad9474';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(foe.x+17,foe.y+25);ctx.lineTo(foe.x+17+foe.direction*27,foe.y+(foe.state==='warning'?-13:30));ctx.stroke();ctx.fillStyle='#df9d58';ctx.fillRect(foe.x+5+foe.direction*27,foe.y+(foe.state==='warning'?-23:20),25,20);
      }else if(foe.type===1){
        ctx.fillStyle='#4a4b47';ctx.fillRect(foe.x+2,foe.y+6,30,25);ctx.fillStyle='#d98c48';ctx.fillRect(foe.x+7,foe.y+11,20,14);ctx.fillStyle='#71776c';ctx.fillRect(foe.x+9,foe.y-9,16,19);
      }else{
        ctx.fillStyle='#535f60';ctx.fillRect(foe.x-5,foe.y+4,44,27);ctx.strokeStyle='#b6a281';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(foe.x+17,foe.y+4);ctx.lineTo(foe.x+17,foe.y-20);ctx.stroke();ctx.fillStyle='#eab16a';ctx.fillRect(foe.x+8,foe.y+28,18,8);
      }
      if(shot.active){ctx.fillStyle=shot.kind==='beam'?'rgba(255,185,91,.75)':'#f2a34d';ctx.fillRect(shot.x,shot.y,shot.w,shot.h);ctx.fillStyle='#ffe3a3';if(shot.kind==='beam')ctx.fillRect(shot.x+9,shot.y,6,shot.h);}
      if(foe.state==='warning'){
        ctx.strokeStyle='#f8b86a';ctx.fillStyle='#f6cc86';ctx.textAlign='center';ctx.font='12px sans-serif';
        if(foe.type===0){ctx.strokeRect(foe.direction>0?foe.x+34:foe.x-120,469,120,16);ctx.fillText('熔錘震地',foe.x+17,foe.y-35);}
        else if(foe.type===1){ctx.beginPath();ctx.ellipse(foe.targetX,480,38,7,0,0,Math.PI*2);ctx.stroke();ctx.fillText('熔渣拋射',foe.x+17,foe.y-35);}
        else {ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(foe.x+17,foe.y+34);ctx.lineTo(foe.x+17,485);ctx.stroke();ctx.setLineDash([]);ctx.fillText('熱束鎖定',foe.x+17,foe.y-35);}
      }
    }
    ctx.fillStyle='#334235';ctx.fillRect(foe.x,foe.y-9,34,3);ctx.fillStyle='#c5db87';ctx.fillRect(foe.x,foe.y-9,34*foe.health/foe.maxHealth,3);
    if(foe.state!=='warning' && Math.abs(player.x-foe.x)<180){ctx.textAlign='center';ctx.fillStyle='#cfe69b';ctx.font='11px sans-serif';ctx.fillText(spec.name,foe.x+17,foe.y-17);}
    if(foe.state==='warning'){
      ctx.textAlign='center';ctx.fillStyle='#f1d692';ctx.font='bold 18px sans-serif';ctx.fillText('！',foe.x+17,foe.y-17);
      if(!industrialFoesHere()&&foe.type===1){ctx.strokeStyle='rgba(198,240,135,.45)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(foe.x+17,foe.y+20);ctx.lineTo(foe.targetX,foe.targetY);ctx.stroke();}
      if(!industrialFoesHere()&&foe.type===2){ctx.strokeStyle='#a7cc80';ctx.strokeRect(foe.targetX-20,foe.targetY-12,40,32);}
    }
  }
  if(room===29){
    ctx.fillStyle='#485946';ctx.fillRect(wildAltar1.x-9,wildAltar1.y+43,58,11);ctx.fillStyle='#7c8d70';ctx.fillRect(wildAltar1.x+5,wildAltar1.y+12,30,35);
    ctx.strokeStyle=altar1Claimed?'#c1e2a2':'#c1ae7c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(wildAltar1.x+20,wildAltar1.y+13,17,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=altar1Claimed?'#d9f6ae':'#cfbb7e';ctx.fillRect(wildAltar1.x+17,wildAltar1.y-7,6,37);
    ctx.textAlign='center';ctx.fillStyle='#e9e3b7';ctx.font='13px sans-serif';ctx.fillText(altar1Claimed?'祭壇 1 · 已啟動':'E 啟動祭壇 1',wildAltar1.x+20,wildAltar1.y-18);
  }
  if(room===30){ctx.textAlign='center';ctx.fillStyle='#e6dbad';ctx.font='14px sans-serif';ctx.fillText('跳躍後按 Shift 衝過斷崖',460,315);}
  if(room===31){
    const cycle=wildTicks%240;ctx.fillStyle=cycle>=100&&cycle<130?'#e4b577':'#65864f';ctx.fillRect(wildTrap.x,wildTrap.y+14,wildTrap.w,6);
    if(cycle>=130&&cycle<185){ctx.fillStyle='#b1d875';for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(wildTrap.x+i*12,wildTrap.y+20);ctx.lineTo(wildTrap.x+i*12+6,wildTrap.y-4);ctx.lineTo(wildTrap.x+i*12+12,wildTrap.y+20);ctx.fill();}}
    ctx.fillStyle='#3a5441';ctx.fillRect(wildPogoGate.x,wildPogoGate.y,wildPogoGate.w,wildPogoGate.h);ctx.strokeStyle='#b5cf92';ctx.strokeRect(wildPogoGate.x,wildPogoGate.y,wildPogoGate.w,wildPogoGate.h);
    ctx.textAlign='center';ctx.fillStyle='#e2e6be';ctx.font='13px sans-serif';ctx.fillText('E 下劈試煉',wildPogoGate.x+22,wildPogoGate.y-8);
  }
  if(room===32){
    ctx.fillStyle='#5e4935';ctx.fillRect(wildCheckpoint.x+3,wildCheckpoint.y+7,26,39);ctx.fillStyle=wildCheckpoint.activated?'#b4f2de':'#ac8a59';ctx.fillRect(wildCheckpoint.x+8,wildCheckpoint.y+12,16,20);
    ctx.fillStyle='#d7b577';ctx.fillRect(wildCheckpoint.x,wildCheckpoint.y+3,32,5);ctx.textAlign='center';ctx.fillStyle='#e7e6c3';ctx.font='13px sans-serif';ctx.fillText(wildCheckpoint.activated?'E 休息 · G 傳送':'獵者營地休息站',wildCheckpoint.x+16,wildCheckpoint.y-10);
  }
  if(room===33){
    if(!wildGauntletCleared && gauntletWait>0) for(const spawn of gauntletWaves[gauntletWave-1]) {ctx.strokeStyle='#bada7f';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(spawn.x+17,480,28,6,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#cbdb9a';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText('輻射反應',spawn.x+17,spawn.type===2?270:433);}
    ctx.textAlign='center';ctx.font='17px sans-serif';ctx.fillStyle='#e3d3a9';ctx.fillText(wildGauntletCleared?'三波車輪戰完成':gauntletWait>0?'第 '+gauntletWave+' 波即將來襲':'第 '+gauntletWave+' 波 · 剩餘 '+wildEnemies.filter(foe=>foe.health>0).length+' 名',480,235);
    if(!wildGauntletCleared){ctx.fillStyle='#5a7050';ctx.fillRect(8,405,44,80);ctx.fillRect(908,405,44,80);ctx.strokeStyle='#b6c28e';ctx.lineWidth=3;for(let y=410;y<485;y+=17){ctx.beginPath();ctx.moveTo(8,y);ctx.lineTo(52,y+15);ctx.moveTo(908,y);ctx.lineTo(952,y+15);ctx.stroke();}}
  }
  if(room===35&&(!dockEntered||bossRematchRoom===room))drawDuelist();
  if(room===34){
    for(const target of wildPogoTargets){drawGear(target.x+27,target.y+9,24,ambientTime*.035);ctx.fillStyle=target.flash?'#f0ffc4':'#a6d49b';ctx.fillRect(target.x,target.y,target.w,5);}
    ctx.fillStyle='#9bc58c';ctx.fillRect(wildPogoGoal.x,wildPogoGoal.y,wildPogoGoal.w,wildPogoGoal.h);ctx.textAlign='center';ctx.fillStyle='#e9e6bc';ctx.font='13px sans-serif';ctx.fillText('試煉終點',wildPogoGoal.x+17,wildPogoGoal.y-10);
  }
  if(room<34){ctx.fillStyle='#364e3f';ctx.fillRect(905,405,50,80);ctx.strokeStyle='#b6c697';ctx.lineWidth=3;ctx.strokeRect(907,407,46,76);ctx.textAlign='right';ctx.fillStyle='#e6ddbb';ctx.font='13px sans-serif';ctx.fillText(room===33?'E 故人決鬥場':'E 前往下一區',950,395);}
}
function drawDuelist() {
  const defeated=duelistDefeated&&bossRematchRoom!==room,x=duelist.x,y=defeated?duelist.y+15:duelist.y;
  ctx.fillStyle='rgba(159,215,126,.12)';ctx.beginPath();ctx.arc(x+18,y+26,38,0,Math.PI*2);ctx.fill();
  ctx.save();ctx.translate(x+18,y);ctx.scale(duelist.direction,1);
  ctx.fillStyle=duelist.flash?'#fff3d6':'#ddd4c2';ctx.beginPath();ctx.moveTo(-9,14);ctx.lineTo(-25,45);ctx.lineTo(-14,40);ctx.lineTo(-11,50);ctx.lineTo(9,41);ctx.lineTo(8,16);ctx.closePath();ctx.fill();
  ctx.fillStyle='#985c72';ctx.fillRect(-11,15,22,5);ctx.fillRect(-20,35,10,5);
  ctx.fillStyle='#617b76';ctx.fillRect(-9,17,18,23);ctx.fillStyle='#b0bdb1';ctx.fillRect(-8,1,17,15);
  ctx.fillStyle='#374f4e';ctx.fillRect(0,7,8,6);ctx.fillStyle='#bfe98c';ctx.fillRect(3,8,4,3);
  ctx.strokeStyle='#ba9b70';ctx.lineWidth=3;ctx.beginPath();ctx.arc(-9,5,6,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#b8ed83';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-3,23);ctx.lineTo(2,28);ctx.lineTo(-2,32);ctx.lineTo(4,36);ctx.stroke();
  ctx.fillStyle='#3e4240';ctx.fillRect(-8,40,6,defeated?0:14);ctx.fillRect(4,40,6,defeated?0:14);
  ctx.strokeStyle='#eee9d5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(9,25);
  if(duelist.state==='guard')ctx.lineTo(26,-5);else if(duelist.state==='leap')ctx.lineTo(41,53);else ctx.lineTo(duelist.state==='thrust'?78:42,duelist.state==='thrust'?24:6);ctx.stroke();
  ctx.strokeStyle='#b99868';ctx.lineWidth=3;ctx.beginPath();ctx.arc(13,24,6,-1.5,1.5);ctx.stroke();ctx.restore();
  ctx.textAlign='center';ctx.font='14px sans-serif';ctx.fillStyle='#e2d0be';
  if(defeated)ctx.fillText('她跪坐在地，仍有微弱的核心光。',480,260);
  else if(duelist.state==='warning'||duelist.state==='counterTell'){
    ctx.fillText(duelist.state==='counterTell'?'反擊突刺！':{dash:'細劍突刺！',leap:'空中穿刺！',guard:'招架姿勢：等待破綻'}[duelist.move],x+18,y-18);
    ctx.fillStyle='rgba(201,145,169,.3)';ctx.fillRect(duelist.direction>0?x+36:x-100,455,100,30);
  }else if(duelist.state==='leap'&&duelist.vy>0){ctx.strokeStyle='rgba(228,198,229,.8)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-20,y+18);ctx.lineTo(x+56,y+18);ctx.stroke();}else if(duelist.state==='guard'){ctx.strokeStyle='#e6c18e';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+18,y+25,33,0,Math.PI*2);ctx.stroke();}
}
function drawWildMap() {
  ctx.fillStyle='rgba(18,29,25,.98)';ctx.fillRect(0,0,960,540);ctx.textAlign='center';ctx.fillStyle='#e8d4a4';ctx.font='bold 26px sans-serif';ctx.fillText('區域 3 · 風原與獵徑',480,65);
  ctx.fillStyle='#b4ca9a';ctx.font='14px sans-serif';ctx.fillText('此地的獵者已遭輻射感染',480,95);
  const points=wildZones.map((_,i)=>({x:120+(i<3?i:5-i)*250,y:145+Math.floor(i/3)*125}));
  ctx.strokeStyle='#859d6c';ctx.lineWidth=4;
  for(let i=0;i<5;i++){if(!visitedRooms[28+i]||!visitedRooms[29+i])continue;ctx.beginPath();ctx.moveTo(points[i].x+95,points[i].y+35);ctx.lineTo(points[i+1].x+95,points[i+1].y+35);ctx.stroke();}
  points.forEach((point,i)=>{if(!visitedRooms[28+i])return;ctx.fillStyle=room===28+i?'#626c45':'#354d3c';ctx.fillRect(point.x,point.y,190,70);ctx.strokeStyle=room===28+i?'#e3c88b':'#95ac7d';ctx.lineWidth=2;ctx.strokeRect(point.x,point.y,190,70);ctx.fillStyle='#e2d6b3';ctx.font='16px sans-serif';ctx.fillText(wildZones[i].name,point.x+95,point.y+28);ctx.fillStyle='#bace9b';ctx.font='12px sans-serif';ctx.fillText(i===4&&wildCheckpoint.activated?'休息傳送站':i===5?(wildGauntletCleared?'車輪戰已完成':'三波車輪戰'):'已探索',point.x+95,point.y+53);});
  if(visitedRooms[34]){ctx.fillStyle=room===34?'#626c45':'#354d3c';ctx.fillRect(120,395,190,60);ctx.strokeStyle='#b5ca89';ctx.strokeRect(120,395,190,60);ctx.fillStyle='#e2d6b3';ctx.font='15px sans-serif';ctx.fillText('齒輪下劈試煉',215,422);ctx.font='12px sans-serif';ctx.fillText(wildPogoRewardClaimed?'已領取首次獎勵':'可從獵痕小徑進入',215,443);}
  if(visitedRooms[35]){ctx.fillStyle=room===35?'#705665':'#354d3c';ctx.fillRect(620,395,190,60);ctx.strokeStyle='#c6a1ad';ctx.strokeRect(620,395,190,60);ctx.textAlign='center';ctx.fillStyle='#e2d6b3';ctx.font='15px sans-serif';ctx.fillText('故人決鬥場',715,422);ctx.font='12px sans-serif';ctx.fillText(duelistDefeated?'女同事已停下攻擊':'染疫細劍使',715,443);}
  ctx.fillStyle='#c6cbaa';ctx.font='14px sans-serif';ctx.fillText('樹根之路可返回水果森林 · 按 Tab 或 Esc 關閉',480,500);
}
function draw() {
  ctx.save();
  if (shakeEnabled && shakeTimer > 0 && !paused && !mapOpen && !journalOpen && !helpOpen && !gameOver && !won) {
    const strength = Math.min(3, shakeTimer * .5);
    ctx.translate(Math.sin(ambientTime * 2.3) * strength, Math.cos(ambientTime * 2.9) * strength);
  }
  const bg = ctx.createLinearGradient(0, 0, 0, 540);
  bg.addColorStop(0, room === 0 ? '#252b2b' : room === 1 ? '#1b3031' : room === 2 ? '#20262b' : room === 3 ? '#301d1b' : room === 5 ? '#232d3b' : '#233b36');
  bg.addColorStop(1, room === 0 ? '#514635' : room === 1 ? '#344b45' : room === 2 ? '#3a3b3a' : room === 3 ? '#62402c' : room === 5 ? '#46515a' : '#435c43');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle='#202524'; for(let x=30;x<960;x+=150){ctx.fillRect(x,0,55,485);ctx.fillStyle='#584b38';ctx.fillRect(x+5,0,5,485);ctx.fillStyle='#202524';}
  if (isForestRoom()) {
    const i = room - 12, fruit = forestFruit[i % forestFruit.length];
    ctx.fillStyle = ['#273c32','#344238','#303c37','#393d35','#283a35'][i % 5]; ctx.fillRect(0, 0, 960, 485);
    for (let j = 0; j < 6; j++) {
      const x = 20 + j * 180 + (i % 3) * 18;
      ctx.fillStyle = '#665640'; ctx.fillRect(x + 48, 180 + (j % 2) * 30, 26, 305);
      ctx.fillStyle = ['#506c48','#668052','#4e7058','#637d49','#5b6b50'][i % 5]; ctx.beginPath(); ctx.arc(x + 60, 165 + (j % 2) * 30, 72 + i % 4 * 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fruit.color; ctx.beginPath(); ctx.arc(x + 35, 190 + (j % 2) * 30, 7, 0, Math.PI * 2); ctx.arc(x + 80, 160 + (j % 2) * 30, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c0a67b'; ctx.fillRect(x + 51, 320, 20, 5);
    }
  }
  if (room === 6) {
    ctx.strokeStyle = '#8a5c41'; ctx.lineWidth = 22;
    for (const y of [160, 300, 390]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(960, y); ctx.stroke(); }
    ctx.strokeStyle = '#c08052'; ctx.lineWidth = 3;
    for (let x = 80; x < 960; x += 180) { ctx.beginPath(); ctx.arc(x, 300, 30, 0, Math.PI * 2); ctx.stroke(); }
  }
  if (room === 7) {
    ctx.fillStyle = '#27252c'; ctx.fillRect(75, 45, 810, 375); ctx.strokeStyle = '#89735c'; ctx.lineWidth = 7;
    for (let x = 120; x < 900; x += 160) { ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x + 60, 425); ctx.stroke(); }
    ctx.fillStyle = '#c78d59'; for (let x = 140; x < 900; x += 160) { ctx.fillRect(x, 100, 14, 35); ctx.fillRect(x - 8, 111, 30, 12); }
  }
  if (room === 8) {
    ctx.fillStyle = '#243c40'; ctx.fillRect(300, 45, 320, 400); ctx.strokeStyle = '#789e96'; ctx.lineWidth = 5; ctx.strokeRect(300, 45, 320, 400);
    ctx.fillStyle = '#ad9c72'; for (let x = 325; x < 620; x += 65) { ctx.fillRect(x, 75, 36, 25); ctx.fillRect(x + 14, 60, 8, 15); }
  }
  if (room === 10) {
    ctx.fillStyle = '#343d38'; ctx.fillRect(0, 45, 960, 440);
    ctx.fillStyle = '#594d3d'; ctx.fillRect(350, 105, 260, 380);
    ctx.fillStyle = '#302d29'; ctx.fillRect(385, 55, 190, 80); ctx.fillRect(465, 20, 30, 40);
    ctx.fillStyle = '#c5ab7c'; ctx.beginPath(); ctx.arc(480, 195, 54, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#53665c'; ctx.beginPath(); ctx.arc(480, 195, 44, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e6d4a7'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(480, 166); ctx.lineTo(480, 195); ctx.lineTo(505, 207); ctx.stroke();
    ctx.fillStyle = '#4b4033'; ctx.fillRect(70, 220, 190, 265); ctx.fillRect(700, 205, 190, 280);
    ctx.fillStyle = '#e5b66d'; for (const x of [110, 185, 740, 815]) { ctx.fillRect(x, 275, 25, 35); ctx.fillRect(x, 350, 25, 35); }
  }
  if (room === 11) {
    ctx.fillStyle = '#594638'; ctx.fillRect(0, 0, 960, 485);
    ctx.fillStyle = '#79604a'; ctx.fillRect(90, 95, 780, 300);
    ctx.fillStyle = '#3d4840'; ctx.fillRect(90, 105, 180, 150); ctx.fillRect(690, 105, 180, 150);
    ctx.strokeStyle = '#b69b70'; ctx.lineWidth = 6; ctx.strokeRect(90, 105, 180, 150); ctx.strokeRect(690, 105, 180, 150);
    ctx.fillStyle = '#71513c'; ctx.fillRect(360, 350, 240, 18); ctx.fillRect(380, 368, 12, 65); ctx.fillRect(568, 368, 12, 65);
    ctx.fillStyle = '#e8bd78'; ctx.fillRect(455, 329, 45, 20); ctx.fillStyle = '#c8dbc6'; ctx.fillRect(470, 315, 10, 15);
    ctx.fillStyle = '#674b38'; ctx.fillRect(145, 385, 150, 66); ctx.fillStyle = '#c5ad8e'; ctx.fillRect(150, 375, 140, 45);
    ctx.fillStyle = '#eee0c4'; ctx.fillRect(157, 377, 38, 20); ctx.fillStyle = '#788e7e'; ctx.fillRect(195, 388, 94, 32);
  }
  if (room === 4) {
    ctx.fillStyle = '#20332f'; ctx.fillRect(80, 35, 800, 390);
    ctx.strokeStyle = '#78917a'; ctx.lineWidth = 6; ctx.strokeRect(80, 35, 800, 390);
    for (let x = 180; x < 880; x += 140) { ctx.beginPath(); ctx.moveTo(x, 35); ctx.lineTo(x, 425); ctx.stroke(); }
    ctx.strokeStyle = '#446b4d'; ctx.lineWidth = 8;
    for (let x = 120; x < 880; x += 120) { ctx.beginPath(); ctx.moveTo(x, 425); ctx.lineTo(x + 15, 335); ctx.lineTo(x + 2, 270); ctx.stroke(); }
    ctx.fillStyle = '#719d69'; for (let x = 120; x < 880; x += 120) { ctx.beginPath(); ctx.arc(x + 14, 335, 15, 0, Math.PI * 2); ctx.fill(); }
  }
  if (room === 3) {
    ctx.fillStyle = '#251c1b'; ctx.fillRect(330, 30, 300, 400);
    ctx.strokeStyle = '#806047'; ctx.lineWidth = 10; ctx.strokeRect(330, 30, 300, 400);
    ctx.fillStyle = '#8c4932'; ctx.fillRect(365, 65, 230, 230);
    ctx.fillStyle = '#df8b55'; ctx.globalAlpha = .13 + Math.sin(ambientTime * .04) * .04;
    ctx.beginPath(); ctx.arc(480, 180, 125, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#554235'; ctx.lineWidth = 9;
    for (let x = 380; x <= 580; x += 40) { ctx.beginPath(); ctx.moveTo(x, 65); ctx.lineTo(x, 295); ctx.stroke(); }
    ctx.fillStyle = '#b17850';
    for (let y = 320; y <= 400; y += 40) { ctx.fillRect(350, y, 12, 12); ctx.fillRect(598, y, 12, 12); }
  }
  if (room === 2) {
    ctx.fillStyle = '#1b2023'; ctx.fillRect(275, 0, 175, 485); ctx.fillRect(615, 0, 170, 485);
    ctx.strokeStyle = '#65746c'; ctx.lineWidth = 6;
    for (const x of [290, 435, 630, 770]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 485); ctx.stroke(); }
    ctx.strokeStyle = '#a48b62'; ctx.lineWidth = 2;
    for (const x of [327, 398, 656, 744]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 485); ctx.stroke(); }
    ctx.fillStyle = '#98d1b5'; ctx.globalAlpha = .35;
    for (let y = 50; y < 485; y += 100) { ctx.fillRect(300, y, 9, 9); ctx.fillRect(750, y, 9, 9); }
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = .48;
  drawGear(300, 245, 58, ambientTime * .006);
  drawGear(400, 245, 36, -ambientTime * .0097);
  drawGear(830, 165, 50, -ambientTime * .005);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = room === 0 ? '#716044' : '#526c5f'; ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(0,115);ctx.lineTo(960,115);ctx.moveTo(0,225);ctx.lineTo(960,225);ctx.stroke();
  if (room === 1) {
    for (let x = 105; x < 960; x += 240) {
      ctx.fillStyle = '#273d39'; ctx.fillRect(x, 130, 80, 65);
      ctx.strokeStyle = '#729588'; ctx.lineWidth = 3; ctx.strokeRect(x, 130, 80, 65);
      ctx.fillStyle = '#9bdac3'; ctx.globalAlpha = .55;
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 12 + i * 16, 175 - ((i * 13 + Math.floor(ambientTime / 15)) % 30), 7, 8);
      ctx.globalAlpha = 1;
    }
  }
  ctx.fillStyle=room === 0 ? '#d8a95c' : room === 3 ? '#ed8d59' : '#92d4bb';ctx.globalAlpha=.13;for(let x=110;x<960;x+=240){ctx.beginPath();ctx.arc(x,115,48,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
  ctx.fillStyle = 'rgba(203, 222, 206, .09)';
  for (let i = 0; i < 6; i++) {
    const x = 90 + i * 155 + Math.sin(ambientTime * .012 + i) * 12;
    const y = 430 - ((ambientTime * .45 + i * 77) % 400);
    ctx.beginPath(); ctx.arc(x, y, 10 + (i % 3) * 4, 0, Math.PI * 2); ctx.fill();
  }
  if(isWildRoom()) drawWildBackdrop();
  if(isDockRoom())drawDockBackdrop();
  if(isCitadelRoom())drawCitadelBackdrop();
  if(isAerialArea())drawAerialBackdrop();
  if(isAerialBossRoom())drawAerialBossBackdrop();
  if(isIceRoute())drawIceTowerBackdrop();
  if(isMainCity())drawMainCityBackdrop();
  if(isUnderworld())drawUnderworldBackdrop();
  if(isDeepBossRoom())drawDeepBossBackdrop();
  if(isResonanceArea())drawResonanceBackdrop();
  if(isMechanicalArea())drawMechanicalBackdrop();
  if(isPrisonArea())drawPrisonBackdrop();if(isFrontier())drawFrontier();if(isBranchArea())drawBranchBackdrop();
  if(isCitadelArena()||isCitadelGauntlet())drawCitadelChallengeBackdrop();
  for (const p of roomPlatforms[room]) {
    if (p.hidden > 0) {
      ctx.strokeStyle = 'rgba(201, 174, 121, .25)'; ctx.lineWidth = 1; ctx.strokeRect(p.x, p.y, p.w, p.h);
      continue;
    }
    ctx.fillStyle = p.crumble && p.standTime > 25 && Math.floor(p.standTime / 5) % 2 === 0 ? '#a2734b' : (isMechanicalRoom()||isPrisonArea())?'#8c9387':'#594a36';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = p.moving || p.lift || p.courseMoving || p.mineMoving || p.forestMoving || p.dockLift || p.aerialLift || p.towerLift || p.mechanicalLift ? '#add6c2' : (isAerialArea()||isIceRoute()||isPrisonArea())?'#b9d7df':isWildRoom() ? '#a9ad78' : p.crumble ? '#d7a865' : '#a88451'; ctx.fillRect(p.x, p.y, p.w, 5);
    ctx.fillStyle = '#302e29'; for (let x = p.x + 12; x < p.x + p.w; x += 40) ctx.fillRect(x, p.y + 9, 4, 4);
    if (p.forestMoving) { ctx.fillStyle = '#b5d8c6'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('移動藤橋', p.x + p.w / 2, p.y + 33); }
    if (p.mineMoving) { ctx.fillStyle = '#b5d8c6'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('礦車平台', p.x + p.w / 2, p.y + 33); }
    if (p.courseMoving) { ctx.fillStyle = '#b5d8c6'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('移動平台', p.x + p.w / 2, p.y + 33); }
    if (p.lift) { ctx.fillStyle = '#b5d8c6'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('升降平台', p.x + p.w / 2, p.y + 33); }
    if (p.crumble) { ctx.fillStyle = '#dfc49b'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('鬆動平台', p.x + p.w / 2, p.y + 33); }
  }
  if(roamingEnemiesHere())drawWildActors();
  if(isDockRoom())drawDockActors();
  if(isCitadelRoom())drawCitadelActors();
  if(isAerialRoom())drawAerialActors();
  if(isIceRoute())drawIceTowerActors();
  if(isMainCity()){drawMainCityActors();drawCityAtmosphere();}
  if(isUnderworld())drawUnderworldActors();
  if(isMechanicalRoom())drawMechanicalActors();
  if(isPrisonArea())drawPrisonActors();if(isBranchArea())drawBranchActors();for(const b of [inBossRoom()?boss:null,isExtraBossRoom()?mechanicalBoss:null,isCitadelArena()?citadelArenaBoss:null,isAerialBossRoom()?aerialBoss:null,room===182?prisonWarden:null])if(b&&b.state==='reposition')drawBossReposition(b);
  if(isExtraBossRoom())drawMechanicalBoss();
  if(isResonanceRoom())drawResonanceActors();
  if(room===171)drawResonanceBoss();
  if(isAerialBossRoom())drawAerialBoss();
  if(isCitadelArena()||isCitadelGauntlet())drawCitadelChallengeActors();
  // Amber light warns before the steam jet starts.
  if (room < 2) {
  ctx.fillStyle = '#3d352c'; ctx.fillRect(vent.x, vent.y - 7, vent.w, 7);
  ctx.fillStyle = vent.cycle >= 100 && vent.cycle < 120 ? '#f1a553' : '#8b714c';
  ctx.fillRect(vent.x + 5, vent.y - 7, vent.w - 10, 4);
  if (vent.cycle >= 120 && vent.cycle < 165) {
    ctx.fillStyle = 'rgba(200, 229, 218, .48)';
    for (let i = 0; i < 4; i++) {
      const y = vent.y - 14 - i * 17;
      ctx.beginPath(); ctx.arc(vent.x + 12 + (i % 2) * 13, y, 13, 0, Math.PI * 2); ctx.fill();
    }
  }
  }
  if (room === 1) {
    ctx.fillStyle = '#3d4540'; ctx.fillRect(sideVent.x + sideVent.w, sideVent.y - 5, 18, sideVent.h + 10);
    ctx.fillStyle = sideVent.cycle >= 110 && sideVent.cycle < 150 ? '#ffc078' : '#7b9b8c';
    ctx.fillRect(sideVent.x + sideVent.w + 4, sideVent.y, 8, 7);
    if (sideVent.cycle >= 150 && sideVent.cycle < 195) {
      ctx.fillStyle = 'rgba(199, 229, 218, .5)';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath(); ctx.arc(sideVent.x + 10 + i * 20, sideVent.y + 15 + (i % 2 ? 3 : -3), 12, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  if (repair.available) {
    ctx.fillStyle = 'rgba(157, 228, 192, .18)'; ctx.beginPath(); ctx.arc(repair.x + 10, repair.y + 10, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c59b5b'; ctx.beginPath(); ctx.arc(repair.x + 10, repair.y + 10, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c1f1d0'; ctx.fillRect(repair.x + 8, repair.y + 4, 4, 12); ctx.fillRect(repair.x + 4, repair.y + 8, 12, 4);
  }
  if (room === 0) {
  // A lit rest station marks the active checkpoint.
  ctx.fillStyle = '#5e4935'; ctx.fillRect(checkpoint.x + 3, checkpoint.y + 7, 26, 39);
  ctx.fillStyle = checkpoint.activated ? '#b4f2de' : '#ac8a59'; ctx.fillRect(checkpoint.x + 8, checkpoint.y + 12, 16, 20);
  ctx.fillStyle = '#d7b577'; ctx.fillRect(checkpoint.x, checkpoint.y + 3, 32, 5); ctx.fillRect(checkpoint.x, checkpoint.y + 39, 32, 7);
  ctx.fillStyle = checkpoint.activated ? '#b4f2de' : '#e1c99f'; ctx.textAlign = 'center'; ctx.font = '13px sans-serif';
  ctx.fillText(checkpoint.activated ? 'E 休息 · G 傳送' : '蒸汽休息站', checkpoint.x + 16, checkpoint.y - 10);
  }
  if (room === 0 && !coreCollected) {
  // The illuminated core marks the destination on the highest platform.
  ctx.fillStyle = 'rgba(146, 220, 202, .16)'; ctx.beginPath(); ctx.arc(core.x + 13, core.y + 20, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8e6c3f'; ctx.fillRect(core.x + 2, core.y + 5, 22, 30);
  ctx.fillStyle = '#b4f2de'; ctx.fillRect(core.x + 7, core.y + 10, 12, 20);
  ctx.fillStyle = '#d7b577'; ctx.fillRect(core.x, core.y + 2, 26, 5); ctx.fillRect(core.x, core.y + 34, 26, 5);
  ctx.textAlign = 'center'; ctx.font = '13px sans-serif'; ctx.fillStyle = '#b4e9d4'; ctx.fillText('動力核心', core.x + 13, core.y - 12);
  }
  if ((room === 1 || room === 2) && steamShot.active) {
    ctx.fillStyle = '#eaa06c'; ctx.fillRect(steamShot.x, steamShot.y, steamShot.w, steamShot.h);
    ctx.fillStyle = '#ffe3b0'; ctx.fillRect(steamShot.x + 3, steamShot.y + 2, 4, 7);
  }
  if ((room === 1 || room === 2) && drone.health > 0) {
    if (drone.shotTimer <= 45) {
      ctx.fillStyle = 'rgba(236, 150, 99, .2)'; ctx.fillRect(drone.x + 12, drone.y + drone.h, 8, 485 - (drone.y + drone.h));
      ctx.fillStyle = '#ffc58c'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', drone.x + drone.w / 2, drone.y - 12);
    }
    ctx.fillStyle = drone.flash ? '#f5e3ac' : '#698e86'; ctx.fillRect(drone.x + 3, drone.y + 6, 26, 14);
    ctx.fillStyle = '#a6cabe'; ctx.fillRect(drone.x, drone.y + 2, 32, 4);
    ctx.fillStyle = '#e89767'; ctx.fillRect(drone.x + 12, drone.y + 10, 8, 5);
    ctx.fillStyle = '#d6bb83'; ctx.fillRect(drone.x + 6, drone.y + 20, 5, 4); ctx.fillRect(drone.x + 21, drone.y + 20, 5, 4);
    ctx.fillStyle = '#49362c'; ctx.fillRect(drone.x, drone.y - 7, drone.w, 3);
    ctx.fillStyle = '#9bd2bf'; ctx.fillRect(drone.x, drone.y - 7, drone.w * drone.health / 2, 3);
  }
  if (room === 12) {
    ctx.fillStyle = '#76553b'; ctx.fillRect(seedSoil.x, seedSoil.y + 20, seedSoil.w, 10);
    if (forestSeedPlanted) {
      ctx.strokeStyle = '#72935b'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(seedSoil.x + 20, 475); ctx.lineTo(seedSoil.x + 20, 310); ctx.lineTo(seedGate.x + 25, 280); ctx.stroke();
      ctx.fillStyle = '#8cb878'; for (const leaf of [[510,400],[535,370],[500,335],[475,290]]) { ctx.beginPath(); ctx.arc(leaf[0], leaf[1], 16, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#355f49'; ctx.fillRect(seedGate.x, seedGate.y, seedGate.w, seedGate.h); ctx.strokeStyle = '#b4d49c'; ctx.lineWidth = 3; ctx.strokeRect(seedGate.x, seedGate.y, seedGate.w, seedGate.h);
      ctx.fillStyle = '#e7e4ce'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('E 前往新區域', seedGate.x + 25, seedGate.y - 8);
    } else {
      ctx.fillStyle = '#d8c99b'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(forestSeedOwned ? 'E 種下生命種子' : '生命種植點', seedSoil.x + 20, seedSoil.y - 8);
    }
  }
  if (isForestRoom()) {
    const hazard = forestHazards[room];
    if (hazard) {
      ctx.fillStyle = '#6c6248'; ctx.fillRect(hazard.x, 479, hazard.w, 6);
      if (vent.cycle >= 90 && vent.cycle < 120) { ctx.fillStyle = '#ffca7e'; ctx.fillRect(hazard.x + 4, 475, hazard.w - 8, 4); }
      if (vent.cycle >= 120 && vent.cycle < 165) { ctx.fillStyle = 'rgba(210, 234, 206, .75)'; ctx.fillRect(hazard.x, hazard.y, hazard.w, hazard.h); }
    }
    for (const foe of branchEnemies) {
      const fruit = forestFruit[foe.fruitType];
      if (foe.shot.active) { ctx.fillStyle = fruit.color; ctx.beginPath(); ctx.arc(foe.shot.x + 6, foe.shot.y + 6, 6, 0, Math.PI * 2); ctx.fill(); }
      if (foe.health <= 0) continue;
      ctx.fillStyle = foe.flash ? '#fff0bb' : fruit.color; ctx.beginPath(); ctx.arc(foe.x + 18, foe.y + 18, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a9bd80'; ctx.fillRect(foe.x + 15, foe.y - 5, 5, 10); ctx.fillRect(foe.x + 18, foe.y - 5, 10, 4);
      ctx.fillStyle = '#445c52'; ctx.fillRect(foe.x + 5, foe.y + 13, 26, 8); ctx.fillStyle = '#f0df9a'; ctx.fillRect(foe.x + (foe.direction > 0 ? 23 : 8), foe.y + 15, 5, 4);
      ctx.fillStyle = '#30332d'; ctx.fillRect(foe.x + 5, foe.y + 30, 7, 5); ctx.fillRect(foe.x + 24, foe.y + 30, 7, 5);
      ctx.fillStyle = '#e2d5ac'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(foe.state === 'warning' ? '！' : fruit.name, foe.x + 18, foe.y - 11);
      ctx.fillStyle = '#49362c'; ctx.fillRect(foe.x, foe.y - 7, foe.w, 3); ctx.fillStyle = '#dc9a57'; ctx.fillRect(foe.x, foe.y - 7, foe.w * foe.health / foe.maxHealth, 3);
    }
    if (farewellStage <= farewellLines.length) {
    drawDistinctNpc('child',townChildX+12,485);
    }
    if (room === 19) {
      ctx.fillStyle = '#5e4935'; ctx.fillRect(forestCheckpoint.x + 3, forestCheckpoint.y + 7, 26, 39);
      ctx.fillStyle = forestCheckpoint.activated ? '#b4f2de' : '#ac8a59'; ctx.fillRect(forestCheckpoint.x + 8, forestCheckpoint.y + 12, 16, 20);
      ctx.fillStyle = '#d7e8d1'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(forestCheckpoint.activated ? 'E 休息 · G 傳送' : '果園休息站', forestCheckpoint.x + 16, forestCheckpoint.y - 10);
    }
    if (room === 18 && !forestBossKey) { ctx.fillStyle = '#e5c86c'; ctx.fillRect(forestKeyCard.x, forestKeyCard.y, forestKeyCard.w, forestKeyCard.h); ctx.fillStyle = '#526454'; ctx.fillRect(forestKeyCard.x + 5, forestKeyCard.y + 8, 14, 5); ctx.textAlign = 'center'; ctx.fillStyle = '#f0d9a5'; ctx.fillText('果核王房卡', forestKeyCard.x + 12, forestKeyCard.y - 8); }
    ctx.fillStyle = '#30483e'; ctx.fillRect(door.x + 5, door.y, 50, 80); ctx.strokeStyle = '#b6d9c3'; ctx.strokeRect(door.x + 7, door.y + 2, 46, 78); ctx.textAlign = 'right'; ctx.fillStyle = '#e7e4ce';
    ctx.fillText(room < 21 ? 'E 前往下一區' : forestBossKey ? 'E 進入果核王房間' : '需要果核王房卡', 950, 395);
  }
  if (room >= 6 && room <= 8) for (const foe of branchEnemies) {
    const branchShot = foe.shot;
    if (!branchShot.active) continue;
    ctx.fillStyle = room === 8 ? '#d2f0db' : '#f5ba7d'; ctx.beginPath(); ctx.arc(branchShot.x + 6, branchShot.y + 6, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (room >= 6 && room <= 8) for (const foe of branchEnemies) {
    if (foe.health <= 0) continue;
    if (foe.state === 'warning') { ctx.fillStyle = '#ffd17d'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', foe.x + foe.w / 2, foe.y - 15); }
    ctx.fillStyle = foe.flash ? '#fff0bb' : room === 6 ? '#9a6545' : room === 7 ? '#665d68' : '#698e86';
    ctx.fillRect(foe.x + 2, foe.y + 7, foe.w - 4, foe.h - 10);
    ctx.fillStyle = room === 6 ? '#c39160' : room === 7 ? '#d0a76f' : '#a6d9c3'; ctx.fillRect(foe.x + 4, foe.y + 3, foe.w - 8, 7);
    ctx.fillStyle = '#f4bd71'; ctx.fillRect(foe.x + (foe.direction > 0 ? 24 : 7), foe.y + 14, 6, 5);
    if (room === 6) { ctx.fillStyle = '#c9ad7c'; ctx.fillRect(foe.x + 12, foe.y - 4, 12, 9); }
    if (room === 7) { ctx.fillStyle = '#cfab76'; ctx.fillRect(foe.x - 5, foe.y + 10, 6, 14); ctx.fillRect(foe.x + 35, foe.y + 10, 6, 14); }
    if (room === 8) { ctx.fillStyle = '#a6d9c3'; ctx.fillRect(foe.x - 7, foe.y + 4, 50, 3); ctx.fillRect(foe.x + 14, foe.y - 3, 8, 5); }
    ctx.fillStyle = '#49362c'; ctx.fillRect(foe.x, foe.y - 10, foe.w, 4);
    ctx.fillStyle = '#dc9a57'; ctx.fillRect(foe.x, foe.y - 10, foe.w * foe.health / foe.maxHealth, 4);
  }
  if (room === 4 && flowerShot.active) {
    ctx.fillStyle = '#a3cd7a'; ctx.beginPath(); ctx.arc(flowerShot.x + 7, flowerShot.y + 7, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e3edac'; ctx.fillRect(flowerShot.x + 5, flowerShot.y + 4, 4, 4);
  }
  if ((room < 2 || room === 4) && enemy.health > 0) {
    if (room === 4 && flowerWarning > 0) {
      ctx.fillStyle = '#d4e797'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', enemy.x + enemy.w / 2, enemy.y - 12);
      ctx.fillStyle = 'rgba(177, 216, 137, .22)'; ctx.fillRect(flowerDirection > 0 ? enemy.x + enemy.w : enemy.x - 100, enemy.y + 10, 100, 14);
    }
    if (room === 1 && enemy.state === 'warning') {
      ctx.fillStyle = '#ffc05c'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', enemy.x + enemy.w / 2, enemy.y - 18);
      ctx.fillStyle = 'rgba(238, 112, 76, .25)'; ctx.fillRect(enemy.direction > 0 ? enemy.x + enemy.w : enemy.x - 90, enemy.y + 12, 90, 18);
    }
    ctx.fillStyle = enemy.flash ? '#f5db9e' : (room === 4 ? '#517c55' : room === 1 ? '#75423a' : '#75523a'); ctx.fillRect(enemy.x, enemy.y + 6, enemy.w, 24);
    if (room === 4) { ctx.fillStyle = '#85ad72'; ctx.fillRect(enemy.x + 4, enemy.y - 5, 10, 7); ctx.fillRect(enemy.x + 20, enemy.y - 5, 10, 7); }
    ctx.fillStyle = room === 4 ? '#769f65' : '#bb8950'; ctx.fillRect(enemy.x + 4, enemy.y, 26, 8);
    ctx.fillStyle = '#252725'; ctx.fillRect(enemy.x + 5, enemy.y + 27, 7, 7); ctx.fillRect(enemy.x + 22, enemy.y + 27, 7, 7);
    ctx.fillStyle = '#e66e49'; ctx.fillRect(enemy.x + (enemy.direction > 0 ? 23 : 6), enemy.y + 12, 5, 5);
    ctx.fillStyle = '#49362c'; ctx.fillRect(enemy.x, enemy.y - 10, enemy.w, 4);
    ctx.fillStyle = '#dc9a57'; ctx.fillRect(enemy.x, enemy.y - 10, enemy.w * enemy.health / 3, 4);
  }
  if (room === 0) {
  ctx.fillStyle = target.flash ? '#f8d997' : '#8b6541'; ctx.fillRect(target.x, target.y, target.w, target.h);
  ctx.fillStyle = '#c8a46e'; ctx.fillRect(target.x + 4, target.y + 6, 30, 5); ctx.fillRect(target.x + 4, target.y + 40, 30, 5);
  ctx.fillStyle = '#33302a'; ctx.beginPath(); ctx.arc(target.x + 19, target.y + 25, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e5bc76'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('練習靶 · ' + target.hits, target.x + target.w / 2, target.y - 12);
  }
  const crate = crates[room];
  if (crate.health > 0) {
    ctx.fillStyle = crate.flash ? '#f7d69c' : '#735334'; ctx.fillRect(crate.x, crate.y, crate.w, crate.h);
    ctx.strokeStyle = '#c19b63'; ctx.lineWidth = 3; ctx.strokeRect(crate.x + 2, crate.y + 2, crate.w - 4, crate.h - 4);
    ctx.beginPath(); ctx.moveTo(crate.x + 6, crate.y + 6); ctx.lineTo(crate.x + 28, crate.y + 28); ctx.moveTo(crate.x + 28, crate.y + 6); ctx.lineTo(crate.x + 6, crate.y + 28); ctx.stroke();
  } else if (crate.dropped) {
    ctx.fillStyle = '#c59b5b'; ctx.beginPath(); ctx.arc(crate.x + 17, crate.y + 24, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c1f1d0'; ctx.fillRect(crate.x + 15, crate.y + 18, 4, 12); ctx.fillRect(crate.x + 11, crate.y + 22, 12, 4);
  }
  if (room === 1) {
    if (!doubleJumpUnlocked) {
      ctx.fillStyle = 'rgba(164, 235, 205, .2)'; ctx.beginPath(); ctx.arc(jumpUpgrade.x + 12, jumpUpgrade.y + 15, 23, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a6dfc7'; ctx.fillRect(jumpUpgrade.x + 4, jumpUpgrade.y + 4, 16, 22);
      ctx.fillStyle = '#e1f5dd'; ctx.fillRect(jumpUpgrade.x + 10, jumpUpgrade.y, 4, 30);
      ctx.fillStyle = '#c4ead8'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('蒸汽雙躍', jumpUpgrade.x + 12, jumpUpgrade.y - 8);
    }
    ctx.fillStyle = '#5c4b39'; ctx.fillRect(controlSwitch.x, controlSwitch.y + 5, controlSwitch.w, controlSwitch.h - 5);
    ctx.fillStyle = controlSwitch.active ? '#aee9cb' : '#e0a76b'; ctx.fillRect(controlSwitch.x + 7, controlSwitch.y + 11, 16, 13);
    ctx.fillStyle = '#ead5ae'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(controlSwitch.active ? '開關已啟動' : 'E 啟動開關', controlSwitch.x + 15, controlSwitch.y - 8);
    ctx.fillStyle = spring.flash > 0 ? '#e8dfaf' : '#a67c49'; ctx.fillRect(spring.x, spring.y, spring.w, spring.h);
    ctx.strokeStyle = '#d1c09a'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(spring.x + 5, spring.y + 13); ctx.lineTo(spring.x + 12, spring.y + 5); ctx.lineTo(spring.x + 20, spring.y + 13); ctx.lineTo(spring.x + 28, spring.y + 5); ctx.lineTo(spring.x + 35, spring.y + 13); ctx.stroke();
    ctx.fillStyle = '#d4d6b2'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('下劈彈簧', spring.x + spring.w / 2, spring.y - 8);
    if (supply.available) {
      ctx.fillStyle = '#bba06b'; ctx.fillRect(supply.x, supply.y, supply.w, supply.h);
      ctx.fillStyle = '#c1f1d0'; ctx.fillRect(supply.x + 9, supply.y + 5, 4, 15); ctx.fillRect(supply.x + 4, supply.y + 10, 14, 4);
      ctx.fillStyle = '#c1f1d0'; ctx.fillText('修復補給', supply.x + supply.w / 2, supply.y - 6);
    }
  }
  for (const log of logsHere()) {
    ctx.fillStyle = '#635342'; ctx.fillRect(log.x, log.y + 7, log.w, log.h - 7);
    ctx.fillStyle = '#8fd8c5'; ctx.fillRect(log.x + 5, log.y + 11, log.w - 10, 12);
    ctx.fillStyle = '#d7b577'; ctx.fillRect(log.x - 2, log.y + 3, log.w + 4, 5);
    ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#c6e8d6';
    ctx.fillStyle=log.read?'#95aaa0':'#e8d39d';ctx.fillText(log.read?'E 重讀紀錄':'E 讀取紀錄',log.x+log.w/2,log.y-7);
  }
  drawAntiqueFinds();drawAntiqueDealer();drawSecretWall();
  for (const gear of memoryGears) {
    if (gear.room !== room || gear.collected) continue;
    ctx.fillStyle = 'rgba(237, 193, 101, .18)'; ctx.beginPath(); ctx.arc(gear.x + 11, gear.y + 11, 17, 0, Math.PI * 2); ctx.fill();
    drawGear(gear.x + 11, gear.y + 11, 8, ambientTime * .015);
  }
  const currentDoor = room === 0 ? door : exitDoor;
  if (room !== 9 && !isDockRoom() && !isCitadelArea() && !isAerialArea() && !isIceRoute() && !isMainCity() && !isUnderworld() && !isMechanicalArea() && !isResonanceArea() && !isDeepBossRoom() && !isPrisonArea() && !isFrontier() && !isBranchArea()) {
  ctx.fillStyle = '#302c27'; ctx.fillRect(currentDoor.x + 5, currentDoor.y, 50, 80);
  ctx.strokeStyle = room === 0 && !coreCollected ? '#72563d' : '#b6d9c3'; ctx.lineWidth = 4; ctx.strokeRect(currentDoor.x + 7, currentDoor.y + 2, 46, 78);
  ctx.fillStyle = '#ead5ae'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(room === 0 && !coreCollected ? '需要核心' : '按 E 開門', currentDoor.x + 30, currentDoor.y - 10);
  }
  if((room===33&&!wildGauntletCleared)||duelistActive()) {
    ctx.fillStyle='#3c5140';ctx.strokeStyle='#bfcb8d';ctx.lineWidth=3;
    for(const gateX of [7,907]) {ctx.fillRect(gateX,405,46,80);for(let y=410;y<480;y+=17){ctx.beginPath();ctx.moveTo(gateX,y);ctx.lineTo(gateX+46,y+15);ctx.stroke();}}
  }
  if (room === 11) {
    const family = [{x: 480, color: '#9b6d53', label: '媽媽'}, {x: 570, color: '#657b73', label: '爸爸'}, {x: 650, color: '#b66f50', label: '小孩'}];
    family.forEach(person=>{drawDistinctNpc(person.label==='媽媽'?'mother':person.label==='爸爸'?'father':'child',person.x+12,485);ctx.fillStyle='#e8d7b4';ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillText(person.label,person.x+12,person.label==='小孩'?432:389);});
    if (familyStage < 6 || familyStage === 8) { ctx.fillStyle = '#e8d7b4'; ctx.textAlign = 'center'; ctx.fillText('靠近家人按 E 交談', 480, 395); }
  }
  if (room === 10) {
    ctx.fillStyle = '#335241'; ctx.fillRect(forestGate.x, forestGate.y, forestGate.w, forestGate.h);
    ctx.strokeStyle = '#b6d9c3'; ctx.lineWidth = 3; ctx.strokeRect(forestGate.x, forestGate.y, forestGate.w, forestGate.h);
    ctx.fillStyle = '#e2e6c8'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(familyStage >= 8 ? 'E 前往水果森林' : '休息後再前往森林', forestGate.x + 25, forestGate.y - 10);
    ctx.fillStyle = '#5e4935'; ctx.fillRect(townCheckpoint.x + 3, townCheckpoint.y + 7, 26, 39);
    ctx.fillStyle = townCheckpoint.activated ? '#b4f2de' : '#ac8a59'; ctx.fillRect(townCheckpoint.x + 8, townCheckpoint.y + 12, 16, 20);
    ctx.fillStyle = '#d7b577'; ctx.fillRect(townCheckpoint.x, townCheckpoint.y + 3, 32, 5); ctx.fillRect(townCheckpoint.x, townCheckpoint.y + 39, 32, 7);
    ctx.textAlign = 'center'; ctx.font = '13px sans-serif'; ctx.fillStyle = '#d7e8d1'; ctx.fillText(townCheckpoint.activated ? 'E 休息 · G 傳送' : '鐘樓鎮休息站', townCheckpoint.x + 16, townCheckpoint.y - 10);
    ctx.fillStyle = '#644936'; ctx.fillRect(870, 370, 80, 115); ctx.strokeStyle = '#d1ac79'; ctx.lineWidth = 3; ctx.strokeRect(870, 370, 80, 115);
    ctx.fillStyle = '#eedbb3'; ctx.font = '13px sans-serif'; ctx.textAlign = 'right'; ctx.fillText('E 小孩的家', 950, 355);
    townShops.forEach((shop, i) => {
      const x = shop.x;
      ctx.fillStyle = ['#765444', '#655369', '#557573'][i]; ctx.fillRect(x - 52, 360, 104, 85);
      ctx.fillStyle = ['#d4a874', '#d0a3ae', '#b4d6b9'][i]; ctx.fillRect(x - 58, 349, 116, 13);
      ctx.fillStyle = '#26352e'; ctx.fillRect(x - 38, 375, 76, 45);
      ctx.fillStyle = '#f1d3a0'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(shop.name, x, 344);
      ctx.fillStyle = townShopNear(shop) ? '#ffe3a0' : '#c9d4bd'; ctx.fillText('E 進店', x, 438);
    });
    // Townspeople walk in the background while the child keeps pace with the player.
    for (let i = 0; i < 5; i++) {
      const x = 80 + ((ambientTime * (.25 + i * .03) + i * 167) % 820);
      ctx.fillStyle = ['#aa8468', '#879f89', '#c19776'][i % 3]; ctx.beginPath(); ctx.arc(x, 400, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ['#675747', '#506961', '#815d4d'][i % 3]; ctx.fillRect(x - 6, 407, 12, 22);
    }
    drawDistinctNpc('child',townChildX+12,485);
  }
  if(room===10){drawDistinctNpc('townSupplier',230,485);drawDistinctNpc('townTailor',480,485);drawDistinctNpc('townClaw',730,485);}
  if (room === 9) {
    ctx.fillStyle = '#302c27'; ctx.fillRect(door.x + 5, door.y, 50, 80);
    ctx.strokeStyle = '#b6d9c3'; ctx.lineWidth = 3; ctx.strokeRect(door.x + 7, door.y + 2, 46, 78);
    ctx.fillStyle = '#ead5ae'; ctx.textAlign = 'right'; ctx.font = '13px sans-serif'; ctx.fillText('E 前往鐘樓鎮', 950, 395);
    drawDistinctNpc('child',child.x+12,485);
  }
  if (room === 0) {
    ctx.fillStyle = '#302c27'; ctx.fillRect(branchDoor.x, branchDoor.y, branchDoor.w, branchDoor.h);
    ctx.strokeStyle = '#b6d9c3'; ctx.lineWidth = 3; ctx.strokeRect(branchDoor.x, branchDoor.y, branchDoor.w, branchDoor.h);
    ctx.fillStyle = '#ead5ae'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('E 探索支線', branchDoor.x + branchDoor.w / 2, branchDoor.y - 8);
  }
  if (room >= 6 && room <= 8) {
    ctx.fillStyle = '#302c27'; ctx.fillRect(door.x + 5, door.y, 50, 80); ctx.strokeStyle = '#b6d9c3'; ctx.strokeRect(door.x + 7, door.y + 2, 46, 78);
    ctx.fillStyle = '#ead5ae'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = nearBranchReturnDoor() ? '#ffe5a4' : '#ead5ae'; ctx.textAlign = 'right'; ctx.fillText(room === 8 ? 'E 或走到底返回礦道' : room === 7 ? 'E 返回管道' : 'E 返回鍋爐室', 950, door.y - 10); ctx.textAlign = 'center';
    if (room === 8) { ctx.fillStyle = '#49433a'; ctx.fillRect(exitDoor.x, exitDoor.y, 60, 80); ctx.fillStyle = '#ead5ae'; ctx.fillText('支線盡頭', 30, 395); }
    if (room === 7) { drawGear(mineSaw.x + 20, mineSaw.y + 20, 20, ambientTime * .09); ctx.fillStyle = '#f2c488'; ctx.fillText('滾動齒輪', mineSaw.x + 20, mineSaw.y - 8); }
    if (room === 8) {
      for (const wall of workshopWalls) { ctx.fillStyle = '#657e73'; ctx.fillRect(wall.x, wall.y, wall.w, wall.h); ctx.fillStyle = '#a8c9b2'; ctx.fillRect(wall.x + 3, wall.y, 4, wall.h); ctx.fillRect(wall.x + 11, wall.y, 4, wall.h); }
      ctx.fillStyle = '#d8e5cb'; ctx.fillText('貼牆後再按跳躍，左右交替攀爬', 459, 130);
    }
    if (room === 6) {
    ctx.fillStyle = '#6f6251'; ctx.fillRect(branchVent.x, 479, branchVent.w, 6);
    if (vent.cycle >= 90 && vent.cycle < 120) { ctx.fillStyle = '#e7b671'; ctx.fillRect(branchVent.x + 5, 475, branchVent.w - 10, 4); }
    if (vent.cycle >= 120 && vent.cycle < 165) { ctx.fillStyle = 'rgba(200, 232, 220, .75)'; ctx.fillRect(branchVent.x, branchVent.y, branchVent.w, branchVent.h); }
    }
  }
  if (room === 1) {
    ctx.fillStyle = '#d0a45f'; ctx.fillRect(goal.x, goal.y + 8, goal.w, goal.h - 8);
    const consoleReady = reactorPowered || (enemy.health === 0 && controlSwitch.active);
    ctx.fillStyle = consoleReady ? '#b4f2de' : '#bd7055'; ctx.fillRect(goal.x + 8, goal.y + 14, 20, 20);
    ctx.fillStyle = '#ead5ae'; ctx.fillText(consoleReady ? '按 E 前往升降機井' : (enemy.health > 0 ? '先擊敗守衛' : '先啟動蒸汽開關'), goal.x + 18, goal.y - 4);
  }
  if (room === 0) {
    drawDistinctNpc('merchant',merchant.x+14,merchant.y+38);
    ctx.fillStyle = '#d6be91'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('E 補給商', merchant.x + 14, merchant.y - 8);
  }
  for (const coin of coins) {
    ctx.save();ctx.translate(coin.x+7,coin.y+7);ctx.rotate(coin.angle||0);ctx.fillStyle='#e5b85e';ctx.beginPath();ctx.ellipse(0,0,6,Math.max(2,6*Math.abs(Math.cos((coin.age||0)*.13))),0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff0ac';ctx.lineWidth=1;ctx.strokeRect(-2,-2,4,4);ctx.restore();
    ctx.fillStyle = '#f3dfa0'; ctx.fillRect(coin.x + 5, coin.y + 3, 4, 8);
  }
  drawToolProjectile();
  for (const spark of sparks) {
    ctx.fillStyle = spark.color; ctx.globalAlpha = spark.life / 16; ctx.fillRect(spark.x, spark.y, 4, 4);
  }
  ctx.globalAlpha = 1;
  if (room === 2) {
    if (steamCanister.available) {
      ctx.fillStyle = '#aa8050'; ctx.fillRect(steamCanister.x, steamCanister.y + 3, steamCanister.w, steamCanister.h - 3);
      ctx.fillStyle = '#98daca'; ctx.fillRect(steamCanister.x + 5, steamCanister.y + 8, 10, 12);
      ctx.fillStyle = '#bce5d6'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('蒸汽補給', steamCanister.x + 10, steamCanister.y - 5);
    }
    const pistonActive = piston.cycle >= 120 && piston.cycle < 155;
    const pistonWarning = piston.cycle >= 85 && piston.cycle < 120;
    ctx.fillStyle = '#495751'; ctx.fillRect(piston.x + 13, 110, 14, pistonActive ? 112 : 48);
    ctx.fillStyle = pistonWarning ? '#f0ac64' : '#83978c'; ctx.fillRect(piston.x + 15, 115, 10, 10);
    if (pistonWarning) { ctx.fillStyle = 'rgba(239, 167, 105, .2)'; ctx.fillRect(piston.x, piston.y, piston.w, piston.h); }
    ctx.fillStyle = pistonActive ? '#b9996b' : '#80765e'; ctx.fillRect(piston.x, pistonActive ? 220 : 150, piston.w, 20);
    if (!weakWall.broken) {
      ctx.fillStyle = '#816a4f'; ctx.fillRect(weakWall.x, weakWall.y, weakWall.w, weakWall.h);
      ctx.strokeStyle = '#d6b786'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(weakWall.x + 14, weakWall.y + 4); ctx.lineTo(weakWall.x + 8, weakWall.y + 22); ctx.lineTo(weakWall.x + 16, weakWall.y + 30); ctx.lineTo(weakWall.x + 9, weakWall.y + 51); ctx.stroke();
      ctx.fillStyle = '#e8d3ad'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('衝刺撞開', weakWall.x + weakWall.w / 2, weakWall.y - 8);
    }
    ctx.fillStyle = '#5e4935'; ctx.fillRect(elevatorCheckpoint.x + 3, elevatorCheckpoint.y + 7, 26, 39);
    ctx.fillStyle = elevatorCheckpoint.activated ? '#b4f2de' : '#ac8a59'; ctx.fillRect(elevatorCheckpoint.x + 8, elevatorCheckpoint.y + 12, 16, 20);
    ctx.fillStyle = '#d7b577'; ctx.fillRect(elevatorCheckpoint.x, elevatorCheckpoint.y + 3, 32, 5); ctx.fillRect(elevatorCheckpoint.x, elevatorCheckpoint.y + 39, 32, 7);
    ctx.fillStyle = '#d7e8d1'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(elevatorCheckpoint.activated ? 'E 休息 · G 傳送' : '蒸汽休息站', elevatorCheckpoint.x + 16, elevatorCheckpoint.y - 10);
    drawGear(rollingGear.x + rollingGear.w / 2, rollingGear.y + rollingGear.h / 2, 17, rollingGear.angle);
    ctx.fillStyle = '#667f74'; ctx.fillRect(elevatorGoal.x, elevatorGoal.y, elevatorGoal.w, elevatorGoal.h);
    ctx.fillStyle = '#b6ead1'; ctx.fillRect(elevatorGoal.x + 8, elevatorGoal.y + 8, 18, 18);
    ctx.textAlign = 'center'; ctx.font = '13px sans-serif'; ctx.fillStyle = '#e6dec3'; ctx.fillText('按 E 進入守衛房間', elevatorGoal.x + 17, elevatorGoal.y - 10);
  }
  if (room === 3) {
    if (bossShot.active) drawGear(bossShot.x + 12, bossShot.y + 12, 9, ambientTime * .2);
    if (bossActive) {
      if (boss.state === 'warning') {
        ctx.fillStyle = 'rgba(242, 151, 75, .28)';
        ctx.beginPath();ctx.arc(boss.x+35,boss.y+38,boss.nextAttack==='vent'?205:120,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#ffc17c';ctx.textAlign='center';ctx.font='bold 16px sans-serif';ctx.fillText({magnet:'磁力吸附：向外跑！',vent:'鍋爐環壓：跳離光環！',returnGear:'回旋齒輪：留意回程！'}[boss.nextAttack],boss.x+35,boss.y-14);
      }
      if(boss.state==='magnet'){ctx.strokeStyle='rgba(156,223,210,.6)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(boss.x+35,boss.y+38,30+(boss.timer+i*28)%95,0,Math.PI*2);ctx.stroke();}}
      if(boss.state==='vent'){ctx.strokeStyle='#f2bc7f';ctx.lineWidth=9;ctx.beginPath();ctx.arc(boss.x+35,boss.y+38,(45-boss.timer)*4.8,0,Math.PI*2);ctx.stroke();}
      ctx.fillStyle = boss.flash > 0 ? '#f7dc9b' : boss.phase === 2 ? '#9b4730' : '#70503a'; ctx.fillRect(boss.x + 5, boss.y + 12, 60, 54);
      ctx.fillStyle = '#ad804a'; ctx.fillRect(boss.x + 12, boss.y + 3, 46, 14);
      ctx.fillStyle = '#342f29'; ctx.fillRect(boss.x + 4, boss.y + 62, 18, 14); ctx.fillRect(boss.x + 48, boss.y + 62, 18, 14);
      ctx.fillStyle = '#e87750'; ctx.fillRect(boss.x + (boss.direction > 0 ? 44 : 16), boss.y + 25, 10, 7);
      drawGear(boss.x + 35, boss.y + 43, 12, ambientTime * .025);
    }
    ctx.fillStyle = bossDefeated && !bossActive ? '#9bd7b8' : '#795745'; ctx.fillRect(arenaExit.x, arenaExit.y, arenaExit.w, arenaExit.h);
    ctx.fillStyle = '#e8d7b4'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(bossDefeated && !bossActive ? '按 E 前往廢棄溫室' : '擊敗守衛後解鎖', arenaExit.x + 30, arenaExit.y - 10);
  }
  if (room === 27) {
    ctx.fillStyle = '#394d35'; ctx.fillRect(280, 85, 400, 335); ctx.strokeStyle = '#b2935b'; ctx.lineWidth = 8; ctx.strokeRect(280, 85, 400, 335);
    if (bossShot.active) drawGear(bossShot.x + 12, bossShot.y + 12, 9, ambientTime * .2);
    if (bossActive) {
      if (boss.state === 'warning') {
        ctx.fillStyle = 'rgba(245, 177, 95, .35)';
        if (boss.nextAttack === 'seedRain') for (const offset of [-95, 0, 95]) ctx.fillRect(boss.targetX + offset - 18, 445, 36, 40);
        else if(boss.nextAttack==='vineWave')ctx.fillRect(boss.targetX-18,305,36,180);
        else ctx.fillRect(boss.direction > 0 ? boss.x + boss.w : boss.x - 210, 440, 210, 45);
        ctx.fillStyle = '#ffe2a2'; ctx.textAlign = 'center'; ctx.font = 'bold 18px sans-serif';
        ctx.fillText({seedRain: '果核雨！', vineWave:'藤壁生長：避開標記！', fruitBurst: '果實散彈！'}[boss.nextAttack], boss.x + 35, boss.y - 15);
      }
      for (const seed of forestBossSeeds) { if(seed.rooted){ctx.fillStyle=seed.rooted<=25?'#c3c778':'#729b55';ctx.fillRect(seed.x-5,seed.y,28,seed.h);ctx.strokeStyle='#c8db9b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(seed.x+9,485);ctx.lineTo(seed.x+9,seed.y);ctx.stroke();continue;}ctx.fillStyle = '#d5aa67'; ctx.beginPath(); ctx.arc(seed.x + 9, seed.y + 9, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#718f57'; ctx.fillRect(seed.x + 6, seed.y + 3, 5, 5); }
      if (forestBossWave.active) { ctx.fillStyle = '#72944c'; ctx.fillRect(forestBossWave.x, forestBossWave.y, forestBossWave.w, forestBossWave.h); ctx.fillStyle = '#c1d487'; for (let x = forestBossWave.x + 4; x < forestBossWave.x + forestBossWave.w; x += 16) ctx.fillRect(x, forestBossWave.y - 7, 8, 8); }
      ctx.fillStyle = boss.flash > 0 ? '#ffe7a2' : '#ad554b'; ctx.beginPath(); ctx.arc(boss.x + 35, boss.y + 40, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#859d58'; ctx.fillRect(boss.x + 30, boss.y - 4, 10, 18); ctx.fillRect(boss.x + 37, boss.y - 4, 25, 8);
      ctx.fillStyle = '#405c50'; ctx.fillRect(boss.x + 12, boss.y + 30, 46, 15); ctx.fillStyle = '#ffe6a5'; ctx.fillRect(boss.x + (boss.direction > 0 ? 44 : 17), boss.y + 34, 9, 7);
      ctx.fillStyle = '#493e2f'; ctx.fillRect(boss.x + 8, boss.y + 62, 17, 14); ctx.fillRect(boss.x + 46, boss.y + 62, 17, 14); drawGear(boss.x + 35, boss.y + 52, 10, ambientTime * .025);
    }
    drawDistinctNpc('child',118,485);
  }
  if (room === 5) {
    ctx.fillStyle = '#4d5c58'; ctx.fillRect(courseVent.x, courseVent.y + courseVent.h - 6, courseVent.w, 6);
    if (courseVent.cycle >= 100 && courseVent.cycle < 140) { ctx.fillStyle = '#f0b66f'; ctx.fillRect(courseVent.x + 5, courseVent.y + courseVent.h - 6, courseVent.w - 10, 4); }
    if (courseVent.cycle >= 140 && courseVent.cycle < 185) { ctx.fillStyle = 'rgba(201, 232, 220, .75)'; ctx.fillRect(courseVent.x, courseVent.y, courseVent.w, courseVent.h); }
    ctx.fillStyle = '#b99862'; ctx.fillRect(courseFinish.x, courseFinish.y + 4, courseFinish.w, courseFinish.h - 4);
    ctx.fillStyle = '#b8efd8'; ctx.fillRect(courseFinish.x + 8, courseFinish.y + 11, 22, 17);
    ctx.fillStyle = '#e7e4ce'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('試煉終點', courseFinish.x + 19, courseFinish.y - 8);
  }
  if (room === 4) {
    ctx.fillStyle = '#4b5e43'; ctx.fillRect(thorns.x, thorns.y + thorns.h - 7, thorns.w, 7);
    if (thorns.cycle >= 100 && thorns.cycle < 140) {
      ctx.fillStyle = '#d6b76a'; ctx.fillRect(thorns.x + 5, thorns.y + thorns.h - 7, thorns.w - 10, 4);
    }
    if (thorns.cycle >= 140 && thorns.cycle < 185) {
      ctx.fillStyle = '#91ad6c';
      for (let x = thorns.x + 2; x < thorns.x + thorns.w - 4; x += 13) {
        ctx.beginPath(); ctx.moveTo(x, thorns.y + thorns.h); ctx.lineTo(x + 6, thorns.y); ctx.lineTo(x + 12, thorns.y + thorns.h); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = '#5e4935'; ctx.fillRect(greenhouseCheckpoint.x + 3, greenhouseCheckpoint.y + 7, 26, 39);
    ctx.fillStyle = greenhouseCheckpoint.activated ? '#b4f2de' : '#ac8a59'; ctx.fillRect(greenhouseCheckpoint.x + 8, greenhouseCheckpoint.y + 12, 16, 20);
    ctx.fillStyle = '#d7b577'; ctx.fillRect(greenhouseCheckpoint.x, greenhouseCheckpoint.y + 3, 32, 5); ctx.fillRect(greenhouseCheckpoint.x, greenhouseCheckpoint.y + 39, 32, 7);
    ctx.fillStyle = '#d7e8d1'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(greenhouseCheckpoint.activated ? 'E 休息 · G 傳送' : '蒸汽休息站', greenhouseCheckpoint.x + 16, greenhouseCheckpoint.y - 10);
    ctx.fillStyle = '#30483e'; ctx.fillRect(door.x + 5, door.y, 50, 80);
    ctx.strokeStyle = '#acd3b5'; ctx.lineWidth = 4; ctx.strokeRect(door.x + 7, door.y + 2, 46, 78);
    ctx.fillStyle = '#e7e4ce'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('E 跑酷試煉', door.x + 30, door.y - 10);
    ctx.fillStyle = '#8caa78'; ctx.fillRect(greenhouseGoal.x, greenhouseGoal.y + 5, greenhouseGoal.w, greenhouseGoal.h - 5);
    ctx.fillStyle = '#d4e6ab'; ctx.fillRect(greenhouseGoal.x + 7, greenhouseGoal.y + 12, 16, 16);
    ctx.textAlign = 'center'; ctx.font = '13px sans-serif'; ctx.fillStyle = '#e8edd2'; ctx.fillText('按 E 查看地表', greenhouseGoal.x + 15, greenhouseGoal.y - 8);
  }
  if((attackTimer>0||colleagueArtTimer>0)&&isColleague())drawColleagueAttack();
  if (attackTimer > 0 && !isColleague()) {
    // The sword swings around the hand, with a brass gear as its guard.
    const progress = (10 - attackTimer) / 9;
    ctx.save();
    ctx.translate(player.x + player.w / 2, player.y + 23);
    if (attackDown) ctx.rotate(Math.PI / 2 - 0.45 + progress * 0.9);
    else if (attackUp) ctx.rotate(-Math.PI / 2 - 0.45 + progress * 0.9);
    else { ctx.scale(attackFacing, 1); ctx.rotate(-0.7 + progress * 1.4); }
    ctx.fillStyle = '#5d4030'; ctx.fillRect(2, -3, 13, 6);
    ctx.fillStyle = '#b9c4b9';
    ctx.beginPath(); ctx.moveTo(15, -5); ctx.lineTo(48, -4); ctx.lineTo(54, 0); ctx.lineTo(48, 4); ctx.lineTo(15, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e4ece0'; ctx.fillRect(18, -2, 28, 2);
    ctx.fillStyle = '#c99b51';
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.translate(15, 0); ctx.rotate(i * Math.PI / 4); ctx.fillRect(5, -2, 4, 4); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(15, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#594632'; ctx.beginPath(); ctx.arc(15, 0, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  drawIronSpear();
  if (dashTimer > 0) {
    ctx.fillStyle = 'rgba(202, 224, 214, 0.4)';
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath(); ctx.arc(player.x + player.w / 2 - dashFacing * (12 + i * 10), player.y + 28, 7 - i, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (respawnTimer > 0) {
    const pulse = 20 + Math.sin(ambientTime * .18) * 3;
    ctx.strokeStyle = respawnTimer > 0 ? '#c8eadb' : isColleague()?'#d9b8e9':'#9fe6c0'; ctx.lineWidth = 3;
    ctx.globalAlpha = .7; ctx.beginPath(); ctx.arc(player.x + 15, player.y + 21, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (healTimer > 0) {
    ctx.fillStyle = '#303c34'; ctx.fillRect(player.x - 9, player.y - 22, 48, 6);
    ctx.fillStyle = isColleague()?'#d8b9e8':'#a6edc4'; ctx.fillRect(player.x - 9, player.y - 22, 48 * (1 - healTimer / healingDuration()), 6);
  }
  if (room === 11 && (familyStage === 6 || familyStage === 7)) {
    ctx.save(); if (familyStage === 7) ctx.translate(185, 410); else ctx.translate(player.x + 30, player.y + 40); ctx.rotate(-Math.PI / 2); drawRobotFragments(0); ctx.restore();
  } else if (deathTimer > 0 || respawnTimer > 0 || gameOver) {
    const spread = gameOver ? 1 : deathTimer > 0 ? 1 - deathTimer / DEATH_DURATION : respawnTimer / RESPAWN_DURATION;
    ctx.globalAlpha = gameOver || deathTimer > 0 ? 1 - .35 * spread : 1 - .25 * spread;
    ctx.save(); ctx.translate(player.x, player.y); drawRobotFragments(spread); ctx.restore();
  } else if(isColleague()){ctx.globalAlpha=heroAnimation.hurt===0&&invulnerability>0&&Math.floor(invulnerability/5)%2===0?.35:1;drawPlayableColleague();
  } else {
    ctx.globalAlpha=heroAnimation.hurt===0&&invulnerability>0&&Math.floor(invulnerability/5)%2===0?.35:1;
    ClockworkNPC.drawAvatar(ctx,'protagonist',player.x+15,player.y+42,{...heroPose(),playerX:player.x+15+player.facing*20,attacking:attackTimer>0,...wardrobeAppearance('robot')});
    if(healTimer>0||coworkerRepairTimer>0){ctx.save();ctx.translate(player.x,player.y);drawRepairWrench();ctx.restore();}
  }
  if(deathTimer===0&&respawnTimer===0&&!gameOver){drawToolAction();drawHealingEffects();if(isPrisonArea())drawPrisonCarried();}
  ctx.globalAlpha = 1;
  ctx.restore();
  if(isDockRoom()||isCitadelArea()||isAerialArea()||isIceRoute()||isMainCity()||isUnderworld()||isMechanicalArea()||isResonanceArea()||isDeepBossRoom()||isPrisonArea()){ctx.fillStyle='rgba(15,19,25,.9)';ctx.fillRect(0,0,960,110);}
  ctx.fillStyle = health === 1 && Math.floor(ambientTime / 20) % 2 === 0 ? '#ff9c7d' : '#ead5ae'; ctx.font = '16px sans-serif'; ctx.textAlign = 'left'; ctx.fillText((isBranchArea()?(branchZones[room].area?'區域 '+branchZones[room].area+'・':'')+branchZones[room].name:isFrontier()?'獄外營地':isPrisonArea()?'區域 10・'+prisonZones[room-174].name:isResonanceArea()?'8-2・'+resonanceRoomName():isDeepBossRoom()?'區域 8・'+mechanicalBossSpec().title:isMechanicalArea()?'區域 9・'+mechanicalRoomName():isMainCity()?'區域 7・'+cityRoomSpec().name:isUnderworld()?'區域 8・'+underworldZones[room-142].name:isIceRoute()?(room===94?'區域 7・邊境入口':'霜冠冰塔・'+iceTowerLevel().name):bossRush&&bossRush.phase==='fight'?'區域 6・Boss 連戰':isAerialRoom()?'區域 6・'+aerialZones[room-67].name:isCitadelArena()||isCitadelGauntlet()?'區域 5・'+(citadelChallengeSpec().roomName||citadelChallengeSpec().name):isCitadelRoom()?'區域 5・'+citadelZones[room-43].name:isDockRoom()?'區域 4・'+dockZones[room-36].name:isWildRoom() ? '區域 3・'+wildRoomName() : room === 27 ? '水果森林・果核王房間' : isForestRoom() ? '水果森林・' + forestNames[room - 12] : ['鍋爐室', '機械控制室', '升降機井', '蒸汽守衛房間', '廢棄溫室', '空中跑酷', '鏽蝕管道', '齒輪礦道', '失落工坊', '鐘樓鎮・墜落處', '鐘樓鎮', '小孩的家'][room]) + '   生命  ' + '♥ '.repeat(health) + '♡ '.repeat(Math.max(0, playerMaxHealth() - health)), 24, 32);
  ctx.fillStyle = '#ead5ae'; ctx.font = '14px sans-serif'; ctx.fillText(prisonUnarmed()?(isColleague()?'女同事 · 武器沒收':'機器人 · 武器沒收'):isColleague()?'女同事 · 細劍':postFall && !importantGear1 ? '衝刺：損壞' : '蒸汽衝刺', 24, 57);
  ctx.textAlign = 'right'; ctx.fillText('記憶齒輪 ' + memoryGears.filter(gear => gear.collected).length + ' / ' + memoryGears.length, 936, 57); ctx.textAlign = 'left';
  if(prisonUnarmed()){ctx.font='13px sans-serif';ctx.fillStyle='#d7ce9a';ctx.fillText('手持：'+(prisonCarry[activeCharacter]==='acid'?'酸蝕瓶':prisonCarry[activeCharacter]?'廢鐵塊':'無'),520,57);}
  if(altar1Claimed&&!isColleague()&&!prisonUnarmed()){ctx.fillStyle=steam>=spearSteamCost()?'#d8efb2':'#9caa91';ctx.font='13px sans-serif';ctx.fillText('V 鐵之矛 · 蒸汽 '+spearSteamCost(),490,57);ctx.fillStyle='#ead5ae';ctx.font='14px sans-serif';}
  ctx.fillText(prisonUnarmed()?'E 拾取環境物品 · 左鍵投擲':isColleague()?'劍意 '+colleagueResolve+'/6 · Q 調息'+(colleagueHealCooldown>0?' '+Math.ceil(colleagueHealCooldown/60)+'s':''):'修復蒸汽 ' + '● '.repeat(steam) + '○ '.repeat(3 - steam) + (steam === 3 ? ' Q 修復' : ''), 220, 57);
  ctx.textAlign = 'right'; ctx.fillStyle = '#e7b596'; ctx.fillText(prisonUnarmed()?'F／V／Q 暫不可用':isColleague()?'V 劍技 · '+(colleagueArtCooldown>0?'收勢 '+Math.ceil(colleagueArtCooldown/60)+'s':'2 劍意'):!toolsUsable() ? '工具：損壞' : 'F ' + equipmentOptions.red.find(item => item.id === equipment.red).name + ' ' + toolAmmo + '/4' + (equipment.red === 'piercer' ? '（耗 2）' : ''), 936, 81); ctx.textAlign = 'left';
  ctx.fillStyle = '#e9c594';
  const objective = isBranchArea()?branchObjective():isFrontier()?'營火整備 · 與右側引路人交談，尋找教學區暗牆':isPrisonArea()?prisonObjective():isResonanceArea()?(room===171?'四拍 Boss：第四拍休止反擊 · L 任務':'回響樂庭：音樂機關 '+resonancePuzzles.filter(Boolean).length+'/3 · E 互動 · 1–4 琴鍵'):isDeepBossRoom()?(mechanicalBossActive()?'擊敗 '+mechanicalBossSpec().name:'深井 Boss 已擊敗 · T 重打 · 左側 E 返回'):isMechanicalBossRoom()?(mechanicalBossActive()?'擊敗 '+mechanicalBossSpec().name+' · 第 '+mechanicalBoss.phase+' 階段':'Boss 已擊敗 · T 重打 · 左側 E 返回'):isMechanicalRoom()?(mechanicalArchiveRead?(resonanceKeyOwned?'王庭高台 → 8-2 回響樂庭':'擊敗機械城兩位 Boss '+mechanicalBossDefeated.filter(Boolean).length+'/2'): '機械之城：校準電鐘 '+mechanicalRelays.filter(Boolean).length+'/2 · 進入王庭'):isMainCity()?cityStoryGuide():isUnderworld()?(underworldCompleted?(resonanceKeyOwned?'共鳴鑰匙已取得 · 機械王庭高台 E 前往 8-2':'歸途升降台 → 主城 → 機械之城'):!colleagueDoubleJump?'女同事篇：前往輕羽祭壇，取得二段跳':!underworldPower?'女同事篇：啟動破曉泵站':'女同事篇：清除護核守軍，修復歸途升降台'):isIceTower()?'攀登第 '+(room-83)+' / 10 層 · T 重試本層':room===94?'抵達第七區 · 在邊境休息站整備':bossRush?(bossRush.phase==='fight'?'Boss 連戰 · 第 '+(bossRush.index+1)+' / 3 場 · T 放棄返回':'下一場：'+bossRushStages[bossRush.index].name+' · '+Math.ceil(bossRush.wait/60)+' 秒後開始'):room===80?'目標：靠近右側控制台按 E，挑戰三位 Boss':room===79?(aerialGauntletCleared?'守線戰已完成 · 從左側返回貨場':'末班守線戰 · 第 '+gauntletWave+' / 3 波'):room===78?(aerialTrialCleared?'天纜試煉已完成 · 可從兩側返回':'接續三段滑索，抵達右側高台'):isAerialRoom()?(aerialArchiveRead?'調度殘頁已取得 · 繼續探索天軌':'目標：啟動信號 '+aerialRelays.filter(Boolean).length+'/2 · 尋找調度紀錄'):bossRematchRoom===room?'戰鬥回憶 · T 退出 · 不重複發放獎勵':bossRoomCleared()&&!dockFallPending?'已擊敗 Boss · 按 T 重打 · E 互動／離開':isCitadelArena()?(citadelBossDefeated[room-63]?'核心已平穩 · 從左側返回巨城':'目標：阻止失控的'+citadelArenaSpec().name):isCitadelGauntlet()?(citadelGauntletActive()?'車輪戰：第 '+gauntletWave+' / 3 波':'三波車輪戰完成 · 從左側返回'):isCitadelRoom()?(citadelSurveyed?'觀測台右側艙門 → 區域 6 霜汽天軌':room===62?'目標：啟動巨鐘觀測台':'配電裝置 '+citadelRelays.filter(Boolean).length+'/3 · 探索沉鐘巨城'):isDockRoom()?(room===41?'岔路：避開冷卻噴流，尋找高處補給，兩側可回主線':room===42?'岔路：探索廢料倉庫，尋找補給，右側通往舊泵房':room===40?(smithQuestStage===4?'任務 1 已完成 · 助手在鐵匠身旁':smithQuestStage>=3?'目標：返回廢塢，向鐵匠回報任務 1':'目標：阻止被感染的助手'):smithQuestStage>0&&smithQuestStage<4?smithQuestText():room===36?'目標：確認同伴平安，探索地下熔塢':dockShortcut?'目標：返回同伴身邊，或搭升降梯回到上層':'目標：穿過熔爐，啟動舊泵房的回程升降梯'):isWildRoom() ? (room===35?(duelistDefeated?'目標：確認女同事的狀況':'目標：阻止受輻射感染的女同事'):room===34?'目標：下劈齒輪反彈，抵達高處終點':room===33?(wildGauntletCleared?'三波車輪戰完成':'車輪戰：第 '+gauntletWave+' / 3 波'):room===30?'目標：跳躍後按 Shift 衝過斷風峽口':'目標：穿越原野，抵達獵者營地') : room === 27 ? (bossActive ? '目標：擊敗果核機械王' : '目標：返回森林深處') : isForestRoom() ? '區域 2：水果森林（' + (room - 11) + ' / 10）' : room === 11 ? (familyStage === 8 ? '目標：向家人道謝，繼續探索鐘樓鎮' : '目標：與小孩的父母交談') : room === 10 ? (familyStage >= 8 ? '目標：到右側高處，和小孩前往水果森林' : '目標：參觀鐘樓鎮，前往右側小孩的家') : room === 9 ? '目標：和小孩交談，從右側前往鐘樓鎮' : room === 0
    ? (coreCollected ? '目標：前往右側大門，按 E 進入控制室' : '目標：前往高處，取得動力核心')
    : room === 1 ? (reactorPowered ? '目標：按 E 前往升降機井' : enemy.health > 0 ? '目標：擊敗守衛（留意衝刺警示）' : !controlSwitch.active ? '目標：到平台上啟動蒸汽開關' : '目標：按 E 啟動控制台') : room === 2 ? '目標：登上井頂，按 E 進入守衛房間' : room === 4 ? '目標：登上溫室高處，查看地表' : room === 5 ? (courseFinished ? '試煉完成：按 T 再次挑戰' : '目標：穿越平台，抵達右上方終點') : room >= 6 && room <= 8 ? '目標：探索支線並避開蒸汽機關' : (!bossActive && bossDefeated ? '目標：到右側按 E 前往廢棄溫室' : '目標：擊敗蒸汽守衛');
  ctx.fillText(objective, 24, 81);
  if (room === 5) { ctx.textAlign = 'center'; ctx.fillStyle = '#d9e5c8'; ctx.fillText('時間 ' + (courseTicks / 60).toFixed(2) + ' 秒  ·  最佳 ' + (courseBestTicks === null ? '--' : (courseBestTicks / 60).toFixed(2) + ' 秒') + '  ·  T 重試', 480, 108); ctx.textAlign = 'left'; }
  ctx.textAlign = 'right'; ctx.fillStyle = '#e4bf72'; ctx.fillText('齒輪幣 ' + money, 936, 104); ctx.textAlign = 'left';
  if (health === 1) { ctx.fillStyle = '#ffb09a'; ctx.fillText('生命危急', 24, 104); }
  if ((!isColleague()&&doubleJumpUnlocked)||(isColleague()&&colleagueDoubleJump)) { ctx.fillStyle = doubleJumpUsed ? '#8e9b90' : '#b5e6d0'; ctx.fillText(doubleJumpUsed ? '雙躍：落地後恢復' : '雙躍：就緒', 220, 104); }
  if (storyIntroTimer > 0 && room === 0 && !mapOpen && !journalOpen && !helpOpen && !equipmentOpen && !shopOpen && !travelOpen && !paused && !gameOver && !won) {
    ctx.fillStyle = 'rgba(20, 24, 22, .86)'; ctx.fillRect(170, 160, 620, 100);
    ctx.strokeStyle = '#907858'; ctx.lineWidth = 1; ctx.strokeRect(170, 160, 620, 100);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ead9b7'; ctx.font = '16px sans-serif';
    ctx.fillText('十年前，這座曾是我家園的大樓倒塌了。', 480, 190);
    ctx.fillText('我幸運地活了下來，然後離開了這裡。', 480, 218);
    ctx.fillStyle = '#b7d3c3'; ctx.fillText('如今，我回來了。', 480, 246);
    ctx.textAlign = 'left';
  }
  if (roomTitleTimer > 0 && bossIntroTimer === 0 && bossVictoryTimer === 0 && !mapOpen && !journalOpen && !helpOpen && !equipmentOpen && !shopOpen && !travelOpen && !paused) {
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(18, 23, 21, .75)'; ctx.fillRect(350, 108, 260, 44);
    ctx.fillStyle = '#e6d4ad'; ctx.font = 'bold 20px sans-serif'; ctx.fillText(isBranchArea()?branchZones[room].name:isFrontier()?'獄外營地':isPrisonArea()?prisonZones[room-174].name:isResonanceArea()?resonanceRoomName():isDeepBossRoom()?mechanicalBossSpec().title:isMechanicalArea()?mechanicalRoomName():isMainCity()?cityRoomSpec().name:isUnderworld()?underworldZones[room-142].name:isIceRoute()?(room===94?'第七區邊境':iceTowerLevel().name):isAerialRoom()?aerialZones[room-67].name:isCitadelArena()||isCitadelGauntlet()?(citadelChallengeSpec().roomName||citadelChallengeSpec().name):isCitadelRoom()?citadelZones[room-43].name:isDockRoom()?dockZones[room-36].name:isWildRoom() ? wildRoomName() : room === 27 ? '果核王房間' : isForestRoom() ? forestNames[room - 12] : ['鍋爐室', '機械控制室', '升降機井', '蒸汽守衛房間', '廢棄溫室', '空中跑酷', '鏽蝕管道', '齒輪礦道', '失落工坊', '鐘樓鎮・墜落處', '鐘樓鎮', '小孩的家'][room], 480, 137);
    ctx.textAlign = 'left'; ctx.font = '14px sans-serif';
  }
  ctx.textAlign = 'right'; ctx.fillStyle = storageAvailable ? '#b4d3bb' : '#e8aa81';
  ctx.fillText(storageAvailable ? (saveFeedbackTimer > 0 ? '進度已儲存 ✓' : '進度自動儲存') : '無法儲存進度', 936, 32); ctx.textAlign = 'left';
  if(!isColleague()){ctx.fillStyle = '#3e3a30';ctx.fillRect(prisonUnarmed()?160:94,46,prisonUnarmed()?34:100,10);}
  if(!isColleague()){ctx.fillStyle = '#9bcbbb'; ctx.fillRect(prisonUnarmed()?160:94,46,(prisonUnarmed()?34:100) * Math.max(0, 1 - dashCooldown / (equipment.yellow === 'regulator' ? 40 : 60)), 10);}
  if(underworldCompleted){ctx.fillStyle='#d6c7df';ctx.font='13px sans-serif';ctx.fillText((isPrisonArea()?'C 交接給':'C 切換為')+(isColleague()?'機器人':'女同事'),490,104);}
  if (inBossRoom() && bossActive && bossIntroTimer > 0 && !mapOpen && !journalOpen && !helpOpen && !equipmentOpen && !shopOpen && !travelOpen && !paused && !gameOver && !won) {
    ctx.fillStyle = 'rgba(29, 20, 18, .82)'; ctx.fillRect(290, 125, 380, 83);
    ctx.strokeStyle = '#bc8a5c'; ctx.lineWidth = 2; ctx.strokeRect(290, 125, 380, 83);
    ctx.textAlign = 'center'; ctx.fillStyle = '#f3d7a9'; ctx.font = 'bold 26px sans-serif'; ctx.fillText(room === 27 ? '果核機械王' : '蒸汽守衛', 480, 160);
    ctx.fillStyle = '#cfaa83'; ctx.font = '15px sans-serif'; ctx.fillText(room === 27 ? '水果森林深處的守護者' : '升降機井的看守者', 480, 187);
  }
  if (inBossRoom() && bossVictoryTimer > 0 && !mapOpen && !journalOpen && !helpOpen && !equipmentOpen && !shopOpen && !travelOpen && !paused && !gameOver && !won) {
    ctx.fillStyle = 'rgba(29, 20, 18, .85)'; ctx.fillRect(290, 125, 380, 83);
    ctx.strokeStyle = '#d0ac71'; ctx.lineWidth = 2; ctx.strokeRect(290, 125, 380, 83);
    ctx.textAlign = 'center'; ctx.fillStyle = '#f4dfb8'; ctx.font = 'bold 25px sans-serif'; ctx.fillText(room === 27 ? '果核機械王已擊敗' : '蒸汽守衛已擊敗', 480, 160);
    ctx.fillStyle = '#bfe7cf'; ctx.font = '15px sans-serif'; ctx.fillText(room === 27 ? '可從左側返回森林' : '右側升降機已解鎖', 480, 187);
  }
  if (inBossRoom() && bossActive && !gameOver && !won) {
    ctx.fillStyle = '#e8d2ad'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(room === 27 ? (boss.phase === 2 ? '果核機械王 · 核心加速' : '果核機械王') : (boss.phase === 2 ? '蒸汽守衛 · 核心過熱' : '蒸汽守衛'), 480, 438);
    ctx.fillStyle = '#3a3029'; ctx.fillRect(300, 445, 360, 14);
    ctx.fillStyle = '#c66c4b'; ctx.fillRect(303, 448, 354 * boss.health / boss.maxHealth, 8);
    ctx.textAlign = 'left';
  }
  if (logTimer > 0 && !gameOver && !won) {
    const text=String(logMessage||''),lines=[];let line='';for(const c of text){if(line.length>=43&&!/[。，、！？：；」』]/.test(c)){lines.push(line);line='';}line+=c;}if(line)lines.push(line);
    const visible=lines.slice(0,3),top=510-visible.length*23;ctx.fillStyle='rgba(20,25,23,.9)';ctx.fillRect(100,top-17,760,visible.length*23+8);ctx.fillStyle='#f0dfc1';ctx.font='16px sans-serif';ctx.textAlign='center';visible.forEach((t,i)=>ctx.fillText(t,480,top+i*23));
  }
  if (room === 11 && familyStage === 6) {
    ctx.fillStyle = 'rgba(16, 19, 18, .8)'; ctx.fillRect(190, 150, 580, 115);
    ctx.strokeStyle = '#b99b71'; ctx.lineWidth = 2; ctx.strokeRect(190, 150, 580, 115);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ead8b6'; ctx.font = '20px sans-serif';
    ctx.fillText('主角突然失去意識，倒了下去。', 480, 195);
    ctx.fillStyle = '#c1d4c4'; ctx.font = '16px sans-serif'; ctx.fillText('小孩：「爸爸、媽媽，快幫幫他！」', 480, 225);
    ctx.fillStyle = '#e2c79b'; ctx.fillText('按 E 繼續', 480, 250);
  }
  if (room === 11 && familyStage === 7) {
    ctx.fillStyle = 'rgba(16, 19, 18, .88)'; ctx.fillRect(140, 140, 680, 145);
    ctx.strokeStyle = '#b99b71'; ctx.lineWidth = 2; ctx.strokeRect(140, 140, 680, 145);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ead8b6'; ctx.font = '18px sans-serif';
    ctx.fillText('父母合力將昏迷的機器人安置到床上。', 480, 177);
    ctx.fillText('一夜過去，晨光照進了房間。', 480, 210);
    ctx.fillStyle = '#c1d4c4'; ctx.font = '16px sans-serif'; ctx.fillText('按 E 醒來', 480, 255);
  }
  if (farewellActive()) {
    ctx.fillStyle = 'rgba(15, 22, 19, .94)'; ctx.fillRect(105, 345, 750, 160);
    ctx.strokeStyle = '#b9a078'; ctx.lineWidth = 2; ctx.strokeRect(105, 345, 750, 160);
    ctx.fillStyle = '#e4d4b3'; ctx.textAlign = 'center'; ctx.font = 'bold 19px sans-serif';
    ctx.fillText('林緣的道別', 480, 382);
    ctx.fillStyle = '#eff0d7'; ctx.font = '18px sans-serif'; ctx.fillText(farewellLines[farewellStage - 1], 480, 428);
    ctx.fillStyle = '#b9cdb7'; ctx.font = '14px sans-serif'; ctx.fillText('按 E 繼續（' + farewellStage + ' / ' + farewellLines.length + '）', 480, 480);
  }
  if (reunionActive()) {
    ctx.fillStyle = 'rgba(15, 22, 19, .95)'; ctx.fillRect(105, 345, 750, 160);
    ctx.strokeStyle = '#d0ad78'; ctx.lineWidth = 2; ctx.strokeRect(105, 345, 750, 160);
    ctx.fillStyle = '#efce9c'; ctx.textAlign = 'center'; ctx.font = 'bold 19px sans-serif'; ctx.fillText('鐘樓鎮的重逢', 480, 382);
    ctx.fillStyle = '#eff0d7'; ctx.font = '18px sans-serif'; ctx.fillText(reunionLines[reunionStage - 1], 480, 428);
    ctx.fillStyle = '#b9cdb7'; ctx.font = '14px sans-serif'; ctx.fillText('按 E 繼續（' + reunionStage + ' / ' + reunionLines.length + '）', 480, 480);
  }
  if(dockArrivalActive())drawDockArrival();
  if(assistantIntroActive())drawAssistantIntro();
  if(assistantActive())drawAssistantHealth();
  if(assistantToolRepairTicks>0){const x=player.x+15,y=player.y-28;drawGear(x+12,y-12,14,ambientTime*.1);ctx.strokeStyle='#d5c4a0';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-14,y-24);ctx.lineTo(x+9,y-9);ctx.stroke();ctx.fillStyle='#364c58';ctx.fillRect(x-40,y,80,6);ctx.fillStyle='#e5c88b';ctx.fillRect(x-40,y,80*(1-assistantToolRepairTicks/120),6);ctx.textAlign='center';ctx.font='15px sans-serif';ctx.fillStyle='#ead8b6';ctx.fillText('助手正在修復攻擊工具……',480,220);}
  if(citadelArenaIntroActive())drawCitadelArenaIntro();
  if(citadelArenaActive())drawCitadelArenaHealth();
  if(aerialBossActive())drawAerialBossHealth();
  if(duelIntroActive()) {
    ctx.fillStyle='rgba(23,24,29,.95)';ctx.fillRect(95,345,770,165);ctx.strokeStyle='#c6a1a9';ctx.lineWidth=2;ctx.strokeRect(95,345,770,165);
    ctx.textAlign='center';ctx.fillStyle='#ead6c0';ctx.font='bold 20px sans-serif';ctx.fillText('故人相逢',480,382);
    ctx.fillStyle='#f0e5d2';ctx.font='18px sans-serif';ctx.fillText(duelistLines[duelIntroIndex],480,430);
    ctx.fillStyle='#c8bfa4';ctx.font='14px sans-serif';ctx.fillText('按 E 繼續',480,485);
  }
  if(duelistActive()) {
    ctx.textAlign='center';ctx.fillStyle='#e7d2cb';ctx.font='bold 15px sans-serif';ctx.fillText(duelist.phase===2?'昔日女同事 · 核心失控':'昔日女同事 · 染疫細劍使',480,115);
    ctx.fillStyle='#3e353c';ctx.fillRect(300,122,360,14);ctx.fillStyle='#b58c9b';ctx.fillRect(303,125,354*duelist.health/duelist.maxHealth,8);
  }
  if (mapOpen && !isForestRoom() && room !== 27 && !isWildRoom() && !isDockRoom() && !isCitadelArea() && !isAerialArea() && !isIceRoute() && !isMainCity() && !isUnderworld() && !isMechanicalArea() && !isResonanceArea() && !isDeepBossRoom() && !isPrisonArea() && !isFrontier() && !isBranchArea()) {
    ctx.fillStyle = 'rgba(15, 19, 19, .97)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#e8d5aa'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('機械城探索地圖', 480, 65);
    ctx.font = '14px sans-serif'; ctx.fillStyle = '#a8a997'; ctx.fillText('踏入新區域後，地圖會自動記錄路線', 480, 93);
    // Each shape represents an actual game room; the shaft is taller to echo its vertical route.
    const mapRooms = [
      {x: 55, y: 286, w: 125, h: 76, name: '鍋爐室'},
      {x: 220, y: 286, w: 130, h: 76, name: '機械控制室'},
      {x: 390, y: 207, w: 92, h: 155, name: '升降機井'},
      {x: 522, y: 165, w: 116, h: 76, name: '守衛房間'},
      {x: 678, y: 165, w: 120, h: 76, name: '廢棄溫室'},
      {x: 798, y: 286, w: 120, h: 76, name: '空中跑酷'},
      {x: 55, y: 155, w: 125, h: 76, name: '鏽蝕管道'},
      {x: 220, y: 155, w: 130, h: 76, name: '齒輪礦道'},
      {x: 390, y: 104, w: 120, h: 76, name: '失落工坊'},
      {x: 555, y: 345, w: 120, h: 65, name: '鐘樓鎮・墜落處'},
      {x: 720, y: 345, w: 120, h: 65, name: '鐘樓鎮'},
      {x: 845, y: 380, w: 85, h: 40, name: '小孩的家'}
    ];
    const links = [
      [[180,324],[220,324]], [[350,324],[390,324]],
      [[482,222],[522,222]], [[638,203],[678,203]],
      [[798,203],[858,203],[858,286]]
    ];
    ctx.lineWidth = 5; ctx.strokeStyle = '#a99672';
    links.forEach((points, i) => {
      if (!visitedRooms[i] || !visitedRooms[i + 1]) return;
      ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
      for (const point of points.slice(1)) ctx.lineTo(point[0], point[1]);
      ctx.stroke();
    });
    const branches = [
      [0, 6, [[118,286],[118,231]]],
      [6, 7, [[180,193],[220,193]]],
      [7, 8, [[350,193],[365,193],[365,142],[390,142]]]
    ];
    branches.forEach(([from, to, points]) => {
      if (!visitedRooms[from] || !visitedRooms[to]) return;
      ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]);
      for (const point of points.slice(1)) ctx.lineTo(point[0], point[1]);
      ctx.stroke();
    });
    if (visitedRooms[9] && visitedRooms[10]) { ctx.beginPath(); ctx.moveTo(675, 377); ctx.lineTo(720, 377); ctx.stroke(); }
    if (visitedRooms[10] && visitedRooms[11]) { ctx.beginPath(); ctx.moveTo(840, 395); ctx.lineTo(845, 395); ctx.stroke(); }
    mapRooms.forEach((box, i) => {
      if (!visitedRooms[i]) return;
      ctx.fillStyle = i === room ? '#554f3d' : '#303b38'; ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeStyle = i === room ? '#f0d095' : '#9b9d87'; ctx.lineWidth = i === room ? 3 : 2; ctx.strokeRect(box.x, box.y, box.w, box.h);
      // Small ledges give each room a hand-drawn floor-plan character.
      ctx.strokeStyle = '#63746a'; ctx.lineWidth = 1;
      roomPlatforms[i].slice(1).forEach(platform => {
        if (platform.hidden > 0) return;
        const px = box.x + 8 + platform.x / 960 * (box.w - 16);
        const py = box.y + 10 + platform.y / 540 * (box.h - 20);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.max(5, platform.w / 960 * (box.w - 16)), py); ctx.stroke();
      });
      ctx.fillStyle = '#e4d8bf'; ctx.font = '13px sans-serif'; ctx.fillText(box.name, box.x + box.w / 2, box.y - 10);
    });
    [{index: 0, station: checkpoint}, {index: 2, station: elevatorCheckpoint}, {index: 4, station: greenhouseCheckpoint}, {index: 10, station: townCheckpoint}].forEach(({index, station}) => {
      if (!visitedRooms[index] || !station.activated) return;
      const box = mapRooms[index], x = box.x + 8 + (station.x + station.w / 2) / 960 * (box.w - 16), y = box.y + box.h - 12;
      ctx.fillStyle = '#83d7c0'; ctx.fillRect(x - 4, y - 4, 8, 8);
    });
    if (visitedRooms[room]) {
      const box = mapRooms[room];
      const x = box.x + 8 + (player.x + player.w / 2) / canvas.width * (box.w - 16);
      const y = box.y + 8 + Math.max(0, Math.min(1, (player.y + player.h / 2) / canvas.height)) * (box.h - 16);
      ctx.fillStyle = '#ffe7a4'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#413225'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.fillStyle = '#ffe7a4'; ctx.beginPath(); ctx.arc(250, 445, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d7c8a9'; ctx.font = '15px sans-serif'; ctx.textAlign = 'left'; ctx.fillText('目前位置', 263, 450);
    ctx.fillStyle = '#83d7c0'; ctx.fillRect(385, 440, 9, 9); ctx.fillStyle = '#d7c8a9'; ctx.fillText('已啟動的休息站', 403, 450);
    ctx.textAlign = 'center'; ctx.fillStyle = '#a79d8a'; ctx.fillText('按 Tab 或 Esc 關閉地圖', 480, 500);
  }
  if (mapOpen && (isForestRoom() || room === 27)) {
    ctx.fillStyle = 'rgba(15, 19, 19, .97)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#e8d5aa'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('水果森林探索地圖', 480, 55);
    ctx.font = '14px sans-serif'; ctx.fillStyle = '#b8c8af'; ctx.fillText('由左至右探索，已走過的區域會顯示在地圖上', 480, 82);
    const forestMapPoint = i => ({x: 58 + (i < 5 ? i : 9 - i) * 180, y: 112 + Math.floor(i / 5) * 105});
    ctx.strokeStyle = '#8aa388'; ctx.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      if (!visitedRooms[12 + i] || !visitedRooms[13 + i]) continue;
      const from = forestMapPoint(i), to = forestMapPoint(i + 1);
      ctx.beginPath(); ctx.moveTo(from.x + 77, from.y + 33); ctx.lineTo(to.x + 77, to.y + 33); ctx.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const {x, y} = forestMapPoint(i);
      if (!visitedRooms[12 + i]) continue;
      ctx.fillStyle = room === 12 + i ? '#59694b' : '#303f36'; ctx.fillRect(x, y, 154, 66);
      ctx.strokeStyle = room === 12 + i ? '#eed393' : '#7c9676'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 154, 66);
      ctx.fillStyle = '#e6d9bd'; ctx.font = '14px sans-serif'; ctx.fillText((i + 1) + ' ' + forestNames[i], x + 77, y + 28);
      ctx.fillStyle = '#b9d6c0'; ctx.font = '12px sans-serif'; ctx.fillText(room === 12 + i ? '你在這裡' : (i === 7 && forestCheckpoint.activated ? '休息傳送站' : '已探索'), x + 77, y + 50);
    }
    ctx.fillStyle = '#b7c3aa'; ctx.font = '15px sans-serif'; ctx.fillText((room === 28 ? '目前：樹根之路' : room === 27 ? '目前：果核王房間' : forestSeedPlanted ? '林緣的樹門已開啟' : forestSeedOwned ? '帶種子回林緣' : forestBossKey ? '已取得果核王房卡' : '房卡藏在森林中') + ' · 按 Tab 或 Esc 關閉地圖', 480, 490);
  }
  if(mapOpen && isWildRoom()) drawWildMap();
  if(mapOpen && isDockRoom())drawDockMap();
  if(mapOpen&&isCitadelArea())drawCitadelMap();
  if(mapOpen&&isAerialRoom())drawAerialMap();
  if(mapOpen&&bossRush)drawBossRushBoard(true);
  if(mapOpen&&isIceRoute())drawIceTowerMap();
  if(mapOpen&&isMainCity())drawMainCityMap();
  if(mapOpen&&isUnderworld())drawUnderworldMap();
  if(mapOpen&&isMechanicalArea())drawMechanicalMap();
  if(mapOpen&&isDeepBossRoom())drawUnderworldMap();
  if(mapOpen&&isResonanceArea())drawResonanceMap();
  if(mapOpen&&isPrisonArea())drawPrisonMap();if(mapOpen&&isFrontier())drawFrontierMap();if(mapOpen&&isBranchArea())drawBranchMap();
  if (travelOpen) {
    ctx.fillStyle = 'rgba(15, 18, 17, .96)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#eed7aa'; ctx.font = 'bold 28px sans-serif'; ctx.fillText('休息站傳送', 480, 85);
    ctx.fillStyle = '#b8d8c6'; ctx.font = '16px sans-serif'; ctx.fillText('選擇已啟動的休息站 · G / Esc 關閉', 480, 115);
    travelDestinations.forEach((destination, i) => {
      if(Math.floor(i/6)!==travelPage)return;
      const y = 125 + (i%6) * 56, active = destination.station.activated;
      ctx.fillStyle = i===travelSelection?'#4d665f':'#303731'; ctx.fillRect(220, y, 520, 50);
      ctx.strokeStyle = active ? '#91c2a8' : '#615e52'; ctx.lineWidth = 1; ctx.strokeRect(220, y, 520, 50);
      ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = active ? '#e6dfbd' : '#817f74';
      ctx.fillText((i<10?String((i+1)%10):i===10?'-':i===11?'=':'·') + '　' + destination.name + '　' + (active ? (destination.room === room ? '目前位置' : '可傳送') : '尚未啟動'), 480, y + 33);
    });
    ctx.font = '15px sans-serif'; ctx.fillStyle = '#dfc797'; ctx.fillText(travelNotice || 'Tab 換頁（'+(travelPage+1)+'/'+Math.ceil(travelDestinations.length/6)+'）· ↑↓ 選擇 · Enter 傳送 · 可直接點選', 480, 532);

  }
  if (shopOpen) {
    ctx.fillStyle = 'rgba(15, 18, 17, .96)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#eed7aa'; ctx.font = 'bold 28px sans-serif'; ctx.fillText('機械補給商', 480, 85);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#e4bf72'; ctx.fillText('持有齒輪幣：' + money, 480, 120);
    shopItems.forEach((offer, index) => {
      const y = 150 + index * 75;
      const item = equipmentOptions[offer.slot].find(option => option.id === offer.id);
      const unlocked = item.unlocked();
      ctx.fillStyle = '#303731'; ctx.fillRect(220, y, 520, 65);
      ctx.strokeStyle = '#90744d'; ctx.lineWidth = 1; ctx.strokeRect(220, y, 520, 65);
      ctx.fillStyle = unlocked ? '#a8bb9f' : '#efdbb1'; ctx.font = 'bold 17px sans-serif';
      ctx.fillText((index + 1) + '　' + offer.name + '　' + (unlocked ? '已解鎖' : offer.price + ' 齒輪幣'), 480, y + 25);
      ctx.fillStyle = '#bcc8b9'; ctx.font = '13px sans-serif'; ctx.fillText(item.description, 480, y + 49);
    });
    ctx.fillStyle = '#dfc797'; ctx.font = '15px sans-serif'; ctx.fillText(shopNotice || '點選商品或按 1、2、3 購買；也可透過探索解鎖', 480, 412);
    ctx.fillStyle = '#aebbaa'; ctx.fillText('按 Esc 關閉；到休息站按 I 更換裝備', 480, 450);
  }
  if (townMenu && townMenu!=='clothes' && townMenu!=='antique' && townMenu!=='routeguide' && !isMainCity()) {
    const title = isMainCity()?cityRoomSpec().name:{general: '齒輪雜貨店', clothes: '縫時服飾店', claw: '星星抓娃娃屋',assistant:'助手補給店'}[townMenu];
    ctx.fillStyle = 'rgba(15, 18, 17, .97)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#eed7aa'; ctx.font = 'bold 26px sans-serif'; ctx.fillText(title, 480, 75);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#e4bf72'; ctx.fillText('齒輪幣：' + money, 480, 105);
    if (townMenu === 'claw') {
      ctx.fillStyle = '#43514b'; ctx.fillRect(280, 140, 400, 18);
      ctx.fillStyle = '#a9d4ae'; ctx.fillRect(430, 140, 100, 18);
      ctx.fillStyle = '#f7d69d'; ctx.fillRect(280 + (ambientTime % 120) / 120 * 400 - 3, 134, 6, 30);
      ctx.fillStyle = '#d9d9c5'; ctx.fillText('光標進入綠色區域時，選擇想抓的娃娃', 480, 190);
    } else {
      ctx.fillStyle = '#d9d9c5'; ctx.fillText(townMenu==='assistant'&&assistantShopPage==='repair'?(attackToolsRepaired?'工具可用 F 操作；休息站按 E 補滿彈藥。':'助手免費修復攻擊工具，約需 2 秒。'):townMenu==='assistant'&&assistantShopPage==='gear'?'裝備為永久解鎖，請到休息站按 I 更換。':townMenu === 'general'||townMenu==='assistant' ? '修理包與蒸汽罐會立即使用。' : '選擇披風後立刻換穿；保留斗笠和破損造型。', 480, 170);
    }
    const assistantGearPage=townMenu==='assistant'&&assistantShopPage==='gear',assistantRepairPage=townMenu==='assistant'&&assistantShopPage==='repair';
    if(townMenu==='assistant')for(let i=0;i<3;i++){const selected=assistantShopPage===['supplies','gear','repair'][i],x=220+i*520/3;ctx.fillStyle=selected?'#526453':'#303c35';ctx.fillRect(x,184,520/3,34);ctx.strokeStyle='#9dac80';ctx.strokeRect(x,184,520/3,34);ctx.fillStyle='#e1d7b3';ctx.font='15px sans-serif';ctx.fillText(['補給品','新裝備','工具修復'][i],x+260/3,207);}
    for (let i = 0; i < (assistantRepairPage?1:assistantGearPage?assistantGearOffers.length:townMenu==='assistant'?assistantGoods.length:5); i++) {
      const y = 235 + i * 45;
      ctx.fillStyle = '#34433b'; ctx.fillRect(220, y, 520, 40); ctx.strokeStyle = '#b79b6a'; ctx.strokeRect(220, y, 520, 40);
      ctx.fillStyle = '#f2deb7'; ctx.font = '16px sans-serif';
      let label;
      if(assistantRepairPage)label=attackToolsRepaired?'攻擊工具已修復':'免費修復攻擊工具 · 約 2 秒';
      else if(assistantGearPage){const offer=assistantGearOffers[i];label=offer.name+' · '+(purchases[offer.id]?'已擁有':offer.price+' 齒輪幣');}
      else if (townMenu === 'general'||townMenu==='assistant') {const item=(townMenu==='assistant'?assistantGoods:townGoods)[i];label=item.name+' · '+item.price+' 齒輪幣';}
      else if (townMenu === 'clothes') {
        label = townClothes[i].name + ' · ' + (townCloakStyle === i + 1 ? '穿著中' : townCloakOwned[i] ? '免費換穿' : townClothes[i].price + ' 齒輪幣');
        ctx.fillStyle = townClothes[i].color; ctx.fillRect(235, y + 7, 26, 26); ctx.fillStyle = '#f2deb7';
      } else label = townDolls[i] + ' · 5 齒輪幣 · 收藏 ' + townPrizes[i] + ' 隻';
      ctx.fillText((i + 1) + '　' + label, 490, y + (assistantGearPage?18:26));
      if(assistantRepairPage)label=attackToolsRepaired?'攻擊工具已修復':'免費修復攻擊工具 · 約 2 秒';
      else if(assistantGearPage){const offer=assistantGearOffers[i];ctx.font='12px sans-serif';ctx.fillStyle='#c6d3b9';ctx.fillText(equipmentOptions[offer.slot].find(item=>item.id===offer.id).description,490,y+34);}
    }
    if (townMenu === 'clothes') { ctx.fillStyle = '#b9d8c3'; ctx.fillText('6　換回原本的破披風（免費）', 480, 479); }
    ctx.fillStyle = '#e1c9a0'; ctx.font = '14px sans-serif'; ctx.fillText(townNotice || (townMenu==='assistant'?'Tab 切換補給／裝備／工具修復 · 點選或按數字鍵':'點選選項或按數字鍵'), 480, 505);
    ctx.fillStyle = '#aebbaa'; ctx.fillText('按 Esc 關閉', 480, 528);
  }
  if(townMenu==='clothes')drawWardrobeShop();if(townMenu==='antique')drawAntiqueShop();if(townMenu==='routeguide')drawRouteGuide();
  if(townMenu&&townMenu!=='clothes'&&isMainCity()){if(['records','travel'].includes(townMenu))drawCityServiceShop();else drawCityStockShop();}
  if (equipmentOpen) {
    ctx.fillStyle = 'rgba(15, 18, 17, .96)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#eed7aa'; ctx.font = 'bold 28px sans-serif'; ctx.fillText('機械工具裝備', 480, 85);
    const slots = [['red', '1 攻擊工具', '#dc906f'], ['blue', '2 防護工具', '#91bdda'], ['yellow', '3 探索工具', '#dbbf79']];
    slots.forEach(([slot, title, color], i) => {
      const x = 35 + i * 305; const items = equipmentOptions[slot];
      ctx.fillStyle = '#292e2b'; ctx.fillRect(x, 115, 280, 295); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(x, 115, 280, 295);
      ctx.fillStyle = color; ctx.font = 'bold 19px sans-serif'; ctx.fillText(title, x + 140, 148);
      items.forEach((item, j) => {
        const y = 180 + j * 65; const selected = equipment[slot] === item.id; const available = item.unlocked();
        ctx.fillStyle = selected ? '#f1dbad' : available ? '#c2c8b8' : '#817f74'; ctx.font = 'bold 16px sans-serif';
        ctx.fillText((selected ? '● ' : '○ ') + item.name, x + 140, y);
        ctx.font = '13px sans-serif'; ctx.fillText(available ? item.description : item.hint, x + 140, y + 24);
      });
    });
    ctx.fillStyle = '#ddc9a6'; ctx.font = '15px sans-serif'; ctx.fillText(!toolsUsable()?'點選裝備或按 1、2、3 切換；V 鐵之矛消耗蒸汽':'點選工具或按 1、2、3 切換；F 使用攻擊工具（剩餘 ' + toolAmmo + '/4）', 480, 435);
    ctx.fillStyle = '#aebbaa'; ctx.fillText(equipmentNotice || (postFall?'裝備與購買紀錄會保存；按 I 或 Esc 關閉':'在休息站休息可補滿工具次數；按 I 或 Esc 關閉'), 480, 456);
  }
  if (journalOpen) {
    ctx.fillStyle = 'rgba(15, 18, 17, .94)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#eed7aa'; ctx.font = 'bold 28px sans-serif'; ctx.fillText('機械城紀錄冊', 480, 80);
    ctx.font = '15px sans-serif'; ctx.fillStyle = '#bcd4c4';
    ctx.fillText('十年前，大樓倒塌；我幸運生還，離開了這裡。', 480, 111);
    ctx.fillText('十年後，我再次回到這片廢墟。', 480, 135);
    ctx.font = '16px sans-serif';
    allLogs.slice(0,7).forEach((log, i) => {
      ctx.fillStyle = log.read ? '#e4d8bc' : '#857e70';
      ctx.fillText(log.read ? log.text : '尚未發現的紀錄', 480, 170 + i * 42);
    });
    if (importantGear1) { ctx.fillStyle = '#e6c680'; ctx.fillText('重要齒輪 1：已修復蒸汽衝刺', 480, 450); }
    if(altar1Claimed){ctx.fillStyle='#c4e4ae';ctx.fillText('祭壇 1：生命上限 +1 · V 鐵之矛',480,475);}
    ctx.fillStyle = '#a79d8a'; ctx.fillText('按 J 或 Esc 關閉紀錄冊', 480, 515);
  }
  if(journalOpen&&isDockRoom())drawSmithJournal();
  if(journalOpen&&isCitadelArea())drawCitadelJournal();
  if(journalOpen&&isAerialArea())drawAerialJournal();
  if(journalOpen&&isIceRoute())drawIceTowerJournal();
  if(journalOpen&&isMainCity())drawMainCityJournal();
  if(journalOpen&&isUnderworld())drawUnderworldJournal();
  if(journalOpen&&isMechanicalArea())drawMechanicalJournal();
  if(journalOpen&&isResonanceArea())drawResonanceJournal();
  if(journalOpen&&isDeepBossRoom())drawUnderworldJournal();
  if(journalOpen&&isPrisonArea())drawPrisonJournal();if(journalOpen&&isBranchArea())drawBranchJournal();
  if(journalOpen){if(collectionJournal)drawCollectionJournal();else{ctx.fillStyle='#152027';ctx.fillRect(240,521,480,19);ctx.fillStyle='#c9d5be';ctx.textAlign='center';ctx.font='12px sans-serif';ctx.fillText('1 區域筆記　2 旅途收藏冊',480,535);}}
  if(cityRhythmTicks>=0)drawCityRhythm();
  if(bridgeFallTicks>=0)drawCityBridgeFall();
  if(resonancePanelOpen)drawResonancePanel();
  if(prisonIntroActive())drawPrisonIntro();
  if(taskOpen)drawTaskMenu();
  if(upgradeOpen)drawWeaponUpgrade();
  if (paused && !gameOver && !won && !helpOpen && !equipmentOpen && !shopOpen && !travelOpen) {
    ctx.fillStyle = 'rgba(15, 18, 17, .86)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#f0d5a2'; ctx.font = 'bold 32px sans-serif'; ctx.fillText('遊戲暫停', 480, 250);
    ctx.font = '18px sans-serif'; ctx.fillText('按 Esc 繼續', 480, 290);
  }
  if (won) {
    ctx.fillStyle = '#111917'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    if (endingTime < 330) {
      // The old lift rises, the cable breaks, then the cabin drops out of view.
      ctx.strokeStyle = '#61746b'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(380, 0); ctx.lineTo(380, 540); ctx.moveTo(580, 0); ctx.lineTo(580, 540); ctx.stroke();
      const cabinY = endingTime < 120 ? 250 - endingTime * .6 : endingTime < 200 ? 178 : 178 + Math.pow((endingTime - 200) / 7, 2);
      ctx.strokeStyle = endingTime < 160 ? '#a79271' : '#a96f4d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(480, 0); ctx.lineTo(480, endingTime < 160 ? cabinY : 70); ctx.stroke();
      ctx.fillStyle = '#735e45'; ctx.fillRect(422, cabinY, 116, 75);
      ctx.fillStyle = '#9ccdb5'; ctx.fillRect(435, cabinY + 10, 90, 40);
      ctx.fillStyle = '#39433c'; ctx.fillRect(472, cabinY + 24, 16, 26);
      ctx.fillStyle = '#e5d0a4'; ctx.fillRect(474, cabinY + 20, 12, 11);
      if (endingTime >= 120 && endingTime < 200) {
        ctx.fillStyle = '#ffc078'; ctx.font = 'bold 27px sans-serif'; ctx.fillText('喀——！', 480, 120);
        ctx.fillStyle = '#e5c9a4'; ctx.font = '17px sans-serif'; ctx.fillText('電梯的鋼纜斷裂了……', 480, 430);
      } else if (endingTime >= 200) {
        ctx.fillStyle = '#e5c9a4'; ctx.font = '18px sans-serif'; ctx.fillText('電梯墜向黑暗。', 480, 430);
      } else {
        ctx.fillStyle = '#e5c9a4'; ctx.font = '18px sans-serif'; ctx.fillText('電梯緩緩啟動。', 480, 430);
      }
    } else if (endingTime < 410) {
      ctx.fillStyle = '#e0d8bf'; ctx.font = '18px sans-serif'; ctx.fillText('……', 480, 270);
    } else {
      // A child finds the unconscious robot among the fallen lift's debris.
      ctx.fillStyle = '#29302c'; ctx.fillRect(0, 385, 960, 155);
      ctx.fillStyle = '#635746'; ctx.fillRect(245, 370, 135, 24); ctx.fillRect(630, 370, 130, 22);
      ctx.strokeStyle = '#8d7b5f'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(240, 340); ctx.lineTo(325, 386); ctx.moveTo(735, 330); ctx.lineTo(660, 386); ctx.stroke();
      ctx.save(); ctx.translate(425, 389); ctx.rotate(-Math.PI / 2); drawRobotFragments(0); ctx.restore();
      // The child approaches and calls out; the robot's eye lights when it wakes.
      const childX = 600 - Math.min(90, (endingTime - 410) * 1.2);
      drawDistinctNpc('child',childX,391,1.4);
      if (endingTime >= 555) { ctx.fillStyle = '#b4f2de'; ctx.fillRect(424, 374, 6, 4); }
      ctx.fillStyle = 'rgba(20, 25, 23, .92)'; ctx.fillRect(150, 410, 660, 100);
      ctx.strokeStyle = '#a78d69'; ctx.lineWidth = 2; ctx.strokeRect(150, 410, 660, 100);
      ctx.fillStyle = '#f2d5aa'; ctx.font = 'bold 19px sans-serif';
      if (endingTime < 470) ctx.fillText('小孩', 480, 440);
      else if (endingTime < 555) ctx.fillText('小孩：「喂！你聽得見嗎？快醒醒！」', 480, 440);
      else ctx.fillText('小孩：「太好了……你終於醒了。」', 480, 440);
      ctx.fillStyle = '#bcd6c4'; ctx.font = '16px sans-serif';
      if (endingTime < 470) ctx.fillText('腳步聲由遠而近。', 480, 476);
      else if (endingTime < 555) ctx.fillText('機器人仍然一動也不動。', 480, 476);
      else ctx.fillText('機器人的眼睛微微亮起。', 480, 476);
      if (endingTime >= 660) {
        ctx.fillStyle = '#e8d4aa'; ctx.font = 'bold 26px sans-serif'; ctx.fillText('新手教學完成', 480, 92);
        ctx.font = '15px sans-serif'; ctx.fillStyle = '#c8d4bc'; ctx.fillText('按 E 醒來 · 按 R 重新開始教學（會清除進度）', 480, 125);
      }
    }
  } else if (gameOver) {
    ctx.fillStyle = 'rgba(15, 15, 14, .78)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center'; ctx.fillStyle = '#f0d5a2'; ctx.font = 'bold 32px sans-serif'; ctx.fillText('機械修復者倒下了', 480, 250);
    ctx.font = '18px sans-serif'; ctx.fillText(checkpoint.activated || elevatorCheckpoint.activated || greenhouseCheckpoint.activated || townCheckpoint.activated ? '按 R 從休息站重新出發' : '按 R 重新開始', 480, 290);
  }
  if(dockFallTick>=0)drawDockFall();
  if(citadelLiftTarget!==null)drawCitadelLift();
  syncTouchOperations();if(helpOpen)drawOperationMenu();
}
let last = 0, accumulator = 0;
function frame(time){ if (!last) last=time; accumulator += Math.min(time-last,100); last=time; while(accumulator >= 1000/60){update();ambientTime++;if(won) endingTime++;accumulator-=1000/60} draw();requestAnimationFrame(frame); }
loadProgress();
requestAnimationFrame(frame);
