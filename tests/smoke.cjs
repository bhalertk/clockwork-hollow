const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '..', 'music.js'), 'utf8')+'\n'+fs.readFileSync(path.join(__dirname, '..', 'npc.js'), 'utf8')+'\n'+fs.readFileSync(path.join(__dirname, '..', 'prison.js'), 'utf8')+'\n'+fs.readFileSync(path.join(__dirname, '..', 'branches.js'), 'utf8')+'\n'+fs.readFileSync(path.join(__dirname, '..', 'game.js'), 'utf8');

function createGame(storageData = {}) {
  const handlers = {};
  const labels = [];
  const gradient = {addColorStop() {}};
  const ctx = new Proxy({createLinearGradient: () => gradient, fillText: text => labels.push(text)}, {
    get: (target, key) => key in target ? target[key] : () => {},
    set: (target, key, value) => { target[key] = value; return true; }
  });
  const canvas = {width: 960, height: 540, getContext: () => ctx, getBoundingClientRect: () => ({left: 10, top: 20, width: 480, height: 270}), addEventListener: (name, fn) => { handlers['canvas:' + name] = fn; }};
  const buttons = {};
  function button(selector) {
    if (!buttons[selector]) buttons[selector] = {
      addEventListener(name, fn) { this[name] = fn; },
      setAttribute(name, value) { this[name] = value; },
      click() { if (this.clickHandler) this.clickHandler(); else if (this._click) this._click(); }
    };
    return buttons[selector];
  }
  // Keep click() as a method while retaining the registered event callback.
  const makeButton = selector => {
    const result = button(selector);
    result.addEventListener = function(name, fn) { this['_' + name] = fn; };
    return result;
  };
  const context = {
    document: {querySelector: selector => selector === '#game' ? canvas : makeButton(selector), querySelectorAll: () => []},
    window: {addEventListener: (name, fn) => { handlers[name] = fn; }, dispatchEvent: event => handlers[event.type](event), confirm: () => true},
    KeyboardEvent: class { constructor(type, fields) { this.type = type; Object.assign(this, fields); this.repeat = false; } preventDefault() {} },
    localStorage: {getItem: key => storageData[key] ?? null, setItem: (key, value) => { storageData[key] = value; }},
    requestAnimationFrame() {}
  };
  vm.createContext(context);
  vm.runInContext(source, context);
  const run = code => vm.runInContext(code, context);
  const key = code => handlers.keydown({code, repeat: false, preventDefault() {}});
  const keyup = code => handlers.keyup({code});
  const attack = () => handlers['canvas:mousedown']({button: 0});
  const clickCanvas = (x, y) => handlers['canvas:mousedown']({button: 0, clientX: 10 + x / 2, clientY: 20 + y / 2});
  return {run, key, keyup, attack, clickCanvas, labels, buttons, storageData, ctx};
}

// Exercise the full critical route, including its locked gates and Boss.
const game = createGame();
const {run, key, attack} = game;
run('player.x=door.x;player.y=443'); key('KeyE'); run('update()');
assert.equal(run('room'), 0, 'door must stay locked without the core');
run('player.x=core.x;player.y=core.y;update();player.x=door.x;player.y=443'); key('KeyE'); run('update()');
assert.equal(run('room'), 1, 'core opens the control room');
run('enemy.health=0;player.x=controlSwitch.x;player.y=controlSwitch.y'); key('KeyE'); run('update()');
assert.equal(run('controlSwitch.active'), true);
run('player.x=goal.x;player.y=goal.y'); key('KeyE'); run('update()');
assert.equal(run('room'), 2, 'control room leads to the shaft');
run('drone.health=0;player.x=elevatorCheckpoint.x;player.y=elevatorCheckpoint.y;update()');
assert.equal(run('activeCheckpoint'), 'elevator');
run('player.x=elevatorGoal.x;player.y=elevatorGoal.y'); key('KeyE'); run('update()');
assert.equal(run('room'), 3, 'shaft leads to the dedicated Boss room');
run('player.x=arenaExit.x;player.y=443'); key('KeyE'); run('update()');
assert.equal(run('room'), 3, 'Boss room exit stays locked during the fight');
run('boss.health=1;boss.x=650;boss.state="recover";boss.timer=80;player.x=600;player.y=443;player.facing=1;attackCooldown=0;invulnerability=75'); attack(); run('update()');
assert.equal(run('bossDefeated && !bossActive && bossLog.read'), true, 'victory unlocks the route and story');
run('player.x=arenaExit.x;player.y=443'); key('KeyE'); run('update()');
assert.equal(run('room'), 4, 'defeating the Boss opens the greenhouse');
run('enemy.health=0;player.x=greenhouseCheckpoint.x;player.y=greenhouseCheckpoint.y;update()');
assert.equal(run('activeCheckpoint'), 'greenhouse');
run('player.x=logs[4].x;player.y=logs[4].y'); key('KeyE'); run('update()');
assert.equal(run('logs[4].read'), true);
run('player.x=memoryGears[7].x;player.y=memoryGears[7].y;update()');
assert.equal(run('memoryGears[7].collected'), true);
run('player.x=greenhouseGoal.x;player.y=greenhouseGoal.y'); key('KeyE'); run('update()');
assert.equal(run('won'), true, 'greenhouse goal completes the demo');

// Reload keeps exploration and the currently selected checkpoint.
const loaded = createGame(game.storageData);
assert.equal(loaded.run('room'), 4);
assert.equal(loaded.run('bossDefeated && logs[4].read && memoryGears[7].collected'), true);
loaded.run('changeRoom(0);player.x=checkpoint.x;player.y=checkpoint.y;update()');
assert.equal(loaded.run('activeCheckpoint'), 'boiler');
loaded.run('changeRoom(4);player.x=greenhouseCheckpoint.x;player.y=greenhouseCheckpoint.y'); loaded.key('KeyE'); loaded.run('update()');
assert.equal(loaded.run('activeCheckpoint'), 'greenhouse', 'resting selects a previously activated checkpoint');
loaded.run('changeRoom(0);player.x=checkpoint.x;player.y=checkpoint.y'); loaded.key('KeyE'); loaded.run('update();gameOver=true;resetGame()');
assert.equal(loaded.run('room'), 0, 'respawn uses the most recently selected checkpoint');
assert.equal(createGame(game.storageData).run('room'), 0, 'selected checkpoint persists after reload');

// Existing saves without a selected checkpoint use the previous fallback order.
const old = createGame({'steam-city-progress-v1': JSON.stringify({checkpoint:true, elevatorCheckpoint:true, greenhouseCheckpoint:true})});
assert.equal(old.run('room'), 4, 'older saves keep their previous spawn');

// A defeated Boss stays cleared until the player explicitly starts a rematch.
const replay = createGame(game.storageData);
replay.run('changeRoom(3)');
assert.equal(replay.run('bossDefeated && !bossActive'), true);
replay.key('KeyT');
assert.equal(replay.run('bossRematchRoom===3 && bossActive && boss.health===boss.maxHealth'), true);
replay.run('mapOpen=true;draw()');
assert.ok(replay.labels.includes('守衛房間'), 'map includes the current room');

// Audio and screen-shake preferences persist independently of game progress.
const prefs = createGame();
prefs.buttons['#sound-toggle']._click();
prefs.buttons['#shake-toggle']._click();
const prefsReloaded = createGame(prefs.storageData);
assert.equal(prefsReloaded.run('muted && !shakeEnabled'), true);
// A lethal hazard must not also allow the ending interaction in the same update.
const lethal = createGame();
lethal.run('changeRoom(4);enemy.health=0;health=1;player.x=greenhouseGoal.x;player.y=greenhouseGoal.y;thorns.x=greenhouseGoal.x;thorns.y=greenhouseGoal.y;thorns.cycle=139');
lethal.key('KeyE'); lethal.run('update()');
assert.equal(lethal.run('deathTimer>0 && !won'), true, 'a lethal hit starts the death animation instead of completing the game');
lethal.run('for(let i=0;i<DEATH_DURATION;i++)update()');
assert.equal(lethal.run('gameOver && !won'), true, 'the game-over screen appears after the death animation');
// Equipment unlocks, loadouts, resource use and persistence.
const equipmentGame = createGame();
equipmentGame.run('checkpoint.activated=true;player.x=checkpoint.x;player.y=checkpoint.y');
equipmentGame.key('KeyI');
assert.equal(equipmentGame.run('equipmentOpen'), true, 'equipment menu opens');
equipmentGame.key('Digit1');
assert.equal(equipmentGame.run('equipment.red'), 'pulse', 'starter tools can be switched immediately');
equipmentGame.key('Digit1');
assert.equal(equipmentGame.run('equipment.red'), 'needle', 'keyboard cycles through unlocked tools');
equipmentGame.run('coreCollected=true;memoryGears[0].collected=true;memoryGears[1].collected=true;bossDefeated=true');
equipmentGame.key('Digit1'); equipmentGame.key('Digit2'); equipmentGame.key('Digit3'); equipmentGame.key('Digit3');
assert.equal(equipmentGame.run("equipment.red==='pulse' && equipment.blue==='rotor' && equipment.yellow==='magnet'"), true, 'unlocked options can be equipped');
const restoredEquipment = createGame(equipmentGame.storageData);
assert.equal(restoredEquipment.run("equipment.red==='pulse' && equipment.blue==='rotor' && equipment.yellow==='magnet'"), true, 'equipped tools survive reload');
equipmentGame.key('KeyI');
equipmentGame.run('room=0;player.x=450;player.y=443;player.facing=1;enemy.x=500;enemy.health=3;invulnerability=75');
equipmentGame.key('KeyF'); equipmentGame.run('update()');
assert.equal(equipmentGame.run('toolAmmo===3 && enemy.health===2 && steam===0'), true, 'active tool damages enemies without granting sword steam');
assert.equal(createGame(equipmentGame.storageData).run('toolAmmo'), 3, 'tool uses persist after reload');
equipmentGame.run('checkpoint.activated=true;player.x=checkpoint.x;player.y=checkpoint.y');
equipmentGame.key('KeyE'); equipmentGame.run('update()');
assert.equal(equipmentGame.run('toolAmmo'), 4, 'rest replenishes active tools');
equipmentGame.run('changeRoom(3);boss.x=650;boss.health=1;boss.state="recover";boss.timer=80;player.x=600;player.y=443;player.facing=1;invulnerability=75');
equipmentGame.key('KeyF'); equipmentGame.run('update()');
assert.equal(equipmentGame.run('bossDefeated && !bossActive'), true, 'active tools use the normal Boss victory flow');
const piercingGame = createGame({'steam-city-progress-v1': JSON.stringify({core:true, loadout:{red:'piercer', blue:'guard', yellow:'regulator'}})});
piercingGame.run('player.x=450;player.y=443;player.facing=1;enemy.x=500;enemy.health=3;invulnerability=75');
piercingGame.key('KeyF'); piercingGame.run('update()');
assert.equal(piercingGame.run('enemy.health'), 1, 'unlocked piercing tool deals two damage');
assert.equal(piercingGame.run('toolAmmo'), 2, 'piercing tool costs two uses');
piercingGame.run('toolAmmo=1;toolProjectile.active=false'); piercingGame.key('KeyF'); piercingGame.run('update()');
assert.equal(piercingGame.run('toolAmmo===1 && !toolProjectile.active && logMessage.includes("不足")'), true, 'piercing tool cannot fire with insufficient uses');
piercingGame.run('changeRoom(3);toolAmmo=2;boss.x=650;boss.health=6;boss.state="recover";boss.timer=80;player.x=600;player.y=443;player.facing=1;invulnerability=75');
piercingGame.key('KeyF'); piercingGame.run('update()');
assert.equal(piercingGame.run('boss.health===4 && boss.phase===2 && toolAmmo===0'), true, 'piercing tool damages the Boss and preserves phase transitions');
const pulseDefense = createGame();
pulseDefense.run('changeRoom(4);enemy.health=0;equipment.red="pulse";player.x=300;player.y=443;player.facing=1;flowerShot.active=true;flowerShot.x=350;flowerShot.y=455;flowerShot.direction=-1');
pulseDefense.key('KeyF'); pulseDefense.run('update()');
assert.equal(pulseDefense.run('!flowerShot.active && toolAmmo===3 && health===3'), true, 'pulse blocks enemy projectiles');
const pulseArea = createGame();
pulseArea.run('changeRoom(1);equipment.red="pulse";player.x=450;player.y=260;player.facing=1;enemy.x=500;enemy.y=270;drone.x=500;drone.phase=0;invulnerability=75');
pulseArea.key('KeyF'); pulseArea.run('update()');
assert.equal(pulseArea.run('enemy.health===2 && drone.health===1'), true, 'pulse can hit overlapping enemies');
const oldEquipmentSave = createGame({'steam-city-progress-v1': JSON.stringify({core:true})});
assert.equal(oldEquipmentSave.run("equipment.red==='needle' && equipment.blue==='guard' && equipment.yellow==='regulator' && toolAmmo===4"), true, 'older saves receive valid starter equipment');
// The menu pauses gameplay and shows all three slots and locked requirements.
const equipmentUi = createGame();
equipmentUi.run('checkpoint.activated=true;player.x=checkpoint.x;player.y=checkpoint.y');
equipmentUi.buttons['#equipment-button']._click();
assert.equal(equipmentUi.run('equipmentOpen'), true, 'equipment button opens the screen');
const enemyPosition = equipmentUi.run('enemy.x');
equipmentUi.run('update();draw()');
assert.equal(equipmentUi.run('enemy.x'), enemyPosition, 'equipment menu pauses the game');
for (const label of ['1 攻擊工具', '2 防護工具', '3 探索工具', '取得動力核心或向商人購買']) {
  assert.ok(equipmentUi.labels.includes(label), 'equipment screen displays ' + label);
}
equipmentUi.clickCanvas(175, 245);
assert.equal(equipmentUi.run("equipment.red==='pulse'"), true, 'mouse selects a tool on a scaled canvas');
equipmentUi.clickCanvas(480, 245);
assert.equal(equipmentUi.run("equipment.blue==='rotor'"), true, 'mouse selects a defense tool');
equipmentUi.clickCanvas(785, 245);
assert.equal(equipmentUi.run("equipment.yellow==='springboots'"), true, 'mouse selects an exploration tool');
equipmentUi.clickCanvas(175, 310);
assert.equal(equipmentUi.run("equipment.red==='pulse' && equipmentNotice.includes('取得動力核心')"), true, 'locked tools show their unlock requirement');
equipmentUi.key('Escape');
assert.equal(equipmentUi.run('equipmentOpen'), false, 'Escape closes the equipment screen');
equipmentUi.run('toolAmmo=0;player.x=100;player.y=443');
equipmentUi.key('KeyF'); equipmentUi.run('update()');
assert.equal(equipmentUi.run('toolAmmo===0 && !toolProjectile.active'), true, 'empty tools do not fire');
equipmentUi.run('equipment.blue="rotor";attackCooldown=0;player.x=100;player.y=443');
equipmentUi.attack(); equipmentUi.run('update()');
assert.equal(equipmentUi.run('attackCooldown'), 17, 'rotor shortens the sword cooldown');
equipmentUi.run('equipment.blue="fortress";invulnerability=0;hurtPlayer(200)');
assert.equal(equipmentUi.run('invulnerability'), 125, 'fortress adds stronger protection');
equipmentUi.run('equipment.yellow="regulator";player.x=100;player.y=443;player.vx=0;player.grounded=true;keys.clear();keys.add("KeyD");update()');
assert.ok(Math.abs(equipmentUi.run('player.vx') - 3.5 * .9 * .25) < .0001, 'fortress reduces walking speed by 10 percent');
equipmentUi.run('keys.clear()');
equipmentUi.run('equipment.blue="guard";invulnerability=0;hurtPlayer(200)');
assert.equal(equipmentUi.run('invulnerability'), 95, 'guard extends damage protection');
equipmentUi.run('equipment.yellow="regulator";dashCooldown=0;dashTimer=0;invulnerability=75');
equipmentUi.key('ShiftLeft'); equipmentUi.run('update()');
assert.equal(equipmentUi.run('dashCooldown'), 40, 'regulator shortens dash recharge');
equipmentUi.run('equipment.yellow="magnet";room=0;memoryGears[0].collected=false;player.x=memoryGears[0].x-45;player.y=memoryGears[0].y;player.vx=0;update()');
assert.equal(equipmentUi.run('memoryGears[0].collected'), true, 'magnet extends gear pickup range');
// Steam repair is a timed channel and never spends steam when interrupted.
const healing = createGame();
healing.run('player.x=100;player.y=443;player.grounded=true;player.vx=0;enemy.health=0;health=2;steam=3');
healing.key('KeyQ'); healing.run('update()');
assert.equal(healing.run('healTimer>0 && health===2 && steam===3'), true, 'healing starts without consuming steam');
const repairRotations = [];
healing.ctx.rotate = angle => repairRotations.push(angle);
healing.run('draw()');
const firstRepairFrame = [...repairRotations];
repairRotations.length = 0;
healing.run('healTimer=55;draw();healTimer=74');
assert.notDeepEqual(repairRotations, firstRepairFrame, 'repair motion changes during the healing channel');
healing.run('paused=true;update();paused=false');
assert.equal(healing.run('healTimer'), 74, 'pausing freezes healing progress');
healing.run('for(let i=0;i<73;i++) update()');
assert.equal(healing.run('health===2 && steam===3 && healTimer===1'), true, 'healing does not finish early');
healing.run('update()');
assert.equal(healing.run('health===3 && steam===0 && healGlowTimer>0'), true, 'completed healing consumes steam and plays its effect');
healing.run('health=2;steam=3;player.x=100;player.y=443;player.grounded=true;player.vx=0;keys.clear()');
healing.key('KeyQ'); healing.run('update()'); healing.key('KeyD'); healing.run('update()');
assert.equal(healing.run('healTimer===0 && steam===3 && health===2'), true, 'moving cancels healing without spending steam');
healing.run('keys.clear();player.x=100;player.y=443;player.grounded=true;player.vx=0;invulnerability=0');
healing.key('KeyQ'); healing.run('update();hurtPlayer(200)');
assert.equal(healing.run('healTimer===0 && steam===3 && health===1'), true, 'damage interrupts healing without spending steam');
healing.run('player.y=300;player.grounded=false;invulnerability=0;keys.clear()');
healing.key('KeyQ'); healing.run('update()');
assert.equal(healing.run('healTimer'), 0, 'healing cannot start in the air');
healing.run('player.x=100;player.y=443;player.grounded=true;player.vx=0;health=2;steam=3;keys.clear()');
healing.key('KeyQ'); healing.run('update();health=3;for(let i=0;i<HEAL_DURATION;i++)update()');
assert.equal(healing.run('health===3 && steam===3 && healTimer===0'), true, 'other healing cannot cause over-healing or spend steam');
// Death and respawn animate without allowing combat or unsafe movement.
const animation = createGame();
animation.run('checkpoint.activated=true;activeCheckpoint="boiler";health=1;invulnerability=0;hurtPlayer(200)');
assert.equal(animation.run('deathTimer===DEATH_DURATION && !gameOver'), true, 'lethal damage starts the death animation');
const pieceTranslations = [];
animation.ctx.translate = (x, y) => pieceTranslations.push([x, y]);
animation.run('draw()');
const assembledDeathFrame = JSON.stringify(pieceTranslations);
pieceTranslations.length = 0;
animation.run('deathTimer=27;draw();deathTimer=DEATH_DURATION');
assert.notEqual(JSON.stringify(pieceTranslations), assembledDeathFrame, 'robot parts scatter as death progresses');
animation.run('paused=true;update();paused=false');
assert.equal(animation.run('deathTimer'), 54, 'pausing freezes the death animation');
animation.run('for(let i=0;i<DEATH_DURATION;i++)update()');
assert.equal(animation.run('gameOver'), true, 'death animation ends at the game-over screen');
pieceTranslations.length = 0;
animation.run('draw()');
const fallenParts = JSON.stringify(pieceTranslations.slice(-7));
animation.key('KeyR');
assert.equal(animation.run('respawnTimer===RESPAWN_DURATION && health===3 && player.x===checkpoint.x'), true, 'respawn starts at the selected checkpoint');
pieceTranslations.length = 0;
animation.run('draw()');
const scatteredRespawnFrame = JSON.stringify(pieceTranslations);
assert.equal(JSON.stringify(pieceTranslations.slice(-7)), fallenParts, 'respawn begins with the same scattered parts visible at game over');
pieceTranslations.length = 0;
animation.run('respawnTimer=24;draw();respawnTimer=RESPAWN_DURATION');
assert.notEqual(JSON.stringify(pieceTranslations), scatteredRespawnFrame, 'robot parts move together during respawn');
const spawnX = animation.run('player.x');
animation.key('KeyD'); animation.attack(); animation.run('update()');
assert.equal(animation.run('player.x'), spawnX, 'movement is blocked during the respawn animation');
assert.equal(animation.run('attackTimer'), 0, 'attacks are blocked during respawn');
animation.run('for(let i=0;i<RESPAWN_DURATION;i++)update()');
assert.equal(animation.run('respawnTimer===0 && invulnerability>0'), true, 'respawn ends with temporary protection');
// Currency drops are collected explicitly and survive reload and death.
const economy = createGame();
economy.run('player.x=450;player.y=443;player.facing=1;enemy.x=500;enemy.health=1;invulnerability=75');
economy.attack(); economy.run('update()');
assert.equal(economy.run('coins.length===5 && coins.reduce((n,c)=>n+c.value,0)===5 && money===0'), true, 'defeated enemy drops uncollected money');
economy.run('coins.forEach(c=>{c.x=player.x;c.y=player.y;c.age=20;c.vx=0;c.vy=0;});update()');
assert.equal(economy.run('money===5 && coins.length===0'), true, 'touching a drop adds money');
assert.equal(createGame(economy.storageData).run('money'), 5, 'collected money persists');
economy.run('dropCoins(300,450,4);gameOver=true;resetGame()');
assert.equal(economy.run('money===5 && coins.length===0'), true, 'death preserves collected money but removes uncollected drops');
const oldEconomySave = createGame({'steam-city-progress-v1': JSON.stringify({core:true})});
assert.equal(oldEconomySave.run('money===0 && !purchases.piercer'), true, 'old saves start with zero money');
// The merchant pauses play and supports both keyboard and scaled mouse purchases.
const shop = createGame();
shop.run('player.x=30;player.y=443;player.grounded=true;enemy.health=0;money=65');
shop.key('KeyE'); shop.run('update()');
assert.equal(shop.run('shopOpen'), true, 'merchant opens the shop');
const shopEnemyX = shop.run('enemy.x'); shop.run('update();draw()');
assert.equal(shop.run('enemy.x'), shopEnemyX, 'shop pauses gameplay');
assert.ok(shop.labels.includes('機械補給商'), 'shop interface is rendered');
shop.key('Digit1');
assert.equal(shop.run('money===40 && purchases.piercer'), true, 'keyboard purchase deducts the price');
shop.key('Digit1');
assert.equal(shop.run('money'), 40, 'already unlocked items do not charge twice');
shop.clickCanvas(480, 240);
assert.equal(shop.run('money===10 && purchases.fortress'), true, 'mouse purchase works on a scaled canvas');
shop.key('Digit3');
assert.equal(shop.run('money===10 && !purchases.magnet && shopNotice.includes("不足")'), true, 'insufficient money does not purchase');
const shopReloaded = createGame(shop.storageData);
assert.equal(shopReloaded.run('money===10 && purchases.piercer && purchases.fortress'), true, 'balance and purchases persist');
shop.key('KeyI');
assert.equal(shop.run('shopOpen && !equipmentOpen && shopNotice.includes("休息站")'), true, 'equipment cannot be changed at the shop');
shop.key('Escape');
shop.run('checkpoint.activated=true;player.x=checkpoint.x;player.y=checkpoint.y');
shop.key('KeyI');
assert.equal(shop.run('equipmentOpen'), true, 'purchased equipment can be changed at a rest station');
shop.key('Digit1'); shop.key('Digit1');
assert.equal(shop.run('equipment.red'), 'piercer', 'purchased tools can be equipped before milestone unlock');
const purchasedLoadout = createGame(shop.storageData);
assert.equal(purchasedLoadout.run('equipment.red'), 'piercer', 'purchased loadout survives reload without the milestone');
shop.run('won=true;resetGame()');
assert.equal(shop.run('money===0 && !purchases.piercer && !purchases.fortress'), true, 'starting a new game clears currency and purchases');
// Different sources yield their stated rewards and drops land on platforms.
const rewards = createGame();
rewards.run('changeRoom(3);boss.health=1;damageBoss(false)');
assert.equal(rewards.run('coins.length===12 && coins.reduce((n,c)=>n+c.value,0)===25'), true, 'Boss drops 25 coins');
rewards.run('changeRoom(2);drone.health=1;damageDrone(false)');
assert.equal(rewards.run('coins.length===4 && coins.reduce((n,c)=>n+c.value,0)===4'), true, 'drone drops 4 coins');
rewards.run('coins.length=0;drone.health=0;player.x=70;dropCoins(450,300,4);for(let i=0;i<60;i++)update()');
assert.equal(rewards.run('coins.length===4 && coins.every(c=>c.y>=0&&c.y<=471&&Number.isFinite(c.y))'), true, 'falling coins land on platforms');
const milestoneShop = createGame();
milestoneShop.run('coreCollected=true;money=100;player.x=30;player.y=443');
milestoneShop.key('KeyE'); milestoneShop.run('update()'); milestoneShop.key('Digit1');
assert.equal(milestoneShop.run('money===100 && !purchases.piercer'), true, 'milestone-unlocked equipment cannot be charged again');
// The optional parkour course connects to the greenhouse and persists its results.
const parkour = createGame();
parkour.run('changeRoom(4);enemy.health=0;player.x=door.x;player.y=443');
parkour.key('KeyE'); parkour.run('update()');
assert.equal(parkour.run('room===5 && courseRunning && courseTicks===0'), true, 'greenhouse door enters the course');
parkour.run('for(let i=0;i<120;i++)update()');
assert.equal(parkour.run('courseTicks'), 120, 'course timer runs while playing');
parkour.run('mapOpen=true;update();draw();mapOpen=false');
assert.equal(parkour.run('courseTicks'), 120, 'course timer pauses while map is open');
assert.ok(parkour.labels.includes('空中跑酷'), 'map includes the course');
parkour.run('player.x=courseVent.x;player.y=courseVent.y;courseVent.cycle=139;update()');
assert.equal(parkour.run('courseTicks===0 && player.x===70 && health===3'), true, 'steam returns the player to the start without damage');
parkour.run('player.y=canvas.height+101;update()');
assert.equal(parkour.run('player.x===70 && player.y===443 && courseTicks===0'), true, 'falling restarts the course');
parkour.run('courseTicks=300;player.x=courseFinish.x;player.y=courseFinish.y;update()');
assert.equal(parkour.run('courseFinished && !courseRunning && courseBestTicks===301 && money===25 && courseRewardClaimed'), true, 'first finish records time and grants reward');
parkour.key('KeyT');
assert.equal(parkour.run('courseRunning && courseTicks===0 && player.x===70'), true, 'retry returns to the start');
parkour.run('courseTicks=480;player.x=courseFinish.x;player.y=courseFinish.y;update()');
assert.equal(parkour.run('money===25 && courseBestTicks===301'), true, 'slower repeat cannot duplicate rewards or worsen the best time');
parkour.key('KeyT'); parkour.run('courseTicks=100;player.x=courseFinish.x;player.y=courseFinish.y;update()');
assert.equal(parkour.run('money===25 && courseBestTicks===101'), true, 'faster repeat improves the best time');
const parkourReloaded = createGame(parkour.storageData);
assert.equal(parkourReloaded.run('courseBestTicks===101 && courseRewardClaimed && money===25'), true, 'course best and reward persist');
parkour.run('player.x=5;player.y=443'); parkour.key('KeyE'); parkour.run('update()');
assert.equal(parkour.run('room'), 4, 'course returns to greenhouse');
// Equipment and fast travel are only available near activated rest stations.
const travel = createGame();
travel.key('KeyI');
assert.equal(travel.run('!equipmentOpen && logMessage.includes("休息站")'), true, 'equipment is blocked away from a rest station');
travel.key('KeyG');
assert.equal(travel.run('!travelOpen && logMessage.includes("休息站")'), true, 'travel is blocked away from a rest station');
travel.run('player.x=checkpoint.x;player.y=checkpoint.y;checkpoint.activated=false');
travel.key('KeyI'); travel.key('KeyG');
assert.equal(travel.run('!equipmentOpen && !travelOpen'), true, 'inactive stations cannot be used');
travel.run('checkpoint.activated=true;health=2;steam=1;toolAmmo=2');
travel.key('KeyG');
assert.equal(travel.run('travelOpen'), true, 'activated station opens travel menu');
const frozenX = travel.run('enemy.x'); travel.run('update();draw()');
assert.equal(travel.run('enemy.x'), frozenX, 'travel menu pauses the game');
assert.ok(travel.labels.includes('休息站傳送'), 'travel menu is visible');
travel.key('Digit2');
assert.equal(travel.run('travelOpen && travelNotice.includes("尚未啟動") && room===0'), true, 'locked destinations cannot be used');
travel.run('elevatorCheckpoint.activated=true'); travel.key('Digit2');
assert.equal(travel.run('!travelOpen && room===2 && activeCheckpoint==="elevator" && health===2 && steam===1 && toolAmmo===2'), true, 'travel preserves resources and selects the destination checkpoint');
assert.equal(createGame(travel.storageData).run('room'), 2, 'destination checkpoint is saved');
travel.run('for(let i=0;i<RESPAWN_DURATION;i++)update(); greenhouseCheckpoint.activated=true');
travel.key('KeyG'); travel.clickCanvas(480, 270);
assert.equal(travel.run('room===4 && activeCheckpoint==="greenhouse" && !travelOpen'), true, 'scaled mouse selection travels to the greenhouse');
travel.run('for(let i=0;i<RESPAWN_DURATION;i++)update()'); travel.key('KeyI');
assert.equal(travel.run('equipmentOpen'), true, 'equipment can be changed at the destination station');
travel.key('Escape'); travel.run('player.x=100;player.y=443'); travel.key('KeyI');
assert.equal(travel.run('!equipmentOpen'), true, 'equipment remains unavailable after leaving the station');
// Follow the platforms with real movement inputs, without teleporting the player.
const route = createGame(); route.run('changeRoom(5)');
function walkRightUntil(x) {
  route.key('KeyD'); for (let i=0; i<100 && route.run('player.x')<x; i++) route.run('update()'); route.keyup('KeyD');
}
function jumpRightUntil(x) {
  route.key('KeyD'); route.key('Space');
  for (let i=0; i<100 && route.run('player.x')<x; i++) route.run('update()');
  route.keyup('KeyD'); for (let i=0; i<100 && !route.run('player.grounded'); i++) route.run('update()'); route.keyup('Space');
}
walkRightUntil(110); jumpRightUntil(240);
assert.equal(route.run('player.grounded && player.y===378'), true, 'first platform is reachable');
walkRightUntil(280); jumpRightUntil(380);
assert.equal(route.run('player.grounded && player.y===313'), true, 'second platform is reachable');
walkRightUntil(425); jumpRightUntil(580);
assert.equal(route.run('player.grounded && player.y===348'), true, 'moving platform is reachable');
jumpRightUntil(720);
assert.equal(route.run('player.grounded && player.y===293'), true, 'fourth platform is reachable');
jumpRightUntil(860);
assert.equal(route.run('courseFinished'), true, 'the complete course is reachable with normal jumps');

// Wall jumps work against solid walls and retain the separate double jump.
const wallJump = createGame();
wallJump.run('player.x=0;player.y=250;player.vx=0;player.vy=2;player.grounded=false;coyoteTime=0;doubleJumpUnlocked=true;doubleJumpUsed=false');
wallJump.key('Space'); wallJump.run('update()');
assert.equal(wallJump.run('player.vx>0 && player.vy<0 && wallJumpLock>0 && !doubleJumpUsed'), true, 'left wall pushes the player right without consuming double jump');
wallJump.keyup('Space'); wallJump.run('update()'); wallJump.key('Space'); wallJump.run('update()');
assert.equal(wallJump.run('doubleJumpUsed'), true, 'double jump remains available after a wall jump');
wallJump.run('changeRoom(2);drone.health=0;player.x=weakWall.x-player.w;player.y=430;player.vx=0;player.vy=1;player.grounded=false;coyoteTime=0');
wallJump.keyup('Space'); wallJump.key('Space'); wallJump.run('update()');
assert.equal(wallJump.run('player.vx<0 && player.vy<0 && wallJumpLock>0'), true, 'shaft wall pushes the player away');
wallJump.run('changeRoom(2);weakWall.broken=true;player.x=weakWall.x-player.w;player.y=430;player.vy=1;player.grounded=false;coyoteTime=0;doubleJumpUnlocked=false');
wallJump.keyup('Space'); wallJump.key('Space'); wallJump.run('update()');
assert.equal(wallJump.run('player.vy>0 && wallJumpLock===0'), true, 'a broken wall cannot be used for wall jumping');

// The exploration map reveals rooms on entry and preserves progress across reloads.
const explorationMap = createGame();
explorationMap.run('mapOpen=true;draw()');
assert.ok(explorationMap.labels.includes('鍋爐室'));
assert.equal(explorationMap.labels.includes('空中跑酷'), false, 'unvisited rooms remain hidden');
explorationMap.run('mapOpen=false;changeRoom(1);mapOpen=true;draw()');
assert.ok(explorationMap.labels.includes('機械控制室'));
assert.equal(createGame(explorationMap.storageData).run('visitedRooms[1]'), true, 'room discovery persists');
const legacyMap = createGame({'steam-city-progress-v1': JSON.stringify({reactor:true,bossDefeated:true,greenhouseCheckpoint:true})});
assert.equal(legacyMap.run('visitedRooms.slice(0,5).every(Boolean)'), true, 'old progress reveals rooms it proves were visited');
assert.equal(legacyMap.run('visitedRooms[5]'), false, 'old saves do not reveal unproven areas');
legacyMap.buttons['#restart-button']._click();
assert.equal(legacyMap.run('visitedRooms.filter(Boolean).length'), 1, 'new game clears map discoveries');

// The boiler's elevated door opens a three-room branch with return routes and saved discoveries.
const branch = createGame();
branch.run('player.x=branchDoor.x+10;player.y=153;player.grounded=true'); branch.key('KeyE'); branch.run('update()');
assert.equal(branch.run('room===6 && player.x===820 && visitedRooms[6]'), true, 'elevated boiler door enters the first branch room');
branch.run('draw();player.x=exitDoor.x;player.y=443'); branch.key('KeyE'); branch.run('update()');
assert.equal(branch.run('room===7 && player.x===820 && visitedRooms[7]'), true, 'first branch room leads deeper');
branch.run('draw();player.x=exitDoor.x;player.y=443'); branch.key('KeyE'); branch.run('update()');
assert.equal(branch.run('room===8 && visitedRooms[8]'), true, 'second branch room leads to the workshop');
branch.run('draw();player.x=exitDoor.x;player.y=443'); branch.key('KeyE'); branch.run('update()');
assert.equal(branch.run('room'), 8, 'the final room has no false exit');
branch.run('player.x=door.x;player.y=443'); branch.key('KeyE'); branch.run('update()');
assert.equal(branch.run('room===7 && player.x===70'), true, 'return door returns to the previous room');
branch.run('player.x=door.x;player.y=443'); branch.key('KeyE'); branch.run('update()');
assert.equal(branch.run('room'), 6);
branch.run('player.x=door.x;player.y=443'); branch.key('KeyE'); branch.run('update()');
assert.equal(branch.run('room===0 && player.y===153'), true, 'branch exit returns to the elevated boiler door');
const branchReload = createGame(branch.storageData);
assert.equal(branchReload.run('visitedRooms.slice(6,9).every(Boolean)'), true, 'branch exploration survives reload');
branchReload.run('changeRoom(6);player.x=branchVent.x;player.y=443;player.grounded=true;vent.cycle=120;invulnerability=0;health=3;update()');
assert.equal(branchReload.run('health'), 2, 'active branch steam damages the player');
branchReload.run('mapOpen=true;draw()');
assert.ok(branchReload.labels.includes('失落工坊'), 'discovered branch appears on the map');

// Cross the workshop shaft using real movement and two alternating wall jumps.
const workshop = createGame();
workshop.run('changeRoom(8);player.x=450;player.y=443;player.grounded=true;keys.clear();invulnerability=999');
workshop.key('KeyD'); workshop.key('Space');
let workshopWallJumps = 0;
for (let tick = 0; tick < 120 && !workshop.run('memoryGears[10].collected'); tick++) {
  workshop.run('update()');
  if (workshop.run('player.x>=480 && player.y+player.h>210 && wallJumpLock===0 && !player.grounded')) {
    workshop.keyup('Space'); workshop.keyup('KeyD'); workshop.key('KeyA'); workshop.key('Space'); workshopWallJumps++;
  } else if (workshop.run('player.x<=408 && player.y+player.h>210 && wallJumpLock===0 && !player.grounded')) {
    workshop.keyup('Space'); workshop.keyup('KeyA'); workshop.key('KeyD'); workshop.key('Space'); workshopWallJumps++;
  }
}
assert.ok(workshopWallJumps >= 2, 'workshop route requires alternating wall jumps');
assert.equal(workshop.run('memoryGears[10].collected'), true, 'workshop reward is reachable using wall jumps');
assert.equal(createGame(workshop.storageData).run('memoryGears[10].collected'), true, 'workshop reward persists');
const mine = createGame();
mine.run('changeRoom(7);player.x=540;player.y=338;player.grounded=true;player.vx=0;invulnerability=999');
const previousMineX = mine.run('player.x'); mine.run('update()');
assert.ok(mine.run('player.x') > previousMineX, 'the mine platform carries the player');
mine.run('ambientTime=0;player.x=480;player.y=443;player.grounded=true;health=3;invulnerability=0;update()');
assert.equal(mine.run('health'), 2, 'the mine gear damages on contact');
mine.run('ambientTime=60;update()');
assert.ok(mine.run('mineSaw.x > 600'), 'the mine gear travels across the floor');

// Branch foes telegraph distinctive attacks, accept both weapons, and reset on room entry.
const branchCombat = createGame();
branchCombat.run('changeRoom(6);player.x=500;player.y=443;player.grounded=true;branchEnemy.cooldown=0;invulnerability=999;update()');
assert.equal(branchCombat.run('branchEnemy.state'), 'warning', 'pipe gunner telegraphs a shot');
branchCombat.run('for(let i=0;i<45;i++) update()');
assert.equal(branchCombat.run('branchShot.active'), true, 'pipe gunner fires after warning');
branchCombat.run('branchShot.active=false;branchEnemy.x=620;branchEnemy.y=451;branchEnemy.health=1;branchEnemy.stun=20;player.x=570;player.y=443;player.facing=1;attackCooldown=0;steam=0');
branchCombat.attack(); branchCombat.run('update()');
assert.equal(branchCombat.run('branchEnemy.health===0 && steam===1 && coins.reduce((n,c)=>n+c.value,0)===5'), true, 'sword defeats the pipe gunner and rewards steam and coins');
branchCombat.run('changeRoom(7);player.x=340;player.y=443;player.grounded=true;branchEnemy.x=250;branchEnemy.cooldown=0;invulnerability=999;update()');
assert.equal(branchCombat.run('branchEnemy.state'), 'warning', 'miner warns before charging');
branchCombat.run('for(let i=0;i<45;i++) update()');
assert.equal(branchCombat.run('branchEnemy.state'), 'charge', 'miner charges after warning');
branchCombat.run('changeRoom(8);branchEnemy.x=680;branchEnemy.y=315;branchEnemy.health=2;branchEnemy.cooldown=999;player.x=600;player.y=310;player.facing=1;toolAmmo=4;toolProjectile.active=false');
branchCombat.key('KeyF'); branchCombat.run('for(let i=0;i<15;i++) update()');
assert.ok(branchCombat.run('branchEnemy.health') < 2, 'tools can damage workshop drone');
branchCombat.run('changeRoom(6)');
assert.equal(branchCombat.run('branchEnemy.health===3 && !branchShot.active'), true, 'returning respawns the gunner and clears old shots');

// The workshop return door works from the raised approach as well as at floor level.
const workshopExit = createGame();
workshopExit.run('changeRoom(8);branchEnemy.health=0;player.x=840;player.y=363;player.vx=0;player.vy=0;player.grounded=true');
assert.equal(workshopExit.run('overlaps(player, door)'), false, 'the raised approach does not overlap the old door rectangle');
assert.equal(workshopExit.run('nearBranchReturnDoor()'), true, 'the raised approach is within the return door interaction area');
workshopExit.key('KeyE'); workshopExit.run('update()');
assert.equal(workshopExit.run('room===7 && player.x===70'), true, 'pressing E near the workshop door returns to the mine');
workshopExit.run('changeRoom(8);branchEnemy.health=0;player.x=760;player.y=363;player.vx=0;player.vy=0;player.grounded=true');
workshopExit.key('KeyE'); workshopExit.run('update()');
assert.equal(workshopExit.run('room'), 8, 'pressing E away from the door does not change rooms');

// Each branch has three independently damageable foes with independent shots.
const branchSquads = createGame();
for (const roomNumber of [6, 7, 8]) {
  branchSquads.run(`changeRoom(${roomNumber});draw()`);
  assert.equal(branchSquads.run('branchEnemies.filter(foe=>foe.health>0).length'), 3, `room ${roomNumber} spawns three enemies`);
  assert.equal(branchSquads.run('branchEnemies.some(foe=>overlaps(player,foe))'), false, 'room entry does not place the player inside an enemy');
}
branchSquads.run('changeRoom(6);branchEnemies.forEach(foe=>{foe.stun=60;foe.cooldown=999});branchEnemies[1].health=1;player.x=290;player.y=443;player.vx=0;player.facing=1;attackCooldown=0;invulnerability=999');
branchSquads.attack(); branchSquads.run('update()');
assert.equal(branchSquads.run('branchEnemies.map(foe=>foe.health).join(",")'), '3,0,3', 'a sword hit affects only the struck enemy');
assert.equal(branchSquads.run('coins.reduce((n,c)=>n+c.value,0)'), 5, 'each defeated foe drops its reward once');
branchSquads.run('changeRoom(6);branchEnemies.forEach(foe=>{foe.x=500;foe.y=451;foe.cooldown=0;foe.stun=0});player.x=400;player.y=443;invulnerability=999');
branchSquads.run('for(let i=0;i<46;i++) update()');
assert.equal(branchSquads.run('branchEnemies.filter(foe=>foe.shot.active).length'), 3, 'each gunner can have an independent projectile');
branchSquads.run('branchEnemies[1].shot.x=player.x+player.w+10;branchEnemies[1].shot.y=player.y+8;branchEnemies[1].shot.vx=0;branchEnemies[1].shot.vy=0;branchEnemies.forEach(foe=>foe.stun=20);attackCooldown=0;player.facing=1');
branchSquads.attack(); branchSquads.run('update()');
assert.equal(branchSquads.run('branchEnemies[1].shot.active'), false, 'the sword can clear another enemy’s projectile');
branchSquads.run('changeRoom(7);changeRoom(6)');
assert.equal(branchSquads.run('branchEnemies.every(foe=>foe.health===3 && !foe.shot.active)'), true, 're-entry resets all enemies and projectiles');

// Walk from the mine into the workshop and back out using actual movement.
const realWorkshopExit = createGame();
realWorkshopExit.run('changeRoom(7);player.x=10;player.y=443;player.grounded=true;invulnerability=999');
realWorkshopExit.key('KeyE'); realWorkshopExit.run('update()'); realWorkshopExit.keyup('KeyE');
assert.equal(realWorkshopExit.run('room'), 8, 'the mine door enters the workshop');
realWorkshopExit.key('KeyD');
for (let i=0; i<120 && realWorkshopExit.run('room===8'); i++) realWorkshopExit.run('update()');
realWorkshopExit.keyup('KeyD');
assert.equal(realWorkshopExit.run('room===7 && player.x===70'), true, 'walking right through the workshop exit returns to the mine');
realWorkshopExit.run('changeRoom(8);player.x=canvas.width-player.w;player.y=443;player.vx=0;keys.clear();update()');
assert.equal(realWorkshopExit.run('room'), 8, 'standing still at the right edge does not switch rooms');
realWorkshopExit.key('KeyE'); realWorkshopExit.run('update()');
assert.equal(realWorkshopExit.run('room'), 7, 'E still opens the door at the right edge');

// Existing content is presented as a tutorial, with room-specific hints and a clear ending.
const tutorialChapter = createGame();
tutorialChapter.run('draw()');
assert.equal(tutorialChapter.run('operationRows().some(r=>r.codes.includes("KeyA")&&r.codes.includes("KeyD"))'),true,'the single operation menu explains movement');
tutorialChapter.run('changeRoom(8);draw()');
assert.ok(tutorialChapter.labels.some(label => label.includes('貼牆後再按跳躍')), 'the workshop explains wall jumping');
tutorialChapter.run('won=true;endingTime=660;draw()');
assert.ok(tutorialChapter.labels.includes('新手教學完成'));
assert.ok(tutorialChapter.labels.some(label => label.includes('按 E 醒來')));

// The backstory appears at the beginning without blocking play and remains in the journal.
const story = createGame();
story.run('draw()');
assert.ok(story.labels.some(label => label.includes('十年前') && label.includes('大樓倒塌')));
story.key('KeyD'); story.run('update()');
assert.ok(story.run('player.x') > 90, 'the opening text does not block movement');
story.key('KeyJ'); story.run('draw()');
assert.ok(story.labels.some(label => label.includes('十年後') && label.includes('再次回到')));
story.run('journalOpen=false;saveProgress()');
assert.equal(createGame(story.storageData).run('storyIntroTimer'), 0, 'existing saves resume without replaying the intro');

// The tutorial ends with an elevator failure and a child waking the robot.
const cutscene = createGame();
cutscene.run('won=true;endingTime=150;draw()');
assert.ok(cutscene.labels.some(label => label.includes('鋼纜斷裂')));
cutscene.run('endingTime=250;draw()');
assert.ok(cutscene.labels.some(label => label.includes('電梯墜向黑暗')));
cutscene.run('endingTime=500;draw()');
assert.ok(cutscene.labels.some(label => label.includes('快醒醒')));
cutscene.run('endingTime=600;draw()');
assert.ok(cutscene.labels.some(label => label.includes('終於醒了')));
cutscene.run('endingTime=660;draw()');
assert.ok(cutscene.labels.includes('新手教學完成'));

// The fall leads to Clocktower Town with abilities damaged and prior progress preserved.
const town = createGame();
town.run('money=42;memoryGears[0].collected=true;doubleJumpUnlocked=true;won=true;endingTime=660');
town.key('KeyE'); town.run('draw()');
assert.equal(town.run('postFall && room===9 && !won && !doubleJumpUnlocked && toolAmmo===0'), true, 'waking starts the post-fall scene with damaged abilities');
assert.equal(town.run('money===42 && memoryGears[0].collected'), true, 'the fall preserves money and collectibles');
town.key('ShiftLeft'); town.key('KeyF'); town.run('update()');
assert.equal(town.run('dashTimer===0 && !toolProjectile.active'), true, 'damaged dash and tools cannot be used');
town.run('player.x=0;player.y=250;player.vy=1;player.grounded=false;coyoteTime=0;wallJumpLock=0'); town.key('Space'); town.run('update()');
assert.equal(town.run('player.vy>0 && wallJumpLock===0'), true, 'wall jump is damaged after the fall');
town.run('player.x=490;player.y=443;player.vx=0;player.grounded=true'); town.key('KeyE'); town.run('update()');
assert.ok(town.run('logMessage').includes('零件'), 'the child explains the damage');
town.run('player.x=door.x;player.y=443;player.vx=0;player.grounded=true'); town.key('KeyE'); town.run('update();draw()');
assert.equal(town.run('room===10 && player.x===70 && visitedRooms[10]'), true, 'the crash site leads to Clocktower Town');
town.run('mapOpen=true;draw();mapOpen=false');
assert.ok(town.labels.includes('鐘樓鎮'), 'the town appears on the map');
town.run('player.x=exitDoor.x;player.y=443;player.vx=0'); town.key('KeyE'); town.run('update()');
assert.equal(town.run('room===9 && player.x===820'), true, 'the town exit returns to the crash site');
const townReload = createGame(town.storageData);
assert.equal(townReload.run('postFall && room===9 && !doubleJumpUnlocked && toolAmmo===0 && money===42 && visitedRooms[10]'), true, 'post-fall state and town discovery persist');
townReload.run('gameOver=true;resetGame()');
assert.equal(townReload.run('room===9 && postFall && toolAmmo===0'), true, 'respawn cannot restore damaged abilities');

// The robot's reserved personality comes through while talking with the child.
const personality = createGame();
personality.run('won=true;endingTime=660'); personality.key('KeyE');
personality.run('player.x=490;player.y=443;player.vx=0;player.grounded=true');
const characterLines = [];
for (let i=0;i<5;i++) { personality.key('KeyE'); personality.run('update()'); characterLines.push(personality.run('logMessage')); }
assert.ok(characterLines[1].includes('我還能走'), 'the robot downplays its own damage');
assert.ok(characterLines[3].includes('你有受傷嗎'), 'the robot asks about the child’s safety');
const personalityReload = createGame(personality.storageData);
assert.equal(personalityReload.run('childConversation'), 4, 'conversation progress survives reload');
personalityReload.run('player.x=490;player.y=443;player.vx=0;player.grounded=true'); personalityReload.key('KeyE'); personalityReload.run('update()');
assert.ok(personalityReload.run('logMessage').includes('鐘樓鎮'), 'the final line remains available');

// The child introduces the three town shops, which work with keyboard and mouse.
const townTour = createGame();
townTour.run('won=true;endingTime=660;money=50'); townTour.key('KeyE');
townTour.run('player.x=door.x;player.y=443;player.vx=0;player.grounded=true'); townTour.key('KeyE'); townTour.run('update()');
assert.equal(townTour.run('room===10 && logMessage.includes("歡迎")'), true, 'the child welcomes the player to town');
townTour.run('player.x=215;player.y=443;player.vx=0;player.grounded=true;health=2;update()');
assert.equal(townTour.run('(townGuideMask & 1)!==0 && logMessage.includes("雜貨")'), true, 'the child introduces the general store');
townTour.key('KeyE'); townTour.run('update();draw()');
assert.equal(townTour.run('townMenu'), 'general');
const shopPosition = townTour.run('player.x'); townTour.key('KeyD'); townTour.run('update()');
assert.equal(townTour.run('player.x'), shopPosition, 'the game pauses while a shop is open');
townTour.key('Digit1');
assert.equal(townTour.run('money===42 && health===3'), true, 'general store repairs health for coins');
townTour.key('Digit1'); assert.equal(townTour.run('money'), 42, 'full health cannot be charged twice');
townTour.key('Escape'); townTour.run('player.x=465;player.y=443;player.vx=0;player.grounded=true;update()');
assert.equal(townTour.run('(townGuideMask & 2)!==0'), true, 'the child introduces the clothes shop');
townTour.key('KeyE'); townTour.run('update()'); townTour.clickCanvas(480,270);
assert.equal(townTour.run('townCloak && money===27'), true, 'clothing purchase works by clicking');
townTour.key('Digit1'); assert.equal(townTour.run('money'), 27, 'the cloak cannot be purchased twice');
townTour.key('Escape'); townTour.run('player.x=715;player.y=443;player.vx=0;player.grounded=true;update()');
assert.equal(townTour.run('(townGuideMask & 4)!==0'), true, 'the child introduces the claw machine');
townTour.key('KeyE'); townTour.run('update();ambientTime=10;draw()'); townTour.key('Digit1');
assert.equal(townTour.run('money===22 && townPrizeCount===0'), true, 'a mistimed claw attempt costs coins and does not award a prize');
townTour.run('ambientTime=60'); townTour.key('Digit1');
assert.equal(townTour.run('money===17 && townPrizeCount===1'), true, 'a well-timed claw attempt wins a prize');
townTour.run('money=0'); townTour.key('Digit1');
assert.equal(townTour.run('money===0 && townPrizeCount===1'), true, 'insufficient funds block an attempt');
const townTourReload = createGame(townTour.storageData);
assert.equal(townTourReload.run('townGuideMask===7 && townCloak && townPrizeCount===1'), true, 'tour, cloak, and prizes survive reload');
townTourReload.buttons['#restart-button']._click();
assert.equal(townTourReload.run('townGuideMask===0 && !townCloak && townPrizeCount===0'), true, 'a new game clears town progress');

// After the town tour, the child brings the robot home to meet both parents.
const familyStory = createGame();
familyStory.run('won=true;endingTime=660;money=42'); familyStory.key('KeyE');
familyStory.run('player.x=door.x;player.y=443;player.vx=0;player.grounded=true'); familyStory.key('KeyE'); familyStory.run('update()');
familyStory.run('player.x=855;player.y=443;player.vx=0;player.grounded=true'); familyStory.key('KeyE'); familyStory.run('update();draw()');
assert.equal(familyStory.run('room===11 && familyStage===1'), true, 'the house entrance begins the family visit');
assert.ok(familyStory.run('logMessage').includes('爸爸、媽媽'), 'the child introduces the visit');
familyStory.run('player.x=330;player.y=443;player.vx=0;player.grounded=true');
const familyLines=[];
for (let i=0; i<5; i++) { familyStory.key('KeyE'); familyStory.run('update()'); familyLines.push(familyStory.run('logMessage')); }
assert.ok(familyLines[0].includes('媽媽') && familyLines[0].includes('休息'), 'mother invites the robot to rest');
assert.ok(familyLines[1].includes('爸爸') && familyLines[1].includes('一晚'), 'father offers an overnight stay');
assert.ok(familyLines[2].includes('不必') && familyLines[2].includes('不能留下'), 'the robot refuses');
assert.equal(familyStory.run('familyStage'), 6, 'the robot collapses after the conversation');
familyStory.run('draw()');
assert.ok(familyStory.labels.some(label => label.includes('突然失去意識')), 'the collapse is shown on screen');
const familyReload = createGame(familyStory.storageData);
assert.equal(familyReload.run('room===11 && familyStage===6 && money===42'), true, 'collapse and existing progress survive reload');
familyReload.run('draw();mapOpen=true;draw()');
assert.ok(familyReload.labels.includes('小孩的家'), 'the family home appears on the map');

// Clocktower Town has a persistent rest station and two-way fast travel.
const townTravel = createGame();
townTravel.run('checkpoint.activated=true;activeCheckpoint="boiler";won=true;endingTime=660;money=21'); townTravel.key('KeyE');
townTravel.run('player.x=door.x;player.y=443;player.vx=0;player.grounded=true'); townTravel.key('KeyE'); townTravel.run('update()');
townTravel.run('player.x=townCheckpoint.x;player.y=443;player.vx=0;player.grounded=true;health=2;update()');
assert.equal(townTravel.run('townCheckpoint.activated && activeCheckpoint==="town" && health===3 && postFall'), true, 'entering the town station activates it and restores health');
townTravel.run('health=2'); townTravel.key('KeyE'); townTravel.run('update()');
assert.equal(townTravel.run('health===3 && activeCheckpoint==="town" && toolAmmo===0'), true, 'resting restores health without repairing damaged tools');
townTravel.key('KeyG'); townTravel.run('draw()');
assert.equal(townTravel.run('travelOpen'), true);
townTravel.key('Digit1');
assert.equal(townTravel.run('room===0 && activeCheckpoint==="boiler" && postFall'), true, 'the town station travels to an activated tutorial station');
townTravel.run('for(let i=0;i<RESPAWN_DURATION;i++)update()'); townTravel.key('KeyG'); townTravel.key('Digit4');
assert.equal(townTravel.run('room===10 && activeCheckpoint==="town" && toolAmmo===0'), true, 'option 4 travels back to town without restoring tools');
const townTravelReload = createGame(townTravel.storageData);
assert.equal(townTravelReload.run('room===10 && townCheckpoint.activated && activeCheckpoint==="town" && postFall'), true, 'town teleport and selected respawn persist');
townTravelReload.run('gameOver=true;resetGame()');
assert.equal(townTravelReload.run('room===10 && postFall && toolAmmo===0'), true, 'death respawns at the selected town station');
townTravelReload.run('changeRoom(1);player.x=jumpUpgrade.x;player.y=jumpUpgrade.y;invulnerability=999;update()');
assert.equal(townTravelReload.run('doubleJumpUnlocked'), false, 'visiting the old upgrade cannot bypass post-fall ability damage');
const noTownStation = createGame({'steam-city-progress-v1': JSON.stringify({checkpoint:true})});
assert.equal(noTownStation.run('townCheckpoint.activated'), false, 'old saves do not unlock the town station');

// After collapsing, the family puts the robot to bed and it wakes the next day.
const overnight = createGame(familyStory.storageData);
overnight.run('health=1;mapOpen=false'); overnight.key('KeyE'); overnight.run('draw()');
assert.equal(overnight.run('familyStage'), 7, 'the parents take the unconscious robot to bed');
assert.ok(overnight.labels.some(label => label.includes('安置到床上')));
assert.ok(overnight.labels.some(label => label.includes('一夜過去')));
const overnightReload = createGame(overnight.storageData);
assert.equal(overnightReload.run('room===11 && familyStage===7'), true, 'the overnight scene survives reload');
overnightReload.key('KeyE'); overnightReload.run('draw()');
assert.equal(overnightReload.run('familyStage===8 && health===3 && postFall && toolAmmo===0'), true, 'the next morning restores health without repairing damaged tools');
assert.ok(overnightReload.run('logMessage').includes('早安'));
const beforeWalk = overnightReload.run('player.x'); overnightReload.key('KeyD'); overnightReload.run('update()');
assert.ok(overnightReload.run('player.x') > beforeWalk, 'the player regains control after waking');
overnightReload.keyup('KeyD'); overnightReload.run('player.x=330;player.y=443;player.vx=0;player.grounded=true'); overnightReload.key('KeyE'); overnightReload.run('update()');
assert.ok(overnightReload.run('logMessage').includes('謝了'), 'the robot thanks the family');
assert.equal(createGame(overnightReload.storageData).run('familyStage'), 8, 'the completed overnight visit persists');

// Each town shop offers five working choices, and clothing is visibly selectable.
const expandedShops = createGame();
expandedShops.run('won=true;endingTime=660;money=200'); expandedShops.key('KeyE');
expandedShops.run('player.x=door.x;player.y=443;player.vx=0;player.grounded=true'); expandedShops.key('KeyE'); expandedShops.run('update()');
expandedShops.run('player.x=465;player.y=443;player.vx=0;player.grounded=true'); expandedShops.key('KeyE'); expandedShops.run('update();draw()');
assert.equal(expandedShops.run('townMenu'), 'clothes');
for (let i=1; i<=5; i++) assert.ok(expandedShops.labels.some(label => label.includes(expandedShops.run(`townClothes[${i-1}].name`))), 'each cloak is listed');
expandedShops.key('Digit2');
assert.equal(expandedShops.run('townCloakStyle===2 && townCloakOwned[1] && money===182'), true, 'buying the blue cloak immediately equips it');
expandedShops.key('Digit6'); assert.equal(expandedShops.run('townCloakStyle'), 0, 'the original cloak can be restored');
expandedShops.run('money=0'); expandedShops.key('Digit2');
assert.equal(expandedShops.run('townCloakStyle===2 && money===0'), true, 'owned clothes can be worn again for free');
const ownedCloakReload = createGame(expandedShops.storageData);
assert.equal(ownedCloakReload.run('townCloakStyle===2 && townCloakOwned[1]'), true, 'selected cloak persists');
const oldCloakSave = createGame({'steam-city-progress-v1': JSON.stringify({townCloak:true,townPrizeCount:3})});
assert.equal(oldCloakSave.run('townCloakOwned[0] && townCloakStyle===1 && townPrizes[0]===3'), true, 'old outfit and prize saves migrate');
expandedShops.key('Escape'); expandedShops.run('player.x=215;player.y=443;player.vx=0;player.grounded=true;money=100;health=1;steam=0'); expandedShops.key('KeyE'); expandedShops.run('update();draw()');
assert.equal(expandedShops.run('townMenu'), 'general');
expandedShops.key('Digit2'); assert.equal(expandedShops.run('health===3 && money===86'), true, 'large repair pack restores two health');
expandedShops.key('Digit4'); assert.equal(expandedShops.run('steam===1 && money===81'), true, 'steam canister restores one steam');
expandedShops.key('Digit5'); assert.equal(expandedShops.run('steam===3 && money===69'), true, 'large steam canister fills steam');
expandedShops.key('Digit5'); assert.equal(expandedShops.run('money'), 69, 'full steam cannot be charged again');
expandedShops.key('Escape'); expandedShops.run('player.x=715;player.y=443;player.vx=0;player.grounded=true'); expandedShops.key('KeyE'); expandedShops.run('update();ambientTime=60;draw()');
assert.equal(expandedShops.run('townMenu'), 'claw');
expandedShops.key('Digit5'); assert.equal(expandedShops.run('townPrizes[4]===1 && townPrizeCount===1 && money===64'), true, 'fifth doll can be won independently');
expandedShops.clickCanvas(480,340);
assert.equal(expandedShops.run('townPrizes[2]===1 && townPrizeCount===2 && money===59'), true, 'scaled mouse click selects another doll');
const expandedReload = createGame(expandedShops.storageData);
assert.equal(expandedReload.run('townPrizes[2]===1 && townPrizes[4]===1 && townCloakStyle===2'), true, 'different prizes and chosen clothes persist');

// The forest contains ten connected areas, five fruit types, a key card, and a dedicated boss.
const forestRun = createGame();
forestRun.run('won=true;endingTime=660'); forestRun.key('KeyE');
forestRun.run('familyStage=8;changeRoom(10);player.x=forestGate.x+5;player.y=353;player.grounded=true;invulnerability=99999');
forestRun.key('KeyE'); forestRun.run('update();draw()');
assert.equal(forestRun.run('room===12 && branchEnemies.filter(e=>e.health>0).length===3'), true, 'the town gate leads to the first forest area with enemies');
assert.equal(forestRun.run('forestNames.length===10 && new Set(forestNames).size===10 && forestFruit.length===5'), true, 'forest contains 10 named areas and 5 types of fruit');
const observedFruit = new Set();
for (let expected=12; expected<=21; expected++) {
  assert.equal(forestRun.run('room'), expected, `forest area ${expected-11} is reachable`);
  for (const type of forestRun.run('branchEnemies.map(e=>e.fruitType)')) observedFruit.add(type);
  forestRun.run('draw();mapOpen=true;draw();mapOpen=false');
  forestRun.key('KeyD');
  let jumping = false;
  for (let frame=0; frame<650 && forestRun.run('player.x')<870; frame++) {
    if (jumping && forestRun.run('player.grounded')) { forestRun.keyup('Space'); jumping = false; }
    const nearGap = forestRun.run(`(() => {
      if (!player.grounded || player.y + player.h !== 485) return false;
      const floors = roomPlatforms[room].filter(p => p.y === 485);
      const floor = floors.find(p => player.x + player.w / 2 >= p.x && player.x + player.w / 2 < p.x + p.w);
      return !!floor && floor.x + floor.w < 960 && player.x + player.w >= floor.x + floor.w - 12;
    })()`);
    if (!jumping && nearGap) { forestRun.key('Space'); jumping = true; }
    forestRun.run('update()');
  }
  if (jumping) forestRun.keyup('Space');
  forestRun.keyup('KeyD');
  assert.ok(forestRun.run('player.x')>=870, `area ${expected-11} can be crossed with normal movement`);
  if (expected < 21) { forestRun.key('KeyE'); forestRun.run('update()'); }
}
assert.equal(observedFruit.size, 5, 'all five fruit enemy types appear on the route');
forestRun.key('KeyE'); forestRun.run('update()');
assert.equal(forestRun.run('room===21 && !forestBossKey && logMessage.includes("房卡")'), true, 'boss door stays locked without the key card');
forestRun.run('changeRoom(18);player.x=160;player.y=443;player.vx=0;player.vy=0;player.grounded=true;invulnerability=99999');
forestRun.key('KeyD'); forestRun.key('Space');
for(let i=0;i<50 && !forestRun.run('forestBossKey');i++) forestRun.run('update()');
forestRun.keyup('KeyD'); forestRun.keyup('Space');
assert.equal(forestRun.run('forestBossKey'), true, 'the key card is reachable by jumping onto the platform');
assert.equal(createGame(forestRun.storageData).run('forestBossKey'), true, 'the key card persists');
forestRun.run('changeRoom(21);player.x=900;player.y=443;player.grounded=true;invulnerability=99999'); forestRun.key('KeyE'); forestRun.run('update();draw()');
assert.equal(forestRun.run('room===27 && bossActive && boss.health===boss.maxHealth'), true, 'the card opens the dedicated boss room');
forestRun.run('mapOpen=true;draw();mapOpen=false;player.x=0;player.y=443'); forestRun.key('KeyE'); forestRun.run('update()');
assert.equal(forestRun.run('room===27 && logMessage.includes("擊敗")'), true, 'the boss arena is locked during combat');
forestRun.run('boss.health=1;boss.state="recover";boss.timer=80;boss.x=650;player.x=600;player.y=443;player.facing=1;attackCooldown=0;invulnerability=99999'); forestRun.attack(); forestRun.run('update()');
assert.equal(forestRun.run('forestBossDefeated && !bossActive'), true, 'the forest boss can be defeated');
assert.equal(createGame(forestRun.storageData).run('forestBossDefeated && forestBossKey'), true, 'forest boss victory and key survive reload');
forestRun.run('player.x=0;player.y=443;player.vx=0'); forestRun.key('KeyE'); forestRun.run('update()');
assert.equal(forestRun.run('room'), 21, 'the exit opens after boss victory');
const forestStation = createGame();
forestStation.run('postFall=true;familyStage=8;townCheckpoint.activated=true;changeRoom(19);player.x=forestCheckpoint.x;player.y=443;player.vx=0;health=2;invulnerability=99999;update()');
assert.equal(forestStation.run('forestCheckpoint.activated && activeCheckpoint==="forest" && health===3'), true, 'forest rest station activates and heals');
forestStation.key('KeyG'); forestStation.key('Digit4'); forestStation.run('for(let i=0;i<RESPAWN_DURATION;i++)update()');
assert.equal(forestStation.run('room'), 10, 'forest station travels to town');
forestStation.key('KeyG'); forestStation.key('Digit5');
assert.equal(forestStation.run('room===19 && activeCheckpoint==="forest"'), true, 'option 5 returns to the forest station');
assert.equal(createGame(forestStation.storageData).run('room===19 && forestCheckpoint.activated'), true, 'forest station is a persistent respawn point');

// Each forest area has its own terrain, with working gaps, a moving bridge and steam vents.
assert.equal(forestRun.run('new Set(forestLayouts.map(layout=>JSON.stringify(layout))).size'), 10, 'all ten forest areas have distinct collision layouts');
const bridgeCheck = createGame();
bridgeCheck.run('postFall=true;familyStage=8;changeRoom(17);player.x=410;player.y=378;player.grounded=true;player.vx=0;invulnerability=99999');
const bridgeBefore = bridgeCheck.run('roomPlatforms[17].find(p=>p.forestMoving).x');
bridgeCheck.run('update()');
assert.ok(bridgeCheck.run('roomPlatforms[17].find(p=>p.forestMoving).x') > bridgeBefore, 'the vine bridge moves');
assert.ok(bridgeCheck.run('player.x') > 410, 'the moving bridge carries a standing player');
bridgeCheck.run('changeRoom(14);player.x=forestHazards[14].x;player.y=443;player.vx=0;player.grounded=true;health=3;invulnerability=0;vent.cycle=125;update()');
assert.equal(bridgeCheck.run('health'), 2, 'an active forest vent damages the player');
// Return through every forest gap with only the basic jump available.
forestRun.run('invulnerability=99999');
for (let expected=21; expected>=12; expected--) {
  assert.equal(forestRun.run('room'), expected, 'return route stays in the expected area');
  forestRun.key('KeyA'); let jumping = false;
  for (let frame=0; frame<650 && forestRun.run('player.x')>50; frame++) {
    if (jumping && forestRun.run('player.grounded')) { forestRun.keyup('Space'); jumping=false; }
    const nearGap = forestRun.run(`(() => {
      if (!player.grounded || player.y + player.h !== 485) return false;
      const floors = roomPlatforms[room].filter(p => p.y === 485);
      const floor = floors.find(p => player.x + player.w / 2 >= p.x && player.x + player.w / 2 < p.x + p.w);
      return !!floor && floor.x > 0 && player.x <= floor.x + 12;
    })()`);
    if (!jumping && nearGap) { forestRun.key('Space'); jumping=true; }
    forestRun.run('update()');
  }
  if (jumping) forestRun.keyup('Space'); forestRun.keyup('KeyA');
  assert.ok(forestRun.run('player.x')<=50, `area ${expected-11} can be crossed backwards with basic jumps`);
  forestRun.key('KeyE'); forestRun.run('update()');
}
assert.equal(forestRun.run('room'), 10, 'returning through the forest leads back to Clocktower Town');

// The forest boss has three telegraphed attacks and a distinct music loop.
const fruitBoss = createGame();
fruitBoss.run('postFall=true;familyStage=8;changeRoom(27);bossIntroTimer=0;player.x=300;player.y=443;player.grounded=true;invulnerability=99999');
assert.equal(fruitBoss.run('boss.nextAttack'), 'seedRain');
fruitBoss.run('boss.state="idle";boss.timer=1;update();draw()');
assert.equal(fruitBoss.run('boss.state==="warning" && boss.nextAttack==="seedRain"'), true);
assert.ok(fruitBoss.labels.includes('果核雨！'), 'seed rain has a visible warning');
fruitBoss.run('boss.timer=1;update()');
assert.equal(fruitBoss.run('forestBossSeeds.length===3 && boss.nextAttack==="vineWave"'), true, 'seed rain spawns three seeds');
fruitBoss.run('forestBossSeeds.length=0;boss.state="idle";boss.timer=1;update();draw()');
assert.ok(fruitBoss.labels.includes('藤壁生長：避開標記！'), 'vine wave has a visible warning');
fruitBoss.run('boss.timer=1;update()');
assert.equal(fruitBoss.run('forestBossWave.active && boss.nextAttack==="fruitBurst"'), true, 'a marked vine wall grows out of the ground');
fruitBoss.run('player.x=300;player.y=400;health=3;invulnerability=0;forestBossWave.x=300;forestBossWave.vx=0;update()');
assert.equal(fruitBoss.run('health'), 3, 'jumping above the low vine avoids damage');
fruitBoss.run('player.x=300;player.y=443;player.vy=0;player.grounded=true;forestBossWave.x=300;update()');
assert.equal(fruitBoss.run('health'), 2, 'the vine damages a grounded player');
fruitBoss.run('forestBossWave.active=false;boss.state="idle";boss.timer=1;invulnerability=99999;player.x=800;player.y=443;update();draw()');
assert.ok(fruitBoss.labels.includes('果實散彈！'), 'fruit burst has a visible warning');
fruitBoss.run('boss.timer=1;update()');
assert.equal(fruitBoss.run('forestBossSeeds.length===3 && forestBossSeeds.every(seed=>seed.vx>=0) && boss.nextAttack==="seedRain"'), true, 'burst fires toward a player on the right');
fruitBoss.run('boss.health=1;boss.state="recover";boss.timer=80;boss.x=650;player.x=600;player.y=443;player.facing=1;attackCooldown=0;invulnerability=99999'); fruitBoss.attack(); fruitBoss.run('update()');
assert.equal(fruitBoss.run('!bossActive && forestBossSeeds.length===0 && !forestBossWave.active'), true, 'victory clears active hazards');
fruitBoss.run('changeRoom(27)');
assert.equal(fruitBoss.run('forestBossSeeds.length===0 && !forestBossWave.active && boss.nextAttack==="seedRain"'), true, 're-entry resets the boss attacks');

// Verify synthesized notes, phase-two tempo, pause behavior and the existing mute setting.
const bossAudio = createGame();
bossAudio.run(`globalThis.audioNotes=[]; window.AudioContext=function(){ this.state='running'; this.currentTime=0; this.destination={}; this.createOscillator=()=>({frequency:{setValueAtTime:(v)=>audioNotes.push(v),exponentialRampToValueAtTime:()=>{}},connect:()=>{},start:()=>{},stop:()=>{}}); this.createGain=()=>({gain:{setValueAtTime:()=>{},exponentialRampToValueAtTime:()=>{}},connect:()=>{}}); }; changeRoom(27); bossIntroTimer=0; boss.state='idle'; boss.timer=999; boss.musicTick=0; audioNotes.length=0; update()`);
assert.ok(bossAudio.run('audioNotes.includes(forestBossMusic.melody[0]) && audioNotes.includes(forestBossMusic.bass[0])'), 'the boss plays its own melody and bass');
bossAudio.run('audioNotes.length=0;boss.phase=2;boss.musicTick=9;update()');
assert.ok(bossAudio.run('audioNotes.includes(forestBossMusic.melody[1])'), 'phase two advances the melody faster');
bossAudio.run('audioNotes.length=0;muted=true;boss.musicTick=0;update()');
assert.equal(bossAudio.run('audioNotes.length'), 0, 'mute silences the boss music');
bossAudio.run('muted=false;mapOpen=true;boss.musicTick=0;update()');
assert.equal(bossAudio.run('boss.musicTick'), 0, 'opening the map pauses the music sequence');

// The boss seed must be planted at the first forest area before the next area opens.
const seedQuest = createGame();
seedQuest.run('postFall=true;familyStage=8;changeRoom(12);branchEnemies.forEach(e=>e.health=0);player.x=500;player.y=443;player.vx=0;player.grounded=true');
seedQuest.key('KeyE'); seedQuest.run('update()');
assert.equal(seedQuest.run('!forestSeedPlanted && logMessage.includes("先擊敗")'), true, 'planting requires the boss seed');
seedQuest.run('player.x=seedGate.x+5;player.y=298;player.vx=0;player.grounded=true'); seedQuest.key('KeyE'); seedQuest.run('update()');
assert.equal(seedQuest.run('room===12 && !forestSeedPlanted'), true, 'the next area is locked until planting');
seedQuest.run('changeRoom(27);bossIntroTimer=0;boss.health=1;boss.state="recover";boss.timer=80;boss.x=650;player.x=600;player.y=443;player.facing=1;attackCooldown=0;invulnerability=99999'); seedQuest.attack(); seedQuest.run('update()');
assert.equal(seedQuest.run('forestSeedOwned && forestBossDefeated'), true, 'defeating the boss awards the seed');
const seedReload = createGame(seedQuest.storageData);
assert.equal(seedReload.run('forestSeedOwned && !forestSeedPlanted'), true, 'unplanted seed survives reload');
seedQuest.run('changeRoom(12);branchEnemies.forEach(e=>e.health=0);player.x=500;player.y=443;player.vx=0;player.grounded=true;invulnerability=99999');
seedQuest.key('KeyE'); seedQuest.run('update();draw()');
assert.equal(seedQuest.run('forestSeedPlanted && !forestSeedOwned'), true, 'planting consumes the seed and opens the tree gate');
assert.ok(seedQuest.labels.includes('E 前往新區域'));
assert.equal(seedQuest.run('farewellStage===1 && farewellActive()'), true, 'planting starts the farewell');
assert.ok(seedQuest.labels.some(label => label.includes('你真的要走了嗎')));
seedQuest.key('KeyE'); seedQuest.run('draw()');
assert.ok(seedQuest.labels.some(label => label.includes('你回鎮上吧')), 'the protagonist asks the child to return to town');
const farewellReload = createGame(seedQuest.storageData);
assert.equal(farewellReload.run('room===12 && farewellStage===2 && farewellActive()'), true, 'an unfinished farewell resumes at the seed tree');
seedQuest.key('KeyE'); seedQuest.key('KeyE'); seedQuest.run('draw()');
assert.ok(seedQuest.labels.some(label => label.includes('照顧好自己')), 'the protagonist shows concern while saying goodbye');
seedQuest.key('KeyE');
assert.equal(seedQuest.run('farewellStage===5 && !farewellActive()'), true, 'the farewell ends before the new area opens');
seedQuest.key('KeyA'); for(let i=0;i<140 && seedQuest.run('player.x')>225;i++) seedQuest.run('update()'); seedQuest.keyup('KeyA');
seedQuest.run('player.vx=0;player.grounded=true'); seedQuest.key('Space'); for(let i=0;i<65;i++) seedQuest.run('update()'); seedQuest.keyup('Space');
assert.equal(seedQuest.run('player.grounded && player.y===363'), true, 'the first ledge is reachable with a basic jump');
seedQuest.key('KeyD'); for(let i=0;i<60 && seedQuest.run('player.x')<275;i++) seedQuest.run('update()'); seedQuest.key('Space');
for(let i=0;i<70 && !(seedQuest.run('player.grounded && player.y===298'));i++) seedQuest.run('update()');
seedQuest.keyup('KeyD'); seedQuest.keyup('Space');
assert.equal(seedQuest.run('player.grounded && player.y===298'), true, 'the tree gate platform is reachable without restored abilities');
seedQuest.key('KeyD'); for(let i=0;i<40 && seedQuest.run('player.x')<450;i++) seedQuest.run('update()'); seedQuest.keyup('KeyD');
seedQuest.run('player.vx=0'); seedQuest.key('KeyE'); seedQuest.run('update();draw();mapOpen=true;draw();mapOpen=false');
assert.equal(seedQuest.run('room===28 && visitedRooms[28]'), true, 'the grown gate leads to the next area');
assert.ok(seedQuest.labels.includes('樹根之路 · 新旅程的入口'));
seedQuest.run('player.x=0;player.y=443;player.vx=0;player.grounded=true'); seedQuest.key('KeyE'); seedQuest.run('update()');
assert.equal(seedQuest.run('room===12 && forestSeedPlanted'), true, 'the new area connects back to the forest');
const plantedReload = createGame(seedQuest.storageData);
assert.equal(plantedReload.run('forestSeedPlanted && !forestSeedOwned && visitedRooms[28]'), true, 'planted gate and new area discovery persist');
const legacySeed = createGame({'steam-city-progress-v1': JSON.stringify({forestBossDefeated:true})});
assert.equal(legacySeed.run('forestSeedOwned && !forestSeedPlanted'), true, 'previous boss victories receive the seed');

const oldPlantedSave = createGame({'steam-city-progress-v1': JSON.stringify({postFall:true, familyStage:8, forestSeedPlanted:true, forestCheckpoint:true, activeCheckpoint:'forest'})});
assert.equal(oldPlantedSave.run('room===12 && farewellStage===1 && farewellActive()'), true, 'older planted saves receive the new farewell');

// Important Gear 1 and the seed are awarded together and restore only the dash.
const gearQuest = createGame();
gearQuest.run('postFall=true;familyStage=8;changeRoom(27);toolAmmo=0;bossIntroTimer=0;player.x=600;player.y=443;player.grounded=true;player.facing=1;boss.x=650;boss.health=1;boss.state="recover";boss.timer=80;attackCooldown=0;invulnerability=99999');
gearQuest.key('ShiftLeft'); gearQuest.run('update()');
assert.equal(gearQuest.run('dashTimer===0 && !importantGear1'), true, 'dash remains damaged before obtaining the gear');
gearQuest.attack(); gearQuest.run('update()');
assert.equal(gearQuest.run('forestBossDefeated && importantGear1 && forestSeedOwned'), true, 'boss victory awards both key gear and seed');
assert.ok(gearQuest.run('logMessage').includes('重要齒輪 1'), 'the victory message names the reward');
gearQuest.key('ShiftLeft'); gearQuest.run('update()');
assert.ok(gearQuest.run('dashTimer>0 && player.vx>0'), 'the key gear restores the normal dash');
gearQuest.run('dashTimer=0;player.x=0;player.y=250;player.vy=1;player.grounded=false;coyoteTime=0;wallJumpLock=0'); gearQuest.key('Space'); gearQuest.run('update()');
assert.equal(gearQuest.run('player.vy>0 && wallJumpLock===0 && !doubleJumpUnlocked'), true, 'other damaged movement abilities remain unavailable');
gearQuest.key('KeyF'); gearQuest.run('update()');
assert.equal(gearQuest.run('!toolProjectile.active && toolAmmo===0'), true, 'the key gear does not restore damaged tools');
const gearReload = createGame(gearQuest.storageData);
assert.equal(gearReload.run('importantGear1 && forestSeedOwned'), true, 'gear and seed survive reload');
gearReload.key('ShiftLeft'); gearReload.run('update()');
assert.ok(gearReload.run('dashTimer>0'), 'dash remains available after reload');
gearReload.run('gameOver=true;resetGame();respawnTimer=0'); gearReload.key('ShiftLeft'); gearReload.run('update()');
assert.ok(gearReload.run('importantGear1 && dashTimer>0'), 'death does not remove the key gear');
gearReload.buttons['#restart-button']._click();
assert.equal(gearReload.run('!importantGear1 && !forestBossDefeated'), true, 'a new game clears the key gear');
const legacyGear = createGame({'steam-city-progress-v1': JSON.stringify({postFall:true,forestBossDefeated:true})});
assert.equal(legacyGear.run('importantGear1 && forestSeedOwned'), true, 'old forest boss victories receive both rewards');

// After visiting the next area, returning to town triggers an excited reunion.
const reunion = createGame();
reunion.run('postFall=true;familyStage=8;forestSeedPlanted=true;farewellStage=5;visitedRooms[28]=true;changeRoom(12);player.x=exitDoor.x;player.y=443;player.vx=0;player.grounded=true;invulnerability=99999');
reunion.key('KeyE'); reunion.run('update();draw()');
assert.equal(reunion.run('room===10 && reunionStage===1 && reunionActive()'), true, 'returning to town begins the reunion');
assert.ok(reunion.labels.some(label => label.includes('你回來了')));
const reunionX = reunion.run('player.x'); reunion.key('KeyD'); reunion.run('update()');
assert.equal(reunion.run('player.x'), reunionX, 'the reunion dialogue pauses movement');
reunion.key('KeyE'); reunion.run('draw()');
assert.ok(reunion.labels.some(label => label.includes('小心跌倒')), 'the protagonist shows quiet concern');
const reunionReload = createGame(reunion.storageData);
assert.equal(reunionReload.run('room===10 && reunionStage===2 && reunionActive()'), true, 'unfinished reunion resumes in town after reload');
for (let i=0; i<3; i++) reunion.key('KeyE');
assert.equal(reunion.run('reunionStage===5 && !reunionActive()'), true, 'the reunion finishes and restores control');
reunion.key('KeyA'); reunion.run('update()');
assert.notEqual(reunion.run('player.x'), reunionX, 'movement works after the reunion');
reunion.run('changeRoom(9);changeRoom(10)');
assert.equal(reunion.run('reunionStage===5 && !reunionActive()'), true, 'the reunion does not replay on later town visits');
const noEarlyReunion = createGame();
noEarlyReunion.run('postFall=true;familyStage=8;changeRoom(10)');
assert.equal(noEarlyReunion.run('reunionStage'), 0, 'the reunion does not trigger before reaching the next area');

// Region 3 is a connected set of plains and hunter paths, with a dash-gated canyon.
const wildRoute = createGame();
wildRoute.run('postFall=true;familyStage=8;importantGear1=true;forestSeedPlanted=true;farewellStage=5;changeRoom(28);invulnerability=99999');
assert.equal(wildRoute.run('wildZones.length'),6);
for (let expected=28;expected<=32;expected++) {
  assert.equal(wildRoute.run('room'),expected);
  assert.equal(wildRoute.run('wildEnemies.every(foe=>foe.irradiated)'),true,'all region 3 enemies are irradiated');
  wildRoute.run('draw();mapOpen=true;draw();mapOpen=false;wildEnemies.forEach(foe=>foe.health=0)');
  wildRoute.key('KeyD'); let flight=0;
  for(let tick=0;tick<650 && wildRoute.run('player.x')<880;tick++) {
    if(flight && wildRoute.run('player.grounded')){wildRoute.keyup('Space');flight=0;}
    const nearGap=wildRoute.run(`(() => {
      if(!player.grounded || player.y+player.h!==485)return false;
      const floor=roomPlatforms[room].find(p=>p.y===485 && player.x+player.w>p.x && player.x<p.x+p.w);
      return !!floor && floor.x+floor.w<960 && player.x>=floor.x+floor.w-22;
    })()`);
    if(!flight && nearGap){wildRoute.key('Space');flight=1;}
    if(flight){if(expected===30 && flight===7)wildRoute.key('ShiftLeft');flight++;}
    wildRoute.run('update()');
  }
  wildRoute.keyup('KeyD');wildRoute.keyup('Space');wildRoute.keyup('ShiftLeft');
  assert.ok(wildRoute.run('player.x')>=880,`region 3 room ${expected} is traversable`);
  wildRoute.key('KeyE');wildRoute.run('update()');
}
assert.equal(wildRoute.run('room===33 && gauntletWave===1'),true,'the hunter path leads to the gauntlet');

// The optional down-slash course can be completed with three timed sword bounces.
const pogoCourse=createGame();pogoCourse.run('postFall=true;importantGear1=true;familyStage=8;changeRoom(34);invulnerability=99999');
pogoCourse.key('KeyD');for(let i=0;i<40 && pogoCourse.run('player.x')<125;i++)pogoCourse.run('update()');
pogoCourse.key('Space');pogoCourse.key('KeyS');let pogoBounces=0;
for(let tick=0;tick<250 && !pogoCourse.run('wildPogoFinished');tick++) {
  if(pogoCourse.run('attackCooldown===0 && wildPogoTargets.some(t=>player.y+player.h<=t.y+t.h && overlaps({x:player.x+2,y:player.y+player.h,w:26,h:48},t))')){pogoCourse.attack();pogoBounces++;}
  pogoCourse.run('update()');
}
assert.equal(pogoCourse.run('wildPogoFinished && wildPogoRewardClaimed && money===15'),true,'the down-slash course awards its first completion');
assert.equal(pogoBounces,3,'the course uses all three down-slash targets');
pogoCourse.run('update();update()');assert.equal(pogoCourse.run('money'),15,'standing at the goal does not duplicate the reward');
assert.equal(createGame(pogoCourse.storageData).run('wildPogoRewardClaimed'),true,'the course reward persists');
pogoCourse.key('KeyT');assert.equal(pogoCourse.run('player.x===70 && !wildPogoFinished'),true,'T retries the course');
pogoCourse.run('player.x=400;player.y=650;update()');assert.equal(pogoCourse.run('player.x===70 && health===3'),true,'a missed jump restarts without life loss');

// The gauntlet locks its exit and sends one, two, then three infected hunters.
const gauntlet=createGame();gauntlet.run('postFall=true;importantGear1=true;familyStage=8;changeRoom(33);invulnerability=99999');
gauntlet.run('player.x=0;player.y=443;player.vx=0');gauntlet.key('KeyE');gauntlet.run('update()');
assert.equal(gauntlet.run('room'),33,'the active gauntlet exit is locked');
for(let wave=1;wave<=3;wave++) {
  gauntlet.run('for(let i=0;i<95 && gauntletWait>0;i++)update()');
  assert.equal(gauntlet.run('wildEnemies.filter(foe=>foe.health>0).length'),wave,`wave ${wave} has the expected enemy count`);
  for(let foeIndex=0;foeIndex<wave;foeIndex++) {
    gauntlet.run(`{wildEnemies.forEach(e=>{e.state='recover';e.timer=999;e.shot.active=false});const testFoe=wildEnemies[${foeIndex}];testFoe.health=1;player.x=testFoe.x-45;player.y=testFoe.y;player.vx=0;player.vy=0;player.facing=1;attackCooldown=0;keys.clear()}`);
    gauntlet.attack();gauntlet.run('update()');
    assert.equal(gauntlet.run(`wildEnemies[${foeIndex}].health`),0,'the sword can defeat each hunter');
  }
  gauntlet.run('update()');
}
assert.equal(gauntlet.run('wildGauntletCleared'),true,'all three waves clear the gauntlet');
const gauntletBalance=gauntlet.run('money');gauntlet.run('changeRoom(32);changeRoom(33);update()');
assert.equal(gauntlet.run('money'),gauntletBalance,'re-entry does not duplicate the clear reward');
assert.equal(createGame(gauntlet.storageData).run('wildGauntletCleared'),true,'gauntlet completion persists');
gauntlet.run('player.x=0;player.y=443;player.vx=0');gauntlet.key('KeyE');gauntlet.run('update()');
assert.equal(gauntlet.run('room'),32,'the exit opens after all waves');

// Hunters telegraph their ranged attack, and the camp joins the existing travel network.
const wildCombat=createGame();wildCombat.run('postFall=true;familyStage=8;importantGear1=true;changeRoom(28);wildEnemies[0].health=0;wildEnemies[1].cooldown=0;wildEnemies[1].x=680;player.x=550;player.y=443;player.vx=0;player.grounded=true;invulnerability=99999;update()');
assert.equal(wildCombat.run('wildEnemies[1].state'),'warning','the infected archer telegraphs its shot');
wildCombat.run('for(let i=0;i<55;i++)update()');assert.equal(wildCombat.run('wildEnemies[1].shot.active'),true,'the archer fires after warning');
wildCombat.run('changeRoom(32);player.x=wildCheckpoint.x;player.y=443;player.vx=0;player.grounded=true;health=1;update()');
assert.equal(wildCombat.run('health===3 && wildCheckpoint.activated && activeCheckpoint==="wild" && wildEnemies.length===0'),true,'camp is a safe rest station');
assert.equal(createGame(wildCombat.storageData).run('room===32 && wildCheckpoint.activated && importantGear1'),true,'camp is a saved respawn point');
wildCombat.run('townCheckpoint.activated=true');wildCombat.key('KeyG');wildCombat.key('Digit4');wildCombat.run('for(let i=0;i<RESPAWN_DURATION;i++)update()');
wildCombat.key('KeyG');wildCombat.key('Digit6');
assert.equal(wildCombat.run('room===32 && activeCheckpoint==="wild"'),true,'option six returns to the hunter camp');

// The canyon can also be crossed on the return journey with the repaired dash.
const returnCanyon=createGame();returnCanyon.run('postFall=true;importantGear1=true;familyStage=8;changeRoom(30);wildEnemies.forEach(foe=>foe.health=0);player.x=820;player.y=443;player.grounded=true;invulnerability=99999');
returnCanyon.key('KeyA');let returnFlight=0;
for(let tick=0;tick<500 && returnCanyon.run('player.x')>50;tick++){
  if(returnFlight && returnCanyon.run('player.grounded')){returnCanyon.keyup('Space');returnFlight=0;}
  if(!returnFlight && returnCanyon.run('player.grounded && player.x<=563 && player.x>350')){returnCanyon.key('Space');returnFlight=1;}
  if(returnFlight){if(returnFlight===7)returnCanyon.key('ShiftLeft');returnFlight++;}
  returnCanyon.run('update()');
}
returnCanyon.keyup('KeyA');returnCanyon.keyup('Space');
assert.ok(returnCanyon.run('player.x')<=50,'the dash canyon has a traversable return route');

// The shared tool projectile can damage irradiated enemies independently of sword combat.
const wildTool=createGame();wildTool.run('changeRoom(28);wildEnemies[0].state="recover";wildEnemies[0].timer=999;wildEnemies[0].x=350;wildEnemies[1].health=0;player.x=275;player.y=443;player.facing=1;player.vx=0;toolAmmo=4;invulnerability=99999');
wildTool.key('KeyF');wildTool.run('for(let i=0;i<12;i++)update()');
assert.equal(wildTool.run('wildEnemies[0].health'),wildTool.run('wildEnemies[0].maxHealth-1'),'a tool hit damages a region 3 enemy');

// Altar 1 is reachable by a normal jump and grants its permanent reward once.
const altar=createGame();
altar.run('postFall=true;familyStage=8;changeRoom(29);wildEnemies.forEach(e=>e.health=0);player.x=210;player.y=443;player.grounded=true;invulnerability=99999');
altar.key('Space');altar.run('for(let i=0;i<65;i++)update()');altar.keyup('Space');
assert.equal(altar.run('player.grounded && player.y===363'),true,'a basic jump reaches altar 1');
altar.key('KeyE');altar.run('update();draw()');
assert.equal(altar.run('altar1Claimed && health===4 && playerMaxHealth()===4'),true,'the altar grants one maximum life and heals');
altar.key('KeyE');altar.run('update()');
assert.equal(altar.run('playerMaxHealth()'),4,'repeated interaction cannot stack the reward');
altar.run('changeRoom(32);player.x=wildCheckpoint.x;player.y=443;player.grounded=true;health=1;update()');
assert.equal(altar.run('health'),4,'rest stations restore the new health maximum');
const altarReload=createGame(altar.storageData);
assert.equal(altarReload.run('altar1Claimed && health===4'),true,'the altar reward survives reload');
altar.run('health=3;steam=3');altar.key('KeyQ');altar.run('for(let i=0;i<HEAL_DURATION;i++)update()');
assert.equal(altar.run('health===4 && steam===0'),true,'steam repair heals the fourth life');
altarReload.buttons['#restart-button']._click();
assert.equal(altarReload.run('!altar1Claimed && health===3'),true,'a new game clears the altar reward');

// The iron-chain spear follows facing, pierces, and damages each target only once.
const spear=createGame();
spear.run('postFall=true;familyStage=8;changeRoom(28);wildEnemies.forEach(e=>e.health=0);steam=3');
spear.key('KeyV');spear.run('update()');
assert.equal(spear.run('!ironSpear.active && steam===3'),true,'the spear is locked before the altar');
spear.run('altar1Claimed=true;player.x=260;player.y=443;player.grounded=true;player.facing=1;invulnerability=99999;wildEnemies.forEach((e,i)=>{e.x=350+i*100;e.y=445;e.health=5;e.state="recover";e.timer=999;e.shot.active=false})');
spear.key('KeyV');spear.run('update()');
assert.equal(spear.run('ironSpear.active && ironSpear.vx===14 && steam===1'),true,'right-facing cast costs two steam');
spear.run('for(let i=0;i<35;i++)update();draw()');
assert.equal(spear.run('wildEnemies.every(e=>e.health===2)'),true,'a single cast pierces enemies for three damage without repeat hits');
spear.run('resetIronSpear();player.facing=-1;steam=3');spear.key('KeyV');spear.run('update()');
assert.equal(spear.run('ironSpear.active && ironSpear.vx===-14 && ironSpear.x<player.x'),true,'left-facing cast travels left');
const spearX=spear.run('ironSpear.x');spear.key('Tab');spear.run('update()');
assert.equal(spear.run('ironSpear.x'),spearX,'the map pauses the projectile');spear.key('Tab');
spear.run('changeRoom(29)');assert.equal(spear.run('ironSpear.active'),false,'changing rooms clears the chain spear');
spear.run('steam=1');spear.key('KeyV');spear.run('update()');
assert.equal(spear.run('!ironSpear.active && steam===1'),true,'insufficient steam cannot cast');
spear.run('changeRoom(34);steam=3');spear.key('KeyV');spear.run('update()');spear.key('KeyT');
assert.equal(spear.run('ironSpear.active'),false,'retrying the pogo course clears the projectile');

// The former coworker has a dedicated arena, dialogue, telegraphs and a persistent victory.
const coworker=createGame();
coworker.run('postFall=true;familyStage=8;importantGear1=true;wildGauntletCleared=true;changeRoom(33);player.x=door.x;player.y=443;player.grounded=true');
coworker.key('KeyE');coworker.run('update();draw()');
assert.equal(coworker.run('room===35 && duelIntroActive() && duelist.irradiated'),true,'the cleared gauntlet leads to the infected coworker arena');
const introX=coworker.run('player.x');coworker.key('KeyD');coworker.run('update()');
assert.equal(coworker.run('player.x'),introX,'the reunion dialogue pauses movement');
for(let i=0;i<4;i++)coworker.key('KeyE');
assert.equal(coworker.run('duelistActive()'),true,'the fight starts after the reunion dialogue');
coworker.run('invulnerability=99999;player.x=0;player.y=443;player.vx=0');coworker.key('KeyE');coworker.run('update()');
assert.equal(coworker.run('room'),35,'the arena exit stays locked during the fight');
coworker.run('duelist.timer=1;update()');assert.equal(coworker.run('duelist.state'),'warning','the thrust has a visible warning');
coworker.run('for(let i=0;i<48;i++)update()');assert.equal(coworker.run('duelist.state'),'thrust');
const thrustX=coworker.run('duelist.x');coworker.run('update()');assert.ok(coworker.run('duelist.x')<thrustX,'the thrust moves toward the player');
coworker.run('duelist.state="warning";duelist.move="leap";duelist.timer=1;update();update()');
assert.ok(coworker.run('duelist.y')<431,'the aerial attack leaves the ground');
coworker.run('for(let i=0;i<50;i++)update()');assert.equal(coworker.run('duelist.y'),431,'the aerial attack lands');
coworker.run('duelist.x=650;duelist.state="guard";duelist.timer=999;player.x=600;player.y=443;player.facing=1;player.vx=0;player.grounded=true;attackCooldown=0');
coworker.attack();coworker.run('update()');
assert.equal(coworker.run('duelist.health===duelist.maxHealth && duelist.state==="counterTell"'),true,'a guarded melee hit triggers a counter instead of damage');
coworker.run('duelist.state="guard";duelist.timer=999;altar1Claimed=true;steam=3');coworker.key('KeyV');coworker.run('for(let i=0;i<4;i++)update()');
assert.equal(coworker.run('duelist.health===duelist.maxHealth-3 && duelist.state==="recover" && steam===1'),true,'the iron spear breaks guard and deals three damage');
coworker.run('resetIronSpear();duelist.health=1;duelist.x=650;duelist.y=431;duelist.state="recover";duelist.timer=999;player.x=600;player.y=443;player.facing=1;player.vx=0;attackCooldown=0');
coworker.attack();coworker.run('update();draw()');
assert.equal(coworker.run('duelistDefeated && !duelistActive() && duelist.health===0 && dockFallPending'),true,'winning stops the coworker and schedules the collapse');
assert.equal(createGame(coworker.storageData).run('duelistDefeated'),true,'the boss victory persists');
coworker.run('player.x=0;player.y=443;player.vx=0');coworker.key('KeyE');coworker.run('update()');
assert.equal(coworker.run('room===35 && dockFallTick===1'),true,'victory starts the collapse instead of allowing an early exit');
const collapseMoney=coworker.run('money');
coworker.key('Escape');coworker.run('update()');assert.equal(coworker.run('dockFallTick'),1,'the collapse can be paused');coworker.key('Escape');
coworker.key('KeyV');coworker.attack();coworker.key('KeyD');coworker.run('for(let i=0;i<90;i++)update();draw()');
assert.equal(coworker.run('!ironSpear.active && !attackQueued && player.x===0'),true,'combat and movement are locked during the fall');
const interruptedFall=createGame(coworker.storageData);interruptedFall.run('update()');
assert.equal(interruptedFall.run('room===35 && dockFallTick===1'),true,'reloading an unfinished fall resumes the transition');
coworker.run('for(let i=0;i<100;i++)update();draw()');
assert.equal(coworker.run('room===36 && dockEntered && !dockFallPending && dockArrivalActive() && dockCheckpoint.activated && activeCheckpoint==="dock"'),true,'both characters land at the region 4 safe station');
assert.equal(coworker.run('money'),collapseMoney,'the transition keeps the boss reward');
assert.ok(coworker.labels.some(text=>text.includes('下面竟然還有一座工廠')),'arrival includes the coworker dialogue');
const arrivalReload=createGame(coworker.storageData);
assert.equal(arrivalReload.run('room===36 && dockArrivalActive()'),true,'unfinished arrival dialogue survives reload');
for(let i=0;i<3;i++)coworker.key('KeyE');
coworker.run('player.x=505;player.y=443;player.vx=0');coworker.key('KeyE');coworker.run('update()');
assert.ok(coworker.run('logMessage').includes('等你'),'the coworker remains in the safe landing room');
coworker.run('gameOver=true;resetGame();respawnTimer=0');
assert.equal(coworker.run('room===36 && !dockArrivalActive() && dockFallTick===-1'),true,'death respawns in region 4 without replaying the fall');
coworker.run('player.x=0;player.y=443;player.vx=0');coworker.key('KeyE');coworker.run('update()');
assert.equal(coworker.run('room'),36,'the collapsed entrance cannot lead back to the boss');

// The furnace region has infected enemies, readable hazards and a reversible route.
const docks=createGame(coworker.storageData);
docks.run('changeRoom(37);invulnerability=99999');
assert.equal(docks.run('wildEnemies.length===3 && wildEnemies.every(e=>e.irradiated)'),true,'region 4 retains radiation on all enemies');
docks.run('wildEnemies.forEach(e=>{e.state="recover";e.timer=9999});wildEnemies[0].x=520;player.x=475;player.y=443;player.facing=1;player.grounded=true;attackCooldown=0');
docks.attack();docks.run('update()');assert.equal(docks.run('wildEnemies[0].health'),3,'the sword damages the infected foundry worker');
docks.run('wildEnemies.forEach(e=>e.health=0);wildTicks=110;draw()');
assert.ok(docks.labels.includes('爐口即將噴發'),'the furnace vent has a visible warning');
docks.run('health=4;invulnerability=0;wildTicks=134;player.x=565;player.y=443;player.vx=0;update()');
assert.equal(docks.run('health'),3,'the active furnace jet deals damage');
docks.run('invulnerability=0;dashTimer=0;player.x=350;player.y=470;player.vy=3;update()');
assert.equal(docks.run('health===2 && player.x===70 && player.y===443'),true,'lava deals one hit and rescues to a safe bank');

// Traverse the molten bridge using normal movement and jumps.
docks.run('changeRoom(37);wildEnemies.forEach(e=>e.health=0);invulnerability=99999');
docks.key('KeyD');let dockFlight=0;
for(let tick=0;tick<500 && docks.run('player.x')<885;tick++){
  if(dockFlight&&docks.run('player.grounded')){docks.keyup('Space');dockFlight=0;}
  if(!dockFlight&&docks.run('player.grounded && ((player.x>=270&&player.x<430)||(player.x>=600&&player.x<750))')){docks.key('Space');dockFlight=1;}
  if(dockFlight)dockFlight++;
  docks.run('update()');
}
docks.keyup('KeyD');docks.keyup('Space');assert.ok(docks.run('player.x')>=885,'the furnace bridge is traversable');
docks.key('KeyE');docks.run('update()');assert.equal(docks.run('room'),38);
docks.run('let testDockRescues=0;const originalDockRescue=dockLavaRescue;dockLavaRescue=()=>{const rescued=originalDockRescue();if(rescued)testDockRescues++;return rescued;}');

function dockWalkTo(target){
  const right=docks.run('player.x')<target,code=right?'KeyD':'KeyA';docks.key(code);
  for(let i=0;i<200&&(right?docks.run('player.x')<target:docks.run('player.x')>target);i++)docks.run('update()');
  docks.keyup(code);docks.run('player.vx=0');
}
function dockJumpTo(target,dash=false){
  if(dash)docks.run('for(let i=0;i<65&&dashCooldown>0;i++)update()');
  const right=docks.run('player.x')<target,code=right?'KeyD':'KeyA';
  docks.key('Space');if(Math.abs(docks.run('player.x')-target)>5)docks.key(code);
  for(let i=0;i<100;i++){
    if(dash&&i===7)docks.key('ShiftLeft');
    if(right?docks.run('player.x')>=target:docks.run('player.x')<=target){docks.keyup(code);docks.run('player.vx=0');}
    docks.run('update()');if(i>3&&docks.run('player.grounded'))break;
  }
  docks.keyup('Space');docks.keyup(code);docks.keyup('ShiftLeft');docks.run('player.vx=0');
}
docks.run('wildEnemies.forEach(e=>e.health=0)');
dockWalkTo(240);dockJumpTo(docks.run('player.x'));
assert.equal(docks.run('player.y'),363,'the first shaft ledge is reachable with a basic jump');
dockWalkTo(305);dockJumpTo(435);
assert.equal(docks.run('player.y'),288,'the second shaft ledge is reachable without wall jump');
dockJumpTo(620,true);
assert.equal(docks.run('player.grounded && player.x>580 && player.x<695'),true,'a jump and dash reach the chain platform');
dockJumpTo(755);
assert.equal(docks.run('player.y'),303,'the lift route reaches the exit ledge');
dockWalkTo(885);docks.key('KeyE');docks.run('update()');assert.equal(docks.run('room'),39,'the shaft is traversable with the restored dash');
docks.run('changeRoom(38);wildEnemies.forEach(e=>e.health=0)');
dockJumpTo(docks.run('player.x'));assert.equal(docks.run('player.y'),363,'the right bank has a reachable return step');
dockJumpTo(755);assert.equal(docks.run('player.y'),303,'the return step reaches the high ledge');
dockJumpTo(620,true);assert.equal(docks.run('player.grounded && player.x>580 && player.x<695'),true,'the return jump reaches the lift');
dockJumpTo(435,true);assert.equal(docks.run('player.y'),288,'the return jump reaches the center ledge');
dockJumpTo(305);dockWalkTo(200);dockWalkTo(25);
docks.key('KeyE');docks.run('update()');assert.equal(docks.run('room'),37,'the shaft can be traversed on the return journey');
assert.equal(docks.run('testDockRescues'),0,'both shaft routes finish without a lava reset');
docks.run('changeRoom(38);wildEnemies.forEach(e=>e.health=0)');

// Boarding the chain lift carries the player vertically without clipping.
docks.run('wildEnemies.forEach(e=>e.health=0);{const p=roomPlatforms[38].find(p=>p.dockLift);player.x=p.x+30;player.y=p.y-player.h;player.vx=0;player.vy=0;player.grounded=true;}');
const liftStart=docks.run('player.y');docks.run('for(let i=0;i<35;i++)update()');
assert.ok(docks.run('player.y')<liftStart-35,'the chain platform carries a standing player upward');
assert.equal(docks.run('player.grounded'),true,'the player stays grounded on the lift');

// Region 4 enemies have their own hammer wave, lobbed slag and vertical beam.
const foundryFoes=createGame(coworker.storageData);
for(let type=0;type<3;type++){
  foundryFoes.run(`changeRoom(37);invulnerability=99999;wildEnemies.forEach(e=>e.health=0);{const foe=wildEnemies[${type===0?0:type===1?1:2}];foe.health=foe.maxHealth;foe.state='patrol';foe.cooldown=0;player.x=foe.x-60;player.y=443;player.vx=0;player.grounded=true;}update();draw()`);
  assert.equal(foundryFoes.run(`wildEnemies[${type}].state`),'warning',`foundry enemy ${type} telegraphs its attack`);
  foundryFoes.run(`for(let i=0;i<${type===0?48:type===1?65:70};i++)update()`);
  assert.equal(foundryFoes.run(`wildEnemies[${type}].shot.kind`),['shock','slag','beam'][type],'each enemy uses a distinct attack');
  if(type===0){const waveX=foundryFoes.run('wildEnemies[0].shot.x');foundryFoes.run('update()');assert.ok(foundryFoes.run('wildEnemies[0].shot.x')<waveX,'hammer shock travels along the floor');}
  if(type===1){assert.ok(foundryFoes.run('wildEnemies[1].shot.vy')<0,'slag starts on an upward arc');foundryFoes.run('for(let i=0;i<65;i++)update()');assert.equal(foundryFoes.run('wildEnemies[1].shot.kind'),'burn','slag leaves a temporary burning patch');}
  if(type===2){assert.equal(foundryFoes.run('wildEnemies[2].shot.w===24 && wildEnemies[2].shot.h>100'),true,'the drone fires a narrow vertical heat beam');foundryFoes.run('for(let i=0;i<30;i++)update()');assert.equal(foundryFoes.run('wildEnemies[2].shot.active'),false,'the beam ends after its attack window');}
}

// The power lever enables a two-way shortcut, saved independently of the fall.
docks.run('changeRoom(39);wildEnemies.forEach(e=>e.health=0);player.x=door.x;player.y=443;player.vx=0');docks.key('KeyE');docks.run('update()');
assert.equal(docks.run('room===39 && !dockShortcut'),true,'the return lift needs power');
docks.run('player.x=dockLever.x;player.y=443;player.vx=0');docks.key('KeyE');docks.run('update()');
assert.equal(docks.run('dockShortcut'),true,'the pump room lever powers the shortcut');
docks.run('player.x=door.x;player.y=443;player.vx=0');docks.key('KeyE');docks.run('update()');
assert.equal(docks.run('room===35 && !duelistActive() && !duelIntroActive() && dockFallTick===-1'),true,'the return lift reaches the cleared arena without another collapse');
docks.run('player.x=door.x;player.y=443;player.vx=0');docks.key('KeyE');docks.run('update()');assert.equal(docks.run('room'),39,'the powered lift works in both directions');
assert.equal(createGame(docks.storageData).run('dockShortcut && dockEntered'),true,'the shortcut persists after reload');
docks.run('changeRoom(36);player.x=dockCheckpoint.x;player.y=443;wildCheckpoint.activated=true;player.vx=0');docks.key('KeyG');docks.key('Digit6');docks.run('respawnTimer=0');
docks.key('KeyG');docks.key('Digit7');assert.equal(docks.run('room===36 && activeCheckpoint==="dock"'),true,'the seventh travel option returns to region 4');
docks.run('respawnTimer=0;mapOpen=true;draw();mapOpen=false;travelOpen=true;draw();travelOpen=false');
assert.ok(docks.labels.includes('區域 4 · 地下熔塢'),'region 4 has its own map');
assert.equal(createGame({'steam-city-progress-v1':JSON.stringify({postFall:true,familyStage:8,duelistDefeated:true})}).run('room===35 && dockFallPending'),true,'older boss victories receive the new story transition');
docks.buttons['#restart-button']._click();assert.equal(docks.run('!dockEntered && !dockShortcut && !dockCheckpoint.activated && dockFallTick===-1'),true,'new game clears region 4 progression');

// Quest 1 connects the new smith, a dedicated boss arena, and a rescued merchant.
function foundryGame(){const g=createGame();g.run('postFall=true;familyStage=8;duelistDefeated=true;dockEntered=true;dockArrivalStage=4;dockCheckpoint.activated=true;activeCheckpoint="dock";importantGear1=true;altar1Claimed=true;changeRoom(36);invulnerability=99999');return g;}
const smith=foundryGame();
smith.run('changeRoom(39);wildEnemies.forEach(e=>e.health=0);player.x=assistantGate.x;player.y=293;player.grounded=true');smith.key('KeyE');smith.run('update()');
assert.equal(smith.run('room===39 && smithQuestStage===0'),true,'the assistant arena requires the smith quest');
smith.run('changeRoom(36);player.x=blacksmith.x;player.y=443;player.vx=0');smith.key('KeyE');smith.run('update();journalOpen=true;draw();journalOpen=false');
assert.equal(smith.run('smithQuestStage'),1,'the smith gives quest 1');
assert.ok(smith.labels.includes('任務 1：尋找被感染的助手'),'the journal records the quest');
assert.equal(createGame(smith.storageData).run('smithQuestStage'),1,'the accepted quest persists');
smith.run('changeRoom(39);wildEnemies.forEach(e=>e.health=0);player.x=230;player.y=443;player.grounded=true;player.vx=0');
smith.key('Space');smith.run('for(let i=0;i<55;i++)update()');smith.keyup('Space');assert.equal(smith.run('player.y'),363);
smith.key('KeyD');for(let i=0;i<25&&smith.run('player.x')<275;i++)smith.run('update()');smith.keyup('KeyD');smith.run('player.vx=0');
smith.key('Space');smith.key('KeyD');for(let i=0;i<70;i++){if(smith.run('player.x')>=440){smith.keyup('KeyD');smith.run('player.vx=0');}smith.run('update()');if(i>5&&smith.run('player.grounded'))break;}smith.keyup('Space');smith.keyup('KeyD');
assert.equal(smith.run('player.y'),293,'ordinary jumps reach the assistant entrance');
smith.key('KeyD');for(let i=0;i<20&&smith.run('player.x')<440;i++)smith.run('update()');smith.keyup('KeyD');smith.run('player.vx=0');
smith.key('KeyE');smith.run('update();draw()');assert.equal(smith.run('room===40 && smithQuestStage===2 && assistantIntroActive()'),true,'the assistant has a dedicated boss room and introduction');
const introStart=smith.run('player.x');smith.key('KeyD');smith.run('update()');assert.equal(smith.run('player.x'),introStart,'the introduction pauses movement');
for(let i=0;i<3;i++)smith.key('KeyE');assert.equal(smith.run('assistantActive()'),true);
smith.run('player.x=0;player.y=443');smith.key('KeyE');smith.run('update()');assert.equal(smith.run('room'),40,'the arena door locks during combat');
smith.run('assistantBoss.timer=1;update()');assert.equal(smith.run('assistantBoss.state'),'burrow','the trap attack starts by burrowing');
smith.run('player.x=615;player.y=443;player.facing=1;attackCooldown=0');smith.attack();smith.run('update()');
assert.equal(smith.run('assistantBoss.health'),smith.run('assistantBoss.maxHealth'),'the buried assistant cannot be hit');
smith.run('while(assistantBoss.state==="burrow")update();draw()');assert.equal(smith.run('assistantBoss.state'),'eruptionTell','emergence has a fixed dust warning');
smith.run('for(let i=0;i<56;i++)update()');assert.equal(smith.run('assistantTraps.length'),2,'phase one throws two delayed gear traps');
smith.run('assistantBoss.state="recover";assistantBoss.timer=999;{const t=assistantTraps.find(t=>t.cy===451);player.x=t.cx-15;player.y=443;}invulnerability=0;health=4;player.vx=0;update()');
assert.equal(smith.run('health'),4,'unarmed traps give the player time to react');
smith.run('for(let i=0;i<50;i++)update()');assert.equal(smith.run('health'),3,'expanded traps damage the player');
smith.run('invulnerability=99999;{const t=assistantTraps.find(t=>t.cy===451);player.x=t.cx-60;player.y=443;}player.facing=1;attackCooldown=0;steam=0');smith.attack();smith.run('update()');
assert.equal(smith.run('assistantTraps.some(t=>t.cy===451&&t.health>0)'),false,'the sword clears an armed trap');
assert.equal(smith.run('steam'),0,'destroying traps cannot farm repair steam');
smith.run('assistantTraps.length=0;assistantBoss.state="warning";assistantBoss.move="slide";assistantBoss.timer=1;assistantBoss.x=250;assistantBoss.direction=1;update();update()');
assert.equal(smith.run('assistantBoss.state==="remoteSaw" && assistantBoss.x===250 && assistantSpikes.length===2'),true,'the assistant deploys two remote saws while staying in place');
smith.run('for(let i=0;i<90;i++)update()');assert.equal(smith.run('assistantBoss.h'),66,'remote deployment preserves the normal body hitbox');
smith.run('assistantSpikes.length=0;assistantBoss.state="warning";assistantBoss.move="spikes";assistantBoss.timer=1;assistantBoss.x=750;player.x=450;player.y=443;player.vx=0;invulnerability=0;health=4;update();draw()');
assert.equal(smith.run('assistantSpikes.length===3 && assistantSpikes.every(s=>!s.active)'),true,'all three floor spikes have a warning');
assert.equal(smith.run('health'),4);smith.run('for(let i=0;i<72;i++)update()');assert.ok(smith.run('health')<4,'the spikes deal damage when they emerge');
smith.run('invulnerability=99999;assistantSpikes.length=0;assistantBoss.state="recover";assistantBoss.timer=999;assistantBoss.health=assistantBoss.maxHealth/2+1;assistantBoss.phase=1;assistantBoss.x=650;assistantBoss.y=419;player.x=600;player.y=443;player.facing=1;player.vx=0;attackCooldown=0');smith.attack();smith.run('update()');
assert.equal(smith.run('assistantBoss.phase===2 && assistantBoss.health===assistantBoss.maxHealth/2'),true,'half health activates phase two');
smith.run('assistantTraps.length=0;assistantBoss.state="throw";assistantBoss.throwTimer=1;assistantBoss.y=350;assistantBoss.vy=-1;update()');assert.equal(smith.run('assistantTraps.length'),3,'phase two throws three traps');
smith.run('assistantTraps.length=0;assistantBoss.state="recover";assistantBoss.timer=999;assistantBoss.x=650;assistantBoss.y=419;player.x=560;player.y=443;player.facing=1;steam=3;resetIronSpear()');smith.key('KeyV');smith.run('for(let i=0;i<7;i++)update()');
assert.equal(smith.run('assistantBoss.health'),smith.run('assistantBoss.maxHealth/2-3'),'the iron spear deals three damage to the assistant');
smith.run('resetIronSpear();assistantBoss.health=1;player.x=600;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');smith.attack();smith.run('update();draw()');
assert.equal(smith.run('smithQuestStage===3 && !assistantActive() && assistantTraps.length===0 && assistantSpikes.length===0'),true,'winning frees the assistant and removes hazards');
assert.equal(createGame(smith.storageData).run('smithQuestStage'),3,'victory survives reloading before reporting');
smith.run('player.x=assistantBoss.x-75;player.y=443;player.vx=0');smith.key('KeyE');smith.run('update();draw()');
assert.equal(smith.run('townMenu'),'assistant','the rescued assistant sells supplies immediately');
assert.ok(smith.labels.includes('助手補給店'));
smith.run('money=40;health=2;steam=0');smith.key('Digit1');assert.equal(smith.run('money===32 && health===3'),true,'buying a repair pack charges its price and heals');
smith.clickCanvas(480,396);assert.equal(smith.run('money===17 && steam===3'),true,'mouse selection buys the full-pressure steam can');
smith.key('Digit4');assert.equal(smith.run('money'),17,'a full steam meter cannot waste money');
smith.run('money=0;health=1');smith.key('Digit2');assert.equal(smith.run('health'),1,'insufficient funds prevent purchases');smith.key('Escape');
smith.run('player.x=0;player.y=443;player.vx=0');smith.key('KeyE');smith.run('update()');assert.equal(smith.run('room===39 && player.y===293'),true,'the arena returns safely to the entrance ledge');
smith.run('changeRoom(36);player.x=blacksmith.x;player.y=443;player.vx=0;health=1');smith.key('KeyE');smith.run('update()');
assert.equal(smith.run('smithQuestStage===4 && money===50 && health===4'),true,'reporting pays the quest reward and repairs the player');
smith.key('KeyE');smith.run('update()');assert.equal(smith.run('money'),50,'the reward cannot be collected twice');
smith.run('player.x=635;player.y=443;player.vx=0');smith.key('KeyE');smith.run('update()');assert.equal(smith.run('townMenu'),'assistant','the merchant moves beside the smith');smith.key('Escape');
const merchantReload=createGame(smith.storageData);assert.equal(merchantReload.run('smithQuestStage'),4,'merchant availability persists');
merchantReload.run('changeRoom(40);draw()');assert.equal(merchantReload.run('assistantActive()||assistantIntroActive()'),false,'the cleared boss does not respawn');
const failedAssistant=foundryGame();failedAssistant.run('smithQuestStage=1;changeRoom(40);assistantIntroIndex=3;assistantBoss.health=5;assistantBoss.h=40;gameOver=true;resetGame();respawnTimer=0');
assert.equal(failedAssistant.run('room===36 && smithQuestStage===2'),true,'losing returns to the dock station without losing the quest');
failedAssistant.run('changeRoom(40)');assert.equal(failedAssistant.run('assistantBoss.health===assistantBoss.maxHealth && assistantBoss.h===66 && assistantTraps.length===0 && assistantIntroActive()'),true,'a retry resets the fight and its hitbox cleanly');

// Both optional branches connect at two ends and grant their loot only once.
const forks=foundryGame();
for(const [sourceRoom,sideRoom,destRoom] of [[37,41,38],[38,42,39]]){
  forks.run(`changeRoom(${sourceRoom});wildEnemies.forEach(e=>e.health=0);player.x=dockSideGates[room].x;player.y=dockSideGates[room].y+20;player.vx=0;player.vy=0`);forks.key('KeyE');forks.run('update();draw()');
  assert.equal(forks.run('room'),sideRoom,'the elevated branch gate opens');
  assert.equal(forks.run('wildEnemies.every(e=>e.irradiated)'),true);
  forks.run(`wildEnemies.forEach(e=>e.health=0);{const cache=dockSideCaches[${sideRoom-41}];player.x=cache.x;player.y=cache.y;player.vx=0;player.vy=0;}update()`);
  const cash=forks.run('money');forks.run('update();update()');assert.equal(forks.run('money'),cash,'cache rewards do not repeat');
  forks.run('player.x=0;player.y=443;player.vx=0');forks.key('KeyE');forks.run('update()');assert.equal(forks.run('room'),sourceRoom,'the branch returns to its starting gate');
  forks.run(`changeRoom(${sideRoom});player.x=door.x;player.y=443;player.vx=0`);forks.key('KeyE');forks.run('update()');assert.equal(forks.run('room'),destRoom,'the far exit rejoins the main route');
  forks.run('player.x=dockSideReturns[room].x;player.y=443;player.vx=0');forks.key('KeyE');forks.run('update()');assert.equal(forks.run('room'),sideRoom,'the loop can be traversed in reverse');
}
assert.equal(forks.run('money===50 && dockSideLoot.every(Boolean)'),true,'the two caches give 20 and 30 coins');
assert.equal(createGame(forks.storageData).run('dockSideLoot.every(Boolean)'),true,'branch rewards persist');
// Optional cache platforms can be reached using only a basic jump and the repaired dash.
const cacheRoute=foundryGame();
for(const [sideRoom,startX,ledgeEnd,targetX] of [[41,250,305,505],[42,230,275,420]]){
  cacheRoute.run(`changeRoom(${sideRoom});wildEnemies.forEach(e=>e.health=0);player.x=${startX};player.y=443;player.vx=0;player.grounded=true;invulnerability=99999;dashCooldown=0`);
  cacheRoute.key('Space');cacheRoute.run('for(let i=0;i<55;i++)update()');cacheRoute.keyup('Space');
  assert.equal(cacheRoute.run('player.y'),363,'the branch has a reachable first step');
  cacheRoute.key('KeyD');for(let i=0;i<40&&cacheRoute.run('player.x')<ledgeEnd;i++)cacheRoute.run('update()');cacheRoute.keyup('KeyD');cacheRoute.run('player.vx=0');
  cacheRoute.key('Space');cacheRoute.key('KeyD');
  for(let i=0;i<80;i++){if(i===7)cacheRoute.key('ShiftLeft');if(cacheRoute.run('player.x')>=targetX){cacheRoute.keyup('KeyD');cacheRoute.run('player.vx=0');}cacheRoute.run('update()');if(i>5&&cacheRoute.run('player.grounded'))break;}
  cacheRoute.keyup('Space');cacheRoute.keyup('KeyD');cacheRoute.keyup('ShiftLeft');
  assert.equal(cacheRoute.run(`dockSideLoot[${sideRoom-41}]`),true,'jumping and dashing reaches the branch cache');
}
forks.run('changeRoom(41);wildEnemies.forEach(e=>e.health=0);wildTicks=134;player.x=475;player.y=443;player.vx=0;invulnerability=0;health=4;update()');assert.equal(forks.run('health'),3,'the cooling branch has its own timed hazard');
smith.buttons['#restart-button']._click();assert.equal(smith.run('smithQuestStage===0 && dockSideLoot.every(v=>!v) && assistantTraps.length===0'),true,'a new game clears the quest, merchant and branch loot');

// The assistant's equipment is permanent, restricted to rest-station changes, and balanced by costs.
const newGear=foundryGame();newGear.run('smithQuestStage=4;money=200;player.x=635;player.y=443;player.vx=0');newGear.key('KeyE');newGear.run('update()');newGear.key('Tab');
assert.equal(newGear.run('townMenu==="assistant" && assistantShopPage==="gear"'),true,'Tab opens the assistant equipment page');
newGear.key('Digit1');assert.equal(newGear.run('purchases.chaincoil && money===155'),true,'the chain amplifier costs 45 coins');newGear.key('Digit1');assert.equal(newGear.run('money'),155,'permanent equipment cannot be charged twice');
newGear.key('Digit2');newGear.clickCanvas(480,345);assert.equal(newGear.run('purchases.heatplate && purchases.salvagelens && money===95'),true,'keyboard and mouse can buy both other equipment pieces');
newGear.key('Escape');newGear.key('KeyI');assert.equal(newGear.run('equipmentOpen'),false,'equipment changes remain restricted to rest stations');
newGear.run('player.x=dockCheckpoint.x;player.y=443;player.vx=0');newGear.key('KeyI');newGear.run('draw()');
newGear.clickCanvas(175,383);newGear.clickCanvas(480,383);newGear.clickCanvas(785,383);
assert.equal(newGear.run('equipment.red==="chaincoil" && equipment.blue==="heatplate" && equipment.yellow==="salvagelens"'),true,'the fourth row in every equipment slot is selectable');
const newGearReload=createGame(newGear.storageData);assert.equal(newGearReload.run('equipment.red==="chaincoil" && equipment.blue==="heatplate" && equipment.yellow==="salvagelens" && toolAmmo===0'),true,'the new loadout persists without repairing the damaged tools');
newGear.key('Escape');newGear.run('changeRoom(37);wildEnemies.forEach((e,i)=>{e.health=i===0?5:0;e.state="recover";e.timer=999;e.x=520;});player.x=450;player.y=443;player.vx=0;player.facing=1;steam=2');newGear.key('KeyV');newGear.run('update()');
assert.equal(newGear.run('steam===2 && !ironSpear.active'),true,'the stronger spear requires three steam');
newGear.run('steam=3');newGear.key('KeyV');newGear.run('update();equipment.red="needle";for(let i=0;i<7;i++)update()');
assert.equal(newGear.run('wildEnemies[0].health===1 && steam===0'),true,'the amplifier spends three steam for four damage fixed at cast time');
newGear.run('resetIronSpear();wildEnemies.forEach(e=>e.health=0);health=4;invulnerability=0;wildTicks=134;player.x=565;player.y=443;player.vx=0;update()');
assert.equal(newGear.run('health===3 && invulnerability===150'),true,'the heat plate extends environmental protection');
newGear.run('invulnerability=0;hurtPlayer(900)');assert.equal(newGear.run('invulnerability'),75,'the heat plate sacrifices general combat protection');
newGear.run('changeRoom(36);player.x=100;player.y=443;player.vx=0;invulnerability=99999');newGear.key('KeyD');newGear.run('for(let i=0;i<25;i++)update()');newGear.keyup('KeyD');
assert.ok(newGear.run('player.vx')>3.3&&newGear.run('player.vx')<3.33,'the heat plate applies its five percent movement penalty');
newGear.run('dashCooldown=0');newGear.key('ShiftLeft');newGear.run('update()');assert.equal(newGear.run('dashCooldown'),60,'the salvage lens gives up the regulator dash cooldown');
newGear.run('dashTimer=0;player.vx=0;dropCoins(player.x+80,player.y+20,5);coins.forEach(c=>{c.x=player.x+80;c.y=player.y+20;c.age=20;});update()');assert.equal(newGear.run('money'),100,'the salvage lens collects coins from farther away');
newGear.buttons['#restart-button']._click();assert.equal(newGear.run('!purchases.chaincoil && !purchases.heatplate && !purchases.salvagelens && equipment.red==="needle"'),true,'new game resets the new equipment and unlocks');

// Repairing the coworker and riding the main lift is resumable and does not spend healing steam.
const city=foundryGame();city.run('player.x=505;player.y=443;player.vx=0');city.key('KeyE');city.run('update()');
assert.equal(city.run('!coworkerRepaired && coworkerRepairTimer===0'),true,'the coworker needs the smith repair parts');
city.run('changeRoom(39);wildEnemies.forEach(e=>e.health=0);player.x=740;player.y=443;player.grounded=true');city.key('Space');city.run('for(let i=0;i<55;i++)update()');city.keyup('Space');
assert.equal(city.run('player.y'),363,'the main lift platform is reachable');city.key('KeyE');city.run('update()');assert.equal(city.run('citadelLiftTarget'),null,'the lift waits for the repaired coworker');
city.run('smithQuestStage=4;changeRoom(36);player.x=505;player.y=443;player.vx=0;steam=1;saveProgress()');city.key('KeyE');city.run('update()');
assert.equal(city.run('coworkerRepairTimer'),120);city.key('KeyD');city.key('KeyV');city.attack();city.run('for(let i=0;i<30;i++)update();draw()');
assert.equal(city.run('player.x===460 && steam===1 && !ironSpear.active && coworkerRepairTimer===90'),true,'repair locks combat without consuming steam');
city.key('Escape');city.run('update()');assert.equal(city.run('coworkerRepairTimer'),90,'repair can be paused');city.key('Escape');
assert.equal(createGame({...city.storageData}).run('coworkerRepaired'),false,'reloading cannot skip an unfinished repair');
city.run('for(let i=0;i<91;i++)update()');assert.equal(city.run('coworkerRepaired'),true);assert.equal(createGame({...city.storageData}).run('coworkerRepaired'),true,'the repaired core persists');
city.run('changeRoom(39);wildEnemies.forEach(e=>e.health=0);player.x=740;player.y=363;player.vx=0');city.key('KeyE');city.run('update();draw()');
assert.equal(city.run('citadelLiftTarget'),43);city.key('KeyV');city.attack();city.run('for(let i=0;i<30;i++)update()');
assert.equal(city.run('!ironSpear.active && !attackQueued'),true,'lift travel prevents attacks');city.key('Escape');const liftTick=city.run('citadelLiftTick');city.run('update()');assert.equal(city.run('citadelLiftTick'),liftTick);city.key('Escape');
const liftReload=createGame({...city.storageData});assert.equal(liftReload.run('room===39 && citadelLiftTarget===43'),true,'unfinished lift travel resumes after reload');liftReload.run('for(let i=0;i<144;i++)update()');assert.equal(liftReload.run('room===43 && citadelEntered'),true);
city.run('for(let i=0;i<144;i++)update();draw()');assert.equal(city.run('room===43 && citadelEntered && activeCheckpoint==="citadelGate" && citadelCheckpoints[0].station.activated'),true,'both reach the region 5 entrance station');
city.run('gameOver=true;resetGame();respawnTimer=0');assert.equal(city.run('room===43 && citadelLiftTarget===null && coworkerRepaired'),true,'death does not replay the lift or damage the coworker');
city.run('player.x=0;player.y=443;player.vx=0');city.key('KeyE');city.run('update();for(let i=0;i<144;i++)update()');assert.equal(city.run('room===39 && player.y===363'),true,'the lift returns to the dock platform safely');
city.key('KeyE');city.run('update();for(let i=0;i<144;i++)update()');assert.equal(city.run('room'),43,'the main lift works repeatedly in both directions');

// Twenty rooms form a connected graph with loops, and both observation entrances require all relays.
assert.equal(city.run('citadelZones.length'),20);city.run('const seenCity=new Set([43]);for(let pass=0;pass<20;pass++)for(const [a,b] of citadelEdges){if(seenCity.has(a))seenCity.add(b);if(seenCity.has(b))seenCity.add(a);}');
assert.equal(city.run('seenCity.size'),20,'all region 5 rooms connect to the entrance');assert.ok(city.run('citadelEdges.length')>20,'the city has multiple loops');
for(const [source,side] of [[61,'right'],[57,'down']]){city.run(`changeRoom(${source});wildEnemies.forEach(e=>e.health=0);player.x=${side==='right'?900:805};player.y=443;player.vx=0`);city.key('KeyE');city.run('update()');assert.equal(city.run('room'),source,'both observation entrances stay locked without power');}
for(let i=0;i<3;i++){city.run(`changeRoom(citadelRelayRooms[${i}]);wildEnemies.forEach(e=>e.health=0);player.x=citadelConsole.x;player.y=443;player.vx=0`);city.key('KeyE');city.run('update()');assert.equal(city.run(`citadelRelays[${i}]`),true,'each relay can be activated');}
assert.equal(createGame({...city.storageData}).run('citadelRelays.every(Boolean)'),true,'relay progress persists');
city.run('player.x=900;player.y=443;player.vx=0');city.key('KeyE');city.run('update()');assert.equal(city.run('room'),62,'power opens the observatory');
const preSurveyCoins=city.run('money');city.run('player.x=citadelConsole.x;player.y=443;player.vx=0');city.key('KeyE');city.run('update()');city.key('KeyE');city.run('update()');
assert.equal(city.run('citadelSurveyed && money'),preSurveyCoins+60,'the observatory pays its completion reward once');

// Every room can be crossed on foot using jump/dash, in both directions, without a fall rescue.
city.run('let cityRescues=0;const oldCityRescue=dockLavaRescue;dockLavaRescue=()=>{const result=oldCityRescue();if(result)cityRescues++;return result;}');
for(let id=43;id<=62;id++)for(const right of [true,false]){
  city.run(`changeRoom(${id});wildEnemies.forEach(e=>e.health=0);citadelShots.length=0;keys.clear();player.x=${right?70:820};player.y=443;player.vx=0;player.vy=0;player.grounded=true;invulnerability=99999;dashCooldown=0;cityRescues=0;`);
  const code=right?'KeyD':'KeyA';city.key(code);let jumpTick=0;
  for(let tick=0;tick<650&&(right?city.run('player.x')<885:city.run('player.x')>25);tick++){
    if(jumpTick&&city.run('player.grounded')){city.keyup('Space');jumpTick=0;}
    const edge=city.run(`player.grounded&&roomPlatforms[room].some(p=>Math.abs(p.y-player.y-player.h)<.01&&player.x+player.w>p.x&&player.x<p.x+p.w&&${right?'p.x+p.w<880&&player.x+player.w>=p.x+p.w-24':'p.x>30&&player.x<=p.x+24'})`);
    if(!jumpTick&&edge){city.key('Space');jumpTick=1;}
    if(jumpTick){if(jumpTick===7)city.key('ShiftLeft');jumpTick++;}city.run('update()');
  }
  city.keyup(code);city.keyup('Space');city.keyup('ShiftLeft');
  assert.ok(city.run(right?'player.x>=885':'player.x<=25'),`city room ${id} is traversable ${right?'right':'left'}`);
  assert.equal(city.run('cityRescues'),0,`city room ${id} does not require a fall rescue`);
}
for(const [a,b] of JSON.parse(city.run('JSON.stringify(citadelVerticalEdges)'))){
  city.run(`changeRoom(${b});wildEnemies.forEach(e=>e.health=0);player.x=220;player.y=443;player.vx=0;player.grounded=true;keys.clear();invulnerability=99999`);city.key('Space');city.run('for(let i=0;i<55;i++)update()');city.keyup('Space');city.key('KeyE');city.run('update()');assert.equal(city.run('room'),a,'upward connections are reachable by a basic jump');
  city.run('wildEnemies.forEach(e=>e.health=0);player.x=805;player.y=443;player.vx=0');city.key('KeyE');city.run('update()');assert.equal(city.run('room'),b,'the same connection returns downward');
}

// Factions have distinct NPCs; raven scouting reveals routes without claiming exploration.
function citadelGame(){const g=foundryGame();g.run('smithQuestStage=4;coworkerRepaired=true;citadelEntered=true;citadelCheckpoints[0].station.activated=true;activeCheckpoint="citadelGate";changeRoom(43)');return g;}
const factions=citadelGame();factions.run('changeRoom(46);player.x=595;player.y=443;player.vx=0');factions.key('KeyE');factions.run('update();draw()');assert.ok(factions.run('logMessage').includes('站住'),'the flame representative speaks forcefully');
factions.run('changeRoom(51);player.x=680;player.y=443;player.vx=0');factions.key('KeyE');factions.run('update();mapOpen=true;draw();mapOpen=false;journalOpen=true;draw();journalOpen=false');
assert.equal(factions.run('factionTalkCounts[1]===1 && !visitedRooms[62]'),true,'ravens scout unknown rooms without marking them visited');assert.ok(factions.labels.includes('巨鐘觀測台'),'raven scouting exposes the destination on the map');
assert.ok(factions.labels.some(t=>t.includes('兩派爭鬥多年')));assert.equal(createGame({...factions.storageData}).run('factionTalkCounts[1]'),1,'faction meetings persist');

// Ten travel stations fit across two pages, including keyboard zero for the last one.
city.run('citadelCheckpoints.forEach(c=>c.station.activated=true);changeRoom(43);player.x=350;player.y=443;player.vx=0');city.key('KeyG');city.run('draw()');assert.equal(city.run('travelPage'),1,'the city station opens the correct travel page');city.key('Digit0');assert.equal(city.run('room===60 && activeCheckpoint==="citadelCore"'),true,'zero travels to the tenth station');
city.run('respawnTimer=0;player.y=443');city.key('KeyG');city.clickCanvas(480,270);assert.equal(city.run('room===51 && activeCheckpoint==="citadelTown"'),true,'scaled mouse selection uses the page offset');
city.run('respawnTimer=0;player.y=443');city.key('KeyG');city.key('Tab');assert.equal(city.run('travelPage'),2,'Tab reaches the added tower travel page');city.key('Escape');
assert.equal(createGame({...city.storageData}).run('room===51 && coworkerRepaired && citadelSurveyed'),true,'the new respawn station and city progression persist');

// Region 5 enemies use a frontal shield, timed triple shots and a three-way chime fan.
const cityFight=citadelGame();cityFight.run('changeRoom(49);wildEnemies.forEach((e,i)=>{if(i!==0)e.health=0;});wildEnemies[0].cooldown=0;player.x=wildEnemies[0].x-60;player.y=443;player.vx=0;invulnerability=99999;update()');
assert.equal(cityFight.run('wildEnemies[0].state'),'guard');cityFight.run('player.x=wildEnemies[0].x-45;player.facing=1;attackCooldown=0;steam=0');cityFight.attack();cityFight.run('update()');assert.equal(cityFight.run('wildEnemies[0].health===4 && steam===0'),true,'the shield blocks frontal sword hits');
cityFight.run('player.x=wildEnemies[0].x+40;player.facing=-1;attackCooldown=0');cityFight.attack();cityFight.run('update()');assert.equal(cityFight.run('wildEnemies[0].health'),3,'the shield remains vulnerable from behind');
cityFight.run('wildEnemies[0].state="guard";wildEnemies[0].stun=0;wildEnemies[0].timer=1;wildEnemies[0].direction=-1;update();update()');assert.equal(cityFight.run('wildEnemies[0].state'),'lunge','the shield warning leads to a charge');
cityFight.run('changeRoom(49);wildEnemies[0].health=0;wildEnemies[2].health=0;wildEnemies[1].cooldown=0;player.x=wildEnemies[1].x-100;player.y=443;player.vx=0;update();player.x=100;for(let i=0;i<81;i++)update()');
assert.equal(cityFight.run('citadelShots.length'),3,'the clock sentry fires three shots at fixed intervals');
cityFight.run('changeRoom(49);wildEnemies[0].health=0;wildEnemies[1].health=0;wildEnemies[2].cooldown=0;player.x=wildEnemies[2].x-100;player.y=443;player.vx=0;update();player.x=100;for(let i=0;i<65;i++)update()');
assert.equal(cityFight.run('citadelShots.length===3 && new Set(citadelShots.map(s=>s.vy)).size===3'),true,'the flying machine emits a distinct three-way fan');
cityFight.run('citadelShots.length=0;citadelShots.push({x:400,y:450,w:14,h:14,vx:-4,vy:0,life:100,active:true,owner:wildEnemies[2],kind:"tick"});player.x=350;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');cityFight.attack();cityFight.run('update()');assert.equal(cityFight.run('citadelShots.every(s=>!s.active)'),true,'sword strikes can parry city projectiles');
cityFight.run('changeRoom(43)');assert.equal(cityFight.run('citadelShots.length'),0,'leaving a room removes all city projectiles');
cityFight.run('changeRoom(49);wildEnemies[0].health=0;wildEnemies[1].health=0;wildEnemies[2].state="recover";wildEnemies[2].timer=999;player.x=100;citadelShots.push({x:410,y:320,w:14,h:14,vx:0,vy:6,life:100,active:true,owner:wildEnemies[2],kind:"tick"});update()');assert.equal(cityFight.run('citadelShots.every(s=>!s.active)'),true,'solid platforms stop city projectiles');
cityFight.run('changeRoom(49);wildEnemies[0].health=0;wildEnemies[2].health=0;wildEnemies[1].state="burst";wildEnemies[1].timer=25;wildEnemies[1].targetX=100;wildEnemies[1].targetY=443;player.x=100;update();wildEnemies[1].health=0;update()');
assert.equal(cityFight.run('citadelShots.length'),0,'defeating a shooter clears its remaining projectiles');
cityFight.run('changeRoom(45);wildEnemies[0].state="guard";wildEnemies[0].timer=1;wildEnemies[0].direction=-1;player.x=70;invulnerability=99999;for(let i=0;i<50;i++)update()');
assert.ok(cityFight.run('wildEnemies[0].x')>=538,'a charging shield guard stays on its bank');
cityFight.run('wildEnemies[0].state="recover";wildEnemies[0].timer=1;wildEnemies[0].cooldown=999;update()');const guardRestX=cityFight.run('wildEnemies[0].x');cityFight.run('for(let i=0;i<20;i++)update()');assert.ok(cityFight.run('wildEnemies[0].x')>guardRestX+5,'a guard patrols normally after stopping at the terrain edge');
const citySupplies=citadelGame();
for(let i=0;i<6;i++){citySupplies.run(`changeRoom(citadelCaches[${i}].room);wildEnemies.forEach(e=>e.health=0);{const c=citadelCaches[${i}];player.x=c.x;player.y=c.y;player.vx=0;player.vy=0;}update()`);const cash=citySupplies.run('money');citySupplies.run('update();update()');assert.equal(citySupplies.run('money'),cash,'a city cache cannot be claimed twice');}
assert.equal(createGame({...citySupplies.storageData}).run('citadelLoot.every(Boolean)'),true,'all six city supply claims persist');
city.buttons['#restart-button']._click();assert.equal(city.run('!coworkerRepaired && !citadelEntered && citadelCheckpoints.every(c=>!c.station.activated) && citadelRelays.every(v=>!v) && factionTalkCounts.every(v=>v===0)'),true,'new game clears city and faction progression');

// Four tidy challenge rooms connect to reachable platforms in the existing city.
const challenges=citadelGame();
for(const [parent,target,x] of [[47,63,475],[58,64,440],[52,65,440],[56,66,735]]){
  challenges.run(`changeRoom(${parent});wildEnemies.forEach(e=>e.health=0);player.x=${parent===56?740:230};player.y=443;player.vx=0;player.vy=0;player.grounded=true;invulnerability=99999;dashCooldown=0;keys.clear()`);
  challenges.key('Space');challenges.run('for(let i=0;i<55;i++)update()');challenges.keyup('Space');
  if(parent!==56){
    challenges.key('KeyD');for(let i=0;i<35&&challenges.run('player.x')<290;i++)challenges.run('update()');challenges.keyup('KeyD');challenges.run('player.vx=0');
    challenges.key('Space');challenges.key('KeyD');for(let i=0;i<80;i++){if(i===7)challenges.key('ShiftLeft');if(challenges.run('player.x')>=x+5){challenges.keyup('KeyD');challenges.run('player.vx=0');}challenges.run('update()');if(i>5&&challenges.run('player.grounded'))break;}challenges.keyup('Space');challenges.keyup('KeyD');challenges.keyup('ShiftLeft');
  }
  challenges.key('KeyE');challenges.run('update();draw();mapOpen=true;draw();mapOpen=false');assert.equal(challenges.run('room'),target,'a jump and repaired dash reach every challenge gate');
  assert.equal(challenges.run('roomPlatforms[room][1].x+roomPlatforms[room][1].w+roomPlatforms[room][2].x+roomPlatforms[room][2].w'),160+140+660+140,'the challenge platforms share a tidy symmetric layout');
  if(target<65)for(let i=0;i<3;i++)challenges.key('KeyE');
  challenges.run('gameOver=true;resetGame();respawnTimer=0');assert.equal(challenges.run('room'),43,'losing a challenge returns to the active station');
}

// Two new bosses have distinct attacks, phase changes, music, damage and persistent victories.
for(const id of [63,64]){
  const duel=citadelGame();duel.run(`changeRoom(${id});invulnerability=99999;draw()`);
  assert.equal(duel.run('citadelArenaIntroActive() && citadelArenaBoss.irradiated'),true,'boss introductions preserve the radiation story');
  duel.key('Escape');duel.run('update()');assert.equal(duel.run('paused'),true,'boss introductions can be paused');duel.key('Escape');
  for(let i=0;i<3;i++)duel.key('KeyE');
  duel.run('player.x=0;player.y=443;player.vx=0');duel.key('KeyE');duel.run('update()');assert.equal(duel.run('room'),id,'the boss locks the exit');
  duel.run('citadelArenaBoss.timer=1;update()');assert.equal(duel.run('citadelArenaBoss.state'),'warning','the boss warns before attacking');
  duel.run('for(let i=0;i<58;i++)update();draw()');
  assert.equal(duel.run(`citadelBossHazards.filter(h=>h.kind==='${id===63?'wave':'raven'}').length`),id===63?2:3,'the opening attacks differ between the two bosses');
  const clock=duel.run('citadelArenaBoss.musicTick');duel.key('Tab');duel.run('update();draw()');assert.equal(duel.run('citadelArenaBoss.musicTick'),clock,'the map pauses boss music and movement');duel.key('Tab');
  if(id===63){
    duel.run('citadelBossHazards.length=0;citadelArenaBoss.state="idle";citadelArenaBoss.attackIndex=2;citadelArenaBoss.timer=1;player.x=430;player.y=443;update();draw()');
    assert.equal(duel.run('citadelBossHazards.length===3 && citadelBossHazards.every(h=>h.delay>0)'),true,'molten pools all have a warning');
    duel.run('for(let i=0;i<54;i++)update()');assert.equal(duel.run('citadelBossHazards.some(h=>h.kind==="magma" && h.delay===0)'),true,'warned molten pools become active');
    duel.run('citadelBossHazards.length=0;citadelArenaBoss.state="warning";citadelArenaBoss.move="breath";citadelArenaBoss.timer=1;citadelArenaBoss.x=650;citadelArenaBoss.direction=-1;citadelArenaBoss.phase=2;citadelArenaBoss.combo=0;update();for(let i=0;i<40;i++)update()');
    assert.equal(duel.run('citadelArenaBoss.state==="breath" && citadelArenaBoss.x===650 && citadelBossHazards.some(h=>h.kind==="breath")'),true,'the warlord breathes horizontal fire without repeating a melee charge');
  }else{
    duel.run('citadelBossHazards.length=0;citadelArenaBoss.state="warning";citadelArenaBoss.move="perch";citadelArenaBoss.timer=1;player.x=100;update();draw()');assert.equal(duel.run('citadelBossHazards.filter(h=>h.kind==="orbitBird").length'),4,'raven rings replace the shared teleport fan');
    duel.run('globalThis.orbitX=citadelBossHazards[0].x;for(let i=0;i<15;i++)update()');assert.notEqual(duel.run('citadelBossHazards[0].x'),duel.run('orbitX'),'the crow ring actually orbits');
    duel.run('citadelBossHazards.length=0;citadelArenaBoss.state="warning";citadelArenaBoss.move="murmur";citadelArenaBoss.timer=1;update();draw()');assert.equal(duel.run('citadelBossHazards.filter(h=>h.kind==="weave").length'),6,'staggered flocks weave through three separate flight lanes');
    duel.run('citadelBossHazards.length=0;citadelArenaBoss.state="recover";citadelArenaBoss.timer=999;addCitadelBossHazard("feather",400,450,16,10);player.x=350;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');duel.attack();duel.run('update()');assert.equal(duel.run('citadelBossHazards.every(h=>!h.active)'),true,'raven feathers can be parried');
  }
  duel.run('citadelBossHazards.length=0;citadelArenaBoss.state="recover";citadelArenaBoss.timer=999;citadelArenaBoss.x=650;citadelArenaBoss.y=485-citadelArenaBoss.h;player.x=600;player.y=443;player.vx=0;player.facing=1;citadelArenaBoss.health=Math.floor(citadelArenaBoss.maxHealth/2)+1;citadelArenaBoss.phase=1;attackCooldown=0');duel.attack();duel.run('update()');assert.equal(duel.run('citadelArenaBoss.phase'),2,'half health activates phase two');
  const hp=duel.run('citadelArenaBoss.health');duel.run('player.x=560;player.vx=0;steam=3;resetIronSpear()');duel.key('KeyV');duel.run('for(let i=0;i<8;i++)update()');assert.equal(duel.run('citadelArenaBoss.health'),hp-3,'the iron spear damages both new bosses');
  duel.run('resetIronSpear();citadelArenaBoss.health=1;player.x=600;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');duel.attack();duel.run('update();draw()');
  const reward=id===63?40:45;assert.equal(duel.run(`citadelBossDefeated[${id-63}] && money===${reward} && citadelBossHazards.length===0`),true,'victory restores the boss, clears hazards and pays its reward');
  assert.equal(createGame({...duel.storageData}).run(`citadelBossDefeated[${id-63}]`),true,'boss victories persist');
  duel.run('player.x=0;player.y=443;player.vx=0');duel.key('KeyE');duel.run('update()');assert.equal(duel.run('room'),id===63?47:58,'the boss returns to its original gate');
  duel.run(`changeRoom(${id});update()`);assert.equal(duel.run('!citadelArenaActive() && !citadelArenaIntroActive() && money==='+reward),true,'a cleared boss does not respawn or repeat its reward');
}

// Two faction gauntlets run three distinct waves and keep first-completion rewards.
for(const id of [65,66]){
  const waves=citadelGame();waves.run(`changeRoom(${id});invulnerability=99999;player.x=0;player.y=443`);waves.key('KeyE');waves.run('update()');assert.equal(waves.run('room'),id,'the gauntlet locks its exit');
  for(let wave=1;wave<=3;wave++){
    waves.run('while(gauntletWait>0)update();draw()');assert.equal(waves.run('wildEnemies.filter(e=>e.health>0).length'),wave,'each wave adds another enemy');
    assert.equal(waves.run('wildEnemies.some(e=>e.type==='+(id===65?3:4)+')'),true,'each gauntlet includes its own faction enemy');
    for(let i=0;i<wave;i++){waves.run(`wildEnemies.forEach(e=>{e.state='recover';e.timer=9999;});{const foe=wildEnemies[${i}];foe.health=1;player.x=foe.x-45;player.y=foe.y;player.vx=0;player.vy=0;player.facing=1;attackCooldown=0;}`);waves.attack();waves.run('update()');assert.equal(waves.run(`wildEnemies[${i}].health`),0,'sword combat defeats the gauntlet enemies');}waves.run('update()');
  }
  assert.equal(waves.run(`citadelGauntletCleared[${id-65}] && citadelShots.length===0`),true,'clearing wave three opens the room');const balance=waves.run('money');
  assert.equal(createGame({...waves.storageData}).run(`citadelGauntletCleared[${id-65}]`),true,'gauntlet completion persists');
  waves.run('player.x=0;player.y=443;player.vx=0');waves.key('KeyE');waves.run('update()');assert.equal(waves.run('room'),id===65?52:56,'the gauntlet returns to the proper main room');
  waves.run(`changeRoom(${id});update();mapOpen=true;draw();mapOpen=false`);assert.equal(waves.run('wildEnemies.length===0 && money==='+balance),true,'re-entry cannot farm a cleared gauntlet reward');
}

// Infected faction troops remain separate from friendly flame and raven residents.
const factionTroops=citadelGame();
for(const [id,type] of [[44,3],[48,4]]){
  factionTroops.run(`changeRoom(${id});wildEnemies.forEach(e=>{if(e.type!==${type})e.health=0;});{const e=wildEnemies.find(e=>e.type===${type});e.cooldown=0;player.x=e.x-100;player.y=443;player.vx=0;}invulnerability=99999;update();player.x=60;for(let i=0;i<66;i++)update();draw()`);
  assert.equal(factionTroops.run(`wildEnemies.some(e=>e.type===${type}&&e.irradiated)`),true,'the new faction troop is visibly infected');
  assert.equal(factionTroops.run(`citadelShots.filter(s=>s.kind==='${type===3?'axe':'corvid'}').length`),type===3?1:2,'the faction troop uses its unique attack');
  if(type===3){factionTroops.run('for(let i=0;i<33;i++)update()');assert.ok(factionTroops.run('citadelShots.find(s=>s.kind==="axe").vx')>0,'the thrown axe returns toward its owner');}
}
factionTroops.run('changeRoom(51);draw();player.x=680;player.y=443;player.vx=0');factionTroops.key('KeyE');factionTroops.run('update()');assert.ok(factionTroops.run('logMessage').includes('歡迎'),'the original raven NPC remains friendly');
factionTroops.run('citadelBossDefeated=[true,true];citadelGauntletCleared=[true,true]');factionTroops.buttons['#restart-button']._click();assert.equal(factionTroops.run('citadelBossDefeated.every(v=>!v) && citadelGauntletCleared.every(v=>!v)'),true,'new game clears all four challenge completions');
for(const [id,note] of [[63,130.81],[64,220]]){
  const music=citadelGame();music.run(`globalThis.challengeNotes=[];window.AudioContext=function(){this.state='running';this.currentTime=0;this.destination={};this.createOscillator=()=>({frequency:{setValueAtTime:v=>challengeNotes.push(v),exponentialRampToValueAtTime:()=>{}},connect:()=>{},start:()=>{},stop:()=>{}});this.createGain=()=>({gain:{setValueAtTime:()=>{},exponentialRampToValueAtTime:()=>{}},connect:()=>{}});};changeRoom(${id});citadelArenaIntroIndex=3;citadelArenaBoss.timer=999;challengeNotes.length=0;update()`);
  assert.equal(music.run('challengeNotes[0]'),note,'the two bosses play different original melodies');music.run('muted=true;challengeNotes.length=0;citadelArenaBoss.musicTick=0;update()');assert.equal(music.run('challengeNotes.length'),0,'the existing mute setting silences both new boss themes');
}

// The strengthened flame commander uses timed combinations while keeping a repair window.
const strongerFlame=citadelGame();strongerFlame.run('changeRoom(63);citadelArenaIntroIndex=3;invulnerability=99999');
assert.equal(strongerFlame.run('citadelArenaBoss.maxHealth'),32,'the commander is balanced for later weapon tiers');
assert.equal(strongerFlame.run('citadelArenaBoss.w===101 && citadelArenaBoss.h===114 && citadelArenaBoss.y+citadelArenaBoss.h===485'),true,'the enlarged commander has a matching collider resting on the floor');
strongerFlame.run('citadelArenaBoss.health=citadelArenaBoss.maxHealth/2+1;citadelArenaBoss.phase=1;citadelArenaBoss.state="recover";citadelArenaBoss.timer=999;citadelArenaBoss.x=650;player.x=600;player.y=443;player.facing=1;player.vx=0;attackCooldown=0');strongerFlame.attack();strongerFlame.run('update()');
assert.equal(strongerFlame.run('citadelArenaBoss.phase===2 && citadelArenaBoss.health===citadelArenaBoss.maxHealth/2'),true,'the rebalanced second phase starts at half of maximum health');
strongerFlame.run('citadelArenaBoss.x=460;citadelArenaBoss.state="warning";citadelArenaBoss.move="slam";citadelArenaBoss.timer=1;player.x=70;update();draw()');
assert.equal(strongerFlame.run('citadelBossHazards.length===6 && citadelBossHazards.filter(h=>h.delay>0).length===4'),true,'phase two schedules three pairs of shockwaves');
strongerFlame.run('for(let i=0;i<29;i++)update()');assert.equal(strongerFlame.run('citadelBossHazards.filter(h=>h.delay>0).length'),2,'the second wave follows after a visible delay');
strongerFlame.run('for(let i=0;i<29;i++)update()');assert.equal(strongerFlame.run('citadelBossHazards.filter(h=>h.delay>0).length'),0,'the third shockwave follows as a separate beat');
strongerFlame.run('citadelBossHazards.length=0;citadelArenaBoss.state="idle";citadelArenaBoss.attackIndex=2;citadelArenaBoss.timer=1;update();draw()');
assert.equal(strongerFlame.run('citadelBossHazards.length'),7,'the commander prepares four primary and three follow-up columns');
strongerFlame.run('for(let i=0;i<40;i++)update()');assert.equal(strongerFlame.run('citadelBossHazards.filter(h=>h.delay===0).length'),4,'only the first column group ignites initially');
strongerFlame.run('for(let i=0;i<31;i++)update()');assert.equal(strongerFlame.run('citadelBossHazards.length===3 && citadelBossHazards.every(h=>h.delay>0)'),true,'the first group clears before the follow-up group ignites');
strongerFlame.run('for(let i=0;i<10;i++)update()');assert.equal(strongerFlame.run('citadelBossHazards.length===3 && citadelBossHazards.every(h=>h.delay===0)'),true,'the follow-up column group ignites after its warning');
strongerFlame.run('citadelBossHazards.length=0;citadelArenaBoss.state="breath";citadelArenaBoss.timer=88;citadelArenaBoss.direction=-1;citadelArenaBoss.x=500;update()');assert.equal(strongerFlame.run('citadelArenaBoss.x===500 && citadelBossHazards.length===1 && citadelBossHazards[0].vx<0'),true,'breath emits horizontal fire while the commander remains stationary');
strongerFlame.run('citadelArenaBoss.timer=1;update();draw()');assert.equal(strongerFlame.run('citadelArenaBoss.state==="recover" && citadelArenaBoss.timer===100'),true,'breath ends in a full repair-length recovery');
strongerFlame.run('citadelBossHazards.length=0;citadelArenaBoss.x=650;citadelArenaBoss.state="recover";citadelArenaBoss.timer=110;citadelArenaBoss.move="slam";arenaFlameWaves();arenaFlameWaves(28);arenaFlameWaves(56);player.x=190;player.y=343;player.vx=0;player.vy=0;player.grounded=true;health=3;steam=3;invulnerability=0');strongerFlame.key('KeyQ');strongerFlame.run('for(let i=0;i<HEAL_DURATION;i++)update()');
assert.equal(strongerFlame.run('health===4 && steam===0'),true,'the side platform still permits a full repair during the shockwave recovery');

// Both factions gain another distinct frontline troop without increasing room enemy counts.
const moreTroops=citadelGame();
for(const [id,type,kind] of [[53,5,'jet'],[56,6,'returnFeather']]){
  moreTroops.run(`changeRoom(${id});wildEnemies.forEach(e=>{if(e.type!==${type})e.health=0;});{const e=wildEnemies.find(e=>e.type===${type});e.cooldown=0;player.x=e.x-100;player.y=443;player.vx=0;player.vy=0;}invulnerability=99999;update();player.x=70;for(let i=0;i<65;i++)update();draw()`);
  assert.equal(moreTroops.run(`citadelShots.filter(s=>s.kind==='${kind}').length`),type===5?1:2,'the new faction troop emits its own attack');
  if(type===5){
    moreTroops.run('const burner=wildEnemies.find(e=>e.type===5);player.x=burner.x+35;player.y=443;player.vx=0;player.facing=-1;attackCooldown=0');moreTroops.attack();moreTroops.run('update()');assert.equal(moreTroops.run('citadelShots.some(s=>s.kind==="jet"&&s.active)'),true,'a sword cannot parry the continuous flame jet');
    moreTroops.run('player.x=700;player.y=443;player.vx=0;health=4;invulnerability=0;equipment.blue="heatplate";update()');assert.equal(moreTroops.run('health===3 && invulnerability===150 && citadelShots.some(s=>s.kind==="jet"&&s.active)'),true,'the jet persists after contact and uses environmental armor protection');
  }else{moreTroops.run('for(let i=0;i<28;i++)update()');assert.equal(moreTroops.run('citadelShots.filter(s=>s.kind==="returnFeather"&&s.vx>0).length'),2,'both feather blades reverse direction before returning');}
}
moreTroops.run('changeRoom(48);wildEnemies.forEach(e=>e.health=0);wildEnemies[0].health=3;wildEnemies[0].state="recover";wildEnemies[0].timer=999;citadelShots.push({x:450,y:459,w:23,h:14,vx:0,vy:0,active:true,life:100,owner:wildEnemies[0],kind:"corvid"});player.x=350;player.y=443;player.vx=0;player.facing=1;steam=3;resetIronSpear()');moreTroops.key('KeyV');moreTroops.run('for(let i=0;i<7;i++)update()');assert.equal(moreTroops.run('citadelShots.every(s=>!s.active)||citadelShots.length===0'),true,'the iron spear also clears infected raven shadows');

// Every cleared Boss can be practiced without changing progression or farming rewards.
for(const id of [3,27,35,40,63,64]){
  const rematch=citadelGame();
  rematch.run(`bossDefeated=true;forestBossDefeated=true;citadelBossDefeated=[true,true];forestSeedOwned=false;forestSeedPlanted=true;importantGear1=true;money=123;changeRoom(${id});health=2;steam=1;toolAmmo=1;saveProgress();draw()`);
  assert.ok(rematch.labels.some(label=>String(label).includes('按 T 重打')),'cleared rooms advertise rematches');
  rematch.key('KeyT');
  assert.equal(rematch.run(`bossRematchRoom===${id} && health===playerMaxHealth() && steam===3`),true,'T begins practice with fresh combat resources');
  assert.equal(rematch.run('bossDefeated && forestBossDefeated && duelistDefeated && smithQuestStage===4 && citadelBossDefeated.every(Boolean)'),true,'starting practice keeps all victory flags');
  rematch.run('saveProgress();draw()');
  const restored=createGame({...rematch.storageData});
  assert.equal(restored.run('bossRematchRoom===null && bossDefeated && forestBossDefeated && duelistDefeated && smithQuestStage===4 && money===123'),true,'reload preserves completed progression without persisting combat');
  rematch.key('KeyE');rematch.run('update()');
  assert.equal(rematch.run('townMenu===null && bossRematchRoom===room'),true,'practice cannot open the assistant shop or trigger room exits');
  const actor=id===3||id===27?'boss':id===35?'duelist':id===40?'assistantBoss':'citadelArenaBoss';
  rematch.run(`${actor}.x=650;${actor}.health=1;${actor}.state='recover';${actor}.timer=999;${actor}.y=485-${actor}.h;bossIntroTimer=0;player.x=600;player.y=443;player.vx=0;player.vy=0;player.facing=1;attackCooldown=0;`);
  rematch.attack();rematch.run('update();draw()');
  assert.equal(rematch.run('bossRematchRoom===null && money===123 && coins.length===0'),true,'a sword victory completes practice without rewards');
  assert.equal(rematch.run('health===2 && steam===1 && toolAmmo===1'),true,'finishing restores the original resources');
  assert.equal(rematch.run('smithQuestStage===4 && !dockFallPending && dockFallTick===-1 && !forestSeedOwned && importantGear1 && forestSeedPlanted && coworkerRepaired'),true,'practice never regresses a quest, replays the collapse or grants another seed');
  rematch.key('KeyT');rematch.run('health=1;steam=0');rematch.key('KeyT');
  assert.equal(rematch.run('bossRematchRoom===null && health===2 && steam===1 && !bossActive && !duelistActive() && !assistantActive() && !citadelArenaActive() && assistantTraps.length===0 && citadelBossHazards.length===0'),true,'T cancels and cleans all battle state');
  rematch.key('KeyT');rematch.run('changeRoom(43)');
  assert.equal(rematch.run('room===43 && bossRematchRoom===null && bossRematchSnapshot===null'),true,'room transitions clear the temporary encounter');
}
const rematchLoss=citadelGame();rematchLoss.run('citadelBossDefeated[0]=true;changeRoom(63)');rematchLoss.key('KeyT');rematchLoss.run('health=1;invulnerability=0;hurtPlayer(600);for(let i=0;i<DEATH_DURATION;i++)update()');
assert.equal(rematchLoss.run('gameOver'),true,'practice retains the normal disassembly death animation');
rematchLoss.key('KeyR');
assert.equal(rematchLoss.run('bossRematchRoom===null && citadelBossDefeated[0] && room===43 && respawnTimer===RESPAWN_DURATION'),true,'dying returns to the rest station with victory and reassembly intact');
const firstFight=citadelGame();firstFight.run('changeRoom(64)');firstFight.key('KeyE');firstFight.key('KeyE');firstFight.key('KeyE');firstFight.key('KeyT');
assert.equal(firstFight.run('bossRematchRoom===null && citadelArenaActive()'),true,'a first-time fight cannot be cancelled as a rematch');
const pendingReward=createGame();pendingReward.run('bossDefeated=true;changeRoom(3);dropCoins(850,443,25);globalThis.rewardCoinCount=coins.length');pendingReward.key('KeyT');pendingReward.key('KeyT');
assert.equal(pendingReward.run('coins.length===rewardCoinCount'),true,'starting practice does not erase an uncollected first-victory reward');

const rematchNewGame=citadelGame();rematchNewGame.run('citadelBossDefeated[0]=true;changeRoom(63)');rematchNewGame.key('KeyT');rematchNewGame.buttons['#restart-button']._click();
assert.equal(rematchNewGame.run('bossRematchRoom===null && room===0 && money===0 && visitedRooms.every((seen,i)=>seen===(i===0)) && citadelBossDefeated.every(v=>!v)'),true,'new game during practice clears both temporary and permanent progress');

// Region 6 is reached through the powered observatory, with a safe return and new rest stations.
const sky=citadelGame();sky.run('changeRoom(62);player.x=910;player.y=443;player.vx=0');sky.key('KeyE');sky.run('update()');
assert.equal(sky.run('room'),62,'the skyrail gate requires the observatory console');
sky.run('citadelSurveyed=true;player.x=910;player.vx=0');sky.key('KeyE');sky.run('update();draw()');
assert.equal(sky.run('room===67 && aerialEntered && activeCheckpoint==="aerialGate" && aerialCheckpoints[0].station.activated'),true,'entering region 6 establishes a safe checkpoint');
sky.run('player.x=0;player.y=443;player.vx=0');sky.key('KeyE');sky.run('update()');assert.equal(sky.run('room===62 && player.x===850'),true,'the entrance returns to the observation deck');
sky.run('player.x=910;player.vx=0');sky.key('KeyE');sky.run('update()');
assert.equal(sky.run('aerialZones.length===14 && aerialEdges.length===16 && new Set(aerialZones.map(z=>JSON.stringify(z.platforms))).size===14'),true,'fourteen distinct collision layouts form an interconnected region');
sky.run('const seenSky=new Set([67]);for(let pass=0;pass<10;pass++)for(const [a,b] of aerialEdges){if(seenSky.has(a))seenSky.add(b);if(seenSky.has(b))seenSky.add(a);}');assert.equal(sky.run('seenSky.size'),14,'every skyrail room connects to the entrance');
for(const [source,side,x,y] of [[75,'right',910,443],[71,'down',810,443]]){
  sky.run(`changeRoom(${source});wildEnemies.forEach(e=>e.health=0);player.x=${x};player.y=${y};player.vx=0;`);sky.key('KeyE');sky.run('update()');assert.equal(sky.run('room'),source,'both archive entrances require the two signals');
}
for(const source of [71,75]){sky.run(`changeRoom(${source});wildEnemies.forEach(e=>e.health=0);player.x=620;player.y=443;player.vx=0;`);sky.key('KeyE');sky.run('update()');}
assert.equal(sky.run('aerialRelays.every(Boolean)'),true,'both signal devices can be repaired');
sky.run('player.x=910;player.vx=0');sky.key('KeyE');sky.run('update()');assert.equal(sky.run('room'),76,'signal power opens the archive');
sky.run('player.x=620;player.y=443;player.vx=0;money=0');sky.key('KeyE');sky.run('update()');sky.key('KeyE');sky.run('update();journalOpen=true;draw();journalOpen=false');
assert.equal(sky.run('aerialArchiveRead && money===50'),true,'the ten-year-old record has a one-time reward');assert.ok(sky.labels.some(t=>String(t).includes('天軌曾先收到一道停機命令')),'the journal records the discovered clue');
for(const [index,cache] of [[0,68],[1,70],[2,73]]){
  sky.run(`changeRoom(${cache});wildEnemies.forEach(e=>e.health=0);player.x=aerialCaches[${index}].x;player.y=aerialCaches[${index}].y;player.vx=0;player.vy=0;updateAerialPickups();globalThis.onceCoins=money;updateAerialPickups()`);
  assert.equal(sky.run(`aerialLoot[${index}] && money===onceCoins`),true,'skyrail supply caches are collected once');
}
sky.run('changeRoom(72);health=1;player.x=350;player.y=443;player.vx=0;update()');assert.equal(sky.run('health===playerMaxHealth() && activeCheckpoint==="aerialShelter"'),true,'the shelter activates and heals');
sky.key('KeyI');assert.equal(sky.run('equipmentOpen'),true,'new rest stations allow equipment changes');sky.key('KeyI');sky.key('KeyG');sky.run('draw()');
assert.equal(sky.run('travelPage===1 && travelDestinations.length===24'),true,'both skyrail stations fit on travel page two');sky.key('Minus');assert.equal(sky.run('room===67 && activeCheckpoint==="aerialGate"'),true,'minus reaches the eleventh destination');
sky.run('respawnTimer=0;player.y=443;player.x=350');sky.key('KeyG');sky.key('Equal');assert.equal(sky.run('room===72 && activeCheckpoint==="aerialShelter"'),true,'equals reaches the twelfth destination');
const skyReload=createGame({...sky.storageData});assert.equal(skyReload.run('room===72 && aerialEntered && aerialRelays.every(Boolean) && aerialArchiveRead && aerialLoot.every(Boolean) && aerialZiplineRide===null'),true,'new region progress and checkpoints survive reload');
sky.run('respawnTimer=0;health=1;invulnerability=0;hurtPlayer(600);for(let i=0;i<DEATH_DURATION;i++)update()');sky.key('KeyR');assert.equal(sky.run('room===72 && aerialArchiveRead && respawnTimer===RESPAWN_DURATION'),true,'death keeps progress and rebuilds at the shelter');

// Each zipline is reachable on foot at both ends, supports return travel and has a safe landing.
for(const id of [68,73,74])for(const reverse of [false,true]){
  const zip=citadelGame();zip.run(`changeRoom(${id});wildEnemies.forEach(e=>e.health=0);invulnerability=99999;const zipLine=aerialZiplines.find(l=>l.room===room);const startX=${reverse?'zipLine.x2':'zipLine.x1'},startY=${reverse?'zipLine.y2':'zipLine.y1'};player.x=startX-15;player.y=startY+18;player.vx=0;player.vy=0;player.grounded=true;`);
  zip.key('KeyE');zip.run('update();draw()');assert.equal(zip.run('aerialZiplineRide!==null'),true,'E boards at either endpoint');
  zip.run('for(let i=0;i<20;i++)update();globalThis.zipT=aerialZiplineRide.t');zip.key('Tab');zip.run('for(let i=0;i<15;i++)update();draw()');assert.equal(zip.run('aerialZiplineRide.t===zipT'),true,'the map pauses zipline movement');zip.key('Tab');
  zip.run('for(let i=0;i<120 && aerialZiplineRide;i++)update();draw()');
  assert.equal(zip.run(`aerialZiplineRide===null && player.grounded && Math.abs(player.x+15-${reverse?'zipLine.x1':'zipLine.x2'})<1 && Math.abs(player.y+player.h-(${reverse?'zipLine.y1':'zipLine.y2'}+60))<1`),true,'riding lands safely on the opposite platform');
}
const zipJump=citadelGame();zipJump.run('changeRoom(68);wildEnemies.forEach(e=>e.health=0);invulnerability=99999;player.x=225;player.y=363;player.vx=0;player.vy=0');zipJump.key('KeyE');zipJump.run('update();for(let i=0;i<20;i++)update()');zipJump.key('Space');zipJump.run('update()');
assert.equal(zipJump.run('aerialZiplineRide===null && player.vy<0 && !player.grounded'),true,'jumping leaves the cable with upward momentum');zipJump.keyup('Space');
zipJump.run('changeRoom(68);wildEnemies.forEach(e=>e.health=0);player.x=225;player.y=363;player.vx=0;player.vy=0');zipJump.key('KeyE');zipJump.run('update();for(let i=0;i<20;i++)update()');zipJump.key('KeyE');zipJump.run('update()');assert.equal(zipJump.run('aerialZiplineRide'),null,'E can drop from the cable without immediately reattaching');
zipJump.run('changeRoom(68);wildEnemies.forEach(e=>e.health=0);player.x=225;player.y=363;player.vx=0;player.vy=0');zipJump.key('KeyE');zipJump.run('update();for(let i=0;i<10;i++)update();invulnerability=0;health=4;hurtPlayer(700)');assert.equal(zipJump.run('aerialZiplineRide===null && health===3'),true,'damage releases the cable before knockback');
zipJump.run('changeRoom(68);player.x=225;player.y=363;startAerialZipline();changeRoom(67)');assert.equal(zipJump.run('aerialZiplineRide'),null,'room transitions cannot retain a stale cable');

// The new enemy types have different attacks and retain existing parry, spear and hazard rules.
const skyFight=citadelGame();
for(const [id,type] of [[71,0],[69,1],[68,2]]){
  skyFight.run(`changeRoom(${id});wildEnemies.forEach(e=>{if(e.type!==${type})e.health=0;});globalThis.skyFoe=wildEnemies.find(e=>e.type===${type});skyFoe.cooldown=0;player.x=skyFoe.x-100;player.y=443;player.vx=0;invulnerability=99999;update();player.x=70;for(let i=0;i<61;i++)update();draw();`);
  if(type===0){assert.equal(skyFight.run('skyFoe.state==="lunge" && roomPlatforms[room].some(p=>p.y===485 && skyFoe.x>=p.x && skyFoe.x+skyFoe.w<=p.x+p.w)'),true,'the wheel-blade charges within its floor segment');}
  if(type===1){assert.equal(skyFight.run('citadelShots.filter(s=>s.kind==="frostNeedle").length'),3,'the ice sentry throws a three-needle fan');}
  if(type===2){assert.equal(skyFight.run('skyFoe.state'), 'dive','the patrol drone commits to its marked dive');}
}
skyFight.run('changeRoom(69);wildEnemies.forEach((e,i)=>{e.health=i===1?3:0;e.state="recover";e.timer=999;});citadelShots.push({x:420,y:455,w:16,h:8,vx:0,vy:0,life:100,active:true,owner:wildEnemies[1],kind:"frostNeedle"});player.x=370;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');skyFight.attack();skyFight.run('update()');assert.equal(skyFight.run('citadelShots.every(s=>!s.active)'),true,'ice needles can be parried with the gear sword');
skyFight.run('changeRoom(69);wildEnemies.forEach(e=>e.health=0);wildTicks=134;player.x=540;player.y=443;player.vx=0;player.vy=0;health=4;invulnerability=0;equipment.blue="heatplate";update()');assert.equal(skyFight.run('health===3 && invulnerability===150'),true,'the cold jet respects environmental armor protection');
skyFight.run('changeRoom(68);wildEnemies.forEach(e=>e.health=0);player.x=370;player.y=465;player.vy=8;player.vx=0;health=4;invulnerability=0;update()');assert.equal(skyFight.run('health===3 && player.x===70 && player.y===443'),true,'falling off the skyrail returns to a safe bank with a single hit');

// Every skyrail room and vertical gate can be traversed with the currently restored jump/dash.
const skyWalk=citadelGame();skyWalk.run('aerialRelays=[true,true];let skyRescues=0;const originalSkyRescue=dockLavaRescue;dockLavaRescue=()=>{const hit=originalSkyRescue();if(hit)skyRescues++;return hit;};');
for(let id=67;id<=76;id++)for(const right of [true,false]){
  skyWalk.run(`changeRoom(${id});wildEnemies.forEach(e=>e.health=0);citadelShots.length=0;keys.clear();player.x=${right?70:820};player.y=443;player.vx=0;player.vy=0;player.grounded=true;invulnerability=99999;dashCooldown=0;skyRescues=0;`);
  const moveKey=right?'KeyD':'KeyA';skyWalk.key(moveKey);let jumpTick=0;
  for(let tick=0;tick<650&&(right?skyWalk.run('player.x')<885:skyWalk.run('player.x')>25);tick++){
    if(jumpTick&&skyWalk.run('player.grounded')){skyWalk.keyup('Space');jumpTick=0;}
    const edge=skyWalk.run(`player.grounded&&roomPlatforms[room].some(p=>Math.abs(p.y-player.y-player.h)<.01&&player.x+player.w>p.x&&player.x<p.x+p.w&&${right?'p.x+p.w<880&&player.x+player.w>=p.x+p.w-24':'p.x>30&&player.x<=p.x+24'})`);
    if(!jumpTick&&edge){skyWalk.key('Space');jumpTick=1;}
    if(jumpTick){if(jumpTick===7)skyWalk.key('ShiftLeft');jumpTick++;}skyWalk.run('update()');
  }
  skyWalk.keyup(moveKey);skyWalk.keyup('Space');skyWalk.keyup('ShiftLeft');
  assert.ok(skyWalk.run(right?'player.x>=885':'player.x<=25'),`skyrail room ${id} is traversable ${right?'right':'left'}`);
  assert.equal(skyWalk.run('skyRescues'),0,`skyrail room ${id} can be crossed without a fall rescue`);
}
for(const [upper,lower] of [[67,72],[69,74],[70,75],[71,76]]){
  skyWalk.run(`changeRoom(${lower});wildEnemies.forEach(e=>e.health=0);player.x=220;player.y=443;player.vx=0;player.vy=0;player.grounded=true;keys.clear();invulnerability=99999`);skyWalk.key('Space');skyWalk.run('for(let i=0;i<55;i++)update()');skyWalk.keyup('Space');skyWalk.key('KeyE');skyWalk.run('update()');assert.equal(skyWalk.run('room'),upper,'upper skyrail gates need only a basic jump');
  skyWalk.run('wildEnemies.forEach(e=>e.health=0);player.x=805;player.y=443;player.vx=0');skyWalk.key('KeyE');skyWalk.run('update()');assert.equal(skyWalk.run('room'),lower,'vertical links work downward too');
}
const skyLift=citadelGame();skyLift.run('changeRoom(70);wildEnemies.forEach(e=>e.health=0);const skyPlatform=roomPlatforms[room].find(p=>p.aerialLift);player.x=475;player.y=skyPlatform.y-player.h;player.vx=0;player.vy=0;player.grounded=true;invulnerability=99999;for(let i=0;i<120;i++)update()');
assert.equal(skyLift.run('aerialLoot[1] && player.y<240'),true,'the windwheel lift carries the player to the upper supply cache');

// The three skyrail branches have reachable raised entrances and return to their own platforms.
const skyBranches=citadelGame();
for(const [parent,child,startX] of [[69,77,460],[74,78,480],[73,79,545]]){
  skyBranches.run(`changeRoom(${parent});wildEnemies.forEach(e=>e.health=0);citadelShots.length=0;player.x=${startX};player.y=443;player.vx=0;player.vy=0;player.grounded=true;keys.clear();invulnerability=99999;`);
  skyBranches.run('player.x=220;player.y=443;player.vx=0;player.vy=0;player.grounded=true');
  skyBranches.key('Space');skyBranches.run('for(let i=0;i<55;i++)update()');skyBranches.keyup('Space');
  const launch=parent===74?330:parent===73?265:290;
  skyBranches.key('KeyD');for(let i=0;i<60&&skyBranches.run('player.x')<launch;i++)skyBranches.run('update()');
  skyBranches.key('Space');
  const gateX=parent===69?445:parent===74?470:535;
  for(let i=0;i<120&&(skyBranches.run('player.x')<gateX||!skyBranches.run('player.grounded'));i++)skyBranches.run('update()');
  skyBranches.keyup('Space');skyBranches.keyup('KeyD');skyBranches.run('for(let i=0;i<6;i++)update()');
  skyBranches.key('KeyE');skyBranches.run('update();draw()');
  assert.equal(skyBranches.run('room'),child,'each marked branch gate enters the correct side room');
  if(child===79)skyBranches.run('aerialGauntletCleared=true');
  skyBranches.run('player.x=0;player.y=443;player.vx=0');skyBranches.key('KeyE');skyBranches.run('update()');
  assert.equal(skyBranches.run('room'),parent,'the branch returns to its original gate');
  assert.equal(skyBranches.run('roomPlatforms[room].some(p=>Math.abs(player.y+player.h-p.y)<.01&&player.x+player.w>p.x&&player.x<p.x+p.w)'),true,'the return point is supported by the source platform');
}

// Chained cables pick the next segment in the facing direction instead of forcing a reversal.
const skyTrial=citadelGame();skyTrial.run('aerialEntered=true;changeRoom(78);invulnerability=99999;money=0');
for(let segment=0;segment<3;segment++){
  skyTrial.key('KeyE');skyTrial.run('update()');assert.equal(skyTrial.run(`aerialZiplineRide?.line===aerialZiplines[${segment+3}] && aerialZiplineRide.direction===1`),true,'E chooses the next forward cable at a shared anchor');
  skyTrial.run('for(let i=0;i<75&&aerialZiplineRide;i++)update()');
}
assert.equal(skyTrial.run('aerialTrialCleared && aerialParts[1] && money===30 && player.grounded'),true,'the last cable awards the trial and its heating part');
for(let segment=2;segment>=0;segment--){skyTrial.key('KeyE');skyTrial.run('update()');assert.equal(skyTrial.run(`aerialZiplineRide?.line===aerialZiplines[${segment+3}] && aerialZiplineRide.direction===-1`),true,'return travel chooses the previous cable');skyTrial.run('for(let i=0;i<75&&aerialZiplineRide;i++)update()');}
assert.equal(skyTrial.run('money'),30,'repeat travel cannot farm the trial reward');
skyTrial.run('changeRoom(74);changeRoom(78)');assert.equal(skyTrial.run('aerialTrialCleared && aerialZiplineRide===null'),true,'trial completion survives re-entry');

// The colleague helps restore a real heater, with three persistent parts and a single reward.
const warmth=citadelGame();warmth.run('aerialEntered=true;aerialCheckpoints[1].station.activated=true;changeRoom(72);player.x=550;player.y=443;player.vx=0;money=0');warmth.key('KeyE');warmth.run('update()');assert.equal(warmth.run('aerialWarmthQuest'),1,'the colleague starts the heater commission');
for(let i=0;i<3;i++){warmth.run(`changeRoom(aerialWarmthParts[${i}].room);wildEnemies.forEach(e=>e.health=0);player.x=aerialWarmthParts[${i}].x;player.y=aerialWarmthParts[${i}].y;updateAerialPickups();`);}
assert.equal(warmth.run('aerialParts.every(Boolean)'),true,'all heater parts are independently collectible');
warmth.run('changeRoom(72);player.x=550;player.y=443;player.vx=0;health=1;steam=0;money=0');warmth.key('KeyE');warmth.run('update();draw()');warmth.key('KeyE');warmth.run('update()');
assert.equal(warmth.run('aerialWarmthQuest===2 && money===35 && health===playerMaxHealth() && steam===3'),true,'repairing the heater restores supplies and pays once');assert.ok(warmth.labels.includes('暖爐已修復'),'the heater changes its appearance after the commission');
assert.equal(createGame({...warmth.storageData}).run('aerialWarmthQuest===2 && aerialParts.every(Boolean)'),true,'heater repairs and parts persist after reload');

// The optional guard battle runs 2/3/4 enemies, resets after death and never repeats its reward.
const skyWaves=citadelGame();skyWaves.run('aerialEntered=true;aerialCheckpoints[0].station.activated=true;activeCheckpoint="aerialGate";changeRoom(79);invulnerability=99999;player.x=0;player.y=443;money=0');skyWaves.key('KeyE');skyWaves.run('update()');assert.equal(skyWaves.run('room'),79,'the guard battle locks its exit');
for(let wave=1;wave<=3;wave++){
  skyWaves.run('while(gauntletWait>0)update();draw()');assert.equal(skyWaves.run('wildEnemies.filter(e=>e.health>0).length'),wave+1,'each optional wave adds one infected rail guard');
  skyWaves.run('wildEnemies.forEach(e=>{e.health=1;e.state="recover";e.timer=999;});');
  for(let i=0;i<wave+1;i++){skyWaves.run(`const guard${wave}_${i}=wildEnemies[${i}];damageWildEnemy(guard${wave}_${i},false);`);}
  skyWaves.run('update()');
}
assert.equal(skyWaves.run('aerialGauntletCleared && money===40 && citadelShots.length===0'),true,'wave three opens the room and grants the one-time reward');
skyWaves.run('player.x=0;player.y=443;player.vx=0');skyWaves.key('KeyE');skyWaves.run('update()');assert.equal(skyWaves.run('room'),73,'the guard battle returns to the cargo yard');skyWaves.run('changeRoom(79)');assert.equal(skyWaves.run('wildEnemies.length===0 && money===40'),true,'cleared guard battles do not respawn');
assert.equal(createGame({...skyWaves.storageData}).run('aerialGauntletCleared'),true,'the guard-battle victory persists');
skyWaves.run('aerialGauntletCleared=false;changeRoom(79);while(gauntletWait>0)update();gameOver=true;resetGame();respawnTimer=0;changeRoom(79)');assert.equal(skyWaves.run('gauntletWave===1 && gauntletWait===90 && wildEnemies.length===0'),true,'death resets unfinished guard battles to the first wave');
warmth.buttons['#restart-button']._click();assert.equal(warmth.run('aerialWarmthQuest===0 && aerialParts.every(v=>!v) && !aerialTrialCleared && !aerialGauntletCleared'),true,'new game clears all additional skyrail activities');

// Earlier saves gain empty region-6 progress, and new-game clears the added flags and stations.
const oldSkySave=createGame({'steam-city-progress-v1':JSON.stringify({postFall:true,familyStage:8,duelistDefeated:true,dockEntered:true,smithQuestStage:4,coworkerRepaired:true,citadelEntered:true,citadelSurveyed:true})});
assert.equal(oldSkySave.run('!aerialEntered && !aerialArchiveRead && aerialRelays.every(v=>!v) && aerialLoot.every(v=>!v) && aerialCheckpoints.every(c=>!c.station.activated)'),true,'older saves initialize the new region without erasing progress');
sky.buttons['#restart-button']._click();assert.equal(sky.run('!aerialEntered && !aerialArchiveRead && aerialRelays.every(v=>!v) && aerialLoot.every(v=>!v) && aerialCheckpoints.every(c=>!c.station.activated) && aerialZiplineRide===null'),true,'new game resets every added state');

// Region 6 offers three original Boss encounters in sequence, with no first-story rewards or progress changes.
function rushGame(){const g=citadelGame();g.run('aerialEntered=true;aerialCheckpoints[0].station.activated=true;activeCheckpoint="aerialGate";bossDefeated=true;forestBossDefeated=true;forestSeedPlanted=true;forestSeedOwned=false;importantGear1=true;citadelBossDefeated=[false,false];changeRoom(80);health=2;steam=1;money=13;bossRushStages.forEach(s=>visitedRooms[s.room]=false);saveProgress();');return g;}
function startRush(g){g.run('player.x=620;player.y=443;player.vx=0;player.vy=0;player.grounded=true');g.key('KeyE');g.run('update()');}
function winRushBoss(g){
  const actor='aerialBoss';
  g.run(`${actor}.x=650;${actor}.y=485-${actor}.h;${actor}.health=1;${actor}.state='recover';${actor}.timer=999;bossIntroTimer=0;health=2;steam=0;player.x=600;player.y=443;player.vx=0;player.vy=0;player.facing=1;attackCooldown=0;invulnerability=99999;`);
  g.attack();g.run('update();draw()');
}
const rush=rushGame();rush.run('globalThis.preRushVisited=JSON.stringify(visitedRooms)');startRush(rush);
assert.equal(rush.run('bossRush?.phase==="break" && bossRush.wait===180 && health===playerMaxHealth() && steam===3'),true,'the console starts with full supplies and a three-second countdown');
rush.run('player.x=0;player.y=443;player.vx=0');rush.key('KeyE');rush.run('update()');assert.equal(rush.run('room'),80,'the hub exit stays closed during preparation');
const waitBeforeMap=rush.run('bossRush.wait');rush.key('Tab');rush.run('for(let i=0;i<20;i++)update();draw()');assert.equal(rush.run('bossRush.wait'),waitBeforeMap,'maps pause the countdown');rush.key('Tab');
rush.run('while(bossRush.phase==="break")update()');
for(const [index,id] of [[0,81],[1,82],[2,83]]){
  assert.equal(rush.run(`room===${id} && bossRush.index===${index} && bossRush.phase==='fight' && bossRematchRoom===${id}`),true,'the three new bosses appear in the configured order');
  if(id>=81)assert.equal(rush.run('aerialBossActive() && aerialBoss.health===aerialBossSpec().hp'),true,'optional bosses are playable without setting their real victory flags');
  if(index===0){rush.run('saveProgress()');const midRushReload=createGame({...rush.storageData});assert.equal(midRushReload.run('room===67 && bossRush===null && !bossRushCleared && money===13 && citadelBossDefeated.every(v=>!v)'),true,'reloading an unfinished memory returns to the station without changing progress');rush.run('player.x=880;player.y=443;player.vx=0');rush.key('KeyE');rush.run('update()');assert.equal(rush.run('room'),81,'E cannot skip a Boss memory');rush.key('Tab');rush.run('for(let i=0;i<20;i++)update();draw()');assert.ok(rush.labels.includes('區域 6 · Boss 連戰路線'),'the map shows the current rush route');rush.key('Tab');}
  winRushBoss(rush);
  if(index<2){
    assert.equal(rush.run('room===80 && bossRush.phase==="break" && health===3 && steam===3 && money===13 && coins.length===0'),true,'each victory gives one life and steam, without individual Boss money');
    if(index===0){rush.key('KeyQ');rush.run('for(let i=0;i<HEAL_DURATION;i++)update()');assert.equal(rush.run('health===4 && steam===0'),true,'preparation time is long enough for a real repair');}
    const carried=rush.run('health'),carriedSteam=rush.run('steam');rush.run('while(bossRush.phase==="break")update()');assert.equal(rush.run('health'),carried,'the next Boss keeps the remaining health');assert.equal(rush.run('steam'),carriedSteam,'the next Boss does not refill spent intermission steam again');
  }
}
assert.equal(rush.run('room===80 && bossRush===null && bossRematchRoom===null && bossRushCleared && money===113 && coins.length===0'),true,'the final boss completes the rush and pays exactly one hundred coins');
assert.equal(rush.run('citadelBossDefeated.every(v=>!v) && duelistDefeated && smithQuestStage===4 && coworkerRepaired && !dockFallPending && dockFallTick===-1 && !forestSeedOwned && importantGear1 && forestSeedPlanted'),true,'the rush cannot replay a collapse, regress a quest or duplicate an ability/seed');
assert.equal(rush.run('JSON.stringify(visitedRooms)===preRushVisited'),true,'memory fights do not mark unvisited story rooms as explored');
assert.equal(createGame({...rush.storageData}).run('room===67 && bossRush===null && bossRushCleared && money===113 && citadelBossDefeated.every(v=>!v)'),true,'the clear flag and reward survive reload, while active battles do not');
startRush(rush);rush.run('while(bossRush.phase==="break")update()');for(let i=0;i<3;i++){winRushBoss(rush);if(i<2)rush.run('while(bossRush.phase==="break")update()');}assert.equal(rush.run('money'),113,'repeating all three bosses does not repeat the first-clear reward');

// Cancellation, death and new-game discard only the current run.
for(const fighting of [false,true]){
  const quit=rushGame();startRush(quit);if(fighting)quit.run('while(bossRush.phase==="break")update()');quit.key('KeyT');
  assert.equal(quit.run('room===80 && bossRush===null && bossRematchRoom===null && bossRematchSnapshot===null && health===2 && steam===1 && money===13 && !bossRushCleared'),true,'T cancels from either phase and restores entry supplies');
  quit.run('player.x=0;player.y=443;player.vx=0');quit.key('KeyE');quit.run('update()');assert.equal(quit.run('room===76 && player.y===363'),true,'after cancelling, the hub exits back to the archive platform');
}
const rushLoss=rushGame();startRush(rushLoss);rushLoss.run('while(bossRush.phase==="break")update();health=1;invulnerability=0;hurtPlayer(700);for(let i=0;i<DEATH_DURATION;i++)update()');assert.equal(rushLoss.run('gameOver'),true,'rush deaths use the normal disassembly animation');rushLoss.key('KeyR');assert.equal(rushLoss.run('room===67 && bossRush===null && bossRematchRoom===null && !bossRushCleared && respawnTimer===RESPAWN_DURATION'),true,'death rebuilds at the selected station without an active rush');
rushLoss.run('respawnTimer=0;changeRoom(80)');startRush(rushLoss);rushLoss.run('while(bossRush.phase==="break")update()');assert.equal(rushLoss.run('bossRush.index===0 && room===81'),true,'retrying begins from the first Boss');
const rushNewGame=rushGame();startRush(rushNewGame);rushNewGame.run('while(bossRush.phase==="break")update();bossRushCleared=true');rushNewGame.buttons['#restart-button']._click();assert.equal(rushNewGame.run('room===0 && bossRush===null && !bossRushCleared && bossRematchRoom===null && visitedRooms.every((v,i)=>v===(i===0))'),true,'new game during a Boss memory clears the rush and progression');
const rushDoor=rushGame();rushDoor.run('changeRoom(76);player.x=740;player.y=443;player.vx=0;player.vy=0;player.grounded=true');rushDoor.key('Space');rushDoor.run('for(let i=0;i<55;i++)update()');rushDoor.keyup('Space');rushDoor.key('KeyE');rushDoor.run('update()');assert.equal(rushDoor.run('room===80 && bossRush===null'),true,'the archive high platform reaches the rush lobby without starting combat');

// Each region-6 Boss has different attacks, warnings, phase-two behavior and music.
function newBossGame(index){const g=rushGame();startRush(g);g.run(`bossRush.index=${index};bossRush.wait=1;update();invulnerability=99999;`);return g;}
for(let index=0;index<3;index++){
  const g=newBossGame(index);assert.equal(g.run(`room===${81+index} && aerialBossActive() && aerialBoss.health===aerialBossSpecs[${index}].hp`),true,'each new Boss has its own room, health and active combat');
  g.run('aerialBoss.health=Math.floor(aerialBoss.maxHealth/2)+1;damageAerialBoss(false)');assert.equal(g.run('aerialBoss.phase'),2,'half health activates a second phase');
  g.run('aerialBossHazards.length=0;aerialBoss.state="idle";aerialBoss.attackIndex=0;aerialBoss.timer=1;update();draw()');assert.equal(g.run('aerialBoss.state'),'warning','every opening attack has a readable warning');
  if(index===0){g.run('aerialBoss.timer=1;update()');assert.equal(g.run('aerialBossHazards.filter(h=>h.kind==="mist").length'),3,'the frost matriarch freezes three floor zones');g.run('aerialBossHazards.length=0;aerialBoss.state="warning";aerialBoss.move="thaw";aerialBoss.timer=1;update()');assert.equal(g.run('aerialBossHazards.filter(h=>h.kind==="coldPlate"&&h.delay>0).length'),3,'platform icing has a visible warning');}
  if(index===1){g.run('aerialBoss.timer=1;update()');assert.equal(g.run('aerialBossHazards.filter(h=>h.kind==="anchor"&&h.delay>0).length'),3,'the cable spider drops three suspended anchor wires instead of a body rush');g.run('aerialBossHazards.length=0;aerialBoss.state="warning";aerialBoss.move="blades";aerialBoss.timer=1;update()');assert.equal(g.run('aerialBossHazards.filter(h=>h.kind==="blade").length'),3,'the spider throws three returning cutters');g.run('globalThis.oldBladeVX=aerialBossHazards[0].vx;for(let i=0;i<33;i++)update()');assert.equal(g.run('aerialBossHazards.some(h=>h.kind==="blade"&&h.vx===-oldBladeVX)'),true,'cutters reverse direction');}
  if(index===2){assert.equal(g.run('aerialBossHazards.filter(h=>h.kind==="beam").length'),3,'the clock director schedules three phase-two beams');g.run('aerialBossHazards.length=0;aerialBoss.state="idle";aerialBoss.attackIndex=1;aerialBoss.timer=1;update()');assert.equal(g.run('aerialBossHazards.filter(h=>h.kind==="dial"&&h.delay>0).length'),4,'countdown dials are a separate defusable attack');g.run('aerialBossHazards.length=0;aerialBoss.state="warning";aerialBoss.move="blink";aerialBoss.timer=1;update()');assert.equal(g.run('aerialBossVulnerable()'),false,'the director cannot be hit during its short blink');g.run('for(let i=0;i<12;i++)update()');assert.equal(g.run('aerialBossHazards.filter(h=>h.kind==="cut").length'),2,'the blink previews upper and lower cuts');}
  g.run('aerialBossHazards.length=0;aerialBoss.state="recover";aerialBoss.timer=999;addAerialBossHazard("ice",420,455,14,14,{vx:0,vy:0});player.x=370;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');g.attack();g.run('update()');assert.equal(g.run('aerialBossHazards.every(h=>!h.active)'),true,'sword attacks can parry the new projectiles');
  const hp=g.run('aerialBoss.health');g.run('aerialBoss.x=650;player.x=530;player.y=443;player.vx=0;steam=3;resetIronSpear()');g.key('KeyV');g.run('for(let i=0;i<12;i++)update()');assert.equal(g.run('aerialBoss.health'),hp-3,'the iron-chain spear damages each new Boss once');
}
const newMusic=[];
for(let index=0;index<3;index++){const g=newBossGame(index);g.run('globalThis.musicNotes=[];window.AudioContext=function(){this.state="running";this.currentTime=0;this.destination={};this.createOscillator=()=>({frequency:{setValueAtTime:v=>musicNotes.push(v),exponentialRampToValueAtTime:()=>{}},connect:()=>{},start:()=>{},stop:()=>{}});this.createGain=()=>({gain:{setValueAtTime:()=>{},exponentialRampToValueAtTime:()=>{}},connect:()=>{}});};audioContext=null;muted=false;aerialBoss.musicTick=0;update()');newMusic.push(g.run('musicNotes[0]'));g.run('muted=true;musicNotes.length=0;aerialBoss.musicTick=0;update()');assert.equal(g.run('musicNotes.length'),0,'the global mute control applies to each new Boss');}
assert.equal(new Set(newMusic).size,3,'the three Boss themes begin with different original motifs');

// Four additional commissions use delivery, calibration, named targets and a timed clean cable run.
const jobs=citadelGame();jobs.run('aerialEntered=true;money=0;changeRoom(77);wildEnemies.forEach(e=>e.health=0);player.x=125;player.y=443;player.vx=0');jobs.key('KeyE');jobs.run('update()');assert.equal(jobs.run('aerialQuestStates[0]'),1,'winter keeper offers the delivery');
jobs.run('changeRoom(67);player.x=720;player.y=443;player.vx=0');jobs.key('KeyE');jobs.run('update()');jobs.key('KeyE');jobs.run('update()');assert.equal(jobs.run('aerialQuestStates[0]===3 && money===25'),true,'the postbox accepts the letter and pays once');
jobs.run('changeRoom(71);wildEnemies.forEach(e=>e.health=0);player.x=125;player.y=443;player.vx=0');jobs.key('KeyE');jobs.run('update()');
for(let i=0;i<3;i++){jobs.run(`changeRoom(aerialWindVanes[${i}].room);wildEnemies.forEach(e=>e.health=0);player.x=aerialWindVanes[${i}].x;player.y=aerialWindVanes[${i}].y-12;player.vx=0;player.vy=0;`);jobs.key('KeyE');jobs.run('update()');}
assert.equal(jobs.run('aerialWindFixed.every(Boolean)&&aerialQuestStates[1]===2'),true,'each wind vane records a separate calibration');jobs.run('changeRoom(71);wildEnemies.forEach(e=>e.health=0);player.x=125;player.y=443;player.vx=0');jobs.key('KeyE');jobs.run('update()');assert.equal(jobs.run('aerialQuestStates[1]===3 && money===55'),true,'the weather keeper pays for all calibrations');
jobs.run('changeRoom(72);player.x=810;player.y=443;player.vx=0');jobs.key('KeyE');jobs.run('update()');
for(let i=0;i<3;i++){jobs.run(`changeRoom(aerialHuntTargets[${i}].room);const marked${i}=wildEnemies.find(e=>e.type===aerialHuntTargets[${i}].type);marked${i}.health=1;damageWildEnemy(marked${i},false);`);}
assert.equal(jobs.run('aerialHuntDone.every(Boolean)&&aerialQuestStates[2]===2'),true,'only the three specified targets complete the hunt');jobs.run('changeRoom(72);player.x=810;player.y=443;player.vx=0');jobs.key('KeyE');jobs.run('update()');assert.equal(jobs.run('aerialQuestStates[2]===3 && money===90'),true,'the hunting notice pays once');
jobs.run('player.x=110;player.vx=0');jobs.key('KeyE');jobs.run('update();changeRoom(78);invulnerability=99999');
for(let i=0;i<3;i++){jobs.key('KeyE');jobs.run('update();for(let tick=0;tick<80&&aerialZiplineRide;tick++)update()');}
assert.equal(jobs.run('aerialQuestStates[3]===2 && aerialCourierRun===null'),true,'a clean chain of three cables completes the timed delivery');jobs.run('changeRoom(72);player.x=110;player.y=443;player.vx=0');const beforeDelivery=jobs.run('money');jobs.key('KeyE');jobs.run('update()');jobs.key('KeyE');jobs.run('update()');assert.equal(jobs.run('aerialQuestStates[3]===3 && money'),beforeDelivery+45,'crystal delivery pays its separate one-time reward');
assert.equal(createGame({...jobs.storageData}).run('aerialQuestStates.every(s=>s===3) && aerialWindFixed.every(Boolean) && aerialHuntDone.every(Boolean)'),true,'all four commissions and their milestones persist');
jobs.key('KeyJ');jobs.key('Tab');jobs.run('draw()');assert.equal(jobs.run('aerialJournalPage===1 && journalOpen && !mapOpen'),true,'the journal has a separate commissions page');assert.ok(jobs.labels.includes('霜汽天軌 · 四項委託'));jobs.clickCanvas(300,100);assert.equal(jobs.run('aerialJournalPage'),0,'scaled mouse input switches journal pages');jobs.key('KeyJ');
const fragile=citadelGame();fragile.run('aerialQuestStates[3]=1;changeRoom(78);startAerialZipline();invulnerability=0;health=4;hurtPlayer(600)');assert.equal(fragile.run('aerialCourierRun===null && aerialQuestStates[3]===1'),true,'damage fails only the attempt, not the whole commission');fragile.run('changeRoom(78);player.x=70;player.y=443;startAerialZipline();aerialCourierRun.ticks=1200;updateAerialRoom()');assert.equal(fragile.run('aerialCourierRun'),null,'the crystal attempt has a real time limit');fragile.run('changeRoom(78);player.x=70;player.y=443;startAerialZipline()');fragile.key('Space');fragile.run('update()');assert.equal(fragile.run('aerialCourierRun'),null,'leaving a cable early fails the fragile delivery');

// The rescued assistant restores F tools through an actual timed service, and rest stations refill them.
const toolFix=foundryGame();toolFix.run('smithQuestStage=2;beginAssistantToolRepair()');assert.equal(toolFix.run('assistantToolRepairTicks'),0,'an infected assistant cannot repair tools');
toolFix.run('smithQuestStage=3;changeRoom(40);player.x=650;player.y=443;player.vx=0;money=0');toolFix.key('KeyE');toolFix.run('update()');toolFix.key('Tab');toolFix.key('Tab');toolFix.run('draw()');assert.equal(toolFix.run('townMenu==="assistant" && assistantShopPage==="repair"'),true,'the assistant has a separate tools service');toolFix.key('Digit1');assert.equal(toolFix.run('assistantToolRepairTicks===120 && townMenu===null && !attackToolsRepaired'),true,'repair begins without charging the player');toolFix.key('KeyD');toolFix.key('KeyF');toolFix.run('for(let i=0;i<30;i++)update();draw()');assert.equal(toolFix.run('assistantToolRepairTicks===90 && !toolProjectile.active'),true,'repair locks movement and combat');assert.equal(createGame({...toolFix.storageData}).run('attackToolsRepaired'),false,'unfinished repairs cannot be skipped by reloading');toolFix.key('Escape');toolFix.run('update()');assert.equal(toolFix.run('assistantToolRepairTicks'),90,'the repair animation can pause');toolFix.key('Escape');toolFix.run('for(let i=0;i<90;i++)update()');assert.equal(toolFix.run('attackToolsRepaired && toolAmmo===4 && money===0'),true,'completing the animation restores four tool uses for free');
toolFix.run('equipment.red="needle";player.x=300;player.y=443;player.vx=0;player.facing=1');toolFix.key('KeyF');toolFix.run('update()');assert.equal(toolFix.run('toolAmmo===3 && toolProjectile.active'),true,'F attacks work again after repair');toolFix.run('saveProgress()');assert.equal(createGame({...toolFix.storageData}).run('attackToolsRepaired && toolAmmo===3'),true,'repair status and spent ammunition survive reload');
toolFix.run('changeRoom(67);aerialCheckpoints[0].station.activated=true;player.x=350;player.y=443;player.vx=0;toolAmmo=1');toolFix.key('KeyE');toolFix.run('update()');assert.equal(toolFix.run('toolAmmo'),4,'E at a new region station refills repaired tools');toolFix.run('gameOver=true;resetGame()');assert.equal(toolFix.run('attackToolsRepaired && toolAmmo===4'),true,'death retains the repaired tools');toolFix.buttons['#restart-button']._click();assert.equal(toolFix.run('!attackToolsRepaired && assistantToolRepairTicks===0'),true,'new game clears the repair milestone');
const oldRush=createGame({'steam-city-progress-v1':JSON.stringify({bossRushCleared:true,money:500})});assert.equal(oldRush.run('previousRushCleared && !bossRushCleared && money===500'),true,'the former six-boss record is preserved separately from the new challenge');
jobs.buttons['#restart-button']._click();assert.equal(jobs.run('aerialQuestStates.every(s=>s===0) && aerialWindFixed.every(v=>!v) && aerialHuntDone.every(v=>!v) && aerialCourierRun===null'),true,'new game resets all commission progress');

// The road to region 7 requires an actual ten-floor mechanical ice-tower ascent.
function towerGame(){const g=citadelGame();g.run('aerialEntered=true;aerialArchiveRead=true;bossRushCleared=true;importantGear1=true;money=0;changeRoom(76)');return g;}
const tower=towerGame();tower.run('aerialArchiveRead=false;player.x=910;player.y=443;player.vx=0');tower.key('KeyE');tower.run('update()');assert.equal(tower.run('room'),76,'the tower requires the archive route');tower.run('aerialArchiveRead=true;bossRushCleared=false');tower.key('KeyE');tower.run('update()');assert.equal(tower.run('room'),76,'the tower unlocks after the region-6 three-Boss fight');tower.run('bossRushCleared=true');tower.key('KeyE');tower.run('update();draw()');assert.equal(tower.run('room===84 && iceTowerEntered && towerCheckpoints[0].station.activated && activeCheckpoint==="towerBase"'),true,'the tower entrance activates a safe base camp');
function towerWalkTo(g,x){const dir=g.run('player.x')<x?'KeyD':'KeyA';g.key(dir);for(let i=0;i<180&&Math.abs(g.run('player.x')-x)>3;i++){if((dir==='KeyD'&&g.run('player.x')>x)||(dir==='KeyA'&&g.run('player.x')<x))break;g.run('update()');}g.keyup(dir);}
function towerHop(g,index){
  const tx=g.run(`roomPlatforms[room][${index}].x`),target=tx+20;
  g.key('Space');g.key('KeyD');let landed=false;
  for(let tick=0;tick<140;tick++){
    if(((g.run('room===93')&&index===g.run('roomPlatforms[room].length-1'))||(g.run('room===86')&&index===4)||(g.run('room===91')&&index===4)||(g.run('room===92')&&index===4))&&tick===7)g.key('ShiftLeft');
    if(g.run('player.x')>=target)g.keyup('KeyD');g.run('update()');
    if(tick>3&&g.run(`player.grounded&&Math.abs(player.y+player.h-roomPlatforms[room][${index}].y)<2&&player.x+player.w>roomPlatforms[room][${index}].x&&player.x<roomPlatforms[room][${index}].x+roomPlatforms[room][${index}].w`)){landed=true;break;}
  }
  g.keyup('KeyD');g.keyup('Space');g.keyup('ShiftLeft');assert.equal(landed,true,`jump/dash lands on tower platform ${index} in room ${g.run('room')} ${g.run('JSON.stringify({x:player.x,y:player.y,t:iceTowerTicks,h:health,p:iceTowerLevel().gears.map(towerGearPose)})')}`);
}
for(let floor=0;floor<10;floor++){
  assert.equal(tower.run('room'),84+floor);tower.run('invulnerability=0;keys.clear();globalThis.floorStartHealth=health');
  const steps=JSON.parse(tower.run('JSON.stringify(roomPlatforms[room].map((p,i)=>({i,...p})).filter(p=>p.y<480))'));
  towerWalkTo(tower,130);towerHop(tower,steps[0].i);
  if(floor===5){
    towerWalkTo(tower,225);tower.run('while(iceTowerTicks%180!==0)update()');tower.key('KeyE');tower.run('update()');assert.equal(tower.run('aerialZiplineRide?.line.room'),89,'the broken stratum requires its actual upward zipline');tower.run('for(let i=0;i<140&&aerialZiplineRide;i++)update()');assert.equal(tower.run('player.grounded && Math.abs(player.y+player.h-245)<1'),true,'the tower cable lands on the upper ice ledge');
    towerWalkTo(tower,638);towerHop(tower,steps[2].i);
  }else for(let j=1;j<steps.length;j++){const launch=tower.run(`roomPlatforms[room][${steps[j-1].i}].x+roomPlatforms[room][${steps[j-1].i}].w-32`);if(!([2,7,8].includes(floor)&&j===2))towerWalkTo(tower,launch);towerHop(tower,steps[j].i);}
  towerWalkTo(tower,tower.run('iceTowerLevel().gate.x+5'));assert.equal(tower.run('health'),tower.run('floorStartHealth'),'timed climbing has a real damage-free route on every floor');tower.key('KeyE');tower.run('update();draw()');
}
assert.equal(tower.run('room===94 && iceTowerCleared && region7Entered && iceTowerReached===9 && money===60 && towerCheckpoints.every(c=>c.station.activated)'),true,'ascending all ten floors reaches region 7 and grants a single summit reward');
tower.run('player.x=0;player.y=443;player.vx=0');tower.key('KeyE');tower.run('update()');assert.equal(tower.run('room===93 && player.grounded && player.y===138'),true,'the region-7 return road lands safely at the crown');tower.key('KeyE');tower.run('update()');assert.equal(tower.run('room===94 && money===60'),true,'revisiting the summit does not duplicate its reward');
assert.equal(createGame({...tower.storageData}).run('room===94 && iceTowerReached===9 && iceTowerCleared && region7Entered'),true,'summit and border progress reload at the new rest station');

// Hazards have distinct warnings, temporary surfaces, moving lifts, and a real downward gear bounce.
const towerMechanics=towerGame();towerMechanics.run('changeRoom(85);iceTowerTicks=130');assert.equal(towerMechanics.run('towerJetState(iceTowerLevel().jets[0])'),'warning');towerMechanics.run('iceTowerTicks=160');assert.equal(towerMechanics.run('towerJetState(iceTowerLevel().jets[0])'),'active');towerMechanics.run('iceTowerTicks=205');assert.equal(towerMechanics.run('towerJetState(iceTowerLevel().jets[0])'),'idle');
towerMechanics.run('player.x=405;player.y=288;player.vx=0;player.vy=0;health=4;invulnerability=0;iceTowerTicks=159;update()');assert.equal(towerMechanics.run('health===3 && player.x===70 && player.y===443 && invulnerability>0'),true,'one jet hit returns to the local start without repeated damage');
towerMechanics.run('changeRoom(86);invulnerability=99999;const brittle=roomPlatforms[room].find(p=>p.crumble);player.x=brittle.x;player.y=brittle.y-player.h;player.grounded=true;for(let i=0;i<35;i++)updateIceTower()');assert.equal(towerMechanics.run('brittle.hidden===150 && !player.grounded'),true,'thin ice collapses if the player hesitates');towerMechanics.run('for(let i=0;i<150;i++)updateIceTower()');assert.equal(towerMechanics.run('brittle.hidden'),0,'broken ice rebuilds for another attempt');
towerMechanics.run('resetIceTowerRoom();player.x=iceTowerPogo.x+12;player.y=iceTowerPogo.y-player.h-24;player.vy=1;player.vx=0;player.grounded=false;player.facing=1;health=4;attackCooldown=0;');towerMechanics.key('KeyS');towerMechanics.attack();towerMechanics.run('update()');towerMechanics.keyup('KeyS');assert.equal(towerMechanics.run('player.vy<-13 && iceTowerPogo.flash>0 && health===4'),true,'a real down-slash bounces off the marked tower gear');
towerMechanics.run('changeRoom(88);const towerLift=roomPlatforms[room].find(p=>p.towerLift);player.x=towerLift.x+20;player.y=towerLift.y-player.h;player.grounded=true;player.vx=0;player.vy=0;iceTowerTicks=0;const liftStart=player.y;for(let i=0;i<20;i++)update()');assert.ok(towerMechanics.run('player.y')<towerMechanics.run('liftStart')-15,'the windwheel lift physically carries the robot upward');
towerMechanics.run('changeRoom(93);health=2;steam=1;player.x=500;player.y=260;invulnerability=0');towerMechanics.key('KeyT');assert.equal(towerMechanics.run('room===93 && player.x===70 && health===2 && steam===1 && roomPlatforms[room].filter(p=>p.crumble).every(p=>p.hidden===0)'),true,'T retries the floor without granting free health or steam');towerMechanics.run('iceTowerTicks=44');towerMechanics.key('Tab');towerMechanics.run('for(let i=0;i<20;i++)update();draw()');assert.equal(towerMechanics.run('iceTowerTicks'),44,'the map freezes mechanical timing');towerMechanics.key('Tab');
towerMechanics.run('changeRoom(85);player.x=350;player.y=480;player.vx=0;player.vy=8;health=4;invulnerability=0;update()');assert.equal(towerMechanics.run('health===3 && player.x===70 && player.y===443'),true,'falls rescue to the current floor with one hit');
const towerDeath=towerGame();towerDeath.run('enterIceTower();iceTowerReached=3;changeRoom(87);activateTowerLanding();changeRoom(89);health=1;invulnerability=0;hurtPlayer(600);for(let i=0;i<DEATH_DURATION;i++)update()');towerDeath.key('KeyR');assert.equal(towerDeath.run('room===84 && iceTowerReached===3 && respawnTimer===RESPAWN_DURATION'),true,'death returns to the tower base without adding intermediate rest stations');

const continuousTower=towerGame();continuousTower.run('enterIceTower();health=2;steam=0;changeRoom(87);activateTowerLanding();changeRoom(90);activateTowerLanding()');assert.equal(continuousTower.run('health===2 && steam===0 && activeCheckpoint==="towerBase" && towerCheckpoints.length===2 && !travelDestinations.some(c=>[87,90].includes(c.room))'),true,'intermediate ledges never heal or create rest checkpoints');

// All additional rest stations work through scalable keyboard and mouse travel navigation.
tower.run('player.x=350;player.y=443;player.vx=0;respawnTimer=0');tower.key('KeyG');assert.equal(tower.run('travelSelection===13 && travelPage===2 && travelDestinations.length===24'),true,'the region-7 station opens the third travel page');tower.key('ArrowUp');tower.key('Enter');assert.equal(tower.run('room===84 && activeCheckpoint==="towerBase"'),true,'arrow keys and Enter reach new destinations');tower.run('respawnTimer=0;player.x=100;player.y=443');tower.key('KeyG');tower.clickCanvas(480,125+1*56+20);assert.equal(tower.run('room===94 && activeCheckpoint==="region7Gate"'),true,'scaled mouse travel reaches the border from the third page');
const towerLegacy=createGame({'steam-city-progress-v1':JSON.stringify({money:99,bossRushVersion:2,bossRushCleared:true})});assert.equal(towerLegacy.run('!iceTowerEntered && !iceTowerCleared && !region7Entered && iceTowerReached===0 && towerCheckpoints.every(c=>!c.station.activated) && money===99'),true,'older saves gain empty tower progress without losing rewards');
tower.buttons['#restart-button']._click();assert.equal(tower.run('!iceTowerEntered && !iceTowerCleared && !region7Entered && iceTowerReached===0 && towerCheckpoints.every(c=>!c.station.activated)'),true,'new game clears the tower and region-7 entrance');

{
// Eight functional rooms, a single city checkpoint, and a marked main-story road.
function cityGame(){const g=towerGame();g.run('iceTowerEntered=true;iceTowerCleared=true;region7Entered=true;towerCheckpoints.forEach(c=>c.station.activated=true);activeCheckpoint="region7Gate";changeRoom(94);invulnerability=0');return g;}
const city=cityGame();assert.equal(city.run('mainCityDistricts.length===8 && mainCityDistricts.every(d=>d.rooms.length===1) && mainCityRooms.filter(Boolean).length===17'),true,'eight streets, eight functional rooms and the story bridge');
assert.equal(city.run('travelDestinations.filter(c=>c.room>=94&&c.room<=141).length===1 && cityCheckpoints.length===1'),true,'the city has exactly one rest destination');
for(let d=0;d<8;d++){
 city.run(`changeRoom(${94+d*6});player.x=cityDoor(0).x+7;player.y=443;player.vx=0`);city.key('KeyE');city.run('update();draw()');
 assert.equal(city.run('room'),95+d*6,`district ${d} has its one functional room`);
 city.run('player.x=0;player.y=443;player.vx=0');city.key('KeyE');city.run('update()');assert.equal(city.run('room'),94+d*6,'every interior returns to its street');
}
city.run('changeRoom(101);player.x=530;player.y=443;money=200;health=2');city.key('KeyE');city.run('update();draw()');assert.equal(city.run('townMenu'),'general');city.key('Digit1');assert.equal(city.run('health'),3,'supply shop sells usable supplies');city.key('Escape');
city.run('changeRoom(107);player.x=530;player.y=443');city.key('KeyE');city.run('update()');city.key('Digit1');assert.equal(city.run('townCloakOwned[0] && townCloakStyle===1'),true);city.key('Escape');
city.run('changeRoom(113);player.x=530;player.y=443');city.key('KeyE');city.run('update();ambientTime=60');city.key('Digit1');assert.equal(city.run('townPrizes[0]'),1,'claw shop gives collectibles');city.key('Escape');
city.run('changeRoom(119);player.x=530;player.y=443;globalThis.oldTrack=cityMusicTrack');city.key('KeyE');city.run('update()');city.key('Digit2');assert.equal(city.run('cityMusicTrack'),1,'record shop changes the melody');
city.run('changeRoom(125);player.x=530;player.y=443;globalThis.arcadeMoney=money');city.key('KeyE');city.run('update();draw()');assert.equal(city.run('cityRhythmTicks>=0'),true,'rhythm shop starts an actual four-beat challenge');
for(const tick of [30,90,150,210]){city.run(`while(cityRhythmTicks<${tick})update()`);city.key('KeyE');}city.run('while(cityRhythmTicks>=0)update()');assert.equal(city.run('cityRhythmHits===4 && money===arcadeMoney+10 && cityLoot[31]'),true,'timed rhythm inputs earn the first prize');
city.key('KeyE');city.run('update()');city.key('Escape');assert.equal(city.run('cityRhythmTicks===-1 && !paused'),true,'Escape leaves the minigame without pausing the world');
city.run('changeRoom(131);player.x=530;player.y=443;globalThis.mailCount=cityTalks[37]');city.key('KeyE');city.run('update()');assert.equal(city.run('cityTalks[37]===mailCount+1 && logMessage.includes("小孩")'),true,'mail shop reads the first letter');city.key('KeyE');city.run('update()');assert.equal(city.run('logMessage.includes("父母")'),true,'letters cycle through different senders');
city.run('changeRoom(137);player.x=600;player.y=443;player.facing=1;attackCooldown=0');city.attack();city.run('update();draw()');assert.equal(city.run('cityPracticeHits'),1,'the practice dummy counts real sword hits');
city.run('player.x=530;player.vx=0');city.key('KeyE');city.run('update()');assert.equal(city.run('cityPracticeHits'),0,'E resets the practice session');
city.run('changeRoom(95);player.x=530;player.y=443;globalThis.visitCount=visitedRooms.filter(Boolean).length');city.key('KeyE');city.run('update()');assert.equal(city.run('citySurveyed && visitedRooms.filter(Boolean).length===visitCount'),true,'travel shop supplies the map without completing exploration');
city.key('Escape');city.key('Tab');city.run('draw()');assert.ok(city.labels.includes('★ 右側出口：城際高橋'),'the map labels the bridge story exit');city.clickCanvas(375,190);assert.equal(city.run('cityMapDetail && cityMapDistrict===1'),true);city.clickCanvas(100,116);assert.equal(city.run('cityMapDetail'),false);city.key('Tab');city.key('KeyJ');city.run('draw()');city.key('KeyJ');
city.run('changeRoom(124);player.x=240;player.y=443;health=1;update()');assert.equal(city.run('health===1 && activeCheckpoint==="region7Gate" && !nearbyStation()'),true,'removed stations neither heal nor change the checkpoint');city.run('saveProgress()');assert.equal(createGame({...city.storageData}).run('room===94 && citySurveyed && townCloakOwned[0] && townPrizes[0]===1'),true,'city reload uses the sole entrance station');
for(const oldId of ['cityInn','cityPlay','cityForge','cityCrown']){const saved=JSON.parse(city.storageData['steam-city-progress-v1']);saved.activeCheckpoint=oldId;saved.cityStations=[true,true,true,true];const migrated=createGame({'steam-city-progress-v1':JSON.stringify(saved)});assert.equal(migrated.run('room===94 && activeCheckpoint==="region7Gate" && cityCheckpoints[0].station.activated'),true,'old city checkpoints migrate to the entrance');}
// Follow the visible main route using real movement, then walk onto the bridge.
const cityWalk=cityGame();cityWalk.run('player.x=350;player.y=443;player.vx=0');
function cityWalkTo(g,x){const key=g.run('player.x')<x?'KeyD':'KeyA';g.key(key);for(let i=0;i<350&&Math.abs(g.run('player.x')-x)>3;i++){if((key==='KeyD'&&g.run('player.x')>x)||(key==='KeyA'&&g.run('player.x')<x))break;g.run('update()');}g.keyup(key);g.run('player.vx=0');}
for(const id of [100,106,112]){assert.ok(cityWalk.run('cityStoryGuide().includes("右側街口")'));cityWalkTo(cityWalk,915);cityWalk.key('KeyE');cityWalk.run('update()');assert.equal(cityWalk.run('room'),id);}
assert.ok(cityWalk.run('cityStoryGuide().includes("右下通道")'));cityWalkTo(cityWalk,845);cityWalk.key('KeyE');cityWalk.run('update()');assert.equal(cityWalk.run('room'),136,'the downward route reaches Crown Upper Town');
cityWalkTo(cityWalk,915);cityWalk.key('KeyE');cityWalk.run('update()');assert.equal(cityWalk.run('room'),141,'the visible right street exit leads directly to the bridge');cityWalk.key('KeyD');cityWalk.run('for(let i=0;i<270&&room===141;i++)update()');cityWalk.keyup('KeyD');assert.equal(cityWalk.run('room===142 && isColleague() && underworldEntered'),true,'walking the city main route advances into the colleague story');
city.run('changeRoom(140)');assert.equal(city.run('room'),136,'removed rooms redirect to the containing street');

// The bridge breaks once, resumes across reload, and hands control to the colleague.
const bridge=cityGame();bridge.run('changeRoom(141);player.x=390;player.y=443;player.vx=0');bridge.key('KeyD');bridge.run('for(let i=0;i<18;i++)update();draw()');assert.equal(bridge.run('bridgeCollapsed && region8Pending && bridgeFallTicks>=0 && room===141'),true,'walking onto the bridge starts its collapse');bridge.key('KeyC');bridge.key('KeyF');assert.equal(bridge.run('!toolQueued && activeCharacter==="robot"'),true,'story input is locked');
const bridgeReload=createGame({...bridge.storageData});assert.equal(bridgeReload.run('room===141 && bridgeFallTicks===0 && region8Pending'),true,'reloading resumes the bridge event');bridgeReload.key('Escape');bridgeReload.run('for(let i=0;i<20;i++)update()');assert.equal(bridgeReload.run('bridgeFallTicks'),0,'pausing also freezes the collapse');bridgeReload.key('Escape');bridgeReload.run('for(let i=0;i<150;i++)update();draw()');assert.equal(bridgeReload.run('room===142 && isColleague() && underworldEntered && !region8Pending && activeCheckpoint==="underGate"'),true,'the colleague takes over at the bottom of the chasm');
function colleagueGame(){const g=cityGame();g.run('changeRoom(141);beginCityBridgeFall();for(let i=0;i<150;i++)update();invulnerability=0;attackToolsRepaired=true;toolAmmo=4;steam=3;health=2');return g;}
const heroine=colleagueGame();for(const code of ['KeyF','KeyV','KeyQ','ShiftLeft','KeyI','KeyC'])heroine.key(code);heroine.run('update();draw()');assert.equal(heroine.run('isColleague() && !toolProjectile.active && !ironSpear.active && toolAmmo===4 && steam===3 && healTimer===0 && dashTimer===0 && !equipmentOpen'),true,'the colleague cannot use the robot equipment or skills');
heroine.run('player.x=350;player.y=443;checkpoint.activated=true;travelOpen=true;travelTo(0)');assert.equal(heroine.run('room===142 && travelOpen'),true,'solo adventure cannot be bypassed by old travel stations');heroine.run('travelOpen=false;player.x=100');
heroine.key('Space');heroine.run('for(let i=0;i<12;i++)update()');heroine.keyup('Space');heroine.run('for(let i=0;i<4;i++)update();globalThis.beforeSecondVy=player.vy');heroine.key('Space');heroine.run('update()');assert.ok(heroine.run('player.vy')>heroine.run('beforeSecondVy'),'no extra jump exists before the altar');heroine.keyup('Space');
heroine.run('changeRoom(145);player.x=910;player.y=443;player.vx=0');heroine.key('KeyE');heroine.run('update()');assert.equal(heroine.run('room'),145,'the altar must be visited before leaving');heroine.run('player.x=450');heroine.key('KeyE');heroine.run('update();draw()');assert.equal(heroine.run('colleagueDoubleJump && activeCheckpoint==="underAltar"'),true,'the altar grants her second jump');
// Actually climb the 160px rise using the two jumps, with no dash or invincibility.
heroine.run('changeRoom(146);player.x=260;player.y=363;player.grounded=true;player.vx=0;player.vy=0;invulnerability=0;health=4');heroine.key('Space');heroine.key('KeyD');heroine.run('for(let i=0;i<17;i++)update()');heroine.keyup('Space');heroine.key('Space');heroine.run('update()');assert.equal(heroine.run('doubleJumpUsed && player.vy<0'),true);
let upperLanding=false;for(let i=0;i<80;i++){if(heroine.run('player.x')>=450)heroine.keyup('KeyD');heroine.run('update()');if(heroine.run('player.grounded && player.y===203')){upperLanding=true;break;}}heroine.keyup('Space');heroine.keyup('KeyD');assert.equal(upperLanding,true,'double jump really reaches the high ledge of the broken well');assert.equal(heroine.run('health'),4);
heroine.run('changeRoom(143);steam=0;invulnerability=999;wildEnemies.forEach(e=>e.x=800);player.x=500;player.y=443;player.facing=1;player.vx=0;attackCooldown=0;colleagueComboTimer=0;wildEnemies[0].x=555');
for(let combo=0;combo<3;combo++){heroine.attack();heroine.run('update();draw()');assert.equal(heroine.run('colleagueCombo'),combo,'successive clicks advance the melee chain');heroine.run('for(let i=0;i<18;i++)update()');}assert.equal(heroine.run('steam'),0,'her sword never restores robot steam');
heroine.run('player.x=610;player.y=365;player.vx=0;player.vy=1;player.grounded=false;player.facing=1;attackCooldown=0;wildEnemies[1].x=650;wildEnemies[1].y=443;wildEnemies[1].health=2');heroine.key('KeyS');heroine.attack();heroine.run('update();draw()');heroine.keyup('KeyS');assert.equal(heroine.run('attackDown && wildEnemies[1].health===1 && player.vy<0'),true,'diagonal downward thrust damages and bounces off its target '+heroine.run('JSON.stringify({attackDown,attackCooldown,attackTimer,p:player,f:wildEnemies[1],keys:[...keys]})'));
heroine.run('changeRoom(147);player.x=520;player.y=443;player.vx=0;wildEnemies.forEach(e=>e.health=0)');heroine.key('KeyE');heroine.run('update()');assert.equal(heroine.run('underworldPower'),true,'the pump powers the lift');
heroine.run('changeRoom(148);player.x=910;player.y=443;player.vx=0');heroine.key('KeyE');heroine.run('update()');assert.equal(heroine.run('room'),148,'the guard locks the exit');
// Defeat both guards with actual sword inputs, preserving their hit and death handling.
heroine.run('wildEnemies.forEach(e=>e.shot.active=false);invulnerability=999');
for(let foe=0;foe<2;foe++)for(let hit=0;hit<24&&heroine.run(`wildEnemies[${foe}].health>0`);hit++){heroine.run(`{const f=wildEnemies[${foe}];Object.assign(player,{x:f.x-55,y:f.y,vx:0,vy:0,facing:1,grounded:true});attackCooldown=0}`);heroine.attack();heroine.run('update()');}
heroine.run('update()');assert.equal(heroine.run('underworldGuardDefeated'),true,'sword victory opens the lift road');
heroine.run('player.x=910;player.y=443;player.vx=0');heroine.key('KeyE');heroine.run('update();player.x=640;globalThis.preFinishMoney=money');heroine.key('KeyE');heroine.run('update();draw()');assert.equal(heroine.run('room===149 && underworldCompleted && money===preFinishMoney+80'),true,'the lift repairs the robot and unlocks switching');heroine.key('KeyE');heroine.run('update()');assert.equal(heroine.run('money'),heroine.run('preFinishMoney+80'),'the completion reward is only granted once');
heroine.run('health=2;steam=1;toolAmmo=2;player.x=400;player.y=280;player.vy=-3;player.grounded=false;doubleJumpUsed=true;attackCooldown=12');heroine.key('KeyC');assert.equal(heroine.run('!isColleague() && health===2 && steam===1 && toolAmmo===2 && doubleJumpUsed && player.vy===-3 && attackCooldown===12'),true,'switching in midair preserves damage, resources and jump usage');heroine.key('KeyC');assert.equal(heroine.run('isColleague() && health===2 && doubleJumpUsed'),true);
heroine.run('player.x=910;player.y=443;player.vx=0;player.vy=0;player.grounded=true');heroine.key('KeyE');heroine.run('update()');assert.equal(heroine.run('room'),136,'the repaired lift returns to the main city');heroine.key('KeyC');heroine.run('saveProgress()');const partyReload=createGame({...heroine.storageData});assert.equal(partyReload.run('underworldCompleted && colleagueDoubleJump && !isColleague() && underworldPower && underworldGuardDefeated'),true,'both character unlock and selected character survive reload');partyReload.key('KeyC');assert.equal(partyReload.run('isColleague()'),true,'switch remains usable after reload');
const heroineDeath=colleagueGame();heroineDeath.run('colleagueDoubleJump=true;underworldCheckpoints[1].station.activated=true;activeCheckpoint="underAltar";health=1;hurtPlayer(800);draw();for(let i=0;i<DEATH_DURATION;i++)update()');heroineDeath.key('KeyR');heroineDeath.run('draw()');assert.equal(heroineDeath.run('room===145 && isColleague() && colleagueDoubleJump && respawnTimer>0'),true,'death retains her character, unlocked movement and altar checkpoint');
const robotReturn=colleagueGame();robotReturn.run('underworldCompleted=true;colleagueDoubleJump=true;health=2;steam=3;player.x=100;player.y=443;player.vx=0;altar1Claimed=true;toolAmmo=4');robotReturn.key('KeyC');robotReturn.key('KeyQ');robotReturn.run('update()');assert.equal(robotReturn.run('!isColleague() && healTimer>0'),true,'robot switching restores steam repair');robotReturn.run('healTimer=0');robotReturn.key('KeyV');robotReturn.run('update()');assert.equal(robotReturn.run('ironSpear.active'),true,'robot switching restores the unlocked spear');robotReturn.key('KeyF');robotReturn.run('update()');assert.equal(robotReturn.run('toolAmmo'),3,'robot switching restores its repaired tool');
city.buttons['#restart-button']._click();assert.equal(city.run('!region7Entered && !underworldEntered && !underworldCompleted && !colleagueDoubleJump && !bridgeCollapsed && activeCharacter==="robot" && cityLoot.every(v=>!v)'),true,'new game clears city and party story state');
// Independent melee resources, distinct healing and close-range sword arts.
const swordArts=colleagueGame();swordArts.run('changeRoom(148);wildEnemies.forEach(e=>{e.health=0;e.shot.active=false});Object.assign(wildEnemies[0],{health:12,maxHealth:12,x:650,y:445,state:"recover",timer:999,stun:999});player.x=600;player.y=443;player.vx=0;player.facing=1;steam=2;health=2;invulnerability=999;colleagueResolve=0;colleagueComboTimer=0');
for(let i=0;i<3;i++){swordArts.run('attackCooldown=0');swordArts.attack();swordArts.run('update()');}assert.equal(swordArts.run('colleagueResolve===3 && steam===2 && wildEnemies[0].health===9'),true,'basic rapier hits earn sword intent independently of steam');
swordArts.run('player.vx=0;attackTimer=0;colleagueArtTimer=0;keys.clear()');swordArts.key('KeyQ');swordArts.run('update();draw()');assert.equal(swordArts.run('healTimer'),41,'the colleague begins her shorter sheathing heal');swordArts.run('for(let i=0;i<41;i++)update()');assert.equal(swordArts.run('health===3 && colleagueResolve===0 && steam===2 && colleagueHealCooldown===300'),true,'breath recovery consumes only sword intent and starts its cooldown');
swordArts.run('colleagueResolve=6');swordArts.key('KeyQ');swordArts.run('update()');assert.equal(swordArts.run('healTimer'),0,'the recovery cooldown prevents another immediate heal');swordArts.run('colleagueHealCooldown=0');swordArts.key('KeyQ');swordArts.run('update()');swordArts.key('KeyD');swordArts.run('update()');swordArts.keyup('KeyD');assert.equal(swordArts.run('healTimer===0 && colleagueResolve===6 && health===3'),true,'moving interrupts the sheathing heal without charging its cost');
swordArts.run('keys.clear();player.x=600;player.y=443;player.vx=0;player.grounded=true;player.facing=1;attackCooldown=0;colleagueArtCooldown=0;wildEnemies[0].x=650;wildEnemies[0].health=9');swordArts.key('KeyV');swordArts.run('update();draw()');assert.equal(swordArts.run('colleagueArtType==="thrust" && colleagueArtCooldown===90 && colleagueResolve===4 && wildEnemies[0].health===7 && !ironSpear.active && steam===2'),true,'forward sword art deals two melee damage and consumes two intent');
swordArts.key('KeyV');swordArts.run('update()');assert.equal(swordArts.run('colleagueResolve'),4,'a cooling sword art cannot consume intent again');
swordArts.run('keys.clear();attackCooldown=colleagueArtCooldown=0;player.y=443;player.grounded=true');swordArts.key('KeyW');swordArts.key('KeyV');swordArts.run('update();draw()');swordArts.keyup('KeyW');assert.equal(swordArts.run('colleagueArtType==="rise" && player.vy<0 && colleagueResolve===2'),true,'upward sword art launches into a rising slash');
swordArts.run('keys.clear();attackCooldown=colleagueArtCooldown=0;player.x=600;player.y=340;player.grounded=false;player.vy=0;doubleJumpUsed=true');swordArts.key('KeyS');swordArts.key('KeyV');swordArts.run('update();draw()');swordArts.keyup('KeyS');assert.equal(swordArts.run('colleagueArtType==="dive" && colleagueResolve===0 && doubleJumpUsed'),true,'falling sword art preserves spent double jump');
swordArts.run('underworldCompleted=true;colleagueResolve=5;colleagueHealCooldown=120;colleagueArtCooldown=80;health=2;steam=1;toolAmmo=2;player.y=300;player.grounded=false;saveProgress()');swordArts.key('KeyC');swordArts.key('KeyC');assert.equal(swordArts.run('colleagueResolve===5 && colleagueHealCooldown===120 && colleagueArtCooldown===80 && health===2 && steam===1'),true,'switching cannot refill sword intent or reset recovery cooldowns');
const intentReload=createGame({...swordArts.storageData});assert.equal(intentReload.run('colleagueResolve===5 && colleagueHealCooldown===120 && colleagueArtCooldown===80'),true,'intent and cooldowns persist across reload');
const practiceArts=cityGame();practiceArts.run('underworldEntered=underworldCompleted=bridgeCollapsed=true;activeCharacter="colleague";colleagueResolve=0;changeRoom(137);player.x=600;player.y=443;player.facing=1');practiceArts.key('KeyV');practiceArts.run('update()');assert.equal(practiceArts.run('cityPracticeHits===1 && colleagueResolve===0 && colleagueArtCooldown===90'),true,'the practice room supports free sword arts without farming healing resources');

// Mechanic City is gated by the party story and has a complete, saved exploration loop.
const mechanics=cityGame();mechanics.run('changeRoom(136);player.x=625;player.y=443;player.vx=0');mechanics.key('KeyE');mechanics.run('update()');assert.equal(mechanics.run('room===136 && !mechanicalEntered'),true,'the new elevator unlocks only after the deep-well chapter');mechanics.run('underworldEntered=underworldCompleted=bridgeCollapsed=true;activeCharacter="colleague";colleagueDoubleJump=true');mechanics.key('KeyE');mechanics.run('update();draw()');assert.equal(mechanics.run('room===150 && mechanicalEntered && activeCheckpoint==="mechanicalGate"'),true,'the city elevator reaches the mechanical citadel');
assert.equal(mechanics.run('mechanicalZones.length===10 && mechanicalEdges.length===11 && mechanicalCheckpoints.length===2'),true);
for(let id=150;id<=159;id++){mechanics.run(`changeRoom(${id});draw();mapOpen=true;draw();mapOpen=false;journalOpen=true;draw();journalOpen=false`);assert.equal(mechanics.run('wildEnemies.every(e=>Number.isFinite(e.health))'),true,'every room spawns its own valid mechanical foes');}
mechanics.run('changeRoom(158);player.x=910;player.y=443;player.vx=0;invulnerability=999');mechanics.key('KeyE');mechanics.run('update()');assert.equal(mechanics.run('room'),158,'the royal court is locked before both power bells');
for(const id of [153,158]){mechanics.run(`changeRoom(${id});wildEnemies.forEach(e=>e.health=0);player.x=520;player.y=443;player.vx=0`);mechanics.key('KeyE');mechanics.run('update()');}assert.equal(mechanics.run('mechanicalRelays.every(Boolean)'),true);
mechanics.run('changeRoom(152);const platform=roomPlatforms[room].find(p=>p.mechanicalLift);player.x=platform.x+20;player.y=platform.y-player.h;player.grounded=true;player.vx=0;player.vy=0;globalThis.liftY=player.y;for(let i=0;i<20;i++)update()');assert.ok(mechanics.run('player.y')<mechanics.run('liftY')-15,'moving platforms physically carry either character');
mechanics.run('changeRoom(154);player.x=520;player.y=443;player.vx=0');mechanics.key('KeyE');mechanics.run('update()');assert.equal(mechanics.run('mechanicalSurveyed'),true,'the clock archivist reveals the regional map');
mechanics.run('changeRoom(158);player.x=910;player.y=443;player.vx=0');mechanics.key('KeyE');mechanics.run('update()');assert.equal(mechanics.run('room'),159,'two bells open the royal court');mechanics.run('player.x=520;player.vx=0');mechanics.key('KeyE');mechanics.run('update()');assert.equal(mechanics.run('mechanicalArchiveRead'),false,'the final document requires defeating the guards');mechanics.run('wildEnemies.forEach(e=>e.health=0);globalThis.documentMoney=money');mechanics.key('KeyE');mechanics.run('update();draw()');assert.equal(mechanics.run('mechanicalArchiveRead && money===documentMoney+80'),true,'clearing the court grants the story document and first reward');mechanics.key('KeyE');mechanics.run('update()');assert.equal(mechanics.run('money'),mechanics.run('documentMoney+80'),'reading the archive twice does not farm rewards');
mechanics.run('changeRoom(155);player.x=350;player.y=443;player.vx=0;update()');assert.equal(createGame({...mechanics.storageData}).run('room===155 && mechanicalArchiveRead && mechanicalRelays.every(Boolean) && mechanicalSurveyed && isColleague()'),true,'new-area progress and either playable character reload correctly');
mechanics.run('changeRoom(150);player.x=0;player.y=443;player.vx=0');mechanics.key('KeyE');mechanics.run('update()');assert.equal(mechanics.run('room'),136,'the entrance returns to Crown Upper Town');
mechanics.buttons['#restart-button']._click();assert.equal(mechanics.run('!mechanicalEntered && !mechanicalArchiveRead && mechanicalRelays.every(v=>!v) && colleagueResolve===0 && colleagueArtCooldown===0'),true,'new game clears the new area and character resources');

// Expanded city stock, collections, environmental errands and replayable challenges.
const shopUpgrade=cityGame();shopUpgrade.run('money=1000;attackToolsRepaired=true;changeRoom(107);player.x=530;player.y=443;cityWorldTicks=1800');shopUpgrade.key('KeyE');shopUpgrade.run('update();draw()');shopUpgrade.key('Tab');shopUpgrade.key('Digit1');assert.equal(shopUpgrade.run('townCloakOwned[5] && townCloakStyle===6 && money===980'),true,'night discount applies to a new cloak on page two');shopUpgrade.key('Digit6');assert.equal(shopUpgrade.run('townCloakStyle'),0,'the original cloak is still freely selectable');shopUpgrade.key('Escape');
shopUpgrade.run('changeRoom(101);player.x=530;player.y=443;toolAmmo=0;health=1;steam=0');shopUpgrade.key('KeyE');shopUpgrade.run('update()');shopUpgrade.key('Tab');shopUpgrade.key('Digit1');assert.equal(shopUpgrade.run('toolAmmo'),4,'the city supplies shop sells the new ammunition pack');shopUpgrade.key('Digit2');assert.equal(shopUpgrade.run('health===2 && steam===1'),true,'a travel repair bundle restores both resources');shopUpgrade.key('Escape');
shopUpgrade.run('changeRoom(113);player.x=530;player.y=443');shopUpgrade.key('KeyE');shopUpgrade.run('update();ambientTime=0');shopUpgrade.key('Tab');for(let i=0;i<3;i++)shopUpgrade.key('Digit1');assert.equal(shopUpgrade.run('townPrizes[5]===1 && cityClawMisses[5]===0'),true,'three failed timing attempts guarantee the selected new collectible');shopUpgrade.key('Escape');
shopUpgrade.run('changeRoom(119);player.x=530;player.y=443');shopUpgrade.key('KeyE');shopUpgrade.run('update();draw()');shopUpgrade.key('Tab');shopUpgrade.key('Digit1');assert.equal(shopUpgrade.run('cityRecordsOwned[5] && cityMusicTrack===5'),true,'the sixth record can be permanently purchased and played');shopUpgrade.key('Escape');shopUpgrade.run('changeRoom(94);cityTicks=27;update();draw()');
shopUpgrade.run('changeRoom(95);player.x=530;player.y=443');shopUpgrade.key('KeyE');shopUpgrade.run('update();draw()');shopUpgrade.key('Digit3');shopUpgrade.key('Digit4');assert.equal(shopUpgrade.run('cityErrands[0]===1 && cityErrands[1]===1'),true,'the travel store offers two independent sightseeing errands');shopUpgrade.key('Escape');
for(let weather=0;weather<3;weather++)shopUpgrade.run(`changeRoom(94);cityWorldTicks=${weather*1200};update();draw()`);assert.equal(shopUpgrade.run('cityWeatherSeen.every(Boolean)'),true,'visiting streets records clear skies, rain and fog');
for(let d=0;d<8;d++)shopUpgrade.run(`changeRoom(${95+d*6})`);shopUpgrade.run('changeRoom(95);player.x=530;player.y=443;globalThis.errandMoney=money');shopUpgrade.key('KeyE');shopUpgrade.run('update()');shopUpgrade.key('Digit3');shopUpgrade.key('Digit4');assert.equal(shopUpgrade.run('cityErrands.every(n=>n===2) && money===errandMoney+55'),true,'both sightseeing rewards can be claimed');shopUpgrade.key('Digit3');shopUpgrade.key('Digit4');assert.equal(shopUpgrade.run('money'),shopUpgrade.run('errandMoney+55'),'sightseeing rewards are never duplicated');shopUpgrade.key('Escape');
shopUpgrade.run('changeRoom(125);player.x=350;player.y=443;cityWorldTicks=0');shopUpgrade.key('KeyE');shopUpgrade.run('update();player.x=530');shopUpgrade.key('KeyE');shopUpgrade.run('update();draw()');for(const tick of [24,72,120,168]){shopUpgrade.run(`while(cityRhythmTicks<${tick})update()`);shopUpgrade.key('KeyE');}shopUpgrade.run('while(cityRhythmTicks>=0)update()');assert.equal(shopUpgrade.run('cityArcadeLevel===1 && cityArcadeRewards[1] && cityRhythmBest[1]===4'),true,'fast-beat difficulty has its own score and first reward');
shopUpgrade.run('changeRoom(131);player.x=660;player.y=443;townPrizes[0]=townPrizes[1]=townPrizes[2]=1;globalThis.postageMoney=money');shopUpgrade.key('KeyE');shopUpgrade.run('update()');assert.equal(shopUpgrade.run('cityReplySent && money===postageMoney-5'),true,'mail store sends a paid reply without using combat items');shopUpgrade.key('KeyE');shopUpgrade.run('update()');assert.equal(shopUpgrade.run('cityLoot[37] && money===postageMoney+15'),true,'the postcard counter grants a unique collection reward');
shopUpgrade.run('changeRoom(137);player.x=530;player.y=443;player.vx=0;activeCharacter="robot";globalThis.practiceMoney=money');shopUpgrade.key('KeyE');shopUpgrade.run('update();player.x=600;player.facing=1');for(let i=0;i<6;i++){shopUpgrade.attack();shopUpgrade.run('for(let j=0;j<23;j++)update()');}assert.equal(shopUpgrade.run('cityPracticeRewards[0] && money===practiceMoney+20'),true,'real sword hits complete the timed practice challenge');
shopUpgrade.run('townCloakStyle=6;cityMusicTrack=5;activeCheckpoint="region7Gate";saveProgress()');const shopsReload=createGame({...shopUpgrade.storageData});assert.equal(shopsReload.run('townCloakOwned.length===9 && townCloakOwned[5] && townCloakStyle===6 && townPrizes[5]===1 && cityRecordsOwned[5] && cityMusicTrack===5 && cityErrands.every(n=>n===2) && cityArcadeRewards[1] && cityPracticeRewards[0] && cityReplySent'),true,'expanded shop collections, errands, records and rewards survive reload');
shopUpgrade.buttons['#restart-button']._click();assert.equal(shopUpgrade.run('cityErrands.every(n=>n===0) && cityClawMisses.every(n=>n===0) && !cityReplySent && !cityPracticeRewards.some(Boolean) && cityRecordsOwned.slice(3).every(v=>!v)'),true,'new game resets expanded city progress');

// Currency upgrades affect both playable melee styles and persist independently of equipment.
const upgrades=cityGame();upgrades.run('player.x=350;player.y=443;money=6000');upgrades.key('KeyU');upgrades.run('draw();globalThis.panelTicks=cityWorldTicks;for(let i=0;i<20;i++)update()');assert.equal(upgrades.run('upgradeOpen && cityWorldTicks===panelTicks'),true,'upgrade panel freezes gameplay');upgrades.key('Enter');assert.equal(upgrades.run('weaponLevel===1 && money===5760'),true);for(let i=0;i<5;i++)upgrades.key('Enter');assert.equal(upgrades.run('weaponLevel===6 && money===360'),true,'six damage upgrades have explicit escalating costs');upgrades.key('Enter');assert.equal(upgrades.run('money'),360,'maximum upgrade cannot be purchased again');upgrades.key('KeyU');
upgrades.run('changeRoom(148);underworldEntered=underworldCompleted=bridgeCollapsed=true;wildEnemies.forEach(e=>e.health=0);Object.assign(wildEnemies[0],{health:12,maxHealth:12,x:650,y:445,stun:999});player.x=600;player.y=443;player.vx=0;player.facing=1;steam=0;attackCooldown=0;invulnerability=999');upgrades.attack();upgrades.run('update()');assert.equal(upgrades.run('wildEnemies[0].health===9.5 && steam===1'),true,'max-level robot melee deals 2.5 damage and grants only one steam');upgrades.run('activeCharacter="colleague";attackCooldown=0;colleagueResolve=6;wildEnemies[0].health=12;player.x=600;player.vx=0;colleagueArtCooldown=0');upgrades.key('KeyV');upgrades.run('update()');assert.equal(upgrades.run('wildEnemies[0].health===8.5 && colleagueResolve===4'),true,'the same upgrade makes the sword art deal 3.5 damage');upgrades.run('saveProgress()');assert.equal(createGame({...upgrades.storageData}).run('weaponLevel'),6);
// Fractional melee damage never bleeds into tools, skips deaths, or multiplies resources.
assert.equal(upgrades.run('currentMeleeDamage'),1,'temporary melee scaling is restored after a swing');
upgrades.run('activeCharacter="robot";changeRoom(151);invulnerability=999;wildEnemies.forEach(e=>e.health=0);Object.assign(wildEnemies[0],{health:3,maxHealth:3,x:230,y:445,stun:999});player.x=180;player.y=443;player.vx=0;player.facing=1;steam=0;attackCooldown=0;globalThis.huntBefore=mechanicalHunts');
upgrades.attack();upgrades.run('update()');assert.equal(upgrades.run('wildEnemies[0].health'),.5,'fractional damage preserves remaining HP');upgrades.run('attackCooldown=0');upgrades.attack();upgrades.run('update()');assert.equal(upgrades.run('wildEnemies[0].health===0 && steam===2 && mechanicalHunts===Math.min(6,huntBefore+1)'),true,'a fractional lethal hit clamps to zero and counts one kill');
upgrades.run('wildEnemies[0].health=3;damageWildEnemy(wildEnemies[0],false)');assert.equal(upgrades.run('wildEnemies[0].health'),2,'ordinary tool damage keeps its original one-point damage');
upgrades.run('changeRoom(160);mechanicalBoss.intro=0;mechanicalBoss.health=.5;mechanicalBoss.state="recover";mechanicalBoss.timer=999;mechanicalBoss.x=650;player.x=600;player.y=443;player.vx=0;player.facing=1;attackCooldown=0;globalThis.coinBefore=money');upgrades.attack();upgrades.run('update()');assert.equal(upgrades.run('mechanicalBoss.health===0 && mechanicalBossDefeated[0] && money===coinBefore+80'),true,'fractional Boss HP still triggers victory and pays one reward');
const poorUpgrade=cityGame();poorUpgrade.run('player.x=350;player.y=443;money=239');poorUpgrade.key('KeyU');poorUpgrade.key('Enter');assert.equal(poorUpgrade.run('weaponLevel===0 && money===239'),true,'an unaffordable upgrade cannot spend coins or raise damage');
const priorUpgrade=createGame({'steam-city-progress-v1':JSON.stringify({weaponLevel:3,money:123})});assert.equal(priorUpgrade.run('weaponLevel===3 && weaponDamage()===1.75 && weaponDamage(true)===2.75 && money===123'),true,'existing upgrade levels and money survive the balance adjustment');
upgrades.run('player.x=350;player.y=443;changeRoom(94);player.x=350;upgradeOpen=true;draw();upgradeOpen=false');assert.ok(upgrades.labels.includes('近戰武器強化 Lv.6/6'));assert.ok(upgrades.labels.some(t=>String(t).includes('每級只增加 0.25')),'the upgrade UI states the smaller growth and capped damage');
upgrades.run('changeRoom(136);player.x=100;player.y=443');upgrades.key('KeyU');assert.equal(upgrades.run('upgradeOpen'),false,'upgrades require an activated rest station');
upgrades.key('KeyL');upgrades.run('draw();globalThis.taskClock=cityWorldTicks;for(let i=0;i<10;i++)update()');assert.equal(upgrades.run('taskOpen && cityWorldTicks===taskClock && taskEntries().some(q=>q.title==="碎鏡封印")'),true,'task menu exposes descriptions and freezes world state');upgrades.key('ArrowDown');upgrades.key('Tab');upgrades.run('draw()');assert.equal(upgrades.run('taskSelection'),3);upgrades.key('Escape');assert.equal(upgrades.run('taskOpen'),false);

// Both new bosses have gated arenas, phase changes, distinct attacks and safe rematches.
for(const bossId of [160,161]){
 const g=cityGame();g.run('underworldEntered=underworldCompleted=bridgeCollapsed=true;mechanicalEntered=true;mechanicalRelays=[false,false];mechanicalArchiveRead=false;changeRoom(159);enterMechanicalBoss('+bossId+')');assert.equal(g.run('isMechanicalBossRoom()'),false,'power requirements cannot be skipped');g.run('mechanicalRelays=[true,true];mechanicalArchiveRead=true;enterMechanicalBoss('+bossId+');mechanicalBoss.intro=0;invulnerability=99999;draw();mapOpen=true;draw();mapOpen=false');assert.equal(g.run('room'),bossId);
 g.run('player.x=0;player.y=443;player.vx=0');g.key('KeyE');g.run('update()');assert.equal(g.run('room'),bossId,'active arena locks the exit');
 g.run('mechanicalBoss.state="idle";mechanicalBoss.timer=1;update()');assert.equal(g.run('mechanicalBoss.state'), 'tell');g.run('for(let i=0;i<55;i++)update();draw()');assert.ok(g.run('mechanicalBoss.state!=="idle"'),'a readable warning leads to a real attack');
 g.run('mechanicalBoss.move="'+(bossId===160?'jury':'reflect')+'";mechanicalBoss.state="tell";mechanicalBoss.timer=1;update();draw()');assert.ok(g.run('mechanicalBossHazards.length')>=3,'the two bosses create their distinct hazard patterns');
 g.run('mechanicalBoss.health=Math.ceil(mechanicalBoss.maxHealth/2)+1;damageMechanicalBoss(false)');assert.equal(g.run('mechanicalBoss.phase'),2,'half health changes the combat phase');
 g.run('mechanicalBoss.health=1;mechanicalBoss.state="recover";mechanicalBoss.timer=999;mechanicalBoss.x=650;mechanicalBoss.y=485-mechanicalBoss.h;player.x=600;player.y=443;player.facing=1;player.vx=0;attackCooldown=0;globalThis.beforeReward=money');g.attack();g.run('update();draw()');assert.equal(g.run('mechanicalBossDefeated[room-160] && mechanicalBossHazards.length===0 && money===beforeReward+mechanicalBossSpec().reward'),true,'actual sword victory records progress and clears hazards');
 g.key('KeyT');g.run('mechanicalBoss.intro=0;mechanicalBoss.health=1;mechanicalBoss.state="recover";mechanicalBoss.timer=999;mechanicalBoss.x=650;player.x=600;player.y=443;player.facing=1;attackCooldown=0');g.attack();g.run('update()');assert.equal(g.run('bossRematchRoom===null && money===beforeReward+mechanicalBossSpec().reward'),true,'rematches do not duplicate money');
 g.run('mechanicalHunts=6;visitedRooms[155]=true;changeRoom(150);player.x=520;player.y=443;player.vx=0;globalThis.beforeQuest=money');g.key('KeyE');g.run('update()');assert.equal(g.run('mechanicalQuestClaimed[0] && mechanicalQuestClaimed[1] && mechanicalQuestClaimed['+(bossId===160?2:3)+']'),true,'the board claims ready exploration, hunt and boss quests');const earned=g.run('money');g.key('KeyE');g.run('update()');assert.equal(g.run('money'),earned,'quest rewards are paid only once');
 g.run('mechanicalCheckpoints[0].station.activated=true;activeCheckpoint="mechanicalGate";saveProgress()');assert.equal(createGame({...g.storageData}).run('mechanicalBossDefeated['+(bossId-160)+'] && mechanicalHunts===6 && mechanicalQuestClaimed['+(bossId===160?2:3)+']'),true,'boss and quest progress survive reload');
}

// Procedural music uses different compositions, instruments and tempos, including previews in shop menus.
const musicTest=cityGame();musicTest.run(`globalThis.musicNotes=[];globalThis.musicOsc=[];const fakeParam=()=>({value:.02,setValueAtTime(v){this.value=v;},exponentialRampToValueAtTime(v){this.value=v;},cancelScheduledValues(){}});audioContext={state:'running',currentTime:0,destination:{},createGain:()=>({gain:fakeParam(),connect(){},disconnect(){}}),createOscillator:()=>{const o={type:'sine',frequency:{setValueAtTime(v){o.hz=v;},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){musicNotes.push([o.type,o.hz]);},stop(t){o.end=t;}};musicOsc.push(o);return o;}};`);
const signatures=[];for(let i=0;i<6;i++){musicTest.run('changeRoom(119);townMenu="records";cityMusicTrack='+i+';musicNotes.length=0;backgroundMusic.stop();for(let t=0;t<160;t++){audioContext.currentTime+=1/60;for(const o of musicOsc)if(!o.done&&o.end<=audioContext.currentTime){o.done=true;o.onended?.();}update();}');assert.equal(musicTest.run('backgroundMusic.state.key'),'record'+i,'records preview their actual full score while the shop is open');signatures.push(musicTest.run('JSON.stringify(musicNotes)'));}assert.equal(new Set(signatures).size,6,'all six records have audibly different note and instrument sequences');
musicTest.run('townMenu=null;changeRoom(150);update()');assert.equal(musicTest.run('backgroundMusic.state.key'),'mechanical');musicTest.run('changeRoom(142);update()');assert.equal(musicTest.run('backgroundMusic.state.key'),'deep');musicTest.run('paused=true;update()');assert.equal(musicTest.run('backgroundMusic.state.key'),null,'pause stops the background score');musicTest.run('paused=false;muted=true;update()');assert.equal(musicTest.run('backgroundMusic.state.key'),null,'mute stops background voices');musicTest.run('muted=false;changeRoom(160);mechanicalBoss.phase=2;update()');assert.equal(musicTest.run('backgroundMusic.state.key'),'judge2','new boss phase two has its own faster score');

// Regional health stays fixed rather than inflating with purchased damage.
const healthBalance=cityGame();healthBalance.run('weaponLevel=6;underworldEntered=underworldCompleted=bridgeCollapsed=true;mechanicalEntered=true;changeRoom(151);wildEnemies[1].health=0;wildEnemies[0].state="recover";wildEnemies[0].timer=999;player.x=180;player.y=443;player.facing=1;player.vx=0;invulnerability=999;attackCooldown=0');assert.equal(healthBalance.run('wildEnemies[0].health'),5,'late-area melee guards start with five HP');healthBalance.attack();healthBalance.run('update()');assert.equal(healthBalance.run('wildEnemies[0].health'),2.5,'even maximum ordinary melee does not one-shot a late guard');healthBalance.run('attackCooldown=0');healthBalance.attack();healthBalance.run('update()');assert.equal(healthBalance.run('wildEnemies[0].health'),0,'two maximum melee hits defeat the late guard');
healthBalance.run('changeRoom(160);mechanicalBoss.intro=0;mechanicalBoss.state="recover";mechanicalBoss.timer=999;mechanicalBoss.x=650;player.x=600;player.y=443;player.vx=0;player.facing=1;globalThis.damageSwings=0');assert.equal(healthBalance.run('mechanicalBoss.health'),40);for(let i=0;i<16;i++){healthBalance.run('attackCooldown=0;player.x=600;player.vx=0;damageSwings++');healthBalance.attack();healthBalance.run('update()');if(i===14)assert.equal(healthBalance.run('mechanicalBoss.health'),2.5,'the late boss survives fifteen ordinary max-level strikes');}assert.equal(healthBalance.run('mechanicalBossDefeated[0] && mechanicalBoss.health===0 && damageSwings===16'),true,'the late boss takes sixteen landed max-level sword strikes');
healthBalance.run('weaponLevel=0;changeRoom(151)');assert.equal(healthBalance.run('wildEnemies[0].health'),5,'enemy HP does not secretly scale upward with weapon upgrades');healthBalance.run('changeRoom(3)');assert.equal(healthBalance.run('boss.maxHealth'),10,'tutorial Boss health remains approachable');healthBalance.run('changeRoom(27)');assert.equal(healthBalance.run('boss.maxHealth'),14,'the forest Boss progresses beyond tutorial health');

// Two real region-8 bosses gate the new music wing and its dedicated key.
function resonanceGame(){const g=colleagueGame();g.run('underworldCompleted=true;colleagueDoubleJump=true;health=4;invulnerability=99999');return g;}
const wing=resonanceGame();wing.run('changeRoom(144);player.x=700;player.y=343;player.vx=0');wing.key('KeyE');wing.run('update()');assert.equal(wing.run('room===144 && !resonanceEntered && !resonanceKeyOwned'),true,'the music wing cannot open before the two deep bosses');
for(const id of [172,173]){wing.run('changeRoom('+(id===172?147:148)+');player.x='+(id===172?735:705)+';player.y='+(id===172?363:343)+';player.vx=0;player.vy=0;player.grounded=true');wing.key('KeyE');wing.run('update();draw();mapOpen=true;draw();mapOpen=false');assert.equal(wing.run('room'),id,'each deep boss is reached from its own elevated gate');wing.run('mechanicalBoss.intro=0;mechanicalBoss.health=1;mechanicalBoss.state="recover";mechanicalBoss.timer=999;mechanicalBoss.x=650;player.x=600;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');wing.attack();wing.run('update();draw()');assert.equal(wing.run('deepBossDefeated['+(id-172)+']'),true);assert.equal(wing.run('resonanceKeyOwned'),false,'optional deep bosses do not bypass the city route');}
for(const id of [160,161]){wing.run('mechanicalEntered=true;mechanicalRelays=[true,true];mechanicalArchiveRead=true;changeRoom('+id+');mechanicalBoss.intro=0;mechanicalBoss.health=1;damageMechanicalBoss(false)');assert.equal(wing.run('resonanceKeyOwned'),id===161,'the second city Boss grants the shared key');}
wing.run('changeRoom(159);player.x=730;player.y=348;player.vx=0');wing.key('KeyE');wing.run('update();draw()');assert.equal(wing.run('room===162 && resonanceEntered && resonanceCheckpoint.station.activated && activeCheckpoint==="resonanceGate"'),true,'the shared key opens the music wing and its rest station');
wing.run('player.x=520;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update()');assert.equal(wing.run('resonanceTuningFork && resonanceQuestStates[0]===1'),true,'the tuner gives a story tuning fork and a quest');
// Regression: keyboard and pointer notes work without a hidden position check after opening E.
wing.run('changeRoom(163);player.x=70;player.y=443;player.vx=0');wing.key('Digit1');assert.ok(wing.run('logMessage.includes("靠近")'),'unfocused distant input gives visible feedback');wing.key('KeyE');wing.run('update();draw()');assert.equal(wing.run('resonancePanelOpen'),true,'E opens an explicit piano panel from the room');wing.key('Digit2');assert.equal(wing.run('resonanceInput.length'),0,'wrong notes reset progress without damage');wing.key('KeyR');wing.key('Digit1');wing.key('Digit3');wing.key('Digit4');assert.equal(wing.run('resonancePuzzles[0] && !resonancePanelOpen'),true,'1 / 3 / 4 actually unlocks and closes the three-tone lock');
wing.run('player.x=0;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update()');assert.equal(wing.run('room'),162,'left exit stays usable after solving the piano');wing.run('changeRoom(163);player.x=910;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update()');assert.equal(wing.run('room'),164,'right exit takes priority over reopening the puzzle panel');
wing.run('player.x=150;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update();draw()');assert.equal(wing.run('resonancePanelOpen && resonanceRhythmActive'),true);for(const tick of [48,96,144,192]){wing.run('while(resonanceRhythmTick<'+tick+')update()');wing.key('KeyE');}assert.equal(wing.run('resonancePuzzles[1] && !resonancePanelOpen && roomPlatforms[164].filter(p=>p.noteBridge).every(p=>p.hidden===0)'),true,'four real beat taps permanently restore the bridge');wing.run('player.x=910;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update()');assert.equal(wing.run('room'),165,'the rhythm room can be left after success');
wing.run('changeRoom(167);player.x=70;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update();draw()');wing.clickCanvas(755,173);assert.equal(wing.run('!resonancePanelOpen && !paused'),true,'the visible close button leaves the puzzle without pausing');wing.key('KeyE');wing.run('update()');wing.clickCanvas(290,335);wing.run('for(let i=0;i<10;i++)update()');wing.clickCanvas(665,335);assert.equal(wing.run('resonancePuzzles[2] && !resonancePanelOpen && !attackQueued'),true,'clickable low-string and crystal keys solve the duet without attacking');wing.run('player.x=910;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update()');assert.equal(wing.run('room'),168,'the chord room can be left after success');
for(const id of [165,168]){wing.run('changeRoom('+id+');player.x=680;player.y=roomPlatforms[room][3].y-player.h;player.grounded=true;player.vx=0;wildEnemies.forEach(e=>e.health=0)');wing.key('KeyE');wing.run('update();draw()');}assert.equal(wing.run('resonancePages.every(Boolean)'),true,'both high-ledge score fragments can be collected');wing.run('changeRoom(166);player.x=520;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update()');wing.key('KeyE');wing.run('update()');assert.equal(wing.run('resonanceQuestStates[1]'),2,'the musician accepts and rewards the two-page quest');
wing.run('changeRoom(169);player.x=910;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update();draw();resonanceBoss.intro=0;resonanceBoss.clock=0;resonanceBoss.vulnerable=false;player.x=600;player.y=443;player.vx=0;player.facing=1;attackCooldown=0;globalThis.closedHealth=resonanceBoss.health');wing.attack();wing.run('update()');assert.equal(wing.run('resonanceBoss.health'),wing.run('closedHealth'),'the finale cannot be brute-forced outside its musical opening');wing.run('resonanceBoss.clock=150;attackCooldown=0;player.x=600;player.vx=0');wing.attack();wing.run('update();draw()');assert.equal(wing.run('resonanceBoss.health'),35,'the fourth rest beat opens a real counterattack window');
wing.run('resonanceBoss.health=19;resonanceBoss.vulnerable=true;damageResonanceBoss(false)');assert.equal(wing.run('resonanceBoss.phase===2 && resonanceBeatFrames()===40 && resonanceBoss.intro>0'),true,'half health starts a faster second movement');wing.run('resonanceBoss.intro=0;resonanceBoss.clock=125;resonanceBoss.health=1;player.x=600;player.y=443;player.vx=0;player.facing=1;attackCooldown=0;globalThis.finaleMoney=money');wing.attack();wing.run('update();draw()');assert.equal(wing.run('resonanceBossDefeated && resonanceFinalScore && money===finaleMoney+120'),true,'the final musical victory grants its score and once-only reward');
wing.key('KeyT');wing.run('resonanceBoss.intro=0;resonanceBoss.clock=150;resonanceBoss.health=1;player.x=600;player.y=443;player.facing=1;attackCooldown=0');wing.attack();wing.run('update()');assert.equal(wing.run('bossRematchRoom===null && money===finaleMoney+120'),true,'musical rematches cannot duplicate rewards');wing.run('activeCheckpoint="resonanceGate";saveProgress()');const wingReload=createGame({...wing.storageData});assert.equal(wingReload.run('room===162 && resonanceKeyOwned && resonanceEntered && resonancePuzzles.every(Boolean) && resonancePages.every(Boolean) && resonanceFinalScore'),true,'key, puzzles, items and final victory survive reload');
wing.run('changeRoom(163);resonancePuzzles[0]=false;player.x=490;player.y=443;player.vx=0');wing.key('KeyE');wing.run('update()');wing.key('Escape');assert.equal(wing.run('!resonancePanelOpen && !paused'),true,'Escape always closes an unsolved piano panel');wing.run('player.x=0;player.y=443');wing.key('KeyE');wing.run('update()');assert.equal(wing.run('room'),162,'even an unsolved puzzle room always permits retreat');
for(const id of [...Array(9)].map((_,i)=>162+i)){wing.run('changeRoom('+id+');draw();mapOpen=true;draw();mapOpen=false;journalOpen=true;draw();journalOpen=false');}
// Distinct NPC identities retain their silhouettes in near/far rendering, with consistent hero animation state.
assert.equal(wing.run('new Set(Object.values(ClockworkNPC.profiles).map(p=>[p.h,p.w,p.head,p.body,p.hat,p.prop].join("/"))).size===Object.keys(ClockworkNPC.profiles).length'),true,'no two named NPC rigs share the same morphology and accessories');wing.run('Object.keys(ClockworkNPC.profiles).forEach(id=>{ClockworkNPC.draw(ctx,id,400,485,{time:110,distance:20,playerX:430,talking:true});ClockworkNPC.draw(ctx,id,400,485,{time:210,distance:800,playerX:100});});for(const id of ["protagonist","colleague"])for(const amount of [0,.25,.75,1])ClockworkNPC.drawFragments(ctx,id,amount,{reviving:true,facing:1,time:20})');
wing.run('changeRoom(162);health=4;invulnerability=0;hurtPlayer(800);draw();globalThis.animClock=heroAnimation.clock;paused=true;for(let i=0;i<10;i++)update()');assert.equal(wing.run('heroAnimation.hurt===20 && heroAnimation.clock===animClock'),true,'hurt animation is triggered and pauses with gameplay');wing.run('paused=false;update()');assert.equal(wing.run('heroAnimation.hurt'),19,'hurt animation recovers on active gameplay frames');
wing.buttons['#restart-button']._click();assert.equal(wing.run('!resonanceEntered && !resonanceKeyOwned && !resonanceTuningFork && !resonanceBossDefeated && deepBossDefeated.every(v=>!v) && resonancePuzzles.every(v=>!v)'),true,'new game resets the entire music-wing progression');


// Both hero rigs animate in play, freeze in menus, and keep their original colliders.
for(const character of ['robot','colleague']){
 const g=cityGame();g.run(`underworldEntered=underworldCompleted=bridgeCollapsed=true;colleagueDoubleJump=true;activeCharacter='${character}';changeRoom(94);health=playerMaxHealth();invulnerability=0;player.x=430;player.y=443;player.grounded=true;player.vx=0;roomTitleTimer=0;`);
 const beforeBox=g.run('JSON.stringify({w:player.w,h:player.h})');
 g.key('KeyD');g.run('for(let i=0;i<18;i++)update();draw()');g.keyup('KeyD');
 assert.equal(g.run('heroAnimation.step>0 && heroPose().walking'),true,character+' walk cycles follow real movement');
 g.run('for(let i=0;i<260;i++)update();draw()');assert.equal(g.run('heroAnimation.idle>210'),true,character+' idle gesture is reached after standing still');
 const clock=g.run('heroAnimation.clock');g.key('Tab');g.run('for(let i=0;i<30;i++)update();draw()');assert.equal(g.run('heroAnimation.clock'),clock,'map pauses the local pose clock');g.key('Tab');
 g.run('invulnerability=0;hurtPlayer(player.x+100);draw()');assert.equal(g.run('heroAnimation.hurt===20 && heroAnimation.hurtDirection===-1'),true,'hit reacts away from its real source');
 g.run('for(let i=0;i<21;i++)update()');assert.equal(g.run('heroAnimation.hurt'),0,'hurt pose settles without affecting the immunity duration');
 g.run('player.y=390;player.vy=0;player.grounded=false;heroAnimation.grounded=false;for(let i=0;i<30&&!player.grounded;i++)update();update();draw()');assert.ok(g.run('heroAnimation.land')>0,'landing produces a short compression pose');
 g.run('health=1;invulnerability=0;hurtPlayer(100);globalThis.fragmentsBefore=JSON.stringify({x:player.x,y:player.y,health,deathTimer});draw();draw();');assert.equal(g.run('JSON.stringify({x:player.x,y:player.y,health,deathTimer})===fragmentsBefore'),true,'fragment rendering is side-effect free');
 for(const frame of [1,10,27,53])g.run(`deathTimer=${frame};draw()`);
 g.run('deathTimer=1;update()');g.key('KeyR');assert.equal(g.run('respawnTimer===RESPAWN_DURATION && activeCharacter==="'+character+'"'),true,'respawn keeps the selected hero');
 for(const frame of [48,36,24,12,1])g.run(`respawnTimer=${frame};draw()`);g.run('update()');
 assert.equal(g.run('JSON.stringify({w:player.w,h:player.h})'),beforeBox,'visual motion never changes hitbox dimensions');
}

// Natural arena scripts cover different geometry, not simply renamed shared charges.
const arenaPatterns=[];
for(const id of [160,161,172,173]){
 const g=resonanceGame();g.run(`mechanicalEntered=true;mechanicalRelays=[true,true];mechanicalArchiveRead=true;deepBossDefeated=[false,false];changeRoom(${id});mechanicalBoss.intro=0;invulnerability=99999;player.x=110;player.y=443;globalThis.seenMoves=new Set();globalThis.seenHazards=new Set();`);
 g.run('for(let i=0;i<1600;i++){update();seenMoves.add(mechanicalBoss.move);for(const h of mechanicalBossHazards){seenHazards.add(h.kind);if(!Number.isFinite(h.x+h.y+h.w+h.h))throw Error("invalid hazard geometry");}if(i%40===0)draw();}');
 assert.ok(g.run('seenMoves.size')>=3,'every arena naturally reaches at least three attacks');
 arenaPatterns.push(g.run('[...seenHazards].sort().join(",")'));
}
assert.equal(new Set(arenaPatterns).size,4,'the four arenas have different hazard families');
const decree=resonanceGame();decree.run('mechanicalEntered=true;changeRoom(160);mechanicalBoss.intro=0;mechanicalBoss.state="perform";mechanicalBoss.move="decree";mechanicalBoss.rule="jump";mechanicalBoss.timer=1;mechanicalBoss.startX=200;mechanicalBoss.distance=0;player.x=200;player.y=443;health=4;invulnerability=0;updateMechanicalBoss()');assert.equal(decree.run('health'),3,'ignoring a decree deals one actual hit');
decree.run('mechanicalBoss.state="perform";mechanicalBoss.timer=1;player.y=350;invulnerability=0;updateMechanicalBoss()');assert.equal(decree.run('health'),3,'obeying the same jump decree avoids damage');
const reflections=resonanceGame();reflections.run('changeRoom(161);mechanicalBoss.intro=0;mechanicalBoss.state="recover";mechanicalBoss.timer=999;mechanicalBossHazards.length=0;extraHazard("mirror",874,300,18,18,{vx:4,vy:0,life:100,bounces:0});updateMechanicalBoss()');assert.equal(reflections.run('mechanicalBossHazards[0].vx<0 && mechanicalBossHazards[0].bounces===1'),true,'mirror projectiles reflect from the arena boundary');
const flooding=resonanceGame();flooding.run('changeRoom(172);mechanicalBoss.intro=0;mechanicalBoss.state="perform";mechanicalBoss.move="flood";mechanicalBoss.timer=100;mechanicalBoss.age=0;mechanicalBossHazards.length=0;extraHazard("water",65,485,830,0,{life:155});for(let i=0;i<50;i++)updateMechanicalBoss()');assert.equal(flooding.run('mechanicalBossHazards[0].y===407 && roomPlatforms[172].some(p=>p.y===385)'),true,'flood rises below the safe side platforms');
const frostField=newBossGame(0);frostField.run('aerialBoss.state="warning";aerialBoss.move="mist";aerialBoss.timer=1;invulnerability=0;health=4;player.x=160;player.y=443;updateAerialBoss()');assert.equal(frostField.run('health'),3,'active cold fog damages a player standing inside it');

const beatEdges=resonanceGame();beatEdges.run('resonanceKeyOwned=resonanceEntered=true;changeRoom(171);resonanceBoss.intro=0;resonanceBoss.clock=143;updateResonanceBoss()');assert.equal(beatEdges.run('resonanceBeat()===3 && resonanceBoss.vulnerable'),true,'the first visible rest frame opens the same attack window');beatEdges.run('resonanceBoss.clock=191;resonanceBoss.exposed=0;updateResonanceBoss()');assert.equal(beatEdges.run('resonanceBeat()===0 && !resonanceBoss.vulnerable'),true,'the displayed preparation frame closes the core immediately');


// Cosmetic categories are shared collections with separate per-character outfits.
const wardrobe=cityGame();wardrobe.run('underworldCompleted=underworldEntered=bridgeCollapsed=true;money=500;cityWorldTicks=0;changeRoom(107);player.x=530;player.y=443');wardrobe.key('KeyE');wardrobe.run('update();draw()');
assert.equal(wardrobe.run('townMenu==="clothes" && wardrobeSlot==="cape"'),true,'both clothing shops open the complete wardrobe');
wardrobe.clickCanvas(130,160);assert.equal(wardrobe.run('wardrobeSlot'), 'head','category tabs accept scaled canvas clicks');
wardrobe.key('Digit1');assert.equal(wardrobe.run('wardrobeSelections.robot.head===1 && wardrobeOwned.head[0] && money===478'),true,'a headpiece is bought and equipped once');
wardrobe.key('KeyC');assert.equal(wardrobe.run('wardrobeCharacter==="colleague" && activeCharacter==="robot"'),true,'trying on a companion outfit does not switch the world character or resources');
wardrobe.key('Digit1');assert.equal(wardrobe.run('wardrobeSelections.colleague.head===1 && money===478'),true,'the other character may wear an owned item free');
wardrobe.key('Digit6');assert.equal(wardrobe.run('wardrobeSelections.colleague.head===0 && wardrobeSelections.robot.head===1'),true,'restoring one outfit does not change the other hero');
wardrobe.key('ArrowRight');assert.equal(wardrobe.run('wardrobeSlot'), 'body');wardrobe.clickCanvas(600,255);assert.equal(wardrobe.run('wardrobeSelections.colleague.body===1 && wardrobeOwned.body[0] && money===450'),true,'body clothes accept mouse purchases');
wardrobe.key('ArrowRight');wardrobe.key('Digit2');wardrobe.key('ArrowRight');wardrobe.key('Digit3');assert.equal(wardrobe.run('wardrobeSelections.colleague.face===2 && wardrobeSelections.colleague.shoes===3'),true,'facewear and footwear can be mixed independently');
wardrobe.key('ArrowRight');wardrobe.key('Tab');wardrobe.key('Digit1');assert.equal(wardrobe.run('wardrobeSelections.colleague.cape===6 && townCloakStyle===0 && townCloakOwned[5]'),true,'cape pages equip her outfit without changing the robot cloak');
wardrobe.run('saveProgress()');const wardrobeReload=createGame({...wardrobe.storageData});assert.equal(wardrobeReload.run('wardrobeSelections.robot.head===1 && wardrobeSelections.colleague.body===1 && wardrobeSelections.colleague.face===2 && wardrobeSelections.colleague.shoes===3 && wardrobeSelections.colleague.cape===6 && townCloakStyle===0'),true,'all independent outfits and collections survive reload');
wardrobe.run('wardrobeCharacter="robot";chooseWardrobeSlot("body");money=0;buyWardrobe(3)');assert.equal(wardrobe.run('!wardrobeOwned.body[3] && wardrobeSelections.robot.body===0 && money===0'),true,'an unaffordable cosmetic cannot equip or unlock itself');
wardrobe.run('cityWorldTicks=1800;money=100;chooseWardrobeSlot("shoes");buyWardrobe(0)');assert.equal(wardrobe.run('money'),83,'night discount applies to new clothing categories');
const wardrobeOld=createGame({'steam-city-progress-v1':JSON.stringify({townCloak:true,townCloakStyle:1})});assert.equal(wardrobeOld.run('wardrobeAppearance("robot").cloakColor===townClothes[0].color && wardrobeSelections.colleague.head===0'),true,'legacy cloak-only saves migrate safely');
const forgedWardrobe=createGame({'steam-city-progress-v1':JSON.stringify({wardrobeSelections:{robot:{head:999,body:1},colleague:{face:-1,shoes:4,cape:7}},wardrobeOwned:{head:[false],body:[false]}})});assert.equal(forgedWardrobe.run('Object.values(wardrobeSelections).every(o=>Object.values(o).every(v=>v===0))'),true,'invalid and unowned outfit values are ignored');
wardrobe.buttons['#restart-button']._click();assert.equal(wardrobe.run('Object.values(wardrobeOwned).every(list=>list.every(v=>!v)) && Object.values(wardrobeSelections).every(o=>Object.values(o).every(v=>v===0))'),true,'new game clears cosmetics while ordinary deaths retain them');

// The third normal slash expands its real hitbox without adding a forward impulse.
for(const face of [-1,1]){
 const g=colleagueGame();g.run(`underworldCompleted=true;changeRoom(143);wildEnemies.forEach(e=>{e.health=0;e.shot.active=false});Object.assign(wildEnemies[0],{health:10,maxHealth:10,x:${face===1?635:365},y:445,state:'recover',timer:9999,stun:9999});player.x=500;player.y=443;player.grounded=true;player.vx=0;player.vy=0;player.facing=${face};invulnerability=99999;colleagueComboTimer=55;colleagueCombo=0;attackCooldown=0;`);
 g.attack();g.run('update()');assert.equal(g.run('wildEnemies[0].health'),10,'the second slash cannot reach the distant target');
 g.run('attackCooldown=0;player.vx=0;player.x=500;colleagueComboTimer=55');g.attack();g.run('update();draw()');assert.equal(g.run('colleagueCombo===2 && wildEnemies[0].health===9'),true,'the wider third slash reaches farther in either facing');
 g.run('for(let i=0;i<12;i++)update()');assert.equal(g.run('player.x===500 && player.vx===0'),true,'the stationary finisher never causes a lunge');
}

// Action visuals follow actual resource use, freeze in menus and clear with transitions.
const actionFx=createGame();actionFx.run('attackToolsRepaired=true;toolAmmo=4;equipment.red="piercer";player.x=150;player.y=443;player.grounded=true;invulnerability=99999');actionFx.key('KeyF');actionFx.run('update();draw()');assert.equal(actionFx.run('heroAnimation.tool===18 && heroAnimation.toolType==="piercer" && toolAmmo===2 && toolProjectile.active'),true,'launcher pose only begins after a successful tool use');
actionFx.key('Tab');actionFx.run('for(let i=0;i<10;i++)update();draw()');assert.equal(actionFx.run('heroAnimation.tool'),18,'tool animation pauses with the map');actionFx.key('Tab');actionFx.run('changeRoom(1)');assert.equal(actionFx.run('heroAnimation.tool'),0,'changing rooms clears the launcher pose');
actionFx.run('toolAmmo=0;heroAnimation.tool=0;toolProjectile.active=false');actionFx.key('KeyF');actionFx.run('update()');assert.equal(actionFx.run('heroAnimation.tool'),0,'empty tools produce no false cast animation');
for(const type of ['needle','piercer','pulse'])actionFx.run(`toolProjectile.active=true;toolProjectile.type='${type}';heroAnimation.tool=12;heroAnimation.toolType='${type}';drawToolAction();drawToolProjectile()`);
for(const character of ['robot','colleague']){
 actionFx.run(`activeCharacter='${character}';healTimer=Math.floor(healingDuration()/2);drawHealingEffects();healTimer=0;healGlowTimer=20;drawHealingEffects();ClockworkNPC.drawAvatar(ctx,'${character==='robot'?'protagonist':'colleague'}',400,485,{...heroPose(),...wardrobeAppearance()});`);
}
for(const type of ['thrust','rise','dive'])actionFx.run(`colleagueArtType='${type}';for(const frame of [14,10,4,1]){colleagueArtTimer=frame;drawColleagueArt()}`);
wardrobeReload.run('for(const character of ["robot","colleague"])for(const slot of wardrobeSlots)for(let i=0;i<wardrobeCatalog[slot].length;i++){wardrobeCharacter=character;wardrobeSlot=slot;money=9999;buyWardrobe(i);drawWardrobeShop();ClockworkNPC.drawFragments(ctx,character==="robot"?"protagonist":"colleague",.5,{...wardrobeAppearance(character),reviving:true});}');

wardrobeReload.run('globalThis.outfitsBeforeDeath=JSON.stringify(wardrobeSelections);globalThis.ownedBeforeDeath=JSON.stringify(wardrobeOwned);gameOver=true;resetGame()');assert.equal(wardrobeReload.run('JSON.stringify(wardrobeSelections)===outfitsBeforeDeath && JSON.stringify(wardrobeOwned)===ownedBeforeDeath'),true,'ordinary respawn retains every owned and equipped cosmetic');


// The prison is a complete escape route: confiscation, role cooperation, scenery combat, retrieval and the warden.
function prisonGame(){const g=cityGame();g.run('underworldEntered=underworldCompleted=bridgeCollapsed=true;colleagueDoubleJump=true;mechanicalEntered=mechanicalArchiveRead=true;mechanicalRelays=[true,true];mechanicalBossDefeated=[true,true];resonanceKeyOwned=resonanceEntered=resonanceBossDefeated=true;resonancePuzzles=[true,true,true];mechanicalCheckpoints[0].station.activated=true;activeCheckpoint="mechanicalGate";importantGear1=altar1Claimed=attackToolsRepaired=true;weaponLevel=3;purchases.piercer=true;equipment.red="piercer";money=123;steam=3;toolAmmo=4;colleagueResolve=4;invulnerability=99999;changeRoom(171);player.x=910;player.y=443;player.grounded=true;player.vx=0;');g.key('KeyE');g.run('update()');return g;}
function prisonE(g,x,y=443){g.run(`player.x=${x};player.y=${y};player.vx=0;player.vy=0;player.grounded=true;`);g.key('KeyE');g.run('update();draw()');}
function prisonReady(g){for(let i=0;i<3;i++){g.key('KeyE');g.run('update()');}assert.equal(g.run('prisonIntroActive()'),false);}
const captive=prisonGame();assert.equal(captive.run('room===174 && prison.entered && prisonUnarmed("robot") && prisonUnarmed("colleague") && activeCheckpoint==="prisonBunk"'),true,'the actual court entrance confiscates both weapons');assert.equal(captive.run('weaponLevel===3 && equipment.red==="piercer" && money===123'),true,'confiscation keeps purchases, currency and weapon upgrades');
captive.key('KeyD');captive.attack();captive.run('for(let i=0;i<10;i++)update()');assert.equal(captive.run('player.x'),70,'the intake dialogue pauses gameplay');captive.keyup('KeyD');prisonReady(captive);
const entrySupplies=captive.run('JSON.stringify({steam,toolAmmo,colleagueResolve})');for(const key of ['KeyF','KeyV','KeyQ']){captive.key(key);captive.run('update()');}captive.attack();captive.run('update()');assert.equal(captive.run('!toolProjectile.active && !ironSpear.active && healTimer===0 && attackTimer===0 && prisonObjects.length===0'),true,'all real weapon actions are blocked until retrieval');assert.equal(captive.run('JSON.stringify({steam,toolAmmo,colleagueResolve})'),entrySupplies,'blocked actions spend no resources');
captive.key('KeyC');captive.key('KeyV');captive.run('update()');assert.equal(captive.run('isColleague() && prisonUnarmed() && colleagueArtTimer===0 && colleagueResolve===4'),true,'the colleague cannot bypass confiscation with sword arts');captive.key('KeyC');
prisonE(captive,0);assert.equal(captive.run('room'),174,'the intake door cannot be used to flee');captive.key('KeyG');captive.run('checkpoint.activated=true;travelTo(0)');assert.equal(captive.run('room===174 && !travelOpen'),true,'neither the travel key nor direct destination selection escapes custody');
captive.run('saveProgress()');const captiveReload=createGame({...captive.storageData});assert.equal(captiveReload.run('room===174 && prisonUnarmed() && prison.intro===3 && weaponLevel===3 && equipment.red==="piercer"'),true,'reloading captive progress returns inside the prison without erasing equipment');
prisonE(captive,910);assert.equal(captive.run('room'),175);
captive.key('KeyC');prisonE(captive,675,323);assert.equal(captive.run('prison.cellOpen'),false,'the high latch requires a second character holding the lower crank');captive.key('KeyC');prisonE(captive,290);assert.equal(captive.run('prisonHold'), 'robot');
captive.key('KeyD');captive.key('Space');captive.run('for(let i=0;i<3;i++)update()');assert.equal(captive.run('player.x===290 && player.y===443'),true,'holding a mechanism prevents accidentally walking or jumping away');captive.keyup('KeyD');captive.keyup('Space');captive.key('KeyC');assert.equal(captive.run('isColleague() && player.x===675 && player.y===323 && prisonPositions.robot.x===290'),true,'handoff preserves the two real positions');prisonE(captive,675,323);assert.equal(captive.run('prison.cellOpen && prisonHold===null'),true,'the two roles together permanently open the cell gate');
prisonE(captive,910);assert.equal(captive.run('room'),176);prisonE(captive,155);assert.equal(captive.run('prisonCarry.colleague'), 'bolt');captive.run('player.x=400;player.y=443;player.vx=0;player.facing=1');captive.attack();captive.run('for(let i=0;i<25;i++)update()');assert.equal(captive.run('prisonGuards.filter(g=>g.health>0).length'),1,'an actual thrown environment object kills a guard without a sword');assert.equal(captive.run('toolAmmo'),4,'environment throws do not consume attack-tool ammunition');prisonE(captive,270);captive.run('for(let i=0;i<60;i++)update()');assert.equal(captive.run('prison.laundryCleared && prisonGuards.every(g=>g.health<=0)'),true,'the warned steam vent clears the remaining guard');
prisonE(captive,910);assert.equal(captive.run('room'),177);prisonE(captive,270);captive.run('for(let i=0;i<100;i++)update()');assert.equal(captive.run('prison.crusherCleared && prisonGuards.every(g=>g.health<=0)'),true,'the real crusher clears the recycling guards');
prisonE(captive,910);assert.equal(captive.run('room'),178);captive.key('KeyC');prisonE(captive,340);assert.equal(captive.run('prison.dualGate'),false,'the lower gear cannot operate without the upper counterweight');captive.key('KeyC');prisonE(captive,695,303);assert.equal(captive.run('prisonHold'), 'colleague');captive.key('KeyC');prisonE(captive,340);assert.equal(captive.run('prison.dualGate && prisonHold===null'),true,'the reversed-role weight puzzle needs both protagonists');
prisonE(captive,910);assert.equal(captive.run('room'),179);prisonE(captive,710,323);assert.equal(captive.run('prison.armoryCode'),false,'the archive cannot be read while guarded');prisonE(captive,270);captive.run('for(let i=0;i<100;i++)update()');assert.equal(captive.run('prisonGuards.every(g=>g.health<=0)'),true,'the suspended evidence rack can crush its guard');prisonE(captive,710,323);assert.equal(captive.run('prison.armoryCode'),true);
prisonE(captive,910);assert.equal(captive.run('room'),180);prisonE(captive,650);assert.equal(captive.run('prison.weapons.every(v=>!v)'),true,'the robot cannot unlock the colleague weapon locker');prisonE(captive,400);assert.equal(captive.run('!prisonUnarmed("robot") && prisonUnarmed("colleague") && prison.weapons[0]'),true,'recovering one weapon only arms its owner');prisonE(captive,910);assert.equal(captive.run('room'),180,'both weapons are needed to leave the armory');
captive.run('saveProgress()');const oneWeapon=createGame({...captive.storageData});assert.equal(oneWeapon.run('room===180 && !prisonUnarmed("robot") && prisonUnarmed("colleague")'),true,'partial weapon retrieval persists at the armory');captive.key('KeyC');prisonE(captive,650);assert.equal(captive.run('prison.weapons.every(Boolean) && !prisonUnarmed()'),true,'the colleague unlocks her own sword');prisonE(captive,160);assert.equal(captive.run('health===playerMaxHealth() && steam===3 && toolAmmo===4'),true,'the armory bed provides supplies after weapon recovery');
prisonE(captive,910);assert.equal(captive.run('room'),181);prisonE(captive,910);assert.equal(captive.run('room'),181,'the final hall guard gate cannot be skipped');
for(let i=0;i<2;i++){captive.run(`var guard=prisonGuards[${i}];guard.x=650;guard.y=441;guard.health=1;guard.stun=999;player.x=600;player.y=443;player.vx=0;player.facing=1;attackCooldown=0;`);captive.attack();captive.run('update()');}
assert.equal(captive.run('prisonGuards.every(g=>g.health<=0)'),true,'recovered swords damage prison enemies');prisonE(captive,910);assert.equal(captive.run('room'),182);
prisonE(captive,0);assert.equal(captive.run('room'),182,'the warden closes the retreat door');prisonE(captive,910);assert.equal(captive.run('room'),182,'the exit requires the warden victory');
captive.run('player.x=90;player.y=443;invulnerability=99999;prisonWarden.intro=0;globalThis.prisonMoves=new Set();globalThis.prisonHazards=new Set();for(let i=0;i<1200;i++){update();prisonMoves.add(prisonWarden.move);for(const h of prisonWardenHazards)prisonHazards.add(h.kind);if(i%60===0)draw();}');assert.equal(captive.run('prisonMoves.has("cells") && prisonMoves.has("riot") && prisonMoves.has("escort") && prisonHazards.has("cage") && prisonHazards.has("barGate")'),true,'the warden naturally performs all three original attacks');
captive.run('prisonWarden.health=22;prisonWarden.state="recover";prisonWarden.timer=999;prisonWardenHazards.length=0;prisonGuards.length=0;prisonWarden.x=660;player.x=610;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');captive.attack();captive.run('update()');assert.equal(captive.run('prisonWarden.phase'),2,'the warden enters riot alert at half health');
captive.run('prisonWarden.health=1;attackCooldown=0;globalThis.beforeWarden=money');captive.attack();captive.run('update();draw()');assert.equal(captive.run('prison.wardenDefeated && prisonWardenHazards.length===0 && money===beforeWarden+150'),true,'actual sword victory opens the escape route and pays once');
captive.key('KeyT');assert.equal(captive.run('bossRematchRoom===182 && prisonWarden.health===42'),true,'the warden supports safe rematches');captive.run('prisonWarden.intro=0;prisonWarden.health=1;prisonWarden.state="recover";prisonWarden.timer=999;prisonWarden.x=660;player.x=610;player.y=443;player.vx=0;player.facing=1;attackCooldown=0');captive.attack();captive.run('update()');assert.equal(captive.run('bossRematchRoom===null && money===beforeWarden+150 && prison.wardenDefeated'),true,'rematches do not duplicate rewards or recapture weapons');
prisonE(captive,910);assert.equal(captive.run('room'),183);prisonE(captive,910);assert.equal(captive.run('room===184 && prison.escaped && !prisonLockdown() && activeCheckpoint==="frontierGate" && weaponLevel===3 && equipment.red==="piercer"'),true,'both heroes finally leave the prison with their original equipment');
const escapedReload=createGame({...captive.storageData});assert.equal(escapedReload.run('room===184 && prison.escaped && prison.weapons.every(Boolean) && !prisonUnarmed()'),true,'escaped saves remain free and armed');
const prisonDeath=prisonGame();prisonReady(prisonDeath);prisonDeath.run('changeRoom(176);health=1;invulnerability=0;hurtPlayer(700);for(let i=0;i<DEATH_DURATION;i++)update()');prisonDeath.key('KeyR');assert.equal(prisonDeath.run('room===174 && prisonUnarmed() && prison.entered && !prison.escaped'),true,'death cannot escape confiscation or respawn at an outside station');
const killBeforeGate=prisonGame();prisonReady(killBeforeGate);killBeforeGate.run('prison.cellOpen=true;changeRoom(176);for(const g of prisonGuards)damagePrisonGuard(g,false,99);saveProgress()');const killedReload=createGame({...killBeforeGate.storageData});killedReload.run('changeRoom(176);update()');assert.equal(killedReload.run('prison.laundryCleared'),true,'reloading between the last guard kill and gate update cannot softlock');
const sceneryHit=prisonGame();prisonReady(sceneryHit);sceneryHit.run('changeRoom(176);player.x=550;player.y=443;prisonMachineTick=35;health=4;invulnerability=0;update()');assert.equal(sceneryHit.run('health'),3,'environment traps also hurt an incautious player');
for(let id=174;id<=183;id++)escapedReload.run(`changeRoom(${id});draw();mapOpen=true;draw();mapOpen=false;journalOpen=true;draw();journalOpen=false;`);
captive.buttons['#restart-button']._click();assert.equal(captive.run('!prison.entered && !prison.escaped && prison.weapons.every(v=>!v) && prisonGuards.length===0'),true,'new game clears all prison state');


// Both cooperative upper controls can be reached with real movement and jumps.
function prisonWalk(g,target){g.key('KeyD');for(let i=0;i<140&&g.run('player.x')<target;i++)g.run('update()');g.keyup('KeyD');}
function prisonJumpTo(g,target,feet){g.key('Space');prisonWalk(g,target);for(let i=0;i<90&&!g.run('player.grounded');i++)g.run('update()');g.keyup('Space');assert.equal(g.run('player.grounded && Math.abs(player.y+42-'+feet+')<1'),true,'a cooperative platform is reachable through the real collision system');}
const cellClimb=prisonGame();prisonReady(cellClimb);cellClimb.run('activeCharacter="colleague";changeRoom(175);player.x=180;player.y=443;player.grounded=true');prisonJumpTo(cellClimb,295,405);prisonJumpTo(cellClimb,450,335);prisonWalk(cellClimb,520);prisonJumpTo(cellClimb,680,365);
const weightClimb=prisonGame();prisonReady(weightClimb);weightClimb.run('activeCharacter="colleague";changeRoom(178);player.x=175;player.y=443;player.grounded=true');prisonJumpTo(weightClimb,280,405);prisonJumpTo(weightClimb,450,325);prisonWalk(weightClimb,500);prisonJumpTo(weightClimb,695,345);

const prisonLabels=prisonGame();prisonReady(prisonLabels);prisonLabels.labels.length=0;for(let id=174;id<=183;id++)prisonLabels.run(`changeRoom(${id});draw()`);assert.equal(prisonLabels.labels.some(t=>t===undefined||t==='undefined'),false,'every prison room has a real HUD title and footer hint');


// Restored tools and spear use the same combat paths inside prison rooms.
oneWeapon.run('activeCharacter="robot";changeRoom(181);prisonGuards.forEach(g=>{g.stun=9999});prisonGuards[0].x=650;prisonGuards[0].health=5;player.x=580;player.y=443;player.grounded=true;player.facing=1;toolAmmo=4;invulnerability=9999');oneWeapon.key('KeyF');oneWeapon.run('for(let i=0;i<5;i++)update()');assert.equal(oneWeapon.run('prisonGuards[0].health===3 && toolAmmo===2'),true,'a recovered piercing tool actually damages prison guards');oneWeapon.run('prisonGuards[0].health=9;prisonGuards[0].stun=9999;steam=3;resetIronSpear()');oneWeapon.key('KeyV');oneWeapon.run('for(let i=0;i<5;i++)update()');assert.equal(oneWeapon.run('prisonGuards[0].health===6 && steam===1'),true,'the restored chain spear hits a guard once for its normal damage');
oneWeapon.run('prison.weapons=[true,true];prison.rest=180;health=1;invulnerability=0;hurtPlayer(800);for(let i=0;i<DEATH_DURATION;i++)update()');oneWeapon.key('KeyR');assert.equal(oneWeapon.run('room===180 && prison.weapons.every(Boolean) && !prisonUnarmed() && prisonLockdown()'),true,'dying after recovery returns armed to the inner bed without freeing the prison');
const pausedPrison=prisonGame();prisonReady(pausedPrison);pausedPrison.run('changeRoom(177);prisonMachineTick=20;globalThis.savedMachineTick=prisonMachineTick');pausedPrison.key('Tab');pausedPrison.run('for(let i=0;i<40;i++)update();draw()');assert.equal(pausedPrison.run('prisonMachineTick'),20,'opening the map freezes dangerous prison machinery');pausedPrison.key('Tab');
const freedVisit=createGame({...escapedReload.storageData});freedVisit.run('enterPrison()');assert.equal(freedVisit.run('room===174 && prison.escaped && prison.weapons.every(Boolean) && !prisonIntroActive()'),true,'revisiting a cleared prison does not confiscate weapons again');prisonE(freedVisit,0);assert.equal(freedVisit.run('room'),171,'a cleared prison reopens its intake door');

// One discoverable operation menu shows only operations the current progress already permits.
const cleanHelp=createGame();const initialHelp=cleanHelp.run('JSON.stringify(operationRows())');for(const secret of ['女同事','典獄','監獄','水果','森林','祭壇','第八','絲之','鐵之矛','Boss','未解鎖'])assert.equal(initialHelp.includes(secret),false,'the fresh operation menu contains no story or unlock spoilers');assert.equal(cleanHelp.run('operationRows().some(r=>r.codes.includes("KeyV")||r.codes.includes("KeyC"))'),false,'future character and special-attack keys are absent');
cleanHelp.buttons['#operations-button']._click();assert.equal(cleanHelp.run('helpOpen'),true,'the sole toolbar button opens the operation menu');cleanHelp.run('globalThis.helpClock=heroAnimation.clock;for(let i=0;i<10;i++)update();draw()');assert.equal(cleanHelp.run('heroAnimation.clock'),cleanHelp.run('helpClock'),'reading controls freezes gameplay');cleanHelp.key('Tab');assert.equal(cleanHelp.run('operationPage'),1);cleanHelp.clickCanvas(125,507);assert.equal(cleanHelp.run('operationPage'),0,'the operation menu supports pointer page navigation');cleanHelp.clickCanvas(855,40);assert.equal(cleanHelp.run('helpOpen'),false,'the pointer close button never starts an attack');
cleanHelp.key('Escape');cleanHelp.key('KeyH');cleanHelp.key('Escape');assert.equal(cleanHelp.run('paused&&!helpOpen'),true,'closing controls preserves an existing pause');cleanHelp.run('gameOver=true');cleanHelp.key('KeyH');assert.equal(cleanHelp.run('helpOpen'),true,'controls remain available while down');
const knownHelp=colleagueGame();knownHelp.run('underworldCompleted=true;colleagueDoubleJump=true;altar1Claimed=true');assert.equal(knownHelp.run('operationRows().some(r=>r.codes.includes("KeyC"))&&operationRows().some(r=>r.codes.includes("KeyV"))'),true,'known character and attack controls appear after they become available');const knownText=knownHelp.run('JSON.stringify(operationRows())');assert.equal(knownText.includes('1 → 3 → 4'),false,'controls never reveal puzzle answers');
const pageHtml=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');assert.equal((pageHtml.match(/id="operations-button"/g)||[]).length,1,'the page has exactly one operation-menu entry');assert.equal(pageHtml.includes('id="help-button"'),false,'the duplicate entry was removed');assert.equal(pageHtml.includes('class="instructions"'),false,'the long under-canvas instructions were removed');assert.equal(pageHtml.indexOf('id="operations-button"')<pageHtml.indexOf('<canvas'),true,'every menu entry is above the game');for(const secret of ['橋斷','兩人墜','女同事','第八區','共鳴鑰匙'])assert.equal(pageHtml.includes(secret),false,'the page shell itself has no future plot notes');
// Effects have a bounded voice count, quiet attack envelopes and deterministic cleanup.
const audioSafety=createGame();audioSafety.run(`globalThis.fxNodes=[];globalThis.fxGains=[];audioContext={state:'running',currentTime:0,destination:{},createOscillator(){const o={frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){},disconnect(){}};fxNodes.push(o);return o;},createGain(){const calls=[];const g={gain:{setValueAtTime(v,t){calls.push(['set',v,t]);},exponentialRampToValueAtTime(v,t){calls.push(['exp',v,t]);},linearRampToValueAtTime(v,t){calls.push(['linear',v,t]);},cancelScheduledValues(){}},connect(){},disconnect(){},calls};fxGains.push(g);return g;}};window.AudioContext=function(){return audioContext};muted=false;for(let i=0;i<200;i++)playSound(100+i,.2,'sawtooth');`);assert.equal(audioSafety.run('activeSoundEffects.size'),10,'simultaneous effects cannot grow without limit');assert.equal(audioSafety.run('fxGains[0].calls[0][1]'),.0001,'effects no longer begin at full amplitude');audioSafety.run('for(const o of fxNodes)o.onended?.()');assert.equal(audioSafety.run('activeSoundEffects.size'),0,'completed effects release their nodes');audioSafety.run('recentSoundEffects.clear();for(let i=0;i<50;i++)playSound(440,.2,"square")');assert.equal(audioSafety.run('activeSoundEffects.size'),1,'identical effects in one short burst are deduplicated');audioSafety.buttons['#sound-toggle']._click();assert.equal(audioSafety.run('muted && [...activeSoundEffects].every(v=>v.fading)'),true,'muting fades existing effects as well as music');

// Rain distributes the original reward across the full room and increases by chapter.
const rain=createGame();rain.run('dropCoins(700,440,37)');assert.equal(rain.run('coins.length===12&&coins.every(c=>c.y<0)&&coins.reduce((v,c)=>v+c.value,0)===37'),true,'rain starts above the room without multiplying the reward');assert.ok(rain.run('Math.min(...coins.map(c=>c.x))')<70);assert.ok(rain.run('Math.max(...coins.map(c=>c.x))')>850);
const payouts=rain.run('[1,14,30,37,44,70,143,151,165,176,188,192,197].map(id=>Math.round(5*enemyCoinMultiplier(id)))');assert.ok(payouts.every((v,i)=>!i||v>payouts[i-1]),'each later combat chapter pays more');rain.run('for(let i=0;i<180;i++)updateCoins()');assert.equal(rain.run('coins.every(c=>Number.isFinite(c.x+c.y)&&c.y<=485)'),true,'all rain settles safely on room ledges');
rain.run('changeRoom(14);coins.length=0;coins.push({x:600,y:600,w:14,h:14,vx:0,vy:9,age:20,value:9});updateCoins()');assert.equal(rain.run('coins.length===1&&coins[0].y<485'),true,'pit coins are returned to a solid ledge');
// Real antique pickup, dealer keyboard and pointer actions, payment and persistent lore.
const relic=createGame();relic.run('storyIntroTimer=0;changeRoom(6);branchEnemies.forEach(e=>e.health=0);player.x=antiques[0].x;player.y=antiques[0].y;player.vx=player.vy=0;update()');assert.equal(relic.run('antiqueFound[0]&&!antiqueSold[0]'),true,'touching an actual relic collects it');relic.run('changeRoom(10);player.x=590;player.y=443;player.vx=0;money=0');relic.key('KeyE');relic.run('update();draw()');assert.equal(relic.run('townMenu'), 'antique','the town dealer is reachable by E');relic.key('Digit1');relic.run('draw()');assert.equal(relic.run('antiqueSold[0]&&money===280&&antiqueStory===0'),true,'the dealer pays once and opens the correct history');relic.key('Enter');relic.key('Digit1');assert.equal(relic.run('money'),280,'re-reading never duplicates the payout');relic.key('Escape');const relicReload=createGame({...relic.storageData});assert.equal(relicReload.run('antiqueFound[0]&&antiqueSold[0]&&money===280'),true,'relic state and payment survive reload');relicReload.run('changeRoom(10);player.x=590;player.y=443;player.vx=0');relicReload.key('KeyE');relicReload.run('update()');relicReload.clickCanvas(480,197);assert.equal(relicReload.run('antiqueStory===0&&money===280'),true,'pointer re-reading also never pays twice');
const lore=createGame();lore.run('antiqueFound[8]=true;antiqueSold[8]=true;antiqueStory=8;townMenu="antique";drawAntiqueShop()');assert.equal(lore.labels.some(t=>String(t).includes('和王庭密令')),false,'the seal never reveals the unread archive clue');lore.labels.length=0;lore.run('mechanicalArchiveRead=true;drawAntiqueShop()');assert.equal(lore.labels.some(t=>String(t).includes('和王庭密令')),true,'returning with the archive unlocks the deeper story');
// The new camp is a full transport station and its guide leads to the tutorial wall.
const expedition=createGame({...escapedReload.storageData});expedition.run('respawnTimer=0;changeRoom(184);player.x=475;player.y=443;player.vx=0;');expedition.key('KeyG');assert.equal(expedition.run('travelOpen&&travelSelection===20'),true,'campfire opens the transport menu at its own destination');expedition.run('travelSelection=0');expedition.key('Enter');assert.equal(expedition.run('room'),0,'the camp can send players to an old active station');expedition.run('respawnTimer=0;player.x=checkpoint.x;player.y=checkpoint.y');expedition.key('KeyG');expedition.run('travelSelection=20');expedition.key('Enter');assert.equal(expedition.run('room'),184,'another station can return to the camp');
expedition.run('respawnTimer=0;player.x=650;player.y=443;player.vx=0');expedition.key('KeyE');expedition.run('update();draw()');assert.equal(expedition.run('townMenu'), 'routeguide');expedition.key('Digit1');assert.equal(expedition.run('room===0&&branches.guide&&activeCheckpoint==="boiler"'),true,'the guide returns to the tutorial without resetting the hero');
expedition.run('activeCharacter="robot";importantGear1=true;player.x=765;player.y=223;player.vx=player.vy=0;player.facing=1;dashCooldown=0;dashTimer=0;');expedition.key('ShiftLeft');expedition.run('for(let i=0;i<7;i++)update()');expedition.keyup('ShiftLeft');assert.equal(expedition.run('branches.wall'),true,'an actual dash breaks the secret wall');expedition.run('dashTimer=0;player.x=842;player.y=223;player.vx=player.vy=0');expedition.key('KeyE');expedition.run('update();draw()');assert.equal(expedition.run('room'),185,'the broken wall leads into the junction');
function routeE(g,x,y=443){g.run(`player.x=${x};player.y=${y};player.vx=player.vy=0;player.grounded=true;invulnerability=99999;`);g.key('KeyE');g.run('update();draw()');}
routeE(expedition,465,353);assert.equal(expedition.run('room'),185,'the central door cannot open without both halves');routeE(expedition,160);assert.equal(expedition.run('room'),186);routeE(expedition,910);assert.equal(expedition.run('room'),188);routeE(expedition,910);assert.equal(expedition.run('room'),189);routeE(expedition,910);assert.equal(expedition.run('room'),189,'the pressure puzzle blocks the boss route');
for(const [x,y] of [[205,353],[470,283],[720,353]])routeE(expedition,x,y);assert.equal(expedition.run('branches.valves.every(Boolean)'),true);routeE(expedition,910);assert.equal(expedition.run('room'),190);
function routeWin(g){g.run('branchBoss.intro=0;branchBoss.health=1;branchBoss.state="recover";branchBoss.timer=999;branchBoss.x=650;player.x=605;player.y=443;player.facing=1;player.vx=0;attackCooldown=0;');g.attack();g.run('update()');}
routeWin(expedition);assert.equal(expedition.run('branches.bosses[0]&&!branches.bosses[1]'),true,'the first new boss awards only its own key half');routeE(expedition,910);assert.equal(expedition.run('room'),191);routeE(expedition,910);assert.equal(expedition.run('room'),185);routeE(expedition,465,353);assert.equal(expedition.run('room'),185,'one half cannot open region twelve');routeE(expedition,740);assert.equal(expedition.run('room'),187);routeE(expedition,910);routeE(expedition,910);assert.equal(expedition.run('room'),193);routeE(expedition,910);assert.equal(expedition.run('room'),193,'the water lock blocks an uncalibrated route');for(let i=0;i<2;i++)routeE(expedition,475,288);routeE(expedition,725,358);assert.equal(expedition.run('branches.iris.join(",")'), '0,2,1');routeE(expedition,910);assert.equal(expedition.run('room'),194);routeWin(expedition);assert.equal(expedition.run('branches.bosses.slice(0,2).every(Boolean)'),true,'the second boss completes the key');routeE(expedition,910);routeE(expedition,910);assert.equal(expedition.run('room'),185);routeE(expedition,465,353);assert.equal(expedition.run('room'),196,'the combined key opens region twelve');
routeE(expedition,910);routeE(expedition,910);assert.equal(expedition.run('room'),198);for(const [x,y] of [[475,283],[220,353],[730,353]])routeE(expedition,x,y);assert.equal(expedition.run('branches.wires'),3);routeE(expedition,910);assert.equal(expedition.run('room'),199);expedition.run('branchBoss.intro=0;globalThis.sealedHealth=branchBoss.health;damageBranchBoss(false)');assert.equal(expedition.run('branchBoss.health===sealedHealth'),true,'the final core is protected by real seals');for(const x of [205,465,725])routeE(expedition,x);assert.equal(expedition.run('branchBoss.seals.every(Boolean)'),true);routeWin(expedition);assert.equal(expedition.run('branches.bosses[2]'),true,'the final boss can be defeated after disabling all seals');routeE(expedition,910);assert.equal(expedition.run('room'),200);expedition.run('globalThis.beforeEnding=money');for(let i=0;i<6;i++)routeE(expedition,490);assert.equal(expedition.run('branches.complete&&money===beforeEnding+500'),true,'the completed chapter delivers its story and pays once');routeE(expedition,490);assert.equal(expedition.run('money===beforeEnding+500'),true,'the ending cannot be farmed');expedition.run('saveProgress()');const expeditionReload=createGame({...expedition.storageData});assert.equal(expeditionReload.run('room===196&&branches.wall&&branches.complete&&branches.bosses.every(Boolean)&&branchCheckpoints.every(c=>c.station.activated)'),true,'all regions, keys and checkpoints survive reload');
// New Bosses naturally perform their unique attacks and both phases remain finite.
const newPatterns=[];for(const id of [190,194,199]){const g=createGame({...escapedReload.storageData});g.run(`branches.entered=[true,true,true];changeRoom(${id});branchBoss.intro=0;invulnerability=99999;globalThis.kinds=new Set();globalThis.positions=[];for(let i=0;i<1500;i++){update();positions.push(branchBoss.x);for(const h of branchHazards){kinds.add(h.kind);if(!Number.isFinite(h.x+h.y))throw Error('bad new hazard');}}`);assert.ok(g.run('new Set(positions.map(x=>Math.round(x))).size')>20,'new bosses move through the arena');newPatterns.push(g.run('[...kinds].sort().join(",")'));g.run('branchBoss.phase=2;branchBoss.health=20;for(let i=0;i<500;i++)update();draw()');assert.equal(g.run('Number.isFinite(branchBoss.x+branchBoss.y)'),true);}assert.equal(new Set(newPatterns).size,3,'all three new Bosses have different hazard families');
for(const id of Object.keys(expedition.run('branchZones'))){expedition.run(`changeRoom(${id});draw();mapOpen=true;draw();mapOpen=false;journalOpen=true;draw();journalOpen=false;`);}
expedition.run('changeRoom(190);globalThis.rematchMoney=money;');expedition.key('KeyT');expedition.run('branchBoss.intro=0;branchBoss.health=1;branchBoss.state="recover";branchBoss.timer=999;branchBoss.x=650;player.x=605;player.y=443;player.facing=1;attackCooldown=0');expedition.attack();expedition.run('update()');assert.equal(expedition.run('bossRematchRoom===null&&money===rematchMoney'),true,'new Boss rematches cannot duplicate keys or money');
// Each placed find has real supporting geometry; exploration records fit on paged screens.
assert.equal(expedition.run('memoryGears.filter(g=>g.room>=12).every(g=>roomPlatforms[g.room].some(p=>g.x+g.w>p.x&&g.x<p.x+p.w&&g.y+g.h<=p.y&&p.y-g.y<50))'),true,'late memory gears sit within pickup reach of actual ledges');expedition.run('allLogs.forEach(l=>l.read=true);journalOpen=true;collectionJournal=true;collectionPage=100;draw()');assert.ok(expedition.run('collectionPage')<20,'collection pages are bounded');expedition.buttons['#restart-button']._click();assert.equal(expedition.run('!branches.wall&&!branches.complete&&branches.bosses.every(v=>!v)&&antiqueFound.every(v=>!v)&&branchCheckpoints.every(c=>!c.station.activated)'),true,'new game resets every new chapter and relic');

const phaseJump=createGame({...escapedReload.storageData});phaseJump.run('branches.entered[0]=true;changeRoom(190);branchBoss.intro=0;branchBoss.y=260;branchBoss.health=27;currentMeleeDamage=2;damageBranchBoss(false)');assert.equal(phaseJump.run('branchBoss.phase===2&&branchBoss.y===485-branchBoss.h&&branchBoss.intro===45'),true,'a phase change cannot leave a jumping boss floating');
console.log('All music, damage upgrades, new Bosses, quest menus, shops and existing progression checks passed.');

}
