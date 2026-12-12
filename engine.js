const SAVE_KEY = "xianxia_dao_v12_multi";

function createDefaultState() {
    return {
        qi: 0, stones: 25, herbs: 10, essence: 0, stardust: 0, origin: 0, dao: 0,
        totalQiEarned: 0, totalKills: 0, pillsBrewed: 0, rebirthCount: 0,
        realmIdx: 0, stage: 1, btPillBonus: 0,
        element: "fire", stance: "balanced",
        permClickMult: 1, permQiMult: 1, permPowerMult: 1, permBtBonus: 0,
        beastLevel: 0, autoBattleIdx: -1,
        techniques: {}, meridians: {}, bloodlines: {}, abode: {}, artifacts: {},
        sect: {}, conqueredContinents: {}, innerWorld: {},
        auctionBought: {}, stars: {}, laws: {},
        unlockedAchievements: {}, logs: [], lastTick: Date.now()
    };
}

let state = createDefaultState();

function formatNum(n) {
    if (!isFinite(n) || isNaN(n)) return "0";
    if (n < 1000) return Math.floor(n).toString();
    const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td"];
    const tier = Math.floor(Math.log10(n) / 3);
    if (tier < suffixes.length) {
        return (n / Math.pow(10, tier * 3)).toFixed(2) + suffixes[tier];
    }
    return n.toExponential(2);
}

function addLog(msg, type = "") {
    const time = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    state.logs.unshift({ time, msg, type });
    if (state.logs.length > 60) state.logs.pop();
    if (typeof renderLogs === "function") renderLogs();
}

function getStanceObj() {
    return GAME_DATA.stances.find(s => s.id === state.stance) || GAME_DATA.stances[0];
}

function getReqQi() {
    const r = GAME_DATA.realms[state.realmIdx] || GAME_DATA.realms[GAME_DATA.realms.length - 1];
    return Math.floor(r.baseReq * Math.pow(r.reqMult, state.stage - 1));
}

function getBloodlineBonuses() {
    let qi = 0, pwr = 0, bt = 0;
    const l5 = 1 + (state.laws["l5"] || 0) * 0.30;
    GAME_DATA.bloodlines.forEach(b => {
        if (state.bloodlines[b.id]) {
            qi += (b.qi || 0) * l5;
            pwr += (b.pwr || 0) * l5;
            bt += (b.bt || 0);
        }
    });
    return { qiMult: 1 + qi, pwrMult: 1 + pwr, btAdd: bt };
}

function getBreakthroughChance() {
    const r = GAME_DATA.realms[state.realmIdx] || GAME_DATA.realms[GAME_DATA.realms.length - 1];
    const m3 = state.meridians["m3"] || 0;
    const l4 = state.laws["l4"] || 0;
    const bl = getBloodlineBonuses();
    const elemBt = state.element === "earth" ? 0.04 : 0;
    const stanceBt = getStanceObj().btAdd || 0;
    let chance = r.baseChance - (state.stage - 1) * 0.025 + (m3 * 0.015) + (l4 * 0.025) + bl.btAdd + elemBt + stanceBt + state.btPillBonus + state.permBtBonus;
    return Math.max(0.05, Math.min(1, chance));
}

function getDaoMultiplier() { return 1 + state.dao * 0.30; }
function getBeastMultiplier() { return 1 + ([0, 0.15, 0.40, 0.90, 1.80, 3.50][state.beastLevel] || 0); }
function getAchMultiplier() { return 1 + Object.keys(state.unlockedAchievements).length * 0.05; }

function getQiPerSec() {
    let base = 0;
    GAME_DATA.techniques.forEach(t => { base += (state.techniques[t.id] || 0) * t.qiPerSec; });
    const r = GAME_DATA.realms[state.realmIdx];
    const m1 = 1 + (state.meridians["m1"] || 0) * 0.20;
    const ab1 = 1 + (state.abode["ab1"] || 0) * 0.25;
    const st1 = 1 + (state.stars["st1"] || 0) * 0.25;
    const iw1 = 1 + (state.innerWorld["iw1"] || 0) * 0.35 * (1 + (state.laws["l5"] || 0) * 0.30);
    const iw3 = 1 + (state.innerWorld["iw3"] || 0) * 0.30;
    const art = state.artifacts["a4"] ? 2.5 : 1;
    const l2 = 1 + (state.laws["l2"] || 0) * 0.35;
    const elemQi = state.element === "water" ? 1.25 : 1;
    const bl = getBloodlineBonuses();
    return base * r.qiMult * m1 * ab1 * st1 * iw1 * iw3 * art * l2 * elemQi * bl.qiMult * getStanceObj().qiMult * state.permQiMult * getBeastMultiplier() * getAchMultiplier() * getDaoMultiplier();
}

function getClickQi() {
    let base = 1;
    GAME_DATA.techniques.forEach(t => { base += (state.techniques[t.id] || 0) * t.clickBonus; });
    const r = GAME_DATA.realms[state.realmIdx];
    const ab2 = 1 + (state.abode["ab2"] || 0) * 0.40;
    return Math.max(1, base * r.qiMult * ab2 * state.permClickMult * getAchMultiplier() * getDaoMultiplier());
}

function getCombatPower() {
    const realmP = Math.pow(6, state.realmIdx) * (10 + state.stage * 5);
    const techLvl = Object.values(state.techniques).reduce((a, b) => a + b, 0);
    const m4 = 1 + (state.meridians["m4"] || 0) * 0.30;
    const st2 = 1 + (state.stars["st2"] || 0) * 0.30;
    const iw4 = 1 + (state.innerWorld["iw4"] || 0) * 0.50;
    const art = state.artifacts["a1"] ? 2 : 1;
    const l1 = 1 + (state.laws["l1"] || 0) * 0.40;
    const elemPwr = state.element === "fire" ? 1.25 : 1;
    const bl = getBloodlineBonuses();
    return Math.floor((realmP + techLvl * 10) * m4 * st2 * iw4 * art * l1 * elemPwr * bl.pwrMult * getStanceObj().pwrMult * state.permPowerMult * getBeastMultiplier() * getAchMultiplier() * getDaoMultiplier());
}

function getPassiveRates() {
    let stoneSec = 0, herbSec = 0, starSec = 0, originSec = 0;
    const lineageMult = 1 + (state.sect["s5"] || 0) * 0.20;
    GAME_DATA.sectUpgrades.forEach(s => {
        const lvl = state.sect[s.id] || 0;
        stoneSec += lvl * s.stoneSec * lineageMult;
        herbSec += lvl * s.herbSec * lineageMult;
    });
    const contMult = (state.artifacts["a5"] ? 2 : 1) * (1 + (state.innerWorld["iw4"] || 0) * 0.50);
    GAME_DATA.continents.forEach(c => {
        if (state.conqueredContinents[c.id]) {
            stoneSec += c.stoneSec * contMult;
            herbSec += c.herbSec * contMult;
            originSec += c.originSec * contMult;
        }
    });
    stoneSec += (state.abode["ab3"] || 0) * 5;
    herbSec += (state.abode["ab3"] || 0) * 2.5;
    starSec += (state.abode["ab4"] || 0) * 1.2 + (state.innerWorld["iw2"] || 0) * 15;
    originSec += (state.innerWorld["iw2"] || 0) * 1;

    const m2 = 1 + (state.meridians["m2"] || 0) * 0.25;
    const m4 = 1 + (state.meridians["m4"] || 0) * 0.30;
    const m5 = 1 + (state.meridians["m5"] || 0) * 0.25;
    const st3 = 1 + (state.stars["st3"] || 0) * 0.25;
    const iw3 = 1 + (state.innerWorld["iw3"] || 0) * 0.30;
    const artH = state.artifacts["a2"] ? 2 : 1;
    const l3 = 1 + (state.laws["l3"] || 0) * 0.35;
    const elemS = state.element === "metal" ? 1.30 : 1;
    const elemH = state.element === "wood" ? 1.30 : 1;
    const common = st3 * iw3 * l3 * getAchMultiplier() * getDaoMultiplier();
    return {
        stoneSec: stoneSec * m4 * elemS * common,
        herbSec: herbSec * m2 * artH * elemH * common,
        starSec: starSec * m5 * common,
        originSec: originSec * common
    };
}

function manualCultivate() {
    const gain = getClickQi();
    state.qi += gain;
    state.totalQiEarned += gain;
}

function setElement(el) {
    state.element = el;
    const obj = GAME_DATA.elements.find(x => x.id === el);
    addLog(`Elementel Rezonans değiştirildi: ${obj.name}`, "gold");
}

function setStance(st) {
    state.stance = st;
    const obj = getStanceObj();
    addLog(`Savaş Duruşu seçildi: ${obj.name}`, "gold");
}

function attemptBreakthrough() {
    const req = getReqQi();
    if (state.qi < req) return;
    const chance = getBreakthroughChance();
    state.qi -= req;
    state.btPillBonus = 0;

    if (Math.random() <= chance) {
        const cur = GAME_DATA.realms[state.realmIdx];
        if (state.stage < cur.stages) {
            state.stage++;
            addLog(`Atılım başarılı! ${cur.name} ${state.stage}. Aşamaya ulaştın.`, "good");
        } else if (state.realmIdx < GAME_DATA.realms.length - 1) {
            state.realmIdx++;
            state.stage = 1;
            addLog(`Gökler sarsıldı! Yeni alem: ${GAME_DATA.realms[state.realmIdx].name}!`, "gold");
        } else {
            state.stage++;
            addLog(`Dao zirvesinde sınırları aştın! (${state.stage}. Aşama)`, "gold");
        }
    } else {
        const lost = Math.floor(state.qi * (state.artifacts["a3"] ? 0.25 : 0.50));
        state.qi = Math.max(0, state.qi - lost);
        addLog(`Atılım başarısız! Qi sapması yaşadın ve ${formatNum(lost)} Qi kaybettin.`, "bad");
    }
}

function buyTechnique(id) {
    const t = GAME_DATA.techniques.find(x => x.id === id);
    const lvl = state.techniques[id] || 0;
    const cost = Math.floor(t.baseCost * Math.pow(t.costMult, lvl));
    if (state.stones >= cost) {
        state.stones -= cost;
        state.techniques[id] = lvl + 1;
        addLog(`${t.name} Seviye ${lvl + 1} oldu.`, "good");
    }
}

function upgradeMeridian(id) {
    const m = GAME_DATA.meridians.find(x => x.id === id);
    const lvl = state.meridians[id] || 0;
    if (lvl >= m.max) return;
    const reqQi = Math.floor(m.costQi * Math.pow(1.6, lvl));
    const reqStones = Math.floor(m.costStones * Math.pow(1.5, lvl));
    if (state.qi >= reqQi && state.stones >= reqStones) {
        state.qi -= reqQi;
        state.stones -= reqStones;
        state.meridians[id] = lvl + 1;
        addLog(`${m.name} açıldı (${lvl + 1}/${m.max}).`, "good");
    }
}

function awakenBloodline(id) {
    if (state.bloodlines[id]) return;
    const b = GAME_DATA.bloodlines.find(x => x.id === id);
    if (state.essence >= b.essenceCost && state.stones >= b.stoneCost) {
        state.essence -= b.essenceCost;
        state.stones -= b.stoneCost;
        state.bloodlines[id] = true;
        addLog(`🩸 Kadim Kan Soyu Uyandı: ${b.name}!`, "gold");
    }
}

function upgradeAbode(id) {
    const a = GAME_DATA.abodeUpgrades.find(x => x.id === id);
    const lvl = state.abode[id] || 0;
    if (lvl >= a.max) return;
    const cost = Math.floor(a.baseCost * Math.pow(a.costMult, lvl));
    if (state.stones >= cost) {
        state.stones -= cost;
        state.abode[id] = lvl + 1;
        addLog(`Mağara Konutu geliştirildi: ${a.name} (${lvl + 1}/${a.max}).`, "good");
    }
}

function brewPill(id) {
    const p = GAME_DATA.pills.find(x => x.id === id);
    const disc = state.artifacts["a2"] ? 0.75 : 1;
    const hCost = Math.floor(p.herbCost * disc);
    const sCost = Math.floor(p.stoneCost * disc);
    if (state.herbs < hCost || state.stones < sCost) return;
    if (p.type === "btBoost" && state.btPillBonus >= 0.45) {
        addLog("İksir direnci sınırına ulaşıldı (Maks +%45).", "bad");
        return;
    }
    state.herbs -= hCost;
    state.stones -= sCost;
    state.pillsBrewed++;

    if (p.type === "instantQi") {
        const gain = Math.floor(getReqQi() * p.val);
        state.qi += gain; state.totalQiEarned += gain;
        addLog(`${p.name} tüketildi: +${formatNum(gain)} Qi!`, "good");
    } else if (p.type === "btBoost") {
        state.btPillBonus = Math.min(0.45, state.btPillBonus + p.val);
        addLog(`${p.name} içildi! Atılım şansı +%${Math.round(state.btPillBonus * 100)}.`, "gold");
    } else if (p.type === "permClick") {
        state.permClickMult += p.val;
        addLog(`${p.name} kalıcı tıklama bonusunu artırdı!`, "good");
    } else if (p.type === "permQi") {
        state.permQiMult += p.val;
        addLog(`${p.name} kalıcı pasif Qi üretimini artırdı!`, "gold");
    } else if (p.type === "permPower") {
        state.permPowerMult += p.val;
        addLog(`${p.name} kalıcı Savaş Gücünü artırdı!`, "gold");
    }
}

function fightEnemy(idx, silent = false) {
    const e = GAME_DATA.enemies[idx];
    if (!e) return;
    if (getCombatPower() >= e.powerReq) {
        const m4 = 1 + (state.meridians["m4"] || 0) * 0.30;
        const m5 = 1 + (state.meridians["m5"] || 0) * 0.25;
        const loot = (state.artifacts["a5"] ? 2 : 1) * getStanceObj().lootMult;
        const sGain = Math.floor(e.stoneReward * m4 * loot * getDaoMultiplier());
        const hGain = Math.floor(e.herbReward * loot * getDaoMultiplier());
        const eGain = Math.max(1, Math.floor(e.essenceReward * m5 * loot));
        state.stones += sGain;
        state.herbs += hGain;
        state.essence += eGain;
        state.totalKills++;
        if (!silent) addLog(`${e.name} mağlup edildi! +${formatNum(sGain)} Taş, +${formatNum(hGain)} Ot, +${eGain} Öz.`, "good");
    } else if (!silent) {
        addLog(`${e.name} için gücün yetersiz! (Gereken: ${formatNum(e.powerReq)})`, "bad");
    }
}

function toggleAutoBattle(idx) {
    state.autoBattleIdx = state.autoBattleIdx === idx ? -1 : idx;
    addLog(state.autoBattleIdx >= 0 ? `${GAME_DATA.enemies[idx].name} için oto av başladı!` : "Oto av durduruldu.", "gold");
}

function conquerContinent(id) {
    if (state.conqueredContinents[id]) return;
    const c = GAME_DATA.continents.find(x => x.id === id);
    if (getCombatPower() >= c.powerReq) {
        state.conqueredContinents[id] = true;
        addLog(`🗺️ Kıta Fethedildi: ${c.name}! Tarikatına sürekli haraç akıyor.`, "gold");
    } else {
        addLog(`${c.name} fethi için savaş gücün yetersiz!`, "bad");
    }
}

function upgradeInnerWorld(id) {
    const iw = GAME_DATA.innerWorldUpgrades.find(x => x.id === id);
    const lvl = state.innerWorld[id] || 0;
    if (lvl >= iw.max) return;
    const cost = Math.floor(iw.originCost * Math.pow(1.5, lvl));
    if (state.origin >= cost) {
        state.origin -= cost;
        state.innerWorld[id] = lvl + 1;
        addLog(`🌍 İç Dünya Evrimleşti: ${iw.name} (${lvl + 1}/${iw.max}).`, "gold");
    }
}

function buyArtifact(id) {
    if (state.artifacts[id]) return;
    const a = GAME_DATA.artifacts.find(x => x.id === id);
    if (state.stones >= a.stoneCost) {
        state.stones -= a.stoneCost;
        state.artifacts[id] = true;
        addLog(`Kadim Eser mühürlendi: ${a.name}!`, "gold");
    }
}

function feedBeast() {
    if (state.beastLevel >= GAME_DATA.beastStages.length) return;
    const cost = (state.beastLevel + 1) * 15;
    if (state.essence >= cost) {
        state.essence -= cost;
        state.beastLevel++;
        addLog(`Ruh Canavarı evrimleşti: ${GAME_DATA.beastStages[state.beastLevel - 1].name}!`, "gold");
    }
}

function buySectUpgrade(id) {
    const s = GAME_DATA.sectUpgrades.find(x => x.id === id);
    const lvl = state.sect[id] || 0;
    const cost = Math.floor(s.baseCost * Math.pow(s.costMult, lvl));
    if (state.stones >= cost) {
        state.stones -= cost;
        state.sect[id] = lvl + 1;
        addLog(`${s.name} genişletildi (Sv. ${lvl + 1}).`, "good");
    }
}

function buyAuctionItem(id) {
    if (state.auctionBought[id]) return;
    const item = GAME_DATA.auctionItems.find(x => x.id === id);
    if (state.stones >= item.stoneCost && state.essence >= item.essenceCost) {
        state.stones -= item.stoneCost;
        state.essence -= item.essenceCost;
        state.auctionBought[id] = true;
        if (item.type === "power") state.permPowerMult += item.val;
        if (item.type === "qi") state.permQiMult += item.val;
        if (item.type === "stardust") state.stardust += item.val;
        if (item.type === "bt") state.permBtBonus += item.val;
        addLog(`Müzayede hazinesi kazanıldı: ${item.name}!`, "gold");
    }
}

function upgradeConstellation(id) {
    const c = GAME_DATA.constellations.find(x => x.id === id);
    const lvl = state.stars[id] || 0;
    if (lvl >= c.max) return;
    const cost = Math.floor(c.starCost * Math.pow(1.4, lvl));
    if (state.stardust >= cost) {
        state.stardust -= cost;
        state.stars[id] = lvl + 1;
        addLog(`${c.name} aydınlatıldı (${lvl + 1}/${c.max}).`, "gold");
    }
}

function upgradeLaw(id) {
    const l = GAME_DATA.laws.find(x => x.id === id);
    const lvl = state.laws[id] || 0;
    const cost = l.daoCost * (lvl + 1);
    if (state.dao >= cost) {
        state.dao -= cost;
        state.laws[id] = lvl + 1;
        addLog(`${l.name} kavrandı (Sv. ${lvl + 1}).`, "gold");
    }
}

function checkAchievements() {
    GAME_DATA.achievements.forEach(ach => {
        if (!state.unlockedAchievements[ach.id] && ach.check(state)) {
            state.unlockedAchievements[ach.id] = true;
            addLog(`🏆 Başarım Açıldı: ${ach.name} (+%5 Tüm Üretim)!`, "gold");
        }
    });
}

function getRebirthDaoGain() {
    if (state.realmIdx < 2) return 0;
    const st4 = 1 + (state.stars["st4"] || 0) * 0.15;
    return Math.floor((Math.pow(state.realmIdx, 2.2) + state.stage) * st4);
}

function performRebirth() {
    const gain = getRebirthDaoGain();
    if (gain <= 0) return;
    state.dao += gain;
    state.rebirthCount++;
    state.qi = 0; state.stones = 25; state.herbs = 10;
    state.realmIdx = 0; state.stage = 1; state.btPillBonus = 0; state.autoBattleIdx = -1;
    state.techniques = {}; state.meridians = {}; state.abode = {}; state.sect = {};
    addLog(`♻️ Reenkarnasyon tamamlandı! +${gain} Dao İdraki kazanıldı.`, "gold");
}

function saveGame() {
    state.lastTick = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function loadGame() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    try {
        state = Object.assign(createDefaultState(), JSON.parse(raw));
        const offSec = Math.min(86400, Math.max(0, (Date.now() - (state.lastTick || Date.now())) / 1000));
        if (offSec > 5) {
            const qGain = getQiPerSec() * offSec;
            const r = getPassiveRates();
            state.qi += qGain; state.totalQiEarned += qGain;
            state.stones += r.stoneSec * offSec;
            state.herbs += r.herbSec * offSec;
            state.stardust += r.starSec * offSec;
            state.origin += r.originSec * offSec;
            addLog(`Çevrimdışı gelişim (${Math.floor(offSec)} sn): +${formatNum(qGain)} Qi.`, "gold");
        }
    } catch (e) {}
}
